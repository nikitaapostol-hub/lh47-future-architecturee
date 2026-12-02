/* POST /api/jury/lang {lang} — язык интерфейса жюри запоминается в cookie. */
import { cookies } from 'next/headers'
import { LANG_COOKIE, fail, ok } from '@/jury/server'

export async function POST(request: Request) {
  const { lang } = await request.json().catch(() => ({}) as any)
  if (!['ru', 'ro', 'en'].includes(lang)) return fail(400, 'bad_request')
  ;(await cookies()).set(LANG_COOKIE, lang, { path: '/', maxAge: 365 * 86400, sameSite: 'lax' })
  return ok({ ok: true })
}
