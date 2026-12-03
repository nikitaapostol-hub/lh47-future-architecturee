/* /jury — вход по коду → регистрация (один раз) → категории и «Сохранить ответы».
   Между этапами — экран ожидания финала, после финала — «Голосование завершено». */
import { redirect } from 'next/navigation'
import { currentMember, isFinal, langFor, payloadP, activeRound } from '@/jury/server'
import { codeHashOf, normCode } from '@/jury/crypto'
import { homeView } from '@/jury/views'
import { CodeLogin, Header, Home, Register, RoundState } from '@/jury/ui/client'

export const dynamic = 'force-dynamic'

export default async function Page({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const sp = await searchParams
  const payload = await payloadP()
  const member = await currentMember(payload)
  const lang = await langFor(member)
  // ссылка из письма: /jury?code=XXXX-XXXX — код подставляется в поле входа
  const linkCode = normCode(String(sp.code || ''))
  const fromLink = linkCode.length === 8 ? linkCode : ''
  if (fromLink && member && member.codeHash === codeHashOf(fromLink)) redirect('/jury')
  const body = await (async () => {
    if (!member || fromLink) return <CodeLogin lang={lang} initial={fromLink} />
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
