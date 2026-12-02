/* GET /api/jury-admin/access/:memberId — ссылка и код члена жюри (для мессенджера). */
import { payloadP } from '@/jury/server'
import { requireTeam } from '@/jury/results'
import { unseal } from '@/jury/crypto'
import { juryLink } from '@/jury/mail'

export async function GET(request: Request, { params }: { params: Promise<{ memberId: string }> }) {
  const payload = await payloadP()
  if (!(await requireTeam(payload, request.headers))) return new Response('Not found', { status: 404 })
  const id = Number((await params).memberId)
  const r = await (payload.db as any).pool.query('SELECT access_sealed FROM jury_members WHERE id = $1', [id])
  const a = unseal<{ token: string; code: string }>(r.rows[0]?.access_sealed)
  if (!a) return Response.json({ error: 'no_access' }, { status: 404 })
  return Response.json({ link: juryLink(a.token), code: a.code }, { headers: { 'Cache-Control': 'no-store' } })
}
