import Script from 'next/script'
import type { PlanoRevisao } from '@/lib/naranja/revisao'

/**
 * The `naranja-review` bar's script tag (T19, ADR-045), only when the plan says so (staging with
 * the project and key): a server component, so production renders and ships nothing of it.
 * `lazyOnload` loads it after the page's `load` as an async script, so nothing of the site waits
 * for it and a failure (the API down) is silent. The bar reads its settings from this tag:
 * `data-api`, `data-project`, `data-key`, `data-locale`. `data-poll` makes it follow the client-side
 * navigation of the App Router (it only asks for the page on start and on each refresh).
 */
export function RevisaoStaging({ plano }: { plano: PlanoRevisao | null }) {
  if (!plano) return null
  return (
    <Script
      id="nw-revisao"
      src={plano.src}
      strategy="lazyOnload"
      data-api={plano.api}
      data-project={plano.projeto}
      data-key={plano.chave}
      data-locale="pt-BR"
      data-poll="15"
    />
  )
}
