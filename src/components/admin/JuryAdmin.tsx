'use client'

/* Голосование жюри — элементы админки:
   MemberActions — кнопки в карточке члена жюри;
   RoundLinks — ссылки на итоги и показ в карточке раунда;
   NavLink — пункт «Итоги голосования» в меню;
   FinalistButton, SheetsButton, RemindButton — на странице итогов. */
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

const box = { display: 'flex', flexWrap: 'wrap' as const, gap: 8, alignItems: 'center', margin: '0 0 24px' }
const btn = {
  padding: '8px 12px',
  border: '1px solid var(--theme-elevation-250)',
  borderRadius: 4,
  background: 'var(--theme-elevation-0)',
  color: 'var(--theme-text)',
  font: 'inherit',
  fontSize: 14,
  cursor: 'pointer',
}

async function call(url: string, method = 'POST') {
  const r = await fetch(url, { method, credentials: 'include' })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j?.error || String(r.status))
  return j
}

/** Код, ссылка (код уже подставлен в поле входа) и кнопка «Скопировать» — для отправки члену жюри. */
function CodeShare({ c }: { c: string }) {
  const [done, setDone] = useState(false)
  const [origin, setOrigin] = useState('')
  useEffect(() => setOrigin(window.location.origin), [])
  const linkFor = (v: string) => `${origin}/jury?code=${v}`
  if (!c) return null
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', padding: '10px 12px', background: 'var(--theme-elevation-50)', borderRadius: 4 }}>
      <b style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 18, letterSpacing: '.06em' }}>{c}</b>
      <span style={{ fontSize: 13, opacity: 0.7, wordBreak: 'break-all', flex: '1 1 240px' }}>{linkFor(c)}</span>
      <button
        type="button"
        style={btn}
        onClick={async () => {
          await navigator.clipboard.writeText(`${linkFor(c)}\nКод: ${c}`)
          setDone(true)
          setTimeout(() => setDone(false), 2000)
        }}
      >
        {done ? 'Скопировано' : 'Скопировать ссылку и код'}
      </button>
    </div>
  )
}

export function MemberActions() {
  const { id } = useDocumentInfo()
  const shown = useFormFields(([f]) => (f.codeShown?.value as string) || '')
  const [fresh, setFresh] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  if (!id) return null
  return (
    <div style={{ display: 'grid', gap: 8, margin: '0 0 24px' }}>
      <CodeShare c={fresh || shown} />
      <div style={box}>
        <button
          type="button"
          style={btn}
          disabled={busy}
          onClick={async () => {
            if (!window.confirm('Выпустить новый код? Старый перестанет работать, имя и ответы сохранятся.')) return
            setBusy(true)
            setErr('')
            try {
              const j = await call(`/api/jury-admin/rotate/${id}`)
              setFresh(j.code)
            } catch (e) {
              setErr('Ошибка: ' + (e as Error).message)
            }
            setBusy(false)
          }}
        >
          Выпустить новый код
        </button>
        {err && <span style={{ fontSize: 14 }}>{err}</span>}
      </div>
    </div>
  )
}

/** Над списком членов жюри: «Создать код» → код и ссылка для отправки. */
export function CreateCodes() {
  const router = useRouter()
  const [test, setTest] = useState(false)
  const [codes, setCodes] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  return (
    <div style={{ margin: '8px 0 24px', padding: 16, border: '1px solid var(--theme-elevation-150)', borderRadius: 4, display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <button
          type="button"
          style={{ ...btn, background: 'var(--theme-text)', color: 'var(--theme-bg)', borderColor: 'var(--theme-text)', fontWeight: 600 }}
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            setErr('')
            try {
              const r = await fetch('/api/jury-admin/codes', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ count: 1, test }) })
              const j = await r.json()
              if (!r.ok) throw new Error(j?.error || String(r.status))
              setCodes((v) => [...j.codes, ...v])
              router.refresh()
            } catch (e) {
              setErr('Ошибка: ' + (e as Error).message)
            }
            setBusy(false)
          }}
        >
          {busy ? 'Создаю…' : 'Создать код'}
        </button>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 14, cursor: 'pointer' }}>
          <input type="checkbox" checked={test} onChange={(e) => setTest(e.target.checked)} />
          Тестовый — не учитывается в итогах
        </label>
        <span style={{ fontSize: 13, opacity: 0.7 }}>Член жюри открывает ссылку, вводит код и один раз регистрируется.</span>
      </div>
      {err && <p style={{ margin: 0 }}>{err}</p>}
      {codes.map((c) => (
        <CodeShare key={c} c={c} />
      ))}
    </div>
  )
}

/** На странице итогов: закрыть этап и открыть финал с отмеченными финалистами. */
export function LaunchFinal({ round }: { round: number }) {
  const [msg, setMsg] = useState('')
  return (
    <>
      <button
        type="button"
        style={{ ...btn, background: 'var(--theme-text)', color: 'var(--theme-bg)', borderColor: 'var(--theme-text)' }}
        onClick={async () => {
          if (!window.confirm('Запустить финал? Этот этап закроется, жюри увидит только отмеченных финалистов.')) return
          const r = await fetch('/api/jury-admin/final', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ round }) })
          const j = await r.json().catch(() => ({}))
          if (r.ok) window.location.href = `/admin/jury-results?round=${j.id}`
          else setMsg(j.error || 'Ошибка')
        }}
      >
        Запустить финал
      </button>
      {msg && <span style={{ fontSize: 13 }}>{msg}</span>}
    </>
  )
}

export function RoundLinks() {
  const { id } = useDocumentInfo()
  if (!id) return null
  return (
    <div style={box}>
      <a style={btn} href={`/admin/jury-results?round=${id}`}>Итоги голосования</a>
      <a style={btn} href={`/jury/show?round=${id}`} target="_blank" rel="noreferrer">Показ финалистов</a>
      <a style={btn} href={`/api/jury-admin/export.csv?round=${id}`}>Скачать CSV</a>
    </div>
  )
}

export function NavLink() {
  return (
    <a href="/admin/jury-results" style={{ display: 'block', padding: '4px 0', color: 'var(--theme-text)', textDecoration: 'none' }}>
      Итоги голосования жюри
    </a>
  )
}

export function FinalistButton({ round, application, on }: { round: number; application: number; on: boolean }) {
  const [state, setState] = useState(on)
  const [busy, setBusy] = useState(false)
  return (
    <button
      type="button"
      disabled={busy}
      style={{ ...btn, whiteSpace: 'nowrap', ...(state ? { background: '#e8461e', borderColor: '#e8461e', color: '#141414' } : {}) }}
      onClick={async () => {
        setBusy(true)
        const r = await fetch('/api/jury-admin/finalist', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ round, application, on: !state }),
        })
        if (r.ok) setState(!state)
        setBusy(false)
      }}
    >
      {state ? 'Финалист ✓' : 'Финалист'}
    </button>
  )
}

export function SheetsButton({ round }: { round: number }) {
  const [msg, setMsg] = useState('')
  return (
    <>
      <button
        type="button"
        style={btn}
        onClick={async () => {
          setMsg('…')
          const j = await call(`/api/jury-admin/sheets?round=${round}`).catch((e) => ({ ok: false, error: e.message }))
          setMsg(j.ok ? `Добавлено строк: ${j.added ?? 0}` : 'Не выгружено: ' + (j.error || ''))
        }}
      >
        Выгрузить в Google Таблицу
      </button>
      {msg && <span style={{ fontSize: 13 }}>{msg}</span>}
    </>
  )
}

export function RemindButton() {
  const [msg, setMsg] = useState('')
  return (
    <>
      <button
        type="button"
        style={btn}
        onClick={async () => {
          if (!window.confirm('Отправить письмо со ссылкой и кодом всем, кто ещё не отправил голос?')) return
          const j = await call('/api/jury-admin/remind').catch((e) => ({ error: e.message }))
          setMsg(j.error ? 'Ошибка: ' + j.error : `Отправлено писем: ${j.sent}`)
        }}
      >
        Напомнить
      </button>
      {msg && <span style={{ fontSize: 13 }}>{msg}</span>}
    </>
  )
}

/** На странице итогов: разложить PDF и архивы заявок на картинки для жюри. Можно запускать повторно —
    готовое пропускается, новые файлы добавляются. */
export function PrepareFiles() {
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <>
      <button
        type="button"
        style={btn}
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          try {
            const { todo } = await call('/api/jury-admin/prepare', 'GET')
            if (!todo.length) {
              setMsg('Все PDF и архивы уже подготовлены.')
            } else {
              let pages = 0
              let failed = 0
              for (let i = 0; i < todo.length; i++) {
                let left = todo[i].files
                let errors = 0
                for (let step = 0; left > 0 && step < 50; step++) {
                  setMsg(`Готовлю заявку ${i + 1} из ${todo.length}: ${todo[i].title} — осталось файлов: ${left}${errors ? ` (повтор ${errors})` : ''}…`)
                  // сбой сети или сервера — пауза и ещё раз, до трёх раз подряд; потом к следующей заявке
                  const j = await fetch('/api/jury-admin/prepare', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ app: todo[i].id }) })
                    .then(async (r) => (r.ok ? r.json() : null))
                    .catch(() => null)
                  if (!j) {
                    if (++errors >= 3) {
                      failed++
                      break
                    }
                    await new Promise((res) => setTimeout(res, 3000 * errors))
                    continue
                  }
                  errors = 0
                  pages += j.added || 0
                  failed += j.failed || 0
                  left = j.left ?? 0
                }
              }
              setMsg(`Готово: заявок ${todo.length}, картинок ${pages}${failed ? `, не удалось открыть файлов: ${failed}` : ''}.`)
            }
          } catch (e) {
            setMsg('Ошибка: ' + (e as Error).message)
          }
          setBusy(false)
        }}
      >
        Подготовить PDF и архивы для жюри
      </button>
      {msg && <span style={{ fontSize: 13 }}>{msg}</span>}
    </>
  )
}
