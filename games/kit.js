/* Games: what the scripts of all games share: team themes, icons, sounds made in the browser, the text of a question, dealing the questions, and the pictures
   (sheets of rendered people whose grey shirts are dyed in the team colour). Loaded before the scene and the game. */
(function () {
'use strict';
const V = (/[?&]v=(\w+)/.exec((document.currentScript || {}).src) || [])[1] || '';
/* the teams (owner's order, 28 Dec 2026): only Boys vs Girls and the players' own teams; the shirt colour of each team is free, the trousers are always white.
   Red, yellow, green and blue must always be offered (the four houses of a school) */
const DRESS = [['Red', '#d9202c'], ['Yellow', '#f7c600'], ['Green', '#0c9a48'], ['Blue', '#2563eb'], ['Black', '#2f3542'], ['Orange', '#ee7412'], ['Purple', '#6a45d6'], ['Pink', '#e0407b']];
const TEAMS = [{ k: 'bg', a: ['Boys', 'boys', '#2563eb'], b: ['Girls', 'girls', '#e0407b'] }, { k: 'own', a: ['Team A', 'mix', '#d9202c'], b: ['Team B', 'mix', '#2563eb'] }];
/* the colours of the match as CSS variables: --c = shirt, --i = letters on it (dark on yellow), --t = the colour as text on white */
const skin = T => ['a', 'b'].map(s => { const c = T[s].col, y = c === '#f7c600'; return '--c' + s + ':' + c + ';--i' + s + ':' + (y ? '#1b2033' : '#fff') + ';--t' + s + ':' + (y ? '#7d5c00' : mixc(c, '#000000', .2)); }).join(';');
/* who plays and in which colour, from the settings S (mode, team, an, bn = own names, ca, cb = chosen colours) */
function sides(S) {
  const t = TEAMS.find(x => x.k === S.team) || TEAMS[0], col = (v, x) => DRESS.some(c => c[1] === v) ? v : x, own = (n, x) => (S.team === 'own' && String(n || '').trim().slice(0, 16)) || x;
  if (S.mode === 'solo') { const c = col(S.ca, '#2563eb'); return { a: { name: 'You', kind: 'mix', col: c }, b: { name: 'Computer', kind: 'bot', col: c === '#6a45d6' ? '#2f3542' : '#6a45d6' } }; }
  const ca = col(S.ca, t.a[2]); let cb = col(S.cb, t.b[2]); if (cb === ca) cb = ca === t.b[2] ? t.a[2] : t.b[2];   /* a colour chosen for the game alone may be the other team's */
  return { a: { name: own(S.an, t.a[0]), kind: t.a[1], col: ca }, b: { name: own(S.bn, t.b[0]), kind: t.b[1], col: cb } };
}
/* the two boxes under "Teams": name (own teams) and shirt colour; where = what stands above each box. Returns the node and paint() */
function kits(S, where, changed) {
  const h = window.AvantiGames.h, one = s => {
    const key = s + 'n', nm = h('b'), at = h('small', { text: where[s] }), inp = h('input', { type: 'text', maxlength: 16, value: S[key] || '', placeholder: s === 'a' ? 'Team A' : 'Team B', 'aria-label': 'Name of the team: ' + where[s], oninput: e => { S[key] = e.target.value; changed(); } }), cap = h('span', { class: 'gm-cap' });
    const row = h('div', { class: 'gm-dress', role: 'radiogroup' }, DRESS.map(c => h('button', { type: 'button', role: 'radio', 'aria-label': c[0], title: c[0], 'data-c': c[1], html: '<i style="background:' + c[1] + '"></i>', onclick: () => {
      const T = sides(S), o = s === 'a' ? 'b' : 'a'; if (S.mode !== 'solo') { if (T[o].col === c[1]) S['c' + o] = T[s].col; else S['c' + o] = T[o].col; } S['c' + s] = c[1]; changed(); } })));   /* never the same colour twice: the other team takes the old one */
    return { s, nm, at, inp, cap, row, box: h('div', { class: 'gm-kit' }, h('div', { class: 'gm-kt' }, nm, at), inp, cap, row) };
  }, a = one('a'), b = one('b');
  return { node: h('div', { class: 'gm-kits' }, a.box, b.box), paint() {
    const T = sides(S), solo = S.mode === 'solo', own = !solo && S.team === 'own'; b.box.hidden = solo;
    [a, b].forEach(x => { const t = T[x.s], c = DRESS.find(q => q[1] === t.col); x.nm.textContent = t.name; x.at.hidden = solo; x.inp.hidden = !own; x.box.style.setProperty('--c', t.col); x.cap.textContent = 'Shirt colour: ' + (c ? c[0] : ''); x.row.setAttribute('aria-label', 'Shirt colour of ' + t.name);
      [...x.row.children].forEach(q => q.setAttribute('aria-checked', String(q.dataset.c === t.col))); });
  } };
}
/* the chapters (owner's order, 28 Dec 2026): All, Class 11, Class 12, or any chapters together. S.ch = the codes chosen, [] = all chapters. Used by every game:
   inCh(S, code), and chapters(S, changed, min) = the two fields of the settings with paint(DATA): true when the choice has at least min questions */
const inCh = (S, c) => !S.ch.length || S.ch.includes(c), KL = { 11: 'Class 11', 12: 'Class 12' };
function chapters(S, changed) {
  if (!Array.isArray(S.ch)) S.ch = S.ch ? [String(S.ch)] : [];   /* a choice stored before v1258 was one code */
  const h = window.AvantiGames.h, of = k => all.filter(c => c.slice(0, 2) === k), has = c => S.ch.includes(c), order = l => all.filter(c => l.includes(c)); let all = [], cnt = {}, DATA = null, sig = '';
  const set = l => { S.ch = order(l); changed(); }, quick = [['', 'All'], ['11', 'Class 11'], ['12', 'Class 12']].map(o => h('button', { type: 'button', role: 'radio', 'data-v': o[0], text: o[1], onclick: () => set(o[0] ? of(o[0]) : []) }));
  const list = h('div', { class: 'gm-chl' }), sum = h('span', { class: 'gm-chs', role: 'status' }), btn = h('button', { type: 'button', class: 'gm-chb', 'aria-haspopup': 'true', 'aria-expanded': 'false', onclick: () => show(pop.hidden) }), pop = h('div', { class: 'gm-chp', role: 'group', 'aria-label': 'Choose chapters' }, list, h('div', { class: 'gm-chf' }, sum, h('button', { type: 'button', class: 'gm-link', text: 'Clear', onclick: () => set([]) }), h('button', { type: 'button', class: 'sb sb-pri', text: 'Done', onclick: () => { show(false); btn.focus(); } })));
  pop.hidden = true; const box = h('div', { class: 'gm-chx' }, btn, pop);
  function show(on) { pop.hidden = !on; btn.setAttribute('aria-expanded', String(on)); if (!on) return; pop.style.left = ''; const r = pop.getBoundingClientRect(), W = document.documentElement.clientWidth, over = Math.max(0, r.right - W + 10); if (over) pop.style.left = -over + 'px'; if (r.bottom > innerHeight - 8) window.scrollBy({ top: Math.min(r.bottom - innerHeight + 12, btn.getBoundingClientRect().top - 90), behavior: 'smooth' }); }
  document.addEventListener('pointerdown', e => { if (!pop.hidden && !box.contains(e.target)) show(false); });
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { e.stopPropagation(); show(false); btn.focus(); } });
  const tick = (cls, on, txt, n) => h('label', { class: cls }, h('input', { type: 'checkbox', onchange: e => on(e.target.checked) }), h('span', { text: txt }), h('small', { text: n }));
  const node = h('div', { class: 'gm-row' }, h('div', { class: 'gm-f' }, h('span', { class: 'gm-l', text: 'Class' }), h('div', { class: 'gm-seg', role: 'radiogroup', 'aria-label': 'Class' }, quick)), h('div', { class: 'gm-f gm-chw' }, h('span', { class: 'gm-l', text: 'Chapters' }), box));
  return { node, paint(v) {
    if (v) { DATA = v; all = Object.keys(v.ch); cnt = {}; v.q.forEach(q => { if (!S.exam || q[0] === S.exam) cnt[q[1]] = (cnt[q[1]] || 0) + 1; }); S.ch = order(S.ch); }
    const n = l => l.reduce((s, c) => s + (cnt[c] || 0), 0), full = k => { const l = of(k).filter(c => cnt[c]); return l.length > 0 && l.every(has); };
    if (DATA && sig !== S.exam + '|' + all.length) { sig = S.exam + '|' + all.length; list.textContent = '';
      ['11', '12'].forEach(k => { const l = of(k).filter(c => cnt[c]); if (l.length) list.append(h('div', {}, tick('gm-chk all', on => set(on ? S.ch.concat(of(k)) : S.ch.filter(c => c.slice(0, 2) !== k)), KL[k] + ': all chapters', String(n(l))), l.map(c => { const e = tick('gm-chk', on => set(on ? S.ch.concat(c) : S.ch.filter(x => x !== c)), DATA.ch[c], String(cnt[c])); e.dataset.c = c; return e; }))); if (l.length) list.lastChild.dataset.k = k; }); }
    const some = l => l.some(has), a = full('11'), b = full('12'), rest = k => S.ch.some(c => c.slice(0, 2) !== k && cnt[c]), kind = !S.ch.length || (a && b) ? '' : a && !rest('11') ? '11' : b && !rest('12') ? '12' : 'x';
    quick.forEach(q => q.setAttribute('aria-checked', String(q.dataset.v === kind)));
    [...list.children].forEach(g => { const k = g.dataset.k, i = g.querySelector('.all input'); i.checked = full(k); i.indeterminate = !i.checked && some(of(k)); g.querySelectorAll('[data-c]').forEach(e => { e.querySelector('input').checked = has(e.dataset.c); }); });
    const on = S.ch.filter(c => cnt[c]); btn.textContent = kind === '' ? 'All chapters' : kind !== 'x' ? 'All of ' + KL[kind] : on.length === 1 ? DATA ? DATA.ch[on[0]] + ' (' + KL[on[0].slice(0, 2)] + ')' : '1 chapter' : on.length + ' chapters';
    sum.textContent = S.ch.length ? on.length + (on.length === 1 ? ' chapter, ' : ' chapters, ') + n(on).toLocaleString('en-IN') + ' questions' : 'Nothing ticked = all chapters';
  } };
}
/* fewer questions than a match needs: the game cannot start */
const few = (n, min) => n < min ? 'Only ' + n + (n === 1 ? ' question' : ' questions') + ' in this choice. A match needs at least ' + min + ': add a chapter or choose another exam.' : '';
const IC = {
  pause: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>', play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  snd: '<path d="M4 9.5v5h4l5 4v-13l-5 4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', mute: '<path d="M4 9.5v5h4l5 4v-13l-5 4z" fill="currentColor"/><path d="m17 9.5 5 5m0-5-5 5"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>' };
const svg = n => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>';

/* ---------- sound: made here, no files ---------- */
let AC = null; const snd = { muted: false };
const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; };
function tone(f, at, len, type, vol, to) { if (snd.muted || !AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .2, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .03); }
function noise(at, len, f, vol) { if (snd.muted || !AC) return; const n = AC.sampleRate * len | 0, b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = AC.createBufferSource(), q = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime + at; s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .7; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * .25); g.gain.linearRampToValueAtTime(.0001, t + len); s.connect(q).connect(g).connect(AC.destination); s.start(t); }

/* ---------- text of a question: the same clean-up as the tests ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function text(t, stem) {
  if (window.AvantiMathFit) t = window.AvantiMathFit.prose(t, stem);
  return esc(t.replace(/\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]/g, m => m.replace(/\s*\n\s*/g, ' '))).replace(/[ \t]*\n[ \t]*(\\\[)/g, '$1').replace(/(\\\])[ \t]*\n[ \t]*/g, '$1').replace(/\*\*([^*\n]+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>').replace(/(\\\([^()\\]{1,4}\\\))(-[a-z]+)/g, '<span class="tg-nb">$1$2</span>');   /* "y-axis" stays on one line */
}
function maths(n) {
  if (window.renderMathInElement) try { window.renderMathInElement(n, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, strict: 'ignore', trust: false }); } catch (e) { /* the TeX text stays readable */ }
}
const fitMaths = n => { if (window.AvantiMathFit) try { window.AvantiMathFit.fit(n); } catch (e) { /* only a polish */ } };
/* the question must ALWAYS fit into its card: whenever something in it grows after the letters were chosen (a font arrives, spacing changes), choose them again */
function keepFit(card, fit) {
  const kids = [...card.children]; let raf = 0; const look = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (kids.every(x => x.isConnected) && card.scrollHeight > card.clientHeight + 1) fit(); }); };
  if (window.ResizeObserver) { const ro = new ResizeObserver(look); kids.forEach(x => ro.observe(x)); ro.observe(card); }
}

const seen = new Set();   /* questions already used on this visit come last */
function deal(p, n) {
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return mix(p.filter(q => !seen.has(q[5]))).concat(mix(p.filter(q => seen.has(q[5])))).slice(0, n);
}

/* ---------- pictures ---------- */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, mod = (a, n) => ((a % n) + n) % n;
const mixc = (c, d, t) => { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), a = p(c), b = p(d); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join(''); };
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/* pictures: loaded once, tried again when the connection drops */
const got = {};
function img(name) {   /* name = <folder>/<file> */
  return got[name] || (got[name] = new Promise((ok, no) => {
    const u = '/games/' + name + '.webp'; let n = 0; const go = () => { const i = new Image(); i.onload = () => { if (i.decode) i.decode().then(() => ok(i), () => ok(i)); else ok(i); };   /* unpacked beside the game, not in the middle of a run */ i.onerror = () => { if (++n > 4) { delete got[name]; no(new Error(name)); } else setTimeout(go, 900 * n); }; i.src = window.AVANTI_OFFLINE ? window.AVANTI_OFFLINE.files[u] : u + (V ? '?v=' + V : ''); }; go(); }));
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* players must stand out clearly from everything behind them (owner's order, 27 Dec 2026): the stand is pale, and nobody in it wears a team colour */
/* the sheet of one person with the shirt in a colour: the shirts are rendered grey, <name>m holds their shape */
const dyed = {}, order = [];
function dye(name, col) {
  const key = name + col; if (dyed[key]) return dyed[key];
  if (order.length > 30) order.splice(0, 8).forEach(k => delete dyed[k]); order.push(key);
  return (dyed[key] = Promise.all([img(name), img(name + 'm')]).then(([s, m]) => {
    const z = speed.weak ? .75 : 1, w = Math.round(s.naturalWidth * z), h = Math.round(s.naturalHeight * z), t = canvas(w, h), g = t.getContext('2d'); g.drawImage(m, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.drawImage(s, 0, 0, w, h);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = mixc(col, '#ffffff', .1); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0, w, h); g.globalCompositeOperation = 'source-over';
    const c = canvas(w, h), q = c.getContext('2d'); c.z = z; q.drawImage(s, 0, 0, w, h); q.drawImage(t, 0, 0); return c;
  }).catch(e => { delete dyed[key]; throw e; }));
}

/* ---------- speed (owner's order, 28 Dec 2026: no lag on an Android smart board) ----------
   fine = how many pixels the picture of a game may have. A board or a weak computer starts lower; when the frames still come too slowly the next step is taken, and the browser remembers it. */
const FINE = [2.6e6, 1.5e6, .95e6, .6e6, .38e6]; let lv = 0; { const n = navigator, weak = (n.deviceMemory || 8) <= 4 || (n.hardwareConcurrency || 8) <= 4; lv = /Android/i.test(n.userAgent) ? (weak ? 2 : 1) : weak ? 1 : 0; try { lv = clamp(+(localStorage.getItem('avanti-fine') || lv) | 0, lv, FINE.length - 1); } catch (e) { /* optional */ } }
const speed = { get level() { return lv; }, get weak() { return lv >= 2; }, scale: (w, h) => Math.min(2, window.devicePixelRatio || 1, Math.sqrt(FINE[lv] / (w * h))) };
/* the clock of a scene: step(seconds), draw(); scene.quiet = nothing important moves (a question is open): half the pictures are enough */
function play(s) {
  if (s.on) return; s.on = true; let last = performance.now(), prev = last, was = 0, stuck = false; const L = [];
  const f = now => {
    if (!s.on) return; s.raf = requestAnimationFrame(f); const gap = now - prev; prev = now; if (gap > 0 && gap < 400) L.push(gap);
    if (L.length >= 40) { const m = L.sort((a, b) => a - b)[20]; L.length = 0; if (was && m > was * .92) stuck = true; was = 0; if (m > 21 && !stuck && lv < FINE.length - 1) { was = m; lv++; try { localStorage.setItem('avanti-fine', lv); } catch (e) { /* optional */ } s.size(); } }   /* no better after a step: the picture is not the reason, stop there */
    if (s.quiet && lv && now - last < 30) return; const dt = Math.min(.12, (now - last) / 1000); last = now; for (let n = Math.ceil(dt / .045), i = 0; i < n; i++) s.step(dt / n); s.draw();
  };
  s.raf = requestAnimationFrame(f);
}
/* the stand made once for this size of the screen: a, b = the crowd sitting and cheering (w x h), board = two boards of the wall that repeat (bw x bh); all a little pale, they are far away */
function stand(s0, s1, w, h, d, strip, title) {
  const cw = Math.min(s0.width, Math.ceil(w * d / 4) * 4), ch = Math.round(s0.height * cw / s0.width), haze = (g, x, y) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(214,236,255,.26)'; g.fillRect(0, 0, x, y); };
  const one = i => { const c = canvas(cw, ch), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, cw, ch); haze(g, cw, ch); return c; };
  const bh = h * (strip.board[1] - strip.board[0]), bw = bh * 12.8, c = canvas(Math.ceil(bw * d), Math.ceil(bh * d)), g = c.getContext('2d'); g.scale(c.width / bw, c.height / bh); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 ' + bh * .52 + 'px Poppins,system-ui,sans-serif';
  ['unkganit.com', title].forEach((x, i) => { g.fillStyle = i ? '#ffcf33' : '#ffffff'; g.fillRect(i * bw / 2 + 4, bh * .1, bw / 2 - 8, bh * .8); g.fillStyle = '#1d2f6f'; g.fillText(x, (i + .5) * bw / 2, bh * .52, bw * .43); }); haze(g, c.width, c.height);
  return { a: one(s0), b: one(s1), w, h, board: c, bw, bh };
}
/* the picture of a person who is not needed any more (key = name + colour) */
const undye = k => { delete dyed[k]; const i = order.indexOf(k); if (i >= 0) order.splice(i, 1); };
const dark = c => c !== '#f7c600';   /* white letters on this shirt colour? */
window.AvantiKit = { DRESS, dark, undye, TEAMS, sides, kits, chapters, inCh, few, skin, svg, snd, ac, tone, noise, text, maths, fitMaths, keepFit, seen, deal, clamp, lerp, mod, mixc, rnd, canvas, img, dye, play, speed, stand };
})();
