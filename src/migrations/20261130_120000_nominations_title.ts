import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/* 30.11.2026 — на странице премии вместо «Пять номинаций» просто «Номинации»
   (номинаций теперь больше: добавились спецноминации QGROUP). Убираем число
   номинаций из сохранённых в админке текстов и SEO-описания. */

const SKIP = ['id', 'globalType', 'createdAt', 'updatedAt']
const strip = (d: any) => Object.fromEntries(Object.entries(d || {}).filter(([k]) => !SKIP.includes(k)))

const RULES: [string, string][] = [
  ["Пять номинаций", "Номинации"],
  ["одной из пяти номинаций", "одной из номинаций"],
  ["Для архитекторов и дизайнеров: 5 номинаций", "Для архитекторов и дизайнеров"],
  ["в пяти номинациях и студенческий конкурс", "и студенческий конкурс"],
  ["Cinci nominalizări", "Nominalizări"],
  ["dintre cele cinci nominalizări", "dintre nominalizări"],
  ["Pentru arhitecți și designeri: 5 nominalizări", "Pentru arhitecți și designeri"],
  ["în cinci nominalizări și un concurs", "și un concurs"],
  ["Five categories", "Categories"],
  ["one of five categories", "one of the categories"],
  ["For architects and designers: 5 categories", "For architects and designers"],
  [" in five categories, plus", ", plus"],
]
function fix(v: any): any {
  if (typeof v === 'string') return RULES.reduce((s, [a, b]) => s.split(a).join(b), v)
  if (Array.isArray(v)) return v.map(fix)
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)]))
  return v
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const slug of ['award', 'settings', 'home', 'forum']) {
    let doc: any
    try {
      doc = await payload.findGlobal({ slug: slug as any, depth: 0, req })
    } catch {
      continue
    }
    if (!doc) continue
    const before = strip(doc)
    const data = fix(before)
    if (JSON.stringify(data) === JSON.stringify(before)) continue
    await payload.updateGlobal({ slug: slug as any, data, req, context: { skipRevalidate: true } })
    payload.logger.info(`[30.11] ${slug}: «Номинации» без числа`)
  }
}

export async function down(_: MigrateDownArgs): Promise<void> {}
