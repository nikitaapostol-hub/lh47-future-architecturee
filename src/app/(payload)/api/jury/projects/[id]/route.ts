/* GET /api/jury/projects/:id — проект целиком: только поля для жюри, файлы по id. */
import { currentMember, fail, langFor, ok, payloadP } from '@/jury/server'
import { projectView } from '@/jury/views'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) return fail(401, 'unauthorized')
  if (!member.registered) return fail(403, 'register')
  const v = await projectView(payload, member, await langFor(member), Number(id))
  return v ? ok(v) : fail(404, 'not_found')
}
