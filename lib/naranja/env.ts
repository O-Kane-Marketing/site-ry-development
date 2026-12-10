import type { Env } from './ambiente'

/**
 * Literal `process.env.NEXT_PUBLIC_*` reads: Next.js only inlines public variables written this
 * way, so the pure modules receive this object instead of `process.env`.
 */
export function envPublico(): Env {
  return {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SITE_ENV: process.env.NEXT_PUBLIC_SITE_ENV,
    NEXT_PUBLIC_GTM_ID: process.env.NEXT_PUBLIC_GTM_ID,
    NEXT_PUBLIC_GA4_ID: process.env.NEXT_PUBLIC_GA4_ID,
    NEXT_PUBLIC_META_PIXEL_ID: process.env.NEXT_PUBLIC_META_PIXEL_ID,
    NEXT_PUBLIC_CONSENT_MODE: process.env.NEXT_PUBLIC_CONSENT_MODE,
    // Review bar (T19, ADR-045): staging only, set by the Vercel connector.
    NEXT_PUBLIC_NW_REVISAO_URL: process.env.NEXT_PUBLIC_NW_REVISAO_URL,
    NEXT_PUBLIC_NW_REVISAO_PROJETO: process.env.NEXT_PUBLIC_NW_REVISAO_PROJETO,
    NEXT_PUBLIC_NW_REVISAO_CHAVE: process.env.NEXT_PUBLIC_NW_REVISAO_CHAVE,
  }
}
