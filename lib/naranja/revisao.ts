import type { Env } from './ambiente'

/**
 * The review bar of the staging site (T19, ADR-045 items 11 and 14): the `naranja-review` script
 * the API serves, with the API base, the project (the id of the site's review row) and the site's
 * key. It exists only in staging: `NEXT_PUBLIC_SITE_ENV` exactly `staging` and the three variables
 * present and valid. Production, the general preview and the ruler's builds (no such variables) get
 * no tag, no key and no request.
 *
 * Pure: callers pass the env object (see `env.ts` for the literal reads Next.js inlines).
 */
export type PlanoRevisao = {
  /** The script the API serves (`<API>/revisao/toolbar.js`). */
  src: string
  /** `data-api`: the base of the package's routes (`<API>/revisao`). */
  api: string
  /** `data-project`: the id of the site's review row. */
  projeto: string
  /** `data-key`: the key of this site (`nwk_…`). */
  chave: string
}

const CHAVE = /^nwk_[A-Za-z0-9_-]{22}$/
const PROJETO = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/** `https://host[:port]` (http only for a developer machine), or null. */
function origemDaApi(valor: string | undefined): string | null {
  if (!valor) return null
  try {
    const url = new URL(valor.trim())
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1'
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) return null
    if (url.username || url.password || (url.pathname !== '/' && url.pathname !== '')) return null
    return url.origin
  } catch {
    return null
  }
}

export function planoDeRevisao(env: Env): PlanoRevisao | null {
  if (env.NEXT_PUBLIC_SITE_ENV !== 'staging') return null
  const chave = env.NEXT_PUBLIC_NW_REVISAO_CHAVE?.trim()
  if (!chave || !CHAVE.test(chave)) return null
  const projeto = env.NEXT_PUBLIC_NW_REVISAO_PROJETO?.trim()
  if (!projeto || !PROJETO.test(projeto)) return null
  const api = origemDaApi(env.NEXT_PUBLIC_NW_REVISAO_URL)
  if (!api) return null
  return { src: `${api}/revisao/toolbar.js`, api: `${api}/revisao`, projeto, chave }
}
