/* /q/<question> pages: draw the formulas (the page holds them as \( \) and \[ \] text) with the site's own KaTeX, then lay the options out;
   fill the sidebar from q/w/<exam>.js (window.QW: the latest 10 papers of the exam and 6 most important questions; the page's own question is left out, 5 are shown). */
(function () {
  /* the site's full top bar and footer (q/chrome.js) replace the small static ones */
  (function () {
    var c = window.QCH; if (!c) return;
    var h = document.querySelector('header.sh'), f = document.querySelector('footer.sf');
    if (h) { h.insertAdjacentHTML('beforebegin', c.h); h.remove(); }
    if (f) { f.insertAdjacentHTML('beforebegin', c.f); f.remove(); }
    /* question pages made before v1276 name the addresses of that time: the links go straight to the page of today */
    document.querySelectorAll('a[href]').forEach(function (a) {
      var u = a.getAttribute('href'), n = u.replace(/^\/math-pyqs$/, '/maths-pyqs').replace(/^\/resources\/questions-analysis$/, '/maths').replace(/^\/resources\/questions-analysis\/([a-z-]+)/, function (m, e) { return '/exams/' + (e === 'cuet' ? 'cuet-ug' : e) + '/maths-pyqs'; }).replace(/^(\/exams\/[a-z-]+\/)math-py([qp]s)/, '$1maths-py$2').replace(/^(\/exams\/[a-z-]+\/maths-pyqs)\/([a-z0-9-]+)$/, '$1?chapter=$2');
      if (n !== u) a.setAttribute('href', n);
    });
    window.dispatchEvent(new Event('avanti-chrome'));   /* site.js has usually run already: it sets up the new top bar and footer now */
  })();
  /* sidebar (owner's order, 26 Dec 2026): under the share icons the latest 10 papers of the exam and the 5 most important questions of all time */
  function widget() {
    var w = document.querySelector('.qp-side'), d = window.QW;
    if (!w || !d) return;
    var self = w.getAttribute('data-self'), own = document.querySelector('.qp-meta a'), n = 0;
    function mk(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
    if ((d.p || []).length) {
      var box = mk('div', 'side-box pq-lt'), ul = mk('ul'), more = mk('a', 'side-more', 'Full list of ' + d.e + ' papers \u2192');
      box.appendChild(mk('h2', 'side-title', (d.p.length === 10 ? 'Latest 10 ' : 'All ') + d.e + ' papers'));
      d.p.forEach(function (x) {
        var li = mk('li'), a = mk('a', null, x[1]); a.href = '/' + x[0]; if (own && own.getAttribute('href') === a.getAttribute('href')) a.setAttribute('aria-current', 'true');   /* the paper this question is from */
        li.appendChild(a); ul.appendChild(li);
      });
      more.href = '/exams/' + d.d + '/maths-pyps'; box.appendChild(ul); box.appendChild(more); w.appendChild(box);
    }
    var card = mk('div', 'qp-card qp-wid'), ol = mk('ol', 'qp-wl'); card.appendChild(mk('h2', 'qp-h', '5 most important questions of all time'));
    (d.i || []).forEach(function (x) {
      if (x[0] === self || n >= 5) return;
      var li = mk('li'), a = mk('a'); a.href = '/q/' + x[0]; a.appendChild(mk('small', null, x[1])); a.appendChild(mk('div', 'qt', x[2] || '')); li.appendChild(a); ol.appendChild(li); n++;
    });
    if (!n) return;
    card.appendChild(ol);
    if (d.h) { var all = mk('a', 'side-more', 'All important ' + d.e + ' questions \u2192'); all.href = d.h; card.appendChild(all); }
    w.appendChild(card);
  }
  /* "Similar question · similar to <paper Qn>" (owner's order, 4 Dec 2026): each label is a button; it opens THAT question in a pop-up on this page
     (read from its own public /q/ page: question, figure, options, then answer and solution behind a button), so nobody has to search for it. */
  var MATH = { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, strict: 'ignore', trust: false };
  /* a solution never runs on like a paragraph: a new line after every full stop (lines() in mathfit.js), before the formulas are drawn */
  function brk(root) {
    if (!window.AvantiMathFit || !window.AvantiMathFit.lines) return;
    root.querySelectorAll('.qp-s').forEach(function (e) { if (e.getAttribute('data-ln')) return; e.setAttribute('data-ln', '1'); e.innerHTML = window.AvantiMathFit.lines(e.innerHTML.replace(/<br\s*\/?>/g, '\n')).replace(/\n/g, '<br>'); });
  }
  function drawMath(root) {
    brk(root);
    if (window.renderMathInElement) root.querySelectorAll('.qp-q,.qp-s,.qp-opt,.qp-ans').forEach(function (e) { try { window.renderMathInElement(e, MATH); } catch (x) { /* the TeX text stays readable */ } });
    if (window.AvantiOpts) window.AvantiOpts.layoutAll(root);
    if (window.AvantiMathFit) try { window.AvantiMathFit.fit(root); } catch (x) { /* only a polish */ }
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var CACHE = {};
  function pageOf(slug) { return CACHE[slug] || (CACHE[slug] = fetch('/q/' + slug, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).catch(function (e) { delete CACHE[slug]; throw e; })); }
  /* for chq.js (chapter pages): the parts of one question from its own page, and the drawing of formulas and options */
  window.AvantiQ = {
    draw: drawMath,
    get: function (slug) {
      return pageOf(slug).then(function (html) {
        var d = new DOMParser().parseFromString(html, 'text/html'), qc = d.querySelector('.qp-qc'), sol = d.querySelector('.qp-sol');
        if (!qc) throw new Error('no question');
        function kids(x, not) { return x ? [].filter.call(x.children, function (c) { return !c.matches(not); }).map(function (c) { return document.importNode(c, true); }) : []; }
        return { q: kids(qc, 'h2,.qp-rep'), sol: kids(sol, 'h2') };
      });
    }
  };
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
    pageOf(slug)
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
      .catch(function () { body.textContent = ''; body.appendChild(el('p', 'qp-pop-msg', 'Could not load this question. Check your connection and try again.')); });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.qp-repq'); if (b) { e.preventDefault(); similarPop(b); } });
  /* Question paper pages (/<exam>/maths-...): 15 to 120 questions, so the formulas are drawn in slices (the page stays usable on a phone), and
     "Download PDF" makes the file with paper-pdf.js (the design of the dashboard's export); the browser's own print also gives the paper alone. */
  var PQ = null;
  var LOADED = {};
  function load(src) {
    return LOADED[src] || (LOADED[src] = new Promise(function (ok, no) { var x = document.createElement('script'); x.src = src; x.onload = ok; x.onerror = function () { delete LOADED[src]; x.remove(); no(new Error(src)); }; document.head.appendChild(x); }));
  }
  function paper() {
    var sheet = document.querySelector('.pq-sheet'), left = [].slice.call(sheet.querySelectorAll('.pq-para,.pq-q,.pq-kl')), H = document.documentElement, RAW = sheet.innerHTML;
    function one(e) {
      if (/^pq-kl/.test(e.className)) try { window.renderMathInElement(e, MATH); } catch (x) { /* the TeX text stays readable */ }
      else drawMath(e);
    }
    function all() { while (left.length) one(left.shift()); }
    (function slice() { var t = Date.now(); while (left.length && Date.now() - t < 40) one(left.shift()); if (left.length) setTimeout(slice, 0); })();
    function relay() { if (window.AvantiOpts) window.AvantiOpts.layoutAll(sheet); if (window.AvantiMathFit) try { window.AvantiMathFit.fit(sheet); } catch (x) { /* only a polish */ } }
    function a4() { if (H.classList.contains('pq-print')) return; all(); H.classList.add('pq-print'); relay(); }
    window.addEventListener('beforeprint', a4);
    window.addEventListener('afterprint', function () { H.classList.remove('pq-print'); relay(); });
    /* the sidebar scrolls along until its last box is in view, then stays there */
    var side = document.querySelector('.pq-side');
    function stick() { side.style.setProperty('--pq-top', Math.min(88, window.innerHeight - side.offsetHeight - 16) + 'px'); }
    if (side) { stick(); window.addEventListener('resize', stick); if (window.ResizeObserver) new ResizeObserver(stick).observe(side); }
    var bar = document.querySelector('.pq-bar');
    bar.addEventListener('change', function (e) { if (e.target.getAttribute('data-pq') === 'key') H.classList.toggle('pq-nokey', !e.target.checked); });
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-pq]'); if (!b) return;
      if (b.getAttribute('data-pq') === 'share') {
        var u = location.origin + location.pathname, t = document.querySelector('h1').textContent, say = function (x) { b.textContent = x; setTimeout(function () { b.textContent = 'Share'; }, 2200); };
        if (navigator.share) navigator.share({ title: t, url: u }).catch(function () { /* closed */ });
        else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { say('Link copied'); }, function () { say('Copy the address above'); });
        return;
      }
      b.disabled = true; b.textContent = 'Preparing your file\u2026';   /* owner's rule: something happens at once */
      var done = function () { b.disabled = false; b.textContent = 'Download PDF'; };
      var tag = document.querySelector('script[data-v]'), ver = tag ? '?v=' + tag.getAttribute('data-v') : '';
      load('/paper-pdf.js' + ver).then(function () {
        return window.AvantiPaperPdf({ html: RAW, key: !H.classList.contains('pq-nokey'), path: location.pathname, ver: ver, math: MATH, load: load, say: function (t) { b.textContent = t; } });
      }).then(done, function () { all(); a4(); setTimeout(function () { window.print(); done(); }, 150); });   /* the file could not be made: the browser's own print window */
    });
  }
  function go() {
    if (document.querySelector('.pq-sheet')) { if (!PQ) { PQ = 1; paper(); } return; }
    widget(); brk(document);
    if (window.renderMathInElement) document.querySelectorAll('.qp-q,.qp-s,.qp-opt,.qp-ans,.qp-wl li,.qp-simg li,.ch-top li,.ln-toc,.ln-art>h2,.ln-art>p,.ln-lc li,.ln-part>p,.ln-ph,.ln-abt,.ln-art>ul,.ln-art>ol,.ln-eq,.ln-b,.ln-fig figcaption').forEach(function (e) {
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
