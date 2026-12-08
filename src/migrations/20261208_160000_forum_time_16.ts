import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/* 08.12.2026 — форум 9 декабря начинается в 16:00 по Кишинёву (было 10:00).
   Меняется «Форум → Дата и время форума»: от неё таймер на странице и время в данных для Google. */

const NEW_START = '2026-12-09T14:00:00.000Z' // 9 декабря, 16:00 по Кишинёву
const SKIP = ['id', 'globalType', 'createdAt', 'updatedAt']
const strip = (d: any) => Object.fromEntries(Object.entries(d || {}).filter(([k]) => !SKIP.includes(k)))

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const doc: any = await payload.findGlobal({ slug: 'forum' as any, depth: 0, req })
  if (!doc) return
  const cur = doc.forumDate ? new Date(doc.forumDate).toISOString() : ''
  if (cur === NEW_START) return
  if (cur && !cur.startsWith('2026-12-09')) return // дату уже переносили вручную — не трогаем
  await payload.updateGlobal({
    slug: 'forum' as any,
    data: { ...strip(doc), forumDate: NEW_START },
    req,
    context: { skipRevalidate: true },
  })
  payload.logger.info('[08.12] forum: начало 9 декабря в 16:00')
}

export async function down(_: MigrateDownArgs): Promise<void> {}
