import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { EfeitosDeTroca } from '@/components/naranja/EfeitosDeTroca'
import { HashRedirect } from '@/components/naranja/HashRedirect'
import { RevisaoStaging } from '@/components/naranja/RevisaoStaging'
import { Tracking } from '@/components/naranja/Tracking'
import { TrackingNoscript } from '@/components/naranja/TrackingNoscript'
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
  title: { default: site.marca, template: `%s · ${site.marca}` },
  applicationName: site.marca,
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={site.idioma}>
      <body>
        <TrackingNoscript plano={plano} />
        <a href="#conteudo" className="nw-pular">
          {labels.skip}
        </a>
        <div id="conteudo">{children}</div>
        <EfeitosDeTroca />
        <HashRedirect mapa={hashes} />
        <Tracking plano={plano} textos={site.consentimento} />
        <RevisaoStaging plano={planoRevisao} />
      </body>
    </html>
  )
}
