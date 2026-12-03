/* Админка → «Итоги голосования жюри» (/admin/jury-results?round=…).
   Сверху — кто проголосовал и одна главная кнопка: «Перейти в финал» (этап 1) или «Завершить голосование» (финал).
   По каждой категории — за что голосуют, таблица голосов и кто проходит дальше. */
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { redirect } from 'next/navigation'
import { roundResults } from '@/jury/results'
import { FinishVoting, LaunchFinal } from './JuryAdmin'

const th = { textAlign: 'left' as const, padding: '8px 10px', fontSize: 12, fontWeight: 500, opacity: 0.7, borderBottom: '1px solid var(--theme-elevation-150)', whiteSpace: 'nowrap' as const }
const td = { padding: '10px', verticalAlign: 'top' as const, borderBottom: '1px solid var(--theme-elevation-100)', fontSize: 14 }
const a = { padding: '8px 12px', border: '1px solid var(--theme-elevation-250)', borderRadius: 4, color: 'var(--theme-text)', textDecoration: 'none', fontSize: 14 }
const chip = { display: 'inline-block', padding: '3px 10px', borderRadius: 999, fontSize: 13, whiteSpace: 'nowrap' as const }
const badge = { ...chip, background: '#e8461e', color: '#141414', fontWeight: 600 }

const pl = (n: number, f: [string, string, string]) => {
  const x = n % 10, y = n % 100
  return f[x === 1 && y !== 11 ? 0 : x >= 2 && x <= 4 && (y < 10 || y >= 20) ? 1 : 2]
}
const projects = (n: number) => `${n} ${pl(n, ['проект', 'проекта', 'проектов'])}`
const stars = (n: number) => `${n} ${pl(n, ['звезда', 'звезды', 'звёзд'])}`

export async function JuryResultsView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult
  if (!req.user) redirect('/admin/login?redirect=/admin/jury-results')
  const payload = req.payload
  const rounds = (await payload.find({ collection: 'jury-rounds', sort: 'createdAt', limit: 50, depth: 0, overrideAccess: true })).docs as any[]
  const wanted = Number((searchParams as any)?.round)
  const current = rounds.find((r) => r.id === wanted) || rounds.find((r) => r.status === 'open') || rounds[rounds.length - 1]

  const tpl = (children: React.ReactNode) => (
    <DefaultTemplate i18n={req.i18n} locale={locale} params={params} payload={payload} permissions={permissions} searchParams={searchParams} user={req.user || undefined} visibleEntities={visibleEntities}>
      <div style={{ padding: '24px var(--gutter-h, 40px) 80px', maxWidth: 1400 }}>{children}</div>
    </DefaultTemplate>
  )
  if (!current) return tpl(<p>Этапов голосования пока нет.</p>)

  const r = await roundResults(payload, current.id)
  const open = current.status === 'open'
  const final = r.isFinal
  const voted = r.submittedCount > 0
  const passCount = r.noms.reduce((s, n) => s + n.rows.filter((x) => x.pass).length, 0)
  const hasFinalists = final || r.noms.some((n) => n.rows.some((x) => x.finalist))
  const emails = Number(
    (await (payload.db as any).pool.query(`SELECT count(*)::int AS n FROM jury_members WHERE active IS NOT FALSE AND registered_at IS NOT NULL AND email IS NOT NULL AND email <> ''`)).rows[0].n,
  )

  return tpl(
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ margin: 0 }}>Итоги голосования жюри</h1>
        {rounds.length > 1 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {rounds.map((x) => (
              <a key={x.id} href={`/admin/jury-results?round=${x.id}`} style={{ ...a, ...(x.id === current.id ? { borderColor: 'var(--theme-text)', fontWeight: 600 } : {}) }}>
                {x.title}
              </a>
            ))}
          </div>
        )}
      </div>

      <div style={{ margin: '20px 0 0', padding: 20, border: '1px solid var(--theme-elevation-150)', borderRadius: 4, display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <b style={{ fontSize: 20 }}>{current.title}</b>
          <span style={{ ...chip, background: open ? '#e8461e' : 'var(--theme-elevation-100)', color: open ? '#141414' : 'var(--theme-text)' }}>{open ? 'Идёт голосование' : 'Завершён'}</span>
        </div>
        <p style={{ margin: 0, fontSize: 15 }}>
          {final
            ? 'В каждой категории член жюри выбирает один проект из финалистов.'
            : 'В каждой категории член жюри отмечает звёздами лучшие проекты. Проекты с наибольшим числом голосов проходят в финал — они отмечены «В финал».'}
        </p>
        <p style={{ margin: 0, fontSize: 18 }}>
          Проголосовали <b>{r.submittedCount}</b> из {r.activeCount}
        </p>
        {r.members.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {r.members.map((m, i) => (
              <span key={i} style={{ ...chip, background: m.submitted ? 'var(--theme-success-100, #dff3e4)' : 'var(--theme-elevation-100)', color: 'var(--theme-text)' }}>
                {m.submitted ? '✓ ' : ''}
                {m.name}
              </span>
            ))}
          </div>
        ) : (
          <p style={{ margin: 0, opacity: 0.75 }}>
            Пока никто не зарегистрировался. Коды — в разделе <a href="/admin/collections/jury-members">«Члены жюри и коды»</a>.
          </p>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 4 }}>
          {open && !final && <LaunchFinal round={current.id} finalists={passCount} emails={emails} />}
          {open && final && <FinishVoting round={current.id} />}
          {hasFinalists && (
            <a style={a} href={`/jury/show?round=${current.id}`} target="_blank" rel="noreferrer">
              Показ финалистов
            </a>
          )}
          <a style={a} href={`/api/jury-admin/export.csv?round=${current.id}`}>
            Скачать CSV
          </a>
        </div>
      </div>

      {r.noms.map((n) => {
        const conflicts = n.rows.some((x) => x.conflicts.length)
        const rule = n.single
          ? `1 проект · член жюри отвечает «Допущен к награде» или «Не допущен»${final ? '' : ' · в финал, если «Допущен» у большинства'}`
          : final
            ? `${n.rows.length} ${pl(n.rows.length, ['финалист', 'финалиста', 'финалистов'])} · член жюри выбирает 1 проект`
            : `${projects(n.rows.length)} · у члена жюри ${stars(n.quota)} · в финал: ${projects(n.finalists)} с наибольшим числом голосов`
        return (
          <section key={n.key} style={{ marginTop: 40 }}>
            <h2 style={{ margin: '0 0 4px', fontSize: 20 }}>{n.title}</h2>
            <p style={{ margin: '0 0 10px', fontSize: 14, opacity: 0.75 }}>
              {rule}
              {n.tie && <span style={{ marginLeft: 8, background: '#fff3c4', color: '#141414', padding: '2px 6px' }}>Ничья на границе — проходят все с равным числом голосов</span>}
            </p>
            <div style={{ overflowX: 'auto', border: '1px solid var(--theme-elevation-150)', borderRadius: 4 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={th}>№</th>
                    <th style={th}></th>
                    <th style={th}>Проект</th>
                    <th style={th}>{n.single ? '«Допущен»' : 'Голосов'}</th>
                    <th style={th}>Кто выбрал</th>
                    <th style={th}>Комментарии</th>
                    {conflicts && <th style={th}>Знаком с автором</th>}
                    <th style={th}></th>
                  </tr>
                </thead>
                <tbody>
                  {n.rows.map((x) => (
                    <tr key={x.appId} style={{ background: x.tie ? '#fff3c4' : undefined, color: x.tie ? '#141414' : undefined, boxShadow: x.cut ? 'inset 0 -2px 0 #e8461e' : undefined }}>
                      <td style={{ ...td, whiteSpace: 'nowrap' }}>№ {x.card.num}</td>
                      <td style={td}>
                        {x.card.cover ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={`/api/jury/file/${x.card.cover}?w=480`} alt="" width={80} height={60} style={{ objectFit: 'cover', display: 'block' }} loading="lazy" />
                        ) : (
                          <span style={{ display: 'block', width: 80, height: 60, background: 'var(--theme-elevation-100)' }} />
                        )}
                      </td>
                      <td style={{ ...td, minWidth: 240 }}>
                        <a href={`/jury/preview/${x.appId}`} target="_blank" rel="noreferrer" style={{ fontWeight: 600 }}>
                          {x.card.title || '—'}
                        </a>
                        <div style={{ fontSize: 13, opacity: 0.75 }}>{[x.card.authors, x.card.org].filter(Boolean).join(' · ')}</div>
                      </td>
                      <td style={{ ...td, whiteSpace: 'nowrap' }}>
                        <b style={{ fontSize: 20 }}>{x.votes}</b> <span style={{ opacity: 0.6 }}>из {r.submittedCount}</span>
                      </td>
                      <td style={td}>
                        {x.voters.join(', ')}
                        {x.partial.length > 0 && <div style={{ fontSize: 12, opacity: 0.6 }}>{x.partial.map((p) => `${p} (ещё не сохранил)`).join(', ')}</div>}
                      </td>
                      <td style={{ ...td, maxWidth: 320 }}>
                        {x.comments.map((c, i) => (
                          <div key={i} style={{ fontSize: 13, marginBottom: 4 }}>
                            <b>{c.who}:</b> {c.text}
                          </div>
                        ))}
                      </td>
                      {conflicts && <td style={td}>{x.conflicts.join(', ')}</td>}
                      <td style={{ ...td, textAlign: 'right' }}>
                        {voted && x.pass && <span style={badge}>{final ? (n.single ? 'Допущен' : 'Больше всего голосов') : 'В финал'}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )
      })}
    </>,
  )
}
