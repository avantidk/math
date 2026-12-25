/* /free-paper (owner's order, 25 Dec 2026): the latest paper of each exam as a real timed test for everybody, without a login. After Submit only a
   summary is shown. NOTHING is saved: no account, no database, no browser storage; a refresh starts again. The papers are free/<exam>.json
   (made by .github/scripts/free_papers.py). The marking follows grade_attempt() of supabase/schema.sql: change both together. */
(function () {
  'use strict';
  var d = document, L = 'ABCDEFGH', V = (/[?&]v=(\w+)/.exec(d.currentScript.src) || [])[1] || '', root, home, T = null, load = 0, HEAD = null;
  function el(tag, cls, kids) {
    var e = d.createElement(tag); if (cls) e.className = cls;
    [].concat(kids == null ? [] : kids).forEach(function (k) { if (k != null && k !== '') e.append(k); }); return e;
  }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function attr(e, o) { Object.keys(o).forEach(function (k) { e.setAttribute(k, o[k]); }); return e; }
  function num(n) { return String(Math.round(n * 100) / 100).replace('-', '\u2212'); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function clock(s) { var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s %= 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); }

  /* ---------- a question's text: the same clean-up as the dashboard's test screen (portal.js qBase) ---------- */
  function base(t, stem) {
    if (window.AvantiMathFit) t = window.AvantiMathFit.prose(t, stem);
    t = t.replace(/\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]/g, function (m) { return m.replace(/\s*\n\s*/g, ' '); });
    return esc(t).replace(/[ \t]*\n[ \t]*(\\\[)/g, '$1').replace(/(\\\])[ \t]*\n[ \t]*/g, '$1').replace(/\*\*([^*\n]+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  }
  function text(t, stem) {
    var m = window.AvantiMatch && window.AvantiMatch.parse(t);
    return m ? base(m.pre, true) + window.AvantiMatch.table(m, base, ['mt-wrap', 'mt', 'mt-k']) : base(t, stem);
  }
  function stem(q) {
    var fig = q.f ? '<img class="fp-fig" alt="Figure of the question" src="' + esc(q.f.img || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(q.f.svg)) + '">' : '', s = text(q.q.replace(/^\s*Para:\s*/, ''), true);
    var box = el('div', 'fp-q'); box.innerHTML = /\{\{figure\}\}/.test(s) ? s.replace(/(?:<br>)?\s*\{\{figure\}\}\s*(?:<br>)?/, function () { return fig; }) : s + fig; return box;
  }
  function maths(node) {
    if (window.renderMathInElement) try { window.renderMathInElement(node, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, strict: 'ignore', trust: false }); } catch (e) { /* the TeX text stays readable */ }
    if (window.AvantiMathFit) try { window.AvantiMathFit.fit(node); } catch (e) { /* only a polish */ }
    if (window.AvantiOpts) node.querySelectorAll('.fp-opts').forEach(function (b) { window.AvantiOpts.layout(b); });
  }

  /* ---------- marking: the marks and the result of one answer ---------- */
  function mark(q, a) {
    var h = a.alt === 'B' ? q.alt : q, r = a.r, key = h.a, c = q.c, w = q.w || 0;
    if (key === 'BONUS') return ['ok', c];
    if (!r.length) return ['skip', 0];
    if (h.t === 'Numerical') {
      if (!/^-?\d+(\.\d+)?$/.test(r)) return ['bad', -w];
      var p = key.split(/\s*to\s*/).map(Number), lo = Math.min.apply(0, p), hi = Math.max.apply(0, p), tol = lo === hi ? 0.01 : 0.005;
      return +r >= lo - tol - 1e-9 && +r <= hi + tol + 1e-9 ? ['ok', c] : ['bad', -w];
    }
    if (h.t === 'MCQ') return r === key ? ['ok', c] : ['bad', -w];
    var ks = key.split(','), bad = r.some(function (x) { return ks.indexOf(x) < 0; }), all = !bad && r.length === ks.length;
    if (all) return ['ok', c];
    if (q.pp) return bad ? ['bad', 0] : ['part', Math.round(c * r.length / ks.length * 100) / 100];   /* CBSE: a share for each correct step */
    if (q.p) return bad ? ['bad', -w] : ['part', Math.min(r.length, c)];                               /* JEE Advanced: one mark for each correct option */
    return ['bad', -w];
  }

  /* ---------- pop-up (submit / leave) ---------- */
  function ask(title, body, no, yes, fn) {
    var g = el('dialog', 'fp-dlg', [el('h2', '', title), body]), y = btn('sb sb-pri', yes, function () { g.close(); fn(); });
    g.append(el('div', 'fp-dlg-b', [btn('sb sb-line', no, function () { g.close(); }), y]));
    g.addEventListener('close', function () { g.remove(); }); attr(g, { 'aria-label': title }); d.body.append(g); g.showModal();
  }

  /* ---------- page 1: the instructions of one paper ---------- */
  function show(node) { home.hidden = true; root.hidden = false; root.textContent = ''; root.append(node); window.scrollTo(0, 0); }
  function back() { var a = el('a', 'fp-back', '\u2039 All free papers'); a.href = '/free-paper'; a.addEventListener('click', function (e) { e.preventDefault(); location.hash = ''; }); return a; }
  function tile(n, t) { return el('div', '', [el('b', '', n), el('span', '', t)]); }
  function top(P) { var i = el('img'); attr(i, { src: '/img/exams/' + P.slug + '.webp', alt: '', width: 52, height: 52 }); return el('div', 'fp-hd', [i, el('div', '', [el('h2', '', P.exam), el('p', '', P.when)])]); }
  function pickQs(P, sec) { return P.qs.filter(function (q) { return !P.choose || P.choose.indexOf(q.s) < 0 || q.s === sec; }); }
  function sum(qs) { return qs.reduce(function (a, q) { return a + q.c; }, 0); }
  function intro(P) {
    var sec = P.choose && P.choose[0], qs = pickQs(P, sec), rows = [];
    qs.forEach(function (q) {
      var s = P.secs.find(function (x) { return x.k === q.s; }), k = s ? s.k : q.t, r = rows.find(function (x) { return x.k === k; });
      if (!r) rows.push(r = { k: k, name: s ? s.name : 'Multiple choice', n: 0, q: q }); r.n++;
    });
    var neg = rows.some(function (r) { return r.q.w; }), tb = el('tbody'), pick = null;
    rows.forEach(function (r) {
      var name = el('th', '', r.name); name.scope = 'row';
      if (P.choose && P.choose.indexOf(r.k) >= 0) name.textContent = 'Section B1 or B2 \u00b7 your choice';
      tb.append(el('tr', '', [name, el('td', '', String(r.n)), el('td', '', '+' + num(r.q.c) + (r.q.p || r.q.pp ? ' (partial marks possible)' : '')), neg ? el('td', '', r.q.w ? num(-r.q.w) : '0') : null]));
    });
    if (P.choose) {
      pick = el('fieldset', 'fp-pick', el('legend', '', 'Choose your second section'));
      P.choose.forEach(function (k, i) { var r = attr(el('input'), { type: 'radio', name: 'fpsec', value: k }); r.checked = !i; r.addEventListener('change', function () { sec = k; }); pick.append(el('label', '', [r, P.secs.find(function (x) { return x.k === k; }).name])); });
    }
    var th = ['Section', 'Questions', 'Correct'].concat(neg ? ['Wrong'] : []).map(function (t) { return attr(el('th', '', t), { scope: 'col' }); });
    show(el('div', 'fp-card', [back(), top(P),
      el('div', 'fp-tiles', [tile(String(qs.length), 'Questions'), tile(P.mins + ' min', 'Time'), tile(num(sum(qs)), 'Maximum marks')]),
      el('div', 'fp-tw', el('table', 'fp-t', [el('thead', '', el('tr', '', th)), tb])), pick,
      el('ul', 'fp-li', ['The clock starts when you press Start. The test is submitted by itself when the time is over.', 'You can submit at any time: you do not have to answer every question.',
        P.slug === 'cbse' ? 'Written questions: solve on paper, then tick all the correct steps. A share of the marks for each correct step, 0 if a wrong step is ticked.' : null,
        'No login needed. Nothing is saved: you see your summary once, and it is gone when you close or refresh the page.'].filter(Boolean).map(function (t) { return el('li', '', t); })),
      btn('sb sb-gold sb-lg fp-start', 'Start the test', function () { run(P, pickQs(P, sec), sec); })]));
  }

  /* ---------- page 2: the test ---------- */
  function run(P, qs, sec) {
    var ans = qs.map(function (q) { return { r: q.t === 'MSQ' ? [] : '', alt: q.alt ? 'A' : '', m: false, v: false }; }), cur = 0, t0 = Date.now(), end = t0 + P.mins * 60000, warned = false;
    var box = attr(el('div', 'fp-ex'), { role: 'region', 'aria-label': 'Test: ' + P.exam }), timer = attr(el('span', 'fp-timer'), { role: 'timer' }), main = attr(el('div', 'fp-main'), { tabindex: '-1' }), pal = el('div', 'fp-grid');
    var side = attr(el('aside', 'fp-side', [pal, el('ul', 'fp-leg', [['ans', 'Answered'], ['na', 'Not answered'], ['nv', 'Not visited'], ['mk', 'Marked for review'], ['am', 'Answered and marked']].map(function (x) { return el('li', '', [el('i', 'fp-p ' + x[0]), x[1]]); }))]), { 'aria-label': 'Question palette' });
    var pb = attr(btn('sb fp-palb', 'Questions', function () { pb.setAttribute('aria-expanded', String(box.classList.toggle('pal'))); }), { 'aria-expanded': 'false' });
    function shut() { box.classList.remove('pal'); pb.setAttribute('aria-expanded', 'false'); }
    box.addEventListener('click', function (e) { if (e.target !== pb) shut(); });
    box.append(el('div', 'fp-top', [el('strong', '', P.exam + ' \u00b7 ' + P.when), timer, pb, btn('sb fp-sub', 'Submit', submit)]), el('div', 'fp-body', [main, side]));
    function state(a) { var f = a.r.length > 0; return a.m ? (f ? 'am' : 'mk') : f ? 'ans' : a.v ? 'na' : 'nv'; }
    var SAY = { ans: 'answered', na: 'not answered', nv: 'not visited', mk: 'marked for review', am: 'answered and marked' };
    var cells = qs.map(function (q, i) {
      if (q.s && (!i || qs[i - 1].s !== q.s)) pal.append(el('div', 'fp-ps', P.secs.find(function (x) { return x.k === q.s; }).name));
      var b = btn('fp-p nv', String(i + 1), function () { go(i); }); pal.append(b); return b;
    });
    function paint(i) { var s = state(ans[i]); cells[i].className = 'fp-p ' + s + (i === cur ? ' cur' : ''); cells[i].setAttribute('aria-label', 'Question ' + (i + 1) + ': ' + SAY[s]); }
    function go(i) { var o = cur; cur = Math.max(0, Math.min(qs.length - 1, i)); paint(o); draw(); }
    function input(h, half) {
      var a = ans[cur], i = cur, mine = !half || a.alt === half;
      function claim() { if (half && a.alt !== half) { a.alt = half; a.r = h.t === 'MSQ' ? [] : ''; return true; } return false; }
      if (h.t === 'Numerical') {
        var n = attr(el('input'), { type: 'text', inputmode: 'decimal', autocomplete: 'off', maxlength: 20, 'aria-label': 'Your answer, a number' }); n.value = a.r;
        n.addEventListener('input', function () {
          var v = n.value.replace(/\u2212/g, '-').replace(/[^0-9.\-]/g, ''); v = (v[0] === '-' ? '-' : '') + v.replace(/-/g, ''); var k = v.indexOf('.'); if (k >= 0) v = v.slice(0, k + 1) + v.slice(k + 1).replace(/\./g, '');
          if (v !== n.value) n.value = v; a.r = /^-?\.?$/.test(v) ? '' : v.replace(/^(-?)\./, '$10.').replace(/\.$/, ''); paint(i);
        });
        return el('div', 'fp-num', [el('span', '', 'Your answer (a number)'), n]);
      }
      var many = h.t === 'MSQ', os = attr(el('div', 'fp-opts'), { role: many ? 'group' : 'radiogroup', 'aria-label': 'Options' });
      h.o.forEach(function (t, k) {
        var r = attr(el('input'), { type: many ? 'checkbox' : 'radio', name: 'fp-o' + (half || ''), value: L[k] }), s = el('span'), lab = el('label', 'fp-o', [r, el('b', '', L[k]), s]); s.innerHTML = text(t);
        r.checked = mine && a.r.indexOf(L[k]) >= 0 && a.r.length > 0; lab.classList.toggle('on', r.checked);
        r.addEventListener('change', function () {
          var sw = claim();
          if (many) a.r = a.r.filter(function (x) { return x !== L[k]; }).concat(r.checked ? [L[k]] : []).sort(); else a.r = L[k];
          if (sw) return draw(); os.querySelectorAll('.fp-o').forEach(function (x) { x.classList.toggle('on', x.querySelector('input').checked); }); paint(i);
        });
        os.append(lab);
      });
      return os;
    }
    function draw() {
      var q = qs[cur], a = ans[cur], s = q.s && P.secs.find(function (x) { return x.k === q.s; }), first = s && (!cur || qs[cur - 1].s !== q.s); a.v = true; main.textContent = '';
      var kind = q.pp ? 'Tick all the correct steps' : q.t === 'MSQ' ? 'One or more correct' : q.t === 'Numerical' ? 'Numerical answer' : 'One correct option';
      if (s) main.append(el('div', 'fp-sec', [el('b', '', s.name), first && s.note ? el('p', '', s.note) : null]));
      main.append(el('div', 'fp-qh', [el('strong', '', 'Question ' + (cur + 1) + ' of ' + qs.length), el('span', 'fp-kind', kind), el('span', 'fp-mk', '+' + num(q.c) + (q.w ? ' / ' + num(-q.w) : '') + (q.p || q.pp ? ' \u00b7 partial marks' : ''))]));
      if (q.alt) main.append(el('div', '', [el('b', 'fp-half', 'Question (A)'), stem(q), input(q, 'A')]), el('div', 'fp-or', [el('b', '', 'OR'), ' Answer only one of the two. Answering one clears the other.']), el('div', '', [el('b', 'fp-half', 'Question (B)'), stem(q.alt), input(q.alt, 'B')]));
      else main.append(stem(q), input(q, ''));
      var last = cur === qs.length - 1, prev = btn('sb sb-line', '\u2039 Previous', function () { go(cur - 1); }); prev.disabled = !cur;
      main.append(el('div', 'fp-nav', [prev, btn('sb sb-line', 'Clear', function () { a.r = (a.alt === 'B' ? q.alt : q).t === 'MSQ' ? [] : ''; draw(); }), btn('sb sb-line fp-rev', a.m ? 'Unmark review' : 'Mark for review', function () { a.m = !a.m; if (a.m && !last) go(cur + 1); else draw(); }),
        btn('sb sb-pri', last ? 'Finish' : 'Next \u203a', function () { if (last) submit(); else go(cur + 1); })]));
      paint(cur); maths(main); main.scrollTop = 0; main.focus({ preventScroll: true });
    }
    function tick() {
      var s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); timer.textContent = clock(s); timer.classList.toggle('low', s <= 300);
      if (s <= 0) finish(true);
    }
    function submit() {
      var n = ans.filter(function (a) { return a.r.length; }).length, m = ans.filter(function (a) { return a.m; }).length;
      ask('Submit the test?', el('p', '', 'Answered: ' + n + ' \u00b7 Not answered: ' + (qs.length - n) + (m ? ' \u00b7 Marked for review: ' + m : '')), 'Back to test', 'Submit', function () { finish(false); });
    }
    function stop() { clearInterval(T.iv); window.removeEventListener('beforeunload', T.un); box.remove(); d.documentElement.classList.remove('fp-on'); d.querySelectorAll('.fp-dlg').forEach(function (g) { g.remove(); }); T = null; }
    function finish(up) { if (!T) return; var took = Math.round((Math.min(Date.now(), end) - t0) / 1000); stop(); result(P, qs, ans, took, up); }
    T = { hash: location.hash, stop: stop, un: function (e) { e.preventDefault(); e.returnValue = ''; }, iv: setInterval(tick, 500) };
    window.addEventListener('beforeunload', T.un); d.documentElement.classList.add('fp-on'); d.body.append(box); tick(); draw();
  }

  /* ---------- page 3: the summary (shown once, never saved) ---------- */
  function result(P, qs, ans, took, up) {
    var R = qs.map(function (q, i) { return mark(q, ans[i]); }), score = R.reduce(function (a, r) { return a + r[1]; }, 0);
    function cnt(k, list) { return (list || R).filter(function (r) { return k.indexOf(r[0]) >= 0; }).length; }
    var ok = cnt(['ok', 'part']), bad = cnt(['bad']), part = cnt(['part']), secs = P.secs.filter(function (s) { return qs.some(function (q) { return q.s === s.k; }); }), tab = null;
    if (secs.length > 1) {
      tab = el('tbody'); secs.forEach(function (s) {
        var idx = qs.map(function (q, i) { return i; }).filter(function (i) { return qs[i].s === s.k; }), rr = idx.map(function (i) { return R[i]; }), nm = attr(el('th', '', s.name), { scope: 'row' });
        tab.append(el('tr', '', [nm, el('td', '', String(cnt(['ok', 'part'], rr))), el('td', '', String(cnt(['bad'], rr))), el('td', '', String(cnt(['skip'], rr))), el('td', '', num(rr.reduce(function (a, r) { return a + r[1]; }, 0)) + ' / ' + num(sum(idx.map(function (i) { return qs[i]; }))))]));
      });
      tab = el('div', 'fp-tw', el('table', 'fp-t', [el('thead', '', el('tr', '', ['Section', 'Correct', 'Wrong', 'Left', 'Marks'].map(function (t) { return attr(el('th', '', t), { scope: 'col' }); }))), tab]));
    }
    var grid = el('div', 'fp-grid fp-res'), SAY = { ok: 'correct', part: 'partly correct', bad: 'wrong', skip: 'not answered' };
    R.forEach(function (r, i) { grid.append(attr(el('span', 'fp-p r-' + r[0], String(i + 1)), { title: 'Question ' + (i + 1) + ': ' + SAY[r[0]] })); });
    var login = attr(el('a', 'sb sb-gold sb-lg when-out', 'Create your free account'), { href: '#login', 'data-login': '', rel: 'nofollow' }), dash = attr(el('a', 'sb sb-gold sb-lg when-in', 'Open your dashboard'), { href: '/dashboard' });
    show(el('div', 'fp-card', [back(), top(P), up ? el('p', 'fp-note', 'The time is over: your test was submitted.') : null,
      el('div', 'fp-score', [el('b', '', num(score)), el('span', '', 'out of ' + num(sum(qs)))]),
      el('div', 'fp-tiles fp-t4', [tile(String(ok), 'Correct' + (part ? ' (' + part + ' partly)' : '')), tile(String(bad), 'Wrong'), tile(String(cnt(['skip'])), 'Not answered'), tile((ok + bad ? Math.round(100 * ok / (ok + bad)) : 0) + '%', 'Accuracy')]),
      el('p', 'fp-took', 'Time taken: ' + clock(took) + ' of ' + clock(P.mins * 60)), tab,
      el('h3', '', 'Question by question'), grid, el('p', 'fp-key', [el('i', 'r-ok'), 'Correct ', part ? el('i', 'r-part') : null, part ? 'Partly correct ' : null, el('i', 'r-bad'), 'Wrong ', el('i', 'r-skip'), 'Not answered']),
      el('div', 'fp-up', [el('h3', '', 'This summary is not saved. A free account gives you much more:'),
        el('ul', 'fp-li', ['The correct answer and the full solution of every question', 'Every test saved, with topic-wise analysis and your rank in your school', 'All past papers of every exam, chapter-wise mocks and your own tests'].map(function (t) { return el('li', '', t); })), login, dash])]));
  }

  /* ---------- which page: /free-paper (all papers) or /free-paper#<exam> ---------- */
  function route() {
    if (T) {   /* Back, or another address, while the test runs: stay, and ask */
      if (location.hash === T.hash) return;
      var to = location.hash, X = T; history.pushState(null, '', T.hash);
      if (!d.querySelector('.fp-dlg')) ask('Leave the test?', el('p', '', 'Your answers are not saved: they will be lost.'), 'Back to test', 'Leave', function () { if (T !== X) return; X.stop(); if (to === X.hash) route(); else location.hash = to; });
      return;
    }
    var slug = location.hash.slice(1), me = ++load, t = d.querySelector('.fpt[data-p="' + (/^[a-z-]+$/.test(slug) ? slug : '-') + '"] b'), h1 = d.querySelector('h1');
    /* the heading names the chosen exam (owner's wording, 25 Dec 2026) */
    HEAD = HEAD || [h1.textContent, d.title]; h1.textContent = t ? t.textContent + ' Mathematics Exam - Without Login (NTA Style)' : HEAD[0]; d.title = t ? h1.textContent : HEAD[1];
    if (!t) { root.hidden = true; home.hidden = false; return; }
    show(el('p', 'fp-wait', 'Loading the paper\u2026'));
    fetch('/free/' + slug + '.json?v=' + V).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (P) { if (me === load) intro(P); })
      .catch(function () { if (me === load) show(el('div', 'fp-card', [back(), el('p', '', 'The paper could not be loaded. Check your internet connection.'), btn('sb sb-pri', 'Try again', route)])); });
  }
  window.AvantiFree = { mark: mark };
  function start() { root = d.getElementById('fp'); home = d.getElementById('fp-home'); window.addEventListener('hashchange', route); route(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
