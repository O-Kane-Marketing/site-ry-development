import { describe, expect, test } from 'bun:test'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  idDoItem,
  lerItens,
  mesclarItens,
  substituirItens,
  urlDoAsset,
} from '../scripts/sanity-conteudo.mjs'
import { sincronizar } from '../scripts/sanity-sync.mjs'

const ctx = { projectId: 'p1', dataset: 'production' }
const raiz = { tag: 'article', props: {} }
const item = (slug: string) => ({
  slug,
  titulo: slug,
  ordem: 0,
  rota: `/x/${slug}`,
  raiz,
  campos: { texto: 'velho', capa: { src: '/a.png', alt: 'a' }, lista: [{ t: 'um' }] },
})
const fonte = (itens: unknown[]) =>
  `import type { ItemColecao } from '@/lib/naranja/colecao'\n\nexport const itens: Item[] = ${JSON.stringify(itens, null, 2)}\n\n/** Item routes in order */\nexport const rotas = itens.map((i) => i.rota)\n`

describe('Sanity content in the build', () => {
  test('an image asset becomes the CDN url', () => {
    expect(urlDoAsset('image-abc123-800x600-png', ctx)).toBe(
      'https://cdn.sanity.io/images/p1/production/abc123-800x600.png',
    )
    expect(urlDoAsset('nw-imagem:x', ctx)).toBeNull()
  })

  test('a document updates its item and the others stay', () => {
    const doc = {
      _id: idDoItem('projetos', 'a'),
      titulo: 'Novo',
      texto: 'novo',
      capa: { _type: 'image', asset: { _ref: 'image-h-10x10-jpg' }, alt: 'nova' },
      lista: [{ _key: 'i0', t: 'dois' }],
    }
    const { itens, atualizados } = mesclarItens('projetos', [item('a'), item('b')], [doc], ctx)
    expect(atualizados).toBe(1)
    expect(itens[0].titulo).toBe('Novo')
    expect(itens[0].campos.texto).toBe('novo')
    expect(itens[0].campos.capa).toEqual({
      src: 'https://cdn.sanity.io/images/p1/production/h-10x10.jpg',
      alt: 'nova',
    })
    expect(itens[0].campos.lista).toEqual([{ t: 'dois' }])
    expect(itens[0].rota).toBe('/x/a')
    expect(itens[1]).toEqual(item('b'))
  })

  test('an image left empty in code (cover: null) is filled from the Studio once uploaded', () => {
    const semCapa = { ...item('a'), campos: { ...item('a').campos, capa: null } }
    const doc = { _id: idDoItem('projetos', 'a'), capa: { _type: 'image', asset: { _ref: 'image-h-10x10-jpg' }, alt: '' } }
    expect(mesclarItens('projetos', [semCapa], [doc], ctx).itens[0].campos.capa).toEqual({
      src: 'https://cdn.sanity.io/images/p1/production/h-10x10.jpg',
      alt: '',
    })
    expect(mesclarItens('projetos', [semCapa], [{ _id: idDoItem('projetos', 'a') }], ctx).itens[0].campos.capa).toBeNull()
  })

  test('the module source round-trips', () => {
    const f = fonte([item('a')])
    expect(lerItens(f)).toEqual([item('a')])
    const nova = substituirItens(f, [item('b')]) as string
    expect(lerItens(nova)).toEqual([item('b')])
    expect(nova).toContain('export const rotas')
    expect(substituirItens('export const x = 1', [])).toBeNull()
  })

  test('sincronizar rewrites the module and fails on a Sanity error', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'nw-sync-'))
    mkdirSync(join(dir, 'lib/site/colecoes'), { recursive: true })
    const arq = join(dir, 'lib/site/colecoes/projetos.ts')
    writeFileSync(arq, fonte([item('a')]))
    const buscar = (async () =>
      Response.json({
        result: [{ _id: idDoItem('projetos', 'a'), _type: 'projetos', texto: 'do sanity' }],
      })) as unknown as typeof fetch
    const rel = await sincronizar({ projectId: 'p1', token: 't', dir, buscar })
    expect(rel).toEqual([{ colecao: 'projetos', estado: 'ok', atualizados: 1 }])
    expect(lerItens(readFileSync(arq, 'utf8'))?.[0].campos.texto).toBe('do sanity')
    const falha = (async () => new Response('no', { status: 401 })) as unknown as typeof fetch
    await expect(sincronizar({ projectId: 'p1', token: 't', dir, buscar: falha })).rejects.toThrow('401')
  })
})
