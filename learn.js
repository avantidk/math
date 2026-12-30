/* Learn (/learn/jee/<chapter>/...): the pages are ready-made; this script only opens the list of lectures on phones, shows the open lecture in the list and measures formulas again when a hidden answer is opened. */
(function () {
  'use strict';
  function go() {
    var side = document.querySelector('.ln-side'); if (!side) return;
    var tg = side.querySelector('.ln-tg'), on = side.querySelector('.on'), ol = side.querySelector('ol');
    tg.addEventListener('click', function () { tg.setAttribute('aria-expanded', String(side.classList.toggle('open'))); });
    if (on && ol.scrollHeight > ol.clientHeight + 4) ol.scrollTop = on.offsetTop - ol.offsetTop - ol.clientHeight / 2 + on.offsetHeight / 2;
    document.querySelectorAll('.ln-a').forEach(function (d) {
      d.addEventListener('toggle', function () { if (d.open && window.AvantiMathFit) try { window.AvantiMathFit.fit(d); } catch (e) { /* only a polish */ } });
    });
    window.addEventListener('beforeprint', function () { document.querySelectorAll('.ln-a').forEach(function (d) { d.open = true; }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
