/* Página de projeto: galeria em carrossel infinito (imagem 1 centralizada), arrasto com inércia e encaixe suave */
(function () {
  'use strict';
  var tr = document.querySelector('.pjtr'); if (!tr || tr.closest('[hidden]')) return;
  var orig = [].slice.call(tr.children), n = orig.length, MID = 2;
  var cnt = document.querySelector('.pjc'), prev = document.querySelector('.pjprev'), next = document.querySelector('.pjnext');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clones() { return orig.map(function (e) { var c = e.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.classList.add('cl'); return c; }); }
  var first = orig[0];
  clones().forEach(function (c) { tr.insertBefore(c, first); });
  clones().forEach(function (c) { tr.insertBefore(c, tr.children[0]); });
  clones().forEach(function (c) { tr.appendChild(c); });
  clones().forEach(function (c) { tr.appendChild(c); });
  var slides = [].slice.call(tr.children), total = slides.length;
  function left(i) { return slides[i].getBoundingClientRect().left - tr.getBoundingClientRect().left + tr.scrollLeft; }
  function pos(i) { return left(i) - (tr.clientWidth - slides[i].offsetWidth) / 2; }
  function step() { return left(1) - left(0); }
  function idxAt(x) { return Math.max(0, Math.min(total - 1, Math.round((x - pos(0)) / step()))); }
  function cur() { return idxAt(tr.scrollLeft); }
  function pad(i) { return (i < 10 ? '0' : '') + i; }
  function logical(i) { return ((i % n) + n) % n; }
  function ui() { if (cnt) cnt.textContent = pad(logical(cur()) + 1) + '/' + pad(n); }
  function jump(i) { cancel(); tr.scrollLeft = pos(i); }

  /* animação própria (easing suave, igual ao resto do site) */
  var raf = 0, animating = false, snapType = '';
  function cancel() { cancelAnimationFrame(raf); if (animating) { animating = false; tr.style.scrollSnapType = snapType; } }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }   /* easeInOutCubic */
  function easeOut(t) { return 1 - Math.pow(1 - t, 4); }                                    /* easeOutQuart */
  function animTo(x, dur, fn) {
    cancel();
    if (reduce || Math.abs(x - tr.scrollLeft) < 1) { tr.scrollLeft = x; settleSoon(); return; }
    animating = true; snapType = tr.style.scrollSnapType; tr.style.scrollSnapType = 'none';
    var x0 = tr.scrollLeft, t0 = performance.now();
    (function f(now) {
      var t = Math.min(1, (now - t0) / dur);
      tr.scrollLeft = x0 + (x - x0) * (fn || ease)(t);
      if (t < 1) raf = requestAnimationFrame(f);
      else { animating = false; tr.style.scrollSnapType = snapType; settleSoon(); }
    })(t0);
  }
  var tgt = null;
  function goTo(i) { tgt = i; animTo(pos(i), 900); }

  /* ao parar: encaixa na imagem mais próxima e volta para a sequência do meio (visualmente idêntico) */
  var timer = 0, down = false;
  function settleSoon() { clearTimeout(timer); timer = setTimeout(settle, 160); }
  function settle() {
    timer = 0; if (down || animating) return; tgt = null;
    var i = cur(), off = pos(i) - tr.scrollLeft;
    if (Math.abs(off) > 1.5) { animTo(pos(i), 600, easeOut); return; }
    var t = MID * n + logical(i);
    if (i !== t) jump(t);
    ui();
  }
  tr.addEventListener('scroll', function () { ui(); if (!animating) settleSoon(); }, { passive: true });
  function move(d) { goTo((tgt !== null ? tgt : cur()) + d); }
  if (prev) prev.addEventListener('click', function () { move(-1); });
  if (next) next.addEventListener('click', function () { move(1); });
  tr.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
  });

  /* arrastar com o mouse: segue o ponteiro, solta com inércia e encaixa (touch rola nativamente) */
  var sx = 0, sl = 0, lx = 0, lt = 0, vel = 0, moved = false;
  tr.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    cancel(); down = true; moved = false; tgt = null; sx = lx = e.clientX; sl = tr.scrollLeft; lt = performance.now(); vel = 0;
  });
  window.addEventListener('pointermove', function (e) {
    if (!down) return;
    if (!moved && Math.abs(e.clientX - sx) > 4) { moved = true; tr.classList.add('drag'); try { tr.setPointerCapture(e.pointerId); } catch (_) {} }
    if (!moved) return;
    var now = performance.now(), dt = Math.max(1, now - lt);
    vel = vel * .6 + ((lx - e.clientX) / dt) * .4; lx = e.clientX; lt = now;
    tr.scrollLeft = sl - (e.clientX - sx);
  });
  function up() {
    if (!down) return; down = false; tr.classList.remove('drag');
    if (!moved) return;
    if (performance.now() - lt > 90) vel = 0;
    var c = cur(), t = idxAt(tr.scrollLeft + vel * 220);          /* projeta a inércia */
    t = Math.max(c - 2, Math.min(c + 2, t));
    tgt = t; animTo(pos(t), 950, easeOut);
  }
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);

  /* clicar numa imagem (sem arrastar) abre ela em tela cheia; fecha no botão, no fundo ou com Esc */
  var dragged = false;
  tr.addEventListener('pointerdown', function () { dragged = false; });
  window.addEventListener('pointermove', function () { if (down && moved) dragged = true; });
  var lb = document.createElement('div'), lbImg = document.createElement('img'), lbX = document.createElement('button'), lastFocus = null;
  lb.className = 'lbx'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image viewer');
  lbX.type = 'button'; lbX.className = 'lbx-x'; lbX.setAttribute('aria-label', 'Close image');
  lbX.innerHTML = 'Close<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>';
  lbImg.alt = ''; lb.appendChild(lbImg); lb.appendChild(lbX); document.body.appendChild(lb);
  function openLb(img) {
    lastFocus = document.activeElement; lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt || '';
    lb.classList.add('on'); document.documentElement.classList.add('lbx-open'); lbX.focus({ preventScroll: true });
  }
  function closeLb() {
    if (!lb.classList.contains('on')) return;
    lb.classList.remove('on'); document.documentElement.classList.remove('lbx-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  tr.addEventListener('click', function (e) {
    var fig = e.target.closest && e.target.closest('.pjs'), img = fig && fig.querySelector('img'); if (!img || dragged) return;
    openLb(img);
  });
  lbX.addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); else if (e.key === 'Tab' && lb.classList.contains('on')) { e.preventDefault(); lbX.focus(); } });
  tr.addEventListener('dragstart', function (e) { e.preventDefault(); });
  window.addEventListener('resize', function () { jump(MID * n + logical(cur())); ui(); });
  jump(MID * n); ui();
  window.addEventListener('load', function () { jump(MID * n + logical(cur())); ui(); });
})();
