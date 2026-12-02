/* GET /api/jury/nominations/:key/projects — карточки номинации в порядке этого члена жюри. */
import { currentMember, fail, langFor, ok, payloadP } from '@/jury/server'
import { nominationView } from '@/jury/views'

export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) return fail(401, 'unauthorized')
  if (!member.registered) return fail(403, 'register')
  const v = await nominationView(payload, member, await langFor(member), Number(key))
  return v ? ok(v) : fail(404, 'not_found')
}
