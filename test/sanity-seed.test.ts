import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { mesclarItens } from '../scripts/sanity-conteudo.mjs'
import { itemsToDocuments, localImages, seed } from '../scripts/sanity-seed.mjs'

const ctx = { projectId: 'p1', dataset: 'production' }
const item = {
  slug: 'the-baxter',
  titulo: 'The Baxter',
  ordem: 0,
  rota: '/project/the-baxter',
  raiz: { tag: 'div', props: {} },
  campos: {
    description: 'Seven homes',
    cover: { src: '/assets/img/home-1.jpg', alt: '' },
    remote: { src: 'https://example.com/x.jpg', alt: 'x' },
    site_link: { href: '#', texto: 'Visit' },
    gallery: [{ image: { src: '/assets/img/home-2.jpg', alt: '' } }, { image: { src: '/assets/img/home-1.jpg', alt: '' } }],
  },
}
const assets = new Map([
  ['/assets/img/home-1.jpg', 'image-aaa-10x10-jpg'],
  ['/assets/img/home-2.jpg', 'image-bbb-20x20-jpg'],
])
const fonte = (itens: unknown[]) =>
  `export const itens: Item[] = ${JSON.stringify(itens, null, 2)}\n\n/** Item routes in order */\nexport const rotas = []\n`

describe('Sanity seed', () => {
  test('lists each local image once and skips remote ones', () => {
    expect(localImages([item])).toEqual(['/assets/img/home-1.jpg', '/assets/img/home-2.jpg'])
  })

  test('a seeded document reads back as the same item, with the images on the CDN', () => {
    const [doc] = itemsToDocuments('project', [item], assets)
    expect(doc._id).toBe('colecao-project-the-baxter')
    expect(doc._type).toBe('project')
    expect(doc.slug).toEqual({ _type: 'slug', current: 'the-baxter' })
    const { itens } = mesclarItens('project', [item], [doc], ctx)
    expect(itens[0]).toEqual({
      ...item,
      campos: {
        ...item.campos,
        cover: { src: 'https://cdn.sanity.io/images/p1/production/aaa-10x10.jpg', alt: '' },
        gallery: [
          { image: { src: 'https://cdn.sanity.io/images/p1/production/bbb-20x20.jpg', alt: '' } },
          { image: { src: 'https://cdn.sanity.io/images/p1/production/aaa-10x10.jpg', alt: '' } },
        ],
      },
    })
  })

  test('never overwrites a document unless asked to', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'nw-seed-'))
    mkdirSync(join(dir, 'lib/site/colecoes'), { recursive: true })
    mkdirSync(join(dir, 'public/assets/img'), { recursive: true })
    writeFileSync(join(dir, 'lib/site/colecoes/project.ts'), fonte([item]))
    writeFileSync(join(dir, 'public/assets/img/home-1.jpg'), 'a')
    writeFileSync(join(dir, 'public/assets/img/home-2.jpg'), 'b')
    const calls: { url: string; body: unknown }[] = []
    const request = (async (url: string, init: RequestInit) => {
      calls.push({ url, body: init.body })
      if (url.includes('/assets/images/')) {
        return Response.json({ document: { _id: `image-${calls.length}-1x1-jpg` } })
      }
      return Response.json({ results: [] })
    }) as unknown as typeof fetch
    const report = await seed({ projectId: 'p1', token: 't', dir, request })
    expect(report).toEqual([{ collection: 'project', documents: 1, images: 2, op: 'createIfNotExists' }])
    const mutation = JSON.parse(calls.at(-1)?.body as string).mutations[0]
    expect(Object.keys(mutation)).toEqual(['createIfNotExists'])
    await seed({ projectId: 'p1', token: 't', dir, request, replace: true })
    expect(Object.keys(JSON.parse(calls.at(-1)?.body as string).mutations[0])).toEqual(['createOrReplace'])
  })
})

test('a field left empty in code is not written to the document', () => {
  const [doc] = itemsToDocuments(
    'project',
    [{ slug: 'a', titulo: 'A', ordem: 0, rota: '/project/a', raiz: { tag: 'div', props: {} }, campos: { cover: null, overview_text: 'x' } }],
    new Map(),
  )
  expect('cover' in doc).toBe(false)
  expect(doc.overview_text).toBe('x')
})
