/* GET /api/jury/review — весь выбор по номинациям. */
import { currentMember, fail, langFor, ok, payloadP } from '@/jury/server'
import { reviewView } from '@/jury/views'

export async function GET() {
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) return fail(401, 'unauthorized')
  if (!member.registered) return fail(403, 'register')
  return ok(await reviewView(payload, member, await langFor(member)))
}
