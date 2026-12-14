import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/* 14.12.2026 — /forum стала страницей итогов форума.
   1) В список спикеров добавлен Виталий Стоянов (QGROUP Technologies) — он выступал
      с темой «LED-экран как часть архитектуры». Ставим после Владислава Папанаги.
   2) Если в «Настройки сайта → SEO → Форум» сохранены заголовок/описание анонса,
      меняем их на тексты итогов (иначе Google показывал бы «регистрацию»). */

const STOYANOV = {
  name: { ru: 'Виталий Стоянов', ro: 'Vitalie Stoianov', en: 'Vitalie Stoianov' },
  role: {
    ru: 'Руководитель направления LED-решений, QGROUP Technologies',
    ro: 'Șef al direcției de soluții LED, QGROUP Technologies',
    en: 'Head of LED solutions, QGROUP Technologies',
  },
}

const SEO = {
  title: {
    ru: 'Future Architecture Forum 2026 — итоги: спикеры и победители',
    ro: 'Future Architecture Forum 2026 — rezultate și câștigători',
    en: 'Future Architecture Forum 2026 — recap: speakers and winners',
  },
  description: {
    ru: 'Как прошёл Future Architecture Forum 2026 в Кишинёве: о чём говорили спикеры, кто победил в премии Future Architecture 2026, партнёры форума, фото и видео.',
    ro: 'Cum a fost Future Architecture Forum 2026 la Chișinău: despre ce au vorbit speakerii, cine a câștigat premiul Future Architecture 2026, partenerii forumului, foto și video.',
    en: 'How Future Architecture Forum 2026 in Chișinău went: what the speakers talked about, the Future Architecture Award 2026 winners, forum partners, photos and videos.',
  },
}

const SKIP = ['id', 'globalType', 'createdAt', 'updatedAt']
const strip = (d: any) => Object.fromEntries(Object.entries(d || {}).filter(([k]) => !SKIP.includes(k)))
const filled = (v: any) => v && typeof v === 'object' && ['ru', 'ro', 'en'].some((l) => typeof v[l] === 'string' && v[l].trim())

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  try {
    const forum: any = await payload.findGlobal({ slug: 'forum' as any, depth: 0, req })
    const list: any[] = Array.isArray(forum?.speakers) ? forum.speakers : []
    if (forum && !list.some((s) => /стоянов|stoianov|stoyanov/i.test(JSON.stringify(s?.name || '')))) {
      const at = list.findIndex((s) => /папанаг|papanag/i.test(JSON.stringify(s?.name || '')))
      const next = list.map(({ id, ...s }: any) => ({ ...s, photo: s.photo && typeof s.photo === 'object' ? s.photo.id : s.photo }))
      next.splice(at >= 0 ? at + 1 : next.length, 0, { ...STOYANOV, photo: null })
      await payload.updateGlobal({ slug: 'forum' as any, data: { ...strip(forum), speakers: next }, req, context: { skipRevalidate: true } })
      payload.logger.info('[14.12] forum: добавлен спикер Виталий Стоянов')
    }
  } catch (e) {
    payload.logger.warn('[14.12] forum speakers: ' + String(e))
  }

  try {
    const st: any = await payload.findGlobal({ slug: 'settings' as any, depth: 0, req })
    const f = st?.seo?.forum
    if (st && f && (filled(f.title) || filled(f.description))) {
      const data: any = strip(st)
      data.seo = { ...(data.seo || {}), forum: { ...f, image: f.image && typeof f.image === 'object' ? f.image.id : f.image, title: SEO.title, description: SEO.description } }
      await payload.updateGlobal({ slug: 'settings' as any, data, req, context: { skipRevalidate: true } })
      payload.logger.info('[14.12] settings: SEO форума — тексты итогов')
    }
  } catch (e) {
    payload.logger.warn('[14.12] settings seo: ' + String(e))
  }
}

export async function down(_: MigrateDownArgs): Promise<void> {}
