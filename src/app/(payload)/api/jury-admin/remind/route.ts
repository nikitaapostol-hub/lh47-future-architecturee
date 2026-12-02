/* POST /api/jury-admin/remind — письмо со ссылкой и кодом всем активным, кто ещё не отправил голос. */
import { payloadP, activeRound } from '@/jury/server'
import { requireTeam } from '@/jury/results'
import { unseal } from '@/jury/crypto'
import { sendInvite } from '@/jury/mail'

export async function POST(request: Request) {
  const payload = await payloadP()
  if (!(await requireTeam(payload, request.headers))) return new Response('Not found', { status: 404 })
  const round = await activeRound(payload)
  if (!round) return Response.json({ error: 'no_round' }, { status: 400 })
  const pool = (payload.db as any).pool
  const rows = (
    await pool.query(
      `SELECT m.id, m.email, m.lang, m.access_sealed FROM jury_members m
       WHERE m.active IS NOT FALSE AND NOT EXISTS (SELECT 1 FROM jury_ballots b WHERE b.member_id = m.id AND b.round_id = $1 AND b.status = 'submitted')`,
      [round.id],
    )
  ).rows
  const sent: string[] = []
  for (const m of rows) {
    const a = unseal<{ token: string; code: string }>(m.access_sealed)
    if (!a) continue
    await sendInvite(payload, m, round, a.token, a.code)
    sent.push(m.email)
  }
  return Response.json({ ok: true, sent: sent.length })
}
