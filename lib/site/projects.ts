/**
 * Where the projects appear outside their own page, in the HTML's order. Names, photos and
 * descriptions come from each project (`lib/site/colecoes/project.ts`, edited in Sanity); only
 * which projects each list shows, and the gallery's card size, live here.
 */
import type { Imagem } from '@/lib/naranja/colecao'
import type { ItemProject } from '@/lib/site/colecoes/project'
import { carregarProjetos } from '@/lib/site/sanity-live'

/** The lists, filled with the projects as they are now (live from Sanity, else from code). */
export async function projectLists() {
  return listsOf(await carregarProjetos())
}

export function listsOf(itens: readonly ItemProject[]) {
  const bySlug = new Map(itens.map((i) => [i.slug, i]))
  const project = (slug: string): ItemProject => {
    const p = bySlug.get(slug)
    if (!p) throw new Error(`project "${slug}" is not in lib/site/colecoes/project.ts`)
    return p
  }
  return { releases: releaseSlugs.map(project), portfolioGallery: gallerySlugs.map(([slug, small]) => ({ project: project(slug), small })) }
}

/** "New homes, now releasing" (home and portfolio). */
const releaseSlugs = ['127-congress-street', '14-16-oakland-avenue', '361-central-avenue']

/** "Every home we've built" (portfolio); `small` is the HTML's `fig2 sm` card. */
const gallerySlugs = [
  ['127-congress-street', false],
  ['14-16-oakland-avenue', false],
  ['361-central-avenue', false],
] as const

const NO_PHOTO: Imagem = { src: '', alt: '' }

/** The photo a list shows for a project: its list photo, else its portfolio photo, else its cover. */
export const listPhoto = (p: ItemProject): Imagem =>
  p.campos.list_photo ?? p.campos.portfolio_photo ?? p.campos.cover ?? NO_PHOTO
export const galleryPhoto = (p: ItemProject): Imagem =>
  p.campos.portfolio_photo ?? p.campos.list_photo ?? p.campos.cover ?? NO_PHOTO
