/* Case studies: draw the consolidation network, fill the rollout line on scroll, tilt the index cards. */
(function () {
  var NS = 'http://www.w3.org/2000/svg', root = document.documentElement, MOTION = root.classList.contains('motion');
  function s(tag, attrs, parent, text) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; parent.appendChild(n); return n; }

  var net = document.getElementById('net');
  if (net) {
    var nodes = JSON.parse(net.dataset.nodes), core = net.dataset.core;
    var W = 1080, H = 520, cx = W / 2, cy = H / 2, R = 92, svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('aria-hidden', 'true');
    var defs = s('defs', {}, svg), lg = s('linearGradient', { id: 'ng', x1: '0', x2: '1', y1: '0', y2: '0' }, defs);
    s('stop', { offset: '0', 'stop-color': '#E8B638' }, lg); s('stop', { offset: '1', 'stop-color': '#FFE7B0' }, lg);
    var cg = s('radialGradient', { id: 'ncg', cx: '.4', cy: '.35' }, defs);
    s('stop', { offset: '0', 'stop-color': '#FFE7B0' }, cg); s('stop', { offset: '.55', 'stop-color': '#E8B638' }, cg); s('stop', { offset: '1', 'stop-color': '#E07A10' }, cg);
    var hg = s('radialGradient', { id: 'nhg' }, defs); s('stop', { offset: '0', 'stop-color': 'rgba(232,182,56,.4)' }, hg); s('stop', { offset: '1', 'stop-color': 'rgba(232,182,56,0)' }, hg);
    var wires = s('g', {}, svg), items = s('g', {}, svg);
    var n = nodes.length;
    nodes.forEach(function (label, i) {
      /* spread the sources on an ellipse, starting top-left, going round */
      var a = -Math.PI * .82 + (i / n) * Math.PI * 2, x = cx + Math.cos(a) * 420, y = cy + Math.sin(a) * 200;
      var w = Math.max(110, label.length * 8.6 + 46), h = 46;
      x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x));
      var ex = cx + Math.cos(a) * (R + 8), ey = cy + Math.sin(a) * (R + 8), mx = (x + ex) / 2, my = (y + ey) / 2 - 30 * Math.cos(a);
      var d = 'M' + x.toFixed(1) + ',' + y.toFixed(1) + ' Q' + mx.toFixed(1) + ',' + my.toFixed(1) + ' ' + ex.toFixed(1) + ',' + ey.toFixed(1);
      s('path', { d: d, class: 'wire', pathLength: '1', style: '--i:' + i }, wires);
      s('path', { d: d, class: 'flow', style: 'animation-delay:' + (-i * .27).toFixed(2) + 's' }, wires);
      var g = s('g', { class: 'node', style: '--i:' + i }, items);
      s('rect', { x: (x - w / 2).toFixed(1), y: (y - h / 2).toFixed(1), width: w.toFixed(1), height: h, rx: 23 }, g);
      s('circle', { cx: (x - w / 2 + 20).toFixed(1), cy: y.toFixed(1), r: 5 }, g);
      s('text', { x: (x - w / 2 + 34).toFixed(1), y: (y + 5.5).toFixed(1) }, g, label);
    });
    var hub = s('g', { class: 'hub' }, svg);
    s('circle', { cx: cx, cy: cy, r: R * 2, fill: 'url(#nhg)' }, hub);
    s('circle', { cx: cx, cy: cy, r: R + 24, class: 'ring' }, hub);
    s('circle', { cx: cx, cy: cy, r: R + 11, class: 'ring r2' }, hub);
    s('circle', { cx: cx, cy: cy, r: R - 4, fill: 'url(#ncg)', class: 'pulse' }, hub);
    var words = core.split(' '), t = s('text', { x: cx, y: cy + (words.length > 1 ? -4 : 9), 'text-anchor': 'middle', class: 'core-t' }, hub);
    words.forEach(function (w, i) { s('tspan', { x: cx, dy: i ? 28 : 0 }, t, w); });
    net.insertBefore(svg, net.firstChild);
    if (!MOTION) net.classList.add('in');
    else new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { net.classList.add('in'); o.disconnect(); } }, { threshold: .25 }).observe(net);
  }

  /* rollout: the line fills and each step lights as you pass it */
  var roll = document.querySelector('.roll');
  if (roll) {
    var steps = roll.querySelectorAll('li');
    var tick = function () {
      var r = roll.getBoundingClientRect(), p = MOTION ? Math.max(0, Math.min(1, (innerHeight * .62 - r.top) / r.height)) : 1;
      roll.style.setProperty('--rf', p.toFixed(3));
      steps.forEach(function (li) { var b = li.getBoundingClientRect(); li.classList.toggle('on', !MOTION || b.top < innerHeight * .66); });
    };
    var tk = false; addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(function () { tk = false; tick(); }); } }, { passive: true }); addEventListener('resize', tick); tick();
  }

  /* index cards lean toward the pointer */
  if (MOTION && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.querySelectorAll('.ccard').forEach(function (c) {
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%'); c.style.setProperty('--ry', ((x - .5) * 6).toFixed(2) + 'deg'); c.style.setProperty('--rx', (-(y - .5) * 6).toFixed(2) + 'deg'); });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });
  }
})();
