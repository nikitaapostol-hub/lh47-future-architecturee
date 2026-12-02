/* GET /api/jury/review — весь выбор по номинациям. */
import { currentMember, fail, langFor, ok, payloadP } from '@/jury/server'
import { reviewView } from '@/jury/views'

export async function GET() {
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) return fail(401, 'unauthorized')
  return ok(await reviewView(payload, member, await langFor(member)))
}
