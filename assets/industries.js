/* Accessible tabs for the industry switcher and the retail workflows.
   Arrow keys, Home and End move between tabs. data-param="name" reads ?name=value on load and keeps it in step.
   Panels crossfade in CSS through .on; visibility:hidden keeps the others out of reach of keyboard and screen readers. */
(function () {
  document.querySelectorAll('[data-tabs]').forEach(function (box) {
    var tabs = [].slice.call(box.querySelectorAll('[role="tab"]')), param = box.dataset.param;
    function select(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).classList.toggle('on', on);
      });
      var t = tabs[i], list = t.parentNode;
      if (list.scrollWidth > list.clientWidth) list.scrollLeft = t.offsetLeft - (list.clientWidth - t.offsetWidth) / 2;
      if (focus) t.focus({ preventScroll: true });
    }
    function pick(i, focus) {
      select(i, focus);
      if (param) try { var u = new URL(location.href); u.searchParams.set(param, tabs[i].dataset.value); history.replaceState(null, '', u); } catch (e) {}
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i, false);
        /* on phones the panel sits below the list: bring it into view */
        var p = document.getElementById(t.getAttribute('aria-controls')), r = p.getBoundingClientRect();
        if (r.top > innerHeight * .75) p.scrollIntoView({ block: 'center', behavior: document.documentElement.classList.contains('motion') ? 'smooth' : 'auto' });
      });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length, k = e.key, v = t.parentNode.getAttribute('aria-orientation') === 'vertical';
        var j = k === 'ArrowRight' || (v && k === 'ArrowDown') ? (i + 1) % n : k === 'ArrowLeft' || (v && k === 'ArrowUp') ? (i + n - 1) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
        if (j < 0) return; e.preventDefault(); pick(j, true);
      });
    });
    var start = 0;
    if (param) { var v = new URLSearchParams(location.search).get(param); tabs.forEach(function (t, i) { if (t.dataset.value === v) start = i; }); }
    select(start, false);
  });

  /* one quiet fade as content arrives; nothing moves under reduced motion or ?static */
  var rs = document.querySelectorAll('.in-r');
  if (!document.documentElement.classList.contains('motion')) rs.forEach(function (e) { e.classList.add('in'); });
  else { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 }); rs.forEach(function (e) { io.observe(e); }); }
})();
