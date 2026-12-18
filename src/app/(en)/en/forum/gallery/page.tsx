import { Gallery } from '@/lib/pages'
import { galleryMeta } from '@/i18n/meta'

export const revalidate = 3600

export function generateMetadata() {
  return galleryMeta('en')
}

export default function Page() {
  return <Gallery lang="en" />
}
