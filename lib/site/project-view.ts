/** How the project template reads an item: hero lines, hero label and gallery images. */
import type { Imagem, Link } from '@/lib/naranja/colecao'

type HeroItem = {
  titulo: string
  campos: { hero_title?: string; subtitle?: string; location: { text?: string }[] }
}

const lines = (text: string | undefined) =>
  (text ?? '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

/** Location words with text (a Studio row left empty has none). */
export function locationRows(location: { text?: string }[]): string[] {
  return location.flatMap((l) => {
    const text = l.text?.trim()
    return text ? [text] : []
  })
}

/** The hero title as the HTML breaks it (`hero_title`, one row per line), else title + subtitle. */
export function heroLines(item: HeroItem): string[] {
  const rows = lines(item.campos.hero_title)
  if (rows.length) return rows
  return [item.titulo, ...lines(item.campos.subtitle)]
}

/** The h1 label: "Title, Neighborhood, City" with hero_title, "Title, Subtitle" otherwise. */
export function heroLabel(item: HeroItem): string {
  if (lines(item.campos.hero_title).length) {
    const place = locationRows(item.campos.location).join(' ')
    return place ? `${item.titulo}, ${place}` : item.titulo
  }
  return [item.titulo, lines(item.campos.subtitle).join(' ')].filter(Boolean).join(', ')
}

/** Gallery images that exist (a Studio row without an upload has none). */
export function galleryImages(gallery: { image?: Imagem }[]): Imagem[] {
  return gallery.flatMap((g) => (g.image?.src ? [g.image] : []))
}

type MoreCard = { photo?: Imagem; link?: Link; category: string }

/** "More from the portfolio" cards that have both a photo and a link. */
export function moreCards(more: MoreCard[]): (MoreCard & { photo: Imagem; link: Link })[] {
  return more.filter((m): m is MoreCard & { photo: Imagem; link: Link } => Boolean(m.photo?.src && m.link?.href))
}
