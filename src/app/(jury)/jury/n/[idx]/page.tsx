/* /jury/n/<номер> — проекты категории списком, каждый раскрывается. */
import { notFound, redirect } from 'next/navigation'
import { currentMember, langFor, payloadP } from '@/jury/server'
import { nominationView } from '@/jury/views'
import { Header, Nomination } from '@/jury/ui/client'

export const dynamic = 'force-dynamic'

export default async function Page({ params }: { params: Promise<{ idx: string }> }) {
  const { idx } = await params
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member || !member.registered) redirect('/jury')
  const lang = await langFor(member)
  const d = await nominationView(payload, member, lang, Number(idx))
  if (!d || d.state === 'none' || d.state === 'before') notFound()
  return (
    <>
      <Header lang={lang} />
      <Nomination lang={lang} d={d} />
    </>
  )
}
