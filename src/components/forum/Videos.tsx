'use client'

/* Видео с форума: вертикальные ролики карточками. Пока не нажали, грузится только обложка;
   по нажатию на месте обложки запускается видео, другое при этом останавливается. */

import { useState } from 'react'
import type { Lang } from '@/i18n/links'
import { W } from '../am/ui'
import { RECAP } from './recap'

type L3 = Record<Lang, string>
type Clip = { f: string; title: L3; dur: string }

const same = (s: string): L3 => ({ ru: s, ro: s, en: s })

const CLIPS: Clip[] = [
  { f: 'forum-guests', title: { ru: 'Гости о форуме', ro: 'Oaspeții despre forum', en: 'Guests on the forum' }, dur: '1:25' },
  { f: 'forum-guests-2', title: { ru: 'Атмосфера вечера', ro: 'Atmosfera serii', en: 'The evening' }, dur: '0:23' },
  { f: 'perfectum', title: same('Perfectum Module'), dur: '0:14' },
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

  return (
    <div className="fr-vid">
      <h3 className="fr-vid__head" style={{ fontFamily: W }}>
        {r.galVideo}
      </h3>
      <ul className="fr-vid__grid">
        {CLIPS.map((c, i) => (
          <li key={c.f} className="fr-vid__it">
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
          </li>
        ))}
      </ul>
    </div>
  )
}
