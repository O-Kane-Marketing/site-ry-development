/*
 * Seeds the Sanity project with the collections that are in code (`lib/site/colecoes/<id>.ts`):
 * one document per item, with the shape `sanity-sync` reads back (the same as the esteira's
 * `colecoesParaSanity`), and every site image uploaded as a Sanity asset.
 *
 * Idempotent: an image is uploaded by its bytes (Sanity keeps one asset per file), and a document
 * that already exists is left as it is, so a second run never overwrites what the client edited
 * in the Studio. `--replace` rewrites every document from code (only for a fresh dataset).
 *
 *   NW_SANITY_PROJECT_ID=… NW_SANITY_EDITOR_TOKEN=… node scripts/sanity-seed.mjs [--replace]
 *
 * The token needs the Editor role; it is never printed. `NW_SANITY_DATASET` defaults to production.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { idDoItem, lerItens, tipoDaColecao } from './sanity-conteudo.mjs'

const API = '2025-02-19'
const FIXED = new Set(['slug', 'titulo', 'ordem', 'rota'])
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml' }

const isImage = (v) => v !== null && typeof v === 'object' && typeof v.src === 'string'
/** A site file (`/assets/…`) is uploaded; a remote URL stays as `{ src, alt }`. */
const isLocal = (src) => src.startsWith('/') && !src.startsWith('//')

/** Every local image src of the items, once each. */
export function localImages(items) {
  const found = new Set()
  const visit = (v) => {
    if (Array.isArray(v)) return v.forEach(visit)
    if (isImage(v)) {
      if (isLocal(v.src)) found.add(v.src)
      return
    }
    if (v && typeof v === 'object') Object.values(v).forEach(visit)
  }
  for (const item of items) visit(item.campos)
  return [...found]
}

function toValue(v, assets) {
  if (typeof v === 'string') return v
  if (isImage(v)) {
    const ref = assets.get(v.src)
    if (!ref) return { src: v.src, alt: v.alt ?? '', ...(v.estilo ? { estilo: v.estilo } : {}) }
    return {
      _type: 'image',
      asset: { _type: 'reference', _ref: ref },
      alt: v.alt ?? '',
      ...(v.estilo ? { estilo: v.estilo } : {}),
    }
  }
  if (v && typeof v === 'object' && 'href' in v) return { href: v.href, texto: v.texto ?? '' }
  return v
}

/** The Sanity document of each item; `assets` maps a site image src to its asset id. */
export function itemsToDocuments(collection, items, assets) {
  return items.map((item) => {
    const fields = {}
    for (const [name, v] of Object.entries(item.campos)) {
      // A field left empty in code (e.g. `cover: null`) stays unset: the client fills it in the Studio.
      if (FIXED.has(name) || v === null) continue
      fields[name] = Array.isArray(v)
        ? v.map((record, i) => ({
            _key: `i${i}`,
            ...Object.fromEntries(Object.entries(record).map(([k, x]) => [k, toValue(x, assets)])),
          }))
        : toValue(v, assets)
    }
    return {
      ...fields,
      _id: idDoItem(collection, item.slug),
      _type: tipoDaColecao(collection),
      slug: { _type: 'slug', current: item.slug },
      titulo: item.titulo,
      ordem: item.ordem,
      rota: item.rota,
    }
  })
}

/** Reads the collections, uploads their images and writes the documents. */
export async function seed({ projectId, token, dataset = 'production', dir, replace = false, request = fetch }) {
  const base = `https://${projectId}.api.sanity.io/v${API}`
  const auth = { authorization: `Bearer ${token}` }
  const folder = join(dir, 'lib/site/colecoes')
  const report = []
  for (const file of readdirSync(folder).filter((f) => f.endsWith('.ts'))) {
    const collection = file.replace(/\.ts$/, '')
    const items = lerItens(readFileSync(join(folder, file), 'utf8'))
    if (!items) throw new Error(`${file}: unknown module shape`)
    const assets = new Map()
    for (const src of localImages(items)) {
      const bytes = readFileSync(join(dir, 'public', src))
      const type = MIME[extname(src).toLowerCase()] ?? 'application/octet-stream'
      const name = encodeURIComponent(src.split('/').pop())
      const r = await request(`${base}/assets/images/${dataset}?filename=${name}`, {
        method: 'POST',
        headers: { ...auth, 'content-type': type },
        body: bytes,
      })
      if (!r.ok) throw new Error(`Sanity answered ${r.status} uploading ${src}`)
      const { document } = await r.json()
      assets.set(src, document._id)
    }
    const documents = itemsToDocuments(collection, items, assets)
    const op = replace ? 'createOrReplace' : 'createIfNotExists'
    const r = await request(`${base}/data/mutate/${dataset}?visibility=sync`, {
      method: 'POST',
      headers: { ...auth, 'content-type': 'application/json' },
      body: JSON.stringify({ mutations: documents.map((d) => ({ [op]: d })) }),
    })
    if (!r.ok) throw new Error(`Sanity answered ${r.status} writing "${collection}": ${await r.text()}`)
    report.push({ collection, documents: documents.length, images: assets.size, op })
  }
  return report
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const projectId = process.env.NW_SANITY_PROJECT_ID
  const token = process.env.NW_SANITY_EDITOR_TOKEN
  if (!projectId || !token) {
    console.error('sanity-seed: set NW_SANITY_PROJECT_ID and NW_SANITY_EDITOR_TOKEN (Editor role)')
    process.exit(1)
  }
  const report = await seed({
    projectId,
    token,
    dataset: process.env.NW_SANITY_DATASET || 'production',
    dir: join(fileURLToPath(import.meta.url), '../..'),
    replace: process.argv.includes('--replace'),
  })
  for (const l of report) console.log(`sanity-seed: ${l.collection} ${l.documents} documents (${l.op}), ${l.images} images`)
}
