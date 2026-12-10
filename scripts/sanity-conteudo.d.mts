// Types of the plain ESM helpers in sanity-conteudo.mjs (used by the build script, the tests and
// the live reads in lib/site/sanity-live.ts).
type Item = { slug: string; titulo: string; campos: Record<string, unknown> }
type Contexto = { projectId: string; dataset: string }

export function idDoItem(colecao: string, slug: string): string
export function tipoDaColecao(colecao: string): string
export function urlDoAsset(ref: string | undefined, ctx: Contexto): string | null
export function camposDoDocumento(
  doc: Record<string, unknown>,
  camposDoCodigo: Record<string, unknown>,
  ctx: Contexto,
): Record<string, unknown>
export function mesclarItens<T extends Item>(
  colecao: string,
  itens: readonly T[],
  documentos: unknown[],
  ctx: Contexto,
): { itens: T[]; atualizados: number }
export function substituirItens(fonte: string, itens: unknown[]): string | null
export function lerItens(fonte: string): unknown[] | null
