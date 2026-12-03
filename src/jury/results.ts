/* Итоги голосования жюри для команды. Голос проекта = число членов жюри,
   отправивших голос и выбравших его. Частичный выбор неотправивших — отдельно. */
import type { Payload } from 'payload'
import { enabledNoms, nominationTitles, roundApps, titleOf, toCard, type Card } from './server'
import { juryFiles } from './rules'

export type ResultRow = {
  card: Card
  appId: number
  images: string[]
  votes: number
  voters: string[]
  partial: string[]
  comments: { who: string; text: string; partial: boolean }[]
  conflicts: string[]
  finalist: boolean
  /** проходит дальше: в финал (этап 1) или больше всего голосов (финал) */
  pass: boolean
  cut: boolean
  tie: boolean
}
export type ResultNom = { key: string; title: string; quota: number; finalists: number; single: boolean; rows: ResultRow[]; tie: boolean }

export async function roundResults(payload: Payload, roundId: number) {
  const round: any = await payload.findByID({ collection: 'jury-rounds', id: roundId, depth: 0, overrideAccess: true })
  const pool = (payload.db as any).pool
  const [apps, titles, members, ballots, marks] = await Promise.all([
    roundApps(payload, round),
    nominationTitles(payload),
    // тестовые коды в итогах не участвуют
    pool.query('SELECT id, name, active FROM jury_members WHERE registered_at IS NOT NULL AND test IS NOT TRUE ORDER BY name').then((r: any) => r.rows),
    pool.query('SELECT b.member_id, b.status, b.submitted_at FROM jury_ballots b JOIN jury_members m ON m.id = b.member_id WHERE b.round_id = $1 AND m.test IS NOT TRUE', [roundId]).then((r: any) => r.rows),
    pool.query('SELECT k.member_id, k.application_id, k.kind, k.comment FROM jury_marks k JOIN jury_members m ON m.id = k.member_id WHERE k.round_id = $1 AND m.test IS NOT TRUE', [roundId]).then((r: any) => r.rows),
  ])
  const nameOf = new Map<number, string>(members.map((m: any) => [m.id, m.name]))
  const submitted = new Set<number>(ballots.filter((b: any) => b.status === 'submitted').map((b: any) => b.member_id))
  const active = members.filter((m: any) => m.active !== false)
  const submittedCount = active.filter((m: any) => submitted.has(m.id)).length
  const isFinal = Boolean(round.sourceRound)

  const noms: ResultNom[] = enabledNoms(round).map((n: any) => {
    const list = apps.get(n.key) || []
    const quota = Math.max(1, Number(n.quota) || 1)
    const K = Math.max(1, Number(n.finalists) || quota)
    const rows: ResultRow[] = list.map((d: any) => {
      const ms = marks.filter((m: any) => m.application_id === d.id)
      const picks = ms.filter((m: any) => m.kind === 'pick')
      return {
        card: toCard({ ...round, showAuthors: true }, list, d),
        appId: d.id,
        images: juryFiles(d).filter((f) => f.kind === 'image').map((f) => f.fileId),
        votes: picks.filter((m: any) => submitted.has(m.member_id)).length,
        voters: picks.filter((m: any) => submitted.has(m.member_id)).map((m: any) => nameOf.get(m.member_id) || '—'),
        partial: picks.filter((m: any) => !submitted.has(m.member_id)).map((m: any) => nameOf.get(m.member_id) || '—'),
        comments: picks.filter((m: any) => m.comment).map((m: any) => ({ who: nameOf.get(m.member_id) || '—', text: m.comment, partial: !submitted.has(m.member_id) })),
        conflicts: ms.filter((m: any) => m.kind === 'conflict').map((m: any) => nameOf.get(m.member_id) || '—'),
        finalist: String(d.finalistRound ?? '') === String(round.id),
        pass: false,
        cut: false,
        tie: false,
      }
    })
    rows.sort((a, b) => b.votes - a.votes || a.card.num.localeCompare(b.card.num))
    // Кто проходит дальше. Один проект — если «Допущен к награде» у большинства сохранивших ответы.
    // Несколько — K проектов с наибольшим числом голосов (в финале K = 1); при ничьей на границе проходят все с равным числом.
    const single = rows.length === 1
    let tie = false
    if (single) rows[0].pass = submittedCount > 0 && rows[0].votes * 2 > submittedCount
    else if (rows.length) {
      const k = isFinal ? 1 : K
      const edge = rows[Math.min(k, rows.length) - 1].votes
      rows.forEach((r) => (r.pass = r.votes > 0 && r.votes >= edge))
      tie = rows.filter((r) => r.pass).length > k
      if (tie) rows.forEach((r) => (r.tie = r.pass && r.votes === edge))
    }
    const last = rows.map((r) => r.pass).lastIndexOf(true)
    if (last >= 0 && last < rows.length - 1) rows[last].cut = true
    return { key: n.key, title: titleOf(titles, n.key, 'ru'), quota, finalists: K, single, rows, tie }
  })

  return {
    round,
    noms,
    isFinal,
    submittedCount,
    activeCount: active.length,
    members: active.map((m: any) => ({ name: m.name as string, submitted: submitted.has(m.id) })),
    notSubmitted: active.filter((m: any) => !submitted.has(m.id)).map((m: any) => m.name as string),
    preliminary: round.status === 'open',
  }
}

export async function requireTeam(payload: Payload, headers: Headers) {
  const { user } = await payload.auth({ headers })
  return user || null
}

const csvCell = (v: unknown) => '"' + String(v ?? '').replace(/"/g, '""') + '"'

/** CSV для Excel и Google Таблиц: UTF-8 с BOM, разделитель «;». */
export function resultsCsv(r: Awaited<ReturnType<typeof roundResults>>) {
  const head = ['Номинация', '№', 'Проект', 'Авторы', 'Компания / вуз', 'Голосов', 'Проголосовали', 'Кто выбрал', 'Не отправлено', 'Комментарии', 'Конфликт интересов', 'Проходит дальше']
  const lines = [head.map(csvCell).join(';')]
  for (const n of r.noms)
    for (const x of n.rows)
      lines.push(
        [
          n.title, x.card.num, x.card.title, x.card.authors, x.card.org, x.votes, r.submittedCount, x.voters.join(', '), x.partial.join(', '),
          x.comments.map((c) => `${c.who}: ${c.text}`).join(' | '), x.conflicts.join(', '), x.pass ? 'да' : '',
        ].map(csvCell).join(';'),
      )
  return '﻿' + lines.join('\r\n')
}
