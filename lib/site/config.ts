/**
 * Site data the pipeline fills (PORT/CONTENT/SITE_SETUP): brand, pages, collections, colors and
 * consent texts. Routes here feed metadata, Open Graph images and the production sitemap, so every
 * page and collection item of the Mapa do site must be listed.
 */
import type { TextosConsentimento } from '@/components/naranja/Tracking'
import type { RotasSite } from '@/lib/naranja/seo'

export type ConfigSite = RotasSite & {
  idioma: string
  /** Logo path under public/ (PNG or SVG) for icons and OG images; null → monogram. */
  logo: string | null
  /** Share image under public/ (1200×630 cut chosen by the pipeline); null → brand colors. */
  og: string | null
  cores: { fundo: string; texto: string; destaque: string }
  consentimento: TextosConsentimento
}

export const site: ConfigSite = {
  marca: 'Ry Development',
  descricao:
    'Ry Development builds homes that look like nothing else on the block and hold up to real life. Jersey City, NJ.',
  idioma: 'en',
  logo: null,
  og: null,
  cores: { fundo: '#151311', texto: '#f6f1ea', destaque: '#ff6a13' },
  paginas: [
    {
      rota: '/',
      titulo: 'Ry Development — Home',
      descricao:
        'Ry Development builds homes that look like nothing else on the block and hold up to real life. Jersey City, NJ.',
    },
    {
      rota: '/buyers',
      titulo: 'Ry Development — Buyers',
      descricao:
        'How Ry Development finds, designs, builds and hands over homes in Jersey City, and how buying with us works.',
    },
    {
      rota: '/contact',
      titulo: 'Ry Development — Contact',
      descricao:
        'Contact Ry Development: message the team about buying a home, investing or working with us. Office at 15 Central Ave, Suite 202, Jersey City, NJ.',
    },
    {
      rota: '/portfolio',
      titulo: 'Ry Development — Portfolio',
      descricao:
        'The Ry Development portfolio: the projects we have delivered in Jersey City and where we are heading next.',
    },
    {
      rota: '/project',
      titulo: 'Ry Development — The Baxter, 47 Hancock Avenue',
      descricao:
        'The Baxter at 47 Hancock Avenue: seven condominiums in The Heights, Jersey City, each customised for its buyer during construction.',
    },
    {
      rota: '/investors',
      titulo: 'Ry Development — Investors',
      descricao:
        'How investing with Ry Development works: straight numbers, monthly reports and an investor portal.',
    },
  ],
  colecoes: [],
  consentimento: {
    texto:
      'Usamos cookies para entender como o site é usado e melhorar nossas campanhas. Você pode aceitar ou recusar os cookies não essenciais quando quiser.',
    aceitar: 'Aceitar',
    recusar: 'Recusar',
  },
}
