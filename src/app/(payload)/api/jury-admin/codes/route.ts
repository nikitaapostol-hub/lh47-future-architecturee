/* POST /api/jury-admin/codes {count, test} — создать коды для членов жюри (до 50 за раз);
   test — тестовый код, его ответы не учитываются в итогах. */
import { payloadP } from '@/jury/server'
import { requireTeam } from '@/jury/results'
import { showCode, unseal } from '@/jury/crypto'

export async function POST(request: Request) {
  const payload = await payloadP()
  const user = await requireTeam(payload, request.headers)
  if (!user) return new Response('Not found', { status: 404 })
  const { count, test } = await request.json().catch(() => ({}) as any)
  const n = Math.max(1, Math.min(50, Number(count) || 0))
  const codes: string[] = []
  for (let i = 0; i < n; i++) {
    const m: any = await payload.create({ collection: 'jury-members', data: { active: true, test: test === true } as any, overrideAccess: true, user })
    const c = unseal<{ code: string }>(m.codeSealed)?.code
    if (c) codes.push(showCode(c))
  }
  return Response.json({ codes })
}
