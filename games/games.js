/* Games (/games): what every game shares. Games are free for everybody without a login; only SAVING a score needs an account (owner's order, 27 Dec 2026).
   A new game: 1. its page in GAMES of build_seo.py, 2. its own script, which calls AvantiGames.save({...}) at the end of a match, 3. its name in GAME below.
   The scores are rows of public.game_scores (schema.sql: save_game_score, my_game_scores). A score that could not reach the server waits in this browser
   (PENDING) and is sent on the next visit of a games page. */
(function () {
'use strict';
const d = document, PENDING = 'avanti-games-pending', GAME = { 'tug-of-war': 'Tug of War', 'cricket-run-chase': 'Cricket Run Chase', 'relay-race': 'Relay Race' };
const read = () => { try { const v = JSON.parse(localStorage.getItem(PENDING) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const write = v => { try { if (v.length) localStorage.setItem(PENDING, JSON.stringify(v.slice(-20))); else localStorage.removeItem(PENDING); } catch (e) { /* private mode */ } };
function h(tag, props, ...kids) {
  const e = d.createElement(tag); props = props || {};
  for (const k in props) { const v = props[k]; if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
  kids.flat().forEach(c => { if (c != null && c !== false) e.append(c); }); return e;
}
const signedIn = () => d.documentElement.classList.contains('signed-in');
async function client() {
  const sb = await window.AvantiLogin.client(), { data } = await sb.auth.getSession();
  if (!data.session) throw new Error('login'); return { sb, uid: data.session.user.id };
}
async function send(sb, r) {
  const { error } = await sb.rpc('save_game_score', { p_key: r.key, p_game: r.game, p_mode: r.mode, p_points: r.points, p_won: r.won, p_detail: r.detail });
  if (error) throw error;
}
/* sends the scores that are still waiting; a score kept by one account is never given to another one */
let busy = null;
function flush() {
  if (!signedIn() || !read().length) return Promise.resolve(true);
  return busy || (busy = (async () => {
    try {
      const { sb, uid } = await client();
      for (const r of read()) if (!r.uid || r.uid === uid) { await send(sb, r); write(read().filter(x => x.key !== r.key)); }
      return true;
    } catch (e) { return false; } finally { busy = null; }
  })());
}
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));

/* save(r): r = {game, mode, points, won: true | false | null, detail}. Gives an element that says what happened to the score. */
function save(r) {
  r.key = uuid(); const box = h('div', { class: 'gm-save', role: 'status' });
  if (window.AVANTI_OFFLINE) { box.append(h('span', { text: 'This is the offline game, so the score is not saved. Play on unkganit.com to keep your scores.' })); return box; }
  if (!signedIn()) {
    box.append(h('span', { text: 'Want to keep this score?' }), h('button', { type: 'button', class: 'sb sb-gold', text: 'Log in or sign up to save it', onclick: () => {
      write(read().filter(x => x.key !== r.key).concat(r)); login(); } }));
    return box;
  }
  const run = async () => {
    box.textContent = 'Saving your score…';
    try {
      const { sb, uid } = await client(); r.uid = uid; await send(sb, r); write(read().filter(x => x.key !== r.key));
      box.textContent = '✓ Score saved in your account'; box.classList.add('ok');
    } catch (e) {
      if (e.message === 'login') { box.textContent = ''; box.append(h('span', { text: 'Your login has ended.' }), h('button', { type: 'button', class: 'sb sb-gold', text: 'Log in again to save', onclick: () => { write(read().filter(x => x.key !== r.key).concat(r)); login(); } })); return; }
      write(read().filter(x => x.key !== r.key).concat(r)); box.textContent = '';
      box.append(h('span', { text: 'The score could not reach the server. It is kept in this browser and will be sent on your next visit.' }), h('button', { type: 'button', class: 'sb sb-line', text: 'Try again', onclick: run }));
    }
  };
  run(); return box;
}
function login() {
  try { localStorage.setItem('avanti-md-next', location.pathname); } catch (e) { /* the dashboard opens instead */ }   /* auth.js brings the visitor back to this game */
  if (d.fullscreenElement && d.exitFullscreen) d.exitFullscreen().catch(() => {});
  window.AvantiLogin.open({ after: () => location.reload() });
}

/* ---------- "Your scores": <section data-scores="tug-of-war"> (one game) or data-scores="" (all games) ---------- */
const when = s => new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const tile = (n, t) => h('div', { class: 'gm-tile' }, h('b', { text: String(n) }), h('span', { text: t }));
async function scores() {
  const box = d.querySelector('[data-scores]'); if (!box) return; const game = box.getAttribute('data-scores') || null, put = (...x) => { box.textContent = ''; box.append(...x); };
  if (!signedIn()) return put(h('div', { class: 'gm-out' }, h('div', {}, h('b', { text: 'Playing is free. Saving needs an account.' }), h('p', { text: 'Log in once and every match, win and best score is kept here for you.' })), h('button', { type: 'button', class: 'sb sb-pri', text: 'Log in or sign up', onclick: login })));
  put(h('p', { class: 'gm-mute', text: 'Loading your scores…' }));
  const wait = () => read().length ? h('p', { class: 'gm-mute', text: read().length + (read().length > 1 ? ' scores are' : ' score is') + ' kept in this browser and will be sent when the server answers.' }) : '';
  try {
    await flush(); const { sb } = await client(), { data: v, error } = await sb.rpc('my_game_scores', { p_game: game }); if (error) throw error;
    if (!v.played) return put(h('p', { class: 'gm-mute', text: 'No saved matches yet. Play one and your score appears here.' }), wait());
    const rows = v.last.map(r => { const x = r.detail || {}; return h('tr', {}, h('td', { text: when(r.at) }), game ? null : h('td', { text: GAME[r.game] || r.game }), h('td', { text: x.a && x.b ? x.a + ' vs ' + x.b : '–' }), h('td', { text: x.sa != null ? x.sa + ' – ' + x.sb : '–' }), h('td', { text: x.result || (r.won ? 'Won' : r.won === false ? 'Lost' : 'Draw') }), h('td', { class: 'num', text: r.mode === 'solo' ? String(r.points) : '–' })); });
    put(h('div', { class: 'gm-tiles' }, tile(v.played, 'Matches played'), tile(v.won, 'Wins against the computer'), tile(v.best, 'Best points')),
      h('div', { class: 'pg-table' }, h('table', {}, h('thead', {}, h('tr', {}, ['Date', game ? null : 'Game', 'Match', 'Score', 'Result', 'Points'].filter(Boolean).map(t => h('th', { scope: 'col', text: t })))), h('tbody', {}, rows))), wait());
  } catch (e) {
    put(e.message === 'login' ? h('div', { class: 'gm-out' }, h('b', { text: 'Your login has ended.' }), h('button', { type: 'button', class: 'sb sb-pri', text: 'Log in again', onclick: login })) : h('p', { class: 'gm-mute', text: 'Your scores could not be loaded just now. You can still play.' }), wait());
  }
}
window.AvantiGames = { h, save, scores, signedIn };
if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', scores); else scores();
})();
