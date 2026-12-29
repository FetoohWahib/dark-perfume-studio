/* كروت 3D: بتتحرك مع الماوس والسكرول — transform/opacity بس */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
  var MAXX = 9, MAXY = 12;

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

  function scan(root) {
    [].forEach.call((root || document).querySelectorAll('.card'), bindCard);
  }
  scan();
  var grid = document.getElementById('featuredGrid');
  if (grid && window.MutationObserver) new MutationObserver(function () { scan(grid); }).observe(grid, { childList: true });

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
