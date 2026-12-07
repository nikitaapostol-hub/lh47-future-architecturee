/* /jury/preview/<id> — «Посмотреть глазами жюри»: карточка проекта так, как её видит жюри.
   Только для вошедших в админку. */
import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { activeRound, nominationTitles, payloadP, roundApps, titleOf, toProject } from '@/jury/server'
import { nomKeyOfApp } from '@/jury/rules'
import { Header, ProjectDetails } from '@/jury/ui/client'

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
  // номер как у жюри: по списку номинации этапа (если заявка в него входит)
  const list = ((await activeRound(payload)) ? (await roundApps(payload, round)).get(nomKeyOfApp(d)) : null) || [d]
  const project = toProject(round, list.some((x: any) => x.id === d.id) ? list : [d], list.find((x: any) => x.id === d.id) || d)
  return (
    <>
      <Header lang={lang} home="#" langs={false} />
      <main className="j-wrap j-page">
        <div className="j-nhead" style={{ marginBottom: 16 }}>
          <span className="j-num">№ {project.num}</span>
          <h1>{project.title || '—'}</h1>
        </div>
        <ProjectDetails lang={lang} p={project} nomTitle={titleOf(titles, nomKeyOfApp(d), lang)} />
      </main>
    </>
  )
}
