/* Голосование жюри — отдельный корневой layout: без меню, счётчиков (GTM/GA4) и баннеров сайта,
   закрыт от поисковиков. */
import type { Metadata, Viewport } from 'next'
import { currentMember, langFor } from '@/jury/server'
import './jury.css'

export const metadata: Metadata = {
  title: 'Future Architecture',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }] },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

export default async function JuryLayout({ children }: { children: React.ReactNode }) {
  const lang = await langFor(await currentMember().catch(() => null))
  return (
    <html lang={lang}>
      <body>{children}</body>
    </html>
  )
}
