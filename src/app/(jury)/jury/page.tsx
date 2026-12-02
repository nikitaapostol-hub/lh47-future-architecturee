/* /jury — главная жюри: номинации и прогресс. До открытия и после закрытия — свои экраны. */
import { currentMember, langFor, payloadP } from '@/jury/server'
import { homeView, reviewView } from '@/jury/views'
import { Header, Home, Review, RoundState } from '@/jury/ui/client'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const payload = await payloadP()
  const member = await currentMember(payload)
  const lang = await langFor(member)
  if (!member) return (<><Header lang={lang} /><RoundState lang={lang} state="none" opensAt={null} /></>)
  const d = await homeView(payload, member, lang)
  if (d.state === 'none' || d.state === 'before') return (<><Header lang={lang} /><RoundState lang={lang} state={d.state} opensAt={d.opensAt} /></>)
  if (d.state === 'closed') return (<><Header lang={lang} /><Review lang={lang} d={await reviewView(payload, member, lang)} /></>)
  return (<><Header lang={lang} /><Home lang={lang} d={d} /></>)
}
