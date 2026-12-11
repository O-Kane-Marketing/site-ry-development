export type ItemLightbox = { src: string; alt: string }

/**
 * The images a Lightbox group shows: one item per distinct source, in first-seen order. A looping
 * carousel renders each slide several times; without this, previous/next would step through copies
 * of the same picture and only the counter would move. `indice` is the item of the clicked trigger.
 */
export function itensUnicos(
  lista: ItemLightbox[],
  clicado: number,
): { itens: ItemLightbox[]; indice: number } {
  const itens: ItemLightbox[] = []
  const posicao = new Map<string, number>()
  let indice = 0
  lista.forEach((item, i) => {
    let p = item.src ? posicao.get(item.src) : undefined
    if (p === undefined) {
      p = itens.push({ ...item }) - 1
      if (item.src) posicao.set(item.src, p)
    } else if (!itens[p]?.alt && item.alt) itens[p] = { ...item }
    if (i === clicado) indice = p
  })
  return { itens, indice }
}

/** The closing fade, before the dialog leaves the page (`.lbx` transition in app/ry/inner.css). */
export const FADE_MS = 450

/** The image shown and its neighbours are in the dialog: a change cross-fades, already loaded. */
export const isNear = (i: number, current: number, total: number): boolean =>
  [0, 1, total - 1].includes((i - current + total) % total)
