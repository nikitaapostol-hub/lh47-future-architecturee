'use client'

/* Видео с форума: лента роликов на всю ширину страницы. Все карточки одной высоты,
   вертикальные и горизонтальные ролики сохраняют свои пропорции. Пока не нажали, грузится
   только обложка; по нажатию на месте обложки запускается видео, другое останавливается. */

import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/i18n/links'
import { W } from '../am/ui'
import { RECAP } from './recap'

type L3 = Record<Lang, string>
type Clip = { f: string; title: L3; dur: string; wide?: boolean }

const same = (s: string): L3 => ({ ru: s, ro: s, en: s })

const CLIPS: Clip[] = [
  { f: 'forum-guests', title: { ru: 'Гости о форуме', ro: 'Oaspeții despre forum', en: 'Guests on the forum' }, dur: '1:25' },
  { f: 'forum-highlights', title: same('Solomon Construct'), dur: '1:22', wide: true },
  { f: 'forum-interviews', title: { ru: 'Интервью с форума', ro: 'Interviuri de la forum', en: 'Interviews' }, dur: '0:37' },
  { f: 'forum-guests-2', title: { ru: 'Атмосфера вечера', ro: 'Atmosfera serii', en: 'The evening' }, dur: '0:23' },
  { f: 'outdoor', title: same('Outdoor'), dur: '0:16' },
  { f: 'showroom', title: same('Showroom'), dur: '0:16' },
  { f: 'dekada', title: same('Dekada'), dur: '0:21' },
  { f: 'juliet-rose', title: same('Juliet Rose'), dur: '0:17' },
  { f: 'domino', title: same('Domino'), dur: '0:16' },
]

const base = '/video/forum2026/'

export default function Videos({ lang }: { lang: Lang }) {
  const r = RECAP[lang]
  const [playing, setPlaying] = useState<number | null>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const [bar, setBar] = useState({ left: 0, width: 30 })
  const strip = useRef<HTMLUListElement>(null)

  const update = () => {
    const el = strip.current
    if (!el || !el.scrollWidth) return
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
    setBar({ left: (el.scrollLeft / el.scrollWidth) * 100, width: (el.clientWidth / el.scrollWidth) * 100 })
  }
  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const card = (c: Clip, i: number) => (
    <>
      <div className="fr-vid__frame">
        {playing === i ? (
          <video className="fr-vid__video" src={`${base}${c.f}.mp4`} poster={`${base}${c.f}.jpg`} controls autoPlay playsInline preload="auto" onEnded={() => setPlaying(null)} />
        ) : (
          <button type="button" className="fr-vid__poster" onClick={() => setPlaying(i)} aria-label={`${r.vidPlay}: ${c.title[lang]}`}>
            <img src={`${base}${c.f}.jpg`} alt="" loading="lazy" decoding="async" />
            <span className="fr-vid__play" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22">
                <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
              </svg>
            </span>
            <span className="fr-vid__dur">{c.dur}</span>
          </button>
        )}
      </div>
      <div className="fr-vid__title">{c.title[lang]}</div>
    </>
  )
  const wideAt = CLIPS.findIndex((c) => c.wide)
  const arrows = (cls: string) => (
    <div className={cls}>
      <button type="button" onClick={() => scroll(-1)} disabled={edge.start} aria-label={r.vidPrev}>
        ←
      </button>
      <button type="button" onClick={() => scroll(1)} disabled={edge.end} aria-label={r.vidNext}>
        →
      </button>
    </div>
  )

  const scroll = (d: number) => {
    const el = strip.current
    if (el) el.scrollBy({ left: d * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <div className="fr-vid">
      <div className="fr-wrap fr-vid__top">
        <h3 className="fr-vid__head" style={{ fontFamily: W }}>
          {r.galVideo}
        </h3>
        {arrows('fr-vid__arrows')}
      </div>
      {/* на телефоне горизонтальный ролик стоит отдельно над лентой */}
      {wideAt >= 0 && <div className="fr-wrap fr-vid__feature">{card(CLIPS[wideAt], wideAt + 100)}</div>}
      <ul className="fr-vid__strip" ref={strip} onScroll={update}>
        {CLIPS.map((c, i) => (
          <li key={c.f} className={'fr-vid__it' + (c.wide ? ' fr-vid__it--wide' : '')}>
            {card(c, i)}
          </li>
        ))}
      </ul>
      <div className="fr-wrap">
        <div className="fr-vid__foot">
          <div className="fr-vid__bar" aria-hidden="true">
            <span style={{ left: `${bar.left}%`, width: `${bar.width}%` }} />
          </div>
          {arrows('fr-vid__arrows fr-vid__arrows--m')}
        </div>
      </div>
    </div>
  )
}
