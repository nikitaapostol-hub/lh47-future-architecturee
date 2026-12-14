import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/* 14.12.2026 — /award показывает победителей премии 2026.
   1) Приём заявок закрыт: formOpen = false (в админке «Премия → форма открыта» снимается).
   2) Если в «Настройки сайта → SEO → Премия» сохранены заголовок/описание про приём заявок,
      меняем их на тексты о победителях. */

const SEO = {
  title: { ru: 'Future Architecture Award 2026 — победители премии', ro: 'Future Architecture Award 2026 — câștigătorii premiului', en: 'Future Architecture Award 2026 — the winners' },
  description: {
    ru: 'Победители премии Future Architecture Award 2026: лучшие проекты в архитектуре и дизайне интерьера и студенческий конкурс. Награды вручили 9 декабря на Future Architecture Forum.',
    ro: 'Câștigătorii premiului Future Architecture Award 2026: cele mai bune proiecte de arhitectură și design interior și concursul studențesc. Premiile au fost înmânate pe 9 decembrie la Future Architecture Forum.',
    en: 'Future Architecture Award 2026 winners: the best projects in architecture and interior design, plus the student competition. Awards presented on 9 December at Future Architecture Forum.',
  },
}

const SKIP = ['id', 'globalType', 'createdAt', 'updatedAt']
const strip = (d: any) => Object.fromEntries(Object.entries(d || {}).filter(([k]) => !SKIP.includes(k)))
const filled = (v: any) => v && typeof v === 'object' && ['ru', 'ro', 'en'].some((l) => typeof v[l] === 'string' && v[l].trim())

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  try {
    const award: any = await payload.findGlobal({ slug: 'award' as any, depth: 0, req })
    if (award && award.formOpen !== false) {
      await payload.updateGlobal({ slug: 'award' as any, data: { ...strip(award), formOpen: false }, req, context: { skipRevalidate: true } })
      payload.logger.info('[14.12] award: приём заявок закрыт')
    }
  } catch (e) {
    payload.logger.warn('[14.12] award formOpen: ' + String(e))
  }

  try {
    const st: any = await payload.findGlobal({ slug: 'settings' as any, depth: 0, req })
    const f = st?.seo?.award
    if (st && f && (filled(f.title) || filled(f.description))) {
      const data: any = strip(st)
      data.seo = { ...(data.seo || {}), award: { ...f, image: f.image && typeof f.image === 'object' ? f.image.id : f.image, title: SEO.title, description: SEO.description } }
      await payload.updateGlobal({ slug: 'settings' as any, data, req, context: { skipRevalidate: true } })
      payload.logger.info('[14.12] settings: SEO премии — тексты о победителях')
    }
  } catch (e) {
    payload.logger.warn('[14.12] settings seo award: ' + String(e))
  }
}

export async function down(_: MigrateDownArgs): Promise<void> {}
