/* POST /api/jury-admin/rotate/:memberId — новая ссылка и код; старые перестают работать. */
import { payloadP } from '@/jury/server'
import { requireTeam } from '@/jury/results'
import { issueAccess } from '@/jury/crypto'
import { juryLink } from '@/jury/mail'

export async function POST(request: Request, { params }: { params: Promise<{ memberId: string }> }) {
  const payload = await payloadP()
  if (!(await requireTeam(payload, request.headers))) return new Response('Not found', { status: 404 })
  const id = Number((await params).memberId)
  const a = issueAccess()
  await (payload.db as any).pool.query(
    'UPDATE jury_members SET token_hash = $2, code_hash = $3, access_sealed = $4, failed_attempts = 0, locked_until = NULL, updated_at = now() WHERE id = $1',
    [id, a.fields.tokenHash, a.fields.codeHash, a.fields.accessSealed],
  )
  return Response.json({ link: juryLink(a.token), code: a.code })
}
