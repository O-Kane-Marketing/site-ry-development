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
  // The HTML had a single project page; every project now has its own route (`/project/[slug]`).
  async redirects() {
    return [{ source: '/project', destination: '/project/the-baxter', permanent: true }]
  },
  // Outside production every response carries X-Robots-Tag: noindex (ADR-026).
  async headers() {
    return cabecalhosDeIndexacao(ambiente)
  },
}

export default nextConfig
