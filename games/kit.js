/* Games: what the scripts of all games share: team themes, icons, sounds made in the browser, the text of a question, dealing the questions, and the pictures
   (sheets of rendered people whose grey shirts are dyed in the team colour). Loaded before the scene and the game. */
(function () {
'use strict';
const V = (/[?&]v=(\w+)/.exec((document.currentScript || {}).src) || [])[1] || '';
const TEAMS = [
  { k: 'bg', a: ['Boys', 'boys', '#2f6fed'], b: ['Girls', 'girls', '#e0407b'] }, { k: 'jk', a: ['JEE', 'mix', '#2456c9'], b: ['KCET', 'mix', '#e8731a'] },
  { k: 'cs', a: ['Centre', 'mix', '#0f8b8d'], b: ['State', 'mix', '#c8372d'] }, { k: 'cl', a: ['Class 11', 'mix', '#6a45d6'], b: ['Class 12', 'mix', '#15945a'] },
  { k: 'rb', a: ['Red House', 'mix', '#d92f3f'], b: ['Blue House', 'mix', '#2467d6'] }, { k: 'own', a: ['Team A', 'mix', '#2f6fed'], b: ['Team B', 'mix', '#e8731a'] }];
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
  return esc(t.replace(/\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]/g, m => m.replace(/\s*\n\s*/g, ' '))).replace(/[ \t]*\n[ \t]*(\\\[)/g, '$1').replace(/(\\\])[ \t]*\n[ \t]*/g, '$1').replace(/\*\*([^*\n]+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
}
function maths(n) {
  if (window.renderMathInElement) try { window.renderMathInElement(n, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, strict: 'ignore', trust: false }); } catch (e) { /* the TeX text stays readable */ }
}
const fitMaths = n => { if (window.AvantiMathFit) try { window.AvantiMathFit.fit(n); } catch (e) { /* only a polish */ } };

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
    const u = '/games/' + name + '.webp'; let n = 0; const go = () => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { if (++n > 4) { delete got[name]; no(new Error(name)); } else setTimeout(go, 900 * n); }; i.src = window.AVANTI_OFFLINE ? window.AVANTI_OFFLINE.files[u] : u + (V ? '?v=' + V : ''); }; go(); }));
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* players must stand out clearly from everything behind them (owner's order, 27 Dec 2026): a white line around each player, a pale and slightly blurred background,
   and nobody in the stand wears a team colour. rim = the solid white shape of a sheet, without the soft shadow on the grass */
const rims = {};
function rim(name, s) {
  if (rims[name]) return rims[name]; const w = s.naturalWidth, h = s.naturalHeight, c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(s, 0, 0); const D = g.getImageData(0, 0, w, h), a = D.data;
  for (let i = 0; i < a.length; i += 4) { const v = a[i + 3]; a[i] = a[i + 1] = a[i + 2] = 255; a[i + 3] = v > 235 ? 255 : v > 190 ? (v - 190) * 5.6 : 0; } g.putImageData(D, 0, 0); return (rims[name] = c);
}
const AROUND = [[-.8, -.8], [.8, -.8], [.8, .8], [-.8, .8]];
function person(g, sheet, r, x, y, w, h, e) {   /* r = place of the frame in the sheet, e = width of the white line */
  if (sheet.rim && e) AROUND.forEach(q => g.drawImage(sheet.rim, r[0], r[1], r[2], r[3], x + q[0] * e, y + q[1] * e, w, h)); g.drawImage(sheet, r[0], r[1], r[2], r[3], x, y, w, h);
}
/* c = the finished background, y = where the grass begins (canvas pixels): everything above is far away, so it is paler and out of focus */
function far(c, y, d) {
  y = Math.round(y); if (y < 4) return; const g = c.getContext('2d'), q = 1 / (2.2 * d), t = canvas(Math.max(1, c.width * q), Math.max(1, y * q)), u = t.getContext('2d'); u.imageSmoothingQuality = 'high'; u.drawImage(c, 0, 0, c.width, y, 0, 0, t.width, t.height);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(t, 0, 0, t.width, t.height, 0, 0, c.width, y); g.fillStyle = 'rgba(236,243,250,.46)'; g.fillRect(0, 0, c.width, y); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(0, y, c.width, c.height); g.restore();
}
const FANS = ['#f1efe9', '#c7d3e2', '#e6dcc0', '#b4c0ca'];   /* shirts of the spectators */
/* the sheet of one person with the shirt in a colour: the shirts are rendered grey, <name>m holds their shape */
const dyed = {}, order = [];
function dye(name, col) {
  const key = name + col; if (dyed[key]) return dyed[key];
  if (order.length > 30) order.splice(0, 8).forEach(k => delete dyed[k]); order.push(key);
  return (dyed[key] = Promise.all([img(name), img(name + 'm')]).then(([s, m]) => {
    const w = s.naturalWidth, h = s.naturalHeight, t = canvas(w, h), g = t.getContext('2d'); g.drawImage(m, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.drawImage(s, 0, 0);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = mixc(col, '#ffffff', .1); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0, w, h); g.globalCompositeOperation = 'source-over';
    const c = canvas(w, h), q = c.getContext('2d'); q.drawImage(s, 0, 0); q.drawImage(t, 0, 0); if (!/crowd/.test(name)) { q.globalCompositeOperation = 'lighter'; q.globalAlpha = .34; q.drawImage(t, 0, 0); q.globalAlpha = .1; q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); c.rim = rim(name, s); } return c;
  }).catch(e => { delete dyed[key]; throw e; }));
}

window.AvantiKit = { TEAMS, svg, snd, ac, tone, noise, text, maths, fitMaths, seen, deal, clamp, lerp, mod, mixc, rnd, canvas, img, dye, person, far, FANS };
})();
