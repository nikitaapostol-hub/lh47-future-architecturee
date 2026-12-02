/* /jury — вход по коду → регистрация (один раз) → категории и «Сохранить ответы».
   Между этапами — экран ожидания финала, после финала — «Голосование завершено». */
import { currentMember, isFinal, langFor, payloadP, activeRound } from '@/jury/server'
import { homeView } from '@/jury/views'
import { CodeLogin, Header, Home, Register, RoundState } from '@/jury/ui/client'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const payload = await payloadP()
  const member = await currentMember(payload)
  const lang = await langFor(member)
  const body = await (async () => {
    if (!member) return <CodeLogin lang={lang} />
    if (!member.registered) return <Register lang={lang} />
    const d = await homeView(payload, member, lang)
    if (d.state === 'none' || d.state === 'before') return <RoundState lang={lang} state={d.state} opensAt={d.opensAt} />
    if (d.state === 'closed') {
      const round = await activeRound(payload)
      return <RoundState lang={lang} state="closed" opensAt={null} waiting={!isFinal(round) && Boolean(d.submittedAt)} />
    }
    return <Home lang={lang} d={d} />
  })()
  return (
    <>
      <Header lang={lang} />
      {body}
    </>
  )
}
