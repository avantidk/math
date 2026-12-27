/* Tug of War (/games/tug-of-war). Two teams on one screen (made for the classroom smart board: big buttons at the bottom, several touches at once) or one player
   against the computer. Questions: games/l1.json (games_data.py: L1 questions of CBSE, ISC, KCET and NDA papers). Picture: tug-scene.js. Saving: games.js.
   Rules: the first correct answer pulls the rope one step (three in a row: two steps); a wrong answer puts that team out for the question. WIN steps or the lead
   after the last question wins; a level match goes to at most GOLD golden questions. */
(function () {
'use strict';
const d = document, { h, save, scores } = window.AvantiGames, L = 'ABCD', WIN = window.TugScene.WIN, GOLD = 3, V = (/[?&]v=(\w+)/.exec(d.currentScript.src) || [])[1] || '';
const TEAMS = [
  { k: 'bg', a: ['Boys', 'boys', '#2f6fed'], b: ['Girls', 'girls', '#e0407b'] }, { k: 'jk', a: ['JEE', 'mix', '#2456c9'], b: ['KCET', 'mix', '#e8731a'] },
  { k: 'cs', a: ['Centre', 'mix', '#0f8b8d'], b: ['State', 'mix', '#c8372d'] }, { k: 'cl', a: ['Class 11', 'mix', '#6a45d6'], b: ['Class 12', 'mix', '#15945a'] },
  { k: 'rb', a: ['Red House', 'mix', '#d92f3f'], b: ['Blue House', 'mix', '#2467d6'] }, { k: 'own', a: ['Team A', 'mix', '#2f6fed'], b: ['Team B', 'mix', '#e8731a'] }];
/* the computer: how often it is right, and when it answers (seconds) */
const BOT = { easy: ['Easy', .5, 26, 48], medium: ['Medium', .7, 17, 36], hard: ['Hard', .88, 9, 23] };
const IC = {
  pause: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>', play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  snd: '<path d="M4 9.5v5h4l5 4v-13l-5 4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', mute: '<path d="M4 9.5v5h4l5 4v-13l-5 4z" fill="currentColor"/><path d="m17 9.5 5 5m0-5-5 5"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>' };
const svg = n => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>';
const S = { mode: 'teams', team: 'bg', an: '', bn: '', bot: 'medium', exam: '', ch: '', n: 10, sec: 60, next: 'auto' };
try { Object.assign(S, JSON.parse(localStorage.getItem('avanti-tug') || '{}')); } catch (e) { /* first visit */ }
if (!TEAMS.some(t => t.k === S.team)) S.team = 'bg'; if (!BOT[S.bot]) S.bot = 'medium';
let DATA = null, prev = null, muted = false; const seen = new Set();   /* questions already used on this visit come last */

/* ---------- sound: made here, no files ---------- */
let AC = null;
const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; };
function tone(f, at, len, type, vol, to) { if (muted || !AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .2, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .03); }
function noise(at, len, f, vol) { if (muted || !AC) return; const n = AC.sampleRate * len | 0, b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = AC.createBufferSource(), q = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime + at; s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .7; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * .25); g.gain.linearRampToValueAtTime(.0001, t + len); s.connect(q).connect(g).connect(AC.destination); s.start(t); }
const sfx = {
  beep: () => tone(520, 0, .14, 'sine', .22), go: () => { for (let i = 0; i < 9; i++) tone(i % 2 ? 2350 : 2650, i * .045, .05, 'square', .06); }, tick: () => tone(950, 0, .05, 'square', .06),
  right: () => { [523, 659, 784].forEach((f, i) => tone(f, i * .08, .22, 'triangle', .25)); noise(.1, 1.3, 900, .12); }, wrong: () => tone(210, 0, .32, 'sawtooth', .12, 110),
  time: () => { tone(330, 0, .2, 'triangle', .2); tone(247, .2, .35, 'triangle', .2); }, win: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .14, i === 5 ? .7 : .2, 'triangle', .28)); noise(0, 3, 1000, .2); } };

/* ---------- text of a question: the same clean-up as the tests ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function text(t, stem) {
  if (window.AvantiMathFit) t = window.AvantiMathFit.prose(t, stem);
  return esc(t.replace(/\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]/g, m => m.replace(/\s*\n\s*/g, ' '))).replace(/[ \t]*\n[ \t]*(\\\[)/g, '$1').replace(/(\\\])[ \t]*\n[ \t]*/g, '$1').replace(/\*\*([^*\n]+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
}
function maths(n) {
  if (window.renderMathInElement) try { window.renderMathInElement(n, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, strict: 'ignore', trust: false }); } catch (e) { /* the TeX text stays readable */ }
}
const fitMaths = n => { if (window.AvantiMathFit) try { window.AvantiMathFit.fit(n); } catch (e) { /* only a polish */ } };

/* ---------- the match settings ---------- */
const theme = () => TEAMS.find(t => t.k === S.team);
function sides() {
  if (S.mode === 'solo') return { a: { name: 'You', kind: 'mix', col: '#2f6fed' }, b: { name: 'Computer', kind: 'bot', col: '#7a4fe0' } };
  const t = theme(), own = (n, x) => (S.team === 'own' && String(n || '').trim().slice(0, 16)) || x;
  return { a: { name: own(S.an, t.a[0]), kind: t.a[1], col: t.a[2] }, b: { name: own(S.bn, t.b[0]), kind: t.b[1], col: t.b[2] } };
}
const pool = () => DATA ? DATA.q.filter(q => (!S.exam || q[0] === S.exam) && (!S.ch || q[1] === S.ch)) : [];
function setup() {
  const root = d.getElementById('tugSetup'); if (!root) return;
  const start = h('button', { type: 'button', class: 'sb sb-gold gm-start', text: 'Start Game', disabled: true, onclick: () => play() }), note = h('p', { class: 'gm-note', role: 'status' }), names = h('div', { class: 'gm-names' }), chSel = h('select', { id: 'tugCh', onchange: () => { S.ch = chSel.value; paint(); } });
  const group = (label, key, opts, cls) => { const g = h('div', { class: 'gm-seg ' + (cls || ''), role: 'radiogroup', 'aria-label': label }, opts.map(o => h('button', { type: 'button', role: 'radio', 'data-v': String(o[0]), html: o[2] || null, text: o[2] ? null : o[1], onclick: () => { S[key] = o[0]; paint(); } }))); g._k = key; groups.push(g); return h('div', { class: 'gm-f' + (key === 'mode' || key === 'team' ? ' wide' : ''), 'data-f': key }, h('span', { class: 'gm-l', text: label }), g); };
  const groups = [], chip = t => '<i style="background:' + t.a[2] + '"></i>' + (t.k === 'own' ? 'Your own names' : t.a[0] + ' <em>vs</em> ' + t.b[0]) + '<i style="background:' + t.b[2] + '"></i>';
  root.textContent = '';
  root.append(
    group('Who is playing', 'mode', [['teams', '', '<b>Two teams</b><small>Same screen or smart board</small>'], ['solo', '', '<b>You vs Computer</b><small>Play alone and earn points</small>']], 'big'),
    group('Teams', 'team', TEAMS.map(t => [t.k, '', chip(t)]), 'chips'), names, group('Computer level', 'bot', Object.keys(BOT).map(k => [k, BOT[k][0]])),
    h('div', { class: 'gm-row' }, group('Questions from', 'exam', [['', 'All'], ['CBSE', 'CBSE'], ['ISC', 'ISC'], ['KCET', 'KCET'], ['NDA', 'NDA']]), h('div', { class: 'gm-f' }, h('label', { class: 'gm-l', for: 'tugCh', text: 'Chapter' }), chSel)),
    h('div', { class: 'gm-row' }, group('Number of questions', 'n', [[10, '10'], [15, '15'], [20, '20']]), group('Time for each question', 'sec', [[30, '30 s'], [60, '60 s'], [90, '90 s'], [0, 'No limit']]), group('Next question', 'next', [['auto', 'Automatic'], ['tap', 'When I tap Next']])),
    h('div', { class: 'gm-go' }, start, note));
  const field = (k, ph) => h('label', {}, h('span', { text: k === 'an' ? 'Left team' : 'Right team' }), h('input', { type: 'text', maxlength: 16, value: S[k] || '', placeholder: ph, oninput: e => { S[k] = e.target.value; keep(); } }));
  names.append(field('an', 'Team A'), field('bn', 'Team B'));
  const keep = () => { try { localStorage.setItem('avanti-tug', JSON.stringify(S)); } catch (e) { /* optional */ } };
  let was = '';
  function paint() {
    if (DATA) {
      const cnt = {}; DATA.q.forEach(q => { if (!S.exam || q[0] === S.exam) cnt[q[1]] = (cnt[q[1]] || 0) + 1; }); if (S.ch && (cnt[S.ch] || 0) < 10) S.ch = '';
      const o = Object.keys(DATA.ch).filter(c => cnt[c] >= 10); chSel.textContent = ''; chSel.append(h('option', { value: '', text: 'All chapters' }), ...o.map(c => h('option', { value: c, text: DATA.ch[c] + ' (' + cnt[c] + ')' }))); chSel.value = S.ch;
      const n = pool().length; start.disabled = false; note.textContent = n.toLocaleString('en-IN') + ' easy (Level 1) questions ready' + (n < S.n ? '. This match will have ' + n + ' questions.' : '.');
    }
    groups.forEach(g => g.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === String(S[g._k])))));
    root.querySelector('[data-f=team]').hidden = S.mode === 'solo'; names.hidden = S.mode === 'solo' || S.team !== 'own'; root.querySelector('[data-f=bot]').hidden = S.mode !== 'solo';
    const now = S.mode + S.team; if (prev && now !== was) prev.teams(sides()); was = now; keep();
  }
  paint(); note.textContent = 'Loading the questions…';
  const load = () => (window.AVANTI_OFFLINE ? Promise.resolve(window.AVANTI_OFFLINE.json) : fetch('/games/l1.json' + (V ? '?v=' + V : '')).then(r => { if (!r.ok) throw 0; return r.json(); })).then(v => { DATA = v; paint(); }).catch(() => { note.textContent = ''; note.append('The questions could not be loaded. ', h('button', { type: 'button', class: 'gm-link', text: 'Try again', onclick: load })); });
  load();
}

/* ---------- the match ---------- */
function deal() {
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const p = pool(), fresh = mix(p.filter(q => !seen.has(q[5]))), old = mix(p.filter(q => seen.has(q[5]))); return fresh.concat(old).slice(0, S.n + GOLD);
}
function play() {
  const T = sides(), solo = S.mode === 'solo', all = deal(), N = Math.min(S.n, all.length), lim = S.sec, log = [], st = { a: { ok: 0, run: 0, out: false, best: 0 }, b: { ok: 0, run: 0, out: false, best: 0 } };
  let i = -1, pos = 0, pts = 0, live = false, paused = false, over = false, left = lim, used = 0, next = 0, bot = null, raf = 0, last = 0, tickAt = 6, lock = null, wasFull = !!d.fullscreenElement, count = 0; ac();
  const root = h('div', { class: 'tgw' + (solo ? ' solo' : ''), id: 'tug', role: 'application', 'aria-label': 'Tug of War', style: '--ca:' + T.a.col + ';--cb:' + T.b.col });
  const ib = (n, label, fn) => h('button', { type: 'button', class: 'tg-ib', 'aria-label': label, title: label, html: svg(n), onclick: fn });
  const need = { a: h('small'), b: h('small') }, sc = { a: h('b', { text: '0' }), b: h('b', { text: '0' }) }, qn = h('span', { class: 'tg-qn' }), clock = h('span', { class: 'tg-clock', role: 'timer' }), ptsEl = h('span', { class: 'tg-pts' });
  const side = s => h('div', { class: 'tg-side ' + s }, h('div', { class: 'tg-nm' }, h('strong', { text: T[s].name }), need[s]), sc[s]);
  const sndB = ib(muted ? 'mute' : 'snd', 'Sound on or off', () => { muted = !muted; sndB.innerHTML = svg(muted ? 'mute' : 'snd'); }), pauB = ib('pause', 'Pause', () => pause());
  const stem = h('div', { class: 'tg-stem' }), opts = h('div', { class: 'tg-opts' }), card = h('div', { class: 'tg-card' }, stem, opts), foot = h('div', { class: 'tg-foot', role: 'status', 'aria-live': 'polite' }), cv = h('canvas', { class: 'tg-cv', 'aria-hidden': 'true' }), pads = h('div', { class: 'tg-pads' }), flash = h('div', { class: 'tg-flash', 'aria-hidden': 'true' }), low = h('div', { class: 'tg-low' }, cv, flash, pads), layer = h('div', { class: 'tg-layer', hidden: true });
  const up = h('div', { class: 'tg-up' }, h('div', { class: 'tg-hud' }, side('a'), h('div', { class: 'tg-mid' }, clock, qn, solo ? ptsEl : null), side('b')), card, foot);
  root.append(up, low, h('div', { class: 'tg-tools' }, pauB, sndB, ib('full', 'Full screen on or off', () => full(!d.fullscreenElement)), ib('close', 'Leave the game', () => pause(true))), layer);
  const padB = { a: [], b: [] };
  if (!solo) ['a', 'b'].forEach(s => pads.append(h('div', { class: 'tg-pad ' + s, role: 'group', 'aria-label': T[s].name + ' answer buttons' }, h('span', { class: 'tg-pn', text: T[s].name }), h('div', { class: 'tg-pb' }, [0, 1, 2, 3].map(k => {
    const b = h('button', { type: 'button', text: L[k], 'aria-label': T[s].name + ': ' + L[k], onpointerdown: e => { e.preventDefault(); answer(s, k); }, onclick: e => { if (!e.detail) answer(s, k); } }); padB[s].push(b); return b; })))));   /* pointerdown: both teams can press at the same moment; click without a pointer = keyboard */
  root.addEventListener('contextmenu', e => e.preventDefault());
  d.body.append(root); d.documentElement.classList.add('tg-open'); if (prev) prev.stop();
  const scene = new window.TugScene(cv, { a: T.a, b: T.b });
  const size = () => { scene.pad = root.classList.contains('ended') ? 0 : solo ? (innerWidth < 700 ? 56 : 0) : pads.offsetHeight; scene.size(); fit(); };

  /* full window */
  function full(on) { const e = d.documentElement; try { if (on) { if (d.fullscreenElement) return; const f = e.requestFullscreen || e.webkitRequestFullscreen; const p = f && f.call(e, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); } else if (d.exitFullscreen && d.fullscreenElement) d.exitFullscreen().catch(() => {}); } catch (x) { /* the game already fills the window */ } }
  full(true); if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { if (root.isConnected) lock = w; else w.release(); }).catch(() => {});   /* the board does not go to sleep */
  const onFull = () => { const f = !!d.fullscreenElement; if (wasFull && !f && !over && !paused) pause(); wasFull = f; }, onHide = () => { if (d.hidden && !over && !paused) pause(); }, onSize = () => { clearTimeout(onSize.t); onSize.t = setTimeout(size, 90); };
  const onKey = e => {
    if (e.target.closest && e.target.closest('.lm')) return; const k = e.key.toLowerCase();
    if (k === 'escape' || k === 'p') { if (over) return; e.preventDefault(); return paused ? resume() : pause(); } if (paused || over || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!live && next && (k === ' ' || k === 'enter')) { e.preventDefault(); return ask(); }
    const A = solo ? Math.max('1234'.indexOf(k), 'abcd'.indexOf(k)) : 'asdf'.indexOf(k), B = solo ? -1 : 'jkl;'.indexOf(k); if (A >= 0) answer('a', A); else if (B >= 0) answer('b', B);
  };
  d.addEventListener('fullscreenchange', onFull); d.addEventListener('visibilitychange', onHide); window.addEventListener('resize', onSize); d.addEventListener('keydown', onKey);
  function leave(again) { over = true; cancelAnimationFrame(raf); scene.stop(); clearInterval(count); d.removeEventListener('fullscreenchange', onFull); d.removeEventListener('visibilitychange', onHide); window.removeEventListener('resize', onSize); d.removeEventListener('keydown', onKey); if (lock) lock.release().catch(() => {}); if (again !== true) full(false); root.remove(); d.documentElement.classList.remove('tg-open'); if (prev) prev.start(); scores(); }

  /* the largest letters with which question and options fit into the upper half */
  function fit() {
    if (!stem.firstChild) return; const max = Math.min(up.clientWidth / 19, up.clientHeight / 8.2, 74), min = 15; let lo = min, hi = Math.max(min, max), ok = min;
    const test = f => { card.style.fontSize = f + 'px'; if (window.AvantiOpts) window.AvantiOpts.layout(opts); return card.scrollHeight <= card.clientHeight + 1 && ![...card.querySelectorAll('.katex-html, .katex-display')].some(x => x.getBoundingClientRect().right > x.closest('.tg-stem, .tg-opt').getBoundingClientRect().right + 1); };
    if (!test(hi)) { for (let n = 0; n < 7; n++) { const m = (lo + hi) / 2; if (test(m)) { ok = m; lo = m; } else hi = m; } if (!test(ok)) fitMaths(card); }
  }
  const draw = () => {
    ['a', 'b'].forEach(s => { sc[s].textContent = st[s].ok; const n = WIN - (s === 'a' ? -pos : pos); need[s].textContent = n <= 0 ? 'Won the rope' : n + (n > 1 ? ' pulls' : ' pull') + ' to win'; });
    qn.textContent = i < 0 ? '' : i >= N ? 'Golden question' : 'Question ' + (i + 1) + ' of ' + N; if (solo) ptsEl.textContent = pts + ' points';
  };
  const time = () => { const s = Math.ceil(left); clock.textContent = lim ? s : '∞'; clock.style.setProperty('--p', lim ? left / lim : 1); clock.classList.toggle('low', !!lim && left <= 5.5 && live); };
  const say = (t, cls) => { foot.textContent = ''; foot.className = 'tg-foot ' + (cls || ''); if (t) foot.append(h('span', { text: t })); };
  const boom = (t, s) => { flash.textContent = t; flash.className = 'tg-flash'; void flash.offsetWidth; flash.className = 'tg-flash on ' + s; };

  function ask() {
    if (over) return; next = 0; i++; const q = all[i]; seen.add(q[5]); st.a.out = st.b.out = false; left = lim; used = 0; tickAt = 6; opts.className = 'tg-opts'; card.scrollTop = 0;
    stem.innerHTML = text(q[2], true); opts.textContent = '';
    q[3].forEach((o, k) => { const x = h(solo ? 'button' : 'div', { class: 'tg-opt', type: solo ? 'button' : null, 'data-k': k, onclick: solo ? () => answer('a', k) : null }, h('i', { text: L[k] }), h('span', { html: text(o) })); opts.append(x); });
    maths(card); ['a', 'b'].forEach(s => padB[s].forEach(b => { b.disabled = false; b.className = ''; })); pads.querySelectorAll('.tg-pad').forEach(p => p.classList.remove('out')); say(i >= N ? 'Level match! The next correct answer wins.' : '', 'gold'); draw(); fit();
    if (d.fonts && d.fonts.status !== 'loaded') d.fonts.ready.then(() => { if (!over) fit(); });
    if (solo) { const b = BOT[S.bot], f = lim ? Math.min(1.25, lim / 60) : 1; bot = { at: (b[2] + Math.random() * (b[3] - b[2])) * f, ok: Math.random() < b[1] }; if (lim) bot.at = Math.min(bot.at, lim - 1.5); }
    live = true; time();
  }
  function answer(s, k) {
    if (!live || paused || over || st[s].out) return; const q = all[i], o = opts.children[k], good = k === q[4]; if (o.classList.contains('bad')) return;   /* already shown as wrong */
    if (padB[s][k]) padB[s][k].className = good ? 'ok' : 'bad';
    if (good) return done(s);
    st[s].out = true; st[s].run = 0; o.classList.add('bad'); if (solo && s === 'a') opts.classList.add('shut'); if (!solo) { padB[s].forEach(b => { b.disabled = true; }); pads.querySelector('.tg-pad.' + s).classList.add('out'); } sfx.wrong();
    const other = s === 'a' ? 'b' : 'a'; if (st[other].out) return done(null);
    say(T[s].name + (s === 'a' && solo ? ' are' : solo ? ' is' : ' are') + ' out for this question. ' + (solo && s === 'b' ? 'Your chance!' : T[other].name + ' can still answer.'), 'warn');
    if (solo && s === 'a') bot.at = Math.min(bot.at, used + 1.6);
  }
  /* the end of a question: s = the side that was right, null = nobody */
  function done(s) {
    live = false; const q = all[i]; opts.classList.add('shut'); opts.children[q[4]].classList.add('good'); let step = 0;
    if (s) {
      const me = st[s], ot = st[s === 'a' ? 'b' : 'a']; me.ok++; me.run++; ot.run = 0; step = me.run >= 3 ? 2 : 1; if (!me.best || used < me.best) me.best = used;
      pos = Math.max(-WIN, Math.min(WIN, pos + (s === 'a' ? -step : step))); scene.pull(s, step); if (solo && s === 'a') pts += 10 + (lim ? Math.ceil(10 * left / lim) : 0);
      if (solo && s === 'b') sfx.wrong(); else sfx.right(); boom(step > 1 ? 'POWER PULL!' : 'PULL!', s); say(step > 1 ? T[s].name + ': ' + me.run + ' in a row! A power pull of two steps.' : T[s].name + ' pulled the rope!', s);
    } else { st.a.run = st.b.run = 0; sfx.time(); say((st.a.out && st.b.out ? 'Both are out. ' : 'Time is up. ') + 'The correct answer is ' + L[q[4]] + '.', 'warn'); }
    ['a', 'b'].forEach(x => padB[x].forEach(b => { b.disabled = true; })); log.push({ q, s }); draw(); time();
    const lead = pos < 0 ? 'a' : pos > 0 ? 'b' : null, finish = Math.abs(pos) >= WIN || (i + 1 >= N && lead) || i + 1 >= all.length;
    if (finish) { next = 0; return setTimeout(() => end(lead || 'd'), 1900); }
    next = S.next === 'tap' ? Infinity : s ? 4.2 : 6.5; foot.append(h('button', { type: 'button', class: 'tg-next', text: 'Next question', onclick: () => { if (!live && !paused && !over && next) ask(); } }));
  }
  function loop(now) {
    raf = requestAnimationFrame(loop); const dt = Math.min(.25, (now - last) / 1000); last = now; if (paused || over) return;
    if (live) { used += dt; if (lim) { left = Math.max(0, left - dt); if (left <= tickAt - 1 && left > 0) { tickAt = Math.ceil(left); sfx.tick(); } time(); if (!left) return done(null); }
      if (bot && !st.b.out && used >= bot.at) { const q = all[i], bad = [0, 1, 2, 3].filter(k => k !== q[4] && !opts.children[k].classList.contains('bad')); answer('b', bot.ok ? q[4] : bad[Math.random() * bad.length | 0]); } }
    else if (next) { next -= dt; if (next <= 0) ask(); }
  }

  /* pause, countdown, result */
  function show(...x) { layer.textContent = ''; layer.append(h('div', { class: 'tg-box' }, ...x)); layer.hidden = false; const b = layer.querySelector('.sb'); if (b) b.focus(); }
  function pause(out) {
    if (over || count) { if (out && count) leave(); return; } paused = true; scene.stop(); layer.className = 'tg-layer';
    show(h('h2', { text: out ? 'Leave this match?' : 'Paused' }), h('p', { text: out ? 'The match is not finished, so it will not be saved.' : 'The clock has stopped. The question is hidden while you wait.' }), h('div', { class: 'tg-btns' }, h('button', { type: 'button', class: 'sb sb-gold sb-lg', text: 'Continue', onclick: resume }), h('button', { type: 'button', class: 'sb sb-line sb-lg', text: 'Leave the game', onclick: () => leave() })));
  }
  function resume() { paused = false; layer.hidden = true; last = performance.now(); scene.start(); full(true); }
  function countdown() {
    let n = 3; const big = h('div', { class: 'tg-3', text: '3' }); layer.className = 'tg-layer clear'; layer.textContent = ''; layer.append(big); layer.hidden = false; sfx.beep();
    count = setInterval(() => { n--; if (n > 0) { big.textContent = n; big.style.animation = 'none'; void big.offsetWidth; big.style.animation = ''; sfx.beep(); return; } if (n === 0) { big.textContent = 'PULL!'; sfx.go(); return; } clearInterval(count); count = 0; layer.hidden = true; last = performance.now(); raf = requestAnimationFrame(loop); ask(); }, 800);
  }
  function end(w) {
    if (over) return; over = true; cancelAnimationFrame(raf); if (w !== 'd') { scene.finish(w); if (!solo || w === 'a') sfx.win(); else sfx.time(); } else sfx.time(); foot.textContent = ''; root.classList.add('ended'); size();
    if (solo && w === 'a') pts += 25;
    const res = w === 'd' ? 'Draw' : solo ? (w === 'a' ? 'You won' : 'Computer won') : T[w].name + ' won', fast = s => st[s].best ? Math.max(1, Math.round(st[s].best)) + ' s' : '–', row = (t, a, b) => h('tr', {}, h('td', { text: a }), h('th', { scope: 'row', text: t }), h('td', { text: b }));
    const saved = save({ game: 'tug-of-war', mode: solo ? 'solo' : 'teams', points: solo ? pts : 0, won: solo ? (w === 'd' ? null : w === 'a') : null, detail: { a: T.a.name, b: T.b.name, sa: st.a.ok, sb: st.b.ok, n: log.length, result: res, level: solo ? S.bot : null, exam: S.exam || null, ch: S.ch || null } });
    const list = h('ol', { class: 'tg-rev' }, log.map(x => h('li', {}, h('div', { html: text(x.q[2], true) }), h('p', {}, h('b', { text: 'Answer ' + L[x.q[4]] + ': ' }), h('span', { html: text(x.q[3][x.q[4]]) })), h('p', { class: 'tg-src' }, h('span', { text: x.q[6] + ' · ' + (x.s ? 'Answered by ' + T[x.s].name : 'Nobody answered') }), h('a', { href: 'https://unkganit.com/q/' + x.q[5], target: '_blank', rel: 'noopener', text: 'Full solution →' })))));
    card.style.fontSize = ''; card.className = 'tg-end'; card.textContent = '';
    card.append(h('div', { class: 'tg-res' }, h('h2', { class: w, text: w === 'd' ? 'It is a draw!' : solo && w === 'b' ? 'The computer won this time' : (solo ? 'You win!' : T[w].name + ' win!') }), solo ? h('p', { class: 'tg-big', text: pts + ' points' }) : null,
      h('table', { class: 'tg-tb' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col', class: 'a', text: T.a.name }), h('td'), h('th', { scope: 'col', class: 'b', text: T.b.name }))), h('tbody', {}, row('Correct answers', st.a.ok, st.b.ok), row('Fastest answer', fast('a'), fast('b')))), saved,
      h('div', { class: 'tg-btns' }, h('button', { type: 'button', class: 'sb sb-gold sb-lg', text: 'Play again', onclick: () => { leave(true); play(); } }), h('button', { type: 'button', class: 'sb sb-line sb-lg', text: 'Change teams or questions', onclick: () => { leave(); d.getElementById('setup').scrollIntoView(); } }))),
      h('h3', { text: 'Questions of this match' }), list); maths(list); fitMaths(list); card.scrollTop = 0;
  }
  draw(); clock.textContent = lim || '∞'; scene.start(); size(); requestAnimationFrame(size); countdown();
}

function init() {
  const c = d.getElementById('tugPreview'); if (c) { prev = new window.TugScene(c, sides()); prev.plain = true; prev.start(); const on = window.ResizeObserver && new ResizeObserver(() => prev.size()); if (on) on.observe(c); if (window.IntersectionObserver) new IntersectionObserver(e => { if (e[0].isIntersecting && !d.documentElement.classList.contains('tg-open')) prev.start(); else prev.stop(); }).observe(c); }
  setup();
}
if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
