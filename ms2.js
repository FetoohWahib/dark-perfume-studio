/* كروت 3D: بتتحرك مع الماوس والسكرول — transform/opacity بس */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
  var MAXX = 9, MAXY = 12;
  document.documentElement.classList.add('ms-js');

  function bindCard(card) {
    if (card.dataset.tilt === '1') return;
    card.dataset.tilt = '1';
    if (reduce || touch) return;
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--ry', ((px - 0.5) * 2 * MAXY).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((0.5 - py) * 2 * MAXX).toFixed(2) + 'deg');
      card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    }, { passive: true });
    card.addEventListener('pointerleave', function () {
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--rx', '0deg');
    }, { passive: true });
  }

  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var card = en.target;
      io.unobserve(card);
      card.classList.add('is-in');
      setTimeout(function () { card.style.removeProperty('--i'); }, 900);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 }) : null;

  function scan(root) {
    var scope = root || document;
    var grids = scope.querySelectorAll('#fullProductGrid, #featuredGrid');
    [].forEach.call(grids, function (g) {
      [].forEach.call(g.querySelectorAll('.card'), function (c, i) {
        bindCard(c);
        if (!io || c.classList.contains('is-in')) return;
        c.style.setProperty('--i', (i % 6));
        io.observe(c);
      });
    });
    [].forEach.call(scope.querySelectorAll('.ms-grid .card'), function (c, i) {
      bindCard(c);
      if (!c.style.getPropertyValue('--i')) c.style.setProperty('--i', i % 3);
    });
  }
  scan(document);

  ['featuredGrid', 'fullProductGrid'].forEach(function (id) {
    var g = document.getElementById(id);
    if (g && window.MutationObserver) new MutationObserver(function () { scan(g); }).observe(g, { childList: true });
  });

  /* شبكة أمان: مفيش كارت يفضل مخفي */
  function rescue() {
    [].forEach.call(document.querySelectorAll('.card:not(.is-in)'), function (c) {
      var r = c.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) c.classList.add('is-in');
    });
  }
  setTimeout(rescue, 1600);
  window.addEventListener('scroll', function () { setTimeout(rescue, 60); }, { passive: true });

  /* إمالة الزجاجة في الهيرو مع الماوس */
  var bottle = document.querySelector('.ms-bottle');
  var stage = document.querySelector('.ms-stage');
  if (bottle && stage && !reduce && !touch) {
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      bottle.style.setProperty('--tilt-y', (px * 10).toFixed(2) + 'deg');
      bottle.style.setProperty('--tilt-x', (-py * 7).toFixed(2) + 'deg');
    }, { passive: true });
  }
})();
