import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/* Форум: у Георгия Соломона и Александры Бивол в должности указываем компанию Solomon.
   Меняется только поле «должность» у этих двух спикеров; остальные не трогаем. */

const ROLES: { re: RegExp; role: { ru: string; ro: string; en: string } }[] = [
  {
    re: /соломон|solomon/i,
    role: { ru: 'Директор по продажам, Solomon', ro: 'Director de vânzări, Solomon', en: 'Sales Director, Solomon' },
  },
  {
    re: /бивол|bivol/i,
    role: { ru: 'Менеджер по продажам, Solomon', ro: 'Manager de vânzări, Solomon', en: 'Sales Manager, Solomon' },
  },
]

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  let doc: any
  try {
    doc = await payload.findGlobal({ slug: 'forum' as any, depth: 0, req })
  } catch {
    return
  }
  const list: any[] = Array.isArray(doc?.speakers) ? doc.speakers : []
  let changed = 0
  const speakers = list.map((s) => {
    const hit = ROLES.find((r) => r.re.test(JSON.stringify(s?.name || '')))
    if (!hit) return s
    changed++
    return { ...s, role: hit.role }
  })
  if (!changed) {
    payload.logger.info('[02.12] forum: Соломон/Бивол не найдены — без изменений')
    return
  }
  const data: any = Object.fromEntries(Object.entries(doc).filter(([k]) => !['id', 'globalType', 'createdAt', 'updatedAt'].includes(k)))
  data.speakers = speakers
  await payload.updateGlobal({ slug: 'forum' as any, data, req, context: { skipRevalidate: true } })
  payload.logger.info(`[02.12] forum: компания Solomon в должности у ${changed} спикеров`)
}

export async function down(_: MigrateDownArgs): Promise<void> {}
