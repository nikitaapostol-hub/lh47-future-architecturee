/* /jury/p/<id> — проект: галерея, описание, выбор. */
import { notFound, redirect } from 'next/navigation'
import { currentMember, langFor, payloadP } from '@/jury/server'
import { projectView } from '@/jury/views'
import { Header, ProjectScreen } from '@/jury/ui/client'

export const dynamic = 'force-dynamic'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await payloadP()
  const member = await currentMember(payload)
  if (!member) redirect('/jury')
  const lang = await langFor(member)
  const d = await projectView(payload, member, lang, Number(id))
  if (!d) notFound()
  return (<><Header lang={lang} /><ProjectScreen lang={lang} d={d} /></>)
}
