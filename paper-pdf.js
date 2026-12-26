/* "Download PDF" of the public paper pages (owner's order, 26 Dec 2026, v1221): the file looks like the PDF exported from the dashboard: A4 pages with the logos, the paper's
   name and "Mathematics" on top, the sections, the questions in one column, "Page 1 of 4" at the foot, then the answer key. Loaded only when the button is clicked (q.js).
   Never worked solutions: those PDFs are Premium. The sizes are in site.css (.pq-a4). */
window.AvantiPaperPdf = function (o) {
  'use strict';
  var d = document, host = d.createElement('div'); host.className = 'pq-host';
  function mk(cls, tag) { var e = d.createElement(tag || 'div'); e.className = cls; return e; }
  function wait(p, ms) { return Promise.race([p, new Promise(function (r) { setTimeout(r, ms); })]); }
  function fonts() { return wait(Promise.all([].slice.call(d.fonts || []).filter(function (f) { return /KaTeX|Inter|Fraunces/.test(f.family); }).map(function (f) { return f.load().catch(function () { /* the fallback font */ }); })), 8000); }
  function fit(n) { if (window.AvantiOpts) window.AvantiOpts.layoutAll(n); if (window.AvantiMathFit) try { window.AvantiMathFit.fit(n); } catch (x) { /* only a polish */ } }
  /* the tall brackets, bars and arrows of KaTeX are small SVGs that html2canvas cuts short: put pictures in their place (as in the dashboard) */
  function svgs(root) {
    [].slice.call(root.querySelectorAll('.katex-html .delimsizing svg, .katex-html .stretchy svg')).map(function (v) { var r = v.parentNode.getBoundingClientRect(); return { v: v, w: r.width, h: r.height, c: getComputedStyle(v).color || '#000' }; }).forEach(function (t) {
      if (!t.w || !t.h) return;
      var cl = t.v.cloneNode(true), im = d.createElement('img');
      cl.setAttribute('width', t.w + 'px'); cl.setAttribute('height', t.h + 'px'); cl.setAttribute('fill', t.c); cl.removeAttribute('style');
      [].forEach.call(cl.querySelectorAll('path'), function (p) { p.setAttribute('fill', t.c); p.setAttribute('stroke', 'none'); });
      im.alt = ''; im.style.cssText = 'display:block;position:static;max-width:none;width:' + t.w + 'px;height:' + t.h + 'px';
      im.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(new XMLSerializer().serializeToString(cl)); t.v.replaceWith(im);
    });
  }
  function decode(n) { return wait(Promise.all([].map.call(n.querySelectorAll('img'), function (i) { i.loading = 'eager'; return i.decode ? i.decode().catch(function () { /* left out */ }) : 0; })), 8000); }
  /* katex.css has the KaTeX fonts inside: with the page's light katex-q.css (fonts as separate files) the picture maker draws the formulas before the fonts are there */
  function css() { return d.querySelector('link[data-pdfcss]') ? 0 : new Promise(function (ok, no) { var l = d.createElement('link'); l.rel = 'stylesheet'; l.setAttribute('data-pdfcss', ''); l.href = '/katex.css' + o.ver; l.onload = ok; l.onerror = function () { l.remove(); no(new Error('katex.css')); }; d.head.appendChild(l); }); }
  var pages = [], meas, head, name;
  function page(kind) {
    var p = mk('pq-sheet pq-a4', 'article'), h = head.cloneNode(true), b = mk('pq-pg'), f = mk('pq-ft'), l = mk('', 'span'), r = mk('', 'span');
    if (kind === 'key') { h.querySelector('p').textContent = 'Answer key'; h.querySelector('.pq-ex').remove(); }
    l.textContent = name + ' \u00b7 unkganit.com'; f.appendChild(l); f.appendChild(r); p.appendChild(h); p.appendChild(b); p.appendChild(f); host.appendChild(p);
    var pg = { el: p, body: b, foot: r, kind: kind }; pages.push(pg); return pg;
  }
  function over(b) { return b.scrollHeight > b.clientHeight + 1; }
  function layout() {
    /* blocks that must stay together: a section heading, a paragraph box or "OR" goes with the question after it */
    var units = [], hold = [];
    [].forEach.call(meas.querySelectorAll('.pq-facts,.pq-inst,.pq-sh,.pq-para,.pq-q,.pq-or'), function (e) {
      if (e.parentNode.closest('.pq-q,.pq-para')) return;
      hold.push(e); if (e.matches('.pq-q,.pq-facts,.pq-inst')) { units.push(hold); hold = []; }
    });
    var cur = page('q'), n = 0;
    function put(u) { u.forEach(function (e) { cur.body.appendChild(e); }); }
    units.forEach(function (u) {
      put(u); if (!over(cur.body)) { n++; return; }
      if (n) { u.forEach(function (e) { e.remove(); }); cur = page('q'); put(u); n = 0; }
      if (over(cur.body) && u.length > 1) {   /* a paragraph and its question do not fit on one page: the question goes to the next one */
        var q = u[u.length - 1]; q.remove(); cur = page('q'); cur.body.appendChild(q);
      }
      if (over(cur.body)) [].forEach.call(cur.body.querySelectorAll('.qp-fig'), function (f) { for (var w = 280; over(cur.body) && w >= 120; w -= 20) { f.style.width = w + 'px'; f.style.height = 'auto'; } });
      n++;
    });
    /* the free room of a page is shared between its questions, but never more than about two lines (as in the dashboard) */
    pages.forEach(function (p) {
      var qs = [].filter.call(p.body.children, function (e, i) { return i && !e.matches('.pq-inst') && !(e.previousElementSibling && e.previousElementSibling.matches('.pq-facts,.pq-inst,.pq-sh,.pq-para,.pq-or')); });
      if (!qs.length) return;
      var used = p.body.lastElementChild.getBoundingClientRect().bottom - p.body.getBoundingClientRect().top, g = Math.max(0, Math.min((p.body.clientHeight - used - 2) / qs.length, 32));
      qs.forEach(function (e) { e.style.marginTop = (parseFloat(getComputedStyle(e).marginTop) || 0) + g + 'px'; });
    });
    if (!o.key) return;
    var srcs = [].slice.call(meas.querySelectorAll('.pq-kl')); if (!srcs.length) return;
    var notes = [].slice.call(meas.querySelectorAll('.pq-key .pq-note')), k = page('key'), ol;
    notes.forEach(function (x) { k.body.appendChild(x); if (/written answers/.test(x.textContent)) x.textContent = x.textContent.replace(/:.*$/, '. The step-by-step solution of each one is free on unkganit.com' + o.path + '.'); });
    srcs.forEach(function (src) {   /* the grid of short answers, then the table of long ones */
      function list() { ol = mk(src.className, 'ol'); k.body.appendChild(ol); }
      var items = [].slice.call(src.children).filter(function (li) { return !li.querySelector('a'); }); if (!items.length) return; list();
      items.forEach(function (li) {
        ol.appendChild(li); if (!over(k.body) || (ol.children.length < 2 && ol === k.body.firstElementChild)) return;
        li.remove(); if (!ol.children.length) ol.remove(); k = page('key'); list(); ol.appendChild(li);
      });
    });
  }
  d.body.appendChild(host);
  return Promise.all([o.load('/vendor/html2canvas-1.4.1.min.js'), o.load('/vendor/jspdf-2.5.1.umd.min.js'), css()]).then(fonts).then(function () {
    meas = mk('pq-sheet pq-a4 pq-meas', 'article'); meas.innerHTML = o.html;   /* the page's own paper, before its formulas were drawn for the screen */
    [].forEach.call(meas.querySelectorAll('.pq-sol,.pq-foot'), function (e) { e.remove(); }); host.appendChild(meas);
    [].forEach.call(meas.querySelectorAll('.qp-q,.qp-opt,.pq-kl'), function (e) { try { window.renderMathInElement(e, o.math); } catch (x) { /* the TeX text stays readable */ } });
    head = meas.querySelector('.pq-head'); head.remove(); name = head.querySelector('h2').textContent;
    return decode(meas).then(fonts);
  }).then(function () { return new Promise(function (r) { fit(meas); setTimeout(r, 60); }); }).then(function () {
    layout(); meas.remove();
    var nq = pages.filter(function (p) { return p.kind === 'q'; }).length, pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), i = 0;
    pages.forEach(function (p, k) { p.foot.textContent = p.kind === 'q' ? 'Page ' + (k + 1) + ' of ' + nq : 'Answer key'; });
    pdf.setProperties({ title: d.querySelector('h1').textContent, creator: 'unkganit.com' });
    function next() {
      if (i >= pages.length) return null;
      var p = pages[i]; o.say('Page ' + (i + 1) + ' of ' + pages.length + '\u2026'); svgs(p.el);
      return decode(p.el).then(function () {
        return window.html2canvas(p.el, { scale: 2.5, backgroundColor: '#ffffff', logging: false,
          ignoreElements: function (e) { return (e.parentNode === d.body && e !== host) || (e.parentNode === host && e !== p.el) || e.className === 'katex-mathml'; },
          onclone: function (c) { var x = c.querySelector('.pq-host'); if (x) { x.style.position = 'absolute'; x.style.opacity = '1'; } } });
      }).then(function (c) {
        if (i) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, 210, 297); c.width = c.height = 0;
        pdf.link(0, 288, 210, 9, { url: 'https://unkganit.com' + o.path });
        p.el.remove(); i++; return next();
      });
    }
    return Promise.resolve(next()).then(function () { pdf.save(d.querySelector('h1').textContent.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') + '.pdf'); });
  }).then(function () { host.remove(); }, function (e) { host.remove(); throw e; });
};
