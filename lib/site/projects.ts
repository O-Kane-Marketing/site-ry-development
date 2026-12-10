/**
 * Where the projects appear outside their own page, in the HTML's order. Names, photos and
 * descriptions come from each project (`lib/site/colecoes/project.ts`, edited in Sanity); only
 * which projects each list shows, and the gallery's card size, live here.
 */
import { type ItemProject, itens } from '@/lib/site/colecoes/project'

const bySlug = new Map(itens.map((i) => [i.slug, i]))

function project(slug: string): ItemProject {
  const p = bySlug.get(slug)
  if (!p) throw new Error(`project "${slug}" is not in lib/site/colecoes/project.ts`)
  return p
}

/** "New homes, now releasing" (home and portfolio). */
export const releases = [
  '127-congress-street',
  '14-16-oakland-ave',
  '361-central-ave',
  'project-04',
  'project-05',
  'project-06',
].map(project)

/** "Every home we've built" (portfolio); `small` is the HTML's `fig2 sm` card. */
export const portfolioGallery = (
  [
    ['81-hutton-street', false],
    ['127-congress-street', false],
    ['the-baxter', true],
    ['84-manhattan-avenue', true],
    ['47-hancock-avenue', false],
    ['17-duncan-avenue', false],
    ['project-07', true],
    ['project-08', true],
    ['project-09', false],
    ['project-10', false],
    ['project-11', true],
    ['project-12', true],
    ['project-13', false],
    ['project-14', false],
    ['project-15', true],
  ] as const
).map(([slug, small]) => ({ project: project(slug), small }))

/** The photo a list shows for a project: its list photo, else its portfolio photo, else its cover. */
export const listPhoto = (p: ItemProject) => p.campos.list_photo ?? p.campos.portfolio_photo ?? p.campos.cover
export const galleryPhoto = (p: ItemProject) => p.campos.portfolio_photo ?? p.campos.list_photo ?? p.campos.cover
