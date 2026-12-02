/* POST /api/jury-admin/rotate/:memberId — новый код; старый перестаёт работать, член жюри
   остаётся тем же (имя, выбор и голос сохраняются). */
import { payloadP } from '@/jury/server'
import { requireTeam } from '@/jury/results'
import { issueCode, showCode } from '@/jury/crypto'

export async function POST(request: Request, { params }: { params: Promise<{ memberId: string }> }) {
  const payload = await payloadP()
  if (!(await requireTeam(payload, request.headers))) return new Response('Not found', { status: 404 })
  const id = Number((await params).memberId)
  const a = issueCode()
  await (payload.db as any).pool.query('UPDATE jury_members SET code_hash = $2, code_sealed = $3, updated_at = now() WHERE id = $1', [id, a.fields.codeHash, a.fields.codeSealed])
  return Response.json({ code: showCode(a.code) })
}
