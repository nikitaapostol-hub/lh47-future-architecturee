/* /jury/<токен> — вход по коду. С действующей сессией этой ссылки — сразу на главную жюри. */
import { redirect } from 'next/navigation'
import { sha256 } from '@/jury/crypto'
import { currentMember, langFor } from '@/jury/server'
import { Header, Login } from '@/jury/ui/client'

export const dynamic = 'force-dynamic'

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const member = await currentMember()
  if (member && member.tokenHash === sha256(token)) redirect('/jury')
  const lang = await langFor(member)
  return (
    <>
      <Header lang={lang} home={`/jury/${token}`} />
      <Login token={token} lang={lang} />
    </>
  )
}
