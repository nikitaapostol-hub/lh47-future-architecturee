'use client'

/* Голосование жюри — экраны (клиентская часть). Данные приходят готовыми со страницы,
   выбор уходит в /api/jury/* сразу; интерфейс обновляется мгновенно и откатывается,
   если сервер не сохранил. Кнопка «Сохранить ответы» фиксирует, что член жюри закончил. */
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
    t.current = setTimeout(() => setMsg(''), 3500)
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

function metaLine(c: { location: string; year: string; area: string }) {
  return [c.location, c.year, c.area].filter(Boolean).join(' · ')
}
function byLine(c: { authors: string; org: string }) {
  return [c.authors, c.org].filter(Boolean).join(' · ')
}

/** «12 фото · PDF · Архив · Ссылка» — что приложено к проекту. */
function mediaParts(t: Dict, m?: Media) {
  if (!m) return []
  const out: string[] = []
  if (m.images) out.push(t.photos(m.images))
  if (m.pdfs) out.push(m.pdfs > 1 ? `${m.pdfs} ${t.pdfShort}` : t.pdfShort)
  if (m.zips) out.push(t.zipShort)
  if (m.links) out.push(t.linkShort)
  return out
}
/** Плитка вместо обложки, если фото нет: показывает, в каком виде материалы. */
function MediaTile({ t, m }: { t: Dict; m?: Media }) {
  const label = m?.pdfs ? t.pdfShort : m?.zips ? t.zipShort : m?.links ? t.linkShort : ''
  if (!label) return <span className="j-tile empty">{t.noFiles}</span>
  return (
    <span className="j-tile">
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        {m?.links && !m?.pdfs && !m?.zips ? (
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        ) : (
          <path d="M6 2.8h8l4 4V21H6zM14 2.8V7h4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        )}
      </svg>
      <b>{label}</b>
    </span>
  )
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

/* ——— 1. Вход по коду ——— */

export function CodeLogin({ lang }: { lang: JLang }) {
  const t = DICTS[lang]
  const router = useRouter()
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const fmt = (v: string) => {
    const c = v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)
    return c.length > 4 ? c.slice(0, 4) + '-' + c.slice(4) : c
  }
  const submit = async () => {
    if (busy) return
    setBusy(true)
    const r = await api('/api/jury/login', 'POST', { code })
    setBusy(false)
    if (r.ok) {
      router.refresh()
      return
    }
    setErr(r.status === 401 ? t.codeWrong(r.data.left ?? 0) : t.locked)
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
        <label className="j-field">
          <span>{t.code}</span>
          <input
            className={`j-code ${err ? 'err' : ''}`}
            value={code}
            onChange={(e) => {
              setCode(fmt(e.target.value))
              setErr('')
            }}
            autoFocus
            autoCapitalize="characters"
            autoComplete="one-time-code"
            spellCheck={false}
            inputMode="text"
            placeholder="XXXX-XXXX"
            aria-invalid={Boolean(err)}
          />
        </label>
        {err && (
          <p className="j-err" role="alert">
            {err}
          </p>
        )}
        <button className={`j-btn dark lg block ${busy ? 'busy' : ''}`} type="submit" disabled={busy || code.replace('-', '').length < 8}>
          {t.signIn}
        </button>
      </form>
    </main>
  )
}

/* ——— 1а. Регистрация (один раз) ——— */

export function Register({ lang }: { lang: JLang }) {
  const t = DICTS[lang]
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async () => {
    if (busy || name.trim().length < 2) return
    setBusy(true)
    const r = await api('/api/jury/register', 'POST', { name, email })
    setBusy(false)
    if (r.ok || r.status === 409) {
      router.refresh()
      return
    }
    setErr(r.data?.error === 'email' ? t.emailBad : t.saveError)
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
        <label className="j-field">
          <span>{t.name}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoFocus autoComplete="name" maxLength={120} required />
        </label>
        <label className="j-field">
          <span>{t.email}</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={200} />
        </label>
        {err && (
          <p className="j-err" role="alert">
            {err}
          </p>
        )}
        <button className={`j-btn dark lg block ${busy ? 'busy' : ''}`} type="submit" disabled={busy || name.trim().length < 2}>
          {t.next}
        </button>
      </form>
    </main>
  )
}

/* ——— состояние этапа ——— */

export function RoundState({ lang, state, opensAt, waiting }: { lang: JLang; state: string; opensAt: string | null; waiting?: boolean }) {
  const t = DICTS[lang]
  const [tz, setTz] = useState(TZ)
  useEffect(() => setTz(userTz()), [])
  const text = waiting ? t.thanks : state === 'before' && opensAt ? t.opens(fmtWhen(opensAt, lang, tz)) : state === 'closed' ? t.closed : t.title
  return (
    <main className="j-wrap j-page">
      <div className="j-hello">
        <h1 style={{ fontSize: 'clamp(22px, 4vw, 32px)', lineHeight: 1.25 }}>{text}</h1>
      </div>
    </main>
  )
}

/* ——— 2. Главная: категории и «Сохранить ответы» ——— */

type HomeData = {
  state: string; final: boolean; deadline: string | null; submittedAt: string | null
  firstName: string; intro: string; howTo: string[]
  noms: { idx: number; title: string; count: number; quota: number; single: boolean; picked: number; status: string }[]
}

function statusChip(t: Dict, n: { status: string; picked: number; quota: number; single: boolean }, missing: boolean) {
  if (missing) return <span className="j-chip need">{t.stNew}</span>
  if (n.status === 'abst') return <span className="j-chip abst">{n.single ? t.notAdmitted : t.stAbst}</span>
  if (n.status === 'new') return <span className="j-chip">{t.stNew}</span>
  if (n.single) return <span className="j-chip done">{t.admitted}</span>
  if (n.status === 'partial') return <span className="j-chip partial">{t.stPartial(n.picked, n.quota)}</span>
  return <span className="j-chip done">{t.stDone}</span>
}

export function Home({ lang, d }: { lang: JLang; d: HomeData }) {
  const t = DICTS[lang]
  const router = useRouter()
  const [tz, setTz] = useState(TZ)
  const [missing, setMissing] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState(false)
  useEffect(() => setTz(userTz()), [])
  const done = d.noms.filter((n) => n.status !== 'new').length
  const all = d.noms.length

  if (d.submittedAt && !editing) {
    return (
      <main className="j-wrap j-page">
        <div className="j-hello">
          <h1 style={{ fontSize: 'clamp(22px, 4vw, 32px)', lineHeight: 1.25 }}>{t.thanks}</h1>
        </div>
        <div className="j-cta">
          <button type="button" className="j-btn" onClick={() => setEditing(true)}>
            {t.edit}
          </button>
        </div>
      </main>
    )
  }

  const save = async () => {
    if (busy) return
    setBusy(true)
    const r = await api('/api/jury/submit', 'POST')
    setBusy(false)
    if (r.ok) {
      setMissing([])
      setEditing(false)
      router.refresh()
      return
    }
    if (r.status === 409 && Array.isArray(r.data?.missing)) setMissing(r.data.missing)
  }

  return (
    <main className="j-wrap j-page">
      <div className="j-hello">
        {d.final && <span className="j-stage-tag">{t.final}</span>}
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
        {d.noms.map((n) => {
          const miss = missing.includes(n.title) && n.status === 'new'
          return (
            <a key={n.idx} className={`j-nom ${miss ? 'need' : ''}`} href={`/jury/n/${n.idx}`}>
              <h2>
                <span className="j-num">{n.idx}.</span> {n.title}
              </h2>
              <span className="j-muted">
                {t.projects(n.count)}
                {n.single ? '' : ` · ${t.upTo(n.quota)}`}
              </span>
              {statusChip(t, n, miss)}
            </a>
          )
        })}
      </div>
      <div className="j-cta" style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
        {missing.length > 0 && (
          <p className="j-err" role="alert">
            {t.missing(missing.join(', '))}
          </p>
        )}
        {d.state === 'open' && (
          <button type="button" className={`j-btn dark lg ${busy ? 'busy' : ''}`} onClick={save}>
            {t.save}
          </button>
        )}
      </div>
    </main>
  )
}

/* ——— 3. Категория: проекты списком, каждый раскрывается ——— */

type Media = { images: number; pdfs: number; zips: number; links: number }
type CardT = { id: number; num: string; title: string; authors: string; org: string; location: string; year: string; area: string; cover: string | null; media?: Media }
type Proj = CardT & { desc: string; links: string[]; faculty: string; student: boolean; files: { fileId: string; kind: string; name: string }[] }
type NomData = {
  state: string; final: boolean; allowComments: boolean
  nom: { idx: number; title: string; description: string; quota: number; single: boolean; picks: number[]; conflicts: number[]; abstained: boolean }
  cards: CardT[]
}

function Gallery({ t, p }: { t: Dict; p: Proj }) {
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


/** Всё о проекте: галерея, файлы, сведения, описание, ссылки. Используется в списке категории
    и в «Посмотреть глазами жюри». */
export function ProjectDetails({ lang, p, nomTitle }: { lang: JLang; p: Proj; nomTitle: string }) {
  const t = DICTS[lang]
  const [clamp, setClamp] = useState(true)
  const zip = p.files.filter((f) => f.kind === 'zip' || f.kind === 'other')
  const longDesc = p.desc.length > 500 || p.desc.split('\n').length > 8
  return (
    <div className="j-proj">
      <div style={{ minWidth: 0 }}>
        {(p.files.some((f) => f.kind === 'image' || f.kind === 'pdf') || (!p.links.length && !zip.length)) && <Gallery t={t} p={p} />}
        {p.links.length > 0 && (
          <div className="j-links">
            {p.links.map((u) => (
              <a key={u} className="j-btn lg block" href={u} target="_blank" rel="noreferrer noopener">
                <span>
                  {t.openMaterials} ↗<small>{u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}</small>
                </span>
              </a>
            ))}
          </div>
        )}
        {zip.map((f) => (
          <ZipRow key={f.fileId} t={t} f={f} />
        ))}
      </div>
      <div>
        <dl className="j-facts" style={{ marginTop: 0 }}>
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
          <dd>{nomTitle}</dd>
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
      </div>
    </div>
  )
}

function Star({ on }: { on: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  )
}

export function Nomination({ lang, d }: { lang: JLang; d: NomData }) {
  const t = DICTS[lang]
  const router = useRouter()
  const toast = useToast()
  const ro = d.state !== 'open'
  const [picks, setPicks] = useState<number[]>(d.nom.picks)
  const [conflicts, setConflicts] = useState<number[]>(d.nom.conflicts)
  const [abst, setAbst] = useState(d.nom.abstained)
  const [open, setOpen] = useState<number | null>(d.nom.single ? d.cards[0]?.id ?? null : null)
  const [details, setDetails] = useState<Record<number, { project: Proj; comment: string } | 'loading' | 'error'>>({})
  const [filter, setFilter] = useState<'all' | 'picked' | 'unseen'>('all')
  const [viewed, setViewed] = useState<number[]>([])
  const saveT = useRef<any>(null)
  useEffect(() => setViewed(readViewed()), [])
  useEffect(() => {
    setPicks(d.nom.picks)
    setConflicts(d.nom.conflicts)
    setAbst(d.nom.abstained)
  }, [d.nom.picks, d.nom.conflicts, d.nom.abstained])

  const load = useCallback(
    async (id: number) => {
      if (details[id] && details[id] !== 'error') return
      setDetails((x) => ({ ...x, [id]: 'loading' }))
      const r = await api(`/api/jury/projects/${id}`, 'GET')
      setDetails((x) => ({ ...x, [id]: r.ok ? { project: r.data.project, comment: r.data.comment || '' } : 'error' }))
    },
    [details],
  )
  useEffect(() => {
    if (open != null) {
      load(open)
      markViewed(open)
      setViewed(readViewed())
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const full = picks.length >= d.nom.quota
  const mark = async (id: number, kind: 'pick' | 'conflict' | 'none', extra: object = {}) => {
    const prev = { picks, conflicts, abst }
    if (kind === 'pick') {
      setPicks((p) => (p.includes(id) ? p : [...p, id]))
      setConflicts((c) => c.filter((x) => x !== id))
      setAbst(false)
    } else if (kind === 'conflict') {
      setConflicts((c) => [...c, id])
      setPicks((p) => p.filter((x) => x !== id))
    } else {
      setPicks((p) => p.filter((x) => x !== id))
      setConflicts((c) => c.filter((x) => x !== id))
    }
    const r = await api(`/api/jury/marks/${id}`, 'PUT', { kind, ...extra })
    if (!r.ok) {
      setPicks(prev.picks)
      setConflicts(prev.conflicts)
      setAbst(prev.abst)
      toast.show(r.data?.error === 'quota' ? t.quotaFull(d.nom.quota) : t.saveError)
      return
    }
    router.refresh()
  }
  const togglePick = (id: number) => {
    if (ro) return
    const on = picks.includes(id)
    if (!on && conflicts.includes(id)) return
    if (!on && full) {
      if (d.nom.quota === 1 && picks.length === 1) {
        // при квоте 1 выбор просто переходит на другой проект
        const prev = picks[0]
        mark(prev, 'none').then(() => mark(id, 'pick'))
        return
      }
      toast.show(t.quotaFull(d.nom.quota))
      return
    }
    mark(id, on ? 'none' : 'pick')
  }
  const abstain = async (on: boolean) => {
    if (ro) return
    const prev = { picks, abst }
    setAbst(on)
    if (on) setPicks([])
    const r = await api(`/api/jury/abstain/${d.nom.idx}`, 'PUT', { on })
    if (!r.ok) {
      setPicks(prev.picks)
      setAbst(prev.abst)
      toast.show(t.saveError)
      return
    }
    router.refresh()
  }
  const onComment = (id: number, v: string) => {
    setDetails((x) => {
      const cur = x[id]
      return cur && typeof cur === 'object' ? { ...x, [id]: { ...cur, comment: v } } : x
    })
    clearTimeout(saveT.current)
    saveT.current = setTimeout(() => mark(id, 'pick', { comment: v }), 600)
  }

  let list = d.cards
  if (filter === 'picked') list = list.filter((c) => picks.includes(c.id))
  if (filter === 'unseen') list = list.filter((c) => !viewed.includes(c.id))

  const counter = abst ? (
    <span>{d.nom.single ? t.notAdmitted : t.stAbst}</span>
  ) : d.nom.single ? (
    <span className="j-count">{picks.length ? t.admitted : ''}</span>
  ) : (
    <span className="j-count">★ {t.picked(picks.length, d.nom.quota)}</span>
  )

  return (
    <>
      <main className="j-wrap j-page">
        <div className="j-nhead">
          {d.final && <span className="j-stage-tag">{t.final}</span>}
          <h1>{d.nom.title}</h1>
          <p className="j-muted">
            {t.projects(d.cards.length)}
            {d.nom.single ? '' : ` · ${t.upTo(d.nom.quota)}`}
          </p>
          {d.nom.description && <p className="desc">{d.nom.description}</p>}
        </div>
        {!d.nom.single && (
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
        )}
        <div className="j-acc">
          {list.map((c) => {
            const on = picks.includes(c.id)
            const conf = conflicts.includes(c.id)
            const isOpen = open === c.id
            const det = details[c.id]
            return (
              <article key={c.id} className={`j-item ${on ? 'sel' : ''} ${isOpen ? 'open' : ''}`}>
                <div className="j-item-head">
                  <button type="button" className="j-item-toggle" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : c.id)}>
                    <span className="j-item-th">
                      {c.cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img(c.cover, 480)} alt="" loading="lazy" decoding="async" />
                      ) : (
                        <MediaTile t={t} m={c.media} />
                      )}
                      {viewed.includes(c.id) && <span className="j-seen" aria-hidden="true" />}
                    </span>
                    <span className="j-item-text">
                      <span className="j-num">№ {c.num}</span>
                      <b>{c.title || '—'}</b>
                      {byLine(c) && <span className="by">{byLine(c)}</span>}
                      {metaLine(c) && <span className="meta">{metaLine(c)}</span>}
                      {mediaParts(t, c.media).length > 0 && (
                        <span className="j-media-line">
                          {mediaParts(t, c.media).map((x) => (
                            <i key={x}>{x}</i>
                          ))}
                        </span>
                      )}
                    </span>
                    <span className="j-chev" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {!d.nom.single && (
                    <button
                      type="button"
                      className={`j-star ${on ? 'on' : ''}`}
                      aria-pressed={on}
                      aria-label={on ? t.selected : t.select}
                      aria-disabled={ro || conf || (full && !on && d.nom.quota > 1) || undefined}
                      onClick={() => togglePick(c.id)}
                    >
                      <Star on={on} />
                    </button>
                  )}
                </div>
                {isOpen && (
                  <div className="j-item-body">
                    {det === 'loading' || !det ? (
                      <p className="j-muted">…</p>
                    ) : det === 'error' ? (
                      <p className="j-err">{t.saveError}</p>
                    ) : (
                      <ProjectDetails lang={lang} p={det.project} nomTitle={d.nom.title} />
                    )}
                    <div className="j-pick">
                      {d.nom.single ? (
                        <div className="j-two">
                          <button type="button" className={`j-btn pick lg ${on ? 'on' : ''}`} aria-pressed={on} aria-disabled={ro || conf || undefined} onClick={() => !ro && !conf && (on ? mark(c.id, 'none') : mark(c.id, 'pick'))}>
                            ✓ {t.admitted}
                          </button>
                          <button type="button" className={`j-btn lg ${abst ? 'dark' : ''}`} aria-pressed={abst} aria-disabled={ro || undefined} onClick={() => abstain(!abst)}>
                            ✕ {t.notAdmitted}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className={`j-btn pick lg block ${on ? 'on' : ''}`}
                          aria-pressed={on}
                          aria-disabled={ro || conf || (full && !on && d.nom.quota > 1) || undefined}
                          onClick={() => togglePick(c.id)}
                        >
                          <Star on={on} /> {on ? t.selected : t.select}
                        </button>
                      )}
                      {on && d.allowComments && det && typeof det === 'object' && (
                        <div className="j-comment">
                          <label htmlFor={`cm-${c.id}`}>{t.comment}</label>
                          <textarea id={`cm-${c.id}`} maxLength={500} value={det.comment} readOnly={ro} onChange={(e) => onComment(c.id, e.target.value)} />
                          <span className="n">{det.comment.length}/500</span>
                        </div>
                      )}
                      <label className="j-conflict">
                        <input type="checkbox" checked={conf} disabled={ro} onChange={() => mark(c.id, conf ? 'none' : 'conflict')} />
                        {t.conflict}
                      </label>
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>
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

