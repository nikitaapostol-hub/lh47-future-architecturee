/* /jury/show?round=… — показ финалистов на общем экране. Только для вошедших в админку.
   Номинации сверху, финалисты по одному, стрелки ← →. В финале — все проекты финала с голосами. */
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { activeRound, payloadP } from '@/jury/server'
import { roundResults } from '@/jury/results'
import { Show } from '@/jury/ui/client'

export const dynamic = 'force-dynamic'

export default async function Page({ searchParams }: { searchParams: Promise<{ round?: string }> }) {
  const sp = await searchParams
  const payload = await payloadP()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect('/admin/login?redirect=' + encodeURIComponent('/jury/show' + (sp.round ? `?round=${sp.round}` : '')))
  const roundId = Number(sp.round) || (await activeRound(payload))?.id
  if (!roundId) redirect('/admin/jury-results')
  const r = await roundResults(payload, roundId)
  const noms = r.noms
    .map((n) => ({ title: n.title, total: r.submittedCount, items: n.rows.filter((x) => (r.isFinal ? true : x.finalist)).map((x) => ({ card: x.card, votes: x.votes, images: x.images })) }))
    .filter((n) => n.items.length)
  if (!noms.length) redirect(`/admin/jury-results?round=${roundId}`)
  return <Show noms={noms} back={`/admin/jury-results?round=${roundId}`} />
}
