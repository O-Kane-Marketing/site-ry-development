import Link from 'next/link'
import { site } from '@/lib/site/config'
import { labels } from '@/lib/naranja/labels'

/** NotFound — pattern `not-found`: every unknown route answers 404 with the brand and a way home. */
export default function NotFound() {
  return (
    <main className="nw-base" data-not-found="">
      <p className="nw-base__sobre">404</p>
      <h1>{labels.notFound}</h1>
      <p>{labels.notFoundHint}</p>
      <Link href="/">
        {labels.backTo} {site.marca}
      </Link>
    </main>
  )
}
