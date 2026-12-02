/* /jury/preview/<id> — «Посмотреть глазами жюри»: карточка проекта так, как её видит жюри.
   Только для вошедших в админку. */
import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { activeRound, nominationTitles, payloadP, titleOf, toProject } from '@/jury/server'
import { nomKeyOfApp } from '@/jury/rules'
import { Header, ProjectScreen } from '@/jury/ui/client'

export const dynamic = 'force-dynamic'

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string }> }) {
  const { id } = await params
  const lang = (['ru', 'ro', 'en'].includes(String((await searchParams).lang)) ? (await searchParams).lang : 'ru') as 'ru' | 'ro' | 'en'
  const payload = await payloadP()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect(`/admin/login?redirect=/jury/preview/${id}`)
  const d: any = await payload.findByID({ collection: 'award-applications', id: Number(id), depth: 0, overrideAccess: true }).catch(() => null)
  if (!d) notFound()
  const round = (await activeRound(payload)) || { showAuthors: true, numbers: {} }
  const titles = await nominationTitles(payload)
  const project = toProject(round, [d], d)
  return (
    <>
      <Header lang={lang} home="#" langs={false} />
      <ProjectScreen
        lang={lang}
        preview
        d={{
          state: 'closed',
          allowComments: false,
          nom: { idx: 0, title: titleOf(titles, nomKeyOfApp(d), lang), quota: 1, single: false, picks: [], abstained: false },
          project,
          picked: false,
          conflict: false,
          comment: '',
          prevId: null,
          nextId: null,
        }}
      />
    </>
  )
}
