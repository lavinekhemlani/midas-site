/* Light / dark toggle. The choice is saved; an inline script in <head> applies it before paint.
   Where the browser supports view transitions, the new theme spreads in a circle from the button. */
(function () {
  var root = document.documentElement, KEY = 'midas-theme';
  var btns = document.querySelectorAll('.theme-tg'); if (!btns.length) return;
  function cur() { return root.dataset.theme === 'light' ? 'light' : 'dark'; }
  function label() {
    var next = cur() === 'light' ? 'dark' : 'light';
    btns.forEach(function (b) { b.setAttribute('aria-label', b.dataset['to' + next]); b.setAttribute('aria-pressed', cur() === 'light' ? 'true' : 'false'); });
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', cur() === 'light' ? '#FBF8F3' : '#0C0A08');
  }
  function apply(t) {
    if (t === 'light') root.dataset.theme = 'light'; else delete root.dataset.theme;
    try { localStorage.setItem(KEY, t); } catch (e) {}
    label(); document.dispatchEvent(new CustomEvent('themechange', { detail: t }));
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var next = cur() === 'light' ? 'dark' : 'light';
      var motion = root.classList.contains('motion');
      if (!motion || !document.startViewTransition) { apply(next); return; }
      var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      var vt = document.startViewTransition(function () { apply(next); });
      vt.ready.then(function () {
        root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + R + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 700, easing: 'cubic-bezier(.6,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
      }).catch(function () {});
    });
  });
  label();
})();
