/* /q/<question> pages: draw the formulas (the page holds them as \( \) and \[ \] text) with the site's own KaTeX, then lay the options out. */
(function () {
  function go() {
    if (window.renderMathInElement) document.querySelectorAll('.qp-q,.qp-s,.qp-opt').forEach(function (e) {
      try { window.renderMathInElement(e, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, strict: 'ignore', trust: false }); } catch (x) { /* the TeX text stays readable */ }
    });
    if (window.AvantiOpts) window.AvantiOpts.layoutAll(document);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
