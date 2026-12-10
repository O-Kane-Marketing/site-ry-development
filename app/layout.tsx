import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { EfeitosDeTroca } from '@/components/naranja/EfeitosDeTroca'
import { HashRedirect } from '@/components/naranja/HashRedirect'
import { RevisaoStaging } from '@/components/naranja/RevisaoStaging'
import { Tracking } from '@/components/naranja/Tracking'
import { TrackingNoscript } from '@/components/naranja/TrackingNoscript'
import { ChromeProvider } from '@/components/site/Chrome'
import { SiteFooter } from '@/components/site/Footer'
import { MobileNav, SiteHeader } from '@/components/site/Header'
import { SiteFx } from '@/components/site/SiteFx'
import { envPublico } from '@/lib/naranja/env'
import { ambiente, metadataPara } from '@/lib/naranja/metadata'
import { planoDeRevisao } from '@/lib/naranja/revisao'
import { planoDeTracking } from '@/lib/naranja/tracking'
import { site } from '@/lib/site/config'
import hashes from '@/lib/site/hashes.json'
import { labels } from '@/lib/naranja/labels'
import './globals.css'
import '@/lib/site/transicao.css'

const plano = planoDeTracking(envPublico())
const planoRevisao = planoDeRevisao(envPublico())

export const metadata: Metadata = {
  ...metadataPara('/'),
  metadataBase: new URL(ambiente.url),
  applicationName: site.marca,
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={site.idioma} suppressHydrationWarning>
      <head>
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: adds the js class before first paint
          dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }}
        />
      </head>
      <body data-document="index.html">
        <TrackingNoscript plano={plano} />
        <a href="#conteudo" className="nw-pular">
          {labels.skip}
        </a>
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <symbol id="slash" viewBox="0 0 8 16">
            <path d="M7 0 1 16" stroke="#FF5A18" strokeWidth="2" fill="none" />
          </symbol>
          <symbol id="arr-l" viewBox="0 0 20 20">
            <path d="M17 10H3m6-6-6 6 6 6" stroke="currentColor" strokeWidth="1.4" fill="none" />
          </symbol>
          <symbol id="arr-r" viewBox="0 0 20 20">
            <path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.4" fill="none" />
          </symbol>
        </svg>
        {/* Before the content: while the menu is open its links come first among the visible ones. */}
        <MobileNav />
        <ChromeProvider header={<SiteHeader />} footer={<SiteFooter />}>
          <div className="wrap" id="conteudo">
            <main className="page">{children}</main>
          </div>
        </ChromeProvider>
        <div className="intro" id="intro" aria-hidden="true" />
        <div className="il" id="il" aria-hidden="true">
          <span />
        </div>
        <div className="fxbar" id="fxbar" />
        <div className="pv" id="pv" aria-hidden="true" />
        <div className="cursor" aria-hidden="true">
          <span className="cd" />
        </div>
        <div className="cursor cw" aria-hidden="true">
          <span className="cl" />
        </div>
        <SiteFx />
        <EfeitosDeTroca />
        <HashRedirect mapa={hashes} />
        <Tracking plano={plano} textos={site.consentimento} />
        <RevisaoStaging plano={planoRevisao} />
      </body>
    </html>
  )
}
