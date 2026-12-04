import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/* 04.12.2026 — новая программа форума: 5 пунктов вместо 7.
   Тексты программы сохранены в админке («Форум — тексты → 04 · Программа дня»)
   и важнее текстов из кода, поэтому заменяем их и там. Остальное не трогаем. */

const ITEMS = [
  { ru: 'Регистрация и welcome-кофе', ro: 'Înregistrare și welcome coffee', en: 'Registration and welcome coffee' },
  { ru: 'Открытие', ro: 'Deschiderea', en: 'Opening' },
  { ru: 'Официальная часть — выступления спикеров', ro: 'Partea oficială — discursurile speakerilor', en: 'Official part — speaker talks' },
  {
    ru: 'Награждение победителей в номинациях премии Future Architecture',
    ro: 'Decernarea premiilor Future Architecture pe nominalizări',
    en: 'Future Architecture Award ceremony across all categories',
  },
  { ru: 'Фуршет', ro: 'Bufet', en: 'Reception' },
]

const SKIP = ['id', 'globalType', 'createdAt', 'updatedAt']

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  let doc: any
  try {
    doc = await payload.findGlobal({ slug: 'forum' as any, depth: 0, req })
  } catch {
    return
  }
  if (!doc) return
  const data: any = Object.fromEntries(Object.entries(doc).filter(([k]) => !SKIP.includes(k)))
  data.program = { ...(data.program || {}), items: ITEMS.map((title) => ({ title })) }
  await payload.updateGlobal({ slug: 'forum' as any, data, req, context: { skipRevalidate: true } })
  payload.logger.info('[04.12] forum: новая программа дня (5 пунктов)')
}

export async function down(_: MigrateDownArgs): Promise<void> {}
