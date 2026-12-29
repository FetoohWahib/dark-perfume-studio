/* تحميل طبقة النظام + حقن مشهد المنتجات (عشان الـbuild الحالي) */
(function () {
  if (!document.querySelector('link[data-ms2]')) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'ms2.css';
    l.setAttribute('data-ms2', '1'); document.head.appendChild(l);
  }
  if (!document.querySelector('script[data-ms2]')) {
    var sc = document.createElement('script'); sc.src = 'ms2.js'; sc.defer = true;
    sc.setAttribute('data-ms2', '1'); document.head.appendChild(sc);
  }
  var stage = document.querySelector('.ms-stage');
  if (stage && !document.getElementById('featuredGrid')) {
    var d = document.createElement('div');
    d.className = 'ms-copy ms-copy--grid';
    d.innerHTML = '<p class="ms-kicker">FEATURED · 03 ITEMS</p><h2 class="ms-line">اختار <em>عطرك</em></h2><div class="grid ms-grid" id="featuredGrid"></div>';
    var three = stage.querySelector('.ms-copy--three');
    stage.insertBefore(d, three || null);
  }
  /* الصفحة بتبني المنتجات قبل ما السكربت ده يشتغل — نعيد البناء بعد الحقن */
  function rebuild() {
    try { if (typeof window.renderProducts === 'function') window.renderProducts(); } catch (e) {}
    try { if (typeof window.renderShop === 'function') window.renderShop(); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(rebuild, 0); });
  else setTimeout(rebuild, 0);
})();

/* محرك واحد: السكرول بيحدد رقم، الرقم بيتهدّى، والزجاجة والنص والكلمة بيقروا منه */
(function () {
  var root = document.getElementById('ms');
  if (!root) return;
  var bottle = root.querySelector('.ms-bottle');
  var word = root.querySelector('.ms-word');
  var blob = root.querySelector('.ms-blob');
  var copies = [].slice.call(root.querySelectorAll('.ms-copy'));
  var stageEl = root.querySelector('.ms-stage');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var goal = 0, s = 0, running = false;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function windowOn(p, inFrom, inTo, outFrom, outTo) {
    if (p <= inFrom || p >= outTo) return 0;
    if (p < inTo) return (p - inFrom) / (inTo - inFrom);
    if (p > outFrom) return 1 - (p - outFrom) / (outTo - outFrom);
    return 1;
  }

  function paint() {
    var n = copies.length;
    var p = s * n;
    bottle.style.transform = 'translate3d(0,' + (-p * 6).toFixed(2) + 'vh,0) rotateX(var(--tilt-x,0deg)) rotateY(calc(' + (-9 + p * 12).toFixed(2) + 'deg + var(--tilt-y,0deg))) scale(' + (1 + p * 0.02).toFixed(3) + ')';
    word.style.transform = 'translate(-50%,-50%) translate3d(' + (-p * 4).toFixed(2) + 'vw,0,0)';
    blob.style.transform = 'translate(-50%,-50%) scale(' + (1 + p * 0.06).toFixed(3) + ')';
    var last = copies.length - 1;
    var onCopy = null;
    copies.forEach(function (c, i) {
      var w = (i === last)
        ? windowOn(p, i - 0.45, i - 0.2, 99, 100)
        : windowOn(p, i - 0.45, i - 0.2, i + 0.2, i + 0.45);
      if (w > 0.5) onCopy = c;
      c.classList.toggle('is-on', w > 0.5);
      c.style.opacity = w;
      c.style.transform = (c.classList.contains('ms-copy--two') ? 'translateY(-50%) ' : '') + 'translate3d(0,' + ((1 - w) * 14).toFixed(1) + 'px,0)';
    });
    if (stageEl) stageEl.classList.toggle('is-grid', !!(onCopy && onCopy.classList.contains('ms-copy--grid')));
    syncTheme();
  }

  function loop() {
    s += (goal - s) * (reduce ? 1 : 0.14);
    if (Math.abs(goal - s) < 0.0005) { s = goal; running = false; }
    paint();
    if (running) requestAnimationFrame(loop);
  }
  function read() {
    var r = root.getBoundingClientRect();
    var total = Math.max(1, root.offsetHeight - window.innerHeight);
    goal = clamp(-r.top / total, 0, 1);
    if (!running) { running = true; requestAnimationFrame(loop); }
  }
  function syncTheme() {
    var home = document.getElementById('homePage');
    document.documentElement.classList.add('ms-light');
  }
  if (typeof window.showPage === 'function') {
    var _show = window.showPage;
    window.showPage = function (name) { var r = _show.apply(this, arguments); syncTheme(); return r; };
  }
  window.addEventListener('scroll', read, { passive: true });
  window.addEventListener('resize', read, { passive: true });
  window.addEventListener('load', read);
  read();
  if (reduce) { s = goal; paint(); }
})();
