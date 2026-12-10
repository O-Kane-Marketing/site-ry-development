'use client'

/*
 * The Studio at `/studio` (T15). Full screen over the site's own layout; `next-sanity` already
 * marks the page noindex.
 */
import { NextStudio } from 'next-sanity/studio'
import config from '../../../sanity.config'

export default function Studio() {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2147483000, background: '#fff' }}>
      <NextStudio config={config} />
    </div>
  )
}
