/* POST /api/jury-admin/remind — письмо зарегистрированным членам жюри с email,
   которые ещё не сохранили ответы в открытом этапе: адрес страницы и их код. */
import { payloadP, activeRound } from '@/jury/server'
import { requireTeam } from '@/jury/results'
import { unseal } from '@/jury/crypto'
import { sendReminder } from '@/jury/mail'

export async function POST(request: Request) {
  const payload = await payloadP()
  if (!(await requireTeam(payload, request.headers))) return new Response('Not found', { status: 404 })
  const round = await activeRound(payload)
  if (!round || round.status !== 'open') return Response.json({ error: 'Нет открытого этапа' }, { status: 400 })
  const rows = (
    await (payload.db as any).pool.query(
      `SELECT m.id, m.email, m.lang, m.code_sealed FROM jury_members m
       WHERE m.active IS NOT FALSE AND m.test IS NOT TRUE AND m.registered_at IS NOT NULL AND m.email IS NOT NULL AND m.email <> ''
       AND NOT EXISTS (SELECT 1 FROM jury_ballots b WHERE b.member_id = m.id AND b.round_id = $1 AND b.status = 'submitted')`,
      [round.id],
    )
  ).rows
  let sent = 0
  for (const m of rows) {
    const c = unseal<{ code: string }>(m.code_sealed)?.code
    if (!c) continue
    await sendReminder(payload, m, c)
    sent++
  }
  return Response.json({ ok: true, sent })
}
