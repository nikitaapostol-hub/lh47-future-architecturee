/* Голосование жюри: PDF и архивы заранее превращаются в картинки, чтобы жюри
   ничего не скачивало. PDF раскладывается на страницы, ZIP распаковывается
   (фото и PDF из него тоже идут в галерею, служебные файлы пропускаются).
   Готовые картинки (WebP) лежат в том же приватном хранилище по пути
   jury-derived/<заявка>/<файл>/<NNN>.webp, список — в поле заявки juryDerived.
   Оригиналы заявок не меняются. */
import path from 'path'
import { unzipSync } from 'fflate'
import sharp from 'sharp'
import { fileIdOf } from './crypto'
import { parseFiles } from './rules'

export type Derived = { fileId: string; name: string; path: string; from: string }

const MAX_SIDE = 2400
const MAX_PDF_PAGES = 80
const MAX_ZIP_FILES = 200
const IMG = /\.(jpe?g|png|webp|gif|tiff?)$/i

let pdfjsP: Promise<any> | null = null
async function pdfjs() {
  if (!pdfjsP) {
    pdfjsP = (async () => {
      // воркер в том же потоке: в серверной функции отдельных потоков нет
      ;(globalThis as any).pdfjsWorker = await import('pdfjs-dist/legacy/build/pdf.worker.mjs')
      return import('pdfjs-dist/legacy/build/pdf.mjs')
    })()
  }
  return pdfjsP
}

async function toWebp(buf: Buffer | Uint8Array) {
  return sharp(buf, { limitInputPixels: 400_000_000 }).rotate().resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer()
}

/** Страницы PDF → WebP. */
async function pdfPages(data: Uint8Array): Promise<Buffer[]> {
  const lib = await pdfjs()
  const { createCanvas } = await import('@napi-rs/canvas')
  const doc = await lib.getDocument({
    data,
    standardFontDataUrl: path.join(process.cwd(), 'node_modules/pdfjs-dist/standard_fonts') + '/',
    disableFontFace: true,
    isEvalSupported: false,
  }).promise
  const out: Buffer[] = []
  for (let i = 1; i <= Math.min(doc.numPages, MAX_PDF_PAGES); i++) {
    const page = await doc.getPage(i)
    const vp0 = page.getViewport({ scale: 1 })
    const scale = Math.min(4, MAX_SIDE / Math.max(vp0.width, vp0.height))
    const vp = page.getViewport({ scale })
    const canvas = createCanvas(Math.ceil(vp.width), Math.ceil(vp.height))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    await page.render({ canvasContext: ctx as any, viewport: vp }).promise
    out.push(await sharp(canvas.toBuffer('image/png')).webp({ quality: 82 }).toBuffer())
    page.cleanup()
  }
  await doc.destroy()
  return out
}

export type Storage = {
  get: (p: string) => Promise<Buffer | null>
  put: (p: string, buf: Buffer) => Promise<void>
}

/** Что в заявке ещё не подготовлено: PDF и ZIP без готовых картинок. */
export function pending(app: any): { fileId: string; name: string; kind: string }[] {
  const done = new Set((Array.isArray(app?.juryDerived) ? app.juryDerived : []).map((d: Derived) => d.from))
  const failed = new Set(Array.isArray(app?.juryDerivedFailed) ? app.juryDerivedFailed : [])
  return parseFiles(app?.files).filter((f) => (f.kind === 'pdf' || f.kind === 'zip') && !done.has(f.fileId) && !failed.has(f.fileId))
}

/** Подготовить заявку: не больше maxFiles исходных файлов за раз (чтобы уложиться во время функции).
    Возвращает новый список готовых картинок и то, что не удалось. */
export async function prepareApp(app: any, store: Storage, maxFiles = Infinity) {
  const derived: Derived[] = Array.isArray(app?.juryDerived) ? [...app.juryDerived] : []
  const failed: string[] = []
  const files = parseFiles(app?.files)
  for (const f of pending(app).slice(0, maxFiles)) {
    const src = files.find((x) => x.fileId === f.fileId)!
    const base = `jury-derived/${app.id}/${f.fileId}`
    const stem = src.name.replace(/\.[a-z0-9]+$/i, '')
    const add = async (n: number, buf: Buffer, name: string) => {
      const p = `${base}/${String(n).padStart(3, '0')}.webp`
      await store.put(p, buf)
      derived.push({ fileId: fileIdOf(p), name, path: p, from: f.fileId })
    }
    try {
      const data = await store.get(src.path)
      if (!data) throw new Error('нет файла в хранилище')
      let n = 0
      if (f.kind === 'pdf') {
        const pages = await pdfPages(new Uint8Array(data))
        for (let i = 0; i < pages.length; i++) await add(++n, pages[i], pages.length > 1 ? `${stem} — ${i + 1}/${pages.length}` : stem)
      } else {
        const entries = Object.entries(unzipSync(new Uint8Array(data)))
          .filter(([name, buf]) => buf.length > 0 && !name.endsWith('/') && !/(^|\/)(__MACOSX|\.DS_Store)|(^|\/)\._/.test(name))
          .sort(([a], [b]) => a.localeCompare(b, 'ru', { numeric: true }))
          .slice(0, MAX_ZIP_FILES)
        for (const [name, buf] of entries) {
          const short = name.split('/').pop() || name
          try {
            if (IMG.test(name)) await add(++n, await toWebp(buf), short)
            else if (/\.pdf$/i.test(name)) {
              const pages = await pdfPages(buf)
              const st = short.replace(/\.pdf$/i, '')
              for (let i = 0; i < pages.length; i++) await add(++n, pages[i], pages.length > 1 ? `${st} — ${i + 1}/${pages.length}` : st)
            }
          } catch {
            /* повреждённый файл внутри архива — пропускаем */
          }
        }
      }
      if (n === 0) failed.push(f.fileId)
    } catch {
      failed.push(f.fileId)
    }
  }
  return { derived, failed }
}
