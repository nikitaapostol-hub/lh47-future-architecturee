'use client'

/* Заявка → «Для жюри»: файлы заявки с выбором обложки и галочкой «скрыть от жюри»,
   кнопка «Загрузить файлы» (дозагрузка материалов в то же приватное хранилище)
   и ссылка «Посмотреть глазами жюри». */
import { useDocumentInfo, useField } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

type F = { fileId: string; name: string; ext: string; image: boolean; path: string }

async function idOf(path: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('file:' + path))
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16)
}

async function parse(files: string): Promise<F[]> {
  const out: F[] = []
  for (const raw of (files || '').split('\n')) {
    const m = raw.trim().match(/^(.*?)\s+[—–-]\s+(\S+)$/)
    if (!m) continue
    let path = ''
    try {
      path = new URL(m[2], 'https://x').searchParams.get('p') || ''
    } catch {}
    if (!path.startsWith('applications/')) continue
    const name = m[1].trim()
    const ext = (name.match(/\.([a-z0-9]+)$/i)?.[1] || path.match(/\.([a-z0-9]+)$/i)?.[1] || '').toLowerCase()
    out.push({ fileId: await idOf(path), name, ext, image: ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext), path })
  }
  return out
}

export function JuryFiles() {
  const { id } = useDocumentInfo()
  const files = useField<string>({ path: 'files' })
  const cover = useField<string>({ path: 'juryCover' })
  const hidden = useField<string[]>({ path: 'juryHiddenFiles' })
  const [list, setList] = useState<F[]>([])
  const [busy, setBusy] = useState('')

  useEffect(() => {
    parse(files.value || '').then(setList)
  }, [files.value])

  const hid: string[] = Array.isArray(hidden.value) ? hidden.value : []
  const firstImage = list.find((f) => f.image && !hid.includes(f.fileId))
  const coverId = cover.value && list.some((f) => f.fileId === cover.value) ? cover.value : firstImage?.fileId

  const upload = async (picked: FileList | null) => {
    if (!picked?.length) return
    const { upload } = await import('@vercel/blob/client')
    const stamp = new Date().toISOString().slice(0, 10)
    const lines: string[] = []
    try {
      for (const f of Array.from(picked)) {
        setBusy(`Загрузка: ${f.name}`)
        const safe = f.name.replace(/[^\w.\-]+/g, '_').slice(-80) || 'file'
        const blob = await upload(`applications/award/${stamp}/${safe}`, f, { access: 'private', handleUploadUrl: '/api/attach', contentType: f.type || undefined })
        lines.push(`${f.name} — ${window.location.origin}/api/attach?p=${encodeURIComponent(blob.pathname)}`)
      }
      files.setValue([String(files.value || '').trim(), ...lines].filter(Boolean).join('\n'))
      setBusy('Файлы добавлены — сохраните заявку.')
    } catch (e) {
      setBusy('Не загрузилось: ' + (e as Error).message)
    }
  }

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 12 }}>
        <label style={{ padding: '8px 12px', border: '1px solid var(--theme-elevation-250)', borderRadius: 4, cursor: 'pointer', fontSize: 14 }}>
          Загрузить файлы
          <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.zip" style={{ display: 'none' }} onChange={(e) => upload(e.target.files)} />
        </label>
        {id && (
          <a href={`/jury/preview/${id}`} target="_blank" rel="noreferrer" style={{ padding: '8px 12px', border: '1px solid var(--theme-elevation-250)', borderRadius: 4, fontSize: 14, color: 'var(--theme-text)', textDecoration: 'none' }}>
            Посмотреть глазами жюри
          </a>
        )}
        {busy && <span style={{ fontSize: 13 }}>{busy}</span>}
      </div>
      {list.length === 0 ? (
        <p style={{ fontSize: 14, opacity: 0.6, margin: 0 }}>Файлов нет.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: 10 }}>
          {list.map((f) => {
            const off = hid.includes(f.fileId)
            return (
              <div key={f.fileId} style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 4, padding: 6, opacity: off ? 0.45 : 1, fontSize: 12 }}>
                {f.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/api/jury/file/${f.fileId}?w=480`} alt="" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', display: 'block' }} loading="lazy" />
                ) : (
                  <div style={{ aspectRatio: '4/3', display: 'grid', placeItems: 'center', background: 'var(--theme-elevation-50)' }}>{f.ext.toUpperCase() || 'FILE'}</div>
                )}
                <div style={{ margin: '6px 0', wordBreak: 'break-all' }}>{f.name}</div>
                {f.image && (
                  <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input type="radio" checked={coverId === f.fileId} disabled={off} onChange={() => cover.setValue(f.fileId)} /> Обложка
                  </label>
                )}
                <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <input type="checkbox" checked={off} onChange={() => hidden.setValue(off ? hid.filter((x) => x !== f.fileId) : [...hid, f.fileId])} /> Скрыть от жюри
                </label>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
