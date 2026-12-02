/* POST /api/jury/login {code} → cookie сессии жюри на 30 дней.
   Ответ: registered — прошёл ли член жюри регистрацию (имя и фамилия).
   5 неверных кодов подряд с одного IP — блокировка на 15 минут. */
import { cookies } from 'next/headers'
import { SESSION_COOKIE, SESSION_DAYS, codeHashOf, makeSession, normCode } from '@/jury/crypto'
import { clientIp, fail, log, ok, payloadP } from '@/jury/server'

const MAX = 5
const LOCK_MIN = 15

export async function POST(request: Request) {
  const body: any = await request.json().catch(() => ({}))
  const code = normCode(body?.code)
  const payload = await payloadP()
  const pool = (payload.db as any).pool
  const ip = await clientIp()

  const fails = ip
    ? Number((await pool.query(`SELECT count(*)::int AS n FROM jury_log WHERE action = 'fail' AND ip = $1 AND at > now() - interval '${LOCK_MIN} minutes' AND at > COALESCE((SELECT max(at) FROM jury_log WHERE action = 'login' AND ip = $1), 'epoch')`, [ip])).rows[0]?.n || 0)
    : 0
  if (fails >= MAX) return fail(429, 'locked')

  const m = code.length === 8 ? (await pool.query('SELECT id, active, code_hash, registered_at, name FROM jury_members WHERE code_hash = $1', [codeHashOf(code)])).rows[0] : null
  if (!m || m.active === false) {
    await log(payload, { action: 'fail', ip })
    if (fails + 1 >= MAX) return fail(429, 'locked')
    return fail(401, 'wrong_code', { left: MAX - fails - 1 })
  }

  await pool.query('UPDATE jury_members SET last_seen_at = now() WHERE id = $1', [m.id])
  await log(payload, { member: m.id, action: 'login', ip })
  ;(await cookies()).set(SESSION_COOKIE, makeSession(m.id, m.code_hash), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 86400,
  })
  return ok({ ok: true, registered: Boolean(m.registered_at && m.name) })
}
