'use client'

/**
 * Lightbox — pattern `lightbox`.
 * Activation: an image gallery or carousel the HTML shows without enlargement
 * (gap `carrossel_sem_lightbox`). Wrap the group in <LightboxGroup> and mark each image (or link)
 * with `data-lightbox` (optional `data-lightbox-src` for the large version). Opens a modal dialog
 * with the group's images, one per distinct source (the copies a looping carousel renders are one
 * image): Esc closes, ←/→ navigate, focus is trapped and returns to the trigger, swipe on touch.
 * Clicks swallowed by a DragRail drag never open it. Opening and closing fade and the images
 * cross-fade; with reduced motion every change is instant.
 */
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { labels } from '@/lib/naranja/labels'
import { FADE_MS, type ItemLightbox as Item, isNear, itensUnicos } from '@/lib/naranja/lightbox'
import { prefereMenosMovimento } from './movimento'

function itensDo(grupo: HTMLElement): { itens: Item[]; gatilhos: HTMLElement[] } {
  const gatilhos = [...grupo.querySelectorAll<HTMLElement>('[data-lightbox]')]
  const itens = gatilhos.map((el) => {
    const img = el instanceof HTMLImageElement ? el : el.querySelector('img')
    const src =
      el.dataset.lightboxSrc ||
      (el instanceof HTMLAnchorElement ? el.href : '') ||
      img?.currentSrc ||
      img?.src ||
      ''
    return { src, alt: img?.alt || el.getAttribute('aria-label') || '' }
  })
  return { itens, gatilhos }
}

/**
 * The trigger a click is for. A carousel that drags with pointer capture on its box gets the click
 * retargeted to the box: then the trigger is the one under the pointer, but only when that element
 * sits inside the click target (a button over a slide keeps its own click).
 */
function clickTrigger(e: ReactMouseEvent): HTMLElement | null {
  const target = e.target as HTMLElement
  const direct = target.closest<HTMLElement>('[data-lightbox]')
  if (direct) return direct
  const topmost = document.elementFromPoint(e.clientX, e.clientY)
  if (!topmost || topmost === target || !target.contains(topmost)) return null
  return topmost.closest<HTMLElement>('[data-lightbox]')
}

export function LightboxGroup({
  children,
  className,
  rotulo = labels.gallery,
}: {
  children: ReactNode
  className?: string
  rotulo?: string
}) {
  const grupo = useRef<HTMLDivElement>(null)
  const [aberto, setAberto] = useState<{ itens: Item[]; indice: number } | null>(null)
  const gatilho = useRef<HTMLElement | null>(null)

  // Make triggers reachable and operable by keyboard.
  useEffect(() => {
    const el = grupo.current
    if (!el) return
    for (const g of itensDo(el).gatilhos) {
      if (!g.hasAttribute('tabindex') && !(g instanceof HTMLAnchorElement)) g.tabIndex = 0
      if (!g.hasAttribute('role') && !(g instanceof HTMLAnchorElement))
        g.setAttribute('role', 'button')
      if (!g.hasAttribute('aria-haspopup')) g.setAttribute('aria-haspopup', 'dialog')
    }
  })

  const abrir = useCallback((alvo: HTMLElement) => {
    const el = grupo.current
    if (!el) return
    const { itens, gatilhos } = itensDo(el)
    const clicado = gatilhos.indexOf(alvo)
    if (clicado < 0) return
    gatilho.current = alvo
    setAberto(itensUnicos(itens, clicado))
  }, [])

  const aoClicar = (e: ReactMouseEvent) => {
    if (e.defaultPrevented) return
    const alvo = clickTrigger(e)
    if (!alvo || !grupo.current?.contains(alvo)) return
    e.preventDefault()
    abrir(alvo)
  }

  const aoTeclar = (e: ReactKeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    const alvo = (e.target as HTMLElement).closest<HTMLElement>('[data-lightbox]')
    if (!alvo || e.target !== alvo) return
    e.preventDefault()
    abrir(alvo)
  }

  const [closing, setClosing] = useState(false)
  const fechar = useCallback(() => setClosing(true), [])
  useEffect(() => {
    if (!closing) return
    const timer = setTimeout(
      () => {
        setClosing(false)
        setAberto(null)
        gatilho.current?.focus({ preventScroll: true })
      },
      prefereMenosMovimento() ? 0 : FADE_MS,
    )
    return () => clearTimeout(timer)
  }, [closing])

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: delegates to the marked triggers inside
    <div
      ref={grupo}
      className={className}
      onClick={aoClicar}
      onKeyDown={aoTeclar}
      data-lightbox-group=""
    >
      {children}
      {aberto
        ? createPortal(
            <LightboxDialog
              itens={aberto.itens}
              indice={aberto.indice}
              rotulo={rotulo}
              closing={closing}
              aoMudar={(indice) => setAberto((a) => (a ? { ...a, indice } : a))}
              aoFechar={fechar}
            />,
            document.body,
          )
        : null}
    </div>
  )
}

const ARROW_PREV = 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z'
const ARROW_NEXT = 'M4 13h12.17l-5.59 5.59L12 20l8-8-8-8-1.41 1.41L16.17 11H4v2z'
const pad = (i: number) => (i < 10 ? '0' : '') + i

/**
 * The image viewer, drawn as the client's `.lbx` (ink veil, outlined Close) with previous/next
 * arrows and a counter when there is more than one image. Also used by the project gallery.
 */
export function LightboxDialog({
  itens,
  indice,
  rotulo,
  closing,
  aoMudar,
  aoFechar,
}: {
  itens: Item[]
  indice: number
  rotulo: string
  closing: boolean
  aoMudar: (i: number) => void
  aoFechar: () => void
}) {
  const dialogo = useRef<HTMLDivElement>(null)
  const fecharBtn = useRef<HTMLButtonElement>(null)
  const toque = useRef<{ x: number; y: number } | null>(null)
  const [visivel, setVisivel] = useState(false)
  const total = itens.length
  const ir = useCallback(
    (d: number) => aoMudar((indice + d + total) % total),
    [indice, total, aoMudar],
  )
  const item = itens[indice]

  useEffect(() => {
    fecharBtn.current?.focus({ preventScroll: true })
    const html = document.documentElement
    const antes = html.style.overflow
    html.style.overflow = 'hidden'
    // The site's scroll handlers stand still while an enlarged image is open.
    html.classList.add('lbx-open')
    // Next frame: the veil fades in from the closed state (.lbx → .lbx.on).
    const raf = requestAnimationFrame(() => setVisivel(true))
    return () => {
      cancelAnimationFrame(raf)
      html.style.overflow = antes
      html.classList.remove('lbx-open')
    }
  }, [])

  const aoTeclar = (e: ReactKeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      aoFechar()
    } else if (e.key === 'ArrowRight' && total > 1) {
      e.preventDefault()
      ir(1)
    } else if (e.key === 'ArrowLeft' && total > 1) {
      e.preventDefault()
      ir(-1)
    } else if (e.key === 'Tab') {
      const focaveis = [
        ...(dialogo.current?.querySelectorAll<HTMLElement>('button:not([disabled])') ?? []),
      ]
      const primeiro = focaveis[0]
      const ultimo = focaveis[focaveis.length - 1]
      if (!primeiro || !ultimo) return
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault()
        primeiro.focus()
      }
    }
  }

  if (!item) return null
  const classes = ['lbx', visivel && !closing ? 'on' : '', total > 1 ? 'nav' : ''].filter(Boolean)
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Esc closes from the keyboard
    <div
      ref={dialogo}
      role="dialog"
      aria-modal="true"
      aria-label={rotulo}
      className={classes.join(' ')}
      onKeyDown={aoTeclar}
      onClick={(e) => {
        if (e.target === e.currentTarget) aoFechar()
      }}
      onPointerDown={(e) => {
        toque.current = { x: e.clientX, y: e.clientY }
      }}
      onPointerUp={(e) => {
        const inicio = toque.current
        toque.current = null
        if (!inicio || total < 2) return
        const dx = e.clientX - inicio.x
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - inicio.y)) ir(dx < 0 ? 1 : -1)
      }}
    >
      <div className="lbx-i">
        {itens.map((it, i) =>
          isNear(i, indice, total) ? (
            <img
              key={it.src}
              src={it.src}
              alt={i === indice ? it.alt : ''}
              aria-hidden={i === indice ? undefined : true}
              data-current={i === indice ? '' : undefined}
              draggable={false}
            />
          ) : null,
        )}
      </div>
      <button
        ref={fecharBtn}
        type="button"
        className="lbx-x"
        aria-label={labels.close}
        onClick={aoFechar}
      >
        Close
        <svg viewBox="0 0 14 14" aria-hidden="true">
          <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      </button>
      {total > 1 ? (
        <>
          <button
            type="button"
            className="lbx-a lbx-p"
            aria-label={labels.previousImage}
            onClick={() => ir(-1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={ARROW_PREV} fill="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            className="lbx-a lbx-n"
            aria-label={labels.nextImage}
            onClick={() => ir(1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={ARROW_NEXT} fill="currentColor" />
            </svg>
          </button>
          <span className="lbx-c" aria-live="polite">
            {pad(indice + 1)}/{pad(total)}
          </span>
        </>
      ) : null}
    </div>
  )
}
