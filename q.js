/* /q/<question> pages: draw the formulas (the page holds them as \( \) and \[ \] text) with the site's own KaTeX, then lay the options out;
   fill the sidebar widget "Most Important <exam> Ques" from q/w/<exam>.js (window.QW: up to 11 questions of that exam; the page's own question is left out, 10 are shown). */
(function () {
  /* the site's full top bar and footer (q/chrome.js) replace the small static ones */
  (function () {
    var c = window.QCH; if (!c) return;
    var h = document.querySelector('header.sh'), f = document.querySelector('footer.sf');
    if (h) { h.insertAdjacentHTML('beforebegin', c.h); h.remove(); }
    if (f) { f.insertAdjacentHTML('beforebegin', c.f); f.remove(); }
    window.dispatchEvent(new Event('avanti-chrome'));   /* site.js has usually run already: it sets up the new top bar and footer now */
  })();
  function widget() {
    var w = document.querySelector('.qp-wid'), d = window.QW;
    if (!w || !d) return;
    var self = w.getAttribute('data-self'), ol = w.querySelector('.qp-wl'), n = 0;
    (d.i || []).forEach(function (x) {
      if (x[0] === self || n >= 10) return;
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = '/q/' + x[0]; var c = document.createElement('small'), t = document.createElement('div'); t.className = 'qt';
      c.textContent = x[1]; t.textContent = x[2] || ''; a.appendChild(c); a.appendChild(t); li.appendChild(a); ol.appendChild(li); n++;
    });
    if (!n) w.hidden = true;
  }
  /* "Similar question · similar to <paper Qn>" (owner's order, 4 Dec 2026): each label is a button; it opens THAT question in a pop-up on this page
     (read from its own public /q/ page: question, figure, options, then answer and solution behind a button), so nobody has to search for it. */
  var MATH = { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, strict: 'ignore', trust: false };
  function drawMath(root) {
    if (window.renderMathInElement) root.querySelectorAll('.qp-q,.qp-s,.qp-opt,.qp-ans').forEach(function (e) { try { window.renderMathInElement(e, MATH); } catch (x) { /* the TeX text stays readable */ } });
    if (window.AvantiOpts) window.AvantiOpts.layoutAll(root);
    if (window.AvantiMathFit) try { window.AvantiMathFit.fit(root); } catch (x) { /* only a polish */ }
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var CACHE = {};
  function similarPop(btn) {
    var slug = btn.getAttribute('data-q'); if (!/^[a-z0-9-]+$/.test(slug || '')) return;
    var back = el('div', 'qp-pop-back'), box = el('div', 'qp-pop'), head = el('div', 'qp-pop-h'), body = el('div', 'qp-pop-b');
    back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true'); back.setAttribute('aria-label', 'Similar question');
    var close = el('button', 'qp-pop-x', '\u00d7'); close.type = 'button'; close.setAttribute('aria-label', 'Close');
    var t = el('div', 'qp-pop-t'); t.appendChild(el('small', null, 'Similar question')); t.appendChild(el('b', null, btn.textContent));
    head.appendChild(t); head.appendChild(close); box.appendChild(head); box.appendChild(body); back.appendChild(box);
    body.appendChild(el('p', 'qp-pop-msg', 'Loading the question\u2026'));
    var last = document.activeElement;
    function shut() { back.remove(); document.removeEventListener('keydown', key); document.documentElement.classList.remove('qp-pop-on'); if (last && last.focus) last.focus(); }
    function key(e) { if (e.key === 'Escape') shut(); }
    close.addEventListener('click', shut); back.addEventListener('click', function (e) { if (e.target === back) shut(); }); document.addEventListener('keydown', key);
    document.body.appendChild(back); document.documentElement.classList.add('qp-pop-on'); close.focus();
    (CACHE[slug] || (CACHE[slug] = fetch('/q/' + slug, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })))
      .then(function (html) {
        var d = new DOMParser().parseFromString(html, 'text/html'), qc = d.querySelector('.qp-qc'), sol = d.querySelector('.qp-sol');
        if (!qc) throw new Error('no question');
        body.textContent = '';
        Array.prototype.forEach.call(qc.children, function (c) { if (!c.matches('h2,.qp-rep')) body.appendChild(document.importNode(c, true)); });
        if (sol) {
          var wrap = el('div', 'qp-pop-sol'); wrap.hidden = true;
          Array.prototype.forEach.call(sol.children, function (c) { if (!c.matches('h2')) wrap.appendChild(document.importNode(c, true)); });
          var show = el('button', 'qp-pop-btn', 'Show answer and solution'); show.type = 'button';
          show.addEventListener('click', function () { wrap.hidden = !wrap.hidden; show.textContent = wrap.hidden ? 'Show answer and solution' : 'Hide answer and solution'; if (!wrap.hidden) drawMath(wrap); });
          body.appendChild(show); body.appendChild(wrap);
        }
        drawMath(body);
      })
      .catch(function () { delete CACHE[slug]; body.textContent = ''; body.appendChild(el('p', 'qp-pop-msg', 'Could not load this question. Check your connection and try again.')); });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.qp-repq'); if (b) { e.preventDefault(); similarPop(b); } });
  function go() {
    widget();
    if (window.renderMathInElement) document.querySelectorAll('.qp-q,.qp-s,.qp-opt,.qp-ans,.qp-wl li,.qp-simg li,.ch-top li').forEach(function (e) {
      try { window.renderMathInElement(e, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, strict: 'ignore', trust: false }); } catch (x) { /* the TeX text stays readable */ }
    });
    if (window.AvantiOpts) window.AvantiOpts.layoutAll(document);
    if (window.AvantiMathFit) try { window.AvantiMathFit.fit(document.body); } catch (x) { /* only a polish */ }
  }
  /* chapter pages: a formula in the "10 most important questions" that is still a little too wide for a phone is written smaller */
  function tight() {
    document.querySelectorAll('.ch-top .qt').forEach(function (t) {
      t.style.fontSize = '';
      for (var f = 0.95; f > 0.59 && t.scrollWidth > t.clientWidth + 1; f -= 0.05) t.style.fontSize = f.toFixed(2) + 'em';
    });
  }
  var run = go; go = function () { run(); if (document.querySelector('.ch-top')) { tight(); if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { setTimeout(tight, 60); }); window.addEventListener('resize', tight); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
