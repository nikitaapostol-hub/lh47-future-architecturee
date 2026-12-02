/* GET /api/jury/file/:fileId?w=480|1600 — файл проекта для жюри.
   Отдаёт только вошедшему члену жюри (раунд открыт или закрыт, заявка допущена и в раунде)
   или вошедшему в админку. Путь в хранилище наружу не уходит. Остальным — 404.
   w=480 / w=1600 — сжатая копия WebP (sharp), кэшируется в том же приватном хранилище
   по пути jury-cache/<fileId>-<w>.webp. Без w — оригинал. ?info=1 — только размер. */
import { get, head, put } from '@vercel/blob'
import sharp from 'sharp'
import { currentMember, payloadP, activeRound, stateOf, roundApps } from '@/jury/server'
import { juryFiles, parseFiles } from '@/jury/rules'

const notFound = () => new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
const WIDTHS = [480, 1600]

async function findFile(fileId: string, reqHeaders: Headers) {
  const payload = await payloadP()
  const { user } = await payload.auth({ headers: reqHeaders })
  if (user) {
    const { docs } = await payload.find({ collection: 'award-applications', depth: 0, limit: 5000, pagination: false, overrideAccess: true, select: { files: true, juryDerived: true } as any })
    for (const d of docs as any[]) {
      const f = parseFiles(d.files).find((x) => x.fileId === fileId) || juryFiles(d).find((x) => x.fileId === fileId)
      if (f) return f
    }
    return null
  }
  const member = await currentMember(payload)
  if (!member || !member.registered) return null
  const round = await activeRound(payload)
  const st = stateOf(round, member)
  if (st !== 'open' && st !== 'closed') return null
  for (const list of (await roundApps(payload, round)).values()) {
    for (const d of list) {
      const f = juryFiles(d).find((x) => x.fileId === fileId)
      if (f) return f
    }
  }
  return null
}

export async function GET(request: Request, { params }: { params: Promise<{ fileId: string }> }) {
  const { fileId } = await params
  if (!/^[a-f0-9]{16}$/.test(fileId)) return notFound()
  const f = await findFile(fileId, request.headers)
  if (!f) return notFound()
  if (!process.env.BLOB_READ_WRITE_TOKEN) return new Response('Storage is not configured', { status: 503 })

  const url = new URL(request.url)
  const headersBase = { 'Cache-Control': 'private, max-age=3600', 'X-Robots-Tag': 'noindex' }

  if (url.searchParams.get('info')) {
    try {
      const h = await head(f.path)
      return Response.json({ size: h.size }, { headers: headersBase })
    } catch {
      return notFound()
    }
  }

  const w = Number(url.searchParams.get('w'))
  if (f.kind === 'image' && WIDTHS.includes(w)) {
    const cachePath = `jury-cache/${fileId}-${w}.webp`
    const cached = await get(cachePath, { access: 'private' }).catch(() => null)
    if (cached && cached.statusCode === 200) {
      return new Response(cached.stream, { headers: { ...headersBase, 'Content-Type': 'image/webp' } })
    }
    const src = await get(f.path, { access: 'private' }).catch(() => null)
    if (!src || src.statusCode !== 200) return notFound()
    const buf = Buffer.from(await new Response(src.stream).arrayBuffer())
    const out = await sharp(buf).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: w > 1000 ? 80 : 72 }).toBuffer()
    put(cachePath, out, { access: 'private', contentType: 'image/webp', addRandomSuffix: false, allowOverwrite: true }).catch(() => {})
    return new Response(new Uint8Array(out), { headers: { ...headersBase, 'Content-Type': 'image/webp' } })
  }

  const res = await get(f.path, { access: 'private' }).catch(() => null)
  if (!res || res.statusCode !== 200) return notFound()
  const dl = url.searchParams.get('dl') === '1'
  return new Response(res.stream, {
    headers: {
      ...headersBase,
      'Content-Type': res.blob.contentType || 'application/octet-stream',
      'Content-Disposition': `${dl ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(f.name)}`,
    },
  })
}
