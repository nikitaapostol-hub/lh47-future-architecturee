import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/* Форум: два новых спикера — Георгий Соломон (директор по продажам) и
   Александра Бивол (менеджер по продажам), в конец списка.
   Кто уже есть в админке (по фамилии), повторно не добавляется. Фото встроены
   в сайт (public/img/sp-solomon-n.jpg, sp-bivol-n.jpg) и подбираются по фамилии. */

const SPEAKERS = [
  {
    re: /соломон|solomon/i,
    data: {
      name: { ru: 'Георгий Соломон', ro: 'Gheorghe Solomon', en: 'Gheorghe Solomon' },
      role: { ru: 'Директор по продажам', ro: 'Director de vânzări', en: 'Sales Director' },
    },
  },
  {
    re: /бивол|bivol/i,
    data: {
      name: { ru: 'Александра Бивол', ro: 'Alexandra Bivol', en: 'Alexandra Bivol' },
      role: { ru: 'Менеджер по продажам', ro: 'Manager de vânzări', en: 'Sales Manager' },
    },
  },
]

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  let doc: any
  try {
    doc = await payload.findGlobal({ slug: 'forum' as any, depth: 0, req })
  } catch {
    return
  }
  if (!doc) return
  const list: any[] = Array.isArray(doc.speakers) ? doc.speakers : []
  if (list.length === 0) {
    // пустой список = на сайте состав из макета; не подменяем его
    payload.logger.info('[02.12] forum: список спикеров пуст — без изменений')
    return
  }
  const add = SPEAKERS.filter((s) => !list.some((x) => s.re.test(JSON.stringify(x?.name || '')))).map((s) => s.data)
  if (!add.length) {
    payload.logger.info('[02.12] forum: Соломон и Бивол уже есть — без изменений')
    return
  }
  const data: any = Object.fromEntries(Object.entries(doc).filter(([k]) => !['id', 'globalType', 'createdAt', 'updatedAt'].includes(k)))
  data.speakers = [...list, ...add]
  await payload.updateGlobal({ slug: 'forum' as any, data, req, context: { skipRevalidate: true } })
  payload.logger.info(`[02.12] forum: добавлены спикеры (${add.length})`)
}

export async function down(_: MigrateDownArgs): Promise<void> {}
