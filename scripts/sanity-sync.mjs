/*
 * `prebuild`: brings the content edited in Sanity into the build (T15). With `NW_SANITY_PROJECT_ID`
 * and `NW_SANITY_TOKEN` (a Viewer token), every `lib/site/colecoes/<id>.ts` gets the content of its
 * documents in the `production` dataset (`NW_SANITY_DATASET` to change it). Without them it does
 * nothing and the site keeps the content that is in code. A failed read stops the build: a site
 * published with old content by accident is worse than a build that fails and can be repeated.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lerItens, mesclarItens, substituirItens, tipoDaColecao } from './sanity-conteudo.mjs'

const API = '2025-02-19'

export async function sincronizar({ projectId, token, dataset = 'production', dir, buscar = fetch }) {
  const pasta = join(dir, 'lib/site/colecoes')
  let arquivos = []
  try {
    arquivos = readdirSync(pasta).filter((f) => f.endsWith('.ts'))
  } catch {
    return []
  }
  const relatorio = []
  for (const arquivo of arquivos) {
    const colecao = arquivo.replace(/\.ts$/, '')
    const caminho = join(pasta, arquivo)
    const fonte = readFileSync(caminho, 'utf8')
    const itens = lerItens(fonte)
    if (!itens) {
      relatorio.push({ colecao, estado: 'formato_desconhecido' })
      continue
    }
    const query = encodeURIComponent('*[_type == $tipo]')
    const tipo = encodeURIComponent(JSON.stringify(tipoDaColecao(colecao)))
    const url = `https://${projectId}.apicdn.sanity.io/v${API}/data/query/${dataset}?query=${query}&$tipo=${tipo}&perspective=published`
    const r = await buscar(url, { headers: { authorization: `Bearer ${token}` } })
    if (!r.ok) throw new Error(`Sanity respondeu ${r.status} ao ler "${colecao}"`)
    const { result } = await r.json()
    const { itens: novos, atualizados } = mesclarItens(colecao, itens, result ?? [], { projectId, dataset })
    const nova = substituirItens(fonte, novos)
    if (nova && nova !== fonte) writeFileSync(caminho, nova)
    relatorio.push({ colecao, estado: 'ok', atualizados })
  }
  return relatorio
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const projectId = process.env.NW_SANITY_PROJECT_ID
  const token = process.env.NW_SANITY_TOKEN
  if (!projectId || !token) {
    console.log('sanity-sync: sem NW_SANITY_PROJECT_ID/NW_SANITY_TOKEN, o conteúdo vem do código')
  } else {
    const dir = join(fileURLToPath(import.meta.url), '../..')
    const relatorio = await sincronizar({
      projectId,
      token,
      dataset: process.env.NW_SANITY_DATASET || 'production',
      dir,
    })
    for (const l of relatorio) console.log(`sanity-sync: ${l.colecao} ${l.estado} ${l.atualizados ?? ''}`)
  }
}
