/* Hero particle field: scattered "data" assembles into a bar chart, then a gold coin ring, then scatters again.
   Usage: <canvas id="heroFx" aria-hidden="true"></canvas> inside a positioned container. */
(function () {
  var cv = document.getElementById('heroFx');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var force = (/[?&]fx=(bars|ring)/.exec(location.search) || [])[1]; if (force) reduce = true;
  var W = 0, H = 0, dpr = 1, N = 0, P = [], shapes = [], shape = 0, t0 = 0, running = false, visible = true;
  var COLORS = ['#F7C873', '#E8B638', '#D9A21B', '#E07A10', '#FFE7B0'];
  var HOLD = [2600, 4200, 4200];           /* ms per shape: scatter, bars, ring */

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function build() {
    var r = cv.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    N = W < 700 ? 1400 : 3600;

    var i, scatter = [], bars = [], ring = [];
    for (i = 0; i < N; i++) scatter.push([rnd(0, W), rnd(0, H)]);

    /* bar chart: 7 rising bars across the middle band */
    var bw = Math.min(W * 0.72, 880), bx = (W - bw) / 2, base = H * 0.9, top = H * 0.16;
    var hs = [0.26, 0.38, 0.33, 0.52, 0.64, 0.8, 1], nb = hs.length, gap = bw * 0.035, w1 = (bw - gap * (nb - 1)) / nb;
    var area = 0; for (i = 0; i < nb; i++) area += hs[i];
    for (i = 0; i < nb; i++) {
      var cnt = Math.round(N * hs[i] / area), k;
      for (k = 0; k < cnt; k++) {
        var edge = Math.random() < 0.28, x = bx + i * (w1 + gap) + rnd(0, w1), hh = (base - top) * hs[i], y = base - rnd(0, hh);
        if (edge) { if (Math.random() < 0.5) y = base - hh + rnd(0, 3); else x = bx + i * (w1 + gap) + (Math.random() < 0.5 ? rnd(0, 3) : w1 - rnd(0, 3)); }
        bars.push([x, y]);
      }
    }
    while (bars.length < N) bars.push(bars[Math.floor(Math.random() * bars.length)].slice());
    bars.length = N;

    /* coin ring with an inner ring */
    var cx = W / 2, cy = H * 0.5, R = Math.min(W * 0.36, H * 0.4);
    for (i = 0; i < N; i++) {
      var a = rnd(0, Math.PI * 2), inner = Math.random() < 0.3, rr = inner ? R * rnd(0.52, 0.6) : R * rnd(0.86, 1);
      ring.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    shapes = [scatter, bars, ring];

    if (P.length !== N) {
      P = [];
      for (i = 0; i < N; i++) P.push({ x: rnd(0, W), y: rnd(0, H), vx: 0, vy: 0, s: rnd(1, 2.6), a: rnd(0.5, 1), c: COLORS[i % COLORS.length], ph: rnd(0, 6.28), k: rnd(0.012, 0.04) });
    }
  }

  function frame(now) {
    if (!running) return;
    if (!t0) t0 = now;
    if (now - t0 > HOLD[shape]) { shape = (shape + 1) % shapes.length; t0 = now; if (shape === 0) reseed(); }
    var tg = shapes[shape], i, p, T = now / 1000, loose = shape === 0;
    ctx.clearRect(0, 0, W, H);
    for (i = 0; i < N; i++) {
      p = P[i];
      var tx = tg[i][0] + Math.cos(T * 0.9 + p.ph) * (loose ? 14 : 1.6), ty = tg[i][1] + Math.sin(T * 1.1 + p.ph) * (loose ? 14 : 1.6);
      p.vx = (p.vx + (tx - p.x) * p.k) * 0.86; p.vy = (p.vy + (ty - p.y) * p.k) * 0.86;
      p.x += p.vx; p.y += p.vy;
      ctx.globalAlpha = p.a * (loose ? 0.55 : 0.9) * (0.75 + 0.25 * Math.sin(T * 2 + p.ph));
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, p.s, p.s);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  function reseed() { var s = shapes[0], i; for (i = 0; i < N; i++) { s[i][0] = rnd(0, W); s[i][1] = rnd(0, H); } }

  function drawStatic() {
    var tg = shapes[force === "ring" ? 2 : 1], i, p;
    ctx.clearRect(0, 0, W, H);
    for (i = 0; i < N; i++) { p = P[i]; ctx.globalAlpha = p.a * 0.85; ctx.fillStyle = p.c; ctx.fillRect(tg[i][0], tg[i][1], p.s, p.s); }
    ctx.globalAlpha = 1;
  }
  function start() { if (reduce) { drawStatic(); return; } if (running || !visible || document.hidden) return; running = true; requestAnimationFrame(frame); }
  function stop() { running = false; }

  build();
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); if (reduce) drawStatic(); }, 150); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(cv);
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  start();
})();
