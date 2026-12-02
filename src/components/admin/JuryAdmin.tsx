'use client'

/* Голосование жюри — элементы админки:
   MemberActions — кнопки в карточке члена жюри;
   RoundLinks — ссылки на итоги и показ в карточке раунда;
   NavLink — пункт «Итоги голосования» в меню;
   FinalistButton, SheetsButton, RemindButton — на странице итогов. */
import { useDocumentInfo } from '@payloadcms/ui'
import { useState } from 'react'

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
const code = { fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 13, padding: 10, background: 'var(--theme-elevation-50)', borderRadius: 4, wordBreak: 'break-all' as const, margin: '0 0 24px' }

async function call(url: string, method = 'POST') {
  const r = await fetch(url, { method, credentials: 'include' })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j?.error || String(r.status))
  return j
}

export function MemberActions() {
  const { id } = useDocumentInfo()
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  if (!id) return null
  return (
    <div style={box}>
      <button
        type="button"
        style={btn}
        disabled={busy}
        onClick={async () => {
          if (!window.confirm('Выпустить новый код? Старый перестанет работать, имя и ответы сохранятся.')) return
          setBusy(true)
          try {
            const j = await call(`/api/jury-admin/rotate/${id}`)
            setMsg('Новый код: ' + j.code + ' — обновите страницу, чтобы увидеть его в поле «Код».')
          } catch (e) {
            setMsg('Ошибка: ' + (e as Error).message)
          }
          setBusy(false)
        }}
      >
        Выпустить новый код
      </button>
      {msg && <span style={{ fontSize: 14 }}>{msg}</span>}
    </div>
  )
}

/** Над списком членов жюри: создать N кодов. */
export function CreateCodes() {
  const [n, setN] = useState(10)
  const [codes, setCodes] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  return (
    <div style={{ margin: '8px 0 24px', padding: 16, border: '1px solid var(--theme-elevation-150)', borderRadius: 4 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <span>Создать коды:</span>
        <input type="number" min={1} max={50} value={n} onChange={(e) => setN(Number(e.target.value))} style={{ width: 80, padding: '8px 10px', border: '1px solid var(--theme-elevation-250)', borderRadius: 4, background: 'var(--theme-elevation-0)', color: 'var(--theme-text)' }} />
        <button
          type="button"
          style={btn}
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            setErr('')
            try {
              const r = await fetch('/api/jury-admin/codes', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ count: n }) })
              const j = await r.json()
              if (!r.ok) throw new Error(j?.error || String(r.status))
              setCodes(j.codes)
            } catch (e) {
              setErr('Ошибка: ' + (e as Error).message)
            }
            setBusy(false)
          }}
        >
          Создать
        </button>
        <span style={{ fontSize: 13, opacity: 0.7 }}>Член жюри вводит код на future-arch.md/jury и один раз регистрируется.</span>
      </div>
      {err && <p style={{ margin: '10px 0 0' }}>{err}</p>}
      {codes.length > 0 && (
        <div style={{ ...code, margin: '12px 0 0' }}>
          {codes.map((c) => (
            <div key={c}>{c}</div>
          ))}
          <div style={{ marginTop: 8, fontFamily: 'inherit', opacity: 0.7 }}>Обновите страницу, чтобы увидеть их в списке.</div>
        </div>
      )}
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
