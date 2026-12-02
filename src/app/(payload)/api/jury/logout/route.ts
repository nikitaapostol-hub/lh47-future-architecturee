/* POST /api/jury/logout — удаляет сессию жюри. */
import { cookies } from 'next/headers'
import { SESSION_COOKIE } from '@/jury/crypto'
import { ok } from '@/jury/server'

export async function POST() {
  ;(await cookies()).delete(SESSION_COOKIE)
  return ok({ ok: true })
}
