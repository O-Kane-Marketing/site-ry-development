/**
 * Sanity webhook (on publish): expires the cached Sanity content, so the next visit renders the
 * edit without a new build. The webhook sends `NW_SANITY_REVALIDATE_SECRET` in the
 * `x-revalidate-secret` header.
 */
import { revalidateTag } from 'next/cache'
import { SANITY_TAG, segredoConfere } from '@/lib/site/sanity-live'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  if (!segredoConfere(process.env.NW_SANITY_REVALIDATE_SECRET, req.headers.get('x-revalidate-secret'))) {
    return Response.json({ revalidated: false }, { status: 401 })
  }
  revalidateTag(SANITY_TAG, { expire: 0 })
  return Response.json({ revalidated: true, now: Date.now() })
}
