/* The question list of an exam, /exams/<exam>/maths-pyqs (owner's orders, 28 and 29 Dec 2026): chapter, year, topic and level are filters; ?chapter=<chapter> opens one chapter, and the title, the heading and the
   breadcrumb then name it. The light list (chapter_lists.py) holds no text: each question on screen is read from its own public page /q/<address> (AvantiQ in q.js), 10 at a time. */
(function () {
  'use strict';
  var STEP = 10;
  function slug(t) { return t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }   /* topic_slug() in build_seo.py */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function start() {
    var box = document.querySelector('.cq'); if (!box || !window.AvantiQ) return;
    var list = box.querySelector('.cq-l'), more = box.querySelector('.cq-more'), info = box.querySelector('.cq-n'), bar = box.querySelector('.cq-f');
    var D = null, sel = [], shown = 0, run = 0, F = { c: '', y: '', t: '', l: '' }, pick = {}, an = document.querySelector('[data-an]');
    var ask = new URLSearchParams(location.search), wantCh = ask.get('chapter'), wantTp = ask.get('topic'), name = box.getAttribute('data-name'), h1 = document.querySelector('.pg-hero h1'), here = document.querySelector('.pg-crumbs [aria-current]');
    var plain = { title: document.title, h1: h1.lastChild.textContent, here: here.cloneNode(true), nav: here.parentNode };
    function heading() {   /* the page is named after the chosen chapter */
      var ch = F.c === '' ? '' : D.c[F.c][0], text = name + ': ' + ch + ' Previous Year Questions (PYQs)', nav = plain.nav;
      document.title = ch ? text : plain.title; h1.lastChild.textContent = ch ? ' ' + text : plain.h1;
      while (nav.lastChild && nav.lastChild !== nav.querySelectorAll('a')[2]) nav.lastChild.remove();
      nav.appendChild(document.createTextNode(' \u203a '));
      if (ch) { var a = el('a', null, plain.here.textContent); a.href = location.pathname; nav.appendChild(a); nav.appendChild(document.createTextNode(' \u203a ')); }
      var end = plain.here.cloneNode(true); if (ch) end.textContent = ch; nav.appendChild(end);
    }

    /* rows: [address, chapter, year, label, level, topic, group of copies]. Of the copies of one question only the oldest one is shown (the list is newest first: the last wins) */
    function rows(skip) {
      return D.r.filter(function (r) {
        return (skip === 'c' || F.c === '' || r[1] === +F.c) && (skip === 'y' || !F.y || r[2] === +F.y) && (skip === 't' || F.t === '' || r[5] === +F.t) && (skip === 'l' || !F.l || r[4] === +F.l);
      });
    }
    function once(rs) {
      var last = {}, also = {};
      rs.forEach(function (r) { if (r[6]) { (also[r[6]] = also[r[6]] || []).push(r[3]); last[r[6]] = r; } });
      return rs.filter(function (r) { return !r[6] || last[r[6]] === r; }).map(function (r) { return { r: r, also: r[6] ? also[r[6]].filter(function (x) { return x !== r[3]; }) : [] }; });
    }
    function fill(key, all, vals) {   /* a list never offers a choice without questions */
      var s = pick[key]; s.textContent = '';
      var o = el('option', null, all); o.value = ''; s.appendChild(o);
      vals.forEach(function (v) { var x = el('option', null, v[1] + ' (' + v[2] + ')'); x.value = v[0]; s.appendChild(x); });
      if (F[key] !== '' && !vals.some(function (v) { return String(v[0]) === F[key]; })) F[key] = '';
      s.value = F[key]; var tx = s.options[s.selectedIndex].textContent, sh = s.previousSibling; sh.textContent = tx; sh.className = 'cq-v' + (tx.length > 44 ? ' cq-lg' : '');   /* the text on screen: a select itself cannot break a long name into lines */
    }
    function count(key, col) { var n = {}; once(rows(key)).forEach(function (x) { n[x.r[col]] = (n[x.r[col]] || 0) + 1; }); return n; }
    function filters() {
      var c = count('c', 1); fill('c', 'All chapters', Object.keys(c).sort(function (a, b) { return a - b; }).map(function (k) { return [k, D.c[k][0], c[k]]; }));
      pick.t.closest('label').hidden = F.c === ''; if (F.c === '') F.t = '';   /* the topics of all chapters together would be a list of hundreds */
      if (an) {   /* the box above: the analysis of the chosen chapter */
        var go = F.c === '' ? null : D.c[F.c], to = location.pathname.replace(/maths-pyqs$/, 'chapterwise-analysis');
        an.querySelector('b').textContent = go ? 'Want to analyse \u201c' + go[0] + '\u201d?' : an.getAttribute('data-an');
        an.querySelector('a').href = to + (go ? '#' + go[1] : '');
      }
      var y = count('y', 2), t = count('t', 5), l = count('l', 4);
      fill('y', 'All years', Object.keys(y).sort().reverse().map(function (k) { return [k, k, y[k]]; }));
      fill('t', 'All topics', Object.keys(t).sort(function (a, b) { return t[b] - t[a]; }).map(function (k) { return [k, D.t[k], t[k]]; }));
      fill('l', 'All levels', Object.keys(l).sort().map(function (k) { return [k, 'L' + k + ' ' + ['', 'Easy', 'Medium', 'Hard'][k], l[k]]; }));
    }
    function card(x, no) {
      var r = x.r, li = el('li', 'cq-i'), m = el('div', 'cq-m'), b = el('div', 'cq-b');
      m.appendChild(el('b', 'cq-no', no + '.')); var p = el('a', 'cq-p', r[3]); p.href = '/q/' + r[0]; p.target = '_blank'; p.rel = 'noopener'; p.title = 'Open this question on its own page'; m.appendChild(p); m.appendChild(el('span', 'tg lv-' + r[4], 'L' + r[4])); m.appendChild(el('span', 'cq-t', (F.c === '' ? D.c[r[1]][0] + ' \u00b7 ' : '') + D.t[r[5]]));
      li.appendChild(m);
      if (x.also.length) li.appendChild(el('p', 'cq-al', 'Also in: ' + x.also.slice(0, 4).join('; ') + (x.also.length > 4 ? ' and ' + (x.also.length - 4) + ' more' : '')));
      b.appendChild(el('p', 'cq-w', 'Loading the question\u2026')); li.appendChild(b);
      function load() {
        window.AvantiQ.get(r[0]).then(function (q) {
          b.textContent = ''; q.q.forEach(function (n) { b.appendChild(n); });
          /* a click on an option opens the page of the question with its answer and solution, like the paper name above it (owner's order, 30 Dec 2026, v1289) */
          b.querySelectorAll('.qp-opt').forEach(function (o) {
            o.classList.add('cq-go'); o.tabIndex = 0; o.setAttribute('role', 'link'); o.title = 'Open this question with its answer and solution';
            o.addEventListener('click', function () { if (!String(window.getSelection && window.getSelection())) p.click(); });   /* marking text is not a click */
            o.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); p.click(); } });
          });
          if (li.isConnected) window.AvantiQ.draw(b);
        }).catch(function () {
          b.textContent = ''; var p = el('p', 'cq-w', 'Could not load this question. '), again = el('button', null, 'Try again'); again.type = 'button';
          again.addEventListener('click', function () { b.textContent = ''; b.appendChild(el('p', 'cq-w', 'Loading the question\u2026')); load(); }); p.appendChild(again); b.appendChild(p);
        });
      }
      load(); return li;
    }
    function next() {
      var to = Math.min(shown + STEP, sel.length), first = null;
      for (; shown < to; shown++) { var c = card(sel[shown], shown + 1); first = first || c; list.appendChild(c); }
      var left = sel.length - shown; more.hidden = !left; more.textContent = 'Show ' + Math.min(STEP, left) + ' more question' + (left === 1 ? '' : 's');
      info.textContent = sel.length ? 'Showing ' + shown + ' of ' + sel.length + ' question' + (sel.length === 1 ? '' : 's') : 'No question for this choice.';
      return first;
    }
    function draw() { filters(); heading(); sel = once(rows()); shown = 0; list.textContent = ''; next(); }
    function open() {
      if (run) return; run = 1; info.textContent = 'Loading the questions\u2026';
      fetch(box.getAttribute('data-list'), { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
        D = d;
        D.c.forEach(function (c, i) { if (c[1] === wantCh) F.c = String(i); });
        if (F.c !== '' && wantTp) D.t.forEach(function (t, i) { if (slug(t) === wantTp && D.r.some(function (r) { return r[1] === +F.c && r[5] === i; })) F.t = String(i); });   /* ?chapter=circle&topic=chord-of-contact */
        [['c', 'Chapter'], ['y', 'Year'], ['t', 'Topic'], ['l', 'Level']].forEach(function (k) {
          var lb = el('label', 'cq-f' + k[0], k[1]), v = el('span', 'cq-x'), t = el('span', 'cq-v'), s = el('select'); pick[k[0]] = s; t.setAttribute('aria-hidden', 'true'); v.appendChild(t); v.appendChild(s); lb.appendChild(v); bar.appendChild(lb);
          s.addEventListener('change', function () { F[k[0]] = s.value; if (k[0] === 'c') F.t = ''; draw(); if (k[0] === 'c' || k[0] === 't') address(); });
        });
        bar.hidden = false; draw();
      }).catch(function () { run = 0; D = null; bar.textContent = ''; info.textContent = 'Could not load the questions. Check your connection and open the page again.'; });
    }
    function address() { try { history.replaceState(null, '', location.pathname + (F.c !== '' ? '?chapter=' + D.c[F.c][1] + (F.t !== '' ? '&topic=' + slug(D.t[F.t]) : '') : '')); } catch (e) { /* only the address */ } }
    more.addEventListener('click', function () { var c = next(); if (c) { c.tabIndex = -1; c.focus({ preventScroll: true }); } });
    /* nothing is fetched until the reader comes near this part of the page */
    if (wantCh || location.hash === '#questions' || !window.IntersectionObserver) open();
    else { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); open(); } }, { rootMargin: '600px' }); io.observe(box); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
