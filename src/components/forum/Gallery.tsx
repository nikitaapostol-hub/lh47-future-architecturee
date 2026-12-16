'use client'

/* Фото с форума: шахматная мозаика на всю ширину, «Смотреть ещё»,
   просмотр на весь экран со скачиванием и ссылка «Все фото» на папку с оригиналами. */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Lang } from '@/i18n/links'
import { W } from '../am/ui'
import { PHOTOS, PHOTO_FOLDER } from './photos'
import { RECAP } from './recap'
import { BigHead } from './Winners'

/* Шахматная мозаика: блок = одно крупное фото (2×2 клетки) и два маленьких столбиком.
   На компьютере в полосе два блока (6 колонок), на телефоне один (3 колонки).
   Крупные фото чередуются слева и справа, как клетки на шахматной доске. */
const BLOCK = 3
const src = (f: string, large?: boolean) => `/img/forum2026/photos/${f}${large ? '-l' : ''}.jpg`
const original = (dl: string) => `/img/forum2026/photos/full/${dl}`

type Tile = { i: number; col: string; row: string; big: boolean }

function mosaic(cols: 3 | 6) {
  const perBand = cols === 6 ? 2 : 1
  const bands: Tile[][] = []
  let i = 0
  for (let b = 0; i + BLOCK * perBand <= PHOTOS.length; b++) {
    const r = 2 * b + 1
    const band: Tile[] = []
    for (let k = 0; k < perBand; k++) {
      const c = 3 * k + 1
      const bigLeft = (b + k) % 2 === 0
      const bc = bigLeft ? c : c + 1
      const sc = bigLeft ? c + 2 : c
      band.push({ i: i++, col: `${bc} / span 2`, row: `${r} / span 2`, big: true })
      band.push({ i: i++, col: `${sc}`, row: `${r}`, big: false })
      band.push({ i: i++, col: `${sc}`, row: `${r + 1}`, big: false })
    }
    bands.push(band)
  }
  // оставшиеся кадры: ровная полоса на всю ширину
  const rest = PHOTOS.slice(i).map((_, k) => i + k)
  return { bands, rest }
}

export default function Gallery({ lang }: { lang: Lang }) {
  const r = RECAP[lang]
  const total = PHOTOS.length
  const [width, setWidth] = useState(1440)
  const [open, setOpen] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  const touch = useRef<number | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = gridRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const cols: 3 | 6 = width < 700 ? 3 : 6
  const { bands, rest } = useMemo(() => mosaic(cols), [cols])
  const step = cols === 6 ? 2 : 4 // полос за раз: 12 фото
  const [more, setMore] = useState(1) // сколько раз нажали «Смотреть ещё» + 1
  const bandsShown = Math.min(bands.length, step * more)
  const all = bandsShown >= bands.length
  const count = bands.slice(0, bandsShown).reduce((t, b) => t + b.length, 0) + (all ? rest.length : 0)

  const go = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + total) % total)), [total])
  const close = useCallback(() => {
    setOpen(null)
    lastFocus.current?.focus()
  }, [])

  useEffect(() => {
    if (open === null) return
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      html.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, go, close])

  // заранее подгружаем соседние кадры, чтобы листание было мгновенным
  useEffect(() => {
    if (open === null) return
    for (const d of [1, -1]) {
      const img = new Image()
      img.src = src(PHOTOS[(open + d + total) % total].f, true)
    }
  }, [open, total])

  const cur = open === null ? null : PHOTOS[open]

  const thumb = (i: number, big?: boolean, style?: React.CSSProperties) => (
    <button
      key={PHOTOS[i].f}
      type="button"
      className={'fr-gal__btn' + (big ? ' fr-gal__btn--big' : '')}
      style={style}
      aria-label={`${r.galOpen} ${i + 1} / ${total}`}
      onClick={(e) => {
        lastFocus.current = e.currentTarget
        setOpen(i)
      }}
    >
      <img src={src(PHOTOS[i].f)} alt={`${r.galAlt} ${i + 1}`} loading={i < 6 ? 'eager' : 'lazy'} decoding="async" />
    </button>
  )

  return (
    <section id="media" aria-labelledby="fr-media" className="fr-gal">
      <div className="fr-wrap">
        <BigHead id="fr-media" title={r.mediaTitle} />
      </div>

      <div className="fr-gal__grid" ref={gridRef}>
        <div className="fr-gal__mosaic" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {bands.slice(0, bandsShown).map((band) => band.map((t) => thumb(t.i, t.big, { gridColumn: t.col, gridRow: t.row })))}
        </div>
        {all && rest.length > 0 && <div className="fr-gal__rest">{rest.map((i) => thumb(i))}</div>}
      </div>

      <div className="fr-wrap fr-gal__foot">
        <span className="fr-gal__count" style={{ fontFamily: W }}>
          {count} <i>/ {total}</i>
        </span>
        {!all && (
          <button type="button" className="fr-gal__link" style={{ fontFamily: W }} onClick={() => setMore((m) => m + 1)}>
            {r.galMore} <span aria-hidden="true">↓</span>
          </button>
        )}
        <a href={PHOTO_FOLDER} target="_blank" rel="noopener" className="fr-gal__link" style={{ fontFamily: W }}>
          {r.galAll} <span aria-hidden="true">↗</span>
        </a>
      </div>

      <div className="fr-wrap">
        <div className="fr-gal__video">
          <span style={{ fontFamily: W }}>{r.galVideo}</span>
          <b style={{ fontFamily: W }}>{r.soon}</b>
        </div>
      </div>

      {cur && open !== null && (
        <div
          className="fr-lb"
          role="dialog"
          aria-modal="true"
          aria-label={`${r.galOpen} ${open + 1} / ${total}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) close()
          }}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touch.current === null) return
            const dx = e.changedTouches[0].clientX - touch.current
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
            touch.current = null
          }}
        >
          <div className="fr-lb__bar">
            <span className="fr-lb__no" style={{ fontFamily: W }}>
              {String(open + 1).padStart(2, '0')} <i>/ {total}</i>
            </span>
            <div className="fr-lb__tools">
              <a href={original(cur.dl)} className="fr-lb__dl" download={cur.dl}>
                <span aria-hidden="true">↓</span> {r.galDownload}
              </a>
              <button ref={closeRef} type="button" className="fr-lb__x" aria-label={r.galClose} onClick={close}>
                ×
              </button>
            </div>
          </div>
          <img key={cur.f} className="fr-lb__img" src={src(cur.f, true)} alt={`${r.galAlt} ${open + 1}`} width={cur.w} height={cur.h} onClick={() => go(1)} />
          <button type="button" className="fr-lb__nav fr-lb__nav--prev" aria-label={r.galPrev} onClick={() => go(-1)}>
            ←
          </button>
          <button type="button" className="fr-lb__nav fr-lb__nav--next" aria-label={r.galNext} onClick={() => go(1)}>
            →
          </button>
        </div>
      )}
    </section>
  )
}
