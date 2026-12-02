/* POST /api/jury-admin/finalist {round, application, on} — отметить финалиста или снять отметку.
   Отметка ставит заявке статус «Финалист» и раунд; снятие возвращает статус «Принята». */
import { payloadP } from '@/jury/server'
import { requireTeam } from '@/jury/results'

export async function POST(request: Request) {
  const payload = await payloadP()
  const user = await requireTeam(payload, request.headers)
  if (!user) return new Response('Not found', { status: 404 })
  const { round, application, on } = await request.json().catch(() => ({}) as any)
  if (!round || !application) return Response.json({ error: 'bad_request' }, { status: 400 })
  const app: any = await payload.findByID({ collection: 'award-applications', id: application, depth: 0, overrideAccess: true })
  const data: any = on
    ? { status: 'finalist', finalistRound: Number(round) }
    : { finalistRound: null, ...(app.status === 'finalist' ? { status: 'accepted' } : {}) }
  await payload.update({ collection: 'award-applications', id: application, data, overrideAccess: true, user })
  return Response.json({ ok: true })
}
