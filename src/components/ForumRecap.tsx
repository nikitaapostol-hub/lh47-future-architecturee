'use client'

/* /forum после форума 9 декабря 2026 — «Future Architecture Forum 2026: как это было».
   Визуальный язык страницы-анонса (ForumPage): оранжевая шапка, квадратные акценты,
   плитки партнёров. Анонс с регистрацией остаётся в ForumPage.tsx — к форуму 2027.
   Тексты итогов — в ./forum/recap.ts. */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Dict } from '@/i18n/dict'
import type { Lang } from '@/i18n/links'
import { path } from '@/i18n/links'
import { Footer, Header, W, no2 } from './am/ui'
import type { S } from './am/ui'
import Preloader from './Preloader'
import { speakerCards } from './am/speakers'
import type { SpeakerCard, SpeakerIn } from './am/speakers'
import { ForumPartners, SpeakerPhoto } from './ForumPage'
import { RECAP, TALKS, WINNERS } from './forum/recap'
import type { Talk } from './forum/recap'

type Props = { t: Dict; lang: Lang; speakers?: SpeakerIn[] }

const CAP: S = { fontSize: '12px', fontWeight: 600, letterSpacing: '.14em', textTransform: 'uppercase' }
const H2: S = { fontFamily: W, fontWeight: 700, fontSize: 'clamp(30px,3.4vw,52px)', lineHeight: 1.02, letterSpacing: '-.03em' }
const WRAP: S = { maxWidth: '1440px', margin: '0 auto', padding: '0 clamp(20px,4vw,64px)' }
const SEC: S = { padding: 'clamp(64px,7vw,120px) 0' }
const BTN: S = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '14px', minHeight: '52px', padding: '0 26px', background: '#000', color: '#fff', fontFamily: W, fontWeight: 700, fontSize: '14px', textAlign: 'center', transition: 'background 200ms,color 200ms' }
const ACC = ['#E8461E', '#1A52A0', '#E5D900']

/** Квадратный уголок бренда в правом верхнем углу блока. */
function Corner({ color, size = 64 }: { color: string; size?: number }) {
  return (
    <>
      <span aria-hidden="true" style={{ position: 'absolute', right: 0, top: 0, zIndex: 1, width: size + 'px', height: '12px', background: color }} />
      <span aria-hidden="true" style={{ position: 'absolute', right: 0, top: 0, zIndex: 1, width: '12px', height: size + 'px', background: color }} />
    </>
  )
}

/** Карточка выступления в карусели: портрет, тема, три инсайта, презентация. */
function TalkCard({ talk, people, lang, i, r }: { talk: Talk; people: SpeakerCard[]; lang: Lang; i: number; r: Record<string, string> }) {
  return (
    <article className="fr-tcard">
      <div className="fr-tcard__ph">
        {people.map((p, k) => (
          <div key={k} className="fr-tcard__img">
            {p.img ? <img src={p.img} alt={p.name} loading="lazy" /> : <span style={{ fontFamily: W }}>{p.initials}</span>}
          </div>
        ))}
        <span className="fr-tcard__no" style={{ fontFamily: W }}>
          {no2(i)}
        </span>
        <Corner color={ACC[i % ACC.length]} size={48} />
      </div>
      <div className="fr-tcard__body">
        <div className="fr-tcard__who">
          <b>{people.map((p) => p.name).join(', ')}</b>
          <span>{talk.company}</span>
        </div>
        <h3 style={{ fontFamily: W }}>{talk.title[lang]}</h3>
        <ul className="fr-ins">
          {talk.points[lang].map((p, k) => (
            <li key={k}>
              <b style={{ fontFamily: W }}>{p.big}</b>
              <span>{p.text}</span>
            </li>
          ))}
        </ul>
        {talk.quote && <p className="fr-tcard__q">«{talk.quote[lang]}»</p>}
        {talk.deck && (
          <a href={'/docs/forum2026/' + talk.deck.file} download className="fr-tcard__deck">
            <span aria-hidden="true">↓</span>
            {r.deck}
            <small>
              PDF · {String(talk.deck.mb).replace('.', lang === 'en' ? '.' : ',')} {r.mb}
            </small>
          </a>
        )}
      </div>
    </article>
  )
}

/** Карусель выступлений: прокрутка с привязкой к карточкам, стрелки и счётчик. */
function Talks({ items, lang, r }: { items: { talk: Talk; people: SpeakerCard[] }[]; lang: Lang; r: Record<string, string> }) {
  const track = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ at: 0, start: true, end: false })

  const sync = useCallback(() => {
    const el = track.current
    if (!el) return
    const card = el.firstElementChild as HTMLElement | null
    const step = card ? card.offsetWidth + 24 : 1
    setPos({ at: Math.round(el.scrollLeft / step), start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }, [])

  useEffect(() => {
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [sync])

  const go = (dir: 1 | -1) => {
    const el = track.current
    const card = el?.firstElementChild as HTMLElement | null
    if (!el || !card) return
    el.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: 'smooth' })
  }

  return (
    <section id="talks" aria-labelledby="fr-talks" className="fr-talks">
      <div style={WRAP}>
        <div className="fr-head">
          <div>
            <div style={{ ...CAP, color: '#55554F' }}>{r.talksText}</div>
            <h2 id="fr-talks" style={{ ...H2, marginTop: '14px' }}>
              {r.talksTitle}
            </h2>
          </div>
          <div className="fr-nav">
            <span className="fr-nav__count" aria-hidden="true">
              {no2(Math.min(pos.at, items.length - 1))} / {String(items.length).padStart(2, '0')}
            </span>
            <button type="button" onClick={() => go(-1)} disabled={pos.start} aria-label={r.prev}>
              ←
            </button>
            <button type="button" onClick={() => go(1)} disabled={pos.end} aria-label={r.next}>
              →
            </button>
          </div>
        </div>
      </div>
      <div className="fr-track" ref={track} onScroll={sync} tabIndex={0} aria-label={r.talksTitle}>
        {items.map(({ talk, people }, i) => (
          <TalkCard key={i} talk={talk} people={people} lang={lang} i={i} r={r} />
        ))}
      </div>
    </section>
  )
}

export default function ForumRecap({ t, lang, speakers }: Props) {
  const r = RECAP[lang]
  const cards = speakerCards(speakers, lang)
  const join = path(lang, '/') + '#join'

  // выступление → спикеры с сайта (имя и фото — из админки)
  const talks = useMemo(
    () =>
      TALKS.map((talk) => ({
        talk,
        people: talk.match.map((m) => cards.find((c) => m.test(c.name))).filter(Boolean) as SpeakerCard[],
      })).filter((x) => x.people.length > 0),
    [cards],
  )

  return (
    <div lang={lang} className="sel-orange" style={{ background: '#fff', color: '#000', overflowX: 'clip' }}>
      <Preloader label={t.cNavForum} accent="#E8461E" />
      <Header t={t} lang={lang} page="forum" cta={r.cta} ctaHref={join} ctaMenu={r.ctaMenu} />

      <main>
        {/* ——— Шапка ——— */}
        <section className="am-split am-hero" style={{ display: 'grid', background: '#E8461E', color: '#fff' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', padding: 'clamp(28px,3.4vw,48px) clamp(20px,4vw,64px) clamp(32px,3.4vw,52px) max(clamp(20px,4vw,64px),calc((100vw - 1440px)/2 + 64px))' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px 24px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,.55)', fontSize: '12px', fontWeight: 600, letterSpacing: '.12em', textTransform: 'uppercase' }}>
              <span>{t.fDatePlace}</span>
              <span>{r.label}</span>
            </div>
            <div style={{ marginTop: 'auto' }}>
              <h1 style={{ fontFamily: W, fontWeight: 800, fontSize: 'clamp(36px,4.6vw,72px)', lineHeight: 0.94, letterSpacing: '-.03em', textTransform: 'uppercase' }}>
                Future
                <br />
                Architecture
                <br />
                Forum <span style={{ color: '#000' }}>2026</span>
                <span style={{ display: 'block', marginTop: '14px', fontSize: '0.5em', lineHeight: 1, letterSpacing: '-.02em', textTransform: 'none' }}>{r.h1sub}</span>
              </h1>
              <p style={{ marginTop: '22px', maxWidth: '36ch', fontFamily: W, fontWeight: 700, fontSize: 'clamp(19px,1.6vw,24px)', lineHeight: 1.25, letterSpacing: '-.01em' }}>{r.lead}</p>
              <p style={{ marginTop: '12px', maxWidth: '50ch', fontSize: '16px', fontWeight: 500, lineHeight: 1.55 }}>{r.text}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '28px' }}>
                <a href="#winners" className="hv-white" style={BTN}>
                  {r.toWinners}
                </a>
                <a href="#talks" className="hv-white" style={{ ...BTN, background: 'transparent', border: '1px solid #fff' }}>
                  {r.toTalks}
                </a>
              </div>
            </div>
          </div>
          <div className="am-ar-f" style={{ position: 'relative', minHeight: '100%', background: '#F3F3F1', overflow: 'hidden' }}>
            <img src="/img/il-forum-hero.jpg" alt={r.heroAlt} fetchPriority="high" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', transform: 'scaleX(-1)', objectFit: 'cover', display: 'block' }} />
          </div>
        </section>

        {/* ——— Спикеры ——— */}
        {cards.length > 0 && (
          <section id="speakers" aria-labelledby="fr-speakers" style={SEC}>
            <div style={WRAP}>
              <h2 id="fr-speakers" style={H2}>
                {r.speakersTitle}
              </h2>
              <div className="am-g4p" style={{ display: 'grid', gap: '32px 24px', marginTop: 'clamp(32px,3vw,48px)' }}>
                {cards.map((s, i) => (
                  <div key={i} className="am-card" style={{ position: 'relative' }}>
                    <SpeakerPhoto s={s} />
                    <div style={{ marginTop: '16px', paddingRight: '16px', fontFamily: W, fontWeight: 700, fontSize: '18px', lineHeight: 1.2 }}>{s.name}</div>
                    {s.role && <p style={{ marginTop: '6px', paddingRight: '16px', fontSize: '14px', lineHeight: 1.45, color: '#55554F' }}>{s.role}</p>}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ——— О чём говорили (карусель) ——— */}
        {talks.length > 0 && <Talks items={talks} lang={lang} r={r} />}

        {/* ——— Победители премии ——— */}
        <section id="winners" aria-labelledby="fr-winners" className="fr-win">
          <div style={{ ...WRAP, position: 'relative' }}>
            <div className="fr-win__head">
              <div style={{ ...CAP, color: '#E5D900' }}>{r.winnersLabel}</div>
              <h2 id="fr-winners" style={{ fontFamily: W }}>
                {r.winnersTitle2}
              </h2>
              <p>{r.winnersMeta}</p>
              <a href={path(lang, '/award')} className="fr-win__more" style={{ fontFamily: W }}>
                {r.winnersMore} <span aria-hidden="true">→</span>
              </a>
            </div>
            <ol className="fr-win__grid">
              {WINNERS.map((w, i) => (
                <li key={w.slug} className="fr-win__item">
                  <a href={`/img/forum2026/w-${w.slug}-full.jpg`} target="_blank" rel="noopener" aria-label={`${w.project} — ${r.open}`} className="fr-win__img">
                    <img src={`/img/forum2026/w-${w.slug}.jpg`} alt={`${w.nomination[lang]}: ${w.project}`} loading="lazy" />
                  </a>
                  <div className="fr-win__cap">
                    <span className="fr-win__no" style={{ fontFamily: W }}>
                      {no2(i)}
                    </span>
                    <div>
                      <div className="fr-win__nom">{w.nomination[lang]}</div>
                      <h3 style={{ fontFamily: W }}>{w.project}</h3>
                      <p>
                        {w.authors[lang]} · {w.company}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ——— Фото и видео: скоро ——— */}
        <section id="media" aria-labelledby="fr-media" style={SEC}>
          <div style={WRAP}>
            <div className="fr-media">
              <h2 id="fr-media" style={H2}>
                {r.mediaTitle}
              </h2>
              <div className="fr-media__soon">
                <span aria-hidden="true" />
                <p style={{ fontFamily: W }}>{r.soon}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ——— Партнёры ——— */}
        <ForumPartners t={t} sub={r.partnersThanks} />

        {/* ——— Форум 2027 ——— */}
        <section className="am-split" style={{ display: 'grid', background: '#1A52A0', color: '#fff' }}>
          <div className="am-ar-fside" style={{ position: 'relative', minHeight: '100%', background: '#123C78', overflow: 'hidden' }}>
            <img src="/img/il-facade.jpg" alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
          <div style={{ padding: 'clamp(40px,4.4vw,72px) max(clamp(20px,4vw,64px),calc((100vw - 1440px)/2 + 64px)) clamp(40px,4.4vw,72px) clamp(20px,4vw,64px)' }}>
            <div style={{ ...CAP, color: '#C8D6EC' }}>{r.nextLabel}</div>
            <h2 style={{ marginTop: '14px', maxWidth: '16ch', ...H2 }}>{r.nextTitle}</h2>
            <p style={{ marginTop: '24px', maxWidth: '42ch', fontSize: 'clamp(18px,1.4vw,21px)', lineHeight: 1.5 }}>{r.nextText}</p>
            <a href={join} className="hv-yellow" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '14px', minHeight: '56px', marginTop: '40px', padding: '0 28px', background: '#fff', color: '#000', fontFamily: W, fontWeight: 700, fontSize: '14px', textAlign: 'center', transition: 'background 200ms' }}>
              {r.cta} <span aria-hidden="true">→</span>
            </a>
          </div>
        </section>
      </main>

      <Footer t={t} lang={lang} />
    </div>
  )
}
