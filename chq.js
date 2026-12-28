/* "Questions from this chapter" on the public chapter pages (/maths/<chapter>; owner's order, 28 Dec 2026): past-paper questions of all exams with the exam, year, topic and level as
   filters. The light list maths/list/<code>.json (chapter_lists.py) holds no text: each question on screen is read from its own public page /q/<address> (AvantiQ in q.js), 10 at a time. */
(function () {
  'use strict';
  var STEP = 10;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function start() {
    var box = document.querySelector('.cq'); if (!box || !window.AvantiQ) return;
    var list = box.querySelector('.cq-l'), more = box.querySelector('.cq-more'), info = box.querySelector('.cq-n'), bar = box.querySelector('.cq-f'), exs = [].slice.call(box.querySelectorAll('[data-ex]'));
    var D = null, sel = [], shown = 0, run = 0, F = { ex: '', y: '', t: '', l: '' }, pick = {};
    var want = new URLSearchParams(location.search).get('exam');
    if (want && exs.some(function (b) { return b.getAttribute('data-ex') === want; })) F.ex = want;
    function mark() { exs.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-ex') === F.ex)); }); }
    mark();

    /* rows: [address, exam, year, label, level, topic, group of copies]. Of the copies of one question only the oldest one is shown (the list is newest first: the last wins) */
    function rows(skip) {
      return D.r.filter(function (r) {
        return (skip === 'ex' || !F.ex || D.e[r[1]] === F.ex) && (skip === 'y' || !F.y || r[2] === +F.y) && (skip === 't' || F.t === '' || r[5] === +F.t) && (skip === 'l' || !F.l || r[4] === +F.l);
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
      s.value = F[key];
    }
    function count(key, col) { var n = {}; once(rows(key)).forEach(function (x) { n[x.r[col]] = (n[x.r[col]] || 0) + 1; }); return n; }
    function filters() {
      var y = count('y', 2), t = count('t', 5), l = count('l', 4);
      fill('y', 'All years', Object.keys(y).sort().reverse().map(function (k) { return [k, k, y[k]]; }));
      fill('t', 'All topics', Object.keys(t).sort(function (a, b) { return t[b] - t[a]; }).map(function (k) { return [k, D.t[k], t[k]]; }));
      fill('l', 'All levels', Object.keys(l).sort().map(function (k) { return [k, 'L' + k + ' ' + ['', 'Easy', 'Medium', 'Hard'][k], l[k]]; }));
    }
    function card(x, no) {
      var r = x.r, li = el('li', 'cq-i'), m = el('div', 'cq-m'), b = el('div', 'cq-b');
      m.appendChild(el('b', 'cq-no', no + '.')); m.appendChild(el('span', 'cq-p', r[3])); m.appendChild(el('span', 'tg lv-' + r[4], 'L' + r[4])); m.appendChild(el('span', 'cq-t', D.t[r[5]]));
      li.appendChild(m);
      if (x.also.length) li.appendChild(el('p', 'cq-al', 'Also in: ' + x.also.slice(0, 4).join('; ') + (x.also.length > 4 ? ' and ' + (x.also.length - 4) + ' more' : '')));
      b.appendChild(el('p', 'cq-w', 'Loading the question\u2026')); li.appendChild(b);
      function load() {
        window.AvantiQ.get(r[0]).then(function (q) {
          b.textContent = ''; q.q.forEach(function (n) { b.appendChild(n); });
          var foot = el('div', 'cq-a'), link = el('a', null, 'Question page \u203a'); link.href = '/q/' + r[0]; link.target = '_blank'; link.rel = 'noopener';
          if (q.sol.length) {
            var sol = el('div', 'cq-s'), btn = el('button', null, 'Show answer and solution'); sol.hidden = true; btn.type = 'button'; btn.setAttribute('aria-expanded', 'false');
            q.sol.forEach(function (n) { sol.appendChild(n); });
            btn.addEventListener('click', function () { sol.hidden = !sol.hidden; btn.textContent = sol.hidden ? 'Show answer and solution' : 'Hide answer and solution'; btn.setAttribute('aria-expanded', String(!sol.hidden)); if (!sol.hidden && !sol.getAttribute('data-d')) { sol.setAttribute('data-d', '1'); window.AvantiQ.draw(sol); } });
            foot.appendChild(btn); foot.appendChild(link); b.appendChild(foot); b.appendChild(sol);
          } else { foot.appendChild(link); b.appendChild(foot); }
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
    function draw() { filters(); sel = once(rows()); shown = 0; list.textContent = ''; next(); }
    function open() {
      if (run) return; run = 1; info.textContent = 'Loading the questions\u2026';
      fetch(box.getAttribute('data-list'), { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
        D = d;
        [['y', 'Year'], ['t', 'Topic'], ['l', 'Level']].forEach(function (k) {
          var lb = el('label', 'cq-f' + k[0], k[1]), s = el('select'); pick[k[0]] = s; lb.appendChild(s); bar.appendChild(lb);
          s.addEventListener('change', function () { F[k[0]] = s.value; draw(); });
        });
        bar.hidden = false; draw();
      }).catch(function () { run = 0; D = null; bar.textContent = ''; info.textContent = 'Could not load the questions. Check your connection and click an exam to try again.'; });
    }
    exs.forEach(function (b) {
      b.addEventListener('click', function () {
        F = { ex: b.getAttribute('data-ex'), y: '', t: '', l: '' }; mark();
        try { history.replaceState(null, '', location.pathname + (F.ex ? '?exam=' + F.ex : '') + '#questions'); } catch (e) { /* only the address */ }
        if (D) draw(); else open();
      });
    });
    more.addEventListener('click', function () { var c = next(); if (c) { c.tabIndex = -1; c.focus({ preventScroll: true }); } });
    /* nothing is fetched until the reader comes near this part of the page */
    if (location.hash === '#questions' || !window.IntersectionObserver) open();
    else { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); open(); } }, { rootMargin: '600px' }); io.observe(box); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
