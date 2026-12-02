/* PUT /api/jury/marks/:applicationId {kind: pick | conflict | none, comment?}
   Проверки на сервере: член жюри активен, раунд открыт, заявка допущена и в номинации раунда,
   квота не превышена (в транзакции под блокировкой). Ответ — новый счётчик номинации. */
import { clientIp, currentMember, fail, log, ok, payloadP, stateOf, withLock } from '@/jury/server'
import { markTarget } from '@/jury/views'

export async function PUT(request: Request, { params }: { params: Promise<{ applicationId: string }> }) {
  const appId = Number((await params).applicationId)
  const body = await request.json().catch(() => ({}) as any)
  const kind = String(body?.kind || '')
  if (!['pick', 'conflict', 'none'].includes(kind) || !Number.isInteger(appId)) return fail(400, 'bad_request')

  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) return fail(401, 'unauthorized')
  if (!member.registered) return fail(403, 'register')
  const t = await markTarget(payload, member, appId)
  if (!t?.round) return fail(404, 'not_found')
  if (stateOf(t.round, member) !== 'open') return fail(403, 'closed')
  if (!t.key) return fail(404, 'not_found')
  if (kind === 'pick' && t.round.allowComments === false) body.comment = undefined
  const comment = typeof body?.comment === 'string' ? body.comment.slice(0, 500) : undefined
  const ip = await clientIp()

  try {
    const res = await withLock(payload, t.round.id, member.id, async (q) => {
      const ex = (await q('SELECT id, kind FROM jury_marks WHERE round_id = $1 AND member_id = $2 AND application_id = $3', [t.round.id, member.id, appId])).rows[0]
      if (kind === 'none') {
        if (ex) await q('DELETE FROM jury_marks WHERE id = $1', [ex.id])
      } else if (kind === 'conflict') {
        await q(
          `INSERT INTO jury_marks (round_id, member_id, application_id, nomination_key, kind, comment) VALUES ($1, $2, $3, $4, 'conflict', NULL)
           ON CONFLICT (round_id, member_id, application_id) DO UPDATE SET kind = 'conflict', comment = NULL, updated_at = now()`,
          [t.round.id, member.id, appId, t.key],
        )
      } else {
        if (ex?.kind === 'conflict') return { error: 'conflict' as const }
        if (!ex) {
          const n = Number((await q(`SELECT count(*)::int AS n FROM jury_marks WHERE round_id = $1 AND member_id = $2 AND nomination_key = $3 AND kind = 'pick'`, [t.round.id, member.id, t.key])).rows[0].n)
          if (n >= t.quota) return { error: 'quota' as const }
        }
        await q(
          `INSERT INTO jury_marks (round_id, member_id, application_id, nomination_key, kind, comment) VALUES ($1, $2, $3, $4, 'pick', $5)
           ON CONFLICT (round_id, member_id, application_id) DO UPDATE SET kind = 'pick', comment = COALESCE($5, jury_marks.comment), updated_at = now()`,
          [t.round.id, member.id, appId, t.key, comment ?? null],
        )
        // выбор в номинации отменяет «воздержаться»
        await q(`UPDATE jury_ballots SET abstained = COALESCE(abstained, '[]'::jsonb) - $3::text, updated_at = now() WHERE round_id = $1 AND member_id = $2`, [t.round.id, member.id, t.key])
      }
      const picked = Number((await q(`SELECT count(*)::int AS n FROM jury_marks WHERE round_id = $1 AND member_id = $2 AND nomination_key = $3 AND kind = 'pick'`, [t.round.id, member.id, t.key])).rows[0].n)
      return { prev: ex?.kind || null, picked }
    })
    if ('error' in res) return fail(409, res.error!, { quota: t.quota })
    const action = kind === 'pick' ? (res.prev === 'pick' ? null : 'pick') : kind === 'conflict' ? 'conflict' : res.prev === 'conflict' ? 'unconflict' : res.prev === 'pick' ? 'unpick' : null
    if (action) await log(payload, { member: member.id, round: t.round.id, action, app: appId, ip })
    return ok({ picked: res.picked, quota: t.quota })
  } catch (e) {
    payload.logger.error({ msg: '[jury] отметка не сохранена', err: (e as Error).message })
    return fail(500, 'server_error')
  }
}
