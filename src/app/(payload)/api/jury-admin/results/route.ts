/* GET /api/jury-admin/results?round=… — итоги с голосами, именами и комментариями. Только команда. */
import { payloadP } from '@/jury/server'
import { requireTeam, roundResults } from '@/jury/results'

export async function GET(request: Request) {
  const payload = await payloadP()
  if (!(await requireTeam(payload, request.headers))) return new Response('Not found', { status: 404 })
  const id = Number(new URL(request.url).searchParams.get('round'))
  if (!id) return Response.json({ error: 'round' }, { status: 400 })
  return Response.json(await roundResults(payload, id), { headers: { 'Cache-Control': 'no-store' } })
}
