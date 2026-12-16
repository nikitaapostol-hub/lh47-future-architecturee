'use client'

/* Фото с форума: коллаж на всю ширину без обрезки (ряды подстраиваются под пропорции кадров),
   кнопка «Смотреть ещё», просмотр на весь экран и ссылка на все оригиналы на Google Диске. */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Lang } from '@/i18n/links'
import { W } from '../am/ui'
import { PHOTOS, PHOTO_FOLDER } from './photos'
import { RECAP } from './recap'
import { BigHead } from './Winners'

const STEP = 12
const GAP = 8

/** Раскладка рядами: кадры в ряду одной высоты, ряд ровно на всю ширину, ничего не обрезается. */
function layout(width: number) {
  const target = width < 600 ? 130 : width < 1100 ? 210 : width < 1800 ? 280 : 340
  const rows: { items: number[]; full: boolean }[] = []
  let cur: number[] = []
  let sum = 0
  PHOTOS.forEach((p, i) => {
    cur.push(i)
    sum += p.w / p.h
    if (sum * target + GAP * (cur.length - 1) >= width) {
      rows.push({ items: cur, full: true })
      cur = []
      sum = 0
    }
  })
  if (cur.length) rows.push({ items: cur, full: false })
  return { rows, target }
}
const src = (f: string, large?: boolean) => `/img/forum2026/photos/${f}${large ? '-l' : ''}.jpg`
const original = (dl: string) => `/img/forum2026/photos/full/${dl}`

export default function Gallery({ lang }: { lang: Lang }) {
  const r = RECAP[lang]
  const total = PHOTOS.length
  const [shown, setShown] = useState(STEP)
  const [width, setWidth] = useState(1440)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = gridRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const { rows, target } = useMemo(() => layout(width), [width])
  // показываем целые ряды: столько, чтобы набралось не меньше `shown` кадров
  const visible = useMemo(() => {
    const out: typeof rows = []
    let n = 0
    for (const r of rows) {
      if (n >= shown) break
      out.push(r)
      n += r.items.length
    }
    return { rows: out, count: n }
  }, [rows, shown])
  const [open, setOpen] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  const touch = useRef<number | null>(null)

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

  return (
    <section id="media" aria-labelledby="fr-media" className="fr-gal">
      <div className="fr-wrap">
        <BigHead id="fr-media" title={r.mediaTitle} />
        <p className="fr-gal__sub">
          <a href={PHOTO_FOLDER} target="_blank" rel="noopener" className="fr-gal__drive">
            {r.galDrive} <span aria-hidden="true">↗</span>
          </a>
        </p>
      </div>

      <div className="fr-gal__grid" ref={gridRef}>
        {visible.rows.map((row, ri) => {
          const sum = row.items.reduce((t, i) => t + PHOTOS[i].w / PHOTOS[i].h, 0)
          return (
            <div key={ri} className="fr-gal__row" style={row.full ? undefined : { maxWidth: Math.round(sum * target + GAP * (row.items.length - 1)) }}>
              {row.items.map((i) => {
                const p = PHOTOS[i]
                return (
                  <button
                    key={p.f}
                    type="button"
                    className="fr-gal__btn"
                    style={{ flex: `${(p.w / p.h).toFixed(4)} 1 0`, aspectRatio: `${p.w} / ${p.h}` }}
                    aria-label={`${r.galOpen} ${i + 1} / ${total}`}
                    onClick={(e) => {
                      lastFocus.current = e.currentTarget
                      setOpen(i)
                    }}
                  >
                    <img src={src(p.f)} alt={`${r.galAlt} ${i + 1}`} loading={i < 6 ? 'eager' : 'lazy'} decoding="async" />
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>

      <div className="fr-wrap fr-gal__foot">
        <span className="fr-gal__count" style={{ fontFamily: W }}>
          {visible.count} <i>/ {total}</i>
        </span>
        <div className="fr-gal__actions">
          {visible.count < total ? (
            <button type="button" className="fr-gal__more" style={{ fontFamily: W }} onClick={() => setShown(visible.count + STEP)}>
              {r.galMore} <span aria-hidden="true">↓</span>
            </button>
          ) : (
            <a href={PHOTO_FOLDER} target="_blank" rel="noopener" className="fr-gal__more" style={{ fontFamily: W }}>
              {r.galAll} <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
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
