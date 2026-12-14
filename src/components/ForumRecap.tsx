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

/** Заголовок раздела в стиле блока «Победители»: по центру, крупно, капсом. */
function BigHead({ id, title, label, dark }: { id: string; title: string; label?: string; dark?: boolean }) {
  return (
    <div className={'fr-bh' + (dark ? ' fr-bh--dark' : '')}>
      {label && <div className="fr-bh__label">{label}</div>}
      <h2 id={id} style={{ fontFamily: W }}>
        {title}
      </h2>
    </div>
  )
}

/** Портрет(ы) спикера целиком, без обрезки. */
function Portraits({ people, small }: { people: SpeakerCard[]; small?: boolean }) {
  return (
    <div className={'fr-sp__ph' + (people.length > 1 ? ' fr-sp__ph--two' : '') + (small ? ' fr-sp__ph--sm' : '')}>
      {people.map((p, k) => (
        <div key={k} className="fr-sp__img">
          {p.img ? <img src={p.img} alt={small ? '' : p.name} loading="lazy" /> : <span style={{ fontFamily: W }}>{p.initials}</span>}
        </div>
      ))}
    </div>
  )
}

/** «О чём говорили»: одно выступление крупно (портрет + тема + три инсайта),
    ниже лента портретов для переключения. Стрелки, клавиши ← → и свайп. */
function Talks({ items, lang, r }: { items: { talk: Talk; people: SpeakerCard[] }[]; lang: Lang; r: Record<string, string> }) {
  const [at, setAt] = useState(0)
  const touch = useRef<number | null>(null)
  const strip = useRef<HTMLDivElement>(null)
  const n = items.length
  const go = useCallback((i: number) => setAt((i + n) % n), [n])
  const cur = items[at]

  // активный портрет в ленте — в зоне видимости
  useEffect(() => {
    const el = strip.current?.children[at] as HTMLElement | undefined
    const box = strip.current
    if (el && box) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' })
  }, [at])

  return (
    <section id="talks" aria-labelledby="fr-talks" className="fr-talks">
      <div style={WRAP}>
        <BigHead id="fr-talks" title={r.talksTitle} />

        <div
          className="fr-sp"
          tabIndex={0}
          aria-roledescription="carousel"
          aria-label={r.talksTitle}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(at + 1)
            if (e.key === 'ArrowLeft') go(at - 1)
          }}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touch.current === null) return
            const dx = e.changedTouches[0].clientX - touch.current
            if (Math.abs(dx) > 50) go(at + (dx < 0 ? 1 : -1))
            touch.current = null
          }}
        >
          <div className="fr-sp__slide" key={at} aria-live="polite">
            <div className="fr-sp__left">
              <Portraits people={cur.people} />
              <Corner color={ACC[at % ACC.length]} size={56} />
            </div>
            <div className="fr-sp__right">
              <div className="fr-sp__top">
                <span className="fr-sp__no" style={{ fontFamily: W }}>
                  {no2(at)} <i>/ {String(n).padStart(2, '0')}</i>
                </span>
                <div className="fr-sp__arrows">
                  <button type="button" onClick={() => go(at - 1)} aria-label={r.prev}>
                    ←
                  </button>
                  <button type="button" onClick={() => go(at + 1)} aria-label={r.next}>
                    →
                  </button>
                </div>
              </div>
              <div className="fr-sp__who">
                <b style={{ fontFamily: W }}>{cur.people.map((p) => p.name).join(', ')}</b>
                <span>{cur.talk.company}</span>
              </div>
              <h3 style={{ fontFamily: W }}>{cur.talk.title[lang]}</h3>
              <ol className="fr-sp__ins">
                {cur.talk.points[lang].map((p, k) => (
                  <li key={k}>
                    <b style={{ fontFamily: W }}>{p.big}</b>
                    <span>{p.text}</span>
                  </li>
                ))}
              </ol>
              {cur.talk.deck && (
                <a href={'/docs/forum2026/' + cur.talk.deck.file} download className="fr-sp__deck" style={{ fontFamily: W }}>
                  <span aria-hidden="true">↓</span>
                  {r.deck}
                  <small>
                    PDF · {String(cur.talk.deck.mb).replace('.', lang === 'en' ? '.' : ',')} {r.mb}
                  </small>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="fr-strip" ref={strip} role="tablist" aria-label={r.talksTitle}>
          {items.map(({ people }, i) => (
            <button key={i} type="button" role="tab" aria-selected={i === at} className={'fr-strip__it' + (i === at ? ' is-on' : '')} onClick={() => go(i)}>
              <Portraits people={people} small />
              <span>{people.map((p) => p.name.split(' ').slice(-1)[0]).join(' · ')}</span>
            </button>
          ))}
        </div>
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
    <div lang={lang} className="sel-orange fr-page" style={{ background: '#fff', color: '#000', overflowX: 'clip' }}>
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
                <span style={{ display: 'block', marginBottom: '14px', fontSize: '0.5em', lineHeight: 1, letterSpacing: '-.02em', textTransform: 'none', color: '#000' }}>{r.h1sub}</span>
                Future
                <br />
                Architecture
                <br />
                Forum <span style={{ color: '#000' }}>2026</span>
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
              <BigHead id="fr-speakers" title={r.speakersTitle} />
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
              <BigHead id="fr-winners" title={r.winnersTitle2} label={r.winnersLabel} dark />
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
            <BigHead id="fr-media" title={r.mediaTitle} />
            <p className="fr-soon" style={{ fontFamily: W }}>
              {r.soon}
            </p>
          </div>
        </section>

        {/* ——— Партнёры ——— */}
        <ForumPartners t={t} />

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
