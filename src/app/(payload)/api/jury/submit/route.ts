/* POST /api/jury/submit — все номинации заполнены → голос отправлен, письмо-подтверждение. */
import { clientIp, currentMember, fail, langFor, log, ok, payloadP, stateOf, withLock, activeRound } from '@/jury/server'
import { reviewView } from '@/jury/views'
import { sendConfirmation } from '@/jury/mail'

export async function POST() {
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) return fail(401, 'unauthorized')
  const round = await activeRound(payload)
  if (!round || stateOf(round, member) !== 'open') return fail(403, 'closed')
  const lang = await langFor(member)
  const v = await reviewView(payload, member, lang)
  if (v.noms.some((n) => n.status === 'new')) return fail(409, 'incomplete')
  const at = await withLock(payload, round.id, member.id, async (q) => {
    const r = await q(`UPDATE jury_ballots SET status = 'submitted', submitted_at = now(), updated_at = now() WHERE round_id = $1 AND member_id = $2 RETURNING submitted_at`, [round.id, member.id])
    return r.rows[0]?.submitted_at as Date
  })
  await log(payload, { member: member.id, round: round.id, action: 'submit', ip: await clientIp() })
  await sendConfirmation(payload, member, lang, v, new Date(at))
  return ok({ submittedAt: new Date(at).toISOString() })
}
