'use client'

/* /forum после форума 9 декабря 2026 — «Future Architecture Forum 2026: как это было».
   Тот же визуальный язык, что у страницы-анонса (ForumPage): оранжевая шапка,
   квадратные акценты бренда, плитки партнёров. Анонс с регистрацией остаётся в
   ForumPage.tsx — пригодится для форума 2027. Тексты итогов — в ./forum/recap.ts. */

import { useMemo } from 'react'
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

type Props = { t: Dict; lang: Lang; speakers?: SpeakerIn[] }

const CAP: S = { fontSize: '12px', fontWeight: 600, letterSpacing: '.12em', textTransform: 'uppercase', color: '#55554F' }
const H2: S = { fontFamily: W, fontWeight: 700, fontSize: 'clamp(28px,3vw,44px)', lineHeight: 1.05, letterSpacing: '-.025em' }
const WRAP: S = { maxWidth: '1440px', margin: '0 auto', padding: '0 clamp(20px,4vw,64px)' }
const SEC: S = { padding: 'clamp(56px,6vw,104px) 0' }
const BTN: S = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '14px', minHeight: '52px', padding: '0 26px', background: '#000', color: '#fff', fontFamily: W, fontWeight: 700, fontSize: '14px', textAlign: 'center', transition: 'background 200ms,color 200ms' }
const VIDEO_BG = ['/img/fo-photo-event.jpg', '/img/fo-photo-panel.jpg', '/img/fo-photo-group.jpg']
const ACC = ['#E8461E', '#1A52A0', '#E5D900', '#000', '#E8461E', '#1A52A0']

/** Квадратный уголок бренда в правом верхнем углу блока. */
function Corner({ color, size = 64 }: { color: string; size?: number }) {
  return (
    <>
      <span aria-hidden="true" style={{ position: 'absolute', right: 0, top: 0, zIndex: 1, width: size + 'px', height: '12px', background: color }} />
      <span aria-hidden="true" style={{ position: 'absolute', right: 0, top: 0, zIndex: 1, width: '12px', height: size + 'px', background: color }} />
    </>
  )
}

function SectionHead({ id, label, title, text, side }: { id: string; label?: string; title: string; text?: string; side?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '20px 64px' }}>
      <div>
        {label && <div style={{ ...CAP, marginBottom: '14px' }}>{label}</div>}
        <h2 id={id} style={{ maxWidth: '20ch', ...H2 }}>
          {title}
        </h2>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '20px', maxWidth: '46ch' }}>
        {text && <p style={{ fontSize: '17px', lineHeight: 1.6, color: '#55554F' }}>{text}</p>}
        {side}
      </div>
    </div>
  )
}

function SoonBadge({ children }: { children: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '8px 14px', background: '#E5D900', color: '#000', fontSize: '12px', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase' }}>
      <span aria-hidden="true" style={{ width: '8px', height: '8px', background: '#000' }} />
      {children}
    </span>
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

  const stats = [
    [String(cards.length), r.statSpeakers],
    [String(WINNERS.length), r.statNoms],
    ['25+', r.statPartners],
  ]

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

        {/* ——— Цифры и смысл ——— */}
        <section style={{ background: '#000', color: '#fff' }}>
          <div style={{ ...WRAP, padding: 'clamp(48px,5vw,88px) clamp(20px,4vw,64px)' }}>
            <p style={{ maxWidth: '30ch', fontFamily: W, fontWeight: 700, fontSize: 'clamp(24px,2.6vw,40px)', lineHeight: 1.18, letterSpacing: '-.02em' }}>
              <span style={{ color: '#E8461E' }}>«</span>
              {r.mission}
              <span style={{ color: '#E8461E' }}>»</span>
            </p>
            <div className="fr-stats">
              {stats.map(([n, l], i) => (
                <div key={i} style={{ paddingTop: '18px', borderTop: '1px solid #fff' }}>
                  <div style={{ fontFamily: W, fontWeight: 800, fontSize: 'clamp(56px,7vw,112px)', lineHeight: 0.85, letterSpacing: '-.05em' }}>
                    {n}
                  </div>
                  <div style={{ marginTop: '14px', fontSize: '13px', fontWeight: 600, letterSpacing: '.12em', textTransform: 'uppercase', color: ['#E8461E', '#E5D900', '#8FB3E8'][i] }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ——— Спикеры ——— */}
        {cards.length > 0 && (
          <section id="speakers" aria-labelledby="fr-speakers" style={SEC}>
            <div style={WRAP}>
              <SectionHead id="fr-speakers" title={r.speakersTitle} text={r.speakersText} />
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

        {/* ——— О чём говорили ——— */}
        {talks.length > 0 && (
          <section id="talks" aria-labelledby="fr-talks" style={{ ...SEC, paddingTop: 0 }}>
            <div style={WRAP}>
              <div style={{ paddingTop: 'clamp(48px,5vw,72px)', borderTop: '1px solid #E6E6E3' }}>
                <SectionHead id="fr-talks" title={r.talksTitle} text={r.talksText} />
              </div>
              <div className="am-f2 fr-talks" style={{ display: 'grid', gap: '24px', marginTop: 'clamp(32px,3vw,48px)' }}>
                {talks.map(({ talk, people }, i) => (
                  <article key={i} className="fr-talk" style={{ position: 'relative', display: 'flex', flexDirection: 'column', background: '#F3F3F1', padding: 'clamp(24px,3vw,44px)' }}>
                    <Corner color={ACC[i % ACC.length]} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', paddingRight: '56px' }}>
                      <div style={{ display: 'flex' }}>
                        {people.map((p, k) => (
                          <span key={k} className="fr-ava" style={{ marginLeft: k ? '-12px' : 0 }}>
                            {p.img ? <img src={p.img} alt="" loading="lazy" /> : <span>{p.initials}</span>}
                          </span>
                        ))}
                      </div>
                      <div>
                        <div style={{ fontFamily: W, fontWeight: 700, fontSize: '16px', lineHeight: 1.25 }}>{people.map((p) => p.name).join(', ')}</div>
                        <div style={{ marginTop: '2px', fontSize: '13px', lineHeight: 1.4, color: '#55554F' }}>{talk.company}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '16px', marginTop: '28px', paddingTop: '18px', borderTop: '1px solid #000' }}>
                      <span style={{ flex: 'none', fontSize: '12px', fontWeight: 700, letterSpacing: '.12em', color: '#E8461E' }}>{no2(i)}</span>
                      <h3 style={{ fontFamily: W, fontWeight: 700, fontSize: 'clamp(21px,1.9vw,30px)', lineHeight: 1.12, letterSpacing: '-.02em' }}>{talk.title[lang]}</h3>
                    </div>
                    <ul className="fr-points">
                      {talk.points[lang].map((p, k) => (
                        <li key={k}>{p}</li>
                      ))}
                    </ul>
                    {talk.deck && (
                      <a href={'/docs/forum2026/' + talk.deck.file} download className="fr-deck hv-orange" style={{ fontFamily: W }}>
                        <span aria-hidden="true" className="fr-deck__ico">
                          ↓
                        </span>
                        <span>
                          {r.deck}
                          <small>
                            PDF · {String(talk.deck.mb).replace('.', lang === 'en' ? '.' : ',')} {r.mb} · {talk.deck.lang}
                          </small>
                        </span>
                      </a>
                    )}
                    {talk.quote && (
                      <blockquote style={{ margin: 'auto 0 0', paddingTop: '28px' }}>
                        <p style={{ paddingLeft: '18px', borderLeft: '4px solid ' + ACC[i % ACC.length], fontFamily: W, fontWeight: 700, fontSize: 'clamp(17px,1.3vw,20px)', lineHeight: 1.35 }}>{talk.quote[lang]}</p>
                      </blockquote>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ——— Победители премии ——— */}
        <section id="winners" aria-labelledby="fr-winners" style={{ ...SEC, background: '#F3F3F1' }}>
          <div style={WRAP}>
            <SectionHead
              id="fr-winners"
              label={r.winnersLabel}
              title={r.winnersTitle}
              text={r.winnersText}
              side={
                <a href={path(lang, '/award')} className="hv-orange" style={BTN}>
                  {r.winnersMore} <span aria-hidden="true">→</span>
                </a>
              }
            />
            <div className="am-f2" style={{ display: 'grid', gap: 'clamp(32px,3vw,48px) 24px', marginTop: 'clamp(32px,3vw,48px)' }}>
              {WINNERS.map((w) => (
                <article key={w.slug} className="am-card">
                  <a href={`/img/forum2026/w-${w.slug}-full.jpg`} target="_blank" rel="noopener" aria-label={`${w.project} — ${r.open}`} className="am-zoom fr-win-img" style={{ display: 'block', position: 'relative', aspectRatio: '16/9', overflow: 'hidden', background: '#111' }}>
                    <img src={`/img/forum2026/w-${w.slug}.jpg`} alt={`${w.nomination[lang]}: ${w.project}`} loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    <span className="fr-win-open" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                  <div style={{ marginTop: '18px', fontSize: '12px', fontWeight: 600, letterSpacing: '.12em', textTransform: 'uppercase', color: '#E8461E' }}>{w.nomination[lang]}</div>
                  <h3 style={{ marginTop: '8px', fontFamily: W, fontWeight: 700, fontSize: 'clamp(20px,1.6vw,26px)', lineHeight: 1.15, letterSpacing: '-.015em' }}>{w.project}</h3>
                  <p style={{ marginTop: '6px', fontSize: '15px', lineHeight: 1.5, color: '#55554F' }}>
                    {w.authors[lang]} · {w.company}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ——— Видео (скоро) ——— */}
        <section id="video" aria-labelledby="fr-video" style={SEC}>
          <div style={WRAP}>
            <SectionHead id="fr-video" title={r.videoTitle} text={r.videoText} side={<SoonBadge>{r.soon}</SoonBadge>} />
            <div className="fr-video" style={{ display: 'grid', gap: '24px', marginTop: 'clamp(32px,3vw,48px)' }}>
              {[r.video1, r.video2, r.video3].map((title, i) => (
                <div key={i}>
                  <div className={'fr-vtile' + (i === 0 ? ' fr-vtile--main' : '')} style={{ position: 'relative', aspectRatio: '16/9', background: '#111', overflow: 'hidden' }}>
                    <img src={VIDEO_BG[i]} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'grayscale(1)', opacity: 0.38 }} />
                    <Corner color={ACC[i]} size={i === 0 ? 88 : 56} />
                    <span className="fr-play" aria-hidden="true" />
                    <span style={{ position: 'absolute', left: 'clamp(16px,2vw,28px)', bottom: 'clamp(16px,2vw,28px)', color: '#fff', fontSize: '12px', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase' }}>{r.soon}</span>
                  </div>
                  <h3 style={{ marginTop: '14px', fontFamily: W, fontWeight: 700, fontSize: '18px', lineHeight: 1.25 }}>{title}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ——— Фотоотчёт (скоро) ——— */}
        <section id="gallery" aria-labelledby="fr-gallery" style={{ ...SEC, paddingTop: 0 }}>
          <div style={WRAP}>
            <div style={{ paddingTop: 'clamp(48px,5vw,72px)', borderTop: '1px solid #E6E6E3' }}>
              <SectionHead
                id="fr-gallery"
                title={r.galleryTitle}
                text={r.galleryText}
                side={
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}>
                    <SoonBadge>{r.soon}</SoonBadge>
                    <a href={t.cInstagram} target="_blank" rel="noopener" style={{ fontFamily: W, fontWeight: 700, fontSize: '14px', borderBottom: '2px solid #E8461E', paddingBottom: '2px' }}>
                      {r.instagram} ↗
                    </a>
                  </div>
                }
              />
            </div>
            <div className="fr-gallery" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className={'fr-gtile fr-gtile--' + (i + 1)}>
                  {i === 0 && (
                    <>
                      <Corner color="#E8461E" size={72} />
                      <span className="fr-gsoon" style={{ fontFamily: W }}>
                        {r.soon}
                      </span>
                    </>
                  )}
                </div>
              ))}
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
