/* One implementation per page, rendered by each language route.
   Keeps the three language trees from drifting apart. */
import CommunityPage from '@/components/CommunityPage'
import ForumRecap from '@/components/ForumRecap'
import AwardPage from '@/components/AwardPage'
import ThanksPage from '@/components/ThanksPage'
import GalleryPage from '@/components/GalleryPage'
import { getGlobal } from '@/lib/settings'
import { texts } from '@/lib/content'
import { inLang } from '@/cms/build'
import type { Lang } from '@/i18n/links'
import { OrgLd, ForumLd, AwardLd } from '@/lib/JsonLd'

export async function Community({ lang }: { lang: Lang }) {
  const t = await texts('home', lang)
  return (
    <>
      <OrgLd lang={lang} />
      <CommunityPage t={t} lang={lang} />
    </>
  )
}

export async function Forum({ lang }: { lang: Lang }) {
  const g: any = await getGlobal('forum')
  const t = await texts('forum', lang, g)
  const speakers = (Array.isArray(g.speakers) ? g.speakers : []).map((s: any) => ({
    name: inLang(s?.name, lang),
    role: inLang(s?.role, lang),
    photo: s?.photo && typeof s.photo === 'object' ? { url: s.photo.url } : null,
  }))
  return (
    <>
      <OrgLd lang={lang} page="/forum" />
      <ForumLd lang={lang} startDate={g.forumDate as string} speakers={speakers} />
      {/* после форума 9.12.2026 — итоги; анонс с регистрацией (ForumPage) вернём к форуму 2027 */}
      <ForumRecap t={t} lang={lang} speakers={speakers} />
    </>
  )
}

export async function Award({ lang }: { lang: Lang }) {
  const [g, f]: any[] = await Promise.all([getGlobal('award'), getGlobal('forum')])
  const t = await texts('award', lang, g)
  const nominations = (Array.isArray(g.nominationList) ? g.nominationList : [])
    .map((n: any, i: number) => ({ no: String(i + 1).padStart(2, '0'), title: inLang(n?.title, lang), hint: inLang(n?.kind, lang) }))
    .filter((n: any) => n.title)
  return (
    <>
      <OrgLd lang={lang} page="/award" />
      <AwardLd
        lang={lang}
        deadline={g.deadlineDate as string}
        ceremony={f.forumDate as string}
        nominations={[...nominations.map((n: any) => n.title), t.aSpec1, t.aSpec2].filter(Boolean)}
      />
      <AwardPage
        t={t}
        lang={lang}
        deadlineDate={g.deadlineDate as string}
        forumDate={f.forumDate as string}
        nominations={nominations}
        formOpen={g.formOpen !== false}
        formClosedText={inLang(g.formClosedText, lang) || t.aClosed}
        results
      />
    </>
  )
}

/** «Спасибо» после отправки формы: общие тексты + строки «заявка отправлена»
    со всех трёх страниц (как они заданы в админке). */
export async function Thanks({ lang }: { lang: Lang }) {
  const [h, f, a] = await Promise.all([texts('home', lang), texts('forum', lang), texts('award', lang)])
  const t = { ...h, ...f, ...a }
  const keep = ['hSentText', 'hCta', 'hCtaMenu', 'fSentText', 'fCta', 'fCtaMenu', 'aSentText', 'aStudentSent', 'aAgain', 'aCta']
  const out: Record<string, string> = {}
  for (const k in t) if (k[0] === 'c' || keep.includes(k)) out[k] = (t as any)[k]
  return <ThanksPage t={out as any} lang={lang} />
}

/** Галерея форума 2026 — все фото. */
export async function Gallery({ lang }: { lang: Lang }) {
  const g: any = await getGlobal('forum')
  const t = await texts('forum', lang, g)
  return <GalleryPage t={t} lang={lang} />
}
