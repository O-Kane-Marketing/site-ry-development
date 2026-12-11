import type { NextConfig } from 'next'
import { lerAmbiente } from './lib/naranja/ambiente'
import { cabecalhosDeIndexacao } from './lib/naranja/seo'

const ambiente = lerAmbiente({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SITE_ENV: process.env.NEXT_PUBLIC_SITE_ENV,
})

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // `next dev` would write an AGENTS.md here whenever an AI agent runs it (Next 16), and the file
  // would end up committed in every generated site's repository. Off: the site carries no agent
  // instructions of its own.
  agentRules: false,
  // e2e builds one app per environment/consent mode side by side (playwright.config.ts).
  distDir: process.env.NW_DIST_DIR || '.next',
  async redirects() {
    return [
      // The project template is not a page of its own in the client's HTML.
      { source: '/project', destination: '/portfolio', permanent: false },
      // Slugs before client change 1 (the HTML now names the pages `*-avenue`).
      { source: '/project/14-16-oakland-ave', destination: '/project/14-16-oakland-avenue', permanent: true },
      { source: '/project/361-central-ave', destination: '/project/361-central-avenue', permanent: true },
      // Projects the client removed in change 1.
      {
        source:
          '/project/:slug(81-hutton-street|the-baxter|84-manhattan-avenue|47-hancock-avenue|17-duncan-avenue|project-0[4-9]|project-1[0-5])',
        destination: '/portfolio',
        permanent: false,
      },
      // The client's HTML serves each project at the root (`/127-congress-street`).
      {
        source: '/:slug(127-congress-street|14-16-oakland-avenue|361-central-avenue)',
        destination: '/project/:slug',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      // Outside production every response carries X-Robots-Tag: noindex (ADR-026).
      ...cabecalhosDeIndexacao(ambiente),
      // As the client's vercel.json: images and fonts cached for an hour, revalidated in the background.
      {
        source: '/assets/:dir(img|fonts)/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }],
      },
    ]
  },
}

export default nextConfig
