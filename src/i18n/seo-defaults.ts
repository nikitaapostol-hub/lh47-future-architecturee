/* Заголовки и описания страниц для Google, AI-поиска и превью ссылок —
   значения по умолчанию. В админке их можно поменять: «Настройки сайта → SEO».

   Тексты — прежние, с финальным названием; у форума в заголовке
   «архитектурный форум в Молдове» — так его ищут. */
import type { Lang } from './links'

export type SeoPage = '/' | '/forum' | '/award'

export const SEO_COPY: Record<SeoPage, Record<Lang, { title: string; description: string }>> = {
  '/': {
    ru: {
      title: 'Future Architecture — сообщество архитекторов и дизайнеров Молдовы',
      description:
        'Профессиональное сообщество архитекторов, дизайнеров и представителей индустрий Молдовы: форум, премия, встречи ArchiMinds, журнал и поездки. Вступление по заявке.',
    },
    ro: {
      title: 'Future Architecture — comunitatea arhitecților și designerilor din Moldova',
      description:
        'Comunitatea profesională a arhitecților, designerilor și reprezentanților industriilor din Moldova: forum, premiu, întâlniri ArchiMinds, revistă și călătorii. Aderare pe bază de cerere.',
    },
    en: {
      title: 'Future Architecture — community of architects and designers in Moldova',
      description:
        'A professional community of architects, designers and industry representatives in Moldova: a forum, an award, ArchiMinds meetings, a magazine and trips. Membership by application.',
    },
  },
  '/forum': {
    ru: {
      title: 'Future Architecture Forum 2026 — итоги: спикеры и победители',
      description:
        'Как прошёл Future Architecture Forum 2026 в Кишинёве: о чём говорили спикеры, кто победил в премии Future Architecture 2026, партнёры форума, фото и видео.',
    },
    ro: {
      title: 'Future Architecture Forum 2026 — rezultate și câștigători',
      description:
        'Cum a fost Future Architecture Forum 2026 la Chișinău: despre ce au vorbit speakerii, cine a câștigat premiul Future Architecture 2026, partenerii forumului, foto și video.',
    },
    en: {
      title: 'Future Architecture Forum 2026 — recap: speakers and winners',
      description:
        'How Future Architecture Forum 2026 in Chișinău went: what the speakers talked about, the Future Architecture Award 2026 winners, forum partners, photos and videos.',
    },
  },
  '/award': {
    ru: {
      title: 'Future Architecture Award 2026 — победители премии',
      description:
        'Победители премии Future Architecture Award 2026: лучшие проекты в архитектуре и дизайне интерьера и студенческий конкурс. Награды вручили 9 декабря на Future Architecture Forum.',
    },
    ro: {
      title: 'Future Architecture Award 2026 — câștigătorii premiului',
      description:
        'Câștigătorii premiului Future Architecture Award 2026: cele mai bune proiecte de arhitectură și design interior și concursul studențesc. Premiile au fost înmânate pe 9 decembrie la Future Architecture Forum.',
    },
    en: {
      title: 'Future Architecture Award 2026 — the winners',
      description:
        'Future Architecture Award 2026 winners: the best projects in architecture and interior design, plus the student competition. Awards presented on 9 December at Future Architecture Forum.',
    },
  },
}

/** Картинка превью ссылки (1200×630): логотип и короткая подпись на языке страницы. */
export function ogImage(page: SeoPage | '/privacy', lang: Lang) {
  const k = page === '/forum' ? 'forum' : page === '/award' ? 'award' : 'home'
  return `/og/${k}-${lang}.jpg?v=3`
}

/** Короткое имя и описание проекта — для разметки schema.org и llms.txt. */
export const BRAND = {
  name: 'Future Architecture',
  about: {
    ru: 'Future Architecture — профессиональное сообщество архитекторов и дизайнеров Молдовы, форум и премия.',
    ro: 'Future Architecture — comunitatea profesională a arhitecților și designerilor din Moldova, forum și premiu.',
    en: 'Future Architecture — a professional community of architects and designers in Moldova, a forum and an award.',
  } as Record<Lang, string>,
}
