import type { Metadata } from 'next'
import { site } from '@/lib/site/config'
import { lerAmbiente } from './ambiente'
import { envPublico } from './env'
import { metadataDaPagina } from './seo'

export const ambiente = lerAmbiente(envPublico())

/**
 * Page metadata for `generateMetadata`/`metadata` exports: `export const metadata = metadataPara('/sobre')`.
 * Every page shares the client's share image (`site.og`), on Open Graph and on X.
 */
export function metadataPara(rota: string): Metadata {
  const base = metadataDaPagina(ambiente, site, rota)
  if (!site.og) return base
  const imagem = { url: site.og, width: 1200, height: 630, alt: site.ogAlt }
  return {
    ...base,
    openGraph: { ...base.openGraph, images: [imagem] },
    twitter: {
      card: 'summary_large_image',
      title: base.openGraph.title,
      ...(base.description ? { description: base.description } : {}),
      images: [site.og],
    },
  }
}
