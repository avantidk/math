/* Relay Race (/games/relay-race): 4 x 100 m for four houses on one screen (classroom smart board), or one player against three computer houses.
   Rules (owner's order, 28 Dec 2026): in every round each house gets ONE question of its own, in the order of the houses (Blue, Green, Red, Yellow); then all four run and
   the baton goes to the next runner: 4 rounds x 4 houses = 16 questions. The lead a house wins is inversely proportional to the time of its answer: GAIN / seconds metres
   (half the time = double the lead); a wrong or late answer wins nothing. The largest total wins. Questions: games/l1.json. Picture: relay-scene.js. Saving: games.js. */
(function () {
'use strict';
const d = document, { h, save, scores } = window.AvantiGames, { DRESS, dark, svg, snd, ac, tone, noise, text, maths, fitMaths, seen, deal } = window.AvantiKit, L = 'ABCD', V = (/[?&]v=(\w+)/.exec(d.currentScript.src) || [])[1] || '';
const GAIN = 60, MOST = 20, LEGS = 4, PLACE = ['', '1st', '2nd', '3rd', '4th'];
const HOUSE = [['Blue House', '#2563eb'], ['Green House', '#0c9a48'], ['Red House', '#d9202c'], ['Yellow House', '#f7c600']], JNV = ['Aravali House', 'Nilgiri House', 'Shivalik House', 'Udaigiri House'];
/* the computer houses: how often they are right, and after how many seconds they answer */
const BOT = { easy: ['Easy', .5, 20, 45], medium: ['Medium', .7, 12, 32], hard: ['Hard', .88, 7, 20] };
const S = { mode: 'teams', names: ['', '', '', ''], cols: HOUSE.map(x => x[1]), bot: 'medium', exam: '', ch: '', sec: 60, next: 'auto' };
try { Object.assign(S, JSON.parse(localStorage.getItem('avanti-relay') || '{}')); } catch (e) { /* first visit */ }
if (!Array.isArray(S.names) || S.names.length !== 4) S.names = ['', '', '', '']; if (!Array.isArray(S.cols) || new Set(S.cols).size !== 4 || !S.cols.every(c => DRESS.some(q => q[1] === c))) S.cols = HOUSE.map(x => x[1]); if (!BOT[S.bot]) S.bot = 'medium';
let DATA = null, prev = null;
const colName = c => (DRESS.find(q => q[1] === c) || [''])[0], auto = i => colName(S.cols[i]) + ' House';
const houses = () => S.cols.map((c, i) => ({ col: c, name: S.mode === 'solo' ? (i ? auto(i) : 'You') : (String(S.names[i] || '').trim().slice(0, 18) || auto(i)) }));
const m1 = v => v.toFixed(1) + ' m', gain = t => Math.min(MOST, Math.round(GAIN / Math.max(t, .1) * 10) / 10);

const sfx = {
  beep: () => tone(520, 0, .14, 'sine', .22), gun: () => { noise(0, .22, 1400, .7); noise(.02, .5, 500, .35); }, tick: () => tone(950, 0, .05, 'square', .06), wrong: () => tone(210, 0, .32, 'sawtooth', .12, 110),
  right: () => [523, 659, 784].forEach((f, i) => tone(f, i * .08, .22, 'triangle', .25)), baton: () => { tone(880, 0, .09, 'triangle', .25); tone(1320, .07, .14, 'triangle', .22); }, crowd: s => { noise(0, s, 850, .13); noise(.3, s * .8, 1300, .08); },
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .15, .28, 'triangle', .26)), turn: () => { tone(660, 0, .1, 'sine', .16); tone(990, .1, .16, 'sine', .16); } };

/* ---------- the settings ---------- */
const pool = () => DATA ? DATA.q.filter(q => (!S.exam || q[0] === S.exam) && (!S.ch || q[1] === S.ch)) : [], need = () => S.mode === 'solo' ? 8 : 16;
function setup() {
  const root = d.getElementById('rlSetup'); if (!root) return;
  const start = h('button', { type: 'button', class: 'sb sb-gold gm-start', text: 'Start Game', disabled: true, onclick: () => play() }), note = h('p', { class: 'gm-note', role: 'status' }), chSel = h('select', { id: 'rlCh', onchange: () => { S.ch = chSel.value; paint(); } }), groups = [];
  const group = (label, key, opts, cls) => { const g = h('div', { class: 'gm-seg ' + (cls || ''), role: 'radiogroup', 'aria-label': label }, opts.map(o => h('button', { type: 'button', role: 'radio', 'data-v': String(o[0]), html: o[2] || null, text: o[2] ? null : o[1], onclick: () => { S[key] = o[0]; paint(); } }))); g._k = key; groups.push(g); return h('div', { class: 'gm-f' + (key === 'mode' ? ' wide' : ''), 'data-f': key }, h('span', { class: 'gm-l', text: label }), g); };
  const box = S.cols.map((c, i) => {
    const nm = h('b'), inp = h('input', { type: 'text', maxlength: 18, value: S.names[i] || '', 'aria-label': 'Name of house ' + (i + 1), oninput: e => { S.names[i] = e.target.value; paint(); } }), cap = h('span', { class: 'gm-cap' });
    const row = h('div', { class: 'gm-dress', role: 'radiogroup' }, DRESS.map(q => h('button', { type: 'button', role: 'radio', 'aria-label': q[0], title: q[0], 'data-c': q[1], html: '<i style="background:' + q[1] + '"></i>', onclick: () => { const o = S.cols.indexOf(q[1]); if (o >= 0) S.cols[o] = S.cols[i]; S.cols[i] = q[1]; paint(); } })));   /* two houses never have the same colour */
    return { nm, inp, cap, row, box: h('div', { class: 'gm-kit' }, h('div', { class: 'gm-kt' }, nm, h('small', { text: ['1st', '2nd', '3rd', '4th'][i] + ' to answer' })), inp, cap, row) };
  });
  const fillNames = l => { l.forEach((n, i) => { S.names[i] = n; box[i].inp.value = n; }); S.cols = HOUSE.map(x => x[1]); paint(); };
  root.textContent = ''; root.append(
    group('Who is playing', 'mode', [['teams', '', '<b>Four houses</b><small>Same screen or smart board</small>'], ['solo', '', '<b>You vs Computer</b><small>Three computer houses</small>']], 'big'),
    h('div', { class: 'gm-f', 'data-f': 'names' }, h('span', { class: 'gm-l', text: 'Names of the houses' }), h('div', { class: 'gm-seg' }, h('button', { type: 'button', text: 'Colour names', onclick: () => fillNames(['', '', '', '']) }), h('button', { type: 'button', text: 'JNV houses (Aravali, Nilgiri, Shivalik, Udaigiri)', onclick: () => fillNames(JNV) }))),
    h('div', { class: 'gm-kits' }, box.map(b => b.box)), group('Computer level', 'bot', Object.keys(BOT).map(k => [k, BOT[k][0]])),
    h('div', { class: 'gm-row' }, group('Questions from', 'exam', [['', 'All'], ['CBSE', 'CBSE'], ['ISC', 'ISC'], ['KCET', 'KCET'], ['NDA', 'NDA']]), h('div', { class: 'gm-f' }, h('label', { class: 'gm-l', for: 'rlCh', text: 'Chapter' }), chSel)),
    h('div', { class: 'gm-row' }, group('Time for each question', 'sec', [[30, '30 s'], [60, '60 s'], [90, '90 s'], [0, 'No limit']]), group('Next house', 'next', [['auto', 'Automatic'], ['tap', 'When I tap Next']])),
    h('div', { class: 'gm-go' }, start, note));
  const keep = () => { try { localStorage.setItem('avanti-relay', JSON.stringify(S)); } catch (e) { /* optional */ } }; let was = '';
  function paint() {
    if (DATA) {
      const cnt = {}; DATA.q.forEach(q => { if (!S.exam || q[0] === S.exam) cnt[q[1]] = (cnt[q[1]] || 0) + 1; }); if (S.ch && (cnt[S.ch] || 0) < 16) S.ch = '';
      const o = Object.keys(DATA.ch).filter(c => cnt[c] >= 16); chSel.textContent = ''; chSel.append(h('option', { value: '', text: 'All chapters' }), ...o.map(c => h('option', { value: c, text: DATA.ch[c] + ' (' + cnt[c] + ')' }))); chSel.value = S.ch;
      start.disabled = false; note.textContent = need() + ' questions in this race, chosen from ' + pool().length.toLocaleString('en-IN') + ' easy (Level 1) questions.';
    }
    groups.forEach(g => g.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === String(S[g._k])))));
    const T = houses(), solo = S.mode === 'solo'; root.querySelector('[data-f=bot]').hidden = !solo; root.querySelector('[data-f=names]').hidden = solo;
    box.forEach((b, i) => { b.box.hidden = solo && i > 0; b.nm.textContent = T[i].name; b.inp.hidden = solo; b.inp.placeholder = auto(i); b.box.querySelector('small').hidden = solo; b.box.style.setProperty('--c', S.cols[i]); b.cap.textContent = 'Shirt colour: ' + colName(S.cols[i]); b.row.setAttribute('aria-label', 'Shirt colour of ' + T[i].name); [...b.row.children].forEach(q => q.setAttribute('aria-checked', String(q.dataset.c === S.cols[i]))); });
    const now = JSON.stringify(T); if (prev && now !== was) { prev.houses(T); prev.lead = [2, 0, 7, 4]; } was = now; keep();
  }
  paint(); note.textContent = 'Loading the questions…';
  const load = () => (window.AVANTI_OFFLINE ? Promise.resolve(window.AVANTI_OFFLINE.json) : fetch('/games/l1.json' + (V ? '?v=' + V : '')).then(r => { if (!r.ok) throw 0; return r.json(); })).then(v => { DATA = v; paint(); }).catch(() => { note.textContent = ''; note.append('The questions could not be loaded. ', h('button', { type: 'button', class: 'gm-link', text: 'Try again', onclick: load })); });
  load();
}

/* ---------- the race ---------- */
function play() {
  const T = houses(), solo = S.mode === 'solo', order = solo ? [0, 0] : [0, 1, 2, 3], per = order.length, all = deal(pool(), per * LEGS), lim = S.sec, log = [], sum = [0, 0, 0, 0], ok = [0, 0, 0, 0], best = [0, 0, 0, 0];
  let i = -1, live = false, paused = false, over = false, left = lim, used = 0, next = 0, hold = 0, raf = 0, last = 0, tickAt = 6, lock = null, wasFull = !!d.fullscreenElement, count = 0, running = false; ac();
  const css = c => '--c:' + c + ';--i:' + (dark(c) ? '#fff' : '#1b2033'), root = h('div', { class: 'tgw rl q', id: 'relay', role: 'application', 'aria-label': 'Relay Race' });
  const ib = (n, label, fn) => h('button', { type: 'button', class: 'tg-ib', 'aria-label': label, title: label, html: svg(n), onclick: fn }), sndB = ib(snd.muted ? 'mute' : 'snd', 'Sound on or off', () => { snd.muted = !snd.muted; sndB.innerHTML = svg(snd.muted ? 'mute' : 'snd'); });
  const tile = T.map(t => { const m = h('b', { text: '0.0 m' }), p = h('small'), add = h('i'); return { m, p, add, box: h('div', { class: 'rl-h', style: css(t.col) }, h('strong', { text: t.name }), m, p, add) }; });
  const cv = h('canvas', { class: 'tg-cv', 'aria-hidden': 'true' }), flash = h('div', { class: 'tg-flash', 'aria-hidden': 'true' }), low = h('div', { class: 'rl-view' }, cv, flash, h('div', { class: 'tg-tools' }, ib('pause', 'Pause', () => pause()), sndB, ib('full', 'Full screen on or off', () => full(!d.fullscreenElement)), ib('close', 'Leave the game', () => pause(true))));
  const who = h('strong'), qn = h('span'), clock = h('span', { class: 'tg-clock', role: 'timer' }), worth = h('span', { class: 'rl-w' }), bar = h('div', { class: 'rl-bar' }, clock, h('div', { class: 'rl-who' }, who, qn), worth);
  const stem = h('div', { class: 'tg-stem' }), opts = h('div', { class: 'tg-opts' }), card = h('div', { class: 'tg-card' }, stem, opts), foot = h('div', { class: 'tg-foot', role: 'status', 'aria-live': 'polite' }), up = h('div', { class: 'tg-up' }, bar, card, foot), layer = h('div', { class: 'tg-layer', hidden: true });
  root.append(up, h('div', { class: 'rl-hud' }, tile.map(t => t.box)), low, layer);   /* the question above, the race below (owner's order) */ root.addEventListener('contextmenu', e => e.preventDefault());
  d.body.append(root); d.documentElement.classList.add('tg-open'); if (prev) prev.stop();
  const scene = new window.RelayScene(cv, T); scene.onbaton = () => sfx.baton(); scene.online = (k, p) => { if (p === 1) { sfx.win(); boom(T[k].name + (T[k].name === 'You' ? ' win!' : ' wins!'), T[k].col); } };
  const size = () => { scene.size(); if (!over) fit(); };

  function full(on) { const e = d.documentElement; try { if (on) { if (d.fullscreenElement) return; const f = e.requestFullscreen || e.webkitRequestFullscreen; const p = f && f.call(e, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); } else if (d.exitFullscreen && d.fullscreenElement) d.exitFullscreen().catch(() => {}); } catch (x) { /* the game already fills the window */ } }
  full(true); if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { if (root.isConnected) lock = w; else w.release(); }).catch(() => {});
  const onFull = () => { const f = !!d.fullscreenElement; if (wasFull && !f && !over && !paused) pause(); wasFull = f; }, onHide = () => { if (d.hidden && !over && !paused) pause(); }, onSize = () => { clearTimeout(onSize.t); onSize.t = setTimeout(size, 90); };
  const onKey = e => {
    if (e.target.closest && e.target.closest('.lm')) return; const k = e.key.toLowerCase(); if (k === 'escape' || k === 'p') { if (over) return; e.preventDefault(); return paused ? resume() : pause(); } if (paused || over || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!live && next && (k === ' ' || k === 'enter')) { e.preventDefault(); return go(); } const n = Math.max('1234'.indexOf(k), 'abcd'.indexOf(k)); if (n >= 0) answer(n);
  };
  d.addEventListener('fullscreenchange', onFull); d.addEventListener('visibilitychange', onHide); window.addEventListener('resize', onSize); d.addEventListener('keydown', onKey);
  function leave(again) { over = true; cancelAnimationFrame(raf); scene.stop(); clearInterval(count); clearTimeout(onSize.t); d.removeEventListener('fullscreenchange', onFull); d.removeEventListener('visibilitychange', onHide); window.removeEventListener('resize', onSize); d.removeEventListener('keydown', onKey); if (lock) lock.release().catch(() => {}); if (again !== true) full(false); root.remove(); d.documentElement.classList.remove('tg-open'); if (prev) prev.start(); scores(); }

  /* the largest letters with which question and options fit */
  function fit() {
    if (!stem.firstChild || !card.clientHeight || running) return; const max = Math.min(up.clientWidth / 22, up.clientHeight / 7.4, 72), min = window.innerHeight < 480 || window.innerWidth < 480 ? 13 : 15; let lo = min, hi = Math.max(min, max), good = min;
    const test = f => { card.style.fontSize = f + 'px'; if (window.AvantiOpts) window.AvantiOpts.layout(opts); return card.scrollHeight <= card.clientHeight + 1 && ![...card.querySelectorAll('.katex-html, .katex-display')].some(x => x.getBoundingClientRect().right > x.closest('.tg-stem, .tg-opt').getBoundingClientRect().right + 1); };
    if (!test(hi)) { for (let n = 0; n < 7; n++) { const m = (lo + hi) / 2; if (test(m)) { good = m; lo = m; } else hi = m; } if (!test(good)) { fitMaths(card); if (card.scrollHeight > card.clientHeight + 1 && !root.classList.contains('tall')) { root.classList.add('tall'); scene.size(); fit(); } } }   /* a very long question gets more room */
  }
  const ranks = () => sum.map(v => 1 + sum.filter(x => x > v + 1e-6).length);
  const draw = () => { const r = ranks(), any = sum.some(v => v); tile.forEach((t, k) => { t.m.textContent = m1(sum[k]); t.p.textContent = any ? PLACE[r[k]] : ''; t.box.classList.toggle('lead', any && r[k] === 1); }); };
  let drawn = 0; const time = () => { const n = performance.now(); if (live && n - drawn < 95 && left) return; drawn = n;   /* ten times a second is enough */ clock.textContent = lim ? Math.ceil(left) : '∞'; clock.style.setProperty('--p', (lim ? left / lim : 1).toFixed(3)); clock.classList.toggle('low', !!lim && left <= 5.5 && live); if (live) worth.textContent = '+' + m1(gain(used)); };
  const say = (t, cls) => { foot.textContent = ''; foot.className = 'tg-foot ' + (cls || ''); if (t) foot.append(h('span', { text: t })); };
  const boom = (t, col) => { flash.textContent = t; flash.style.color = col ? 'color-mix(in srgb,' + col + ' 45%,#fff)' : ''; flash.className = 'tg-flash'; void flash.offsetWidth; flash.className = 'tg-flash on'; };
  const view = c => { root.classList.remove('q', 'run', 'ended', 'tall'); root.classList.add(c); scene.near = c !== 'run'; size(); };
  const leg = () => Math.floor(i / per), hs = () => order[i % per];

  /* the next question: first the name of the house, so that its team is ready; then the question and the clock */
  function ask() {
    if (over) return; next = 0; i++; const k = hs(), q = all[i]; seen.add(q[5]); left = lim; used = 0; tickAt = 6; running = false; stem.textContent = ''; opts.textContent = ''; root.style.cssText = css(T[k].col); view('q');   /* emptied first: the room of the last question must not be kept for this one */ tile.forEach((t, n) => t.box.classList.toggle('now', n === k)); if (i % per === 0) tile.forEach(t => { t.add.textContent = ''; t.add.className = ''; });
    who.textContent = T[k].name; qn.textContent = 'Runner ' + (leg() + 1) + ' of 4 · Question ' + (i + 1) + ' of ' + all.length; worth.textContent = ''; opts.className = 'tg-opts'; say(''); live = false; time(); scene.turn(k); draw(); sfx.turn();
    card.classList.add('wait'); stem.append(h('div', { class: 'rl-ready' }, h('b', { text: T[k].name }), h('span', { text: solo ? 'Get ready!' : 'It is your turn. Get ready!' }))); hold = solo ? 1.1 : 1.9;
  }
  function show_() {
    const q = all[i]; card.classList.remove('wait'); card.scrollTop = 0; stem.innerHTML = text(q[2], true);
    q[3].forEach((o, n) => opts.append(h('button', { class: 'tg-opt', type: 'button', 'data-k': n, onclick: () => answer(n) }, h('i', { text: L[n] }), h('span', { html: text(o) })))); maths(card); fit(); if (d.fonts && d.fonts.status !== 'loaded') d.fonts.ready.then(() => { if (!over) fit(); }); live = true; drawn = 0; time();
  }
  function answer(n) { if (!live || paused || over) return; done(n); }
  function done(n) {   /* n = the chosen option, null = time is up */
    live = false; const q = all[i], k = hs(), good = n === q[4], g = good ? gain(used) : 0, t = Math.max(.1, used); opts.classList.add('shut'); opts.children[q[4]].classList.add('good'); if (n !== null && !good) opts.children[n].classList.add('bad'); log.push({ q, k, n, g, t });
    won[k] += g; const a = tile[k].add; if (good) { ok[k]++; if (!best[k] || t < best[k]) best[k] = t; sfx.right(); a.textContent = '+' + m1(won[k]); a.className = 'on'; say(T[k].name + ': correct in ' + t.toFixed(1) + ' seconds, ' + m1(g) + ' ahead!', 'ok'); worth.textContent = '+' + m1(g); }
    else { (n === null ? () => { tone(330, 0, .2, 'square', .1); tone(247, .2, .3, 'square', .1); } : sfx.wrong)(); if (!won[k]) { a.textContent = '+0 m'; a.className = 'on no'; } say((n === null ? 'Time is up. ' : 'Not correct. ') + 'The answer is ' + L[q[4]] + '. No lead this time.', 'warn'); worth.textContent = '+0 m'; }
    time(); const race = i % per === per - 1; next = S.next === 'tap' ? Infinity : good ? 2.6 : 5; foot.append(h('button', { type: 'button', class: 'tg-next', text: race ? 'Start the run' : solo ? 'Next question' : 'Next: ' + T[order[i % per + 1]].name, onclick: () => { if (!live && !paused && !over && next) go(); } }));
  }
  let won = [0, 0, 0, 0];
  const go = () => { next = 0; if (after) { after = false; return ask(); } if (i % per === per - 1) race(); else ask(); };
  /* all four run; the baton changes hands, after the last round they cross the line */
  function race() {
    if (solo) { const b = BOT[S.bot]; for (let k = 1; k < 4; k++) for (let n = 0; n < per; n++) if (Math.random() < b[1]) { const t = b[2] + Math.random() * (b[3] - b[2]); if (!lim || t < lim) { won[k] += gain(t); ok[k]++; if (!best[k] || t < best[k]) best[k] = t; } } }
    won.forEach((g, k) => { sum[k] = Math.round((sum[k] + g) * 10) / 10; const a = tile[k].add; a.textContent = '+' + m1(g); a.className = g ? 'on' : 'on no'; }); say(''); won = [0, 0, 0, 0]; const fin = leg() === LEGS - 1; running = true; tile.forEach(t => t.box.classList.remove('now')); view('run'); draw(); sfx.gun(); sfx.crowd(6); boom(fin ? 'LAST RUN!' : 'RUN!');
    if (fin) scene.rank = ranks(); scene.sprint(sum, fin, () => { if (over) return; if (fin) end(); else { boom('Runner ' + (leg() + 2) + ' has the baton!'); hold = -1; next = 1.5; after = true; } });
  }
  let after = false;
  function loop(now) {
    raf = requestAnimationFrame(loop); const dt = Math.min(.25, (now - last) / 1000); last = now; if (paused || over) return;
    if (hold > 0) { hold -= dt; if (hold <= 0) show_(); return; }
    if (live) { used += dt; if (lim) { left = Math.max(0, left - dt); if (left <= tickAt - 1 && left > 0) { tickAt = Math.ceil(left); sfx.tick(); } } time(); if (lim && !left) done(null); }
    else if (next) { next -= dt; if (next <= 0) go(); }
  }

  /* pause, countdown, result */
  function show(...x) { layer.textContent = ''; layer.append(h('div', { class: 'tg-box' }, ...x)); layer.hidden = false; const b = layer.querySelector('.sb'); if (b) b.focus(); }
  const big = (t, fn, line) => h('button', { type: 'button', class: 'sb sb-lg ' + (line ? 'sb-line' : 'sb-gold'), text: t, onclick: fn });
  function pause(out) { if (over || count) { if (out) leave(); return; } paused = true; scene.stop(); layer.className = 'tg-layer'; show(h('h2', { text: out ? 'Leave this race?' : 'Paused' }), h('p', { text: out ? 'The race is not finished, so it will not be saved.' : 'The clock has stopped. The question is hidden while you wait.' }), h('div', { class: 'tg-btns' }, big('Continue', resume), big('Leave the game', () => leave(), true))); }
  function resume() { paused = false; layer.hidden = true; last = performance.now(); scene.start(); full(true); }
  function countdown() {
    let n = 0; const W = ['On your marks', 'Get set', 'GO!'], e = h('div', { class: 'tg-3 rl-3', text: W[0] }); layer.className = 'tg-layer clear'; layer.textContent = ''; layer.append(e); layer.hidden = false; sfx.beep();
    count = setInterval(() => { n++; if (n < 3) { e.textContent = W[n]; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; if (n === 2) { sfx.gun(); sfx.crowd(2); } else sfx.beep(); return; } clearInterval(count); count = 0; layer.hidden = true; last = performance.now(); raf = requestAnimationFrame(loop); ask(); }, 900);
  }
  function end() {
    if (over) return; over = true; cancelAnimationFrame(raf); const r = ranks(), top = r.map((x, k) => k).filter(k => r[k] === 1), by = [0, 1, 2, 3].sort((a, b) => sum[b] - sum[a]), title = !sum[by[0]] ? 'Nobody won a lead' : top.length > 1 ? 'It is a tie: ' + top.map(k => T[k].name).join(' and ') : T[top[0]].name + (T[top[0]].name === 'You' ? ' win the race!' : solo ? ' won this time' : ' wins the race!');
    const pts = solo ? Math.round(sum[0] * 2) + [0, 50, 25, 10, 0][r[0]] : 0, saved = save({ game: 'relay-race', mode: solo ? 'solo' : 'teams', points: pts, won: solo ? r[0] === 1 : null, detail: { a: T[by[0]].name, b: T[by[1]].name, sa: m1(sum[by[0]]), sb: m1(sum[by[1]]), n: log.length, result: solo ? 'You: ' + PLACE[r[0]] : title.replace(' the race!', ''), level: solo ? S.bot : null, exam: S.exam || null, ch: S.ch || null } });
    const list = h('ol', { class: 'tg-rev' }, log.map(x => h('li', {}, h('div', { html: text(x.q[2], true) }), h('p', {}, h('b', { text: 'Answer ' + L[x.q[4]] + ': ' }), h('span', { html: text(x.q[3][x.q[4]]) })), h('p', { class: 'tg-src' }, h('span', { text: x.q[6] + ' · ' + T[x.k].name + ': ' + (x.g ? 'correct in ' + x.t.toFixed(1) + ' s, +' + m1(x.g) : x.n === null ? 'time was up' : 'chose ' + L[x.n]) }), h('a', { href: 'https://unkganit.com/q/' + x.q[5], target: '_blank', rel: 'noopener', text: 'Full solution →' })))));
    foot.textContent = ''; bar.hidden = true; card.style.fontSize = ''; card.className = 'tg-end'; card.textContent = '';
    card.append(h('div', { class: 'tg-res' }, h('h2', { text: title }), solo ? h('p', { class: 'tg-big', text: pts + ' points' }) : null,
      h('table', { class: 'tg-tb rl-tb' }, h('thead', {}, h('tr', {}, ['Place', 'House', 'Lead won', 'Correct', 'Fastest'].map(t => h('th', { scope: 'col', text: t })))), h('tbody', {}, by.map(k => h('tr', {}, h('td', { text: PLACE[r[k]] }), h('th', { scope: 'row' }, h('i', { style: 'background:' + T[k].col }), T[k].name), h('td', { text: m1(sum[k]) }), h('td', { text: ok[k] + ' of ' + per * LEGS / (solo ? 1 : 4) }), h('td', { text: best[k] ? best[k].toFixed(1) + ' s' : '–' }))))), saved,
      h('div', { class: 'tg-btns' }, big('Race again', () => { leave(true); play(); }), big('Change houses or questions', () => { leave(); d.getElementById('setup').scrollIntoView(); }, true))), h('h3', { text: 'Questions of this race' }), list);
    flash.className = 'tg-flash'; view('ended'); maths(list); fitMaths(list); card.scrollTop = 0;
  }
  draw(); view('run'); scene.start(); requestAnimationFrame(size); countdown();
}

function init() {
  const c = d.getElementById('rlPreview'); if (c) { prev = new window.RelayScene(c, houses()); prev.plain = true; prev.near = false; prev.lead = [2, 0, 7, 4]; prev.start(); const on = window.ResizeObserver && new ResizeObserver(() => prev.size()); if (on) on.observe(c); if (window.IntersectionObserver) new IntersectionObserver(e => { if (e[0].isIntersecting && !d.documentElement.classList.contains('tg-open')) prev.start(); else prev.stop(); }).observe(c); }
  setup();
}
if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
