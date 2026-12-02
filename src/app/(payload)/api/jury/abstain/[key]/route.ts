/* PUT /api/jury/abstain/:key {on: boolean} — «Не допущен» в категории с одной заявкой / отменить.
   В остальных категориях воздержаться нельзя: нужно выбрать проекты. */
import { clientIp, currentMember, enabledNoms, fail, log, ok, payloadP, activeRound, stateOf, withLock, roundApps } from '@/jury/server'

export async function PUT(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const idx = Number((await params).key)
  const { on } = await request.json().catch(() => ({}) as any)
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) return fail(401, 'unauthorized')
  if (!member.registered) return fail(403, 'register')
  const round = await activeRound(payload)
  if (!round) return fail(404, 'not_found')
  if (stateOf(round, member) !== 'open') return fail(403, 'closed')
  const n = enabledNoms(round)[idx - 1]
  if (!n) return fail(404, 'not_found')
  if (on && ((await roundApps(payload, round)).get(n.key) || []).length !== 1) return fail(400, 'no_abstain')
  await withLock(payload, round.id, member.id, async (q) => {
    if (on) {
      await q(`DELETE FROM jury_marks WHERE round_id = $1 AND member_id = $2 AND nomination_key = $3 AND kind = 'pick'`, [round.id, member.id, n.key])
      await q(
        `UPDATE jury_ballots SET abstained = (COALESCE(abstained, '[]'::jsonb) - $3::text) || jsonb_build_array($3::text), updated_at = now() WHERE round_id = $1 AND member_id = $2`,
        [round.id, member.id, n.key],
      )
    } else {
      await q(`UPDATE jury_ballots SET abstained = COALESCE(abstained, '[]'::jsonb) - $3::text, updated_at = now() WHERE round_id = $1 AND member_id = $2`, [round.id, member.id, n.key])
    }
  })
  if (on) await log(payload, { member: member.id, round: round.id, action: 'abstain', ip: await clientIp() })
  return ok({ ok: true })
}
