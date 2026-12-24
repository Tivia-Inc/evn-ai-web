// 가이드 움직임·표 정렬. 내용은 HTML에 다 있고 여기서는 덧입히기만 한다.
(function () {
  var d = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fmt(v, dec) { return v.toLocaleString('ko-KR', { minimumFractionDigits: 0, maximumFractionDigits: dec }); }
  function count(el) {
    var n = parseFloat(el.dataset.n), dec = Math.min(1, (el.dataset.n.split('.')[1] || '').length), t0 = null;
    if (still || !isFinite(n)) return;
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(n * e, dec); if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(n, dec); }
    requestAnimationFrame(step);
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; e.target.classList.add('in'); e.target.querySelectorAll('.cnt').forEach(count); io.unobserve(e.target); });
  }, { threshold: 0.18 }) : null;
  d.querySelectorAll('.reveal').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });

  d.querySelectorAll('.tblbox').forEach(function (box) {
    var body = box.querySelector('tbody'), rows = [].slice.call(body.rows);
    box.querySelectorAll('thead button').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = +b.dataset.c, num = b.dataset.k === 'num', asc = b.getAttribute('aria-sort') !== 'ascending';
        if (num && !b.hasAttribute('aria-sort')) asc = true;
        box.querySelectorAll('thead button').forEach(function (x) { x.removeAttribute('aria-sort'); });
        b.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
        rows.sort(function (x, y) {
          var a = x.cells[c], z = y.cells[c];
          if (num) { var p = parseFloat(a.dataset.v), q = parseFloat(z.dataset.v); if (isNaN(p)) return 1; if (isNaN(q)) return -1; return asc ? p - q : q - p; }
          return (asc ? 1 : -1) * a.textContent.localeCompare(z.textContent, 'ko');
        });
        rows.forEach(function (r) { body.appendChild(r); });
      });
    });
    box.querySelectorAll('.chips button').forEach(function (b) {
      b.addEventListener('click', function () {
        box.querySelectorAll('.chips button').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        var f = b.dataset.f.split(':');
        rows.forEach(function (r) {
          var ok = true;
          if (f[0] === 'g') ok = r.dataset.g === f[1];
          if (f[0] === 'max') { var v = parseFloat(r.cells[+f[1]].dataset.v); ok = !isNaN(v) && v <= +f[2]; }
          if (f[0] === 'min') { var w = parseFloat(r.cells[+f[1]].dataset.v); ok = !isNaN(w) && w >= +f[2]; }
          r.hidden = !ok;
        });
      });
    });
  });

  d.querySelectorAll('.calc').forEach(function (c) {
    var keys = JSON.parse(c.dataset.keys), sels = c.querySelectorAll('select');
    function run() {
      var sum = {}; keys.forEach(function (k) { sum[k] = 0; });
      sels.forEach(function (s) { var o = s.selectedOptions[0]; keys.forEach(function (k) { sum[k] += parseFloat(o.dataset[k] || 0); }); });
      keys.forEach(function (k) { var el = c.querySelector('[data-o="' + k + '"]'); if (el) el.textContent = fmt(Math.round(sum[k] * 10) / 10, 1); });
    }
    sels.forEach(function (s) { s.addEventListener('change', run); });
    run();
  });
})();
