import { describe, expect, mock, test } from 'bun:test'
import { carregarProjetos, segredoConfere, SANITY_TAG } from '../lib/site/sanity-live'
import { itens } from '../lib/site/colecoes/project'

const env = { NW_SANITY_PROJECT_ID: 'abc123', NW_SANITY_TOKEN: 'tok', NW_SANITY_DATASET: 'production' }
const resposta = (result: unknown, ok = true) =>
  ({ ok, status: ok ? 200 : 500, json: async () => ({ result }) }) as Response

describe('carregarProjetos', () => {
  test('without the Sanity env it returns the items in code and does not fetch', async () => {
    const buscar = mock(async () => resposta([]))
    expect(await carregarProjetos({ env: {}, buscar })).toBe(itens)
    expect(buscar).not.toHaveBeenCalled()
  })

  test('merges the published documents, tagged for on-demand revalidation', async () => {
    const slug = itens[0].slug
    const buscar = mock(async (_url: string, _init?: RequestInit) =>
      resposta([{ _id: `colecao-project-${slug}`, titulo: 'Edited in Sanity' }]),
    )
    const r = await carregarProjetos({ env, buscar })
    expect(r[0].titulo).toBe('Edited in Sanity')
    expect(r[1]).toEqual(itens[1])
    const [url, init] = buscar.mock.calls[0]
    expect(url).toContain('https://abc123.api.sanity.io/')
    expect(url).toContain('perspective=published')
    expect((init as { next?: { tags?: string[] } }).next?.tags).toEqual([SANITY_TAG])
    expect((init?.headers as Record<string, string>).authorization).toBe('Bearer tok')
  })

  test('a failed read keeps the items in code', async () => {
    const buscar = mock(async () => resposta(null, false))
    expect(await carregarProjetos({ env, buscar, log: () => {} })).toBe(itens)
  })
})

describe('segredoConfere', () => {
  test('accepts only the configured secret', () => {
    expect(segredoConfere('s3cret', 's3cret')).toBe(true)
    expect(segredoConfere('s3cret', 'other!')).toBe(false)
    expect(segredoConfere('s3cret', null)).toBe(false)
    expect(segredoConfere(undefined, 'anything')).toBe(false)
    expect(segredoConfere('', '')).toBe(false)
  })
})
