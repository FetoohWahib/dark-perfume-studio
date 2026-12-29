/* النسخة التالتة: فهرس الغلاف + معاينة الصورة مع الماوس */
(function () {
  var rows = document.getElementById('v3Rows');
  var P = window.PERFUMES || [];
  function price(p) {
    try { if (typeof defaultPrice === 'function') return defaultPrice(p); } catch (e) {}
    return p.price || (p.prices && p.prices[100]) || 0;
  }
  function notes(p) {
    var n = p.notes || p.notesAr || p.family;
    if (Array.isArray(n)) return n.join(' · ');
    return n || '';
  }
  if (rows && P.length) {
    var feat = (window.PERFUME_FEATURED && window.PERFUME_FEATURED.length) ? window.PERFUME_FEATURED : P;
    var pick = feat.slice(0, 6);
    rows.innerHTML = pick.map(function (p, i) {
      return '<div class="v3-row" onclick="openProduct(' + p.id + ')">' +
        '<span class="v3-row-n">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="v3-row-t"><span class="v3-row-name">' + (p.name || '') + '</span>' +
        '<span class="v3-row-latin">' + (p.latin || '') + '</span>' +
        (notes(p) ? '<span class="v3-row-notes">' + notes(p) + '</span>' : '') + '</span>' +
        '<span class="v3-row-price">' + price(p) + ' ج.م</span>' +
        '<span class="v3-row-go">←</span></div>';
    }).join('');
  }

  /* معاينة صورة العطر جنب المؤشر على الديسكتوب */
  var hover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  if (hover) {
    var pv = document.createElement('div');
    pv.className = 'v3-preview';
    pv.style.cssText = 'position:fixed;z-index:60;width:150px;height:190px;pointer-events:none;' +
      'opacity:0;transition:opacity .25s ease;overflow:hidden;background:#f2ebdd;' +
      'box-shadow:0 30px 60px -30px rgba(23,20,15,.5)';
    pv.innerHTML = '<img alt="" style="width:100%;height:100%;object-fit:cover;display:block">';
    document.body.appendChild(pv);
    var img = pv.querySelector('img');
    var cards = document.querySelectorAll('#fullProductGrid .card');
    var cardImgs = [].map.call(cards, function (c) {
      var i = c.querySelector('.card-img'); return i ? i.src : '';
    });
    var cur = -1;
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest && e.target.closest('#fullProductGrid .card');
      if (card) {
        var idx = [].indexOf.call(cards, card);
        if (idx !== cur) { cur = idx; img.src = cardImgs[idx] || ''; }
        pv.style.opacity = '1';
        pv.style.left = Math.min(window.innerWidth - 170, e.clientX + 24) + 'px';
        pv.style.top = Math.max(12, Math.min(window.innerHeight - 210, e.clientY - 95)) + 'px';
      } else { pv.style.opacity = '0'; cur = -1; }
    }, { passive: true });
  }
})();
