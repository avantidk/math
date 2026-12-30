/* अंक-IT · Mathematics Dashboard · account pages, tests and results.
   Everything here reads and writes Supabase (tables with row-level security, and database functions).
   Routes (address bar hash):
     #/profile  #/membership  #/tests  #/reports  #/report/<attempt>  #/t/<code> (take a test)
     #/create  #/edit/<test>  #/my-tests  #/results/<test>  #/worksheets */
(function () {
'use strict';
const h = window.AvantiUtil.h;
const AU = () => window.AvantiAuth;
const TE = () => window.AvantiTeacher;
/* The question bank of the test pages holds every question WITHOUT its text (the small index): the text, options, answer and
   figure of the questions on screen (or going into a test) are fetched here, only for the chapters or the past paper that hold them. */
const fillQs = (qs, o) => { const t = TE(); return t && t.fill ? t.fill((qs || []).filter(Boolean), o) : Promise.resolve(qs); };
const sb = () => AU().sb;
/* Page loads: if the user opens another page while one is still loading, the old one stops quietly instead of drawing over
   the new page (STALE). Clicks and saves after a page has loaded are never affected. */
let NAV = 0, LOADING = 0;
const STALE = new Error('stale page');
async function fresh(p) { const tok = NAV, during = LOADING === tok; const r = await p; if (during && tok !== NAV) throw STALE; return r; }
/* Emails (welcome, school changes, receipts) are queued by the database; right after an action that can queue one, ask the Edge Function send-emails to send it
   (a scheduled job also does this every 8 hours, so a failure here only delays the email). */
const EMAIL_RPCS = new Set(['update_my_profile', 'request_school_change', 'teacher_update_student', 'admin_set_account', 'admin_update_teacher', 'admin_set_teacher_school', 'admin_school_request', 'admin_rename_school', 'admin_set_plan', 'admin_add_teacher']);
let flushT = 0;
function flushEmails() {
  clearTimeout(flushT);
  flushT = setTimeout(async () => {
    try { const a = AU(), { data } = await sb().auth.getSession(), tok = data.session && data.session.access_token; if (!tok) return;
      await fetch(a.url + '/functions/v1/send-emails', { method: 'POST', headers: { apikey: a.key, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: '{}' }); } catch (e) { /* the scheduled job sends it */ }
  }, 2500);
}
/* an account that the admin or a teacher prepared gets its welcome email queued at its first sign-in, without any action here: ask once to send it */
function newAccount() {
  const p = AU().profile || {}, k = 'avanti-mail-' + p.id;
  try { if (!p.id || !(Date.now() - new Date(p.registered_at) < 864e5) || localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) { return; }
  flushEmails();
}
const rpc = (n, a) => fresh(AU().rpc(n, a)).then(r => { if (EMAIL_RPCS.has(n)) flushEmails(); return r; });
const $ = (s, r) => (r || document).querySelector(s);
function toast(m) { if (TE()) TE().toast(m); else window.alert(m); }
const esc = window.AvantiUtil.esc;
const num = (v, d) => (v == null || isNaN(v) ? '—' : (+v).toFixed(d == null ? 0 : d).replace(/\.0+$/, ''));
const pct = v => (v == null ? '—' : num(v, 1) + '%');
const mmss = s => (s == null ? '—' : Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0'));
const when = d => (d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
const day = d => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const testLink = code => location.origin + location.pathname + '#/t/' + code;
const CLASSES = ['11', '12', 'Dropper'];
const STREAMS = ['JEE', 'NEET', 'KCET (PCM)', 'KCET (PCB)'];
const sessionFor = c => { const d = new Date(); d.setMonth(d.getMonth() - 3); const y = d.getFullYear(); return c === '11' ? y + '-' + String((y + 2) % 100).padStart(2, '0') : c ? y + '-' + String((y + 1) % 100).padStart(2, '0') : ''; };
const SESSIONS = (() => { const d = new Date(); d.setMonth(d.getMonth() - 3); const y = d.getFullYear(), out = []; for (let k = y - 2; k <= y + 1; k++) { out.push(k + '-' + String((k + 1) % 100).padStart(2, '0'), k + '-' + String((k + 2) % 100).padStart(2, '0')); } return [...new Set(out)].sort().reverse(); })();
/* common spellings in uploads: 11th, XI, Class 12, PCM, NEET ... */
const normClass = v => { const t = String(v || '').toLowerCase().replace(/[^a-z0-9]/g, ''); return /^(11|11th|xi|class11|class11th|classxi|eleven|eleventh)$/.test(t) ? '11' : /^(12|12th|xii|class12|class12th|classxii|twelve|twelfth)$/.test(t) ? '12' : /^(dropper|drop|droppers|repeater|repeaters)$/.test(t.replace(/[0-9]/g, '')) ? 'Dropper' : String(v || '').trim(); };
const normCategory = v => { const t = String(v || '').toLowerCase().replace(/[^a-z]/g, ''); return /^(general|gen|gn|ur|open|oc|unreserved)$/.test(t) ? 'General' : /^(ews|genews|generalews|gnews|urews|economicallyweakersection)$/.test(t) ? 'Gen-EWS' : /^(obc|obcncl|obcnoncreamylayer|bc|obcn)$/.test(t) ? 'OBC-NCL' : /^(sc|scheduledcaste)$/.test(t) ? 'SC' : /^(st|scheduledtribe)$/.test(t) ? 'ST' : String(v || '').trim(); };
const normGender = v => { const t = String(v || '').toLowerCase().replace(/[^a-z]/g, ''); return /^(female|f|girl|woman)$/.test(t) ? 'Female' : /^(male|m|boy|man)$/.test(t) ? 'Male' : /^(other|o|transgender|thirdgender)$/.test(t) ? 'Other' : /^(prefernottosay|notsay|na|notspecified)$/.test(t) ? 'Other' : String(v || '').trim(); };
const normStream = v => { const t = String(v || '').toLowerCase().replace(/[^a-z]/g, ''); return /^(jee|pcm|pcmb|jeemain|jeemains|jeeadvanced|engineering|iit|iitjee)$/.test(t) ? 'JEE' : /^(neet|pcb|medical|neetug)$/.test(t) ? 'NEET' : /^(kcetpcm|kcet|cetpcm|kcetengineering)$/.test(t) ? 'KCET (PCM)' : /^(kcetpcb|cetpcb|kcetmedical)$/.test(t) ? 'KCET (PCB)' : String(v || '').trim(); };
const CATEGORIES = ['General', 'Gen-EWS', 'OBC-NCL', 'SC', 'ST'];
const GENDERS = ['Male', 'Female', 'Other'];
const HEARD = ['Discord/Reddit', 'Friend/Teacher', 'Google/Bing', 'Other'];   /* "From where did you get to know about us?" */
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

/* ---------- maths ---------- */
let katexP = null;
function ensureKatex() {
  if (!katexP) {
    const load = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); });
    katexP = window.AvantiBoot.katex()
      .then(() => (window.renderMathInElement ? null : load('vendor/katex-auto-render-0.16.22.min.js')))
      .then(() => { if (!document.getElementById('kcss') && !document.querySelector('link[href*="katex"]')) return fetch('katex.css').then(r => r.text()).then(c => { if (!document.getElementById('kcss')) { const st = h('style', { text: c }); st.id = 'kcss'; document.head.append(st); } }); })
      .catch(() => { katexP = null; });
  }
  return katexP || Promise.resolve();
}
function mathIn(node) {
  return ensureKatex().then(() => {
    if (!window.renderMathInElement) return;
    try { window.renderMathInElement(node, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false }); } catch (e) { /* raw text stays */ }
    try { if (window.AvantiMathFit) window.AvantiMathFit.fit(node); } catch (e) { /* wrapping is only a polish */ }
  });
}
const prose = (t, stem) => window.AvantiMathFit && window.AvantiMathFit.prose ? window.AvantiMathFit.prose(t, stem) : t;
/* a line break inside a formula (a matrix typed over several lines) must not become a <br>: it would cut the formula in two */
const flatMath = t => t.replace(/\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]/g, m => m.replace(/\s*\n\s*/g, ' '));
const qBase = (t, stem) => esc(flatMath(prose(String(t == null ? '' : t), stem)).replace(/[ \t]*\{\{figure\}\}[ \t]*/g, ' ')).replace(/[ \t]*\n[ \t]*(\\\[)/g, '$1').replace(/(\\\])[ \t]*\n[ \t]*/g, '$1').replace(/\*\*([^*\n]+?)\*\*/g, '<b>$1</b>').replace(/\{\{graph:([a-z0-9-]+)\}\}/g, '<img class="opt-fig" src="/img/opt/$1.svg" width="230" height="170" alt="Graph">').replace(/\n/g, '<br>');   /* **bold** in question text; {{graph:name}} = the small picture img/opt/name.svg inside an option */
/* Layout of the four options: 1 row when all are short, 2 rows (2 columns) when they fit comfortably, otherwise 4 rows. Never 3 + 1. */
const optCls = arr => { const heavy = /\\(frac|dfrac|int|oint|sqrt|sum|prod|lim|begin|vec|overrightarrow)\b/, w = x => String(x == null ? '' : x).replace(/\\[()]/g, '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}\\^_]/g, '').length, m = Math.max(0, ...(arr || []).map(w)); return (arr || []).length === 4 && !(arr || []).some(x => heavy.test(String(x == null ? '' : x))) ? (m <= 10 ? 'c4' : m <= 16 ? 'c2' : 'c1') : 'c1'; };   /* short options sit side by side; long ones, and any option with a fraction, integral, root, sum or matrix, take one row each */
/* Match the following: List-I and List-II are shown side by side as a table (P to 1, Q to 2, ...) */
function matchTable(t) {
  const m = window.AvantiMatch && window.AvantiMatch.parse(t);
  return m ? qBase(m.pre) + window.AvantiMatch.table(m, qBase, ['mt-wrap', 'mt', 'mt-k']) : null;
}
/* the first n letters of a question for a one-line preview: never cut inside a formula (that showed raw code), a formula that does not fit is left out whole */
const cutText = (t, n) => { const s = String(t == null ? '' : t); if (s.length <= n) return s; let out = ''; for (const m of s.matchAll(/\\\(.*?\\\)|\\\[.*?\\\]|[^\\]+|\\/gs)) { const x = m[0], f = /^\\[([]/.test(x) && x.length > 1; if (f && out.length + x.length > n + 200) break; if (!f && out.length + x.length > n) { out += x.slice(0, Math.max(0, n - out.length)); break; } out += x; if (out.length >= n) break; } return out + '…'; };
const qText = (t, stem) => matchTable(t) || qBase(t, stem);
function figure(f) {
  if (!f || !f.svg) return null;
  const m = /^\s*<img\b[^>]*\ssrc="(data:image\/(?:webp|png|jpeg|jpg|gif);base64,[A-Za-z0-9+\/=]+)"/i.exec(f.svg);   /* board-paper pictures are stored as a ready <img> with a data address */
  if (m) return h('img', { class: 'pt-fig', alt: 'Figure', src: m[1] });
  return h('img', { class: 'pt-fig', alt: 'Figure', src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(f.svg) });
}

/* ---------- page frame ---------- */
function view() { return $('#viewPortal'); }
function show(...nodes) {
  const v = view(); if (!v) return null;
  if (TE()) TE().hideViews();
  document.querySelectorAll('[data-act="tab"]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  v.hidden = false; v.textContent = ''; v.append(...nodes.filter(Boolean));
  v.classList.toggle('pt-full', /^#\/students?\b/.test(location.hash));   /* Students/Teachers: wide tables use the whole width */
  window.scrollTo(0, 0);
  return v;
}
function head(title, sub, ...actions) {
  return h('div', { class: 'pt-head' }, h('div', {}, h('h1', { text: title }), sub ? h('p', { class: 'pt-sub', text: sub }) : null), actions.length ? h('div', { class: 'pt-actions' }, actions) : null);
}
/* a table wider than the screen: its edge fades and a line says that it can be moved sideways */
let WIDE_T = 0;
function wideTables() {
  WIDE_T = 0;
  document.querySelectorAll('.pt-tw').forEach(w => {
    const more = w.scrollWidth > w.clientWidth + 4 && w.clientWidth > 0, prev = w.previousElementSibling, hint = prev && prev.classList.contains('pt-swipe') ? prev : null;
    if (more && !hint) w.before(h('p', { class: 'pt-swipe', 'aria-hidden': 'true', text: 'Swipe the table sideways for more columns ›' })); else if (!more && hint) hint.remove();
    if (!w.dataset.wide) { w.dataset.wide = '1'; w.addEventListener('scroll', () => w.classList.toggle('pt-tw-more', w.scrollLeft + w.clientWidth < w.scrollWidth - 4), { passive: true }); }
    w.classList.toggle('pt-tw-more', more && w.scrollLeft + w.clientWidth < w.scrollWidth - 4);
  });
}
const wideSoon = () => { if (!WIDE_T) WIDE_T = setTimeout(wideTables, 160); };
new MutationObserver(wideSoon).observe(document.documentElement, { childList: true, subtree: true }); window.addEventListener('resize', wideSoon);
const loading = t => h('div', { class: 'pt-state' }, h('div', { class: 'spin' }), h('p', { text: t || 'Loading…' }));
function errorBox(msg, retry) {
  return h('div', { class: 'pt-state pt-bad', role: 'alert' }, h('p', { class: 'pt-st-t', text: 'Something went wrong' }), h('p', { text: msg }),
    retry ? h('button', { type: 'button', class: 'btn', text: 'Try again', onclick: retry }) : null);
}
const empty = (title, text, ...act) => h('div', { class: 'pt-state' }, h('p', { class: 'pt-st-t', text: title }), text ? h('p', { text }) : null, act.length ? h('div', { class: 'pt-actions' }, act) : null);
const card = (...kids) => h('section', { class: 'pt-card' }, ...kids);
const link = (href, text, cls) => h('a', { class: cls || 'btn', href, text });
function stat(label, value, sub) { return h('div', { class: 'pt-stat' }, h('span', { class: 'pt-stat-l', text: label }), h('strong', { text: value }), sub ? h('span', { class: 'pt-stat-s', text: sub }) : null); }
function badge(text, kind) { return h('span', { class: 'pt-badge' + (kind ? ' pt-b-' + kind : ''), text }); }
function bar(p, kind) { return h('span', { class: 'pt-bar' }, h('span', { class: 'pt-bar-f' + (kind ? ' ' + kind : ''), style: 'width:' + Math.max(0, Math.min(100, p || 0)) + '%' })); }
function modal(title, body, buttons) {
  const back = h('div', { class: 'pt-modal-back', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
  const close = () => { back.remove(); document.removeEventListener('keydown', onKey); };
  /* Escape or a click outside counts as Cancel: its handler runs, so a waiting confirm / prompt / section choice always gets an answer */
  const cancel = (buttons || []).find(b => /^cancel$/i.test(b.text));
  const dismiss = () => { if (cancel && cancel.onclick) { try { cancel.onclick(close); } catch (x) { /* closing anyway */ } } close(); };
  const onKey = e => { if (e.key === 'Escape') dismiss(); };
  back.append(h('div', { class: 'pt-modal' }, h('h2', { text: title }), body, h('div', { class: 'pt-actions' }, (buttons || []).map(b => h('button', { type: 'button', class: 'btn' + (b.pri ? ' pri' : '') + (b.bad ? ' pt-danger' : ''), text: b.text, onclick: () => { if (b.onclick(close) !== false) close(); } })))));
  back.addEventListener('click', e => { if (e.target === back) dismiss(); });
  document.addEventListener('keydown', onKey);
  document.body.append(back);
  const f = back.querySelector('input,select,textarea,button.pri'); if (f) f.focus();
  return close;
}
/* CUET-UG: a student does Section A (15 questions, compulsory) and EITHER Section B1 (Mathematics) OR Section B2 (Applied Mathematics): ask first */
function askCuetSection(any25) {
  return new Promise(res => { let done = false; const pick = (k, close) => { done = true; res(k); close(); return false; };
    modal('Which section will you attempt?', h('p', { text: 'Section A (15 questions) is compulsory. Then choose ONE of the two sections below (35 questions each' + (any25 ? ', of which you answer any 25, as in the exams of 2023 and 2024' : '') + '): you attempt either Section B1 or Section B2, never both.' }),
      [{ text: 'Section B1 · Mathematics', pri: true, onclick: close => pick('B1', close) }, { text: 'Section B2 · Applied Mathematics', pri: true, onclick: close => pick('B2', close) }, { text: 'Cancel', onclick: () => { if (!done) res(null); } }]); });
}
const cuetAny25 = pp => +pp.qs[0].y < 2025;   /* CUET-UG 2023 and 2024: Section A (15) + any 25 of the 35 questions of B1 or B2 = 200 marks (the limit itself is "max" in the paper's paper_marking row); from 2025 all 50 are compulsory */
const isCuetPaper = pp => pp.exam === 'CUET-UG' || pp.exam === 'CUET UG' || pp.exam === 'CUET' || /^CUET/i.test(String(pp.key || ''));
function confirmBox(title, text, okText, bad) { return new Promise(res => modal(title, h('p', { text }), [{ text: 'Cancel', onclick: () => res(false) }, { text: okText, pri: !bad, bad, onclick: () => res(true) }])); }
function promptBox(title, label, value) {
  return new Promise(res => {
    const inp = h('input', { type: 'text', class: 'pt-in', value: value || '', maxlength: 200 });
    modal(title, h('label', { class: 'pt-fld' }, h('span', { text: label }), inp), [{ text: 'Cancel', onclick: () => res(null) }, { text: 'Save', pri: true, onclick: () => { const v = inp.value.trim(); if (!v) { inp.focus(); return false; } res(v); } }]);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.closest('.pt-modal').querySelector('.btn.pri').click(); } });
  });
}
async function copy(text, okMsg) {
  try { await navigator.clipboard.writeText(text); toast(okMsg || 'Copied'); }
  catch (e) { promptBox('Copy this link', 'Select and copy', text); }
}
function nope(title, text) { show(card(empty(title, text, link('#/membership', 'Upgrade to Premium', 'btn pt-gold')))); }
const P = () => AU().profile || {};
const can = k => !!(AU().perm && AU().perm[k]);

/* ---------- router ---------- */
let curRoute = '';
/* #/dpps, #/pyps, #/handouts and #/qb: open that tab (links from the dashboard and the profile menu) */
function tabRoute(k) { leave(); if (TE()) TE().setTab(k); }
function route(force) {
  if (!AU() || !AU().profile || !view()) return;
  if (force !== true && document.documentElement.getAttribute('data-page') === 'dash') return;   /* on /dashboard the dashboard draws the Tests pages and calls route(true) */
  const m = location.hash.match(/^#\/([a-z-]+)(?:\/([^?]+))?/);
  if (!m) { if (guardExam()) return; if (curRoute) { curRoute = ''; leave(true); } return; }
  const r = m[1], arg = m[2] ? decodeURIComponent(m[2]) : '';
  if (r === 'home') return;   /* the public home page: auth.js switches the view, nothing to draw here */
  if (r !== 't') { if (guardExam()) return; exitExam(); }
  curRoute = location.hash;
  const pages = { profile: pageProfile, membership: pageMembership, tests: pageAvailable, reports: pageReports, report: pageReport, t: pageTake,
    create: pageCreate, edit: pageCreate, students: pageStudents, student: pageStudent, personal: pagePersonal, modes: pageModes, dpps: () => tabRoute('lib'), pyps: () => tabRoute('pyq'), handouts: () => tabRoute('ho'), qb: () => tabRoute('qb'), school: pageSchool, 'add-student': pageAddStudent, help: pageHelp, approvals: pageApprovals, 'my-tests': pageMyTests, results: pageResults, worksheets: pageWorksheets, 'ws-edit': pageWsEdit };
  const fn = pages[r];
  if (!fn) { leave(); return; }
  const tok = ++NAV; LOADING = tok;
  Promise.resolve(fn(arg, r)).catch(e => { if (e !== STALE && tok === NAV) show(errorBox(e instanceof TypeError ? 'Some information did not load. Please refresh the page and try again.' : (e.message || String(e)), route)); })
    .finally(() => { if (LOADING === tok) LOADING = 0; });
}
function leave(keepTab) {
  ++NAV;   /* any page still loading must not draw over what the user opened now */
  if (/^#\//.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  curRoute = '';
  const v = view(); if (v) { v.hidden = true; v.textContent = ''; }
  if (keepTab === true && TE()) TE().setTab('qb');
}
let P_STEPS = 0;   /* in-app page changes, so Back can return to exactly the previous page */
window.addEventListener('hashchange', () => { P_STEPS++; });
window.addEventListener('hashchange', route);

/* ---------- Edit profile ---------- */
let SCHOOLS_P = null;
function schools(fresh) { if (!SCHOOLS_P || fresh) SCHOOLS_P = rpc('list_schools').catch(e => { SCHOOLS_P = null; throw e; }); return SCHOOLS_P; }
const OTHER = '__other__';
/* School dropdown from the database. With allowOther, a teacher can pick "Other" and type a school that is not on the list. */
/* School picker: one dropdown; the search box appears inside it when it is opened. A hidden <select> keeps the value. */
/* "Not Working": a built-in choice for teachers who are not at any school now. It is always the last school in the list for
   teachers (and the admin's teacher boxes) and never offered for students (the server refuses it for students too). */
const NOT_WORKING = 'Not Working';
const isNotWorking = v => String(v || '').trim().toLowerCase() === NOT_WORKING.toLowerCase();
const NO_SCHOOL = 'Not in School';
const isNoSchool = v => String(v || '').trim().toLowerCase() === NO_SCHOOL.toLowerCase();
const isBuiltin = v => isNotWorking(v) || isNoSchool(v);   /* the two built-in schools need no approval */
function schoolSelect(id, val, first, allowOther, opt) {
  const withNW = !!(opt && opt.notWorking), withNS = !!(opt && opt.noSchool);
  const s = h('select', { id: id + 'Value', hidden: true, tabindex: '-1', 'aria-hidden': 'true' }, h('option', { value: '', text: first }));
  const label = h('span', { class: 'pt-combo-txt', text: first });
  const btn = h('button', { type: 'button', id, class: 'pt-in pt-combo-btn', 'aria-haspopup': 'listbox', 'aria-expanded': 'false' }, label, h('span', { class: 'pt-caret', 'aria-hidden': 'true', text: '▾' }));
  const find = h('input', { type: 'search', class: 'pt-in pt-combo-find', placeholder: 'Search schools…', 'aria-label': 'Search schools', autocomplete: 'off' });
  const listEl = h('ul', { class: 'pt-combo-list', role: 'listbox', id: id + 'List' });
  const pop = h('div', { class: 'pt-combo-pop', hidden: true }, find, listEl);
  const other = allowOther ? h('input', { type: 'text', class: 'pt-in', id: id + 'Other', maxlength: 160, placeholder: 'Write your school name', hidden: true, 'aria-label': 'Your school name' }) : null;
  let ALL = [], active = -1;
  const setValue = (v, silent) => {
    if (![...s.options].some(o => o.value === v)) s.append(h('option', { value: v, text: v }));
    s.value = v;
    label.textContent = v === OTHER ? 'Other — write your own school name' : (v || first); btn.classList.toggle('empty', !v);
    if (other) { other.hidden = v !== OTHER; if (!other.hidden) setTimeout(() => other.focus(), 0); }
    if (!silent) s.dispatchEvent(new Event('change'));
  };
  const items = () => [...listEl.querySelectorAll('[role=option]')];
  const mark = i => { const it = items(); active = Math.max(0, Math.min(it.length - 1, i)); it.forEach((x, k) => x.classList.toggle('on', k === active)); if (it[active]) it[active].scrollIntoView({ block: 'nearest' }); };
  const draw = () => {
    const t = find.value.trim().toLowerCase(), base = ALL.filter(x => !isBuiltin(x)).concat(withNW ? [NOT_WORKING] : []).concat(withNS ? [NO_SCHOOL] : []);
    const shown = t ? base.filter(x => x.toLowerCase().includes(t) || isBuiltin(x)) : base;   /* the built-in schools always stay visible, at the end */
    listEl.textContent = '';
    if (!shown.length) listEl.append(h('li', { class: 'pt-combo-none', text: ALL.length ? 'No school matches "' + find.value.trim() + '"' : 'No schools in the database yet' }));
    shown.concat(allowOther ? [OTHER] : []).forEach(v => listEl.append(h('li', { role: 'option', class: 'pt-combo-opt' + (v === OTHER ? ' other' : '') + (isBuiltin(v) ? ' nw' : ''), 'aria-selected': String(v === s.value), text: v === OTHER ? 'Other — write your own school name…' : v,
      onmousedown: e => e.preventDefault(), onclick: e => { e.preventDefault(); e.stopPropagation(); setValue(v); close(); if (v !== OTHER) btn.focus(); } })));
    mark(0);
  };
  const outside = e => { if (!wrap.contains(e.target)) close(); };
  function open() { if (!pop.hidden) return; pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); find.value = ''; draw(); setTimeout(() => find.focus(), 0); document.addEventListener('mousedown', outside, true); }
  function close() { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('mousedown', outside, true); }
  btn.addEventListener('click', () => (pop.hidden ? open() : close()));
  btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  find.addEventListener('input', draw);
  find.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); mark(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); mark(active - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); const it = items()[active]; if (it) it.click(); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); btn.focus(); }
  });
  schools().then(list => {
    ALL = list.filter(x => !isBuiltin(x)); if (val && !ALL.includes(val) && !isBuiltin(val)) ALL.unshift(val);
    if (val) setValue(val, true); else btn.classList.add('empty');
  }).catch(() => { label.textContent = 'Could not load schools'; });
  const wrap = h('div', { class: 'pt-school pt-combo' }, btn, pop, s, other);
  wrap.value = () => (s.value === OTHER ? (other.value || '').trim().replace(/\s+/g, ' ') : s.value);
  wrap.sel = s; wrap.focusId = id;
  return wrap;
}
/* Chapter multi-select for the test question picker (nothing ticked = all chapters) */
function chapterMulti(chs, set, onChange) {
  const label = h('span', { class: 'pt-combo-txt', text: 'All chapters' });
  const btn = h('button', { type: 'button', class: 'pt-in pt-combo-btn', 'aria-haspopup': 'true', 'aria-expanded': 'false', 'aria-label': 'Chapters' }, label, h('span', { class: 'pt-caret', 'aria-hidden': 'true', text: '▾' }));
  const find = h('input', { type: 'search', class: 'pt-in pt-combo-find', placeholder: 'Search chapters…', 'aria-label': 'Search chapters', autocomplete: 'off' });
  const listEl = h('div', { class: 'pt-multi-list' }), pop = h('div', { class: 'pt-combo-pop', hidden: true }, find, listEl);
  const byC = new Map(chs.map(x => [x.c, x])), no = c => String(c).replace(/^\d+N(\d+)$/, 'Ch $1 ·');   /* NCERT chapters by their number in the book */
  const sync = () => { label.textContent = !set.size ? 'All chapters' : set.size === 1 ? (byC.get([...set][0]) ? no([...set][0]) + ' ' + byC.get([...set][0]).n : [...set][0]) : set.size + ' chapters selected'; };
  const draw = () => {
    const t = find.value.trim().toLowerCase(); listEl.textContent = '';
    listEl.append(h('label', { class: 'pt-multi-opt pt-multi-all' }, h('input', { type: 'radio', name: 'chall', checked: !set.size, onchange: () => { set.clear(); sync(); draw(); onChange(); } }), h('span', { text: 'All chapters' })));
    [11, 12].forEach(c => { const rows = chs.filter(x => +x.cl === c && (!t || (x.c + ' ' + x.n).toLowerCase().includes(t))); if (!rows.length) return;
      listEl.append(h('p', { class: 'pt-multi-grp', text: 'Class ' + c }));
      rows.forEach(x => listEl.append(h('label', { class: 'pt-multi-opt' }, h('input', { type: 'checkbox', checked: set.has(x.c), onchange: e => { if (e.target.checked) set.add(x.c); else set.delete(x.c); sync(); draw(); onChange(); } }), h('span', { text: no(x.c) + ' ' + x.n })))); });
  };
  const outside = e => { if (!wrap.contains(e.target)) close(); };
  function open() { if (!pop.hidden) return; pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); find.value = ''; draw(); setTimeout(() => find.focus(), 0); document.addEventListener('mousedown', outside, true); }
  function close() { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('mousedown', outside, true); }
  btn.addEventListener('click', () => (pop.hidden ? open() : close()));
  find.addEventListener('input', draw);
  find.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); close(); btn.focus(); } });
  const wrap = h('div', { class: 'pt-combo pt-chpick' }, btn, pop); sync();
  return wrap;
}
/* Admin: pick one or more schools for a new test (nothing ticked = all schools). A test belongs to one school, so one test is made for each. */
function schoolMulti(id, initial) {
  const chosen = new Set((initial || []).filter(Boolean)); let ALL = [];
  const label = h('span', { class: 'pt-combo-txt', text: 'All schools' });
  const btn = h('button', { type: 'button', id, class: 'pt-in pt-combo-btn', 'aria-haspopup': 'true', 'aria-expanded': 'false' }, label, h('span', { class: 'pt-caret', 'aria-hidden': 'true', text: '▾' }));
  const find = h('input', { type: 'search', class: 'pt-in pt-combo-find', placeholder: 'Search schools…', 'aria-label': 'Search schools', autocomplete: 'off' });
  const listEl = h('div', { class: 'pt-multi-list' }), tags = h('div', { class: 'pt-tags' });
  const pop = h('div', { class: 'pt-combo-pop', hidden: true }, find, listEl);
  const sync = () => {
    label.textContent = !chosen.size ? 'All schools' : chosen.size === 1 ? [...chosen][0] : chosen.size + ' schools selected'; btn.classList.toggle('empty', false);
    tags.textContent = ''; [...chosen].forEach(v => tags.append(h('span', { class: 'pt-tag' }, v, h('button', { type: 'button', 'aria-label': 'Remove ' + v, text: '✕', onclick: () => { chosen.delete(v); sync(); if (!pop.hidden) draw(); } }))));
  };
  const draw = () => {
    const t = find.value.trim().toLowerCase(), shown = ALL.filter(x => !isNotWorking(x) && (!t || x.toLowerCase().includes(t)));
    listEl.textContent = '';
    listEl.append(h('label', { class: 'pt-multi-opt pt-multi-all' }, h('input', { type: 'radio', name: id + 'all', checked: !chosen.size, onchange: () => { chosen.clear(); sync(); draw(); } }), h('span', { text: 'All schools (every school)' })));
    if (!shown.length) listEl.append(h('p', { class: 'pt-hint', text: ALL.length ? 'No school matches "' + find.value.trim() + '"' : 'No schools in the database yet' }));
    shown.forEach(v => listEl.append(h('label', { class: 'pt-multi-opt' }, h('input', { type: 'checkbox', checked: chosen.has(v), onchange: e => { if (e.target.checked) chosen.add(v); else chosen.delete(v); sync(); draw(); } }), h('span', { text: v }))));
  };
  const outside = e => { if (!wrap.contains(e.target)) close(); };
  function open() { if (!pop.hidden) return; pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); find.value = ''; draw(); setTimeout(() => find.focus(), 0); document.addEventListener('mousedown', outside, true); }
  function close() { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('mousedown', outside, true); }
  btn.addEventListener('click', () => (pop.hidden ? open() : close()));
  find.addEventListener('input', draw);
  find.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); close(); btn.focus(); } });
  schools().then(list => { ALL = list.filter(x => !isNotWorking(x)); }).catch(() => { label.textContent = 'Could not load schools'; });
  const wrap = h('div', { class: 'pt-school pt-combo' }, btn, pop, tags); sync();
  wrap.values = () => [...chosen]; wrap.value = () => (chosen.size === 1 ? [...chosen][0] : ''); wrap.focusId = id; wrap.multi = true;
  return wrap;
}
/* The profile form: every field is required. Teachers give name and school; students give name, school, class, stream, category and gender.
   For Avanti ID students, details that come from the Avanti list are shown but cannot be changed; only missing ones can be filled. */
function profileForm(p, o) {
  const student = p.role === 'student', avanti = !!p.avanti_id, admin = !!(AU().perm && AU().perm.isAdmin);
  /* the school is chosen once and approved by the admin; after that it changes only by request (the admin excepted) */
  const locked = k => k === 'heard_from' ? !!p.heard_from : ((student || avanti) && !!p[k]) || (k === 'school' && !!p.school && !admin);
  const msg = h('p', { class: 'pt-msg', role: 'status' });
  const ro = (label, value) => h('div', { class: 'pt-fld' }, h('span', { text: label }), h('div', { class: 'pt-ro', text: value || '—' }));
  const fld = (label, input, hint) => h(input.focusId ? 'div' : 'label', { class: 'pt-fld', for: input.focusId ? null : input.id }, h('span', {}, label, h('b', { class: 'pt-req', text: ' *' })), input, hint ? h('small', { text: hint }) : null);
  const sel = (id, list, val) => { const x = h('select', { id, class: 'pt-in' }, h('option', { value: '', text: 'Choose…' }), list.map(v => h('option', { value: v, text: v }))); x.value = val || ''; return x; };
  const F = {
    full_name: h('input', { id: 'pfName', class: 'pt-in', type: 'text', maxlength: 120, value: p.full_name || '', autocomplete: 'name' }),
    school: schoolSelect('pfSchool', p.school || (student ? NO_SCHOOL : ''), 'Choose your school…', true, { notWorking: !student, noSchool: student }),   /* "Other — write your own school name" for students and teachers */
    class: sel('pfClass', CLASSES, p.class), stream: sel('pfStream', STREAMS, p.stream),
    category: sel('pfCat', CATEGORIES, p.category), gender: sel('pfGender', GENDERS, p.gender), heard_from: sel('pfHeard', HEARD, p.heard_from)
  };
  const heardOther = h('input', { id: 'pfHeardOther', class: 'pt-in', type: 'text', maxlength: 120, placeholder: 'Tell us where', value: p.heard_other || '', 'aria-label': 'Where did you hear about us' });
  const heardOtherBox = h('label', { class: 'pt-fld', for: 'pfHeardOther' }, heardOther); heardOtherBox.hidden = (p.heard_from || '') !== 'Other';
  F.heard_from.addEventListener('change', () => { heardOtherBox.hidden = F.heard_from.value !== 'Other'; if (F.heard_from.value === 'Other') heardOther.focus(); });
  const val = k => (locked(k) ? p[k] : k === 'school' ? F.school.value() : F[k].value.trim());
  /* optional date of birth (students who sign in with Google; an Avanti student's date of birth is on the Avanti list): read-only once saved */
  const today = new Date().toISOString().slice(0, 10), withDob = student && !avanti;
  const dobIn = withDob && !p.dob ? h('input', { id: 'pfDob', class: 'pt-in', type: 'date', min: '1950-01-01', max: today, autocomplete: 'bday' }) : null;
  const dobBox = !withDob ? null : p.dob ? ro('Date of birth', String(p.dob).slice(0, 10).split('-').reverse().join('-')) : h('label', { class: 'pt-fld', for: 'pfDob' }, h('span', {}, 'Date of birth ', h('small', { class: 'pt-opt-l', text: '(optional)' })), dobIn);
  const LBL = { full_name: 'Full name', school: 'School', class: 'Class', stream: 'Stream', category: 'Category', gender: 'Gender', heard_from: 'From where you got to know about us' };
  const keys0 = student ? ['full_name', 'school', 'class', 'stream', 'category', 'gender'] : ['full_name', 'school'];
  const newUser = keys0.some(k => !p[k]);   /* the first sign-in: the "how did you hear" question is required; accounts that are already complete may skip it */
  const keys = newUser ? keys0.concat('heard_from') : keys0;
  const heardBox = () => (p.heard_from ? ro('From where you got to know about us', p.heard_from + (p.heard_from === 'Other' && p.heard_other ? ': ' + p.heard_other : '')) : h('div', {}, h('label', { class: 'pt-fld', for: 'pfHeard' }, h('span', {}, 'From where did you get to know about us?', newUser ? h('b', { class: 'pt-req', text: ' *' }) : null), F.heard_from), heardOtherBox));
  const box = k => (k === 'heard_from' ? heardBox() : k === 'school' && locked(k) ? schoolBox(p) : locked(k) ? ro(LBL[k], p[k]) : fld(LBL[k], F[k], k === 'school' ? (student ? 'Used for your rank within your school. Not in the list? Choose "Other" and write it.' : 'Not in the list? Choose "Other" and write it.') : null));
  /* mobile number (owner's order, 5 Dec 2026): asked once the account is made (required on the first form), changeable at any time */
  const shownMob = String(p.mobile || '').replace(/^\+91/, '');
  const mobIn = h('input', { id: 'pfMobile', class: 'pt-in', type: 'tel', inputmode: 'numeric', maxlength: 14, placeholder: '10-digit mobile number', value: shownMob, autocomplete: 'tel-national' });
  const mobBox = h('label', { class: 'pt-fld', for: 'pfMobile' }, h('span', {}, 'Mobile number', newUser || !p.mobile ? h('b', { class: 'pt-req', text: ' *' }) : null), h('div', { class: 'pt-mob' }, h('span', { class: 'pt-mob-cc', text: '+91' }), mobIn), h('small', { text: 'Used only to reach you about your account. You can change it any time.' }));
  const mobVal = () => mobIn.value.replace(/[\s()-]/g, '').replace(/^(\+91|91|0)(?=[6-9]\d{9}$)/, '');
  const btn = h('button', { type: 'submit', class: 'btn pri' + (o.big ? ' pt-big' : ''), text: o.submitText || 'Save profile' });
  return h('form', { class: 'pt-form', onsubmit: async e => {
    e.preventDefault(); msg.textContent = ''; msg.className = 'pt-msg';
    const miss = keys.filter(k => !val(k));
    if (!p.heard_from && F.heard_from.value === 'Other' && !heardOther.value.trim()) { msg.textContent = 'Please type where you got to know about us.'; msg.classList.add('bad'); return; }
    if (!mobVal() && (newUser || !p.mobile)) miss.push('mobile');
    if (miss.length) { msg.textContent = 'Please fill in: ' + miss.map(k => LBL[k] || 'Mobile number').join(', ') + '. All details are required.'; msg.classList.add('bad'); return; }
    if (mobVal() && !/^[6-9]\d{9}$/.test(mobVal())) { msg.textContent = 'Please enter a 10-digit Indian mobile number.'; msg.classList.add('bad'); mobIn.focus(); return; }
    btn.disabled = true; const t0 = btn.textContent; btn.textContent = 'Saving…';
    try {
      const dob = dobIn && dobIn.value ? dobIn.value : null;
      if (dob && (dob > today || dob < '1950-01-01')) { msg.textContent = 'Please check the date of birth.'; msg.classList.add('bad'); btn.disabled = false; btn.textContent = t0; return; }
      const args = { p_full_name: val('full_name'), p_school: val('school'), p_class: student ? val('class') : (p.class || null), p_stream: student ? val('stream') : (p.stream || null), p_category: student ? val('category') : null, p_gender: student ? val('gender') : null, p_heard_from: p.heard_from ? null : (F.heard_from.value || null), p_heard_other: p.heard_from ? null : (F.heard_from.value === 'Other' ? heardOther.value.trim() : null) };
      if (dob) args.p_dob = dob;   /* sent only when filled */
      const oldDb = e => /find the function|schema cache/i.test(String(e && e.message));
      const mobChanged = '+91' + mobVal() !== (p.mobile || '+91');
      if (keys.some(k => !locked(k)) || !student || dob) try { await rpc('update_my_profile', args); }
      catch (e0) {   /* the database has not been updated with the newest fields yet: save the rest of the profile without them */
        if (!oldDb(e0)) throw e0;
        const { p_dob, ...noDob } = args; let saved = false;
        if (p_dob) { try { await rpc('update_my_profile', noDob); saved = true; } catch (e1) { if (!oldDb(e1)) throw e1; } }
        if (!saved) { const { p_heard_from, p_heard_other, ...old } = noDob; await rpc('update_my_profile', old); }
      }
      if (mobChanged) { try { await rpc('set_my_mobile', { p_mobile: mobVal() }); } catch (e2) { if (!oldDb(e2)) throw e2; } }   /* before the owner runs the new schema.sql, the rest still saves */
      schools(true); await AU().refresh(); msg.textContent = 'Saved.'; msg.classList.add('ok');
      if (o.onSaved) o.onSaved();
    } catch (x) { msg.textContent = 'Could not save: ' + x.message; msg.classList.add('bad'); }
    btn.disabled = false; btn.textContent = t0;
  } },
    box('full_name'), box('school'),
    student ? h('div', { class: 'pt-row2' }, box('class'), box('stream')) : null,
    student ? h('div', { class: 'pt-row2' }, box('category'), box('gender')) : null,
    dobBox, mobBox,
    box('heard_from'),
    student && keys.some(k => locked(k)) ? h('p', { class: 'pt-hint', text: 'Saved details cannot be changed here. To move to another school, use "Request a school change" above. For other details, ask your teacher.' }) : null,
    student && keys.some(k => !locked(k)) ? h('div', { class: 'pt-note pt-warnnote', role: 'note' }, h('b', { text: 'Please check carefully before you continue. ' }), 'Once saved, you cannot change these details yourself. Only the admin can correct them.') : null,
    h('div', { class: 'pt-actions' }, btn), msg);
}
/* School once chosen: read-only, with a request to change it (approved by the admin). Only the admin changes their own directly. */
function schoolBox(p) {
  const wrap = h('div', { class: 'pt-fld' }, h('span', { text: 'School' }), h('div', { class: 'pt-ro', text: p.school }));
  if (p.school_request) {
    wrap.append(h('div', { class: 'pt-schreq' }, h('span', {}, 'Change requested to ', h('b', { text: p.school_request }), ' · waiting for approval by अंक-IT.'),
      h('button', { type: 'button', class: 'btn pt-mini', text: 'Cancel request', onclick: async e => {
        e.currentTarget.disabled = true;
        try { await rpc('request_school_change', { p_school: null }); await AU().refresh(); toast('Request cancelled'); pageProfile(); } catch (x) { toast(x.message); e.currentTarget.disabled = false; } } })));
  } else {
    if (p.school_note) wrap.append(h('p', { class: 'pt-note pt-warnnote', text: p.school_note }));
    wrap.append(h('small', {}, 'Your school can be changed only with approval. ',
      h('button', { type: 'button', class: 'pt-linkbtn', text: 'Request a school change', onclick: () => requestSchoolChange(p) })));
  }
  return wrap;
}
function requestSchoolChange(p) {
  const pick = schoolSelect('rqSchool', '', 'Choose the new school…', true, { notWorking: P().role !== 'student', noSchool: P().role === 'student' });
  const msg = h('p', { class: 'pt-msg', role: 'status' });
  modal('Request a school change', h('div', { class: 'pt-form' },
    h('p', {}, 'Your school now: ', h('b', { text: p.school })),
    h('div', { class: 'pt-fld' }, h('span', { text: 'New school' }), pick),
    h('p', { class: 'pt-hint', text: 'अंक-IT will check and approve the change. Until then your school stays the same.' + (p.role === 'teacher' ? ' After the change, your new school needs approval like before.' : '') }), msg),
    [{ text: 'Cancel', onclick: () => {} }, { text: 'Send request', pri: true, onclick: close => {
      const v = pick.value(); msg.className = 'pt-msg';
      if (!v) { msg.textContent = 'Choose the new school.'; msg.classList.add('bad'); return false; }
      rpc('request_school_change', { p_school: v }).then(async () => { close(); await AU().refresh(); toast('Request sent. You will see the new school after approval.'); pageProfile(); })
        .catch(x => { msg.textContent = x.message; msg.classList.add('bad'); });
      return false;
    } }]);
}
function profileMissing(p) {
  const keys = p.role === 'student' ? ['full_name', 'school', 'class', 'stream', 'category', 'gender'] : ['full_name', 'school'];
  return keys.filter(k => !p[k]);
}
/* Full-page step right after sign-in, shown until every required detail is filled. */
function onboard(root, done) {
  const p = P();
  root.textContent = '';
  root.append(h('div', { class: 'lg' },
    h('header', { class: 'lg-head' }, h('img', { src: 'img/ankit-logo-dark-sm.png?v=920', alt: 'अंक-IT', width: 139, height: 52 }), h('h1', { text: 'Welcome' + (p.full_name ? ', ' + p.full_name.split(' ')[0] : '') }),
      h('p', { text: p.role === 'student' ? 'Tell us about yourself to continue. All details are required.' : 'Tell us your school to continue.' })),
    h('main', { class: 'lg-main lg-wide' }, h('section', { class: 'lg-card pt-onb' }, h('h2', { text: 'Complete your profile' }),
      /* why we ask (owner's order, 30 Dec 2026, v1289) */
      h('div', { class: 'pt-note pt-why', role: 'note' }, h('b', { text: 'Why do we ask for these details?' }),
        h('span', { text: p.role === 'student' ? 'So that you can take tests, and your performance can be tracked and compared with students all over India.' : 'So that you can make tests for your students, and their performance can be tracked and compared with students all over India.' })),
      p.school_note && !p.school ? h('p', { class: 'pt-note pt-warnnote', text: p.school_note }) : null,
      profileForm(p, { big: true, submitText: 'Continue', onSaved: () => { if (!profileMissing(P()).length) done(); } }),
      h('button', { type: 'button', class: 'lg-btn lg-ghost', text: 'Sign out', onclick: () => AU().signOut() })))));
}
async function pageProfile() {
  const p = P(), avanti = !!p.avanti_id, plan = AU().perm.plan;
  /* Free accounts can ask the admin to switch Teacher <-> Student (for a wrong choice at sign-in). Premium and Avanti accounts cannot. */
  const eligible = plan === 'free' && !p.is_avanti && !avanti && !AU().perm.staff && !AU().perm.isAdmin && !!p.role;
  const rr = eligible ? await rpc('my_role_request').catch(() => null) : null;
  const toRole = p.role === 'teacher' ? 'Student' : 'Teacher';
  const roleBox = h('div', { class: 'pt-fld' }, h('p', { class: 'pt-hint', text: 'Your role is chosen once and cannot be edited.' + (eligible ? '' : ' Premium and Avanti accounts keep their role.') }),
    eligible ? (rr && rr.status === 'pending' ? h('p', { class: 'pt-note', text: 'You asked to become a ' + (rr.to_role === 'teacher' ? 'Teacher' : 'Student') + '. The admin will answer soon.' })
      : h('button', { type: 'button', class: 'pt-linkbtn', text: 'Chose the wrong role? Ask to become a ' + toRole, onclick: () => {
        const note = h('textarea', { class: 'pt-in', rows: 2, maxlength: 300, placeholder: 'Optional: tell us what happened' }), msg = h('p', { class: 'pt-msg', role: 'status' });
        modal('Ask to become a ' + toRole, h('div', { class: 'pt-form' }, h('p', { text: 'The admin will check and change your role. Only Free accounts can ask, and only if the role was chosen by mistake.' }), note, msg),
          [{ text: 'Cancel', onclick: () => {} }, { text: 'Send request', pri: true, onclick: close => { rpc('request_role_change', { p_note: note.value.trim() || null }).then(() => { close(); toast('Request sent'); pageProfile(); }).catch(x => { msg.textContent = x.message; msg.className = 'pt-msg bad'; }); return false; } }]);
      } })) : null);
  const ro = (label, value) => h('div', { class: 'pt-fld' }, h('span', { text: label }), h('div', { class: 'pt-ro', text: value || '—' }));
  const account = card(h('h2', { text: 'Account' }),
    ro('Signed in as', avanti ? p.avanti_id : p.email),
    ro('Role', p.role === 'teacher' ? 'Teacher' : 'Student'),
    !AU().perm.isAdmin && p.school ? ro('School approval', p.school_approved ? 'Approved by अंक-IT' : 'Waiting for approval by अंक-IT. ' + (p.role === 'teacher' ? 'Until then you cannot see or add students or make tests.' : 'Until then tests are not shown.')) : null,
    ro('Plan', { free: 'Free', premium: 'Premium', staff: 'Staff (full access)' }[plan] + (plan === 'premium' && p.premium_until ? ' · until ' + day(p.premium_until) : '')),
    roleBox,
    h('div', { class: 'pt-actions' }, plan === 'free' ? link('#/membership', '★ Purchase membership', 'btn pt-gold') : null, h('button', { type: 'button', class: 'btn', text: 'Logout', onclick: () => AU().signOut() })));
  show(head(avanti ? 'Your profile' : 'Edit profile', avanti ? 'These details come from Avanti records.' : 'Your name and school appear on test results. All details are required.'),
    h('div', { class: 'pt-grid2' }, card(h('h2', { text: 'Your details' }), profileForm(p, { onSaved: () => {} })), account));
}

/* ---------- Membership (Razorpay) ---------- */
/* ---------- Membership: a pricing page for teachers and for students ---------- */
const MI = (d) => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const MICON = {
  pdf: MI('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>'),
  share: MI('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'),
  folder: MI('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 13h8"/>'),
  users: MI('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 5.2a3 3 0 0 1 0 5.6M18 19a5 5 0 0 0-2.5-4.3"/>'),
  upload: MI('<path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
  chart: MI('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  copy: MI('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
  trophy: MI('<path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M17 5h3a3 3 0 0 1-3 4M7 5H4a3 3 0 0 0 3 4"/>'),
  target: MI('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>'),
  print: MI('<path d="M7 9V3.5h10V9"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>'),
  phone: MI('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/>'),
  bolt: MI('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
  lock: MI('<rect x="4" y="10.5" width="16" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>'),
  cal: MI('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
  upi: MI('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>')
};
const HERO_ART = `<svg viewBox="0 0 320 240" role="img" aria-label="PDF worksheets, a results chart and a crown" class="mb-art">
  <defs><linearGradient id="mbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#e1a11c"/></linearGradient></defs>
  <g transform="rotate(-8 120 130)"><rect x="40" y="46" width="128" height="166" rx="12" fill="#ffffff" opacity=".18"/></g>
  <g><rect x="62" y="38" width="132" height="172" rx="12" fill="#ffffff"/><rect x="62" y="38" width="132" height="34" rx="12" fill="#1f3f95"/><rect x="62" y="60" width="132" height="12" fill="#1f3f95"/>
    <text x="78" y="61" font-family="Inter,system-ui,sans-serif" font-size="13" font-weight="700" fill="#ffffff">DPP · 12M18</text>
    <rect x="78" y="86" width="98" height="7" rx="3.5" fill="#d6dcec"/><rect x="78" y="100" width="76" height="7" rx="3.5" fill="#d6dcec"/>
    <circle cx="84" cy="124" r="5" fill="#1f3f95"/><rect x="95" y="120" width="80" height="7" rx="3.5" fill="#e6eaf4"/>
    <circle cx="84" cy="142" r="5" fill="#d6dcec"/><rect x="95" y="138" width="64" height="7" rx="3.5" fill="#e6eaf4"/>
    <circle cx="84" cy="160" r="5" fill="#d6dcec"/><rect x="95" y="156" width="72" height="7" rx="3.5" fill="#e6eaf4"/>
    <rect x="78" y="182" width="44" height="16" rx="8" fill="#e5484d"/><text x="88" y="194" font-family="Inter,system-ui,sans-serif" font-size="10" font-weight="800" fill="#fff">PDF</text></g>
  <g><rect x="176" y="104" width="118" height="96" rx="12" fill="#ffffff"/>
    <rect x="194" y="160" width="14" height="26" rx="3" fill="#8aa9ff"/><rect x="214" y="146" width="14" height="40" rx="3" fill="#5b7fe0"/><rect x="234" y="130" width="14" height="56" rx="3" fill="#1f3f95"/><rect x="254" y="118" width="14" height="68" rx="3" fill="url(#mbg)"/>
    <text x="194" y="124" font-family="Inter,system-ui,sans-serif" font-size="10" font-weight="700" fill="#66728b">RANK</text></g>
  <g transform="translate(232 22)"><circle cx="34" cy="34" r="34" fill="url(#mbg)"/><path d="M14 44l5-20 10 9 5-13 5 13 10-9 5 20z" fill="#fff"/><rect x="14" y="46" width="40" height="5" rx="2.5" fill="#fff"/></g>
</svg>`;
function membershipContent(teacher) {
  return teacher ? {
    eyebrow: 'Premium for teachers', title: 'Teach more. Prepare less.',
    lead: 'Practice questions, DPPs, handouts and solved PDFs, your whole school\'s students in one place, and results you can act on.',
    feats: [
      ['folder', 'Practice questions, DPPs and the Own DPP Maker', 'All practice questions from books and sheets, ready-made DPPs, and a maker to build your own practice sheet as a print-ready PDF.'],
      ['pdf', 'Every handout and solved PDFs', 'All handwritten handouts, and PDFs of papers, chapters and DPPs with worked solutions.'],
      ['share', 'Unlimited test links', 'Make tests for your class, batch or school and share one link with your students.'],
      ['users', 'Students/Teachers', 'Every student of your school by class, stream and session, with sign-in status, tests taken, average and last test.'],
      ['chart', 'Deeper results', 'Open any student\'s test history and report, and export your results to CSV.'],
      ['copy', 'Saved worksheets', 'Keep the question sets you build and reuse them for tests or downloads whenever you need them.']
    ],
    rows: [['All previous year questions with answers and solutions', 1, 1], ['PDFs of past papers and previous year questions, with answer key', 1, 1], ['Past papers, mocks and your own tests', 1, 1], ['First Class 11 and Class 12 handouts to view', 1, 1], ['Create online tests for your school (one test link as a trial)', 1, 1], ['Results of your own tests', 1, 1],
      ['Practice questions from books and sheets, with solutions', 0, 1], ['DPPs and the Own DPP Maker, with PDFs', 0, 1], ['PDFs with worked solutions (papers, chapters, DPPs)', 0, 1], ['Other students’ solutions and comments under each question', 0, 1], ['All handouts to view and download', 0, 1], ['Saved worksheets', 0, 1], ['Students/Teachers with performance', 0, 1],
      ['Unlimited test links for your school', 0, 1], ['Student-wise test history', 0, 1], ['Export results to CSV', 0, 1]],
    faq: [['Which PDFs are free?', 'Past papers and previous year questions, with the answer key. PDFs with worked solutions, practice questions, DPPs and handouts are part of Premium.'], ['Do my students need Premium to take my tests?', 'Yes. Only Premium students of your school, class and batch can take tests made by teachers. Free students can take past papers and mocks from the Tests/Exams page.'], ['Can I use it on my phone?', 'Yes. Everything works on phones, and PDFs open in any PDF app.'], ['Is the payment refundable?', 'No. A payment is final once it goes through, so try the Free plan first.']]
  } : {
    eyebrow: 'Premium for students', title: 'Practise anywhere. Know where you stand.',
    lead: 'Practice questions, DPPs, every handout and solved PDFs, mocks with the source and difficulty you choose, and your rank among every student who took the test.',
    feats: [
      ['pdf', 'Practice questions and DPPs', 'All practice questions from books and sheets, ready-made DPPs and the Own DPP Maker, with answer keys and full solutions.'],
      ['target', 'Mocks your way', 'Chapter-wise and full-length mocks and your own tests with PYQ, practice or a mix, a difficulty slider and JEE Advanced Paper 1 and 2.'],
      ['phone', 'Every handout, offline', 'View all handwritten handouts and keep the PDFs on your phone to practise without the internet.'],
      ['print', 'Solved PDFs', 'Papers, chapters and DPPs as PDFs with worked solutions, ready to print.'],
      ['trophy', 'Rank among all students', 'See where you stand among everyone who took the test, not just your school.'],
      ['chart', 'Compare with the top', 'See the average and the top score of all students on every test you take.']
    ],
    rows: [['All previous year questions with answers and solutions', 1, 1], ['Every test: past papers, chapter-wise and full-length mocks, must-solve tests (from PYQs)', 1, 1], ['Your own tests from previous year questions', 1, 1], ['Question-wise review and topic analysis', 1, 1], ['Rank in your school', 1, 1], ['PDFs of past papers and previous year questions, with answer key', 1, 1], ['First Class 11 and Class 12 handouts to view', 1, 1],
      ['Practice questions from books and sheets, with solutions', 0, 1], ['DPPs and the Own DPP Maker, with PDFs', 0, 1], ['PDFs with worked solutions (papers, chapters, DPPs)', 0, 1], ['Other students’ solutions and comments under each question', 0, 1], ['Non-PYQ or Mix questions in any test (Free: PYQ only)', 0, 1], ['All handouts to view and download', 0, 1], ['Take your school\'s tests', 0, 1],
      ['Rank among all students', 0, 1], ['Average and top score of all students', 0, 1]],
    faq: [['Which PDFs are free?', 'Past papers and previous year questions, with the answer key. PDFs with worked solutions, practice questions, DPPs and handouts are part of Premium.'], ['I am on the Avanti list. Do I need to pay?', 'No. Students on the Avanti list get Premium free. Sign in with your Avanti ID.'], ['Can I use it on my phone?', 'Yes. Everything works on phones, and PDFs open in any PDF app.'], ['Is the payment refundable?', 'No. A payment is final once it goes through, so try the Free plan first.']]
  };
}
async function pageMembership() {
  const p = P(), plan = AU().perm.plan;
  show(loading());
  const { data: pays } = await fresh(sb().from('payments').select('order_id,payment_id,amount_paise,status,created_at,paid_at').order('created_at', { ascending: false }).limit(20));
  const teacher = p.role === 'teacher', price = Math.round((p.price_paise || (teacher ? 59900 : 29900)) / 100), perDay = (price / 365).toFixed(2).replace(/\.?0+$/, '');
  const C = membershipContent(teacher);
  const included = plan === 'staff' || p.is_avanti, active = plan === 'premium' && !p.is_avanti;
  const daysLeft = active && p.premium_until ? Math.max(0, Math.ceil((Date.parse(p.premium_until) - Date.now()) / 864e5)) : 0;
  const msg = h('p', { class: 'pt-msg mb-msg', role: 'status' });
  const payBtn = () => h('button', { type: 'button', class: 'btn pt-gold mb-cta', onclick: e => pay(e.currentTarget, msg) }, active ? 'Renew for 1 more year · ₹' + price : 'Get Premium · ₹' + price);
  const trust = h('ul', { class: 'mb-trust' }, [['lock', 'Secure payment by Razorpay'], ['upi', 'UPI, cards, net banking'], ['bolt', 'Starts instantly'], ['cal', '1 year · no auto-renewal']].map(([i, t]) => h('li', {}, h('span', { html: MICON[i] }), t)).concat(h('li', {}, h('span', { html: MICON.lock }), h('a', { href: '/refund-policy', target: '_blank', rel: 'noopener', text: 'No refund once paid' }))));
  const heroText = included
    ? [h('span', { class: 'mb-eyebrow', text: plan === 'staff' ? 'अंक-IT' : 'Avanti student' }), h('h1', { text: 'Premium is included for you' }),
       h('p', { class: 'mb-lead', text: plan === 'staff' ? 'Your @avantifellows.org account has full access to everything. No payment is needed.' : 'Students on the Avanti list get Premium free. Everything below is already yours.' })]
    : active
      ? [h('span', { class: 'mb-eyebrow', text: C.eyebrow }), h('h1', { text: 'You are on Premium' }),
         h('p', { class: 'mb-lead', text: 'Active until ' + day(p.premium_until) + ' (' + daysLeft + ' day' + (daysLeft === 1 ? '' : 's') + ' left). Renewing adds one more year on top of the time you have left.' }), h('div', { class: 'mb-buy' }, payBtn(), msg)]
      : [h('span', { class: 'mb-eyebrow', text: C.eyebrow }), h('h1', { text: C.title }), h('p', { class: 'mb-lead', text: C.lead }),
         h('div', { class: 'mb-price' }, h('span', { class: 'mb-cur', text: '₹' }), h('strong', { text: price }), h('span', { class: 'mb-per' }, h('b', { text: 'for 1 year' }), h('small', { text: 'about ₹' + perDay + ' a day' }))),
         h('div', { class: 'mb-buy' }, payBtn(), msg)];
  const hero = h('section', { class: 'mb-hero' }, h('div', { class: 'mb-hero-text' }, heroText, included ? null : trust), h('div', { class: 'mb-hero-art', html: HERO_ART }));
  const feats = h('section', { class: 'mb-sec' }, h('h2', { class: 'mb-h2', text: included || active ? 'What you get with Premium' : 'Everything you get with Premium' }),
    h('div', { class: 'mb-feats' }, C.feats.map(([i, t, d]) => h('article', { class: 'mb-feat' }, h('span', { class: 'mb-ic', html: MICON[i] }), h('h3', { text: t }), h('p', { text: d })))));
  const tick = v => h('td', { class: v ? 'mb-yes' : 'mb-no', 'aria-label': v ? 'Included' : 'Not included', text: v ? '✓' : '—' });
  const compare = h('section', { class: 'mb-sec' }, h('h2', { class: 'mb-h2', text: 'Free and Premium, side by side' }),
    h('div', { class: 'pt-tw mb-tw' }, h('table', { class: 'mb-table' }, h('thead', {}, h('tr', {}, h('th', { text: '' }), h('th', { text: 'Free' }), h('th', { class: 'mb-prem' }, 'Premium', h('small', { text: '₹' + price + ' / year' })))),
      h('tbody', {}, C.rows.map(([t, f, pr]) => h('tr', { class: f ? null : 'mb-only' }, h('td', { text: t }), tick(f), tick(pr)))))));
  const steps = h('section', { class: 'mb-sec mb-steps' }, [['1', 'Pay with UPI or card', 'Razorpay opens. Pay ₹' + price + ' with GPay, PhonePe, Paytm, a card or net banking.'], ['2', 'Premium starts at once', 'The server checks the payment and switches your account to Premium in seconds.'], ['3', 'Use it for a full year', 'Valid for 365 days. It does not renew by itself, and no card details are saved.']]
    .map(([n, t, d]) => h('div', { class: 'mb-step' }, h('span', { class: 'mb-n', text: n }), h('div', {}, h('h3', { text: t }), h('p', { text: d })))));
  const faq = h('section', { class: 'mb-sec' }, h('h2', { class: 'mb-h2', text: 'Questions' }), h('div', { class: 'pt-faq' },
    C.faq.concat([['Will it renew automatically?', 'No. Premium lasts one year from the day you pay. Renew whenever you want; extra time is added on top.'],
      ['Money was taken but I am still on Free.', 'Wait two minutes and refresh the page. If it is still Free, write to us from Help & Support with the payment ID shown below in Payment history.']])
      .map(([q, a]) => h('details', {}, h('summary', { text: q }), h('p', { text: a })))));
  const band = included || active ? null : h('section', { class: 'mb-band' }, h('div', {}, h('h2', { text: teacher ? 'Ready for a better teaching year?' : 'Ready to practise smarter?' }), h('p', { text: '₹' + price + ' for a full year · about ₹' + perDay + ' a day' })), payBtn());
  const hist = (pays || []).length ? h('section', { class: 'mb-sec' }, h('h2', { class: 'mb-h2', text: 'Payment history' }), h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Date', 'Amount', 'Status', 'Payment ID'].map(t => h('th', { text: t })))),
    h('tbody', {}, pays.map(x => h('tr', {}, h('td', { text: when(x.created_at) }), h('td', { text: '₹' + num(x.amount_paise / 100, 2) }), h('td', {}, badge({ paid: 'Paid', failed: 'Failed', created: 'Not completed' }[x.status], { paid: 'ok', failed: 'bad' }[x.status])), h('td', { class: 'pt-mono', text: x.payment_id || '—' }))))))) : null;
  show(h('div', { class: 'mb' }, hero, feats, included ? null : compare, included ? null : steps, faq, band, hist));
}
let rzpP = null;
async function callPay(body) {
  const { data } = await sb().auth.getSession();
  const tok = data.session && data.session.access_token;
  const r = await fetch(AU().url + '/functions/v1/razorpay', { method: 'POST', headers: { apikey: AU().key, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Payment service error (' + r.status + ')');
  if (body && body.action === 'verify') flushEmails();   /* the receipt email */
  return j;
}
async function pay(btn, msg) {
  /* every Premium button of the page waits together (no second payment), and the message is brought into view */
  const busy = on => document.querySelectorAll('.mb-cta').forEach(b => { b.disabled = on; });
  msg.className = 'pt-msg mb-msg'; msg.textContent = 'Starting payment…'; busy(true); try { msg.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* optional */ }
  const still = AU().perm.plan === 'premium' ? ' Your Premium has not changed.' : ' You are still on the Free plan.';   /* a renewal that is not paid leaves the running Premium as it is */
  try {
    if (!rzpP) rzpP = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = res; s.onerror = () => { rzpP = null; rej(new Error('Could not load Razorpay. Check your internet connection.')); }; document.head.append(s); });
    await rzpP;
    const before = String((AU().profile || {}).premium_until || '');   /* a renewal: Premium is already on, so the end date must move */
    const o = await callPay({ action: 'create-order' });
    msg.textContent = 'Complete the payment in the Razorpay window.';
    const rz = new window.Razorpay({
      key: o.key_id, order_id: o.order_id, amount: o.amount, currency: o.currency, name: 'अंक-IT', description: 'Mathematics Dashboard · Premium (1 year)',
      prefill: { name: o.name || '', email: o.email || '' }, theme: { color: '#1f3f95' },
      handler: async resp => {
        msg.textContent = 'Confirming your payment with the server…';
        try { const v = await callPay(Object.assign({ action: 'verify' }, resp)); if (v.status === 'failed') throw new Error('the payment failed'); await waitPremium(v.status === 'paid', before); msg.textContent = 'Payment confirmed. Premium is now active.'; msg.classList.add('ok'); toast('Premium is active. Thank you!'); setTimeout(() => location.reload(), 1200); }
        catch (e) { msg.textContent = 'We could not confirm the payment yet: ' + e.message + '. If money was taken, Premium starts automatically within a few minutes.'; msg.classList.add('bad'); busy(false); }
      },
      modal: { ondismiss: () => { msg.textContent = 'Payment was not completed.' + still; busy(false); } }
    });
    rz.on('payment.failed', r => { msg.textContent = 'Payment failed: ' + ((r && r.error && r.error.description) || 'please try again').replace(/[.\s]+$/, '') + '.' + still; msg.classList.add('bad'); busy(false); });
    rz.open();
  } catch (e) { msg.textContent = e.message; msg.classList.add('bad'); busy(false); }
}
async function waitPremium(sure, before) {
  for (let i = 0; i < (sure ? 2 : 10); i++) {
    const p = await AU().refresh();
    if (p.plan === 'staff' || p.plan === 'premium' && (sure || !before || String(p.premium_until || '') !== before)) return;
    await new Promise(r => setTimeout(r, 2000));
  }
  throw new Error('the server has not confirmed it yet');
}

/* ---------- Saved worksheets ---------- */
async function myWorksheets() {
  const { data, error } = await fresh(sb().from('worksheets').select('id,title,question_ids,updated_at').order('updated_at', { ascending: false }));
  if (error) throw new Error(error.message);
  return data || [];
}
/* a small pop-up menu under a button (Export, More) */
function dropMenu(btn, items) {
  const old = document.querySelector('.pt-dmenu'); if (old) { const same = old.owner === btn; old.remove(); if (same) return; }
  const m = h('div', { class: 'pt-dmenu', role: 'menu' }, items.filter(Boolean).map(it => it === '-' ? h('div', { class: 'pt-dsep', role: 'separator' })
    : h('button', { type: 'button', role: it.keep ? 'menuitemcheckbox' : 'menuitem', 'aria-checked': it.keep ? String(!!(it.check && it.check())) : null, 'data-pp': it.pp || null, class: 'pt-ditem' + (it.keep ? ' pt-dtog' : '') + (it.bad ? ' bad' : '') + (it.good ? ' good' : '') + (it.red ? ' red' : ''), onclick: e => { if (it.keep) { it.onclick(e.currentTarget); return; } close(); it.onclick(); } }, it.icon ? h('span', { class: 'pt-dic', html: it.icon }) : null, h('span', { class: 'pt-dtx' }, h('b', { text: it.text }), it.sub ? h('small', { text: it.sub }) : null))));
  m.owner = btn; document.body.append(m);
  const r = btn.getBoundingClientRect(), w = m.offsetWidth;
  m.style.top = Math.min(window.innerHeight - m.offsetHeight - 8, r.bottom + 6) + 'px';
  m.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)) + 'px';
  btn.setAttribute('aria-expanded', 'true');
  const out = e => { if (!m.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); }, key = e => { if (e.key === 'Escape') { close(); btn.focus(); } };
  function close() { m.remove(); btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', out, true); document.removeEventListener('keydown', key, true); window.removeEventListener('scroll', close, true); }
  setTimeout(() => { document.addEventListener('click', out, true); document.addEventListener('keydown', key, true); window.addEventListener('scroll', close, true); }, 0);
  const first = m.querySelector('button'); if (first) first.focus();
}
const IC = {
  key: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/></svg>',
  pdf: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4"/><path d="M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"/></svg>', docx: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>', pptx: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8M8 9h5M8 12h8"/></svg>', print: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3h10v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>', link: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/></svg>',
  share: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  edit: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  del: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg>',
  rename: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7V5h16v2M12 5v14M9 19h6"/></svg>',
  eye: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  power: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v9"/><path d="M18.4 6.6a8 8 0 1 1-12.8 0"/></svg>',
  more: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>'
};
/* Share a worksheet as a PDF: the phone's share sheet when it can attach files, otherwise download + WhatsApp / email */
async function shareWorksheet(w) {
  if (!can('share')) { toast('Sharing needs a Premium membership.'); return; }
  toast('Preparing the PDF…');
  let r; try { r = await TE().pdfIds(w.question_ids, w.title, w.label, w.info, w.subLine, w.opts); } catch (e) { toast('Could not make the PDF: ' + (e && e.message ? e.message : 'try again')); return; }
  if (r) shareReady(r.blob, r.file, w.title);
}
/* "PDF ready" box used by every share button on the site. The share sheet needs a fresh click, so it opens from here. */
function shareReady(blob, fileName, title) {
  if (!can('share')) { toast('Sharing needs a Premium membership.'); return; }
  const file = new File([blob], fileName, { type: 'application/pdf' }), url = URL.createObjectURL(blob), text = title + ' (अंक-IT)';
  const canFiles = !!(navigator.canShare && (() => { try { return navigator.canShare({ files: [file] }); } catch (e) { return false; } })());
  const msg = h('p', { class: 'pt-msg', role: 'status' });
  const sizeKb = Math.max(1, Math.round(blob.size / 1024));
  modal('Share "' + title + '"', h('div', { class: 'pt-form pt-share' },
    h('div', { class: 'pt-sharefile' }, h('span', { html: IC.pdf }), h('div', {}, h('b', { text: fileName }), h('small', { text: (sizeKb > 1024 ? (sizeKb / 1024).toFixed(1) + ' MB' : sizeKb + ' KB') + ' · PDF' }))),
    canFiles ? h('button', { type: 'button', class: 'btn pri pt-big', onclick: async () => { try { await navigator.share({ files: [file], title, text }); msg.textContent = 'Shared.'; msg.className = 'pt-msg ok'; } catch (e) { if (!e || e.name !== 'AbortError') { msg.textContent = 'This device could not open the share sheet. Download the PDF and attach it instead.'; msg.className = 'pt-msg bad'; } } } }, h('span', { html: IC.share }), 'Share with an app…') : null,
    h('div', { class: 'pt-actions' },
      h('a', { class: 'btn' + (canFiles ? '' : ' pri'), href: url, download: fileName }, h('span', { html: IC.down }), 'Download PDF'),
      h('a', { class: 'btn', href: 'https://wa.me/?text=' + encodeURIComponent(text), target: '_blank', rel: 'noopener', text: 'WhatsApp' }),
      h('a', { class: 'btn', href: 'https://mail.google.com/mail/?view=cm&fs=1&su=' + encodeURIComponent(text) + '&body=' + encodeURIComponent('Please find the PDF attached: ' + fileName), target: '_blank', rel: 'noopener', text: 'Gmail' })),
    h('p', { class: 'pt-hint', text: canFiles ? '"Share with an app" sends the PDF itself. WhatsApp and Gmail open a message: attach the downloaded PDF there.' : 'Download the PDF first, then attach it in the WhatsApp or Gmail message that opens.' }), msg),
    [{ text: 'Done', pri: false, onclick: () => { setTimeout(() => URL.revokeObjectURL(url), 120000); } }]);
}
async function pageWorksheets() {
  if (!can('worksheets')) return nope('Saved worksheets are for Premium teachers', 'Upgrade to keep question lists as worksheets and reuse them in tests.');
  show(head('Saved worksheets', 'Question lists you kept from the Question Bank or the test maker.'), loading());
  const list = await myWorksheets();
  const rename = async w => { const t = await promptBox('Rename worksheet', 'Title', w.title); if (!t) return; const { error } = await sb().from('worksheets').update({ title: t, updated_at: new Date().toISOString() }).eq('id', w.id); if (error) toast('Could not rename: ' + error.message); else pageWorksheets(); };
  const del = async w => { if (!await confirmBox('Delete worksheet?', '"' + w.title + '" will be deleted. Tests made from it are not affected.', 'Delete', true)) return; const { error } = await sb().from('worksheets').delete().eq('id', w.id); if (error) toast('Could not delete: ' + error.message); else { toast('Worksheet deleted'); pageWorksheets(); AU().renderMenu(); } };
  const exportBtn = w => can('pdf') ? h('button', { type: 'button', class: 'btn pt-split', 'aria-haspopup': 'menu', 'aria-expanded': 'false', onclick: e => dropMenu(e.currentTarget, [
      { icon: IC.pdf, text: 'Download PDF', sub: 'Print-ready', onclick: () => TE().exportIds(w.question_ids, w.title, 'pdf') },
      can('docx') ? { icon: IC.docx, text: 'Download Word', sub: 'Editable document', onclick: () => TE().exportIds(w.question_ids, w.title, 'docx') } : null,
      can('pptx') ? { icon: IC.pptx, text: 'Download PowerPoint', sub: 'One question per slide', onclick: () => TE().exportIds(w.question_ids, w.title, 'pptx') } : null,
      can('share') ? '-' : null,
      can('share') ? { icon: IC.share, text: 'Share PDF…', sub: 'WhatsApp, email or your phone’s apps', onclick: () => shareWorksheet(w) } : null]) },
    h('span', { html: IC.down }), 'Export', h('span', { class: 'pt-caret', 'aria-hidden': 'true', text: '▾' })) : null;
  const moreBtn = w => h('button', { type: 'button', class: 'btn pt-iconbtn', title: 'More', 'aria-label': 'More actions for ' + w.title, 'aria-haspopup': 'menu', 'aria-expanded': 'false', html: IC.more,
    onclick: e => dropMenu(e.currentTarget, [{ icon: IC.edit, text: 'Edit questions', onclick: () => { location.hash = '#/ws-edit/' + w.id; } }, { icon: IC.rename, text: 'Rename', onclick: () => rename(w) }, { icon: IC.del, text: 'Delete', bad: true, onclick: () => del(w) }]) });
  const body = list.length ? h('div', { class: 'pt-cards' }, list.map(w => card(
    h('div', { class: 'pt-ct' }, h('h3', { text: w.title }), moreBtn(w)),
    h('p', { class: 'pt-meta' }, h('b', { text: w.question_ids.length }), ' questions · updated ' + when(w.updated_at)),
    h('div', { class: 'pt-actions pt-wsact' },
      h('button', { type: 'button', class: 'btn', text: 'View questions', onclick: () => previewIds(w.title, w.question_ids) }),
      exportBtn(w))))) :
    empty('No saved worksheets yet', 'In the Question Bank, tick questions and press "Save as worksheet". You can also save the questions of a test while creating it.', h('button', { type: 'button', class: 'btn pri', text: 'Open Question Bank', onclick: () => { leave(); TE().setTab('qb'); } }));
  show(head('Saved worksheets', list.length + ' worksheet' + (list.length === 1 ? '' : 's') + ' · question lists you kept from the Question Bank or the test maker'), body);
}
async function saveWorksheet(ids, name) {
  if (!can('worksheets')) { toast('Saved worksheets are for Premium teachers.'); return; }
  let list = []; try { list = await myWorksheets(); } catch (e) { /* save as new */ }
  const title = h('input', { type: 'text', class: 'pt-in', value: name || 'Worksheet', maxlength: 200 });
  const pick = h('select', { class: 'pt-in' }, h('option', { value: '', text: 'A new worksheet' }), list.map(w => h('option', { value: w.id, text: 'Add to: ' + w.title + ' (' + w.question_ids.length + ')' })));
  const tf = h('label', { class: 'pt-fld' }, h('span', { text: 'Worksheet title' }), title);
  pick.addEventListener('change', () => { tf.hidden = !!pick.value; });
  const body = h('div', { class: 'pt-form' }, list.length ? h('label', { class: 'pt-fld' }, h('span', { text: 'Save in' }), pick) : null, tf,
    h('p', { class: 'pt-hint', text: ids.length + ' question' + (ids.length === 1 ? '' : 's') + ' ticked. A worksheet can hold up to 300 questions.' }));
  modal('Save as worksheet', body, [{ text: 'Cancel', onclick: () => {} }, { text: 'Save', pri: true, onclick: () => {
    if (pick.value) {
      const w = list.find(x => x.id === pick.value); if (!w) return false;
      const merged = w.question_ids.concat(ids.filter(i => !w.question_ids.includes(i)));
      const added = Math.min(merged.length, 300) - w.question_ids.length;
      sb().from('worksheets').update({ question_ids: merged.slice(0, 300), updated_at: new Date().toISOString() }).eq('id', w.id)
        .then(({ error }) => toast(error ? 'Could not save: ' + error.message : added > 0 ? 'Added ' + added + ' question' + (added === 1 ? '' : 's') + ' to "' + w.title + '".' + (merged.length > 300 ? ' (Limit of 300 reached.)' : '') : 'These questions are already in "' + w.title + '".'));
      return;
    }
    const t = title.value.trim(); if (!t) { title.focus(); return false; }
    sb().from('worksheets').insert({ title: t, question_ids: ids.slice(0, 300) }).then(({ error }) => {
      if (error) toast('Could not save the worksheet: ' + error.message); else { toast('Saved "' + t + '" (' + Math.min(ids.length, 300) + ' questions' + (ids.length > 300 ? ', the first 300 of ' + ids.length : '') + ') in Saved worksheets.'); AU().renderMenu(); }
    });
  } }]);
}
/* Edit a saved worksheet: title, order of questions, remove questions, add questions by ID */
async function pageWsEdit(id) {
  if (!can('worksheets')) return nope('Saved worksheets are for Premium teachers', 'Upgrade to keep question lists as worksheets and reuse them in tests.');
  show(head('Edit worksheet', ''), loading());
  const { data: w, error } = await fresh(sb().from('worksheets').select('id,title,question_ids,updated_at').eq('id', id).maybeSingle());
  if (error) throw new Error(error.message);
  if (!w) return show(head('Edit worksheet', ''), empty('Worksheet not found', 'It may have been deleted.', h('button', { type: 'button', class: 'btn pri', text: 'Back to Saved worksheets', onclick: () => { location.hash = '#/worksheets'; } })));
  const B = await fresh(TE().bank());
  await fresh(fillQs(w.question_ids.map(i => B.byId.get(i))));
  let ids = w.question_ids.slice(), dirty = false;
  const title = h('input', { type: 'text', class: 'pt-in', value: w.title, maxlength: 200, oninput: () => { dirty = true; } });
  const count = h('span', { class: 'pt-wse-count' });
  const list = h('div', { class: 'pt-plist pt-wse-list' });
  const addIn = h('input', { type: 'text', class: 'pt-in', placeholder: 'Question IDs, separated by commas or spaces' });
  const addMsg = h('p', { class: 'pt-hint' });
  const ctl = (label, text, fn, dis, bad) => h('button', { type: 'button', class: 'btn pt-wse-b' + (bad ? ' bad' : ''), title: label, 'aria-label': label, text, disabled: dis || null, onclick: fn });
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; dirty = true; draw(); };
  function draw() {
    count.textContent = ids.length + ' question' + (ids.length === 1 ? '' : 's');
    list.textContent = '';
    if (!ids.length) list.append(h('p', { class: 'pt-hint', text: 'No questions left. Add some by ID below, or from the Question Bank.' }));
    ids.forEach((qid, i) => {
      const q = B.byId.get(qid);
      const tools = h('span', { class: 'pt-wse-tools' }, ctl('Move up', '↑', () => move(i, -1), i === 0), ctl('Move down', '↓', () => move(i, 1), i === ids.length - 1),
        ctl('Remove question ' + (i + 1), 'Remove', () => { ids.splice(i, 1); dirty = true; draw(); }, false, true));
      list.append(q ? qCard(snap(q), i, { right: tools, answer: q.a, extra: h('p', { class: 'pt-hint', text: 'ID ' + qid }) })
        : h('article', { class: 'pt-q' }, h('div', { class: 'pt-qh' }, h('strong', { text: 'Q' + (i + 1) }), h('span', { class: 'pt-hint', text: 'Question ' + qid + ' is no longer in the Question Bank' }), tools)));
    });
    mathIn(list);
  }
  const add = async () => {
    const want = addIn.value.split(/[\s,;]+/).map(x => x.trim()).filter(Boolean);
    const ok = [], bad = [], dup = [];
    want.forEach(x => { const q = B.byId.get(x) || B.byId.get(x.toUpperCase()); const k = q ? q.i : null; if (!k) bad.push(x); else if (ids.includes(k) || ok.includes(k)) dup.push(x); else ok.push(k); });
    const room = 300 - ids.length, take = ok.slice(0, Math.max(0, room));
    try { await fillQs(take.map(i => B.byId.get(i))); } catch (e) { addMsg.textContent = 'Could not load those questions. Check your connection and try again.'; return; }
    ids = ids.concat(take); if (take.length) dirty = true;
    addMsg.textContent = [take.length ? 'Added ' + take.length + '.' : '', dup.length ? 'Already in the worksheet: ' + dup.join(', ') + '.' : '', bad.length ? 'Not found: ' + bad.join(', ') + '.' : '', ok.length > take.length ? 'The limit is 300 questions.' : ''].filter(Boolean).join(' ');
    if (take.length) addIn.value = bad.join(', ');
    draw();
  };
  addIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
  const save = async btn => {
    const t = title.value.trim(); if (!t) { title.focus(); toast('Give the worksheet a title'); return; }
    if (!ids.length) { toast('A worksheet needs at least one question. Delete it from Saved worksheets instead.'); return; }
    btn.disabled = true;
    const { error: e } = await sb().from('worksheets').update({ title: t, question_ids: ids, updated_at: new Date().toISOString() }).eq('id', w.id);
    btn.disabled = false;
    if (e) { toast('Could not save: ' + e.message); return; }
    dirty = false; toast('Worksheet saved'); location.hash = '#/worksheets';
  };
  const cancel = async () => { if (dirty && !await confirmBox('Discard changes?', 'Your changes to this worksheet will be lost.', 'Discard', true)) return; location.hash = '#/worksheets'; };
  show(head('Edit worksheet', 'Change the title, reorder or remove questions, or add more.'),
    card(h('label', { class: 'pt-fld' }, h('span', { text: 'Title' }), title),
      h('div', { class: 'pt-fld' }, h('span', { text: 'Add questions by ID' }), h('div', { class: 'pt-wse-add' }, addIn, h('button', { type: 'button', class: 'btn', text: 'Add', onclick: add })), addMsg),
      h('p', { class: 'pt-hint', text: 'To add questions from the Question Bank, tick them there and press "Save as worksheet", then choose this worksheet.' })),
    h('div', { class: 'pt-wse-head' }, h('h3', { text: 'Questions' }), count), list,
    h('div', { class: 'pt-wse-bar' }, h('button', { type: 'button', class: 'btn', text: 'Cancel', onclick: cancel }), h('button', { type: 'button', class: 'btn pri', text: 'Save changes', onclick: e => save(e.currentTarget) })));
  draw();
}
let PREFILL = null;
function createTestFrom(ids, name) {
  if (!can('createTests')) { toast('Creating tests needs a Premium teacher membership.'); return; }
  PREFILL = { ids: ids.slice(), title: name || '' };
  if (location.hash === '#/create') route(); else location.hash = '#/create';
}
async function previewIds(title, ids) {
  const B = await fresh(TE().bank());
  const qs = await fillQs(ids.map(i => B.byId.get(i)).filter(Boolean)).then(l => l.map(snap));
  previewQs(title, qs, true);
}
function previewQs(title, qs, withAns) {
  const body = h('div', { class: 'pt-plist' }, qs.map((q, i) => qCard(q, i, { answer: withAns ? q.a : null })));
  modal(title + ' · ' + qs.length + ' questions', body, [{ text: 'Close', pri: true, onclick: () => {} }]);
  mathIn(body);
}

/* one question rendered (preview, report and exam) */
function qCard(q, i, o) {
  o = o || {};
  const opts = (q.o || []).map((t, k) => {
    const L = LETTERS[k], chosen = o.response && String(o.response).split(',').includes(L), right = o.answer && String(o.answer).toUpperCase().split(',').map(x => x.trim()).includes(L);
    return h('li', { class: 'pt-opt' + (right ? ' right' : '') + (chosen ? ' chosen' + (o.locked ? ' picked' : '') : '') }, h('b', { text: L }), h('span', { html: qText(t) }));
  });
  return h('article', { class: 'pt-q' + (o.status ? ' st-' + o.status : '') },
    h('div', { class: 'pt-qh' }, h('strong', { text: 'Q' + (i + 1) }), o.code ? h('span', { class: 'pt-code', title: 'Question code', text: o.code }) : null, badge(q.type || 'MCQ'), q.tp ? h('span', { class: 'pt-hint', text: q.tp }) : null, o.right),
    h('div', { class: 'pt-qt', html: qText(q.q, true) }), figure(q.f),
    opts.length ? h('ol', { class: 'pt-opts ' + optCls(q.o) }, opts) : null,
    o.answer != null && !(q.o || []).length ? h('p', { class: 'pt-ans' }, 'Answer: ', h('b', { text: o.answer })) : null,
    o.extra);
}

/* ---------- Create / edit test ---------- */
const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
const EXN = { Main: 'JEE Main', Adv: 'JEE Advanced', KCET: 'KCET', IAT: 'IAT', NDA: 'NDA' };
const paperKey = x => x.e + '|' + (x.y || '') + '|' + x.p;
function paperInfo(x) {
  const p = String(x.p || ''), m = /(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?,?\s+(\d{4})/.exec(p), y = (/\b(19|20)\d{2}\b/.exec(p) || [])[0] || x.y;
  const t = m && MON[m[2].toLowerCase()] != null ? Date.UTC(+m[3], MON[m[2].toLowerCase()], +m[1]) : y ? Date.UTC(+y, 4, 15) : 0;
  const sh = +((/shift\s*(\d)/i.exec(p) || /paper\s*(\d)/i.exec(p) || [])[1] || 0);
  /* the paper's name in every list: the exam first, then the date ("JEE Main 8 Apr 2026 Shift 2", like "JEE Advanced 2025 Paper 1") */
  const exL = /^(CBSE|ISC) 12$/.test(examOfQ(x)) ? examOfQ(x).replace(' 12', ' Class 12') : (examOfQ(x) || EXN[x.e] || x.e), hasEx = new RegExp('^' + exL.replace(/[-.\s]/g, '.?'), 'i').test(p) || /^(JEE|IIT|AIEEE|KCET|IAT|NDA|CBSE)/i.test(p);
  const label = (exL === 'CBSE Class 12' && /^CBSE\.12\.\d{4}\./.test(p) ? 'CBSE Class 12 ' + (x.y || '') + ' (' + p.replace(/^CBSE\.12\.\d{4}\./, '') + ')' : /\b(19|20)\d{2}\b/.test(p) ? (hasEx ? p : exL + ' ' + p) : exL + ' ' + (x.y || '') + ' · ' + p).trim();
  /* the heading of an export: the NAME of the paper (exam + year, e.g. "JEE Main 2024") and below it the date line (e.g. "9 Apr 2024 · Shift 2"); never the words "Question paper" */
  const ex = examOfQ(x), exName = /^(CBSE|ISC) 12$/.test(ex) ? ex.replace(' 12', ' Class 12') : (ex || EXN[x.e] || x.e), yr = y || '';
  const dateTxt = m ? (+m[1] + ' ' + m[2].charAt(0).toUpperCase() + m[2].slice(1, 3).toLowerCase() + ' ' + m[3]) : '';
  const title = (exName + (yr ? ' ' + yr : '')).trim();
  /* what is left of the paper's name after the exam, the year and the date: "Shift 2", "Paper 1", "Offline", "Screening", "NDA I", "65/1/1" */
  const rest = (m ? p.replace(m[0], ' ') : p).trim().replace(/^CBSE\.12\.\d{4}\./, '').replace(/^(JEE Main|JEE Advanced|IIT-JEE|IIT|AIEEE|KCET|IAT)\b/i, ' ').replace(/\b(19|20)\d{2}\b/g, ' ').replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
  const dateLine = [dateTxt, rest].filter(Boolean).join(' \u00b7 ') || 'Previous year paper';
  return { key: paperKey(x), e: x.e, label, title, dateLine, t, sh };
}
/* a question a test can mark: Numerical with a number, a range "a to b" or several accepted numbers "a or b" (the server grades them);
   options with letters A to D, or A to E when the question has 5 options (MSQ can have up to 5 correct) */
const NUM_ANS = /^(-?\d+(?:\.\d+)?(\s+or\s+-?\d+(?:\.\d+)?)*|-?\d+(?:\.\d+)?\s*to\s*-?\d+(?:\.\d+)?)$/i;
const GRADE_T = ['MCQ', 'MSQ', 'Matching', 'Comprehension', 'Subjective'];
const subjNoQuiz = q => !!q && q.t === 'Subjective';   /* owner's rule (26 Dec 2026): written questions are never part of a test, in CBSE and ISC too */
const gradable = q => { if (subjNoQuiz(q)) return false; if (q && q.g != null) return !!q.g && (q.t === 'Numerical' || GRADE_T.includes(q.t));   /* from the index: g = the answer key can be marked (same rule) */
  if (!q || !q.a) return false; const a = String(q.a).trim(), n = (q.o || []).length; if (/^BONUS$/i.test(a)) return true; if (q.t === 'Numerical') return NUM_ANS.test(a);
  return (q.t === 'MCQ' || q.t === 'MSQ' || q.t === 'Matching' || q.t === 'Comprehension' || q.t === 'Subjective') && n > 0 && (n >= 5 ? /^[A-E](,[A-E])*$/ : /^[A-D](,[A-D])*$/).test(a.replace(/\s+/g, '')); };
let CHN = new Map();
/* CBSE, KCET, IAT, NDA and CUET-UG follow the NCERT books, ISC its own book (owner, 27 Dec 2026): q.nb is the subtopic there ("12N5.3"), q.cc stays the storage chapter.
   syCh(q, x): the chapter of a question in a test or list of exam x (a key of the marking schemes or of the bank); without x: in its own exam */
const NCERT_X = new Set(['CBSE 12', 'CBSE', 'KCET', 'IAT', 'NDA', 'CUET', 'CUET-UG']);
const syNb = (q, x) => { const nb = q.nb || '', own = q.s === 'P' && (NCERT_X.has(q.e) || q.e === 'ISC'); return !nb ? '' : x == null ? (own ? nb : '') : NCERT_X.has(x) ? (nb.includes('N') ? nb : '') : /^ISC/.test(x) && q.e === 'ISC' ? nb : ''; };
const syCh = (q, x) => syNb(q, x).split('.')[0] || q.cc;
const syTp = (q, x) => { const [c, k] = syNb(q, x).split('.'), v = k && CHN.get(c); return (v && v.t && v.t[k - 1]) || q.tp || ''; };
function snap(q, x) { const cc = syCh(q, x), ch = CHN.get(cc); return { id: q.i, type: q.t, q: q.q, o: q.o || [], a: q.a, ch: cc, chn: ch ? ch.n : cc, tp: syTp(q, x), f: q.f && q.f.svg ? { svg: q.f.svg } : null, d: q.d, src: q.s === 'P' ? (q.e === 'Main' ? 'JEE Main' : q.e === 'Adv' ? 'JEE Advanced' : q.e) + (q.y ? ' ' + q.y : '') : 'Practice' }; }
async function pageCreate(arg, r) {
  if (!can('createTests')) return nope('Creating tests is for teachers', 'Sign in as a teacher to create tests.');
  show(head(r === 'edit' ? 'Edit test' : 'Create Test', 'Loading the question bank…'), loading('Loading the question bank…'));
  const B = await fresh(TE().bank()); CHN = B.chapters;
  const all = B.qs.filter(gradable);
  const S = { title: '', mins: 60, pos: 4, neg: 1, cls: new Set(), streams: new Set(), school: '', active: true, sel: [], id: null, locked: false };
  if (r === 'edit') {
    const { data: t, error } = await fresh(sb().from('tests').select('*').eq('id', arg).maybeSingle());
    if (error || !t) { show(errorBox(error ? error.message : 'Test not found.', null)); return; }
    Object.assign(S, { id: t.id, code: t.code, title: t.title, mins: t.duration_min, pos: +t.marks_correct, neg: +t.marks_wrong, cls: new Set(t.target_classes || []), streams: new Set(t.target_streams || []), school: t.school || '', schoolList: [t.school].concat(t.schools || []).filter(Boolean), active: t.is_active, sel: t.questions });
    const { data: mt } = await sb().rpc('my_tests'); const me = (mt || []).find(x => x.id === t.id); S.locked = !!(me && (me.submitted > 0 || me.in_progress > 0));   /* answers are kept by position: never change the questions while a student is writing it */
  } else if (PREFILL) {
    const pre = PREFILL.ids.map(i => B.byId.get(i)).filter(gradable); await fresh(fillQs(pre));
    S.sel = pre.map(snap); S.title = PREFILL.title || '';
    const skipped = PREFILL.ids.length - S.sel.length; if (skipped) setTimeout(() => toast(skipped + ' question(s) were left out: tests use only MCQ, MSQ and numerical questions with an answer key.'), 300);
    PREFILL = null;
  }
  const F = { src: 'all', exam: '', paper: '', chs: new Set(), tp: '', lv: new Set(), ty: new Set(), q: '', ws: '', page: 0 };
  const selIds = () => new Set(S.sel.map(x => x.id));
  const inp = (id, type, val, attrs) => h('input', Object.assign({ id, type, class: 'pt-in', value: val }, attrs || {}));
  const fTitle = inp('ctTitle', 'text', S.title, { maxlength: 200, placeholder: 'e.g. Quadratic Equations · Weekly test 3', required: true });
  const fMins = inp('ctMins', 'number', S.mins, { min: 1, max: 600 }), fPos = inp('ctPos', 'number', S.pos, { min: 0.5, max: 100, step: 'any' }), fNeg = inp('ctNeg', 'number', S.neg, { min: 0, max: 100, step: 'any' });
  const mkSel = (id, first, list, val) => { const s = h('select', { id, class: 'pt-in' }, h('option', { value: '', text: first }), list.map(x => h('option', { value: x, text: x }))); s.value = val; return s; };
  const chipSet = (id, list, set) => { const box = h('div', { class: 'chips', id, role: 'group' }); const draw = () => { box.textContent = ''; list.forEach(v => box.append(h('button', { type: 'button', class: 'chip', 'aria-pressed': String(set.has(v)), text: id === 'ctCls' && v !== 'Dropper' ? 'Class ' + v : v, onclick: () => { set.has(v) ? set.delete(v) : set.add(v); draw(); } }))); }; draw(); return box; };
  const fCls = chipSet('ctCls', CLASSES, S.cls), fStr = chipSet('ctStr', STREAMS, S.streams);
  const fSchool = can('isAdmin') ? schoolMulti('ctSchool', S.schoolList) : (() => { const nw = isNotWorking(P().school); const d = h('div', { class: 'pt-ro', id: 'ctSchool', text: nw ? 'Any student with the test link (you are not at a school)' : (P().school || '—') }); d.value = () => (nw ? null : P().school); return d; })();
  const fAct = h('input', { type: 'checkbox', id: 'ctAct', role: 'switch' }); fAct.checked = S.active;
  const fld = (label, el, hint) => h(el.focusId ? 'div' : 'label', { class: 'pt-fld', for: el.focusId ? null : el.id }, h('span', { text: label }), el, hint ? h('small', { text: hint }) : null);
  const msg = h('p', { class: 'pt-msg', role: 'status' });
  const selBox = h('div', { class: 'pt-sel' }), selHead = h('h2', {});
  const results = h('div', { class: 'pt-plist' }), resHead = h('div', { class: 'pt-rh' }), pager = h('div', { class: 'pt-pager' });
  const filt = h('div', { class: 'pt-filters' });
  let wsList = null;

  const fx = () => (F.src === 'pyq' && NCERT_X.has(F.exam) ? F.exam : '-'), fc = x => syCh(x, fx()), ft = x => syTp(x, fx());   /* KCET, IAT, NDA: the NCERT chapters */
  function pool() {
    if (F.src === 'ws') { const w = (wsList || []).find(x => x.id === F.ws); return w ? w.question_ids.map(i => B.byId.get(i)).filter(gradable) : []; }
    const q = F.q.trim().toLowerCase();
    return all.filter(x => (F.src === 'all' || (F.src === 'pyq' ? x.s === 'P' : x.s === 'N'))
      && (!F.exam || x.e === F.exam) && (!F.paper || paperKey(x) === F.paper) && (!F.chs.size || F.chs.has(fc(x))) && (!F.tp || ft(x) === F.tp)
      && (!F.lv.size || F.lv.has(x.d)) && (!F.ty.size || F.ty.has(x.t))
      && (!q || x.i.toLowerCase().includes(q) || String(x.q || '').toLowerCase().includes(q)));   /* text: only the questions loaded (the chapters or paper picked) */
  }
  function drawFilters() {
    filt.textContent = '';
    const seg = h('div', { class: 'seg pt-seg' }, [['all', 'Question Bank'], ['dpp', 'DPPs (practice)'], ['pyq', 'PYQs'], ['ws', 'Saved worksheet']].map(([k, t]) =>
      h('button', { type: 'button', 'aria-pressed': String(F.src === k), text: t, onclick: async () => { const was = fx(); F.src = k; if (fx() !== was) { F.chs.clear(); F.tp = ''; } F.page = 0; F.paper = ''; if (k === 'ws' && !wsList) { wsList = await myWorksheets().catch(() => []); } drawFilters(); drawResults(); } })));
    filt.append(seg);
    if (F.src === 'ws') {
      const s = h('select', { class: 'pt-in', 'aria-label': 'Worksheet', onchange: e => { F.ws = e.target.value; F.page = 0; drawResults(); } }, h('option', { value: '', text: (wsList || []).length ? 'Choose a saved worksheet…' : 'No saved worksheets yet' }), (wsList || []).map(w => h('option', { value: w.id, text: w.title + ' (' + w.question_ids.length + ')' })));
      s.value = F.ws; filt.append(s); return;
    }
    const have = new Set(all.filter(x => fx() === '-' || x.e === F.exam).map(fc)), chs = [...CHN.values()].filter(c => have.has(c.c)).sort((a, b) => a.cl - b.cl || a.o - b.o);
    const tpSel = h('select', { class: 'pt-in', 'aria-label': 'Topic', onchange: e => { F.tp = e.target.value; F.page = 0; drawResults(); } });
    const fillTopics = () => {
      const oneCh = F.chs.size === 1 ? [...F.chs][0] : '', tps = oneCh ? [...new Set(all.filter(x => fc(x) === oneCh && (fx() === '-' || x.e === F.exam) && ft(x)).map(ft))].sort() : [];
      tpSel.textContent = ''; tpSel.disabled = !oneCh; tpSel.append(h('option', { value: '', text: oneCh ? 'All topics' : 'Pick one chapter for topics' }), tps.map(t => h('option', { value: t, text: t }))); tpSel.value = F.tp;
    };
    const chSel = chapterMulti(chs, F.chs, () => { F.tp = ''; F.page = 0; fillTopics(); drawResults(); });
    fillTopics();
    const search = h('input', { type: 'search', class: 'pt-in pt-search', placeholder: 'Search question text or ID', value: F.q, 'aria-label': 'Search', oninput: e => { F.q = e.target.value; F.page = 0; clearTimeout(drawFilters.t); drawFilters.t = setTimeout(drawResults, 250); } });
    const row = h('div', { class: 'pt-frow' }, search, chSel);
    if (F.src === 'pyq') {
      const exSel = h('select', { class: 'pt-in', 'aria-label': 'Exam', onchange: e => { const was = fx(); F.exam = e.target.value; if (fx() !== was) { F.chs.clear(); F.tp = ''; } F.paper = ''; F.page = 0; drawFilters(); drawResults(); } }, h('option', { value: '', text: 'All exams' }), [['Main', 'JEE Main / AIEEE'], ['Adv', 'JEE Advanced / IIT'], ['KCET', 'KCET'], ['IAT', 'IAT'], ['NDA', 'NDA']].map(([v, t]) => h('option', { value: v, text: t })));
      exSel.value = F.exam;
      const pm = new Map(); all.forEach(x => { if (x.s === 'P' && x.p && (!F.exam || x.e === F.exam)) { const k = paperKey(x); if (!pm.has(k)) pm.set(k, paperInfo(x)); } });
      const papers = [...pm.values()].sort((a, b) => b.t - a.t || a.sh - b.sh || byLabel(a, b));
      const pSel = h('select', { class: 'pt-in', 'aria-label': 'Paper', onchange: e => { F.paper = e.target.value; F.page = 0; drawFilters(); drawResults(); } }, h('option', { value: '', text: 'Any paper (newest first)' }), papers.map(p => h('option', { value: p.key, text: (F.exam ? '' : (EXN[p.e] || p.e) + ' · ') + p.label.replace(/^JEE (Main|Advanced) (?=\d{4} ·)/, '') })));
      pSel.value = F.paper;
      row.append(exSel, pSel);
    }
    const chip = (set, k, t) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(set.has(k)), text: t, onclick: () => { set.has(k) ? set.delete(k) : set.add(k); F.page = 0; drawFilters(); drawResults(); } });
    const nMore = (F.tp ? 1 : 0) + F.lv.size + F.ty.size;
    const more = h('details', { class: 'pt-more' }, h('summary', { text: 'More filters' + (nMore ? ' (' + nMore + ' on)' : '') }),
      h('div', { class: 'pt-frow' }, tpSel),
      h('div', { class: 'pt-frow' }, h('span', { class: 'pt-hint', text: 'Level' }), h('div', { class: 'chips' }, chip(F.lv, 'L1', 'L1 easy'), chip(F.lv, 'L2', 'L2 medium'), chip(F.lv, 'L3', 'L3 hard'))),
      h('div', { class: 'pt-frow' }, h('span', { class: 'pt-hint', text: 'Type' }), h('div', { class: 'chips' }, chip(F.ty, 'MCQ', 'MCQ'), chip(F.ty, 'MSQ', 'MSQ'), chip(F.ty, 'Numerical', 'Numerical'))));
    more.open = !!F.more || !!nMore; more.addEventListener('toggle', () => { F.more = more.open; });
    filt.append(row, more);
  }
  const PER = 12;
  /* chapters first: the questions of the chapters (or the paper, or the worksheet) picked are loaded, never the whole bank */
  const picked = () => F.src === 'ws' || !!F.paper || F.chs.size > 0;
  const paperSlug = list => { const q = F.paper && list.find(x => x.ps); return q ? q.ps : undefined; };
  const loadPicked = () => {
    if (F.src === 'ws' || F.paper) { const P0 = pool(); return fillQs(P0, { paper: paperSlug(P0) }); }
    return fillQs(all.filter(x => F.chs.has(fc(x)) && (fx() === '-' || x.e === F.exam) && (F.src === 'all' || (F.src === 'pyq' ? x.s === 'P' : x.s === 'N'))));
  };
  let resTok = 0;
  function drawResults() {
    const tok = ++resTok;
    if (!picked()) {
      const n = pool().length; resHead.textContent = ''; resHead.append(h('span', { text: n + ' question' + (n === 1 ? '' : 's') + ' match' }), h('span', { class: 'pt-actions' }, h('button', { type: 'button', class: 'btn', text: 'Add 10 random', disabled: !n, onclick: () => add(pool().filter(x => !selIds().has(x.i)).sort(() => Math.random() - 0.5).slice(0, 14), 10) })));
      results.textContent = ''; pager.textContent = '';
      results.append(empty('Pick chapters first', 'Choose one or more chapters (or a past paper) above, and their questions appear here.'));
      return;
    }
    results.textContent = ''; pager.textContent = ''; results.append(loading('Loading the questions…'));
    loadPicked().then(() => { if (tok === resTok) drawPage(); }, () => { if (tok !== resTok) return; results.textContent = ''; results.append(errorBox('Could not load the questions. Check your connection and try again.', () => drawResults())); });
  }
  function drawPage() {
    const P0 = pool(), have = selIds(), pages = Math.max(1, Math.ceil(P0.length / PER)); F.page = Math.min(F.page, pages - 1);
    const slice = P0.slice(F.page * PER, F.page * PER + PER);
    resHead.textContent = '';
    resHead.append(h('span', { text: P0.length + ' question' + (P0.length === 1 ? '' : 's') + ' match' }),
      h('span', { class: 'pt-actions' },
        h('button', { type: 'button', class: 'btn', text: 'Add this page', disabled: !slice.length, onclick: () => add(slice) }),
        h('button', { type: 'button', class: 'btn', text: 'Add 10 random', disabled: !P0.length, onclick: () => add(P0.filter(x => !have.has(x.i)).sort(() => Math.random() - 0.5).slice(0, 14), 10) }),
        F.paper || F.src === 'ws' ? h('button', { type: 'button', class: 'btn pri', text: F.paper ? 'Add whole paper' : 'Add whole worksheet', disabled: !P0.length, onclick: () => add(P0) }) : null));
    results.textContent = '';
    if (!P0.length) results.append(empty('No questions match', F.src === 'ws' ? 'Pick a worksheet above.' : 'Loosen a filter above. Only MCQ, MSQ and numerical questions with an answer key can be used in online tests.'));
    slice.forEach(q => {
      const on = have.has(q.i), s = snap(q);
      const b = h('button', { type: 'button', class: 'btn' + (on ? '' : ' pri'), text: on ? 'Added ✓' : 'Add', disabled: on || S.locked, onclick: () => add([q]) });
      results.append(qCard(s, 0, { right: h('span', { class: 'pt-qmeta' }, h('span', { class: 'pt-hint', text: s.id + ' · ' + s.src + ' · ' + (q.d || '') }), b) }));
    });
    results.querySelectorAll('.pt-qh strong').forEach(x => x.remove());
    pager.textContent = '';
    if (pages > 1) pager.append(h('button', { type: 'button', class: 'btn', text: '‹ Previous', disabled: F.page === 0, onclick: () => { F.page--; drawResults(); } }), h('span', { text: 'Page ' + (F.page + 1) + ' of ' + pages }), h('button', { type: 'button', class: 'btn', text: 'Next ›', disabled: F.page >= pages - 1, onclick: () => { F.page++; drawResults(); } }));
    mathIn(results);
  }
  async function add(qs, pick) {   /* pick = how many random ones: a BONUS question (faulty, dropped by its exam) is never picked at random */
    if (S.locked) { toast('Students have submitted this test, so its questions cannot change.'); return; }
    try { await fillQs(qs, { paper: paperSlug(qs) }); } catch (e) { toast('Could not load the questions. Check your connection and try again.'); return; }
    const have = selIds(); let n = 0;
    qs.forEach(q => { if (pick && (n >= pick || /^BONUS$/i.test(String(q.a || '').trim()))) return; if (!have.has(q.i) && S.sel.length < 200) { S.sel.push(snap(q)); have.add(q.i); n++; } });
    if (S.sel.length >= 200) toast('A test can have at most 200 questions.');
    if (n) toast(n + ' question' + (n === 1 ? '' : 's') + ' added');
    drawSel(); drawResults(); drawFoot();
  }
  function drawSel() {
    const pos = parseFloat(fPos.value) || 0;
    selHead.textContent = 'Selected questions · ' + S.sel.length + (S.sel.length ? ' · ' + num(S.sel.length * pos, 1) + ' marks' : '');
    selBox.textContent = '';
    if (!S.sel.length) { selBox.append(empty('No questions yet', 'Add questions from the list.')); return; }
    S.sel.forEach((q, i) => selBox.append(h('div', { class: 'pt-si' }, h('b', { text: i + 1 }), h('span', { class: 'pt-si-t', html: qText(cutText(q.q, 160)) }),
      h('span', { class: 'pt-hint', text: q.type + (q.tp ? ' · ' + q.tp : '') }),
      S.locked ? null : h('span', { class: 'pt-si-b' },
        h('button', { type: 'button', class: 'pt-ib', title: 'Move up', 'aria-label': 'Move question ' + (i + 1) + ' up', text: '↑', disabled: i === 0, onclick: () => { [S.sel[i - 1], S.sel[i]] = [S.sel[i], S.sel[i - 1]]; drawSel(); } }),
        h('button', { type: 'button', class: 'pt-ib', title: 'Move down', 'aria-label': 'Move question ' + (i + 1) + ' down', text: '↓', disabled: i === S.sel.length - 1, onclick: () => { [S.sel[i + 1], S.sel[i]] = [S.sel[i], S.sel[i + 1]]; drawSel(); } }),
        h('button', { type: 'button', class: 'pt-ib', title: 'Remove', 'aria-label': 'Remove question ' + (i + 1), text: '✕', onclick: () => { S.sel.splice(i, 1); drawSel(); drawResults(); drawFoot(); drawSum(); } })))));
    mathIn(selBox);
  }
  async function save() {
    msg.className = 'pt-msg'; msg.textContent = '';
    const row = { title: fTitle.value.trim(), duration_min: parseInt(fMins.value, 10), marks_correct: parseFloat(fPos.value), marks_wrong: parseFloat(fNeg.value) || 0,
      target_classes: [...S.cls], target_streams: [...S.streams], school: fSchool.multi ? (fSchool.values()[0] || null) : (fSchool.value() || null), schools: fSchool.multi && fSchool.values().length > 1 ? fSchool.values().slice(1) : null, is_active: fAct.checked, questions: S.sel.map(q => ({ id: q.id, type: q.type, q: q.q, o: q.o, a: q.a, ch: q.ch, chn: q.chn, tp: q.tp, f: q.f || null })) };
    const bad = !row.title ? 'Give the test a title.' : !S.cls.size ? 'Choose the class (or classes) that should take this test.' : !S.streams.size ? 'Choose the stream (or streams) that should take this test.' : !(row.duration_min >= 1 && row.duration_min <= 600) ? 'Duration must be 1 to 600 minutes.' : !(row.marks_correct > 0) ? 'Marks for a correct answer must be more than 0.' : row.marks_wrong < 0 ? 'Negative marks cannot be below 0.' : !S.sel.length ? 'Add at least one question.' : '';
    if (bad) { const st = /questions?\.$|^Add at least/.test(bad) ? 2 : 1; if (st === 1) { m1.textContent = bad; m1.className = 'pt-msg bad'; } else { toast(bad); } goStep(st); return; }
    if (S.locked) { delete row.questions; delete row.marks_correct; delete row.marks_wrong; }
    if (!S.id && !row.schools) delete row.schools;   /* a new single-school test does not need the column (older databases lack it) */
    saveBtn.disabled = true; saveBtn.textContent = 'Saving…';
    const q = S.id ? sb().from('tests').update(row).eq('id', S.id).select('id,code').single() : sb().from('tests').insert(row).select('id,code').single();
    let { data, error } = await q;
    if (error && row.schools && /schools/i.test(error.message || '')) {
      /* the database has not been updated for several schools yet: make one test per school instead */
      const all = [row.school].concat(row.schools);
      const r2 = await sb().from('tests').insert(all.map(sc => Object.assign({}, row, { school: sc, schools: null }))).select('id,code,school');
      saveBtn.disabled = false; saveBtn.textContent = 'Save test';
      if (r2.error) { msg.textContent = 'Could not save: ' + r2.error.message; msg.classList.add('bad'); return; }
      saveBtn.disabled = true; saveBtn.textContent = 'Saved';
      modal(r2.data.length + ' tests saved', h('div', {}, h('p', { text: 'The database is not yet set up for one link across several schools (the admin needs to run the updated supabase/schema.sql once), so one test was made for each school. Share the matching link with each school.' }),
        h('div', { class: 'pt-multilinks' }, r2.data.map(d => h('div', { class: 'pt-link' }, h('b', { text: d.school }), h('code', { text: testLink(d.code) }))))),
        [{ text: 'My Tests', onclick: () => { location.hash = '#/my-tests'; } }, { text: 'Copy all links', pri: true, onclick: () => { copy(r2.data.map(d => d.school + '\n' + testLink(d.code)).join('\n\n'), 'Links copied'); return false; } }]);
      return;
    }
    saveBtn.disabled = false; saveBtn.textContent = S.id ? 'Save changes' : 'Save test';
    if (error) { msg.textContent = 'Could not save: ' + error.message; msg.classList.add('bad'); return; }
    S.id = data.id; S.code = data.code;
    const url = testLink(data.code);
    modal('Test saved', h('div', {}, h('p', { text: 'Share this link with your students. They sign in, then take the test.' }), h('div', { class: 'pt-link' }, h('code', { text: url }))),
      [{ text: 'My Tests', onclick: () => { location.hash = '#/my-tests'; } }, { text: 'Copy link', pri: true, onclick: () => { copy(url, 'Link copied'); return false; } }]);
  }
  const saveBtn = h('button', { type: 'button', class: 'btn pri', text: S.id ? 'Save changes' : 'Save test', onclick: save });
  fPos.addEventListener('input', () => { drawSel(); drawFoot(); }); fMins.addEventListener('input', drawFoot);
  /* three steps: 1 details, 2 add questions, 3 review and save */
  let step = 1;
  const m1 = h('p', { class: 'pt-msg', role: 'alert' });
  const check1 = () => !fTitle.value.trim() ? 'Give the test a title.' : !S.cls.size ? 'Choose the class (or classes) that should take this test.' : !S.streams.size ? 'Choose the stream (or streams) that should take this test.'
    : !(parseInt(fMins.value, 10) >= 1 && parseInt(fMins.value, 10) <= 600) ? 'Duration must be 1 to 600 minutes.' : !(parseFloat(fPos.value) > 0) ? 'Marks for a correct answer must be more than 0.' : (parseFloat(fNeg.value) || 0) < 0 ? 'Negative marks cannot be below 0.' : '';
  const sec1 = h('div', { class: 'pt-step pt-s1' },
    card(h('h2', { text: 'Who is this test for?' }),
      fld('Test title', fTitle),
      h('div', { class: 'pt-fld' }, h('span', {}, 'Class', h('b', { class: 'pt-req', text: ' *' })), fCls), h('div', { class: 'pt-fld' }, h('span', {}, 'Stream', h('b', { class: 'pt-req', text: ' *' })), fStr),
      fld('School', fSchool, can('isAdmin') ? 'Tick one or more schools: one test, one link, open to all the schools you tick. Leave it on All schools for a test that every school can take.' : 'Only students of your school, in the classes and streams chosen above, can see and take this test.')),
    h('div', { class: 'pt-s1-right' }, card(h('h2', { text: 'Time and marking' }),
      h('div', { class: 'pt-row3' }, fld('Duration (minutes)', fMins), fld('Marks if correct', fPos), fld('Negative marks', fNeg, 'For a wrong MCQ answer')),
      h('label', { class: 'pt-switch', for: 'ctAct' }, fAct, h('span', { text: 'Active: students can open the test now' })),
      S.locked ? h('p', { class: 'pt-note', text: 'Students have already submitted this test, so the questions and marks are locked. You can still change the title, class, school and on/off.' }) : null, m1)));
  const sec2 = h('div', { class: 'pt-step pt-q2' },
    h('aside', { class: 'pt-q2-side' }, card(h('h2', { text: 'Find questions' }), filt)),
    h('div', { class: 'pt-q2-main' }, card(h('h2', { text: 'Add questions' }), h('p', { class: 'pt-hint', text: 'Tap Add on a question. Only MCQ, MSQ and numerical questions with an answer key can be used.' }), resHead, results, pager)));
  const reviewCard = card(h('h2', { text: 'Review' }), h('div', { class: 'pt-sum', id: 'ctSum' }));
  const sec3 = h('div', { class: 'pt-step pt-s3' }, reviewCard,
    card(selHead, selBox, h('div', { class: 'pt-actions' },
      h('button', { type: 'button', class: 'btn', text: 'Save as worksheet', onclick: () => { if (!S.sel.length) { toast('Add questions first'); return; } saveWorksheet(S.sel.map(x => x.id), fTitle.value.trim() || 'Worksheet'); } }),
      S.sel.length && !S.locked ? h('button', { type: 'button', class: 'btn', text: 'Clear all', onclick: async () => { if (await confirmBox('Remove all questions?', 'The selected list will be emptied.', 'Clear', true)) { S.sel = []; drawSel(); drawResults(); drawFoot(); } } }) : null), msg));
  const stepper = h('ol', { class: 'pt-steps', 'aria-label': 'Steps' }), foot = h('div', { class: 'pt-foot' });
  const secs = [sec1, sec2, sec3], NAMES = ['Details', 'Questions', 'Review and save'];
  function drawSum() {
    const box = document.getElementById('ctSum'); if (!box) return; const pos = parseFloat(fPos.value) || 0, neg = parseFloat(fNeg.value) || 0;
    box.textContent = '';
    [['Title', fTitle.value.trim() || '—'], ['For', [...S.cls].map(c => c === 'Dropper' ? c : 'Class ' + c).join(', ') + (S.streams.size ? ' · ' + [...S.streams].join(', ') : '') + (fSchool.multi ? ' · ' + (fSchool.values().length ? (fSchool.values().length === 1 ? fSchool.values()[0] : fSchool.values().length + ' schools') : 'all schools') : '') || '—'],
      ['Time', (fMins.value || '—') + ' minutes'], ['Marking', '+' + num(pos, 2) + ' correct · −' + num(neg, 2) + ' wrong'], ['Questions', S.sel.length + ' · ' + num(S.sel.length * pos, 1) + ' marks in total']]
      .forEach(([k, v]) => box.append(h('div', { class: 'pt-sumrow' }, h('span', { class: 'pt-hint', text: k }), h('b', { text: v }))));
  }
  function drawFoot() {
    const pos = parseFloat(fPos.value) || 0;
    foot.textContent = '';
    foot.append(h('span', { class: 'pt-footinfo', text: S.sel.length + ' question' + (S.sel.length === 1 ? '' : 's') + (S.sel.length ? ' · ' + num(S.sel.length * pos, 1) + ' marks' : '') + (fMins.value ? ' · ' + fMins.value + ' min' : '') }),
      h('span', { class: 'pt-actions' },
        step > 1 ? h('button', { type: 'button', class: 'btn', text: '← Back', onclick: () => goStep(step - 1) }) : null,
        step === 1 ? h('button', { type: 'button', class: 'btn pri', text: 'Next: add questions →', onclick: () => goStep(2) }) : null,
        step === 2 ? h('button', { type: 'button', class: 'btn pri', text: 'Review' + (S.sel.length ? ' (' + S.sel.length + ')' : '') + ' →', onclick: () => goStep(3) }) : null,
        step === 3 ? saveBtn : null));
  }
  function goStep(n) {
    if (n >= 2) { const e = check1(); if (e) { m1.textContent = e; m1.className = 'pt-msg bad'; n = 1; } else { m1.textContent = ''; } }
    if (n === 3 && !S.sel.length) { toast('Add at least one question first'); n = 2; }
    step = n; secs.forEach((x, i) => { x.hidden = i + 1 !== n; });
    wiz.append(foot);
    stepper.textContent = '';
    NAMES.forEach((t, i) => stepper.append(h('li', {}, h('button', { type: 'button', class: 'pt-stp' + (i + 1 === n ? ' on' : '') + (i + 1 < n ? ' done' : ''), 'aria-current': i + 1 === n ? 'step' : null, onclick: () => goStep(i + 1) }, h('span', { class: 'pt-stn', text: i + 1 < n ? '✓' : String(i + 1) }), h('span', { class: 'pt-stt', text: t })))));
    if (n === 2) drawResults(); if (n === 3) { drawSel(); drawSum(); } drawFoot();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { /* older browser */ }
  }
  const wiz = h('div', { class: 'pt-wizard' }, stepper, sec1, sec2, sec3, foot);
  show(head(S.id ? 'Edit test' : 'Create Test', S.id ? 'Link: ' + testLink(S.code) : 'Three quick steps: details, questions, review. Then share the link.', link('#/my-tests', 'My Tests', 'btn')),
    wiz);
  /* the bar is fixed to the bottom of the screen and lined up with the page block (sticky can fail inside scrolling parents) */
  let ro = null;   /* stopped when the page is left (it was never disconnected: one more observer on every visit) */
  const alignFoot = () => { if (!wiz.isConnected) { window.removeEventListener('resize', alignFoot); if (ro) { ro.disconnect(); ro = null; } return; } const r = wiz.getBoundingClientRect(); foot.style.left = Math.max(0, r.left) + 'px'; foot.style.width = r.width + 'px'; };
  window.addEventListener('resize', alignFoot); if (window.ResizeObserver) { ro = new ResizeObserver(alignFoot); ro.observe(wiz); }
  drawFilters(); drawSel(); goStep(1); alignFoot();
}

/* ---------- My Tests ---------- */
async function pageMyTests() {
  if (!can('createTests')) return nope('My Tests is for teachers', 'Sign in as a teacher to create tests.');
  show(head('School Tests & Results', ''), loading());
  const list = await rpc('my_tests');
  const top = head('School Tests & Results', list.length ? list.length + ' test' + (list.length === 1 ? '' : 's') : '', link('#/create', '+ Create Test', 'btn pri'));
  if (!list.length) { show(top, card(empty('No tests yet', 'Create your first test from the Question Bank, DPPs or PYQs.', link('#/create', 'Create Test', 'btn pri')))); return; }
  const toggle = async t => { const { error } = await sb().from('tests').update({ is_active: !t.is_active }).eq('id', t.id); if (error) toast('Could not change: ' + error.message); else { toast(t.is_active ? 'Test deactivated: students cannot start it.' : 'Test activated.'); pageMyTests(); } };
  const del = async t => {
    if (!await confirmBox('Delete "' + t.title + '"?', 'The test, its link and ' + (t.submitted ? 'all ' + t.submitted + ' student results' : 'any results') + ' will be deleted for good. Export the CSV first if you need it.', 'Delete', true)) return;
    const { error } = await sb().from('tests').delete().eq('id', t.id); if (error) toast('Could not delete: ' + error.message); else { toast('Test deleted'); pageMyTests(); }
  };
  const preview = async t => { const { data, error } = await sb().from('tests').select('title,questions').eq('id', t.id).single(); if (error) { toast(error.message); return; } previewQs(data.title, data.questions, true); };
  const rename = async t => { const nt = await promptBox('Rename test', 'Title', t.title); if (!nt || nt === t.title) return; const { error } = await sb().from('tests').update({ title: nt }).eq('id', t.id); if (error) toast('Could not rename: ' + error.message); else { toast('Test renamed'); pageMyTests(); } };
  /* the question IDs of a test: the same export / share menu as Saved worksheets */
  const idsOf = async t => { const { data, error } = await sb().from('tests').select('questions').eq('id', t.id).single(); if (error) { toast(error.message); return null; } const qs = data.questions || [], pos = +t.marks_correct || 0; const nSec = {}; t._max = qs.reduce((a, q) => { const m = q.m || {}, c = q.mc != null && q.mc !== '' ? +q.mc : m.c != null ? +m.c : pos, k = q.sec || ''; if (+m.max) { nSec[k] = (nSec[k] || 0) + 1; if (nSec[k] > +m.max) return a; } return a + c; }, 0); /* the real maximum: every question's own marks; "any 5 of 10" counts 5 */ return qs.map(q => q.id).filter(Boolean); };
  /* the line under the title of an exported test: questions, time, marks, +/- marking and the date it was created */
  const infoOf = t => { const n = +t.n_questions || 0, pos = +t.marks_correct || 0, neg = +t.marks_wrong || 0, mx = t._max != null ? t._max : n * pos; /* the test's own maximum (every question's own marks, set by idsOf), not questions x the default marks */ return ['Questions: ' + n, 'Time: ' + t.duration_min + ' min', 'Maximum marks: ' + num(mx, 2), 'Marking: +' + num(pos, 2) + ' / \u2212' + num(neg, 2), 'Date: ' + day(t.created_at)]; };
  /* under the title: class, batch and school, e.g. "11 · JEE · All schools" */
  const subOf = t => [(t.target_classes || []).join(', '), (t.target_streams || []).join(', '), [t.school].concat(t.schools || []).filter(Boolean).join(', ') || 'All schools'].filter(Boolean).join(' \u00b7 ');
  /* "Solutions / explanations" (the same switch as the past-paper menu): adds the answer key and the full solutions to the export */
  const xo = () => ppOpts(), xl = () => ppLabel('Test paper');
  const exp = (t, kind) => async () => { const ids = await idsOf(t); if (ids) TE().exportIds(ids, t.title, kind, xl(), infoOf(t), subOf(t), xo()); };
  const exportBtn = t => can('pdfPyq') ? h('button', { type: 'button', class: 'btn pt-split', 'aria-haspopup': 'menu', 'aria-expanded': 'false', onclick: e => dropMenu(e.currentTarget, [
      ...ppToggles(),
      '-',
      { icon: IC.pdf, text: 'Download PDF', sub: 'Print-ready', onclick: exp(t, 'pdf') },
      can('docx') ? { icon: IC.docx, text: 'Download Word', sub: 'Editable document', onclick: exp(t, 'docx') } : null,
      can('pptx') ? { icon: IC.pptx, text: 'Download PowerPoint', sub: 'One question per slide', onclick: exp(t, 'pptx') } : null,
      can('share') ? '-' : null,
      can('share') ? { icon: IC.share, text: 'Share PDF…', sub: 'WhatsApp, email or your phone’s apps', onclick: async () => { const ids = await idsOf(t); if (ids) shareWorksheet({ title: t.title, question_ids: ids, label: xl(), info: infoOf(t), subLine: subOf(t), opts: xo() }); } } : null]) },
    h('span', { html: IC.down }), 'Export', h('span', { class: 'pt-caret', 'aria-hidden': 'true', text: '▾' })) : null;
  const moreBtn = t => h('button', { type: 'button', class: 'btn pt-iconbtn pt-ctmore', title: 'More', 'aria-label': 'More actions for ' + t.title, 'aria-haspopup': 'menu', 'aria-expanded': 'false', html: IC.more,
    onclick: e => dropMenu(e.currentTarget, t.mine === false ? [{ icon: IC.eye, text: 'Preview', onclick: () => preview(t) }]
      : [{ icon: IC.eye, text: 'Preview', onclick: () => preview(t) }, { icon: IC.edit, text: 'Edit', onclick: () => { location.hash = '#/edit/' + t.id; } }, { icon: IC.rename, text: 'Rename', onclick: () => rename(t) },
         { icon: IC.power, text: t.is_active ? 'Deactivate' : 'Activate', red: t.is_active, good: !t.is_active, sub: t.is_active ? 'Students cannot start it' : 'Students can start it', onclick: () => toggle(t) }, '-', { icon: IC.del, text: 'Delete', bad: true, onclick: () => del(t) }]) });
  show(top, h('div', { class: 'pt-cards' }, list.map(t => card(
    h('div', { class: 'pt-ct pt-cthead' }, h('div', { class: 'pt-tt' }, h('h3', { text: t.title }), t.is_active ? badge('Active', 'ok') : badge('Inactive', 'mute')), moreBtn(t)),
    t.mine === false ? h('p', { class: 'pt-meta' }, 'By ', h('b', { text: t.owner_name || 'Teacher' }), ' · ' + ([t.school].concat(t.schools || []).filter(Boolean).join(', ') || 'All schools')) : null,
    h('p', { class: 'pt-meta', text: [t.n_questions + ' questions', t.duration_min + ' min', '+' + num(t.marks_correct, 2) + ' / −' + num(t.marks_wrong, 2), 'Class ' + (t.target_classes || []).join(', '), (t.target_streams || []).join(', '), [t.school].concat(t.schools || []).filter(Boolean).join(', ') || 'All schools'].join(' · ') }),
    h('p', { class: 'pt-meta' }, h('b', { text: t.submitted }), ' submitted', t.in_progress ? ' · ' + t.in_progress + ' writing now' : '', ' · created ' + day(t.created_at)),
    h('button', { type: 'button', class: 'pt-link pt-linkcopy', title: 'Tap to copy the link', 'aria-label': 'Copy the test link', onclick: () => copy(testLink(t.code), 'Link copied') }, h('code', { text: testLink(t.code) })),
    h('div', { class: 'pt-actions pt-tact' },
      link('#/results/' + t.id, 'Results', 'btn'),
      t.mine === false ? null : exportBtn(t))))));
}

/* ---------- My Performance: every account takes past papers for itself ---------- */
const PAPER_EXAMS = ['JEE Main', 'JEE Advanced', 'IIT-JEE', 'AIEEE', 'KCET', 'NDA', 'IAT', 'CBSE 12', 'ISC 12', 'CUET-UG', 'IIT JAM'];
const PAPER_LABEL = { 'JEE Main': 'JEE Main', 'JEE Advanced': 'JEE Advanced', 'IIT-JEE': 'IIT-JEE (2000–2012)', 'AIEEE': 'AIEEE (2002–2012)', 'KCET': 'KCET', 'NDA': 'NDA', 'IAT': 'IAT', 'CBSE 12': 'CBSE Class 12', 'ISC 12': 'ISC Class 12', 'CUET-UG': 'CUET-UG', 'IIT JAM': 'IIT JAM (Mathematics)' };
/* the exam logos of the paper picker (img/exams/<name>.webp); a missing logo falls back to the exam's initials */
const PAPER_LOGO = { 'JEE Main': 'jee-main', 'JEE Advanced': 'jee-advanced', 'IIT-JEE': 'iit-jee', 'AIEEE': 'aieee', 'KCET': 'kcet', 'NDA': 'nda', 'IAT': 'iat', 'CBSE 12': 'cbse', 'ISC 12': 'isc', 'CUET-UG': 'cuet-ug', 'IIT JAM': 'iit-jam' };
const examOfQ = x => x.e === 'JAM' ? 'IIT JAM' : x.e === 'CBSE' ? 'CBSE 12' : x.e === 'ISC' ? 'ISC 12' : /^CUET/.test(x.e || '') ? 'CUET-UG' : x.e === 'KCET' ? 'KCET' : x.e === 'IAT' ? 'IAT' : x.e === 'NDA' ? 'NDA' : x.e === 'Adv' ? (x.y < 2013 ? 'IIT-JEE' : 'JEE Advanced') : (x.y < 2013 ? 'AIEEE' : 'JEE Main');
/* a past paper in its real order: by the printed question number when every question has one (the bank order otherwise). Never shuffled. */
const qnoOf = q => { const v = q && (q.qn != null ? q.qn : q.n), m = /^\s*(\d+)/.exec(String(v != null ? v : '')); return m ? +m[1] : null; };   /* qn: the paper's own number (the bank's light rows carry qn, full records n) */
const paperOrder = list => {
  const l = (list || []).map((q, i) => [q, i, qnoOf(q)]);
  if (!l.every(x => x[2] != null)) return l.map(x => x[0]);
  l.sort((a, b) => a[2] - b[2] || String(a[0].i || '').localeCompare(String(b[0].i || '')) || a[1] - b[1]);   /* same number: the parts (a), (b) or the OR choice, in that order */
  const secs = l.map(x => String(x[0].sec || '')), split = secs.some((s, i) => i && s !== secs[i - 1] && secs.indexOf(s) < i);
  if (split) { const first = [...new Set(secs)].sort(); l.sort((a, b) => first.indexOf(String(a[0].sec || '')) - first.indexOf(String(b[0].sec || ''))); }   /* numbers that run across the sections (JEE Main 2020): Section A first, then Section B, as in the real exam */
  return l.map(x => x[0]);
};
/* Time and marking of every exam come from the database (table marking_schemes, one row per exam and effective year, so a yearly change never
   touches old results). These are used only if that table cannot be read. */
const SCHEME_FALLBACK = {
  'JEE Main': { duration_min: 75, n_questions: 25, rules: { types: { MCQ: { c: 4, w: 1 }, MSQ: { c: 4, w: 1 }, Numerical: { c: 4, w: 1 } }, mix: { MCQ: 20, Numerical: 5 } } },
  'JEE Advanced': { duration_min: 65, n_questions: 18, rules: { types: { MCQ: { c: 3, w: 1 }, MSQ: { c: 4, w: 1, p: true }, Numerical: { c: 4, w: 0 } }, sections: { 4: { c: 2, w: 0 } }, mix: { MCQ: 4, MSQ: 5, Numerical: 5, Comprehension: 4 } } },
  'KCET': { duration_min: 80, n_questions: 60, rules: { types: { MCQ: { c: 1, w: 0 } }, mix: { MCQ: 60 } } },
  'NDA': { duration_min: 150, n_questions: 120, rules: { types: { MCQ: { c: 2.5, w: 0.83 } }, mix: { MCQ: 120 } } },
  'IAT': { duration_min: 50, n_questions: 15, rules: { types: { MCQ: { c: 4, w: 1 } }, mix: { MCQ: 15 } } },
  'CUET': { duration_min: 60, n_questions: 50, rules: { types: { MCQ: { c: 5, w: 1 } }, mix: { MCQ: 50 } } },
  'IIT JAM': { duration_min: 180, n_questions: 60, rules: { types: { MCQ: { c: 1, w: 0.33 }, MSQ: { c: 2, w: 0 }, Numerical: { c: 1, w: 0 } }, sections: { A1: { c: 1, w: 0.33 }, A2: { c: 2, w: 0.67 }, B: { c: 2, w: 0 }, C1: { c: 1, w: 0 }, C2: { c: 2, w: 0 } }, mix: { MCQ: 30, MSQ: 10, Numerical: 20 } } },
  'ISC 12': { duration_min: 24, n_questions: 16, rules: { types: { MCQ: { c: 1, w: 0 } }, mix: { MCQ: 16 } } },   /* CBSE and ISC: the test is the MCQs of the paper (owner, 26 Dec 2026); the whole paper is a download */
  'CBSE 12': { duration_min: 30, n_questions: 20, rules: { types: { MCQ: { c: 1, w: 0 } }, sections: { A: { c: 1, w: 0 } }, mix: { A: 20 } } } };
let SCHEMES = null;
async function schemes() {
  if (SCHEMES) return SCHEMES;
  SCHEMES = Object.assign({}, SCHEME_FALLBACK);
  try { (await rpc('marking_schemes') || []).forEach(r => { if (!SCHEMES[r.exam] || SCHEMES[r.exam].fb !== false || r.effective_year >= (SCHEMES[r.exam].effective_year || 0)) SCHEMES[r.exam] = Object.assign({ fb: false }, r); }); } catch (e) { /* the built-in values stay */ }
  return SCHEMES;
}
const schemeExam = e => ({ 'IIT-JEE': 'JEE Advanced', 'AIEEE': 'JEE Main', 'CUET-UG': 'CUET' }[e] || e);
const mcqRule = sc => (sc.rules && sc.rules.types && sc.rules.types.MCQ) || { c: 4, w: 1 };
const markText = sc => {
  const t = (sc.rules && sc.rules.types) || {}, ks = Object.keys(t), sig = k => (t[k].c || 0) + '/' + (t[k].w || 0) + '/' + (t[k].p ? 1 : 0);
  const sr = Object.values((sc.rules && sc.rules.sections) || {});
  if (ks.length && sr.some(r => (r.c || 0) !== (t[ks[0]].c || 0)) && new Set(ks.map(sig)).size === 1) return 'marks differ by question';   /* CBSE: 1, 2, 3, 5 and 4 marks by section */
  if (ks.length > 1 && new Set(ks.map(sig)).size > 1) return 'marks differ by question type';
  const r = mcqRule(sc); return '+' + num(r.c, 2) + (r.w ? ' / −' + num(r.w, 2) : '');
};
/* the marks line of ONE past paper in the list. The exam's scheme above is the latest one; older papers had their own (the rows of paper_marking,
   which also grade the test on the server). Add a line here when a paper's row differs from the exam's latest scheme. */
const paperMarks = (exam, year, paper, sc) => {
  const y = +year, m = (c, w) => '+' + c + (w ? ' / \u2212' + w : ''), p = String(paper || '');
  if (exam === 'AIEEE') return [2005, 2006, 2009, 2010].includes(y) ? 'marks differ by question' : y <= 2008 ? m(3, 1) : m(4, 1);
  if (exam === 'CBSE 12' || exam === 'ISC 12') return '1 mark each';   /* the online test: the MCQs */
  if (exam === 'IAT' && y <= 2022) return m(3, 0.75);
  if (exam === 'JEE Main' && (y === 2020 || y === 2021)) return m(4, 1) + ' (numerical ' + m(4) + ')';
  if (exam === 'IIT-JEE') {
    if (/Mains/i.test(p) && (y === 2001 || y === 2002)) return m(5);
    if (/Screening/i.test(p) && y !== 2001) return y === 2000 ? m(1) : m(3, 1);
    return 'marks differ by question';
  }
  if (exam === 'JEE Advanced' && (y === 2014 || (y === 2013 && /Paper.?2/i.test(p)))) return /Paper.?1/i.test(p) ? m(3) : m(3, 1);
  return markText(sc);
};
/* a question as it is stored inside a test (the answer key stays on the server; students never get ids or keys) */
/* JEE Advanced 2026 sections (used for every paper): 1 single correct, 2 one or more correct, 3 numerical, 4 Para questions (Paper 2) or matching (Paper 1).
   A Para question starts with "Para:" (stem, then on the last line what is asked). */
const isParaText = t => /^\s*Para:/i.test(t || '');
const isPara = q => !!q && (q.t === 'Comprehension' || (q.pa != null ? !!q.pa : isParaText(q.q)));   /* every question that starts with "Para:" is a Para question, whatever its answer type (pa: from the index) */
const advSec = q => isPara(q) ? '4' : q.t === 'Matching' ? '4' : q.t === 'Subjective' ? (/,/.test(q.a || '') ? '2' : '1') : ({ MCQ: '1', MSQ: '2', Numerical: '3' }[q.t] || '');
const typeKey = q => isPara(q) ? 'Comprehension' : q.t;
const ADV_MIX = { 1: { MCQ: 4, MSQ: 4, Numerical: 4, Matching: 4 }, 2: { MCQ: 4, MSQ: 5, Numerical: 5, Comprehension: 4 } };
/* CBSE questions with an OR choice are two records CBSE26-Q21A and CBSE26-Q21B (other sets: CBSE26S2-Q23A / CBSE26S2-Q23B): in a test they are ONE question and the student answers either half */
const orBase = q => { const m = /^(CBSE\d{2}(?:S\d+)?-Q\d+)([AB])$/.exec(String((q && q.i) || '')); return m ? [m[1], m[2]] : null; };
function orUnits(list) {
  const out = [], map = new Map();
  (list || []).forEach(q => { const p = orBase(q); if (!p) { out.push({ a: q, b: null }); return; } let u = map.get(p[0]); if (!u) { u = { a: null, b: null }; map.set(p[0], u); out.push(u); } if (p[1] === 'A') u.a = q; else u.b = q; });
  return out.map(u => (u.a ? u : { a: u.b, b: null }));
}
const CUET_SEC = { A: 'Section A · Compulsory', B1: 'Section B1 · Mathematics', B2: 'Section B2 · Applied Mathematics' };
const tq = (q, exam, altRec, opt) => {
  const x = snap(q, (opt && opt.sy) || exam), ok = gradable(q), written = q.t === 'Subjective' && !ok;   /* a written question with 4 options (final answer) is marked like an MCQ but keeps its Subjective tag */
  const o = { id: x.id, type: written ? 'WRITTEN' : x.type === 'Subjective' ? (/,/.test(x.a || '') ? 'MSQ' : 'MCQ') : x.type === 'Comprehension' ? (/,/.test(x.a || '') ? 'MSQ' : 'MCQ') : x.type, q: x.q, o: x.o, a: x.a || '', ch: x.ch, chn: x.chn, tp: x.tp, f: x.f || null, s: q.s === 'P' ? 'P' : 'N' };
  if (exam === 'CBSE 12' && q.e === 'CBSE' && /^[A-E]$/i.test(String(q.sec || ''))) o.sec = String(q.sec).toUpperCase();   /* CBSE Class 12: the section decides the marks (B to E are shown as 4 options) */
  const ownSec = !!(opt && opt.paper && q.sec && !/^Exercise/i.test(q.sec));   /* a past paper: its OWN sections, as stored in its paper_marking row (JEE Advanced 2022 Section 1 is numerical, IIT-JEE uses I to IV) */
  if (exam === 'JEE Advanced' && !ownSec && advSec(q)) o.sec = advSec(q);
  if (opt && opt.sec && !o.sec) o.sec = opt.sec;   /* a section given by the test maker (CBSE Section A filled with one-mark MCQs) */
  if (exam === 'CUET' && /^(section\s*)?(A|B1|B2)$/i.test(String(o.sec || ''))) o.sec = CUET_SEC[String(o.sec).replace(/^section\s*/i, '').toUpperCase()];   /* CUET-UG headings, never the CBSE names of Section A */
  if (ownSec && !o.sec && exam !== 'CBSE 12') o.sec = /^section\b/i.test(q.sec) ? String(q.sec) : 'Section ' + q.sec;   /* a past paper's own section, shown as a heading; scheme_rule() drops the word "Section" and uses the paper's own marks for that section */
  if (exam === 'IIT JAM' && /^(section\s*)?[AC][12]$/i.test(String(q.sec || ''))) o.sec = String(q.sec).replace(/^section\s*/i, '').toUpperCase();   /* IIT JAM: the bare A1 / A2 / C1 / C2 are the keys of its marking scheme (A2 and C2 carry 2 marks); B stays "Section B" (never the CBSE Section B) and is marked as MSQ */
  if (q.t === 'Subjective' && ok) o.sj = 1;
  if (altRec) { const y = tq(altRec, exam); o.alt = { rid: y.id, type: y.type, q: y.q, o: y.o, f: y.f, a: y.a, tp: y.tp }; }   /* the other half of an OR question */
  if (!ok) o.nk = true;   /* no answer key we can mark (or a written answer): shown in the test, not marked, answer shown in the review */
  return o;
};
const shuffled = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const AUD_NAME = { self: 'Only me', teachers_link: 'Link for Premium teachers', all_teachers: 'All teachers', all_students: 'All students' };
const byLabel = (a, b) => /65\(B\)/.test(a.label) - /65\(B\)/.test(b.label) || a.label.localeCompare(b.label);   /* CBSE 65(B), the paper for visually impaired candidates, comes after the regular sets */
function papersOf(B, exam) {
  const pm = new Map();
  B.qs.forEach(x => { if (x.s === 'P' && x.p && examOfQ(x) === exam) { const k = paperKey(x); if (!pm.has(k)) pm.set(k, Object.assign(paperInfo(x), { exam, qs: [] })); pm.get(k).qs.push(x); } });
  return [...pm.values()].sort((a, b) => b.t - a.t || a.sh - b.sh || byLabel(a, b));
}
async function showMyRank(testId) {
  try {
    const r = await rpc('my_rank', { p_test: testId });
    if (!r) { toast('Your rank appears after you submit the test.'); return; }
    modal('Your rank', h('div', { class: 'pt-stats' }, stat('Rank', '#' + r.rank + ' of ' + r.of), stat('Your score', num(r.score, 2) + ' / ' + num(r.max_score, 2)), stat('Top score', num(r.top, 2))),
      [{ text: 'Close', pri: true, onclick: () => {} }]);
  } catch (e) { toast(e.message); }
}
async function showLinkRanking(testId, title) {
  try {
    const list = await rpc('link_ranking', { p_test: testId });
    modal('Ranking · ' + title, list.length ? h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Rank', 'Teacher', 'School', 'Score', 'Time'].map(x => h('th', { text: x })))),
      h('tbody', {}, list.map(x => h('tr', {}, h('td', { class: 'pt-num', text: '#' + x.rank }), h('td', {}, h('b', { text: x.name || '—' })), h('td', { text: x.school || '—' }),
        h('td', { class: 'pt-num', text: num(x.score, 2) + ' / ' + num(x.max_score, 2) }), h('td', { class: 'pt-num', text: mmss(x.time_taken_sec) })))))) : empty('Nobody has taken it yet', 'Share the link with other Premium teachers.'),
      [{ text: 'Close', pri: true, onclick: () => {} }]);
  } catch (e) { toast(e.message); }
}
let PP_EXPLAIN = false;   /* the "Explanation" switch of every download menu (full solutions; they carry the answer key too) */
let PP_KEY = false;       /* the "Answer key" switch of every download menu */
/* the two switches of a download menu: Answer key and Explanation. Explanation always includes the answer key, so switching it on also switches the key on, and switching the key off switches the explanation off. */
const ppSub = k => k === 'key' ? (PP_KEY || PP_EXPLAIN ? 'On: the answer key is added' : 'Off: no answers') : !can('pdf') ? 'Premium: worked solutions in the PDF' : (PP_EXPLAIN ? 'On: full solutions are added' : 'Off: no solutions');
const ppOn = k => k === 'key' ? (PP_KEY || PP_EXPLAIN) : PP_EXPLAIN;
const ppOpts = () => (PP_KEY || PP_EXPLAIN ? { key: true, exp: PP_EXPLAIN, explain: PP_EXPLAIN } : undefined);
const ppLabel = what => what + (PP_EXPLAIN ? ' with solutions' : PP_KEY ? ' with answer key' : '');
function ppToggles() {
  const paint = el => { const m = el.closest('.pt-dmenu'); if (m) m.querySelectorAll('[data-pp]').forEach(b => { b.setAttribute('aria-checked', String(ppOn(b.dataset.pp))); const sm = b.querySelector('small'); if (sm) sm.textContent = ppSub(b.dataset.pp); }); };
  return [
    { keep: true, pp: 'key', check: () => ppOn('key'), icon: IC.key, text: 'Answer key', sub: ppSub('key'), onclick: el => { if (ppOn('key')) { PP_KEY = false; PP_EXPLAIN = false; } else PP_KEY = true; paint(el); } },
    { keep: true, pp: 'exp', check: () => ppOn('exp'), icon: IC.eye, text: 'Explanation', sub: ppSub('exp'), onclick: el => { if (!can('pdf')) { toast('PDFs with worked solutions are part of Premium. The PDF with the answer key is free.'); return; } PP_EXPLAIN = !PP_EXPLAIN; if (PP_EXPLAIN) PP_KEY = true; paint(el); } }];
}
/* the years that have papers, drawn before the question list has arrived (afterwards the years come from the papers themselves) */
const yrs = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => b - i);
const PAPER_YEARS = { 'JEE Main': yrs(2013, 2026), 'JEE Advanced': yrs(2013, 2026), 'IIT-JEE': yrs(2000, 2012), 'AIEEE': yrs(2002, 2012), 'KCET': yrs(2017, 2026), 'NDA': yrs(2020, 2026), 'IAT': yrs(2017, 2026), 'CBSE 12': yrs(2024, 2026), 'ISC 12': [2026, 2025, 2024, 2023, 2020], 'CUET-UG': [2026, 2024, 2023], 'IIT JAM': yrs(2020, 2026) };
let PP_SEL = { exam: 'JEE Main', year: 0 };   /* the exam and year last chosen in this visit (0 = none, or all years) */
async function pagePersonal(arg) {
  const onlyPicker = /^pyq(\/|$)/.test(arg || ''), want = (onlyPicker && arg.slice(4)) || '';   /* #/modes/pyq: the paper picker alone (Previous Year Papers); #/modes/pyq/<paper key> (from the public page of a paper) shows that paper first */
  if (!onlyPicker && P().role === 'student') { location.replace('#/reports'); return; }   /* students have one results page: My Reports */
  /* the paper picker opens at once (exams and years); the question list loads behind it while the student chooses the year */
  let ov = { mine: [], taken: [], offered: [] }, B = null, SC = SCHEME_FALLBACK;
  if (!onlyPicker) {
    show(head('My Performance', 'Your tests and results stay in your own account.'), loading('Loading your tests…'));
    [ov, B] = await Promise.all([rpc('personal_overview'), fresh(TE().bank())]); CHN = B.chapters; SC = await schemes();
  }
  let exam = PP_SEL.exam, year = PP_SEL.year; const byExam = {}, papers = e => byExam[e] || (byExam[e] = papersOf(B, e));
  const paperBox = h('div', { class: 'pp-rows' }), examBar = h('div', { class: 'pp-exgrid', role: 'group', 'aria-label': 'Exam' }), yearBar = h('div', { class: 'pp-years', role: 'group', 'aria-label': 'Year' });
  const anyFive = pp => pp.qs.length === 30 && pp.qs[0].y >= 2021 && pp.qs[0].y <= 2024 && schemeExam(exam) === 'JEE Main';   /* JEE Main 2021 to 2024: 20 MCQ + any 5 of 10 numerical questions = 100 marks (the paper's own scheme sets the limit) */
  const mcqOnly = pp => pp.exam === 'CBSE 12' || pp.exam === 'ISC 12', mcqsOf = pp => pp.qs.filter(q => q.t === 'MCQ' && gradable(q));   /* board papers (owner, 26 Dec 2026): the online test has only the MCQs; the whole paper is a download */
  const startPaper = async (paper, btn) => {
    const ex = schemeExam(paper.exam), sc = SC[ex] || SC['JEE Main'], rule = mcqRule(sc);
    let qs = [], list = paper.qs, label = paper.label;   /* the real paper: its own numbering, sections and order, never shuffled or regrouped */
    if (isCuetPaper(paper)) {   /* CUET: Section A + the one B section the student chose */
      const pick = await askCuetSection(cuetAny25(paper)); if (!pick) return;
      list = paper.qs.filter(q => { const k = String(q.sec || '').toUpperCase(); return k === 'A' || k === pick; }); label = paper.label + ' · Section A + ' + pick;
    }
    if (mcqOnly(paper)) list = mcqsOf(paper);
    btn.disabled = true;
    try {
      await fillQs(list, { paper: (paper.qs.find(q => q.ps) || {}).ps });   /* only this paper's file */
      qs = orUnits(paperOrder(list)).map(u => tq(u.a, ex, u.b, { paper: true }));
      const r = await rpc('create_personal_test', { p_title: ex === 'CBSE 12' ? 'Class 12 CBSE Maths Exam ' + (paper.qs[0].y || '') + ' (' + String(paper.qs[0].p).replace(/^CBSE\.12\.\d{4}\./, '') + ') MCQs' : mcqOnly(paper) ? label + ' MCQs' : label, p_duration_min: null, p_marks_correct: rule.c, p_marks_wrong: rule.w, p_questions: qs, p_paper_key: (paper.qs.find(q => q.ps) || {}).ps || paper.key, p_audience: 'self', p_exam: ex });
      location.hash = '#/t/' + r.code;   /* the test opens on its instructions: it starts only when you press Start */
    } catch (e) { toast(e.message); btn.disabled = false; }
  };
  /* Download / share of a past paper, always in the paper's own order; "Solutions / explanations" adds the answer key and the full solutions */
  const paperMenu = (btn, pp) => {
    const ids = () => paperOrder(pp.qs).map(q => q.i), load = () => fillQs(pp.qs, { paper: (pp.qs.find(q => q.ps) || {}).ps });
    const opts = () => Object.assign({ file: pp.label }, ppOpts() || {}), lbl = () => pp.dateLine;
    const fail = what => x => toast('Could not make the ' + what + ': ' + ((x && x.message) || 'try again'));
    dropMenu(btn, [
      ...ppToggles(),
      '-',
      { icon: IC.pdf, text: 'Download PDF', sub: 'The paper in its real order', onclick: () => load().then(() => TE().exportIds(ids(), pp.title, 'pdf', lbl(), '', '', opts())).catch(fail('PDF')) },
      can('docx') ? { icon: IC.docx, text: 'Download Word', sub: 'Editable question paper', onclick: () => load().then(() => TE().exportIds(ids(), pp.title, 'docx', lbl(), '', '', opts())).catch(fail('Word file')) } : null,
      can('pptx') ? { icon: IC.pptx, text: 'Download PowerPoint', sub: 'One question per slide', onclick: () => load().then(() => TE().exportIds(ids(), pp.title, 'pptx', lbl(), '', '', opts())).catch(fail('PowerPoint')) } : null,
      can('share') ? { icon: IC.share, text: 'Share PDF…', sub: 'WhatsApp, email or your phone’s apps', onclick: async () => { toast('Preparing the PDF…'); try { await load(); const r = await TE().pdfIds(ids(), pp.title, lbl(), '', '', opts()); if (r) shareReady(r.blob, r.file, pp.label); } catch (x) { fail('PDF')(x); } } } : null,
      { icon: IC.link, text: 'Copy link to this page', sub: 'The page link, not the PDF', onclick: () => copy(location.origin + '/dashboard#/modes/pyq/' + keyOf(pp), 'Link of this paper copied') }]);
  };
  const exLogo = e => { const ini = h('span', { class: 'pp-exini', text: (PAPER_LABEL[e] || e).replace(/\(.*\)/, '').split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 4).toUpperCase(), hidden: true });
    const img = h('img', { src: 'img/exams/' + (PAPER_LOGO[e] || 'x') + '.webp', alt: '', width: 40, height: 40, loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', () => { img.remove(); ini.hidden = false; });
    return h('span', { class: 'pp-exlogo', 'aria-hidden': 'true' }, img, ini); };
  const keyOf = pp => (pp.qs.find(q => q.ps) || {}).ps || pp.key, isWanted = pp => !!want && keyOf(pp) === want;
  const drawPapers = () => {
    examBar.textContent = '';
    PAPER_EXAMS.forEach(e => { const n = B ? papers(e).length : -1;
      examBar.append(h('button', { type: 'button', class: 'pp-ex', 'aria-pressed': String(e === exam), disabled: !n, title: n ? '' : 'Papers coming soon', onclick: () => { exam = e; year = 0; drawPapers(); } },
        exLogo(e), h('span', { class: 'pp-exn', text: PAPER_LABEL[e] || e }), h('span', { class: 'pp-exc', text: n < 0 ? '\u2026' : n ? n + (n === 1 ? ' paper' : ' papers') : 'Coming soon' }))); });
    /* the year: JEE Main has too many papers for one list, so a year must be chosen there; the other exams start with all years */
    const must = exam === 'JEE Main', yOf = pp => +pp.qs[0].y || 0, years = B ? [...new Set(papers(exam).map(yOf))].filter(Boolean).sort((a, b) => b - a) : PAPER_YEARS[exam] || [];
    if (!years.includes(year)) year = 0;
    PP_SEL = { exam, year };
    yearBar.hidden = years.length < 2; yearBar.textContent = '';
    yearBar.append(h('b', { text: must ? 'Choose a year' : 'Year' }), ...(must ? [] : [0]).concat(years).map(y => h('button', { type: 'button', class: 'pp-yr', 'aria-pressed': String(y === year), text: y ? String(y) : 'All years', onclick: () => { year = y; drawPapers(); } })));
    paperBox.textContent = '';
    if (must && !year) { paperBox.append(h('p', { class: 'pp-pick', text: 'Choose a year above to see its JEE Main papers.' })); return; }
    if (!B) { paperBox.append(loading('Loading the papers…')); return; }
    const sc = SC[schemeExam(exam)] || SC['JEE Main'];
    papers(exam).filter(pp => !year || yOf(pp) === year).forEach(pp => { const nm = pp.qs.filter(q => !gradable(q) && !subjNoQuiz(q)).length, board = mcqOnly(pp), nq = board ? mcqsOf(pp).length : 0, sj = board ? !nq : pp.qs.some(q => q.t === 'Subjective');   /* a paper with written questions cannot be a quiz: download only; CBSE and ISC papers: their MCQs are the quiz */
      paperBox[isWanted(pp) ? 'prepend' : 'append'](h('div', { class: 'pp-row' + (isWanted(pp) ? ' pp-want' : '') },
        h('div', { class: 'pp-rinfo' }, h('b', { text: pp.label }),
          h('small', { text: board && !nq ? new Set(pp.qs.map(qnoOf)).size + ' written questions \u00b7 ' + (yOf(pp) < 2023 ? 100 : 80) + ' marks \u00b7 3 hours' : board && nq ? 'Online test: ' + nq + ' MCQs \u00b7 ' + Math.ceil(1.5 * nq) + ' min \u00b7 ' + nq + ' marks' : (isCuetPaper(pp) ? cuetAny25(pp) ? '40 questions (Section A: 15 + any 25 of 35 in B1 or B2, your choice)' : '50 questions (Section A + B1 or B2, your choice)' : anyFive(pp) ? '30 questions (Section A: 20, Section B: any 5 of 10)' : orUnits(pp.qs).length + ' questions') + ' · ' + sc.duration_min + ' min' + (sc.rules && +sc.rules.reading_min ? ' + ' + sc.rules.reading_min + ' min reading' : '') + ' · ' + paperMarks(exam, pp.qs[0].y, pp.qs[0].p, sc) }), board && nq ? h('small', { class: 'pp-note', text: 'The whole paper (' + (exam === 'CBSE 12' ? orUnits(pp.qs).length : new Set(pp.qs.map(qnoOf)).size) + ' questions, 80 marks, 3 hours) has written answers: download it.' }) : board && !nq ? h('small', { class: 'pp-note', text: 'This paper has no multiple choice questions, so there is no online test: download it.' }) : sj ? h('small', { class: 'pp-note', text: 'This paper contains subjective questions and can\u2019t be used as a quiz test. Download this paper.' }) : nm ? h('small', { class: 'pp-note', text: nm + ' not auto-marked (no answer key to mark)' }) : null),
        h('div', { class: 'pp-ract' },
          h('button', { type: 'button', class: 'pp-pdf', title: 'Download or share this paper', 'aria-label': 'Download or share ' + pp.label, 'aria-haspopup': 'menu', html: IC.share, onclick: e => paperMenu(e.currentTarget, pp) }),
          sj ? null : h('button', { type: 'button', class: 'btn pri pp-att', title: 'Opens the instructions first; the timer starts when you press Start', onclick: e => startPaper(pp, e.currentTarget) }, board ? 'Attempt MCQs' : 'Attempt Now')))); });
  };
  const status = x => !x.attempt_id ? badge('Not started', 'mute') : x.attempt_status === 'submitted' ? badge('Submitted', 'ok') : badge('In progress', 'mid');
  ov.mine = ov.mine.filter(x => x.audience !== 'self' || x.attempt_id);   /* a test you never started is not a test: only started or submitted ones are listed */
  const mineRow = (x, m) => h('tr', {},
    h('td', {}, h('b', { text: x.title }), h('div', { class: 'pt-hint', text: day(x.created_at) + ' · ' + x.n_questions + ' questions · ' + x.duration_min + ' min' }), resTags(m)),
    h('td', {}, status(x)), h('td', { class: 'pt-num', text: x.attempt_status === 'submitted' ? num(x.score, 2) + ' / ' + num(x.max_score, 2) : '—' }),
    h('td', {}, h('div', { class: 'pt-actions pt-nowrap' },
      x.attempt_status === 'submitted' ? [link('#/report/' + x.attempt_id, 'Report', 'btn'), h('button', { type: 'button', class: 'btn', text: 'Export', onclick: () => exportResult(x.attempt_id, x.title) })] : ['self', 'teachers_link'].includes(x.audience) ? h('button', { type: 'button', class: 'btn pri', text: x.attempt_id ? 'Resume' : 'Open', onclick: () => { location.hash = '#/t/' + x.code; } }) : null,
      x.audience === 'teachers_link' ? h('button', { type: 'button', class: 'btn', text: 'Copy link', onclick: () => copy(testLink(x.code), 'Link copied') }) : null,
      x.audience === 'teachers_link' ? h('button', { type: 'button', class: 'btn', text: 'Ranking', onclick: () => showLinkRanking(x.id, x.title) }) : null,
      x.audience === 'all_teachers' || x.audience === 'all_students' ? link('#/results/' + x.id, 'Results', 'btn') : null)));
  const takenRow = (x, m) => h('tr', {},
    h('td', {}, h('b', { text: x.title }), h('div', { class: 'pt-hint', text: AUD_NAME[x.audience] || '' }), resTags(m)), h('td', {}, status(x)),
    h('td', { class: 'pt-num', text: x.attempt_status === 'submitted' ? num(x.score, 2) + ' / ' + num(x.max_score, 2) : '—' }),
    h('td', {}, h('div', { class: 'pt-actions pt-nowrap' }, x.attempt_status === 'submitted' ? link('#/report/' + x.attempt_id, 'Report', 'btn') : h('button', { type: 'button', class: 'btn pri', text: 'Resume', onclick: () => { location.hash = '#/t/' + x.code; } }),
      x.attempt_status === 'submitted' && ['teachers_link', 'all_teachers'].includes(x.audience) ? h('button', { type: 'button', class: 'btn', text: 'My rank', onclick: () => showMyRank(x.test_id) }) : null)));
  drawPapers();
  const startCard = card(h('h2', { text: 'Choose a paper' }), h('p', { class: 'pt-hint', text: 'Pick the exam, then the year and the paper. You see the instructions and the marking scheme first; the timer starts only when you press Start.' }), examBar, yearBar, paperBox);
  if (onlyPicker) { show(modeBanner('PYP', 'Previous Year Papers', 'Every question of the real paper, with the real time and marking.'), startCard);
    try { const [b, s] = await Promise.all([TE().bank(), schemes()]); B = b; SC = s; CHN = B.chapters;
      if (want) { const e = PAPER_EXAMS.find(x => papers(x).some(isWanted)); if (e) { exam = e; year = +papers(e).find(isWanted).qs[0].y || 0; } }
      if (paperBox.isConnected) { drawPapers(); const w = paperBox.querySelector('.pp-want'); if (w) w.scrollIntoView({ block: 'center' }); } }
    catch (e) { if (paperBox.isConnected) { paperBox.textContent = ''; paperBox.append(errorBox((e && e.message) || 'Check your connection and try again.', () => pagePersonal(arg))); } }
    return;
  }
  show(head('My Performance', 'Your tests and results stay in your own account.', link('#/modes', 'Start a new test', 'btn pri')),
    offeredCard(ov.offered),
    card(h('h2', { text: 'My tests and results' }), ov.mine.length ? resTable(ov.mine, ['Test', 'Status', 'Score', ''], mineRow, { label: 'My tests and results' }) : empty('No tests yet', 'Open Tests/Exams to start your first one.', link('#/modes', 'Tests/Exams', 'btn pri'))),
    ov.taken.length ? card(h('h2', { text: 'Tests I took by link' }), resTable(ov.taken, ['Test', 'Status', 'Score', ''], takenRow, { label: 'Tests I took by link' })) : null);
}
/* ---------- Tests: five ways to start a test (v975) ----------
   1 Create Your Personal Test · 2 Previous Year Actual Exam · 3 Chapterwise Mock Test · 4 Similar & Sure-Shot Questions · 5 Full-Length Mock.
   Every test is made for the person alone and starts at once. The marks and the time come from the exam's official scheme (table
   marking_schemes); the server stamps them on each question, so they cannot be changed from the browser. */
const isFree = () => { const p = AU().perm; return !(p.premium || p.staff || p.isAdmin); };
/* the sections of each exam's latest paper, shown in the summary of a test */
const PAPER_SHAPE = { 'JEE Main': 'Section A: 20 MCQ \u00b7 Section B: 5 numerical value questions, all compulsory', 'KCET': '60 MCQ, no negative marking', 'NDA': '120 MCQ', 'IAT': '15 MCQ', 'IIT JAM': 'Section A: 30 MCQ (1 or 2 marks, \u22121/3 or \u22122/3) \u00b7 Section B: 10 MSQ (2 marks, no negative) \u00b7 Section C: 20 numerical (1 or 2 marks, no negative)',
  'CUET': 'Section A: 15 compulsory questions \u00b7 then Section B1 (Mathematics) or Section B2 (Applied Mathematics): 35 questions, your choice', 'CBSE 12': 'Section A of the board paper: 20 MCQ, no negative marking',
  'JEE Advanced': 'Section 1: MCQ \u00b7 Section 2: one or more correct \u00b7 Section 3: numerical \u00b7 Section 4: matching / para' };
/* the same question must not appear twice in one test (the same question can be in two papers, e.g. CBSE Set 1 and Set 2): drop repeats once the text is loaded, and fill up from the spare pool */
const dupKey = q => String(q.q || '').replace(/\\text\{([^{}]*)\}/g, '$1').replace(/[^0-9a-zA-Z]+/g, '').toLowerCase() + '|' + (q.o || []).map(x => String(x).replace(/[^0-9a-zA-Z]+/g, '').toLowerCase()).join('|');
/* two records are the same question when text and options agree, or when a long text agrees (the same question asked again with other options) */
const dupKeys = q => { const k = dupKey(q), stem = k.split('|')[0]; return stem.length > 60 ? [k, '#' + stem] : [k]; };
/* The questions of a mock or practice test (never an actual past paper): a question that is twice in the pick (the three CBSE sets and re-asked
   PYQs share questions) or a BONUS question (faulty, dropped by the exam: free marks) gives its place to a new one of the same type and, where possible, the
   same source, exam and level. With pairs (CBSE) an OR pair is one question; with secs (CBSE, CUET-UG) or pairs the new question comes from the same section. */
async function noRepeats(o) {
  const strict = !!(o.pairs || o.secs || o.exam === 'JEE Advanced'), units = l => (o.pairs ? orUnits(l) : l.map(q => ({ a: q, b: null })));
  const both = u => [u.a, u.b].filter(Boolean), secOf = q => String((o.secs && o.secs[q.i]) || q.sec || '').toUpperCase();
  const list = units(o.qs), seen = new Set(), used = new Set(o.qs.map(q => q.i));
  await fillQs(o.qs);
  const ok = u => both(u).every(q => q.q != null && !/^BONUS$/i.test(String(q.a || '').trim()) && !dupKeys(q).some(k => seen.has(k)));
  const keep = u => both(u).forEach(q => dupKeys(q).forEach(k => seen.add(k)));
  const gaps = [];
  list.forEach((u, n) => { if (both(u).some(q => q.q == null) || (!o.pairs && isPara(u.a)) || ok(u)) { if (u.a.q != null) keep(u); } else gaps.push(n); });
  if (gaps.length) {
    const spare = shuffled(units((o.pool || []).filter(q => !used.has(q.i))));
    for (const n of gaps) {
      const was = list[n].a, sec = secOf(was);
      const fit = spare.filter(u => (o.pairs || !isPara(u.a)) && (strict ? (o.pairs || o.secs ? secOf(u.a) === sec : typeKey(u.a) === typeKey(was)) : true))
        .map((u, k) => [u, (typeKey(u.a) === typeKey(was) ? 0 : 8) + (u.a.s === was.s ? 0 : 4) + (u.a.e === was.e ? 0 : 2) + (u.a.d === was.d ? 0 : 1), k]).sort((x, y) => x[1] - y[1] || x[2] - y[2]).map(x => x[0]);
      list[n] = null;
      for (let k = 0; k < fit.length && k < 30 && !list[n]; k += 6) {
        const few = fit.slice(k, k + 6); await fillQs(few.flatMap(both));
        const u = few.find(ok); if (!u) continue;
        keep(u); list[n] = u; spare.splice(spare.indexOf(u), 1); if (o.secs && o.secs[was.i]) o.secs[u.a.i] = o.secs[was.i];
      }
    }
  }
  o.qs = list.filter(Boolean).flatMap(both);
}
async function launchTest(o) {
  const SC = await schemes(), sc = SC[o.exam] || SC['JEE Main'], rule = mcqRule(sc);
  await noRepeats(o); if (o.order) o.qs = o.order(o.qs);   /* the questions were picked from the index: now only the chapters that hold them are fetched, and repeats are replaced;
     the chosen order (easy to hard, NDA chapter wise, the paper's type order) is applied AFTER that. Never given for an actual past paper. */
  const r = await rpc('create_personal_test', { p_title: o.title, p_duration_min: o.mins == null ? null : o.mins, p_marks_correct: rule.c, p_marks_wrong: rule.w,
    p_questions: o.pairs ? orUnits(o.qs).map(u => tq(u.a, o.exam, u.b, o.secs && o.secs[u.a.i] ? { sec: o.secs[u.a.i] } : null)) : o.qs.map(q => tq(q, o.exam, null, { sec: (o.secs && o.secs[q.i]) || '', sy: o.sy })), p_paper_key: o.key || null, p_audience: 'self', p_exam: o.exam });
  location.hash = '#/t/' + r.code;   /* the instructions come first; the test starts when you press Start */
}
/* pick n questions, chapters mixed evenly when asked */
/* the difficulty slider of the mocks: share of L1, L2 and L3 questions at each of its five stops (null = no bias) */
const TOUGH_MIX = [[1, 0, 0], [.6, .3, .1], null, [.1, .3, .6], [0, 0, 1]];
const TOUGH_NAME = ['Easy', 'Mostly easy', 'Balanced', 'Mostly tough', 'Tough'];
const TOUGH_HINT = ['Only Level 1 (easy) questions.', 'About 60% easy, 30% moderate and 10% tough questions.', 'The usual mix of easy, moderate and tough questions.', 'About 10% easy, 30% moderate and 60% tough questions.', 'Only Level 3 (tough) questions.'];
function takeEven(list, k) {   /* chapters mixed evenly */
  const out = [], g = new Map(); shuffled(list).forEach(q => { if (!g.has(q.cc)) g.set(q.cc, []); g.get(q.cc).push(q); });
  const lists = shuffled([...g.values()]); for (let i = 0; out.length < k && lists.some(l => l.length); i++) { const l = lists[i % lists.length]; if (l.length) out.push(l.pop()); }
  return out;
}
/* pick n questions; tough (0 to 4) steers the levels. At the two ends (Easy, Tough) only that level is used, so a test can be shorter if there are too few. */
function pickN(pool, n, even, used, tough) {
  const list = pool.filter(q => !used.has(q.i)), take = (arr, k) => (even ? takeEven(arr, k) : shuffled(arr).slice(0, k)), mx = tough == null ? null : TOUGH_MIX[tough];
  let out;
  if (!mx) out = take(list, n);
  else {
    const by = { L1: [], L2: [], L3: [] }; list.forEach(q => { (by[q.d] || by.L2).push(q); });
    const lv = ['L1', 'L2', 'L3'], want = mx.map(x => Math.round(x * n)); const top = want.indexOf(Math.max(...want)); want[top] += n - want.reduce((a, x) => a + x, 0);
    out = []; lv.forEach((k, i) => { if (want[i] > 0) out.push(...take(by[k], want[i])); });
    if (out.length < n && tough !== 0 && tough !== 4) {   /* a level ran short: fill from the other levels, nearest to the wanted end first */
      const got = new Set(out), order = tough === 1 ? lv : lv.slice().reverse();
      order.forEach(k => { if (out.length < n) { const more = take(by[k].filter(q => !got.has(q)), n - out.length); more.forEach(q => got.add(q)); out.push(...more); } });
    }
    out = shuffled(out);
  }
  out.forEach(q => used.add(q.i)); return out;
}
/* the questions of a test: for each type in mix (for example MCQ 20, Numerical 5) about ratioP of them from PYQs and the rest from practice questions */
/* Order rules: JEE Advanced and CBSE keep their sections in order (Advanced: MCQ, then MSQ, then Numerical; CBSE: A, B, C, D, E) and the questions are shuffled only inside a section.
   NDA is chapter wise: 4 to 5 questions of a chapter come one after the other. */
function ndaOrder(list) {
  const g = new Map(); shuffled(list).forEach(q => { const c = syCh(q, 'NDA'); if (!g.has(c)) g.set(c, []); g.get(c).push(q); });
  const out = []; shuffled([...g.values()]).forEach(l => { const r = Math.ceil(l.length / 5); let i = 0; for (let j = 0; j < r; j++) { const k = Math.ceil((l.length - i) / (r - j)); out.push(...l.slice(i, i + k)); i += k; } });
  return out;
}
/* JEE Advanced Section 4: Para questions. Questions of one Para (same text before the last line) stay together, two Paras of two questions each when possible. */
function pickParas(pool, n, used) {
  const g = new Map(); pool.filter(q => !used.has(q.i)).forEach(q => { const t = String(q.q || ''), k = q.pg || t.slice(0, Math.max(0, t.lastIndexOf('\n'))) || t; if (!g.has(k)) g.set(k, []); g.get(k).push(q); });   /* pg: the paragraph group from the index */
  const out = []; shuffled([...g.values()].filter(l => l.length >= 2)).concat(shuffled([...g.values()].filter(l => l.length < 2))).forEach(l => { if (out.length < n) out.push(...shuffled(l).slice(0, Math.min(2, n - out.length))); });
  out.forEach(q => used.add(q.i)); return out;
}
function compose(poolP, poolN, mix, ratioP, even, tough, exam) {
  const used = new Set(), out = [];
  Object.entries(mix).forEach(([type, n]) => {
    if (type === 'Comprehension') { const tp = poolP.filter(q => typeKey(q) === type), tn = poolN.filter(q => typeKey(q) === type); let got = pickParas(tp, Math.min(n, tp.length, ratioP >= 1 ? n : Math.round(n * ratioP) || (tn.length ? 0 : n)), used); if (got.length < n) got = got.concat(pickParas(tn, n - got.length, used)); if (got.length < n) got = got.concat(pickParas(tp, n - got.length, used)); out.push(...got); return; }
    const tp = poolP.filter(q => typeKey(q) === type), tn = poolN.filter(q => typeKey(q) === type), nP = Math.min(tp.length, Math.round(n * ratioP));
    let got = pickN(tp, nP, even, used, tough).concat(pickN(tn, n - nP, even, used, tough));
    if (got.length < n) got = got.concat(pickN(tp, n - got.length, even, used, tough));
    if (got.length < n) got = got.concat(pickN(tn, n - got.length, even, used, tough));
    out.push(...(exam === 'NDA' ? got : shuffled(got)));
  });
  return exam === 'NDA' ? ndaOrder(out) : out;
}
/* the control bar on top of the mocks: where the questions come from (PYQ, Non-PYQ, Mix) and how tough they are (slider).
   Free accounts have PYQ only: the other two buttons are locked and lead to Premium. */
function mockBar(onChange, o) {
  o = o || {};
  const free = isFree(), st = { src: o.src || (free ? 'P' : 'M'), tough: 2 };
  const lockIc = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';
  const seg = h('div', { class: 'mk-seg', role: 'group', 'aria-label': 'Where the questions come from' });
  const hint = h('p', { class: 'mk-hint', role: 'status' }), slider = h('input', { type: 'range', class: 'mk-range', min: 0, max: 4, step: 1, value: 2, 'aria-label': 'Difficulty of the questions' });
  const drawSeg = () => { seg.textContent = ''; [['P', 'PYQ', 'Previous year questions'], ['N', 'Non-PYQ', 'Practice questions'], ['M', 'Mix', 'Both']].forEach(([k, t, sub]) => {
    const off = free && k !== 'P';
    seg.append(h('button', { type: 'button', class: 'mk-sb' + (off ? ' is-off' : ''), 'aria-pressed': String(st.src === k), disabled: off, 'aria-disabled': off ? 'true' : null, title: off ? 'Non-PYQ and Mix questions are part of Premium' : sub, onclick: () => { if (off) return; st.src = k; drawSeg(); onChange(); } },
      h('b', { text: t }), off ? h('span', { class: 'mk-lock', html: lockIc + ' Premium' }) : h('small', { text: sub })));
  }); };
  const drawHint = () => { hint.textContent = TOUGH_NAME[st.tough] + ': ' + TOUGH_HINT[st.tough]; };
  slider.addEventListener('input', () => { st.tough = +slider.value; drawHint(); onChange(); });
  drawSeg(); drawHint();
  const el = h('section', { class: 'mk-bar' + (o.noSrc || o.noTough ? ' mk-one' : '') },
    o.noSrc ? null : h('div', { class: 'mk-col' }, h('span', { class: 'mk-l', text: 'Question source' }), seg, free ? h('small', { class: 'mk-fine', html: 'Free accounts can choose PYQ only. <a href="#/membership">Get Premium</a> for Non-PYQ and Mix.' }) : null),
    o.noTough ? null : h('div', { class: 'mk-col' }, h('span', { class: 'mk-l', text: 'Difficulty' }), slider, h('div', { class: 'mk-ticks', 'aria-hidden': 'true' }, TOUGH_NAME.map(t => h('span', { text: t }))), hint));
  return { el, st };
}
const srcWord = { P: 'PYQ', N: 'Practice', M: 'Mixed' };
const mockTag = st => ' · ' + srcWord[st.src] + (st.tough === 2 ? '' : ' · ' + TOUGH_NAME[st.tough]);
/* how many questions of a list match the bar: source, then level (the two ends keep one level only) */
function mockPool(list, st) { const l = list.filter(q => st.src === 'M' || (st.src === 'P') === (q.s === 'P')); return st.tough === 0 ? l.filter(q => q.d === 'L1') : st.tough === 4 ? l.filter(q => q.d === 'L3') : l; }
const TXI = {
  pyq: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
  chapter: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H20v14H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20M9 9h6M9 13h4"/></svg>',
  sure: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.3 2.8 1-5.9-4.2-4.1 5.9-.8z"/></svg>',
  custom: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1.5 14h5M9.5 8h5M17.5 16h5"/></svg>',
  full: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4.5l3 1.8M9.5 2.5h5"/></svg>' };
const MODES = [
  { k: 'pyq', t: 'Previous Year Papers', d: 'Sit a real paper, shift by shift: every question in its real order, the real time and the real marking.', tags: ['JEE · CBSE · ISC · CUET-UG', 'KCET · NDA · IAT · JAM', 'Real marking'], tone: 'blue' },
  { k: 'chapter', t: 'Chapter Wise Mock', d: 'Pick one chapter and get a timed test of its questions, sized for the exam you aim at.', tags: ['JEE · CBSE · CUET-UG · KCET · NDA · IAT', 'Any chapter'], tone: 'green' },
  { k: 'sure', t: 'Must Solve / Similar Questions', d: 'Only the questions that came again and again in JEE, plus the sure-shot ones.', tags: ['High yield', 'All chapters or one'], tone: 'gold' },
  { k: 'custom', t: 'Create Your Practice Test', d: 'You decide the chapters, the source, the difficulty, the number of questions and the time.', tags: ['Your own mix', 'Any chapter'], tone: 'violet' },
  { k: 'full', t: 'Full Length Mock', d: 'A whole exam: chapters mixed, with the official duration, question count and marking.', tags: ['Official timing', 'All chapters'], tone: 'rose' }];
const modeBanner = (kick, title, sub, ...actions) => h('section', { class: 'tx-banner' }, h('div', { class: 'tx-b-in' }, h('span', { class: 'tx-kick', text: kick }), h('h1', { text: title }), sub ? h('p', { text: sub }) : null), h('div', { class: 'tx-b-act' }, link('#/modes', '‹ Tests/Exams', 'btn tx-ghost'), actions));
async function pageModes(arg) {
  if (/^pyq(\/|$)/.test(arg)) return pagePersonal(arg);
  if (arg === 'custom') return modeCustom();
  if (arg === 'chapter') return modeChapter();
  if (arg === 'sure') return modeSure();
  if (arg === 'full') return modeFull();
  /* every kind of test is open to every plan; only the choice of Non-PYQ or Mix questions inside a test is part of Premium */
  const free = isFree();
  let n = null; try { const c = await rpc('menu_counts'); n = c && c.personal; } catch (e) { n = null; }
  show(head('Tests/Exams', 'Choose how you want to be tested. Every result stays in your own account.', P().role === 'student' ? link('#/reports', 'My Reports', 'btn pri') : link('#/personal', 'My Performance' + (n != null ? ' (' + n + ')' : ''), 'btn pri')),
    free ? h('p', { class: 'pt-hint', html: 'Every test is free. Free accounts use previous year questions (PYQ); <a href="#/membership">Premium</a> adds Non-PYQ and Mix questions.' }) : null,
    h('div', { class: 'tx-grid' }, MODES.map((m, i) => h('a', { class: 'tx-card tx-' + m.tone + (i < 3 ? ' tx-top' : ' tx-low'), href: '#/modes/' + m.k, 'aria-label': m.t },
        h('span', { class: 'tx-ic', html: TXI[m.k] }), h('h2', { text: m.t }), h('p', { text: m.d }),
        h('ul', { class: 'tx-tags' }, m.tags.map(t => h('li', { text: t }))), h('span', { class: 'tx-go', text: 'Open ›' })))));
}
const modeHead = (t, sub) => modeBanner('TESTS', t, sub);
const chip = (text, on, fn, dis) => h('button', { type: 'button', class: 'pp-chip', 'aria-pressed': String(!!on), text, disabled: !!dis, onclick: fn });
/* multi-select drop-down in the dashboard's filter style (the same look as the filters of the question lists) */
let DD_OPEN = null;
document.addEventListener('click', e => { if (DD_OPEN && !DD_OPEN.box.contains(e.target)) DD_OPEN.close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && DD_OPEN) DD_OPEN.close(); });
function dd(label, groups, set, onChange, o) {   /* groups: [{ h, items: [[value, text, count]] }]; o: { none, min, lock } */
  o = o || {};
  const all = groups.flatMap(g => g.items), name = new Map(all.map(i => [i[0], i[1]]));
  const caret = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const box = h('div', { class: 'dl-menu cp-dd' }), fl = h('span', { class: 'dl-fl' }), btn = h('button', { type: 'button', class: 'dl-fbtn', 'aria-haspopup': 'true', 'aria-expanded': 'false' }, fl, h('span', { html: caret })), panel = h('div', { class: 'dl-pop cp-pop', hidden: true });
  const api = { box, close() { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (DD_OPEN === api) DD_OPEN = null; } };
  const boxes = new Map();
  const paint = () => {
    boxes.forEach((cb, v) => { cb.checked = set.has(v); });
    const n = set.size, names = [...set].map(v => name.get(v)).filter(Boolean);
    fl.textContent = !n ? (o.none || 'All ' + label.toLowerCase()) : n <= 2 ? names.join(', ') : n + ' ' + label.toLowerCase() + ' selected';
    btn.classList.toggle('on', n > 0 && !o.min);
  };
  const change = () => { paint(); onChange(); };
  if (!o.min) panel.append(h('div', { class: 'cp-pop-h' }, h('button', { type: 'button', class: 'mlink', text: 'Select all', onclick: () => { all.forEach(i => set.add(i[0])); change(); } }), h('button', { type: 'button', class: 'mlink', text: 'Clear', onclick: () => { set.clear(); change(); } })));
  groups.forEach(g => {
    if (g.h) panel.append(h('div', { class: 'cp-pop-g' }, h('b', { text: g.h }), h('span', {}, h('button', { type: 'button', class: 'mlink', text: 'All', onclick: () => { g.items.forEach(i => set.add(i[0])); change(); } }), ' · ', h('button', { type: 'button', class: 'mlink', text: 'None', onclick: () => { g.items.forEach(i => set.delete(i[0])); change(); } }))));
    g.items.forEach(([v, t, c]) => { const cb = h('input', { type: 'checkbox', onchange: e => { if (e.target.checked) set.add(v); else if (o.min && set.size <= o.min) e.target.checked = true; else set.delete(v); change(); } }); boxes.set(v, cb);
      panel.append(h('label', { class: 'dl-opt-i' }, cb, h('span', { class: 'dl-ot2', text: t }), c != null ? h('em', { class: 'dl-cn', text: String(c) }) : null)); });
  });
  const place = () => {   /* the list opens right under its button (above it when there is no room below) */
    const r = btn.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, w = Math.min(Math.max(r.width, 320), vw - 16), room = vh - r.bottom - 12, above = room < 220 && r.top > room;
    const maxH = Math.max(200, Math.min(380, (above ? r.top : room) - 12));
    panel.style.setProperty('position', 'fixed', 'important'); panel.style.setProperty('left', Math.max(8, Math.min(vw - w - 8, r.left)) + 'px', 'important'); panel.style.setProperty('right', 'auto', 'important');
    panel.style.setProperty('width', w + 'px', 'important'); panel.style.setProperty('min-width', '0', 'important'); panel.style.setProperty('max-height', maxH + 'px', 'important'); panel.style.setProperty('z-index', '1500', 'important');
    if (above) { panel.style.setProperty('top', 'auto', 'important'); panel.style.setProperty('bottom', (vh - r.top + 6) + 'px', 'important'); } else { panel.style.setProperty('bottom', 'auto', 'important'); panel.style.setProperty('top', (r.bottom + 6) + 'px', 'important'); }
  };
  btn.addEventListener('click', e => { e.stopPropagation(); if (o.lock) { o.lock(); return; } if (!panel.hidden) { api.close(); return; } if (DD_OPEN) DD_OPEN.close(); panel.hidden = false; place(); btn.setAttribute('aria-expanded', 'true'); DD_OPEN = api;
    const follow = ev => { if (panel.hidden) { window.removeEventListener('scroll', follow, true); window.removeEventListener('resize', follow); return; } if (ev && ev.target && ev.target !== document && panel.contains(ev.target)) return; place(); }; window.addEventListener('scroll', follow, true); window.addEventListener('resize', follow); });
  box.append(btn, panel); paint(); box.paint = paint;
  return box;
}
/* the official section structure a practice test can follow strictly (latest papers): JEE Advanced 2026 Paper 1 / Paper 2 (sections 1 to 4), CBSE Class 12 (Section A: the MCQs; Sections B to E are written answers and never part of a test) */
const CBSE_MIX = { A: 20 };
const STRUCTS = { adv1: { exam: 'JEE Advanced', label: 'JEE Advanced Paper 1', mix: ADV_MIX[1] }, adv2: { exam: 'JEE Advanced', label: 'JEE Advanced Paper 2', mix: ADV_MIX[2] }, cbse: { exam: 'CBSE 12', label: 'CBSE Class 12 (Section A)', mix: CBSE_MIX } };
const ADV_SEC_NAME = { MCQ: 'Section 1 · Single correct', MSQ: 'Section 2 · One or more correct', Numerical: 'Section 3 · Numerical value', Matching: 'Section 4 · Matching', Comprehension: 'Section 4 · Paragraph Based Questions' };
async function modeCustom() {
  show(modeHead('Create Your Practice Test', 'Choose what to practise.'), loading('Loading the question bank…'));
  const [B, SC] = await Promise.all([fresh(TE().bank()), schemes()]); CHN = B.chapters;
  let done = {}; try { const d = await rpc('dash_summary'); done = (d && d.results) || {}; } catch (e) { done = {}; }
  const free = isFree(), all = B.qs.filter(gradable);
  const EXN = { Main: 'JEE Main', AIEEE: 'AIEEE (2002\u20132012)', Adv: 'JEE Advanced', IIT: 'IIT-JEE (2000\u20132012)', KCET: 'KCET', NDA: 'NDA', IAT: 'IAT', CBSE: 'CBSE Class 12', ISC: 'ISC Class 12', CUET: 'CUET-UG', JAM: 'IIT JAM' };
  /* the exam of a question as the picker lists it: AIEEE and IIT-JEE are the pre-2013 papers kept under the JEE Main / JEE Advanced codes */
  const exKey = q => q.e === 'Main' ? (q.y && q.y < 2013 ? 'AIEEE' : 'Main') : q.e === 'Adv' ? (q.y && q.y < 2013 ? 'IIT' : 'Adv') : q.e;
  const exOf = q => q.s === 'P' ? exKey(q) : null, bookOf = q => q.s === 'N' ? (q.pb || 'Practice') : null;
  const years = all.filter(q => q.y).map(q => q.y), yMin = Math.min(...years), yMax = Math.max(...years);
  const count = (f) => all.filter(f).length;
  const exams = Object.keys(EXN).filter(k => k === 'CBSE' || count(q => exOf(q) === k)), books = [...new Set(all.map(bookOf).filter(Boolean))].sort();
  const TYPE_NICE = { MCQ: 'Single correct (MCQ)', MSQ: 'One or more correct (MSQ)', Numerical: 'Numerical value', Matching: 'Match the following', Comprehension: 'Para (passage based)' };
  const types = Object.keys(TYPE_NICE).filter(t => count(q => q.t === t)).concat([...new Set(all.map(q => q.t))].filter(t => !TYPE_NICE[t] && t !== 'Subjective'));
  const src0 = free ? 'P' : 'M';   /* the admin and Premium accounts start with Mix; Free accounts have PYQ only */
  const S = { src: src0, ex: new Set(['Main']), bk: new Set(src0 === 'P' ? [] : books), ch: new Set(), lv: new Set(['L1', 'L2', 'L3']), tough: 2, ty: new Set(types), y1: yMin, y2: yMax, skip: true, order: 'random', n: 25, mins: 75, auto: true, per: 3, scheme: 'JEE Main', st: '', title: '' };
  const schemeNames = Object.keys(SC).filter(k => SC[k] && SC[k].rules && k !== 'JEE Advanced' && k !== 'CBSE 12' && k !== 'ISC 12');
  const struct = () => STRUCTS[S.st] || null;
  /* only NCERT exams picked: their chapters (and names in the report); only ISC: its own; anything else: the usual 28 chapters */
  const sy = () => { const L = [...S.ex]; return S.src === 'N' || !L.length ? '-' : L.every(k => NCERT_X.has(k)) ? 'KCET' : S.src === 'P' && L.every(k => k === 'ISC') ? 'ISC' : '-'; }, cc = q => syCh(q, sy());
  const pool = () => all.filter(q => (q.s === 'P' ? S.src !== 'N' && S.ex.has(exKey(q)) && (!q.y || (q.y >= S.y1 && q.y <= S.y2)) : S.src !== 'P' && S.bk.has(bookOf(q)) && !free) && (!S.ch.size || S.ch.has(cc(q))) && (diff.st.tough === 0 ? q.d === 'L1' : diff.st.tough === 4 ? q.d === 'L3' : true) && (S.st || S.ty.has(q.t)) && (!S.skip || done[q.i] !== 'c'));
  /* CBSE Class 12: Sections B to E come from the board questions of that section (an OR pair is one question); Section A also takes one-mark MCQs of Class 12 */
  const cbseSec = (pl, k) => orUnits(pl.filter(q => q.e === 'CBSE' && String(q.sec || '').toUpperCase() === k));
  const cbseFillA = pl => pl.filter(q => q.e !== 'CBSE' && q.t === 'MCQ' && String(q.nb || q.cc).startsWith('12'));
  const structHave = pl => { const x = struct(); if (!x) return null;
    return Object.entries(x.mix).map(([k, need]) => { const have = S.st === 'cbse' ? cbseSec(pl, k).length + (k === 'A' ? cbseFillA(pl).length : 0) : pl.filter(q => typeKey(q) === k).length;
      return { k, need, have, name: S.st === 'cbse' ? SEC_NAME[k] : ADV_SEC_NAME[k] || k }; }); };
  const chip = (text, on, fn, small, dis) => h('button', { type: 'button', class: 'pp-chip', 'aria-pressed': String(!!on), disabled: !!dis, onclick: fn }, text, small != null ? h('em', { class: 'cp-n', text: String(small) }) : null);
  const sect = (n, t, sub, ...kids) => h('section', { class: 'cp-sec' }, h('div', { class: 'cp-sh' }, h('b', { class: 'cp-no', text: String(n) }), h('div', {}, h('h2', { text: t }), sub ? h('p', { text: sub }) : null)), ...kids);
  const sumBox = h('aside', { class: 'cp-sum' }), again = () => draw();
  const diff = mockBar(() => draw(), { noSrc: true });
  const dims = () => { exBox.classList.toggle('is-dim', S.src === 'N'); bkBox.classList.toggle('is-dim', S.src === 'P'); tyBox.classList.toggle('is-dim', !!S.st); };
  const srcBar = mockBar(() => { S.src = srcBar.st.src; if (S.src !== 'P' && !S.bk.size) books.forEach(b => S.bk.add(b)); bkBox.paint && bkBox.paint(); dims(); draw(); }, { noTough: true, src: src0 });
  const exBox = dd('Exams', [{ items: exams.map(k => [k, EXN[k], count(q => exOf(q) === k)]) }], S.ex, again, { none: 'No exam picked', min: 0 });
  const bkBox = dd('Practice books', [{ items: books.map(b => [b, b, count(q => bookOf(q) === b)]) }], S.bk, again, { none: free ? '🔒 Premium' : 'No practice questions', lock: free ? () => {} : null });
  const tyBox = dd('Question types', [{ items: types.map(t => [t, TYPE_NICE[t] || t, count(q => q.t === t)]) }], S.ty, again, { min: 1 });
  const tyLock = tyBox.querySelector('.dl-fbtn');
  if (tyLock) tyLock.addEventListener('click', e => { if (S.st) { e.stopImmediatePropagation(); toast('The question types follow the ' + struct().label + ' sections.'); } }, true);
  let chSy = sy();
  const chList = () => { const n = new Map(); all.forEach(q => { if (chSy !== '-' && q.s === 'P' && (q.e === 'ISC') !== (chSy === 'ISC')) return; const c = cc(q); n.set(c, (n.get(c) || 0) + 1); });
    return dd('Chapters', [['11', 'Class 11'], ['12', 'Class 12']].map(([c, t]) => ({ h: t, items: [...CHN.values()].filter(x => String(x.c).startsWith(c) && n.get(x.c)).map(x => [x.c, x.n, n.get(x.c)]) })).filter(g => g.items.length), S.ch, again, { none: 'All chapters' }); };
  let chBox = chList();
  const chSync = () => { if (sy() === chSy) return; chSy = sy(); S.ch.clear(); const b = chList(); chBox.replaceWith(b); chBox = b; };
  const yr1 = h('select', { class: 'pt-in', 'aria-label': 'From year', onchange: e => { S.y1 = +e.target.value; if (S.y1 > S.y2) { S.y2 = S.y1; yr2.value = S.y2; } draw(); } }), yr2 = h('select', { class: 'pt-in', 'aria-label': 'To year', onchange: e => { S.y2 = +e.target.value; if (S.y2 < S.y1) { S.y1 = S.y2; yr1.value = S.y1; } draw(); } });
  for (let y = yMax; y >= yMin; y--) { yr1.append(h('option', { value: y, text: y })); yr2.append(h('option', { value: y, text: y })); } yr1.value = S.y1; yr2.value = S.y2;
  const nIn = h('input', { type: 'number', class: 'pt-in', min: 5, max: 100, value: S.n, 'aria-label': 'Number of questions', oninput: e => { S.n = Math.max(5, Math.min(100, +e.target.value || 5)); if (S.auto) { S.mins = S.n * S.per; minIn.value = S.mins; } draw(true); } });
  const minIn = h('input', { type: 'number', class: 'pt-in', min: 5, max: 360, value: S.mins, 'aria-label': 'Time in minutes', oninput: e => { S.auto = false; S.mins = Math.max(5, Math.min(360, +e.target.value || 5)); draw(true); } });
  const fixNote = h('p', { class: 'pt-hint cp-fix', role: 'status', hidden: true });
  const scOpts = schemeNames.map(k => [k, (k === 'CUET' ? 'CUET-UG' : k) + ' (' + markText(SC[k]) + ')']).concat(Object.entries(STRUCTS).map(([k, x]) => ['#' + k, x.label + ' (marks differ by question type)']));
  const scSel = h('select', { class: 'pt-in', 'aria-label': 'Marking scheme', onchange: e => {
    const v = e.target.value, was = S.st; S.st = v[0] === '#' ? v.slice(1) : ''; const x = struct();
    if (x) { S.scheme = x.exam; S.n = Object.values(x.mix).reduce((a, n) => a + n, 0); const sc = SC[x.exam] || {}; S.mins = sc.duration_min || (x.exam === 'CBSE 12' ? 30 : 65); S.auto = false; nIn.value = S.n; minIn.value = S.mins;
      if (S.st === 'cbse' && exams.includes('CBSE') && !S.ex.has('CBSE')) { S.ex.add('CBSE'); exBox.paint && exBox.paint(); }
      if (/^adv/.test(S.st) && exams.includes('Adv') && !S.ex.has('Adv')) { S.ex.add('Adv'); exBox.paint && exBox.paint(); }
      fixNote.hidden = false; fixNote.textContent = 'Follows the latest ' + x.label + ' paper strictly: ' + S.n + ' questions in its official sections, ' + S.mins + ' minutes' + (x.exam === 'CBSE 12' && SC['CBSE 12'] && SC['CBSE 12'].rules && +SC['CBSE 12'].rules.reading_min ? ' + ' + SC['CBSE 12'].rules.reading_min + ' min reading' : '') + '. "Random" shuffles only inside a section.';
    } else { S.scheme = v; if (was) { S.auto = true; S.n = 25; S.mins = S.n * S.per; nIn.value = S.n; minIn.value = S.mins; } fixNote.hidden = true; }
    nIn.disabled = minIn.disabled = !!x; dims(); draw(true); } }, scOpts.map(([v, t]) => h('option', { value: v, text: t, selected: v === S.scheme })));
  const ordSel = h('select', { class: 'pt-in', 'aria-label': 'Order of questions', onchange: e => { S.order = e.target.value; } }, [['random', 'Random'], ['even', 'Chapters mixed evenly'], ['easy', 'Easy to hard']].map(([v, t]) => h('option', { value: v, text: t })));
  const titleIn = h('input', { type: 'text', class: 'pt-in', maxlength: 80, placeholder: 'Practice test: chapters you pick', 'aria-label': 'Test name', oninput: e => { S.title = e.target.value.trim(); } });
  const skipBox = h('label', { class: 'cp-check' }, h('input', { type: 'checkbox', checked: true, onchange: e => { S.skip = e.target.checked; draw(); } }), h('span', {}, h('b', { text: 'Skip questions I have already solved correctly' }), h('small', { text: 'Keeps the test fresh. Uses your own results.' })));
  const byLevel = l => l.slice().sort((a, b) => (a.d || 'L2').localeCompare(b.d || 'L2'));   /* stable: easy to hard */
  /* the order inside one section (sections themselves never move): random, chapters mixed evenly, or easy to hard */
  const inSection = (l, key) => S.order === 'easy' ? byLevel(l.map(key)).map(q => l.find(u => key(u) === q)) : S.order === 'even' ? (() => { const m = new Map(l.map(u => [key(u), u])); return takeEven(l.map(key), l.length).map(q => m.get(q)); })() : shuffled(l);
  const go = h('button', { type: 'button', class: 'btn pri pt-big', text: 'Start test', onclick: async () => {
    go.disabled = true;
    try {
      const chName = S.ch.size === 1 ? ((CHN.get([...S.ch][0]) || {}).n || '') : S.ch.size ? S.ch.size + ' chapters' : 'All chapters', x = struct();
      if (S.st === 'cbse') {   /* Sections A to E in order; the questions are picked and ordered only inside their section */
        const pl = pool(), qs = [], secs = {};
        Object.entries(CBSE_MIX).forEach(([k, need]) => {
          let units = inSection(shuffled(cbseSec(pl, k)).slice(0, need), u => u.a);
          if (k === 'A' && units.length < need) units = units.concat(inSection(shuffled(cbseFillA(pl)).slice(0, need - units.length).map(q => ({ a: q, b: null })), u => u.a));
          units.forEach(u => { qs.push(u.a); secs[u.a.i] = k; if (u.b) qs.push(u.b); });
        });
        if (qs.length < 3) throw new Error('Not enough CBSE questions for this choice. Pick CBSE Class 12 under Exams and widen the chapters.');
        await launchTest({ title: S.title || 'CBSE Class 12 practice: ' + chName, qs, exam: 'CBSE 12', mins: null, key: 'custom', pairs: true, secs, pool: pl.filter(q => q.e === 'CBSE') });
        return;
      }
      if (x) {   /* JEE Advanced Paper 1 or 2 (2026): sections 1 to 4 in order, the questions picked and ordered only inside a section */
        const pl = pool(), ratio = S.src === 'P' ? 1 : S.src === 'N' ? 0 : 0.5;
        let qs = compose(pl.filter(q => q.s === 'P'), pl.filter(q => q.s !== 'P'), x.mix, ratio, S.order === 'even', diff.st.tough, 'JEE Advanced');
        if (S.order === 'easy') { const sec = q => Object.keys(x.mix).indexOf(typeKey(q)); qs = qs.map((q, i) => [q, i]).sort((a, b) => sec(a[0]) - sec(b[0]) || (typeKey(a[0]) === 'Comprehension' ? a[1] - b[1] : (a[0].d || 'L2').localeCompare(b[0].d || 'L2') || a[1] - b[1])).map(z => z[0]); }
        if (qs.length < 3) throw new Error('Not enough questions for this choice. Widen the exams, years or chapters.');
        await launchTest({ title: S.title || x.label + ' practice: ' + chName, qs, exam: 'JEE Advanced', mins: null, key: 'custom', pool: pl });
        return;
      }
      const qs = pickN(pool(), S.n, S.order === 'even', new Set(), diff.st.tough);
      /* the order is applied by launchTest after repeats are dropped and replaced (else the replacements would come last) */
      const order = list => { let l = list; if (S.order === 'even') l = takeEven(l, l.length); if (S.order === 'easy') l = byLevel(l); if (S.scheme === 'NDA') l = ndaOrder(l); return l; };   /* NDA: chapter wise, 4 to 5 questions of a chapter in a row */
      await launchTest({ title: S.title || 'Practice test: ' + chName + mockTag({ src: S.src, tough: diff.st.tough }), qs, exam: S.scheme, sy: sy() === '-' ? '' : sy() === 'ISC' ? 'ISC 12' : sy(), mins: S.mins, key: 'custom', pool: pool(), order });
    } catch (e) { toast(e.message); go.disabled = false; } } });
  function draw(light) {
    chSync(); const pl = pool(), avail = pl.length, sh = structHave(pl), n = sh ? sh.reduce((a, x) => a + Math.min(x.have, x.need), 0) : Math.min(S.n, avail);
    sumBox.textContent = '';
    const sc = SC[S.scheme] || SC['JEE Main'];
    sumBox.append(h('h3', { text: 'Your test' }),
      h('div', { class: 'cp-big' }, h('strong', { text: String(n) }), h('span', { text: sh ? ' of ' + S.n + ' questions (' + struct().label + ')' : ' of ' + avail + ' matching questions' })),
      h('ul', { class: 'cp-facts' }, [['Questions', String(n)], ['Time', S.mins + ' min'], ['Marking', sh ? 'marks differ by question type' : markText(sc)], ['Chapters', S.ch.size ? S.ch.size + ' chosen' : 'All'], ['Difficulty', TOUGH_NAME[diff.st.tough]], ['Sources', [...(S.src === 'N' ? [] : [...S.ex].map(k => EXN[k])), ...(S.src === 'P' ? [] : [...S.bk])].join(', ') || '—']].map(([a, b]) => h('li', {}, h('span', { text: a }), h('b', { text: b })))),
      sh ? h('ul', { class: 'cp-secs' }, sh.map(x => h('li', { class: x.have < x.need ? 'short' : '' }, h('span', { text: x.name }), h('b', { text: Math.min(x.have, x.need) + ' / ' + x.need })))) : (PAPER_SHAPE[S.scheme] ? h('p', { class: 'pt-hint', text: 'Paper: ' + PAPER_SHAPE[S.scheme] }) : ''),
      sh ? (n < S.n ? h('p', { class: 'pt-hint', text: 'Some sections have too few matching questions, so the test will have ' + n + '. Widen the exams, years or chapters to get the full paper.' }) : '')
        : avail < S.n ? h('p', { class: 'pt-hint', text: 'Only ' + avail + ' questions match, so the test will have ' + avail + '. Widen the choices to get more.' }) : '', go);
    go.disabled = n < 3;
  }
  dims(); draw();
  show(modeHead('Create Your Practice Test', 'Build exactly the test you need. The marks and the instructions are shown before you start.'),
    h('div', { class: 'cp-wrap' }, h('div', { class: 'cp-main' },
      sect(1, 'Source', 'Previous year questions and practice questions.', srcBar.el, h('div', { class: 'cp-pills' }, exBox, bkBox), h('div', { class: 'cp-row' }, h('label', { class: 'pt-fld' }, h('span', { text: 'From year (previous year questions)' }), yr1), h('label', { class: 'pt-fld' }, h('span', { text: 'To year' }), yr2))),
      sect(2, 'Chapters', 'Pick one or more chapters. Leave it as it is for every chapter.', h('div', { class: 'cp-pills' }, chBox)),
      sect(3, 'Difficulty and question type', null, diff.el, h('div', { class: 'cp-pills' }, tyBox), skipBox),
      sect(4, 'Size, time and marking', 'Personal tests use the latest official marking scheme of the exam you choose.', h('div', { class: 'cp-row' }, h('label', { class: 'pt-fld' }, h('span', { text: 'Marking scheme' }), scSel), h('label', { class: 'pt-fld' }, h('span', { text: 'Order of questions' }), ordSel), h('label', { class: 'pt-fld' }, h('span', { text: 'Test name' }), titleIn)),
        h('div', { class: 'cp-row' }, h('label', { class: 'pt-fld' }, h('span', { text: 'Number of questions' }), nIn), h('label', { class: 'pt-fld' }, h('span', { text: 'Time you want (minutes)' }), minIn)), fixNote)),
      sumBox));
}
/* Chapter test: a fixed size and time for each exam (latest marking scheme of that exam); the exam sets the level and the question types */
const CH_EXAMS = [
  { k: 'JEE Main', e: 'Main', n: 25, m: 70, tough: null, mix: { MCQ: 20, Numerical: 5 } },
  { k: 'JEE Advanced', e: 'Adv', n: 18, m: 70, tough: 3, mix: { MCQ: 6, MSQ: 6, Numerical: 6 } },
  { k: 'CBSE 12', label: 'CBSE', e: 'CBSE', n: 20, m: 30, tough: 1, mix: { MCQ: 20 } },
  { k: 'KCET', e: 'KCET', n: 20, m: 30, tough: 1, mix: { MCQ: 20 } },
  { k: 'NDA', e: 'NDA', n: 30, m: 40, tough: 1, mix: { MCQ: 30 } },
  { k: 'IAT', e: 'IAT', n: 15, m: 50, tough: null, mix: { MCQ: 15 } },
  { k: 'CUET', label: 'CUET-UG', e: 'CUET', n: 15, m: 18, tough: null, mix: { MCQ: 15 } }];
async function modeChapter() {
  show(modeHead('Chapter Wise Mock', 'Choose the source and the exam, then a chapter.'), loading('Loading the question bank…'));
  const [B, SC] = await Promise.all([fresh(TE().bank()), schemes()]); CHN = B.chapters;
  const all = B.qs.filter(gradable), exList = CH_EXAMS.filter(x => SC[x.k]);
  const grid = h('div', { class: 'pp-papers' }), bar = mockBar(() => draw(), { noTough: true }), st = bar.st;
  let E = exList[0];
  const info = h('p', { class: 'pt-hint', role: 'status' }), exSeg = h('div', { class: 'cx-ex', role: 'group', 'aria-label': 'Exam' });
  /* the types the exam's paper uses (a CBSE written question of Sections B to E is not a one-mark MCQ) */
  const fits = q => !!E.mix[typeKey(q)] && !(q.e === 'CBSE' && /^[B-E]$/i.test(String(q.sec || ''))) && (E.k !== 'CBSE 12' || String(q.nb || q.cc).startsWith('12') || q.e === 'CBSE');
  const drawEx = () => { exSeg.textContent = ''; exList.forEach(x => exSeg.append(h('button', { type: 'button', class: 'pp-chip', 'aria-pressed': String(x === E), onclick: () => { E = x; drawEx(); draw(); } }, x.label || x.k))); };
  bar.el.classList.remove('mk-one');
  bar.el.append(h('div', { class: 'mk-col' }, h('span', { class: 'mk-l', text: 'Exam' }), exSeg, h('small', { class: 'mk-fine', text: 'The exam only tells us your target level, so we pick PYQs and practice questions to match.' })));
  /* the questions: PYQs of the chosen exam first, then other PYQs of the same type, and practice questions as the source allows; grouped by type in the order of the paper */
  const pick = p => {
    const ratio = st.src === 'P' ? 1 : st.src === 'N' ? 0 : 0.5, mine = p.filter(q => q.s === 'P' && q.e === E.e), other = p.filter(q => q.s === 'P' && q.e !== E.e), np = p.filter(q => q.s === 'N');
    let qs = compose(mine, np, E.mix, ratio, false, E.tough, E.k);
    const used = new Set(qs.map(q => q.i)), want = {};
    Object.entries(E.mix).forEach(([t, n]) => { const got = qs.filter(q => typeKey(q) === t).length; if (got < n) want[t] = n - got; });
    if (Object.keys(want).length) { const more = compose(other.filter(q => !used.has(q.i)), np.filter(q => !used.has(q.i)), want, ratio, false, E.tough, E.k); qs = qs.concat(more); }
    if (qs.length < E.n) { const got = new Set(qs.map(q => q.i)), rest = p.filter(q => !got.has(q.i) && typeKey(q) !== 'Comprehension'); qs = qs.concat(pickN(rest.filter(q => q.s === 'P' && q.e === E.e), E.n - qs.length, false, got, E.tough)); if (qs.length < E.n) qs = qs.concat(pickN(rest, E.n - qs.length, false, got, E.tough)); }   /* a type ran short: the other types of the paper fill the test up to its fixed size */
    return byType(qs);
  };
  const byType = (qs, X = E) => { const ord = Object.keys(X.mix); return X.k === 'NDA' ? qs : qs.map((q, i) => [q, i]).sort((a, b) => ord.indexOf(typeKey(a[0])) - ord.indexOf(typeKey(b[0])) || a[1] - b[1]).map(z => z[0]); };   /* grouped by type in the paper's order; also applied again after repeats are replaced */
  function draw() {
    grid.textContent = '';
    const by = new Map(); all.forEach(q => { const c = syCh(q, E.k); if (!by.has(c)) by.set(c, []); by.get(c).push(q); });
    /* an NCERT exam: its own chapters first; a chapter outside the NCERT books (Mathematical Reasoning, Applied Mathematics ...) only when this exam asks it */
    const own = c => /^\d+N/.test(c.c), ncertX = NCERT_X.has(E.k), CL = [...CHN.values()].filter(c => !ncertX || own(c) || (by.get(c.c) || []).filter(q => q.s === 'P' && q.e === E.e).length >= 5);
    if (ncertX) CL.sort((a, b) => own(b) - own(a));
    const cards = CL.map(c => ({ c, all: by.get(c.c) || [] })).map(x => Object.assign(x, { match: mockPool(x.all, st).filter(fits) })).filter(x => x.all.length >= 10 && (E.k !== 'CBSE 12' || String(x.c.c).startsWith('12')));
    const sc = SC[E.k];
    info.textContent = (E.label || E.k) + ' chapter test: ' + E.n + ' questions in ' + E.m + ' minutes, ' + markText(sc) + ' (latest ' + (E.label || E.k) + ' marking). ' + (st.src === 'P' ? 'Previous year questions' : st.src === 'N' ? 'Practice questions' : 'Previous year and practice questions mixed') + '. Each start picks new random questions.';
    cards.forEach(x => { const need = 5, off = x.match.length < need;
      grid.append(h('button', { type: 'button', class: 'pp-card' + (off ? ' is-off' : ''), disabled: off, onclick: async e => {
        const b = e.currentTarget; b.disabled = true;
        try {
          const qs = pick(x.match), n = qs.length;
          if (n < need) throw new Error('Not enough questions for this choice. Try another source or exam.');
          await launchTest({ title: 'Chapter test (' + (E.label || E.k) + '): ' + x.c.n + mockTag(st), qs, exam: E.k, mins: E.m, key: 'chapter-' + x.c.c, pool: x.match, order: (X => l => byType(l, X))(E) });
        } catch (err) { toast(err.message); b.disabled = false; } } },
        h('b', { text: x.c.n }), h('small', { text: off ? 'Too few questions for this choice' : Math.min(x.match.length, E.n) + ' of ' + E.n + ' questions · ' + E.m + ' min' }), h('span', { class: 'pp-go', text: off ? '' : 'Start ›' }))); });
  }
  drawEx(); draw();
  show(modeHead('Chapter Wise Mock', 'Choose the source and the exam, then a chapter.'), bar.el, info, grid);
}
async function modeSure() {
  show(modeHead('Must Solve / Similar Questions', 'Only the questions that came again and again, and the ones sure to come.'), loading('Loading…'));
  const [B, SC] = await Promise.all([fresh(TE().bank()), schemes()]); CHN = B.chapters;
  let must = []; try { must = await window.AvantiContent.get('must.json'); } catch (e) { must = []; }
  const sc = SC['JEE Main'], byCh = new Map();
  (must || []).forEach(m => { const qs = (m.i || []).map(it => B.byId.get(it.r)).filter(q => q && gradable(q)); if (qs.length) byCh.set(m.c, qs); });
  if (!byCh.size) { show(modeHead('Must Solve / Similar Questions', ''), card(empty('Not available yet', 'The similar-question list could not be loaded.'))); return; }
  let cur = '';   /* '' = all chapters */
  const chips = h('div', { class: 'pp-exams' }), info = h('p', { class: 'pt-hint', role: 'status' });
  const pool = () => (cur ? byCh.get(cur) || [] : [...byCh.values()].flat());
  const go = h('button', { type: 'button', class: 'btn pri pt-big', text: 'Start test', onclick: async () => {
    go.disabled = true;
    try { const p = pool(), n = Math.min(sc.n_questions, p.length), qs = compose(p, [], { MCQ: Math.min(20, p.filter(q => q.t === 'MCQ').length), Numerical: Math.min(5, p.filter(q => q.t === 'Numerical').length) }, 1, !cur);
      const more = pickN(p, n - qs.length, !cur, new Set(qs.map(q => q.i))); await launchTest({ title: 'Must Solve / Similar · ' + (cur ? (CHN.get(cur) || {}).n : 'all chapters'), qs: qs.concat(more), exam: 'JEE Main', mins: Math.max(10, Math.round(sc.duration_min * n / sc.n_questions)), key: 'sure-' + (cur || 'all'), pool: p }); }
    catch (e) { toast(e.message); go.disabled = false; } } });
  function draw() {
    chips.textContent = ''; chips.append(chip('All chapters', cur === '', () => { cur = ''; draw(); }));
    [...byCh.keys()].forEach(c => chips.append(chip(c + ' ' + ((CHN.get(c) || {}).n || ''), cur === c, () => { cur = c; draw(); })));
    const n = pool().length; info.textContent = n + ' similar and sure-shot questions here. The test has up to ' + sc.n_questions + ' of them (' + sc.duration_min + ' min, ' + markText(sc) + ').'; go.disabled = n < 3;
  }
  draw(); show(modeHead('Must Solve / Similar Questions', 'Choose a chapter, or all of them.'), card(chips, info, go));
}
const FULL_EXAMS = [['JEE Main', 'Main'], ['JEE Advanced', 'Adv', 1], ['JEE Advanced', 'Adv', 2], ['KCET', 'KCET'], ['NDA', 'NDA'], ['IAT', 'IAT'], ['CUET', 'CUET']];
async function modeFull() {
  show(modeHead('Full Length Mock', 'Choose the source and the difficulty, then an exam.'), loading('Loading the question bank…'));
  const [B, SC] = await Promise.all([fresh(TE().bank()), schemes()]); CHN = B.chapters;
  const all = B.qs.filter(gradable), bar = mockBar(() => draw()), st = bar.st, grid = h('div', { class: 'pp-papers' }), note = h('p', { class: 'pt-hint', role: 'status' });
  const cards = [];
  function draw() {
    grid.textContent = '';
    note.textContent = (st.src === 'P' ? 'Previous year questions' : st.src === 'N' ? 'Practice questions' : 'Previous year and practice questions mixed') + ', with the official duration and marking of the exam. Each start picks new random questions.';
    FULL_EXAMS.forEach(([ex, code, pp]) => { const sc = SC[ex]; if (!sc) return;
      const advReady = !!(sc.rules.sections && sc.rules.sections['4:Matching']);   /* the 2026 two-paper rule is in the database */
      if (pp && !advReady && pp === 1) return;   /* old rule: one Advanced card only (the Paper 2 card) */
      const pmix = pp && advReady ? ADV_MIX[pp] : null, nq = pmix ? Object.values(pmix).reduce((a, x) => a + x, 0) : sc.n_questions, label = pp && advReady ? ex + ' · Paper ' + pp : ex === 'CUET' ? 'CUET-UG' : ex;
      const pyq = all.filter(q => q.s === 'P' && (code ? q.e === code : q.cc.startsWith('12'))), np = all.filter(q => q.s === 'N' && (code ? true : q.cc.startsWith('12'))), have = mockPool(ex === 'CUET' ? pyq : pyq.concat(np), st).length /* CUET-UG: only its own questions have the sections A, B1 and B2 */, off = have < 5;
      grid.append(h('button', { type: 'button', class: 'pp-card' + (off ? ' is-off' : ''), disabled: off, onclick: async e => {
        const b = e.currentTarget; b.disabled = true;
        try {
          const ratio = st.src === 'P' ? 1 : st.src === 'N' ? 0 : 0.6, mix = Object.assign({}, pmix || sc.rules.mix); if (!pmix && !(sc.rules.sections && sc.rules.sections['4'])) delete mix.Comprehension;   /* until the 2026 Section 4 rule is in the database */
          let qs, secs = null;
          if (ex === 'CUET') {   /* Section A (15) + the one B section the student chooses (35) */
            const pick = await askCuetSection(); if (!pick) { b.disabled = false; return; }
            const pl = mockPool(pyq, st), secOf = q => String(q.sec || '').toUpperCase(), used0 = new Set();
            qs = pickN(pl.filter(q => secOf(q) === 'A'), 15, false, used0, st.tough).concat(pickN(pl.filter(q => secOf(q) === pick), 35, false, used0, st.tough));
            secs = {}; qs.forEach(q => { secs[q.i] = secOf(q); });   /* each question's own section (A, B1 or B2): tq() shows the CUET-UG headings; the marks stay +5 / -1 (the CUET scheme has no section rows) */
          } else qs = compose(mockPool(pyq, st), mockPool(np, st), mix, ratio, true, st.tough, ex);
          if (qs.length < 5) throw new Error('Not enough questions for this choice. Widen the difficulty or the source.');
          await launchTest({ title: label + ' full length mock' + mockTag(st), qs, exam: ex, mins: null, key: 'full-' + ex + (pmix ? '-p' + pp : ''), secs, pool: mockPool(ex === 'CUET' ? pyq : pyq.concat(np), st), order: ex === 'NDA' ? ndaOrder : null });
        } catch (err) { toast(err.message); b.disabled = false; } } },
        h('b', { text: label }), h('small', { text: (nq || '') + ' questions · ' + sc.duration_min + ' min · ' + markText(sc) }),
        h('small', { class: 'pt-hint', text: off ? 'Too few questions for this choice' : have + ' matching questions' }),
        sc.rules.notes && ex === 'JEE Advanced' && !advReady && !(sc.rules.mix && sc.rules.mix.Comprehension) ? h('small', { class: 'pt-hint', text: '14 questions today: Section 4 needs Para questions.' }) : null, h('span', { class: 'pp-go', text: off ? '' : 'Start ›' }))); });
    cards.forEach(c => grid.append(c));
  }
  /* CBSE Class 12 (Code 041): the mock is Section A of the paper, 20 MCQs in 30 minutes (owner, 26 Dec 2026). Sections B to E are written answers: never part of a test. */
  const cbse = SC['CBSE 12'], cbq = B.qs.filter(q => q.e === 'CBSE' && gradable(q)), unitsOf = k => orUnits(cbq.filter(q => String(q.sec || '').toUpperCase() === k));   /* an OR pair is one question */
  const cbMix = (cbse && cbse.rules && cbse.rules.mix) || CBSE_MIX, cbReady = Object.keys(cbMix).every(k => unitsOf(k).length >= cbMix[k]);
  cards.push(cbReady ? h('button', { type: 'button', class: 'pp-card', onclick: async e => {
      const b = e.currentTarget; b.disabled = true;
      try { const qs = []; Object.keys(cbMix).forEach(k => shuffled(unitsOf(k)).slice(0, cbMix[k]).forEach(u => { qs.push(u.a); if (u.b) qs.push(u.b); }));   
        await launchTest({ title: 'CBSE Class 12 mock (Section A, MCQs)', qs, exam: 'CBSE 12', mins: null, key: 'full-cbse', pairs: true, pool: cbq });
      } catch (err) { toast(err.message); b.disabled = false; } } },
      h('b', { text: 'CBSE Class 12 Boards' }), h('small', { text: '20 MCQs · ' + (cbse ? cbse.duration_min : 30) + ' min · 20 marks · no negative marking' }), h('small', { class: 'pt-hint', text: 'Section A of the board paper. For the written sections, download a whole paper under Previous Year Papers.' }), h('span', { class: 'pp-go', text: 'Start ›' }))
    : h('div', { class: 'pp-card is-off', 'aria-disabled': 'true' }, h('b', { text: 'CBSE Class 12 Boards' }), h('small', { text: 'Code 041 · 20 MCQs · 30 min · coming soon' })));
  draw();
  show(modeHead('Full Length Mock', 'Choose the source and the difficulty, then an exam.'), bar.el, note, grid);
}
/* Export the questions of a finished test as a PDF: only questions, with the answer key, or with the key and full explanations */
/* Marking scheme and answers of a finished test as a small PDF: the marks by question type, then every question with the right answer, your answer and your marks */
async function markingSheet(attemptId, title) {
  const R = await rpc('attempt_report', { p_attempt: attemptId });
  if (R.answers_at) throw new Error('The answers open at ' + new Date(R.answers_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + ', when the full exam time is over.');
  let info = null; try { info = await rpc('test_info', { p_code: R.test.code }); } catch (e) { info = null; }
  await window.AvantiBoot.loadScript('vendor/jspdf-2.5.1.umd.min.js');
  const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' }), W = 210, M = 14;
  const lat = t => String(t == null ? '' : t).replace(/\\[()\[\]]/g, '').replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}^_$]/g, '').replace(/[−–—]/g, '-').replace(/[^\x20-\x7e -ÿ]/g, '?').replace(/\s+/g, ' ').trim();
  let y = 18; const room = n => { if (y + n > 285) { doc.addPage(); y = 18; } };
  doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.text(lat(title).slice(0, 80), M, y); y += 7;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(90);
  const a = R.attempt, t = R.test;
  doc.text(lat('Marking scheme and answers  |  ' + t.n_questions + ' questions  |  ' + t.duration_min + ' min  |  Your score ' + num(a.score, 2) + ' / ' + num(a.max_score, 2)), M, y); y += 9; doc.setTextColor(0);
  const secs = (info && info.sections) || [];
  if (secs.length) {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('Marking scheme', M, y); y += 6; doc.setFontSize(10);
    const cols = [M, 90, 112, 150]; ['Question type', 'Questions', 'Correct', 'Wrong'].forEach((h2, i) => doc.text(h2, cols[i], y)); y += 2; doc.line(M, y, W - M, y); y += 5; doc.setFont('helvetica', 'normal');
    secs.forEach(x => { room(7); const un = +x.c === 0;
      doc.text(lat(x.sj ? 'Subjective (pick the final answer)' : TYPE_NAME[x.type] || x.type).slice(0, 44), cols[0], y); doc.text(String(x.n) + (+x.mx ? ' (any ' + x.mx + ')' : ''), cols[1], y);
      doc.text(un ? 'not marked' : '+' + num(x.c, 2) + (x.p ? ' (partial marks)' : ''), cols[2], y);
      doc.text(un ? '-' : (x.w != null ? (+x.w ? '-' + num(x.w, 2) : '0') : (x.type === 'MCQ' || x.type === 'Matching') && +t.marks_wrong ? '-' + num(t.marks_wrong, 2) : '0'), cols[3], y); y += 6; });
    y += 4;
  }
  room(16); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('Answers', M, y); y += 6; doc.setFontSize(10);
  const c2 = [M, 28, 66, 118, 170]; ['No.', 'Type', 'Correct answer', 'Your answer', 'Marks'].forEach((h2, i) => doc.text(h2, c2[i], y)); y += 2; doc.line(M, y, W - M, y); y += 5; doc.setFont('helvetica', 'normal');
  (R.items || []).forEach(it => { room(7);
    doc.text(String(it.pos), c2[0], y); doc.text(lat(it.type || '').slice(0, 14), c2[1], y); doc.text(lat(it.correct_answer || '-').slice(0, 30), c2[2], y); doc.text(lat(it.response || '-').slice(0, 28), c2[3], y);
    doc.text(it.marks == null ? '-' : (it.marks > 0 ? '+' : '') + num(it.marks, 2), c2[4], y); y += 6; });
  const blob = doc.output('blob'), link2 = document.createElement('a'); link2.href = URL.createObjectURL(blob); link2.download = lat(title).replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') + '_marking_scheme_and_answers.pdf';
  document.body.append(link2); link2.click(); link2.remove(); setTimeout(() => URL.revokeObjectURL(link2.href), 4000);
}
/* Export of a finished test (My Performance): the paper, with the answer key, with the explanations, or the marking scheme and answers */
async function exportResult(attemptId, title) {
  let mode = 'k';
  const opts = [['q', 'Question paper only'], ['k', 'Question paper + Answer Key'], ['e', 'Question paper + Answer Key + Full Explanations' + (can('pdf') ? '' : ' (Premium)')], ['m', 'Marking scheme and answers (short PDF)']];
  const rows = opts.map(([k, t]) => h('label', { class: 'pt-radio' }, h('input', { type: 'radio', name: 'expmode', value: k, checked: k === mode, onchange: () => { mode = k; } }), h('span', { text: t })));
  modal('Download "' + title + '"', h('div', { class: 'pt-form' }, h('p', { class: 'pt-hint', text: 'Choose what the PDF should contain. Downloads are available after the full time of the test is over.' }), rows),
    [{ text: 'Cancel', onclick: () => {} }, { text: 'Download PDF', pri: true, onclick: async () => {
      try {
        const R0 = await rpc('attempt_report', { p_attempt: attemptId });
        if (R0.answers_at) { toast('Downloads and correct answers open at ' + new Date(R0.answers_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + ' (when the full exam time is over).'); return; }
        if (mode === 'm') { await markingSheet(attemptId, title); return; }
        const R = R0, ids = (R.items || []).map(i => i.qid).filter(Boolean);
        if (!ids.length) { toast('The questions of this test are not available.'); return; }
        await TE().exportIds(ids, title, 'pdf', 'Test', '', '', { key: mode !== 'q', exp: mode === 'e' });
      } catch (e) { toast(e.message || 'Could not export'); } } }]);
}
/* My School: Premium students and Premium teachers of one school see each other (basic details only) */
async function pageSchool() {
  show(head('My School', ''), loading());
  const list = (await rpc('school_people')) || [];
  const p = P();
  show(head('My School', (p.school || '') + ' · ' + list.length + ' Premium member' + (list.length === 1 ? '' : 's')),
    card(h('p', { class: 'pt-hint', text: 'Premium teachers and Premium students of your school. Only basic details are shown.' }),
      list.length ? h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Name', 'Role', 'Class', 'Stream / batch'].map(x => h('th', { text: x })))),
        h('tbody', {}, list.map(x => h('tr', {}, h('td', {}, h('b', { text: x.name || '—' })), h('td', { text: x.role }), h('td', { text: x.class || '—' }), h('td', { text: [x.stream, x.batch].filter(Boolean).join(' · ') || '—' })))))) : empty('Nobody else yet', 'Other Premium members of your school appear here.')));
}

/* ---------- Teacher results ---------- */
function csv(rows) { return rows.map(r => r.map(v => { let s = v == null ? '' : String(v); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s) && !/^[+-]?\d+(\.\d+)?$/.test(s)) s = "'" + s;   /* a name like =HYPERLINK(...) must not run as a formula in Excel */
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\r\n'); }
function saveCsv(name, rows) {
  const blob = new Blob(['﻿' + csv(rows)], { type: 'text/csv;charset=utf-8' });
  const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click();
  setTimeout(() => a.remove(), 1500); setTimeout(() => URL.revokeObjectURL(a.href), 120000);
}
async function pageResults(id) {
  if (!/^[0-9a-f-]{36}$/i.test(id || '')) { location.hash = '#/my-tests'; return; }
  show(head('Results', ''), loading('Loading results…'));
  const R = await rpc('test_results', { p_test: id });
  const t = R.test, s = R.summary || {}, st = R.students || [];
  const fname = t.title.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const exportStudents = () => saveCsv(fname + '_results.csv', [['Rank', 'School rank', 'Name', 'Avanti ID', 'School', 'Class', 'Stream', 'Category', 'Gender', 'Score', 'Max score', 'Correct', 'Wrong', 'Skipped', 'Accuracy %', 'Time (min:sec)', 'Tab switches', 'Submitted at']]
    .concat(st.map(x => [x.rank, x.school_rank, x.name, x.avanti_id, x.school, x.class, x.stream, x.category, x.gender, x.score, x.max_score, x.correct, x.wrong, x.skipped, x.accuracy, mmss(x.time_taken_sec), x.tab_switches, when(x.submitted_at)])));
  const exportQs = () => saveCsv(fname + '_questions.csv', [['Q', 'Question ID', 'Chapter', 'Topic', 'Students', 'Correct', 'Wrong', 'Skipped', 'Correct %', 'Average seconds']]
    .concat((R.questions || []).map(q => [q.pos, q.qid, q.chapter, q.topic, q.total, q.correct, q.wrong, q.skipped, q.correct_pct, q.avg_time_sec])));
  const top = head(t.title, t.n_questions + ' questions · ' + t.duration_min + ' min · max ' + num(t.max_score, 2) + ' marks' + (t.is_active ? '' : ' · inactive'),
    h('button', { type: 'button', class: 'btn', text: 'Copy link', onclick: () => copy(testLink(t.code), 'Link copied') }),
    can('pdf') ? h('button', { type: 'button', class: 'btn pri', text: 'Export CSV', disabled: !st.length, onclick: exportStudents }) : link('#/membership', 'Export CSV (Premium)', 'btn'),
    link('#/my-tests', 'My Tests', 'btn'));
  if (!st.length) { show(top, card(empty('No results yet', (s.in_progress ? s.in_progress + ' student(s) are writing the test now. ' : '') + 'Results appear here when students submit. Share the link: ' + testLink(t.code)))); return; }
  const maxD = Math.max(1, ...R.distribution.map(d => d.count));
  const dist = card(h('h2', { text: 'Score distribution' }), h('p', { class: 'pt-hint', text: 'Students by percentage of the maximum score' }),
    h('div', { class: 'pt-hist', role: 'img', 'aria-label': 'Score distribution chart' }, R.distribution.map(d => h('div', { class: 'pt-hcol', title: d.from + '–' + d.to + '%: ' + d.count + ' students' },
      h('span', { class: 'pt-hv', text: d.count || '' }), h('span', { class: 'pt-hb', style: 'height:' + (d.count / maxD * 100) + '%' }), h('span', { class: 'pt-hl', text: d.from + (d.from === 90 ? '+' : '') })))));
  let filter = '';
  const tbody = h('tbody', {});
  const drawRows = () => {
    tbody.textContent = '';
    st.filter(x => !filter || (String(x.name || '') + ' ' + (x.school || '') + ' ' + (x.avanti_id || '')).toLowerCase().includes(filter)).forEach(x => tbody.append(h('tr', { class: 'pt-click', tabindex: '0', onclick: () => { location.hash = '#/report/' + x.attempt_id; }, onkeydown: e => { if (e.key === 'Enter') location.hash = '#/report/' + x.attempt_id; } },
      h('td', { class: 'pt-num', text: x.rank }), h('td', {}, h('b', { text: x.name || 'Unnamed' }), x.avanti_id ? h('div', { class: 'pt-hint', text: x.avanti_id }) : null),
      h('td', {}, x.school || '—', h('div', { class: 'pt-hint', text: '#' + x.school_rank + ' in school' })), h('td', {}, [x.class, x.stream].filter(Boolean).join(' · ') || '—', h('div', { class: 'pt-hint', text: [x.category, x.gender].filter(Boolean).join(' · ') })),
      h('td', { class: 'pt-num' }, h('b', { text: num(x.score, 2) }), ' / ' + num(x.max_score, 2)), h('td', { class: 'pt-num', text: x.correct + ' / ' + x.wrong + ' / ' + x.skipped }),
      h('td', { class: 'pt-num', text: pct(x.accuracy) }), h('td', { class: 'pt-num', text: mmss(x.time_taken_sec) }), h('td', { class: 'pt-num' + (x.tab_switches > 2 ? ' pt-warnc' : ''), text: x.tab_switches }))));
  };
  const table = card(h('div', { class: 'pt-ct' }, h('h2', { text: 'Students (ranked)' }), h('input', { type: 'search', class: 'pt-in pt-search', placeholder: 'Search name, school or Avanti ID', 'aria-label': 'Search students', oninput: e => { filter = e.target.value.trim().toLowerCase(); drawRows(); } })),
    h('p', { class: 'pt-hint', text: 'Rank: higher score first, then less time. Click a student to open their report.' }),
    h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Rank', 'Student', 'School', 'Class / category', 'Score', 'C / W / S', 'Accuracy', 'Time', 'Tab switches'].map(x => h('th', { text: x })))), tbody)));
  drawRows();
  const qs = card(h('div', { class: 'pt-ct' }, h('h2', { text: 'Question-wise correctness' }), can('pdf') ? h('button', { type: 'button', class: 'btn', text: 'Export CSV', onclick: exportQs }) : null),
    h('div', { class: 'pt-legend' }, h('span', { class: 'lg-c', text: 'Correct' }), h('span', { class: 'lg-w', text: 'Wrong' }), h('span', { class: 'lg-s', text: 'Skipped' })),
    h('div', { class: 'pt-qbars' }, (R.questions || []).map(q => h('div', { class: 'pt-qbar' }, h('b', { text: 'Q' + q.pos }),
      h('span', { class: 'pt-stack', title: q.correct + ' correct, ' + q.wrong + ' wrong, ' + q.skipped + ' skipped' },
        h('span', { class: 'c', style: 'width:' + (100 * q.correct / q.total) + '%' }), h('span', { class: 'w', style: 'width:' + (100 * q.wrong / q.total) + '%' }), h('span', { class: 's', style: 'width:' + (100 * q.skipped / q.total) + '%' })),
      h('span', { class: 'pt-num', text: pct(q.correct_pct) }), h('span', { class: 'pt-hint pt-qtp', text: q.topic || '' })))));
  const tps = card(h('h2', { text: 'Topic-wise weak areas' }), h('p', { class: 'pt-hint', text: 'Weakest first: share of all answers in the topic that were correct.' }),
    h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Topic', 'Chapter', 'Correct', 'Accuracy (attempted)', ''].map(x => h('th', { text: x })))),
      h('tbody', {}, (R.topics || []).map(x => h('tr', {}, h('td', {}, h('b', { text: x.topic })), h('td', { text: x.chapter || '—' }), h('td', { class: 'pt-num', text: pct(x.correct_pct) }), h('td', { class: 'pt-num', text: pct(x.accuracy) }), h('td', { class: 'pt-barcell' }, bar(x.correct_pct, x.correct_pct < 40 ? 'bad' : x.correct_pct < 70 ? 'mid' : 'ok'))))))));
  const maxAvg = Math.max(1, ...(R.schools || []).map(x => Math.max(0, x.average || 0)));
  const sch = card(h('h2', { text: 'Schools compared' }), h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['School', 'Students', 'Average', 'Top', 'Accuracy', ''].map(x => h('th', { text: x })))),
    h('tbody', {}, (R.schools || []).map(x => h('tr', {}, h('td', {}, h('b', { text: x.school })), h('td', { class: 'pt-num', text: x.students }), h('td', { class: 'pt-num', text: num(x.average, 2) }), h('td', { class: 'pt-num', text: num(x.top, 2) }), h('td', { class: 'pt-num', text: pct(x.accuracy) }), h('td', { class: 'pt-barcell' }, bar(100 * Math.max(0, x.average) / maxAvg))))))));
  show(top,
    h('div', { class: 'pt-stats' }, stat('Submitted', s.submitted, s.in_progress ? s.in_progress + ' writing now' : null), stat('Average', num(s.average, 2), 'of ' + num(t.max_score, 2)), stat('Highest', num(s.top, 2)), stat('Median', num(s.median, 2)), stat('Accuracy', pct(s.accuracy)), stat('Average time', mmss(s.avg_time_sec))),
    h('div', { class: 'pt-grid2' }, dist, sch), table, qs, tps);
}

/* ---------- Student: available tests, reports ---------- */
async function pageAvailable() {
  show(head('Available tests', ''), loading());
  let [list, past] = await Promise.all([rpc('list_available_tests'), rpc('my_attempts').catch(() => [])]); list = list || []; past = past || [];
  const pastCard = card(h('div', { class: 'pt-ct' }, h('h2', { text: 'Past tests' }), past.length ? h('span', { class: 'pt-meta', text: past.filter(a => a.status === 'submitted').length + ' submitted' }) : null),
    past.length ? pastTable(past) : empty('No tests taken yet', 'Your past tests and reports appear here after you submit a test.'));
  const codeIn = h('input', { type: 'text', class: 'pt-in', placeholder: 'Test code or link', 'aria-label': 'Test code or link' });
  const go = h('form', { class: 'pt-frow', onsubmit: e => { e.preventDefault(); const v = codeIn.value.trim(); const m = v.match(/#\/t\/([a-z0-9]+)/i) || v.match(/^([a-z0-9]{6,12})$/i); if (m) location.hash = '#/t/' + m[1].toLowerCase(); else toast('Paste the test link or its code'); } }, codeIn, h('button', { type: 'submit', class: 'btn', text: 'Open' }));
  const p = P();
  const top = head('Available tests', p.role === 'student' ? 'Tests for ' + [p.class ? 'Class ' + p.class : '', p.stream, p.school].filter(Boolean).join(' · ') : 'Tests open to students of ' + (p.school || 'your school') + '. Your own tests are in My Tests and Results.');
  const open = list.filter(t => t.attempt_status !== 'submitted');
  if (!open.length) { show(top, card(empty('No new tests for you right now', 'When your teacher shares a test for your class and stream, it appears here. Got a link? Open it, or paste it below.'), go), pastCard); return; }
  show(top, h('div', { class: 'pt-cards' }, open.map(t => card(
    h('div', { class: 'pt-ct' }, h('h3', { text: t.title }), t.attempt_status === 'submitted' ? badge('Done', 'ok') : t.attempt_status === 'in_progress' ? badge('In progress', 'mid') : badge('New')),
    h('p', { class: 'pt-meta', text: [t.n_questions + ' questions', t.duration_min + ' min', '+' + num(t.marks_correct, 2) + ' / −' + num(t.marks_wrong, 2), 'by ' + t.teacher].join(' · ') }),
    t.attempt_status === 'submitted' ? h('p', { class: 'pt-meta' }, 'Your score: ', h('b', { text: num(t.score, 2) + ' / ' + num(t.max_score, 2) })) : null,
    h('div', { class: 'pt-actions' }, t.attempt_status === 'submitted' ? link('#/report/' + t.attempt_id, 'View report', 'btn pri') : link('#/t/' + t.code, t.attempt_status ? 'Resume test' : 'Start test', 'btn pri'))))),
  pastCard, card(h('h2', { text: 'Have a test link?' }), go));
}
function pastTable(list) {
  return h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Test', 'Date', 'Score', 'Correct / Wrong / Skipped', 'Time', ''].map(x => h('th', { text: x })))),
    h('tbody', {}, list.map(a => h('tr', {}, h('td', {}, h('b', { text: a.title })), h('td', { text: when(a.submitted_at || a.started_at) }),
      h('td', { class: 'pt-num', text: a.status === 'submitted' ? num(a.score, 2) + ' / ' + num(a.max_score, 2) : '—' }),
      h('td', { class: 'pt-num', text: a.status === 'submitted' ? a.correct + ' / ' + a.wrong + ' / ' + a.skipped : '—' }),
      h('td', { class: 'pt-num', text: a.status === 'submitted' ? mmss(a.time_taken_sec) : '—' }),
      h('td', {}, a.status === 'submitted' ? link('#/report/' + a.id, 'Open report', 'btn pri') : link('#/t/' + a.code, 'Resume', 'btn')))))));
}
/* ---------- Results lists (My Reports for students, My Performance for teachers): filters PYQ / Non-PYQ, exam, class and test type; 20 per page ---------- */
const RES_PAGE = 20;
const KEY_EXAM = { Main: 'JEE Main', Adv: 'JEE Advanced', KCET: 'KCET', NDA: 'NDA', IAT: 'IAT', CBSE: 'CBSE 12', ISC: 'ISC 12', CUET: 'CUET', JAM: 'IIT JAM' };
const EXAM_RE = [[/jee\s*adv|advanced/i, 'JEE Advanced'], [/iit-?jee/i, 'IIT-JEE'], [/aieee/i, 'AIEEE'], [/jee\s*main/i, 'JEE Main'], [/kcet|karnataka cet/i, 'KCET'], [/\bnda\b/i, 'NDA'], [/\biat\b|iiser/i, 'IAT'], [/cbse/i, 'CBSE 12'], [/\bisc\b/i, 'ISC 12'], [/cuet/i, 'CUET'], [/\bjam\b/i, 'IIT JAM']];
const SRC_NAME = { P: 'PYQ', PYQ: 'PYQ', N: 'Non-PYQ', 'Non-PYQ': 'Non-PYQ', Practice: 'Non-PYQ', M: 'Mixed', Mix: 'Mixed', Mixed: 'Mixed' };
/* what kind of test a result is: the database's own fields when it sends them (test_type, source, exam, class), otherwise read from the paper key and the title */
function resMeta(x) {
  const k = String(x.paper_key || ''), t = String(x.title || ''), pk = /^(Main|Adv|KCET|NDA|IAT|CBSE|CUET|JAM)[|-]/.exec(k);   /* a past paper: its file name (Adv-2026-Paper-1-acebf6), or e|y|p in older tests */
  const kind = x.test_type || (/^chapter-/.test(k) || /^chapter test/i.test(t) ? 'Chapter test' : /^sure-/.test(k) || /^must solve/i.test(t) ? 'Must Solve / Similar' : /^full-/.test(k) || /full length mock/i.test(t) ? 'Full length mock'
    : k === 'custom' || /^practice test|paper \d practice$/i.test(t) ? 'Practice test' : k.includes('|') || pk || (/\b(19|20)\d{2}\b/.test(t) && EXAM_RE.some(([re]) => re.test(t))) ? 'Previous year paper'
    : ['teachers_link', 'all_teachers', 'all_students'].includes(x.audience) ? 'Shared test' : x.audience === 'school' || x.teacher ? 'School test' : 'Other');
  const src = SRC_NAME[x.source] || (kind === 'Previous year paper' ? 'PYQ' : /·\s*PYQ\b/.test(t) ? 'PYQ' : /·\s*Practice\b/.test(t) ? 'Non-PYQ' : /·\s*Mixed\b/.test(t) ? 'Mixed' : '');
  const fk = /^full-(.+?)(-p\d+)?$/.exec(k);
  const exam = x.exam || (pk ? KEY_EXAM[pk[1]] : '') || (fk ? (fk[1] === 'cbse' ? 'CBSE 12' : fk[1]) : '') || (EXAM_RE.find(([re]) => re.test(t)) || [])[1] || '';
  const ck = /^chapter-(\d+)M/.exec(k), ct = /class\s*(11|12)\b/i.exec(t);
  const cls = x.class ? String(x.class) : ck ? ck[1] : ct ? ct[1] : exam === 'CBSE 12' ? '12' : '';
  return { kind, src, exam, cls };
}
const resTags = m => h('div', { class: 'pt-rtags' }, [[m.kind, 'k'], [m.exam, 'e'], [m.cls ? 'Class ' + m.cls : '', 'c'], [m.src, m.src === 'PYQ' ? 'p' : 'n']].filter(x => x[0] && x[0] !== 'Other').map(([tx, c]) => h('span', { class: 'pt-rtag pt-rtag-' + c, text: tx })));
/* page buttons: ‹ Prev 1 … 4 5 6 … 12 Next › */
function pagerNav(nav, page, pages, go) {
  nav.textContent = ''; nav.hidden = pages <= 1; if (pages <= 1) return;
  const b = (label, p, aria) => { const cur = p === page && !aria; return h('button', { type: 'button', class: 'pt-pg' + (cur ? ' on' : ''), text: label, disabled: cur || p < 0 || p >= pages ? true : null, 'aria-current': cur ? 'page' : null, 'aria-label': aria || 'Page ' + (p + 1), onclick: () => go(p) }); };
  nav.append(b('‹ Prev', page - 1, 'Previous page'));
  let last = -1;
  [...new Set([0, pages - 1, page - 1, page, page + 1])].filter(p => p >= 0 && p < pages).sort((x, y) => x - y).forEach(p => { if (p - last > 1) nav.append(h('span', { class: 'pt-pg-gap', text: '…' })); nav.append(b(String(p + 1), p)); last = p; });
  nav.append(b('Next ›', page + 1, 'Next page'));
}
/* a results table with its filters (only the ones the results have) and 20 rows per page */
function resTable(rows, cols, rowFn, o) {
  o = o || {};
  const M = new Map(rows.map(x => [x, resMeta(x)]));
  const F = { src: '', exam: '', cls: '', kind: '', q: '' }; let page = 0;
  const vals = k => [...new Set(rows.map(x => M.get(x)[k]).filter(v => v && v !== 'Other'))].sort((a, b) => String(a).localeCompare(String(b), 'en', { numeric: true }));
  const tbody = h('tbody'), nav = h('nav', { class: 'pt-pager', 'aria-label': (o.label || 'Results') + ': pages' }), count = h('span', { class: 'pt-meta', role: 'status' });
  const sel = (label, all, key, list, name) => list.length ? h('select', { class: 'pt-in', 'aria-label': label, onchange: e => { F[key] = e.target.value; page = 0; draw(); } }, h('option', { value: '', text: all }), list.map(v => h('option', { value: v, text: name ? name(v) : v }))) : null;
  const wrap = h('div', { class: 'pt-reslist' });
  const draw = () => {
    const q = F.q.toLowerCase();
    const list = rows.filter(x => { const m = M.get(x); return (!F.src || m.src === F.src) && (!F.exam || m.exam === F.exam) && (!F.cls || m.cls === F.cls) && (!F.kind || m.kind === F.kind) && (!q || String(x.title || '').toLowerCase().includes(q)); });
    const pages = Math.max(1, Math.ceil(list.length / RES_PAGE)); page = Math.max(0, Math.min(page, pages - 1));
    tbody.textContent = '';
    if (!list.length) tbody.append(h('tr', {}, h('td', { colspan: cols.length }, empty('No results match', 'Change the filters above.'))));
    list.slice(page * RES_PAGE, page * RES_PAGE + RES_PAGE).forEach(x => tbody.append(rowFn(x, M.get(x))));
    count.textContent = (list.length === rows.length ? rows.length + ' result' + (rows.length === 1 ? '' : 's') : list.length + ' of ' + rows.length + ' results') + (pages > 1 ? ' · page ' + (page + 1) + ' of ' + pages : '');
    pagerNav(nav, page, pages, p => { page = p; draw(); if (wrap.getBoundingClientRect().top < 0) wrap.scrollIntoView({ block: 'start' }); });
  };
  const filters = [sel('PYQ or Non-PYQ', 'PYQ and Non-PYQ', 'src', vals('src')), sel('Exam', 'All exams', 'exam', vals('exam')), sel('Class', 'All classes', 'cls', vals('cls'), v => (v === 'Dropper' ? v : 'Class ' + v)), sel('Test type', 'All test types', 'kind', vals('kind'))].filter(Boolean);
  wrap.append(filters.length || rows.length > 5 ? h('div', { class: 'pt-frow pt-resf' }, filters, rows.length > 5 ? h('input', { type: 'search', class: 'pt-in', placeholder: 'Search tests', 'aria-label': 'Search tests', oninput: e => { F.q = e.target.value.trim(); page = 0; draw(); } }) : null) : null,
    count, h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, cols.map(c => h('th', { text: c })))), tbody)), nav);
  draw();
  return wrap;
}
/* "Tests for you": tests made by अंक-IT for every student (or every teacher) that this account has not taken yet */
const offeredCard = list => (list && list.length ? card(h('h2', { text: 'Tests for you' }), h('p', { class: 'pt-hint', text: 'Made by अंक-IT for ' + (P().role === 'student' ? 'students' : 'teachers') + '. ' + (P().role === 'student' ? 'Your report opens when you submit.' : 'Teachers see their own rank only.') }),
  h('div', { class: 'pp-papers' }, list.map(x => h('button', { type: 'button', class: 'pp-card', onclick: () => { location.hash = '#/t/' + x.code; } },
    h('b', { text: x.title }), h('small', { text: x.n_questions + ' questions · ' + x.duration_min + ' min' }), h('span', { class: 'pp-go', text: 'Open instructions ›' }))))) : null);
const scorePct = a => (a && a.max_score > 0 && a.score != null ? 100 * a.score / a.max_score : null);
const tone = v => (v == null ? '' : v < 40 ? 'bad' : v < 70 ? 'mid' : 'ok');
/* My Reports: the one results page of a student (teachers keep My Performance as well) */
async function pageReports() {
  show(head('My Reports', ''), loading());
  const [list0, ov] = await Promise.all([rpc('my_attempts'), rpc('personal_overview').catch(e => { if (e === STALE) throw e; return null; })]);
  const O = ov || { mine: [], taken: [], offered: [] }, byAtt = new Map();
  (O.mine || []).concat(O.taken || []).forEach(x => { if (x.attempt_id) byAtt.set(x.attempt_id, x); });
  const rows = (list0 || []).map(a => { const x = byAtt.get(a.id) || {};
    /* the overview submits a test whose time is over: its row is the newer one */
    if (x.attempt_status === 'submitted' && a.status !== 'submitted') a = Object.assign({}, a, { status: 'submitted', score: x.score, max_score: x.max_score, correct: x.correct, wrong: x.wrong, skipped: x.skipped, time_taken_sec: x.time_taken_sec, submitted_at: x.submitted_at });
    return Object.assign({}, a, { paper_key: a.paper_key || x.paper_key, audience: a.audience || x.audience, test_id: a.test_id || x.test_id || (x.audience ? x.id : null) }); });
  const top = head('My Reports', 'Every test you have taken, with its report', link('#/tests', 'Available tests', 'btn'), link('#/modes', '+ Create a new test', 'btn pri'));
  if (!rows.length) { show(top, offeredCard(O.offered), card(empty('No tests taken yet', 'Your reports appear here after you submit a test.', link('#/modes', 'Create a new test', 'btn pri'), link('#/tests', 'See available tests', 'btn')))); return; }
  const done = rows.filter(a => a.status === 'submitted' && a.max_score > 0), ps = done.map(scorePct);
  const C = done.reduce((s, a) => s + (+a.correct || 0), 0), W = done.reduce((s, a) => s + (+a.wrong || 0), 0);
  const avg = ps.length ? ps.reduce((s, v) => s + v, 0) / ps.length : null, best = ps.length ? Math.max(...ps) : null;
  const rowFn = (a, m) => h('tr', {}, h('td', {}, h('b', { text: a.title }), resTags(m)), h('td', { text: when(a.submitted_at || a.started_at) }),
    h('td', { class: 'pt-num' }, a.status === 'submitted' ? [h('b', { text: num(a.score, 2) }), ' / ' + num(a.max_score, 2), scorePct(a) != null ? h('div', { class: 'pt-hint', text: num(scorePct(a), 1) + '%' }) : null] : '—'),
    h('td', { class: 'pt-num', text: a.status === 'submitted' ? a.correct + ' / ' + a.wrong + ' / ' + a.skipped : '—' }),
    h('td', { class: 'pt-num', text: a.status === 'submitted' ? mmss(a.time_taken_sec) : '—' }),
    h('td', {}, h('div', { class: 'pt-actions pt-nowrap' }, a.status === 'submitted' ? [link('#/report/' + a.id, 'Open report', 'btn pri'), h('button', { type: 'button', class: 'btn', text: 'Export', onclick: () => exportResult(a.id, a.title) }),
      ['teachers_link', 'all_teachers'].includes(a.audience) && a.test_id ? h('button', { type: 'button', class: 'btn', text: 'My rank', onclick: () => showMyRank(a.test_id) }) : null] : link('#/t/' + a.code, 'Resume', 'btn'))));
  show(top, offeredCard(O.offered),
    done.length ? h('div', { class: 'pt-stats pt-stats-c' }, stat('Tests taken', done.length, rows.length > done.length ? (rows.length - done.length) + ' not submitted' : 'all submitted'), stat('Average score', pct(avg), 'of the maximum marks'),
      stat('Best score', pct(best)), stat('Accuracy', pct(C + W ? 100 * C / (C + W) : null), C + ' correct of ' + (C + W) + ' attempted')) : null,
    card(h('h2', { text: 'My results' }), resTable(rows, ['Test', 'Date', 'Score', 'Correct / Wrong / Skipped', 'Time', ''], rowFn, { label: 'My results' })));
}
/* ---------- Charts of the report (inline SVG, no outside library) ---------- */
const SVGNS = 'http://www.w3.org/2000/svg';
function svgEl(tag, at, ...kids) { const e = document.createElementNS(SVGNS, tag); Object.entries(at || {}).forEach(([k, v]) => { if (v != null) e.setAttribute(k, v); }); kids.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); }); return e; }
/* half-circle gauge: p is 0 to 100 */
function gaugeSvg(p, big, small, cls, label) {
  const v = Math.max(0, Math.min(100, p || 0)), d = 'M16 104 A84 84 0 0 1 184 104';
  return svgEl('svg', { viewBox: '0 0 200 116', class: 'pt-gauge', role: 'img', 'aria-label': label },
    svgEl('path', { d, class: 'pt-g-track', pathLength: 100 }), v > 0 ? svgEl('path', { d, class: 'pt-g-val ' + (cls || ''), pathLength: 100, 'stroke-dasharray': v + ' 100' }) : null,
    svgEl('text', { x: 100, y: 84, class: 'pt-g-big', 'text-anchor': 'middle' }, big), svgEl('text', { x: 100, y: 106, class: 'pt-g-small', 'text-anchor': 'middle' }, small));
}
/* ring (donut): parts [{ v, cls, label }] */
function donutSvg(parts, center, sub, label) {
  const tot = parts.reduce((s, x) => s + (x.v > 0 ? x.v : 0), 0); let off = 0;
  const svg = svgEl('svg', { viewBox: '0 0 42 42', class: 'pt-donut', role: 'img', 'aria-label': label || parts.map(x => x.label + ' ' + x.v).join(', ') }, svgEl('circle', { cx: 21, cy: 21, r: 15.915, class: 'pt-d-track' }));
  if (tot) parts.forEach(x => { if (!(x.v > 0)) return; const len = 100 * x.v / tot; svg.append(svgEl('circle', { cx: 21, cy: 21, r: 15.915, class: 'pt-d-seg ' + x.cls, 'stroke-dasharray': len + ' ' + (100 - len), 'stroke-dashoffset': 25 - off }, svgEl('title', {}, x.label + ': ' + x.v))); off += len; });
  svg.append(svgEl('text', { x: 21, y: sub ? 22.5 : 23.5, class: 'pt-d-big', 'text-anchor': 'middle' }, center), sub ? svgEl('text', { x: 21, y: 27.6, class: 'pt-d-small', 'text-anchor': 'middle' }, sub) : null);
  return svg;
}
const legend = parts => h('ul', { class: 'pt-lgd' }, parts.map(x => h('li', {}, h('span', { class: 'pt-lgd-dot ' + x.cls }), h('span', { text: x.label }), h('b', { text: String(x.v) }))));
/* one labelled horizontal bar: value of max */
const hbar = (label, v, max, cls, valText, sub) => h('div', { class: 'pt-hbr' }, h('span', { class: 'pt-hbr-l' }, label, sub ? h('small', { text: sub }) : null),
  h('span', { class: 'pt-hbr-t' }, h('span', { class: 'pt-hbr-f ' + (cls || ''), style: 'width:' + Math.max(0, Math.min(100, max > 0 ? 100 * v / max : 0)) + '%' })), h('b', { class: 'pt-hbr-v', text: valText }));
const stack = (c, p, w, s, a = 0) => { const t = c + p + w + s + a || 1, seg = (v, k, l) => (v ? h('span', { class: 'pt-stk-' + k, style: 'width:' + (100 * v / t) + '%', title: l + ': ' + v }) : null);
  return h('span', { class: 'pt-stk' }, seg(a, 'a', 'Answered'), seg(c, 'c', 'Correct'), seg(p, 'p', 'Partly correct'), seg(w, 'w', 'Wrong'), seg(s, 's', 'Not answered')); };
/* chapter-wise performance of one test: the topic rows of the report are added up per chapter; every column header sorts (click again to reverse).
   With onPick, a click on a chapter shows only its questions in the review below. */
/* chapter number of a report: 15 = chapter 15 (JEE), 1204 = chapter 4 of the Class 12 book (NCERT / ISC); above 9000 = a chapter outside that book: no number, at the end */
const chNo = n => (!n || n > 9000 ? '' : n > 100 ? 'Class ' + Math.floor(n / 100) + ' · Ch ' + n % 100 + ' · ' : 'Ch ' + n + ' · ');
function chapterTable(topics, nums, onPick) {
  const m = new Map();
  topics.forEach(x => { const k = x.chapter || x.topic || 'Other', c = m.get(k) || { name: k, total: 0, correct: 0, wrong: 0, skipped: 0, marks: 0 }; c.total += +x.total || 0; c.correct += +x.correct || 0; c.wrong += +x.wrong || 0; c.skipped += +x.skipped || 0; c.marks += +x.marks || 0; m.set(k, c); });
  const rows = [...m.values()].map(c => Object.assign(c, { no: nums && nums.get(c.name) || 99999, label: (nums ? chNo(nums.get(c.name)) : '') + c.name, acc: c.correct + c.wrong ? 100 * c.correct / (c.correct + c.wrong) : null }));
  const COLS = [['no', 'Chapter'], ['total', 'Questions'], ['correct', 'Correct'], ['wrong', 'Wrong'], ['skipped', 'Not answered'], ['marks', 'Marks'], ['acc', 'Accuracy']];
  let key = 'acc', dir = 1, picked = '';   /* the Chapter column sorts by chapter number */
  const body = h('tbody'), head = h('tr');
  const draw = () => {
    body.textContent = '';
    rows.slice().sort((p, q) => { const x = p[key], y = q[key]; if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return (typeof x === 'string' ? x.localeCompare(y) : x - y) * dir || String(p.name).localeCompare(q.name); })
      .forEach(x => body.append(h('tr', { class: (onPick ? 'pt-click' : '') + (picked === x.name ? ' on' : '') },
        h('td', {}, onPick ? h('button', { type: 'button', class: 'pt-chpick-b', title: 'Show only the questions of this chapter', 'aria-pressed': String(picked === x.name), text: x.label, onclick: () => { picked = picked === x.name ? '' : x.name; draw(); onPick(picked); } }) : h('b', { text: x.label })),
        h('td', { class: 'pt-num', text: x.total }), h('td', { class: 'pt-num', text: x.correct }), h('td', { class: 'pt-num', text: x.wrong }), h('td', { class: 'pt-num', text: x.skipped }), h('td', { class: 'pt-num', text: num(x.marks, 2) }),
        h('td', { class: 'pt-barcell pt-accell' }, h('span', { class: 'pt-num', text: pct(x.acc) }), stack(x.correct, 0, x.wrong, x.skipped)))));
    head.querySelectorAll('th').forEach((th, i) => { th.setAttribute('aria-sort', COLS[i][0] === key ? (dir > 0 ? 'ascending' : 'descending') : 'none'); });
  };
  COLS.forEach(([k, label]) => head.append(h('th', { scope: 'col', 'aria-sort': 'none' }, h('button', { type: 'button', class: 'pt-sort', text: label, onclick: () => { if (key === k) dir = -dir; else { key = k; dir = k === 'no' || k === 'acc' ? 1 : -1; } draw(); } }))));
  draw();
  const wrap = h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t pt-chtab' }, h('thead', {}, head), body));
  wrap.pick = name => { picked = name || ''; draw(); };
  return wrap;
}
/* ---------- under each question of the review: Full explanation, Others' solutions, Comments (the same database calls as the dashboard) ---------- */
const RVI = (d) => '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const RV_IC = { sol: RVI('<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H20v14H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M9 9h6M9 13h4"/>'), oth: RVI('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 5.2a3 3 0 0 1 0 5.6M18 19a5 5 0 0 0-2.5-4.3"/>'),
  com: RVI('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/>'), print: RVI('<path d="M7 9V3.5h10V9"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>'),
  share: RVI('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'), pdf: RVI('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 11v6m0 0-2.5-2.5M12 17l2.5-2.5"/>') };
const rvSoft = (t, bad) => h('p', { class: 'pt-hint' + (bad ? ' pt-warnc' : ''), text: t });
const rvWho = (a, at) => h('div', { class: 'pt-rv-who' }, h('b', { text: (a && a.name) || 'Member' }), a && a.role ? h('span', { class: 'pt-rv-role', text: a.role }) : null, h('span', { class: 'pt-hint', text: day(at) }));
const dashList = () => { const d = window.DashList; return d && document.documentElement.getAttribute('data-page') === 'dash' && typeof d.solution === 'function' && typeof d.others === 'function' && typeof d.comments === 'function' ? d : null; };
const dashEnv = () => ({ A: () => AU(), h, toast, content: window.AvantiContent, pct: (x, y) => (y ? Math.round(100 * x / y) : 0) });
async function rpcData(n, a) { const r = await sb().rpc(n, a); if (r.error) throw new Error(r.error.message); return r.data; }
function rvSolution(id, pane, isP) {
  pane.textContent = ''; pane.append(rvSoft('Loading…'));
  const C = window.AvantiContent;
  if (!C || !C.sols) { pane.textContent = ''; pane.append(rvSoft('Full explanations are not available here.')); return; }
  C.sols([id]).then(m => {
    const sv = m && m[id]; pane.textContent = '';
    if (!sv) { pane.append(rvSoft(!isP && isFree() ? 'Full explanations of practice (Non-PYQ) questions are part of Premium.' : 'Full explanation not added yet.')); return; }
    const box = h('div', { class: 'pt-rv-sol', html: qText((window.AvantiMathFit && window.AvantiMathFit.lines || String)(typeof sv === 'string' ? sv : sv.t)) }); pane.append(box);
    if (!/\{\{solfig\}\}/.test(box.innerHTML)) { mathIn(box); return; }
    Promise.resolve(C.figures ? C.figures([id]) : {}).catch(() => ({})).then(f => { const v = f && f[id + '#sol']; box.innerHTML = box.innerHTML.replace(/\{\{solfig\}\}/g, v && v.svg ? v.svg : ''); mathIn(box); });
  }).catch(() => { pane.textContent = ''; pane.append(rvSoft('Could not load the explanation. Check your connection.', true)); });
}
function rvShrink(file) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => (b ? res(b) : rej(new Error('Could not read the image'))), 'image/jpeg', 0.82); };
    img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('That file is not an image')); }; img.src = u;
  });
}
function rvOthers(id, pane, count) {
  pane.textContent = '';
  let used = 0; const left = () => Math.max(0, 2 - used);
  const msg = h('span', { class: 'pt-hint' }), pick = h('input', { type: 'file', accept: 'image/*', multiple: true, 'aria-label': 'Choose up to 2 images' }), note = h('textarea', { class: 'pt-in', rows: 2, maxlength: 500, placeholder: 'Optional note (for example: shorter method)' });
  const form = h('div', { class: 'pt-rv-form', hidden: true }), list = h('div', { class: 'pt-rv-list' }, rvSoft('Loading…'));
  const send = h('button', { type: 'button', class: 'btn pri', text: 'Post solution', onclick: async () => {
    const files = Array.from(pick.files || []).slice(0, left());
    if (!left()) { msg.textContent = 'You have already added 2 images for this question, the most allowed.'; return; }
    if (!files.length) { msg.textContent = 'Choose at least one image.'; return; }
    const uid = (P() || {}).id; if (!uid) { msg.textContent = 'Please sign in again.'; return; }
    send.disabled = true; msg.textContent = 'Uploading…';
    try {
      const paths = await Promise.all(files.map((f, i) => rvShrink(f).then(async b => { const path = uid + '/' + Date.now() + '-' + i + '-' + Math.random().toString(36).slice(2, 8) + '.jpg'; const r = await sb().storage.from('user-solutions').upload(path, b, { contentType: 'image/jpeg' }); if (r.error) throw r.error; return path; })));
      await rpcData('add_qb_solution', { p_qid: id, p_images: paths, p_note: note.value.trim() || null });
      rvOthers(id, pane, count);
    } catch (e) { send.disabled = false; msg.textContent = 'Could not post: ' + (e.message || 'try again') + '.'; }
  } });
  form.append(pick, note, h('div', { class: 'pt-rv-row' }, send, msg));
  pane.append(h('button', { type: 'button', class: 'btn', text: '+ Add your solution', onclick: () => { form.hidden = !form.hidden; } }), form, rvFree('solutions') || '', list);
  rpcData('qb_solutions_for', { p_qid: id }).then(async rows => {
    rows = rows || []; count(rows.length);
    used = rows.filter(x => x.mine).reduce((s, x) => s + (x.images || []).length, 0); msg.textContent = left() ? 'Up to ' + left() + ' image' + (left() === 1 ? '' : 's') + ', handwritten or typed (2 per question in all).' : 'You have added the 2 images allowed for this question.'; pick.disabled = !left();
    const paths = rows.flatMap(x => x.images || []), urls = {};
    if (paths.length) { const s = await sb().storage.from('user-solutions').createSignedUrls(paths, 3600); ((s && s.data) || []).forEach(z => { if (z.signedUrl) urls[z.path] = z.signedUrl; }); }
    list.textContent = '';
    if (!rows.length) { list.append(rvSoft('No one has added a solution yet. Be the first.')); return; }
    rows.forEach(x => { const w = rvWho(x.author, x.at);
      if (x.mine || can('isAdmin')) w.append(h('button', { type: 'button', class: 'pt-rv-del', text: 'Delete', onclick: () => { if (window.confirm('Delete this solution?')) rpcData('delete_qb_solution', { p_id: x.id }).then(() => { if (x.mine && (x.images || []).length) sb().storage.from('user-solutions').remove(x.images).catch(() => {}); rvOthers(id, pane, count); }).catch(e => toast(e.message)); } }));
      list.append(h('div', { class: 'pt-rv-item' }, w, x.note ? h('p', { class: 'pt-rv-text', text: x.note }) : null,
        h('div', { class: 'pt-rv-imgs' }, (x.images || []).map((p, i) => (urls[p] ? h('img', { src: urls[p], alt: 'Solution image ' + (i + 1), loading: 'lazy', onclick: () => window.open(urls[p], '_blank', 'noopener') }) : null))))); });
  }).catch(() => { list.textContent = ''; list.append(rvSoft('Could not load solutions. Check your connection.', true)); });
}
function rvComments(id, pane, count) {
  pane.textContent = ''; let n = 0;
  const ta = h('textarea', { class: 'pt-in', rows: 2, maxlength: 1000, placeholder: 'Write a comment, a doubt or a shorter method', 'aria-label': 'Your comment' }), msg = h('span', { class: 'pt-hint' }), list = h('div', { class: 'pt-rv-list' }, rvSoft('Loading…'));
  const draw = r => { const it = h('div', { class: 'pt-rv-item' }), w = rvWho(r.author, r.at);
    if (r.mine || can('isAdmin')) w.append(h('button', { type: 'button', class: 'pt-rv-del', text: 'Delete', onclick: () => rpcData('delete_qb_comment', { p_id: r.id }).then(() => { it.remove(); n--; count(n); }).catch(e => toast(e.message)) }));
    it.append(w, h('p', { class: 'pt-rv-text', text: r.body })); return it; };
  const post = h('button', { type: 'button', class: 'btn pri', text: 'Post comment', onclick: async () => {
    const t = ta.value.trim(); if (!t) { msg.textContent = 'Write something first.'; return; } post.disabled = true; msg.textContent = 'Posting…';
    try { const r = await rpcData('add_qb_comment', { p_qid: id, p_body: t }); ta.value = ''; msg.textContent = ''; if (!n) list.textContent = ''; n++; count(n); if (r) list.insertBefore(draw(r), list.firstChild); }
    catch (e) { msg.textContent = e.message + '.'; }
    post.disabled = false;
  } });
  pane.append(h('div', { class: 'pt-rv-form' }, ta, h('div', { class: 'pt-rv-row' }, post, msg)), rvFree('comments') || '', list);
  rpcData('qb_comments_for', { p_qid: id }).then(rows => { rows = (rows || []).slice().reverse(); n = rows.length; count(n); list.textContent = ''; if (!rows.length) { list.append(rvSoft('No comments yet.')); return; } rows.forEach(x => list.append(draw(x))); })
    .catch(() => { list.textContent = ''; list.append(rvSoft('Could not load comments. Check your connection.', true)); });
}
/* Free accounts: other students' solutions and comments are part of Premium (the server sends a Free account only its own) */
function rvFree(what) { const p = AU().perm || {}; if (p.premium || p.staff || p.isAdmin) return null; return h('p', { class: 'pt-hint' }, 'Other students’ ' + what + ' are part of Premium. You see only your own. ', h('a', { href: '#/membership', text: 'Get Premium' })); }
function rvTools(id, isP) {
  const pane = h('div', { class: 'pt-rv-pane', hidden: true }), cnt = {}; let cur = '';
  const DL = dashList();
  const run = k => { const setN = v => { cnt[k].textContent = v ? ' (' + v + ')' : ''; };
    if (DL) { const env = dashEnv(); if (k === 'sol') DL.solution(env, id, pane); else if (k === 'oth') DL.others(env, id, pane, setN); else DL.comments(env, id, pane, setN); return; }
    if (k === 'sol') rvSolution(id, pane, isP); else if (k === 'oth') rvOthers(id, pane, setN); else rvComments(id, pane, setN); };
  const btn = (k, label) => { cnt[k] = h('span', { class: 'pt-rv-n' }); return h('button', { type: 'button', class: 'pt-rv-b', 'aria-expanded': 'false', onclick: e => {
    const same = cur === k && !pane.hidden; bar.querySelectorAll('.pt-rv-b').forEach(x => x.setAttribute('aria-expanded', 'false'));
    if (same) { pane.hidden = true; cur = ''; return; }
    cur = k; pane.hidden = false; e.currentTarget.setAttribute('aria-expanded', 'true'); run(k); } }, h('span', { class: 'pt-rv-ic', html: RV_IC[k] }), h('span', { text: label }), cnt[k]); };
  const bar = h('div', { class: 'pt-rv-acts' }, btn('sol', 'Full explanation'), btn('oth', 'Others solutions'), btn('com', 'Comments'));
  return h('div', { class: 'pt-rv-tools' }, bar, pane);
}
/* ---------- The report of one finished test ---------- */
const LV_NAME = { L1: 'Level 1 (easy)', L2: 'Level 2 (moderate)', L3: 'Level 3 (tough)' };
async function pageReport(id) {
  if (!/^[0-9a-f-]{36}$/i.test(id || '')) { location.hash = '#/reports'; return; }
  show(head('Report', ''), loading('Loading the report…'));
  const R = await rpc('attempt_report', { p_attempt: id });
  const a = R.attempt, t = R.test, rk = R.rank || {};
  const att = a.correct + a.wrong, acc = att ? 100 * a.correct / att : null;
  const mine = AU().profile.id && P().role === 'student';
  let bk = false; const chNums = new Map(), QM = new Map();   /* chapter name -> chapter number (12M20 is chapter 20); question id -> its index entry (class, level, PYQ or not) */
  const items = R.items || [];
  try {
    const B = await fresh(TE().bank()), num0 = code => parseInt(String(code).replace(/^\d+M/, ''), 10), byId = new Map(B.qs.map(q => [q.i, q]));
    items.forEach(it => { const q = byId.get(it.qid); if (!q) return; QM.set(it.qid, q); });
    const nm = c => (B.chapters.get(c) || {}).n, nbc = q => (q.nb || '').split('.')[0];
    bk = [...QM].some(([id, q]) => { const it = items.find(x => x.qid === id), c = nbc(q); return c && it.chapter === nm(c) && nm(c) !== nm(q.cc); });   /* the report of a test by the NCERT / ISC chapters */
    items.forEach(it => { const q = QM.get(it.qid); if (!q || !it.chapter) return; const c = bk && nm(nbc(q)) === it.chapter ? nbc(q) : q.cc || '', n = /^\d+[NI]/.test(c) ? +c.slice(0, 2) * 100 + +c.slice(3) : num0(c) + (bk ? 9000 : 0); if (n) chNums.set(it.chapter, n); });
    if (!bk) [...B.chapters].forEach(([code, v]) => { const n = /^\d+[NI]/.test(code) ? 0 : num0(code); if (v && v.n && n && !chNums.has(v.n)) chNums.set(v.n, n); });
  } catch (e) { if (e === STALE) throw e; }
  /* the whole report is shown at once; the correct answers open when the time of the paper is over (so they cannot be passed on to others who are still writing) */
  const keysAt = R.answers_at ? new Date(R.answers_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';
  if (keysAt) items.forEach(it => { it.correct_answer = null; });   /* never shown (or kept) before the full exam time is over, whatever the server sends */
  const ST = { correct: ['Correct', 'ok'], partial: ['Partly correct', 'mid'], wrong: ['Wrong', 'bad'], skipped: ['Not answered', 'mute'] };
  const kindOf = it => (it.sj ? 'Subjective' : isParaText(it.q) ? 'Para' : it.type === 'WRITTEN' ? 'Written' : it.type || 'MCQ');
  const clsOf = it => { const q = QM.get(it.qid), m = q && /^(\d+)[MNI]/.exec((bk && q.nb) || q.cc || ''); return m ? m[1] : ''; };
  const lvOf = it => { const q = QM.get(it.qid); return (q && q.d) || ''; };
  const secOf = it => (it.sec != null && it.sec !== '' ? String(it.sec).replace(/^section\s+/i, '') : '');   /* stored as "A" or "Section A" */
  const stOf = it => (keysAt ? (it.status === 'skipped' || !it.response ? 'skipped' : 'answered') : it.status || 'skipped');
  const cnt = k => items.filter(it => it.status === k).length;
  const per = items.length && !keysAt;   /* before the answers open the server sends no right/wrong per question: the totals come from the attempt */
  const nC = per ? cnt('correct') : a.correct, nP = per ? cnt('partial') : 0, nW = per ? cnt('wrong') : a.wrong, nS = per ? cnt('skipped') : a.skipped;
  const sp = scorePct(a), stats = R.full && R.stats ? R.stats : null, sstats = R.school_stats || null;
  const usedSec = +a.time_taken_sec || 0, totSec = (+t.duration_min || 0) * 60;
  /* ----- actions: Print, Share, PDF ----- */
  const doPrint = () => {
    if (document.documentElement.classList.contains('plan-free')) { toast('Printing the report is part of Premium. Use PDF to download the paper.'); return; }
    const root = document.documentElement, done = () => { root.classList.remove('pt-printing'); window.removeEventListener('afterprint', done); };
    root.classList.add('pt-printing'); window.addEventListener('afterprint', done); window.print(); setTimeout(done, 1500);
  };
  const doShare = async () => {
    const url = location.origin + location.pathname + '#/report/' + id, text = t.title + ': ' + num(a.score, 2) + ' / ' + num(a.max_score, 2) + (acc != null ? ' · accuracy ' + pct(acc) : '');
    if (navigator.share) { try { await navigator.share({ title: t.title + ' · report', text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    copy(text + '\n' + url, 'Report link copied');
  };
  const actBtn = (k, label, fn) => h('button', { type: 'button', class: 'btn pt-rep-b', onclick: fn }, h('span', { class: 'pt-rv-ic', html: RV_IC[k] }), label);
  const top = h('div', { class: 'pt-rep-top' }, h('a', { class: 'pt-back', href: mine ? '#/reports' : '#/personal', text: mine ? '‹ My Reports' : '‹ Back', onclick: e => { if (P_STEPS > 0 && history.length > 1) { e.preventDefault(); P_STEPS -= 2; history.back(); } } }),
    head(t.title, (mine ? '' : (a.student_name || 'Student') + (a.school ? ' · ' + a.school : '') + ' · ') + 'Submitted ' + when(a.submitted_at),
      h('div', { class: 'pt-rep-act' }, actBtn('print', 'Print', doPrint), actBtn('share', 'Share', doShare), actBtn('pdf', 'PDF', () => exportResult(id, t.title)))));
  /* ----- the hero: score gauge, answers donut, accuracy, time and rank ----- */
  const ansParts = [{ v: nC, cls: 'ok', label: 'Correct' }].concat(nP ? [{ v: nP, cls: 'mid', label: 'Partly correct' }] : [], [{ v: nW, cls: 'bad', label: 'Wrong' }, { v: nS, cls: 'mute', label: 'Not answered' }]);
  const hero = h('section', { class: 'pt-rep-hero' },
    h('div', { class: 'pt-rep-tile pt-rep-score' }, h('span', { class: 'pt-stat-l', text: 'Score' }), gaugeSvg(sp, num(a.score, 2), 'of ' + num(a.max_score, 2) + ' marks', tone(sp), 'Score ' + num(a.score, 2) + ' of ' + num(a.max_score, 2)),
      h('span', { class: 'pt-rep-pct ' + tone(sp), text: sp == null ? '' : num(sp, 1) + '% of the maximum' })),
    h('div', { class: 'pt-rep-tile' }, h('span', { class: 'pt-stat-l', text: 'Answers' }), h('div', { class: 'pt-rep-donut' }, donutSvg(ansParts, String(items.length || t.n_questions || ''), 'questions'), legend(ansParts))),
    h('div', { class: 'pt-rep-tile' }, h('span', { class: 'pt-stat-l', text: 'Accuracy' }), h('div', { class: 'pt-rep-donut' }, donutSvg([{ v: acc || 0, cls: tone(acc) || 'mute', label: 'Correct' }, { v: 100 - (acc || 0), cls: 'none', label: 'Wrong' }], acc == null ? '—' : num(acc, 0) + '%', 'accuracy', 'Accuracy ' + pct(acc)),
      h('div', { class: 'pt-rep-kv' }, h('b', { text: a.correct + ' of ' + att }), h('span', { text: 'attempted were correct' }), h('b', { text: att + ' of ' + (a.correct + a.wrong + a.skipped) }), h('span', { text: 'questions attempted' })))),
    h('div', { class: 'pt-rep-tile' }, h('span', { class: 'pt-stat-l', text: 'Time and rank' }),
      hbar('Time used', usedSec, totSec || usedSec, usedSec > totSec * 0.95 ? 'bad' : 'acc', mmss(usedSec), totSec ? 'of ' + t.duration_min + ' min' : ''),
      items.length ? hbar('Per question', usedSec / items.length, Math.max(1, totSec / items.length), 'acc2', mmss(usedSec / items.length), totSec ? 'allowed ' + mmss(totSec / items.length) : '') : null,
      h('div', { class: 'pt-rep-ranks' }, R.full ? h('div', {}, h('b', { text: rk.overall ? '#' + rk.overall : '—' }), h('span', { text: rk.overall ? 'of ' + rk.overall_of + ' (all students)' : 'All students' })) : null,
        h('div', {}, h('b', { text: rk.school ? '#' + rk.school : '—' }), h('span', { text: rk.school ? 'of ' + rk.school_of + ' in ' + (a.school ? 'school' : 'your group') : 'Rank in school' })))));
  /* ----- you compared with the average and the top score ----- */
  const cmpMax = Math.max(+a.max_score || 0, +(stats && stats.top) || 0, +(sstats && sstats.top) || 0, +a.score || 0) || 1;
  const cmpRows = [hbar('You', +a.score || 0, cmpMax, 'you', num(a.score, 2))];
  if (stats) cmpRows.push(hbar('Average', +stats.average || 0, cmpMax, 'avg', num(stats.average, 2), 'all students'), hbar('Top score', +stats.top || 0, cmpMax, 'top', num(stats.top, 2), 'all students'));
  if (sstats && sstats.average != null) cmpRows.push(hbar('School average', +sstats.average || 0, cmpMax, 'avg2', num(sstats.average, 2), a.school || ''), hbar('School top', +sstats.top || 0, cmpMax, 'top2', num(sstats.top, 2), a.school || ''));
  const cmpCard = card(h('h2', { text: 'You compared with others' }), h('div', { class: 'pt-hbrs' }, cmpRows), h('p', { class: 'pt-hint', text: 'Marks out of ' + num(a.max_score, 2) + '.' + (R.full ? '' : ' Premium students also see the average and the top score of all students.') }));
  /* ----- time on each question (a column per question; tap one to jump to it) ----- */
  let timeCard = null;
  const jump = { fn: null };
  if (items.length) {
    const n = items.length, mx = Math.max(30, ...items.map(it => +it.time_sec || 0)), cw = (view() || document.body).clientWidth || 700, W0 = Math.max(280, Math.min(n * 14 + 40, cw > 760 ? cw / 2 - 40 : cw - 32)), H0 = 150, L = 34, B0 = 22, bw = (W0 - L - 6) / n;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W0 + ' ' + H0, class: 'pt-tq', role: 'img', 'aria-label': 'Time spent on each question' });
    [0, 0.5, 1].forEach(f => { const y = 8 + (H0 - B0 - 8) * (1 - f); svg.append(svgEl('line', { x1: L, x2: W0 - 4, y1: y, y2: y, class: 'pt-cg' }), svgEl('text', { x: L - 4, y: y + 3.5, class: 'pt-ct-l', 'text-anchor': 'end' }, mmss(mx * f))); });
    const every = [5, 10, 20, 50].find(k => k * bw >= 24) || 50;   /* the chart is drawn at its real size, so its labels stay readable on a phone */
    items.forEach((it, i) => { const v = +it.time_sec || 0, hh = (H0 - B0 - 8) * v / mx, x = L + i * bw + bw * 0.15, s = stOf(it);
      const r = svgEl('rect', { x, y: H0 - B0 - hh, width: Math.max(2, bw * 0.7), height: Math.max(1, hh), rx: 2, class: 'pt-tq-b ' + (ST[s] ? ST[s][1] : 'acc'), tabindex: 0, role: 'button', 'aria-label': 'Question ' + it.pos + ', ' + mmss(v) },
        svgEl('title', {}, 'Q' + it.pos + ' · ' + mmss(v) + (ST[s] ? ' · ' + ST[s][0] : '')));
      r.addEventListener('click', () => jump.fn && jump.fn(it.pos)); r.addEventListener('keydown', e => { if (e.key === 'Enter') jump.fn && jump.fn(it.pos); }); svg.append(r);
      if (n <= 20 && bw >= 13 || i === 0 || (i + 1) % every === 0) svg.append(svgEl('text', { x: x + bw * 0.35, y: H0 - 7, class: 'pt-ct-l', 'text-anchor': 'middle' }, String(it.pos))); });
    timeCard = card(h('h2', { text: 'Time on each question' }), h('div', { class: 'pt-chartwrap' }, svg), keysAt ? h('p', { class: 'pt-hint', text: 'Tap a column to open that question.' }) : legend([{ cls: 'ok', label: 'Correct', v: nC }, { cls: 'bad', label: 'Wrong', v: nW }, { cls: 'mute', label: 'Not answered', v: nS }]));
  }
  /* ----- the question review: filters (only those this test has) and the questions ----- */
  const F = { ch: '', tp: '', cls: '', sec: '', st: '', ty: '', lv: '' };
  const distinct = fn => [...new Set(items.map(fn).filter(Boolean))].sort((x, y) => String(x).localeCompare(String(y), 'en', { numeric: true }));
  const chs = distinct(it => it.chapter).sort((x, y) => (chNums.get(x) || 99999) - (chNums.get(y) || 99999)), clss = distinct(clsOf), secs = distinct(secOf), tys = distinct(kindOf), lvs = distinct(lvOf);
  const cards = items.map(it => {
    const s = stOf(it), isP = (QM.get(it.qid) || {}).s === 'P';
    const el = qCard({ type: kindOf(it), q: it.q, o: it.o, f: it.f, tp: [it.chapter, it.topic].filter(Boolean).join(' · ') }, it.pos - 1, {
      locked: !!keysAt, status: keysAt ? (s === 'skipped' ? 'skipped' : null) : it.status, response: it.response, answer: it.correct_answer, code: keysAt ? null : it.qid,   /* question codes are shown only here, after the test, once the answers are open (a code would lead to the answer in the bank) */
      right: h('span', { class: 'pt-qmeta' }, !keysAt && ST[it.status] ? badge(ST[it.status][0], ST[it.status][1]) : badge(it.response ? 'Answered' : 'Not answered', 'mute'), secOf(it) ? badge('Section ' + secOf(it)) : null, lvOf(it) ? badge(lvOf(it)) : null,
        h('span', { class: 'pt-hint', text: (it.marks == null || keysAt ? '' : (it.marks > 0 ? '+' : '') + num(it.marks, 2) + ' marks · ') + mmss(it.time_sec) })),
      extra: h('div', { class: 'pt-rv-foot' }, h('p', { class: 'pt-yours' }, 'Your answer: ', h('b', { text: it.response || '—' }), ' · Correct answer: ', h('b', { text: keysAt ? 'opens at ' + keysAt : (it.correct_answer || '—') })),
        keysAt ? null : it.qid ? rvTools(it.qid, isP) : null) });
    el.classList.add('pt-rv-q'); el.id = 'rvq' + it.pos;
    return { it, el, s };
  });
  const review = h('div', { class: 'pt-plist pt-rv-list0' }, cards.map(c => c.el));
  const showing = h('p', { class: 'pt-meta', role: 'status' });
  const chipBox = h('div', { class: 'pt-rv-chips' });
  const applyF = () => {
    let n = 0;
    cards.forEach(c => { const it = c.it, ok = (!F.ch || it.chapter === F.ch) && (!F.tp || it.topic === F.tp) && (!F.cls || clsOf(it) === F.cls) && (!F.sec || secOf(it) === F.sec) && (!F.ty || kindOf(it) === F.ty) && (!F.lv || lvOf(it) === F.lv) && (!F.st || c.s === F.st); c.el.hidden = !ok; if (ok) n++; });
    showing.textContent = n === cards.length ? 'Showing all ' + n + ' questions' : 'Showing ' + n + ' of ' + cards.length + ' questions';
    chipBox.textContent = '';
    [['ch', 'Chapter'], ['tp', 'Topic']].forEach(([k, l]) => { if (F[k]) chipBox.append(h('button', { type: 'button', class: 'pt-rv-chip', title: 'Show every question', onclick: () => setF(k, '') }, l + ': ' + F[k] + ' ', h('b', { 'aria-hidden': 'true', text: '✕' }))); });
    selEls.forEach(s => { s.value = F[s.dataset.k] || ''; });
    segEl.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.k || '') === F.st)));
  };
  const setF = (k, v) => { F[k] = v; if (k === 'ch' && chTab.pick) chTab.pick(v); applyF(); };
  const selEls = [];
  const sel = (k, label, all, list, name) => { if (list.length < 2) return null; const s = h('select', { class: 'pt-in', 'aria-label': label, 'data-k': k, onchange: e => setF(k, e.target.value) }, h('option', { value: '', text: all }), list.map(v => h('option', { value: v, text: name ? name(v) : v }))); selEls.push(s); return s; };
  const stCounts = k => cards.filter(c => c.s === k).length;
  const segList = (keysAt ? [['', 'All'], ['answered', 'Answered'], ['skipped', 'Not answered']] : [['', 'All'], ['correct', 'Correct'], ['partial', 'Partly correct'], ['wrong', 'Wrong'], ['skipped', 'Not answered']]).filter(([k]) => !k || stCounts(k));
  const segEl = h('div', { class: 'seg pt-seg pt-rv-seg', role: 'group', 'aria-label': 'Show questions' }, segList.map(([k, tx]) => h('button', { type: 'button', 'data-k': k, 'aria-pressed': String(!k), class: k ? 'st-' + k : '', onclick: () => setF('st', k) }, tx, k ? h('small', { text: ' ' + stCounts(k) }) : h('small', { text: ' ' + cards.length }))));
  const filterRow = h('div', { class: 'pt-frow pt-rvf' }, sel('ch', 'Chapter', 'All chapters', chs, v => chNo(chNums.get(v)) + v), sel('cls', 'Class', 'All classes', clss, v => 'Class ' + v), sel('sec', 'Section', 'All sections', secs, v => 'Section ' + v),
    sel('ty', 'Question type', 'All types', tys), sel('lv', 'Difficulty', 'All levels', lvs, v => LV_NAME[v] || v));
  jump.fn = pos => { const c = cards.find(x => x.it.pos === pos); if (!c) return; if (c.el.hidden) { Object.keys(F).forEach(k => { F[k] = ''; }); if (chTab.pick) chTab.pick(''); applyF(); } c.el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const reviewCard = card(h('div', { class: 'pt-ct' }, h('h2', { text: 'Question-wise review' }), showing), segEl, filterRow.children.length ? filterRow : null, chipBox,
    keysAt ? null : h('p', { class: 'pt-hint', text: 'Under each question: the full explanation, solutions shared by others and comments.' }), review);
  const toReview = () => { if (reviewCard.getBoundingClientRect().top > window.innerHeight * 0.6 || reviewCard.getBoundingClientRect().top < 0) reviewCard.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const chTab = chapterTable(R.topics || [], chNums, name => { F.ch = name; F.tp = ''; applyF(); if (name) toReview(); });
  /* ----- topic-wise (weakest first; tap a topic to see its questions) and section-wise bars ----- */
  const tps = (R.topics || []).filter(x => x.topic).map(x => Object.assign({}, x, { acc: +x.correct + +x.wrong ? 100 * x.correct / (+x.correct + +x.wrong) : null })).sort((x, y) => (x.acc == null) - (y.acc == null) || x.acc - y.acc || y.total - x.total);
  const topicCard = tps.length > 1 ? card(h('div', { class: 'pt-ct' }, h('h2', { text: 'Topic-wise performance' }), h('span', { class: 'pt-meta', text: 'weakest first' })),
    h('div', { class: 'pt-hbrs' }, tps.slice(0, 10).map(x => h('button', { type: 'button', class: 'pt-hbr-btn', title: 'Show the questions of this topic', onclick: () => { F.tp = x.topic; F.ch = ''; if (chTab.pick) chTab.pick(''); applyF(); toReview(); } },
      hbar(x.topic, x.acc || 0, 100, tone(x.acc) || 'mute', pct(x.acc), x.correct + ' of ' + x.total + ' correct' + (x.chapter ? ' · ' + x.chapter : ''))))),
    tps.length > 10 ? h('p', { class: 'pt-hint', text: (tps.length - 10) + ' more topics are in the chapter table above.' }) : null) : null;
  /* "attempt any 5 of 10" (JEE Main 2021 to 2024): the section counts for 5 questions, not 10 */
  const secMax = {};
  if (items.length && !keysAt && +a.max_score && items.reduce((x, it) => x + (+it.max || 0), 0) > +a.max_score + 0.01) {
    try { const info = await fresh(rpc('test_info', { p_code: t.code })); (info.sections || []).forEach(x => { if (+x.mx) { const n = String(x.sec || '').replace(/^section\s+/i, ''), one = items.find(it => secOf(it) === n); if (one) secMax[n] = +x.mx * (+one.max || 0); } }); } catch (e) { if (e === STALE) throw e; }
  }
  const secRows = secs.map(s => { const its = items.filter(it => secOf(it) === s), c = its.filter(it => it.status === 'correct').length, p = its.filter(it => it.status === 'partial').length, w = its.filter(it => it.status === 'wrong').length, k = its.filter(it => it.status === 'skipped').length;
    if (keysAt) return h('div', { class: 'pt-secrow' }, h('b', { text: 'Section ' + s }), stack(0, 0, 0, k, its.length - k), h('span', { class: 'pt-num', text: (its.length - k) + ' of ' + its.length + ' answered' }), h('small', { class: 'pt-hint', text: 'The marks of each section open with the correct answers.' }));
    const mk = its.reduce((x, it) => x + (+it.marks || 0), 0), mx = secMax[s] || its.reduce((x, it) => x + (+it.max || 0), 0);
    return h('div', { class: 'pt-secrow' }, h('b', { text: 'Section ' + s }), stack(c, p, w, k), h('span', { class: 'pt-num', text: num(mk, 2) + (mx ? ' / ' + num(mx, 2) : '') + ' marks' }), h('small', { class: 'pt-hint', text: its.length + ' questions · ' + c + ' correct' + (p ? ', ' + p + ' partly' : '') + ', ' + w + ' wrong, ' + k + ' not answered' })); });
  const secCard = secs.length > 1 ? card(h('h2', { text: 'Section-wise performance' }), h('div', { class: 'pt-secs' }, secRows)) : null;
  show(top,
    keysAt ? h('div', { class: 'pt-note', role: 'note' }, h('b', { text: 'Correct answers open at ' + keysAt + ' (when the full exam time is over). ' }), 'So they cannot be shared while others are still writing the paper. Until then the review only shows which option you ticked. The right and wrong marks, the correct answers (green and red) and the full explanations appear when you open this report again after that time.') : null,
    !R.full ? h('div', { class: 'pt-upsell' }, h('span', { text: 'You see how you did within your school. Premium students also see their rank among all students who took this test.' }), link('#/membership', 'Upgrade to Premium', 'btn pt-gold')) : null,
    hero,
    h('div', { class: 'pt-grid2' }, cmpCard, timeCard),
    card(h('div', { class: 'pt-ct' }, h('h2', { text: 'Chapter-wise performance' }), h('span', { class: 'pt-meta', text: 'tap a chapter to see its questions' })), chTab),
    topicCard || secCard ? h('div', { class: topicCard && secCard ? 'pt-grid2' : '' }, topicCard, secCard) : null,
    reviewCard);
  applyF();
  /* the shared option layout (4 in a row, 2x2 or one per row): once now and again after KaTeX has drawn the maths */
  const optsLayout = () => { const O = window.AvantiOpts; if (!O || typeof O.layout !== 'function') return; review.querySelectorAll('.pt-opts').forEach(box => { try { O.layout(box); } catch (e) { /* the built-in layout stays */ } }); };
  optsLayout(); mathIn(review).then(optsLayout);
}

/* ---------- Taking a test ---------- */
async function pageTake(code) {
  if (EX) return;
  if (!code) { location.hash = '#/tests'; return; }
  show(loading('Opening the test…'));
  const info = await rpc('test_info', { p_code: code });
  if (!info) { show(card(empty('Test not found', 'This test link is not valid. Ask your teacher for the link again.', link('#/tests', 'Available tests', 'btn')))); return; }
  if (info.is_owner && !['self', 'teachers_link'].includes(info.audience)) { show(card(empty('This is your own test', 'Students open this link to take it. You can preview it and see results from My Tests.', link('#/my-tests', 'My Tests', 'btn pri')))); return; }
  if (info.attempt_status === 'submitted') { location.replace('#/report/' + info.attempt_id); return; }
  if (info.school_pending && !info.attempt_id) { show(card(empty(info.title, 'Your school (' + (P().school || 'not chosen') + ') is waiting for approval by the admin. Tests open after it is approved. Edit profile shows the status.', link('#/profile', 'Edit profile', 'btn')))); return; }
  if (!info.for_me && !info.attempt_id && info.blocked) {
    const prem = /Premium/.test(info.blocked) && AU().perm.plan === 'free';
    show(card(empty(info.title, info.blocked, prem ? link('#/membership', '★ Get Premium', 'btn pri') : (P().role === 'student' ? link('#/reports', 'My Reports', 'btn') : link('#/personal', 'My Performance', 'btn'))))); return;
  }
  if (!info.for_me && !info.attempt_id) {
    const me = P(), otherSchool = info.school && String(info.school).toLowerCase() !== String(me.school || '').toLowerCase();
    const who = otherSchool ? 'students of ' + info.school : (info.target_classes || []).map(c => c === 'Dropper' ? 'Droppers' : 'Class ' + c).join(', ') + ' · ' + (info.target_streams || []).join(', ');
    show(card(empty(info.title, 'This test is only for ' + who + '. You are ' + [me.class === 'Dropper' ? 'a Dropper' : 'in Class ' + (me.class || '?'), me.stream].filter(Boolean).join(' · ') + '. Ask your teacher if you think this is wrong.', link('#/tests', 'Available tests', 'btn')))); return;
  }
  if (!info.is_active && !info.attempt_id) { show(card(empty(info.title, 'This test is not open right now. Ask your teacher.', link('#/tests', 'Available tests', 'btn')))); return; }
  const startBtn = h('button', { type: 'button', class: 'btn pri pt-big', text: info.attempt_status === 'in_progress' ? 'Resume test' : 'Start test', onclick: async () => {
    startBtn.disabled = true; startBtn.textContent = 'Starting…';
    /* full screen is asked for at once, while the click still counts (after the network calls the browser may refuse it) */
    const fs = (() => { try { const p = document.documentElement.requestFullscreen(); return p && p.catch ? p.catch(() => {}) : Promise.resolve(); } catch (e) { return Promise.resolve(); } })();
    const unFs = () => { fs.then(() => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }); };
    try {
      const d = await rpc('start_attempt', { p_code: code }); if (d.status === 'submitted') { unFs(); location.replace('#/report/' + d.attempt_id); return; }
      /* nothing with answers or solutions stays readable in this browser while the test runs: the saved copies are removed before the first question shows */
      try { if (window.AvantiContent) await window.AvantiContent.clearCaches(); } catch (e) { /* nothing cached */ }
      await fs;
      runExam(d);
    }
    catch (e) { unFs(); startBtn.disabled = false; startBtn.textContent = 'Start test'; toast(e.message); }
  } });
  show(h('div', { class: 'pt-start' }, card(h('p', { class: 'pt-sub', text: info.audience === 'self' ? 'Your personal test' : 'Test by ' + info.teacher }), h('h1', { text: info.title }),
    h('div', { class: 'pt-stats' }, stat('Questions', info.n_questions), stat('Time', info.duration_min + ' min' + (+info.reading_min ? ' + ' + info.reading_min + ' min reading' : '')), stat('Maximum marks', num(info.max_marks != null ? info.max_marks : info.marks_correct * info.n_questions, 2))),
    schemeTable(info),
    h('h2', { text: 'Instructions' }),
    h('ul', { class: 'pt-feats' }, (info.sections || []).filter(x => +x.mx).map(x => (/^section\b/i.test(x.sec) ? x.sec : 'Section ' + x.sec) + ' has ' + x.n + ' questions: answer any ' + x.mx + ' of them, as in the real exam. After ' + x.mx + ' answers the others are locked; to change your choice, open an answered one and press Clear response.').concat(+info.reading_min ? ['Reading time: the first ' + info.reading_min + ' minutes are only for reading. You can go through all the questions, but you cannot type, tick or select any answer. After that the writing time of ' + info.duration_min + ' minutes (' + num(info.duration_min / 60, 1).replace(/\.0$/, '') + ' hours) starts and you can answer.'] : []).concat(['The timer starts when you press Start. It counts only while this page is open and online: if your internet or power goes it pauses, and when you open the test again it carries on from where it stopped, with your saved answers.', 'Your answers are saved automatically every few seconds. If your internet drops, keep going: they are saved again when it returns.', 'Use "Mark for review" to come back to a question. Marked questions with an answer are still marked.', 'Stay on the test in full screen. Switching to another tab or app, or leaving full screen, gives a warning. At 5 warnings the test is submitted automatically.', 'The test submits by itself when the time is up, and also if it is not finished within twice its time after you start. The correct answers open when the full exam time is over.']).map(x => h('li', { text: x }))),
    h('p', { class: 'pt-hint', text: 'Signed in as ' + (P().full_name || P().email || P().avanti_id) + (P().school ? ' · ' + P().school : '') }),
    startBtn)));
}

let EX = null;
const TYPE_NAME = { MCQ: 'Single correct (MCQ)', MSQ: 'One or more correct', Numerical: 'Numerical value', Matching: 'Matching (single correct)', SUBJ: 'Written question: pick the final answer', WRITTEN: 'Written question (not auto-marked)' };
/* the marking scheme by question type, shown before the test starts */
const secName = q => { const s = String(q.sec || ''); return /^[1-4]$/.test(s) ? (s === '4' ? (q.type === 'Matching' ? 'Section 4 · Matching' : 'Section 4 · Paragraph Based Questions') : SEC_NAME[s]) : /^[A-E]$/.test(s) && SEC_NAME[s] ? SEC_NAME[s] : /^section\b/i.test(s) ? s : 'Section ' + s; };
const SEC_NAME = { 1: 'Section 1 · Single correct (MCQ)', 2: 'Section 2 · One or more correct (MSQ)', 3: 'Section 3 · Numerical value', 4: 'Section 4 · Paragraph Based Questions', A: 'Section A · MCQ and Assertion-Reason', B: 'Section B · Very Short Answer (VSA)', C: 'Section C · Short Answer (SA)', D: 'Section D · Long Answer (LA)', E: 'Section E · Case Study / Source-Based' };
function schemeTable(info) {
  let secs = info.sections || [];
  /* CBSE Sections A to E: one row per section (the MCQ/MSQ answer types of one section are not separate rows), in the order A to E */
  if (secs.some(x => /^[A-E]$/.test(String(x.sec || '')))) { const m = new Map(); secs.forEach(x => { const k = /^[A-E]$/.test(String(x.sec || '')) ? x.sec : x.sec + '|' + x.type; const y = m.get(k); if (y) { y.n += x.n; y.p = y.p || x.p; } else m.set(k, Object.assign({}, x, { sj: 0 })); }); secs = [...m.values()].sort((u, v) => String(u.sec || 'Z').localeCompare(String(v.sec || 'Z'))); }
  const noNeg = secs.every(x => +x.c === 0 || (x.w != null ? !+x.w : !+info.marks_wrong));   /* no negative marking anywhere: the Wrong column is left out */
  if (!secs.length) return h('p', { class: 'pt-hint', text: 'Correct +' + num(info.marks_correct, 2) + ' · wrong −' + num(info.marks_wrong, 2) });
  const row = x => { const unmarked = +x.c === 0;
    return h('tr', {}, h('th', { scope: 'row', text: x.sj ? (/^[1-4]$/.test(String(x.sec || '')) ? 'Section ' + x.sec + ' · ' : '') + 'Subjective (pick the final answer)' : /^[A-E]$/.test(String(x.sec || '')) && SEC_NAME[x.sec] ? SEC_NAME[x.sec] : x.sec === '4' ? (x.type === 'Matching' ? 'Section 4 · Matching' : 'Section 4 · Paragraph Based Questions') : x.sec && SEC_NAME[x.sec] ? SEC_NAME[x.sec] : (x.sec ? 'Section ' + String(x.sec).replace(/^section\s*/i, '') + ' · ' : '') + (/^section 4$/i.test(x.sec) && x.type === 'Numerical' && +x.c < 4 ? 'Paragraph Based Questions' /* JEE Advanced Paper 2 of 2023, 2024, 2026: two paragraphs with two questions each (+3 or +2); Section 4 of 2021 is plain integers (+4) */ : TYPE_NAME[x.type] || x.type) }), h('td', { class: 'pt-num', text: String(x.n) + (+x.mx ? ' (attempt any ' + x.mx + ')' : '') }),
      h('td', { class: 'pt-num', text: unmarked ? 'not marked' : '+' + num(x.c, 2) + (x.p ? ' (partial marks possible)' : /^[B-E]$/.test(String(x.sec || '')) ? ' (a share for each correct step; 0 if a wrong step is ticked)' : '') }),
      noNeg ? null : h('td', { class: 'pt-num', text: unmarked ? '—' : x.w != null ? (+x.w ? '−' + num(x.w, 2) : '0') : (x.type === 'MCQ' || x.type === 'Matching') ? (+info.marks_wrong ? '−' + num(info.marks_wrong, 2) : '0') : '0' })); };
  const unm = secs.filter(x => +x.c === 0).reduce((a, x) => a + x.n, 0);
  return h('div', { class: 'pt-scheme' }, h('h2', { text: 'Marking scheme' }),
    h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Question type', 'Questions', 'Correct'].concat(noNeg ? [] : ['Wrong']).map(t => h('th', { text: t })))), h('tbody', {}, secs.map(row)))),
    unm ? h('p', { class: 'pt-hint', text: unm + ' question' + (unm === 1 ? ' is' : 's are') + ' not auto-marked: there is no answer key to mark them against, or they need a written answer. They are in the test for practice; the answer is shown in the review.' }) : null);
}
/* Back or a link while a test is running: the test page stays (the address is put back) and it counts as a warning */
function guardExam() { return !!(EX && EX.guardLeave && EX.guardLeave()); }
function exitExam() {
  if (!EX) return;
  if (EX.wake) { try { EX.wake.release(); } catch (e) { /* released */ } EX.wake = null; } if (EX.onWake) document.removeEventListener('visibilitychange', EX.onWake);
  clearInterval(EX.tick); clearInterval(EX.auto);
  document.removeEventListener('visibilitychange', EX.onVis); document.removeEventListener('fullscreenchange', EX.onFull); document.removeEventListener('webkitfullscreenchange', EX.onFull);
  window.removeEventListener('beforeunload', EX.onUnload); window.removeEventListener('offline', EX.onOffline); window.removeEventListener('online', EX.onOnline);
  if (EX.onHide) { window.removeEventListener('pagehide', EX.onHide); window.removeEventListener('pageshow', EX.onShow); }   /* else each test taken keeps the last one alive */
  if (EX.warnClose) EX.warnClose();
  EX.root.remove(); document.body.classList.remove('ex-on'); EX = null;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
function runExam(d) {
  exitExam();
  const qs = d.questions, ans = {};
  const msqArr = r => (Array.isArray(r) ? r : String(r == null ? '' : r).split(/[^A-Ha-h]+/)).map(x => String(x).trim().toUpperCase()).filter(x => /^[A-H]$/.test(x));   /* an MSQ answer is always a list of letters: any number of options, all four (or five) included */
  qs.forEach(q => { const a = (d.answers || {})[q.id] || {}; ans[q.id] = { r: a.r == null ? (q.type === 'MSQ' ? [] : '') : q.type === 'MSQ' || (q.alt && q.alt.type === 'MSQ' && a.alt === 'B') ? msqArr(a.r) : a.r, t: +a.t || 0, m: !!a.m, v: !!a.v, alt: q.alt ? (a.alt === 'B' ? 'B' : 'A') : null }; });
  /* answers not yet saved on the server are kept in this browser too (a refresh while offline loses nothing); they are put back when the test is resumed.
     The copy carries the time of its last change (in server time: this page's clock offset is stored with it). It is put back only when it is newer than the
     server's last save (saved_at), so an old copy on a phone that was closed offline never replaces newer answers saved from another device.
     A copy without a time, or a server that does not send saved_at yet, only fills the questions the server has blank. */
  const BK = 'avanti-exam-' + d.attempt_id; let restored = false;
  const skew = d.server_now && isFinite(Date.parse(d.server_now)) ? Date.parse(d.server_now) - Date.now() : 0;
  const blankA = a => (Array.isArray(a.r) ? !a.r.length : String(a.r == null ? '' : a.r).trim() === '');
  try { const b = JSON.parse(localStorage.getItem(BK) || 'null');
    if (b && b.pending && b.ans) {
      const srvAt = d.saved_at ? Date.parse(d.saved_at) : NaN, hasSrv = 'saved_at' in d, cpAt = +b.sat || 0;
      /* 'all': the copy is newer than the server's last save (or the server never saved); 'blank': only the questions the server has empty; 'none': the copy is older */
      const mode = hasSrv && cpAt ? (!d.saved_at || !isFinite(srvAt) || cpAt > srvAt ? 'all' : 'none') : hasSrv && !d.saved_at ? 'all' : 'blank';
      if (mode === 'none') localStorage.removeItem(BK);
      else qs.forEach(q => { const x = b.ans[q.id]; if (!x) return; const a = ans[q.id];
        if (mode === 'blank' && !blankA(a)) return;
        if (x.r != null) a.r = q.type === 'MSQ' || (q.alt && q.alt.type === 'MSQ' && x.alt === 'B') ? msqArr(x.r) : x.r; a.m = !!x.m; a.v = a.v || !!x.v; a.t = Math.max(a.t, +x.t || 0); if (q.alt) a.alt = x.alt === 'B' ? 'B' : 'A'; restored = true; });
    } } catch (e) { /* no copy */ }
  /* the copy's time is the time of the last CHANGE of an answer, mark or choice (not of the last write: the clock writes it every second while unsaved) */
  let keptSig = null, keptAt = 0;
  const keep = pending => { try {
    if (pending) { const p = payload(), sig = JSON.stringify(qs.map(q => [p[q.id].r, p[q.id].m, p[q.id].alt]));
      if (sig !== keptSig) { keptSig = sig; keptAt = Date.now(); }
      localStorage.setItem(BK, JSON.stringify({ pending: true, at: keptAt, sat: keptAt + skew, ans: p })); }
    else { localStorage.removeItem(BK); keptSig = null; } } catch (e) { /* storage full or blocked */ } };
  /* section headings: the numbered names (Section 1 to 4) only when the sections come in that order; a past paper whose sections were in another order shows the question type alone */
  const secNums = qs.map(q => +q.sec).filter(n => n >= 1 && n <= 4), secOrdered = secNums.every((n, i) => !i || n >= secNums[i - 1]);
  const secLabel = q => { const t = secName(q); return secOrdered ? t : t.replace(/^Section [1-4] · /, ''); };
  /* the clock counts the time the page is open and online: the server says how many seconds are left, this page counts down from there, and waits while the power or the internet is gone (then carries on from where it stopped).
     X.tabs is the number of warnings (tab or app switch, leaving full screen); the server submits the test at 5. */
  const X = EX = { d, qs, ans, cur: 0, tabs: d.tab_switches || 0, dirty: false, saving: false, enter: Date.now(), done: false, left: d.remaining_sec != null ? d.remaining_sec : Math.max(0, d.duration_min * 60 - (Date.parse(d.server_now) - Date.parse(d.started_at)) / 1000), sync: Date.now(), lastViol: 0, wasFull: !!document.fullscreenElement };
  if (restored) X.dirty = true;
  const root = X.root = h('div', { class: 'ex', role: 'application', 'aria-label': 'Test: ' + d.title });
  document.body.classList.add('ex-on'); document.body.append(root);
  const timer = h('span', { class: 'ex-timer', role: 'timer', 'aria-live': 'off' });
  const pauseBar = h('div', { class: 'ex-pause', role: 'alert', hidden: navigator.onLine, text: 'No connection. The timer waits while you are offline and carries on from where it stopped when you are back online. Your answers are kept on this page.' });
  const saved = h('span', { class: 'ex-saved', role: 'status' });
  const main = h('main', { class: 'ex-main' }), pal = h('div', { class: 'ex-grid' });
  const side = h('aside', { class: 'ex-side', 'aria-label': 'Question palette' },
    h('div', { class: 'ex-who' }, h('b', { text: P().full_name || P().avanti_id || 'Student' }), h('span', { text: qs.length + ' questions' })), pal,
    h('ul', { class: 'ex-legend' }, [['ans', 'Answered'], ['na', 'Not answered'], ['nv', 'Not visited'], ['mk', 'Marked for review'], ['am', 'Answered and marked']].map(([k, t]) => h('li', {}, h('i', { class: 'ex-p ' + k }), t))),
    h('button', { type: 'button', class: 'btn pri ex-submit ex-submit2', text: 'Submit test', onclick: () => askSubmit() }));
  const palBtn = h('button', { type: 'button', class: 'btn ex-palbtn', text: 'Questions', 'aria-expanded': 'false', onclick: e => { const o = root.classList.toggle('pal-open'); e.target.setAttribute('aria-expanded', String(o)); } });
  root.addEventListener('click', e => { if (root.classList.contains('pal-open') && !e.target.closest('.ex-palbtn')) { root.classList.remove('pal-open'); palBtn.setAttribute('aria-expanded', 'false'); } });   /* the question palette closes on a click anywhere */
  root.append(h('header', { class: 'ex-top' }, h('strong', { class: 'ex-title', text: d.title }), saved,
    h('div', { class: 'ex-ctl' }, timer, palBtn, h('button', { type: 'button', class: 'btn pri ex-submit', text: 'Submit', onclick: () => askSubmit() }))), pauseBar, h('div', { class: 'ex-body' }, main, side));

  const filled = a => (Array.isArray(a.r) ? a.r.length > 0 : String(a.r).trim() !== '');
  const stateOf = a => (a.m ? (filled(a) ? 'am' : 'mk') : filled(a) ? 'ans' : a.v ? 'na' : 'nv');
  /* a section with a choice ("attempt any 5 of the 10 questions", JEE Main 2021 to 2024): after mx answers the other questions of the section are locked until one answer is cleared */
  const inSecOf = q => qs.filter(z => z.sec === q.sec), doneIn = q => inSecOf(q).filter(z => filled(ans[z.id])).length;
  const locked = q => +q.mx > 0 && !filled(ans[q.id]) && doneIn(q) >= +q.mx;
  function track() { const now = Date.now(), q = qs[X.cur]; if (q) ans[q.id].t += Math.round((now - X.enter) / 1000); X.enter = now; }
  function payload() { const o = {}; qs.forEach(q => { const a = ans[q.id]; o[q.id] = { r: a.r, t: a.t, m: a.m, v: a.v, alt: a.alt || null }; }); return o; }
  function setPaused(on) {   /* no internet: the countdown waits; back online: it carries on from where it stopped */
    if (on && !X.pauseAt) X.pauseAt = Date.now();
    if (!on && X.pauseAt) { X.sync += Date.now() - X.pauseAt; X.pauseAt = 0; }
    pauseBar.hidden = !on;
  }
  async function save(force) {
    if (X.saving) { if (force) X.again = true; return; }   /* a forced save (a warning) waits for the one in flight, then goes */
    if (X.done || (!X.dirty && !force)) return;
    X.saving = true; track(); X.dirty = false; saved.textContent = 'Saving…'; saved.className = 'ex-saved';
    try {
      const r = await rpc('save_attempt', { p_attempt: d.attempt_id, p_answers: payload(), p_tab_switches: X.tabs });
      if (r && r.status === 'submitted') { X.saving = false; closed(r.reason === 'violations' ? 'The test was submitted after 5 warnings.' : 'This test is already submitted.'); return; }
      if (r && r.status === 'time_up') { X.saving = false; finish(true); return; }
      if (r && r.remaining_sec != null) { X.left = r.remaining_sec; X.sync = Date.now(); X.pauseAt = 0; }
      if (!X.dirty) keep(false);
      pauseBar.hidden = true; saved.textContent = 'Saved ' + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    }
    catch (e) { X.dirty = true; const out = /signed out on this device/i.test(e.message || ''); if (out && AU().checkSession) AU().checkSession(); saved.textContent = out ? 'Not saved: signed out here' : 'Not saved yet. Retrying…'; saved.className = 'ex-saved bad'; setPaused(true); }
    X.saving = false;
    if (X.again && !X.done) { X.again = false; return save(true); }
  }
  function drawPal() {
    pal.textContent = '';
    qs.forEach((q, i) => { if (q.sec && (i === 0 || qs[i - 1].sec !== q.sec)) pal.append(h('div', { class: 'ex-psec', text: secLabel(q) + (+q.mx ? ' \u00b7 any ' + q.mx + ' (' + doneIn(q) + ' answered)' : '') })); pal.append(h('button', { type: 'button', class: 'ex-p ' + stateOf(ans[q.id]) + (i === X.cur ? ' cur' : ''), text: i + 1, 'aria-label': 'Question ' + (i + 1) + ': ' + { ans: 'answered', na: 'not answered', nv: 'not visited', mk: 'marked for review', am: 'answered and marked' }[stateOf(ans[q.id])], onclick: () => go(i) })); });
  }
  function go(i) { track(); X.cur = Math.max(0, Math.min(qs.length - 1, i)); root.classList.remove('pal-open'); draw(); save(); }
  function draw() {
    const q0 = qs[X.cur], a = ans[q0.id]; a.v = true;
    const q = q0.alt && a.alt === 'B' ? Object.assign({}, q0, q0.alt) : q0;   /* a question with an OR choice shows the half the student picked */
    main.textContent = '';
    /* one half of the question (a question with an OR choice has two halves, both shown; answering in one half chooses it) */
    const buildInput = (q, which) => {
      const mine = !which || a.alt === which, cur = mine ? a.r : (q.type === 'MSQ' ? [] : ''), claim = () => { if (which && a.alt !== which) { a.alt = which; a.r = q.type === 'MSQ' ? [] : ''; a.ex = false; return true; } return false; };
    let input;
    if (q.type === 'Numerical') {
      input = h('div', { class: 'ex-num' }, h('label', { for: 'exNum', text: 'Your answer (a number)' }),
        h('input', { id: 'exNum', type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'pt-in', value: cur || '', maxlength: 20, oninput: e => { let v = e.target.value.replace(/[^0-9.\-]/g, ''); v = (v[0] === '-' ? '-' : '') + v.replace(/-/g, ''); const dt = v.indexOf('.'); if (dt >= 0) v = v.slice(0, dt + 1) + v.slice(dt + 1).replace(/\./g, '');   /* one minus (at the start) and one point */
          if (v !== e.target.value) e.target.value = v; claim(); a.r = /^-?\.?$/.test(v) ? '' : v.replace(/^(-?)\./, '$10.').replace(/\.$/, ''); X.dirty = true; drawPal(); } }));
    } else if (q.type === 'WRITTEN') {
      input = h('p', { class: 'pt-note', text: 'Solve this on paper. It is not auto-marked: compare with the answer and solution in the review after you submit.' });
    } else if (q.type === 'SUBJ') {
      /* board-paper written question (Sections B to E): solve on paper, then open the 8 final answers and pick the matching one */
      const open = !!a.ex && mine;
      input = h('div', { class: 'ex-subj' }, h('p', { class: 'pt-hint', text: 'Solve this on paper. Then expand the options and choose your final answer.' }),
        h('button', { type: 'button', class: 'btn ex-expand', 'aria-expanded': String(open), text: open ? 'Hide options' : 'Expand Options', onclick: () => { claim(); a.ex = !open; draw(); } }),
        h('div', { class: 'ex-opts', role: 'radiogroup', 'aria-label': 'Final answer', hidden: !open }, (q.o || []).slice(0, 8).map((t, k) => {
          const L = LETTERS[k], on = cur === L;
          return h('label', { class: 'ex-opt' + (on ? ' on' : '') }, h('input', { type: 'radio', name: 'exo' + (which || ''), value: L, checked: on, onchange: () => { const sw = claim(); a.r = L; X.dirty = true; if (sw) { draw(); return; } main.querySelectorAll('.ex-opt').forEach(l => l.classList.toggle('on', l.querySelector('input').checked)); drawPal(); } }), h('b', { text: L }), h('span', { html: qText(t) }));
        })));
    } else {
      const multi = q.type === 'MSQ';
      input = h('div', { class: 'ex-opts ' + optCls(q.o), role: multi ? 'group' : 'radiogroup', 'aria-label': 'Options' }, (q.o || []).map((t, k) => {
        const L = LETTERS[k], on = multi ? msqArr(cur).includes(L) : cur === L;
        return h('label', { class: 'ex-opt' + (on ? ' on' : '') },
          h('input', { type: multi ? 'checkbox' : 'radio', name: 'exo' + (which || ''), value: L, checked: on, onchange: e => {
            const sw = claim();
            if (multi) { const s = new Set(msqArr(a.r)); if (e.target.checked) s.add(L); else s.delete(L); a.r = [...s].sort(); } else a.r = L;   /* no limit: every option can be ticked */
            X.dirty = true; if (sw) { draw(); return; } main.querySelectorAll('.ex-opt').forEach(l => l.classList.toggle('on', l.querySelector('input').checked)); drawPal();
          } }), h('b', { text: L }), h('span', { html: qText(t) }));
      }));
    }
      if (window.AvantiOpts && input.classList && input.classList.contains('ex-opts')) { const el = input; requestAnimationFrame(() => { try { window.AvantiOpts.layout(el); } catch (e) { /* the built-in layout stays */ } }); }   /* the shared option layout (4 in a row, 2x2 or one per row) */
      return input;
    };
    /* owner's order (27 Dec 2026): above a question only the section name, then "Question n of N" with its clock right beside it; no "Question k of n in this section", no type badge, no marks (they are in the instructions).
       Two things a student cannot know otherwise stay: "attempt any 5" of a section, and that more than one option may be correct (when the section name does not say it) */
    const secT = q0.sec ? secLabel(q0) : '';
    if (secT) main.append(h('div', { class: 'ex-sech', role: 'heading', 'aria-level': '2' }, h('b', { text: secT }), +q0.mx ? h('span', { text: 'Attempt any ' + q0.mx }) : ''));
    main.append(h('div', { class: 'ex-qh' }, h('strong', { text: 'Question ' + (X.cur + 1) + ' of ' + qs.length }),
      X.qtEl = h('span', { class: 'ex-qtime', title: 'Time spent on this question', 'aria-label': 'Time on this question' }),
      q.type === 'MSQ' && !/one or more/i.test(secT) ? badge('One or more correct') : '', q0.mpp ? h('span', { class: 'pt-hint', text: 'Step marks: tick every correct step, a wrong tick gives 0' }) : ''),
      locked(q0) ? h('p', { class: 'pt-note ex-lock', role: 'status', text: 'You have already answered ' + q0.mx + ' questions of this section, and only ' + q0.mx + ' are allowed. To answer this one, open an answered question of this section and press Clear response.' }) : '',
      ...(q0.alt ? [h('div', { class: 'ex-half' }, h('b', { class: 'ex-halfl', text: 'Question (A)' }), h('div', { class: 'ex-q', html: qText(q0.q, true) }), figure(q0.f) || '', buildInput(q0, 'A')),
        h('div', { class: 'ex-or', role: 'separator' }, h('b', { text: 'OR' }), h('span', { text: 'Answer only one of the two. Answering one clears the other.' })),
        h('div', { class: 'ex-half' }, h('b', { class: 'ex-halfl', text: 'Question (B)' }), h('div', { class: 'ex-q', html: qText(q0.alt.q, true) }), figure(q0.alt.f) || '', buildInput(Object.assign({}, q0, q0.alt), 'B'))]
        : [h('div', { class: 'ex-q', html: qText(q.q, true) }), figure(q.f) || '', buildInput(q, null)]),
      h('div', { class: 'ex-nav' },
        h('button', { type: 'button', class: 'btn', text: '‹ Previous', disabled: X.cur === 0, onclick: () => go(X.cur - 1) }),
        h('button', { type: 'button', class: 'btn', text: 'Clear response', onclick: () => { a.r = q.type === 'MSQ' ? [] : ''; X.dirty = true; draw(); } }),
        h('button', { type: 'button', class: 'btn ex-mk', text: a.m ? 'Unmark review' : 'Mark for review & next', onclick: () => { a.m = !a.m; X.dirty = true; if (a.m && X.cur < qs.length - 1) go(X.cur + 1); else { draw(); save(); } } }),
        h('button', { type: 'button', class: 'btn pri', text: X.cur < qs.length - 1 ? 'Save & next ›' : 'Save', onclick: () => { X.dirty = true; if (X.cur < qs.length - 1) go(X.cur + 1); else { save(true); toast('Saved. Press Submit when you are done.'); } } })));
    drawPal(); mathIn(main).then(() => { if (window.AvantiOpts && main.isConnected) main.querySelectorAll('.ex-opts').forEach(el => { try { window.AvantiOpts.layout(el); } catch (e) { /* the built-in layout stays */ } }); }); tickQ();   /* measured again once the maths is drawn */
    if (locked(q0)) main.querySelectorAll('input, .ex-expand').forEach(el => { el.disabled = true; });
    if (reading()) main.querySelectorAll('input, .ex-expand, .ex-mk, .ex-nav .btn:not(.pri):not(:first-child)').forEach(el => { el.disabled = true; });   /* reading time: look, but no answering */
  }
  /* reading time (CBSE: the first minutes of the test are only for reading, nothing can be answered); the writing time follows */
  const readSec = +d.reading_sec || 0, writeSec = d.duration_min * 60;
  const reading = () => readSec > 0 && !X.done && (X.left - ((X.pauseAt || Date.now()) - X.sync) / 1000) > writeSec;
  X.rd = reading();
  const readBar = h('div', { class: 'ex-pause ex-read', role: 'status', hidden: !X.rd }, h('span', { text: 'Reading time: go through all the questions. You cannot type, tick or select any answer yet. The writing time starts when this time is over.' }), h('button', { type: 'button', class: 'btn ex-skip', text: 'Skip reading time and start writing', onclick: () => modal('Start writing now?', h('p', { text: 'The reading time ends and the ' + d.duration_min + ' minute writing time starts at once. You cannot go back to reading time.' }), [{ text: 'Keep reading', onclick: () => {} }, { text: 'Start writing', pri: true, onclick: skipRead }]) }));
  pauseBar.after(readBar);
  async function skipRead() {
    try { const r = await rpc('skip_reading', { p_attempt: d.attempt_id }); if (r && r.remaining_sec != null) { X.left = r.remaining_sec; X.sync = Date.now(); X.pauseAt = 0; tickTimer(); } }
    catch (e) { toast('Could not skip the reading time: ' + e.message); }
  }
  function tickQ() {
    const q = qs[X.cur]; if (!q || !X.qtEl) return;
    const s2 = Math.floor(ans[q.id].t + (Date.now() - X.enter) / 1000);
    X.qtEl.textContent = '\u23f1 ' + Math.floor(s2 / 60) + ':' + String(s2 % 60).padStart(2, '0');
  }
  /* no connection: the timer waits; answers are saved again when the internet is back */
  X.onOffline = () => setPaused(true); X.onOnline = () => { X.dirty = true; save(true); };   /* the timer carries on once a save has gone through */
  window.addEventListener('offline', X.onOffline); window.addEventListener('online', X.onOnline);
  /* the server has already submitted the test (5 warnings, or submitted elsewhere): straight to the report */
  function closed(why) {
    if (X.done) return; X.done = true; clearInterval(X.tick); clearInterval(X.auto); keep(false);
    exitExam(); location.replace('#/report/' + d.attempt_id); toast(why);
  }
  function tickTimer() {
    tickQ(); if (X.dirty && !X.done) keep(true);
    const left = (X.left - ((X.pauseAt || Date.now()) - X.sync) / 1000) * 1000;
    if (left <= 0) {
      timer.textContent = '0:00';
      if (Date.now() - X.sync > 5000) { if (!X.verifying) { X.verifying = true; X.dirty = true; save(true).finally(() => { X.verifying = false; }); } return; }   /* ask the server first: it counts only the time the page was open */
      finish(true); return;
    }
    const rd = readSec > 0 && left / 1000 > writeSec;
    if (rd !== X.rd) { X.rd = rd; readBar.hidden = !rd; if (!rd) { toast('Reading time is over. The writing time has started: you can answer now.'); draw(); } }
    const s = Math.max(0, Math.ceil(left / 1000) - (rd ? writeSec : 0)), hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
    timer.textContent = (rd ? 'Reading ' : '') + (hh ? hh + ':' + String(mm).padStart(2, '0') : mm) + ':' + String(ss).padStart(2, '0');
    timer.classList.toggle('low', !rd && s <= 300);
    if (s === 300 && !rd) toast('5 minutes left');
  }
  function askSubmit() {
    if (X.rd) { toast('You can submit after the reading time is over.'); return; }
    track();
    const c = { ans: 0, na: 0, nv: 0, mk: 0, am: 0 }; qs.forEach(q => c[stateOf(ans[q.id])]++);
    modal('Submit the test?', h('div', {}, h('ul', { class: 'pt-feats' }, h('li', { text: 'Answered: ' + (c.ans + c.am) }), h('li', { text: 'Not answered: ' + (c.na + c.nv) }), h('li', { text: 'Marked for review: ' + (c.mk + c.am) })),
      h('p', { class: 'pt-hint', text: 'You cannot change your answers after submitting.' })), [{ text: 'Back to test', onclick: () => {} }, { text: 'Submit', pri: true, onclick: () => { finish(false); } }]);
  }
  async function finish(timeUp, why) {
    if (X.done) return; X.done = true; track();
    clearInterval(X.tick); clearInterval(X.auto); if (X.warnClose) X.warnClose();
    document.querySelectorAll('.pt-modal-back').forEach(m => m.remove());   /* a "Submit the test?" or reading-time box left open */
    main.textContent = ''; main.append(loading(why === 'violations' ? '5 warnings: the test is being submitted automatically…' : timeUp ? 'Time is up. Submitting your answers…' : 'Submitting your answers…'));
    for (let i = 0; i < 5; i++) {
      try { keep(true); const r = await rpc('submit_attempt', { p_attempt: d.attempt_id, p_answers: payload(), p_tab_switches: X.tabs }); keep(false); exitExam(); location.replace('#/report/' + ((r && r.attempt_id) || d.attempt_id)); toast(why === 'violations' || (r && r.reason === 'violations') ? 'The test was submitted automatically after 5 warnings. Here is your report.' : 'Submitted. Here is your report.'); return; }
      catch (e) { main.textContent = ''; main.append(errorBox('Could not submit yet. Your answers are safe. Trying again by itself… (' + e.message + ')')); await new Promise(r => setTimeout(r, 2000 + i * 1500 + Math.random() * 2000)); }   /* longer each time and at random, so a whole class does not try again at the same moment */
    }
    main.textContent = ''; X.submitFailed = true; main.append(errorBox('The test could not be submitted yet. Your answers are kept on this page: do not close or refresh it. Check your internet and press Try again.', () => { X.done = false; X.submitFailed = false; finish(timeUp, why); }));
  }
  /* Warnings: switching to another tab or app, or leaving full screen. One action counts once (a tab switch often also leaves full screen).
     Each warning is saved at once; the 5th submits the test. */
  const MAX_WARN = 5;
  function violation(what) {
    if (X.done) return;
    const now = Date.now(); if (now - X.lastViol < 2500) return; X.lastViol = now;
    X.tabs++; X.dirty = true;
    if (X.tabs >= MAX_WARN) { finish(false, 'violations'); return; }
    save(true);
    if (X.warnClose) X.warnClose();
    X.warnClose = modal('Warning ' + X.tabs + ' of ' + MAX_WARN, h('div', {}, h('p', {}, h('b', { text: 'Warning ' + X.tabs + ' of ' + MAX_WARN + ': ' }), what + '. '),
      h('p', { text: 'At ' + MAX_WARN + ' warnings the test is submitted automatically. The timer keeps running.' })),
      [{ text: 'Back to the test', pri: true, onclick: () => { X.warnClose = null; if (!document.fullscreenElement && X.wasFull) { try { const p = document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* not supported */ } } } }]);
  }
  X.onVis = () => { if (!X.done && !X.leaving && document.visibilityState === 'hidden') violation('You left the test to open another tab or app'); };
  X.onHide = () => { X.leaving = true; }; X.onShow = () => { X.leaving = false; }; window.addEventListener('pagehide', X.onHide); window.addEventListener('pageshow', X.onShow);   /* back from the browser's page cache: tab switches count again */   /* a refresh or closing the page (pagehide comes before the hidden event) is not a tab switch */
  X.onFull = () => {
    if (X.done) return;
    if (document.fullscreenElement || document.webkitFullscreenElement) { X.wasFull = true; return; }
    if (X.wasFull) violation('You left full screen');
  };
  X.onUnload = e => { if (!X.done || X.submitFailed) { e.preventDefault(); e.returnValue = ''; } };
  X.hash = location.hash;
  X.guardLeave = () => { if (X.done) return false; try { history.replaceState(history.state, '', X.hash); } catch (e) { return false; } violation('You tried to leave the test page'); return true; };
  /* keep the screen on during the test (a phone's auto-lock would otherwise count as leaving the test) */
  const wake = () => { if (X.done || EX !== X || !navigator.wakeLock || document.visibilityState !== 'visible') return; navigator.wakeLock.request('screen').then(l => { if (EX === X) X.wake = l; else l.release(); }, () => {}); };
  X.onWake = () => { if (document.visibilityState === 'visible') { wake(); if (!X.done) { X.dirty = true; save(true); } } };   /* back on the page: the clock is synced with the server at once */
  document.addEventListener('visibilitychange', X.onWake); wake();
  document.addEventListener('visibilitychange', X.onVis);
  document.addEventListener('fullscreenchange', X.onFull); document.addEventListener('webkitfullscreenchange', X.onFull);
  window.addEventListener('beforeunload', X.onUnload);
  X.tick = setInterval(tickTimer, 1000); X.auto = setInterval(() => save(true), 25000);   /* every save is also a heartbeat for the server's clock */
  tickTimer(); draw();
}

/* ---------- Teachers: students of their school ---------- */
/* Students sign in with Google (the email below). Only students the admin ticks as "Avanti student" sign in with
   Avanti ID + date of birth instead (the server enforces this). */
const COLS = ['student_id', 'email', 'dob', 'full_name', 'class', 'stream', 'category', 'gender', 'session'];
const COL_LBL = { student_id: 'Student ID', email: 'Google email', dob: 'Date of birth', full_name: 'Full name', class: 'Class', stream: 'Stream', category: 'Category', gender: 'Gender', session: 'Session' };
const pickFrom = (list, v) => { const t = String(v == null ? '' : v).trim(); return list.find(x => x.toLowerCase() === t.toLowerCase()) || t; };
function studentForm(o) {
  o = o || {}; const v = o.values || {}, edit = !!o.edit;
  const sel = (id, list, val) => { const x = h('select', { id, class: 'pt-in' }, h('option', { value: '', text: 'Choose…' }), list.map(z => h('option', { value: z, text: z }))); x.value = val || ''; return x; };
  const avTick = o.avantiTick ? h('input', { type: 'checkbox', id: 'sfAvanti', checked: !!o.avanti }) : null;
  const isAv = () => (avTick ? avTick.checked : !!(v.avanti || o.avanti));
  const F = {
    student_id: h('input', { id: 'sfId', class: 'pt-in', type: 'text', maxlength: 40, value: v.student_id || '', placeholder: 'Avanti ID', disabled: edit, autocomplete: 'off' }),
    email: h('input', { id: 'sfMail', class: 'pt-in', type: 'email', maxlength: 200, value: v.email || '', placeholder: 'student@gmail.com', autocomplete: 'off' }),
    dob: h('input', { id: 'sfDob', class: 'pt-in', type: 'date', max: new Date().toISOString().slice(0, 10), value: v.dob || '' }),
    full_name: h('input', { id: 'sfName', class: 'pt-in', type: 'text', maxlength: 120, value: v.full_name || '' }),
    class: sel('sfClass', CLASSES, v.class), stream: sel('sfStream', STREAMS, v.stream),
    category: sel('sfCat', CATEGORIES, v.category), gender: sel('sfGender', GENDERS, v.gender),
    session: sel('sfSession', SESSIONS, v.session || '')
  };
  const req = k => k !== 'session' && !(edit && (k === 'dob' || k === 'email' || k === 'student_id')) && !(k === 'email' && isAv()) && !((k === 'dob' || k === 'student_id') && !isAv());
  const showId = () => edit ? !!v.student_id : isAv();
  const fld = (k, hint) => h('label', { class: 'pt-fld', for: F[k].id }, h('span', {}, COL_LBL[k], k === 'session' ? null : h('b', { class: 'pt-req', text: ' *', hidden: !req(k) })), F[k], hint ? h('small', { text: hint }) : null);
  let idFld = null, idNote = null;
  const node = h('div', { class: 'pt-form' },
    avTick ? h('label', { class: 'pt-fld pt-check', for: 'sfAvanti' }, h('span', {}, avTick, ' Avanti student'), h('small', { text: 'Ticked: signs in with Avanti ID + date of birth (Premium included). Not ticked: signs in with Google using the email below.' })) : null,
    o.hideId ? null : h('div', { class: 'pt-row2' }, idFld = fld('student_id', edit ? 'The ID cannot be changed.' : 'The Avanti student signs in with this ID.'),
      fld('email', isAv() ? 'Optional for Avanti students.' : 'The student signs in with this Google account.')),
    o.hideId || edit ? null : idNote = h('p', { class: 'pt-hint', text: 'The Student ID is made automatically (St + date and time) and shown after saving.' }),
    o.hideId ? null : fld('dob', isAv() ? (edit && !v.dob ? 'Only the admin sees this. It is the Avanti student\'s sign-in password.' : 'Used as the password with the Avanti ID.') : 'Optional (students who are not Avanti students sign in with Google).'),
    fld('full_name'), h('div', { class: 'pt-row2' }, fld('class'), fld('stream')), h('div', { class: 'pt-row2' }, fld('category'), fld('gender')), fld('session', 'Filled from the class: Class 11 → ' + sessionFor('11') + ', Class 12 / Dropper → ' + sessionFor('12') + '.'));
  F.class.addEventListener('change', () => { if (F.class.value) F.session.value = sessionFor(F.class.value); });
  const paintId = () => { if (idFld) idFld.hidden = !showId(); if (idNote) idNote.hidden = isAv(); };
  paintId();
  node.values = () => { const r = {}; COLS.forEach(k => { r[k] = (F[k].value || '').trim(); }); if (!edit && !isAv()) r.student_id = ''; return r; };
  node.missing = () => COLS.filter(k => req(k) && !(o.hideId && (k === 'student_id' || k === 'dob' || k === 'email')) && !node.values()[k]).map(k => COL_LBL[k]);
  node.avanti = () => isAv();
  if (avTick) avTick.addEventListener('change', () => { paintId(); node.querySelectorAll('.pt-fld').forEach(l => { const k = Object.keys(F).find(x => l.contains(F[x])); if (!k) return; const b = l.querySelector('.pt-req'); if (b) b.hidden = !req(k); }); });
  return node;
}
const STUDENT_PLANS = [['free', 'Free student'], ['premium', 'Premium student (2 years for Class 11, 1 year for Class 12 / Dropper, from today)']];   /* "Avanti student" is the tick in the form */
const planSel = (id, val) => { const x = h('select', { id, class: 'pt-in', 'aria-label': 'Student plan' }, STUDENT_PLANS.map(([k, t]) => h('option', { value: k, text: t }))); x.value = val || 'free'; return x; };
async function addStudentFlow(after, defSchool) {
  const admin = can('isAdmin');
  const f = studentForm({ avantiTick: admin }); const msg = h('p', { class: 'pt-msg', role: 'status' });   /* the admin chooses the school; a teacher always adds to their own school */
  const sch = admin ? schoolSelect('addStuSchool', defSchool || '', 'Choose a school', true) : null, plan = admin ? planSel('addStuPlan', 'free') : null;
  modal('Add a student', h('div', {}, h('p', { class: 'pt-hint', text: (admin ? 'Choose the school below. ' : 'Adds the student to ' + (P().school || 'your school') + '. ') + 'They sign in with Google using the email you type' + (admin ? ' (Avanti students: Avanti ID + date of birth).' : '.') }),
      admin ? h('div', { class: 'pt-fld' }, h('span', {}, 'School', h('b', { class: 'pt-req', text: ' *' })), sch, h('small', { text: 'Not in the list? Choose "Other" and type it.' })) : null,
      admin ? h('label', { class: 'pt-fld', for: 'addStuPlan' }, h('span', { text: 'Plan' }), plan, h('small', { text: 'Premium lasts 2 years for Class 11 and 1 year for Class 12 / Dropper, counted from today. Students added by any other teacher are always Free.' })) : null, f, msg),
    [{ text: 'Cancel', onclick: () => {} }, { text: 'Add student', pri: true, onclick: close => {
      const miss = f.missing(); if (admin && !sch.value()) miss.unshift('School'); if (miss.length) { msg.textContent = 'Please fill in: ' + miss.join(', '); msg.className = 'pt-msg bad'; return false; }
      msg.textContent = 'Saving…'; msg.className = 'pt-msg';
      rpc('teacher_add_student', { p: Object.assign(f.values(), admin ? { school: sch.value(), plan: f.avanti() ? 'avanti' : plan.value } : {}) }).then(r => { close(); toast('Added ' + f.values().full_name + ' (ID ' + r.student_id + ')'); if (after) after(); })
        .catch(e => { msg.textContent = e.message; msg.className = 'pt-msg bad'; });
      return false;
    } }]);
}
/* Free teachers: Students/Teachers is part of the Premium teacher plan (an upgrade page, never a redirect) */
function premiumTeacherPage() {
  show(head('Students/Teachers', ''), card(h('div', { class: 'pt-state' }, h('p', { class: 'pt-st-t', text: 'Students/Teachers is part of the Premium teacher plan' }),
      h('p', { text: 'See every student of your school by class, stream and session, with sign-in status, tests taken, average score and last test, and open any student\u2019s test history.' }),
      h('p', { class: 'pt-hint', text: 'Students register by themselves and choose their school; you see them here once your school is approved.' }),
      h('div', { class: 'pt-actions' }, link('#/membership', '\u2605 Upgrade to Premium', 'btn pt-gold'), link('#/my-tests', 'School Tests & Results', 'btn')))));
}
function pageAddStudent() {
  /* only the admin adds students (the server refuses everyone else): students register by themselves and choose their school */
  if (!can('isAdmin')) {
    if (P().role === 'teacher' && !can('manageStudents')) return premiumTeacherPage();
    return show(head('Add a student', ''), card(empty('Students register by themselves', 'Students sign in with Google (Avanti students with their Avanti ID) and choose their school. Only the admin adds students. ' + (can('manageStudents') ? 'You see them in Students/Teachers once your school is approved.' : ''),
      can('manageStudents') ? link('#/students', 'Students/Teachers', 'btn pri') : link('#/help', 'Help & Support', 'btn'))));
  }
  if (can('manageStudents')) { location.replace('#/students'); return; }
  let f = studentForm(); const holder = h('div', {}, f), msg = h('p', { class: 'pt-msg', role: 'status' }), done = h('div', { class: 'pt-plist' });
  const btn = h('button', { type: 'button', class: 'btn pri pt-big', text: 'Add student', onclick: async () => {
    const miss = f.missing(); if (miss.length) { msg.textContent = 'Please fill in: ' + miss.join(', '); msg.className = 'pt-msg bad'; return; }
    btn.disabled = true; msg.textContent = 'Saving…'; msg.className = 'pt-msg';
    try {
      const v = f.values(), r = await rpc('teacher_add_student', { p: v });
      msg.textContent = 'Added. ' + v.full_name + ' can now sign in with Google using ' + v.email + '.'; msg.className = 'pt-msg ok';
      done.prepend(h('div', { class: 'pt-si' }, h('b', { text: '✓' }), h('span', { class: 'pt-si-t', text: v.full_name + ' · ' + r.student_id }), h('span', { class: 'pt-hint', text: 'Class ' + v.class + ' · ' + v.stream + ' · ' + (v.session || sessionFor(v.class)) })));
      f = studentForm(); holder.textContent = ''; holder.append(f);
    } catch (e) { msg.textContent = e.message; msg.className = 'pt-msg bad'; }
    btn.disabled = false;
  } });
  show(head('Add a student', 'Students of ' + (P().school || 'your school') + ' sign in with Google using the email you add here.'),
    h('div', { class: 'pt-grid2' }, card(h('h2', { text: 'Student details' }), holder, h('div', { class: 'pt-actions' }, btn), msg),
      h('div', { class: 'pt-col' }, card(h('h2', { text: 'Added just now' }), done, h('p', { class: 'pt-hint', text: 'Students you add here appear in this list until you leave the page.' })),
        card(h('h2', { text: 'Premium for teachers' }), h('ul', { class: 'pt-feats' }, ['See every student of your school by class and batch, with their test performance', 'Upload a whole class at once from Excel or CSV', 'Edit any student\'s details'].map(x => h('li', { text: x }))), link('#/membership', 'Upgrade to Premium', 'btn pt-gold')))));
}

let XLSX_P = null;
function loadXlsx() { if (!XLSX_P) XLSX_P = new Promise((res, rej) => { if (window.XLSX) return res(); const sc = document.createElement('script'); sc.src = 'vendor/xlsx-0.18.5.full.min.js'; sc.onload = res; sc.onerror = () => { XLSX_P = null; rej(new Error('Could not load the Excel reader. Check your internet connection.')); }; document.head.append(sc); }); return XLSX_P; }
const TEMPLATE_BASE = [COLS, ['', 'priya.sharma@gmail.com', '2008-05-14', 'Priya Sharma', '11', 'JEE', 'OBC-NCL', 'Female', sessionFor('11')], ['', 'rohan.k@gmail.com', '', 'Rohan Kumar', '12', 'NEET', 'General', 'Male', sessionFor('12')]];
const TEMPLATE_SCHOOL = 'JNV South Canara';
function templateRows() {
  if (!can('isAdmin')) return TEMPLATE_BASE;
  return TEMPLATE_BASE.map((r, i) => r.concat(i === 0 ? ['school', 'plan'] : [TEMPLATE_SCHOOL, i === 1 ? 'free' : 'premium']))
    .concat([['2401234567', '', '2008-03-04', 'Asha Verma', '11', 'JEE', 'SC', 'Female', sessionFor('11'), TEMPLATE_SCHOOL, 'avanti']]);
}
async function downloadTemplate(kind) {
  const TEMPLATE = templateRows(), HCOLS = TEMPLATE[0];
  if (kind === 'csv') { saveCsv('students_template.csv', TEMPLATE); return; }
  try {
    await loadXlsx();
    const ws = window.XLSX.utils.aoa_to_sheet(TEMPLATE); ws['!cols'] = HCOLS.map(() => ({ wch: 18 }));
    const help = window.XLSX.utils.aoa_to_sheet([['Column', 'What to write'], ['student_id', 'Only for Avanti students: their Avanti ID. Leave empty for everyone else: a Student ID (St + date and time) is made automatically.'], ['email', 'The student\'s Google email: they sign in with this Google account. Required (not needed for Avanti students).'], ['dob', 'Date of birth, YYYY-MM-DD or DD-MM-YYYY. Optional, except for Avanti students (it is their password).'], ['full_name', 'Full name'], ['class', CLASSES.join(', ') + ' (11th, XI, 12th, XII also work)'], ['stream', STREAMS.join(', ') + ' (PCM is read as JEE, PCB as NEET)'], ['category', CATEGORIES.join(', ')], ['gender', GENDERS.join(', ')], ['session', 'Optional. Leave blank to fill it from the class: Class 11 → ' + sessionFor('11') + ', Class 12 / Dropper → ' + sessionFor('12')]]);
    if (can('isAdmin')) window.XLSX.utils.sheet_add_aoa(help, [['school', 'School name (admin only). Required on every row.'], ['plan', 'free, premium or avanti (admin only). avanti = Avanti student: signs in with Avanti ID + date of birth. Empty = free. Students added by other teachers are always Free.']], { origin: -1 });
    help['!cols'] = [{ wch: 14 }, { wch: 90 }];
    const wb = window.XLSX.utils.book_new(); window.XLSX.utils.book_append_sheet(wb, ws, 'Students'); window.XLSX.utils.book_append_sheet(wb, help, 'How to fill');
    window.XLSX.writeFile(wb, 'students_template.xlsx');
  } catch (e) { toast(e.message); }
}
const HDR = { caste: 'category', 'caste category': 'category', 'social category': 'category', 'category ': 'category', sex: 'gender', 'roll no': 'student_id', 'roll number': 'student_id', 'student name': 'full_name', 'student id': 'student_id', studentid: 'student_id', id: 'student_id', 'avanti id': 'student_id', avanti_id: 'student_id', 'e-mail': 'email', 'email id': 'email', 'google email': 'email', gmail: 'email', 'email address': 'email', 'date of birth': 'dob', 'date_of_birth': 'dob', birthdate: 'dob', name: 'full_name', 'full name': 'full_name', 'student name': 'full_name', 'class': 'class', grade: 'class' };
function normRow(o) {
  const r = {};
  Object.keys(o).forEach(k => { const key = String(k).trim().toLowerCase(); const c = HDR[key] || key.replace(/\s+/g, '_'); if (COLS.includes(c)) r[c] = o[k]; });
  let d = r.dob;
  if (d instanceof Date && !isNaN(d)) { const x = new Date(d.getTime() + 12 * 3600e3); d = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  else if (typeof d === 'number' && window.XLSX) { const p = window.XLSX.SSF.parse_date_code(d); d = p ? p.y + '-' + String(p.m).padStart(2, '0') + '-' + String(p.d).padStart(2, '0') : String(d); }
  const out = {}; COLS.forEach(k => { out[k] = String((k === 'dob' ? d : r[k]) == null ? '' : (k === 'dob' ? d : r[k])).trim(); });
  const sk = Object.keys(o).find(k => ['school', 'school name'].includes(String(k).trim().toLowerCase())); out.school = sk ? String(o[sk] == null ? '' : o[sk]).trim() : '';
  const pk = Object.keys(o).find(k => String(k).trim().toLowerCase() === 'plan'); out.plan = pk ? String(o[pk] == null ? '' : o[pk]).trim().toLowerCase() : '';
  /* exact values are kept; anything else is converted and listed as a warning, or rejected when it cannot be converted */
  const raw = Object.assign({}, out), warn = [], err = [];
  const conv = { class: v => pickFrom(CLASSES, normClass(v)), stream: v => pickFrom(STREAMS, normStream(v)), category: v => pickFrom(CATEGORIES, normCategory(v)), gender: v => pickFrom(GENDERS, normGender(v)) };
  Object.keys(conv).forEach(k => { out[k] = conv[k](out[k]); });
  let swapped = false;
  if (!CATEGORIES.includes(out.category) && GENDERS.includes(conv.gender(raw.category)) && (!raw.gender || CATEGORIES.includes(conv.category(raw.gender)))) {   /* Category and Gender columns swapped in the file */
    out.category = raw.gender ? conv.category(raw.gender) : ''; out.gender = conv.gender(raw.category); swapped = true;
    warn.push('Category and Gender were in each other\'s columns: Category → ' + (out.category || '?') + ', Gender → ' + out.gender);
  }
  [['class', CLASSES], ['stream', STREAMS], ['category', CATEGORIES], ['gender', GENDERS]].forEach(([k, L]) => {
    if (!out[k]) return;
    if (!L.includes(out[k])) err.push(COL_LBL[k] + ' "' + raw[k] + '" is not one of ' + L.join(', '));
    else if (!(swapped && (k === 'category' || k === 'gender')) && out[k] !== raw[k]) warn.push(COL_LBL[k] + ' "' + raw[k] + '" → ' + out[k]);
  });
  if (!out.session && CLASSES.includes(out.class)) out.session = sessionFor(out.class);
  if (out.plan === 'avanti' && !out.student_id) err.push('Avanti ID missing (student_id column)');
  if (out.plan !== 'avanti') out.student_id = '';   /* made automatically */
  if (can('isAdmin') && !out.school) err.push('school missing');
  if (out.plan && !['free', 'premium', 'avanti'].includes(out.plan)) err.push('plan must be free, premium or avanti');
  if ((out.plan === 'premium' || out.plan === 'avanti') && !can('isAdmin')) err.push('Only the admin can add Premium or Avanti students');
  if (out.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(out.email)) err.push('email not understood');
  if (out.dob && !/^\d{4}-\d{1,2}-\d{1,2}$|^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}$/.test(out.dob)) err.push('date of birth not understood');
  if (out.session && !/^\d{4}-\d{2}$/.test(out.session)) err.push('Session must look like ' + sessionFor('12'));
  ['full_name', 'class', 'stream', 'category', 'gender'].forEach(k => { if (!out[k]) err.push(COL_LBL[k] + ' missing'); });
  if (out.plan === 'avanti' && !out.dob) err.push('Date of birth missing (needed for Avanti students)');
  if (out.plan !== 'avanti' && !out.email) err.push('Google email missing');
  out._warn = warn.join('; ');
  out._err = err.join('; ');
  return out;
}
async function readSheet(file) {
  await loadXlsx();
  const wb = window.XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
  const ws = wb.Sheets[wb.SheetNames[0]];
  return window.XLSX.utils.sheet_to_json(ws, { defval: '', raw: true }).map(normRow).filter(r => COLS.some(k => r[k]));
}
function bulkUpload(after) {
  const out = h('div', { class: 'pt-bulk' });
  const fileIn = h('input', { type: 'file', accept: '.csv,.xlsx,.xls', id: 'bulkFile', class: 'pt-file' });
  const admin = can('isAdmin');   /* the admin's file has school and plan columns; a teacher's students always go to their own school, Free */
  const body = h('div', {}, h('p', { class: 'pt-hint', text: 'Use the template: one row per student. Columns: ' + templateRows()[0].join(', ') + '. ' + (admin ? 'school is required on every row; plan is free, premium or avanti (empty = free). ' : '') + 'Fill student_id only for Avanti students (their Avanti ID); every other student gets a Student ID made automatically. A student already in the list (same Avanti ID, or same email) is not added again; only their date of birth is saved.' }),
    h('div', { class: 'pt-actions' }, h('button', { type: 'button', class: 'btn', text: '⬇ Template (Excel)', onclick: () => downloadTemplate('xlsx') }), h('button', { type: 'button', class: 'btn', text: '⬇ Template (CSV)', onclick: () => downloadTemplate('csv') })),
    h('label', { class: 'pt-drop', for: 'bulkFile' }, h('b', { text: 'Choose a .xlsx or .csv file' }), h('span', { text: 'Excel or CSV, up to 2000 students' }), fileIn), out);
  let rows = [];
  fileIn.addEventListener('change', async () => {
    const f = fileIn.files[0]; out.textContent = ''; if (!f) return;
    out.append(loading('Reading ' + f.name + '…'));
    try { rows = await readSheet(f); } catch (e) { out.textContent = ''; out.append(errorBox('Could not read the file: ' + e.message)); return; }
    out.textContent = '';
    if (!rows.length) { out.append(empty('No students found', 'The first sheet has no rows under the headings. Use the template.')); return; }
    if (rows.length > 2000) { out.append(errorBox('This file has ' + rows.length + ' rows. Upload up to 2000 at a time.')); return; }
    const bad = rows.filter(r => r._err).length, conv = rows.filter(r => !r._err && r._warn).length;
    out.append(h('p', { class: 'pt-meta' }, h('b', { text: rows.length + ' students found' }), bad ? ' · ' + bad + ' with problems (red: these rows will not be saved; fix them in the file and upload again)' : ''),
      conv ? h('div', { class: 'pt-note pt-warnnote', role: 'note' }, h('b', { text: conv + ' row' + (conv === 1 ? '' : 's') + ' will be converted before saving (yellow). ' }), 'Allowed values are Class 11, 12, Dropper · Stream JEE, NEET, KCET (PCM), KCET (PCB) · Category General, Gen-EWS, OBC-NCL, SC, ST · Gender Male, Female, Other. Check each change below before you upload.') : null,
      h('div', { class: 'pt-tw pt-tw-s' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['#'].concat(COLS.map(k => COL_LBL[k]), ['Check']).map(x => h('th', { text: x })))),
        h('tbody', {}, rows.slice(0, 200).map((r, i) => h('tr', { class: r._err ? 'pt-badrow' : r._warn ? 'pt-warnrow' : null }, h('td', { text: i + 1 }), COLS.map(k => h('td', { text: r[k] || (k === 'student_id' ? 'made automatically' : '—') })), h('td', { text: r._err || (r._warn ? 'Will convert: ' + r._warn : 'OK') })))))),
      rows.length > 200 ? h('p', { class: 'pt-hint', text: 'Showing the first 200 rows.' }) : '');
  });
  const close = modal('Bulk upload students', body, [{ text: 'Close', onclick: () => {} }, { text: 'Upload students', pri: true, onclick: () => {
    if (!rows.length) { toast('Choose a file first'); return false; }
    const good = rows.filter(r => !r._err), convN = good.filter(r => r._warn).length;
    if (!good.length) { toast('No row can be saved. Fix the red rows in the file and choose it again.'); return false; }
    if (admin) good.forEach(r => { r.plan = r.plan || 'free'; });
    const go = () => {
    out.prepend(loading('Uploading ' + good.length + ' students…'));
    rpc('teacher_add_students', { p_rows: good.map(r => { const o = Object.assign({}, r); delete o._err; delete o._warn; return o; }) }).then(res => {
      const ok = res.filter(x => x.ok), added = ok.filter(x => x.action === 'added').length, upd = ok.filter(x => x.action === 'exists').length, dobSet = ok.filter(x => x.action === 'dob').length, fail = res.filter(x => !x.ok);
      out.textContent = '';
      out.append(h('div', { class: 'pt-stats' }, stat('Added', added), stat('Date of birth saved', dobSet, 'for students already in the list'), stat('Already registered', upd, 'skipped (other school, or no date given)'), stat('Not saved', fail.length)),
        fail.length ? h('div', { class: 'pt-tw pt-tw-s' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Row', 'Student ID', 'Problem'].map(x => h('th', { text: x })))),
          h('tbody', {}, fail.map(x => h('tr', { class: 'pt-badrow' }, h('td', { text: x.row }), h('td', { text: x.student_id || (good[x.row - 1] || {}).student_id || (good[x.row - 1] || {}).email || '—' }), h('td', { text: x.error })))))) : h('p', { class: 'pt-msg ok', text: 'All students saved.' }));
      rows = []; fileIn.value = ''; if (after) after();
    }).catch(e => { out.querySelector('.pt-state') && out.querySelector('.pt-state').remove(); out.prepend(errorBox(e.message)); });
    };
    if (convN || good.length < rows.length) confirmBox('Upload with changes?', (convN ? convN + ' row' + (convN === 1 ? '' : 's') + ' will be converted to the allowed values exactly as shown in yellow. ' : '') + (rows.length - good.length ? (rows.length - good.length) + ' red row' + (rows.length - good.length === 1 ? '' : 's') + ' will not be uploaded. ' : '') + 'Continue?', 'Upload ' + good.length + ' students').then(ok => { if (ok) go(); });
    else go();
    return false;
  } }]);
  return close;
}
/* Admin only: choose a plan for a teacher or student. Free = no Premium. Premium = until a date (default one year). Avanti = on the Avanti list, Premium included. */
const PLAN_NAMES = { free: 'Free', premium: 'Premium', avanti: 'Avanti', staff: 'Avanti staff' };
function planPicker(cur, until, canPremium, years, teacher) {
  const oneYear = () => { const d = new Date(); d.setFullYear(d.getFullYear() + (years || 1)); return d.toISOString().slice(0, 10); };
  const sel = h('select', { class: 'pt-in', id: 'plPlan', 'aria-label': 'Plan' }, ['free', 'premium', 'avanti'].map(k => h('option', { value: k, text: teacher ? { free: 'Free Teacher', premium: 'Premium Teacher (until a date)', avanti: 'Avanti Teacher' }[k] : k === 'avanti' ? 'Avanti student (signs in with Avanti ID + date of birth, Premium included)' : PLAN_NAMES[k] + (k === 'premium' ? ' (until a date)' : '') })));
  sel.value = cur === 'premium' || cur === 'avanti' ? cur : 'free';
  const dt = h('input', { type: 'date', class: 'pt-in', id: 'plUntil', min: new Date().toISOString().slice(0, 10), value: until ? String(until).slice(0, 10) : oneYear() });
  const dtRow = h('label', { class: 'pt-fld', for: 'plUntil' }, h('span', { text: 'Premium until' }), dt);
  const hint = h('small', {});
  const sync = () => {
    dtRow.hidden = sel.value !== 'premium';
    hint.textContent = sel.value === 'free' ? 'Free: PYQs and past papers with PDFs. Signs in with Google.' : sel.value === 'avanti' ? (teacher ? 'Avanti Teacher: Premium included, no end date. Signs in with Google.' : 'Avanti student: signs in with Avanti ID + date of birth; Premium included, no end date.') : 'Premium: practice questions, DPPs, handouts and solved PDFs until this date. Signs in with Google.';
    const o = [...sel.options].find(x => x.value === 'premium'); if (o) o.disabled = canPremium === false;
  };
  sel.addEventListener('change', sync); sync();
  const node = h('div', { class: 'pt-plan' }, h('label', { class: 'pt-fld', for: 'plPlan' }, h('span', { text: 'Plan' }), sel, hint), dtRow);
  node.start = sel.value;
  node.startUntil = dt.value;
  node.changed = () => sel.value !== node.start || (sel.value === 'premium' && dt.value !== node.startUntil);
  node.value = () => ({ plan: sel.value, until: sel.value === 'premium' ? dt.value : null });
  return node;
}
/* Admin only: the six account types for Edit teacher / Edit student. One choice sets the role (student or teacher) and the plan. */
const ACCOUNT_KINDS = [['free_student', 'Free Student'], ['free_teacher', 'Free Teacher'], ['premium_student', 'Premium Student (1 year plan)'], ['premium_teacher', 'Premium Teacher (1 year plan)'], ['avanti_student', 'Avanti Student'], ['avanti_teacher', 'Avanti Teacher']];
const kindOf = (role, planLabel) => { const r = role === 'teacher' ? 'teacher' : 'student'; return planLabel === 'staff' ? 'avanti_teacher' : planLabel === 'avanti' ? 'avanti_' + r : planLabel === 'premium' ? 'premium_' + r : 'free_' + r; };
function accountPicker(role, planLabel, until, opt) {
  opt = opt || {};
  const oneYear = () => { const d = new Date(); d.setFullYear(d.getFullYear() + 1); return d.toISOString().slice(0, 10); };
  const start = kindOf(role, planLabel);
  const sel = h('select', { class: 'pt-in', id: 'acKind', 'aria-label': 'Account type' }, ACCOUNT_KINDS.map(([k, t]) => h('option', { value: k, text: t, disabled: !!opt.noTeacher && /_teacher$/.test(k) && k !== start })));
  sel.value = start;
  const dt = h('input', { type: 'date', class: 'pt-in', id: 'acUntil', min: new Date().toISOString().slice(0, 10), value: until ? String(until).slice(0, 10) : oneYear() });
  const dtRow = h('label', { class: 'pt-fld', for: 'acUntil' }, h('span', { text: 'Premium until' }), dt);
  const hint = h('small', {});
  const HINT = { free: 'Free: PYQs and past papers with PDFs.', premium: 'Premium: practice questions, DPPs, handouts and solved PDFs until the date below (one year from today unless you change it).', avanti: 'Avanti: Premium included, no end date.' };
  const sync = () => {
    const kind = sel.value, plan = kind.split('_')[0], r = kind.split('_')[1];
    dtRow.hidden = plan !== 'premium';
    hint.textContent = HINT[plan] + (kind === 'avanti_teacher' ? ' Avanti Teacher has every teacher feature.' : '') + (r !== (role === 'teacher' ? 'teacher' : 'student') ? ' This also changes the account to ' + (r === 'teacher' ? 'a Teacher' : 'a Student') + '.' : '');
  };
  sel.addEventListener('change', sync); sync();
  const node = h('div', { class: 'pt-plan' }, h('label', { class: 'pt-fld', for: 'acKind' }, h('span', { text: 'Account type' }), sel, hint), dtRow);
  node.startUntil = dt.value;
  node.changed = () => sel.value !== start || (sel.value.startsWith('premium') && dt.value !== node.startUntil);
  node.value = () => ({ kind: sel.value, until: sel.value.startsWith('premium') ? dt.value : null });
  return node;
}
async function saveAccount(target, pick) {
  if (!pick.changed()) return;
  const v = pick.value();
  await rpc('admin_set_account', { p_user: target.user_id || null, p_student_id: target.user_id ? null : (target.student_id || null), p_kind: v.kind, p_until: v.until });
}
/* Plan badge for the admin lists: Free / Premium (with the end date) / Avanti / Avanti staff */
function planBadge(x) {
  const k = x.plan_label || (x.plan === 'free' ? 'free' : x.plan === 'staff' ? 'staff' : 'premium');
  return h('span', {}, badge(PLAN_NAMES[k] || 'Free', k === 'free' ? null : 'mid'), k === 'premium' && x.premium_until ? h('div', { class: 'pt-hint', text: 'until ' + day(x.premium_until) }) : null);
}
function editStudent(st, after) {
  if (!can('isAdmin')) { toast('Only the admin can change student details.'); return; }   /* teachers can only view their students */
  const f = studentForm({ edit: true, values: st, hideId: !st.student_id }); const msg = h('p', { class: 'pt-msg', role: 'status' });
  const sch = schoolSelect('esSchool', st.school || '', 'Choose a school', true, { noSchool: true });   /* st.school is now sent by the database (it was missing, so the box was empty) */
  const pick = accountPicker('student', st.plan_label, st.premium_until, { noTeacher: !st.user_id || !!st.student_id });
  modal('Edit ' + (st.full_name || 'student'), h('div', {}, st.student_id ? null : h('p', { class: 'pt-hint', text: 'Signs in with Google: ' + (st.email || '') }), f,
      h('div', { class: 'pt-fld' }, h('span', { text: 'School' }), sch, h('small', { text: 'Not in the list? Choose "Other" and type it.' })), pick, msg),
    [{ text: 'Cancel', onclick: () => {} }, { text: 'Save changes', pri: true, onclick: close => {
      const miss = f.missing(); if (miss.length) { msg.textContent = 'Please fill in: ' + miss.join(', '); msg.className = 'pt-msg bad'; return false; }
      const v = f.values(); delete v.student_id; if (!v.dob || v.dob === st.dob) delete v.dob; if (sch.value()) v.school = sch.value();
      rpc('teacher_update_student', { p_user: st.student_id ? null : st.user_id, p_student_id: st.student_id || null, p: v })
        .then(() => saveAccount(st, pick))
        .then(() => { close(); toast('Saved'); if (after) after(); }).catch(e => { msg.textContent = e.message; msg.className = 'pt-msg bad'; });
      return false;
    } }]);
}
async function studentTests(st) {
  const body = h('div', {}, loading());
  modal((st.full_name || 'Student') + ' · tests', body, [{ text: 'Close', pri: true, onclick: () => {} }]);
  try {
    const list = await rpc('student_attempts', { p_user: st.user_id });
    body.textContent = '';
    body.append(list.length ? h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Test', 'Date', 'Score', 'C / W / S', ''].map(x => h('th', { text: x })))),
      h('tbody', {}, list.map(a => h('tr', {}, h('td', {}, h('b', { text: a.title })), h('td', { text: day(a.submitted_at) }), h('td', { class: 'pt-num', text: num(a.score, 2) + ' / ' + num(a.max_score, 2) }),
        h('td', { class: 'pt-num', text: a.correct + ' / ' + a.wrong + ' / ' + a.skipped }), h('td', {}, a.can_open === false ? h('span', { class: 'pt-hint', text: 'Own practice', title: 'The student took this paper or mock on their own: its report is private to the student.' }) : h('a', { class: 'btn', href: '#/report/' + a.id, text: 'Report', onclick: () => { const m = document.querySelector('.pt-modal-back'); if (m) m.remove(); } }))))))) : empty('No tests yet', 'This student has not submitted a test.'));
  } catch (e) { body.textContent = ''; body.append(errorBox(e.message)); }
}
let STU_SCHOOL = '', STU_NAME = '', STU_ROWS = new Map();
/* Approval of a student's school: Approved / Not Approved (a school was chosen, the admin has not verified it) / Unassigned (no school yet) */
function approvalBadge(x) {
  const k = x.school_status;
  return k === 'approved' ? badge('Approved', 'ok') : k === 'pending' ? badge('Not Approved', 'bad') : badge('Unassigned', 'mute');
}
async function pageStudents() {
  if (!can('manageStudents')) { if (P().role === 'teacher') return premiumTeacherPage(); if (P().role === 'student') return show(card(empty('Students/Teachers is for teachers', 'This page is for teachers. Your tests and reports are in the profile menu.', link('#/tests', 'Available tests', 'btn pri')))); return nope('Students/Teachers is for teachers', ''); }
  show(head('Students/Teachers', ''), loading('Loading your students…'));
  const IS_ADMIN = can('isAdmin');
  let R = IS_ADMIN ? { school: 'All schools', dob_visible: true, students: await rpc('admin_all_students') } : await rpc('school_students', { p_school: STU_SCHOOL || null });
  R = R || { school: STU_SCHOOL || '', dob_visible: true, students: [] };
  const all = R.students || [];
  const DOB_SHOWN = R.dob_visible !== false;
  const noDob = all.filter(x => x.student_id && !x.dob && (IS_ADMIN || x.source !== 'avanti')).length;
  /* The teachers of the same school (Premium teachers and the admin). If the database function is not installed yet, the list is simply left out. */
  const T = IS_ADMIN ? null : await rpc('school_teachers', { p_school: STU_SCHOOL || null }).catch(() => null);
  const F = { school: '', cls: '', stream: '', category: '', gender: '', session: '', status: '', q: '' };   /* the School filter comes first, then Class */
  STU_NAME = R.school || ''; STU_ROWS = new Map(all.filter(x => x.user_id).map(x => [x.user_id, x]));
  const SORT = { key: 'full_name', dir: 1 }, STU_PAGE = 50; let page = 0;
  const reload = () => pageStudents();
  const uniq = k => [...new Set(all.map(x => x[k]).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), 'en', { numeric: true }));
  const tbody = h('tbody', {}), countEl = h('span', { class: 'pt-meta', role: 'status' }), thead = h('thead', {}), nav = h('nav', { class: 'pt-pager', 'aria-label': 'Students: pages' });
  const dmy = d => (d ? String(d).slice(0, 10).split('-').reverse().join('-') : '-');
  const regAt = x => x.registered_at || x.created_at || null;
  /* columns by importance: who, class and stream, school, plan, dates, then the rest and the performance */
  const COLS = [['No.', null], ['Name', 'full_name'], ['ID / Email', 'idmail'], ['Class', 'class'], ['Stream', 'stream']].concat(IS_ADMIN ? [['School', 'school'], ['Approval', 'school_status']] : [],
    [['Plan', 'plan_label'], ['Date of Premium purchase', 'premium_since'], ['Date of Registration', 'registered'], ['Date of birth', 'dob'], ['Category', 'category'], ['Gender', 'gender'], ['Session', 'session']],
    IS_ADMIN ? [['Heard from', 'heard_from']] : [], [['Tests', 'tests'], ['Average', 'avg_pct'], ['Last test', 'last_at'], ['', null]]);
  const drawHead = () => { thead.textContent = ''; thead.append(h('tr', {}, COLS.map(([t, k]) => !k ? h('th', { text: t }) : h('th', { 'aria-sort': SORT.key === k ? (SORT.dir > 0 ? 'ascending' : 'descending') : 'none' },
    h('button', { type: 'button', class: 'pt-sortb', title: 'Sort by ' + t, onclick: () => { if (SORT.key === k) SORT.dir *= -1; else { SORT.key = k; SORT.dir = ['tests', 'avg_pct', 'last_at', 'premium_since', 'registered'].includes(k) ? -1 : 1; } page = 0; draw(); } }, t, h('span', { class: 'pt-sorti', 'aria-hidden': 'true', text: SORT.key === k ? (SORT.dir > 0 ? '▲' : '▼') : '↕' })))))); };
  const draw = () => {
    const q = F.q.toLowerCase();
    const rows = all.filter(x => (!F.school || (F.school === '__none__' ? x.school_status === 'unassigned' : String(x.school || '').toLowerCase() === F.school.toLowerCase())) && (!F.status || x.school_status === F.status) && (!F.cls || x.class === F.cls) && (!F.stream || x.stream === F.stream) && (!F.category || x.category === F.category) && (!F.gender || x.gender === F.gender) && (!F.session || x.session === F.session) && (!q || [x.full_name, x.student_id, x.email].some(v => String(v || '').toLowerCase().includes(q))));
    const val = x => { const k = SORT.key; return k === 'idmail' ? x.student_id || x.email : k === 'registered' ? regAt(x) : x[k]; };
    rows.sort((a, b) => { const A = val(a), B = val(b), ea = A == null || A === '', eb = B == null || B === ''; if (ea || eb) return ea && eb ? 0 : ea ? 1 : -1; return (typeof A === 'number' && typeof B === 'number' ? A - B : String(A).localeCompare(String(B), 'en', { numeric: true, sensitivity: 'base' })) * SORT.dir; });
    drawHead();
    const pages = Math.max(1, Math.ceil(rows.length / STU_PAGE)); page = Math.max(0, Math.min(page, pages - 1));
    countEl.textContent = rows.length + ' of ' + all.length + ' students' + (pages > 1 ? ' · page ' + (page + 1) + ' of ' + pages + ' (' + STU_PAGE + ' per page)' : '');
    tbody.textContent = '';
    if (!rows.length) tbody.append(h('tr', {}, h('td', { colspan: COLS.length }, empty('No students match', all.length ? 'Change the filters above.' : 'Add students one by one, or upload a whole class from Excel.'))));
    rows.slice(page * STU_PAGE, page * STU_PAGE + STU_PAGE).forEach((x, i) => tbody.append(h('tr', {},
      h('td', { class: 'pt-num pt-serial', text: String(page * STU_PAGE + i + 1) }),
      h('td', {}, x.user_id ? h('a', { class: 'pt-sname', href: '#/student/' + x.user_id, title: 'Open the dashboard of ' + (x.full_name || 'this student'), text: x.full_name || '—' }) : h('b', { text: x.full_name || '—' }),
        !x.user_id || x.complete === false ? h('div', { class: 'pt-hint', text: [x.user_id ? '' : 'not signed in yet', x.complete === false ? 'profile not finished' : ''].filter(Boolean).join(' · ') }) : null),
      h('td', { class: 'pt-idmail' }, x.student_id ? h('div', { text: 'ID ' + x.student_id }) : null, x.email ? h('div', { class: x.student_id ? 'pt-hint' : null, text: x.email }) : !x.student_id ? '-' : null),
      h('td', { text: x.class ? (x.class === 'Dropper' ? 'Dropper' : 'Class ' + x.class) : '-' }), h('td', { text: x.stream || '-' }),
      IS_ADMIN ? h('td', { text: x.school_status === 'unassigned' ? '-' : (x.school || '-') }) : null,
      IS_ADMIN ? h('td', {}, approvalBadge(x)) : null,
      h('td', {}, planBadge(x)),
      h('td', { class: 'pt-num', text: x.premium_since ? day(x.premium_since) : '-' }),
      h('td', { class: 'pt-num', text: regAt(x) ? day(regAt(x)) : '-' }),
      h('td', { class: 'pt-num', text: dmy(x.dob) }),
      h('td', { text: x.category || '-' }), h('td', { text: x.gender || '-' }), h('td', { text: x.session || '-' }),
      IS_ADMIN ? h('td', { text: x.heard_from || '-' }) : null,
      h('td', { class: 'pt-num', text: x.tests }), h('td', { class: 'pt-num pt-barcell' }, x.avg_pct == null ? '-' : [h('span', { text: pct(x.avg_pct) }), bar(x.avg_pct, x.avg_pct < 40 ? 'bad' : x.avg_pct < 70 ? 'mid' : 'ok')]),
      h('td', { class: 'pt-num', text: x.last_at ? day(x.last_at) : '-' }),
      h('td', {}, h('div', { class: 'pt-actions pt-nowrap' }, can('isAdmin') ? h('button', { type: 'button', class: 'btn', text: 'Edit', onclick: () => editStudent(x, reload) }) : null,
        x.user_id && x.tests ? h('button', { type: 'button', class: 'btn', text: 'Tests', onclick: () => studentTests(x) }) : null)))));
    pagerNav(nav, page, pages, p => { page = p; draw(); const t0 = tableCard.getBoundingClientRect().top; if (t0 < 0) tableCard.scrollIntoView({ block: 'start' }); });
  };
  const mkSel = (label, all1, list, key, name) => h('select', { class: 'pt-in', 'aria-label': label, onchange: e => { F[key] = e.target.value; page = 0; draw(); } }, h('option', { value: '', text: all1 }), list.map(v => h('option', { value: v, text: name ? name(v) : v })));
  const withVals = (base, k) => base.concat(uniq(k).filter(v => !base.includes(v)));   /* the usual choices, plus any other value the list holds */
  const signed = all.filter(x => x.signed_in).length, took = all.filter(x => x.tests > 0), avg = took.length ? took.reduce((a, x) => a + (+x.avg_pct || 0), 0) / took.length : null;
  let schoolPick = null;
  /* admin: the School filter (before Class) lists every school that has students, plus "Unassigned / No School" for Google sign-ins that never chose one */
  const schoolNames = [...new Set(all.map(x => x.school).filter(v => v && !isBuiltin(v)))].sort((a, b) => String(a).localeCompare(String(b), 'en', { numeric: true }));
  const teachersBox = h('div');
  const drawTeachers = async () => { teachersBox.textContent = ''; if (!IS_ADMIN || !F.school || F.school === '__none__') return; try { teachersBox.append(mkTeachers(await rpc('school_teachers', { p_school: F.school }), F.school)); } catch (e) { /* the list is optional */ } };
  const schoolFilter = IS_ADMIN ? h('select', { class: 'pt-in', 'aria-label': 'School', onchange: e => { F.school = e.target.value; page = 0; draw(); drawTeachers(); } },
    h('option', { value: '', text: 'All schools' }), h('option', { value: '__none__', text: 'Unassigned / No School' }), schoolNames.map(v => h('option', { value: v, text: v }))) : null;
  const mkTeachers = (T, school) => card(h('div', { class: 'pt-ct' }, h('h2', { text: 'Teachers of ' + school }), h('span', { class: 'pt-meta', text: T.length + ' teacher' + (T.length === 1 ? '' : 's') })),
    T.length ? h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Teacher', 'Plan', 'Date of Premium purchase', 'Date of Registration', 'Tests', 'School approval'].map(x => h('th', { text: x })))),
      h('tbody', {}, T.map(t => h('tr', {},
        h('td', {}, h('b', { text: t.full_name || '—' }), t.is_staff ? h('span', {}, ' ', badge('Avanti staff', 'mid')) : null, h('div', { class: 'pt-hint', text: t.email || '' })),
        h('td', {}, planBadge(t)), h('td', { class: 'pt-num', text: t.premium_since ? day(t.premium_since) : '-' }), h('td', { class: 'pt-num', text: regAt(t) ? day(regAt(t)) : '-' }), h('td', { class: 'pt-num', text: t.tests }),
        h('td', {}, t.approved ? badge('Approved', 'ok') : badge('Waiting', 'mid'))))))) : empty('No teachers yet', 'No teacher has chosen this school.'));
  const teachersCard = T == null ? null : mkTeachers(T, R.school);
  const tableCard = card(h('div', { class: 'pt-frow' }, IS_ADMIN ? schoolFilter : null, mkSel('Class', 'All classes', withVals(CLASSES, 'class'), 'cls', v => (v === 'Dropper' ? v : 'Class ' + v)), mkSel('Stream', 'All streams', withVals(STREAMS, 'stream'), 'stream'),
      mkSel('Category', 'All categories', withVals(CATEGORIES, 'category'), 'category'), mkSel('Gender', 'All genders', withVals(GENDERS, 'gender'), 'gender'), mkSel('Session', 'All sessions', uniq('session'), 'session'),
      IS_ADMIN ? h('select', { class: 'pt-in', 'aria-label': 'Approval', onchange: e => { F.status = e.target.value; page = 0; draw(); } }, h('option', { value: '', text: 'All approval states' }), h('option', { value: 'approved', text: 'Approved' }), h('option', { value: 'pending', text: 'Not Approved' }), h('option', { value: 'unassigned', text: 'Unassigned' })) : null,
      h('input', { type: 'search', class: 'pt-in', placeholder: 'Search name, ID or email', 'aria-label': 'Search students', oninput: e => { F.q = e.target.value.trim(); page = 0; draw(); } })), countEl,
    h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t pt-sortable pt-stutab' }, thead, tbody)), nav);
  show(head('Students/Teachers', R.school + ' · ' + all.length + ' student' + (all.length === 1 ? '' : 's'),
      can('isAdmin') ? h('button', { type: 'button', class: 'btn', text: '+ Add a student', onclick: () => addStudentFlow(reload, F.school && F.school !== '__none__' ? F.school : '') }) : null,
      can('isAdmin') ? h('button', { type: 'button', class: 'btn pri', text: 'Bulk upload', onclick: () => bulkUpload(reload) }) : null),
    schoolPick ? card(h('div', { class: 'pt-fld' }, h('span', { text: 'School (admin: every school)' }), schoolPick)) : null,
    teachersCard,
    can('schoolApproved') ? null : h('div', { class: 'pt-note pt-warnnote' }, h('b', { text: 'Your school is waiting for approval by अंक-IT. ' }), 'Students register themselves and choose their school. You will see them here once your school is approved.'),
    DOB_SHOWN && noDob ? h('div', { class: 'pt-note' }, h('b', { text: noDob + ' student' + (noDob === 1 ? ' has' : 's have') + ' no date of birth saved yet. ' }), 'Upload your Excel sheet with the date of birth column (Bulk upload), or press Edit on a student, to save it. It also fills in when the student signs in once. Dates of birth are shown only to the teachers of the student’s own school and to Avanti admins.') : null,
    DOB_SHOWN ? null : h('div', { class: 'pt-note pt-warnnote' }, h('b', { text: 'Dates of birth are hidden until Avanti approves your school. ' }), 'Then you will see the date of birth of every student of ' + R.school + '.'),
    h('div', { class: 'pt-stats' }, stat('Students', all.length), stat('Signed in', signed), stat('Took a test', took.length), stat('Average score', avg == null ? '—' : pct(avg), 'of students who took a test')),
    teachersBox,
    tableCard);
  draw();
}


/* ---------- One student's dashboard (teachers: Premium) ---------- */
async function pageStudent(uid) {
  if (!can('manageStudents')) return P().role === 'teacher' ? premiumTeacherPage() : pageStudents();
  if (!/^[0-9a-f-]{36}$/i.test(uid || '')) { location.hash = '#/students'; return; }
  show(head('Student', ''), loading('Loading the student dashboard…'));
  let st = STU_ROWS.get(uid);
  if (!st) { try { const R = can('isAdmin') ? { students: await rpc('admin_all_students') } : await rpc('school_students', { p_school: STU_SCHOOL || null }); STU_ROWS = new Map((R.students || []).filter(x => x.user_id).map(x => [x.user_id, x])); st = STU_ROWS.get(uid); } catch (e) { /* shown below */ } }
  const back = h('a', { class: 'btn', href: '#/students', text: '‹ Students/Teachers' });
  const who = st ? [st.class && (st.class === 'Dropper' ? 'Dropper' : 'Class ' + st.class), st.stream, st.session, R_SCHOOL(st)].filter(Boolean).join(' · ') : '';
  let list;
  try { list = await rpc('student_attempts', { p_user: uid }); }
  catch (e) { show(head(st ? st.full_name || 'Student' : 'Student', who, back), card(empty('Student dashboards are part of Premium', /not found/i.test(e.message || '') ? 'This student was not found in your school.' : (e.message || 'Could not load.'), link('#/membership', 'See Premium', 'btn pri')))); return; }
  const done = list.filter(a => a.max_score > 0).map(a => Object.assign({ pct: 100 * a.score / a.max_score }, a)).sort((a, b) => new Date(a.submitted_at) - new Date(b.submitted_at));
  const head1 = head(st ? st.full_name || 'Student' : 'Student', who + (st && st.student_id ? ' · ID ' + st.student_id : ''), back);
  if (!done.length) { show(head1, card(empty('No tests taken yet', 'Charts and reports appear here after this student submits a test.'))); return; }
  const n = done.length, avg = done.reduce((t, a) => t + a.pct, 0) / n, best = Math.max(...done.map(a => a.pct)), last = done[n - 1];
  const C = done.reduce((t, a) => t + a.correct, 0), W = done.reduce((t, a) => t + a.wrong, 0), Sk = done.reduce((t, a) => t + a.skipped, 0), acc = C + W ? 100 * C / (C + W) : null;
  const avgTime = done.reduce((t, a) => t + (a.time_taken_sec || 0), 0) / n;
  const trend = n > 1 ? (() => { const k = Math.min(3, Math.floor(n / 2)), f = done.slice(0, k), l = done.slice(-k); return l.reduce((t, a) => t + a.pct, 0) / k - f.reduce((t, a) => t + a.pct, 0) / k; })() : null;
  /* score trend: one point per test */
  const W0 = Math.max(290, Math.min(640, ((view() || document.body).clientWidth || 700) - 32)), H0 = 220, L = 38, R2 = 30, T0 = 14, B0 = 30, pw = W0 - L - R2, ph = H0 - T0 - B0;
  const X = i => L + (n === 1 ? pw / 2 : pw * i / (n - 1)), Y = v => T0 + ph * (1 - v / 100), NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, at, kids) => { const e = document.createElementNS(NS, tag); Object.entries(at || {}).forEach(([k, v]) => e.setAttribute(k, v)); (kids || []).forEach(c => e.append(c)); return e; };
  const svg = sv('svg', { viewBox: '0 0 ' + W0 + ' ' + H0, class: 'pt-chart', role: 'img', 'aria-label': 'Score of each test, in order' });
  [0, 25, 50, 75, 100].forEach(v => { svg.append(sv('line', { x1: L, x2: W0 - R2, y1: Y(v), y2: Y(v), class: 'pt-cg' })); const t = sv('text', { x: L - 6, y: Y(v) + 4, class: 'pt-ct-l', 'text-anchor': 'end' }); t.textContent = v + '%'; svg.append(t); });
  svg.append(sv('line', { x1: L, x2: W0 - R2, y1: Y(avg), y2: Y(avg), class: 'pt-cavg' }));
  svg.append(sv('polyline', { points: done.map((a, i) => X(i) + ',' + Y(a.pct)).join(' '), class: 'pt-cline', fill: 'none' }));
  done.forEach((a, i) => { const c = sv('circle', { cx: X(i), cy: Y(a.pct), r: 5, class: 'pt-cdot ' + (a.pct < 40 ? 'bad' : a.pct < 70 ? 'mid' : 'ok') }); const tt = sv('title'); tt.textContent = a.title + ' · ' + day(a.submitted_at) + ' · ' + num(a.pct, 1) + '% (' + num(a.score, 2) + ' / ' + num(a.max_score, 2) + ')'; c.append(tt); svg.append(c);
    if (n <= 12 && pw / n >= 42 || i === 0 || i === n - 1) { const t = sv('text', { x: X(i), y: H0 - 10, class: 'pt-ct-l', 'text-anchor': 'middle' }); t.textContent = new Date(a.submitted_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); svg.append(t); } });
  /* answers split */
  const tot = C + W + Sk || 1, seg = (v, cls, lab) => h('span', { class: 'pt-seg-b ' + cls, style: 'width:' + (100 * v / tot) + '%', title: lab + ': ' + v });
  const split = h('div', {}, h('div', { class: 'pt-split' }, seg(C, 'ok', 'Correct'), seg(W, 'bad', 'Wrong'), seg(Sk, 'mute', 'Not answered')),
    h('p', { class: 'pt-legend' }, [['ok', 'Correct', C], ['bad', 'Wrong', W], ['mute', 'Not answered', Sk]].map(([c, l, v]) => h('span', { class: 'pt-lgi' }, h('span', { class: 'pt-lg ' + c }), l + ' ' + v + ' (' + num(100 * v / tot, 0) + '%)'))));
  /* topics over the latest tests (each report is fetched once) */
  const topicBox = h('div', {}, loading('Adding up topics from the latest tests…'));
  /* only the reports this viewer may open (can_open from student_attempts: a teacher opens school tests only; an older server sends no flag = all) */
  const take = done.filter(a => a.can_open !== false).slice(-12);
  const tests = h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Test', 'Date', 'Score', '%', 'C / W / S', 'Time', ''].map(x => h('th', { text: x })))),
    h('tbody', {}, done.slice().reverse().map(a => h('tr', {}, h('td', {}, h('b', { text: a.title })), h('td', { text: day(a.submitted_at) }), h('td', { class: 'pt-num', text: num(a.score, 2) + ' / ' + num(a.max_score, 2) }),
      h('td', { class: 'pt-num pt-barcell' }, h('span', { text: num(a.pct, 1) + '%' }), bar(a.pct, a.pct < 40 ? 'bad' : a.pct < 70 ? 'mid' : 'ok')), h('td', { class: 'pt-num', text: a.correct + ' / ' + a.wrong + ' / ' + a.skipped }),
      h('td', { class: 'pt-num', text: mmss(a.time_taken_sec) }), h('td', {}, a.can_open === false ? h('span', { class: 'pt-hint', text: 'Own practice', title: 'The student took this paper or mock on their own: its report is private to the student.' }) : link('#/report/' + a.id, 'Report', 'btn')))))));
  show(head1,
    h('div', { class: 'pt-stats' }, stat('Tests taken', n, 'last: ' + day(last.submitted_at)), stat('Average score', pct(avg), 'across all tests'), stat('Best score', pct(best)), stat('Latest score', pct(last.pct), trend == null ? '' : (trend >= 0 ? '▲ ' : '▼ ') + num(Math.abs(trend), 1) + ' points vs first tests'),
      stat('Accuracy', pct(acc), 'correct of attempted'), stat('Time per test', mmss(avgTime))),
    h('div', { class: 'pt-two' }, card(h('h2', { text: 'Score trend' }), h('div', { class: 'pt-chartwrap' }, svg), h('p', { class: 'pt-hint', text: 'Each dot is one test (hover or tap for details). The dashed line is the average.' })),
      card(h('h2', { text: 'How the answers went' }), split)),
    card(h('div', { class: 'pt-ct' }, h('h2', { text: 'Topic-wise performance' }), h('span', { class: 'pt-meta', text: 'latest ' + take.length + ' test' + (take.length === 1 ? '' : 's') })), topicBox),
    card(h('h2', { text: 'All tests' }), tests));
  /* topic roll-up */
  const reps = await Promise.all(take.map(a => rpc('attempt_report', { p_attempt: a.id }).catch(() => null)));
  const T = new Map(); reps.forEach(r => (r && r.topics || []).forEach(x => { const k = (x.chapter || '') + '|' + x.topic, o = T.get(k) || { topic: x.topic, chapter: x.chapter, total: 0, correct: 0, wrong: 0, skipped: 0 }; o.total += +x.total || 0; o.correct += +x.correct || 0; o.wrong += +x.wrong || 0; o.skipped += +x.skipped || 0; T.set(k, o); }));
  const rows = [...T.values()].map(o => Object.assign(o, { acc: o.correct + o.wrong ? 100 * o.correct / (o.correct + o.wrong) : null })).sort((a, b) => (a.acc == null) - (b.acc == null) || a.acc - b.acc || b.total - a.total);
  topicBox.textContent = '';
  if (!rows.length) { topicBox.append(h('p', { class: 'pt-hint', text: 'Topic details are not available for these tests.' })); return; }
  const weak = rows.filter(x => x.acc != null && x.acc < 50 && x.correct + x.wrong >= 3).slice(0, 5), strong = rows.filter(x => x.acc != null && x.acc >= 75 && x.correct + x.wrong >= 3).slice(-5).reverse();
  const chips = (title, list, cls) => list.length ? h('div', { class: 'pt-tp' }, h('b', { text: title }), h('div', { class: 'pt-tags' }, list.map(x => h('span', { class: 'pt-tag ' + cls, title: (x.chapter || '') + ' · ' + num(x.acc, 0) + '% of ' + (x.correct + x.wrong) + ' attempted', text: x.topic + ' · ' + num(x.acc, 0) + '%' })))) : null;
  topicBox.append(h('div', { class: 'pt-tpgrid' }, chips('Needs work', weak, 'badtag'), chips('Strong topics', strong, 'oktag')),
    h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Topic', 'Questions', 'Correct', 'Wrong', 'Not answered', 'Accuracy', ''].map(x => h('th', { text: x })))),
      h('tbody', {}, rows.map(x => h('tr', {}, h('td', {}, h('b', { text: x.topic }), x.chapter ? h('div', { class: 'pt-hint', text: x.chapter }) : null), h('td', { class: 'pt-num', text: x.total }), h('td', { class: 'pt-num', text: x.correct }), h('td', { class: 'pt-num', text: x.wrong }), h('td', { class: 'pt-num', text: x.skipped }),
        h('td', { class: 'pt-num', text: pct(x.acc) }), h('td', { class: 'pt-barcell' }, bar(x.acc, x.acc == null ? '' : x.acc < 40 ? 'bad' : x.acc < 70 ? 'mid' : 'ok'))))))));
}
const R_SCHOOL = st => st.school || STU_NAME;

/* ---------- Help & Support ---------- */
/* Help & Support: Free and Premium side by side for everyone (same rows as the Membership page, so they never disagree) */
function planCompareCard() {
  const p = P(); let teacher = p.role !== 'student';
  const body = h('div', {}), tabs = h('div', { class: 'pt-seg pt-seg-help', role: 'group', 'aria-label': 'Show plans for' });
  const tick = v => h('td', { class: v ? 'mb-yes' : 'mb-no', 'aria-label': v ? 'Included' : 'Not included', text: v ? '\u2713' : '\u2014' });
  const draw = () => {
    const C = membershipContent(teacher), price = teacher ? 599 : 299;
    tabs.textContent = '';
    [[true, 'Teachers'], [false, 'Students']].forEach(([t, l]) => tabs.append(h('button', { type: 'button', 'aria-pressed': String(t === teacher), text: l, onclick: () => { teacher = t; draw(); } })));
    body.textContent = '';
    body.append(h('div', { class: 'pt-tw mb-tw' }, h('table', { class: 'mb-table' },
      h('thead', {}, h('tr', {}, h('th', { text: '' }), h('th', { text: 'Free' }), h('th', { class: 'mb-prem' }, 'Premium', h('small', { text: '\u20b9' + price + ' / year' })))),
      h('tbody', {}, C.rows.map(([t, f, pr]) => h('tr', { class: f ? null : 'mb-only' }, h('td', { text: t }), tick(f), tick(pr)))))));
  };
  draw();
  return card(h('h2', { text: 'Free and Premium plans' }),
    h('p', { class: 'pt-hint', text: 'What each plan includes. Students on the Avanti list and Avanti teachers get Premium without paying. You can upgrade any time from the profile menu → Membership.' }),
    tabs, body);
}
async function pageHelp() {
  show(head('Help & Support', ''), loading());
  const c = (await rpc('support_contact')) || { email: 'unkganit@gmail.com', phone: '' };
  const p = P(), perm = AU().perm;
  const who = [p.full_name, p.email || (p.avanti_id ? 'ID ' + p.avanti_id : ''), p.role, perm.plan, p.school].filter(Boolean).join(' · ');
  const subject = 'Mathematics Dashboard: ';
  const bodyTxt = 'Hello,\n\nDescribe the problem here (what you did, what you expected, what happened):\n\n\n---\nAccount: ' + who + '\nPage: ' + location.href.replace(/#\/help$/, '') + '\nBrowser: ' + navigator.userAgent;
  const topic = h('select', { class: 'pt-in', id: 'hpTopic' }, ['Problem with sign-in', 'Payment or membership', 'A test or report', 'Wrong question, answer or figure', 'My school or student details', 'Something else'].map(t => h('option', { value: t, text: t })));
  const mailto = () => 'mailto:' + c.email + '?subject=' + encodeURIComponent(subject + topic.value) + '&body=' + encodeURIComponent(bodyTxt);
  const gmail = () => 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(c.email) + '&su=' + encodeURIComponent(subject + topic.value) + '&body=' + encodeURIComponent(bodyTxt);
  const digits = c.phone ? c.phone.replace(/[^\d]/g, '') : '', wa = digits ? (digits.length === 10 ? '91' + digits : digits) : '';
  const faq = [
    ['I cannot sign in with my Student ID.', 'Check the ID and date of birth with your teacher. After 5 wrong tries the ID is locked for 15 minutes.'],
    ['I paid but I am still on Free.', 'Wait two minutes and refresh the page. If it is still Free, email with the payment ID from Membership → Payment history.'],
    ['My school, class or name is wrong.', 'Students: ask your teacher to correct it. Teachers: email us and we will change the school.'],
    ['A question, answer or figure is wrong.', 'Email the question ID (shown in the question menu) and what should be corrected.'],
    ['When do I see the correct answers of a test?', 'Your score, ranks and analysis show as soon as you submit. The correct answers open when the full exam time is over (3 hours after you started a 3-hour paper), even if you submitted early.'],
    ['My internet or power went during a test.', 'The timer pauses by itself and carries on from where it stopped when you open the test again. Your saved answers are kept. Switching tabs or apps is not a pause: it is a warning, and the fifth warning submits the test.']];
  show(head('Help & Support', 'Found a problem or have a question? Write to us and we will get back to you.'),
    h('div', { class: 'pt-grid2 pt-helpgrid' },
      h('div', { class: 'pt-hstack' },
      card(h('h2', { text: 'Contact' }),
        h('div', { class: 'pt-contact' }, h('span', { class: 'pt-cic', text: '✉' }), h('div', {}, h('span', { class: 'pt-hint', text: 'Email' }), h('a', { href: 'mailto:' + c.email, text: c.email }))),
        c.phone ? h('div', { class: 'pt-contact' }, h('span', { class: 'pt-cic', text: '☎' }), h('div', {}, h('span', { class: 'pt-hint', text: 'Mobile' }), h('a', { href: 'tel:+' + wa, text: c.phone }))) : null,
        h('label', { class: 'pt-fld', for: 'hpTopic' }, h('span', { text: 'What is it about?' }), topic),
        h('div', { class: 'pt-actions' },
          h('a', { class: 'btn pri', href: '#', text: '✉ Email me', onclick: e => { e.currentTarget.href = mailto(); } }),
          h('a', { class: 'btn', href: '#', target: '_blank', rel: 'noopener', text: 'Write in Gmail', onclick: e => { e.currentTarget.href = gmail(); } }),
          wa ? h('a', { class: 'btn', href: 'https://wa.me/' + wa + '?text=' + encodeURIComponent('Hello, I need help with the Mathematics Dashboard. ' + who), target: '_blank', rel: 'noopener', text: 'WhatsApp' }) : null,
          c.phone ? h('a', { class: 'btn', href: 'tel:+' + wa, text: '☎ Call' }) : null),
        h('p', { class: 'pt-hint', text: 'The email opens with your account details filled in, so we can help faster.' })),
      card(h('h2', { text: 'Common questions' }), h('div', { class: 'pt-faq' }, faq.map(([q, a]) => h('details', {}, h('summary', { text: q }), h('p', { text: a })))))),
    planCompareCard(),
    window.AvantiBoot ? h('p', { class: 'pt-hver' }, h('button', { type: 'button', class: 'pt-hver-b', title: 'See what changed in each version', onclick: showChangelog },
      'Website v' + window.AvantiBoot.build + ' · ' + window.AvantiBoot.released), h('span', { text: ' · tap to see what changed' })) : null));
}

/* ---------- Admin: approve teachers' schools ---------- */
async function pageApprovals() {
  if (!can('isAdmin')) return show(card(empty('Not available', 'Only Avanti admins can approve schools.')));
  show(head('Teacher approvals', ''), loading());
  const list = await rpc('admin_teachers');
  const pend = list.filter(x => !x.approved && x.school);
  const editTeacher = t => {
    const name = h('input', { type: 'text', class: 'pt-in', id: 'etName', maxlength: 120, value: t.full_name || '', autocomplete: 'off' });
    const sch = schoolSelect('etSchool', t.school, 'Choose a school', true, { notWorking: true }); const msg = h('p', { class: 'pt-msg', role: 'status' });
    const fixedStaff = t.is_staff && /@avantifellows\.org$/i.test(t.email || '');
    const pick = fixedStaff ? null : accountPicker('teacher', t.plan_label, t.premium_until);
    modal('Edit teacher', h('div', {},
      h('p', { class: 'pt-hint', text: 'Signs in with Google: ' + (t.email || '') + (t.is_staff ? ' · Avanti staff' : '') }),
      h('label', { class: 'pt-fld', for: 'etName' }, h('span', { text: 'Full name' }), name),
      h('div', { class: 'pt-fld' }, h('span', { text: 'School' }), sch, h('small', { text: 'Not in the list? Choose "Other" and type it. The approval status stays as it is.' })),
      fixedStaff ? h('p', { class: 'pt-hint', text: 'Account: Avanti staff (@avantifellows.org) always have full access. This cannot be changed.' }) : pick, msg),
      [{ text: 'Cancel', onclick: () => {} }, { text: 'Save changes', pri: true, onclick: close => {
        if (!name.value.trim()) { msg.textContent = 'The name cannot be empty.'; msg.className = 'pt-msg bad'; name.focus(); return false; }
        rpc('admin_update_teacher', { p_user: t.id, p_full_name: name.value.trim(), p_school: sch.value() || null })
          .then(() => pick ? saveAccount({ user_id: t.id }, pick) : null)
          .then(() => { close(); toast('Saved'); schools(true); pageApprovals(); }).catch(e => { msg.textContent = e.message; msg.className = 'pt-msg bad'; });
        return false;
      } }]);
  };
  const act = async (t, action) => {
    let school = null, note = null;
    if (action === 'approve') { school = await promptBox('Approve ' + (t.full_name || t.email), 'School name (correct it if needed)', t.school); if (!school) return; }
    if (action === 'reject') { note = await promptBox('Not approve ' + (t.full_name || t.email), 'Message for the teacher', 'Your school could not be verified. Please choose your correct school, or email us.'); if (note == null) return; }
    if (action === 'revoke' && !await confirmBox('Remove approval?', (t.full_name || t.email) + ' will not see students, add students or make tests until approved again.', 'Remove approval', true)) return;
    try { await rpc('admin_set_teacher_school', { p_user: t.id, p_action: action, p_school: school, p_note: note }); toast({ approve: 'Approved', reject: 'They will choose the school again', revoke: 'Approval removed' }[action]); await AU().refresh(); pageApprovals(); }
    catch (e) { toast(e.message); }
  };
  const row = t => h('tr', {},
    h('td', {}, h('b', { text: t.full_name || '—' }), h('div', { class: 'pt-hint', text: t.email || '' })),
    h('td', {}, t.school ? [h('b', { text: t.school }), h('div', { class: 'pt-hint', text: t.school_known ? 'On the Avanti list · ' + t.students + ' students' : 'New school (not on the Avanti list)' })] : h('span', { class: 'pt-hint', text: 'Not chosen yet' })),
    h('td', { class: 'pt-num', text: t.registered_at || t.created_at ? day(t.registered_at || t.created_at) : '-' }), h('td', { text: t.heard_from || '—' }), h('td', {}, planBadge(t)), h('td', { class: 'pt-num', text: t.premium_since ? day(t.premium_since) : '-' }), h('td', { class: 'pt-num', text: t.tests }),
    h('td', {}, t.is_admin ? badge('Admin', 'ok') : !t.school ? badge('No school yet', 'mute') : t.approved ? badge('Approved', 'ok') : badge('Waiting', 'mid'), t.is_staff && !t.is_admin ? h('div', { class: 'pt-hint', text: 'Avanti staff' }) : null, t.approved && t.approved_by ? h('div', { class: 'pt-hint', text: 'by ' + t.approved_by.split('@')[0] + ' · ' + day(t.approved_at) }) : null),
    h('td', {}, h('div', { class: 'pt-actions pt-nowrap' }, h('button', { type: 'button', class: 'btn', text: 'Edit', onclick: () => editTeacher(t) }),
      t.is_admin || !t.school ? null : t.approved ? h('button', { type: 'button', class: 'btn pt-danger', text: 'Remove approval', onclick: () => act(t, 'revoke') })
      : [h('button', { type: 'button', class: 'btn pri', text: 'Approve', onclick: () => act(t, 'approve') }), h('button', { type: 'button', class: 'btn pt-danger', text: 'Not approve', onclick: () => act(t, 'reject') })])));
  const table = rows => h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Teacher', 'School', 'Date of Registration', 'Heard from', 'Plan', 'Date of Premium purchase', 'Tests', 'Status', ''].map(x => h('th', { text: x })))), h('tbody', {}, rows.map(row))));
  /* long lists start short (owner's order, 30 Dec 2026, v1289): 5 schools and 10 teachers, a button shows the rest; a search always looks through all of them */
  const FIRST_SCH = 5, FIRST_TEA = 10; let schAll = false, teaAll = false, schQ = '', teaQ = '';
  const moreBtn = (n, first, all, what, flip) => (n > first ? h('div', { class: 'pt-actions pt-morerow' }, h('button', { type: 'button', class: 'btn', 'aria-expanded': String(all), text: all ? 'Show only ' + first : 'Show all ' + n + ' ' + what, onclick: flip })) : null);
  const allBody = h('div', {}), allCount = h('span', { class: 'pt-meta' });
  const drawAll = q => { teaQ = q = (q || '').toLowerCase(); const rows = list.filter(t => !q || [t.full_name, t.email, t.school].some(v => String(v || '').toLowerCase().includes(q))), part = q || teaAll ? rows : rows.slice(0, FIRST_TEA);
    allCount.textContent = part.length + ' of ' + list.length + ' teachers'; allBody.textContent = '';
    allBody.append(...(rows.length ? [table(part), q ? null : moreBtn(rows.length, FIRST_TEA, teaAll, 'teachers', () => { teaAll = !teaAll; drawAll(teaQ); })].filter(Boolean) : [empty('No teachers match', 'Change the search.')])); };
  drawAll('');
  const reqAct = async (r, action) => {
    let school = null, note = null;
    if (action === 'approve') { school = await promptBox('Approve the change for ' + (r.full_name || r.email || r.avanti_id), 'New school (correct it if needed)', r.request); if (!school) return; }
    else { note = await promptBox('Reject the change for ' + (r.full_name || r.email || r.avanti_id), 'Message for them', 'Your request to change your school was not approved. Email us if you think this is wrong.'); if (note == null) return; }
    try { await rpc('admin_school_request', { p_user: r.id, p_action: action, p_school: school, p_note: note }); toast(action === 'approve' ? 'School changed' : 'Request rejected'); await AU().refresh(); AU().renderMenu(); pageApprovals(); }
    catch (e) { toast(e.message); }
  };
  const reqTable = rows => h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Name', 'Role', 'School now', 'New school', 'Asked on', ''].map(x => h('th', { text: x })))),
    h('tbody', {}, rows.map(r => h('tr', {},
      h('td', {}, h('b', { text: r.full_name || '—' }), h('div', { class: 'pt-hint', text: r.email || (r.avanti_id ? 'ID ' + r.avanti_id : '') })),
      h('td', { text: (r.role === 'teacher' ? 'Teacher' : 'Student') + ' · ' + (r.plan === 'premium' ? 'Premium' : 'Free') }),
      h('td', { text: r.school }),
      h('td', {}, h('b', { text: r.request }), h('div', { class: 'pt-hint', text: r.school_known ? 'On the Avanti list' : 'New school (not on the Avanti list)' })),
      h('td', { text: day(r.requested_at) }),
      h('td', {}, h('div', { class: 'pt-actions pt-nowrap' }, h('button', { type: 'button', class: 'btn pri', text: 'Approve', onclick: () => reqAct(r, 'approve') }),
        h('button', { type: 'button', class: 'btn pt-danger', text: 'Reject', onclick: () => reqAct(r, 'reject') }))))))));
  const invites = await rpc('admin_teacher_invites').catch(() => []);   /* teachers added before their first sign-in */
  const addTeacher = () => {
    const mail = h('input', { type: 'email', class: 'pt-in', id: 'atMail', placeholder: 'name@gmail.com', autocomplete: 'off' });
    const name = h('input', { type: 'text', class: 'pt-in', id: 'atName', maxlength: 120, autocomplete: 'off' });
    const sch = schoolSelect('atSchool', '', 'Choose a school', true, { notWorking: true }), pick = planPicker('free', null, true, 1, true), msg = h('p', { class: 'pt-msg', role: 'status' });
    modal('Add a teacher', h('div', {}, h('p', { class: 'pt-hint', text: 'The teacher signs in with this Google account. Their school is approved and their plan is set from the first sign-in. If they already have an account, it is updated now.' }),
      h('label', { class: 'pt-fld', for: 'atMail' }, h('span', {}, 'Google email', h('b', { class: 'pt-req', text: ' *' })), mail),
      h('label', { class: 'pt-fld', for: 'atName' }, h('span', {}, 'Full name', h('b', { class: 'pt-req', text: ' *' })), name),
      h('div', { class: 'pt-fld' }, h('span', { text: 'School' }), sch, h('small', { text: 'Not in the list? Choose "Other" and type it.' })), pick, msg),
      [{ text: 'Cancel', onclick: () => {} }, { text: 'Add teacher', pri: true, onclick: close => {
        if (!mail.value.trim() || !name.value.trim()) { msg.textContent = 'Please fill in the email and the name.'; msg.className = 'pt-msg bad'; return false; }
        const v = pick.value(); msg.textContent = 'Saving…'; msg.className = 'pt-msg';
        rpc('admin_add_teacher', { p_email: mail.value.trim(), p_full_name: name.value.trim(), p_school: sch.value() || null, p_plan: v.plan, p_until: v.until })
          .then(r => { close(); toast(r.status === 'updated' ? 'Teacher updated' : 'Teacher added. The plan starts when they first sign in.'); schools(true); pageApprovals(); })
          .catch(e => { msg.textContent = e.message; msg.className = 'pt-msg bad'; });
        return false;
      } }]);
  };
  const cancelInvite = async i => { if (!await confirmBox('Cancel this invite?', i.email + ' will sign up as a normal new user.', 'Cancel invite', true)) return; try { await rpc('admin_cancel_teacher_invite', { p_email: i.email }); toast('Invite cancelled'); pageApprovals(); } catch (e) { toast(e.message); } };
  const reqs = await rpc('admin_school_requests').catch(() => []);
  const roleReqs = (await rpc('admin_role_requests').catch(() => [])) || [];
  const roleAct = async (r, action) => { try { await rpc('admin_role_request', { p_id: r.id, p_action: action }); toast(action === 'approve' ? 'Role changed' : 'Request rejected'); pageApprovals(); } catch (e) { toast(e.message); } };
  /* students who signed up with Google and chose their school themselves: their school needs approval too */
  const pstu = await rpc('admin_pending_students').catch(() => []);
  /* Avanti IDs blocked from ID sign-in after too many wrong tries: the admin can unblock one */
  const blockedCard = blockedAvantiCard();
  /* Schools: rename (or merge into another) and delete */
  const sch = await rpc('admin_schools').catch(() => []);
  const editSchool = async s => {
    const nn = await promptBox('Edit school', 'School name (type the name of another school to merge the two)', s.school);
    if (!nn || nn.trim() === s.school) return;
    const other = sch.find(x => x.school.toLowerCase() === nn.trim().toLowerCase() && x.school !== s.school);
    if (other && !await confirmBox('Merge schools?', 'Everyone and everything in "' + s.school + '" moves to "' + other.school + '".', 'Merge')) return;
    try { await rpc('admin_rename_school', { p_old: s.school, p_new: nn.trim() }); toast(other ? 'Schools merged' : 'School renamed'); schools(true); await AU().refresh(); pageApprovals(); } catch (e) { toast(e.message); }
  };
  const delSchool = async s => {
    if (s.list_students) { toast(s.list_students + ' students on the student list belong to this school. Edit the school to move them first.'); return; }
    if (!await confirmBox('Delete "' + s.school + '"?', (s.teachers + s.google_students) + ' teachers / students who chose it must choose their school again, and its ' + s.tests + ' tests are switched off.', 'Delete school', true)) return;
    try { await rpc('admin_delete_school', { p_school: s.school }); toast('School deleted'); schools(true); await AU().refresh(); pageApprovals(); } catch (e) { toast(e.message); }
  };
  const schBody = h('div', {});
  const drawSch = q => { schQ = q = (q || '').toLowerCase(); const rows = sch.filter(s => !q || s.school.toLowerCase().includes(q)), part = q || schAll ? rows : rows.slice(0, FIRST_SCH); schBody.textContent = '';
    schBody.append(rows.length ? h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['School', 'Students (list)', 'Google students', 'Teachers', 'Tests', ''].map(x => h('th', { text: x })))),
      h('tbody', {}, part.map(s => h('tr', {}, h('td', {}, h('b', { text: s.school })), h('td', { class: 'pt-num', text: s.list_students }), h('td', { class: 'pt-num', text: s.google_students }),
        h('td', { class: 'pt-num', text: s.teachers }), h('td', { class: 'pt-num', text: s.tests }),
        h('td', {}, h('div', { class: 'pt-actions pt-nowrap' }, h('button', { type: 'button', class: 'btn', text: 'Edit', onclick: () => editSchool(s) }),
          h('button', { type: 'button', class: 'btn pt-danger', text: 'Delete', onclick: () => delSchool(s) })))))))) : empty('No schools match', 'Change the search.'));
    const mb = q ? null : moreBtn(rows.length, FIRST_SCH, schAll, 'schools', () => { schAll = !schAll; drawSch(schQ); }); if (mb) schBody.append(mb); };
  drawSch('');
  const stuTable = rows => h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Student', 'School', 'Class', 'Date of Registration', 'Date of birth', ''].map(x => h('th', { text: x })))),
    h('tbody', {}, rows.map(s => h('tr', {},
      h('td', {}, h('b', { text: s.full_name || '—' }), h('div', { class: 'pt-hint', text: s.email || '' })),
      h('td', {}, h('b', { text: s.school }), h('div', { class: 'pt-hint', text: s.school_known ? 'On the Avanti list' : 'New school (not on the Avanti list)' })),
      h('td', { text: [s.class, s.stream].filter(Boolean).join(' · ') || '-' }), h('td', { class: 'pt-num', text: s.registered_at || s.created_at ? day(s.registered_at || s.created_at) : '-' }), h('td', { class: 'pt-num', text: s.dob ? String(s.dob).slice(0, 10).split('-').reverse().join('-') : '-' }),
      h('td', {}, h('div', { class: 'pt-actions pt-nowrap' }, h('button', { type: 'button', class: 'btn pri', text: 'Approve', onclick: () => act(s, 'approve') }),
        h('button', { type: 'button', class: 'btn pt-danger', text: 'Not approve', onclick: () => act(s, 'reject') }))))))));
  show(head('Approvals', pend.length + ' teachers and ' + pstu.length + ' students waiting · ' + list.filter(x => x.approved).length + ' approved · ' + list.length + ' teachers' + (reqs.length ? ' · ' + reqs.length + ' school change' + (reqs.length === 1 ? '' : 's') : ''),
      h('button', { type: 'button', class: 'btn pri', text: '+ Add a teacher', onclick: addTeacher })),
    invites.length ? card(h('h2', { text: 'Added, not signed in yet' }), h('p', { class: 'pt-hint', text: 'These teachers get their school and plan the first time they sign in with Google.' }),
      h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Teacher', 'School', 'Plan', 'Added', ''].map(x => h('th', { text: x })))),
        h('tbody', {}, invites.map(i => h('tr', {}, h('td', {}, h('b', { text: i.full_name || '—' }), h('div', { class: 'pt-hint', text: i.email })), h('td', { text: i.school || '—' }), h('td', {}, planBadge({ plan_label: i.plan, premium_until: i.premium_until })), h('td', { text: day(i.created_at) }),
          h('td', {}, h('button', { type: 'button', class: 'btn pt-danger', text: 'Cancel', onclick: () => cancelInvite(i) })))))))) : null,
    roleReqs.length ? card(h('h2', { text: 'Role change requests (' + roleReqs.length + ')' }), h('p', { class: 'pt-hint', text: 'Free accounts that chose the wrong role. Approving switches the role; the person fills in the new details at the next sign-in.' }),
      h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Person', 'School', 'Change', 'Note', ''].map(x => h('th', { text: x })))),
        h('tbody', {}, roleReqs.map(r => h('tr', {}, h('td', {}, h('b', { text: r.full_name || '—' }), h('div', { class: 'pt-hint', text: r.email || '' })), h('td', { text: r.school || '—' }), h('td', { text: r.from_role + ' → ' + r.to_role }), h('td', { text: r.note || '' }),
          h('td', {}, h('div', { class: 'pt-actions pt-nowrap' }, h('button', { type: 'button', class: 'btn pri', text: 'Approve', onclick: () => roleAct(r, 'approve') }), h('button', { type: 'button', class: 'btn pt-danger', text: 'Reject', onclick: () => roleAct(r, 'reject') }))))))))) : null,
    reqs.length ? card(h('h2', { text: 'School change requests' }), h('p', { class: 'pt-hint', text: 'Teachers and students cannot change their school themselves. Approving moves them to the new school; for teachers this also approves the new school.' }), reqTable(reqs)) : null,
    h('p', { class: 'pt-hint', text: 'Every school choice needs your approval: teachers, Avanti staff and students. Until then a teacher cannot see or add students or make tests, and a student cannot see or take tests. Not approving asks them to choose the school again.' }),
    card(h('h2', { text: 'Teachers waiting for approval' }), pend.length ? table(pend) : empty('Nothing waiting', 'New teachers appear here after they choose their school.')),
    card(h('h2', { text: 'Students waiting for approval (' + pstu.length + ')' }), pstu.length ? stuTable(pstu) : empty('Nothing waiting', 'Students who sign up with Google and choose their school appear here. Students you or their teacher added are approved already.')),
    card(h('div', { class: 'pt-ct' }, h('h2', { text: 'Schools (' + sch.length + ')' })),
      h('p', { class: 'pt-hint', text: 'Edit renames a school everywhere (students, teachers, tests, results); typing the name of another school merges the two. Delete works when no student on the student list belongs to the school.' }),
      h('div', { class: 'pt-frow' }, h('input', { type: 'search', class: 'pt-in', placeholder: 'Search schools', 'aria-label': 'Search schools', oninput: e => drawSch(e.target.value.trim()) })), schBody),
    card(h('div', { class: 'pt-ct' }, h('h2', { text: 'All teachers' }), allCount),
      h('div', { class: 'pt-frow' }, h('input', { type: 'search', class: 'pt-in', placeholder: 'Search name, email or school', 'aria-label': 'Search teachers', oninput: e => drawAll(e.target.value.trim()) })), allBody),
    blockedCard);
}

/* Admin, Approvals page: Avanti IDs that cannot sign in with ID + date of birth right now (too many wrong tries), with Unblock */
function blockedAvantiCard() {
  const body = h('div', {}, loading('Loading blocked IDs…')), count = h('span', { class: 'pt-meta' });
  let list = [], q = '';
  const search = h('input', { type: 'search', class: 'pt-in', placeholder: 'Search Avanti ID, name or school', 'aria-label': 'Search blocked Avanti IDs', oninput: e => { q = e.target.value.trim().toLowerCase(); draw(); } });
  const unblock = async (x, btn) => {
    if (!await confirmBox('Unblock ' + x.avanti_id + '?', (x.full_name || 'This student') + ' can sign in with the Avanti ID and date of birth again at once.', 'Unblock')) return;
    btn.disabled = true;
    try { await AU().rpc('admin_unlock_avanti', { p_id: x.avanti_id }); toast('Unblocked ' + x.avanti_id); load(); } catch (e) { btn.disabled = false; toast(e.message); }
  };
  function draw() {
    const rows = list.filter(x => !q || [x.avanti_id, x.full_name, x.school].some(v => String(v || '').toLowerCase().includes(q)));
    count.textContent = list.length ? rows.length + ' of ' + list.length + ' blocked' : '';
    body.textContent = '';
    if (!list.length) { body.append(empty('No Avanti ID is blocked', 'An ID is blocked for a while after too many wrong sign-in tries. Blocked IDs appear here.')); return; }
    body.append(rows.length ? h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Avanti ID', 'Student', 'School', 'Wrong tries (15 min)', 'Wrong tries (24 h)', ''].map(x => h('th', { text: x })))),
      h('tbody', {}, rows.map(x => { const b = h('button', { type: 'button', class: 'btn pri', text: 'Unblock' }); b.addEventListener('click', () => unblock(x, b));
        return h('tr', {}, h('td', {}, h('b', { text: x.avanti_id })), h('td', { text: x.full_name || '—' }), h('td', { text: x.school || '—' }), h('td', { class: 'pt-num', text: x.fails_15m == null ? '—' : String(x.fails_15m) }), h('td', { class: 'pt-num', text: x.fails_24h == null ? '—' : String(x.fails_24h) }), h('td', {}, b)); }))))
      : empty('No blocked ID matches', 'Change the search.'));
  }
  async function load() {
    body.textContent = ''; body.append(loading('Loading blocked IDs…'));
    try { const r = await AU().rpc('admin_locked_avanti'); list = Array.isArray(r) ? r : []; draw(); }
    catch (e) { body.textContent = ''; body.append(errorBox('Could not load the blocked Avanti IDs (' + (e.message || 'error') + ').', load)); }
  }
  load();
  return card(h('div', { class: 'pt-ct' }, h('h2', { text: 'Blocked Avanti IDs' }), count),
    h('p', { class: 'pt-hint', text: 'Avanti IDs that cannot sign in with ID and date of birth right now, after too many wrong tries. Unblock lets the student try again at once.' }),
    h('div', { class: 'pt-frow' }, search, h('button', { type: 'button', class: 'btn', text: 'Refresh', onclick: () => load() })), body);
}

/* Footer: website version → list of updates (changelog.json) */
async function showChangelog() {
  const body = h('div', { class: 'pt-chlog' }, loading());
  modal('What changed on the website', body, [{ text: 'Close', pri: true, onclick: () => {} }]);
  try {
    const list = await fetch('changelog.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
    const cur = window.AvantiBoot && window.AvantiBoot.build;
    body.textContent = '';
    list.forEach(e => body.append(h('section', { class: 'pt-chv' }, h('div', { class: 'pt-ct' }, h('h3', { text: 'Version ' + e.v }), e.v === cur ? badge('You are using this', 'ok') : h('span', { class: 'pt-hint', text: e.date })),
      e.v === cur ? h('p', { class: 'pt-hint', text: e.date }) : null, h('ul', { class: 'pt-feats' }, e.items.map(t => h('li', { text: t }))))));
  } catch (x) { body.textContent = ''; body.append(errorBox('Could not load the list of updates. Check your internet connection.')); }
}
/* the marking of a personal test made from the dashboard lists: the latest scheme of that exam (MCQ marks); null = the JEE Main default */
async function testRule(examName) {
  const k = schemeExam({ 'CBSE Class 12 Boards': 'CBSE 12', 'CBSE': 'CBSE 12', 'CUET-UG': 'CUET' }[examName] || examName || 'JEE Main'), SC = await schemes(), sc = SC[k] || SC['JEE Main'];
  return Object.assign({ exam: SC[k] ? k : 'JEE Main' }, mcqRule(sc));
}
window.AvantiPortal = { exitExam, testRule, guardExam, dropMenu, icons: IC, showChangelog, shareReady, route, leave: () => leave(false), saveWorksheet, createTestFrom, onboard, profileMissing, newAccount };
if (AU() && AU().profile && TE()) route();
})();
