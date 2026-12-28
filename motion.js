/* محرك المشاهد: سكرول ناعم + تقدّم لكل مشهد، كله transform/opacity */
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { doc.classList.add('no-motion'); return; }

  var hasLenis = typeof window.Lenis === 'function';
  var lenis = null;
  try {
    if (hasLenis) {
      lenis = new window.Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.5, lerp: 0.11 });
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  } catch (e) { lenis = null; }

  doc.classList.add('js-motion');

  var scenes = [].slice.call(document.querySelectorAll('[data-scene]'));
  var parallax = [].slice.call(document.querySelectorAll('[data-parallax]'));
  var mob = window.matchMedia('(max-width: 992px)').matches;
  var vh = window.innerHeight;

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  function update() {
    var i, s, r, total, p;
    for (i = 0; i < scenes.length; i++) {
      s = scenes[i];
      r = s.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 1.2) continue;
      if (s.getAttribute('data-mode') === 'enter') {
        p = clamp01((vh - r.top) / (vh * 0.8));
      } else {
        total = Math.max(1, s.offsetHeight);
        p = clamp01((vh - r.top) / total);
      }
      s.style.setProperty('--p', p.toFixed(4));
      if (s.hasAttribute('data-count-scene')) {
        var cp = clamp01((p - 0.12) / 0.5), nums = s.querySelectorAll('[data-count]');
        for (var k = 0; k < nums.length; k++) {
          var target = +nums[k].getAttribute('data-count');
          var val = String(Math.round(target * cp));
          if (nums[k].textContent !== val) nums[k].textContent = val;
        }
      }
    }
    var speed = mob ? 0.04 : 0.08;
    for (i = 0; i < parallax.length; i++) {
      var el = parallax[i];
      var pr = el.getBoundingClientRect();
      if (pr.bottom < -200 || pr.top > vh + 200) continue;
      var d = (pr.top + pr.height / 2 - vh / 2) * -speed;
      el.style.transform = 'translate3d(0,' + d.toFixed(1) + 'px,0)';
    }
  }

  var ticking = false;
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; onScroll(); }, { passive: true });
  window.addEventListener('load', onScroll);

  if (lenis) { lenis.on('scroll', onScroll); }

  // روابط القائمة تفضل شغالة مع السكرول الناعم
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !lenis) return;
    var id = a.getAttribute('href').slice(1);
    var t = id ? document.getElementById(id) : null;
    if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -70 }); }
  });

  update();
})();
