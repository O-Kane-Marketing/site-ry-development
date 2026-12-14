// @ts-nocheck
/* Efeitos do site: porte do interactions.js da referência (cursor, intro, títulos, reveals, scroll suave, faixa, rodapé, menu). */

import { EMAIL } from '@/lib/site/contact'

/* First Look (client change 1): validation, lead subject and the mailto fallback to Joe. */
const FIRST_LOOK_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
type FirstLookData = { who: string; beds: string; when: string; email: string }
export const isFirstLookEmail = (email: string) => FIRST_LOOK_EMAIL.test(email)
export const firstLookSubject = (d: FirstLookData) => 'First Look · ' + d.who + ' · ' + d.email
const firstLookSentence = (d: Omit<FirstLookData, 'email'>) => 'I’m ' + d.who + ' and looking for ' + d.beds + ' within ' + d.when + '.'
export const firstLookMailto = (d: FirstLookData) =>
  'mailto:' + EMAIL + '?subject=' + encodeURIComponent('First look') + '&body=' + encodeURIComponent(firstLookSentence(d) + '\n\nMy email: ' + d.email)
/* Portfolio gallery: up to three cards are all large; more keep the large/small cycle. */
export const xgridAllLarge = (count: number) => count <= 3

let booted = false
/* Last pointer position, kept across route changes: initSite runs again on every navigation and the
   custom cursor must resume where the pointer is, not glide in from the top-left corner. */
const pointer = { x: 0, y: 0, known: false }

export function initSite() {
  const first = !booted
  booted = true
  ;(window as any).__ryFx = true
  let dead = false
  const offs: Array<() => void> = []
  const tms: any[] = []
  const ios: IntersectionObserver[] = []
  const extra: Array<() => void> = []
  function on(t: any, ev: string, fn: any, o?: any) {
    t.addEventListener(ev, fn, o)
    offs.push(() => t.removeEventListener(ev, fn, o))
  }
  function after(fn: () => void, ms: number) {
    const id = setTimeout(() => { if (!dead) fn() }, ms)
    tms.push(id)
    return id
  }
  function mkIO(cb: any, o?: any) {
    const io = new IntersectionObserver(cb, o)
    ios.push(io)
    return io
  }
  function frame(fn: (t: number) => void) {
    return requestAnimationFrame((t) => { if (!dead) fn(t) })
  }

  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual' } catch (e) {}
  window.scrollTo(0, 0)
  on(window, 'load', () => { window.scrollTo(0, 0); after(() => window.scrollTo(0, 0), 120) })
  on(window, 'pageshow', (e: any) => { if (e.persisted) window.scrollTo(0, 0) })
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches
  const root = document.documentElement
  const $ = (s: string, r?: any): any => (r || document).querySelector(s)
  const $$ = (s: string, r?: any): any[] => Array.prototype.slice.call((r || document).querySelectorAll(s))
  const pad = (n: number) => (n < 10 ? '0' : '') + n
  const easeOut = (p: number) => {
    let a = 0, b = 1
    for (let k = 0; k < 24; k++) { const m = (a + b) / 2; const x = 3 * (1 - m) * (1 - m) * m * 0.16 + 3 * (1 - m) * m * m * 0.3 + m * m * m; if (x < p) a = m; else b = m }
    const m = (a + b) / 2
    return 3 * (1 - m) * (1 - m) * m * 1 + 3 * (1 - m) * m * m * 1 + m * m * m
  }
  const hasIO = 'IntersectionObserver' in window
  let introHold = !reduce
  let introBusy = false
  let introT: any[] = []
  const curEl = document.getElementById('home-3')
  let dragging = 0
  let lockY = 0
  const ss = { cur: 0, tgt: 0, raf: 0, snapT: 0 as any, dir: 1, snapping: false }

  on(document, 'click', (e: any) => {
    const a = e.target.closest && e.target.closest('a[href="#"]')
    if (a) e.preventDefault()
  })

  /* copiar e-mail */
  on(document, 'click', (e: any) => {
    const b = e.target.closest && e.target.closest('[data-copy]')
    if (!b) return
    try { navigator.clipboard.writeText(b.getAttribute('data-copy')) } catch (_) {}
    b.classList.add('done')
    after(() => b.classList.remove('done'), 1500)
  })

  /* menu mobile */
  on(document, 'click', (e: any) => {
    const t = e.target.closest ? e.target : null
    if (!t) return
    if (t.closest('[data-menu]')) root.classList.add('menu-open')
    if (t.closest('[data-menu-close]')) root.classList.remove('menu-open')
    /* link para outra página: como na referência, o menu fica aberto sob a cortina e fecha na troca */
    const ma = t.closest('.mnav a[href]')
    if (ma && new URL(ma.href, location.href).pathname === location.pathname) root.classList.remove('menu-open')
  })
  extra.push(() => root.classList.remove('menu-open'))

  /* troca pela cortina: marca a sessão, como a referência (ry-cv); uma carga inteira da próxima página não refaz o loading */
  on(document, 'click', (e: any) => {
    if (reduce || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = e.target.closest && e.target.closest('a[href]')
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return
    const u = new URL(a.href, location.href)
    if (u.origin !== location.origin || u.pathname === location.pathname) return
    try { sessionStorage.setItem('ry-cv', '1') } catch (_) {}
  }, true)

  /* cursor personalizado */
  if (fine && !reduce) {
    root.classList.add('has-cursor')
    extra.push(() => root.classList.remove('has-cursor'))
    const cu = $('.cursor'), cw = $('.cursor.cw')
    if (cu && cw) {
      const lbl = cw.querySelector('.cl')
      let tx = pointer.x, ty = pointer.y, x = tx, y = ty
      if (!pointer.known) { cu.classList.add('hide'); cw.classList.add('hide') }
      on(window, 'pointermove', (e: any) => {
        tx = e.clientX; ty = e.clientY
        // First known position: snap there instead of easing in from where the cursor was parked.
        if (!pointer.known) { x = tx; y = ty; pointer.known = true }
        pointer.x = tx; pointer.y = ty
        cu.classList.remove('hide'); cw.classList.remove('hide')
      }, { passive: true })
      on(document, 'pointerleave', () => { cu.classList.add('hide'); cw.classList.add('hide') })
      ;(function loop() {
        if (dead) return
        x += (tx - x) * 0.35; y += (ty - y) * 0.35
        cu.style.transform = cw.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
        requestAnimationFrame(loop)
      })()
      on(document, 'pointerover', (e: any) => {
        const v = e.target.closest && e.target.closest('[data-cursor]')
        cw.classList.toggle('view', !!v)
        if (v) {
          lbl.textContent = v.getAttribute('data-cursor')
          let n = e.target, dk = false
          while (n && n !== document.documentElement) {
            if (/^(IMG|VIDEO|SVG|CANVAS)$/i.test(n.tagName) || n.classList.contains('ph') || n.classList.contains('im')) break
            const cc = getComputedStyle(n).backgroundColor, mm = cc.match(/[\d.]+/g)
            if (mm && (mm.length < 4 || +mm[3] > 0.5)) { dk = (0.299 * mm[0] + 0.587 * mm[1] + 0.114 * mm[2]) < 128; break }
            n = n.parentElement
          }
          cw.classList.toggle('ondk', dk)
        }
      })
    }
  }

  /* dropdowns do First Look */
  const dds = $$('.dd')
  function closeAll(except?: any) { dds.forEach((d) => { if (d !== except) { d.classList.remove('open'); d.querySelector('u').setAttribute('aria-expanded', 'false') } }) }
  dds.forEach((d) => {
    const u = d.querySelector('u'), suf = d.getAttribute('data-suffix') || ''
    const lis = $$('li', d)
    const toggle = () => { const o = d.classList.contains('open'); closeAll(d); d.classList.toggle('open', !o); u.setAttribute('aria-expanded', String(!o)) }
    const pick = (li: any) => {
      u.textContent = li.textContent + suf; d.setAttribute('data-val', li.textContent)
      lis.forEach((z) => z.setAttribute('aria-selected', String(z === li)))
      d.classList.remove('open'); u.setAttribute('aria-expanded', 'false'); u.focus()
    }
    on(u, 'click', (e: any) => { e.stopPropagation(); toggle() })
    on(u, 'keydown', (e: any) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle() } })
    lis.forEach((li) => {
      on(li, 'click', (e: any) => { e.stopPropagation(); pick(li) })
      on(li, 'keydown', (e: any) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(li) }
        else if (e.key === 'ArrowDown' && li.nextElementSibling) { e.preventDefault(); li.nextElementSibling.focus() }
        else if (e.key === 'ArrowUp' && li.previousElementSibling) { e.preventDefault(); li.previousElementSibling.focus() }
        else if (e.key === 'Escape') { d.classList.remove('open'); u.focus() }
      })
    })
    lis[0].setAttribute('aria-selected', 'true')
  })
  on(document, 'click', () => closeAll())
  on(document, 'keydown', (e: any) => { if (e.key === 'Escape') closeAll() })
  /* First Look: the lead goes through the site form (Resend); the CTA shows sending/sent/error and,
     if the send fails, the visitor's e-mail app opens addressed to Joe as the fallback. */
  $$('form.nw-form').forEach((form) => {
    const mail = form.querySelector('input.mail'), cta = form.querySelector('a.cta')
    if (!mail || !cta) return
    const lbl = cta.firstChild
    if (!lbl || lbl.nodeType !== Node.TEXT_NODE) return
    const base = lbl.nodeValue
    // The visually hidden submit button stays out of the tab order: every lead goes through the CTA.
    const native = form.querySelector('button[type=submit]')
    if (native) { native.setAttribute('tabindex', '-1'); extra.push(() => native.removeAttribute('tabindex')) }
    let busy = false
    const say = (t: string, cls?: string) => {
      lbl.nodeValue = t; cta.classList.remove('is-sending', 'is-sent', 'is-err'); if (cls) cta.classList.add(cls)
    }
    extra.push(() => say(base))
    const hidden = (name: string) => {
      const i = document.createElement('input')
      i.type = 'hidden'; i.name = name
      form.appendChild(i)
      extra.push(() => i.remove())
      return i
    }
    // The lead reads as a sentence (the same one the reference wrote into its mailto body).
    const message = hidden('mensagem'), subject = hidden('nw_subject'), page = hidden('page')
    const pick = (k: string, f: string) => {
      const d = form.querySelector('.dd[data-key=' + k + ']')
      return (d?.getAttribute('data-val') || d?.querySelector('[role=option]')?.textContent || f).trim()
    }
    const data = () => ({ who: pick('who', 'Buying a Home'), beds: pick('beds', '4 Bedrooms'), when: pick('when', '6 Months'), email: mail.value.trim() })
    on(mail, 'input', () => {
      mail.classList.remove('bad'); mail.removeAttribute('aria-invalid')
      if (cta.classList.contains('is-err') || cta.classList.contains('is-sent')) say(base)
    })
    on(mail, 'keydown', (e: any) => { if (e.key === 'Enter') { e.preventDefault(); cta.click() } })
    on(cta, 'click', (e: any) => {
      e.preventDefault()
      if (busy) return
      const d = data()
      // The browser's own check too: an address it refuses would block requestSubmit without a submit.
      if (!isFirstLookEmail(d.email) || !mail.checkValidity()) {
        mail.classList.add('bad'); mail.setAttribute('aria-invalid', 'true'); mail.focus()
        if (!mail.value) mail.placeholder = 'your email.'
        return
      }
      const sentence = d.who.toLowerCase() + ' and looking for ' + d.beds.toLowerCase() + ' within ' + d.when.toLowerCase() + '.'
      message.value = 'I’m ' + sentence
      subject.value = firstLookSubject(d)
      page.value = document.title
      busy = true; say('Sending…', 'is-sending')
      const watch = new MutationObserver(() => {
        const state = form.getAttribute('data-estado')
        if (state !== 'sucesso' && state !== 'erro') return
        watch.disconnect(); busy = false
        // A send the server could not mail (no recipients or key configured) is not a success:
        // the visitor gets the e-mail fallback instead of a thank-you for a lead nobody receives.
        const mailed = form.getAttribute('data-resultado') !== 'pendente_configuracao'
        if (state === 'sucesso' && mailed) { say('Thank you, we’ll be in touch', 'is-sent'); mail.value = ''; return }
        if (state === 'sucesso') mail.value = d.email // the form reset itself: keep the address for a retry
        say('Try again', 'is-err')
        location.href = firstLookMailto(d)
      })
      watch.observe(form, { attributes: true, attributeFilter: ['data-estado'] })
      extra.push(() => watch.disconnect())
      form.requestSubmit()
    })
  })

  /* Portal section (desktop): the buttons end where the panel ends, at least 40px below the list;
     on short screens the panel grows down to the buttons so both still end on the same line */
  function invBtn() {
    $$('.inv').forEach((s) => {
      const ol = s.querySelector('ol'), b = s.querySelector('.btns'), pn = s.querySelector('.panel')
      if (!ol || !b) return
      if (pn) pn.style.removeProperty('height')
      if (innerWidth < 1024) { b.style.top = ''; return }
      const belowList = ol.offsetTop + ol.offsetHeight + 40
      if (!pn) { b.style.top = belowList + 'px'; return }
      const atPanelEnd = pn.offsetTop + pn.offsetHeight - b.offsetHeight
      if (belowList > atPanelEnd) pn.style.height = (belowList + b.offsetHeight - pn.offsetTop) + 'px'
      b.style.top = Math.max(belowList, atPanelEnd) + 'px'
    })
  }
  /* Fixed-height sections (desktop): if the content grows, the section grows and keeps the top gap at the bottom too */
  function secTy(e: any) { const t = (getComputedStyle(e).translate || '').split(' '); return t.length > 1 ? parseFloat(t[1]) || 0 : 0 }
  function fitSecs() {
    $$('.inv,.pjov').forEach((sec) => {
      sec.style.removeProperty('height')
      if (innerWidth < 1024) return
      let top = 1e9, bot = 0
      Array.prototype.forEach.call(sec.children, (c: any) => {
        if (getComputedStyle(c).display === 'none') return
        const y = c.offsetTop + secTy(c); top = Math.min(top, y); bot = Math.max(bot, y + c.offsetHeight)
      })
      if (top === 1e9) return
      const need = Math.ceil(bot + top)
      if (need > sec.offsetHeight) sec.style.setProperty('height', need + 'px', 'important')
    })
  }
  function layoutFix() { if (!dead) { invBtn(); fitSecs() } }
  layoutFix(); on(window, 'resize', layoutFix); on(window, 'load', layoutFix)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutFix)

  if (!curEl) {
    return () => {
      dead = true
      offs.forEach((f) => f())
      tms.forEach(clearTimeout)
      ios.forEach((io) => io.disconnect())
      extra.forEach((f) => f())
    }
  }

  /* ============ TÍTULOS ============ */
  function unsplit(el: any) {
    $$(':scope>.ln', el).forEach((ln) => {
      const inner = ln.firstElementChild, br = ln.hasAttribute('data-br'), sp = ln.hasAttribute('data-sp')
      while (inner.firstChild) el.insertBefore(inner.firstChild, ln)
      if (sp) el.insertBefore(document.createTextNode(' '), ln)
      if (br) el.insertBefore(document.createElement('br'), ln)
      el.removeChild(ln)
    })
    el.normalize()
    el.classList.remove('sp')
  }
  function mkLine(nodes: any[], i: number, el: any, flags?: any) {
    const ln = document.createElement('span'), inn = document.createElement('span')
    ln.className = 'ln'; inn.style.setProperty('--i', String(i))
    nodes.forEach((n) => inn.appendChild(n))
    if (flags && flags.br) ln.setAttribute('data-br', '1')
    if (flags && flags.sp) ln.setAttribute('data-sp', '1')
    ln.appendChild(inn); el.appendChild(ln)
  }
  function split(el: any) {
    if (el.classList.contains('sp')) unsplit(el)
    const kids = el.getAttribute('data-lines') === 'kids'
    if (kids) {
      const cs = Array.prototype.slice.call(el.children)
      cs.forEach((c: any, i: number) => { el.removeChild(c); mkLine([c], i, el) })
      el.classList.add('sp'); return
    }
    const units: any[] = [], fs = parseFloat(getComputedStyle(el).fontSize) || 16
    Array.prototype.slice.call(el.childNodes).forEach((n: any) => {
      if (n.nodeType === 8) return
      if (n.nodeType === 3) {
        n.textContent.split(/\s+/).forEach((w: string) => {
          if (!w) return
          const s = document.createElement('span'); s.className = 'w'; s.textContent = w
          units.push({ w: s, node: s.firstChild, txt: true })
        })
      } else if (n.nodeName === 'BR') { units.push({ br: true }) }
      else { units.push({ w: n, node: n, el: true }) }
    })
    el.textContent = ''
    units.forEach((u) => {
      if (u.br) { el.appendChild(document.createElement('br')); return }
      el.appendChild(u.w); el.appendChild(document.createTextNode(' '))
    })
    const lines: any[] = []
    let curL: any[] = [], lastC: any = null
    units.forEach((u) => {
      if (u.br) { if (curL.length) lines.push({ u: curL, br: true }); curL = []; lastC = null; return }
      const r = u.w.getBoundingClientRect(), c = r.top + r.height / 2
      if (lastC !== null && Math.abs(c - lastC) > fs * 0.5) { lines.push({ u: curL }); curL = [] }
      curL.push(u); lastC = c
    })
    if (curL.length) lines.push({ u: curL })
    el.textContent = ''
    lines.forEach((L, i) => {
      const nodes: any[] = []
      L.u.forEach((u: any, j: number) => {
        if (u.el) nodes.push(u.node); else nodes.push(document.createTextNode(u.node.textContent))
        if (j < L.u.length - 1) nodes.push(document.createTextNode(' '))
      })
      mkLine(nodes, i, el, { br: L.br, sp: !L.br && i < lines.length - 1 })
    })
    el.classList.add('sp')
  }
  function splitAll(pg: any) { $$('.ttl', pg).forEach(split) }

  const titleIO = hasIO ? mkIO((es: any[]) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return
      const t = e.target; titleIO.unobserve(t)
      t.classList.add('go')
      after(() => t.classList.add('done'), 2600)
    })
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' }) : null

  function heroTitle(pg: any) {
    const t = $('.hero-t', pg); if (!t) return
    clearTimeout(t._t1); clearTimeout(t._t2)
    $$('.hw', t).forEach((e) => { e.style.transition = ''; e.style.transform = '' })
    t.classList.remove('hgo', 'moved')
    if (reduce) { t.classList.add('hgo', 'moved'); return }
    if (introHold) return
    t._t1 = after(() => t.classList.add('hgo'), 120)
    t._t2 = after(() => heroMove(t), 1400)
  }
  function heroMove(t: any) {
    const els = $$('.hw.mv', t)
    const f = els.map((e) => e.getBoundingClientRect().left)
    t.classList.add('moved')
    els.forEach((e, i) => {
      e.style.transition = 'none'
      e.style.transform = 'translateX(' + (f[i] - e.getBoundingClientRect().left) + 'px)'
    })
    void t.offsetWidth
    els.forEach((e) => { e.style.transition = 'transform 1.5s cubic-bezier(.7,0,.2,1)'; e.style.transform = 'none' })
  }
  function armTitles(pg: any) {
    heroTitle(pg)
    $$('.ttl', pg).forEach((t) => {
      t.classList.remove('go', 'done')
      if (reduce || !titleIO) { t.classList.add('go', 'done'); return }
      if (t.closest('.hero')) {
        if (introHold) return
        t.style.setProperty('--hd', '0')
        after(() => { t.classList.add('go'); after(() => t.classList.add('done'), 2600) }, 120)
      } else { titleIO.unobserve(t); titleIO.observe(t) }
    })
  }

  /* ============ REVELAR AO ROLAR ============ */
  const LEGACY = '.eyebrow,.why .copy p,.why .wl,.homes .home,.quote .pager,.quote .qwrap,.quote .pil,' +
    '.look h2,.inv h2,.inv li,.inv .card,.inv .btns,.build h2,.fig,.foot h2,.fcol,.fbot,.stamp,.hero .lede,.hero .scroll'
  const revCb = (self: () => any) => (es: any[]) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return
      const t = e.target; self().unobserve(t); t.classList.add('in')
      const dl = parseFloat(t.style.getPropertyValue('--d')) || 0
      after(() => { t.classList.remove('rv', 'in'); t.style.removeProperty('--d') }, dl + 1700)
    })
  }
  const revIO = hasIO ? mkIO(revCb(() => revIO), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null
  const revIO0 = hasIO ? mkIO(revCb(() => revIO0), { threshold: 0 }) : null

  const lnIO = hasIO ? mkIO((es: any[]) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return
      const el = e.target; lnIO.unobserve(el)
      el._lns.forEach((l: any) => l.n.classList.add('in'))
      after(() => {
        el._lns.forEach((l: any) => { l.n.remove(); el.style[l.p] = '' })
        if (el._lpos) el.style.position = ''
        el._lns = null
      }, 1300 + (el._ld || 0) + 120)
    })
  }, { threshold: 0.1, rootMargin: '0px 0px -4% 0px' }) : null
  function armLines(pg: any) {
    if (reduce || !lnIO || pg.getAttribute('data-fx') !== '3') return
    $$('.st,.n3,.prow,.rrow,.srow,.tl,.ilist li', pg).forEach((el) => {
      if (el._lns) return
      const cs = getComputedStyle(el), lns: any[] = []
      ;[['t', 'borderTop', 'borderTopColor'], ['b', 'borderBottom', 'borderBottomColor']].forEach((s) => {
        const w = parseFloat(cs[s[1] + 'Width'])
        if (!(w >= 1) || cs[s[1] + 'Style'] === 'none') return
        const col = cs[s[2]]; if (/rgba\(.*,\s*0\)$/.test(col)) return
        const n = document.createElement('i'); n.className = 'rln ' + s[0]; n.style.setProperty('--lc', col)
        lns.push({ n, p: s[2] })
      })
      if (!lns.length) return
      const sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0
      el._ld = (sib % 5) * 90
      if (cs.position === 'static') { el.style.position = 'relative'; el._lpos = true }
      lns.forEach((l) => { l.n.style.setProperty('--ld', el._ld + 'ms'); el.appendChild(l.n); el.style[l.p] = 'transparent' })
      el._lns = lns; lnIO.observe(el)
    })
  }
  let imPend: any[] = [], imK = 0
  function imGo(el: any) {
    el.style.setProperty('--id', (imK++ % 4 * 140) + 'ms')
    frame(() => frame(() => el.classList.add('iin')))
    after(() => { el.classList.remove('irv', 'iin'); el.style.removeProperty('--id') }, 3200)
  }
  function imScan() {
    if (!imPend.length) return
    const H = window.innerHeight, W = window.innerWidth
    imPend = imPend.filter((el) => {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return true
      if (r.top < H * 0.9 && r.bottom > 0 && r.left < W * 0.96 && r.right > 0) { imGo(el); return false }
      return true
    })
  }
  on(window, 'scroll', imScan, { passive: true })
  on(window, 'resize', imScan)
  const imInt = setInterval(imScan, 250)
  extra.push(() => clearInterval(imInt))
  function armImages(pg: any) {
    if (reduce || pg.getAttribute('data-fx') !== '3') return
    $$('.fig2 .ph, .a3pic, .a3pi', pg).forEach((el) => {
      if (el._irv) return; el._irv = true; el.classList.add('irv'); imPend.push(el)
    })
    after(imScan, 60)
  }
  function armReveal(pg: any) {
    const els = $$(LEGACY + ',.rvh', pg).filter((el, i, a) => a.indexOf(el) === i && !el.closest('[data-clone]'))
    els.forEach((el) => {
      el.classList.remove('in'); el.classList.add('rv')
      let d = 0
      const sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0
      if (el.matches('.hero .lede')) d = 650
      else if (el.matches('.hero .scroll')) d = 800
      else if (el.matches('.inv li,.quote .pil')) d = sib * 110
      else if (el.matches('.fcol')) d = $$('.fcol', el.parentNode).indexOf(el) * 120
      else if (el.matches('.st,.stp,.pc,.n3,.prow,.rrow,.srow,.acc-i,.fig2,.tl,.tl2,.gi,.ilist li')) d = (sib % 4) * 100
      el.style.setProperty('--d', d + 'ms')
      if (reduce || !revIO) { el.classList.add('in'); return }
      if (el.closest('.hero')) {
        if (introHold) return
        after(() => { el.classList.add('in'); after(() => { el.classList.remove('rv', 'in'); el.style.removeProperty('--d') }, d + 1700) }, 60)
      } else { const io = el.closest('footer') ? revIO0 : revIO; io.unobserve(el); io.observe(el) }
    })
    armLines(pg); armImages(pg)
  }

  /* ============ SLIDER / LISTAS ============ */
  function slider(sec: any, items: string[][], apply: (d: string[]) => void, swapSel: string) {
    if (!sec) return null
    const pg = $('.pager', sec), rule = $('.rule', pg), cnt = $('.cnt', pg)
    const btns = $$('button', pg), sw = $(swapSel, sec)
    let i = 0, busy = false
    const restart = () => { rule.classList.remove('run'); void rule.offsetWidth; rule.classList.add('run') }
    const go = (n: number) => {
      if (busy) return; busy = true
      i = (n + items.length) % items.length
      restart()
      sw.classList.add('sw-out')
      after(() => {
        apply(items[i]); cnt.textContent = pad(i + 1) + '/' + pad(items.length)
        sw.classList.remove('sw-out'); sw.classList.add('sw-pre'); void sw.offsetWidth; sw.classList.remove('sw-pre')
        after(() => { busy = false }, 450)
      }, reduce ? 0 : 350)
    }
    on(btns[0], 'click', () => go(i - 1))
    on(btns[1], 'click', () => go(i + 1))
    on(rule, 'animationend', () => go(i + 1))
    if (hasIO) mkIO((es: any[]) => { rule.classList.toggle('paused', !es[0].isIntersecting) }, { threshold: 0.2 }).observe(sec)
    return { reset() { i = 0; busy = false; sw.classList.remove('sw-out', 'sw-pre'); apply(items[0]); cnt.textContent = pad(1) + '/' + pad(items.length); restart() } }
  }
  function actList(box: any, sel: string, onAct?: (i: number, el: any) => void) {
    const items = $$(sel, box)
    const set = (i: number) => {
      items.forEach((it, k) => it.classList.toggle('act', k === i))
      if (onAct) onAct(i, items[i])
    }
    items.forEach((it, k) => {
      on(it, 'mouseenter', () => set(k))
      on(it, 'focus', () => set(k))
      on(it, 'click', () => set(k))
    })
    set(0)
    return { reset() { set(0) }, set }
  }

  /* ============ CARROSSEL INFINITO ============ */
  on(window, 'scroll', () => { if (dragging && Math.abs(window.scrollY - lockY) > 0.5) window.scrollTo({ top: lockY, behavior: 'instant' }) }, { passive: true })
  on(window, 'wheel', (e: any) => { if (dragging || introHold) e.preventDefault() }, { passive: false })
  on(window, 'touchmove', (e: any) => { if (introHold) e.preventDefault() }, { passive: false })
  on(window, 'keydown', (e: any) => {
    if ((dragging || introHold) && /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key)) e.preventDefault()
  })
  function loopTrack(t: any) {
    const kids = Array.prototype.slice.call(t.children)
    if (!kids.length) return
    const before = document.createDocumentFragment(), afterF = document.createDocumentFragment()
    kids.forEach((k: any) => {
      ;[before, afterF].forEach((f) => {
        const c = k.cloneNode(true); c.setAttribute('data-clone', ''); c.setAttribute('aria-hidden', 'true')
        c.classList.remove('rv', 'in'); f.appendChild(c)
      })
    })
    t.insertBefore(before, t.firstChild); t.appendChild(afterF)
    extra.push(() => { $$('[data-clone]', t).forEach((c) => c.remove()) })
    const padL = () => parseFloat(getComputedStyle(t).paddingLeft) || 0
    const s0 = () => kids[0].offsetLeft
    const W = () => t.children[kids.length * 2].offsetLeft - kids[0].offsetLeft
    t._home = () => s0() - padL()
    function wrap() {
      const w = W(), lo = s0() - padL(), x = t.scrollLeft
      let d = 0
      if (x < lo) d = w; else if (x >= lo + w) d = -w
      if (d) t.scrollLeft = x + d
      return d
    }
    on(t, 'scroll', wrap, { passive: true })
    on(t, 'dragstart', (e: any) => e.preventDefault())
    let down = false, sx = 0, sl = 0, lx = 0, lt = 0, vel = 0, rf = 0, moved = false
    function glide() {
      if (dead || Math.abs(vel) < 0.04) return
      t.scrollLeft += vel * 16; wrap(); vel *= 0.94
      rf = requestAnimationFrame(glide)
    }
    on(t, 'pointerdown', (e: any) => {
      if (e.pointerType === 'touch' || e.button !== 0) return
      down = true; moved = false; sx = e.clientX; sl = t.scrollLeft; lx = e.clientX; lt = performance.now(); vel = 0
      cancelAnimationFrame(rf)
    })
    on(t, 'pointermove', (e: any) => {
      if (!down) return
      if (!moved && Math.abs(e.clientX - sx) > 4) {
        moved = true; if (!dragging) lockY = window.scrollY; dragging++; t.classList.add('drag')
        try { t.setPointerCapture(e.pointerId) } catch (_) {}
      }
      if (!moved) return
      const now = performance.now(), dt = Math.max(1, now - lt)
      vel = vel * 0.6 + ((lx - e.clientX) / dt) * 0.4; lx = e.clientX; lt = now
      t.scrollLeft = sl - (e.clientX - sx)
      const d = wrap(); if (d) sl += d
    })
    function up() {
      if (!down) return; down = false
      if (moved) {
        dragging = Math.max(0, dragging - 1); t.classList.remove('drag')
        if (performance.now() - lt > 90) vel = 0
        rf = requestAnimationFrame(glide)
      }
    }
    on(t, 'pointerup', up); on(t, 'pointercancel', up); on(window, 'pointerup', up)
    on(t, 'click', (e: any) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false } }, true)
  }

  /* ============ PÁGINA ============ */
  const st: any = { sliders: [], lists: [], pins: [] }
  function initPage(pg: any) {
    $$('.track', pg).forEach((t) => { if (!t.hasAttribute('data-cursor')) t.setAttribute('data-cursor', 'Drag'); loopTrack(t) })
    const why = $('.why', pg)
    if (why) {
      const stat = $('.stat', why)
      st.sliders.push(slider(why, [['$200M', 'in development completed'], ['86%', 'of our first 100 homes sold before listing']],
        (d) => { $('b', stat).textContent = d[0]; $('span', stat).textContent = d[1] }, '.stat'))
    }
    const rel = $('#rel', pg)
    if (rel) {
      const rp = $$('.rpic .ph', pg), rd = $$('.rdesc p', pg), pic = $('.rpic', pg)
      let ativa: any = null
      st.lists.push(actList(rel, '.rrow', (i, el) => {
        rp.forEach((p, k) => p.classList.toggle('on', k === i)); rd.forEach((p, k) => p.classList.toggle('on', k === i))
        // the photo opens the active project: its href follows the row, and its click goes through the row's link
        ativa = el; if (pic && el) pic.setAttribute('href', el.getAttribute('href'))
      }))
      if (pic) on(pic, 'click', (e: any) => {
        if (!ativa || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault(); e.stopPropagation(); ativa.click()
      })
    }
    /* portfolio gallery: up to three cards, all large (the data marks the small ones of the cycle) */
    $$('.xgrid', pg).forEach((g) => { const fs = $$('.fig2', g); if (xgridAllLarge(fs.length)) fs.forEach((f) => f.classList.remove('sm')) })
    $$('.pils2', pg).forEach((box) => st.lists.push(actList(box, '.pr')))
    $$('.xtrk', pg).forEach((sec) => {
      const rail = $('.nw-drag-rail', sec)
      if (!rail) return
      const upd = () => {
        sec.classList.toggle('at0', rail.scrollLeft <= 1)
        sec.classList.toggle('atend', rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 1)
      }
      on(rail, 'scroll', upd, { passive: true })
      on(window, 'resize', upd)
      st.lists.push({ reset: upd })
      const pgr = $('.pager', sec)
      if (!pgr) return
      const cards = $$('.xit', rail), N = cards.length, trk = $('.xtk', rail)
      const [prev, next] = $$('button', pgr), cnt = $('.cnt', pgr), rule = $('.rule', pgr)
      let i = 0, tw = 0, own = false
      const step = () => cards[0].offsetWidth + (parseFloat(getComputedStyle(trk).columnGap) || 0)
      const room = () => {
        const padL = parseFloat(getComputedStyle(rail).paddingLeft) || 0
        trk.style.paddingRight = Math.max(0, rail.clientWidth - padL - cards[0].offsetWidth) + 'px'
      }
      const restart = () => { rule.classList.remove('run'); void rule.offsetWidth; rule.classList.add('run') }
      const tween = (to: number) => {
        cancelAnimationFrame(tw)
        const from = rail.scrollLeft, t0 = performance.now()
        if (reduce || from === to) { rail.scrollLeft = to; return }
        own = true
        const f = (t: number) => {
          if (dead) return
          const p = Math.min(1, (t - t0) / 900)
          rail.scrollLeft = from + (to - from) * easeOut(p)
          if (p < 1) tw = requestAnimationFrame(f); else own = false
        }
        tw = requestAnimationFrame(f)
      }
      const show = () => {
        cnt.textContent = pad(i + 1) + '/' + pad(N)
        tween(i * step())
      }
      const go = (n: number) => { i = (n + N) % N; show(); restart() }
      on(prev, 'click', () => go(i - 1))
      on(next, 'click', () => go(i + 1))
      on(rule, 'animationend', () => go(i + 1))
      if (hasIO) mkIO((es: any[]) => { rule.classList.toggle('paused', !es[0].isIntersecting) }, { threshold: 0.2 }).observe(sec)
      let sett = 0
      on(rail, 'pointerdown', () => { cancelAnimationFrame(tw); own = false })
      on(rail, 'scroll', () => {
        if (own) return
        clearTimeout(sett)
        sett = setTimeout(() => {
          const k = Math.max(0, Math.min(N - 1, Math.round(rail.scrollLeft / step())))
          if (k !== i && rail.dataset.arrastando === undefined) { i = k; cnt.textContent = pad(i + 1) + '/' + pad(N); restart() }
        }, 140)
      }, { passive: true })
      on(window, 'resize', () => { room(); rail.scrollLeft = i * step() })
      room()
      restart()
      extra.push(() => { cancelAnimationFrame(tw); clearTimeout(sett); trk.style.paddingRight = '' })
    })
    $$('.xl', pg).forEach((box) => {
      const rows = $$('.xr', box)
      let cur = 0
      rows.forEach((r) => { const t = document.createElement('span'); t.className = 'xtm'; t.setAttribute('aria-hidden', 'true'); r.insertBefore(t, r.firstChild) })
      function run() { box.classList.remove('run'); void box.offsetWidth; if (!reduce) box.classList.add('run') }
      const xsec = box.closest('.xs')
      const ximgs = xsec ? $$('.xmulti img', xsec) : []
      const trk = xsec && xsec.parentElement.classList.contains('xpt') ? xsec.parentElement : null
      let lockT = 0
      function set(i: number, keep?: boolean) {
        cur = i
        rows.forEach((r, k) => r.classList.toggle('act', k === i))
        ximgs.forEach((m, k) => m.classList.toggle('on', k === i))
        if (!keep) run()
      }
      on(box, 'animationend', (e: any) => { if (e.animationName === 'xtm') set((cur + 1) % rows.length) })
      rows.forEach((r, k) => {
        on(r, 'pointerenter', () => box.classList.add('hold'))
        on(r, 'click', () => set(k))
        r.setAttribute('tabindex', '0')
        on(r, 'focus', () => { if (cur !== k) set(k) })
      })
      on(box, 'pointermove', (e: any) => {
        const r = e.target.closest && e.target.closest('.xr')
        if (r) { const k = rows.indexOf(r); if (k >= 0 && k !== cur) set(k) }
      })
      on(box, 'pointerleave', () => box.classList.remove('hold'))
      if (hasIO) mkIO((es: any[]) => {
        box.classList.toggle('off', !es[0].isIntersecting)
        if (es[0].isIntersecting && !box.classList.contains('run')) run()
      }, { threshold: 0.4 }).observe(box)
      set(0, true)
      st.lists.push({ reset: () => set(0) })
      if (trk) {
        const n = rows.length
        let last = -1, extra2 = 0, T = 0
        const pinOn = () => window.innerWidth >= 1024
        function measure() {
          if (!pinOn()) { trk.style.height = ''; xsec.style.top = ''; extra2 = 0; return }
          const vh = window.innerHeight
          const kids = $$(':scope > .xl, :scope > .xim', xsec)
          let bot = 0
          kids.forEach((c) => { bot = Math.max(bot, c.offsetTop + c.offsetHeight) })
          T = Math.min(0, Math.round(vh - bot - 24))
          extra2 = Math.round(n * Math.max(280, vh * 0.42))
          xsec.style.top = T + 'px'
          trk.style.height = (xsec.offsetHeight + extra2) + 'px'
        }
        const sOf = () => T - trk.getBoundingClientRect().top
        const pin = {
          update() {
            if (!pinOn() || !extra2) return
            const i = Math.max(0, Math.min(n - 1, Math.floor(sOf() / extra2 * n)))
            if (i !== last) { last = i; if (performance.now() > lockT && i !== cur) set(i) }
          },
          reset() { last = -1; measure(); this.update() },
          goto(k: number) {
            if (!pinOn() || !extra2) return
            lockT = performance.now() + 900; last = k
            const y = window.scrollY + trk.getBoundingClientRect().top - T + ((k + 0.5) / n) * extra2
            window.scrollTo({ top: y, behavior: reduce ? 'instant' : 'smooth' })
          },
        }
        rows.forEach((r, k) => on(r, 'click', () => pin.goto(k)))
        st.pins.push(pin)
        on(window, 'resize', measure); on(window, 'load', measure)
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) measure() })
        measure()
      }
    })
  }

  /* ============ FAIXA, STICKY, PARALLAX ============ */
  let bands: any[] = [], stackEl: any = null
  function bandUpdate() {
    if (reduce) return
    bands.forEach((b) => {
      const r = b.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)))
      const r1 = $('.r1', b), r2 = $('.r2', b)
      if (r1 && r2 && b.classList.contains('b3')) {
        const Wb = Math.min(window.innerWidth, 1920), t1 = r1.offsetWidth, t2 = r2.offsetWidth
        r1.style.setProperty('--bx', (Wb - p * (Wb + t1)) + 'px')
        r2.style.setProperty('--bx2', (-t2 + p * (Wb + t2)) + 'px')
      }
    })
  }
  function bandMeasure() { bandUpdate() }
  function stickyFix() { if (stackEl) stackEl.style.top = Math.min(0, window.innerHeight - stackEl.offsetHeight) + 'px' }

  /* ============ FX ============ */
  const fxBar = $('#fxbar')
  const scrIO = hasIO ? mkIO((es: any[]) => {
    es.forEach((e) => { if (e.isIntersecting) { scrIO.unobserve(e.target); scramble(e.target) } })
  }, { threshold: 0.6 }) : null
  function scramble(el: any) {
    const n = el.lastChild; if (!n || n.nodeType !== 3) return
    const fin = n.nodeValue, t0 = performance.now(), dur = 900, A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    ;(function f(t: number) {
      if (dead) { n.nodeValue = fin; return }
      const p = Math.min(1, (t - t0) / dur)
      let out = ''
      for (let i = 0; i < fin.length; i++) {
        const c = fin[i]
        out += (c === ' ' || i < p * fin.length) ? c : A[Math.floor(Math.random() * 26)]
      }
      n.nodeValue = out
      if (p < 1) requestAnimationFrame(f); else n.nodeValue = fin
    })(t0)
  }
  const navfix = document.createElement('header')
  navfix.className = 'nav navfix'; navfix.setAttribute('aria-hidden', 'true'); (navfix as any).inert = true
  document.body.appendChild(navfix)
  extra.push(() => navfix.remove())
  let lastY = 0
  function navSize() {
    const p = $('.page'); if (!p) return
    navfix.style.setProperty('--W', p.clientWidth + 'px')
    navfix.style.setProperty('--u', p.clientWidth < 1024 ? '1px' : (p.clientWidth / 1440) + 'px')
    const l = p.getBoundingClientRect().left
    navfix.style.left = l + 'px'; navfix.style.right = 'auto'; navfix.style.width = p.clientWidth + 'px'
  }
  on(window, 'resize', navSize)
  function navBuild(pg: any) {
    navSize()
    const src = $('.nav', pg); if (!src) { navfix.innerHTML = ''; return }
    navfix.innerHTML = src.innerHTML; navfix.classList.remove('on')
    navfix.classList.toggle('sent', src.classList.contains('sent')); navfix.classList.toggle('nv', src.classList.contains('nv'))
    $$('[id]', navfix).forEach((n) => n.removeAttribute('id'))
  }
  function navMin() {
    const p = $('.page'), h = p && $('.hero', p), s = h && h.nextElementSibling
    if (!s) return 240
    return s.getBoundingClientRect().top + window.scrollY + s.offsetHeight / 2
  }
  function navScroll(y: number) {
    const dy = y - lastY; lastY = y
    if (introHold || y < navMin()) { navfix.classList.remove('on'); (navfix as any).inert = true; return }
    if (ss.snapping) return
    if (dy < -4) { navfix.classList.add('on'); (navfix as any).inert = false }
    else if (dy > 4) { navfix.classList.remove('on'); (navfix as any).inert = true }
  }
  function heroPush(y: number) {
    const H = window.innerHeight
    $$('.hero .hs, .hero .hero-t, .hero .scroll, .hero .lede, .hero .xpb', curEl).forEach((el) => {
      if (reduce) { el.style.translate = ''; return }
      const top0 = el.offsetTop, host = el.offsetParent
      if (host && host !== curEl.querySelector('.hero')) return
      const max = Math.max(0, top0 - H * 0.5), sh = Math.max(0, Math.min(max, y * 0.5))
      el.style.translate = '0 ' + (-sh) + 'px'
    })
  }
  function relDim() {
    const rel = $('.rel3', curEl), nx = $('.pil3', curEl); if (!rel || !nx) return
    const rr = rel.getBoundingClientRect(), nt = nx.getBoundingClientRect().top
    const p = Math.max(0, Math.min(1, (rr.bottom - nt) / Math.max(1, rr.height)))
    rel.style.setProperty('--dim', p <= 0 ? 0 : (Math.min(1, p / 0.08) * 0.2 + 0.4 * p).toFixed(3))
  }
  function footDim() {
    const hr = $('.hero', curEl); if (hr) hr.style.visibility = window.scrollY > window.innerHeight * 1.05 ? 'hidden' : ''
    const f = $('.foot', curEl); if (!f || !f.previousElementSibling) return
    const H = window.innerHeight, slot = f.previousElementSibling.getBoundingClientRect().bottom
    const p = Math.max(0, Math.min(1, (H - slot) / Math.max(1, Math.min(f.offsetHeight, H))))
    f.style.setProperty('--fd', (0.6 * (1 - p)).toFixed(3))
  }
  function fxScroll() {
    const y = window.scrollY
    navScroll(y); heroPush(y); relDim(); footDim()
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    if (fxBar && fxBar.classList.contains('on')) fxBar.style.transform = 'scaleX(' + Math.min(1, y / max) + ')'
    $$('.fullimg', curEl).forEach((f) => {
      const r = f.getBoundingClientRect()
      if (r.bottom < -100 || r.top > window.innerHeight + 100) return
      const lim = r.height * 0.08, py = (r.top + r.height / 2 - window.innerHeight / 2) * -0.15
      f.style.setProperty('--py', Math.max(-lim, Math.min(lim, py)) + 'px')
    })
  }
  function titleSweep() {
    if (dead || introHold) return
    const H = window.innerHeight
    $$('.ttl').forEach((t) => {
      if (t.closest('.hero')) return
      if (!t.classList.contains('sp')) { try { split(t) } catch (e) { return } }
      if (t.classList.contains('go')) return
      const r = t.getBoundingClientRect()
      if (!r.height) return
      const vis = Math.min(r.bottom, H * 0.92) - Math.max(r.top, 0)
      if (vis >= r.height * 0.2) {
        if (titleIO) titleIO.unobserve(t)
        t.classList.add('go'); after(() => t.classList.add('done'), 2600)
      }
    })
  }
  const sweepId = setInterval(titleSweep, 350)
  extra.push(() => clearInterval(sweepId))
  let ticking = false
  function onScroll() {
    if (ticking) return; ticking = true
    requestAnimationFrame(() => { ticking = false; if (dead) return; st.pins.forEach((p: any) => p.update()); bandUpdate(); fxScroll() })
  }
  if (!reduce) on(window, 'scroll', onScroll, { passive: true })
  let rz: any
  on(window, 'resize', () => {
    bandMeasure(); stickyFix()
    clearTimeout(rz)
    rz = after(() => { $$('.ttl.sp', curEl).forEach(split); bandMeasure(); stickyFix() }, 160)
  })
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) { $$('.ttl.sp', curEl).forEach(split); bandMeasure(); stickyFix() } })
  on(window, 'load', () => { bandMeasure(); stickyFix() })

  /* ============ SCROLL SUAVE + ENCAIXE ============ */
  const ssActive = () => fine && !reduce && !introHold && !dragging
  const ssMax = () => document.documentElement.scrollHeight - window.innerHeight
  function ssLoop() {
    if (dead || !ssActive()) { ss.raf = 0; return }
    const d = ss.tgt - ss.cur
    if (Math.abs(d) < 0.4) { ss.snapping = false; ss.cur = ss.tgt; window.scrollTo({ top: ss.cur, behavior: 'instant' }); ss.raf = 0; return }
    ss.cur += d * 0.075
    window.scrollTo({ top: ss.cur, behavior: 'instant' })
    ss.raf = requestAnimationFrame(ssLoop)
  }
  function ss3Targets() {
    const H = window.innerHeight, max = ssMax(), out: number[] = [], sy = window.scrollY
    const stack = $('.stack', curEl), rel = $('.rel3', curEl)
    $$('.hero, section, footer, .fullimg, .pintrack', curEl).forEach((el) => {
      if (el.closest('.pintrack') && !el.classList.contains('pintrack')) return
      const h = el.offsetHeight
      let top: number, y: number
      if (el === rel && stack) { top = stack.getBoundingClientRect().top + sy; y = top - (H - h) / 2 }
      else { top = el.getBoundingClientRect().top + sy; y = h < H - 2 ? top + h / 2 - H / 2 : top; if (el.classList.contains('hero')) y = 0 }
      out.push(Math.max(0, Math.min(max, Math.round(y))))
    })
    return out
  }
  on(window, 'wheel', (e: any) => {
    if (root.classList.contains('lbx-open')) { e.preventDefault(); return } /* enlarged image open: the page does not scroll */
    if (!ssActive() || e.ctrlKey || e.metaKey) return
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
    e.preventDefault()
    if (!ss.raf) { ss.cur = window.scrollY; ss.tgt = ss.cur }
    const d = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY
    ss.dir = d >= 0 ? 1 : -1; ss.snapping = false
    ss.tgt = Math.max(0, Math.min(ssMax(), ss.tgt + d))
    if (!ss.raf) ss.raf = requestAnimationFrame(ssLoop)
  }, { passive: false })

  /* ============ INTRO ============ */
  function later(fn: () => void, ms: number) { introT.push(after(fn, ms)) }
  function introFinish() {
    introT.forEach(clearTimeout); introT = []
    const intro = $('#intro'), il = $('#il')
    if (intro) intro.classList.remove('on', 'wipe')
    if (il) il.classList.remove('on', 'in', 'ctr')
    root.classList.remove('ih-logo', 'ih-nav')
    const wasHold = introHold; introHold = false; introBusy = false
    const hero = $('.hero', curEl); if (hero) hero.classList.add('go')
    if (wasHold) { armTitles(curEl); armReveal(curEl) }
  }
  extra.push(() => root.classList.remove('ih-logo', 'ih-nav'))
  /* desmontar com o loading no meio: a camada creme não passa para a próxima página */
  extra.push(() => {
    if (!introBusy) return
    introBusy = false
    const intro = $('#intro'), il = $('#il')
    if (intro) intro.classList.remove('on', 'wipe')
    if (il) il.classList.remove('on', 'in', 'ctr')
  })
  /* entrada pela cortina (referência: cvEnter) — a cortina escura desce e o hero entra */
  let viaCv = false
  try { viaCv = sessionStorage.getItem('ry-cv') === '1'; sessionStorage.removeItem('ry-cv') } catch (_) {}
  if (reduce || !first) viaCv = false
  function cvEnter() {
    introHold = true
    const c = document.createElement('div')
    c.setAttribute('aria-hidden', 'true')
    Object.assign(c.style, { position: 'fixed', inset: '0', zIndex: '2147483000', pointerEvents: 'none', backgroundColor: 'rgb(31, 18, 2)' })
    root.appendChild(c)
    root.classList.remove('cv-on')
    c.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 1000, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', fill: 'both' })
    extra.push(() => c.remove())
    after(() => {
      c.remove()
      introHold = false
      const h = $('.hero', curEl); if (h) h.classList.add('go')
      armTitles(curEl); armReveal(curEl)
    }, 1050)
  }
  let bgDone = false
  function bgRest() {
    if (bgDone) return; bgDone = true
    const q = ['/assets/img/hero-investor.webp', '/assets/img/hero-buyers.webp', '/assets/img/hero-home.webp', '/assets/img/c127-front.webp', '/assets/img/14o-building.webp', '/assets/img/c127-rear-garden.webp', '/assets/img/c127-living-2.webp', '/assets/img/c127-kitchen-unit1.webp', '/assets/img/c127-living.webp', '/assets/img/c127-bedroom.webp']
    const ric = (window as any).requestIdleCallback || ((f: any) => setTimeout(f, 600))
    function nx() { const u = q.shift(); if (!u) return; const im: any = new Image(); try { im.fetchPriority = 'low' } catch (_) {} im.decoding = 'async'; im.onload = im.onerror = () => { setTimeout(nx, 120) }; im.src = u }
    ric(() => { nx(); nx() })
  }
  function runIntro() {
    const pg = curEl, real = $('.nav .logo', pg), intro = $('#intro'), il = $('#il')
    if (!real || reduce || !intro || !il) { introFinish(); return }
    introBusy = true; introHold = true
    window.scrollTo({ top: 0, behavior: 'instant' })
    const hero = $('.hero', pg); if (hero) hero.classList.remove('go')
    armTitles(pg); armReveal(pg)
    intro.innerHTML = '<span class="ic" aria-hidden="true"><span class="dg"><i></i></span><span class="dg"><i></i></span><span class="dg"><i></i></span></span><span class="ib"></span>'
    const strips = $$('.dg i', intro), cur3 = [-1, -1, -1]
    strips.forEach((s) => { let h = ''; for (let d = 0; d < 10; d++) h += '<b>' + d + '</b>'; s.innerHTML = h })
    function setN(n: number) {
      const t = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]
      for (let k = 0; k < 3; k++) if (t[k] !== cur3[k]) { cur3[k] = t[k]; strips[k].style.transform = 'translateY(' + (-t[k] * 10) + '%)' }
    }
    setN(0)
    const ib3 = $('.ib', intro)
    il.innerHTML = ''; il.appendChild(real.querySelector('svg').cloneNode(true))
    il.style.width = real.getBoundingClientRect().width + 'px'; il.style.height = real.getBoundingClientRect().height + 'px'
    il.classList.remove('ctr', 'in', 'on'); il.style.color = getComputedStyle(real).color
    root.classList.add('ih-logo', 'ih-nav')
    intro.classList.remove('wipe'); intro.classList.add('on')
    const DUR = 2400, MAXW = 15000, t0 = performance.now()
    let loaded = 0, ended = false
    const IMGS: string[] = []
    $$('img', pg).forEach((m) => { const u = m.getAttribute('src'); if (u && IMGS.indexOf(u) < 0) IMGS.push(u) })
    const TOT = IMGS.length + 1
    const tick = () => { loaded++ }
    IMGS.forEach((u) => {
      const im: any = new Image(); im.decoding = 'async'
      im.onload = im.onerror = () => { (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(tick) }
      im.src = u
    })
    ;(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(tick, tick)
    ;(function cnt(t: number) {
      if (dead) return
      const tp = Math.min(1, (t - t0) / DUR), lp = Math.min(1, loaded / TOT), timeout = (t - t0) > MAXW
      const p = timeout ? 1 : Math.min(tp, lp), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      setN(Math.round(e * 100)); ib3.style.transform = 'scaleX(' + e + ')'
      if (p < 1 && introBusy) { requestAnimationFrame(cnt); return }
      if (!introBusy || ended) return
      ended = true
      bgRest()
      later(() => { intro.classList.add('wipe'); if (hero) hero.classList.add('go') }, 350)
      later(() => {
        const rr = real.getBoundingClientRect()
        il.style.transform = 'translate(' + rr.left + 'px,' + rr.top + 'px)'
        il.classList.add('on'); void il.offsetWidth; il.classList.add('in')
        root.classList.remove('ih-nav')
      }, 350 + 800)
      later(() => { root.classList.remove('ih-logo'); il.classList.remove('on') }, 350 + 800 + 1300)
      later(introFinish, 350 + 800 + 1500)
    })(t0)
  }
  on(document, 'click', () => { if (introBusy) introFinish() }, true)

  /* logo: na home volta ao topo */
  on(document, 'click', (e: any) => {
    const l = e.target.closest && e.target.closest('.logo')
    if (!l || introBusy || l.closest('.mnav') || location.pathname !== '/') return
    const a = l.closest('a[href]'); if (!a || a.getAttribute('href') !== '/') return
    e.preventDefault(); e.stopPropagation()
    ss.snapping = false
    window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' })
  }, true)

  /* menu do topo esmaece conforme a próxima seção cobre o hero */
  const navEl = $('.nav:not(.navfix)'), heroEl = $('.hero')
  function navFade() {
    if (!navEl || !heroEl) return
    const H = heroEl.offsetHeight, y = window.pageYOffset || 0
    const from = H - 330
    let p = (y - from) / 170; p = p < 0 ? 0 : p > 1 ? 1 : p
    navEl.style.opacity = p ? String(1 - p) : ''
    navEl.style.pointerEvents = p > .6 ? 'none' : ''
  }
  on(window, 'scroll', navFade, { passive: true }); on(window, 'resize', navFade); navFade()

  /* ============ MONTAR ============ */
  const safe = (fn: () => void) => { try { fn() } catch (e) { console.error(e) } }
  safe(() => initPage(curEl))
  const hero = $('.hero', curEl)
  if (hero) { hero.classList.remove('go'); void hero.offsetWidth; if (!introHold) frame(() => hero.classList.add('go')) }
  const hp = $('.hero .ph', curEl); if (hp) hp.style.setProperty('--hy', '0px')
  safe(() => splitAll(curEl))
  safe(() => { armTitles(curEl); armReveal(curEl) })
  safe(() => $$('.track', curEl).forEach((t) => {
    const s = parseFloat(t.getAttribute('data-start') || 0) * (t.clientWidth / 1440)
    t.scrollLeft = (t._home ? t._home() : 0) + s
  }))
  safe(() => { st.sliders.forEach((s: any) => { if (s) s.reset() }); st.pins.forEach((p: any) => p.reset()); st.lists.forEach((l: any) => l.reset()) })
  bands =$$('.band', curEl); stackEl = $('.stack>:first-child', curEl)
  safe(() => { bandMeasure(); stickyFix() })
  if (fxBar) fxBar.classList.add('on')
  extra.push(() => { if (fxBar) fxBar.classList.remove('on') })
  safe(() => { navBuild(curEl); lastY = window.scrollY })
  if (scrIO && !reduce) $$('.eyebrow', curEl).forEach((el) => { scrIO.unobserve(el); scrIO.observe(el) })

  root.classList.remove('cv-on')
  if (viaCv) {
    cvEnter(); bgRest()
  } else if (first) {
    try { runIntro() } catch (e) { console.error(e); introFinish() }
  } else if (!reduce) {
    introHold = true
    after(() => {
      introHold = false
      const h = $('.hero', curEl); if (h) h.classList.add('go')
      armTitles(curEl); armReveal(curEl)
      bgRest()
    }, 1050)
  } else {
    introHold = false
    bgRest()
  }

  return () => {
    dead = true
    offs.forEach((f) => f())
    tms.forEach(clearTimeout)
    ios.forEach((io) => io.disconnect())
    extra.forEach((f) => f())
  }
}
