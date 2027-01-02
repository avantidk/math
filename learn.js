/* Learn (/learn/jee/<chapter>/...): the pages are ready-made; this script shares the lecture and its DPP, opens the list of lectures on phones, shows the open lecture in the list and measures formulas again when a hidden answer is opened. */
(function () {
  'use strict';
  function go() {
    var side = document.querySelector('.ln-side'); if (!side) return;
    function fit(d) { if (window.AvantiMathFit) try { window.AvantiMathFit.fit(d); } catch (e) { /* only a polish */ } }
    function draw(d) {
      if (window.renderMathInElement) d.querySelectorAll('.tb-s:not([data-on])').forEach(function (e) { e.setAttribute('data-on', ''); window.renderMathInElement(e, { delimiters: [{ left: '\\(', right: '\\)', display: false }], throwOnError: false, strict: 'ignore', trust: false }); });
    }
    var tg = side.querySelector('.ln-tg'), on = side.querySelector('.on'), ol = side.querySelector('ol');
    tg.addEventListener('click', function () { tg.setAttribute('aria-expanded', String(side.classList.toggle('open'))); });
    ol.addEventListener('click', function (e) { if (e.target.closest('a[href^="#"]')) { side.classList.remove('open'); tg.setAttribute('aria-expanded', 'false'); } });
    if (on && ol.scrollHeight > ol.clientHeight + 4) ol.scrollTop = on.offsetTop - ol.offsetTop - ol.clientHeight / 2 + on.offsetHeight / 2;
    document.querySelectorAll('.ln-a,.ln-proof,details.sim').forEach(function (d) {
      d.addEventListener('toggle', function () { if (d.open) { draw(d); fit(d); } });
    });
    /* textbook solutions: the exercises are closed parts; the formulas of a solution are drawn when it is opened (a chapter has more than a thousand) */
    document.querySelectorAll('.ln-art>details.fold').forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) { if (window.AvantiOpts) window.AvantiOpts.layoutAll(d); fit(d); } }); });
    /* share: the phone's own share window (for a DPP with the PDF file in it); without one the link is copied */
    document.querySelectorAll('[data-lshare]').forEach(function (b) {
      var say = b.querySelector('span'), words = say.textContent, title = b.getAttribute('data-title'), pdf = b.getAttribute('data-pdf'), busy = false, file = null;
      function tell(t) { say.textContent = t; setTimeout(function () { say.textContent = words; }, 2500); }
      function link() { return pdf ? new URL(pdf.split('?')[0], location.href).href : location.origin + location.pathname; }
      function plain() {
        if (navigator.share) return navigator.share({ title: title, text: title, url: link() });
        return navigator.clipboard.writeText(link()).then(function () { tell('Link copied'); });
      }
      b.addEventListener('click', function () {
        if (busy) return; busy = true;
        var p;
        if (!pdf || !navigator.canShare || !window.File) p = plain();
        else {
          if (!file) say.textContent = 'Preparing PDF…';
          p = (file ? Promise.resolve() : fetch(pdf).then(function (r) { if (!r.ok) throw new Error('no file'); return r.blob(); }).then(function (f) { file = new File([f], b.getAttribute('data-name'), { type: 'application/pdf' }); })).then(function () {
            say.textContent = words;
            return navigator.canShare({ files: [file] }) ? navigator.share({ files: [file], title: title }) : plain();
          });
        }
        p.catch(function (e) { say.textContent = words; if (file && e && e.name === 'NotAllowedError') tell('Ready: tap again');   /* a slow download: the browser wants a fresh tap */
          else if (e && e.name !== 'AbortError') window.prompt('Copy this link:', link()); }).then(function () { busy = false; });
      });
    });
    window.addEventListener('beforeprint', function () { draw(document); document.querySelectorAll('.ln-a,.ln-proof').forEach(function (d) { d.open = true; }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
