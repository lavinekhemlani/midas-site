/* Nav dropdowns (Product, Solutions): click or tap to open, hover opens it with a mouse, Escape or a click outside closes it. */
(function () {
  document.querySelectorAll('nav .sol').forEach(function (sol) {
  var btn = sol.querySelector('.sol-btn'), menu = sol.querySelector('.sol-menu'), t = 0;
  sol.querySelectorAll('.sol-menu li').forEach(function (li, i) { li.style.setProperty('--i', i); });
  function set(open) { sol.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  var hoverAt = 0;
  /* a click right after hover opened the menu keeps it open instead of closing it */
  btn.addEventListener('click', function (e) { e.stopPropagation(); if (Date.now() - hoverAt < 600) { set(true); return; } set(!sol.classList.contains('open')); });
  document.addEventListener('click', function (e) { if (!sol.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sol.classList.contains('open')) { set(false); btn.focus(); } });
  sol.addEventListener('focusout', function (e) { if (!sol.contains(e.relatedTarget)) set(false); });
  if (window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    [btn, menu].forEach(function (n) {
      n.addEventListener('mouseenter', function () { clearTimeout(t); if (!sol.classList.contains('open')) hoverAt = Date.now(); set(true); });
      n.addEventListener('mouseleave', function () { clearTimeout(t); t = setTimeout(function () { set(false); }, 220); });
    });
  }
  });
})();
