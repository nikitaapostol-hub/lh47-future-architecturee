/* Голосование жюри — серверная часть: кто вошёл, какой раунд, какие проекты,
   запись выбора. Всё, что уходит в браузер жюри, собирается здесь из разрешённых полей:
   контакты, заметки команды, UTM и пути файлов в хранилище наружу не попадают. */
import { getPayload, type Payload } from 'payload'
import config from '@payload-config'
import { cookies, headers } from 'next/headers'
import { SESSION_COOKIE, readSession } from './crypto'
import { cleanDesc, cleanTitle, coverOf, eligible, juryFiles, nomKeyOfApp, seededOrder, STUDENT_KEY } from './rules'
import { ru } from '@/i18n/ru'
import { ro } from '@/i18n/ro'
import { en } from '@/i18n/en'
import type { JLang } from './texts'

export const payloadP = () => getPayload({ config })

export const LANG_COOKIE = 'fa_jury_lang'
const LANGS: JLang[] = ['ru', 'ro', 'en']

export type Member = { id: number; name: string; email: string; lang: JLang; active: boolean; registered: boolean; codeHash: string }
export type Round = any
export type State = 'none' | 'before' | 'open' | 'closed'

/** Член жюри по cookie сессии; null — нет сессии, сессия устарела, код заменён или доступ отключён. */
export async function currentMember(payload?: Payload): Promise<Member | null> {
  const jar = await cookies()
  const s = readSession(jar.get(SESSION_COOKIE)?.value)
  if (!s) return null
  const p = payload || (await payloadP())
  const r = await (p.db as any).pool.query('SELECT id, name, email, lang, active, code_hash, registered_at FROM jury_members WHERE id = $1', [Number(s.memberId)])
  const m = r.rows[0]
  if (!m || m.active === false || !m.code_hash || String(m.code_hash).slice(0, 12) !== s.tv) return null
  return { id: m.id, name: m.name || '', email: m.email || '', lang: (m.lang || 'ru') as JLang, active: m.active !== false, registered: Boolean(m.registered_at && m.name), codeHash: m.code_hash }
}

export async function langFor(member?: Member | null): Promise<JLang> {
  const v = (await cookies()).get(LANG_COOKIE)?.value as JLang
  if (LANGS.includes(v)) return v
  return member?.lang && LANGS.includes(member.lang) ? member.lang : 'ru'
}

/** Этап для жюри: открытый, иначе последний созданный (кроме черновиков). */
export async function activeRound(payload: Payload): Promise<Round | null> {
  const open = await payload.find({ collection: 'jury-rounds', where: { status: { equals: 'open' } }, limit: 1, depth: 0, overrideAccess: true })
  if (open.docs[0]) return open.docs[0]
  const any = await payload.find({ collection: 'jury-rounds', where: { status: { not_equals: 'draft' } }, sort: '-createdAt', limit: 1, depth: 0, overrideAccess: true })
  return any.docs[0] || null
}

export const isFinal = (round: Round | null) => Boolean(round?.sourceRound)
export const deadlineOf = (round: Round) => (round?.closesAt ? new Date(round.closesAt) : null)

/** Этап открыт, пока у него статус «Открыт» (и, если команда задала даты, — внутри них). */
export function stateOf(round: Round | null, _member?: Member | null, now = new Date()): State {
  if (!round) return 'none'
  if (round.status === 'closed' || round.status === 'final') return 'closed'
  if (round.status === 'draft') return 'before'
  if (round.opensAt && now < new Date(round.opensAt)) return 'before'
  const dl = deadlineOf(round)
  if (dl && now > dl) return 'closed'
  return 'open'
}

export const enabledNoms = (round: Round) => (Array.isArray(round?.nominations) ? round.nominations : []).filter((n: any) => n.enabled !== false)

/* ——— Названия номинаций ——— */

export async function nominationTitles(payload: Payload): Promise<Map<string, Record<JLang, string>>> {
  const m = new Map<string, Record<JLang, string>>()
  try {
    const g: any = await payload.findGlobal({ slug: 'award', depth: 0, overrideAccess: true })
    for (const n of Array.isArray(g?.nominationList) ? g.nominationList : []) {
      const r = String(n?.title?.ru || '').trim()
      if (r) m.set(r, { ru: r, ro: n.title.ro || r, en: n.title.en || r })
    }
  } catch {}
  m.set(ru.aSpec1, { ru: ru.aSpec1, ro: ro.aSpec1, en: en.aSpec1 })
  m.set(ru.aSpec2, { ru: ru.aSpec2, ro: ro.aSpec2, en: en.aSpec2 })
  m.set(STUDENT_KEY, { ru: ru.aStudent, ro: ro.aStudent, en: en.aStudent })
  return m
}
export const titleOf = (titles: Map<string, Record<JLang, string>>, key: string, lang: JLang) => titles.get(key)?.[lang] || titles.get(key)?.ru || key

/* ——— Проекты ——— */

const SELECT = {
  track: true, nomination: true, project: true, name: true, org: true, faculty: true, location: true, area: true, year: true,
  desc: true, juryDesc: true, files: true, url: true, status: true, juryEligible: true, juryCover: true, juryHiddenFiles: true,
  finalistRound: true, createdAt: true, juryDerived: true,
} as any

/** Заявки раунда по номинациям (только допущенные и только включённые номинации). */
export async function roundApps(payload: Payload, round: Round): Promise<Map<string, any[]>> {
  const { docs } = await payload.find({ collection: 'award-applications', depth: 0, limit: 5000, pagination: false, overrideAccess: true, select: SELECT, sort: 'createdAt' })
  const keys = enabledNoms(round).map((n: any) => n.key)
  const out = new Map<string, any[]>(keys.map((k: string) => [k, []]))
  for (const d of docs as any[]) {
    if (!eligible(d)) continue
    if (round.sourceRound && String(d.finalistRound) !== String(typeof round.sourceRound === 'object' ? round.sourceRound.id : round.sourceRound)) continue
    const k = nomKeyOfApp(d)
    if (out.has(k)) out.get(k)!.push(d)
  }
  return out
}

/** Номер «№ 07»: из раунда; если заявку допустили позже открытия — по порядку подачи. */
export function numberOf(round: Round, list: any[], d: any) {
  const nums = round?.numbers || {}
  const n = nums[d.id]
  if (n) return String(n)
  // заявку допустили после открытия этапа: следующий свободный номер в номинации, по порядку подачи
  const max = Math.max(0, ...list.map((x) => Number(nums[x.id]) || 0))
  const late = list.filter((x) => !nums[x.id])
  return String(max + late.indexOf(d) + 1).padStart(2, '0')
}

/** Что приложено к проекту: число фото, PDF, архивов и ссылок на материалы. */
export type Media = { images: number; pdfs: number; zips: number; links: number }
export type Card = {
  id: number; num: string; title: string; authors: string; org: string; location: string; year: string; area: string; cover: string | null
  media: Media
}
export type Project = Card & {
  nominationKey: string; desc: string; links: string[]; faculty: string; student: boolean
  files: { fileId: string; kind: string; name: string }[]
}

export function toCard(round: Round, list: any[], d: any): Card {
  const show = round?.showAuthors !== false
  return {
    id: d.id,
    num: numberOf(round, list, d),
    title: cleanTitle(d.project),
    authors: show ? String(d.name || '').trim() : '',
    org: show ? String(d.org || '').trim() : '',
    location: String(d.location || '').trim(),
    year: String(d.year || '').trim(),
    area: String(d.area || '').trim(),
    cover: coverOf(d)?.fileId || null,
    media: mediaOf(d),
  }
}
export function mediaOf(d: any): Media {
  const files = juryFiles(d)
  const desc = String(d.juryDesc || '').trim() || cleanDesc(d.desc)
  return {
    images: files.filter((f) => f.kind === 'image').length,
    pdfs: files.filter((f) => f.kind === 'pdf').length,
    zips: files.filter((f) => f.kind === 'zip' || f.kind === 'other').length,
    links: 0,
  }
}
export function toProject(round: Round, list: any[], d: any): Project {
  const show = round?.showAuthors !== false
  return {
    ...toCard(round, list, d),
    nominationKey: nomKeyOfApp(d),
    student: nomKeyOfApp(d) === STUDENT_KEY,
    faculty: show ? String(d.faculty || '').trim() : '',
    desc: cleanDesc(String(d.juryDesc || '').trim() || d.desc),
    links: [],
    files: juryFiles(d).map((f) => ({ fileId: f.fileId, kind: f.kind, name: f.name })),
  }
}

export const orderFor = (memberId: number | string, key: string, list: any[]) => seededOrder(list, `${memberId}:${key}`)

/* ——— Отметки и бюллетень ——— */

export type Ballot = { status: 'draft' | 'submitted'; submittedAt: string | null; abstained: string[] }
export type MarkRow = { application_id: number; nomination_key: string; kind: 'pick' | 'conflict'; comment: string | null }

export async function ballotOf(payload: Payload, roundId: number, memberId: number): Promise<{ ballot: Ballot; marks: MarkRow[] }> {
  const pool = (payload.db as any).pool
  const b = await pool.query('SELECT status, submitted_at, abstained FROM jury_ballots WHERE round_id = $1 AND member_id = $2', [roundId, memberId])
  const m = await pool.query('SELECT application_id, nomination_key, kind, comment FROM jury_marks WHERE round_id = $1 AND member_id = $2', [roundId, memberId])
  const row = b.rows[0]
  return {
    ballot: { status: row?.status || 'draft', submittedAt: row?.submitted_at ? new Date(row.submitted_at).toISOString() : null, abstained: Array.isArray(row?.abstained) ? row.abstained : [] },
    marks: m.rows,
  }
}

export async function clientIp() {
  const h = await headers()
  return (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || ''
}

export async function log(payload: Payload, a: { member?: number | null; round?: number | null; action: string; app?: number | null; ip?: string }) {
  try {
    await (payload.db as any).pool.query(
      'INSERT INTO jury_log (member_id, round_id, action, application_id, ip, at) VALUES ($1, $2, $3, $4, $5, now())',
      [a.member ?? null, a.round ?? null, a.action, a.app ?? null, a.ip || null],
    )
  } catch (e) {
    payload.logger.error({ msg: '[jury] журнал не записан', err: (e as Error).message })
  }
}

/** Всё в одной транзакции под блокировкой (раунд, член жюри): квота не превышается
    даже при одновременных запросах. */
export async function withLock<T>(payload: Payload, roundId: number, memberId: number, fn: (q: (sql: string, p?: any[]) => Promise<any>) => Promise<T>): Promise<T> {
  const client = await (payload.db as any).pool.connect()
  try {
    await client.query('BEGIN')
    await client.query('SELECT pg_advisory_xact_lock($1, $2)', [roundId, memberId])
    await client.query(
      `INSERT INTO jury_ballots (round_id, member_id, status, abstained) VALUES ($1, $2, 'draft', '[]'::jsonb) ON CONFLICT (round_id, member_id) DO NOTHING`,
      [roundId, memberId],
    )
    const out = await fn((sql, p) => client.query(sql, p))
    await client.query('COMMIT')
    return out
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {})
    throw e
  } finally {
    client.release()
  }
}

/** Ответ API с ошибкой. */
export const fail = (status: number, error: string, extra: object = {}) => Response.json({ error, ...extra }, { status, headers: { 'Cache-Control': 'no-store' } })
export const ok = (data: object) => Response.json(data, { headers: { 'Cache-Control': 'no-store' } })

/** Контекст API жюри: член жюри, раунд, состояние. */
export async function apiContext() {
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) return { payload, member: null, round: null, state: 'none' as State }
  const round = await activeRound(payload)
  return { payload, member, round, state: stateOf(round, member) }
}
