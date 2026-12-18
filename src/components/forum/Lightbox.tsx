'use client'

/* Просмотр картинок на весь экран: счётчик, стрелки, клавиатура, свайп, скачивание и подпись. */

import { useCallback, useEffect, useRef, type ReactNode } from 'react'
import { W } from '../am/ui'

export type LbItem = { src: string; alt: string; w?: number; h?: number; download?: { href: string; name: string }; caption?: ReactNode }
export type LbLabels = { close: string; prev: string; next: string; download: string; open: string }

export default function Lightbox({ items, index, onIndex, onClose, labels, tools, noCount }: { items: LbItem[]; index: number; onIndex: (i: number) => void; onClose: () => void; labels: LbLabels; tools?: ReactNode; noCount?: boolean }) {
  const total = items.length
  const cur = items[index]
  const closeRef = useRef<HTMLButtonElement>(null)
  const touch = useRef<number | null>(null)
  const go = useCallback((d: number) => onIndex((index + d + total) % total), [index, total, onIndex])

  useEffect(() => {
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      html.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && total > 1) go(1)
      if (e.key === 'ArrowLeft' && total > 1) go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, onClose, total])

  // заранее подгружаем соседние картинки, чтобы листание было мгновенным
  useEffect(() => {
    if (total < 2) return
    for (const d of [1, -1]) {
      const img = new Image()
      img.src = items[(index + d + total) % total].src
    }
  }, [index, items, total])

  return (
    <div
      className="fr-lb"
      role="dialog"
      aria-modal="true"
      aria-label={`${labels.open} ${index + 1} / ${total}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null || total < 2) return
        const dx = e.changedTouches[0].clientX - touch.current
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        touch.current = null
      }}
    >
      <div className="fr-lb__bar">
        <span className="fr-lb__no" style={{ fontFamily: W }}>
          {total > 1 && !noCount && (
            <>
              {String(index + 1).padStart(2, '0')} <i>/ {total}</i>
            </>
          )}
        </span>
        <div className="fr-lb__tools">
          {tools}
          {cur.download && (
            <a href={cur.download.href} className="fr-lb__dl" download={cur.download.name} aria-label={labels.download}>
              <span aria-hidden="true">↓</span> <span className="fr-lb__lbl">{labels.download}</span>
            </a>
          )}
          <button ref={closeRef} type="button" className="fr-lb__x" aria-label={labels.close} onClick={onClose}>
            ×
          </button>
        </div>
      </div>
      <figure className="fr-lb__fig" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <img key={cur.src} className="fr-lb__img" src={cur.src} alt={cur.alt} width={cur.w} height={cur.h} onClick={() => total > 1 && go(1)} style={total > 1 ? undefined : { cursor: 'default' }} />
        {cur.caption && <figcaption className="fr-lb__cap">{cur.caption}</figcaption>}
      </figure>
      {total > 1 && (
        <>
          <button type="button" className="fr-lb__nav fr-lb__nav--prev" aria-label={labels.prev} onClick={() => go(-1)}>
            ←
          </button>
          <button type="button" className="fr-lb__nav fr-lb__nav--next" aria-label={labels.next} onClick={() => go(1)}>
            →
          </button>
        </>
      )}
    </div>
  )
}
