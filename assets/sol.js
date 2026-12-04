/* Solutions pages: reveals, split headings, flip cards, scroll progress, pointer glow, tilt and magnetic buttons. */
(function () {
  var root = document.documentElement, MOTION = root.classList.contains('motion');
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* headings: words rise out of a mask; gold words shimmer */
  document.querySelectorAll('.split-h').forEach(function (h) {
    var label = h.textContent, vis = el('span'), k = 0; vis.setAttribute('aria-hidden', 'true');
    function add(text, gold) { text.split(/(\s+)/).forEach(function (p) { if (!p) return; if (/^\s+$/.test(p)) { vis.appendChild(document.createTextNode(' ')); return; }
      var w = el('span', 'sw'), i = el('span', gold ? 'gw' : '', p); i.style.setProperty('--k', k++); w.appendChild(i); vis.appendChild(w); }); }
    Array.prototype.slice.call(h.childNodes).forEach(function (n) { add(n.textContent, !!(n.classList && n.classList.contains('gold'))); });
    h.textContent = ''; h.appendChild(vis); h.appendChild(el('span', 'vh', label));
  });

  var rev = document.querySelectorAll('.rv,.io,.split-h');
  if (!MOTION) rev.forEach(function (e) { e.classList.add('in'); });
  else { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .18, rootMargin: '0px 0px -6% 0px' }); rev.forEach(function (e) { io.observe(e); }); }

  /* flip cards turn from problem to fix as they arrive */
  var tcs = document.querySelectorAll('.tc');
  if (!MOTION) tcs.forEach(function (c) { c.classList.add('on'); });
  else { var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io2.unobserve(e.target); } }); }, { threshold: .5 }); tcs.forEach(function (c) { io2.observe(c); }); }

  /* kickers decode from noise */
  if (MOTION) { var G = '#%&*+=?/<>0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    var io3 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io3.unobserve(e.target); var k = e.target, fin = k.textContent, f = 0; k.setAttribute('aria-label', fin);
      (function run() { f++; k.textContent = fin.split('').map(function (c, i) { return c === ' ' || i < f / 2 ? c : G[Math.random() * G.length | 0]; }).join(''); if (f < fin.length * 2 + 2) requestAnimationFrame(run); else k.textContent = fin; })(); }); }, { threshold: 1 });
    document.querySelectorAll('.kicker').forEach(function (k) { io3.observe(k); }); }

  /* scroll progress and hero fade */
  var hero = document.querySelector('.shero');
  if (MOTION) { var bar = el('div', 'sprog'); bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar); var tk = false;
    var up = function () { tk = false; var h = root.scrollHeight - innerHeight; bar.style.setProperty('--sp', h > 0 ? (scrollY / h).toFixed(4) : 0); if (hero) hero.style.setProperty('--hp', clamp(scrollY / (innerHeight * .9), 0, 1).toFixed(3)); };
    addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(up); } }, { passive: true }); up(); }

  /* pointer toys, mouse only */
  if (MOTION && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var glow = el('div', 'glow'); glow.setAttribute('aria-hidden', 'true'); document.body.appendChild(glow);
    var gx = -999, gy = -999, tx = -999, ty = -999;
    addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; glow.classList.add('on'); }, { passive: true });
    (function loop() { gx += (tx - gx) * .12; gy += (ty - gy) * .12; glow.style.setProperty('--gx', gx.toFixed(1) + 'px'); glow.style.setProperty('--gy', gy.toFixed(1) + 'px'); requestAnimationFrame(loop); })();
    document.querySelectorAll('.scard').forEach(function (c) {
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%'); c.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg'); c.style.setProperty('--rx', (-(y - .5) * 10).toFixed(2) + 'deg'); });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });
    document.querySelectorAll('.mag').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left) / r.width - .5) * 14 + 'px,' + ((e.clientY - r.top) / r.height - .5) * 12 + 'px)'; });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }
})();
