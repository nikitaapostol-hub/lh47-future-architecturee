/* Голосование жюри — данные для экранов. Одни и те же функции используют
   страницы /jury и API /api/jury/*. */
import { DICTS } from './texts'
import type { Payload } from 'payload'
import {
  activeRound, ballotOf, deadlineOf, enabledNoms, isFinal, nominationTitles, orderFor, roundApps, stateOf, titleOf, toCard, toProject,
  type Card, type Member, type Project, type State,
} from './server'
import type { JLang } from './texts'

export type NomStatus = 'new' | 'partial' | 'done' | 'abst'

export type Base = {
  state: State
  final: boolean
  deadline: string | null
  opensAt: string | null
  roundId: number | null
  submittedAt: string | null
  allowComments: boolean
}

async function base(payload: Payload, member: Member) {
  const round = await activeRound(payload)
  const state = stateOf(round, member)
  const dl = round ? deadlineOf(round) : null
  const b: Base = {
    state,
    final: isFinal(round),
    deadline: dl ? dl.toISOString() : null,
    opensAt: round?.opensAt || null,
    roundId: round?.id ?? null,
    submittedAt: null,
    allowComments: round?.allowComments !== false,
  }
  return { round, b }
}

type NomInfo = {
  idx: number; key: string; title: string; description: string; quota: number; count: number; single: boolean
  picks: number[]; conflicts: number[]; abstained: boolean; status: NomStatus
}

async function loadAll(payload: Payload, member: Member, lang: JLang) {
  const { round, b } = await base(payload, member)
  if (!round || b.state === 'none') return { round, b, noms: [] as NomInfo[], apps: new Map<string, any[]>(), ballot: null as any, marks: [] as any[] }
  const [apps, titles, bm] = await Promise.all([roundApps(payload, round), nominationTitles(payload), ballotOf(payload, round.id, member.id)])
  b.submittedAt = bm.ballot.status === 'submitted' ? bm.ballot.submittedAt : null
  const noms: NomInfo[] = enabledNoms(round).map((n: any, i: number) => {
    const list = apps.get(n.key) || []
    const ids = list.map((d) => d.id)
    const picks = bm.marks.filter((m) => m.kind === 'pick' && ids.includes(m.application_id)).map((m) => m.application_id)
    const conflicts = bm.marks.filter((m) => m.kind === 'conflict' && ids.includes(m.application_id)).map((m) => m.application_id)
    const abstained = bm.ballot.abstained.includes(n.key)
    const quota = Math.max(1, Number(n.quota) || 1)
    const status: NomStatus = abstained ? 'abst' : picks.length === 0 ? 'new' : picks.length < Math.min(quota, list.length) ? 'partial' : 'done'
    return {
      idx: i + 1,
      key: n.key,
      title: titleOf(titles, n.key, lang),
      description: String(n.description?.[lang] || n.description?.ru || '').trim(),
      quota,
      count: list.length,
      single: list.length === 1,
      picks,
      conflicts,
      abstained,
      status,
    }
  })
  return { round, b, noms, apps, ballot: bm.ballot, marks: bm.marks }
}

export async function homeView(payload: Payload, member: Member, lang: JLang) {
  const { round, b, noms } = await loadAll(payload, member, lang)
  const lines = (v: any) => String(v?.[lang] || v?.ru || '').split('\n').map((s) => s.trim()).filter(Boolean)
  return {
    ...b,
    firstName: String(member.name || '').trim().split(/\s+/)[0] || '',
    // если команда не задала тексты в этапе — стандартное приветствие и инструкция
    intro: String(round?.intro?.[lang] || round?.intro?.ru || '').trim() || DICTS[lang].introDefault,
    howTo: lines(round?.howTo).length ? lines(round?.howTo) : DICTS[lang].howToDefault,
    noms: noms.map(({ idx, title, count, quota, single, picks, status }) => ({ idx, title, count, quota, single, picked: picks.length, status })),
  }
}

export async function nominationView(payload: Payload, member: Member, lang: JLang, idx: number) {
  const { round, b, noms, apps } = await loadAll(payload, member, lang)
  const n = noms.find((x) => x.idx === idx)
  if (!n) return null
  const list = apps.get(n.key) || []
  const cards: Card[] = orderFor(member.id, n.key, list).map((d) => toCard(round, list, d))
  return { ...b, nom: { idx: n.idx, title: n.title, description: n.description, quota: n.quota, single: n.single, picks: n.picks, conflicts: n.conflicts, abstained: n.abstained }, cards }
}

export async function projectView(payload: Payload, member: Member, lang: JLang, id: number) {
  const { round, b, noms, apps, marks } = await loadAll(payload, member, lang)
  for (const n of noms) {
    const list = apps.get(n.key) || []
    const d = list.find((x) => x.id === id)
    if (!d) continue
    const order = orderFor(member.id, n.key, list)
    const i = order.indexOf(d)
    const mark = marks.find((m: any) => m.application_id === id)
    const project: Project = toProject(round, list, d)
    return {
      ...b,
      nom: { idx: n.idx, title: n.title, quota: n.quota, single: n.single, picks: n.picks, abstained: n.abstained },
      project,
      picked: mark?.kind === 'pick',
      conflict: mark?.kind === 'conflict',
      comment: mark?.kind === 'pick' ? mark.comment || '' : '',
      prevId: order[i - 1]?.id ?? null,
      nextId: order[i + 1]?.id ?? null,
    }
  }
  return null
}

export async function reviewView(payload: Payload, member: Member, lang: JLang) {
  const { round, b, noms, apps } = await loadAll(payload, member, lang)
  return {
    ...b,
    noms: noms.map((n) => {
      const list = apps.get(n.key) || []
      return {
        idx: n.idx,
        title: n.title,
        single: n.single,
        abstained: n.abstained,
        status: n.status,
        picks: n.picks.map((id) => toCard(round, list, list.find((d) => d.id === id))),
      }
    }),
  }
}

/** Для проверок записи: номинация и квота заявки в текущем раунде. */
export async function markTarget(payload: Payload, member: Member, appId: number) {
  const round = await activeRound(payload)
  if (!round) return null
  const apps = await roundApps(payload, round)
  for (const n of enabledNoms(round)) {
    const list = apps.get(n.key) || []
    if (list.some((d) => d.id === appId)) return { round, key: n.key as string, quota: Math.max(1, Number(n.quota) || 1), count: list.length }
  }
  return { round, key: null as string | null, quota: 0, count: 0 }
}
