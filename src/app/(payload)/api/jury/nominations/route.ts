/* GET /api/jury/nominations — номинации раунда: название, описание, число проектов, квота, сколько выбрано. */
import { fail, langFor, ok, payloadP, currentMember } from '@/jury/server'
import { homeView } from '@/jury/views'

export async function GET() {
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) return fail(401, 'unauthorized')
  return ok(await homeView(payload, member, await langFor(member)))
}
