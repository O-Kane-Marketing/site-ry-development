'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Imagem } from '@/lib/naranja/colecao'

const COPIAS = [0, 1, 2, 3, 4]
const ORIGINAL = 2

type Viewed = { src: string; alt: string }

export function ProjectGallery({ imagens }: { imagens: Imagem[] }) {
  const trilho = useRef<HTMLDivElement>(null)
  const contador = useRef<HTMLSpanElement>(null)
  const anterior = useRef<HTMLButtonElement>(null)
  const proximo = useRef<HTMLButtonElement>(null)
  // Image viewer (client change 1): a click on a slide that was not a drag enlarges it.
  const [viewed, setViewed] = useState<Viewed | null>(null)
  const [shown, setShown] = useState<Viewed | null>(null)
  const [mounted, setMounted] = useState(false)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  // Stable across renders that pass an equal list: the carousel only re-arms when the images change.
  const n = imagens.length
  const sources = imagens.map((i) => i.src).join('\n')

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!viewed) return
    const html = document.documentElement
    html.classList.add('lbx-open')
    closeBtn.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewed(null)
      else if (e.key === 'Tab') {
        e.preventDefault()
        closeBtn.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      html.classList.remove('lbx-open')
      lastFocus.current?.focus({ preventScroll: true })
    }
  }, [viewed])

  useEffect(() => {
    const tr = trilho.current
    // A gallery inside a hidden container (e.g. a collapsed tab) does not arm.
    if (!tr || !sources || tr.closest('[hidden]')) return
    const cnt = contador.current
    const prev = anterior.current
    const next = proximo.current
    const slides = [...tr.children] as HTMLElement[]
    const total = slides.length
    const MID = ORIGINAL
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const left = (i: number) => slides[i].getBoundingClientRect().left - tr.getBoundingClientRect().left + tr.scrollLeft
    const pos = (i: number) => left(i) - (tr.clientWidth - slides[i].offsetWidth) / 2
    const step = () => left(1) - left(0)
    const idxAt = (x: number) => Math.max(0, Math.min(total - 1, Math.round((x - pos(0)) / step())))
    const cur = () => idxAt(tr.scrollLeft)
    const pad = (i: number) => (i < 10 ? '0' : '') + i
    const logical = (i: number) => ((i % n) + n) % n
    const ui = () => {
      if (cnt) cnt.textContent = `${pad(logical(cur()) + 1)}/${pad(n)}`
    }

    let raf = 0
    let animating = false
    let snapType = ''
    let timer = 0
    let down = false
    let tgt: number | null = null

    const cancel = () => {
      cancelAnimationFrame(raf)
      if (animating) {
        animating = false
        tr.style.scrollSnapType = snapType
      }
    }
    const jump = (i: number) => {
      cancel()
      tr.scrollLeft = pos(i)
    }
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
    const easeOut = (t: number) => 1 - (1 - t) ** 4

    const settleSoon = () => {
      clearTimeout(timer)
      timer = window.setTimeout(settle, 160)
    }
    const animTo = (x: number, dur: number, fn?: (t: number) => number) => {
      cancel()
      if (reduce || Math.abs(x - tr.scrollLeft) < 1) {
        tr.scrollLeft = x
        settleSoon()
        return
      }
      animating = true
      snapType = tr.style.scrollSnapType
      tr.style.scrollSnapType = 'none'
      const x0 = tr.scrollLeft
      const t0 = performance.now()
      const f = (now: number) => {
        const t = Math.min(1, (now - t0) / dur)
        tr.scrollLeft = x0 + (x - x0) * (fn || ease)(t)
        if (t < 1) raf = requestAnimationFrame(f)
        else {
          animating = false
          tr.style.scrollSnapType = snapType
          settleSoon()
        }
      }
      f(t0)
    }
    const goTo = (i: number) => {
      tgt = i
      animTo(pos(i), 900)
    }
    function settle() {
      timer = 0
      if (down || animating) return
      tgt = null
      const i = cur()
      const off = pos(i) - tr!.scrollLeft
      if (Math.abs(off) > 1.5) {
        animTo(pos(i), 600, easeOut)
        return
      }
      const t = MID * n + logical(i)
      if (i !== t) jump(t)
      ui()
    }

    const aoRolar = () => {
      ui()
      if (!animating) settleSoon()
    }
    const move = (d: number) => goTo((tgt !== null ? tgt : cur()) + d)
    const aoVoltar = () => move(-1)
    const aoAvancar = () => move(1)
    const open = (fig: Element | null | undefined) => {
      const img = fig?.querySelector('img')
      if (!img) return
      lastFocus.current = document.activeElement as HTMLElement | null
      // Loop clones carry an empty alt: take it from the original slide with the same image.
      const original = [...(trilho.current?.querySelectorAll<HTMLImageElement>('.pjs:not(.cl) img') ?? [])].find(
        (o) => o.getAttribute('src') === img.getAttribute('src'),
      )
      const v = { src: img.currentSrc || img.src, alt: img.alt || original?.alt || '' }
      setShown(v)
      setViewed(v)
    }
    // A click after a drag never gets here: `semClique` swallows it in the capture phase.
    const aoClicar = (e: MouseEvent) => open((e.target as Element).closest?.('.pjs'))
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        open(slides[cur()])
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        move(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        move(-1)
      }
    }

    let sx = 0
    let sl = 0
    let lx = 0
    let lt = 0
    let vel = 0
    let moved = false
    const aoPressionar = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      cancel()
      down = true
      moved = false
      tgt = null
      sx = lx = e.clientX
      sl = tr.scrollLeft
      lt = performance.now()
      vel = 0
    }
    const aoMover = (e: PointerEvent) => {
      if (!down) return
      if (!moved && Math.abs(e.clientX - sx) > 4) {
        moved = true
        tr.classList.add('drag')
        try {
          tr.setPointerCapture(e.pointerId)
        } catch (_) {}
      }
      if (!moved) return
      const now = performance.now()
      const dt = Math.max(1, now - lt)
      vel = vel * 0.6 + ((lx - e.clientX) / dt) * 0.4
      lx = e.clientX
      lt = now
      tr.scrollLeft = sl - (e.clientX - sx)
    }
    const aoSoltar = () => {
      if (!down) return
      down = false
      tr.classList.remove('drag')
      if (!moved) return
      if (performance.now() - lt > 90) vel = 0
      const c = cur()
      let t = idxAt(tr.scrollLeft + vel * 220)
      t = Math.max(c - 2, Math.min(c + 2, t))
      tgt = t
      animTo(pos(t), 950, easeOut)
    }
    const semClique = (e: MouseEvent) => {
      if (!moved) return
      moved = false
      e.preventDefault()
      e.stopPropagation()
    }
    const semArrastoNativo = (e: Event) => e.preventDefault()
    const aoRedimensionar = () => {
      jump(MID * n + logical(cur()))
      ui()
    }
    const aoCarregar = () => {
      jump(MID * n + logical(cur()))
      ui()
    }

    tr.addEventListener('scroll', aoRolar, { passive: true })
    prev?.addEventListener('click', aoVoltar)
    next?.addEventListener('click', aoAvancar)
    tr.addEventListener('keydown', aoTeclar)
    tr.addEventListener('pointerdown', aoPressionar)
    tr.addEventListener('click', semClique, true)
    tr.addEventListener('click', aoClicar)
    tr.addEventListener('dragstart', semArrastoNativo)
    window.addEventListener('pointermove', aoMover)
    window.addEventListener('pointerup', aoSoltar)
    window.addEventListener('pointercancel', aoSoltar)
    window.addEventListener('resize', aoRedimensionar)
    window.addEventListener('load', aoCarregar)
    jump(MID * n)
    ui()

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      tr.removeEventListener('scroll', aoRolar)
      prev?.removeEventListener('click', aoVoltar)
      next?.removeEventListener('click', aoAvancar)
      tr.removeEventListener('keydown', aoTeclar)
      tr.removeEventListener('pointerdown', aoPressionar)
      tr.removeEventListener('click', semClique, true)
      tr.removeEventListener('click', aoClicar)
      tr.removeEventListener('dragstart', semArrastoNativo)
      window.removeEventListener('pointermove', aoMover)
      window.removeEventListener('pointerup', aoSoltar)
      window.removeEventListener('pointercancel', aoSoltar)
      window.removeEventListener('resize', aoRedimensionar)
      window.removeEventListener('load', aoCarregar)
    }
  }, [sources, n])

  return (
    <>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable gallery, keyboard operable (Enter enlarges) */}
      <div className="pjtr" tabIndex={0} ref={trilho}>
        {COPIAS.map((c) => (
          <Fragment key={c}>
            {imagens.map((img, i) => {
              const original = c === ORIGINAL
              return (
                <figure
                  // biome-ignore lint/suspicious/noArrayIndexKey: static list
                  key={i}
                  className={original ? 'pjs' : 'pjs cl'}
                  data-cursor="Drag"
                  aria-hidden={original ? undefined : true}
                >
                  <div className="ph">
                    <img src={img.src} alt={original ? img.alt : ''} loading="lazy" />
                  </div>
                </figure>
              )
            })}
          </Fragment>
        ))}
      </div>
      {mounted
        ? createPortal(
            // biome-ignore lint/a11y/useKeyWithClickEvents: Esc closes from the keyboard
            <div
              className={viewed ? 'lbx on' : 'lbx'}
              role="dialog"
              aria-modal="true"
              aria-label="Image viewer"
              aria-hidden={viewed ? undefined : true}
              onClick={(e) => {
                if (e.target === e.currentTarget) setViewed(null)
              }}
            >
              {/* The last image stays while the viewer fades out. */}
              {shown ? <img src={shown.src} alt={shown.alt} /> : null}
              <button
                ref={closeBtn}
                type="button"
                className="lbx-x"
                aria-label="Close image"
                tabIndex={viewed ? undefined : -1}
                onClick={() => setViewed(null)}
              >
                Close
                <svg viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" fill="none" />
                </svg>
              </button>
            </div>,
            document.body,
          )
        : null}
      <div className="pjbar">
        <div className="pjar">
          <button type="button" className="pjprev" aria-label="Previous image" ref={anterior}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" fill="currentColor" />
            </svg>
          </button>
          <button type="button" className="pjnext" aria-label="Next image" ref={proximo}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M4 13h12.17l-5.59 5.59L12 20l8-8-8-8-1.41 1.41L16.17 11H4v2z" fill="currentColor" />
            </svg>
          </button>
        </div>
        <span className="pjc" ref={contador}>
          {`01/${n < 10 ? '0' : ''}${n}`}
        </span>
      </div>
    </>
  )
}
