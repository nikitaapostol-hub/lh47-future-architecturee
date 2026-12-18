'use client'

/* /forum/gallery — «Галерея форума 2026»: все фото с Future Architecture Forum 2026.
   Вкладки «Все / Форум / Фотозона», ровные ряды без обрезки кадров (justified),
   подгрузка по мере прокрутки, просмотр на весь экран, скачивание и «Поделиться».
   Сжатые фото лежат в public/img/forum2026/gallery, список — в ./forum/gallery2026.ts. */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Dict } from '@/i18n/dict'
import type { Lang } from '@/i18n/links'
import { path } from '@/i18n/links'
import { Footer, Header, W } from './am/ui'
import Lightbox, { type LbItem } from './forum/Lightbox'
import { RECAP } from './forum/recap'
import { GAL, GAL_BASE, type GalPhoto, type GalTab } from './forum/gallery2026'

const thumb = (id: string) => `${GAL_BASE}/${id}-t.webp`
const view = (id: string) => `${GAL_BASE}/${id}-v.webp`
const STEP = 96 // сколько фото добавляется при прокрутке

type Row = { items: { p: GalPhoto; i: number; w: number }[]; h: number }

/** Ровные ряды: фото не обрезаются, ряд растягивается на всю ширину. */
function rows(list: GalPhoto[], width: number, target: number, gap: number): Row[] {
  const out: Row[] = []
  let cur: { p: GalPhoto; i: number }[] = []
  let ratio = 0
  list.forEach((p, i) => {
    cur.push({ p, i })
    ratio += p.w / p.h
    const h = (width - gap * (cur.length - 1)) / ratio
    if (h <= target) {
      out.push({ h, items: cur.map((c) => ({ ...c, w: (h * c.p.w) / c.p.h })) })
      cur = []
      ratio = 0
    }
  })
  if (cur.length) out.push({ h: target, items: cur.map((c) => ({ ...c, w: (target * c.p.w) / c.p.h })) })
  return out
}

export default function GalleryPage({ t, lang }: { t: Dict; lang: Lang }) {
  const r = RECAP[lang]
  const join = path(lang, '/') + '#join'
  const [tab, setTab] = useState<GalTab>('all')
  const list = useMemo(() => (tab === 'all' ? GAL : GAL.filter((p) => p.tab === tab)), [tab])
  const counts = useMemo(() => ({ all: GAL.length, forum: GAL.filter((p) => p.tab === 'forum').length, zone: GAL.filter((p) => p.tab === 'zone').length }), [])

  const [shown, setShown] = useState(STEP)
  const [width, setWidth] = useState(0)
  const [open, setOpen] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const gridRef = useRef<HTMLDivElement>(null)
  const moreRef = useRef<HTMLDivElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = gridRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // подгружаем следующую порцию, когда низ сетки подходит к экрану
  useEffect(() => {
    const el = moreRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShown((s) => Math.min(s + STEP, list.length)), { rootMargin: '1200px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [list.length])

  // ссылка на конкретное фото: future-arch.md/forum/gallery#e001
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    const i = id ? GAL.findIndex((p) => p.id === id) : -1
    if (i >= 0) {
      setShown(Math.max(STEP, i + 1))
      setOpen(i)
    }
  }, [])

  const pick = (k: GalTab) => {
    setTab(k)
    setShown(STEP)
  }

  const mobile = width > 0 && width < 700
  const layout = useMemo(() => (width ? rows(list.slice(0, shown), width, mobile ? 150 : 280, mobile ? 4 : 6) : []), [list, shown, width, mobile])

  const items: LbItem[] = useMemo(() => list.map((p, i) => ({ src: view(p.id), alt: `${r.galAlt} ${i + 1}`, w: p.w, h: p.h, download: { href: `/forum/gallery/photo/${p.id}`, name: `Future-Architecture-Forum-2026-${p.id}.jpg` } })), [list, r.galAlt])

  const setIndex = useCallback(
    (i: number) => {
      setOpen(i)
      setCopied(false)
      if (i >= shown) setShown(i + 1)
      history.replaceState(null, '', '#' + list[i].id)
    },
    [list, shown],
  )
  const close = useCallback(() => {
    setOpen(null)
    history.replaceState(null, '', location.pathname + location.search)
    lastFocus.current?.focus()
  }, [])

  const share = async () => {
    const url = location.href
    try {
      if (navigator.share) await navigator.share({ title: r.gTitle, url })
      else {
        await navigator.clipboard.writeText(url)
        setCopied(true)
      }
    } catch {
      /* пользователь закрыл окно «Поделиться» */
    }
  }

  const tabs: { k: GalTab; label: string }[] = [
    { k: 'all', label: r.gAll },
    { k: 'forum', label: r.gForum },
    { k: 'zone', label: r.gZone },
  ]
  const gap = mobile ? 4 : 6

  return (
    <div lang={lang} className="sel-orange fr-page" style={{ background: '#fff', color: '#000', overflowX: 'clip' }}>
      <Header t={t} lang={lang} page="forum" cta={r.cta} ctaHref={join} ctaMenu={r.ctaMenu} />

      <main>
        <section className="fg-hero">
          <div className="fr-wrap">
            <a href={path(lang, '/forum')} className="fg-back" style={{ fontFamily: W }}>
              <span aria-hidden="true">←</span> {r.gBack}
            </a>
            <div className="fg-hero__row">
              <h1 className="fg-h1" style={{ fontFamily: W }}>
                {r.gTitle1} <span>2026</span>
              </h1>
              <p className="fg-meta">
                <span>{t.fDatePlace}</span>
                <span style={{ fontFamily: W }}>
                  {counts.all.toLocaleString('ru-RU')} {r.gPhotos}
                </span>
              </p>
            </div>
            <div className="fg-tabs" role="tablist" aria-label={r.gTitle}>
              {tabs.map((x) => (
                <button key={x.k} type="button" role="tab" aria-selected={tab === x.k} className={'fg-tab' + (tab === x.k ? ' is-on' : '')} style={{ fontFamily: W }} onClick={() => pick(x.k)}>
                  {x.label} <i>{counts[x.k]}</i>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section aria-label={r.gTitle} className="fg-body">
          <div className="fg-grid" ref={gridRef}>
            {layout.map((row, k) => (
              <div key={k} className="fg-row" style={{ height: Math.round(row.h) + 'px', gap: gap + 'px', marginBottom: gap + 'px' }}>
                {row.items.map(({ p, i, w }) => (
                  <button
                    key={p.id}
                    type="button"
                    className="fg-ph"
                    style={{ width: w + 'px', aspectRatio: `${p.w} / ${p.h}` }}
                    aria-label={`${r.galOpen} ${i + 1} / ${list.length}`}
                    onClick={(e) => {
                      lastFocus.current = e.currentTarget
                      setIndex(i)
                    }}
                  >
                    <img src={thumb(p.id)} alt={`${r.galAlt} ${i + 1}`} width={p.w} height={p.h} loading={i < 12 ? 'eager' : 'lazy'} decoding="async" />
                  </button>
                ))}
              </div>
            ))}
          </div>
          <div ref={moreRef} className="fg-more fr-wrap" style={{ fontFamily: W }}>
            {Math.min(shown, list.length)} <i>/ {list.length}</i>
          </div>
        </section>
      </main>

      <Footer t={t} lang={lang} />

      {open !== null && items[open] && (
        <Lightbox
          items={items}
          index={open}
          onIndex={setIndex}
          onClose={close}
          labels={{ close: r.galClose, prev: r.galPrev, next: r.galNext, download: r.galDownload, open: r.galOpen }}
          tools={
            <button type="button" className="fr-lb__dl" onClick={share} aria-label={copied ? r.gCopied : r.gShare}>
              <span aria-hidden="true">↗</span> <span className="fr-lb__lbl">{copied ? r.gCopied : r.gShare}</span>
            </button>
          }
        />
      )}
    </div>
  )
}
