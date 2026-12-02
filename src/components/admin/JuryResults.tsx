/* Админка → «Итоги голосования жюри» (/admin/jury-results?round=…).
   Сверху — кто проголосовал. По каждой номинации — таблица: голоса, доля, кто выбрал,
   комментарии, конфликт интересов. Линия — граница финала, ничья на границе подсвечена. */
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { redirect } from 'next/navigation'
import { roundResults } from '@/jury/results'
import { FinalistButton, LaunchFinal, PrepareFiles, RemindButton, SheetsButton } from './JuryAdmin'

const th = { textAlign: 'left' as const, padding: '8px 10px', fontSize: 12, fontWeight: 500, opacity: 0.7, borderBottom: '1px solid var(--theme-elevation-150)', whiteSpace: 'nowrap' as const }
const td = { padding: '10px', verticalAlign: 'top' as const, borderBottom: '1px solid var(--theme-elevation-100)', fontSize: 14 }
const a = { padding: '8px 12px', border: '1px solid var(--theme-elevation-250)', borderRadius: 4, color: 'var(--theme-text)', textDecoration: 'none', fontSize: 14 }

export async function JuryResultsView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult
  if (!req.user) redirect('/admin/login?redirect=/admin/jury-results')
  const payload = req.payload
  const rounds = (await payload.find({ collection: 'jury-rounds', sort: '-createdAt', limit: 50, depth: 0, overrideAccess: true })).docs as any[]
  const wanted = Number((searchParams as any)?.round)
  const current = rounds.find((r) => r.id === wanted) || rounds.find((r) => r.status === 'open') || rounds[0]

  const tpl = (children: React.ReactNode) => (
    <DefaultTemplate i18n={req.i18n} locale={locale} params={params} payload={payload} permissions={permissions} searchParams={searchParams} user={req.user || undefined} visibleEntities={visibleEntities}>
      <div style={{ padding: '24px var(--gutter-h, 40px) 80px' }}>{children}</div>
    </DefaultTemplate>
  )
  if (!current) return tpl(<p>Этапов голосования пока нет. Создайте этап в разделе «Голосование жюри → Этапы голосования».</p>)

  const r = await roundResults(payload, current.id)
  return tpl(
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'baseline', justifyContent: 'space-between' }}>
        <h1 style={{ margin: 0 }}>Итоги · {current.title}</h1>
        {rounds.length > 1 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {rounds.map((x) => (
              <a key={x.id} href={`/admin/jury-results?round=${x.id}`} style={{ ...a, ...(x.id === current.id ? { borderColor: 'var(--theme-text)' } : {}) }}>
                {x.title}
              </a>
            ))}
          </div>
        )}
      </div>
      {r.preliminary && <p style={{ margin: '10px 0 0', color: '#e8461e', fontWeight: 600 }}>Предварительно — этап ещё открыт</p>}
      {!current.sourceRound && <p style={{ margin: '6px 0 0', opacity: 0.75, fontSize: 14 }}>Отметьте финалистов кнопкой «Финалист» в таблицах и нажмите «Запустить финал».</p>}
      <p style={{ margin: '16px 0 4px', fontSize: 18 }}>
        Сохранили ответы {r.submittedCount} из {r.activeCount} членов жюри
      </p>
      {r.notSubmitted.length > 0 && <p style={{ margin: 0, opacity: 0.75 }}>Ещё не отправили: {r.notSubmitted.join(', ')}</p>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', margin: '16px 0 8px' }}>
        <a style={a} href={`/api/jury-admin/export.csv?round=${current.id}`}>Скачать CSV</a>
        <SheetsButton round={current.id} />
        <RemindButton />
        <PrepareFiles />
        <a style={a} href={`/jury/show?round=${current.id}`} target="_blank" rel="noreferrer">Показ финалистов</a>
        {!current.sourceRound && current.status !== 'final' && <LaunchFinal round={current.id} />}
      </div>

      {r.noms.map((n) => (
        <section key={n.key} style={{ marginTop: 36 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 20 }}>{n.title}</h2>
          <p style={{ margin: '0 0 10px', fontSize: 13, opacity: 0.7 }}>
            K = {n.quota} · финалистов: {n.finalists}
            {n.tie && <span style={{ marginLeft: 8, background: '#fff3c4', color: '#141414', padding: '2px 6px' }}>Ничья на границе финала</span>}
          </p>
          <div style={{ overflowX: 'auto', border: '1px solid var(--theme-elevation-150)', borderRadius: 4 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={th}>№</th>
                  <th style={th}>Обложка</th>
                  <th style={th}>Проект</th>
                  <th style={th}>Голосов</th>
                  <th style={th}>Доля</th>
                  <th style={th}>Кто выбрал</th>
                  <th style={th}>Комментарии</th>
                  <th style={th}>Конфликт интересов</th>
                  <th style={th}></th>
                </tr>
              </thead>
              <tbody>
                {n.rows.map((x) => (
                  <tr key={x.appId} style={{ background: x.tie ? '#fff3c4' : undefined, color: x.tie ? '#141414' : undefined, boxShadow: x.cut ? 'inset 0 -2px 0 #e8461e' : undefined }}>
                    <td style={td}>№ {x.card.num}</td>
                    <td style={td}>
                      {x.card.cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={`/api/jury/file/${x.card.cover}?w=480`} alt="" width={80} height={60} style={{ objectFit: 'cover', display: 'block' }} loading="lazy" />
                      ) : (
                        <span style={{ fontSize: 12, opacity: 0.6 }}>—</span>
                      )}
                    </td>
                    <td style={{ ...td, minWidth: 220 }}>
                      <a href={`/admin/collections/award-applications/${x.appId}`} style={{ fontWeight: 600 }}>{x.card.title || '—'}</a>
                      <div style={{ fontSize: 13, opacity: 0.75 }}>{[x.card.authors, x.card.org].filter(Boolean).join(' · ')}</div>
                    </td>
                    <td style={{ ...td, fontSize: 20, fontWeight: 700 }}>{x.votes}</td>
                    <td style={{ ...td, whiteSpace: 'nowrap' }}>
                      {x.votes} из {r.submittedCount}
                    </td>
                    <td style={td}>
                      {x.voters.join(', ')}
                      {x.partial.length > 0 && <div style={{ fontSize: 12, opacity: 0.6 }}>{x.partial.map((p) => `${p} (не отправлено)`).join(', ')}</div>}
                    </td>
                    <td style={{ ...td, maxWidth: 320 }}>
                      {x.comments.map((c, i) => (
                        <div key={i} style={{ fontSize: 13, marginBottom: 4 }}>
                          <b>{c.who}:</b> {c.text}
                          {c.partial ? ' (не отправлено)' : ''}
                        </div>
                      ))}
                    </td>
                    <td style={td}>{x.conflicts.join(', ')}</td>
                    <td style={td}>
                      <FinalistButton round={current.id} application={x.appId} on={x.finalist} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>,
  )
}
