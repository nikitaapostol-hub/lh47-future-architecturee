/* Голосование жюри: правила и разбор данных заявки. Без обращения к базе. */
import { fileIdOf } from './crypto'

export const STUDENT_KEY = 'student'
export const isStudent = (d: any) => /студ/i.test(String(d?.track || ''))
/** Ключ номинации заявки: русское название номинации, для студенческого конкурса — student. */
export const nomKeyOfApp = (d: any) => (isStudent(d) ? STUDENT_KEY : String(d?.nomination || '').trim())

/** Сколько проектов выбирает член жюри в категории: 2–3 заявки — 1, 4–10 — 2, больше 10 — 3.
    Категория с одной заявкой — «Допущен к награде / Не допущен». В админке квоту можно поменять. */
export function defaultQuota(count: number) {
  if (count <= 3) return 1
  if (count <= 10) return 2
  return 3
}

/** Заявка допущена к голосованию: отметка в заявке и статус не «Отклонена». */
export const eligible = (d: any) => d?.juryEligible !== false && d?.status !== 'declined'

export type JuryFile = { fileId: string; name: string; ext: string; kind: 'image' | 'pdf' | 'zip' | 'other'; path: string }

const kindOf = (ext: string): JuryFile['kind'] =>
  ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext) ? 'image' : ext === 'pdf' ? 'pdf' : ext === 'zip' ? 'zip' : 'other'

/** Поле «Файлы проекта»: строки «имя — ссылка /api/attach?p=…». */
export function parseFiles(files: unknown): JuryFile[] {
  const out: JuryFile[] = []
  for (const raw of String(files || '').split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const m = line.match(/^(.*?)\s+[—–-]\s+(\S+)$/)
    if (!m) continue
    let path = ''
    try {
      path = new URL(m[2], 'https://x').searchParams.get('p') || ''
    } catch {}
    if (!path.startsWith('applications/') || path.includes('..')) continue
    const name = m[1].trim() || path.split('/').pop() || 'file'
    const ext = (name.match(/\.([a-z0-9]+)$/i)?.[1] || path.match(/\.([a-z0-9]+)$/i)?.[1] || '').toLowerCase()
    out.push({ fileId: fileIdOf(path), name, ext, kind: kindOf(ext), path })
  }
  return out
}

/** Файлы, которые видит жюри: без скрытых командой, обложка — первой.
    PDF и архивы, уже разложенные на картинки (juryDerived), заменяются этими картинками. */
export function juryFiles(d: any): JuryFile[] {
  const hidden: string[] = Array.isArray(d?.juryHiddenFiles) ? d.juryHiddenFiles : []
  const derived: { fileId: string; name: string; path: string; from: string }[] = Array.isArray(d?.juryDerived) ? d.juryDerived : []
  const out: JuryFile[] = []
  for (const f of parseFiles(d?.files)) {
    if (hidden.includes(f.fileId)) continue
    const pages = derived.filter((x) => x.from === f.fileId && x.path?.startsWith('jury-derived/'))
    if (pages.length) for (const x of pages) out.push({ fileId: x.fileId, name: x.name, ext: 'webp', kind: 'image', path: x.path })
    else out.push(f)
  }
  const list = out
  const cover = d?.juryCover && list.find((f) => f.fileId === d.juryCover && f.kind === 'image')
  return cover ? [cover, ...list.filter((f) => f !== cover)] : list
}
export const coverOf = (d: any) => juryFiles(d).find((f) => f.kind === 'image') || null

/** Описание для жюри: без email, телефонов и ссылок. Материалы по ссылкам команда загружает
    в заявку («Файлы проекта»), и жюри видит их в галерее — ссылки наружу не нужны.
    Строки, от которых после удаления ссылки остался только заголовок («Материалы:»), тоже убираются. */
const URL_RE = /(?:https?:\/\/|www\.)[^\s<>"')]+/gi
const SOCIAL_RE = /(?:^|\.|\/\/)(instagram\.com|facebook\.com|fb\.com|fb\.me|t\.me|telegram\.me|wa\.me|vk\.com|tiktok\.com|linkedin\.com)(?:\/|$)/i
const isPhone = (m: string) => {
  const dg = m.replace(/\D/g, '')
  if (dg.length < 8 || dg.length > 15) return false
  if (/^\s*\d{4}\s*[-–]\s*\d{4}\s*$/.test(m)) return false // годы «2019-2023»
  return /^\s*\+/.test(m) || dg.startsWith('0') || dg.startsWith('373') || dg.length >= 10
}
/** Название проекта без ссылок: «… ( în detalii pe Behance - https://… )» → «…». */
export function cleanTitle(v: unknown) {
  return String(v || '')
    .replace(/\s*[(\[][^)\]]*(https?:\/\/|www\.)[^)\]]*[)\]]/gi, '')
    .replace(/(https?:\/\/|www\.)\S+/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function cleanDesc(v: unknown) {
  return String(v || '')
    .replace(URL_RE, ' ')
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '')
    .replace(/(^|\s)@[\w.]{3,}/g, '$1')
    .replace(/\+?\d[\d\s().-]{6,}\d/g, (m) => (isPhone(m) ? '' : m))
    .split('\n')
    .map((l) => l.replace(/[ \t]{2,}/g, ' ').trim())
    .filter((l, i, a) => !/^[^.!?]{0,60}[:：]\s*$/.test(l) && !(l === '' && a[i - 1] === ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Ссылки из текста описания (кроме соцсетей) — для строки «Ссылка на материалы». */
export function linksOf(v: unknown): string[] {
  const out: string[] = []
  for (const m of String(v || '').matchAll(URL_RE)) {
    const u = m[0].replace(/[.,;:!?]+$/, '')
    const href = /^https?:/i.test(u) ? u : 'https://' + u
    if (!SOCIAL_RE.test(href) && !out.includes(href)) out.push(href)
  }
  return out
}

/** Порядок проектов — случайный, но постоянный для каждого члена жюри. */
export function seededOrder<T extends { id: any }>(list: T[], seed: string): T[] {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  let a = h >>> 0
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const out = [...list].sort((x, y) => Number(x.id) - Number(y.id))
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
