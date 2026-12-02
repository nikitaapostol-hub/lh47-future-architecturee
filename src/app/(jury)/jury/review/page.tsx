/* /jury/review — проверка и отправка голоса. */
import { redirect } from 'next/navigation'
import { currentMember, langFor, payloadP } from '@/jury/server'
import { reviewView } from '@/jury/views'
import { Header, Review, RoundState } from '@/jury/ui/client'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) redirect('/jury')
  const lang = await langFor(member)
  const d = await reviewView(payload, member, lang)
  if (d.state === 'before' || d.state === 'none') return (<><Header lang={lang} /><RoundState lang={lang} state={d.state} opensAt={d.opensAt} /></>)
  return (<><Header lang={lang} /><Review lang={lang} d={d} /></>)
}
