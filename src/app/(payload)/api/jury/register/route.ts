/* POST /api/jury/register {name, email} — один раз после первого входа по коду.
   Email обязателен: на него приходит письмо о начале финала. */
import { currentMember, fail, langFor, ok, payloadP } from '@/jury/server'

export async function POST(request: Request) {
  const body: any = await request.json().catch(() => ({}))
  const name = String(body?.name || '').trim().replace(/\s+/g, ' ').slice(0, 120)
  const email = String(body?.email || '').trim().toLowerCase().slice(0, 200)
  if (name.length < 2) return fail(400, 'name')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(400, 'email')
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) return fail(401, 'unauthorized')
  if (member.registered) return fail(409, 'registered')
  await (payload.db as any).pool.query('UPDATE jury_members SET name = $2, email = $3, lang = $4, registered_at = now(), updated_at = now() WHERE id = $1', [
    member.id,
    name,
    email || null,
    await langFor(member),
  ])
  return ok({ ok: true })
}
