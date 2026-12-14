/* Спикеры форума. Список берётся из админки («Настройки → Форум»).
   Портреты лежат в public/img и подбираются по фамилии вместе с кадрированием —
   они важнее портрета из админки: файлы админки хранятся в Vercel Blob, и если
   хранилище недоступно, фото пропадает. Портрет из админки берётся для тех,
   кого здесь нет.
   Пустой список в админке — показываем состав из макета. */
import type { Lang } from '@/i18n/links'

export type SpeakerIn = {
  name?: string | null
  company?: string | null
  role?: string | null
  photo?: { url?: string | null } | string | number | null
}

export type SpeakerCard = {
  name: string
  role: string
  img: string | null
  /** left, top, width в процентах — как в макете */
  crop: [string, string, string] | null
  initials: string
}

type Known = { match: RegExp; img: string; crop: [string, string, string] }

/* Все портреты (*-n.jpg) подготовлены одинаково: кадр 4:5 (760×950), лицо по центру,
   одной ширины (~46% кадра), верх лица на 20% высоты. Новый портрет готовить так же. */
const FULL: [string, string, string] = ['0%', '0%', '100%']

const KNOWN: Known[] = [
  { match: /волошин|voloshin|woloshin|voloșin/i, img: '/img/sp-voloshin-n.jpg', crop: FULL },
  { match: /разлога|razloga/i, img: '/img/sp-razloga-n.jpg', crop: FULL },
  { match: /мырза|mîrza|mirza|myrza|mârza/i, img: '/img/sp-myrza-n.jpg', crop: FULL },
  { match: /ионицэ|ионица|ioniță|ionita|ionitsa|ionitse/i, img: '/img/sp-ionita-n.jpg', crop: FULL },
  { match: /папанаг|papanag/i, img: '/img/sp-papanaga-n.jpg', crop: FULL },
  { match: /гроян|groian/i, img: '/img/sp-groian-n.jpg', crop: FULL },
  { match: /гросу|гроссу|grosu/i, img: '/img/sp-grosu-n.jpg', crop: FULL },
  { match: /харди|hardy/i, img: '/img/sp-hardy-n.jpg', crop: FULL },
  { match: /бурунчук|burunciuc/i, img: '/img/sp-burunciuc-n.jpg', crop: FULL },
  { match: /соломон|solomon/i, img: '/img/sp-solomon-n.jpg', crop: FULL },
  { match: /бивол|bivol/i, img: '/img/sp-bivol-n.jpg', crop: FULL },
  { match: /стоянов|stoianov|stoyanov/i, img: '/img/sp-stoianov-n.jpg', crop: FULL },
]

const DEFAULTS: Record<Lang, { name: string; role: string }[]> = {
  ru: [
    { name: 'Дмитрий Волошин', role: 'Основатель Simpals, 999.md, Point.md и Woloshin Banya' },
    { name: 'Дмитрий Разлога', role: 'Основатель сети магазинов JYSK Bonus Local' },
    { name: 'Сергей Мырза', role: 'Основатель архитектурного бюро LH47 ARCH' },
    { name: 'Вячеслав Ионицэ', role: 'Доктор экономических наук' },
  ],
  ro: [
    { name: 'Dmitri Voloșin', role: 'Fondatorul Simpals, 999.md, Point.md și Woloshin Banya' },
    { name: 'Dmitri Razloga', role: 'Fondatorul rețelei de magazine JYSK Bonus Local' },
    { name: 'Serghei Mîrza', role: 'Fondatorul biroului de arhitectură LH47 ARCH' },
    { name: 'Veaceslav Ioniță', role: 'Doctor în științe economice' },
  ],
  en: [
    { name: 'Dmitry Voloshin', role: 'Founder of Simpals, 999.md, Point.md and Woloshin Banya' },
    { name: 'Dmitry Razloga', role: 'Founder of the JYSK Bonus Local store chain' },
    { name: 'Sergei Myrza', role: 'Founder of LH47 ARCH architecture bureau' },
    { name: 'Veaceslav Ioniță', role: 'Doctor of Economic Sciences' },
  ],
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

export function speakerCards(list: SpeakerIn[] | undefined, lang: Lang): SpeakerCard[] {
  const src = Array.isArray(list) && list.some((s) => s?.name?.trim()) ? list : DEFAULTS[lang]
  return src
    .filter((s) => s?.name && String(s.name).trim())
    .map((s) => {
      const name = String(s.name).trim()
      const role = String(s.role || (s as SpeakerIn).company || '').trim()
      const photo = (s as SpeakerIn).photo
      const uploaded = photo && typeof photo === 'object' && photo.url ? photo.url : null
      const known = KNOWN.find((k) => k.match.test(name))
      return {
        name,
        role,
        img: known?.img || uploaded || null,
        crop: known ? known.crop : null,
        initials: initials(name),
      }
    })
}
