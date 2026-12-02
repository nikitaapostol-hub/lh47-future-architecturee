/* POST /api/jury/submit — «Сохранить ответы»: если голос есть не во всех категориях,
   отвечает списком таких категорий; иначе ответы сохранены, письмо-подтверждение (если указан email). */
import { clientIp, currentMember, fail, langFor, log, ok, payloadP, stateOf, withLock, activeRound } from '@/jury/server'
import { reviewView } from '@/jury/views'
import { sendConfirmation } from '@/jury/mail'

export async function POST() {
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) return fail(401, 'unauthorized')
  if (!member.registered) return fail(403, 'register')
  const round = await activeRound(payload)
  if (!round || stateOf(round, member) !== 'open') return fail(403, 'closed')
  const lang = await langFor(member)
  const v = await reviewView(payload, member, lang)
  const missing = v.noms.filter((n) => n.status === 'new').map((n) => n.title)
  if (missing.length) return fail(409, 'incomplete', { missing })
  const at = await withLock(payload, round.id, member.id, async (q) => {
    const r = await q(`UPDATE jury_ballots SET status = 'submitted', submitted_at = now(), updated_at = now() WHERE round_id = $1 AND member_id = $2 RETURNING submitted_at`, [round.id, member.id])
    return r.rows[0]?.submitted_at as Date
  })
  await log(payload, { member: member.id, round: round.id, action: 'submit', ip: await clientIp() })
  if (member.email) await sendConfirmation(payload, member, lang, v, new Date(at))
  return ok({ submittedAt: new Date(at).toISOString() })
}
