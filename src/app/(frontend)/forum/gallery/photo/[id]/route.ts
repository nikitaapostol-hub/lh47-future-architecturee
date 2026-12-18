/* Скачивание фото из галереи форума: отдаём кадр в высоком качестве (2560 px по длинной стороне)
   под понятным именем файла. Сам файл берётся у источника (галерея InStyle или папка фотографа),
   у нас хранятся только сжатые версии для просмотра. */
import { GAL_SRC } from '@/lib/gallery-src'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const base = GAL_SRC[id]
  if (!base) return new Response('Not found', { status: 404 })
  const r = await fetch(base + '=s2560', { cache: 'no-store' })
  if (!r.ok || !r.body) return new Response('Photo is unavailable', { status: 502 })
  return new Response(r.body, { headers: { 'Content-Type': 'image/jpeg', 'Content-Disposition': `attachment; filename="Future-Architecture-Forum-2026-${id}.jpg"`, 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' } })
}
