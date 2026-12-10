/** Share image of each project (COLECOES, ADR-033). */
import { paramsDosItens } from '@/lib/naranja/colecao'
import { ogDaRota } from '@/lib/naranja/og'
import { site } from '@/lib/site/config'
import { itens } from '@/lib/site/colecoes/project'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = site.marca

export function generateStaticParams() {
  return paramsDosItens(itens)
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return ogDaRota(`/project/${slug}`)()
}
