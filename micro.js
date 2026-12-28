/* مايكرو-إنتراكشنز: ضغط مطوّل، تكديس السلة، شيمر الصور، فيدباك الفورم */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var HOLD_MS = 650;

  /* ١) الضغط المطوّل على أزرار "أضف للسلة" */
  var SEL = '.btn-gold[onclick*="addFromCard"]';
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest(SEL);
    if (!b) return;
    if (b.getAttribute('data-hold-ok') === '1') { b.setAttribute('data-hold-ok', '0'); return; }
    e.preventDefault(); e.stopPropagation();
  }, true);

  function cancelHold(b) {
    if (b._holdRaf) cancelAnimationFrame(b._holdRaf);
    b._holdRaf = null;
    b.classList.remove('is-holding');
    b.style.setProperty('--hold', '0');
  }
  function finishHold(b) {
    if (b._holdRaf) cancelAnimationFrame(b._holdRaf);
    b._holdRaf = null;
    b.classList.remove('is-holding');
    b.classList.add('is-done');
    b.style.setProperty('--hold', '1');
    b.setAttribute('data-hold-ok', '1');
    setTimeout(function () {
      b.classList.remove('is-done');
      b.style.setProperty('--hold', '0');
      b.setAttribute('data-hold-ok', '0');
    }, 700);
    b.click();
  }
  function startHold(e) {
    var b = e.target.closest && e.target.closest(SEL);
    if (!b || b.disabled) return;
    cancelHold(b);
    b.classList.add('is-holding');
    var t0 = performance.now();
    (function step(t) {
      var p = Math.min(1, (t - t0) / HOLD_MS);
      b.style.setProperty('--hold', p.toFixed(3));
      if (p < 1) b._holdRaf = requestAnimationFrame(step);
      else finishHold(b);
    })(t0);
  }
  document.addEventListener('pointerdown', startHold, { passive: true });
  document.addEventListener('pointerup', function (e) {
    var b = e.target.closest && e.target.closest(SEL);
    if (b && !b.classList.contains('is-done')) cancelHold(b);
  }, { passive: true });
  document.addEventListener('pointercancel', function (e) {
    var b = e.target.closest && e.target.closest(SEL);
    if (b) cancelHold(b);
  }, { passive: true });
  document.addEventListener('pointerleave', function (e) {
    var b = e.target.closest && e.target.closest(SEL);
    if (b) cancelHold(b);
  }, true);

  /* ٢) تكديس السلة */
  var items = document.getElementById('cartItems');
  if (items && window.MutationObserver) {
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        [].forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1 || n.classList.contains('stack-in')) return;
          n.classList.add('stack-in');
          requestAnimationFrame(function () {
            requestAnimationFrame(function () { n.classList.add('is-in'); });
          });
        });
      });
    }).observe(items, { childList: true });
  }

  /* ٣) شيمر صور المنتجات لحد ما تحمّل */
  function watchImages(root) {
    [].forEach.call((root || document).querySelectorAll('.card-img-clip'), function (clip) {
      if (clip.dataset.skel) return;
      clip.dataset.skel = '1';
      var img = clip.querySelector('img');
      if (!img) { clip.classList.add('is-loaded'); return; }
      if (img.complete && img.naturalWidth) { clip.classList.add('is-loaded'); return; }
      img.addEventListener('load', function () { clip.classList.add('is-loaded'); }, { once: true });
      img.addEventListener('error', function () { clip.classList.add('is-loaded'); }, { once: true });
    });
  }
  watchImages(document);
  document.addEventListener('DOMContentLoaded', function () { watchImages(document); });
  var grid = document.getElementById('featuredGrid');
  if (grid && window.MutationObserver) {
    new MutationObserver(function () { watchImages(grid); }).observe(grid, { childList: true });
  }

  /* ٤) فيدباك لايف للفورم */
  function mark(el, state) {
    el.classList.remove('ok', 'bad');
    if (state) el.classList.add(state);
  }
  function checkName(v) { return v.trim().length >= 3; }
  function checkPhone(v) {
    var d = v.replace(/[^0-9]/g, '');
    if (d.indexOf('0020') === 0) d = d.slice(4);
    if (d.indexOf('20') === 0 && d.length === 12) d = '0' + d.slice(2);
    return /^01[0125][0-9]{8}$/.test(d);
  }
  function checkMail(v) { return !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }
  function checkAddr(v) { return v.trim().length >= 8; }
  function wire(id, fn) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', function () {
      var v = el.value;
      if (!v.trim()) { mark(el, null); return; }
      mark(el, fn(v) ? 'ok' : 'bad');
    });
    el.addEventListener('blur', function () {
      if (!el.value.trim()) { mark(el, null); return; }
      mark(el, fn(el.value) ? 'ok' : 'bad');
    });
  }
  wire('userName', checkName);
  wire('userPhone', checkPhone);
  wire('registerEmail', checkMail);
  wire('userAddress', checkAddr);
})();
