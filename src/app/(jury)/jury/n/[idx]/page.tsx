/* /jury/n/<номер> — проекты номинации. */
import { notFound, redirect } from 'next/navigation'
import { currentMember, langFor, payloadP } from '@/jury/server'
import { nominationView } from '@/jury/views'
import { Header, Nomination, RoundState } from '@/jury/ui/client'

export const dynamic = 'force-dynamic'

export default async function Page({ params }: { params: Promise<{ idx: string }> }) {
  const { idx } = await params
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) redirect('/jury')
  const lang = await langFor(member)
  const d = await nominationView(payload, member, lang, Number(idx))
  if (!d) {
    const { homeView } = await import('@/jury/views')
    const h = await homeView(payload, member, lang)
    if (h.state === 'before' || h.state === 'none') return (<><Header lang={lang} /><RoundState lang={lang} state={h.state} opensAt={h.opensAt} /></>)
    notFound()
  }
  return (<><Header lang={lang} /><Nomination lang={lang} d={d} /></>)
}
