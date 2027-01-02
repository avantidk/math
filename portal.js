/* अंक-IT · Mathematics Dashboard · account pages, tests and results.
   Everything here reads and writes Supabase (tables with row-level security, and database functions).
   Routes (address bar hash):
     #/profile  #/membership  #/personal (My Performance)  #/modes (Tests/Exams)  #/report/<attempt>  #/t/<code> (take a test)  #/worksheets  #/care (care.js)
     admin only (admin.js): #/others  #/users; here: #/create  #/edit/<test>  #/my-tests  #/results/<test>
   One kind of account (owner's order, 1 Jan 2027): a learner. No teachers, students, schools or approvals. */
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
/* Emails (welcome, receipt, Premium ends soon) are queued by the database; right after an action that can queue one, ask the Edge Function send-emails to send it
   (a scheduled job also does this every 8 hours, so a failure here only delays the email). */
const EMAIL_RPCS = new Set(['save_my_profile', 'admin_set_plan']);
let flushT = 0;
function flushEmails() {
  clearTimeout(flushT);
  flushT = setTimeout(async () => {
    try { const a = AU(), { data } = await sb().auth.getSession(), tok = data.session && data.session.access_token; if (!tok) return;
      await fetch(a.url + '/functions/v1/send-emails', { method: 'POST', headers: { apikey: a.key, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: '{}' }); } catch (e) { /* the scheduled job sends it */ }
  }, 2500);
}
/* a new account has its welcome email queued at the first sign-in: ask once to send it */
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
const CLASSES = ['11', '12', 'Dropper'];   /* only until the database sends its own list: class_list() in schema.sql */
const className = v => (/^\d/.test(v) ? 'Class ' + v : v);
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
  v.classList.toggle('pt-full', /^#\/(users|others|care)\b/.test(location.hash));   /* the admin's tables use the whole width */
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
function nope(title, text) { show(card(empty(title, text, link('#/membership', 'See Premium', 'btn pt-gold')))); }
const P = () => AU().profile || {};
const can = k => !!(AU().perm && AU().perm[k]);

/* ---------- router ---------- */
/* addresses of the time with teachers, students and schools: the page that replaced each */
const OLD_ROUTES = { tests: '#/modes', reports: '#/personal', students: '#/users', student: '#/users', approvals: '#/users', 'add-student': '#/users', school: '#/personal' };
/* a page in a file of its own, loaded when it is opened the first time */
const lazy = (file, name, page) => async (arg, r) => { show(loading()); await fresh(loadOnce(file)); return window[name].page(KIT, page || arg, page ? arg : r); };
const LOADED = {};
const loadOnce = file => LOADED[file] || (LOADED[file] = window.AvantiBoot.loadScript(file + '?v=' + window.AvantiBoot.build).catch(e => { delete LOADED[file]; throw new Error('This page did not load. Check your internet connection and try again.'); }));
const adminPage = page => (arg, r) => { if (!can('isAdmin')) { location.replace('#/personal'); return; } return lazy('admin.js', 'AvantiAdmin', page)(arg, r); };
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
  const moved = OLD_ROUTES[r]; if (moved) { location.replace(moved); return; }
  const pages = { profile: pageProfile, membership: pageMembership, care: lazy('care.js', 'AvantiCare'), others: adminPage('others'), users: adminPage('users'), report: pageReport, t: pageTake,
    create: pageCreate, edit: pageCreate, personal: pagePersonal, modes: pageModes, dpps: () => tabRoute('lib'), pyps: () => tabRoute('pyq'), handouts: () => tabRoute('ho'), qb: () => tabRoute('qb'), help: pageHelp, 'my-tests': pageMyTests, results: pageResults, worksheets: pageWorksheets, 'ws-edit': pageWsEdit };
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

/* ---------- Edit Profile: one form for everybody; every field may be left blank and changed at any time ---------- */
const DOING = ['Student', 'Teacher', 'Working', 'Other'];   /* only information: it changes no right */
const WEEK = () => { const p = P(); return p.plan_label === 'trial' && p.trial_until ? AU().dayOf(p.trial_until) : ''; };
function profileForm(p, o) {
  const msg = h('p', { class: 'pt-msg', role: 'status' });
  const fld = (label, input, hint) => h('label', { class: 'pt-fld', for: input.id }, h('span', { text: label }), input.id === 'pfMobile' ? h('div', { class: 'pt-mob' }, h('span', { class: 'pt-mob-cc', text: '+91' }), input) : input, hint ? h('small', { text: hint }) : null);
  const sel = (id, list, val, name) => { const x = h('select', { id, class: 'pt-in' }, h('option', { value: '', text: 'Choose…' }), list.map(v => h('option', { value: v, text: name ? name(v) : v }))); x.value = val || ''; return x; };
  const txt = (id, val, max, ph, ac) => h('input', { id, class: 'pt-in', type: 'text', maxlength: max, value: val || '', placeholder: ph || null, autocomplete: ac || 'off' });
  const F = { full_name: txt('pfName', p.full_name, 120, '', 'name'),
    mobile: h('input', { id: 'pfMobile', class: 'pt-in', type: 'tel', inputmode: 'numeric', maxlength: 14, placeholder: '10-digit mobile number', value: String(p.mobile || '').replace(/^\+91/, ''), autocomplete: 'tel-national' }),
    occupation: sel('pfDoing', DOING, p.occupation), institute: txt('pfInst', p.institute, 160, 'Where you study or work', 'organization'),
    class: sel('pfClass', p.classes || CLASSES, p.class, className), heard_from: sel('pfHeard', HEARD, p.heard_from) };
  const btn = h('button', { type: 'submit', class: 'btn pri' + (o.big ? ' pt-big' : ''), text: o.submitText || 'Save profile' });
  const save = async vals => {
    btn.disabled = true; const t0 = btn.textContent; btn.textContent = 'Saving…'; msg.textContent = ''; msg.className = 'pt-msg';
    try { await rpc('save_my_profile', { p: vals }); await AU().refresh(); msg.textContent = 'Saved.'; msg.classList.add('ok'); if (o.onSaved) o.onSaved(); }
    catch (x) { msg.textContent = 'Could not save: ' + x.message; msg.classList.add('bad'); }
    btn.disabled = false; btn.textContent = t0;
  };
  const form = h('form', { class: 'pt-form', onsubmit: e => {
    e.preventDefault(); const v = {}; Object.keys(F).forEach(k => { v[k] = F[k].value.trim(); });
    const mob = v.mobile.replace(/[\s()-]/g, '').replace(/^(\+91|91|0)(?=[6-9]\d{9}$)/, '');
    if (mob && !/^[6-9]\d{9}$/.test(mob)) { msg.textContent = 'Please enter a 10-digit Indian mobile number, or leave the field blank.'; msg.className = 'pt-msg bad'; F.mobile.focus(); return; }
    save(v);
  } },
    fld('Full name', F.full_name, 'Shown on your results.'), fld('Mobile Number', F.mobile, 'Only to reach you about your account.'),
    fld('What are you doing?', F.occupation), h('div', { class: 'pt-row2' }, fld('School / College', F.institute), fld('Class', F.class)),
    p.heard_from ? null : fld('Where did you hear about us?', F.heard_from),
    h('p', { class: 'pt-hint', text: 'Every field is optional. You can change everything later in Edit Profile.' }),
    h('div', { class: 'pt-actions' }, btn, o.skip ? h('button', { type: 'button', class: 'btn', text: 'Skip for now', onclick: () => save({ full_name: p.full_name || '' }) }) : null), msg);
  return form;
}
/* The one form right after the sign-up */
function onboard(root, done) {
  const p = P(); root.textContent = '';
  root.append(h('div', { class: 'lg' },
    h('header', { class: 'lg-head' }, h('img', { src: 'img/ankit-logo-dark-sm.png?v=920', alt: 'अंक-IT', width: 139, height: 52 }), h('h1', { text: 'Welcome' + (p.full_name ? ', ' + p.full_name.split(' ')[0] : '') }),
      h('p', { text: 'Your account is ready and it is free.' })),
    h('main', { class: 'lg-main lg-wide' }, h('section', { class: 'lg-card pt-onb' },
      WEEK() ? h('div', { class: 'pt-week', role: 'note' }, h('b', { text: '7 days free to use all Premium features.' }), h('span', { text: 'They are open for you until ' + WEEK() + '. If you like it, buy Premium (Rs. 365 a year). Nothing is charged by itself.' })) : null,
      h('h2', { text: 'Tell us a little about you' }),
      profileForm(p, { big: true, submitText: 'Continue', skip: true, onSaved: done }),
      h('button', { type: 'button', class: 'lg-btn lg-ghost', text: 'Logout', onclick: () => AU().signOut() })))));
}
async function pageProfile() {
  const p = P(), perm = AU().perm, plan = p.plan_label;
  const ro = (label, value) => h('div', { class: 'pt-fld' }, h('span', { text: label }), h('div', { class: 'pt-ro', text: value || '—' }));
  const account = card(h('h2', { text: 'Account' }),
    ro('Signed in as', p.email || (p.avanti_id ? 'Avanti ID ' + p.avanti_id : p.telegram ? 'Telegram' : '')),
    ro('Plan', perm.isAdmin ? 'Admin (full access)' : { free: 'Free', trial: 'Premium features, free until ' + AU().dayOf(p.trial_until), premium: 'Premium until ' + AU().dayOf(p.premium_until), staff: 'Avanti staff: Premium included', avanti: 'Avanti: Premium included' }[plan]),
    h('div', { class: 'pt-actions' }, plan === 'free' || plan === 'trial' ? link('#/membership', 'See Premium', 'btn pt-gold') : null, h('button', { type: 'button', class: 'btn', text: 'Logout', onclick: () => AU().signOut() })));
  show(head('Edit Profile', 'Every field is optional. Your name appears on your results.'), h('div', { class: 'pt-grid2' }, card(h('h2', { text: 'Your details' }), profileForm(p, {})), account));
}

/* ---------- Membership (Razorpay) ---------- */
/* ---------- Membership: one plan for everybody ---------- */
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
  chat: MI('<path d="M4 5.5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>'),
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
const PLAN = {
    eyebrow: 'One plan for everybody', title: 'Practise more. Know where you stand.',
    lead: 'Practice questions, DPPs, every handout, solved PDFs, and someone to talk to whenever you need guidance.',
    feats: [
      ['pdf', 'Practice questions and DPPs', 'All practice questions from books and sheets, ready-made DPPs and the Mix DPP Maker, with answer keys and full solutions.'],
      ['target', 'Mocks your way', 'Chapter-wise and full-length mocks and your own tests with PYQs, practice questions or a mix, and a difficulty slider.'],
      ['phone', 'Every handout, offline', 'View all handwritten handouts and keep the PDFs on your phone to practise without the internet.'],
      ['print', 'Solved PDFs', 'Papers, chapters and DPPs as PDFs with worked solutions, ready to print.'],
      ['trophy', 'Your rank', 'See where you stand among everyone who took the test, with the average and the top score.'],
      ['chat', 'I am with you', 'Ask about studies, stress, career or anything else, as often as you need. Ankit reads and answers.']
    ],
    rows: [['All previous year questions with answers and solutions', 1, 1], ['Every test: past papers, mocks and your own tests (from PYQs)', 1, 1], ['Question-wise review and topic analysis', 1, 1], ['PDFs of past papers and previous year questions, with answer key', 1, 1], ['First Class 11 and Class 12 handouts to view', 1, 1], ['Learn, Textbook Solutions and Games', 1, 1],
      ['I am with you: questions you can ask', '3', 'No limit'],
      ['Practice questions (Non-PYQs) from books and sheets, with solutions', 0, 1], ['DPPs and the Mix DPP Maker with practice questions', 0, 1], ['PDFs of practice questions', 0, '50 questions a day'], ['PDFs with worked solutions (papers, chapters, DPPs)', 0, 1], ['Other learners’ solutions and comments under each question', 0, 1], ['Practice or mixed questions in any test (Free: PYQs only)', 0, 1], ['All handouts to view and download', 0, 1], ['Saved sheets', 0, 1], ['Rank, average and top score', 0, 1]],
    faq: [['How does the free week work?', 'Every new account can use all Premium features free for 7 days. No payment details are asked, and nothing is charged by itself: after the week your account is simply Free.'],
      ['Which PDFs are free?', 'Past papers and previous year questions, with the answer key. PDFs with worked solutions, practice questions, DPPs and handouts are part of Premium.'],
      ['Why is there a limit of 50 practice questions a day in PDFs?', 'So that you stay focused on solving and do not spend your time collecting PDFs. On the website you can practise as many questions as you like.'],
      ['I have an Avanti ID. Do I need to pay?', 'No. Students on the Avanti list get Premium free. Sign in with your Avanti ID.'],
      ['Can I use it on my phone?', 'Yes. Everything works on phones, and PDFs open in any PDF app.'], ['Is the payment refundable?', 'No. A payment is final once it goes through, so try the free week first.']]
};
const tick = v => h('td', { class: v ? 'mb-yes' : 'mb-no', 'aria-label': v ? (v === 1 ? 'Included' : null) : 'Not included', text: v === 1 ? '\u2713' : v || '\u2014' });
const planTable = price => h('div', { class: 'pt-tw mb-tw' }, h('table', { class: 'mb-table' }, h('thead', {}, h('tr', {}, h('th', { text: '' }), h('th', { text: 'Free' }), h('th', { class: 'mb-prem' }, 'Premium', h('small', { text: '₹' + price + ' / year' })))),
  h('tbody', {}, PLAN.rows.map(([t, f, pr]) => h('tr', { class: f ? null : 'mb-only' }, h('td', { text: t }), tick(f), tick(pr))))));
const priceOf = () => Math.round((P().price_paise || 36500) / 100);
async function pageMembership() {
  const p = P(), plan = AU().perm.plan;
  show(loading());
  const { data: pays } = await fresh(sb().from('payments').select('order_id,payment_id,amount_paise,status,created_at,paid_at').order('created_at', { ascending: false }).limit(20));
  const price = priceOf(), perDay = (price / 365).toFixed(2).replace(/\.?0+$/, ''), C = PLAN;
  const trial = p.plan_label === 'trial', included = plan === 'staff' || p.is_avanti, active = p.plan_label === 'premium';
  const daysLeft = active && p.premium_until ? Math.max(0, Math.ceil((Date.parse(p.premium_until) - Date.now()) / 864e5)) : 0;
  const msg = h('p', { class: 'pt-msg mb-msg', role: 'status' });
  const payBtn = () => h('button', { type: 'button', class: 'btn pt-gold mb-cta', onclick: e => pay(e.currentTarget, msg) }, active ? 'Renew for 1 more year · ₹' + price : 'Get Premium · ₹' + price);
  const trust = h('ul', { class: 'mb-trust' }, [['lock', 'Secure payment by Razorpay'], ['upi', 'UPI, cards, net banking'], ['bolt', 'Starts instantly'], ['cal', '1 year · no auto-renewal']].map(([i, t]) => h('li', {}, h('span', { html: MICON[i] }), t)).concat(h('li', {}, h('span', { html: MICON.lock }), h('a', { href: '/refund-policy', target: '_blank', rel: 'noopener', text: 'No refund once paid' }))));
  const heroText = included
    ? [h('span', { class: 'mb-eyebrow', text: plan === 'staff' ? 'Avanti staff' : 'Avanti' }), h('h1', { text: 'Premium is included for you' }),
       h('p', { class: 'mb-lead', text: plan === 'staff' ? 'Your @avantifellows.org account has full access to everything. No payment is needed.' : 'Students on the Avanti list get Premium free. Everything below is already yours.' })]
    : active
      ? [h('span', { class: 'mb-eyebrow', text: C.eyebrow }), h('h1', { text: 'You are on Premium' }),
         h('p', { class: 'mb-lead', text: 'Active until ' + day(p.premium_until) + ' (' + daysLeft + ' day' + (daysLeft === 1 ? '' : 's') + ' left). Renewing adds one more year on top of the time you have left.' }), h('div', { class: 'mb-buy' }, payBtn(), msg)]
      : [h('span', { class: 'mb-eyebrow', text: C.eyebrow }), h('h1', { text: C.title }), h('p', { class: 'mb-lead', text: C.lead }),
         h('p', { class: 'mb-week' }, h('b', { text: '7 days free to use all Premium features.' }), trial ? ' They are open for you until ' + AU().dayOf(p.trial_until) + '. If you like it, buy Premium: your year starts when you pay.' : ' Your free week is over. If you liked it, buy Premium.'),
         h('div', { class: 'mb-price' }, h('span', { class: 'mb-cur', text: '₹' }), h('strong', { text: price }), h('span', { class: 'mb-per' }, h('b', { text: 'for 1 year' }), h('small', { text: 'about ₹' + perDay + ' a day' }))),
         h('div', { class: 'mb-buy' }, payBtn(), msg)];
  const hero = h('section', { class: 'mb-hero' }, h('div', { class: 'mb-hero-text' }, heroText, included ? null : trust), h('div', { class: 'mb-hero-art', html: HERO_ART }));
  const feats = h('section', { class: 'mb-sec' }, h('h2', { class: 'mb-h2', text: included || active ? 'What you get with Premium' : 'Everything you get with Premium' }),
    h('div', { class: 'mb-feats' }, C.feats.map(([i, t, d]) => h('article', { class: 'mb-feat' }, h('span', { class: 'mb-ic', html: MICON[i] }), h('h3', { text: t }), h('p', { text: d })))));
  const compare = h('section', { class: 'mb-sec' }, h('h2', { class: 'mb-h2', text: 'Free and Premium, side by side' }), planTable(price));
  const steps = h('section', { class: 'mb-sec mb-steps' }, [['1', 'Pay with UPI or card', 'Razorpay opens. Pay ₹' + price + ' with GPay, PhonePe, Paytm, a card or net banking.'], ['2', 'Premium starts at once', 'The server checks the payment and switches your account to Premium in seconds.'], ['3', 'Use it for a full year', 'Valid for 365 days. It does not renew by itself, and no card details are saved.']]
    .map(([n, t, d]) => h('div', { class: 'mb-step' }, h('span', { class: 'mb-n', text: n }), h('div', {}, h('h3', { text: t }), h('p', { text: d })))));
  const faq = h('section', { class: 'mb-sec' }, h('h2', { class: 'mb-h2', text: 'Questions' }), h('div', { class: 'pt-faq' },
    C.faq.concat([['Will it renew automatically?', 'No. Premium lasts one year from the day you pay. Renew whenever you want; extra time is added on top.'],
      ['Money was taken but I am still on Free.', 'Wait two minutes and refresh the page. If it is still Free, write to us from Contact Us with the payment ID shown below in Payment history.']])
      .map(([q, a]) => h('details', {}, h('summary', { text: q }), h('p', { text: a })))));
  const band = included || active ? null : h('section', { class: 'mb-band' }, h('div', {}, h('h2', { text: 'Ready to practise smarter?' }), h('p', { text: '₹' + price + ' for a full year · about ₹' + perDay + ' a day' })), payBtn());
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
  const still = P().plan_label === 'trial' ? ' Your free week goes on as before.' : AU().perm.plan === 'premium' ? ' Your Premium has not changed.' : ' You are still on the Free plan.';   /* a renewal that is not paid leaves the running Premium as it is */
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
        catch (e) { msg.textContent = 'We could not confirm the payment yet: ' + e.message.replace(/[.\s]+$/, '') + '. If money was taken, Premium starts automatically within a few minutes.'; msg.classList.add('bad'); busy(false); }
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

/* ---------- Saved sheets ---------- */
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
  if (!can('worksheets')) return nope('Saved sheets are part of Premium', 'Keep question lists and sheets here and download them whenever you need them.');
  show(head('Saved sheets', 'The sheets and question lists you kept.'), loading());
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
    empty('Nothing saved yet', 'Make a sheet in the Mix DPP Maker, or open a question list, and press "Save".', link('#d/dpp/maker', 'Open the Mix DPP Maker', 'btn pri'));
  show(head('Saved sheets', list.length + ' worksheet' + (list.length === 1 ? '' : 's') + ' · the sheets and question lists you kept'), body);
}
async function saveWorksheet(ids, name) {
  if (!can('worksheets')) { toast('Saved sheets are part of Premium.'); return; }
  let list = []; try { list = await myWorksheets(); } catch (e) { /* save as new */ }
  const title = h('input', { type: 'text', class: 'pt-in', value: name || 'Worksheet', maxlength: 200 });
  const pick = h('select', { class: 'pt-in' }, h('option', { value: '', text: 'A new worksheet' }), list.map(w => h('option', { value: w.id, text: 'Add to: ' + w.title + ' (' + w.question_ids.length + ')' })));
  const tf = h('label', { class: 'pt-fld' }, h('span', { text: 'Worksheet title' }), title);
  pick.addEventListener('change', () => { tf.hidden = !!pick.value; });
  const body = h('div', { class: 'pt-form' }, list.length ? h('label', { class: 'pt-fld' }, h('span', { text: 'Save in' }), pick) : null, tf,
    h('p', { class: 'pt-hint', text: ids.length + ' question' + (ids.length === 1 ? '' : 's') + ' ticked. A worksheet can hold up to 300 questions.' }));
  modal('Save', body, [{ text: 'Cancel', onclick: () => {} }, { text: 'Save', pri: true, onclick: () => {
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
      if (error) toast('Could not save the worksheet: ' + error.message); else { toast('Saved "' + t + '" (' + Math.min(ids.length, 300) + ' questions' + (ids.length > 300 ? ', the first 300 of ' + ids.length : '') + ') in Saved sheets.'); AU().renderMenu(); }
    });
  } }]);
}
/* Edit a saved worksheet: title, order of questions, remove questions, add questions by ID */
async function pageWsEdit(id) {
  if (!can('worksheets')) return nope('Saved sheets are part of Premium', 'Keep question lists and sheets here and download them whenever you need them.');
  show(head('Edit worksheet', ''), loading());
  const { data: w, error } = await fresh(sb().from('worksheets').select('id,title,question_ids,updated_at').eq('id', id).maybeSingle());
  if (error) throw new Error(error.message);
  if (!w) return show(head('Edit worksheet', ''), empty('Worksheet not found', 'It may have been deleted.', h('button', { type: 'button', class: 'btn pri', text: 'Back to Saved sheets', onclick: () => { location.hash = '#/worksheets'; } })));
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
    if (!ids.length) { toast('A worksheet needs at least one question. Delete it from Saved sheets instead.'); return; }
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
      h('p', { class: 'pt-hint', text: 'To add questions from the Question Bank, tick them there and press "Save", then choose this worksheet.' })),
    h('div', { class: 'pt-wse-head' }, h('h3', { text: 'Questions' }), count), list,
    h('div', { class: 'pt-wse-bar' }, h('button', { type: 'button', class: 'btn', text: 'Cancel', onclick: cancel }), h('button', { type: 'button', class: 'btn pri', text: 'Save changes', onclick: e => save(e.currentTarget) })));
  draw();
}
let PREFILL = null;
/* why there is a limit for practice questions in files, and how many are left today; stands beside the download buttons */
function npNote() {
  const n = h('b', { text: '' }), el = h('p', { class: 'np-left' }, n, 'Files hold up to 50 practice questions a day. This keeps you focused: solve first, collect less. Practising here has no limit.');
  const put = v => { n.textContent = v == null ? '' : v + ' of 50 left today. '; };
  if (can('isAdmin')) { el.textContent = ''; return el; }
  if (can('pdf')) rpc('np_pdf_left').then(put).catch(() => {});
  const on = e => { if (!el.isConnected) { window.removeEventListener('avanti-np-left', on); return; } put(e.detail); }; window.addEventListener('avanti-np-left', on);
  return el;
}
function createTestFrom(ids, name) {
  if (!can('isAdmin')) { toast('Only the admin makes tests for everybody. Use Tests/Exams to make a test for yourself.'); return; }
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
async function pageCreate(arg, r) {
  if (!can('isAdmin')) { location.replace('#/modes/custom'); return; }
  show(head(r === 'edit' ? 'Edit test' : 'Create Test', 'Loading the question bank…'), loading('Loading the question bank…'));
  const B = await fresh(TE().bank()); CHN = B.chapters;
  const all = B.qs.filter(gradable);
  const S = { title: '', mins: 60, pos: 4, neg: 1, active: true, sel: [], id: null, locked: false };
  if (r === 'edit') {
    const { data: t, error } = await fresh(sb().from('tests').select('*').eq('id', arg).maybeSingle());
    if (error || !t) { show(errorBox(error ? error.message : 'Test not found.', null)); return; }
    Object.assign(S, { id: t.id, code: t.code, title: t.title, mins: t.duration_min, pos: +t.marks_correct, neg: +t.marks_wrong, active: t.is_active, sel: t.questions });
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
    const seg = h('div', { class: 'seg pt-seg' }, [['all', 'Question Bank'], ['dpp', 'DPPs (practice)'], ['pyq', 'PYQs'], ['ws', 'Saved sheet']].map(([k, t]) =>
      h('button', { type: 'button', 'aria-pressed': String(F.src === k), text: t, onclick: async () => { const was = fx(); F.src = k; if (fx() !== was) { F.chs.clear(); F.tp = ''; } F.page = 0; F.paper = ''; if (k === 'ws' && !wsList) { wsList = await myWorksheets().catch(() => []); } drawFilters(); drawResults(); } })));
    filt.append(seg);
    if (F.src === 'ws') {
      const s = h('select', { class: 'pt-in', 'aria-label': 'Worksheet', onchange: e => { F.ws = e.target.value; F.page = 0; drawResults(); } }, h('option', { value: '', text: (wsList || []).length ? 'Choose a saved sheet…' : 'No saved sheets yet' }), (wsList || []).map(w => h('option', { value: w.id, text: w.title + ' (' + w.question_ids.length + ')' })));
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
    if (S.locked) { toast('This test has been taken already, so its questions cannot change.'); return; }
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
      audience: 'all', is_active: fAct.checked, questions: S.sel.map(q => ({ id: q.id, type: q.type, q: q.q, o: q.o, a: q.a, ch: q.ch, chn: q.chn, tp: q.tp, f: q.f || null })) };
    const bad = !row.title ? 'Give the test a title.' : !(row.duration_min >= 1 && row.duration_min <= 600) ? 'Duration must be 1 to 600 minutes.' : !(row.marks_correct > 0) ? 'Marks for a correct answer must be more than 0.' : row.marks_wrong < 0 ? 'Negative marks cannot be below 0.' : !S.sel.length ? 'Add at least one question.' : '';
    if (bad) { const st = /questions?\.$|^Add at least/.test(bad) ? 2 : 1; if (st === 1) { m1.textContent = bad; m1.className = 'pt-msg bad'; } else { toast(bad); } goStep(st); return; }
    if (S.locked) { delete row.questions; delete row.marks_correct; delete row.marks_wrong; }
    saveBtn.disabled = true; saveBtn.textContent = 'Saving…';
    const q = S.id ? sb().from('tests').update(row).eq('id', S.id).select('id,code').single() : sb().from('tests').insert(row).select('id,code').single();
    const { data, error } = await q;
    saveBtn.disabled = false; saveBtn.textContent = S.id ? 'Save changes' : 'Save test';
    if (error) { msg.textContent = 'Could not save: ' + error.message; msg.classList.add('bad'); return; }
    S.id = data.id; S.code = data.code;
    toast(row.is_active ? 'Saved. Everybody now sees this test in Tests/Exams and on the dashboard.' : 'Saved. Switch it on when it should be shown.'); location.hash = '#/my-tests';
  }
  const saveBtn = h('button', { type: 'button', class: 'btn pri', text: S.id ? 'Save changes' : 'Save test', onclick: save });
  fPos.addEventListener('input', () => { drawSel(); drawFoot(); }); fMins.addEventListener('input', drawFoot);
  /* three steps: 1 details, 2 add questions, 3 review and save */
  let step = 1;
  const m1 = h('p', { class: 'pt-msg', role: 'alert' });
  const check1 = () => !fTitle.value.trim() ? 'Give the test a title.'
    : !(parseInt(fMins.value, 10) >= 1 && parseInt(fMins.value, 10) <= 600) ? 'Duration must be 1 to 600 minutes.' : !(parseFloat(fPos.value) > 0) ? 'Marks for a correct answer must be more than 0.' : (parseFloat(fNeg.value) || 0) < 0 ? 'Negative marks cannot be below 0.' : '';
  const sec1 = h('div', { class: 'pt-step pt-s1' },
    card(h('h2', { text: 'The test' }), fld('Test title', fTitle), h('p', { class: 'pt-hint', text: 'A test you make here is for everybody: it stands in a highlighted box in Tests/Exams and on the dashboard of every account.' })),
    h('div', { class: 'pt-s1-right' }, card(h('h2', { text: 'Time and marking' }),
      h('div', { class: 'pt-row3' }, fld('Duration (minutes)', fMins), fld('Marks if correct', fPos), fld('Negative marks', fNeg, 'For a wrong MCQ answer')),
      h('label', { class: 'pt-switch', for: 'ctAct' }, fAct, h('span', { text: 'Active: everybody sees the test and can take it now' })),
      S.locked ? h('p', { class: 'pt-note', text: 'This test has been taken already, so the questions and marks are locked. You can still change the title, the time and on/off.' }) : null, m1)));
  const sec2 = h('div', { class: 'pt-step pt-q2' },
    h('aside', { class: 'pt-q2-side' }, card(h('h2', { text: 'Find questions' }), filt)),
    h('div', { class: 'pt-q2-main' }, card(h('h2', { text: 'Add questions' }), h('p', { class: 'pt-hint', text: 'Tap Add on a question. Only MCQ, MSQ and numerical questions with an answer key can be used.' }), resHead, results, pager)));
  const reviewCard = card(h('h2', { text: 'Review' }), h('div', { class: 'pt-sum', id: 'ctSum' }));
  const sec3 = h('div', { class: 'pt-step pt-s3' }, reviewCard,
    card(selHead, selBox, h('div', { class: 'pt-actions' },
      h('button', { type: 'button', class: 'btn', text: 'Save', onclick: () => { if (!S.sel.length) { toast('Add questions first'); return; } saveWorksheet(S.sel.map(x => x.id), fTitle.value.trim() || 'Worksheet'); } }),
      S.sel.length && !S.locked ? h('button', { type: 'button', class: 'btn', text: 'Clear all', onclick: async () => { if (await confirmBox('Remove all questions?', 'The selected list will be emptied.', 'Clear', true)) { S.sel = []; drawSel(); drawResults(); drawFoot(); } } }) : null), msg));
  const stepper = h('ol', { class: 'pt-steps', 'aria-label': 'Steps' }), foot = h('div', { class: 'pt-foot' });
  const secs = [sec1, sec2, sec3], NAMES = ['Details', 'Questions', 'Review and save'];
  function drawSum() {
    const box = document.getElementById('ctSum'); if (!box) return; const pos = parseFloat(fPos.value) || 0, neg = parseFloat(fNeg.value) || 0;
    box.textContent = '';
    [['Title', fTitle.value.trim() || '—'], ['For', 'Everybody'],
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
  show(head(S.id ? 'Edit test' : 'Create Test', 'Three quick steps: details, questions, review.', link('#/my-tests', 'Tests for everybody', 'btn')),
    wiz);
  /* the bar is fixed to the bottom of the screen and lined up with the page block (sticky can fail inside scrolling parents) */
  let ro = null;   /* stopped when the page is left (it was never disconnected: one more observer on every visit) */
  const alignFoot = () => { if (!wiz.isConnected) { window.removeEventListener('resize', alignFoot); if (ro) { ro.disconnect(); ro = null; } return; } const r = wiz.getBoundingClientRect(); foot.style.left = Math.max(0, r.left) + 'px'; foot.style.width = r.width + 'px'; };
  window.addEventListener('resize', alignFoot); if (window.ResizeObserver) { ro = new ResizeObserver(alignFoot); ro.observe(wiz); }
  drawFilters(); drawSel(); goStep(1); alignFoot();
}

/* ---------- Admin: the tests for everybody ---------- */
async function pageMyTests() {
  if (!can('isAdmin')) { location.replace('#/modes'); return; }
  show(head('Tests for everybody', ''), loading());
  const list = await rpc('my_tests');
  const top = head('Tests for everybody', list.length ? list.length + ' test' + (list.length === 1 ? '' : 's') : '', link('#/create', '+ Create Test', 'btn pri'));
  if (!list.length) { show(top, card(empty('No tests yet', 'A test you make here is shown to every account, in Tests/Exams and on the dashboard.', link('#/create', 'Create Test', 'btn pri')))); return; }
  const toggle = async t => { const { error } = await sb().from('tests').update({ is_active: !t.is_active }).eq('id', t.id); if (error) toast('Could not change: ' + error.message); else { toast(t.is_active ? 'Test switched off: nobody sees it now.' : 'Test activated.'); pageMyTests(); } };
  const del = async t => {
    if (!await confirmBox('Delete "' + t.title + '"?', 'The test, its link and ' + (t.submitted ? 'all ' + t.submitted + ' results' : 'any results') + ' will be deleted for good. Export the CSV first if you need it.', 'Delete', true)) return;
    const { error } = await sb().from('tests').delete().eq('id', t.id); if (error) toast('Could not delete: ' + error.message); else { toast('Test deleted'); pageMyTests(); }
  };
  const preview = async t => { const { data, error } = await sb().from('tests').select('title,questions').eq('id', t.id).single(); if (error) { toast(error.message); return; } previewQs(data.title, data.questions, true); };
  const rename = async t => { const nt = await promptBox('Rename test', 'Title', t.title); if (!nt || nt === t.title) return; const { error } = await sb().from('tests').update({ title: nt }).eq('id', t.id); if (error) toast('Could not rename: ' + error.message); else { toast('Test renamed'); pageMyTests(); } };
  /* the question IDs of a test: the same export / share menu as Saved sheets */
  const idsOf = async t => { const { data, error } = await sb().from('tests').select('questions').eq('id', t.id).single(); if (error) { toast(error.message); return null; } const qs = data.questions || [], pos = +t.marks_correct || 0; const nSec = {}; t._max = qs.reduce((a, q) => { const m = q.m || {}, c = q.mc != null && q.mc !== '' ? +q.mc : m.c != null ? +m.c : pos, k = q.sec || ''; if (+m.max) { nSec[k] = (nSec[k] || 0) + 1; if (nSec[k] > +m.max) return a; } return a + c; }, 0); /* the real maximum: every question's own marks; "any 5 of 10" counts 5 */ return qs.map(q => q.id).filter(Boolean); };
  /* the line under the title of an exported test: questions, time, marks, +/- marking and the date it was created */
  const infoOf = t => { const n = +t.n_questions || 0, pos = +t.marks_correct || 0, neg = +t.marks_wrong || 0, mx = t._max != null ? t._max : n * pos; /* the test's own maximum (every question's own marks, set by idsOf), not questions x the default marks */ return ['Questions: ' + n, 'Time: ' + t.duration_min + ' min', 'Maximum marks: ' + num(mx, 2), 'Marking: +' + num(pos, 2) + ' / \u2212' + num(neg, 2), 'Date: ' + day(t.created_at)]; };
  const subOf = () => '';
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
    onclick: e => dropMenu(e.currentTarget, [{ icon: IC.eye, text: 'Preview', onclick: () => preview(t) }, { icon: IC.edit, text: 'Edit', onclick: () => { location.hash = '#/edit/' + t.id; } }, { icon: IC.rename, text: 'Rename', onclick: () => rename(t) },
         { icon: IC.power, text: t.is_active ? 'Deactivate' : 'Activate', red: t.is_active, good: !t.is_active, sub: t.is_active ? 'Nobody sees it any more' : 'Everybody can take it', onclick: () => toggle(t) }, '-', { icon: IC.del, text: 'Delete', bad: true, onclick: () => del(t) }]) });
  show(top, h('div', { class: 'pt-cards' }, list.map(t => card(
    h('div', { class: 'pt-ct pt-cthead' }, h('div', { class: 'pt-tt' }, h('h3', { text: t.title }), t.is_active ? badge('Active', 'ok') : badge('Inactive', 'mute')), moreBtn(t)),
    h('p', { class: 'pt-meta', text: [t.n_questions + ' questions', t.duration_min + ' min', '+' + num(t.marks_correct, 2) + ' / −' + num(t.marks_wrong, 2)].join(' · ') }),
    h('p', { class: 'pt-meta' }, h('b', { text: t.submitted }), ' submitted', t.in_progress ? ' · ' + t.in_progress + ' writing now' : '', ' · created ' + day(t.created_at)),
    h('div', { class: 'pt-actions pt-tact' },
      link('#/results/' + t.id, 'Results', 'btn'),
      exportBtn(t))))));
}

/* ---------- My Performance: every account takes past papers for itself ---------- */
const PAPER_EXAMS = ['JEE Main', 'JEE Advanced', 'IIT-JEE', 'AIEEE', 'KCET', 'NDA', 'IAT', 'CBSE 12', 'ISC 12', 'CUET-UG', 'IIT JAM', 'CUET-PG', 'CSIR-NET', 'GATE'];
const PAPER_LABEL = { 'JEE Main': 'JEE Main', 'JEE Advanced': 'JEE Advanced', 'IIT-JEE': 'IIT-JEE (2000–2012)', 'AIEEE': 'AIEEE (2002–2012)', 'KCET': 'KCET', 'NDA': 'NDA', 'IAT': 'IAT', 'CBSE 12': 'CBSE Class 12', 'ISC 12': 'ISC Class 12', 'CUET-UG': 'CUET-UG', 'IIT JAM': 'IIT JAM (Mathematics)', 'CUET-PG': 'CUET-PG (Mathematics)', 'CSIR-NET': 'CSIR-NET (Mathematics)', 'GATE': 'GATE (Mathematics)' };
/* the exam logos of the paper picker (img/exams/<name>.webp); a missing logo falls back to the exam's initials */
const PAPER_LOGO = { 'JEE Main': 'jee-main', 'JEE Advanced': 'jee-advanced', 'IIT-JEE': 'iit-jee', 'AIEEE': 'aieee', 'KCET': 'kcet', 'NDA': 'nda', 'IAT': 'iat', 'CBSE 12': 'cbse', 'ISC 12': 'isc', 'CUET-UG': 'cuet-ug', 'IIT JAM': 'iit-jam', 'CUET-PG': 'cuet-pg', 'CSIR-NET': 'csir-net', 'GATE': 'gate' };
const examOfQ = x => x.e === 'JAM' ? 'IIT JAM' : x.e === 'CPG' ? 'CUET-PG' : x.e === 'NET' ? 'CSIR-NET' : x.e === 'GATE' ? 'GATE' : x.e === 'CBSE' ? 'CBSE 12' : x.e === 'ISC' ? 'ISC 12' : /^CUET/.test(x.e || '') ? 'CUET-UG' : x.e === 'KCET' ? 'KCET' : x.e === 'IAT' ? 'IAT' : x.e === 'NDA' ? 'NDA' : x.e === 'Adv' ? (x.y < 2013 ? 'IIT-JEE' : 'JEE Advanced') : (x.y < 2013 ? 'AIEEE' : 'JEE Main');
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
  'CUET-PG': { duration_min: 90, n_questions: 75, rules: { types: { MCQ: { c: 4, w: 1 } }, mix: { MCQ: 75 } } },
  'CSIR-NET': { duration_min: 180, n_questions: 120, rules: { types: { MCQ: { c: 3, w: 0.75 }, MSQ: { c: 4.75, w: 0 } }, sections: { A: { c: 2, w: 0.5, max: 15 }, B: { c: 3, w: 0.75, max: 25 }, C: { c: 4.75, w: 0, max: 20 } }, mix: { MCQ: 40, MSQ: 20 } } },
  'GATE': { duration_min: 180, n_questions: 65, rules: { types: { MCQ: { c: 2, w: 0.67 }, MSQ: { c: 2, w: 0 }, Numerical: { c: 2, w: 0 } }, mix: { MCQ: 32, MSQ: 14, Numerical: 19 } } },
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
/* a question as it is stored inside a test (the answer key stays on the server; the browser never gets ids or keys during a test) */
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
const byLabel = (a, b) => /65\(B\)/.test(a.label) - /65\(B\)/.test(b.label) || a.label.localeCompare(b.label);   /* CBSE 65(B), the paper for visually impaired candidates, comes after the regular sets */
function papersOf(B, exam) {
  const pm = new Map();
  B.qs.forEach(x => { if (x.s === 'P' && x.p && examOfQ(x) === exam) { const k = paperKey(x); if (!pm.has(k)) pm.set(k, Object.assign(paperInfo(x), { exam, qs: [] })); pm.get(k).qs.push(x); } });
  return [...pm.values()].sort((a, b) => b.t - a.t || a.sh - b.sh || byLabel(a, b));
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
const PAPER_YEARS = { 'JEE Main': yrs(2013, 2026), 'JEE Advanced': yrs(2013, 2026), 'IIT-JEE': yrs(2000, 2012), 'AIEEE': yrs(2002, 2012), 'KCET': yrs(2017, 2026), 'NDA': yrs(2020, 2026), 'IAT': yrs(2017, 2026), 'CBSE 12': yrs(2024, 2026), 'ISC 12': [2026, 2025, 2024, 2023, 2020], 'CUET-UG': [2026, 2024, 2023], 'IIT JAM': yrs(2020, 2026), 'CUET-PG': yrs(2022, 2026), 'CSIR-NET': yrs(2024, 2026), 'GATE': yrs(2021, 2026) };
let PP_SEL = { exam: 'JEE Main', year: 0 };   /* the exam and year last chosen in this visit (0 = none, or all years) */
async function paperPicker(arg) {
  const want = (arg || '').slice(4);   /* #/modes/pyq: the paper picker alone (Previous Year Papers); #/modes/pyq/<paper key> (from the public page of a paper) shows that paper first */
  /* the paper picker opens at once (exams and years); the question list loads behind it while the student chooses the year */
  let B = null, SC = SCHEME_FALLBACK;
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
  drawPapers();
  const startCard = card(h('h2', { text: 'Choose a paper' }), h('p', { class: 'pt-hint', text: 'Pick the exam, then the year and the paper. You see the instructions and the marking scheme first; the timer starts only when you press Start.' }), examBar, yearBar, paperBox);
  show(modeBanner('PYP', 'Previous Year Papers', 'Every question of the real paper, with the real time and marking.'), startCard);
    try { const [b, s] = await Promise.all([TE().bank(), schemes()]); B = b; SC = s; CHN = B.chapters;
      if (want) { const e = PAPER_EXAMS.find(x => papers(x).some(isWanted)); if (e) { exam = e; year = +papers(e).find(isWanted).qs[0].y || 0; } }
      if (paperBox.isConnected) { drawPapers(); const w = paperBox.querySelector('.pp-want'); if (w) w.scrollIntoView({ block: 'center' }); } }
    catch (e) { if (paperBox.isConnected) { paperBox.textContent = ''; paperBox.append(errorBox((e && e.message) || 'Check your connection and try again.', () => paperPicker(arg))); } }
}
/* ---------- Tests: five ways to start a test (v975) ----------
   1 Create Your Personal Test · 2 Previous Year Actual Exam · 3 Chapterwise Mock Test · 4 Similar & Sure-Shot Questions · 5 Full-Length Mock.
   Every test is made for the person alone and starts at once. The marks and the time come from the exam's official scheme (table
   marking_schemes); the server stamps them on each question, so they cannot be changed from the browser. */
const isFree = () => { const p = AU().perm; return !(p.premium || p.staff || p.isAdmin); };
/* the sections of each exam's latest paper, shown in the summary of a test */
const PAPER_SHAPE = { 'JEE Main': 'Section A: 20 MCQ \u00b7 Section B: 5 numerical value questions, all compulsory', 'KCET': '60 MCQ, no negative marking', 'NDA': '120 MCQ', 'IAT': '15 MCQ', 'CUET-PG': '75 MCQ (+4, \u22121)', 'CSIR-NET': 'Part A: any 15 of 20 (+2, \u22120.5) \u00b7 Part B: any 25 of 40 (+3, \u22120.75) \u00b7 Part C: any 20 of 60, one or more correct (+4.75, no negative)', 'GATE': '65 questions: 10 General Aptitude, 55 Mathematics (MCQ, MSQ, numerical), 1 or 2 marks each', 'IIT JAM': 'Section A: 30 MCQ (1 or 2 marks, \u22121/3 or \u22122/3) \u00b7 Section B: 10 MSQ (2 marks, no negative) \u00b7 Section C: 20 numerical (1 or 2 marks, no negative)',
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
  { k: 'pyq', t: 'Previous Year Papers', d: 'Sit a real paper, shift by shift: every question in its real order, the real time and the real marking.', tags: ['JEE · CBSE · ISC · CUET-UG', 'KCET · NDA · IAT', 'JAM · CUET-PG · NET · GATE', 'Real marking'], tone: 'blue' },
  { k: 'chapter', t: 'Chapter Wise Mock', d: 'Pick one chapter and get a timed test of its questions, sized for the exam you aim at.', tags: ['JEE · CBSE · CUET-UG · KCET · NDA · IAT', 'Any chapter'], tone: 'green' },
  { k: 'sure', t: 'Must Solve / Similar Questions', d: 'Only the questions that came again and again in JEE, plus the sure-shot ones.', tags: ['High yield', 'All chapters or one'], tone: 'gold' },
  { k: 'custom', t: 'Create Your Practice Test', d: 'You decide the chapters, the source, the difficulty, the number of questions and the time.', tags: ['Your own mix', 'Any chapter'], tone: 'violet' },
  { k: 'full', t: 'Full Length Mock', d: 'A whole exam: chapters mixed, with the official duration, question count and marking.', tags: ['Official timing', 'All chapters'], tone: 'rose' }];
const modeBanner = (kick, title, sub, ...actions) => h('section', { class: 'tx-banner' }, h('div', { class: 'tx-b-in' }, h('span', { class: 'tx-kick', text: kick }), h('h1', { text: title }), sub ? h('p', { text: sub }) : null), h('div', { class: 'tx-b-act' }, link('#/modes', '‹ Tests/Exams', 'btn tx-ghost'), actions));
/* The tests made by the admin for everybody (rows of admin_tests()), in a highlighted box: Tests/Exams and the dashboard. Nothing is shown when there are none. */
function adminTests(list) {
  if (!list || !list.length) return null;
  return h('section', { class: 'at-box', 'aria-label': 'Tests by अंक-IT' }, h('div', { class: 'at-h' }, h('h2', { text: 'Tests by अंक-IT' }), h('p', { text: 'Made for everybody. Take the test and see your result.' })),
    h('ul', { class: 'at-l' }, list.map(t => { const done = t.attempt_status === 'submitted', on = t.attempt_status === 'in_progress';
      return h('li', {}, h('div', {}, h('b', { text: t.title }), h('small', { text: [t.n_questions + ' questions', t.duration_min + ' min', num(t.max_marks, 2) + ' marks', day(t.created_at)].join(' · ') })),
        done ? h('span', { class: 'at-s', text: num(t.score, 2) + ' / ' + num(t.max_score, 2) }) : null,
        can('isAdmin') ? link('#/my-tests', 'Manage', 'btn') : link(done ? '#/report/' + t.attempt_id : '#/t/' + t.code, done ? 'Result' : on ? 'Resume' : 'Start', 'btn ' + (done ? '' : 'pri'))); })));
}
async function pageModes(arg) {
  if (/^pyq(\/|$)/.test(arg)) return paperPicker(arg);
  if (arg === 'custom') return modeCustom();
  if (arg === 'chapter') return modeChapter();
  if (arg === 'sure') return modeSure();
  if (arg === 'full') return modeFull();
  /* every kind of test is open to every plan; only the choice of Non-PYQ or Mix questions inside a test is part of Premium */
  const free = isFree();
  show(loading());
  const made = await rpc('admin_tests').catch(e => { if (e === STALE) throw e; return []; });
  show(head('Tests/Exams', 'Choose how you want to be tested. Every result stays in your own account.', link('#/personal', 'My Performance', 'btn pri'), can('isAdmin') ? link('#/my-tests', 'Tests for everybody', 'btn') : null),
    adminTests(made),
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
  const EXN = { Main: 'JEE Main', AIEEE: 'AIEEE (2002\u20132012)', Adv: 'JEE Advanced', IIT: 'IIT-JEE (2000\u20132012)', KCET: 'KCET', NDA: 'NDA', IAT: 'IAT', CBSE: 'CBSE Class 12', ISC: 'ISC Class 12', CUET: 'CUET-UG', JAM: 'IIT JAM', CPG: 'CUET-PG', NET: 'CSIR-NET', GATE: 'GATE' };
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
/* ---------- Admin: results of one test ---------- */
/* a real Excel file from a table. A text that starts like a formula (=HYPERLINK(...), +, -, @) gets a ' in front: it must never run in Excel. */
const safeCell = v => (typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? "'" + v : v == null ? '' : v);
async function saveXlsx(name, cols, rows) {
  await loadXlsx();
  const X = window.XLSX, ws = X.utils.aoa_to_sheet([cols].concat(rows.map(r => r.map(safeCell))));
  ws['!cols'] = cols.map((c, i) => ({ wch: Math.min(44, Math.max(String(c).length + 2, ...rows.slice(0, 300).map(r => String(r[i] == null ? '' : r[i]).length + 1))) })); ws['!autofilter'] = { ref: ws['!ref'] };
  const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Table'); X.writeFile(wb, name.replace(/[^\w-]+/g, '_').slice(0, 80) + '.xlsx');
}
let XLSX_P = null;
function loadXlsx() { if (!XLSX_P) XLSX_P = new Promise((res, rej) => { if (window.XLSX) return res(); const sc = document.createElement('script'); sc.src = 'vendor/xlsx-0.18.5.full.min.js'; sc.onload = res; sc.onerror = () => { XLSX_P = null; rej(new Error('Could not load the Excel tools. Check your internet connection.')); }; document.head.append(sc); }); return XLSX_P; }
async function pageResults(id) {
  if (!can('isAdmin')) { location.replace('#/personal'); return; }
  if (!/^[0-9a-f-]{36}$/i.test(id || '')) { location.hash = '#/my-tests'; return; }
  show(head('Results', ''), loading('Loading results…'));
  const R = await rpc('test_results', { p_test: id });
  const t = R.test, s = R.summary || {}, st = R.students || [];
  const fname = t.title.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const exportStudents = () => saveXlsx(fname + '_results', ['Rank', 'Name', 'Avanti ID', 'Score', 'Max score', 'Correct', 'Wrong', 'Skipped', 'Accuracy %', 'Time (min:sec)', 'Tab switches', 'Submitted at'],
    st.map(x => [x.rank, x.name, x.avanti_id, +x.score, +x.max_score, x.correct, x.wrong, x.skipped, x.accuracy == null ? '' : +x.accuracy, mmss(x.time_taken_sec), x.tab_switches, when(x.submitted_at)])).catch(e => toast(e.message));
  const exportQs = () => saveXlsx(fname + '_questions', ['Q', 'Question ID', 'Chapter', 'Topic', 'Answers', 'Correct', 'Wrong', 'Skipped', 'Correct %', 'Average seconds'],
    (R.questions || []).map(q => [q.pos, q.qid, q.chapter, q.topic, q.total, q.correct, q.wrong, q.skipped, +q.correct_pct, +q.avg_time_sec])).catch(e => toast(e.message));
  const top = head(t.title, t.n_questions + ' questions · ' + t.duration_min + ' min · max ' + num(t.max_score, 2) + ' marks' + (t.is_active ? '' : ' · inactive'),
    h('button', { type: 'button', class: 'btn pri', text: 'Export to Excel', disabled: !st.length, onclick: exportStudents }), link('#/my-tests', 'Tests for everybody', 'btn'));
  if (!st.length) { show(top, card(empty('No results yet', (s.in_progress ? s.in_progress + ' are writing the test now. ' : '') + 'Results appear here when somebody submits the test.'))); return; }
  const maxD = Math.max(1, ...R.distribution.map(d => d.count));
  const dist = card(h('h2', { text: 'Score distribution' }), h('p', { class: 'pt-hint', text: 'People by percentage of the maximum score' }),
    h('div', { class: 'pt-hist', role: 'img', 'aria-label': 'Score distribution chart' }, R.distribution.map(d => h('div', { class: 'pt-hcol', title: d.from + '–' + d.to + '%: ' + d.count + ' people' },
      h('span', { class: 'pt-hv', text: d.count || '' }), h('span', { class: 'pt-hb', style: 'height:' + (d.count / maxD * 100) + '%' }), h('span', { class: 'pt-hl', text: d.from + (d.from === 90 ? '+' : '') })))));
  let filter = '';
  const tbody = h('tbody', {});
  const drawRows = () => {
    tbody.textContent = '';
    st.filter(x => !filter || (String(x.name || '') + ' ' + (x.avanti_id || '')).toLowerCase().includes(filter)).forEach(x => tbody.append(h('tr', { class: 'pt-click', tabindex: '0', onclick: () => { location.hash = '#/report/' + x.attempt_id; }, onkeydown: e => { if (e.key === 'Enter') location.hash = '#/report/' + x.attempt_id; } },
      h('td', { class: 'pt-num', text: x.rank }), h('td', {}, h('b', { text: x.name || 'Unnamed' }), x.avanti_id ? h('div', { class: 'pt-hint', text: x.avanti_id }) : null),
      h('td', { class: 'pt-num' }, h('b', { text: num(x.score, 2) }), ' / ' + num(x.max_score, 2)), h('td', { class: 'pt-num', text: x.correct + ' / ' + x.wrong + ' / ' + x.skipped }),
      h('td', { class: 'pt-num', text: pct(x.accuracy) }), h('td', { class: 'pt-num', text: mmss(x.time_taken_sec) }), h('td', { class: 'pt-num' + (x.tab_switches > 2 ? ' pt-warnc' : ''), text: x.tab_switches }))));
  };
  const table = card(h('div', { class: 'pt-ct' }, h('h2', { text: 'Results (ranked)' }), h('input', { type: 'search', class: 'pt-in pt-search', placeholder: 'Search name or Avanti ID', 'aria-label': 'Search people', oninput: e => { filter = e.target.value.trim().toLowerCase(); drawRows(); } })),
    h('p', { class: 'pt-hint', text: 'Rank: higher score first, then less time. Click a name to open the report.' }),
    h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Rank', 'Name', 'Score', 'C / W / S', 'Accuracy', 'Time', 'Tab switches'].map(x => h('th', { text: x })))), tbody)));
  drawRows();
  const qs = card(h('div', { class: 'pt-ct' }, h('h2', { text: 'Question-wise correctness' }), h('button', { type: 'button', class: 'btn', text: 'Export to Excel', onclick: exportQs })),
    h('div', { class: 'pt-legend' }, h('span', { class: 'lg-c', text: 'Correct' }), h('span', { class: 'lg-w', text: 'Wrong' }), h('span', { class: 'lg-s', text: 'Skipped' })),
    h('div', { class: 'pt-qbars' }, (R.questions || []).map(q => h('div', { class: 'pt-qbar' }, h('b', { text: 'Q' + q.pos }),
      h('span', { class: 'pt-stack', title: q.correct + ' correct, ' + q.wrong + ' wrong, ' + q.skipped + ' skipped' },
        h('span', { class: 'c', style: 'width:' + (100 * q.correct / q.total) + '%' }), h('span', { class: 'w', style: 'width:' + (100 * q.wrong / q.total) + '%' }), h('span', { class: 's', style: 'width:' + (100 * q.skipped / q.total) + '%' })),
      h('span', { class: 'pt-num', text: pct(q.correct_pct) }), h('span', { class: 'pt-hint pt-qtp', text: q.topic || '' })))));
  const tps = card(h('h2', { text: 'Topic-wise weak areas' }), h('p', { class: 'pt-hint', text: 'Weakest first: share of all answers in the topic that were correct.' }),
    h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, ['Topic', 'Chapter', 'Correct', 'Accuracy (attempted)', ''].map(x => h('th', { text: x })))),
      h('tbody', {}, (R.topics || []).map(x => h('tr', {}, h('td', {}, h('b', { text: x.topic })), h('td', { text: x.chapter || '—' }), h('td', { class: 'pt-num', text: pct(x.correct_pct) }), h('td', { class: 'pt-num', text: pct(x.accuracy) }), h('td', { class: 'pt-barcell' }, bar(x.correct_pct, x.correct_pct < 40 ? 'bad' : x.correct_pct < 70 ? 'mid' : 'ok'))))))));
  show(top,
    h('div', { class: 'pt-stats' }, stat('Submitted', s.submitted, s.in_progress ? s.in_progress + ' writing now' : null), stat('Average', num(s.average, 2), 'of ' + num(t.max_score, 2)), stat('Highest', num(s.top, 2)), stat('Median', num(s.median, 2)), stat('Accuracy', pct(s.accuracy)), stat('Average time', mmss(s.avg_time_sec))),
    dist, table, qs, tps);
}

/* ---------- Results lists (My Performance): filters PYQ / Non-PYQ, exam, class and test type; 20 per page ---------- */
const RES_PAGE = 20;
const KEY_EXAM = { Main: 'JEE Main', Adv: 'JEE Advanced', KCET: 'KCET', NDA: 'NDA', IAT: 'IAT', CBSE: 'CBSE 12', ISC: 'ISC 12', CUET: 'CUET', JAM: 'IIT JAM', CPG: 'CUET-PG', NET: 'CSIR-NET', GATE: 'GATE' };
const EXAM_RE = [[/jee\s*adv|advanced/i, 'JEE Advanced'], [/iit-?jee/i, 'IIT-JEE'], [/aieee/i, 'AIEEE'], [/jee\s*main/i, 'JEE Main'], [/kcet|karnataka cet/i, 'KCET'], [/\bnda\b/i, 'NDA'], [/\biat\b|iiser/i, 'IAT'], [/cbse/i, 'CBSE 12'], [/\bisc\b/i, 'ISC 12'], [/cuet.?pg/i, 'CUET-PG'], [/cuet/i, 'CUET'], [/\bjam\b/i, 'IIT JAM'], [/csir|\bnet\b/i, 'CSIR-NET'], [/\bgate\b/i, 'GATE']];
const SRC_NAME = { P: 'PYQ', PYQ: 'PYQ', N: 'Non-PYQ', 'Non-PYQ': 'Non-PYQ', Practice: 'Non-PYQ', M: 'Mixed', Mix: 'Mixed', Mixed: 'Mixed' };
/* what kind of test a result is: the database's own fields when it sends them (test_type, source, exam, class), otherwise read from the paper key and the title */
function resMeta(x) {
  const k = String(x.paper_key || ''), t = String(x.title || ''), pk = /^(Main|Adv|KCET|NDA|IAT|CBSE|CUET|JAM|CPG|NET|GATE)[|-]/.exec(k);   /* a past paper: its file name (Adv-2026-Paper-1-acebf6), or e|y|p in older tests */
  const kind = x.test_type || (/^chapter-/.test(k) || /^chapter test/i.test(t) ? 'Chapter test' : /^sure-/.test(k) || /^must solve/i.test(t) ? 'Must Solve / Similar' : /^full-/.test(k) || /full length mock/i.test(t) ? 'Full length mock'
    : k === 'custom' || /^practice test|paper \d practice$/i.test(t) ? 'Practice test' : k.includes('|') || pk || (/\b(19|20)\d{2}\b/.test(t) && EXAM_RE.some(([re]) => re.test(t))) ? 'Previous year paper'
    : x.audience === 'all' ? 'Test by अंक-IT' : 'Other');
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
  const filters = [sel('PYQ or Non-PYQ', 'PYQ and Non-PYQ', 'src', vals('src')), sel('Exam', 'All exams', 'exam', vals('exam')), sel('Class', 'All classes', 'cls', vals('cls'), className), sel('Test type', 'All test types', 'kind', vals('kind'))].filter(Boolean);
  wrap.append(filters.length || rows.length > 5 ? h('div', { class: 'pt-frow pt-resf' }, filters, rows.length > 5 ? h('input', { type: 'search', class: 'pt-in', placeholder: 'Search tests', 'aria-label': 'Search tests', oninput: e => { F.q = e.target.value.trim(); page = 0; draw(); } }) : null) : null,
    count, h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t' }, h('thead', {}, h('tr', {}, cols.map(c => h('th', { text: c })))), tbody)), nav);
  draw();
  return wrap;
}
const scorePct = a => (a && a.max_score > 0 && a.score != null ? 100 * a.score / a.max_score : null);
const tone = v => (v == null ? '' : v < 40 ? 'bad' : v < 70 ? 'mid' : 'ok');
/* My Performance: the one results page of every account */
async function pagePersonal() {
  show(head('My Performance', ''), loading());
  const [list0, ov] = await Promise.all([rpc('my_attempts'), rpc('personal_overview').catch(e => { if (e === STALE) throw e; return null; })]);
  const O = ov || { mine: [], taken: [] }, byAtt = new Map();
  (O.mine || []).concat(O.taken || []).forEach(x => { if (x.attempt_id) byAtt.set(x.attempt_id, x); });
  const rows = (list0 || []).map(a => { const x = byAtt.get(a.id) || {};
    /* the overview submits a test whose time is over: its row is the newer one */
    if (x.attempt_status === 'submitted' && a.status !== 'submitted') a = Object.assign({}, a, { status: 'submitted', score: x.score, max_score: x.max_score, correct: x.correct, wrong: x.wrong, skipped: x.skipped, time_taken_sec: x.time_taken_sec, submitted_at: x.submitted_at });
    return Object.assign({}, a, { paper_key: a.paper_key || x.paper_key, audience: a.audience || x.audience, test_id: a.test_id || x.test_id || (x.audience ? x.id : null) }); });
  const top = head('My Performance', 'Every test you have taken, with its report', link('#/modes', '+ Create a new test', 'btn pri'));
  if (!rows.length) { show(top, card(empty('No tests taken yet', 'Your results appear here after you submit a test.', link('#/modes', 'Open Tests/Exams', 'btn pri')))); return; }
  const done = rows.filter(a => a.status === 'submitted' && a.max_score > 0), ps = done.map(scorePct);
  const C = done.reduce((s, a) => s + (+a.correct || 0), 0), W = done.reduce((s, a) => s + (+a.wrong || 0), 0);
  const avg = ps.length ? ps.reduce((s, v) => s + v, 0) / ps.length : null, best = ps.length ? Math.max(...ps) : null;
  const rowFn = (a, m) => h('tr', {}, h('td', {}, h('b', { text: a.title }), resTags(m)), h('td', { text: when(a.submitted_at || a.started_at) }),
    h('td', { class: 'pt-num' }, a.status === 'submitted' ? [h('b', { text: num(a.score, 2) }), ' / ' + num(a.max_score, 2), scorePct(a) != null ? h('div', { class: 'pt-hint', text: num(scorePct(a), 1) + '%' }) : null] : '—'),
    h('td', { class: 'pt-num', text: a.status === 'submitted' ? a.correct + ' / ' + a.wrong + ' / ' + a.skipped : '—' }),
    h('td', { class: 'pt-num', text: a.status === 'submitted' ? mmss(a.time_taken_sec) : '—' }),
    h('td', {}, h('div', { class: 'pt-actions pt-nowrap' }, a.status === 'submitted' ? [link('#/report/' + a.id, 'Open report', 'btn pri'), h('button', { type: 'button', class: 'btn', text: 'Export', onclick: () => exportResult(a.id, a.title) }),
      null] : link('#/t/' + a.code, 'Resume', 'btn'))));
  show(top,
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
/* Free accounts: other learners' solutions and comments are part of Premium (the server sends a Free account only its own) */
function rvFree(what) { const p = AU().perm || {}; if (p.premium || p.staff || p.isAdmin) return null; return h('p', { class: 'pt-hint' }, 'Other learners’ ' + what + ' are part of Premium. You see only your own. ', h('a', { href: '#/membership', text: 'Get Premium' })); }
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
  if (!/^[0-9a-f-]{36}$/i.test(id || '')) { location.hash = '#/personal'; return; }
  show(head('Report', ''), loading('Loading the report…'));
  const R = await rpc('attempt_report', { p_attempt: id });
  const a = R.attempt, t = R.test, rk = R.rank || {};
  const att = a.correct + a.wrong, acc = att ? 100 * a.correct / att : null;
  const mine = a.mine !== false;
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
  const sp = scorePct(a), stats = R.full && R.stats ? R.stats : null;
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
  const top = h('div', { class: 'pt-rep-top' }, h('a', { class: 'pt-back', href: mine ? '#/personal' : '#/others', text: mine ? '‹ My Performance' : '‹ Back', onclick: e => { if (P_STEPS > 0 && history.length > 1) { e.preventDefault(); P_STEPS -= 2; history.back(); } } }),
    head(t.title, (mine ? '' : (a.student_name || 'No name') + ' · ') + 'Submitted ' + when(a.submitted_at),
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
      h('div', { class: 'pt-rep-ranks' }, R.full ? h('div', {}, h('b', { text: rk.overall ? '#' + rk.overall : '—' }), h('span', { text: rk.overall ? 'of ' + rk.overall_of + ' who took it' : 'Rank' })) : h('div', {}, h('b', { text: '—' }), h('span', { text: 'Rank: part of Premium' })))));
  /* ----- you compared with the average and the top score ----- */
  const cmpMax = Math.max(+a.max_score || 0, +(stats && stats.top) || 0, +a.score || 0) || 1;
  const cmpRows = [hbar('You', +a.score || 0, cmpMax, 'you', num(a.score, 2))];
  if (stats) cmpRows.push(hbar('Average', +stats.average || 0, cmpMax, 'avg', num(stats.average, 2), 'everybody'), hbar('Top score', +stats.top || 0, cmpMax, 'top', num(stats.top, 2), 'everybody'));
  const cmpCard = card(h('h2', { text: 'You compared with others' }), h('div', { class: 'pt-hbrs' }, cmpRows), h('p', { class: 'pt-hint', text: 'Marks out of ' + num(a.max_score, 2) + '.' + (R.full ? '' : ' Premium also shows the average and the top score of everybody.') }));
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
    !R.full ? h('div', { class: 'pt-upsell' }, h('span', { text: 'Premium also shows your rank, the average and the top score among everybody who took this test.' }), link('#/membership', 'Upgrade to Premium', 'btn pt-gold')) : null,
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
  if (!code) { location.hash = '#/modes'; return; }
  show(loading('Opening the test…'));
  const info = await rpc('test_info', { p_code: code });
  if (!info) { show(card(empty('Test not found', 'This link is not valid any more.', link('#/modes', 'Tests/Exams', 'btn')))); return; }
  if (info.is_owner && info.by_admin) { show(card(empty('This is your own test for everybody', 'You can preview it and see its results in Tests for everybody.', link('#/my-tests', 'Tests for everybody', 'btn pri')))); return; }
  if (info.attempt_status === 'submitted') { location.replace('#/report/' + info.attempt_id); return; }
  if (!info.for_me && !info.attempt_id) {
    show(card(empty(info.title, info.blocked || 'This test is not for your account.', link('#/modes', 'Tests/Exams', 'btn')))); return;
  }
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
  show(h('div', { class: 'pt-start' }, card(h('p', { class: 'pt-sub', text: info.audience === 'self' ? 'Your personal test' : 'Test by अंक-IT' }), h('h1', { text: info.title }),
    h('div', { class: 'pt-stats' }, stat('Questions', info.n_questions), stat('Time', info.duration_min + ' min' + (+info.reading_min ? ' + ' + info.reading_min + ' min reading' : '')), stat('Maximum marks', num(info.max_marks != null ? info.max_marks : info.marks_correct * info.n_questions, 2))),
    schemeTable(info),
    h('h2', { text: 'Instructions' }),
    h('ul', { class: 'pt-feats' }, (info.sections || []).filter(x => +x.mx).map(x => (/^section\b/i.test(x.sec) ? x.sec : 'Section ' + x.sec) + ' has ' + x.n + ' questions: answer any ' + x.mx + ' of them, as in the real exam. After ' + x.mx + ' answers the others are locked; to change your choice, open an answered one and press Clear response.').concat(+info.reading_min ? ['Reading time: the first ' + info.reading_min + ' minutes are only for reading. You can go through all the questions, but you cannot type, tick or select any answer. After that the writing time of ' + info.duration_min + ' minutes (' + num(info.duration_min / 60, 1).replace(/\.0$/, '') + ' hours) starts and you can answer.'] : []).concat(['The timer starts when you press Start. It counts only while this page is open and online: if your internet or power goes it pauses, and when you open the test again it carries on from where it stopped, with your saved answers.', 'Your answers are saved automatically every few seconds. If your internet drops, keep going: they are saved again when it returns.', 'Use "Mark for review" to come back to a question. Marked questions with an answer are still marked.', 'Stay on the test in full screen. Switching to another tab or app, or leaving full screen, gives a warning. At 5 warnings the test is submitted automatically.', 'The test submits by itself when the time is up, and also if it is not finished within twice its time after you start. The correct answers open when the full exam time is over.']).map(x => h('li', { text: x }))),
    h('p', { class: 'pt-hint', text: 'Signed in as ' + (P().full_name || P().email || P().avanti_id) }),
    startBtn)));
}

let EX = null;
const TYPE_NAME = { MCQ: 'Single correct (MCQ)', MSQ: 'One or more correct', Numerical: 'Numerical value', Matching: 'Matching (single correct)', SUBJ: 'Written question: pick the final answer', WRITTEN: 'Written question (not auto-marked)' };
/* the marking scheme by question type, shown before the test starts */
const secName = q => { const s = String(q.sec || ''), g = /^Section (GA|MA)([12])$/.exec(s); if (g) return (g[1] === 'GA' ? 'General Aptitude' : 'Mathematics') + ' \u00b7 ' + g[2] + (g[2] === '1' ? ' mark' : ' marks') + ' each'; return /^[1-4]$/.test(s) ? (s === '4' ? (q.type === 'Matching' ? 'Section 4 · Matching' : 'Section 4 · Paragraph Based Questions') : SEC_NAME[s]) : /^[A-E]$/.test(s) && SEC_NAME[s] ? SEC_NAME[s] : /^section\b/i.test(s) ? s : 'Section ' + s; };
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
    h('div', { class: 'ex-who' }, h('b', { text: P().full_name || P().avanti_id || 'You' }), h('span', { text: qs.length + ' questions' })), pal,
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

const planCompareCard = () => card(h('h2', { text: 'Free and Premium' }), h('p', { class: 'mb-week pt-weekl' }, h('b', { text: '7 days free to use all Premium features' }), ' for every new account. If you like it, buy Premium (Rs. ' + priceOf() + ' a year). Students on the Avanti list and Avanti staff have Premium without paying.'), planTable(priceOf()));
async function pageHelp() {
  show(head('Contact Us', ''), loading());
  const c = (await rpc('support_contact')) || { email: 'unkganit@gmail.com', phone: '' };
  const p = P();
  const who = [p.full_name, p.email || (p.avanti_id ? 'ID ' + p.avanti_id : ''), p.plan_label].filter(Boolean).join(' · ');
  const subject = 'Mathematics Dashboard: ';
  const bodyTxt = 'Hello,\n\nDescribe the problem here (what you did, what you expected, what happened):\n\n\n---\nAccount: ' + who + '\nPage: ' + location.href.replace(/#\/help$/, '') + '\nBrowser: ' + navigator.userAgent;
  const topic = h('select', { class: 'pt-in', id: 'hpTopic' }, ['Problem with sign-in', 'Payment or membership', 'A test or report', 'Wrong question, answer or figure', 'Something else'].map(t => h('option', { value: t, text: t })));
  const mailto = () => 'mailto:' + c.email + '?subject=' + encodeURIComponent(subject + topic.value) + '&body=' + encodeURIComponent(bodyTxt);
  const gmail = () => 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(c.email) + '&su=' + encodeURIComponent(subject + topic.value) + '&body=' + encodeURIComponent(bodyTxt);
  const digits = c.phone ? c.phone.replace(/[^\d]/g, '') : '', wa = digits ? (digits.length === 10 ? '91' + digits : digits) : '';
  const faq = [
    ['I cannot sign in with my Avanti ID.', 'Check the ID and the date of birth with Avanti. After 5 wrong tries the ID is locked for 15 minutes.'],
    ['I paid but I am still on Free.', 'Wait two minutes and refresh the page. If it is still Free, email with the payment ID from Membership → Payment history.'],
    ['My name or another detail is wrong.', 'Change it yourself at any time: profile menu → Edit Profile.'],
    ['I need guidance, not technical help.', 'Open "I am with you" in the profile menu and write to us there. Only Ankit reads it.'],
    ['A question, answer or figure is wrong.', 'Email the question ID (shown in the question menu) and what should be corrected.'],
    ['When do I see the correct answers of a test?', 'Your score, ranks and analysis show as soon as you submit. The correct answers open when the full exam time is over (3 hours after you started a 3-hour paper), even if you submitted early.'],
    ['My internet or power went during a test.', 'The timer pauses by itself and carries on from where it stopped when you open the test again. Your saved answers are kept. Switching tabs or apps is not a pause: it is a warning, and the fifth warning submits the test.']];
  show(head('Contact Us', 'Found a problem or have a question? Write to us and we will get back to you.'),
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
/* what the pages in files of their own (care.js, admin.js) use from here */
const KIT = { h, $, rpc, fresh, sb, AU, P, can, TE, toast, show, head, card, empty, link, badge, stat, modal, confirmBox, loading, errorBox, num, pct, mmss, when, day, pagerNav, saveXlsx, loadXlsx, shareReady, mathIn, STALE };
window.AvantiPortal = { exitExam, testRule, guardExam, dropMenu, icons: IC, showChangelog, shareReady, route, leave: () => leave(false), saveWorksheet, createTestFrom, onboard, newAccount, adminTests, saved: pageWorksheets, npNote, show, loadOnce, kit: () => KIT };
if (AU() && AU().profile && TE()) route();
})();
