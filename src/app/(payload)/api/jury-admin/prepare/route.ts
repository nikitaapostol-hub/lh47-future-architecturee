/* Подготовка материалов для жюри (только команда).
   GET  — заявки, где есть PDF или архивы, ещё не разложенные на картинки.
   POST {app} — подготовить следующий файл заявки: PDF → страницы, ZIP → фото и страницы PDF из него.
   Ответ left — сколько файлов заявки ещё ждёт; кнопка вызывает снова, пока не станет 0. */
import { get, put } from '@vercel/blob'
import { payloadP } from '@/jury/server'
import { requireTeam } from '@/jury/results'
import { pending, prepareApp } from '@/jury/prepare'

export const maxDuration = 300

const SELECT = { files: true, juryDerived: true, juryDerivedFailed: true, project: true } as any

export async function GET(request: Request) {
  const payload = await payloadP()
  if (!(await requireTeam(payload, request.headers))) return new Response('Not found', { status: 404 })
  const { docs } = await payload.find({ collection: 'award-applications', depth: 0, limit: 5000, pagination: false, overrideAccess: true, select: SELECT })
  const todo = (docs as any[]).map((d) => ({ id: d.id, title: d.project || '', files: pending(d).length })).filter((x) => x.files > 0)
  return Response.json({ todo })
}

export async function POST(request: Request) {
  const payload = await payloadP()
  const user = await requireTeam(payload, request.headers)
  if (!user) return new Response('Not found', { status: 404 })
  if (!process.env.BLOB_READ_WRITE_TOKEN) return Response.json({ error: 'Хранилище не подключено' }, { status: 503 })
  const { app } = await request.json().catch(() => ({}) as any)
  const d: any = await payload.findByID({ collection: 'award-applications', id: Number(app), depth: 0, overrideAccess: true, select: SELECT }).catch(() => null)
  if (!d) return Response.json({ error: 'Заявка не найдена' }, { status: 404 })
  const before = Array.isArray(d.juryDerived) ? d.juryDerived.length : 0
  const { derived, failed } = await prepareApp(d, {
    get: async (p) => {
      const r = await get(p, { access: 'private' }).catch(() => null)
      if (!r || r.statusCode !== 200) return null
      return Buffer.from(await new Response(r.stream).arrayBuffer())
    },
    put: async (p, buf) => {
      await put(p, buf, { access: 'private', contentType: 'image/webp', addRandomSuffix: false, allowOverwrite: true })
    },
  }, 1)
  const prevFailed: string[] = Array.isArray(d.juryDerivedFailed) ? d.juryDerivedFailed : []
  await payload.update({
    collection: 'award-applications',
    id: d.id,
    data: { juryDerived: derived, juryDerivedFailed: [...new Set([...prevFailed, ...failed])] } as any,
    overrideAccess: true,
    user,
    context: { skipRevalidate: true },
  })
  const left = pending({ ...d, juryDerived: derived, juryDerivedFailed: [...prevFailed, ...failed] }).length
  return Response.json({ ok: true, added: derived.length - before, failed: failed.length, left })
}
