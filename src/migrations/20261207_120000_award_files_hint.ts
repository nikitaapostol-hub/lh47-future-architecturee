import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/* 07.12.2026 — файлы заявок до 100 МБ, плюс WEBP и поле «Ссылка на материалы».
   Подсказка о файлах сохранена в админке («Премия → Форма»), поэтому меняем и там —
   только если в ней всё ещё старый текст про 20 МБ. */

const NEW = {
  ru: 'PDF, JPG, PNG, WEBP или ZIP, до 100 МБ каждый',
  ro: 'PDF, JPG, PNG, WEBP sau ZIP, până la 100 MB fiecare',
  en: 'PDF, JPG, PNG, WEBP or ZIP, up to 100 MB each',
}
const SKIP = ['id', 'globalType', 'createdAt', 'updatedAt']

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  let doc: any
  try {
    doc = await payload.findGlobal({ slug: 'award' as any, depth: 0, req })
  } catch {
    return
  }
  const hint = doc?.form?.filesHint
  if (!hint) return
  let changed = false
  const next: any = { ...hint }
  for (const l of ['ru', 'ro', 'en'] as const) {
    if (!next[l] || /20\s*(МБ|MB)/.test(next[l])) {
      next[l] = NEW[l]
      changed = true
    }
  }
  if (!changed) return
  const data: any = Object.fromEntries(Object.entries(doc).filter(([k]) => !SKIP.includes(k)))
  data.form = { ...data.form, filesHint: next }
  await payload.updateGlobal({ slug: 'award' as any, data, req, context: { skipRevalidate: true } })
  payload.logger.info('[07.12] award: подсказка о файлах — до 100 МБ')
}

export async function down(_: MigrateDownArgs): Promise<void> {}
