/* The question list inside the dashboard (/dashboard): All PYQs, a topic, a difficulty bucket, Must Do or Bookmarked.
   Only 20 questions are drawn at a time (more load as you scroll), each as one compact row; a row opens to the full question with
   answer, solution, other people's solutions, comments, bookmark and an error report. Needs dash.js (it passes the data and the menus). */
(function () {
'use strict';
const { h, esc } = window.AvantiUtil;
const PAGE = 20;
const EXAM_NAME = { 'JEE Main': 'JEE Main', 'JEE Advanced': 'JEE Advanced', 'AIEEE': 'AIEEE', 'IIT': 'IIT-JEE', 'KCET': 'KCET', 'IAT': 'IAT', 'NDA': 'NDA', 'ISC': 'ISC Class 12' };
/* ISC: the parts of one question (ISC2026-Q01-04) and the two halves of an OR (ISC2026-Q03A / Q03B) are printed as 1(iv), 3(i), 3(ii) */
const iscPart = x => { const m = /^ISC\d{4}I?-Q\d+(?:-(\d+)|([AB]))$/.exec(String((x && (x.id || x.i)) || '')); return m ? '(' + ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv'][m[1] ? +m[1] - 1 : m[2] === 'B' ? 1 : 0] + ')' : ''; };
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const svg = d => '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const ICON = { bm: svg('<path d="M6 3.5h12v17l-6-4.2-6 4.2z"/>'), warn: svg('<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5"/><path d="M12 17.3h.01"/>'), more: svg('<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'),
  caret: svg('<path d="m6 9 6 6 6-6"/>'), prev: svg('<path d="m15 18-6-6 6-6"/>'), next: svg('<path d="m9 18 6-6-6-6"/>'), prac: svg('<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.2 1.2L7 4.8M3.5 12l1.2 1.2L7 10.8M3.5 18l1.2 1.2L7 16.8"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'), chk: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'), x: svg('<path d="M6 6l12 12M18 6 6 18"/>'), up: svg('<path d="m6 15 6-6 6 6"/>'), down: svg('<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/>'),
  test: svg('<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>'), sort: svg('<path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/>') };

/* ---------- maths in text: \( inline \) and \[ display \], line breaks kept ---------- */
const plainTxt = x => esc(x).replace(/\{\{graph:([a-z0-9-]+)\}\}/g, '<img class="opt-fig" src="/img/opt/$1.svg" width="230" height="170" alt="Graph">').replace(/\n/g, '<br>');   /* {{graph:name}} in an option = the small picture img/opt/name.svg (CBSE linear programming, owner, 26 Dec 2026) */
const prose = (t, stem) => window.AvantiMathFit && window.AvantiMathFit.prose ? window.AvantiMathFit.prose(t, stem) : t;
function richBase(t, stem) {
  /* a display formula stands on its own line: no extra empty line before or after it */
  const K = window.katex, s = prose(String(t == null ? '' : t), stem).replace(/[ \t]*\{\{figure\}\}[ \t]*/g, ' ').replace(/[ \t]*\n[ \t]*(\\\[)/g, '$1').replace(/(\\\])[ \t]*\n[ \t]*/g, '$1'), re = /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g; let out = '', last = 0, m;
  while ((m = re.exec(s))) {
    out += plainTxt(s.slice(last, m.index));
    const tex = m[1] != null ? m[1] : m[2];
    try { out += K ? K.renderToString(tex, { displayMode: m[2] != null, throwOnError: false }) : esc(m[0]); } catch (e) { out += esc(m[0]); }
    last = re.lastIndex;
  }
  return (out + plainTxt(s.slice(last))).replace(/\*\*([^*\n]+?)\*\*/g, '<b>$1</b>');   /* **bold** in the question text */
}
/* Layout of the options: one shared rule for every page (opts.js): 4 in a row, 2x2 or one per row, never 3 lines */
const layoutOpts = box => { if (box && window.AvantiOpts) window.AvantiOpts.layout(box); };
/* Match the following: List-I and List-II side by side in a table (P with 1, Q with 2, ...) */
function rich(t, stem) {
  const m = window.AvantiMatch && window.AvantiMatch.parse(t);
  return m ? richBase(m.pre, stem) + window.AvantiMatch.table(m, richBase, ['dl-mtw', 'dl-mt', 'dl-mtk']) : richBase(t, stem);
}
const srcLine = x => {
  if (x.source && x.source !== 'PYQ') {   /* practice questions (owner's coding, 29 Nov 2026): Ln.Ex.O1.Q16.Chapter name, BB.Ex1.Q3.Chapter name, Ln.DY3.Q1.Chapter name, Cg.Ex2.Q5.Chapter name, Cg.CAE3.Q4..., Cg.DPP4.Q13..., Cg.Ill.Q7... */
    const book = String(x.book || x.publisher || 'Practice'), id = String(x.id || ''), q = x.qno ? 'Q' + x.qno : '', chap = String(x.paper || '').split(' \u00b7 ')[1] || x.chapter || '';
    const CG = { 'Cg Ex': ['Cg.Ex', /-EX(SC|MC|LC|MM|NV)-/, { SC: 1, MC: 2, LC: 3, MM: 4, NV: 5 }], 'Cg Concept App Ex': ['Cg.CAE', /-CAE(\d+)-/], 'Cg DPPs': ['Cg.DPP', /-DPP(\d+)-/], 'Cg ill': ['Cg.Ill', null] };
    if (CG[book]) { const c = CG[book], m = c[1] && c[1].exec(id), pm = /^CG-[^-]+-(DET|MAT)-/.exec(id); return [(pm ? c[0].replace('Cg.', 'Cg.' + (pm[1] === 'DET' ? 'Det' : 'Mat') + '.') : c[0]) + (m ? (c[2] ? c[2][m[1]] : +m[1]) : ''), q, chap].filter(Boolean).join('.'); }   /* Cg.Det.DPP1.Q3..., Cg.Mat.CAE2.Q4... */
    if (book === 'Ln DY') { const m = /-DY(\d+)-/.exec(id); return ['Ln.DY' + (m ? +m[1] : ''), q, x.chapter || ''].filter(Boolean).join('.'); }
    if (book === 'BB Ex') { const m = /^BB-\d+-(\d+)-/.exec(id); return ['BB.Ex' + (m ? +m[1] : ''), q, chap].filter(Boolean).join('.'); }
    const m = /-O(\d+)-/.exec(id);
    const ex = m ? (book === 'Ln Ex' ? 'O' : 'E') + (+m[1]) : '';
    return [book === 'BB Ex' ? 'BB' : book.replace(/\s+/g, '.'), ex, q, chap].filter(Boolean).join('.');
  }
  if (x.exam === 'CBSE' && x.paper) return String(x.paper);   /* CBSE.12.2026.65/1/1 is the whole label */
  const name = EXAM_NAME[x.exam] || x.exam || '', p = String(x.paper || '').replace(String(x.year || ''), '').replace(/\s*\(([^)]*)\)/g, ' · $1').replace(/\s+/g, ' ').replace(/^[\s,.\-–·]+|[\s,.\-–·]+$/g, '');
  return name + (x.year ? ' ' + x.year : '') + (p ? ' (' + p + ')' : '');
};
/* the label of a question with its number in the paper: CBSE.12.2026.65/1/1.Q2, JEE Main 2024 (9 Apr · Shift 1).Q4 */
const qLabel = x => { const l = srcLine(x); return x && (x.source === 'PYQ' || !x.source) && x.qno != null && String(x.qno).trim() !== '' && !/\.Q[\w-]+$/.test(l) ? l + '.Q' + String(x.qno).trim() + iscPart(x) : l; };
/* ---------- repeated questions across papers: the same question text in PYQs of two different papers ----------
   Worked out in the browser, once per question, from the chapter (or paper) files already loaded for the screen. Cheap: one pass per new record. */
const REP = new Map(), REP_SEEN = new Set(), REP_REC = new Map();
const normQ = t => String(t == null ? '' : t).replace(/\{\{(sol)?figure\}\}/g, '').replace(/\\(?:(?:left|right|displaystyle|textstyle|quad|qquad)(?![a-zA-Z])|[,;:!])/g, '').replace(/\\[dt]frac/g, '\\frac').replace(/\\[()[\]]/g, '').replace(/\*\*/g, '').replace(/[\s.,;:]+/g, '').toLowerCase();
/* a question whose words say nothing by themselves ("Which of the following statements is a tautology?", "The shaded region in the figure ...") is the same question only when its options are the same too */
const repKey = x => { const k = normQ(x.question); if (k.length < 40) return /\{\{figure\}\}/.test(x.question || '') || k.length < 12 ? '' : k + '|' + (x.options || []).map(normQ).sort().join('|');   /* a short text: only with the same options, never when it rests on a figure (split_content.py copies() has the same rule) */
  return /\{\{figure\}\}/.test(x.question || '') || (k.length < 90 && /^whichofthefollowing/.test(k)) ? k + '|' + (x.options || []).map(normQ).join('|') : k; };
const paperKey = x => [x.exam || '', x.year || '', x.paper || ''].join('|');
function noteRecords(m) {
  if (!m || typeof m.forEach !== 'function') return;
  m.forEach((x, id) => {
    id = String(id); if (REP_SEEN.has(id)) return; REP_SEEN.add(id);
    if (!x || x.source !== 'PYQ' || !x.paper) return;
    const k = repKey(x); if (!k) return; let g = REP.get(k); if (!g) REP.set(k, g = []); g.push(id); REP_REC.set(id, x);
  });
}
/* the other papers that have this question: labels like "JEE Main 2019 (9 Jan · Shift 2).Q7" */
function repeatsOf(id, x) {
  x = x || REP_REC.get(String(id)); if (!x) return [];
  const g = REP.get(repKey(x)) || [], mine = paperKey(x), seen = new Set([mine]), out = [];
  g.forEach(o => { if (o === String(id)) return; const y = REP_REC.get(o); if (!y) return; const pk = paperKey(y); if (seen.has(pk)) return; seen.add(pk); out.push(qLabel(y)); });
  return out;
}
/* the same, with the id of each other copy (for the "Similar to" pop-up) */
function repeatItems(id, x) {
  x = x || REP_REC.get(String(id)); if (!x) return [];
  const g = REP.get(repKey(x)) || [], seen = new Set([paperKey(x)]), out = [];
  g.forEach(o => { if (o === String(id)) return; const y = REP_REC.get(o); if (!y) return; const pk = paperKey(y); if (seen.has(pk)) return; seen.add(pk); out.push({ id: o, label: qLabel(y), paper: pk }); });
  return out;
}
/* the figures of these questions: boot.js downloads only their chapters' figure files (PYQ for everyone, practice too for Premium) */
const figures = (env, ids) => Promise.resolve(env.content.figures ? env.content.figures(ids) : env.content.get('qb/data/figures.json')).catch(() => ({}));

/* ---------- small pop-up menus for the filters ---------- */
let openMenu = null;
document.addEventListener('click', e => { if (openMenu && !openMenu.box.contains(e.target)) { openMenu.close(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && openMenu) openMenu.close(); });
/* a filter list opens right under its button on every screen (above it when there is no room below), never at the bottom of the phone; it belongs to the page and scrolls with it */
function placePop(btn, panel) {
  if (panel.classList.contains('dl-rpop')) return;   /* the three-line menu of a question places itself */
  const s = panel.style; s.left = '0'; s.right = 'auto'; s.top = 'calc(100% + 6px)'; s.bottom = 'auto'; s.maxHeight = ''; s.minWidth = Math.max(btn.offsetWidth, 200) + 'px';
  const vw = document.documentElement.clientWidth, vh = window.innerHeight, r = btn.getBoundingClientRect(), below = vh - r.bottom - 14, up = r.top - 80, over = r.left + panel.offsetWidth - (vw - 10);
  if (over > 0) s.left = -Math.min(over, Math.max(0, r.left - 10)) + 'px';
  if (panel.offsetHeight > below && up > below) { s.top = 'auto'; s.bottom = 'calc(100% + 6px)'; s.maxHeight = Math.min(380, up) + 'px'; }
  else s.maxHeight = Math.max(180, Math.min(380, below)) + 'px';
}
function menu(label, build) {   /* build(panel, refreshLabel) fills the panel; returns the button box */
  const box = h('div', { class: 'dl-menu' }), btn = h('button', { type: 'button', class: 'dl-fbtn', 'aria-haspopup': 'true', 'aria-expanded': 'false' }, h('span', { class: 'dl-fl', text: label }), h('span', { html: ICON.caret })), panel = h('div', { class: 'dl-pop', hidden: true });
  const api = { box, close() { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (openMenu === api) openMenu = null; }, setLabel(t, on) { btn.firstChild.textContent = t; btn.classList.toggle('on', !!on); } };
  btn.addEventListener('click', e => { e.stopPropagation(); if (!panel.hidden) { api.close(); return; } if (openMenu) openMenu.close(); panel.hidden = false; placePop(btn, panel); btn.setAttribute('aria-expanded', 'true'); openMenu = api; });
  box.append(btn, panel); build(panel, api); return box;
}

/* ---------- the list ---------- */
function render(env, o) {
  const { D, A, main } = env, pool = o.rows, res = () => D.sum.results;
  const REP0 = 'once';   /* owner's order (27 Dec 2026): "Show similar once" is the default everywhere; the student can change it */
  const F = { hide: false, rep: REP0, years: new Set(), status: '', lv: new Set(), types: new Set(), sort: o.seqOrder ? 'seq' : o.pickOrder ? 'pick' : 'new', extra: {} };
  (o.filters || []).forEach(f => { F.extra[f.key] = new Set(); });
  const TYPE_ORD = ['MCQ', 'MSQ', 'Numerical', 'Matching', 'Para', 'Subjective'];
  const typeOf = r => { const t = r.ty || 'MCQ'; return t === 'Comprehension' || r.pa ? 'Para' : t; };   /* from the index (pa: a "Para:" question) */
  const years = [...new Set(pool.map(r => r.y).filter(Boolean))].sort((a, b) => b - a), types = [...new Set(pool.map(typeOf))].sort((a, b) => { const ia = TYPE_ORD.indexOf(a), ib = TYPE_ORD.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
  let list = [], page = 0, openId = '';
  const wrap = h('div', { class: 'dl' }), ul = h('ul', { class: 'dl-list' }), pager = h('nav', { class: 'dl-pager', 'aria-label': 'Pages' }), pagerTop = h('nav', { class: 'dl-pager dl-pager-top', 'aria-label': 'Pages (top)' }), count = h('span', { class: 'dl-count', role: 'status' });
  let expCount = null;
  const att = st => st === 'c' || st === 'w', solved = pool.filter(r => att(res()[r.id])).length, right = pool.filter(r => res()[r.id] === 'c').length;

  /* "Show repeated questions": only the questions asked again in another paper (hand-made links of must.json, and the same text found in the papers loaded so far) */
  const isRep = r => !!r.rp || (env.links ? env.links(r.id).length > 0 : false) || repeatsOf(r.id).length > 0;
  /* "Show similar once": of the copies of ONE question (r.rp, the group number of the index: split_content.py copies()) only the oldest paper's copy among the questions of this list that pass the filters stays, so no question ever disappears with all its copies. Questions of the same kind that are only linked ("Similar to") are different questions and all stay. */
  const oldestOf = rows => { const best = new Map(), age = r => r.dk || (r.y || 0) * 1e4 || 1e12; rows.forEach(r => { if (!r.rp) return; const b = best.get(r.rp); if (!b || age(r) < age(b) || (age(r) === age(b) && r.id < b.id)) best.set(r.rp, r); }); return rows.filter(r => !r.rp || best.get(r.rp) === r); };
  /* what is shown: filters, then the order */
  const apply = () => {
    list = pool.filter(r => (F.rep !== 'only' || isRep(r)) && (F.rep !== 'hide' || !isRep(r)) && (!F.years.size || F.years.has(r.y)) && (!F.lv.size || F.lv.has(r.d)) && (!F.types.size || F.types.has(typeOf(r)))
      && (!F.status || F.status === 'u' || res()[r.id] === F.status) && (o.filters || []).every(f => !F.extra[f.key].size || F.extra[f.key].has(f.get(r))));
    if (F.rep === 'once') list = oldestOf(list);
    list = list.filter(r => (!F.hide || !att(res()[r.id])) && (F.status !== 'u' || !res()[r.id]));   /* after the copies: an attempted question does not come back as its other copy */
    const key = r => (r.y || 0) * 1e3;
    const chOrd = c => ((env.D.chByCode[c] || {}).order || 999), qn = r => r.qn || 0, idn = r => { const m = /(\d+)$/.exec(String(r.id)); return m ? +m[1] : 0; };   /* the number at the end of the id follows the book's order, also where two chapters of the book share one list (their question numbers start again at 1) */
    /* the order of the books: source, then the chapter of the book (BB Ex ids start BB-<chapter>-), then the exercise, then the question */
    const cn = r => { const m = /^BB-(\d+)-/.exec(String(r.id)); return m ? +m[1] : 0; }, gk = r => r.ch + '|' + r.bk + '|' + (r.src || ''), gmin = new Map();
    if (F.sort === 'seq') list.forEach(r => { const k = gk(r), v = idn(r); if (!gmin.has(k) || v < gmin.get(k)) gmin.set(k, v); });
    /* past papers: newest year, then the paper (date), then its section, then its question number */
    const secCmp = (a, b) => String(a.sec || '').localeCompare(String(b.sec || ''), undefined, { numeric: true }), byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    const paperOrd = (a, b, dir) => dir * ((a.dk || 0) - (b.dk || 0)) || String(a.ps || '').localeCompare(String(b.ps || '')) || secCmp(a, b) || qn(a) - qn(b) || byId(a, b);
    const chCode = c => { const m = /^(\d+)M(\d+)/.exec(String(c || '')); return m ? +m[1] * 1000 + +m[2] : 1e6; }, month = r => Math.floor((r.dk || 0) / 100);
    list.sort((a, b) => F.sort === 'seq' ? chOrd(a.ch) - chOrd(b.ch) || String(a.bk).localeCompare(String(b.bk)) || cn(a) - cn(b) || (a.src === b.src ? 0 : (a.so || 0) - (b.so || 0)) || (gmin.get(gk(a)) || 0) - (gmin.get(gk(b)) || 0) || (a.shn || 0) - (b.shn || 0) || idn(a) - idn(b) || qn(a) - qn(b) || (a.id < b.id ? -1 : 1)
      : F.sort === 'pick' ? (b.y || 0) - (a.y || 0) || month(b) - month(a) || chCode(a.ch) - chCode(b.ch) || paperOrd(a, b, -1)
      : F.sort === 'new' ? (b.y || 0) - (a.y || 0) || paperOrd(a, b, -1) : F.sort === 'old' ? (a.y || 0) - (b.y || 0) || paperOrd(a, b, 1)
      : F.sort === 'easy' ? String(a.d).localeCompare(String(b.d)) || (b.y || 0) - (a.y || 0) || paperOrd(a, b, -1) : String(b.d).localeCompare(String(a.d)) || (b.y || 0) - (a.y || 0) || paperOrd(a, b, -1));
    page = 0; draw(); if (chipSync) chipSync();
  };
  const pages = () => Math.max(1, Math.ceil(list.length / PAGE));
  /* only the questions of this page are drawn, so only their chapter files are fetched (a spinner meanwhile) */
  let drawTok = 0;
  const draw = () => {
    openId = ''; ul.textContent = '';
    const from = page * PAGE, to = Math.min(list.length, from + PAGE), vis = list.slice(from, to), tok = ++drawTok;
    const grouped = o.groupBy && ['pick', 'new', 'old'].includes(F.sort);   /* a heading where the year changes */
    const fill = () => { ul.textContent = ''; let last = null;
      for (let i = from; i < to; i++) { if (grouped) { const g = o.groupBy(list[i]); if (g !== last) { last = g; const n = list.filter(z => o.groupBy(z) === g).length; ul.append(h('li', { class: 'dl-grp', role: 'presentation' }, h('b', { text: g }), h('span', { text: n + (n === 1 ? ' question' : ' questions') }))); } } ul.append(row(list[i], i)); }
      paint(); };
    if (vis.every(r => D.raw.has(r.id))) { fill(); return Promise.resolve(); }
    ul.append(h('li', { class: 'dl-empty dl-loading' }, h('div', { class: 'spin' }), h('span', { text: 'Loading the questions…' }))); paint();
    return env.need(vis).then(() => { if (tok === drawTok) fill(); }, () => { if (tok !== drawTok) return; ul.textContent = '';
      ul.append(h('li', { class: 'dl-empty' }, h('b', { text: 'Could not load the questions' }), h('button', { type: 'button', class: 'btn', text: 'Try again', onclick: () => draw() }))); });
  };
  const goPage = (n, scroll) => { page = Math.max(0, Math.min(pages() - 1, n)); draw(); if (scroll !== false) { const t = wrap.querySelector('.dl-bar') || wrap; t.scrollIntoView({ block: 'start', behavior: 'smooth' }); } };
  const filtered = () => F.hide || (F.rep && F.rep !== 'once') || F.years.size || F.lv.size || F.types.size || F.status || (o.filters || []).some(f => F.extra[f.key].size);
  const paint = () => {
    const from = page * PAGE, to = Math.min(list.length, from + PAGE);
    count.textContent = list.length ? 'Showing ' + (from + 1) + '–' + to + ' of ' + list.length + (filtered() ? ' (filtered from ' + pool.length + ')' : list.length < pool.length ? ' (similar shown once, ' + pool.length + ' in all)' : '') : 'No questions';
    pager.textContent = ''; pagerTop.textContent = ''; if (expCount) expCount.textContent = String(list.length);
    if (!list.length) { drawTok++; ul.textContent = ''; ul.append(h('li', { class: 'dl-empty' }, h('b', { text: 'No questions match' }), h('span', { text: filtered() ? 'Change or clear the filters above.' : (o.emptyText || 'Nothing here yet.') }))); return; }
    const n = pages(); if (n < 2) return;
    const build = () => {
    const btn = (t, p, cur, dis, label) => h('button', { type: 'button', class: 'dl-pg' + (cur ? ' on' : ''), disabled: !!dis, 'aria-label': label || 'Page ' + t, 'aria-current': cur ? 'page' : null, html: typeof t === 'string' && t[0] === '<' ? t : null, text: typeof t === 'string' && t[0] === '<' ? null : String(t), onclick: () => goPage(p) });
    const set = new Set([0, n - 1, page - 1, page, page + 1]); if (page < 2) { set.add(1); set.add(2); } if (page > n - 3) { set.add(n - 2); set.add(n - 3); }
    const nums = [...set].filter(x => x >= 0 && x < n).sort((a, b) => a - b); let prev = -1; const items = [];
    nums.forEach(x => { if (prev >= 0 && x - prev > 1) items.push(h('span', { class: 'dl-gap', text: '…' })); items.push(btn(x + 1, x, x === page)); prev = x; });
    return [btn(ICON.prev, page - 1, false, page === 0, 'Previous page'), h('span', { class: 'dl-pgs' }, items), btn(ICON.next, page + 1, false, page >= n - 1, 'Next page')];

    };
    pager.append(...build()); pagerTop.append(...build());
  };

  /* "Repeated in <other paper>": found from the question text (repeatsOf) and from the hand-made links (env.links: must.json), both ways */
  /* owner's order (4 Dec 2026): each paper in the line is clickable and opens THAT question in a pop-up (similarPop), so nobody has to search for it */
  const repLine = (r, x) => {
    const L = new Map();   /* label -> id; same text and hand-made links (must.json) are all shown as "Similar to" */
    (x.source === 'PYQ' ? repeatItems(r.id, x) : []).forEach(y => { if (!L.has(y.label)) L.set(y.label, y.id); });
    (env.links ? env.links(r.id) : []).forEach(y => { if (y && paperKey(y) !== paperKey(x)) { const l = qLabel(y); if (!L.has(l)) L.set(l, y.id); } });
    if (!L.size) return null;
    const kids = []; [...L].forEach(([l, id], k) => { if (k) kids.push(' · '); kids.push(simLink(env, id, l)); });
    return h('span', { class: 'dl-rep' }, h('b', { text: 'Similar to ' }), kids);
  };
  /* one compact row */
  function row(r, i) {
    const x = D.raw.get(r.id) || {}, st = res()[r.id];
    const li = h('li', { class: 'dl-row', 'data-id': r.id });
    const mark = h('span', { class: 'dl-st ' + (st || ''), title: st === 'c' ? 'You got this right in a test' : st === 'w' ? 'You got this wrong in a test' : st === 's' ? 'Left unanswered in a test' : 'Not attempted', text: st === 'c' ? '✓' : st === 'w' ? '✕' : st === 's' ? '–' : '' });
    const head = h('button', { type: 'button', class: 'dl-main', 'aria-expanded': 'false', onclick: () => toggle(li, r) },
      h('span', { class: 'dl-n' }, h('b', { text: String(i + 1) }), mark),
      h('span', { class: 'dl-qt' }, h('span', { class: 'dl-q', html: richBase(x.question) }), h('span', { class: 'dl-meta', text: qLabel(x) }), repLine(r, x)));
    li.append(head, h('span', { class: 'dl-sd' }, rowMenu(r, x, li)));
    return li;
  }
  const LVN = { L1: 'Level 1 · Easy', L2: 'Level 2 · Moderate', L3: 'Level 3 · Tough' };
  /* the three-line menu of a question: subtopic, type, level, bookmark and report an error */
  function rowMenu(r, x, li) {
    const box = menu('', (panel, api) => {
      const b = api.box.querySelector('.dl-fbtn'); b.className = 'dl-fbtn dl-ico dl-rowmenu'; b.innerHTML = ICON.menu; b.setAttribute('aria-label', 'Question options');
      b.addEventListener('click', e => { e.stopPropagation(); requestAnimationFrame(() => { if (panel.hidden) return; const r = b.getBoundingClientRect(), pw = panel.offsetWidth, ph = panel.offsetHeight, top = r.bottom + 6 + ph > window.innerHeight - 8 ? Math.max(8, r.top - ph - 6) : r.bottom + 6; panel.style.setProperty('position', 'fixed', 'important'); panel.style.setProperty('top', top + 'px', 'important'); panel.style.setProperty('bottom', 'auto', 'important'); panel.style.setProperty('left', Math.max(8, Math.min(window.innerWidth - pw - 8, r.right - pw)) + 'px', 'important'); panel.style.setProperty('right', 'auto', 'important'); panel.style.setProperty('z-index', '600', 'important'); const off = () => { api.close(); window.removeEventListener('scroll', off, true); }; window.addEventListener('scroll', off, true); }); });
      panel.classList.add('dl-pop-r', 'dl-rpop'); panel.addEventListener('click', e => e.stopPropagation());
      const info = (k, v) => h('div', { class: 'dl-ri' }, h('span', { text: k }), h('b', { text: v }));
      const bm = h('button', { type: 'button', class: 'dl-mi dl-mi-bm', 'data-id': r.id, onclick: () => { api.close(); toggleBm(r.id); } });
      const warn = h('button', { type: 'button', class: 'dl-mi dl-warn', html: ICON.warn + '<span>Report an error</span>', onclick: () => { api.close(); const pp = openPop(r), rb = pp.body.querySelector('.dl-rbox'); if (rb) { rb.hidden = false; rb.scrollIntoView({ block: 'center', behavior: 'smooth' }); } } });
      bmLabel(bm);
      const mk = info('Marking', '…'), mkb = mk.querySelector('b');
      let mkDone = false; api.box.querySelector('.dl-fbtn').addEventListener('click', () => { if (mkDone) return; mkDone = true; env.marking(x).then(t => { mkb.textContent = t || 'Not available'; }); });
      panel.append(info('Subtopic', x.topic || r.tp || '—'), info('Type', x.type || 'MCQ'), info('Level', LVN[r.d] || r.d || '—'), mk, h('div', { class: 'dl-sep' }), bm, warn);
    });
    return box;
  }
  const bmLabel = b => { const on = D.sum.bookmarks.includes(b.dataset.id); b.innerHTML = ICON.bm + '<span>' + (on ? 'Remove bookmark' : 'Bookmark question') + '</span>'; b.classList.toggle('on', on); };
  /* owner's order (21 Dec 2026): a question opens in a POP-UP (one question in focus), never inside the list.
     The pop-up has previous / next (buttons and the arrow keys), closes with X, Esc or a click outside, and then the list is where it was. */
  let pop = null;
  const toggle = (li, r) => openPop(r);
  function openPop(r) {
    const i = list.findIndex(z => z.id === r.id), x = D.raw.get(r.id) || {};
    if (!pop) {
      const last = document.activeElement, x0 = h('button', { type: 'button', class: 'dl-sim-x', 'aria-label': 'Close', html: ICON.x });
      const t1 = h('small'), t2 = h('b'), body = h('div', { class: 'dl-sim-b' });
      const back = h('div', { class: 'dl-sim-back dl-qpop', role: 'dialog', 'aria-modal': 'true' },
        h('div', { class: 'dl-sim' }, h('div', { class: 'dl-sim-h' }, h('div', { class: 'dl-sim-t' }, t1, t2), x0), body));
      const key = e => {
        if (e.key === 'Escape') { if (document.querySelector('.dl-sim-back:not(.dl-qpop)')) return; shut(); return; }
        if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.altKey && !e.ctrlKey && !e.metaKey) {
          const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
          if (document.querySelector('.dl-sim-back:not(.dl-qpop)')) return;
          e.preventDefault(); const k = list.findIndex(z => z.id === openId); step(k + (e.key === 'ArrowLeft' ? -1 : 1));
        } };
      const shut = () => {
        back.remove(); document.removeEventListener('keydown', key); if (!document.querySelector('.dl-sim-back')) document.documentElement.classList.remove('dl-sim-on');
        const was = openId; openId = ''; pop = null;
        ul.querySelectorAll('.dl-row.dl-cur').forEach(o => { o.classList.remove('dl-cur'); o.querySelector('.dl-main').setAttribute('aria-expanded', 'false'); });
        const li = ul.querySelector('.dl-row[data-id="' + was + '"]');
        if (li) { li.scrollIntoView({ block: 'nearest' }); const b = li.querySelector('.dl-main'); if (b) b.focus({ preventScroll: true }); } else if (last && last.focus) last.focus();
      };
      x0.addEventListener('click', shut); back.addEventListener('click', e => { if (e.target === back) shut(); }); document.addEventListener('keydown', key);
      document.body.append(back); document.documentElement.classList.add('dl-sim-on');
      pop = { back, body, t1, t2, shut, x0 };
    }
    openId = r.id;
    ul.querySelectorAll('.dl-row.dl-cur').forEach(o => { o.classList.remove('dl-cur'); o.querySelector('.dl-main').setAttribute('aria-expanded', 'false'); });
    const li = ul.querySelector('.dl-row[data-id="' + r.id + '"]'); if (li) { li.classList.add('dl-cur'); li.querySelector('.dl-main').setAttribute('aria-expanded', 'true'); }
    pop.t1.textContent = 'Question ' + (i + 1) + ' of ' + list.length; pop.t2.textContent = qLabel(x) || '';
    pop.back.setAttribute('aria-label', 'Question ' + (i + 1) + ': ' + (qLabel(x) || ''));
    pop.body.textContent = ''; pop.body.append(detail(r)); pop.body.scrollTop = 0;
    if (!pop.back.contains(document.activeElement)) pop.x0.focus({ preventScroll: true });
    return pop;
  }
  /* an answer given here (tap an option or check a number) is saved, so it counts as attempted */
  const record = (id, good) => {
    const prev = res()[id]; D.sum.results[id] = good ? 'c' : (prev === 'c' ? 'c' : 'w');
    document.querySelectorAll('.dl-row[data-id="' + id + '"] .dl-st').forEach(m => { const st = D.sum.results[id]; m.className = 'dl-st ' + st; m.textContent = st === 'c' ? '✓' : '✕'; });
    const sv = pool.filter(r => att(res()[r.id])).length, rt = pool.filter(r => res()[r.id] === 'c').length, setT = (k, t) => { const b = wrap.querySelector('.lh-s[data-k="' + k + '"] b'); if (b) b.textContent = t; };   /* the banner numbers follow at once */
    setT('attempted', sv + ' / ' + pool.length); setT('correct', String(rt)); setT('accuracy', sv ? env.pct(rt, sv) + '%' : '—');
    try { A().sb.rpc('record_practice', { p_qid: id, p_correct: !!good }).then(() => {}, () => {}); } catch (e) { /* the numbers still update on this page */ }
  };
  const toggleBm = id => {
    A().sb.rpc('toggle_bookmark', { p_qid: id }).then(r => {
      if (r.error) throw new Error(r.error.message); const on = !!r.data;
      D.sum.bookmarks = on ? [id].concat(D.sum.bookmarks.filter(i => i !== id)) : D.sum.bookmarks.filter(i => i !== id);
      document.querySelectorAll('.dl-mi-bm[data-id="' + id + '"]').forEach(bmLabel); env.toast(on ? 'Bookmarked' : 'Bookmark removed');
    }).catch(e => env.toast(e.message || 'Could not save'));
  };

  /* the opened question (buildQuestion, below): with the previous / next buttons of this list */
  function detail(r) {
    const idx = list.findIndex(z => z.id === r.id);
    const nav = h('span', { class: 'dl-nav' }, h('button', { type: 'button', class: 'btn', 'aria-label': 'Previous question', html: ICON.prev, disabled: idx <= 0, onclick: () => step(idx - 1) }), h('button', { type: 'button', class: 'btn', 'aria-label': 'Next question', html: ICON.next, disabled: idx >= list.length - 1, onclick: () => step(idx + 1) }));
    return buildQuestion(env, D.raw.get(r.id) || {}, { id: r.id, nav, onAnswer: good => record(r.id, good) });
  }
  const step = async i => { if (i < 0 || i >= list.length) return; const pg = Math.floor(i / PAGE); if (pg !== page) { page = pg; await draw(); } if (D.raw.has(list[i].id)) openPop(list[i]); };   /* the list behind the pop-up follows to the page of that question */

  /* controls */
  const tog = h('label', { class: 'dl-switch' }, h('input', { type: 'checkbox', role: 'switch', onchange: e => { F.hide = e.target.checked; apply(); } }), h('span', { class: 'dl-track', 'aria-hidden': 'true' }), h('span', { text: 'Hide attempted' }));
  /* Repeated questions: ONE choice (owner's order): Show similar once (default: the oldest copy of a question only) / Show all questions / Show similar / Hide similar */
  const REP_OPTS = [['once', 'Show similar once'], ['', 'Show all questions'], ['only', 'Show similar'], ['hide', 'Hide similar']];
  const togRep = menu(REP_OPTS.find(x => x[0] === REP0)[1], (panel, api) => {
    REP_OPTS.forEach(([k, t]) => panel.append(h('label', { class: 'dl-opt-i' }, h('input', { type: 'radio', name: 'dl-rep', checked: k === REP0, onchange: () => { F.rep = k; api.setLabel(t, k !== REP0); api.close(); apply(); } }), h('span', { class: 'dl-ot2', text: t }))));
  });
  const multi = (label, vals, set, nice, cnt) => menu(label, (panel, api) => {
    const sync = () => api.setLabel(set.size ? label + ' (' + set.size + ')' : label, set.size);
    api.box.__sync = () => { const ins = panel.querySelectorAll('input[type=checkbox]'); vals.forEach((v, i) => { if (ins[i]) ins[i].checked = set.has(v); }); sync(); };
    vals.forEach(v => panel.append(h('label', { class: 'dl-opt-i' }, h('input', { type: 'checkbox', onchange: e => { e.target.checked ? set.add(v) : set.delete(v); sync(); apply(); } }), h('span', { class: 'dl-ot2', text: nice ? nice(v) : String(v) }), cnt ? h('em', { class: 'dl-cn', text: String(cnt(v)) }) : null)));
    panel.append(h('button', { type: 'button', class: 'dl-clear', text: 'Clear', onclick: () => { set.clear(); panel.querySelectorAll('input').forEach(i => { i.checked = false; }); sync(); apply(); } }));
  });
  const statusMenu = menu('Attempt status', (panel, api) => {
    [['', 'All'], ['c', 'Solved correctly'], ['w', 'Got wrong'], ['s', 'Left unanswered'], ['u', 'Not attempted']].forEach(([k, t]) => { const n = k === '' ? pool.length : k === 'u' ? pool.filter(r => !res()[r.id]).length : pool.filter(r => res()[r.id] === k).length; panel.append(h('label', { class: 'dl-opt-i' }, h('input', { type: 'radio', name: 'dl-st', checked: k === '', onchange: () => { F.status = k; api.setLabel(k ? t : 'Attempt status', k); api.close(); apply(); } }), h('span', { class: 'dl-ot2', text: t }), h('em', { class: 'dl-cn', text: String(n) }))); });
  });
  const sortSel = h('select', { class: 'dl-sort', 'aria-label': 'Order', onchange: e => { F.sort = e.target.value; apply(); } }, (o.seqOrder ? [['seq', 'Exercise order'], ['easy', 'Level (Easy to Hard)'], ['hard', 'Level (Hard to Easy)']] : (o.pickOrder ? [['pick', 'Newest first (year, month, chapter)']] : []).concat([['new', 'Year-wise (New to Old)'], ['old', 'Year-wise (Old to New)'], ['easy', 'Level (Easy to Hard)'], ['hard', 'Level (Hard to Easy)']])).map(([k, t]) => h('option', { value: k, text: t })));
  /* the export box: exactly the questions of the current list (after the filters) are exported */
  const exportPanel = () => {
    const P = window.AvantiPortal, T = () => window.AvantiTeacher, can = k => !!(A().perm && A().perm[k]), S = { key: false, exp: false };
    const ids = () => list.map(r => r.id), need = () => { if (!list.length) { env.toast('There are no questions to export.'); return false; } return true; };
    expCount = h('b', { text: String(list.length) });
    const sw = (label, key) => h('label', { class: 'dl-switch dl-xsw' }, h('input', { type: 'checkbox', role: 'switch', onchange: e => { if (key === 'exp' && e.target.checked && !can('pdf')) { e.target.checked = false; env.toast('PDFs with worked solutions are part of Premium. The PDF with the answer key is free.'); return; } S[key] = e.target.checked; } }), h('span', { class: 'dl-track', 'aria-hidden': 'true' }), h('span', { text: label }));
    /* the head of EVERY exported file (owner, 21 Dec 2026): "Chapter | Exam" as the title, what the file holds (Confidence Booster · Level 1 (Easy), a topic, ...) below it */
    const expHead = () => {
      const L = ids().map(i => D.byId && D.byId.get(i)).filter(Boolean), uniq = a => [...new Set(a.filter(Boolean))];
      const chs = uniq(L.map(r => r.ch)).map(c => env.chName ? env.chName(c) : c), exs = uniq(L.map(r => r.P ? (env.exName && env.exName(r.ex)) || 'PYQs' : 'Practice'));
      const part = (a, many) => a.length === 1 ? a[0] : a.length === 2 ? a.join(' + ') : a.length ? many : '';
      const title = [part(chs, 'Mixed chapters'), part(exs, 'Mixed exams')].filter(Boolean).join(' | ') || o.title;
      const label = o.expLabel || o.title || 'Questions';
      return { title, label, file: title.replace(/\s*\|\s*/g, ' - ') + ' - ' + label };
    };
    const run = kind => () => { if (!need()) return; env.toast('Preparing the download…'); const x = expHead(); T().exportIds(ids(), x.title, kind, x.label, '', '', { key: S.key, exp: S.exp, topics: !!o.expTopics, file: x.file }).catch(e => env.toast('Could not make the file: ' + ((e && e.message) || 'try again'))); };
    const pdfBlob = async () => { if (!need()) return null; env.toast('Preparing the PDF…'); const x = expHead(); try { return await T().pdfIds(ids(), x.title, x.label, '', '', { key: S.key, exp: S.exp, file: x.file, topics: !!o.expTopics }); } catch (e) { env.toast('Could not make the PDF: ' + ((e && e.message) || 'try again')); return null; } };
    const exp = h('button', { type: 'button', class: 'btn pri dl-xbtn', 'aria-haspopup': 'menu', 'aria-expanded': 'false', html: ICON.down + '<span>Export</span><i aria-hidden="true">▾</i>', onclick: e => P.dropMenu(e.currentTarget, [
      { icon: P.icons.pdf, text: 'Download PDF', sub: 'Print-ready', onclick: run('pdf') },
      can('docx') ? { icon: P.icons.docx, text: 'Download Word', sub: 'Editable document', onclick: run('docx') } : null,
      can('pptx') ? { icon: P.icons.pptx, text: 'Download PowerPoint', sub: 'One question per slide', onclick: run('pptx') } : null,
      '-',
      { icon: P.icons.print, text: 'Print', sub: 'Opens the PDF to print', onclick: async () => { const r = await pdfBlob(); if (r) { const u = URL.createObjectURL(r.blob), w = window.open(u, '_blank'); if (w) w.addEventListener('load', () => { try { w.print(); } catch (x) { /* user prints from the viewer */ } }); setTimeout(() => URL.revokeObjectURL(u), 180000); } } },
      can('share') ? { icon: P.icons.share, text: 'Share PDF…', sub: 'WhatsApp, email or your phone’s apps', onclick: async () => { const r = await pdfBlob(); if (r) P.shareReady(r.blob, r.file, o.title); } } : null,
      { icon: P.icons.link, text: 'Copy link to this page', sub: 'The page link, not the PDF', onclick: () => { try { navigator.clipboard.writeText(location.href).then(() => env.toast('Page link copied')); } catch (x) { env.toast(location.href); } } }]) });
    return h('section', { class: 'dl-export', 'aria-label': 'Export these questions' },
      h('div', { class: 'dl-x-l' }, h('div', { class: 'dl-x-n' }, expCount, h('span', { text: ' questions selected' })), h('small', { text: 'Exactly the questions of this list (after your filters) are exported.' }), pool.some(r => !r.P) && P.npNote ? P.npNote() : null),
      h('div', { class: 'dl-x-sw' }, tog, sw('Answer key', 'key'), sw(can('pdf') ? 'Explanation' : 'Explanation (Premium)', 'exp')),
      h('div', { class: 'dl-x-b' }, exp,
        can('worksheets') ? h('button', { type: 'button', class: 'btn', text: 'Save', onclick: () => { if (need()) P.saveWorksheet(ids(), o.title); } }) : null,
        can('isAdmin') ? h('button', { type: 'button', class: 'btn', text: 'Create test', onclick: () => { if (need()) P.createTestFrom(ids(), o.title); } }) : null));
  };
  const act = (cls, ic, text, fn) => h('button', { type: 'button', class: 'dl-act ' + cls, onclick: fn }, h('b', { text }), h('span', { class: 'dl-act-i', html: ic }));
  const testBtn = act('test', ICON.test, o.testLabel + ' →', async () => { testBtn.disabled = true; try { await o.startTest(list.length ? list : pool); } catch (e) { env.toast(e.message || 'Could not start'); testBtn.disabled = false; } });

  const levelMenu = multi('Difficulty', ['L1', 'L2', 'L3'], F.lv, v => ({ L1: 'Confidence Booster · Level 1', L2: 'Balanced · Level 2', L3: 'Rank Booster · Level 3' })[v], v => pool.filter(r => r.d === v).length);
  const extraMenus = (o.filters || []).map(f => { const nice = new Map(f.values); return multi(f.label, f.values.map(v => v[0]), F.extra[f.key], v => nice.get(v), v => pool.filter(r => f.get(r) === v).length); });
  /* chapter by chapter: one chip per chapter with its count (a tap shows only that chapter; again shows all) */
  function chapterChips() {
    const f = (o.filters || []).find(z => z.key === 'ch'); if (!o.chapterChips || !f || f.values.length < 2) return null;
    const set = F.extra.ch, idx = (o.filters || []).indexOf(f), box = h('section', { class: 'dl-chips', 'aria-label': 'Chapters' }, h('div', { class: 'dl-chips-h' }, h('b', { text: 'Chapter-wise' }), h('small', { text: f.values.length + ' chapters' })));
    const row2 = h('div', { class: 'dl-chips-r' });
    const sync = () => { row2.querySelectorAll('.dl-chip').forEach(c => { const on = set.has(c.dataset.v); c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on)); }); const m = extraMenus[idx]; if (m && m.__sync) m.__sync(); };
    f.values.forEach(([v, t]) => { const n = pool.filter(r => f.get(r) === v).length; if (!n) return;
      row2.append(h('button', { type: 'button', class: 'dl-chip', 'data-v': v, 'aria-pressed': 'false', title: t, onclick: () => { const only = set.size === 1 && set.has(v); set.clear(); if (!only) set.add(v); sync(); apply(); } }, h('span', { class: 'dl-chip-c', text: v }), h('span', { class: 'dl-chip-t', text: String(t).startsWith(v) ? String(t).slice(String(v).length).trim() : String(t) }), h('em', { text: String(n) }))); });
    box.append(row2); chipSync = sync; return box;
  }
  let chipSync = null;
  if (o.compact) {
    /* DPP pages: everything in one line on top, then the questions */
    const typeMenu = types.length > 0 ? multi('Type', types, F.types, null, v => pool.filter(r => typeOf(r) === v).length) : null;
    const smallTest = h('button', { type: 'button', class: 'btn pri dl-small', text: (o.testLabel || 'Take test') + ' →', onclick: async e => { const btn = e.currentTarget; btn.disabled = true; try { await o.startTest(list.length ? list : pool); } catch (x) { env.toast(x.message || 'Could not start'); } btn.disabled = false; } });
    wrap.append(h('div', { class: 'dl-top' }, h('div', { class: 'dl-ttl' }, h('h2', { text: o.title }), o.sub ? h('small', { text: o.sub }) : ''), h('div', { class: 'dl-top-r' }, o.startTest ? smallTest : null)),
      exportPanel(),
      h('div', { class: 'dl-filters dl-oneline' }, togRep, extraMenus, years.length ? multi('Years', years, F.years, null, v => pool.filter(r => r.y === v).length) : null, levelMenu, typeMenu, statusMenu, h('label', { class: 'dl-sortw dl-sort-r' }, h('span', { html: ICON.sort }), sortSel)),
      h('div', { class: 'dl-bar' }, count, pagerTop), ul, pager);
  } else wrap.append(
    h('section', { class: 'lh' + (o.tone ? ' lh-tone' : ''), style: o.tone ? '--tone:' + o.tone : null },
      h('div', { class: 'lh-t' }, o.icon ? h('span', { class: 'lh-ic', html: o.icon }) : null, h('div', { class: 'lh-ttl' }, o.kicker ? h('span', { class: 'lh-kick', text: o.kicker }) : null, h('h2', { text: o.title }), o.sub ? h('p', { text: o.sub }) : ''), o.startTest ? h('button', { type: 'button', class: 'btn lh-go', onclick: async e => { const b = e.currentTarget; b.disabled = true; try { await o.startTest(list.length ? list : pool); } catch (x) { env.toast(x.message || 'Could not start'); } b.disabled = false; } }, h('span', { html: env.IC.bolt }), (o.testLabel || 'Take test')) : ''),
      h('div', { class: 'lh-st' }, [[String(pool.length), 'questions'], [solved + ' / ' + pool.length, 'attempted'], [String(right), 'correct'], [solved ? env.pct(right, solved) + '%' : '—', 'accuracy']].map(([n, l]) => h('div', { class: 'lh-s', 'data-k': l }, h('b', { text: n }), h('span', { text: l }))))),
    chapterChips() || '',
    exportPanel(),
    h('div', { class: 'dl-filters' }, togRep, extraMenus, years.length ? multi('Years', years, F.years, null, v => pool.filter(r => r.y === v).length) : null, statusMenu, levelMenu, types.length ? multi('Type', types, F.types, null, v => pool.filter(r => typeOf(r) === v).length) : null),
    h('div', { class: 'dl-bar' }, count, pagerTop, h('label', { class: 'dl-sortw' }, h('span', { html: ICON.sort }), sortSel)),
    ul, pager);
  if (o.head) o.head.querySelectorAll('.d-crumb').forEach(c => c.classList.add('d-crumb-sr'));   /* kept in the page, not shown */
  main(o.head || null, wrap);
  apply(); if (!window.katex) env.mathReady().then(() => { if (!openId) draw(); });   /* redraw once with the maths (same page, filters kept), unless a question is open */
}

/* ---------- one question, opened: full text, figure, options (tap to check), numerical answer box, error report and the tabs
   Full explanation / Others' solutions / Comments. Used by the lists here and, through AvantiList.renderQuestion, by other pages.
   x: the full record ({ id, question, options, answer, type, figure? }) or the short test form ({ i|id, q, o, a, t|type, f? }).
   o: { id, onAnswer(good), nav (element beside the tabs), reveal (show the answer at once), chosen ('B' or 'A,C' or a number: the
        student's answer, marked), tabs (['sol','oth','com']: which tabs), report (false: no error box), notes (lines under the question) } */
function buildQuestion(env, x, o) {
  o = o || {}; x = x || {};
  if (x.question == null && x.q != null) x = { id: x.id || x.i, question: x.q, options: x.o, answer: x.a, type: x.type || x.t, figure: x.f || x.figure };
  const id = String(o.id || x.id || ''), box = h('div', { class: 'dl-d' }), type = x.type || 'MCQ', onAnswer = typeof o.onAnswer === 'function' ? o.onAnswer : () => {};
  /* SUBJECTIVE questions (proofs, expressions, written answers): no answer box. A CBSE written question (Sections B to E) had made-up options until 26 Dec 2026 (a report of an old test keeps them
     too, it shows what the student ticked); in the lists it is shown without options. Nothing here changes the test screen. */
  const cbseWritten = x.exam === 'CBSE' || /^CBSE/i.test(String(x.exam || '')) ? /^[B-E]$/i.test(String(x.section || '')) : false;
  const hideOpts = !o.reveal && cbseWritten, noBox = (x.type || x.t) === 'Subjective' || (x.type || x.t) === 'Comprehension' && cbseWritten || hideOpts;
  const opts = (hideOpts ? [] : Array.isArray(x.options) ? x.options : []).slice(0, 8), raw = String(x.answer == null ? '' : x.answer).trim(), isKey = /^[A-H](\s*,\s*[A-H])*$/i.test(raw), keys = isKey ? raw.toUpperCase().split(/[^A-H]+/).filter(Boolean) : [];
  const fig = h('div', { class: 'dl-fig' });
  if (x.figure && x.figure.svg) fig.innerHTML = x.figure.svg; else if (env.content) figures(env, [id]).then(f => { const v = f[id]; if (v && v.svg) fig.innerHTML = v.svg; });
  const multi = keys.length > 1, tried = new Set(); let wrongTapped = false;
  let locked = !!o.reveal;
  const optEls = opts.map((t, k) => {
    const L = LETTERS[k], el = h('button', { type: 'button', class: 'dl-opt', 'aria-label': 'Option ' + L }, h('b', { text: L }), h('span', { class: 'dl-ot', html: rich(t) }), h('span', { class: 'dl-mk', 'aria-hidden': 'true' }));
    el.addEventListener('click', () => {
      if (/^BONUS$/i.test(raw)) { if (locked) return; locked = true; onAnswer(true); if (env.toast) env.toast('Bonus question: full marks to every student.'); return; }
      if (!keys.length) { if (env.toast) env.toast('The answer for this question is not available yet.'); return; }
      if (locked || tried.has(L)) return; tried.add(L);
      const good = keys.includes(L); if (!multi) onAnswer(good); else if (!good) { if (!wrongTapped) onAnswer(false); wrongTapped = true; } else if (!wrongTapped && [...tried].filter(z => keys.includes(z)).length === keys.length) onAnswer(true);
      el.classList.add(good ? 'ok' : 'bad'); el.lastChild.innerHTML = good ? ICON.chk : ICON.x;
      el.setAttribute('aria-label', 'Option ' + L + (good ? ', correct' : ', wrong'));
      if (!multi) { locked = true; if (!good) optEls.forEach((q, j) => { if (keys.includes(LETTERS[j])) { q.classList.add('ok', 'show'); q.lastChild.innerHTML = ICON.chk; } }); }
      else if ([...tried].filter(z => keys.includes(z)).length === keys.length) locked = true;
    });
    return el;
  });
  /* a report: the student's answer and the key are marked at once */
  const chosen = String(o.chosen == null ? '' : o.chosen).toUpperCase().split(/[^A-H]+/).filter(Boolean);
  if (o.reveal && opts.length) optEls.forEach((el, j) => { const L = LETTERS[j], key = keys.includes(L), mine = chosen.includes(L);
    if (key) { el.classList.add('ok', 'show'); el.lastChild.innerHTML = ICON.chk; } else if (mine) { el.classList.add('bad'); el.lastChild.innerHTML = ICON.x; }
    if (mine) el.classList.add('mine'); el.setAttribute('aria-label', 'Option ' + L + (key ? ', correct answer' : '') + (mine ? ', your answer' : '')); });
  /* numerical: type the value and check it */
  let numBox = null;
  if (noBox && !opts.length) numBox = null;
  else if (!opts.length && o.reveal) {
    numBox = h('div', { class: 'dl-num' }, h('div', { class: 'dl-numres ok', html: ICON.chk + '<b>Answer:</b> ' + (raw ? rich(raw) : '—') }),
      o.chosen != null && String(o.chosen).trim() !== '' ? h('div', { class: 'dl-numres', html: '<b>Your answer:</b> ' + esc(String(o.chosen)) }) : null);
  } else if (!opts.length) {
    const inp = h('input', { type: 'text', inputmode: 'decimal', class: 'dl-numin', placeholder: 'Type your answer', 'aria-label': 'Your answer', autocomplete: 'off' }), res = h('div', { class: 'dl-numres', role: 'status' });
    let checked = false;   /* one try, like the options: the answer is shown after it */
    /* the typed answer as a number: "1/2" = 0.5, "2,5" = 2.5, "−3" = -3; anything else is not a number (it is never read as digits glued together, "1/2" is not 12) */
    const numOf = s => { const t = String(s).replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/(\d)(sq\.?units?|units?|cm|m|kg|s|°|%)$/i, '$1').replace(/^(-?\d+),(\d+)$/, '$1.$2'); const fr = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(t);
      if (fr) return +fr[2] ? +fr[1] / +fr[2] : NaN; return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? parseFloat(t) : NaN; };
    const check = () => {
      if (checked) return;
      const v = inp.value.trim(); if (!v) { inp.focus(); return; } if (/^BONUS$/i.test(raw)) { checked = true; inp.readOnly = true; { const cb = numBox && numBox.querySelector('.dl-numrow .btn'); if (cb) cb.disabled = true; } onAnswer(true); res.className = 'dl-numres ok'; res.innerHTML = ICON.chk + '<b>Bonus question</b> · full marks to every student'; return; } if (!raw) { if (env.toast) env.toast('The answer for this question is not available yet.'); return; }
      /* the key is a number, a range "a to b", or several accepted numbers "a or b" */
      const range = /^(-?\d+(?:\.\d+)?)\s*to\s*(-?\d+(?:\.\d+)?)$/i.exec(raw), n = numOf(v), alts = raw.split(/\s+or\s+/i).map(z => z.trim()); let good = false;
      const same = k => Math.abs(n - parseFloat(k)) < 1e-6 || Math.abs(n - parseFloat(k)) <= Math.abs(parseFloat(k)) * 1e-9;
      if (range) good = n >= Math.min(+range[1], +range[2]) - 1e-9 && n <= Math.max(+range[1], +range[2]) + 1e-9; else if (alts.every(k => /^-?\d+(\.\d+)?$/.test(k))) good = !isNaN(n) && alts.some(same); else good = v.replace(/\s/g, '').toLowerCase() === raw.replace(/\s/g, '').toLowerCase();
      checked = true; inp.readOnly = true; const cb = numBox && numBox.querySelector('.dl-numrow .btn'); if (cb) cb.disabled = true;
      onAnswer(good); res.className = 'dl-numres ' + (good ? 'ok' : 'bad'); res.innerHTML = (good ? ICON.chk + '<b>Correct</b>' : ICON.x + '<b>Wrong</b> · correct answer: ') + (good ? '' : rich(raw)); if (window.AvantiMathFit) window.AvantiMathFit.fit(res);
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    numBox = h('div', { class: 'dl-num' }, h('div', { class: 'dl-numrow' }, inp, h('button', { type: 'button', class: 'btn pri', text: 'Check', onclick: check })), res);
  }
  const rep = o.report === false || !env.A ? null : reportBox(env, id);
  const want = Array.isArray(o.tabs) ? o.tabs : ['sol', 'oth', 'com'];
  const panes = { sol: h('div', { class: 'dl-pane' }), oth: h('div', { class: 'dl-pane', hidden: true }), com: h('div', { class: 'dl-pane', hidden: true }) }, loaded = {}, tabs = h('div', { class: 'dl-tabs', role: 'tablist' });
  const small = window.matchMedia && window.matchMedia('(max-width: 520px)').matches, TN = small ? { sol: 'Explanation', oth: 'Others', com: 'Comments' } : { sol: 'Full explanation', oth: 'Others solutions', com: 'Comments' };
  const tabBtns = {}; [['sol', TN.sol], ['oth', TN.oth], ['com', TN.com]].filter(([k]) => want.includes(k)).forEach(([k, t]) => { const b = h('button', { type: 'button', role: 'tab', class: 'dl-tab', 'aria-selected': 'false', text: t, onclick: () => show(k) }); tabBtns[k] = b; tabs.append(b); });
  const body = h('div', { class: 'dl-tabbody', hidden: true }, panes.sol, panes.oth, panes.com);
  const show = k => {
    const was = !body.hidden && tabBtns[k].getAttribute('aria-selected') === 'true'; body.hidden = was;
    Object.keys(panes).forEach(p => { panes[p].hidden = was || p !== k; if (tabBtns[p]) tabBtns[p].setAttribute('aria-selected', String(!was && p === k)); });
    if (was || loaded[k]) return; loaded[k] = true;
    if (k === 'sol') solution(env, id, panes.sol); else if (k === 'oth') others(env, id, panes.oth, n => { tabBtns.oth.textContent = TN.oth + (n ? ' (' + n + ')' : ''); }); else comments(env, id, panes.com, n => { tabBtns.com.textContent = TN.com + (n ? ' (' + n + ')' : ''); });
  };
  /* {{figure}} marks where the picture belongs: the text before it, the figure, then the rest of the text */
  const qParts = String(x.question == null ? '' : x.question).split('{{figure}}'), qHead = qParts[0], qTail = qParts.slice(1).join(' ').trim();
  const q = h('div', { class: 'dl-fullq', html: rich(qHead, true) }), qAfter = qTail ? h('div', { class: 'dl-fullq', html: rich(qTail, true) }) : null;
  const notes = (o.notes || []).filter(Boolean).map(t => h('div', { class: 'dl-rep', text: t }));
  const optBox = optEls.length ? h('div', { class: 'dl-opts' }, optEls) : null;
  const kids = [q, fig, qAfter, optBox, numBox, ...notes,
    rep, want.length || o.nav ? h('div', { class: 'dl-tabrow' }, tabs, o.nav || null) : null, want.length ? body : null].filter(Boolean);
  box.append(...kids);
  requestAnimationFrame(() => layoutOpts(optBox));
  const mr = env.mathReady ? env.mathReady() : (window.AvantiBoot && window.AvantiBoot.katex ? window.AvantiBoot.katex().catch(() => {}) : Promise.resolve());
  Promise.resolve(mr).then(() => { q.innerHTML = rich(qHead, true); if (qAfter) qAfter.innerHTML = rich(qTail, true); optEls.forEach((el, k) => { el.querySelector('.dl-ot').innerHTML = rich(opts[k]); }); layoutOpts(optBox); if (window.AvantiMathFit) window.AvantiMathFit.fit(box); });
  return box;
}

/* ---------- full explanation ---------- */
function solution(env, id, pane) {
  pane.textContent = 'Loading…';
  const mr = env.mathReady ? env.mathReady() : (window.AvantiBoot && window.AvantiBoot.katex ? window.AvantiBoot.katex().catch(() => {}) : Promise.resolve());
  const fit = box => { if (window.AvantiMathFit) window.AvantiMathFit.fit(box); };   /* arrows on new lines, long formulas shrunk or wrapped, List-I / List-II tables */
  Promise.all([env.content.sols([id]), Promise.resolve(mr).catch(() => {})]).then(([m]) => {
    const sv = m && m[id]; pane.textContent = '';
    if (!sv) { pane.append(h('p', { class: 'dl-soft', text: 'Full explanation not added yet.' })); return; }
    /* a solution stored as {t, f}: f is its own picture, placed where {{figure}} stands (or after the text) */
    let t = typeof sv === 'string' ? sv : String(sv.t || ''); const f = typeof sv === 'object' && sv.f && sv.f.svg ? sv.f.svg : '';
    if (window.AvantiMathFit && window.AvantiMathFit.lines) t = window.AvantiMathFit.lines(t); const parts = t.split('{{figure}}'), box = h('div', { class: 'dl-sol', html: f ? rich(parts[0]) + '<div class="dl-solfig">' + f + '</div>' + rich(parts.slice(1).join(' ')) : rich(t) });
    pane.append(box); fit(box);
    if (/\{\{solfig\}\}/.test(box.innerHTML)) {   /* a picture that belongs to the explanation (for example the graph of a linear programming problem) */
      Promise.resolve(env.content.figures ? env.content.figures([id]) : {}).then(f => { const v = f && f[id + '#sol']; box.innerHTML = box.innerHTML.replace(/\{\{solfig\}\}/g, v && v.svg ? v.svg : ''); fit(box); }).catch(() => { box.innerHTML = box.innerHTML.replace(/\{\{solfig\}\}/g, ''); fit(box); });
    }
  }).catch(() => { pane.textContent = ''; pane.append(h('p', { class: 'dl-soft bad', text: 'Could not load the explanation. Check your connection.' })); });
}
/* ---------- other people's solutions (each person: at most 2 images per question in all) ---------- */
const MAX_IMG = 2;
function shrink(file) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => (b ? res(b) : rej(new Error('Could not read the image'))), 'image/jpeg', 0.82); };
    img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('That file is not an image')); }; img.src = u;
  });
}
const when = t => { try { return new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } };
const who = (a, at) => h('div', { class: 'dl-who' }, h('b', { text: (a && a.name) || 'Member' }), h('span', { class: 'dl-role', text: (a && a.role) || '' }), h('span', { class: 'dl-when', text: when(at) }));
function others(env, id, pane, count) {
  const A = env.A; pane.textContent = '';
  let used = 0;   /* images this person has already posted for this question */
  const left = () => Math.max(0, MAX_IMG - used), hint = () => (left() ? 'Up to ' + left() + ' image' + (left() === 1 ? '' : 's') + ', handwritten or typed (2 per question in all).' : 'You have already added 2 images for this question, the most allowed. Delete one of your solutions to add another.');
  const form = h('div', { class: 'dl-form', hidden: true }), msg = h('span', { class: 'dl-soft', text: hint() });
  const pick = h('input', { type: 'file', accept: 'image/*', multiple: true, 'aria-label': 'Choose up to 2 images' }), prev = h('div', { class: 'dl-prev' }), note = h('textarea', { rows: 2, maxlength: 500, placeholder: 'Optional note (for example: shorter method)' });
  let files = []; const drawPrev = () => { prev.querySelectorAll('img').forEach(im => URL.revokeObjectURL(im.src)); prev.textContent = ''; files.forEach((f, i) => prev.append(h('span', {}, h('img', { src: URL.createObjectURL(f), alt: 'Image ' + (i + 1) }), h('button', { type: 'button', 'aria-label': 'Remove image', text: '×', onclick: () => { files.splice(i, 1); drawPrev(); } })))); };
  pick.addEventListener('change', () => { const add = Array.from(pick.files || []); let over = false; add.forEach(f => { if (files.length < left()) files.push(f); else over = true; }); pick.value = ''; msg.textContent = over ? 'Only ' + left() + ' image' + (left() === 1 ? '' : 's') + ' can be added for this question (2 in all).' : hint(); drawPrev(); });
  const send = h('button', { type: 'button', class: 'btn pri', text: 'Post solution', onclick: async () => {
    if (!left()) { msg.textContent = hint(); return; }
    if (!files.length) { msg.textContent = 'Choose at least one image.'; return; }
    if (files.length > left()) files = files.slice(0, left());
    const s = A().session, uid = s && s.user ? s.user.id : (A().profile || {}).id; if (!uid) { msg.textContent = 'Please sign in again.'; return; }
    send.disabled = true; msg.textContent = 'Uploading…';
    try {
      const paths = await Promise.all(files.map((f, i) => shrink(f).then(async b => { const path = uid + '/' + Date.now() + '-' + i + '-' + Math.random().toString(36).slice(2, 8) + '.jpg'; const r = await A().sb.storage.from('user-solutions').upload(path, b, { contentType: 'image/jpeg' }); if (r.error) throw r.error; return path; })));
      const r = await A().sb.rpc('add_qb_solution', { p_qid: id, p_images: paths, p_note: note.value.trim() || null }); if (r.error) throw new Error(r.error.message);
      others(env, id, pane, count);
    } catch (e) { send.disabled = false; msg.textContent = 'Could not post: ' + (e.message || 'try again') + '.'; }
  } });
  form.append(pick, prev, note, h('div', { class: 'dl-row2' }, send, msg));
  const list = h('div', {}, 'Loading…');
  pane.append(h('button', { type: 'button', class: 'btn pri', text: 'Add your solution', onclick: () => { form.hidden = !form.hidden; } }), form, freeNote(env, 'solutions') || '', list);
  A().sb.rpc('qb_solutions_for', { p_qid: id }).then(async r => {
    if (r.error) throw new Error(r.error.message); const rows = r.data || []; count(rows.length);
    used = rows.filter(x => x.mine).reduce((a, x) => a + (x.images || []).length, 0); msg.textContent = hint(); pick.disabled = !left();
    const paths = rows.flatMap(x => x.images || []); let urls = {};
    if (paths.length) { const s = await A().sb.storage.from('user-solutions').createSignedUrls(paths, 3600); ((s && s.data) || []).forEach(z => { if (z.signedUrl) urls[z.path] = z.signedUrl; }); }
    list.textContent = ''; if (!rows.length) { list.append(h('p', { class: 'dl-soft', text: freeNote(env, '') ? 'You have not added a solution yet.' : 'No one has added a solution yet. Be the first.' })); return; }
    rows.forEach(x => { const it = h('div', { class: 'dl-item' }), w = who(x.author, x.at);
      if (x.mine || A().perm.isAdmin) w.append(h('button', { type: 'button', class: 'dl-del', text: 'Delete', onclick: () => { if (window.confirm('Delete this solution?')) A().sb.rpc('delete_qb_solution', { p_id: x.id }).then(r => { if (r && r.error) { if (env.toast) env.toast(r.error.message || 'Could not delete.'); return; } if (x.mine && (x.images || []).length) A().sb.storage.from('user-solutions').remove(x.images).catch(() => {}); others(env, id, pane, count); }); } }));
      it.append(w); if (x.note) it.append(h('p', { class: 'dl-text', text: x.note }));
      const imgs = h('div', { class: 'dl-imgs' }); (x.images || []).forEach((p, i) => { const u = urls[p]; if (u) imgs.append(h('img', { src: u, alt: 'Solution image ' + (i + 1), loading: 'lazy', onclick: () => window.open(u, '_blank', 'noopener') })); }); it.append(imgs); list.append(it); });
  }).catch(() => { list.textContent = ''; list.append(h('p', { class: 'dl-soft bad', text: 'Could not load solutions. Check your connection.' })); });
}
/* Free accounts: other students' solutions and comments are part of Premium (the server sends a Free account only its own) */
function freeNote(env, what) {
  const p = (env.A && env.A() && env.A().perm) || {};
  if (p.premium || p.staff || p.isAdmin) return null;
  return h('p', { class: 'dl-soft' }, 'Other students’ ' + what + ' are part of Premium. You see only your own. ', h('a', { href: '#/membership', text: 'Get Premium' }));
}
/* ---------- comments (post at once) ---------- */
function comments(env, id, pane, count) {
  const A = env.A; pane.textContent = '';
  const ta = h('textarea', { rows: 2, maxlength: 1000, placeholder: 'Write a comment, a doubt or a shorter method', 'aria-label': 'Your comment' }), msg = h('span', { class: 'dl-soft' }), list = h('div', {}, 'Loading…'); let n = 0;
  const draw = r => { const it = h('div', { class: 'dl-item' }), w = who(r.author, r.at); if (r.mine || A().perm.isAdmin) w.append(h('button', { type: 'button', class: 'dl-del', text: 'Delete', onclick: () => A().sb.rpc('delete_qb_comment', { p_id: r.id }).then(res => { if (res && res.error) { if (env.toast) env.toast(res.error.message || 'Could not delete the comment.'); return; } it.remove(); n--; count(n); }, () => { if (env.toast) env.toast('Could not delete the comment. Check your connection.'); }) })); it.append(w, h('p', { class: 'dl-text', text: r.body })); return it; };
  const post = h('button', { type: 'button', class: 'btn pri', text: 'Post comment', onclick: async () => {
    const t = ta.value.trim(); if (!t) { msg.textContent = 'Write something first.'; return; } post.disabled = true; msg.textContent = 'Posting…';
    const r = await A().sb.rpc('add_qb_comment', { p_qid: id, p_body: t }); post.disabled = false;
    if (r.error) { msg.textContent = r.error.message + '.'; return; } ta.value = ''; msg.textContent = ''; if (!n) list.textContent = ''; n++; count(n); list.insertBefore(draw(r.data), list.firstChild);
  } });
  pane.append(h('div', { class: 'dl-form' }, ta, h('div', { class: 'dl-row2' }, post, msg)), freeNote(env, 'comments') || '', list);
  A().sb.rpc('qb_comments_for', { p_qid: id }).then(r => { if (r.error) throw new Error(r.error.message); const rows = (r.data || []).slice().reverse(); n = rows.length; count(n); list.textContent = ''; if (!rows.length) { list.append(h('p', { class: 'dl-soft', text: 'No comments yet.' })); return; } rows.forEach(x => list.append(draw(x))); })
    .catch(() => { list.textContent = ''; list.append(h('p', { class: 'dl-soft bad', text: 'Could not load comments. Check your connection.' })); });
}
/* ---------- report an error (only the admin sees it) ---------- */
function reportBox(env, id) {
  const A = env.A, ta = h('textarea', { rows: 3, maxlength: 1000, placeholder: 'What is wrong? (for example: option C should be 2π/3, the answer key is B, figure missing)', 'aria-label': 'Describe the error' }), msg = h('span', { class: 'dl-soft', text: 'Only the admin sees this.' });
  const box = h('div', { class: 'dl-rbox', hidden: true }, h('b', { text: 'Report an error in this question' }), ta, h('div', { class: 'dl-row2' }, h('button', { type: 'button', class: 'btn pri', text: 'Send report', onclick: async e => {
    if (ta.value.trim().length < 5) { msg.textContent = 'Describe the error first.'; return; } e.target.disabled = true; msg.textContent = 'Sending…';
    const r = await A().sb.rpc('submit_qb_report', { p_qid: id, p_note: ta.value.trim() }); e.target.disabled = false;
    if (r.error) { msg.textContent = r.error.message + '.'; return; } ta.value = ''; msg.textContent = 'Only the admin sees this.'; box.hidden = true; env.toast('Thanks. The admin will check this.');
  } }), h('button', { type: 'button', class: 'btn', text: 'Close', onclick: () => { box.hidden = true; } }), msg));
  return box;
}

/* ---------- "Similar to <paper Qn>": a label that opens that question in a pop-up (owner's order, 4 Dec 2026) ----------
   It sits inside the row's own button, so it is a span with role=button (a button may not hold a button) and stops the click from opening the row. */
function simLink(env, id, label) {
  const open = e => { e.preventDefault(); e.stopPropagation(); similarPop(env, id, label); };
  return h('span', { class: 'dl-repq', role: 'button', tabindex: '0', title: 'Open this question', text: label, onclick: open, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') open(e); } });
}
function similarPop(env, id, label) {
  const last = document.activeElement, body = h('div', { class: 'dl-sim-b' }, h('p', { class: 'dl-soft', text: 'Loading the question…' }));
  const x0 = h('button', { type: 'button', class: 'dl-sim-x', 'aria-label': 'Close', html: ICON.x });
  const back = h('div', { class: 'dl-sim-back', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Similar question: ' + label },
    h('div', { class: 'dl-sim' }, h('div', { class: 'dl-sim-h' }, h('div', { class: 'dl-sim-t' }, h('small', { text: 'Similar question' }), h('b', { text: label })), x0), body));
  const key = e => { if (e.key === 'Escape') shut(); };
  function shut() { back.remove(); document.removeEventListener('keydown', key); document.documentElement.classList.remove('dl-sim-on'); if (last && last.focus) last.focus(); }
  x0.addEventListener('click', shut); back.addEventListener('click', e => { if (e.target === back) shut(); }); document.addEventListener('keydown', key);
  document.body.append(back); document.documentElement.classList.add('dl-sim-on'); x0.focus();
  const fail = t => { body.textContent = ''; body.append(h('p', { class: 'dl-soft bad', text: t })); };
  const D = env.D, have = D && D.raw && D.raw.get(id);
  const row = D && D.byId && D.byId.get(id);
  const ready = have ? Promise.resolve() : row && env.need ? env.need([row]) : Promise.reject(new Error('not in this account'));
  ready.then(() => {
    const x = D.raw.get(id); if (!x) { fail('This question is not available in your account.'); return; }
    noteRecords(new Map([[id, x]]));
    body.textContent = ''; body.append(buildQuestion(env, x, { id }));
  }, e => fail(/not in this account/.test(e && e.message || '') ? 'This question is not available in your account.' : 'Could not load the question. Check your connection and try again.'));
}

/* for other pages (portal.js test report): the same opened question, with its own small toast */
function miniToast(m) { let t = document.getElementById('dToast'); if (!t) { t = h('div', { id: 'dToast', class: 'd-toast', role: 'status' }); document.body.append(t); } t.textContent = m; t.classList.add('on'); clearTimeout(miniToast.t); miniToast.t = setTimeout(() => t.classList.remove('on'), 2600); }
const defEnv = () => ({ A: () => window.AvantiAuth, toast: miniToast, content: window.AvantiContent, mathReady: () => (window.AvantiBoot && window.AvantiBoot.katex ? window.AvantiBoot.katex().catch(() => {}) : Promise.resolve()) });
function renderQuestion(q, o) { o = o || {}; return buildQuestion(Object.assign(defEnv(), o.env || {}), q, o); }

window.DashList = Object.freeze({ render, noteRecords });
window.AvantiList = Object.freeze({ renderQuestion, label: qLabel, repeatsOf, noteRecords, layoutOpts });
})();
