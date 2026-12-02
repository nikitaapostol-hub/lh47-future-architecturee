/* POST /api/jury-admin/sheets?round=… — итоги в Google Таблицу заявок, вкладка «Голосование».
   Строки, которые уже есть в таблице (по ID в последней колонке), скрипт таблицы пропускает. */
import { payloadP } from '@/jury/server'
import { requireTeam, roundResults } from '@/jury/results'
import { pushRows } from '@/lib/sheets'

export async function POST(request: Request) {
  const payload = await payloadP()
  if (!(await requireTeam(payload, request.headers))) return new Response('Not found', { status: 404 })
  const id = Number(new URL(request.url).searchParams.get('round'))
  const r = await roundResults(payload, id)
  const rows = r.noms.flatMap((n) =>
    n.rows.map((x) => [n.title, x.card.num, x.card.title, x.card.authors, x.card.org, x.votes, r.submittedCount, x.voters.join(', '), x.comments.map((c) => `${c.who}: ${c.text}`).join(' | '), x.conflicts.join(', '), x.finalist ? 'да' : '', `${id}-${x.appId}`]),
  )
  return Response.json(await pushRows('Голосование', rows))
}
