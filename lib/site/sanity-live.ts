/**
 * Live Sanity content for the projects. The pages read the published documents at request time
 * through Next's data cache, tagged `sanity`; the Sanity webhook calls `/api/revalidate`, which
 * expires the tag, so an edit shows on the next visit without a new build. Without the Sanity env,
 * or when Sanity fails, the pages keep the items in code (the same ones `prebuild` wrote).
 */
import { timingSafeEqual } from 'node:crypto'
import { type ItemProject, itens } from '@/lib/site/colecoes/project'
import { mesclarItens, tipoDaColecao } from '@/scripts/sanity-conteudo.mjs'

export const SANITY_TAG = 'sanity'
const API = '2025-02-19'

type Env = Record<string, string | undefined>
type Buscar = (url: string, init?: RequestInit & { next?: { tags?: string[] } }) => Promise<Response>

export async function carregarProjetos({
  env = process.env,
  buscar = fetch as Buscar,
  log = (linha: string) => console.error(linha),
}: { env?: Env; buscar?: Buscar; log?: (linha: string) => void } = {}): Promise<ItemProject[]> {
  const projectId = env.NW_SANITY_PROJECT_ID
  const token = env.NW_SANITY_TOKEN
  if (!projectId || !token) return itens
  const dataset = env.NW_SANITY_DATASET || 'production'
  const query = encodeURIComponent('*[_type == $tipo]')
  const tipo = encodeURIComponent(JSON.stringify(tipoDaColecao('project')))
  const url = `https://${projectId}.api.sanity.io/v${API}/data/query/${dataset}?query=${query}&$tipo=${tipo}&perspective=published`
  try {
    const r = await buscar(url, {
      headers: { authorization: `Bearer ${token}` },
      cache: 'force-cache',
      next: { tags: [SANITY_TAG] },
    })
    if (!r.ok) throw new Error(`status ${r.status}`)
    const { result } = (await r.json()) as { result?: unknown[] }
    return mesclarItens('project', itens, result ?? [], { projectId, dataset }).itens as ItemProject[]
  } catch (e) {
    log(JSON.stringify({ evento: 'sanity.leitura_falhou', erro: String(e) }))
    return itens
  }
}

/** The webhook's secret matches the configured one (constant time; an empty secret never matches). */
export function segredoConfere(configurado: string | undefined, recebido: string | null): boolean {
  if (!configurado || !recebido) return false
  const a = Buffer.from(configurado)
  const b = Buffer.from(recebido)
  return a.length === b.length && timingSafeEqual(a, b)
}
