/* GET /api/jury-admin/export.csv?round=… — итоги по всем номинациям в CSV. */
import { payloadP } from '@/jury/server'
import { requireTeam, resultsCsv, roundResults } from '@/jury/results'

export async function GET(request: Request) {
  const payload = await payloadP()
  if (!(await requireTeam(payload, request.headers))) return new Response('Not found', { status: 404 })
  const id = Number(new URL(request.url).searchParams.get('round'))
  if (!id) return new Response('round', { status: 400 })
  const r = await roundResults(payload, id)
  return new Response(resultsCsv(r), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="jury-round-${id}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
