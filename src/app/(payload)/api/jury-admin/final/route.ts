/* POST /api/jury-admin/final {round} — запустить финал: этап закрывается, создаётся этап «Финал»
   с отмеченными финалистами, по одному выбору в категории. */
import { payloadP } from '@/jury/server'
import { requireTeam } from '@/jury/results'

export async function POST(request: Request) {
  const payload = await payloadP()
  const user = await requireTeam(payload, request.headers)
  if (!user) return new Response('Not found', { status: 404 })
  const { round } = await request.json().catch(() => ({}) as any)
  const src: any = await payload.findByID({ collection: 'jury-rounds', id: Number(round), depth: 0, overrideAccess: true }).catch(() => null)
  if (!src) return Response.json({ error: 'Этап не найден' }, { status: 404 })
  const fin = await payload.count({ collection: 'award-applications', where: { finalistRound: { equals: src.id } }, overrideAccess: true })
  if (!fin.totalDocs) return Response.json({ error: 'Сначала отметьте финалистов' }, { status: 400 })
  await payload.update({ collection: 'jury-rounds', id: src.id, data: { status: 'closed' } as any, overrideAccess: true, user })
  const f: any = await payload.create({
    collection: 'jury-rounds',
    data: { title: 'Финал', status: 'open', sourceRound: src.id, showAuthors: src.showAuthors, allowComments: src.allowComments } as any,
    overrideAccess: true,
    user,
  })
  return Response.json({ ok: true, id: f.id })
}
