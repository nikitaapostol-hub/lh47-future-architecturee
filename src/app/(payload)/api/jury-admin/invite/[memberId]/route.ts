/* POST /api/jury-admin/invite/:memberId — письмо с личной ссылкой и кодом (Resend). */
import { payloadP, activeRound } from '@/jury/server'
import { requireTeam } from '@/jury/results'
import { issueAccess, unseal } from '@/jury/crypto'
import { sendInvite } from '@/jury/mail'

export async function POST(request: Request, { params }: { params: Promise<{ memberId: string }> }) {
  const payload = await payloadP()
  if (!(await requireTeam(payload, request.headers))) return new Response('Not found', { status: 404 })
  const id = Number((await params).memberId)
  const pool = (payload.db as any).pool
  const m = (await pool.query('SELECT id, email, lang, active, access_sealed FROM jury_members WHERE id = $1', [id])).rows[0]
  if (!m || m.active === false) return Response.json({ error: 'inactive' }, { status: 400 })
  let a = unseal<{ token: string; code: string }>(m.access_sealed)
  if (!a) {
    const n = issueAccess()
    await pool.query('UPDATE jury_members SET token_hash = $2, code_hash = $3, access_sealed = $4 WHERE id = $1', [id, n.fields.tokenHash, n.fields.codeHash, n.fields.accessSealed])
    a = { token: n.token, code: n.code }
  }
  await sendInvite(payload, m, await activeRound(payload), a.token, a.code)
  await pool.query('UPDATE jury_members SET invited_at = now() WHERE id = $1', [id])
  return Response.json({ ok: true, to: m.email })
}
