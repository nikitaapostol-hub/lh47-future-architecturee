'use client'

/* Фото с форума: коллаж на всю ширину без обрезки (ряды подстраиваются под пропорции кадров),
   кнопка «Смотреть ещё», просмотр на весь экран и ссылка на все оригиналы на Google Диске. */

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Lang } from '@/i18n/links'
import { W } from '../am/ui'
import { PHOTOS, PHOTO_FOLDER } from './photos'
import { RECAP } from './recap'
import { BigHead } from './Winners'

const STEP = 12
const src = (f: string, large?: boolean) => `/img/forum2026/photos/${f}${large ? '-l' : ''}.jpg`
const original = (dl: string) => `/img/forum2026/photos/full/${dl}`

export default function Gallery({ lang }: { lang: Lang }) {
  const r = RECAP[lang]
  const total = PHOTOS.length
  const [shown, setShown] = useState(STEP)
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

      <ul className="fr-gal__grid">
        {PHOTOS.slice(0, shown).map((p, i) => (
          <li key={p.f} className="fr-gal__it" style={{ flexGrow: Math.round((p.w / p.h) * 100), flexBasis: `calc(var(--row) * ${(p.w / p.h).toFixed(3)})` }}>
            <button
              type="button"
              className="fr-gal__btn"
              aria-label={`${r.galOpen} ${i + 1} / ${total}`}
              onClick={(e) => {
                lastFocus.current = e.currentTarget
                setOpen(i)
              }}
            >
              <i style={{ paddingBottom: `${((p.h / p.w) * 100).toFixed(3)}%` }} />
              <img src={src(p.f)} alt={`${r.galAlt} ${i + 1}`} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" />
            </button>
          </li>
        ))}
      </ul>

      <div className="fr-wrap fr-gal__foot">
        <span className="fr-gal__count" style={{ fontFamily: W }}>
          {Math.min(shown, total)} <i>/ {total}</i>
        </span>
        <div className="fr-gal__actions">
          {shown < total ? (
            <button type="button" className="fr-gal__more" style={{ fontFamily: W }} onClick={() => setShown((s) => Math.min(s + STEP, total))}>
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
