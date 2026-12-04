/* Hero 3D: a cloud of gold points in real perspective that morphs between
   scattered data, a globe, a twisted fibre bundle and a coin ring.
   It turns slowly, leans toward the pointer and flies toward the camera as the hero scrolls away.
   No libraries. Usage: <canvas id="heroFx" aria-hidden="true"></canvas> inside a positioned container. */
(function () {
  var cv = document.getElementById('heroFx');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var reduce = false;
  try { reduce = /[?&]static/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var W = 0, H = 0, dpr = 1, N = 0, P = [], shapes = [], shape = 1, t0 = 0, running = false, visible = true;
  var HOLD = [2600, 5200, 5200, 5200];          /* ms per shape: cloud, globe, fibre, ring */
  var ORDER = [0, 1, 2, 3];
  var mx = 0, my = 0, tmx = 0, tmy = 0, rotY = 0, zoom = 0;
  var sprites = [], spritesLight = [], root = document.documentElement;
  function isLight() { return root.dataset.theme === 'light'; }

  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* soft glowing dots, pre-rendered once per colour */
  function makeSprites() {
    sprites = paint(['255,231,176', '247,200,115', '232,182,56', '217,162,27', '224,122,16']);
    /* on a light page the points are drawn normally, in deeper golds, so they read against ivory */
    spritesLight = paint(['176,122,11', '192,138,18', '154,106,8', '184,88,10', '217,162,27']);
  }
  function paint(cols) {
    return cols.map(function (c) {
      var s = document.createElement('canvas'), n = 32; s.width = s.height = n;
      var g = s.getContext('2d'), gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
      gr.addColorStop(0, 'rgba(' + c + ',1)'); gr.addColorStop(.25, 'rgba(' + c + ',.85)'); gr.addColorStop(1, 'rgba(' + c + ',0)');
      g.fillStyle = gr; g.fillRect(0, 0, n, n); return s;
    });
  }

  function build() {
    var r = cv.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = W < 700 ? 1300 : 2800;
    if (n === N && shapes.length) return;
    N = n;
    var i, cloud = [], globe = [], fibre = [], ring = [];
    var GA = Math.PI * (3 - Math.sqrt(5));
    for (i = 0; i < N; i++) {
      /* cloud: a wide, deep field */
      cloud.push([rnd(-1.8, 1.8), rnd(-1.1, 1.1), rnd(-1.5, 1.5)]);
      /* globe: fibonacci sphere with a few points drifting off the surface */
      var y = 1 - (i / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th = GA * i, k = Math.random() < .12 ? rnd(1.05, 1.25) : 1;
      globe.push([Math.cos(th) * rad * k, y * k, Math.sin(th) * rad * k]);
      /* fibre: seven strands twisted into one rope, the FiBr idea */
      var strand = i % 7, u = (i / N) * 2 - 1, tw = u * Math.PI * 2.2 + strand * (Math.PI * 2 / 7), sr = .36 + .05 * Math.sin(u * 9 + strand);
      fibre.push([u * 1.55, Math.cos(tw) * sr + rnd(-.03, .03), Math.sin(tw) * sr + rnd(-.03, .03)]);
      /* ring: a gold coin edge with an inner rim */
      var a = rnd(0, Math.PI * 2), inner = Math.random() < .28, rr = inner ? rnd(.56, .62) : rnd(.92, 1.02);
      ring.push([Math.cos(a) * rr * 1.05, Math.sin(a) * rr * 1.05, rnd(-.07, .07)]);
    }
    shapes = [cloud, globe, fibre, ring];
    P = [];
    for (i = 0; i < N; i++) {
      var c = cloud[i];
      P.push({ x: c[0], y: c[1], z: c[2], vx: 0, vy: 0, vz: 0, s: rnd(.6, 1.5), sp: (i * 7) % 5, ph: rnd(0, 6.28), k: rnd(.018, .045) });
    }
  }

  function draw(T, target, settle) {
    ctx.clearRect(0, 0, W, H);
    var light = isLight(), set = light ? spritesLight : sprites;
    ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
    var S = Math.min(W, H) * (W < 700 ? .36 : .34) * (1 + zoom * 1.6), cx = W / 2, cy = H / 2, F = 3.2;
    var ry = rotY + mx * .5, rx = .28 + my * .35 + (shape === 3 ? -.25 : 0);
    var cyR = Math.cos(ry), syR = Math.sin(ry), cxR = Math.cos(rx), sxR = Math.sin(rx);
    for (var i = 0; i < N; i++) {
      var p = P[i];
      if (target) {
        var t = target[i], j = settle ? .012 : .06;
        var tx = t[0] + Math.cos(T * .9 + p.ph) * j, ty = t[1] + Math.sin(T * 1.1 + p.ph) * j, tz = t[2] + Math.sin(T * .7 + p.ph) * j;
        p.vx = (p.vx + (tx - p.x) * p.k) * .86; p.vy = (p.vy + (ty - p.y) * p.k) * .86; p.vz = (p.vz + (tz - p.z) * p.k) * .86;
        p.x += p.vx; p.y += p.vy; p.z += p.vz;
      }
      /* rotate, then project */
      var x1 = p.x * cyR + p.z * syR, z1 = -p.x * syR + p.z * cyR;
      var y2 = p.y * cxR - z1 * sxR, z2 = p.y * sxR + z1 * cxR;
      var zz = F + z2 - zoom * 2.2;
      if (zz < .25) continue;
      var f = F / zz, px = cx + x1 * S * f, py = cy + y2 * S * f;
      if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
      var depth = (1.6 - z2) / 3.2;                   /* 1 near, 0 far */
      var size = (2 + p.s * 3.2) * f * (W < 700 ? .8 : 1);
      ctx.globalAlpha = Math.max(.04, Math.min(1, (.18 + depth * .75) * (.75 + .25 * Math.sin(T * 2 + p.ph)) * (1 - zoom * .7))) * (light ? .7 : 1);
      ctx.drawImage(set[p.sp], px - size / 2, py - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  var last = 0;
  function frame(now) {
    if (!running) return;
    if (!t0) t0 = now;
    var dt = Math.min(50, now - (last || now)); last = now;
    if (now - t0 > HOLD[shape]) { shape = (shape + 1) % ORDER.length; t0 = now; }
    rotY += dt * .00018 * (shape === 2 ? 1.8 : 1);
    mx += (tmx - mx) * .05; my += (tmy - my) * .05;
    var hz = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * .9)));
    zoom += (hz - zoom) * .12;
    draw(now / 1000, shapes[shape], shape !== 0);
    requestAnimationFrame(frame);
  }

  function drawStatic() {
    var g = shapes[1], i;
    for (i = 0; i < N; i++) { P[i].x = g[i][0]; P[i].y = g[i][1]; P[i].z = g[i][2]; }
    rotY = .6; draw(0, null, true);
  }
  function start() { if (reduce) { drawStatic(); return; } if (running || !visible || document.hidden) return; running = true; last = 0; requestAnimationFrame(frame); }
  function stop() { running = false; }

  makeSprites(); build();
  document.addEventListener('themechange', function () { if (reduce) drawStatic(); });
  addEventListener('pointermove', function (e) { tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5; }, { passive: true });
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); if (reduce) drawStatic(); }, 150); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(cv);
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  start();
})();
