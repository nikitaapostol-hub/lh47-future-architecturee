import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/* 04.12.2026 — приём заявок на премию и студенческий конкурс продлён до понедельника 7 декабря.
   Меняется дата в «Премия → Приём заявок» (если стоит более ранняя) и все тексты
   админки «5 декабря / 5 decembrie / 5 December» → «7 …». */

const NEW_DEADLINE = '2026-12-07T21:59:00.000Z' // 7 декабря, 23:59 по Кишинёву
const SKIP = ['id', 'globalType', 'createdAt', 'updatedAt']
const strip = (d: any) => Object.fromEntries(Object.entries(d || {}).filter(([k]) => !SKIP.includes(k)))

const RULES: [RegExp, string][] = [
  [/(^|[^0-9])5 декабря/g, '$17 декабря'],
  [/(^|[^0-9])5 decembrie/g, '$17 decembrie'],
  [/(^|[^0-9])5(th)? December/g, '$17 December'],
  [/\bDecember 5(th)?\b/g, 'December 7'],
  [/\b05\.12\.2026\b/g, '07.12.2026'],
]
function fix(v: any): any {
  if (typeof v === 'string') return RULES.reduce((s, [re, to]) => s.replace(re, to), v)
  if (Array.isArray(v)) return v.map(fix)
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)]))
  return v
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const slug of ['home', 'forum', 'award', 'settings']) {
    let doc: any
    try {
      doc = await payload.findGlobal({ slug: slug as any, depth: 0, req })
    } catch {
      continue
    }
    if (!doc) continue
    const before = strip(doc)
    const data: any = fix(before)
    if (slug === 'award' && (!data.deadlineDate || new Date(data.deadlineDate) < new Date(NEW_DEADLINE))) data.deadlineDate = NEW_DEADLINE
    if (JSON.stringify(data) === JSON.stringify(before)) continue
    await payload.updateGlobal({ slug: slug as any, data, req, context: { skipRevalidate: true } })
    payload.logger.info(`[04.12] ${slug}: приём заявок до 7 декабря`)
  }
}

export async function down(_: MigrateDownArgs): Promise<void> {}
