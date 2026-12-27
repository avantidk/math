/* Cricket Run Chase (/games/cricket-run-chase). Two teams on one screen (smart board) or one player who chases the computer's score. Shared parts: kit.js, saving: games.js,
   picture: cricket-scene.js, questions: games/l1.json (L1 past-paper questions of CBSE, ISC, KCET and NDA).
   Rules: one question = one ball. A correct answer scores by speed: 6, 4, 2 or 1 (RUNS). One player: a wrong answer or no answer is a wicket. Two teams: it is a catch,
   the fielding team answers (CATCH seconds); a correct answer is a wicket, otherwise no run. The second team chases the score of the first. */
(function () {
'use strict';
const d = document, { h, save, scores } = window.AvantiGames, { TEAMS, svg, snd, ac, tone, noise, text, maths, fitMaths, seen, deal } = window.AvantiKit, L = 'ABCD', V = (/[?&]v=(\w+)/.exec((d.currentScript || {}).src) || [])[1] || '';
const RUNS = [[.3, 6], [.55, 4], [.8, 2], [9, 1]], CATCH = 15, POINT = 5, WINPT = 25;
const BOT = { easy: ['Easy', 1.3, 1.9], medium: ['Medium', 2, 2.8], hard: ['Hard', 3, 3.9] };   /* the computer's runs for each ball */
const S = { mode: 'teams', team: 'bg', an: '', bn: '', bot: 'medium', exam: '', ch: '', ov: 2, wk: 3, sec: 60, next: 'auto' };
try { Object.assign(S, JSON.parse(localStorage.getItem('avanti-cricket') || '{}')); } catch (e) { /* first visit */ }
if (!TEAMS.some(t => t.k === S.team)) S.team = 'bg'; if (!BOT[S.bot]) S.bot = 'medium'; if (![1, 2, 3, 5].includes(S.ov)) S.ov = 2; if (![2, 3, 5].includes(S.wk)) S.wk = 3;
let DATA = null, prev = null;
const sfx = {
  beep: () => tone(520, 0, .14, 'sine', .22), tick: () => tone(950, 0, .05, 'square', .06), good: () => { tone(660, 0, .1, 'triangle', .22); tone(880, .09, .16, 'triangle', .22); }, wrong: () => tone(210, 0, .32, 'sawtooth', .12, 110),
  bat: () => { noise(0, .07, 1500, .9); tone(320, 0, .06, 'square', .12, 140); }, wood: () => { noise(0, .09, 2600, .8); [900, 1250, 700].forEach((f, i) => tone(f, i * .05, .05, 'square', .08, f * .6)); },
  crowd: big => { noise(0, big ? 2.8 : 1.4, 850, big ? .3 : .14); noise(.2, big ? 2.4 : 1, 1500, big ? .16 : .07); }, miss: () => noise(0, .25, 500, .12), win: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .14, i === 5 ? .7 : .2, 'triangle', .28)); noise(0, 3, 1000, .25); } };

/* ---------- the match settings ---------- */
function sides() {
  if (S.mode === 'solo') return { a: { name: 'You', kind: 'mix', col: '#2f6fed' }, b: { name: 'Computer', kind: 'bot', col: '#7a4fe0' } };
  const t = TEAMS.find(x => x.k === S.team), own = (n, x) => (S.team === 'own' && String(n || '').trim().slice(0, 16)) || x; return { a: { name: own(S.an, t.a[0]), kind: t.a[1], col: t.a[2] }, b: { name: own(S.bn, t.b[0]), kind: t.b[1], col: t.b[2] } };
}
const pool = () => DATA ? DATA.q.filter(q => (!S.exam || q[0] === S.exam) && (!S.ch || q[1] === S.ch)) : [];
function setup() {
  const root = d.getElementById('ckSetup'); if (!root) return;
  const start = h('button', { type: 'button', class: 'sb sb-gold gm-start', text: 'Start Game', disabled: true, onclick: () => play() }), note = h('p', { class: 'gm-note', role: 'status' }), names = h('div', { class: 'gm-names' }), chSel = h('select', { id: 'ckCh', onchange: () => { S.ch = chSel.value; paint(); } }), groups = [];
  const group = (label, key, opts, cls) => { const g = h('div', { class: 'gm-seg ' + (cls || ''), role: 'radiogroup', 'aria-label': label }, opts.map(o => h('button', { type: 'button', role: 'radio', 'data-v': String(o[0]), html: o[2] || null, text: o[2] ? null : o[1], onclick: () => { S[key] = o[0]; paint(); } }))); g._k = key; groups.push(g); return h('div', { class: 'gm-f', 'data-f': key }, h('span', { class: 'gm-l', text: label }), g); };
  const chip = t => '<i style="background:' + t.a[2] + '"></i>' + (t.k === 'own' ? 'Your own names' : t.a[0] + ' <em>vs</em> ' + t.b[0]) + '<i style="background:' + t.b[2] + '"></i>'; root.textContent = '';
  root.append(group('Who is playing', 'mode', [['teams', '', '<b>Two teams</b><small>Same screen or smart board</small>'], ['solo', '', '<b>You vs Computer</b><small>Chase the computer\'s score</small>']], 'big'),
    group('Teams', 'team', TEAMS.map(t => [t.k, '', chip(t)]), 'chips'), names, group('Computer level', 'bot', Object.keys(BOT).map(k => [k, BOT[k][0]])),
    h('div', { class: 'gm-row' }, group('Overs for each team', 'ov', [1, 2, 3, 5].map(n => [n, n + (n > 1 ? ' overs' : ' over')])), group('Wickets', 'wk', [2, 3, 5].map(n => [n, String(n)])), group('Time for each question', 'sec', [[30, '30 s'], [60, '60 s'], [90, '90 s'], [0, 'No limit']]), group('Next ball', 'next', [['auto', 'Automatic'], ['tap', 'When I tap Next']])),
    h('div', { class: 'gm-row' }, group('Questions from', 'exam', [['', 'All'], ['CBSE', 'CBSE'], ['ISC', 'ISC'], ['KCET', 'KCET'], ['NDA', 'NDA']]), h('div', { class: 'gm-f' }, h('label', { class: 'gm-l', for: 'ckCh', text: 'Chapter' }), chSel)), h('div', { class: 'gm-go' }, start, note));
  const keep = () => { try { localStorage.setItem('avanti-cricket', JSON.stringify(S)); } catch (e) { /* optional */ } };
  const field = (k, ph) => h('label', {}, h('span', { text: k === 'an' ? 'Bats first (left)' : 'Bats second (right)' }), h('input', { type: 'text', maxlength: 16, value: S[k] || '', placeholder: ph, oninput: e => { S[k] = e.target.value; keep(); } })); names.append(field('an', 'Team A'), field('bn', 'Team B'));
  let was = '';
  function paint() {
    const need = S.ov * 6 * (S.mode === 'solo' ? 1 : 2);
    if (DATA) {
      const cnt = {}; DATA.q.forEach(q => { if (!S.exam || q[0] === S.exam) cnt[q[1]] = (cnt[q[1]] || 0) + 1; }); if (S.ch && (cnt[S.ch] || 0) < 12) S.ch = '';
      chSel.textContent = ''; chSel.append(h('option', { value: '', text: 'All chapters' }), ...Object.keys(DATA.ch).filter(c => cnt[c] >= 12).map(c => h('option', { value: c, text: DATA.ch[c] + ' (' + cnt[c] + ')' }))); chSel.value = S.ch;
      const n = pool().length; start.disabled = false; note.textContent = n.toLocaleString('en-IN') + ' easy (Level 1) questions ready, ' + need + ' balls in this match' + (n < need ? '. Some questions will come twice.' : '.');
    }
    groups.forEach(g => g.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === String(S[g._k]))))); const solo = S.mode === 'solo';
    root.querySelector('[data-f=team]').hidden = solo; names.hidden = solo || S.team !== 'own'; root.querySelector('[data-f=bot]').hidden = !solo; const now = S.mode + S.team; if (prev && now !== was) prev.teams(sides()); was = now; keep();
  }
  paint(); note.textContent = 'Loading the questions…';
  const load = () => (window.AVANTI_OFFLINE ? Promise.resolve(window.AVANTI_OFFLINE.json) : fetch('/games/l1.json' + (V ? '?v=' + V : '')).then(r => { if (!r.ok) throw 0; return r.json(); })).then(v => { DATA = v; paint(); }).catch(() => { note.textContent = ''; note.append('The questions could not be loaded. ', h('button', { type: 'button', class: 'gm-link', text: 'Try again', onclick: load })); }); load();
}

/* ---------- the match ---------- */
function play() {
  const T = sides(), solo = S.mode === 'solo', BALLS = S.ov * 6, WK = S.wk, lim = S.sec, all = deal(pool(), BALLS * 2), log = [], other = s => s === 'a' ? 'b' : 'a';
  const st = { a: { r: 0, w: 0, b: 0, six: 0, four: 0 }, b: { r: 0, w: 0, b: 0, six: 0, four: 0 } };
  let i = -1, bat = 'a', target = 0, pts = 0, live = false, turn = null, paused = false, over = false, left = lim, used = 0, next = 0, raf = 0, last = 0, tickAt = 6, lock = null, wasFull = !!d.fullscreenElement, count = 0, val = 6; ac();
  if (solo) { const b = BOT[S.bot], r = Math.round(BALLS * (b[1] + Math.random() * (b[2] - b[1]))); st.b.r = r; st.b.b = BALLS; st.b.w = Math.random() * WK | 0; target = r + 1; }
  const root = h('div', { class: 'tgw ck' + (solo ? ' solo' : ''), role: 'application', 'aria-label': 'Cricket Run Chase', style: '--ca:' + T.a.col + ';--cb:' + T.b.col }), ib = (n, label, fn) => h('button', { type: 'button', class: 'tg-ib', 'aria-label': label, title: label, html: svg(n), onclick: fn });
  const info = { a: h('small'), b: h('small') }, sc = { a: h('b'), b: h('b') }, qn = h('span', { class: 'tg-qn' }), clock = h('span', { class: 'tg-clock', role: 'timer' }), side = s => h('div', { class: 'tg-side ' + s }, h('div', { class: 'tg-nm' }, h('strong', { text: T[s].name }), info[s]), sc[s]);
  const sndB = ib(snd.muted ? 'mute' : 'snd', 'Sound on or off', () => { snd.muted = !snd.muted; sndB.innerHTML = svg(snd.muted ? 'mute' : 'snd'); }), meter = h('div', { class: 'ck-m', 'aria-hidden': 'true' }, [6, 4, 2, 1].map(n => h('span', { 'data-n': n, text: String(n) })));
  const stem = h('div', { class: 'tg-stem' }), opts = h('div', { class: 'tg-opts' }), card = h('div', { class: 'tg-card' }, stem, opts), foot = h('div', { class: 'tg-foot', role: 'status', 'aria-live': 'polite' }), cv = h('canvas', { class: 'tg-cv', 'aria-hidden': 'true' }), pads = h('div', { class: 'tg-pads' }), flash = h('div', { class: 'tg-flash', 'aria-hidden': 'true' }), low = h('div', { class: 'tg-low' }, cv, flash, pads), layer = h('div', { class: 'tg-layer', hidden: true });
  root.append(h('div', { class: 'tg-up' }, h('div', { class: 'tg-hud' }, side('a'), h('div', { class: 'tg-mid' }, clock, qn), side('b')), meter, card, foot), low, h('div', { class: 'tg-tools' }, ib('pause', 'Pause', () => pause()), sndB, ib('full', 'Full screen on or off', () => full(!d.fullscreenElement)), ib('close', 'Leave the game', () => pause(true))), layer);
  const padB = { a: [], b: [] }, padE = {};
  if (!solo) ['a', 'b'].forEach(s => pads.append(padE[s] = h('div', { class: 'tg-pad ' + s, role: 'group', 'aria-label': T[s].name + ' answer buttons' }, h('div', { class: 'tg-pb' }, [0, 1, 2, 3].map(k => { const b = h('button', { type: 'button', text: L[k], 'aria-label': T[s].name + ': ' + L[k], onpointerdown: e => { e.preventDefault(); answer(s, k); }, onclick: e => { if (!e.detail) answer(s, k); } }); padB[s].push(b); return b; })))));
  root.addEventListener('contextmenu', e => e.preventDefault()); d.body.append(root); d.documentElement.classList.add('tg-open'); if (prev) prev.stop();
  const scene = new window.CricketScene(cv, { a: T.a, b: T.b }), size = () => { scene.pad = root.classList.contains('ended') ? 0 : solo ? (innerWidth < 700 ? 56 : 0) : pads.offsetHeight; scene.size(); fit(); };

  function full(on) { const e = d.documentElement; try { if (on) { if (d.fullscreenElement) return; const f = e.requestFullscreen || e.webkitRequestFullscreen; const p = f && f.call(e, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); } else if (d.exitFullscreen && d.fullscreenElement) d.exitFullscreen().catch(() => {}); } catch (x) { /* the game already fills the window */ } }
  full(true); if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { if (root.isConnected) lock = w; else w.release(); }).catch(() => {});
  const onFull = () => { const f = !!d.fullscreenElement; if (wasFull && !f && !over && !paused) pause(); wasFull = f; }, onHide = () => { if (d.hidden && !over && !paused) pause(); }, onSize = () => { clearTimeout(onSize.t); onSize.t = setTimeout(size, 90); };
  const onKey = e => {
    if (e.target.closest && e.target.closest('.lm')) return; const k = e.key.toLowerCase(); if (k === 'escape' || k === 'p') { if (over) return; e.preventDefault(); return paused ? resume() : pause(); } if (paused || over || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!live && next && (k === ' ' || k === 'enter')) { e.preventDefault(); return ask(); } const A = solo ? Math.max('1234'.indexOf(k), 'abcd'.indexOf(k)) : 'asdf'.indexOf(k), B = solo ? -1 : 'jkl;'.indexOf(k); if (A >= 0) answer('a', A); else if (B >= 0) answer('b', B);
  };
  d.addEventListener('fullscreenchange', onFull); d.addEventListener('visibilitychange', onHide); window.addEventListener('resize', onSize); d.addEventListener('keydown', onKey);
  function leave(again) { over = true; cancelAnimationFrame(raf); scene.stop(); clearInterval(count); d.removeEventListener('fullscreenchange', onFull); d.removeEventListener('visibilitychange', onHide); window.removeEventListener('resize', onSize); d.removeEventListener('keydown', onKey); if (lock) lock.release().catch(() => {}); if (again !== true) full(false); root.remove(); d.documentElement.classList.remove('tg-open'); if (prev) prev.start(); scores(); }
  function fit() {   /* the largest letters with which question and options fit */
    if (!stem.firstChild) return; const max = Math.min(card.clientWidth / 19, card.clientHeight / 6.6, 74), min = 15; let lo = min, hi = Math.max(min, max), ok = min;
    const test = f => { card.style.fontSize = f + 'px'; if (window.AvantiOpts) window.AvantiOpts.layout(opts); return card.scrollHeight <= card.clientHeight + 1 && ![...card.querySelectorAll('.katex-html, .katex-display')].some(x => x.getBoundingClientRect().right > x.closest('.tg-stem, .tg-opt').getBoundingClientRect().right + 1); };
    if (!test(hi)) { for (let n = 0; n < 7; n++) { const m = (lo + hi) / 2; if (test(m)) { ok = m; lo = m; } else hi = m; } if (!test(ok)) fitMaths(card); }
  }
  const ovs = n => (n / 6 | 0) + '.' + n % 6, runs = n => n + (n === 1 ? ' run' : ' runs'), balls = n => n + (n === 1 ? ' ball' : ' balls');
  const draw = () => {
    ['a', 'b'].forEach(s => { const x = st[s]; sc[s].textContent = !target && s === 'b' ? '–' : x.r + '/' + x.w; info[s].textContent = s === bat ? (innerWidth < 700 ? '' : 'Batting · ') + ovs(x.b) + ' of ' + S.ov + (S.ov > 1 ? ' overs' : ' over') : target ? 'Made ' + runs(x.r) : 'Fielding'; root.querySelector('.tg-side.' + s).classList.toggle('bat', s === bat); });
    const x = st[bat]; qn.textContent = target ? 'Need ' + Math.max(0, target - x.r) + ' from ' + balls(BALLS - x.b) : 'Ball ' + Math.min(BALLS, x.b + 1) + ' of ' + BALLS;
  };
  const worth = () => RUNS.find(r => used / (lim || 60) <= r[0])[1], show6 = () => { val = turn === bat ? worth() : 0; meter.querySelectorAll('span').forEach(e => { const n = +e.dataset.n; e.className = n === val ? 'on' : val && n < val ? '' : 'off'; }); };
  const time = () => { const lm = turn === bat ? lim : CATCH, s = Math.ceil(left); clock.textContent = lm ? s : '∞'; clock.style.setProperty('--p', lm ? left / lm : 1); clock.classList.toggle('low', !!lm && left <= 5.5 && live); show6(); };
  const say = (t, cls) => { foot.textContent = ''; foot.className = 'tg-foot ' + (cls || ''); if (t) foot.append(h('span', { text: t })); }, boom = (t, s) => { flash.textContent = t; flash.className = 'tg-flash'; void flash.offsetWidth; flash.className = 'tg-flash on ' + s; };
  const open = s => ['a', 'b'].forEach(x => { if (!padE[x]) return; padE[x].classList.toggle('out', x !== s); padB[x].forEach(b => { b.disabled = x !== s; }); });

  function ask() {
    if (over) return; next = 0; i++; const q = all[i % all.length]; seen.add(q[5]); turn = bat; left = lim; used = 0; tickAt = 6; opts.className = 'tg-opts'; card.scrollTop = 0; stem.innerHTML = text(q[2], true); opts.textContent = '';
    q[3].forEach((o, k) => opts.append(h(solo ? 'button' : 'div', { class: 'tg-opt', type: solo ? 'button' : null, onclick: solo ? () => answer('a', k) : null }, h('i', { text: L[k] }), h('span', { html: text(o) })))); maths(card); ['a', 'b'].forEach(s => padB[s].forEach(b => { b.className = ''; })); open(bat);
    say(solo ? '' : T[bat].name + ' are batting. Answer fast for a six!', bat); draw(); fit(); if (d.fonts && d.fonts.status !== 'loaded') d.fonts.ready.then(() => { if (!over) fit(); }); live = true; time();
  }
  function answer(s, k) {
    if (!live || paused || over || s !== turn) return; const q = all[i % all.length], o = opts.children[k], good = k === q[4]; if (o.classList.contains('bad')) return; if (padB[s][k]) padB[s][k].className = good ? 'ok' : 'bad';
    if (s === bat) { if (good) { sfx.good(); return bowl(worth(), s); } o.classList.add('bad'); sfx.wrong(); return miss('wrong'); }
    if (good) { sfx.good(); return bowl('w', s); } o.classList.add('bad'); sfx.wrong(); bowl(0, null);
  }
  /* the batting side was wrong or too late: alone it is out, with two teams the fielding side gets the chance of a catch */
  function miss(why) {
    if (solo) return bowl('w', null, why); turn = other(bat); left = CATCH; tickAt = 6; open(turn); boom('CATCH IT!', turn); say((why === 'late' ? 'Time is up. ' : 'Wrong answer. ') + T[turn].name + ': answer correctly to take the wicket!', turn); time();
  }
  function bowl(what, by, why) {
    live = false; turn = null; open(null); const q = all[i % all.length], x = st[bat], me = bat; opts.classList.add('shut'); opts.children[q[4]].classList.add('good'); log.push({ q, by, what }); say(what === 'w' ? (solo ? (why === 'late' ? 'Time is up.' : 'Wrong answer.') + ' The correct answer is ' + L[q[4]] + '.' : T[by].name + ' are right!') : what ? 'Correct! Here comes the ball…' : 'No run. The correct answer is ' + L[q[4]] + '.', what === 'w' ? (solo ? 'warn' : by) : what ? me : 'warn'); show6();
    scene.play(what, () => {
      if (over) return; x.b++; if (what === 'w') { x.w++; sfx.wood(); if (!solo) sfx.crowd(true); boom('OUT!', other(me)); } else if (what) { x.r += what; if (what === 6) x.six++; if (what === 4) x.four++; if (solo) pts += what * POINT; sfx.bat(); setTimeout(() => sfx.crowd(what > 2), what > 2 ? 350 : 100); boom(what === 6 ? 'SIX!' : what === 4 ? 'FOUR!' : what === 2 ? '2 RUNS' : '1 RUN', me); } else { sfx.miss(); boom('NO RUN', other(me)); }
      draw();
    }).then(() => {
      if (over) return; if (x.b % 6 === 0) scene.next(x.b / 6); const won = target && x.r >= target; if (won || x.w >= WK || x.b >= BALLS) { if (target) return end(); return change(); }
      next = S.next === 'tap' ? Infinity : what && what !== 'w' ? 1.2 : 4.5; foot.append(h('button', { type: 'button', class: 'tg-next', text: 'Next ball', onclick: () => { if (!live && !paused && !over && next) ask(); } }));
    });
  }
  function loop(now) {
    raf = requestAnimationFrame(loop); const dt = Math.min(.25, (now - last) / 1000); last = now; if (paused || over) return;
    if (live) { used += dt; const lm = turn === bat ? lim : CATCH; if (lm) { left = Math.max(0, left - dt); if (left <= tickAt - 1 && left > 0) { tickAt = Math.ceil(left); sfx.tick(); } } time(); if (lm && !left) { if (turn === bat) { sfx.wrong(); miss('late'); } else bowl(0, null); } }
    else if (next) { next -= dt; if (next <= 0) ask(); }
  }
  const show = (...x) => { layer.textContent = ''; layer.append(h('div', { class: 'tg-box' }, ...x)); layer.hidden = false; const b = layer.querySelector('.sb'); if (b) b.focus(); }, big = (t, fn, line) => h('button', { type: 'button', class: 'sb sb-lg ' + (line ? 'sb-line' : 'sb-gold'), text: t, onclick: fn });
  let brk = null;   /* the screen between the innings; it comes back after a pause */
  function change() {
    const x = st.a; target = x.r + 1; bat = 'b'; scene.side('b'); draw(); stem.textContent = ''; opts.textContent = ''; say('');
    brk = () => { paused = true; layer.className = 'tg-layer clear'; show(h('h2', { text: T.a.name + ' made ' + x.r + '/' + x.w }), h('p', { class: 'ck-need', text: T.b.name + ' need ' + runs(target) + ' to win from ' + balls(BALLS) + '.' }), h('div', { class: 'tg-btns' }, big('Start the chase', () => { brk = null; paused = false; layer.hidden = true; last = performance.now(); ask(); }))); }; brk();
  }
  function pause(out) {
    if (over || count) { if (out && count) leave(); return; } paused = true; scene.stop(); layer.className = 'tg-layer'; show(h('h2', { text: out ? 'Leave this match?' : 'Paused' }), h('p', { text: out ? 'The match is not finished, so it will not be saved.' : 'The clock has stopped. The question is hidden while you wait.' }), h('div', { class: 'tg-btns' }, big('Continue', resume), big('Leave the game', () => leave(), true)));
  }
  function resume() { scene.start(); full(true); if (brk) return brk(); paused = false; layer.hidden = true; last = performance.now(); }
  function countdown() {
    let n = 3; const e = h('div', { class: 'tg-3', text: '3' }), go = () => { layer.textContent = ''; layer.append(h('div', { class: 'ck-go' }, solo ? h('p', { text: 'Computer made ' + st.b.r + '. You need ' + target + ' from ' + balls(BALLS) + '.' }) : h('p', { text: T.a.name + ' bat first' }), e)); }; layer.className = 'tg-layer clear'; go(); layer.hidden = false; sfx.beep();
    count = setInterval(() => { n--; if (n > 0) { e.textContent = n; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; sfx.beep(); return; } if (n === 0) { e.textContent = 'PLAY!'; tone(880, 0, .4, 'sine', .25); return; } clearInterval(count); count = 0; layer.hidden = true; last = performance.now(); raf = requestAnimationFrame(loop); ask(); }, solo ? 1000 : 800);
  }
  function end() {
    if (over) return; over = true; cancelAnimationFrame(raf); const C = st[bat], A = st[other(bat)], w = C.r >= target ? bat : C.r === target - 1 ? 'd' : other(bat), by = w === 'd' ? '' : w === bat ? 'by ' + (WK - C.w) + (WK - C.w === 1 ? ' wicket' : ' wickets') + ', ' + balls(BALLS - C.b) + ' left' : 'by ' + runs(A.r - C.r); scene.finish(w); if (w !== 'd' && (!solo || w === 'a')) sfx.win(); else sfx.crowd(false);
    foot.textContent = ''; root.classList.add('ended'); size(); if (solo && w === 'a') pts += WINPT + 5 * (WK - C.w);
    const res = w === 'd' ? 'Tie' : solo ? (w === 'a' ? 'You won' : 'Computer won') : T[w].name + ' won', sco = x => x.r + '/' + x.w, row = (t, k) => h('tr', {}, h('td', { text: k(st.a) }), h('th', { scope: 'row', text: t }), h('td', { text: k(st.b) }));
    const saved = save({ game: 'cricket-run-chase', mode: solo ? 'solo' : 'teams', points: solo ? pts : 0, won: solo ? (w === 'd' ? null : w === 'a') : null, detail: { a: T.a.name, b: T.b.name, sa: sco(st.a), sb: sco(st.b), n: log.length, result: res, level: solo ? S.bot : null, exam: S.exam || null, ch: S.ch || null } });
    const list = h('ol', { class: 'tg-rev' }, log.map(x => h('li', {}, h('div', { html: text(x.q[2], true) }), h('p', {}, h('b', { text: 'Answer ' + L[x.q[4]] + ': ' }), h('span', { html: text(x.q[3][x.q[4]]) })), h('p', { class: 'tg-src' }, h('span', { text: x.q[6] + ' · ' + (x.what === 'w' ? 'Wicket' : x.what ? runs(x.what) : 'No run') }), h('a', { href: 'https://unkganit.com/q/' + x.q[5], target: '_blank', rel: 'noopener', text: 'Full solution →' })))));
    card.style.fontSize = ''; card.className = 'tg-end'; card.textContent = '';
    card.append(h('div', { class: 'tg-res' }, h('h2', { class: w, text: w === 'd' ? 'It is a tie!' : solo && w === 'b' ? 'The computer won this time' : solo ? 'You win!' : T[w].name + ' win!' }), by ? h('p', { class: 'ck-need', text: by }) : null, solo ? h('p', { class: 'tg-big', text: pts + ' points' }) : null,
      h('table', { class: 'tg-tb' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col', class: 'a', text: T.a.name }), h('td'), h('th', { scope: 'col', class: 'b', text: T.b.name }))), h('tbody', {}, row('Score', sco), row('Overs', x => ovs(x.b)), solo ? null : row('Sixes', x => x.six), solo ? null : row('Fours', x => x.four))), saved,
      h('div', { class: 'tg-btns' }, big('Play again', () => { leave(true); play(); }), big('Change teams or questions', () => { leave(); d.getElementById('setup').scrollIntoView(); }, true))), h('h3', { text: 'Questions of this match' }), list); maths(list); fitMaths(list); card.scrollTop = 0;
  }
  draw(); show6(); clock.textContent = lim || '∞'; open(null); scene.start(); size(); requestAnimationFrame(size); countdown();
}

/* the moving picture at the top of the page: a ball every few seconds */
function init() {
  const c = d.getElementById('ckPreview'); if (c) {
    prev = new window.CricketScene(c, sides()); const mid = () => { const wide = c.clientWidth > 900; prev.mid = wide ? .74 : .5; prev.cap = wide ? 0 : 270; prev.size(); }; mid(); prev.start(); let n = 0; const on = window.ResizeObserver && new ResizeObserver(mid); if (on) on.observe(c);
    setInterval(() => { if (prev.on && !prev.ball && !d.hidden && !prev.calm && prev.t > 1.5) prev.play([6, 1, 4, 'w', 2, 4][n++ % 6]); }, 1600);
    if (window.IntersectionObserver) new IntersectionObserver(e => { if (e[0].isIntersecting && !d.documentElement.classList.contains('tg-open')) prev.start(); else prev.stop(); }).observe(c); }
  setup();
}
if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
