/* POST /api/jury/login {token, code} → cookie сессии жюри на 30 дней.
   5 неверных кодов подряд — блокировка на 15 минут для этой ссылки и для IP. */
import { cookies } from 'next/headers'
import { SESSION_COOKIE, SESSION_DAYS, checkCode, makeSession, sha256 } from '@/jury/crypto'
import { clientIp, fail, log, ok, payloadP } from '@/jury/server'

const MAX = 5
const LOCK_MIN = 15

export async function POST(request: Request) {
  let body: any = {}
  try {
    body = await request.json()
  } catch {}
  const token = String(body?.token || '')
  const code = String(body?.code || '').replace(/\D/g, '')
  if (!token) return fail(400, 'bad_request')

  const payload = await payloadP()
  const pool = (payload.db as any).pool
  const ip = await clientIp()
  const r = await pool.query('SELECT id, active, code_hash, token_hash, failed_attempts, locked_until, first_opened_at FROM jury_members WHERE token_hash = $1', [sha256(token)])
  const m = r.rows[0]
  if (!m || m.active === false) return fail(404, 'not_found')

  const ipFails = ip
    ? Number((await pool.query(`SELECT count(*)::int AS n FROM jury_log WHERE action = 'fail' AND ip = $1 AND at > now() - interval '${LOCK_MIN} minutes'`, [ip])).rows[0]?.n || 0)
    : 0
  if ((m.locked_until && new Date(m.locked_until) > new Date()) || ipFails >= MAX) return fail(429, 'locked')

  if (!checkCode(code, m.code_hash)) {
    // после истёкшей блокировки счёт начинается заново
    const prev = m.locked_until && new Date(m.locked_until) <= new Date() ? 0 : Number(m.failed_attempts) || 0
    const n = prev + 1
    if (n >= MAX) {
      await pool.query(`UPDATE jury_members SET failed_attempts = 0, locked_until = now() + interval '${LOCK_MIN} minutes' WHERE id = $1`, [m.id])
    } else {
      await pool.query('UPDATE jury_members SET failed_attempts = $2::numeric, locked_until = NULL WHERE id = $1', [m.id, n])
    }
    await log(payload, { member: m.id, action: 'fail', ip })
    if (n >= MAX || ipFails + 1 >= MAX) return fail(429, 'locked')
    return fail(401, 'wrong_code', { left: MAX - Math.max(n, ipFails + 1) })
  }

  await pool.query(
    'UPDATE jury_members SET failed_attempts = 0, locked_until = NULL, last_seen_at = now(), first_opened_at = COALESCE(first_opened_at, now()) WHERE id = $1',
    [m.id],
  )
  await log(payload, { member: m.id, action: 'login', ip })
  ;(await cookies()).set(SESSION_COOKIE, makeSession(m.id, m.token_hash), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 86400,
  })
  return ok({ ok: true })
}
