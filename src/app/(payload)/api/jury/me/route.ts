/* GET /api/jury/me — имя, язык, раунд, дедлайн (с учётом личного), статус бюллетеня. */
import { apiContext, ballotOf, deadlineOf, fail, langFor, ok } from '@/jury/server'

export async function GET() {
  const { payload, member, round, state } = await apiContext()
  if (!member) return fail(401, 'unauthorized')
  const b = round ? (await ballotOf(payload, round.id, member.id)).ballot : null
  return ok({
    name: member.name,
    lang: await langFor(member),
    round: round ? { id: round.id, title: round.title, opensAt: round.opensAt, state } : null,
    deadline: round ? deadlineOf(round)?.toISOString() || null : null,
    registered: member.registered,
    ballot: b,
  })
}
