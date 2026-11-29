/* /q/<question> pages: draw the formulas (the page holds them as \( \) and \[ \] text) with the site's own KaTeX, then lay the options out;
   fill the sidebar widget "Most Important <exam> Ques" from q/w/<exam>.js (window.QW: up to 11 questions of that exam; the page's own question is left out, 10 are shown). */
(function () {
  function widget() {
    var w = document.querySelector('.qp-wid'), d = window.QW;
    if (!w || !d) return;
    var self = w.getAttribute('data-self'), ol = w.querySelector('.qp-wl'), n = 0;
    (d.i || []).forEach(function (x) {
      if (x[0] === self || n >= 10) return;
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = '../' + x[0] + '/'; var c = document.createElement('small'), t = document.createElement('div'); t.className = 'qt';
      c.textContent = x[1]; t.textContent = x[2] || ''; a.appendChild(c); a.appendChild(t); li.appendChild(a); ol.appendChild(li); n++;
    });
    if (!n) w.hidden = true;
  }
  function go() {
    widget();
    if (window.renderMathInElement) document.querySelectorAll('.qp-q,.qp-s,.qp-opt,.qp-wl li').forEach(function (e) {
      try { window.renderMathInElement(e, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, strict: 'ignore', trust: false }); } catch (x) { /* the TeX text stays readable */ }
    });
    if (window.AvantiOpts) window.AvantiOpts.layoutAll(document);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
