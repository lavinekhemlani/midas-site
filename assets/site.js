/* Midas shared site behaviour: light/dark theme toggle (light is the default, choice remembered),
   nav dropdowns (click, hover on desktop, Escape to close) and the mobile menu. */
(function () {
  var d = document.documentElement;
  var tog = document.getElementById('themeTog');
  function isDark() { return d.getAttribute('data-theme') === 'dark'; }
  function setTheme(dark) {
    if (dark) d.setAttribute('data-theme', 'dark'); else d.removeAttribute('data-theme');
    try { localStorage.setItem('midasTheme', dark ? 'dark' : 'light'); } catch (e) {}
    if (tog) tog.setAttribute('aria-pressed', dark ? 'true' : 'false');
  }
  if (tog) {
    tog.setAttribute('aria-pressed', isDark() ? 'true' : 'false');
    tog.addEventListener('click', function () { setTheme(!isDark()); });
  }

  var nav = document.getElementById('nav');
  var dds = [].slice.call(document.querySelectorAll('.dd'));
  var desktop = function () { return window.matchMedia && matchMedia('(hover: hover) and (min-width: 961px)').matches; };
  function setOpen(dd, open) {
    dd.classList.toggle('open', open);
    var b = dd.querySelector('.ddbtn'); if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function closeAll(except) { dds.forEach(function (x) { if (x !== except) setOpen(x, false); }); }
  dds.forEach(function (dd) {
    var b = dd.querySelector('.ddbtn');
    b.addEventListener('click', function () { var o = !dd.classList.contains('open'); closeAll(dd); setOpen(dd, o); });
    dd.addEventListener('mouseenter', function () { if (desktop()) { closeAll(dd); setOpen(dd, true); } });
    dd.addEventListener('mouseleave', function () { if (desktop()) setOpen(dd, false); });
    dd.addEventListener('focusout', function (e) { if (desktop() && !dd.contains(e.relatedTarget)) setOpen(dd, false); });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.dd')) closeAll(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelector('.dd.open .ddbtn');
    closeAll();
    if (open) open.focus();
    if (nav && nav.classList.contains('menu-open')) { nav.classList.remove('menu-open'); var t = nav.querySelector('.navtog'); if (t) { t.setAttribute('aria-expanded', 'false'); t.focus(); } }
  });

  var navtog = nav && nav.querySelector('.navtog');
  if (navtog) navtog.addEventListener('click', function () {
    var o = !nav.classList.contains('menu-open');
    nav.classList.toggle('menu-open', o);
    navtog.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  [].forEach.call(document.querySelectorAll('.navmenu a'), function (a) {
    a.addEventListener('click', function () { if (nav) nav.classList.remove('menu-open'); if (navtog) navtog.setAttribute('aria-expanded', 'false'); closeAll(); });
  });
})();
