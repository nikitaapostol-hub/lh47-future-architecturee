/* POST /api/jury-admin/final {round} — «Перейти в финал».
   Финалисты отбираются по голосам (правило — в roundResults: в каждой категории столько проектов,
   сколько звёзд было у жюри, при ничьей на границе — все с равным числом; один проект — если
   «Допущен к награде» у большинства). Этап закрывается, открывается «Финал» (по одному выбору
   в категории), всем зарегистрированным членам жюри с email уходит письмо «Этап финала начался». */
import { payloadP } from '@/jury/server'
import { requireTeam, roundResults } from '@/jury/results'
import { sendFinalStarted } from '@/jury/mail'

export const maxDuration = 120

export async function POST(request: Request) {
  const payload = await payloadP()
  const user = await requireTeam(payload, request.headers)
  if (!user) return new Response('Not found', { status: 404 })
  const { round } = await request.json().catch(() => ({}) as any)
  const src: any = await payload.findByID({ collection: 'jury-rounds', id: Number(round), depth: 0, overrideAccess: true }).catch(() => null)
  if (!src) return Response.json({ error: 'Этап не найден' }, { status: 404 })
  if (src.sourceRound) return Response.json({ error: 'Это уже финал' }, { status: 400 })
  const r = await roundResults(payload, src.id)
  if (!r.submittedCount) return Response.json({ error: 'Ещё никто не сохранил ответы' }, { status: 400 })
  const pass = new Set(r.noms.flatMap((n) => n.rows.filter((x) => x.pass).map((x) => x.appId)))
  if (!pass.size) return Response.json({ error: 'Нет проектов с голосами' }, { status: 400 })

  // отметки финалистов: ставим прошедшим, снимаем прежние (если были)
  const { docs: marked } = await payload.find({ collection: 'award-applications', where: { finalistRound: { equals: src.id } }, limit: 1000, depth: 0, overrideAccess: true, select: { status: true } as any })
  for (const d of marked as any[])
    if (!pass.has(d.id)) await payload.update({ collection: 'award-applications', id: d.id, data: { finalistRound: null, ...(d.status === 'finalist' ? { status: 'accepted' } : {}) } as any, overrideAccess: true, user })
  for (const id of pass) await payload.update({ collection: 'award-applications', id, data: { status: 'finalist', finalistRound: src.id } as any, overrideAccess: true, user })

  await payload.update({ collection: 'jury-rounds', id: src.id, data: { status: 'closed' } as any, overrideAccess: true, user })
  const f: any = await payload.create({
    collection: 'jury-rounds',
    data: { title: 'Финал', status: 'open', sourceRound: src.id, showAuthors: src.showAuthors, allowComments: src.allowComments } as any,
    overrideAccess: true,
    user,
  })

  const { rows } = await (payload.db as any).pool.query(
    `SELECT email, lang FROM jury_members WHERE active IS NOT FALSE AND registered_at IS NOT NULL AND email IS NOT NULL AND email <> ''`,
  )
  for (const m of rows) await sendFinalStarted(payload, m)
  return Response.json({ ok: true, id: f.id, finalists: pass.size, sent: rows.length })
}
