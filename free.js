/* /free-paper/<exam> (owner's order, 25 Dec 2026): the latest paper of each exam as a real timed test for everybody, without a login. After Submit the
   full result is shown: marks, answers and solutions (free/<exam>-sol.json, read only then). NOTHING is saved: no account, no database, no browser storage; a refresh starts again. The papers are free/<exam>.json
   (made by .github/scripts/free_papers.py). The rules of the dashboard's test screen hold here too (portal.js violation(): change both together): full screen; leaving the tab, the app, full screen or the page = a warning; the 5th submits the test. The marking follows grade_attempt() of supabase/schema.sql: change both together. */
(function () {
  'use strict';
  var d = document, L = 'ABCDEFGH', V = (/[?&]v=(\w+)/.exec(d.currentScript.src) || [])[1] || '', root, join, T = null;
  function el(tag, cls, kids) {
    var e = d.createElement(tag); if (cls) e.className = cls;
    [].concat(kids == null ? [] : kids).forEach(function (k) { if (k != null && k !== '') e.append(k); }); return e;
  }
  var MAX_WARN = 5;
  function isFull() { return d.fullscreenElement || d.webkitFullscreenElement; }
  function full() { var e = d.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen; try { var p = f && f.call(e); if (p && p.catch) p.catch(function () {}); } catch (x) { /* an iPhone has no full screen: the other rules still hold */ } }
  function unfull() { var f = d.exitFullscreen || d.webkitExitFullscreen; if (isFull() && f) try { var p = f.call(d); if (p && p.catch) p.catch(function () {}); } catch (x) { /* already out */ } }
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
  function stem(q, cls) {
    var fig = q.f ? '<img class="fp-fig" alt="' + (cls ? 'Figure of the solution' : 'Figure of the question') + '" src="' + esc(q.f.img || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(q.f.svg)) + '">' : '', s = text(q.q.replace(/^\s*Para:\s*/, ''), true);
    var box = el('div', cls || 'fp-q'); box.innerHTML = /\{\{figure\}\}/.test(s) ? s.replace(/(?:<br>)?\s*\{\{figure\}\}\s*(?:<br>)?/, function () { return fig; }) : s + fig; return box;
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
  function show(node) { root.textContent = ''; root.append(node); join.hidden = false; window.scrollTo(0, 0); }
  function back() { var a = el('a', 'fp-back', '\u2039 All free papers'); a.href = '/free-paper'; return a; }
  function tile(n, t) { return el('div', '', [el('b', '', n), el('span', '', t)]); }
  function top(P) { var i = el('img'); attr(i, { src: '/img/exams/' + P.slug + '.webp', alt: '', width: 52, height: 52 }); return el('div', 'fp-hd', [i, el('div', '', [el('h2', '', P.exam), el('p', '', P.when)])]); }
  function pickQs(P, sec) { return P.qs.filter(function (q) { return !P.choose || P.choose.indexOf(q.s) < 0 || q.s === sec; }); }
  function sum(qs, P) {   /* "answer any n" of a section (secs[].mx): only n questions count */
    var n = {}; return qs.reduce(function (a, q) { var s = P.secs.find(function (x) { return x.k === q.s; }); n[q.s] = (n[q.s] || 0) + 1; return s && s.mx && n[q.s] > s.mx ? a : a + q.c; }, 0);
  }
  function intro(P) {
    var sec = P.choose && P.choose[0], qs = pickQs(P, sec), rows = [];
    qs.forEach(function (q) {
      var s = P.secs.find(function (x) { return x.k === q.s; }), k = s ? s.k : q.t, r = rows.find(function (x) { return x.k === k; });
      if (!r) rows.push(r = { k: k, name: s ? s.name : 'Multiple choice', n: 0, q: q }); r.n++;
    });
    function s_(k) { var s = P.secs.find(function (x) { return x.k === k; }); return s && s.mx; }
    var neg = rows.some(function (r) { return r.q.w; }), tb = el('tbody'), pick = null;
    rows.forEach(function (r) {
      var name = el('th', '', r.name); name.scope = 'row';
      if (P.choose && P.choose.indexOf(r.k) >= 0) name.textContent = 'Section B1 or B2 \u00b7 your choice';
      tb.append(el('tr', '', [name, el('td', '', String(r.n) + (s_(r.k) ? ' (any ' + s_(r.k) + ')' : '')), el('td', '', '+' + num(r.q.c) + (r.q.p || r.q.pp ? ' (partial marks possible)' : '')), neg ? el('td', '', r.q.w ? num(-r.q.w) + (P.slug === 'gate' ? ' (MCQ only)' : '') : '0') : null]));
    });
    if (P.choose) {
      pick = el('fieldset', 'fp-pick', el('legend', '', 'Choose your second section'));
      P.choose.forEach(function (k, i) { var r = attr(el('input'), { type: 'radio', name: 'fpsec', value: k }); r.checked = !i; r.addEventListener('change', function () { sec = k; }); pick.append(el('label', '', [r, P.secs.find(function (x) { return x.k === k; }).name])); });
    }
    var th = ['Section', 'Questions', 'Correct'].concat(neg ? ['Wrong'] : []).map(function (t) { return attr(el('th', '', t), { scope: 'col' }); });
    show(el('div', 'fp-card', [back(), top(P),
      el('div', 'fp-tiles', [tile(String(qs.length), 'Questions'), tile(P.mins + ' min', 'Time'), tile(num(sum(qs, P)), 'Maximum marks')]),
      el('div', 'fp-tw', el('table', 'fp-t', [el('thead', '', el('tr', '', th)), tb])), pick,
      el('ul', 'fp-li', ['The clock starts when you press Start. The test is submitted by itself when the time is over.', 'The test opens in full screen, as in the real exam. Do not switch to another tab or app, leave full screen or press Back: each time counts as a warning, and at ' + MAX_WARN + ' warnings the test is submitted by itself. The clock keeps running.', 'You can submit at any time: you do not have to answer every question.',
        P.slug === 'cbse' ? 'These are the 20 multiple choice questions (Section A) of the paper. Sections B to E have written answers: read or download the whole paper.' : P.slug === 'isc' ? 'These are the 16 multiple choice questions of the paper. In the real exam you answer Section A and then Section B or C; here you can try both. The other questions have written answers: read or download the whole paper.' : null,
        'No login needed. Nothing is saved: you see your result, with the full solutions, once, and it is gone when you close or refresh the page.'].filter(Boolean).map(function (t) { return el('li', '', t); })),
      btn('sb sb-gold sb-lg fp-start', 'Start the test', function () { full(); run(P, pickQs(P, sec), sec); })]));
  }

  /* ---------- page 2: the test ---------- */
  function run(P, qs, sec) {
    var ans = qs.map(function (q) { return { r: q.t === 'MSQ' ? [] : '', alt: q.alt ? 'A' : '', m: false, v: false, s: 0 }; }), cur = 0, seen = Date.now(), t0 = Date.now(), end = t0 + P.mins * 60000, warned = false;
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
    function spent() { var n = Math.min(Date.now(), end); ans[cur].s += Math.max(0, n - seen); seen = n; }   /* time on the open question */
    function go(i) { spent(); var o = cur; cur = Math.max(0, Math.min(qs.length - 1, i)); paint(o); draw(); }
    function full_(q) {   /* "answer any n": the other questions of the section are locked until an answer is cleared */
      var s = P.secs.find(function (x) { return x.k === q.s; }); if (!s || !s.mx || ans[qs.indexOf(q)].r.length) return 0;
      return qs.filter(function (x, i) { return x.s === q.s && ans[i].r.length; }).length >= s.mx ? s.mx : 0;
    }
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
      var lock = full_(q); if (lock) { main.querySelectorAll('.fp-opts input, .fp-num input').forEach(function (x) { x.disabled = true; }); main.append(el('p', 'fp-hint', 'You have answered ' + lock + ' questions of this part, and no more are counted. To answer this one, first clear another answer.')); }
      var last = cur === qs.length - 1, prev = btn('sb sb-line', '\u2039 Previous', function () { go(cur - 1); }); prev.disabled = !cur;
      main.append(el('div', 'fp-nav', [prev, btn('sb sb-line', 'Clear', function () { a.r = (a.alt === 'B' ? q.alt : q).t === 'MSQ' ? [] : ''; draw(); }), btn('sb sb-line fp-rev', a.m ? 'Unmark review' : 'Mark for review', function () { a.m = !a.m; if (a.m && !last) go(cur + 1); else draw(); }),
        btn('sb sb-pri', last ? 'Finish' : 'Next \u203a', function () { if (last) submit(); else go(cur + 1); })]));
      paint(cur); maths(main); main.scrollTop = 0; main.focus({ preventScroll: true });
    }
    function tick() {
      var s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); timer.textContent = clock(s); timer.classList.toggle('low', s <= 300);
      if (s <= 0) finish('The time is over: your test was submitted.');
    }
    function submit() {
      var n = ans.filter(function (a) { return a.r.length; }).length, m = ans.filter(function (a) { return a.m; }).length;
      ask('Submit the test?', el('p', '', 'Answered: ' + n + ' \u00b7 Not answered: ' + (qs.length - n) + (m ? ' \u00b7 Marked for review: ' + m : '')), 'Back to test', 'Submit', function () { finish(''); });
    }
    /* ---------- the strict rules: warnings, as in the dashboard's test ---------- */
    var warns = 0, last = 0, wasFull = !!isFull(), leaving = false, away = false, wl = null, lock = null;
    function warn(what) {
      var now = Date.now(); if (!T || now - last < 2500) return; last = now;   /* one action counts once: a tab switch often also leaves full screen */
      warns++; if (warns >= MAX_WARN) return finish('The test was submitted by itself after ' + MAX_WARN + ' warnings.');
      if (wl) wl.remove();
      var g = wl = attr(el('dialog', 'fp-dlg fp-warn', [el('h2', '', 'Warning ' + warns + ' of ' + MAX_WARN), el('p', '', what + '.'), el('p', '', 'At ' + MAX_WARN + ' warnings the test is submitted by itself. The clock keeps running.')]), { 'aria-label': 'Warning ' + warns + ' of ' + MAX_WARN });
      g.append(el('div', 'fp-dlg-b', btn('sb sb-pri', 'Back to the test', function () { g.close(); if (!isFull()) full(); })));
      g.addEventListener('cancel', function (e) { e.preventDefault(); }); g.addEventListener('close', function () { g.remove(); if (wl === g) wl = null; }); d.body.append(g); g.showModal();
    }
    function awake() { if (T && navigator.wakeLock && d.visibilityState === 'visible') navigator.wakeLock.request('screen').then(function (l) { if (T) lock = l; else l.release(); }, function () {}); }   /* a phone's own screen lock would count as leaving */
    function onVis() {
      if (d.visibilityState === 'hidden') { if (!leaving) { away = true; warn('You left the test to open another tab or app'); } return; }
      if (away) { away = false; last = Math.max(last, Date.now()); }   /* the full screen lost by the same switch is reported only now */
      awake();
    }
    function onFull() { if (isFull()) wasFull = true; else if (wasFull) { wasFull = false; warn('You left full screen'); } }
    function onHide() { leaving = true; } function onShow() { leaving = false; }   /* a refresh or closing the page is not a tab switch */
    function rules(on) {
      var f = on ? 'addEventListener' : 'removeEventListener';
      d[f]('visibilitychange', onVis); d[f]('fullscreenchange', onFull); d[f]('webkitfullscreenchange', onFull); window[f]('pagehide', onHide); window[f]('pageshow', onShow);
      if (!on && lock) { lock.release(); lock = null; }
    }
    function stop() { clearInterval(T.iv); rules(false); window.removeEventListener('beforeunload', T.un); box.remove(); d.documentElement.classList.remove('fp-on'); d.querySelectorAll('.fp-dlg').forEach(function (g) { g.remove(); }); T = null; unfull(); history.back(); }
    function finish(why) { if (!T) return; spent(); var took = Math.round((Math.min(Date.now(), end) - t0) / 1000); stop(); result(P, qs, ans, took, why); }
    history.pushState(null, ''); T = { warn: warn, un: function (e) { e.preventDefault(); e.returnValue = ''; }, iv: setInterval(tick, 500) };
    window.addEventListener('beforeunload', T.un); d.documentElement.classList.add('fp-on'); d.body.append(box); rules(true); awake(); tick(); draw();
  }

  /* ---------- page 3: the result (shown once, never saved) ---------- */
  function result(P, qs, ans, took, why) {
    var R = qs.map(function (q, i) { return mark(q, ans[i]); }), score = R.reduce(function (a, r) { return a + r[1]; }, 0);
    function cnt(k, list) { return (list || R).filter(function (r) { return k.indexOf(r[0]) >= 0; }).length; }
    var ok = cnt(['ok', 'part']), bad = cnt(['bad']), part = cnt(['part']), secs = P.secs.filter(function (s) { return qs.some(function (q) { return q.s === s.k; }); }), tab = null;
    if (secs.length > 1) {
      tab = el('tbody'); secs.forEach(function (s) {
        var idx = qs.map(function (q, i) { return i; }).filter(function (i) { return qs[i].s === s.k; }), rr = idx.map(function (i) { return R[i]; }), nm = attr(el('th', '', s.name), { scope: 'row' });
        tab.append(el('tr', '', [nm, el('td', '', String(cnt(['ok', 'part'], rr))), el('td', '', String(cnt(['bad'], rr))), el('td', '', String(cnt(['skip'], rr))), el('td', '', num(rr.reduce(function (a, r) { return a + r[1]; }, 0)) + ' / ' + num(sum(idx.map(function (i) { return qs[i]; }), P)))]));
      });
      tab = el('div', 'fp-tw', el('table', 'fp-t', [el('thead', '', el('tr', '', ['Section', 'Correct', 'Wrong', 'Left', 'Marks'].map(function (t) { return attr(el('th', '', t), { scope: 'col' }); }))), tab]));
    }
    var SAY = { ok: 'Correct', part: 'Partly correct', bad: 'Wrong', skip: 'Not answered' }, grid = el('div', 'fp-grid fp-res'), list = el('div', 'fp-rvs'), SOL = null;
    var up2 = join.cloneNode(true); up2.removeAttribute('id');   /* the sign-up block of the page, now inside the result */
    function sols() {   /* the solutions of the paper, read once; a failed try is asked again */
      return SOL = SOL || fetch('/free/' + P.slug + '-sol.json?v=' + V).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function (e) { SOL = null; throw e; });
    }
    function key(h) { return h.a === 'BONUS' ? 'Bonus' : h.a.replace(/,/g, ', '); }
    function said(a) { return a.r.length ? (a.alt === 'B' ? '(B) ' : '') + [].concat(a.r).join(', ') : '\u2013'; }
    function part1(q, h, a, half) {   /* one question (or one half of an OR pair) with its options, answer and solution */
      var mine = a.r.length && (!half || a.alt === half), box = el('div', 'fp-rvq', [half ? el('b', 'fp-half', 'Question (' + half + ')') : null, stem(h)]), ks = h.a.split(',');
      if (h.o) {
        var os = el('div', 'fp-opts');
        h.o.forEach(function (t, k) { var good = ks.indexOf(L[k]) >= 0, pick = mine && a.r.indexOf(L[k]) >= 0, s = el('span'); s.innerHTML = text(t);
          os.append(el('div', 'fp-o' + (good ? ' good' : pick ? ' wrong' : ''), [el('b', '', L[k]), s, good || pick ? el('em', '', good ? (pick ? 'Your answer \u2713' : 'Correct') : 'Your answer') : null])); });
        box.append(os);
      }
      box.append(el('p', 'fp-ka', [h.a === 'BONUS' ? 'Bonus question: full marks for everyone.' : el('span', '', ['Correct answer: ', el('b', '', key(h))]), mine ? el('span', '', ['Your answer: ', el('b', '', [].concat(a.r).join(', '))]) : null]));
      var so = el('div', 'fp-sol', el('h4', '', 'Solution')), hold = el('div', '', 'Loading the solution\u2026'); so.append(hold); box.append(so);
      (function get() {
        sols().then(function (all) { var x = all[q.i]; hold.replaceWith(hold = stem({ q: (window.AvantiMathFit && window.AvantiMathFit.lines || String)((half === 'B' ? x.alt : x).s), f: (half === 'B' ? x.alt : x).f }, 'fp-q fp-solt')); maths(hold); })
          .catch(function () { hold.textContent = 'The solution could not be loaded. Check your internet connection. '; hold.append(btn('sb sb-line', 'Try again', get)); });
      })();
      return box;
    }
    qs.forEach(function (q, i) {
      var a = ans[i], r = R[i], h = a.alt === 'B' ? q.alt : q;
      if (q.s && (!i || qs[i - 1].s !== q.s)) list.append(el('h4', 'fp-rvh', P.secs.find(function (x) { return x.k === q.s; }).name));
      function cell(cls, t, v) { return el('span', cls, [el('small', '', t), el('b', '', v)]); }
      var row = el('details', 'fp-rv', el('summary', '', [attr(el('i', 'fp-p r-' + r[0], String(i + 1)), { title: SAY[r[0]] }), cell('', 'Your answer', said(a)), cell('', 'Correct', (q.alt && a.alt === 'B' ? '(B) ' : '') + key(h)), cell('', 'Marks', (r[1] > 0 ? '+' : '') + num(r[1]) + ' / ' + num(q.c)), cell('fp-rvt', 'Time', clock(Math.round(a.s / 1000))), el('span', 'fp-rvo', 'Solution')]));
      row.addEventListener('toggle', function () {
        if (!row.open || row.children.length > 1) return;
        var body = el('div', 'fp-rvb', [part1(q, q, a, q.alt ? 'A' : ''), q.alt ? el('div', 'fp-or', el('b', '', 'OR')) : null, q.alt ? part1(q, q.alt, a, 'B') : null]); row.append(body); maths(body);
      });
      list.append(row);
      var c = attr(btn('fp-p r-' + r[0], String(i + 1), function () { row.open = true; row.scrollIntoView({ block: 'start' }); row.firstChild.focus({ preventScroll: true }); }), { 'aria-label': 'Question ' + (i + 1) + ': ' + SAY[r[0]] + '. Open its solution' }); grid.append(c);
    });
    var gain = R.reduce(function (a, r) { return a + Math.max(0, r[1]); }, 0), loss = gain - score, max = sum(qs, P);
    show(el('div', 'fp-card', [back(), top(P), why ? el('p', 'fp-note', why) : null,
      el('div', 'fp-score', [el('b', '', num(score)), el('span', '', 'out of ' + num(max) + ' (' + num(Math.round(1000 * score / max) / 10) + '%)')]),
      el('div', 'fp-tiles fp-t4', [tile(String(ok), 'Correct' + (part ? ' (' + part + ' partly)' : '')), tile(String(bad), 'Wrong'), tile(String(cnt(['skip'])), 'Not answered'), tile((ok + bad ? Math.round(100 * ok / (ok + bad)) : 0) + '%', 'Accuracy')]),
      el('p', 'fp-took', 'Marks earned: +' + num(gain) + ' \u00b7 Marks lost: ' + (loss ? num(-loss) : '0') + ' \u00b7 Time taken: ' + clock(took) + ' of ' + clock(P.mins * 60)), tab, up2,
      el('h3', 'fp-h', 'Answers and solutions'), el('p', 'fp-hint', 'Open a question to see the question, the correct answer and the full solution.'), grid,
      el('p', 'fp-key', [el('i', 'r-ok'), 'Correct ', part ? el('i', 'r-part') : null, part ? 'Partly correct ' : null, el('i', 'r-bad'), 'Wrong ', el('i', 'r-skip'), 'Not answered']), list]));
    join.hidden = true;
  }

  /* ---------- one address per exam (/free-paper/<exam>, made by build_seo.py free_exam_page()); /free-paper only lists them ---------- */
  function open() {
    show(el('p', 'fp-wait', 'Loading the paper\u2026'));
    fetch('/free/' + root.dataset.p + '.json?v=' + V).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (P) { P.qs.forEach(function (q, i) { q.i = i; }); intro(P); })
      .catch(function () { show(el('div', 'fp-card', [back(), el('p', '', 'The paper could not be loaded. Check your internet connection.'), btn('sb sb-pri', 'Try again', open)])); });
  }
  /* the browser's Back button while the test runs: stay, with a warning (run() added one step to the history for this) */
  function onBack() {
    if (!T) return;
    history.pushState(null, ''); T.warn('You tried to leave the test page');
  }
  window.AvantiFree = { mark: mark };
  function start() {
    root = d.getElementById('fp'); join = d.getElementById('fp-join');
    if (root) { history.scrollRestoration = 'manual'; /* or the summary would open scrolled down to where Start was pressed */ window.addEventListener('popstate', onBack); return open(); }
    /* the first addresses were /free-paper#<exam>: send them on */
    var p = /^#([a-z-]+)$/.exec(location.hash); if (p && d.querySelector('.fpt[data-p="' + p[1] + '"]')) location.replace('/free-paper/' + p[1]);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
