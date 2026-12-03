/* POST /api/jury-admin/finish {round} — «Завершить голосование»: этап закрывается,
   жюри видит «Голосование завершено». */
import { payloadP } from '@/jury/server'
import { requireTeam } from '@/jury/results'

export async function POST(request: Request) {
  const payload = await payloadP()
  const user = await requireTeam(payload, request.headers)
  if (!user) return new Response('Not found', { status: 404 })
  const { round } = await request.json().catch(() => ({}) as any)
  await payload.update({ collection: 'jury-rounds', id: Number(round), data: { status: 'closed' } as any, overrideAccess: true, user })
  return Response.json({ ok: true })
}
