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
  const [access, setAccess] = useState<{ link: string; code: string } | null>(null)
  const [busy, setBusy] = useState(false)
  if (!id) return <p style={{ margin: '0 0 24px', opacity: 0.7 }}>Ссылка и код появятся после сохранения.</p>

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setMsg('')
    try {
      await fn()
    } catch (e) {
      setMsg('Ошибка: ' + (e as Error).message)
    }
    setBusy(false)
  }
  return (
    <div>
      <div style={box}>
        <button type="button" style={btn} disabled={busy} onClick={() => run(async () => { const j = await call(`/api/jury-admin/invite/${id}`); setMsg('Приглашение отправлено: ' + j.to) })}>
          Отправить приглашение
        </button>
        <button type="button" style={btn} disabled={busy} onClick={() => run(async () => setAccess(await call(`/api/jury-admin/access/${id}`, 'GET')))}>
          Показать ссылку и код
        </button>
        <button
          type="button"
          style={btn}
          disabled={busy}
          onClick={() => {
            if (!window.confirm('Выпустить новую ссылку и код? Старые перестанут работать.')) return
            run(async () => {
              setAccess(await call(`/api/jury-admin/rotate/${id}`))
              setMsg('Выпущены новая ссылка и код. Старые больше не работают.')
            })
          }}
        >
          Выпустить новую ссылку и код
        </button>
      </div>
      {access && (
        <div style={code}>
          {access.link}
          <br />
          Код: {access.code.replace(/(\d{3})(\d{3})/, '$1 $2')}
        </div>
      )}
      {msg && <p style={{ margin: '-12px 0 24px' }}>{msg}</p>}
    </div>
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
