/* Integrations: spread the orbit, filter by group, search by name. */
(function () {

  var chips = document.querySelectorAll('.ichip'), cards = document.querySelectorAll('.icard'), q = document.getElementById('iq'), empty = document.querySelector('.iempty');
  var group = 'all';
  function apply() {
    var term = (q && q.value || '').trim().toLowerCase(), shown = 0;
    cards.forEach(function (c) {
      var hit = (group === 'all' || c.dataset.group === group) && (!term || c.dataset.name.toLowerCase().indexOf(term) > -1 || c.dataset.groupLabel.toLowerCase().indexOf(term) > -1);
      var was = !c.classList.contains('out');
      c.classList.toggle('out', !hit);
      if (hit) { c.classList.add('in'); if (!was) { c.style.setProperty('--j', shown); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } shown++; }
    });
    if (empty) empty.classList.toggle('on', shown === 0);
  }
  chips.forEach(function (ch) {
    ch.addEventListener('click', function () {
      group = ch.dataset.group; chips.forEach(function (x) { x.setAttribute('aria-pressed', x === ch ? 'true' : 'false'); });
      cards.forEach(function (c) { c.classList.add('out'); }); apply();
    });
  });
  if (q) q.addEventListener('input', apply);

  /* cards lean toward the pointer */
  if (document.documentElement.classList.contains('motion') && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    cards.forEach(function (c) {
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%'); c.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg'); c.style.setProperty('--rx', (-(y - .5) * 10).toFixed(2) + 'deg'); });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });
  }
})();
