/*
 * Sanity content as collection items (T15, ADR-033). Plain ESM with no dependencies: it runs in
 * `prebuild` on any Node the host gives the build, and the tests import it too. It is the inverse
 * of `colecoesParaSanity` in the esteira: a document goes back to the `campos` of its item.
 *
 * Only items that exist in code are updated (the route, root and order come from the code; a new
 * item needs the esteira). A document that is missing keeps the item as it is in code.
 */

/** Prefix of the Sanity documents of the collections: `colecao-<colecao>-<slug>`. */
export const idDoItem = (colecao, slug) =>
  `colecao-${colecao}-${slug}`.replace(/[^A-Za-z0-9_-]+/g, '-')

/** Document type of a collection (`casesDeSucesso`); the same rule as the esteira's. */
export const tipoDaColecao = (colecao) =>
  colecao
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((p, i) => (i === 0 ? p.charAt(0).toLowerCase() : p.charAt(0).toUpperCase()) + p.slice(1))
    .join('')

/** `image-<hash>-<WxH>-<ext>` as the CDN URL of the file. */
export function urlDoAsset(ref, { projectId, dataset }) {
  const m = /^image-([A-Za-z0-9]+)-(\d+x\d+)-([a-z0-9]+)$/.exec(ref ?? '')
  if (!m) return null
  return `https://cdn.sanity.io/images/${projectId}/${dataset}/${m[1]}-${m[2]}.${m[3]}`
}

function valor(v, ctx) {
  if (typeof v === 'string') return v
  if (v && typeof v === 'object' && v._type === 'image') {
    const src = urlDoAsset(v.asset?._ref, ctx)
    if (!src) return null
    return { src, alt: v.alt ?? '', ...(v.estilo ? { estilo: v.estilo } : {}) }
  }
  if (v && typeof v === 'object' && 'src' in v) return v
  if (v && typeof v === 'object' && 'href' in v) return { href: v.href, texto: v.texto ?? '' }
  return null
}

const FIXOS = new Set(['_id', '_type', '_rev', '_createdAt', '_updatedAt', 'slug', 'titulo', 'ordem', 'rota'])

/** The `campos` of an item from its document: the fields the item has in code, by name. */
export function camposDoDocumento(doc, camposDoCodigo, ctx) {
  const campos = {}
  for (const nome of Object.keys(camposDoCodigo)) {
    if (FIXOS.has(nome) || !(nome in doc)) continue
    const v = doc[nome]
    if (Array.isArray(v)) {
      campos[nome] = v.map((registro) => {
        const r = {}
        for (const [k, x] of Object.entries(registro)) {
          if (k === '_key') continue
          const c = valor(x, ctx)
          if (c !== null) r[k] = c
        }
        return r
      })
      continue
    }
    const c = valor(v, ctx)
    if (c !== null) campos[nome] = c
  }
  return campos
}

/** Items of the code with the content of the documents that exist; `atualizados` counts them. */
export function mesclarItens(colecao, itens, documentos, ctx) {
  const porId = new Map(documentos.map((d) => [d._id, d]))
  let atualizados = 0
  const resultado = itens.map((item) => {
    const doc = porId.get(idDoItem(colecao, item.slug))
    if (!doc) return item
    atualizados += 1
    return {
      ...item,
      titulo: doc.titulo ?? item.titulo,
      campos: { ...item.campos, ...camposDoDocumento(doc, item.campos, ctx) },
    }
  })
  return { itens: resultado, atualizados }
}

const INICIO = 'export const itens: '
const FIM = '\n\n/** Item routes'

/** Source of a collection module with its `itens` replaced; null if the module has another shape. */
export function substituirItens(fonte, itens) {
  const a = fonte.indexOf(INICIO)
  const b = fonte.indexOf(FIM)
  if (a < 0 || b < a) return null
  const igual = fonte.indexOf(' = ', a)
  if (igual < 0 || igual > b) return null
  return `${fonte.slice(0, igual + 3)}${JSON.stringify(itens, null, 2)}${fonte.slice(b)}`
}

/** Items of the module source, read back from the JSON the template writes. */
export function lerItens(fonte) {
  const a = fonte.indexOf(INICIO)
  const b = fonte.indexOf(FIM)
  if (a < 0 || b < a) return null
  const igual = fonte.indexOf(' = ', a)
  try {
    return JSON.parse(fonte.slice(igual + 3, b))
  } catch {
    return null
  }
}
