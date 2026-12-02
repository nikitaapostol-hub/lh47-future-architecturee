'use client'

/* Голосование жюри — экраны (клиентская часть). Данные приходят готовыми со страницы,
   изменения уходят в /api/jury/* сразу; интерфейс обновляется мгновенно и откатывается,
   если сервер не сохранил. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { DICTS, TZ, fmtDeadline, fmtWhen, type Dict, type JLang } from '../texts'

/* ——— общее ——— */

const img = (id: string, w?: 480 | 1600) => `/api/jury/file/${id}${w ? `?w=${w}` : ''}`
const userTz = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || TZ
  } catch {
    return TZ
  }
}

function useToast() {
  const [msg, setMsg] = useState('')
  const t = useRef<any>(null)
  const show = useCallback((m: string) => {
    setMsg(m)
    clearTimeout(t.current)
    t.current = setTimeout(() => setMsg(''), 3000)
  }, [])
  const el = msg ? (
    <div className="j-toast" role="status" aria-live="polite">
      {msg}
    </div>
  ) : null
  return { show, el }
}

async function api(url: string, method: string, body?: object) {
  const r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' })
  const j = await r.json().catch(() => ({}))
  return { ok: r.ok, status: r.status, data: j }
}

const VIEWED = 'fa-jury-viewed'
function readViewed(): number[] {
  try {
    return JSON.parse(localStorage.getItem(VIEWED) || '[]')
  } catch {
    return []
  }
}
function markViewed(id: number) {
  try {
    const v = readViewed()
    if (!v.includes(id)) localStorage.setItem(VIEWED, JSON.stringify([...v, id]))
  } catch {}
}

/** Тихая подсказка «Уже выбрано 3 из 3…» при нажатии на неактивную кнопку. */
function metaLine(c: { location: string; year: string; area: string }) {
  return [c.location, c.year, c.area].filter(Boolean).join(' · ')
}
function byLine(c: { authors: string; org: string }) {
  return [c.authors, c.org].filter(Boolean).join(' · ')
}

/* ——— шапка ——— */

export function Header({ lang, home = '/jury', langs = true }: { lang: JLang; home?: string; langs?: boolean }) {
  const router = useRouter()
  const set = async (l: JLang) => {
    if (l === lang) return
    await api('/api/jury/lang', 'POST', { lang: l })
    router.refresh()
  }
  return (
    <header className="j-hdr">
      <div className="j-wrap">
        <a className="j-logo" href={home} aria-label="Future Architecture">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logo.svg" alt="Future Architecture" width={112} height={28} />
        </a>
        <div className="sp" />
        {langs && (
          <div className="j-langs" role="group" aria-label="Language">
            {(['ru', 'ro', 'en'] as JLang[]).map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => set(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  )
}

/* ——— 1. Вход ——— */

export function Login({ token, lang }: { token: string; lang: JLang }) {
  const t = DICTS[lang]
  const router = useRouter()
  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const refs = useRef<(HTMLInputElement | null)[]>([])

  const submit = async (d = digits) => {
    const code = d.join('')
    if (code.length < 6 || busy) {
      refs.current[d.findIndex((x) => !x)]?.focus()
      return
    }
    setBusy(true)
    const r = await api('/api/jury/login', 'POST', { token, code })
    setBusy(false)
    if (r.ok) {
      router.replace('/jury')
      router.refresh()
      return
    }
    if (r.status === 429) setErr(t.locked)
    else if (r.status === 401) setErr(t.codeWrong(r.data.left ?? 0))
    else setErr(t.locked)
    setDigits(['', '', '', '', '', ''])
    refs.current[0]?.focus()
  }

  const put = (i: number, v: string) => {
    const only = v.replace(/\D/g, '')
    if (only.length > 1) {
      const next = [...digits]
      only.slice(0, 6 - i).split('').forEach((c, k) => (next[i + k] = c))
      setDigits(next)
      const last = Math.min(5, i + only.length)
      refs.current[last]?.focus()
      if (next.every(Boolean)) submit(next)
      return
    }
    const next = [...digits]
    next[i] = only
    setDigits(next)
    if (only && i < 5) refs.current[i + 1]?.focus()
    if (next.every(Boolean)) submit(next)
  }

  return (
    <main className="j-wrap j-login">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        noValidate
      >
        <h1>{t.title}</h1>
        <div className={`j-otp ${err ? 'err' : ''}`} role="group" aria-label={t.codeLabel}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el
              }}
              value={d}
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              aria-label={`${t.codeLabel} ${i + 1}`}
              autoFocus={i === 0}
              onChange={(e) => put(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus()
                if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus()
                if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1]?.focus()
              }}
              onPaste={(e) => {
                const v = e.clipboardData.getData('text')
                if (/\d/.test(v)) {
                  e.preventDefault()
                  put(0, v)
                }
              }}
            />
          ))}
        </div>
        {err && (
          <p className="j-err" role="alert">
            {err}
          </p>
        )}
        <button className={`j-btn dark lg block ${busy ? 'busy' : ''}`} type="submit" disabled={busy}>
          {t.signIn}
        </button>
      </form>
    </main>
  )
}

/* ——— состояние раунда ——— */

export function RoundState({ lang, state, opensAt }: { lang: JLang; state: string; opensAt: string | null }) {
  const t = DICTS[lang]
  const [tz, setTz] = useState(TZ)
  useEffect(() => setTz(userTz()), [])
  return (
    <main className="j-wrap j-page">
      <div className="j-hello">
        <h1>{state === 'before' && opensAt ? t.opens(fmtWhen(opensAt, lang, tz)) : state === 'closed' ? t.closed : t.title}</h1>
      </div>
    </main>
  )
}

/* ——— 2. Главная ——— */

type HomeData = {
  state: string; deadline: string | null; opensAt: string | null; submittedAt: string | null
  firstName: string; intro: string; howTo: string[]
  noms: { idx: number; title: string; count: number; quota: number; single: boolean; picked: number; status: string }[]
}

function statusChip(t: Dict, n: { status: string; picked: number; quota: number; single: boolean; count: number }) {
  if (n.status === 'abst') return <span className="j-chip abst">{n.single ? t.notChoose : t.stAbst}</span>
  if (n.status === 'new') return <span className="j-chip">{t.stNew}</span>
  if (n.status === 'partial') return <span className="j-chip partial">{t.stPartial(n.picked, n.quota)}</span>
  return <span className="j-chip done">{t.stDone}</span>
}

export function Home({ lang, d }: { lang: JLang; d: HomeData }) {
  const t = DICTS[lang]
  const [tz, setTz] = useState(TZ)
  useEffect(() => setTz(userTz()), [])
  const done = d.noms.filter((n) => n.status !== 'new').length
  const all = d.noms.length
  const ready = all > 0 && done === all
  return (
    <main className="j-wrap j-page">
      <div className="j-hello">
        <h1>{t.hello(d.firstName)}</h1>
        {d.deadline && <p>{t.lead(fmtDeadline(d.deadline, lang, tz))}</p>}
        {d.intro && <p>{d.intro}</p>}
      </div>
      {d.howTo.length > 0 && (
        <details className="j-howto">
          <summary>{t.howTo}</summary>
          <ol>
            {d.howTo.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ol>
        </details>
      )}
      <div className="j-progress">
        <div className="row">
          <span>{t.progress(done, all)}</span>
          <span className="j-count">
            {done}/{all}
          </span>
        </div>
        <div className="j-bar" role="progressbar" aria-valuemin={0} aria-valuemax={all} aria-valuenow={done}>
          <i style={{ width: `${all ? (done / all) * 100 : 0}%` }} />
        </div>
      </div>
      <div className="j-noms">
        {d.noms.map((n) => (
          <a key={n.idx} className="j-nom" href={`/jury/n/${n.idx}`}>
            <h2>{n.title}</h2>
            <span className="j-muted">
              {t.projects(n.count)}
              {n.single ? '' : ` · ${t.upTo(n.quota)}`}
            </span>
            {statusChip(t, n)}
          </a>
        ))}
      </div>
      <div className="j-cta">
        {ready ? (
          <a className="j-btn dark lg" href="/jury/review">
            {t.reviewSend}
          </a>
        ) : (
          <button className="j-btn lg" type="button" aria-disabled="true">
            {t.reviewSend}
          </button>
        )}
      </div>
    </main>
  )
}

/* ——— 3. Номинация ——— */

type CardT = { id: number; num: string; title: string; authors: string; org: string; location: string; year: string; area: string; cover: string | null }
type NomData = {
  state: string
  nom: { idx: number; title: string; description: string; quota: number; single: boolean; picks: number[]; conflicts: number[]; abstained: boolean }
  cards: CardT[]
}

/** Выбор проекта: мгновенно в интерфейсе, откат при ошибке. */
function usePicks(lang: JLang, init: { picks: number[]; abstained: boolean }, quota: number, readOnly: boolean) {
  const t = DICTS[lang]
  const router = useRouter()
  const toast = useToast()
  const [picks, setPicks] = useState<number[]>(init.picks)
  const [abst, setAbst] = useState(init.abstained)
  useEffect(() => {
    setPicks(init.picks)
    setAbst(init.abstained)
  }, [init.picks, init.abstained])

  const toggle = async (id: number) => {
    if (readOnly) return
    const on = picks.includes(id)
    if (!on && picks.length >= quota) {
      toast.show(t.quotaFull(quota))
      return
    }
    const prev = { picks, abst }
    setPicks(on ? picks.filter((x) => x !== id) : [...picks, id])
    if (!on) setAbst(false)
    const r = await api(`/api/jury/marks/${id}`, 'PUT', { kind: on ? 'none' : 'pick' })
    if (!r.ok) {
      setPicks(prev.picks)
      setAbst(prev.abst)
      toast.show(r.data?.error === 'quota' ? t.quotaFull(quota) : t.saveError)
      return
    }
    router.refresh()
  }
  const abstain = async (idx: number, on: boolean) => {
    if (readOnly) return
    const prev = { picks, abst }
    setAbst(on)
    if (on) setPicks([])
    const r = await api(`/api/jury/abstain/${idx}`, 'PUT', { on })
    if (!r.ok) {
      setPicks(prev.picks)
      setAbst(prev.abst)
      toast.show(t.saveError)
      return
    }
    router.refresh()
  }
  return { picks, abst, toggle, abstain, toast }
}

function PickButton({ t, on, full, disabled, onClick, big }: { t: Dict; on: boolean; full: boolean; disabled: boolean; onClick: () => void; big?: boolean }) {
  const dis = disabled || (full && !on)
  return (
    <button
      type="button"
      className={`j-btn pick ${on ? 'on' : ''} ${big ? 'lg block' : ''}`}
      aria-pressed={on}
      aria-disabled={dis || undefined}
      onClick={onClick}
    >
      {on ? (big ? t.selectedBig : t.selected) : big ? t.selectBig : t.select}
    </button>
  )
}

export function Nomination({ lang, d }: { lang: JLang; d: NomData }) {
  const t = DICTS[lang]
  const ro = d.state !== 'open'
  const { picks, abst, toggle, abstain, toast } = usePicks(lang, d.nom, d.nom.quota, ro)
  const [filter, setFilter] = useState<'all' | 'picked' | 'unseen'>('all')
  const [viewed, setViewed] = useState<number[]>([])
  useEffect(() => setViewed(readViewed()), [])
  const full = picks.length >= d.nom.quota
  const onClickPick = (id: number) => {
    if (ro) return
    if (d.nom.conflicts.includes(id)) return
    toggle(id)
  }

  const counter = abst ? <span>{d.nom.single ? t.notChoose : t.stAbst}</span> : <span className="j-count">{t.picked(picks.length, d.nom.quota)}</span>

  const head = (
    <div className="j-nhead">
      <h1>{d.nom.title}</h1>
      {d.nom.description && <p className="desc">{d.nom.description}</p>}
    </div>
  )

  if (d.nom.single && d.cards[0]) {
    const c = d.cards[0]
    const worthy = picks.includes(c.id)
    const conf = d.nom.conflicts.includes(c.id)
    return (
      <>
        <main className="j-wrap j-page">
          {head}
          <div className="j-single">
            <a className="j-media" href={`/jury/p/${c.id}`} style={{ display: 'block' }}>
              {c.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img(c.cover, 1600)} alt={t.alt(c.num, 1, 1)} />
              ) : (
                <span className="j-nofiles">{t.noFiles}</span>
              )}
            </a>
            <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
              <span className="j-num">№ {c.num}</span>
              <h2 style={{ fontSize: 24 }}>
                <a href={`/jury/p/${c.id}`} style={{ textDecoration: 'none' }}>
                  {c.title}
                </a>
              </h2>
              {byLine(c) && <p>{byLine(c)}</p>}
              {metaLine(c) && <p className="j-muted">{metaLine(c)}</p>}
              <div className="j-two">
                <button type="button" className={`j-btn pick ${worthy ? 'on' : ''}`} aria-pressed={worthy} aria-disabled={ro || conf || undefined} onClick={() => !ro && !conf && toggle(c.id)}>
                  {t.worthy}
                  {worthy ? ' ✓' : ''}
                </button>
                <button type="button" className={`j-btn ${abst ? 'dark' : ''}`} aria-pressed={abst} aria-disabled={ro || undefined} onClick={() => abstain(d.nom.idx, !abst)}>
                  {t.notChoose}
                  {abst ? ' ✓' : ''}
                </button>
              </div>
            </div>
          </div>
        </main>
        <div className="j-dock">
          <div className="j-wrap">
            <span className="info" />
            <a className="j-btn dark" href="/jury">
              {t.done}
            </a>
          </div>
        </div>
        {toast.el}
      </>
    )
  }

  let list = d.cards
  if (filter === 'picked') list = list.filter((c) => picks.includes(c.id))
  if (filter === 'unseen') list = list.filter((c) => !viewed.includes(c.id))

  return (
    <>
      <main className="j-wrap j-page">
        {head}
        <div className="j-bar-row">
          <p aria-live="polite">{counter}</p>
          <div className="j-filters" role="group">
            {(
              [
                ['all', t.fAll],
                ['picked', t.fPicked],
                ['unseen', t.fUnseen],
              ] as const
            ).map(([v, l]) => (
              <button key={v} type="button" aria-pressed={filter === v} onClick={() => setFilter(v)}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="j-grid">
          {list.map((c) => {
            const on = picks.includes(c.id)
            const conf = d.nom.conflicts.includes(c.id)
            return (
              <article key={c.id} className={`j-card ${on ? 'sel' : ''}`}>
                <div className="j-media">
                  {c.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img(c.cover, 480)} alt={t.alt(c.num, 1, 1)} loading="lazy" decoding="async" />
                  ) : (
                    <span className="j-nofiles">{t.noFiles}</span>
                  )}
                  {on && (
                    <span className="j-check" aria-hidden="true">
                      ✓
                    </span>
                  )}
                  {viewed.includes(c.id) && <span className="j-seen" aria-hidden="true" />}
                </div>
                <span className="j-num">№ {c.num}</span>
                <h3>
                  <a href={`/jury/p/${c.id}`}>{c.title || '—'}</a>
                </h3>
                {byLine(c) && <p className="by">{byLine(c)}</p>}
                {metaLine(c) && <p className="meta">{metaLine(c)}</p>}
                <div className="act">
                  <PickButton t={t} on={on} full={full} disabled={ro || conf} onClick={() => (full && !on ? toast.show(t.quotaFull(d.nom.quota)) : onClickPick(c.id))} />
                </div>
                {conf && <p className="j-hint">{t.conflict}</p>}
              </article>
            )
          })}
        </div>
        {!ro && !abst && (
          <div className="j-abstain">
            <button type="button" className="j-link j-muted" onClick={() => abstain(d.nom.idx, true)}>
              {t.abstain}
            </button>
          </div>
        )}
      </main>
      <div className="j-dock">
        <div className="j-wrap">
          <span className="info">{counter}</span>
          <a className="j-btn dark" href="/jury">
            {t.done}
          </a>
        </div>
      </div>
      {toast.el}
    </>
  )
}

/* ——— 4. Проект ——— */

type ProjData = {
  state: string; allowComments: boolean
  nom: { idx: number; title: string; quota: number; single: boolean; picks: number[]; abstained: boolean }
  project: CardT & { desc: string; links: string[]; faculty: string; student: boolean; files: { fileId: string; kind: string; name: string }[] }
  picked: boolean; conflict: boolean; comment: string; prevId: number | null; nextId: number | null
}

function Gallery({ t, p }: { t: Dict; p: ProjData['project'] }) {
  const items = p.files.filter((f) => f.kind === 'image' || f.kind === 'pdf')
  const images = items.filter((f) => f.kind === 'image')
  const [i, setI] = useState(0)
  const [lb, setLb] = useState(false)
  const [zoom, setZoom] = useState(false)
  const x0 = useRef<number | null>(null)
  const n = items.length
  const go = useCallback((d: number) => setI((v) => (n ? (v + d + n) % n : 0)), [n])

  // соседние изображения подгружаются заранее
  useEffect(() => {
    for (const k of [i - 1, i + 1]) {
      const f = items[(k + n) % n]
      if (f?.kind === 'image') new Image().src = img(f.fileId, 1600)
    }
  }, [i, items, n])

  useEffect(() => {
    if (!lb) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setLb(false)
      } else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey, true)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = ''
    }
  }, [lb, go])

  if (!n) {
    return (
      <div className="j-stage">
        <span className="j-nofiles">{t.noFiles}</span>
      </div>
    )
  }
  const f = items[i]
  const imgNo = images.indexOf(f) + 1
  const swipe = {
    onPointerDown: (e: React.PointerEvent) => (x0.current = e.clientX),
    onPointerUp: (e: React.PointerEvent) => {
      if (x0.current == null) return
      const dx = e.clientX - x0.current
      x0.current = null
      if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1)
    },
  }
  return (
    <div>
      <div className="j-stage" {...swipe}>
        {f.kind === 'image' ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img(f.fileId, 1600)} alt={t.alt(p.num, imgNo, images.length)} onClick={() => setLb(true)} />
        ) : (
          <iframe src={img(f.fileId)} title={f.name} />
        )}
        {n > 1 && (
          <>
            <button type="button" className="j-nav prev" aria-label="←" onClick={() => go(-1)}>
              ←
            </button>
            <button type="button" className="j-nav next" aria-label="→" onClick={() => go(1)}>
              →
            </button>
          </>
        )}
        <span className="j-cnt">{t.counter(i + 1, n)}</span>
        <a className="j-full" href={img(f.fileId)} target="_blank" rel="noreferrer">
          {t.openFull}
        </a>
      </div>
      {n > 1 && (
        <div className="j-thumbs">
          {items.map((it, k) => (
            <button key={it.fileId} type="button" aria-current={k === i} aria-label={`${k + 1}`} onClick={() => setI(k)}>
              {it.kind === 'image' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img(it.fileId, 480)} alt="" loading="lazy" />
              ) : (
                'PDF'
              )}
            </button>
          ))}
        </div>
      )}
      {lb && f.kind === 'image' && (
        <div className="j-lb" role="dialog" aria-modal="true">
          <div className="j-lb-top">
            <span>{t.counter(i + 1, n)}</span>
            <span className="sp" />
            <a href={img(f.fileId)} target="_blank" rel="noreferrer">
              {t.openFull}
            </a>
            <button type="button" aria-label="Esc" onClick={() => setLb(false)}>
              ✕
            </button>
          </div>
          <div className={`j-lb-body ${zoom ? 'z' : ''}`} {...swipe}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img(f.fileId, 1600)}
              alt={t.alt(p.num, imgNo, images.length)}
              onClick={(e) => {
                const r = (e.target as HTMLImageElement).getBoundingClientRect()
                ;(e.target as HTMLImageElement).style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`
                setZoom(!zoom)
              }}
            />
            {n > 1 && (
              <>
                <button type="button" className="j-nav prev" aria-label="←" onClick={() => go(-1)}>
                  ←
                </button>
                <button type="button" className="j-nav next" aria-label="→" onClick={() => go(1)}>
                  →
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function ZipRow({ t, f }: { t: Dict; f: { fileId: string; name: string } }) {
  const [size, setSize] = useState('')
  useEffect(() => {
    fetch(img(f.fileId) + '?info=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j?.size && setSize(`${Math.max(1, Math.round(j.size / 1048576))} ${t.mb}`))
      .catch(() => {})
  }, [f.fileId, t.mb])
  return (
    <div className="j-file">
      <span>{size ? t.zip(size) : f.name}</span>
      <a className="j-btn" href={img(f.fileId) + '?dl=1'}>
        {t.download}
      </a>
    </div>
  )
}

export function ProjectScreen({ lang, d, preview = false }: { lang: JLang; d: ProjData; preview?: boolean }) {
  const t = DICTS[lang]
  const router = useRouter()
  const toast = useToast()
  const ro = preview || d.state !== 'open'
  const p = d.project
  const [picked, setPicked] = useState(d.picked)
  const [conflict, setConflict] = useState(d.conflict)
  const [count, setCount] = useState(d.nom.picks.length)
  const [comment, setComment] = useState(d.comment)
  const [clamp, setClamp] = useState(true)
  const saveT = useRef<any>(null)
  useEffect(() => {
    setPicked(d.picked)
    setConflict(d.conflict)
    setCount(d.nom.picks.length)
  }, [d.picked, d.conflict, d.nom.picks.length])
  useEffect(() => {
    if (!preview) markViewed(p.id)
  }, [p.id, preview])

  // ← → — соседние проекты номинации, Esc — назад к номинации
  useEffect(() => {
    if (preview) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input,textarea')) return
      if (e.key === 'ArrowLeft' && d.prevId) router.push(`/jury/p/${d.prevId}`)
      if (e.key === 'ArrowRight' && d.nextId) router.push(`/jury/p/${d.nextId}`)
      if (e.key === 'Escape') router.push(`/jury/n/${d.nom.idx}`)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [d.prevId, d.nextId, d.nom.idx, router, preview])

  const full = !picked && count >= d.nom.quota
  const send = async (kind: 'pick' | 'conflict' | 'none', rollback: () => void, extra: object = {}) => {
    const r = await api(`/api/jury/marks/${p.id}`, 'PUT', { kind, ...extra })
    if (!r.ok) {
      rollback()
      toast.show(r.data?.error === 'quota' ? t.quotaFull(d.nom.quota) : t.saveError)
      return false
    }
    if (typeof r.data?.picked === 'number') setCount(r.data.picked)
    router.refresh()
    return true
  }
  const togglePick = () => {
    if (ro || conflict) return
    if (full) {
      toast.show(t.quotaFull(d.nom.quota))
      return
    }
    const was = picked
    setPicked(!was)
    setCount(count + (was ? -1 : 1))
    send(was ? 'none' : 'pick', () => {
      setPicked(was)
      setCount(count)
    })
  }
  const toggleConflict = () => {
    if (ro) return
    const was = conflict
    const wasPicked = picked
    setConflict(!was)
    if (!was && picked) {
      setPicked(false)
      setCount(count - 1)
    }
    send(was ? 'none' : 'conflict', () => {
      setConflict(was)
      setPicked(wasPicked)
      setCount(count)
    })
  }
  const onComment = (v: string) => {
    setComment(v)
    clearTimeout(saveT.current)
    saveT.current = setTimeout(() => send('pick', () => {}, { comment: v }), 600)
  }

  const zip = p.files.filter((f) => f.kind === 'zip' || f.kind === 'other')
  const longDesc = p.desc.length > 500 || p.desc.split('\n').length > 8

  return (
    <>
      <main className="j-wrap j-page">
        {!preview && (
          <a className="j-link j-muted" href={`/jury/n/${d.nom.idx}`}>
            ← {t.backNom}
          </a>
        )}
        <div className="j-proj">
          <div style={{ minWidth: 0 }}>
            <Gallery t={t} p={p} />
            {zip.map((f) => (
              <ZipRow key={f.fileId} t={t} f={f} />
            ))}
          </div>
          <aside>
            <div className="j-ptitle">
              <span className="j-num">
                № {p.num} · {d.nom.title}
              </span>
              <h1>{p.title || '—'}</h1>
            </div>
            <dl className="j-facts">
              {p.authors && (
                <>
                  <dt>{t.f.authors}</dt>
                  <dd>{p.authors}</dd>
                </>
              )}
              {p.org && (
                <>
                  <dt>{p.student ? t.f.school : t.f.company}</dt>
                  <dd>{p.org}</dd>
                </>
              )}
              {p.faculty && (
                <>
                  <dt>{t.f.faculty}</dt>
                  <dd>{p.faculty}</dd>
                </>
              )}
              <dt>{t.f.nomination}</dt>
              <dd>{d.nom.title}</dd>
              {p.location && (
                <>
                  <dt>{t.f.location}</dt>
                  <dd>{p.location}</dd>
                </>
              )}
              {p.year && (
                <>
                  <dt>{t.f.year}</dt>
                  <dd>{p.year}</dd>
                </>
              )}
              {p.area && (
                <>
                  <dt>{t.f.area}</dt>
                  <dd>{p.area}</dd>
                </>
              )}
            </dl>
            {p.desc && (
              <>
                <p className={`j-desc ${longDesc && clamp ? 'clamp' : ''}`}>
                  {p.desc.split(/((?:https?:\/\/|www\.)[^\s<>"')]+)/gi).map((part, k) =>
                    k % 2 ? (
                      <a key={k} href={/^https?:/i.test(part) ? part : 'https://' + part} target="_blank" rel="noreferrer noopener" style={{ wordBreak: 'break-all' }}>
                        {part}
                      </a>
                    ) : (
                      part
                    ),
                  )}
                </p>
                {longDesc && clamp && (
                  <button type="button" className="j-link" onClick={() => setClamp(false)}>
                    {t.readMore}
                  </button>
                )}
              </>
            )}
            {p.links.length > 0 && (
              <div style={{ marginTop: 14, display: 'grid', gap: 4 }}>
                <span className="j-muted">{t.materials}</span>
                {p.links.map((u) => (
                  <a key={u} href={u} target="_blank" rel="noreferrer noopener" style={{ wordBreak: 'break-all' }}>
                    {u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]} ↗
                  </a>
                ))}
              </div>
            )}
            {!preview && (
              <div className="j-pick">
                <PickButton t={t} on={picked} full={full} disabled={ro || conflict} onClick={togglePick} big />
                {full && !ro && !conflict && <p className="j-hint">{t.quotaFull(d.nom.quota)}</p>}
                {picked && d.allowComments && (
                  <div className="j-comment">
                    <label htmlFor="jury-comment">{t.comment}</label>
                    <textarea id="jury-comment" maxLength={500} value={comment} readOnly={ro} onChange={(e) => onComment(e.target.value)} />
                    <span className="n">{comment.length}/500</span>
                  </div>
                )}
                <label className="j-conflict">
                  <input type="checkbox" checked={conflict} disabled={ro} onChange={toggleConflict} />
                  {t.conflict}
                </label>
              </div>
            )}
          </aside>
        </div>
        {!preview && (
          <nav className="j-pnav">
            {d.prevId ? (
              <a className="j-btn" href={`/jury/p/${d.prevId}`}>
                {t.prev}
              </a>
            ) : (
              <span />
            )}
            {d.nextId ? (
              <a className="j-btn" href={`/jury/p/${d.nextId}`}>
                {t.next}
              </a>
            ) : (
              <span />
            )}
          </nav>
        )}
      </main>
      {toast.el}
    </>
  )
}

/* ——— 5. Проверка и отправка ——— */

type ReviewData = {
  state: string; deadline: string | null; submittedAt: string | null
  noms: { idx: number; title: string; single: boolean; abstained: boolean; status: string; picks: CardT[] }[]
}

export function Review({ lang, d }: { lang: JLang; d: ReviewData }) {
  const t = DICTS[lang]
  const router = useRouter()
  const toast = useToast()
  const [tz, setTz] = useState(TZ)
  const [busy, setBusy] = useState(false)
  const [sentAt, setSentAt] = useState(d.submittedAt)
  useEffect(() => setTz(userTz()), [])
  useEffect(() => setSentAt(d.submittedAt), [d.submittedAt])
  const ro = d.state !== 'open'
  const ready = d.noms.every((n) => n.status !== 'new')

  const submit = async () => {
    if (!ready || busy || ro) return
    setBusy(true)
    const r = await api('/api/jury/submit', 'POST')
    setBusy(false)
    if (!r.ok) {
      toast.show(t.saveError)
      return
    }
    setSentAt(r.data.submittedAt)
    router.refresh()
  }

  return (
    <>
      <main className="j-wrap j-page">
        <div className="j-nhead">
          <h1>{ro ? t.closed : t.review}</h1>
        </div>
        <div className="j-rv">
          {d.noms.map((n) => (
            <div key={n.idx} className={`j-rv-item ${n.status === 'new' ? 'need' : ''}`}>
              <div className="j-rv-head">
                <h2>{n.title}</h2>
                {!ro && (
                  <a className="j-link" href={`/jury/n/${n.idx}`} style={{ minHeight: 0 }}>
                    {t.change}
                  </a>
                )}
              </div>
              {n.abstained ? (
                <p className="j-muted">{n.single ? t.notChoose : t.stAbst}</p>
              ) : n.picks.length === 0 ? (
                <p className="j-red">{t.need}</p>
              ) : (
                <div className="j-rv-picks">
                  {n.picks.map((c) => (
                    <a key={c.id} className="j-rv-pick" href={`/jury/p/${c.id}`}>
                      <span className="th">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {c.cover && <img src={img(c.cover, 480)} alt="" loading="lazy" />}
                      </span>
                      <span>
                        {c.title}
                        <small>
                          № {c.num}
                          {byLine(c) ? ' · ' + byLine(c) : ''}
                        </small>
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="j-cta" style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
          {sentAt && d.deadline && <p className="j-notice">{t.thanks(fmtWhen(sentAt, lang, tz), fmtDeadline(d.deadline, lang, tz))}</p>}
          {!ro && (
            <button type="button" className={`j-btn dark lg ${busy ? 'busy' : ''}`} aria-disabled={!ready || undefined} onClick={submit}>
              {t.submit}
            </button>
          )}
        </div>
      </main>
      {toast.el}
    </>
  )
}

/* ——— Показ финалистов (команда) ——— */

type ShowNom = { title: string; total: number; items: { card: CardT; votes: number; images: string[] }[] }

export function Show({ noms }: { noms: ShowNom[] }) {
  const [n, setN] = useState(0)
  const [f, setF] = useState(0)
  const [i, setI] = useState(0)
  const cur = noms[n]
  const item = cur?.items[f]
  const step = useCallback(
    (d: number) => {
      let nn = n
      let ff = f + d
      if (ff >= (noms[nn]?.items.length || 0)) {
        nn = (nn + 1) % noms.length
        ff = 0
      } else if (ff < 0) {
        nn = (nn - 1 + noms.length) % noms.length
        ff = noms[nn].items.length - 1
      }
      setN(nn)
      setF(ff)
      setI(0)
    },
    [n, f, noms],
  )
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === 'ArrowDown' && item) setI((v) => (v + 1) % Math.max(1, item.images.length))
      if (e.key === 'ArrowUp' && item) setI((v) => (v - 1 + item.images.length) % Math.max(1, item.images.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [step, item])
  const imgs = useMemo(() => item?.images || [], [item])
  if (!cur || !item) return <main className="j-show" />
  return (
    <main className="j-show">
      <div className="j-show-top">
        {noms.map((x, k) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === n}
            onClick={() => {
              setN(k)
              setF(0)
              setI(0)
            }}
          >
            {x.title}
          </button>
        ))}
      </div>
      <div className="j-show-main">
        <div className="j-show-img">
          {imgs[i] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img(imgs[i], 1600)} alt={item.card.title} />
          ) : null}
        </div>
        <div className="j-show-info">
          <span className="meta">
            {cur.title} · {f + 1} / {cur.items.length}
          </span>
          <h2>{item.card.title}</h2>
          <p>{byLine(item.card)}</p>
          <p className="meta">
            № {item.card.num}
            {metaLine(item.card) ? ' · ' + metaLine(item.card) : ''}
          </p>
          <p className="j-show-votes">
            <b>{item.votes}</b>/ {cur.total}
          </p>
          {imgs.length > 1 && (
            <div className="j-show-thumbs">
              {imgs.map((id, k) => (
                <button key={id} type="button" aria-current={k === i} aria-label={`${k + 1}`} onClick={() => setI(k)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(id, 480)} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="j-show-foot">
        <button type="button" aria-label="←" onClick={() => step(-1)}>
          ←
        </button>
        <span className="sp">← → · ↑ ↓</span>
        <button type="button" aria-label="→" onClick={() => step(1)}>
          →
        </button>
      </div>
    </main>
  )
}
