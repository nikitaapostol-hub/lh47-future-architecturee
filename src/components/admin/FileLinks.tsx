'use client'

/* Заявки: файлы, ссылка на материалы и сайт — кликабельным списком над полем «Файлы проекта».
   Поле хранит строки «имя файла — ссылка»; здесь каждая строка становится ссылкой,
   которая открывается в новой вкладке (файлы из закрытого хранилища — только после входа в админку). */
import { useFormFields } from '@payloadcms/ui'

type Item = { name: string; href: string; kind: 'file' | 'link' }

const URL_RE = /https?:\/\/[^\s<>"']+/g

function parse(files: string, url: string): Item[] {
  const out: Item[] = []
  for (const raw of (files || '').split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const m = line.match(/^(.*?)\s+[—–-]\s+(https?:\/\/\S+)$/)
    if (m) {
      out.push({ name: m[1].trim() || 'Файл', href: m[2], kind: 'file' })
      continue
    }
    for (const u of line.match(URL_RE) || []) out.push({ name: u.replace(/^https?:\/\//, ''), href: u, kind: 'link' })
  }
  for (const u of (url || '').match(URL_RE) || []) out.push({ name: u.replace(/^https?:\/\//, ''), href: u, kind: 'link' })
  return out
}

export function FileLinks() {
  const files = useFormFields(([fields]) => fields?.files?.value as string | undefined)
  const url = useFormFields(([fields]) => fields?.url?.value as string | undefined)
  const site = useFormFields(([fields]) => fields?.website?.value as string | undefined)
  const hasFiles = useFormFields(([fields]) => Boolean(fields?.files))
  // сайт часто пишут без https:// — добавляем, чтобы ссылка открывалась
  const siteUrl = (site || '').trim() && !/^https?:\/\//i.test((site || '').trim()) ? 'https://' + (site || '').trim() : site || ''
  const items = parse(files || '', [url, siteUrl].filter(Boolean).join(' '))

  return (
    <div style={{ marginBottom: 'var(--base, 20px)' }}>
      <div style={{ fontSize: 13, color: 'var(--theme-elevation-500)', marginBottom: 8 }}>{hasFiles ? 'Файлы и ссылки' : 'Ссылка на сайт'}</div>
      {items.length === 0 ? (
        <div style={{ fontSize: 14, color: 'var(--theme-elevation-400)' }}>
          {hasFiles ? 'Заявитель не прикрепил файлы и не дал ссылку.' : 'Заявитель не указал сайт.'}
        </div>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
          {items.map((it, i) => (
            <li key={i}>
              <a
                href={it.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  border: '1px solid var(--theme-elevation-150)',
                  borderRadius: 4,
                  fontSize: 14,
                  color: 'var(--theme-text)',
                  textDecoration: 'none',
                  wordBreak: 'break-all',
                }}
              >
                <span aria-hidden>{it.kind === 'file' ? '📎' : '🔗'}</span>
                <span style={{ textDecoration: 'underline' }}>{it.name}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
