/* अंक-IT \u00b7 Mathematics Dashboard: Question Bank, DPPs, PYPs and Handouts. One file, no build step. Tests and results live in portal.js. */
(function () {
'use strict';
const h = window.AvantiUtil.h;
let OPTS = null;
const SHEET_W = 794, SHEET_H = 1123, PAD_X = 36, COL_GAP = 22;
const MAX_FS = 15, MAN_MIN = 13.5, AUTO_MIN = 13.5;
/* libraries are served from this website (vendor/, copied from npm), never from other sites */
const CDN = {
  auto: 'vendor/katex-auto-render-0.16.22.min.js',
  h2c: 'vendor/html2canvas-1.4.1.min.js',
  pdf: 'vendor/jspdf-2.5.1.umd.min.js',
  pptx: 'vendor/pptxgenjs-3.12.0.bundle.js',
  docx: 'vendor/docx-8.5.0.umd.js',
  zip: 'vendor/jszip-3.10.1.min.js'
};
/* Word / PowerPoint code that only the admin's account can download (Supabase Storage) */
const officeCode = () => Promise.all([window.AvantiContent.adminScript('admin/mathdoc.js'), window.AvantiContent.adminScript('admin/office.js')]);
const DIFF = { L1: 'L1', L2: 'L2', L3: 'L3' };
const RANK = { L1: 0, L2: 1, L3: 2 };
const TYPES = ['MCQ', 'MSQ', 'Numerical', 'Subjective', 'Comprehension', 'Matching'];

/* Out-of-syllabus questions (bank field oo): include or exclude them from the DPP library */
const OOS = { ex: false };
try { OOS.ex = localStorage.getItem('oosEx2') === '1'; } catch (e) {}
function oosBox() {
  const n = BANK && BANK.all ? BANK.all.filter(q => q.oo).length : 0;
  return h('div', { class: 'fld' }, h('span', { class: 'lbl', text: 'Out-of-syllabus questions' }),
    h('div', { class: 'seg oosSeg' }, h('button', { type: 'button', 'data-act': 'oos', 'data-k': 'in', text: 'Include' }), h('button', { type: 'button', 'data-act': 'oos', 'data-k': 'ex', text: 'Exclude' })),
    h('p', { class: 'hint', text: n + ' PYQs are marked out of syllabus (topics removed from the current JEE syllabus). Exclude keeps them out of every test and DPP.' }));
}
function syncOos() { document.querySelectorAll('.oosSeg button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.k === 'ex') === OOS.ex))); }
function applyOos() {
  BANK.qs = OOS.ex ? BANK.all.filter(q => !q.oo) : BANK.all.slice();
  SUBS = buildSubDpps(BANK.qs, CHMAP); buildPyqTopics();
  Object.keys(BK).forEach(k => delete BK[k]);
  ['cw', 'sw'].forEach(t => { PDFT[t].sel = null; PDFT[t].v++; if ($('#' + t + 'List')) renderPdfTab(t); });
  window.__oosInfo = () => ({ n: BANK.qs.length, all: BANK.all.length, oo: BANK.qs.filter(q => q.oo).length, subs: SUBS.length });
}
let KATEX_P = null;
/* the maths fonts are all loaded BEFORE a page is measured (big brackets and integrals use fonts of their own: measured without them, the page came out
   shorter than it prints and its last lines ran into the foot). At most 6 seconds; a font that fails is skipped */
let KFONTS = null;
const mathReady = async () => { await KATEX_P; if (!KFONTS) KFONTS = Promise.race([Promise.all([...document.fonts].filter(f => /KaTeX/.test(f.family)).map(f => f.load().catch(() => null))), new Promise(r => setTimeout(r, 6000))]); await KFONTS; };
let BANK = null, BYID = new Map(), CHMAP = new Map(), downloads = { save: o => new Promise(res => { const blob = o.data instanceof Blob ? o.data : new Blob([o.data]); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = o.filename || 'download'; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); res(true); }, 1500); setTimeout(() => { URL.revokeObjectURL(a.href); }, 120000); }) };   /* the address stays alive for two minutes: a big file must not be cut off while the browser is still saving it */ /* plain browser download until (and unless) the Claude runtime offers its own */

/* ---------- permissions ----------
   The plan (Free, free week, Premium, Avanti, Staff) comes from the user's Supabase profile, read by auth.js.
   Owner's rule, 26 Dec 2026. Every account: PDF and print of PYQs, with the answer key. Premium: also PDFs with worked solutions, practice questions, DPPs and handouts.
   Word / PowerPoint: Avanti staff and the admin only, never Premium. The admin: everything, including
   share and copy. Every download, print, share and copy path below checks G() / need() as well as hiding its button, and the
   Word / PowerPoint code itself (admin/ in the bucket) is sent by the server only to the admin and Avanti staff (content_allowed). */
const PERM = () => (window.AvantiAuth && window.AvantiAuth.perm) || {};
function G(what) { return PERM()[what] === true || (what === 'pdf' && PYQ_PDF_OK); }
/* Free accounts may download PDFs of past-year questions (PYQs) only, without the worked solutions: allowed while an export made of PYQs alone is running. */
let PYQ_PDF_OK = false;
const pyqOnly = pages => !!pages.length && pages.every(pg => (pg.qs || []).length && pg.qs.every(x => x && x.s === 'P'));
function need(what) {
  if (G(what)) return true;
  toast(what === 'docx' || what === 'pptx' ? 'Word and PowerPoint files are only for Avanti staff.' : ['share', 'copy'].includes(what) && G('pdf') ? 'Your plan includes PDF downloads and printing only.' : 'This needs a Premium membership. Open the profile menu and choose Membership.');
  return false;
}
const extPerm = f => { const e = String(f || '').split('.').pop().toLowerCase(); return e === 'pdf' ? 'pdf' : e === 'pptx' ? 'pptx' : 'docx'; };
function gatedDownloads(d) { return { save: o => need(extPerm(o && o.filename)) ? d.save(o) : Promise.reject(Object.assign(new Error('Not allowed on your plan'), { code: 'declined' })) }; }
/* ---------- helpers ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const _svg = d => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const ICO = {
  print: _svg('<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>'),
  share: _svg('<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.7 15.7 6.3M8.3 13.3l7.4 4.4"/>'),
  chat: _svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
  mail: _svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>'),
  link: _svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>'),
  bw: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
  dl: _svg('<path d="M12 4v11"/><path d="M7.5 11 12 15.5 16.5 11"/><path d="M5 19.5h14"/>'),
  drive: '<img src="img/drive.png" width="22" height="20" alt="" style="display:block">',
  max: _svg('<path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/>'),
  min: _svg('<path d="M9 4v5H4"/><path d="M15 4v5h5"/><path d="M9 20v-5H4"/><path d="M15 20v-5h5"/>')
};
const fileIco = (t, stack) => '<svg viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (stack ? '<path d="M9 3h9l6 6v10"/>' : '') + '<path d="M6 5h11l6 6v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M17 5v6h6"/><text x="14" y="21" text-anchor="middle" font-size="6.4" font-weight="800" fill="currentColor" stroke="none" font-family="Inter,Arial,sans-serif">' + t + '</text></svg>';
const FIMG = { pdf: '<img src="img/pdf.png" width="36" height="36" alt="" style="display:block;object-fit:contain">', docx: '<img src="img/word.png" width="38" height="33" alt="" style="display:block;object-fit:contain">', pptx: '<img src="img/ppt.png" width="38" height="33" alt="" style="display:block;object-fit:contain">' };
const FT = { pdf: ['PDF', 'PDF'], docx: ['DOC', 'Word (editable)'], pptx: ['PPT', 'PowerPoint (editable)'] };
const sum = a => a.reduce((x, y) => x + y, 0);
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function lsGet(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage may be blocked */ } }
let toastT;
function toast(msg) {
  let t = $('.toast'); if (t) t.remove();
  t = h('div', { class: 'toast', role: 'status', text: msg }); document.body.append(t);
  clearTimeout(toastT); toastT = setTimeout(() => t.remove(), Math.max(3200, String(msg).length * 80));
}
const loaded = {};
function loadOne(url) {
  return new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = url; s.onload = res; s.onerror = () => { s.remove(); rej(new Error('Could not load ' + url.split('/').pop())); };
    document.head.append(s);
  });
}
function loadScript(url) {
  if (loaded[url]) return loaded[url];
  return (loaded[url] = (async () => {
    let err;
    for (let k = 0; k < 3; k++) { try { await loadOne(url); return; } catch (e) { err = e; await new Promise(r => setTimeout(r, 400 * (k + 1))); } }
    delete loaded[url];
    throw new Error((err && err.message ? err.message : 'Could not load a library') + '. Check your connection.');
  })());
}
function math(node) {
  if (!window.renderMathInElement) return;
  try {
    window.renderMathInElement(node, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, macros: { '\\frac': '\\dfrac{#1}{#2}' } });
  } catch (e) { /* leave raw text */ }
}
const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
/* options that do not fit on one line of their place go down a step: 4 in a row -> 2 x 2 -> one per row (owner's rule, never a broken 2 x 2). buildQ() only guesses from the
   text; here the drawn width counts, at the letter size being tried */
function fitOpts(nd) {
  nd.querySelectorAll('.opts').forEach(box => {
    const want = box.dataset.c || (box.dataset.c = (/\bc[124]\b/.exec(box.className) || ['c1'])[0]), kids = [...box.children];
    if (want === 'c1' || !kids.length) return;
    box.classList.remove('c1', 'c2', 'c4'); box.classList.add(want);
    const W = box.clientWidth, gap = parseFloat(getComputedStyle(box).columnGap) || 0; if (!W) return;
    kids.forEach(k => { k.style.width = 'max-content'; });
    const max = Math.max(...kids.map(k => k.getBoundingClientRect().width));
    kids.forEach(k => { k.style.width = ''; });
    const fits = n => max <= (W - gap * (n - 1)) / n + .5, c = want === 'c4' && fits(4) ? 'c4' : fits(2) ? 'c2' : 'c1';
    if (c !== want) { box.classList.remove(want); box.classList.add(c); }
  });
}
/* wide maths: shrink to the available width instead of spilling into the next column */
function fitMath(nd) {
  const qb = nd.querySelector('.qb'); if (!qb || !qb.clientWidth) return;
  nd.querySelectorAll('.mfit').forEach(w => { const c = w.firstElementChild; c.style.transform = c.style.position = c.style.margin = ''; w.replaceWith(c); });
  fitOpts(nd);
  nd.querySelectorAll('.katex-display').forEach(d => {
    const html = d.querySelector('.katex-html'); if (!html) return;
    html.style.transform = ''; d.style.height = '';
    const w = d.clientWidth || qb.clientWidth, cw = html.scrollWidth;
    if (cw > w + 1) {
      /* too wide for the column: let it wrap at the = and + signs (inline maths breaks lines) instead of shrinking it */
      const ann = d.querySelector('annotation');
      if (ann && window.katex) {
        try { const wr = h('div', { class: 'dwrap' }); wr.innerHTML = window.katex.renderToString(softSet(ann.textContent), { displayMode: false, throwOnError: false, macros: { '\\frac': '\\dfrac{#1}{#2}' } }); d.replaceWith(wr); return; } catch (e) { /* keep the shrunk version */ }
      } const k = (w - 2) / cw, hh = d.offsetHeight; html.style.transformOrigin = 'left top'; html.style.transform = 'scale(' + k + ')'; d.style.height = Math.ceil(hh * k) + 'px'; }
  });
  nd.querySelectorAll('.katex .base').forEach(bs => {
    if (bs.closest('.katex-display')) return;
    const opt = bs.closest('.opt'), cell = bs.closest('td,th'), avail = opt ? opt.clientWidth - opt.firstElementChild.offsetWidth - 6 : cell ? cell.clientWidth - 10 : (bs.closest('.stem') || qb).clientWidth, w = bs.offsetWidth;
    if (!avail || w <= avail + 1) return;
    const k = (avail - 2) / w, wrap = h('span', { class: 'mfit', style: 'display:inline-block;position:relative;margin:.25em 0;vertical-align:middle;width:' + Math.ceil(w * k) + 'px;height:' + Math.ceil(bs.offsetHeight * k) + 'px' });
    bs.replaceWith(wrap); wrap.append(bs); bs.style.position = 'absolute'; bs.style.left = bs.style.top = bs.style.margin = '0';   /* exactly in the space kept for it (it stood lower and ran into the next line) */ bs.style.transformOrigin = 'left top'; bs.style.transform = 'scale(' + k + ')';
  });
}
const plain = s => s.replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}\\()^_]/g, '');

/* ---------- question logic ---------- */
/* a question is in the pool when its source is ticked; the exam choice only matters for PYQs */

/* ---------- sheet building ---------- */
function colWidth(cols) { return Math.floor((SHEET_W - 2 * PAD_X - (cols - 1) * COL_GAP) / cols); }
/* PYQ section label (chapterwise + question paper, preview and exports): JEE Main = date + shift, JEE ADV = paper + year, NDA = I or II + year, KCET / IAT / AIEEE / IIT = year */
function pyqLabel(q) {
  const y = q.y ? String(q.y) : '', p = String(q.p || '');
  if (q.e === 'Main') { if (exOf(q) !== 'JEE Main') return 'AIEEE' + (y ? ' ' + y : ''); const m = /(\d{1,2} [A-Za-z]{3} \d{4})(.*)$/.exec(p); return m ? ('JEE Main ' + m[1] + (m[2] || '').replace(/\s+/g, ' ').trimEnd()) : 'JEE Main' + (y ? ' ' + y : ''); }
  if (q.e === 'Adv') { const m = /Paper\s*(\d)/i.exec(p); return (exOf(q) === 'IIT' ? 'IIT-JEE' : 'JEE ADV') + (m ? ' P' + m[1] : '') + (y ? ' ' + y : ''); }
  if (q.e === 'NDA') { const m = /\((NDA[^)]*)\)/.exec(p); return (m ? m[1] : 'NDA') + (y ? ' ' + y : ''); }
  if (q.e === 'CBSE') return 'CBSE Class 12 ' + (y || '') + (p ? ' (' + p.replace(/^CBSE\.12\.\d{4}\./, '') + ')' : '');
  return ({ CUET: 'CUET-UG', JAM: 'IIT JAM', CPG: 'CUET-PG', NET: 'CSIR-NET', ISC: 'ISC Class 12' }[q.e] || q.e) + (y ? ' ' + y : '');
}
function tagText(q) { if (q._srcOnly && q.s !== 'P') return '';   /* dashboard list exports: only past-paper questions carry their paper (exam, date, shift) */
  if (q._lvOnly) return '[L' + practiceLevel(q) + ']';   /* PYQ question paper: every question is from the same paper, so only the level is shown */
  if (q.s !== 'P') return q.i ? '[' + q.i + ']' : '';   /* practice (non-PYQ) questions: only their question code */
  const lv = q.lvTag ? 'L' + practiceLevel(q) : ''; const ex = pyqLabel(q); return lv || ex ? '[' + [lv, ex].filter(Boolean).join(' \u00b7 ') + ']' : ''; }
/* "match the lists" questions: split into intro + two lists so they can be drawn as a table */
function matchParts(text) {
  const ls = String(text).split('\n'), HA = /^\s*(List|Column)[\s\-]*(I|1)\s*(\([^)]*\))?\s*:\s*(.*)$/i, HB = /^\s*(List|Column)[\s\-]*(II|2)\s*(\([^)]*\))?\s*:\s*(.*)$/i;
  let a = -1, b = -1, ma = null, mb = null;
  for (let k = 0; k < ls.length; k++) { if (a < 0) { ma = HA.exec(ls[k]); if (ma) a = k; } else if (b < 0) { mb = HB.exec(ls[k]); if (mb) b = k; } }
  if (a < 0 || b < 0) return null;
  const grp = r => { if (!r.length || !/^\(?([A-Za-z]|\d+|[IVXLCivxlc]{2,5})[).]/.test(r[0]) && !/^\(([A-Za-z]|\d+|[IVXLCivxlc]{2,5})\)/.test(r[0])) return r; const o = []; r.forEach(x => { if (/^\(([A-Za-z]|\d{1,2}|[IVXLCivxlc]{2,5})\)/.test(x) || !o.length) o.push(x); else o[o.length - 1] += ' ' + x; }); return o; };
  const items = (inline, lines) => { const r = []; if (inline && inline.trim()) inline.split(/\s;\s+(?=\()/).forEach(x => { if (x.trim()) r.push(x.trim()); }); lines.forEach(l => { if (l.trim()) r.push(l.trim()); }); return grp(r); };
  let rl = ls.slice(b + 1), post = '';   /* after List-II: the first line without a label ("Choose the correct answer ...") and the rest go under the table */
  { const MK = /^\s*(\(([A-Za-z]|\d{1,2}|[IVXLCivxlc]{2,5})\)|\**([A-Za-z]|\d{1,2}|[IVXLCivxlc]{2,5})[.)]\**\s)/; let seen = !!(mb[4] && mb[4].trim()); const k = rl.findIndex(l => { if (!l.trim()) return false; if (MK.test(l)) { seen = true; return false; } return seen; }); if (k >= 0) { post = rl.slice(k).join('\n').trim(); rl = rl.slice(0, k); } }
  const left = items(ma[4], ls.slice(a + 1, b)), right = items(mb[4], rl);
  if (!left.length || !right.length) return null;
  const lab = m => (m[1] + (/^list$/i.test(m[1]) ? '-' : ' ') + m[2]) + (m[3] ? ' ' + m[3] : '');
  return { pre: ls.slice(0, a).join('\n').trim(), head: [lab(ma), lab(mb)], left, right, post };
}
function matchTable(m) {
  const n = Math.max(m.left.length, m.right.length), rows = [], cell = t => boldHtml(gluePunct(String(t || '').replace(/\\\(([\s\S]+?)\\\)/g, (z, x) => '\\(' + softSet(x, 9) + '\\)')));
  for (let i = 0; i < n; i++) rows.push(h('tr', {}, h('td', { html: cell(m.left[i]) }), h('td', { html: cell(m.right[i]) })));
  /* the column with the longer items gets more room (a column of short answers like "(1) 1" stays narrow) */
  const wlen = a => Math.max(8, ...a.map(x => String(x).replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}\\^_]/g, '').length)), la = wlen(m.left), lb = wlen(m.right), wa = Math.max(34, Math.min(79, Math.round(100 * la / (la + lb)))),
    seen = a => Math.max(...a.map(x => { const s = String(x); return s.replace(/\\\([\s\S]*?\\\)/g, '').length + (s.match(/\\\([\s\S]*?\\\)/g) || []).reduce((n, f) => n + visW(f) * 1.3, 0); })), sr = Math.max(seen(m.right), m.head[1].length), narrow = sr <= 14 && la > lb;   /* a column of short answers is as wide as its answers: "(1) is 1" never breaks */
  return h('table', { class: 'mtab' }, h('colgroup', {}, h('col', { style: narrow ? '' : 'width:' + wa + '%' }), h('col', { style: 'width:' + (narrow ? (sr * .62 + 1.3).toFixed(2) + 'em' : (100 - wa) + '%') })), h('thead', {}, h('tr', {}, h('th', { text: m.head[0] }), h('th', { text: m.head[1] }))), h('tbody', {}, rows));
}
/* tall formulas (matrices, cases, chains of fractions) sitting inside a line of text overlap their neighbours in the PDF picture: give them a line of their own */
const spaceCases = t => String(t).replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (m, b) => { const tl = /\\(d|t)?frac|\\sqrt|\\sum|\\int|\\prod|\\lim|\\binom/.test(b); return '\\begin{cases}' + b.replace(/\\\\(?!\[)(?=[\s\S]*\S)/g, '\\\\[' + (tl ? '1.3em' : '0.55em') + ']') + '\\end{cases}'; });
const boldHtml = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\*\*((?:\\\([\s\S]*?\\\)|[^*\n])+?)\*\*/g, '<b>$1</b>');
/* a fraction in an exponent (x^{\frac{2}{3}}) must stay small: the \frac -> \dfrac macro would make it full size */
const braceEnd = (s, i) => { let d = 0; for (let k = i; k < s.length; k++) { if (s[k] === '\\') { k++; continue; } if (s[k] === '{') d++; else if (s[k] === '}') { d--; if (!d) return k; } } return -1; };
const scriptFrac = s => { s = String(s); let out = '', i = 0; while (i < s.length) { const c = s[i]; if (c === '\\') { out += s.substr(i, 2); i += 2; continue; } if ((c === '^' || c === '_') && s[i + 1] === '{') { const e = braceEnd(s, i + 1); if (e > 0) { out += c + '{' + s.slice(i + 2, e).replace(/\\frac(?![a-zA-Z])/g, '\\genfrac{}{}{0.4pt}{}') + '}'; i = e + 1; continue; } } out += c; i++; } return out; };
/* short fractions inside a line of text (1/a, 1/a^2) stay text size so they do not blow up the line */
const smallFrac = x => x.replace(/\\frac\{([^{}\\]{1,3})\}\{([^{}\\]{1,3}|[^{}\\]{1,2}\^\{[^{}]{1,2}\})\}/g, '{\\small\\dfrac{$1}{$2}}');   /* a short number fraction in a sentence: readable (owner, 21 Dec 2026: \\tfrac was far too small), only a little taller than the line */
/* BIG BRACKETS (owner's rule): a ( ) or [ ] pair that holds something tall (a fraction, a sum, an integral, a root of a fraction...) is drawn with \left \right so it grows with its content.
   Pairs that already use \left \right \big..., mismatched pairs such as intervals [a, b), and anything in a matrix / array / aligned (no & or \\) are left alone. */
const TALLX = /\\(?:d?frac|tfrac|sum|prod|int|oint|binom|lim|overset|underset)(?![a-zA-Z])|\\sqrt\[|\^\{[^{}]*\\d?frac|_\{[^{}]*\\d?frac/;
function bigBr(x) {
  x = String(x); const st = [], pairs = [];
  for (let i = 0; i < x.length; i++) {
    const c = x[i];
    if (c === '\\') { const m = /^\\(?:left|right|bigl|bigr|Bigl|Bigr|biggl|biggr|Biggl|Biggr|big|Big|bigg|Bigg)(?![a-zA-Z])\s*(?:[()\[\]{}|.]|\\[{}|])?/.exec(x.slice(i)); i += m ? m[0].length - 1 : 1; continue; }
    if (c === '(' || c === '[') st.push({ c, i });
    else if (c === ')' || c === ']') { const o = st.pop(); if (o && ((o.c === '(' && c === ')') || (o.c === '[' && c === ']'))) pairs.push([o.i, i]); else st.length = 0; }
  }
  const open = new Set(), close = new Set();
  pairs.forEach(([a, b]) => { const inner = x.slice(a + 1, b); if (TALLX.test(inner) && !/&|\\\\|\\begin|\\end/.test(inner)) { open.add(a); close.add(b); } });
  if (!open.size) return x;
  let out = ''; for (let i = 0; i < x.length; i++) out += open.has(i) ? '\\left' + x[i] : close.has(i) ? '\\right' + x[i] : x[i];
  return out;
}
/* a full stop, comma or colon that follows a display formula goes INSIDE it, so it never lands alone on the next line */
const absorbPunct = s => String(s).replace(/\\\[([\s\S]*?)\\\][ \t]*([.,;:])(?![A-Za-z0-9])/g, (m, a, pc) => '\\[' + a.replace(/[ \t]+$/, '') + '\\,' + pc + '\\]');
/* every formula of a question text or an option: big brackets, and the punctuation after a display formula */
const fixMath = t => absorbPunct(String(t == null ? '' : t).replace(/\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g, (m, a, b) => a !== undefined ? '\\(' + bigBr(a) + '\\)' : '\\[' + bigBr(b) + '\\]'));
/* a long set \left\{ ... \right\} is one piece that can never break: with \Bigl\{ ... \Bigr\} it breaks at its = and + signs like any other formula, at full size */
function softSet(x, min = 20) {
  x = String(x); if (visW(x) <= min || /\\begin\{|\\middle/.test(x)) return x;
  let d = 0, a = -1; const out = [], re = /\\(left|right)(?![a-zA-Z])\s*(\\[{}|]|\\[a-zA-Z]+|[^\\\s])/g; let m, last = 0;
  while ((m = re.exec(x))) {
    if (m[1] === 'left') { if (!d) a = m[2] === '\\{' ? m.index : -1; d++; continue; }
    d--; if (d || a < 0 || m[2] !== '\\}') continue;
    const body = x.slice(a, m.index).replace(/^\\left\s*\\\{/, ''), big = /\\d?frac/.test(body) ? '\\Bigg' : '\\big';
    out.push(x.slice(last, a), big + 'l\\{', body, big + 'r\\}'); last = re.lastIndex; a = -1;
  }
  return out.join('') + x.slice(last);
}
/* a comma or full stop after a formula in a sentence belongs to it, so it never starts the next line */
const gluePunct = s => String(s).replace(/\\\(((?:(?!\\\))[\s\S])+?)\\\)[ \t]*([.,;:])(?=\s|$)/g, (m, x, pc) => '\\(' + x + '\\mathclose{' + pc + '}\\)');
function tallToDisplay(s) { return gluePunct(absorbPunct(tallToDisplay0(s))); }
function tallToDisplay0(s) {
  /* a line break next to a display formula (\[ ... \]) only adds an empty line: the formula already stands on its own line */
  s = String(s).replace(/\{\{solfig\}\}/g, '').replace(/[ \t]*\n[ \t]*(\\\[)/g, '$1').replace(/(\\\])[ \t]*\n[ \t]*/g, '$1');
  return spaceCases(scriptFrac(s)).replace(/\\\(([\s\S]+?)\\\)/g, (m, x0, off, whole) => {
    /* a lettered part such as "(ii) formula" keeps its formula on the same line as its label (like parts (i) and (iii)) */
    const part = /^[ \t]*\(([ivxlcdm]{1,5}|[a-z]|\d{1,2})\)[ \t]*$/i.test(whole.slice(whole.lastIndexOf('\n', off - 1) + 1, off)) && !/\\begin\{/.test(x0); const x = x0.replace(/\\begin\{([bp])matrix\}([\s\S]*?)\\end\{\1matrix\}/g, (mm, k, body) => { const r = body.split('\\\\').length, big = r >= 3 ? '\\Bigg' : r === 2 ? '\\Big' : ''; return big ? big + 'l' + (k === 'b' ? '[' : '(') + '\\begin{matrix}' + body + '\\end{matrix}' + big + 'r' + (k === 'b' ? ']' : ')') : mm; }); const tall = ((x.match(/\\d?frac/g) || []).length >= 2 && x.length > 24 && !(visW(x) <= 16 && !/[=<>]|\\(?:le|ge|leq|geq|neq?|in|approx|equiv|to)(?![a-zA-Z])/.test(x)))   /* a point such as (-7/6, -1/3) stays in the sentence */ || (x.length > 44 && /=/.test(x) && /\\(?:in|text|mid|subset|subseteq|le|ge|neq?)(?![a-zA-Z])/.test(x));   /* a long equation or set definition goes on its own line: it must not break in the middle */
      if (part && (tall || ((x.match(/\\d?frac/g) || []).length >= 1 && x.length > 24))) return '\\(\\rule[-1.1em]{0pt}{2.7em}' + smallFrac(x) + '\\)';   /* room above and below, so the lines do not touch */
      /* "If", "Let", "Find" ... is never left alone on its line (owner, 27 Dec 2026): the formula goes on right after it and may break at its = and + signs */
      const line = whole.slice(whole.lastIndexOf('\n', off - 1) + 1, off), words = /^\s*(?:\*\*)?[A-Za-z][A-Za-z ,]{0,13}$/.test(line),
        small = /\\begin\{/.test(x) && visW(x) <= 22 && !/\\begin\{(?!matrix|[bpvV]matrix)/.test(x) && (x.match(/\\begin\{/g).length === 1 || visW(x.split('=')[0]) <= 12),   /* a small matrix or determinant */
        room = small && /^\s*[A-Za-z]/.test(line) && line.replace(/\\\(([\s\S]+?)\\\)/g, (f, t) => 'x'.repeat(visW(t))).length + visW(x) <= 34,   /* it also stays in "If D1 = ... and D2 = ..." while the line has room for it */
        lead = !part && ((small && (words || room)) || (words && tall && !/\\begin\{/.test(x)));
      if (lead) return '\\(\\rule[-1em]{0pt}{2.45em}' + softSet(smallFrac(x)) + '\\)';
      return ((/\\begin\{/.test(x) || (!part && tall)) ? '\\[' + x + '\\]' : (smallFrac(x) !== x0 ? '\\(' + smallFrac(x) + '\\)' : m)); });
}
/* the width an option or formula really takes (in characters): a fraction is as wide as its longer part, a matrix as wide as its widest row, a command such as \pi is one
   character. The old count (every character of the TeX source) made a 3 x 3 matrix or an interval with fractions look far too long, so they were set one per line. */
function visW(tex) {
  let t = String(tex == null ? '' : tex).replace(/\\[()]/g, '').replace(/\\(?:left|right|displaystyle)\b/g, '').replace(/\\\\|\\[,;:! ]/g, m => (m === '\\\\' ? m : ' '));   /* a row end \\ followed by a space stays a row end */
  t = t.replace(/\\begin\{([a-zA-Z]*matrix|array|cases)\}(?:\{[^}]*\})?([\s\S]*?)\\end\{\1\}/g, (m, k, body) => {
    const rows = body.split('\\\\').map(r => r.split('&').map(c => visW(c)));
    return 'x'.repeat(Math.ceil(Math.max(1, ...rows.map(r => r.reduce((a, b) => a + b, 0) + 1.2 * Math.max(0, r.length - 1)))) + 2);
  });
  for (let i = 0; i < 6; i++) t = t.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (m, a, b) => 'x'.repeat(Math.max(visW(a), visW(b))));
  t = t.replace(/\\sqrt\s*\{([^{}]*)\}/g, (m, a) => 'x' + a).replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}\\^_\s]/g, '');
  return t.length;
}
/* consecutive short display formulas (AU_1 = ..., AU_2 = ..., AU_3 = ...) are set on ONE line instead of one under the other */
function mergeDisp(s, cols) {
  const max = cols === 1 ? 64 : 34;
  return String(s).replace(/(?:\\\[[\s\S]+?\\\][ \t]*\n?){2,}/g, run => {
    const fs = run.match(/\\\[([\s\S]+?)\\\]/g).map(x => x.slice(2, -2).trim());
    if (fs.some(f => /\\begin\{(?:array|cases|aligned|align|gathered)\}|\\\\(?![a-zA-Z])\s*[^&]*\\\\\s*\\text/.test(f))) return run;
    const w = fs.reduce((a, f) => a + visW(f) + 2, 0);
    return w <= max ? '\\[' + fs.join('\\qquad ') + '\\]\n' : run;
  });
}
function paraBox(q, p) {
  const pb = h('div', { class: 'parabox' }, q._paraLab ? h('b', { class: 'parahd', text: q._paraLab }) : null, h('div', { class: 'paratx' }));
  $('.paratx', pb).insertAdjacentHTML('afterbegin', boldHtml(tallToDisplay(mergeDisp(String(q._para).replace(/\s*\{\{figure\}\}\s*/g, '\n'), p.cols))));
  if (q._paraFig) { const fd = figDim({ i: q.i, f: q._paraFig }); pb.append(h('img', { class: 'fig', alt: 'Figure', src: figSrc(q._paraFig), width: fd ? fd.w : null, height: fd ? fd.h : null })); }
  return pb;
}
/* OR inside the question text (a case-study choice): "OR" (bold, centred), then the next part; also after a figure */
const orPart = (kids, bt) => { kids.push(h('div', { class: 'qor', text: 'OR', style: 'text-align:center;font-weight:800;letter-spacing:.08em;margin:.15em 0' })); const sx = h('div', { class: 'stem' }); sx.insertAdjacentHTML('afterbegin', boldHtml(tallToDisplay(bt))); kids.push(sx); };
function buildQ(q, n, p) {
  const maxOpt = Math.max(0, ...q.o.map(o => visW(o)));
  const longF = q.o.some(o => /\\(cdots|ldots|dots)\b/.test(o)) || maxOpt > 18 && q.o.some(o => /\\(sum|prod|int|binom)\b/.test(o));
  /* the options rule (as opts.js): 4 short = one line (a narrow two-column page fits only very short ones), two medium pairs = 2x2, else one per line; never 3 lines.
     Other counts: 2 options = one line or two; 3 or 5+ = one per line (a grid would leave a lone option on its own line) */
  const no = q.o.length;
  const cls = !no ? '' : no === 4 && maxOpt <= (p.cols === 1 ? 10 : 5) ? 'c4' : (no === 4 || no === 2) && maxOpt <= (p.cols === 1 ? 36 : 26) && !longF ? 'c2' : 'c1';
  const hint = q.t === 'MSQ' ? '(one or more options correct)' : '';
  const t = p.tag ? tagText(q) : '';
  const mt = matchParts(q.q);
  let txt = mergeDisp(String(mt ? mt.pre : q.q), p.cols), after = '';
  const fx = txt.indexOf('{{figure}}');
  if (fx > -1) { after = txt.slice(fx + 10).trim(); txt = txt.slice(0, fx).trim(); }
  let orBits = [txt]; if (!after && /\{\{OR\}\}/.test(txt)) { orBits = txt.split(/\s*\{\{OR\}\}\s*/); txt = orBits[0]; } else txt = txt.replace(/\s*\{\{OR\}\}\s*/g, '\n');
  const tags = [hint ? h('span', { class: 'tag', text: hint }) : null, t ? h('span', { class: 'tag', text: t }) : null];
  const stem = h('div', { class: 'stem' }, ...(after ? [] : tags));
  stem.insertAdjacentHTML('afterbegin', boldHtml(tallToDisplay(txt)));
  const kids = [stem];
  orBits.slice(1).forEach(bt => orPart(kids, bt));
  if (mt) { kids.push(matchTable(mt)); if (mt.post) { const sp = h('div', { class: 'stem' }); sp.insertAdjacentHTML('afterbegin', boldHtml(tallToDisplay(mt.post))); kids.push(sp); } }
  if (hasFig(q.f)) { const fd = figDim(q); kids.push(h('img', { class: 'fig', alt: 'Figure', src: figSrc(q.f), width: fd ? fd.w : null, height: fd ? fd.h : null })); }
  if (after) { const ab = after.split(/\s*\{\{OR\}\}\s*/), st2 = h('div', { class: 'stem' }, ...tags); st2.insertAdjacentHTML('afterbegin', boldHtml(tallToDisplay(ab[0]))); kids.push(st2); ab.slice(1).forEach(bt => orPart(kids, bt)); }
  if (q.o.length) kids.push(h('div', { class: 'opts ' + cls, style: q.o.some(o => /\\d?frac/.test(o)) ? 'row-gap:.8em' : '' }, q.o.map((o, i) => h('div', { class: 'opt' }, h('b', { text: '(' + 'ABCDEFGH'[i] + ')' }), h('span', { text: scriptFrac(o) })))));
  const node = h('div', { class: 'sq' }, q.pnote ? h('div', { class: 'qpnote', text: q.pnote }) : null, q.head ? h('div', { class: 'qhead', text: q.head }) : null, q.note ? h('div', { class: 'qnote', text: q.note }) : null, q._para ? paraBox(q, p) : null, q._or ? h('div', { class: 'qor', text: 'OR', style: 'flex:0 0 100%;text-align:center;font-weight:800;letter-spacing:.08em;margin:-.15em 0 -.1em' }) : null, h('div', { class: 'qn', text: (q._lab || q._no || n) + '.' }), h('div', { class: 'qb' }, kids));
  if (window.AvantiMathFit && window.AvantiMathFit.parts) { let alone = false; kids.forEach(k => { if (k.classList.contains('stem')) window.AvantiMathFit.parts(k, alone ? 'q1' : 'q'); if (k.classList.contains('stem') || k.classList.contains('qor') || k.classList.contains('fig')) alone = true; }); }   /* (i) (ii) (iii): indented, bold */
  math(node);
  return node;
}
var LOGO_DATA = '';
try { fetch('img/ankit-logo-light.png?v=932').then(r => r.ok ? r.blob() : null).then(bl => { if (!bl) return; const fr = new FileReader(); fr.onload = () => { LOGO_DATA = fr.result; }; fr.readAsDataURL(bl); }).catch(() => {}); } catch (e) { /* use the file path */ }
/* a figure that is just a picture wrapped in an SVG is drawn from the picture itself (screenshots and PDFs then never lose it) */
/* figures are stored in several shapes: an SVG, an SVG that only wraps one picture, an <img> tag holding a picture (webp/png/jpeg),
   or a bare data URL (svg / src / url / data field); every export uses this one reader, and a figure it cannot read is simply left out */
function figSrc(f) {
  if (!f) return '';
  const s = String(f.svg || f.src || f.url || f.data || '').trim();
  let m = /<img\b[^>]*?\bsrc\s*=\s*["'](data:image\/[^"']+)["']/i.exec(s); if (m) return m[1];
  m = /<image\b[^>]*?href\s*=\s*["'](data:image\/(?:png|jpeg|jpg|webp|gif);base64,[^"']+)["']/i.exec(s); if (m) return m[1];
  if (/^data:image\//i.test(s)) return s;
  if (/<svg\b/i.test(s)) return 'data:image/svg+xml;utf8,' + encodeURIComponent(s);
  return '';
}
const hasFig = f => !!figSrc(f);
/* the size of a figure stored without one (a picture in an <img> tag): read once before the pages are laid out, so the page
   breaks leave room for it (at most 300 px wide, like the stored figures) */
const FIGDIM = new Map();
const figDim = q => (+q.f.w && +q.f.h ? { w: +q.f.w, h: +q.f.h } : FIGDIM.get(q.i)) || null;
function figDims(qs) {
  return Promise.all(qs.filter(q => q && hasFig(q.f) && !(+q.f.w && +q.f.h) && !FIGDIM.has(q.i)).map(q => new Promise(res => {
    const im = new Image(); im.onload = () => { const nw = im.naturalWidth || 300, nh = im.naturalHeight || 200, k = nw > 300 ? 300 / nw : 1; FIGDIM.set(q.i, { w: Math.round(nw * k), h: Math.round(nh * k) }); res(); };
    im.onerror = () => res(); im.src = figSrc(q.f); })));
}
function skeleton(p, keyMode) {
  const test = p.mode === 'test', sub = keyMode ? (keyMode === 'exp' ? 'Explanations' : 'Answer key') : (p.sub || 'Maths');
  const info = h('div', { class: 'sh-info' },
    h('span', { text: 'Name: ______________________' }), h('span', { text: 'Avanti ID: __________' }),
    h('span', { text: (p.total || p.qs.length) + ' questions' }),
    test ? h('span', { text: 'Time: ' + p.mins + ' min' }) : h('span', { text: 'Date: ______________' }),
    test ? h('span', { text: 'Max marks: ' + (p.maxMarks != null ? p.maxMarks : (p.total || p.qs.length) * p.pos) + '  (+' + p.pos + ' / \u2212' + p.neg + ')' }) : h('span', { text: 'Marks: ____ / ' + p.qs.length }));
  const dt = p.date ? new Date(p.date + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  /* header: logo left, exam name (18 bold) with date below (14), Mathematics top right; footer: Exam - Date left, page number right */
  const examName = p.pyq ? String(p.sub || '').replace(/\s*\u00b7\s*all topics$/, '') : p.title, dateLine = p.pyq ? p.title : sub;
  const headTitle = p.pyq ? examName : p.title, headSub = p.infoLine && !keyMode ? (p.subLine || '') : p.pyq ? (keyMode ? dateLine + ' \u00b7 ' + (keyMode === 'exp' ? 'Explanations' : 'Answer key') : dateLine) : sub;
  const logo = h('img', { class: 'sh-logo', src: LOGO_DATA || 'img/ankit-logo-light.png?v=932', alt: 'अंक-IT', style: 'height:40px;width:auto;display:block' });
  return h('div', { class: 'sheet' },
    h('div', { class: 'sh-head' },
      h('div', { class: 'sh-brand', style: p.examLogo && !keyMode ? 'display:flex;align-items:center;gap:10px' : null }, logo, p.examLogo && !keyMode ? h('img', { class: 'sh-exam', src: p.examLogo, alt: '', style: 'height:40px;width:40px;display:block;object-fit:contain' }) : null),
      h('div', { class: 'sh-title', style: 'font-size:18px;font-weight:700;line-height:1.2' }, headTitle, !headSub ? null : h('small', { text: headSub, style: 'font-size:14px;font-weight:600;margin-top:3px;letter-spacing:0;color:var(--sheet-muted)' })),
      h('div', { class: 'sh-meta' }, h('div', { text: 'Mathematics', style: 'font-weight:700;font-size:12px' }), p.badge && /^(DPP|Level)\b/.test(p.badge) ? h('div', { class: 'sh-badge', text: p.badge }) : null, p.batch ? h('div', { text: p.batch }) : null)),
    p.infoLine && !keyMode ? h('div', { class: 'sh-info2' }, [].concat(p.infoLine).map(x => h('span', { text: x }))) : null,
    keyMode || !test ? null : info,
    h('div', { class: 'sh-body' }),
    h('div', { class: 'sh-foot' }, h('span', { text: p.pyq ? examName + ' - ' + dateLine : p.title }), h('span', { text: keyMode ? 'Teacher copy' : test ? 'Test' + (p.pageOf ? ' \u00b7 Page ' + p.pageOf : '') : (p.pg ? 'Page ' + p.pg : '') })));
}
function pickSplit(hs, gap, avail, cols) {
  const n = hs.length, total = sum(hs);
  if (!n) return { split: 0, m: 0 };
  if (cols === 1) { const m = total + gap * (n - 1); return m <= avail ? { split: n, m } : null; }
  let best = null, pre = 0;
  for (let k = 1; k <= n; k++) {
    pre += hs[k - 1];
    const s1 = pre + gap * (k - 1), s2 = k < n ? total - pre + gap * (n - k - 1) : 0, m = Math.max(s1, s2);
    if (!best || m < best.m) best = { split: k, m };
  }
  return best.m <= avail ? best : null;
}
/* Lays the sheet out into `host` so it is exactly full: biggest text that fits, then equal gaps. */
function layoutSheet(p, host, minFs) {
  const sheet = skeleton(p); host.append(sheet);
  const body = $('.sh-body', sheet), cols = p.cols, nCols = [];
  for (let i = 0; i < cols; i++) { const c = h('div', { class: 'sh-col' }); body.append(c); nCols.push(c); }
  const avail = nCols[0].clientHeight;
  const nodes = p.qs.map((q, i) => buildQ(q, i + 1 + (p.start || 0), p));
  const meas = h('div', { class: 'measure' }); meas.style.width = colWidth(cols) + 'px';
  nodes.forEach(nd => { nd.style.flex = 'none'; meas.append(nd); });
  document.body.append(meas);
  let best = null, fs = p.maxFs || MAX_FS;
  const floor = minFs || (p.maxFs ? FIT_MIN : MAN_MIN);
  for (; fs >= floor - 0.001; fs -= 0.25) {
    meas.style.setProperty('--fs', fs + 'px'); nodes.forEach(fitMath);
    const hs = nodes.map(nd => nd.offsetHeight);
    const r = pickSplit(hs, fs * 0.7, avail - 8, cols);
    if (r) { best = { fs, split: r.split, m: r.m }; break; }
  }
  let overflow = false;
  if (!best) { overflow = true; fs = floor; meas.style.setProperty('--fs', fs + 'px'); nodes.forEach(fitMath); const hs = nodes.map(nd => nd.offsetHeight); const r = pickSplit(hs, 0, 1e9, cols); best = { fs, split: r.split, m: r.m }; }
  sheet.style.setProperty('--fs', best.fs + 'px');
  const groups = cols === 1 ? [nodes] : [nodes.slice(0, best.split), nodes.slice(best.split)];
  groups.forEach((g, i) => g.forEach(nd => { nd.style.flex = ''; nCols[i].append(nd); }));
  meas.remove();
  /* DPP pages: do not stretch a few tall questions apart; cap the gap and leave the rest blank at the bottom of the column */
  if (p.capGap) nCols.forEach((c, i) => { const ns = groups[i] || []; if (ns.length < 2) return; const used = sum(ns.map(n => n.offsetHeight)), free = c.clientHeight - used; c.style.justifyContent = 'flex-start'; c.style.gap = Math.max(0, Math.min(free / (ns.length - 1), best.fs * 2.2)) + 'px'; });
  const slack = overflow ? 0 : (avail - best.m) / avail;
  return { sheet, nodes, groups, fs: best.fs, overflow, slack, avail, gap: best.fs * 0.7, n: nodes.length };
}
/* answer key (owner's order, 26 Dec 2026, v1226): a ruled grid with 10 answers in a row, the number in a shaded strip above the answer; answers too long for a cell stand in a
   "Q. No. | Answer" table below it. Pages of the same sheet read as one run; a second page only when the answers do not fit on one. The same in site.css (.pq-kl) and admin/office.js */
function keySheets(pp, host) {
  const base = pp[0], groups = [];
  pp.forEach(p => {
    const lab = String(p.badge || p.title).replace(/\s*\u00b7\s*Page \d+ of \d+$/, ''), g = groups[groups.length - 1], items = p.qs.map((q, i) => ({ n: q._lab || q._no || i + 1 + (p.start || 0), a: q.a || q.w || '\u2014' }));
    if (g && g.lab === lab) g.items.push(...items); else groups.push({ lab, items });
  });
  const labelled = groups.length > 1, sheets = [];
  let body = null, head = null, flow = null, wide = false;
  const isLong = a => /\\\[|\n|\\begin/.test(a) || String(a).replace(/\\\(|\\\)|\\[a-zA-Z]+|[{}$\s]/g, '').length > 14;
  const fresh = () => { const sh = skeleton(Object.assign({}, base, { qs: [], badge: '' }), true); sh.style.boxShadow = 'none'; body = $('.sh-body', sh); body.style.display = 'block'; host.append(sh); sheets.push(sh); };
  const open = g => { head = labelled ? h('div', { class: 'keyhead', text: g.lab }) : null; flow = h('div', { class: 'keyflow' + (wide ? ' keywide' : '') }); if (head) body.append(head); body.append(flow); };
  const over = () => body.scrollHeight > body.clientHeight + 1;
  fresh();
  for (const g of groups) {
    const long = [];
    const put = it => {
      const el = h('div', { class: 'kitem' }, h('b', { text: it.n }), h('span', { text: it.a }));
      flow.append(el); math(el);
      if (!wide && el.scrollWidth > el.clientWidth + 1) { el.remove(); long.push(it); return; }   /* a formula wider than its cell */
      if (over()) {
        el.remove();
        if (!flow.children.length) { flow.remove(); if (head) head.remove(); }
        fresh(); open(g); flow.append(el);
      }
    };
    wide = false; open(g);
    const all = g.items.filter(it => isLong(it.a)).length * 3 >= g.items.length;   /* mostly written answers: one table */
    for (const it of g.items) if (all || isLong(it.a)) long.push(it); else put(it);
    if (long.length) {
      const none = !flow.children.length; if (none) { flow.remove(); if (head) head.remove(); }
      wide = true; long.sort((a, b) => g.items.indexOf(a) - g.items.indexOf(b));
      if (none) open(g); else { flow = h('div', { class: 'keyflow keywide' }); body.append(flow); }
      long.forEach(put);
    }
  }
  return sheets;
}
/* explanations: a flowing list of full solutions (text, maths and the solution's own figure) over as many pages as needed */
function explSheets(items, base, host) {
  const labelled = new Set(items.map(x => x.lab)).size > 1, sheets = []; let body = null, last = null;
  const fresh = () => { const sh = skeleton(Object.assign({}, base, { qs: [], badge: '' }), 'exp'); sh.style.boxShadow = 'none'; body = $('.sh-body', sh); body.style.display = 'block'; host.append(sh); sheets.push(sh); };
  const over = () => body.scrollHeight > body.clientHeight + 1;
  const build = it => {
    const el = h('div', { class: 'explitem', style: 'margin:0 0 9px;font-size:12px;line-height:1.45' }), parts = it.text.split(/\s*\{\{figure\}\}\s*/);
    el.append(h('b', { text: it.n + '. ', style: 'color:var(--sheet-accent)' }));
    parts.forEach((t, k) => {
      if (k) { if (it.f && it.f.svg) { const fg = h('div', { style: 'margin:4px 0' }); fg.innerHTML = String(it.f.svg).replace(/<svg /, '<svg style="width:' + Math.min(it.f.w || 240, 240) + 'px;height:auto" '); el.append(fg); } }
      if (t.trim()) el.append(h('span', { html: boldHtml(t.replace(/^\n+|\n+$/g, '').replace(/[ \t]*\n[ \t]*(\\\[)/g, '$1').replace(/(\\\])[ \t]*\n[ \t]*/g, '$1')), style: 'white-space:pre-wrap' }));
    });
    if (window.AvantiMathFit && window.AvantiMathFit.parts) el.querySelectorAll(':scope > span').forEach(s => window.AvantiMathFit.parts(s, 'sol'));
    if (parts.length === 1 && it.f && it.f.svg) { const fg = h('div', { style: 'margin:4px 0' }); fg.innerHTML = String(it.f.svg).replace(/<svg /, '<svg style="width:' + Math.min(it.f.w || 240, 240) + 'px;height:auto" '); el.append(fg); }
    return el;
  };
  fresh();
  for (const it of items) {
    const mk = () => { const nodes = []; if (labelled && it.lab !== last) nodes.push(h('div', { class: 'keyhead', text: it.lab })); nodes.push(build(it)); return nodes; };
    let nodes = mk(); nodes.forEach(nd => { body.append(nd); math(nd); });
    if (over() && body.children.length > nodes.length) { nodes.forEach(nd => nd.remove()); fresh(); nodes = mk(); nodes.forEach(nd => { body.append(nd); math(nd); }); }
    /* one solution taller than the page: its picture is made smaller until it fits (never cut off at the foot), then the text a little */
    if (over()) { const el = nodes[nodes.length - 1], sv = [...el.querySelectorAll('svg')].filter(x => !x.closest('.katex')); for (let w = 220; over() && w >= 110 && sv.length; w -= 10) sv.forEach(x => { x.style.width = Math.min(w, parseFloat(x.style.width) || w) + 'px'; }); for (let f = 11.75; over() && f >= 10; f -= 0.25) el.style.fontSize = f + 'px'; }
    last = it.lab;
  }
  return sheets;
}
/* fits at the readable size? used by "Fill page" */

/* ---------- DPP library: build ready-made topic-wise DPPs from the bank ---------- */
const MIN_Q = 8, TARGET_MIN = 10, MAX_Q = 15;
function tcNum(tc) { const m = String(tc).match(/\.(\d+)$/); return m ? +m[1] : 999; }
function sortTopicwise(qs) {
  return qs.map((q, i) => ({ q, i })).sort((a, b) => tcNum(a.q.tc) - tcNum(b.q.tc) || a.q.tp.localeCompare(b.q.tp) || RANK[a.q.d] - RANK[b.q.d] || a.i - b.i).map(x => x.q);
}
function topicGroups(qs) {
  const g = [];
  sortTopicwise(qs).forEach(q => { const l = g[g.length - 1]; if (l && l.tp === q.tp) l.qs.push(q); else g.push({ tp: q.tp, qs: [q] }); });
  return g;
}
function splitBig(g) {
  const n = g.qs.length; if (n <= MAX_Q) return [g];
  const parts = Math.ceil(n / MAX_Q), out = []; let i = 0;
  for (let p = 0; p < parts; p++) { const sz = Math.ceil((n - i) / (parts - p)); out.push({ tp: g.tp, qs: g.qs.slice(i, i + sz) }); i += sz; }
  return out;
}
function chunkLevel(qs, lv) {
  const items = topicGroups(qs).flatMap(splitBig), out = []; let cur = null;
  items.forEach(it => {
    if (!cur) { cur = { qs: it.qs.slice(), lvs: [lv] }; return; }
    if (cur.qs.length < TARGET_MIN && cur.qs.length + it.qs.length <= MAX_Q) cur.qs = cur.qs.concat(it.qs);
    else { out.push(cur); cur = { qs: it.qs.slice(), lvs: [lv] }; }
  });
  if (cur) out.push(cur);
  return out;
}
/* levels: [{key, qs}] easiest first. cross: a small leftover may join the neighbouring level. */
function rebalance(a, b) {
  const qs = sortTopicwise(a.qs.concat(b.qs)), n = qs.length, parts = Math.ceil(n / MAX_Q), out = []; let i = 0;
  for (let p = 0; p < parts; p++) { const sz = Math.ceil((n - i) / (parts - p)); out.push({ qs: qs.slice(i, i + sz), lvs: a.lvs.concat(b.lvs.filter(x => !a.lvs.includes(x))) }); i += sz; }
  return out;
}
function buildDpps(levels, cross) {
  let chunks = levels.flatMap(l => chunkLevel(l.qs, l.key));
  for (let guard = 0; guard < 200; guard++) {
    const i = chunks.findIndex((c, k) => c.qs.length < MIN_Q && [k + 1, k - 1].some(j => chunks[j] && (cross || chunks[j].lvs[0] === c.lvs[0])));
    if (i < 0) break;
    const j = [i + 1, i - 1].find(x => chunks[x] && (cross || chunks[x].lvs[0] === chunks[i].lvs[0]));
    const first = Math.min(i, j);
    chunks.splice(first, 2, ...rebalance(chunks[first], chunks[first + 1]));
  }
  return chunks.map(c => { const qs = sortTopicwise(c.qs); return { qs, lvs: c.lvs, tps: [...new Set(qs.map(q => q.tp))] }; });
}
function practiceLevel(q) {
  return RANK[q.d] == null ? 2 : RANK[q.d] + 1;   // every question is L1, L2 or L3
}
const DIFF_KEYS = ['L1', 'L2', 'L3'];

/* ---------- subtopic DPPs and level booklets ---------- */
const SUB_TOP = 20, FIT_MIN = 12, DPP_FS = 14;   /* px: 12 px = 9 pt, 14 px = 10.5 pt */
function spread(qs) {
  const g = [[], [], []];
  qs.slice().sort((x, y) => (x.s === 'N' ? 0 : 1) - (y.s === 'N' ? 0 : 1)).forEach(q => g[RANK[q.d] == null ? 1 : RANK[q.d]].push(q));
  const out = [];
  for (let i = 0; g[0].length > i || g[1].length > i || g[2].length > i; i++) [0, 1, 2].forEach(k => { if (g[k][i]) out.push(g[k][i]); });
  return out;
}
function pickSpread(topics, n) {
  const lists = topics.map(t => spread(t.qs)), out = [];
  for (let i = 0; out.length < n; i++) { let any = false; for (const l of lists) if (l[i] && out.length < n) { out.push(l[i]); any = true; } if (!any) break; }
  return out;
}
/* every chapter gets about one DPP per lecture (LECTURES, give or take one), as many as its questions allow, each on its own topic(s):
   - a topic with enough questions gets its own DPP, a big topic is spread over several DPPs (different questions in each)
   - small neighbouring topics are merged into one DPP
   Each DPP: at least 5 L1 + 5 L2 + 5 L3 (gaps filled from L2 first, then the other level), up to 20 questions on one A4 side. */
/* lectures to be taken per chapter (M2=2A+2B, M3 = 3A only, M11=A+B+C, M20=A+B); a DPP is submitted after every class */
const LECTURES = { '11M1': 12, '11M2': 7, '11M3': 9, '11M4': 9, '11M5': 7, '11M6': 13, '11M7': 8, '11M8': 13, '11M9': 15, '11M10': 11, '11M11': 18, '11M12': 3,
  '12M13': 19, '12M14': 7, '12M15': 12, '12M16': 7, '12M17': 7, '12M18': 7, '12M19': 8, '12M20': 10, '12M21': 6, '12M22': 8, '12M23': 3, '12M24': 6 };
const evenPick = (a, k) => a.length <= k ? a.slice() : Array.from({ length: k }, (_, j) => a[Math.floor((j + 0.5) * a.length / k)]);
function buildSubDpps(bank, chmap) {
  const out = [], byCh = {};
  bank.forEach(q => { if (q.s !== 'N') return; (byCh[q.cc] = byCh[q.cc] || []).push(q); });
  Object.keys(byCh).sort((a, b) => chmap.get(a).o - chmap.get(b).o || chmap.get(a).cl - chmap.get(b).cl).forEach(cc => {
    const c = chmap.get(cc), tm = new Map();
    byCh[cc].forEach(q => { if (!tm.has(q.tc)) tm.set(q.tc, { tc: q.tc, tp: q.tp, qs: [] }); tm.get(q.tc).qs.push(q); });
    const topics = [...tm.values()].sort((x, y) => tcNum(x.tc) - tcNum(y.tc));
    const N = byCh[cc].length, n = Math.max(1, Math.min(LECTURES[cc] || 8, Math.floor(N / 13)));
    let G = topics.map(t => ({ qs: t.qs.slice() }));
    const merge = (a) => { G.splice(a, 2, { qs: G[a].qs.concat(G[a + 1].qs) }); };
    for (let g = 0; g < 99 && G.length > 1; g++) {            // merge small topics into a neighbour
      let k = 0; G.forEach((x, y) => { if (x.qs.length < G[k].qs.length) k = y; });
      if (G[k].qs.length >= 13) break;
      const a = k === 0 ? 0 : k === G.length - 1 ? k - 1 : (G[k - 1].qs.length <= G[k + 1].qs.length ? k - 1 : k); merge(a);
    }
    while (G.length > n) { let b = 0, bs = 1e9; for (let a = 0; a + 1 < G.length; a++) { const z = G[a].qs.length + G[a + 1].qs.length; if (z < bs) { bs = z; b = a; } } merge(b); }
    const m = G.map(() => 1);
    for (let e = n - G.length; e > 0; e--) {                   // spare DPPs go to the biggest topics
      let k = -1, bv = 0; G.forEach((x, y) => { const v = x.qs.length / m[y]; if (Math.floor(x.qs.length / (m[y] + 1)) >= 13 && v > bv) { bv = v; k = y; } });
      if (k < 0) break; m[k]++;
    }
    let num = 0;
    G.forEach((g, gi) => {
      const lvl = { 1: [], 2: [], 3: [] }; g.qs.forEach(q => lvl[practiceLevel(q)].push(q));
      const used = new Set(), mm = m[gi];
      for (let j = 0; j < mm; j++) {
        const chunks = [1, 2, 3].map(l => { const a = lvl[l]; return a.slice(Math.round(j * a.length / mm), Math.round((j + 1) * a.length / mm)).filter(q => !used.has(q.i)); });
        const picks = [], take = q => { picks.push(q); used.add(q.i); };
        chunks.forEach(ch => evenPick(ch, 5).forEach(take));
        let need = 15 - picks.length;
        [2, 3, 1].forEach(l => { chunks[l - 1].filter(q => !used.has(q.i)).slice(0, Math.max(0, need)).forEach(q => { take(q); need--; }); });
        [2, 3, 1].forEach(l => { if (need <= 0) return; const a = lvl[l], at = j * a.length / mm; a.map((q, x) => ({ q, d: Math.abs(x - at) })).filter(o => !used.has(o.q.i)).sort((x, y) => x.d - y.d).slice(0, need).forEach(o => { take(o.q); need--; }); });
        if (!picks.length) continue;
        const extra = new Set(); let more = SUB_TOP - picks.length;
        if (picks.length >= 15) [2, 3, 1].forEach(l => { chunks[l - 1].filter(q => !used.has(q.i)).slice(0, Math.max(0, more)).forEach(q => { take(q); extra.add(q.i); more--; }); });
        const qs = sortTopicwise(picks); num++;
        out.push({ kind: 'sub', cc, chapter: c.n, num, id: 'sub-' + cc + '-' + num, lvs: [], tps: [...new Set(qs.map(q => q.tp === 'Unmapped' ? 'Mixed problems' : q.tp))], pool: picks.length, qs, extra });
      }
    });
  });
  return out;
}
function levelPools(chapterCode) {
  const lv = { 1: [], 2: [], 3: [] };
  BANK.qs.forEach(q => { if (q.cc === chapterCode && q.s === 'N' && LS.pubs.includes(q.pb || 'Practice')) { const l = practiceLevel(q); if (l) lv[l].push(q); } });
  return lv;
}

/* ---------- PYQ topics from the CMS list ---------- */
const norm = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
let PYQT = {};
/* PYQ order inside a topic: easy (L1) to hard (L3), then newest first (year, then date from the id) */
const pyqDay = q => { const m = /^J[MA](\d{4})(\d{2})(\d{2})(\d)/.exec(q.i || ''); return m ? m[1] + m[2] + m[3] + m[4] : '0'; };
const pyqNewest = (a, b) => (Number(b.y) || 0) - (Number(a.y) || 0) || pyqDay(b).localeCompare(pyqDay(a));
/* flat list for pages: a heading at each topic start and at each level change ("L1 questions") */
function levelFlat(groups) {
  const flat = [];
  groups.forEach(g => { let lv = null; g.qs.forEach((q, i) => { const parts = []; if (i === 0 && g.label) parts.push(g.label); if (i === 0 || q.d !== lv) parts.push(q.d + ' questions'); lv = q.d; flat.push(Object.assign({}, q, { _t: g.label, _l: q.d, head: parts.join(' \u00b7 ') })); }); });
  return flat;
}
const contHead = q => [q._t, q._l && q._l + ' questions'].filter(Boolean).join(' \u00b7 ') + ' (continued)';
function buildPyqTopics() {
  PYQT = {};
  Object.keys(BANK.syl || {}).forEach(cc => { PYQT[cc] = { topics: BANK.syl[cc].map(t => ({ no: t[0], name: t[1], code: t[2], qs: [] })), other: [] }; });
  BANK.qs.forEach(q => {
    if (q.s !== 'P' || !PYQT[q.cc]) return;
    const c = PYQT[q.cc], t = c.topics.find(x => norm(x.name) === norm(q.tp)); (t ? t.qs : c.other).push(q);
  });
  Object.values(PYQT).forEach(c => { const by = a => a.map((q, i) => ({ q, i })).sort((x, y) => RANK[x.q.d] - RANK[y.q.d] || pyqNewest(x.q, y.q) || x.i - y.i).map(x => x.q); c.topics.forEach(t => { t.qs = by(t.qs); }); c.other = by(c.other); });
}

/* ---------- DPP library UI ---------- */
let SUBS = [];
const BK = {};
const LS = { kind: 'sub', chs: [], ids: [], idk: '', part: 'all', page: 0, key: false, shown: false, year: 'all', yrs: [], ex: [], types: [], lv: ['L1', 'L2', 'L3'], pubs: [], srcs: [], tough: 2, mixv: 2, stat: '', seed: 0 };
const PUBS = [];   /* every source tag found in the bank (BB Ex and any new one) */
function initPubs() {
  const found = [...new Set(BANK.qs.filter(q => q.s === 'N').map(q => q.pb || 'Practice'))], first = ['BB Ex'];
  PUBS.length = 0; first.concat(found.filter(x => !first.includes(x)).sort()).forEach(x => PUBS.push(x));
  LS.pubs = PUBS.slice(); LS.srcs = EXAMS.concat(PUBS);
}
const shortList = (a, n) => a.slice(0, n).join(', ') + (a.length > n ? ' +' + (a.length - n) : '');
const BASE = { mode: 'dpp', kind: 'dpp', big: true, cols: 2, tag: true, date: '', batch: '', mins: 0, pos: 4, neg: 1 };
/* a DPP is about 15 questions on one A4 side */
function dppPages(d) {
  const n = d.fitParts ? [].concat(...d.fitParts).length : d.qs.length;
  const parts = d.fitParts || [d.qs.slice()];
  let start = 0;
  return parts.map((g, i) => {
    const p = Object.assign({}, BASE, { title: d.chapter, sub: shortList(d.tps, 3), badge: 'DPP ' + d.num, pg: parts.length > 1 ? (i + 1) + ' of ' + parts.length : '1', qs: sheetQs(g), start, total: n, maxFs: DPP_FS, file: d.chapter + ' DPP ' + d.num });
    start += g.length; return p;
  });
}
/* up to 20 questions per DPP: keep as many as fit at 10.5-11.5 pt, dropping the extra (6th-per-level) questions first, then the tallest ones (never below 12) */
function fitDpp(d) {
  if (d.fitDone) return;
  const host = h('div', { style: 'position:absolute;left:-10000px;top:0;width:794px' });
  document.body.append(host);
  try {
    const p = dppPages(d)[0];
    let qs = p.qs.slice();
    for (let g = 0; g < 14; g++) {
      const L = layoutSheet(Object.assign({}, p, { qs }), host, FIT_MIN), hs = L.nodes.map(n => n.offsetHeight); L.sheet.remove();
      if (!L.overflow || qs.length <= 12) break;
      const ex = qs.map((q, i) => ({ i, h: hs[i], x: d.extra && d.extra.has(q.i) })).filter(o => o.x);
      const pool = ex.length ? ex : qs.map((q, i) => ({ i, h: hs[i] }));
      const drop = pool.reduce((a, b) => b.h > a.h ? b : a).i;
      qs = qs.filter((_, i) => i !== drop);
    }
    const org = new Map(d.qs.map(q => [q.i, q])); qs = qs.map(q => org.get(q.i) || q);   /* keep the bank's questions: dppPages makes the printed copies (sheetQs) again */
    d.fitParts = [qs]; d.qs = qs; d.fitDone = true;
  } finally { host.remove(); }
}
/* split questions into full pages: greedy count, then spread evenly */
function paginate(qs, base) {
  const host = h('div', { style: 'position:absolute;left:-10000px;top:0;width:794px' }); document.body.append(host);
  const sk = skeleton(Object.assign({}, base, { qs: [] })); host.append(sk);
  const cols = []; for (let i = 0; i < base.cols; i++) { const c = h('div', { class: 'sh-col' }); $('.sh-body', sk).append(c); cols.push(c); }
  const avail = cols[0].clientHeight, gap = AUTO_MIN * 0.7;
  const meas = h('div', { class: 'measure' }); meas.style.width = colWidth(base.cols) + 'px'; meas.style.setProperty('--fs', AUTO_MIN + 'px'); document.body.append(meas);
  const hs = qs.map((q, i) => { const nd = buildQ(q, i + 1, base); nd.style.flex = 'none'; meas.append(nd); fitMath(nd); return nd.offsetHeight; });
  meas.remove(); host.remove();
  /* units: a PARA question and the questions that follow it (_pcont) always stay on one page */
  const U = []; qs.forEach((q, i) => { if (i && q._pcont) U[U.length - 1].e = i + 1; else U.push({ s: i, e: i + 1 }); });
  /* a group too tall for one page is cut between its questions (never through a question) */
  for (let u = 0; u < U.length; u++) { const { s, e } = U[u]; if (e - s < 2 || pickSplit(hs.slice(s, e), gap, avail - 8, base.cols)) continue; let c = s + 1; while (c < e - 1 && pickSplit(hs.slice(s, c + 1), gap, avail - 8, base.cols)) c++; U.splice(u, 1, { s, e: c }, { s: c, e }); }
  const uh = U.map(u => sum(hs.slice(u.s, u.e)) + gap * (u.e - u.s - 1));
  const ok = (a, b) => pickSplit(uh.slice(a, b), gap, avail - 8, base.cols);
  const greedy = []; let st = 0;
  while (st < U.length) { let en = st + 1; while (en < U.length && ok(st, en + 1)) en++; greedy.push([st, en]); st = en; }
  const k = greedy.length, even = []; let i = 0;
  for (let pg = 0; pg < k; pg++) { const sz = Math.ceil((U.length - i) / (k - pg)); even.push([i, i + sz]); i += sz; }
  const use = even.every(r => ok(r[0], r[1])) ? even : greedy;
  return use.map(r => qs.slice(U[r[0]].s, U[r[1] - 1].e));
}
/* ---------- exported papers (tests, past papers): the same rules in the PDF, Word and PowerPoint ----------
   - "Assertion (A):" and "Reason (R):" labels in bold (the ** marks are what every export draws in bold)
   - a heading at the start of every section of a past paper (Section A, B, ... or the paper's own section names), in the paper's order
   - CBSE papers: Sections B to E are written answers; they have no options
   - one whole past paper keeps its own question numbers (an internal choice repeats a number: printed with "OR" between)
   The question objects of the bank are never changed: the exports get copies. */
const arBold = s => String(s == null ? '' : s).replace(/(^|[^*])\b((?:Assertion|Reason)\s*\((?:A|R)\)\s*:)/g, '$1**$2**').replace(/(^|[^*A-Za-z])((?:STATEMENT|Statement)[-\s]?[12])(?![*\d])/g, '$1**$2**');   /* Assertion (A): / Reason (R): and STATEMENT-1 / STATEMENT-2 in bold */
const secLabel = sc => /^([A-Z]|\d{1,2}|[IVX]{1,4}|[A-Z]\d)$/.test(String(sc).trim()) ? 'Section ' + String(sc).trim() : String(sc).trim();   /* CBSE: A to E; JEE Advanced: 1 to 4 */
const recOf = id => (window.AvantiContent && window.AvantiContent.record ? window.AvantiContent.record(id) : null) || null;
/* the per-question part of paperQs, on a copy: bold Assertion / Reason, big brackets, short display formulas on one line. Sheets that are not one whole paper
   (chapter-wise / topic-wise PYQs, DPPs, booklets) use it too, with the PARA rule (paraGroups) but keep their own numbering, order and headings (no sections, no OR) */
const sheetQ = q => Object.assign({}, q, { q: mergeDisp(fixMath(arBold(q.q)), 2), o: (q.o || []).map(x => fixMath(x))   /* options are never bold (owner, 21 Dec 2026): "Statement 1" is bold only in the question */ });
const sheetQs = list => paraGroups(list.filter(Boolean).map(sheetQ));
/* Topic-wise export of a dashboard list (owner, 21 Dec 2026): the questions are grouped by topic (syllabus order of the chapter, the list's own order inside a topic),
   each topic starts with its heading, and the numbers run on 1, 2, 3 ... through the whole file (never restart per topic) */
/* KCET, IAT, NDA, CBSE, CUET-UG and ISC questions stand under the chapters and subtopics of their own book (q.nb, see syCh() in portal.js) */
const OWN_BOOK = { CBSE: 1, KCET: 1, IAT: 1, NDA: 1, CUET: 1, ISC: 1 };
const bookNb = q => (q && q.s === 'P' && OWN_BOOK[q.e] && q.nb && CHMAP.has(q.nb.split('.')[0]) ? q.nb : '');
const bookCh = q => bookNb(q).split('.')[0] || q.cc;
const bookTp = q => { const [c, k] = bookNb(q).split('.'), s = k && ((BANK && BANK.syl) || {})[c], t = s && s[k - 1]; return t ? t[1] : ''; };
const topicName = q => bookTp(q) || (/^UNMAPPED/.test(q.tc || '') || !q.tp || q.tp === 'Unmapped' ? 'Other topics' : q.tp);
const synPos = q => { if (bookTp(q)) return +q.nb.split('.')[1]; const s = ((typeof BANK !== 'undefined' && BANK && BANK.syl) || {})[q.cc] || [], k = s.findIndex(t => norm(t[1]) === norm(q.tp)); return k < 0 ? 900 + tcNum(q.tc) : k; };
const topicOrder = qs => { const L = qs.filter(Boolean); return L.map((q, i) => ({ q, i })).sort((a, b) => chOrder(bookCh(a.q)) - chOrder(bookCh(b.q)) || (topicName(a.q) === 'Other topics') - (topicName(b.q) === 'Other topics') || synPos(a.q) - synPos(b.q) || topicName(a.q).localeCompare(topicName(b.q)) || a.i - b.i).map(x => x.q); };
function topicHeads(out) { let last = null; out.forEach(c => { const t = topicName(c); if (t !== last) { last = t; if (!c.head) c.head = t; } delete c._no; delete c._lab; }); return out; }
const noParaWord = c => Object.assign(c, { q: String(c.q == null ? '' : c.q).replace(/^\s*Para(graph)?:\s*/i, '') });   /* PowerPoint (one question per slide): the stem stays on the slide, the internal "Para:" marker never (office.js prints the text as it is) */   /* never printed: the "Para:" marker; JEE Advanced and practice questions get the box */
function paperQs(list, noPara) {
  const qs = list.filter(Boolean);
  const ps = new Set(qs.map(q => q.ps || q.p || '')), paperSec = ps.size === 1 && !ps.has('') && qs.some(q => q.s === 'P' && q.sec),   /* section headings only in ONE whole paper (a mix of papers has no sections) */ nos = qs.map(q => { const r = recOf(q.i); const v = r && r.qno != null ? String(r.qno).trim() : (q.qn != null ? String(q.qn) : String(q.n == null ? '' : q.n).trim());   /* the record, else the number the question list carries */ return /^\d{1,3}$/.test(v) ? +v : NaN; });
  const own = qs.length > 1 && ps.size === 1 && !ps.has('') && nos.every((v, k) => v > 0 && (!k || v >= nos[k - 1]));
  let lastSec = null;
  const CBSE_M = { A: 1, B: 2, C: 3, D: 5, E: 4 };   /* CBSE Class 12 Mathematics: marks of one question in each section */
  const secCount = sc => { const idx = qs.map((x, j) => x.sec === sc ? j : -1).filter(j => j >= 0), ns = idx.map(j => nos[j]); return ns.every(v => v > 0) ? new Set(ns).size : idx.length; };   /* an internal choice (OR) is ONE question */
  const out = qs.map((q, k) => {
    const c = sheetQ(q);
    if (q.e === 'CBSE') c.q = String(c.q).replace(/[ \t]*((?:\([ivx]{1,4}\)\s*)?\([a-z]\))\s*\[OR\][ \t]*/gi, '\n{{OR}}\n$1 ').replace(/[ \t]*\[OR\][ \t]*/gi, '\n{{OR}}\n');   /* a case-study choice (a) OR (b): OR between the two, bold and centred */
    if (paperSec && q.s === 'P' && q.sec) { if (q.sec !== lastSec) { const rc = recOf(q.i); c.head = secLabel(q.sec) + (rc && rc.section_name ? ' \u2014 ' + rc.section_name : ''); const sc = String(q.sec).trim(); if (q.e === 'CBSE' && CBSE_M[sc]) { const nq = secCount(q.sec); c.head += ' (' + nq + ' \u00d7 ' + CBSE_M[sc] + ' = ' + nq * CBSE_M[sc] + ')'; } } lastSec = q.sec; }
    /* INSTRUCTIONS (owner's order): a JEE Advanced paper shows each section's instructions under that section's heading (section_note, on the first question of the section);
       every other paper shows its instructions once, at the very start (paper_note, on its first question). Both come from the paper's records. */
    { const rec = recOf(q.i); if (rec) { if (c.head && rec.section_note) c.note = String(rec.section_note); if (rec.paper_note && !k) c.pnote = String(rec.paper_note); } }
    if (q.e === 'CBSE' && /^[B-E]$/.test(String(q.sec || '').trim())) { c.o = []; c.a = 'solution'; }   /* their "answers" are letters of those steps: the key says "solution", also for linear programming (owner, 26 Dec 2026) */
    if (own) { c._no = nos[k]; if (k && nos[k] === nos[k - 1]) { if (q.e === 'CBSE' || (q.e === 'ISC' && /[AB]$/.test(q.i))) c._or = 1; else c._sub = 1; } }   /* an OR choice only in CBSE and ISC (ids ending in A / B); elsewhere the same number is the parts (a), (b) of one question */
    return c;
  });
  return (noPara ? out.map(noParaWord) : paraGroups(out)).map(orLabels);   /* PowerPoint shows one question per slide, so each slide keeps its own para */
}
/* an internal choice (OR) shares one question number in the paper: print it as 27A and 27B */
function orLabels(c, k, all) {
  if (!c._no) return c;
  const prev = all[k - 1], next = all[k + 1], inGroup = (prev && prev._no === c._no) || (next && next._no === c._no);
  if (!inGroup) return c;
  let i = 0; for (let j = k - 1; j >= 0 && all[j]._no === c._no; j--) i++;
  c._lab = c.e === 'ISC' ? c._no + '(' + ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv'][i] + ')' : c.e === 'CBSE' ? c._no + String.fromCharCode(65 + i) : c._no + '(' + String.fromCharCode(97 + i) + ')'; return c;
}
/* PARA questions in an exported paper (owner's rule): the website repeats the para above every one of its questions, but a question paper shows it ONCE, as
   "PARA" followed by all its questions together, exactly as the paper was uploaded. The first question of a group carries "PARA" + the para; the next ones of the
   same para (the same text before the last line, next to each other) carry only their own line and are marked _pcont so the pages never split the group. */
const PARA_HEAD = /^\s*Para(?:graph)?\s*:\s*/i;
/* The shared para of consecutive questions = the lines they all begin with (the stem may be several lines, the question itself too). The first question of a group
   carries _para (shown in a box above it), the next ones are _pcont and keep only their own lines. One question alone: everything but its last line is the para. */
function paraGroups(all) {
  let k = 0;
  while (k < all.length) {
    const c = all[k], t = String(c.q == null ? '' : c.q);
    if (!PARA_HEAD.test(t)) { k++; continue; }
    /* the box is for JEE Advanced and practice questions only (a Para there has 2-3 questions that follow it). A CBSE case study is ONE question with its own parts, and every other
       exam is written as it is: no box, no PARA label, only the "Para:" marker is dropped */
    if (!(c.e === 'Adv' || c.s === 'N')) { c.q = t.replace(PARA_HEAD, ''); k++; continue; }
    const L = t.replace(PARA_HEAD, '').split('\n').map(x => x.trim());
    let e = k + 1;
    while (e < all.length) { const t2 = String(all[e].q == null ? '' : all[e].q); if (all[e].head || !PARA_HEAD.test(t2) || t2.replace(PARA_HEAD, '').split('\n')[0].trim() !== L[0]) break; e++; }   /* a heading (section, topic, level) starts a new group */
    const rows = all.slice(k, e).map(x => String(x.q).replace(PARA_HEAD, '').split('\n').map(y => y.trim()));
    let m = 1; if (rows.length > 1) { const lim = Math.min(...rows.map(r => r.length)) - 1; while (m < lim && rows.every(r => r[m] === rows[0][m])) m++; } else m = Math.max(0, L.length - 1);
    rows.forEach((r, i) => {
      const x = all[k + i];
      if (!m || r.length <= m) { x.q = r.join('\n'); return; }
      x.q = r.slice(m).join('\n').trim();
      if (i === 0) { x._para = r.slice(0, m).join('\n').trim(); x._paraLab = x.e === 'CBSE' ? '' : 'PARA'; } else x._pcont = 1;   /* CBSE: the case / passage is shown without the word PARA */
    });
    /* a picture that all questions of the group share is printed once, inside the box */
    if (rows.length > 1 && all[k]._para) { const G = all.slice(k, e), s0 = figSrc(G[0].f); if (s0 && G.every(x => figSrc(x.f) === s0)) { G[0]._paraFig = G[0].f; G.forEach(x => { x.f = null; x.q = String(x.q).replace(/\s*\{\{figure\}\}\s*/g, '\n').trim(); }); } }
    k = e;
  }
  return all;
}
/* the exam's logo for the paper header, when every question is from one exam (img/exams/<exam>.webp) */
function examLogoOf(qs) {
  if (qs.some(q => q && q.s !== 'P')) return '';   /* practice sheets (Cengage, BB, Ln ...) carry no exam logo */
  const ex = new Set(qs.filter(Boolean).map(q => q.e === 'Main' ? (q.y && q.y < 2013 ? 'aieee' : 'jee-main') : q.e === 'Adv' ? (q.y && q.y < 2013 ? 'iit-jee' : 'jee-advanced') : q.e === 'CBSE' ? 'cbse' : q.e === 'ISC' ? 'isc' : /^CUET/i.test(q.e || '') ? 'cuet-ug' : q.e === 'KCET' ? 'kcet' : q.e === 'IAT' ? 'iat' : q.e === 'NDA' ? 'nda' : q.e === 'JAM' ? 'iit-jam' : q.e === 'CPG' ? 'cuet-pg' : q.e === 'NET' ? 'csir-net' : q.e === 'GATE' ? 'gate' : ''));
  return ex.size === 1 && !ex.has('') ? 'img/exams/' + [...ex][0] + '.webp' : '';
}
const imgData = async src => { const rs = await fetch(src); if (!rs.ok) throw new Error(src); const bl = await rs.blob(), bm = await createImageBitmap(bl), c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; c.getContext('2d').drawImage(bm, 0, 0);
  const dataUrl = c.toDataURL('image/png'), data = await new Promise(r => c.toBlob(b => b.arrayBuffer().then(x => r(new Uint8Array(x))), 'image/png')); return { data, dataUrl, w: bm.width, h: bm.height }; };   /* PNG: Word and PowerPoint cannot hold webp */
function idPages(ids, title, label, info, subLine, kind, topics) {
  label = label || 'Worksheet';
  const qs0 = paperQs(topics ? topicOrder(ids.map(i => BYID.get(i))) : ids.map(i => BYID.get(i)), kind === 'pptx'), qs = topics ? topicHeads(qs0) : qs0, examLogo = examLogoOf(qs);
  if (topics) qs.forEach(q => { if (q) q._srcOnly = 1; });   /* dashboard chapter lists: every PYQ shows its exam, date and shift */
  return qs.length ? packPages(qs, (g, i, n) => ({ title, sub: label, tag: !!topics || label === 'Worksheet' /* a test paper shows no question codes or exam names after the questions */, infoLine: info || '', subLine: subLine || '', badge: /^DPP-\d+$/.test(label) ? '' : label, pg: n > 1 ? (i + 1) + ' of ' + n : '1', examLogo, noInfo: qs.some(q => q && q.s !== 'P') })) : [];
}
/* EXPORT COLUMNS PER EXAM (owner's rule): AIEEE, KCET, NDA and IAT = 2 columns; IIT-JEE, JEE Advanced, JEE Main and CBSE = NO columns (one column, their questions are long).
   Every other exam: ASK THE OWNER which layout to use before adding it here. Until then a paper of an unlisted exam keeps the old default (2 columns). A page that mixes exams uses one column
   if any of its questions comes from a one-column exam. Practice / DPP worksheets (no past-paper questions) keep 2 columns. */
const EXPORT_COLS = { 'KCET': 2, 'NDA': 2, 'AIEEE': 2, 'IAT': 2, 'IIT': 1, 'JEE Advanced': 1, 'JEE Main': 1, 'CBSE': 1, 'ISC': 1 };
const examKey = q => q.e === 'CBSE' || q.e === 'ISC' ? q.e : exOf(q);
function colsOf(qs) {
  const ks = [...new Set((qs || []).filter(q => q && q.e).map(examKey))]; if (!ks.length) return 2;
  return ks.some(k => EXPORT_COLS[k] === 1) ? 1 : 2;
}
function packPages(qs, mk) {
  const cols = colsOf(qs), pg = paginate(qs, Object.assign({}, BASE, { cols })), out = []; let start = 0;
  pg.forEach((g, i) => { out.push(Object.assign({}, BASE, mk(g, i, pg.length), { qs: g, start, cols })); start += g.length; });
  return out;
}
function bookletPages(cc, part) {
  const key = 'b|' + cc + '|' + part + '|' + LS.pubs.join(''); if (BK[key]) return BK[key];
  const pools = levelPools(cc), c = CHMAP.get(cc), out = [];
  (part === 'all' ? [1, 2, 3] : [+part]).forEach(l => {
    if (!pools[l].length) return;
    packPages(sheetQs(sortTopicwise(pools[l])), (g, i, n) => ({ title: c.n, sub: 'Level ' + l + (LS.pubs.length < PUBS.length ? ' \u00b7 ' + LS.pubs.join(' + ') : '') + ' \u00b7 ' + shortList([...new Set(g.map(q => q.tp))], 3), badge: 'Level ' + l, pg: n > 1 ? (i + 1) + ' of ' + n : '1', level: l })).forEach(x => out.push(x));
  });
  return (BK[key] = out);
}
const exOf = q => q.e === 'KCET' ? 'KCET' : q.e === 'IAT' ? 'IAT' : q.e === 'NDA' ? 'NDA' : q.e === 'Adv' ? (q.y < 2013 ? 'IIT' : 'JEE Advanced') : (q.y < 2013 ? 'AIEEE' : 'JEE Main');
const EXAMS = ['JEE Main', 'JEE Advanced', 'AIEEE', 'IIT', 'KCET', 'IAT', 'NDA'];
const yf = qs => qs.filter(q => (!LS.yrs.length || LS.yrs.includes(String(q.y))) && (!LS.ex.length || LS.ex.includes(exOf(q))) && LS.lv.includes(q.d));
function pyqYears(cc) { const c = PYQT[cc], a = c.other.concat(...c.topics.map(t => t.qs)); return [...new Set(a.map(q => String(q.y)))].sort((x, y) => y - x); }
function pyqPages(cc, id) {
  const key = 'p|' + cc + '|' + id + '|' + LS.yrs.join(',') + '|' + LS.ex.join(',') + '|' + LS.lv.join(''); if (BK[key]) return BK[key];
  const c = PYQT[cc], name = CHMAP.get(cc).n, out = [];
  const list = id === 'all' ? c.topics.map(t => ({ label: t.code || ('Topic ' + t.no), name: t.name, qs: yf(t.qs) })).concat(c.other.length ? [{ label: 'Other', name: 'Other topics', qs: yf(c.other) }] : [])
    : id === 'other' ? [{ label: 'Other', name: 'Other topics', qs: yf(c.other) }] : c.topics.filter(t => String(t.no) === id).map(t => ({ label: t.code || ('Topic ' + t.no), name: t.name, qs: yf(t.qs) }));
  if (id === 'all') {
    const flat = sheetQs(levelFlat(list.map(t => ({ label: t.label + ' \u00b7 ' + t.name, qs: t.qs }))));
    if (flat.length) {
      const pages = packPages(flat, (g, i, n) => ({ title: name, sub: 'All topics, topic wise', badge: 'All topics', pg: n > 1 ? (i + 1) + ' of ' + n : '1' }));
      pages.forEach(pg => { if (!pg.qs[0].head) pg.qs = [Object.assign({}, pg.qs[0], { head: contHead(pg.qs[0]) })].concat(pg.qs.slice(1)); out.push(pg); });
    }
    return (BK[key] = out);
  }
  list.forEach(t => { if (!t.qs.length) return; const flat = sheetQs(levelFlat([{ label: t.label + ' \u00b7 ' + t.name, qs: t.qs }])); packPages(flat, (g, i, n) => ({ title: name, sub: t.label + ' \u00b7 ' + t.name, badge: t.label, pg: n > 1 ? (i + 1) + ' of ' + n : '1' })).forEach(x => { x.qs = x.qs.map((q, j) => (j === 0 && !q.head ? Object.assign({}, q, { head: contHead(q) }) : q)); out.push(x); }); });
  return (BK[key] = out);
}
function practiceChapters() { return [...new Set(BANK.qs.filter(q => q.s === 'N' && practiceLevel(q) && LS.pubs.includes(q.pb || 'Practice')).map(q => q.cc))].sort((a, b) => CHMAP.get(a).o - CHMAP.get(b).o || CHMAP.get(a).cl - CHMAP.get(b).cl); }
function libChapters() {
  if (LS.kind === 'book') return practiceChapters().map(cc => ({ cc, n: CHMAP.get(cc).n }));
  if (LS.kind === 'pyq') return Object.keys(PYQT).sort((a, b) => CHMAP.get(a).o - CHMAP.get(b).o || CHMAP.get(a).cl - CHMAP.get(b).cl).map(cc => ({ cc, n: CHMAP.get(cc).n + ' (' + pyqCount(cc, 'all') + ')' }));
  const out = []; SUBS.forEach(d => { if (!out.find(x => x.cc === d.cc)) out.push({ cc: d.cc, n: d.chapter }); }); return out;
}
function opt(sel, items, cur) { sel.textContent = ''; items.forEach(([v, t]) => sel.append(h('option', { value: v, text: t }))); if (items.some(i => i[0] === cur)) sel.value = cur; else if (items.length) sel.value = items[0][0]; return sel.value; }
const qWord = n => n + (n === 1 ? ' question' : ' questions');
function pyqCount(cc, id) { const c = PYQT[cc]; return id === 'all' ? sum(c.topics.map(t => yf(t.qs).length)) + yf(c.other).length : id === 'other' ? yf(c.other).length : yf((c.topics.find(t => String(t.no) === id) || { qs: [] }).qs).length; }
const topicKeys = cc => PYQT[cc].topics.map(t => cc + '|' + t.no).concat(PYQT[cc].other.length ? [cc + '|other'] : []);
function pyqSel() {
  const out = [];
  LS.chs.forEach(cc => {
    const all = topicKeys(cc), picked = all.filter(v => LS.ids.includes(v));
    if (!picked.length) return;
    if (picked.length === all.length) pyqPages(cc, 'all').forEach(x => out.push(x));
    else picked.forEach(v => pyqPages(cc, v.split('|')[1]).forEach(x => out.push(x)));
  });
  return out;
}
/* ---------- Topicwise DPP: 2 A4 pages, text 11 to 12 pt ---------- */
const DPP_MINPX = 14.67, DPP_MAXPX = 16, DPP_CAP = 60;   /* 11 pt and 12 pt in px (1 pt = 4/3 px) */
const TKM = {};
function topicKeyOf(q) {
  const m = TKM[q.cc] || (TKM[q.cc] = new Map(((BANK.syl || {})[q.cc] || []).map(t => [norm(t[1]), String(t[0])])));
  return q.cc + '|' + (m.get(norm(q.tp)) || 'other');
}
const srcOf = q => q.s === 'P' ? exOf(q) : (q.pb || 'Practice');
function dppPool(forCount) {
  const yrs = LS.yrs, chs = new Set(LS.chs), ids = new Set(LS.ids), src = new Set(LS.srcs);
  return BANK.qs.filter(q => chs.has(q.cc) && (forCount || ids.has(topicKeyOf(q))) && src.has(srcOf(q)) && (q.s !== 'P' || !yrs.length || yrs.includes(String(q.y))) && (!LS.types.length || LS.types.includes(q.t || 'MCQ')) && LS.lv.includes('L' + practiceLevel(q))).map(q => Object.assign({}, q, { lvTag: true }));
}
function rrTopics(qs) {
  const g = new Map(); qs.forEach(q => { const k = topicKeyOf(q); if (!g.has(k)) g.set(k, []); g.get(k).push(q); });
  const lists = [...g.values()];
  if (LS.seed) { const rnd = (() => { let a = LS.seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })(); const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; lists.forEach(shuf); shuf(lists); }
  else lists.forEach(l => { if (l[0].s === 'P') l.sort(pyqNewest); });
  const out = []; for (let i = 0; lists.some(l => i < l.length); i++) lists.forEach(l => { if (i < l.length) out.push(l[i]); });
  return out;
}
const chOrd2 = cc => { const c = CHMAP.get(cc); return c ? c.cl * 100 + c.o : 0; };
const dppOrder = qs => qs.map((q, i) => ({ q, i })).sort((a, b) => chOrd2(a.q.cc) - chOrd2(b.q.cc) || tcNum(a.q.tc) - tcNum(b.q.tc) || a.q.tp.localeCompare(b.q.tp) || practiceLevel(a.q) - practiceLevel(b.q) || a.i - b.i).map(x => x.q);
/* pick the order in which questions are taken so that every prefix keeps the chosen level mix and PYQ / practice mix */
function dppSeq(pool, cap) {
  const cats = {}; pool.forEach(q => { const k = (q.s === 'P' ? 'P' : 'N') + practiceLevel(q); (cats[k] = cats[k] || []).push(q); });
  Object.keys(cats).forEach(k => { cats[k] = rrTopics(cats[k]); });
  const hasP = pool.some(q => q.s === 'P'), hasN = pool.some(q => q.s !== 'P');
  let ws = { P: LS.mixv === 3 ? 1 : LS.mixv === 2 ? 0.5 : 0, N: LS.mixv === 1 ? 1 : LS.mixv === 2 ? 0.5 : 0 };
  if (!hasP) ws = { P: 0, N: 1 }; else if (!hasN) ws = { P: 1, N: 0 };
  const wl0 = LS.tough === 1 ? [1, 0, 0] : LS.tough === 3 ? [0, 0, 1] : [1, 1, 1].map(x => x / 3);
  let wl = wl0.map((w, i) => LS.lv.includes('L' + (i + 1)) ? w : 0); const sw = sum(wl);
  wl = sw ? wl.map(w => w / sw) : [1, 2, 3].map(l => LS.lv.includes('L' + l) ? 1 / LS.lv.length : 0);
  const pos = {}, taken = {}, seq = [], fbAt = [];
  Object.keys(cats).forEach(k => { pos[k] = 0; taken[k] = 0; });
  const left = k => pos[k] < cats[k].length;
  while (seq.length < cap) {
    const live = Object.keys(cats).filter(left); if (!live.length) break;
    const want = live.filter(k => ws[k[0]] * wl[+k[1] - 1] > 0);
    let k;
    if (want.length) k = want.reduce((a, b) => (ws[b[0]] * wl[+b[1] - 1] * (seq.length + 1) - taken[b]) > (ws[a[0]] * wl[+a[1] - 1] * (seq.length + 1) - taken[a]) ? b : a);
    else { fbAt.push(seq.length); k = live.slice().sort((a, b) => Math.abs(+a[1] - LS.tough) - Math.abs(+b[1] - LS.tough) || ws[b[0]] - ws[a[0]])[0]; }
    seq.push(cats[k][pos[k]++]); taken[k]++;
  }
  return { seq, fbAt };
}
function dppHeights(qs, fs) {
  const host = h('div', { style: 'position:absolute;left:-10000px;top:0;width:794px' }); document.body.append(host);
  const sk = skeleton(Object.assign({}, BASE, { qs: [] })); host.append(sk);
  const c = h('div', { class: 'sh-col' }); $('.sh-body', sk).append(c); const avail = c.clientHeight;
  const meas = h('div', { class: 'measure' }); meas.style.width = colWidth(2) + 'px'; meas.style.setProperty('--fs', fs + 'px'); document.body.append(meas);
  const hs = new Map(); qs.forEach((q, i) => { const nd = buildQ(q, i + 1, BASE); nd.style.flex = 'none'; meas.append(nd); fitMath(nd); hs.set(q.i, nd.offsetHeight); });
  meas.remove(); host.remove(); return { hs, avail };
}
function dppBuild() {
  const pool = dppPool(); if (!pool.length) return { pages: [], stat: '' };
  const { seq, fbAt } = dppSeq(pool, DPP_CAP), H = dppHeights(seq, DPP_MINPX), gap = DPP_MINPX * 0.7;
  const fits = qs => !!pickSplit(qs.map(q => H.hs.get(q.i)), gap, H.avail - 8, 2);
  const split = n => {   /* ordered list for n questions, and the split point closest to half where both pages fit */
    const qs = dppOrder(seq.slice(0, n)); if (fits(qs)) return { qs, k: n }; if (n < 2) return null;
    let best = null; for (let k = 1; k < n; k++) if (fits(qs.slice(0, k)) && fits(qs.slice(k)) && (!best || Math.abs(k - n / 2) < Math.abs(best - n / 2))) best = k;
    return best ? { qs, k: best } : null;
  };
  let lo = 1, hi = seq.length, ok = split(hi) ? hi : 0;
  if (!ok) { while (lo <= hi) { const m = (lo + hi) >> 1; if (split(m)) { ok = m; lo = m + 1; } else hi = m - 1; } }
  for (let t = 0; t < 3 && ok < seq.length && split(ok + 1); t++) ok++;
  const nm = chs => chs.length <= 2 ? chs.map(cc => CHMAP.get(cc).n).join(' + ') : chs.length + ' chapters';
  const used = LS.chs.filter(cc => pool.some(q => q.cc === cc)).sort((a, b) => chOrd2(a) - chOrd2(b));
  const title = nm(used), file = title + ' DPP';
  for (let n = ok; n >= 1; n--) {
    const sp = split(n); if (!sp) continue;
    const r = dppPlace(sp.qs, sp.k, title, file); if (!r) continue;
    return Object.assign(r, { pool, title, file, out: new Set() }, dppFin(r, pool, fbAt.some(i => i < n)));
  }
  return { pages: [], stat: '' };
}
/* lay the chosen questions out for real: one page (k = n) or two pages split after k; both pages get the same text size */
function dppPlace(qs, k, title, file) {
  const n = qs.length, tps = [...new Set(qs.map(q => q.tp === 'Unmapped' ? 'Mixed problems' : q.tp))], sub = shortList(tps, 3);
  const mk = (g, start, i, tot) => Object.assign({}, BASE, { title, sub, badge: 'DPP', pg: tot > 1 ? (i + 1) + ' of ' + tot : '1', qs: sheetQs(g), start, total: n, maxFs: DPP_MAXPX, file, capGap: true });
  const parts = k >= n ? [qs] : [qs.slice(0, k), qs.slice(k)];
  let pages = parts.map((g, i) => mk(g, i ? parts[0].length : 0, i, parts.length));
  const host = h('div', { style: 'position:absolute;left:-10000px;top:0;width:794px' }); document.body.append(host);
  let bad = false, fs = DPP_MAXPX;
  try { pages.forEach(pg => { const L = layoutSheet(pg, host, DPP_MINPX); L.sheet.remove(); if (L.overflow) bad = true; fs = Math.min(fs, L.fs); }); } finally { host.remove(); }
  if (bad) return null;
  pages = pages.map(pg => Object.assign(pg, { maxFs: fs }));
  return { pages, qs, k: Math.min(k, n), fs };
}
function dppFin(r, pool, fb) {
  const qs = r.qs, n = qs.length, lv = [1, 2, 3].map(l => 'L' + l + ' ' + qs.filter(q => practiceLevel(q) === l).length).join(' · '), np = qs.filter(q => q.s === 'P').length;
  LS.fs = r.fs;
  return { stat: '<b>' + qWord(n) + '</b> of ' + pool.length + ' matching, on ' + r.pages.length + ' A4 ' + (r.pages.length > 1 ? 'pages' : 'page') + ' at ' + (r.fs * 0.75).toFixed(1).replace('.0', '') + ' pt. ' + lv + ' · PYQ ' + np + ' · Practice ' + (n - np) + '.' + (fb ? ' Not enough questions for this exact pick, so some come from the nearest level or source.' : '') };
}
/* swap one question for another from the same pool: same level first, then same kind (PYQ / practice), then same topic */
function dppSwap(r, id) {
  const cur = r.qs.findIndex(q => q.i === id); if (cur < 0) return false;
  const q0 = r.qs[cur], inSel = new Set(r.qs.map(q => q.i)); r.out.add(id);
  const lvl = practiceLevel(q0), isP = q0.s === 'P', tk = topicKeyOf(q0);
  const score = q => (practiceLevel(q) === lvl ? 4 : 0) + ((q.s === 'P') === isP ? 2 : 0) + (topicKeyOf(q) === tk ? 1 : 0);
  const cands = r.pool.filter(q => !inSel.has(q.i) && !r.out.has(q.i)).map(q => ({ q, sc: score(q) + Math.random() * 0.9 })).sort((a, b) => b.sc - a.sc).slice(0, 30);
  for (const { q } of cands) {
    const qs = dppOrder(r.qs.map((x, i) => i === cur ? q : x));
    const k0 = r.k >= qs.length ? qs.length : r.k;
    for (const k of [k0, ...[1, -1, 2, -2].map(d => k0 + d).filter(k => k >= 1 && k < qs.length)]) {
      const pl = dppPlace(qs, k, r.title, r.file); if (!pl) continue;
      Object.assign(r, pl, dppFin(pl, r.pool, false)); return true;
    }
  }
  return false;
}
const dppKey = () => 'dpp|' + LS.chs.join(',') + '|' + LS.ids.join(',') + '|' + LS.lv.join('') + '|' + LS.srcs.join(',') + '|' + LS.yrs.join(',') + '|' + LS.types.join(',') + '|' + LS.tough + LS.mixv + '|' + LS.seed + '|' + (OOS.ex ? 1 : 0) + (window.katex ? 'k' : '');
const dppCur = () => { const key = dppKey(); return BK[key] || (BK[key] = dppBuild()); };
function currentPages() {
  const r = dppCur(); LS.stat = r.stat;
  return r.pages.map(p => Object.assign({}, p, { key: LS.key, exp: !!LS.exp }));
}
/* tick-box list: a summary button that opens a list of checkboxes. Redraws keep it open. */
function mfill(id, items, sel, set, noun, o) {
  o = o || {};
  const box = $('#' + id), list = $('.ml', box), st = list.scrollTop, valid = items.map(i => i[0]);
  const cur = sel.filter(v => valid.includes(v));
  list.textContent = '';
  items.forEach(([v, t]) => {
    const cb = h('input', { type: 'checkbox', value: v, onchange: () => set([...list.querySelectorAll('input:checked')].map(x => x.value)) });
    cb.checked = cur.includes(v);
    list.append(h('label', { class: 'mi' }, cb, h('span', { text: t })));
  });
  list.scrollTop = st;
  const names = items.filter(i => cur.includes(i[0])).map(i => i[1].replace(/\s*\(\d+\)$/, ''));
  $('.mt', box).textContent = !items.length ? (o.empty || 'Nothing to pick') : !cur.length ? (o.none || 'Pick ' + noun) : cur.length === items.length ? 'All ' + noun + ' (' + items.length + ')' : cur.length <= 2 ? names.join(', ') : cur.length + ' of ' + items.length + ' ' + noun;
  return cur;
}
const msel = (id, noun) => h('div', { class: 'msel', id },
  h('button', { type: 'button', class: 'mbtn', 'aria-expanded': 'false', onclick: e => { const b = e.currentTarget, o = b.getAttribute('aria-expanded') !== 'true'; document.querySelectorAll('.msel .mbtn').forEach(x => { x.setAttribute('aria-expanded', 'false'); x.parentNode.classList.remove('open'); }); b.setAttribute('aria-expanded', String(o)); b.parentNode.classList.toggle('open', o); const mp = b.parentNode.querySelector('.mp'); if (mp) { mp.style.marginLeft = ''; if (o && getComputedStyle(mp).position === 'absolute') { const over = mp.getBoundingClientRect().right - (document.documentElement.clientWidth - 10); if (over > 0) mp.style.marginLeft = -over + 'px'; } } } }, h('span', { class: 'mt', text: 'Pick ' + noun }), h('span', { class: 'mcar', 'aria-hidden': 'true', text: '\u25be' })),
  h('div', { class: 'mp' },
    h('div', { class: 'mq' },
      h('button', { type: 'button', class: 'mlink', 'data-act': 'mall', 'data-k': id, text: 'Select all' }),
      h('button', { type: 'button', class: 'mlink', 'data-act': 'mnone', 'data-k': id, text: 'Clear' })),
    h('div', { class: 'ml' })));
/* one-choice dropdown: same look as msel, but picking an item selects it and closes the list */
const ssel = (id, noun) => {
  if (!document.getElementById('ssel-css')) { const st = document.createElement('style'); st.id = 'ssel-css'; st.textContent = '.pdflist{overflow:visible!important;max-height:none!important;height:auto!important}.msel.sgl .mp{position:static!important;width:auto!important;max-height:none!important;overflow:visible!important;margin-top:6px;box-shadow:none}.msel.sgl .ml{max-height:min(52vh,420px)!important;overflow-y:auto}.msel.sgl .mi{align-items:flex-start;padding-block:8px}.msel.sgl .mi span{white-space:normal;overflow-wrap:anywhere;line-height:1.3}'; document.head.append(st); }
  const b = msel(id, noun); b.classList.add('sgl'); const q = b.querySelector('.mq'); if (q) q.remove(); return b;
};
function sfill(id, items, sel, set, noun, o) {
  o = o || {};
  const box = $('#' + id), list = $('.ml', box), st = list.scrollTop;
  list.textContent = '';
  items.forEach(([v, t]) => {
    const rb = h('input', { type: 'radio', name: id, value: v, onchange: () => { box.classList.remove('open'); $('.mbtn', box).setAttribute('aria-expanded', 'false'); set(v); } });
    rb.checked = v === sel;
    list.append(h('label', { class: 'mi' }, rb, h('span', { text: t })));
  });
  list.scrollTop = st;
  const hit = items.find(i => i[0] === sel);
  $('.mt', box).textContent = !items.length ? (o.empty || 'Nothing to pick') : hit ? hit[1].replace(/\s*\(\d+ questions?\)$/, '') : 'Pick ' + noun;
}
const chLabel = () => LS.chs.length === 1 ? CHMAP.get(LS.chs[0]).n : LS.chs.length + ' chapters';
const lvSuffix = () => LS.lv.length === 3 ? '' : ' ' + LS.lv.join('+');
const yrSuffix = () => (LS.ex.length ? ' ' + LS.ex.join('+') : '') + (LS.yrs.length ? ' ' + (LS.yrs.length > 3 ? LS.yrs.length + ' years' : LS.yrs.join('+')) : '');
function renderLib() {
  if (!$('#libCh')) return;
  syncOos();
  const was = LS.shown;
  const chOf = [...new Set(BANK.qs.map(q => q.cc))].filter(cc => CHMAP.get(cc)).sort((a, b) => chOrd2(a) - chOrd2(b));
  LS.chs = mfill('libCh', chOf.map(cc => [cc, cc + ' ' + CHMAP.get(cc).n]), LS.chs, v => { LS.chs = v; renderLib(); }, 'chapters');
  const multiCh = LS.chs.length > 1;
  /* sources: PYQ plus every practice source, all listed */
  const cnt = {}; BANK.qs.forEach(q => { if (LS.chs.includes(q.cc)) cnt[srcOf(q)] = (cnt[srcOf(q)] || 0) + 1; });
  if (LS.only) LS.srcs = LS.srcs.filter(x => EXAMS.includes(x) === (LS.only === 'P'));
  const srcItems = (LS.only === 'P' ? EXAMS : LS.only === 'N' ? PUBS : EXAMS.concat(PUBS)).map(x => [x, x + ' (' + (cnt[x] || 0) + ')']);
  LS.srcs = mfill('libSrc', srcItems, LS.srcs, v => { LS.srcs = v; renderLib(); }, 'sources', { none: 'No source picked' });
  const hasP = LS.srcs.some(x => EXAMS.includes(x)), hasN = LS.srcs.some(x => !EXAMS.includes(x));
  $('#fldYear').hidden = !hasP;
  if (hasP) {
    const cy = {}; BANK.qs.forEach(q => { if (q.s === 'P' && LS.chs.includes(q.cc) && q.y && LS.lv.includes('L' + practiceLevel(q))) cy[q.y] = (cy[q.y] || 0) + 1; });
    const ys = Object.keys(cy).sort((a, b) => b - a);
    LS.yrs = mfill('libYr', ys.map(y => [y, y + ' (' + cy[y] + ')']), LS.yrs, v => { LS.yrs = v; renderLib(); }, 'years', { none: 'All years' });
  }
  /* question types (MCQ, Numerical, ...) of the picked chapters and sources; none ticked means every type */
  const tcnt = {}; BANK.qs.forEach(q => { if (LS.chs.includes(q.cc) && LS.srcs.includes(srcOf(q)) && (q.s !== 'P' || !LS.yrs.length || LS.yrs.includes(String(q.y))) && LS.lv.includes('L' + practiceLevel(q))) { const t = q.t || 'MCQ'; tcnt[t] = (tcnt[t] || 0) + 1; } });
  const tyList = TYPES.filter(t => tcnt[t]).concat(Object.keys(tcnt).filter(t => !TYPES.includes(t)));
  LS.types = mfill('libTy', tyList.map(t => [t, t + ' (' + tcnt[t] + ')']), LS.types, v => { LS.types = v; renderLib(); }, 'question types', { none: 'All question types', empty: 'Pick a chapter first' });
  /* subtopics of the picked chapters */
  const pool0 = dppPool(true), per = {}; pool0.forEach(q => { const k = topicKeyOf(q); per[k] = (per[k] || 0) + 1; });
  const items = []; LS.chs.slice().sort((a, b) => chOrd2(a) - chOrd2(b)).forEach(cc => {
    const pre = multiCh ? cc + ' ' + CHMAP.get(cc).n + ' · ' : '';
    ((BANK.syl || {})[cc] || []).forEach(t => items.push([cc + '|' + t[0], pre + t[2] + ' · ' + t[1] + ' (' + (per[cc + '|' + t[0]] || 0) + ')']));
    if (per[cc + '|other']) items.push([cc + '|other', pre + 'Other topics (' + per[cc + '|other'] + ')']);
  });
  const k = LS.chs.join(',');
  if (LS.idk !== k) { LS.idk = k; LS.ids = items.map(i => i[0]); }
  LS.ids = mfill('libDpp', items, LS.ids, v => { LS.ids = v; renderLib(); }, 'subtopics', { empty: 'Pick a chapter first' });
  /* sliders */
  const tl = ['', 'All easy: L1 questions only.', 'Mixed: about one third from each level.', 'All tough: L3 questions only.'][LS.tough];
  $('#toughHint').textContent = tl + '';
  const mx = $('#mixSl'), canMix = hasP && hasN; mx.disabled = !canMix;
  $('#mixHint').textContent = !canMix ? (hasP ? 'Only exams are picked, so every question is a PYQ.' : hasN ? 'No exam is picked, so every question is a practice question.' : 'Pick at least one source.') : ['', 'N: all practice questions, no PYQs.', 'O: half practice questions, half PYQs.', 'P: all PYQs, no practice questions.'][LS.mixv];
  const n = pool0.filter(q => LS.ids.includes(topicKeyOf(q)) && LS.lv.includes('L' + practiceLevel(q)) && (q.s !== 'P' || !LS.yrs.length || LS.yrs.includes(String(q.y)))).length;
  const np = pool0.filter(q => q.s === 'P' && LS.ids.includes(topicKeyOf(q)) && (!LS.yrs.length || LS.yrs.includes(String(q.y)))).length;
  const info = !LS.chs.length ? 'Pick one or more chapters first.' : n ? '<b>' + qWord(n) + ' available</b> (' + np + ' PYQ, ' + (n - np) + ' practice). The DPP uses 1 A4 page if they are few, otherwise 2, at 11 to 12 pt.' : '<b>0 questions</b> for this pick so far.';
  $('#libNote').textContent = 'Pick chapters and subtopics. The DPP takes as many questions as fit on 2 A4 pages (text 11 to 12 pt), in topic order. A short list stays on 1 page. Every question shows its level (L1, L2 or L3).';
  LS.shown = false; LS.page = 0;
  const wrap = $('#libPrev'); wrap.textContent = '';
  const ip = h('p', { class: 'msg' }); ip.innerHTML = info;
  wrap.append(h('div', { class: 'ph' }, ip, h('button', { type: 'button', class: 'btn', 'data-act': 'libshow', text: 'Show preview' })));
  $('#libMsg').textContent = ''; $('#libPages').hidden = true;
  if (was && n) showLibPrev();
}
function addKeyPages(wrap, pages) {
  const kp = pages.filter(p => p.key);
  if (kp.length) {
    const hst = exportHost();
    try { keySheets(kp, hst).forEach(sh => { const sc = h('div', { class: 'pgscale' }); wrap.append(h('div', { class: 'pgbox keypg' }, sc)); sc.append(sh); }); }
    finally { hst.remove(); }
    rescale();
  }
  const ep = pages.filter(p => p.exp); if (ep.length) addExplPages(wrap, ep);
}
async function addExplPages(wrap, pages) {
  const tok = wrap._et = (wrap._et || 0) + 1, items = await explItems(pages);
  if (wrap._et !== tok || !wrap.isConnected) return;
  if (!items.length) { wrap.append(h('div', { class: 'empty', text: 'None of these questions has an explanation yet.' })); return; }
  const hst = exportHost();
  try { explSheets(items, pages[0], hst).forEach(sh => { const sc = h('div', { class: 'pgscale' }); wrap.append(h('div', { class: 'pgbox keypg' }, sc)); sc.append(sh); }); }
  finally { hst.remove(); }
  rescale();
}
/* On the dashboard the bank is the light index (window.__BANK: no question text): the text of the picked chapters is fetched
   before a sheet is laid out, exported or saved (only those chapters, never the whole bank). In /qbank the bank is complete. */
const fillT = (qs, o) => { const todo = (qs || []).filter(q => q && q.q == null); return todo.length && window.AvantiContent && window.AvantiContent.fill ? window.AvantiContent.fill(todo, o).then(() => qs) : Promise.resolve(qs); };
const libFill = () => { if (!BANK || !LS.chs.length) return null; const todo = dppPool(true).map(q => BYID.get(q.i)).filter(q => q && q.q == null); return todo.length ? fillT(todo) : null; };   /* dppPool gives copies: the bank's own objects are filled */
function libThen(fn) {
  const p = libFill(); if (!p) { fn(); return; }
  Object.keys(BK).forEach(k => { delete BK[k]; });   /* sheets laid out before the text came are made again */
  p.then(() => fn(), () => toast('Could not load the questions. Check your connection and try again.'));
}
function showLibPrev() {
  const p = libFill(); if (!p) { showLibPrev0(); return; }
  const wrap = $('#libPrev'), tok = LS.tok = (LS.tok || 0) + 1; wrap.textContent = ''; wrap.append(h('div', { class: 'qbload' }, h('div', { class: 'spin' }), h('p', { text: 'Loading the questions\u2026' })));
  Object.keys(BK).forEach(k => { delete BK[k]; });
  p.then(() => { if (LS.tok === tok) showLibPrev0(); }, () => { if (LS.tok !== tok) return; wrap.textContent = ''; wrap.append(h('div', { class: 'empty', text: 'Could not load the questions. Check your connection and try again.' })); });
}
function showLibPrev0() {
  const pages = currentPages(), wrap = $('#libPrev'), msg = $('#libMsg'); wrap.textContent = '';
  if (!pages.length) { wrap.append(h('div', { class: 'empty', text: 'No questions here yet.' })); msg.textContent = ''; return; }
  LS.shown = true; LS.page = 0;
  const pb = $('#libPages'); pb.hidden = true; pb.textContent = '';
  const tot = sum(pages.map(x => x.qs.length)), tok = LS.tok = (LS.tok || 0) + 1, scalers = []; let warn = false;
  pages.forEach(() => { const sc = h('div', { class: 'pgscale' }); wrap.append(h('div', { class: 'pgbox' }, sc)); scalers.push(sc); });
  rescale();
  const say = done => { msg.className = 'msg' + (warn ? ' warn' : ''); msg.innerHTML = (LS.stat || '') + (done ? '' : ' Loading\u2026') + (pages.length > 1 && done ? ' Scroll to see both pages. Download includes both.' : ''); };
  say(false);
  let i = 0;
  const step = () => { if (LS.tok !== tok) return; const end = Math.min(i + 3, pages.length); for (; i < end; i++) { const L = layoutSheet(pages[i], scalers[i]); if (L.overflow) warn = true; L.nodes.forEach((nd, j) => { nd.style.position = 'relative'; nd.append(h('button', { type: 'button', class: 'dswap', 'data-act': 'libswap', 'data-k': pages[i].qs[j].i, title: 'Swap this question for another one', 'aria-label': 'Swap this question for another one', text: '\u21c4' })); const qn = nd.querySelector('.qn'); if (qn && qn.offsetTop > 4) nd.lastElementChild.style.top = (qn.offsetTop + qn.offsetHeight + 2) + 'px';   /* below the number, never on the PARA box or a heading above it */ }); } rescale(); say(i >= pages.length); if (i < pages.length) setTimeout(step, 0); else addKeyPages(wrap, pages); };
  step();
}
/* Print and Share, used by every tab that downloads: they all go through the same PDF as "Download PDF" */
const pdfBlobOf = payload => new Promise((res, rej) => { doExport('pdf', Object.assign({}, payload, { onBlob: (blob, file) => res({ blob, file }), onFail: rej })).then(() => rej(new Error('The PDF was not made')), rej); });
async function sendPdf(app, blob, file, title) {
  if (!need('share')) return;
  if (window.AvantiPortal && window.AvantiPortal.shareReady) { window.AvantiPortal.shareReady(blob, file, title); return; }
  await downloads.save({ filename: file, data: blob }); toast('PDF saved. Attach "' + file + '" in your app.');
}
function shareFrom(btn, title, get) {
  if (!need('share')) return;
  closeShare(); toast('Preparing the PDF\u2026');
  if (btn) btn.disabled = true;
  Promise.resolve().then(get).then(r => sendPdf('', r.blob, r.file, title))
    .catch(e => { if (!e || e.code !== 'limit') toast('Could not prepare the PDF' + (e && e.message ? ': ' + e.message : '')); })
    .then(() => { if (btn) btn.disabled = false; });
}
function printFrom(get) {
  if (!PERM().pdfPyq && !need('print')) return;   /* the PDF behind it is checked in doExport: PYQs only for a Free account */
  const w = window.open('', '_blank');
  if (!w) { toast('This view does not allow a print window. Use Download PDF, then print the file.'); return; }
  try { w.document.write('<!doctype html><title>Preparing…</title><body style="font-family:sans-serif;padding:24px">Preparing the PDF for printing…</body>'); } catch (e) { /* ignore */ }
  Promise.resolve().then(get).then(r => { const u = URL.createObjectURL(r.blob); w.location.href = u; setTimeout(() => URL.revokeObjectURL(u), 120000);   /* the PDF stays open in its window; the memory is given back after two minutes */ setTimeout(() => { try { w.focus(); w.print(); } catch (e) { /* the PDF is open: print from there */ } }, 1000); })
    .catch(e => { try { w.close(); } catch (x) { /* ignore */ } if (!e || e.code !== 'limit') toast('Could not prepare the PDF' + (e && e.message ? ': ' + e.message : '')); });
}
window.__pdfPrint = printFrom; window.__pdfShare = shareFrom;
const prtBtn = src => h('button', { type: 'button', class: 'btn ibtn', 'data-act': 'xprint', 'data-src': src, title: 'Print', 'aria-label': 'Print', html: ICO.print });
const shrBtn = src => h('button', { type: 'button', class: 'btn ibtn', 'data-act': 'xshare', 'data-src': src, title: 'Share the PDF (WhatsApp, Discord, email)', 'aria-label': 'Share the PDF', html: ICO.share });
/* "Save" (Premium) and "Create test" (admin), under the downloads of DPPs and PYPs */
const WS_ICO = {
  save: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
  test: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/></svg>'
};
function wsRow(src) {
  if (!G('worksheets') && !G('isAdmin')) return null;
  return h('div', { class: 'wsrow' },
    G('worksheets') ? h('button', { type: 'button', class: 'btn wsbtn', 'data-act': 'wssave', 'data-src': src, title: 'Keep these questions in Saved (Mix DPP Maker)', html: WS_ICO.save + '<span>Save</span>' }) : null,
    !G('isAdmin') ? null : h('button', { type: 'button', class: 'btn pri wsbtn', 'data-act': 'wstest', 'data-src': src, title: 'Make an online test from these questions', html: WS_ICO.test + '<span>Create test</span>' }));
}
function wsSource(src) {
  let pages = null, title = '';
  if (src === 'lib') { pages = currentPages(); title = pages.length ? pages[0].title + ' DPP' : ''; }
  else if (src === 'cw' || src === 'sw') { const P = PDFT[src], r = P.sel && pdfRows(src).find(x => x.k === P.sel); if (!r) { toast('Pick a ' + (src === 'cw' ? 'chapter' : 'question paper') + ' first'); return null; } pages = pdfPages(src, r); title = r.name; }
  const ids = [...new Set((pages || []).flatMap(p => p.qs || []).map(q => q && q.i).filter(i => i && BYID.has(i)))];
  if (!ids.length) { toast('No questions here yet'); return null; }
  return { ids, title };
}
function pdfSource(t) {
  const src = t.dataset.src;
  if (src === 'lib') { const pages = currentPages(); if (!pages.length) { toast('No questions here yet'); return null; } return { title: pages[0].title + ' DPP', get: () => pdfBlobOf({ pages, file: pages[0].file }) }; }
  if (src === 'pyq') {
    const T = t.dataset.t, r = pdfRows(T).find(x => x.k === t.dataset.k); if (!r) { toast('Pick a paper or chapter first'); return null; }
    const pages = pdfPages(T, r).map(p => Object.assign({}, p, { key: !!PDFT[T].key, exp: !!PDFT[T].exp }));
    return { title: r.name, get: () => pdfBlobOf({ pages, file: r.file }) };
  }
  return null;
}
function exportLib(kind) {
  const pgs = currentPages();
  if (kind === 'pdf' && PERM().pdfPyq && !PERM().pdf && !pyqOnly(pgs)) { toast('PDFs of practice questions are part of Premium. PDFs of previous year questions are free.'); return; }
  if (!(kind === 'pdf' && PERM().pdfPyq && pyqOnly(pgs)) && !need(kind)) return;
  const pages = pgs; if (!pages.length) { toast('No questions here yet'); return; }
  if (pages.length === 1) { doExport(kind, Object.assign({}, pages[0], { file: pages[0].file })); return; }
  doExport(kind, { pages, file: pages[0].file });
}
/* ---------- "PYQ ChapterWise PDF" and "Shift Wise PDF" tabs ---------- */
const PDFT = { cw: { bucket: 'Main', sel: null, page: 0, v: 0, years: [], key: false }, sw: { bucket: 'Main', sel: null, page: 0, v: 0, year: 'all', key: false } };
const BUCKET_NAME = { Main: 'JEE Main', Adv: 'JEE Advanced', KCET: 'KCET', IAT: 'IAT', NDA: 'NDA', CBSE: 'CBSE Class 12', ISC: 'ISC Class 12', CUET: 'CUET-UG', JAM: 'IIT JAM', CPG: 'CUET-PG', NET: 'CSIR-NET', GATE: 'GATE' };
const chOrder = cc => { const c = CHMAP.get(cc); return c.cl * 100 + c.o; };
function pyqOf(bucket) { return BANK.qs.filter(q => q.s === 'P' && q.e === bucket); }
const cwYearOk = q => !PDFT.cw.years.length || PDFT.cw.years.includes(String(q.y));
const cwYrKey = () => PDFT.cw.years.length ? PDFT.cw.years.slice().sort().join(',') : 'all';
const cwYrSfx = () => PDFT.cw.years.length ? ' ' + PDFT.cw.years.slice().sort().join('+') : '';
const cwYrText = () => { const ys = PDFT.cw.years.map(Number).sort((a, b) => a - b); if (!ys.length) return 'all'; return ys.length <= 4 ? ys.join(' \u00b7 ') : ys.length + ' years (' + ys[0] + '\u2013' + ys[ys.length - 1] + ')'; };
function pdfRows(T) {
  const P = PDFT[T], key = 'rows|' + T + '|' + P.bucket + (T === 'cw' ? '|' + cwYrKey() : '');
  if (BK[key]) return BK[key];
  const qs = pyqOf(P.bucket).filter(q => T !== 'cw' || cwYearOk(q)); let rows = [];
  if (T === 'cw') {
    const by = {}; qs.forEach(q => { (by[q.cc] = by[q.cc] || []).push(q); });
    rows = Object.keys(by).sort((a, b) => chOrder(a) - chOrder(b)).map(cc => ({ k: cc, name: CHMAP.get(cc).n, qs: by[cc], file: CHMAP.get(cc).n + ' ' + BUCKET_NAME[P.bucket] + ' PYQs' + (T === 'cw' ? cwYrSfx() : '') }));
  } else {
    const by = {};
    qs.forEach(q => { if (/^PYQARC/.test(q.i) || /shift not given|Year not printed/i.test(q.p || '')) return; const k = (q.y || '') + '|' + q.p; (by[k] = by[k] || []).push(q); });
    const sk = k => { const q = by[k][0], m = /^(?:J[MA]|IIT)(\d{4})(\d{2})(\d{2})(\d)/.exec(q.i) || /^(?:KCET|IAT|NDA)(\d{4})(\d{2})(\d{2})()/.exec(q.i); return m ? m[1] + m[2] + m[3] + m[4] : String(q.y || '') + '0000' + (/(\d)\s*$/.exec(q.p) || [0, 0])[1]; };
    rows = Object.keys(by).sort((a, b) => sk(b).localeCompare(sk(a))).map(k => {
      const q = by[k][0], name = P.bucket === 'Adv' && q.y >= 2013 ? q.y + ' \u00b7 ' + q.p : q.p.replace(/\s+(Shift|Screening|Mains|Paper)/, ' \u00b7 $1');
      return { k, name, qs: by[k], file: BUCKET_NAME[P.bucket] + ' ' + name + ' PYQs' };
    });
  }
  return (BK[key] = rows);
}
/* one page set per row; chapter wise = topic wise inside the chapter, shift wise = the paper's own order */
function pdfPages(T, r) {
  const key = 'pg|' + T + '|' + PDFT[T].bucket + '|' + (T === 'cw' ? cwYrKey() + '|' : '') + r.k; if (BK[key]) return BK[key];
  const bucket = PDFT[T].bucket, sub = (T !== 'cw' && bucket === 'Adv' && r.qs[0] && r.qs[0].y && r.qs[0].y < 2013 ? 'IIT-JEE' : BUCKET_NAME[bucket]) + (T === 'cw' ? ' \u00b7 all topics' : '');
  let flat = [];
  if (T === 'cw') {
    const c = PYQT[r.k], topics = c ? c.topics.map(t => ({ label: t.code || ('Topic ' + t.no), name: t.name, qs: t.qs.filter(q => q.e === bucket && cwYearOk(q)) })).concat([{ label: 'Other', name: 'Other topics', qs: c.other.filter(q => q.e === bucket && cwYearOk(q)) }]) : [{ label: '', name: 'All topics', qs: r.qs }];
    topics.forEach(t => t.qs.forEach((q, i) => flat.push(Object.assign({}, q, { _pf: 1, _t: (t.label ? t.label + ' \u00b7 ' : '') + t.name, head: i === 0 ? (t.label ? t.label + ' \u00b7 ' : '') + t.name : '' }))));
    flat = sheetQs(flat);   /* bold A / R, big brackets, PARA rule: as in a paper, without the paper's numbers and sections */
  } else {
    /* a real paper keeps its own order, numbering and sections (owner's rule): section, then the question number, else the order it came in */
    const pos = new Map(r.qs.map((q, k) => [q, k])), secN = q => String(q.sec || '');
    /* the same paper rules as every other export (paperQs): section headings with their marking notes, PARA once in a box, own numbers, OR choices */
    paperQs(r.qs.slice().sort((a, b) => secN(a).localeCompare(secN(b), undefined, { numeric: true }) || (a.qn && b.qn ? a.qn - b.qn : 0) || pos.get(a) - pos.get(b))).forEach(c => flat.push(Object.assign(c, { _pf: 1, _lvOnly: 1, _t: '' }))); /* question paper: no chapter names, like a real paper */
  }
  const pages = packPages(flat, (g, i, n) => ({ title: r.name, sub, pyq: true, pg: n > 1 ? (i + 1) + ' of ' + n : '1' }));
  if (T === 'cw') pages.forEach(pg => { if (pg.qs.length && !pg.qs[0].head) pg.qs = [Object.assign({}, pg.qs[0], { head: pg.qs[0]._t + ' (continued)' })].concat(pg.qs.slice(1)); });
  return (BK[key] = pages);
}
/* ---------- chapter PowerPoint (PYQ ChapterWise PDF tab) ---------- */
let PYQMETA = null;
function pyqMeta() { return PYQMETA || (PYQMETA = qbJson('pyq').then(list => { const m = {}; list.forEach(x => { m[x.id] = x; }); return m; }).catch(() => ({}))); }
async function cwPptxData(r) {
  const P = PDFT.cw, bucket = P.bucket, cc = r.k, c = CHMAP.get(cc), pc = PYQT[cc];
  const years = {}; pyqOf(bucket).filter(q => q.cc === cc && q.y).forEach(q => { years[q.y] = (years[q.y] || 0) + 1; });
  const inScope = q => q.e === bucket && cwYearOk(q);
  const flat = pc ? [].concat(...pc.topics.map(t => t.qs.filter(inScope).map(q => Object.assign(noParaWord(sheetQ(q)), { _t: t.name, _lab: pyqLabel(q) }))), pc.other.filter(inScope).map(q => Object.assign(noParaWord(sheetQ(q)), { _t: 'Other topics', _lab: pyqLabel(q) }))) : r.qs.map(q => Object.assign(noParaWord(sheetQ(q)), { _t: r.name, _lab: pyqLabel(q) }));   /* as the Question Bank PPT (paperQs with noPara): one question per slide keeps its own para */
  const topics = pc ? pc.topics.map(t => ({ name: t.name, n: t.qs.filter(inScope).length })).concat(pc.other.filter(inScope).length ? [{ name: 'Other topics', n: pc.other.filter(inScope).length }] : []) : [];
  const figs = {}; for (const q of flat) if (hasFig(q.f) && !figs[q.i]) { try { figs[q.i] = await figPng(q.f); } catch (e) { /* skip the picture */ } }
  let logo = null; try { const rs = await fetch('img/ankit-logo-dark.png?v=922'); if (rs.ok) { const bl = await rs.blob(), bm = await createImageBitmap(bl), dataUrl = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(bl); }); logo = { dataUrl, w: bm.width, h: bm.height }; } } catch (e) { /* no logo file: skip */ }
  return { logo, chapter: c.n, cl: c.cl, cc, bucket, bucketName: BUCKET_NAME[bucket], bucketLabel: bucket, year: cwYrText(), count: flat.length, years, topics, qs: flat, figs, meta: await pyqMeta() };
}
async function exportCwPptx(r) {
  if (!need('pptx')) return;
  if (!downloads) { toast('Downloads are not available in this view'); return; }
  const btns = document.querySelectorAll('[data-act="pdfdl"]'); btns.forEach(b => { b.disabled = true; });
  toast('Preparing PowerPoint…');
  try {
    const d = await cwPptxData(r); if (PDFT.cw.exp) d.expl = await explForQs(d.qs);
    await Promise.all([officeCode(), loadScript(CDN.zip), loadScript(CDN.pptx)]);
    const blob = await window.OfficeDoc.buildCwPptx(window.PptxGenJS, window.JSZip, Object.assign(d, { bucket: d.bucketLabel }), { CHMAP, figs: d.figs });
    const file = r.file + '.pptx';
    await downloads.save({ filename: file, data: blob }); toast('Saved ' + file);
  } catch (e) {
    if (e && e.code === 'declined') toast('Download cancelled');
    else toast('PowerPoint export failed: ' + (e && e.message ? e.message : 'try again'));
  } finally { btns.forEach(b => { b.disabled = false; }); }
}
/* ---------- one source of truth: the question list for DPPs, PYQs and tests is built from the SAME files as the Question Bank (qb/data/pyq.json + nonpyq.json). bank-meta.json only holds the chapter list and syllabus. ---------- */
const QBJ = {};
function qbJson(n) {
  if (!QBJ[n]) {
    const pre = window.__qbPre && window.__qbPre.data && window.__qbPre.data[n];
    const pm = window.AvantiAuth && window.AvantiAuth.perm, paid = !!(pm && (pm.premium || pm.staff || pm.isAdmin));
    if (n === 'nonpyq' && !paid) return (QBJ[n] = Promise.resolve([]));   /* practice questions are Premium: a Free account never asks for them */
    const direct = () => fetch('qb/data/' + n + '.json').then(r => { if (!r.ok) throw new Error(n); return r.json(); });
    QBJ[n] = (pre ? Promise.resolve(pre).catch(direct) : direct()).catch(e => { delete QBJ[n]; throw e; });
  }
  return QBJ[n];
}
const QB_EXAM = { 'JEE Main': 'Main', 'AIEEE': 'Main', 'JEE Advanced': 'Adv', 'IIT': 'Adv', 'KCET': 'KCET', 'IAT': 'IAT', 'NDA': 'NDA', 'CBSE': 'CBSE', 'CBSE 12': 'CBSE', 'ISC': 'ISC', 'CUET-UG': 'CUET', 'CUET UG': 'CUET', 'CUET': 'CUET', 'IIT JAM': 'JAM', 'JAM': 'JAM', 'CUET-PG': 'CPG', 'CSIR-NET': 'NET', 'GATE': 'GATE' };   /* same list as split_content.py and dash.js */
function qbCompact(r, withKcet) {
  const e = QB_EXAM[r.exam]; if (!e) return null;
  const P = r.source === 'PYQ';
  let o = r.options || []; if (typeof o === 'string') { try { o = JSON.parse(o); } catch (x) { o = []; } }
  const q = { i: String(r.id), s: P ? 'P' : 'N', e, y: P && r.year != null && r.year !== '' ? Number(r.year) : null, p: r.paper, t: r.type, cc: r.chapter_code, tc: String(r.topic_code || '').replace(/^J(?:M|EE)-/, ''), tp: r.topic || '', d: r.difficulty, q: r.question || '', o, a: r.answer == null ? '' : String(r.answer) }; if (r.written) q.w = r.written;
  if (!P) { q.pb = r.publisher || 'Practice'; q.sec = r.section || ''; if (r.pyq) q.pq = r.pyq_ref || ''; }
  else { if (r.section) q.sec = r.section; if (/^\d{1,3}$/.test(String(r.qno == null ? '' : r.qno).trim())) q.qn = +String(r.qno).trim(); }   /* a paper's own order */
  if (r.oos) q.oo = 1;
  if (r.figure && r.figure.svg) q.f = r.figure;
  return q;
}
/* pictures are in qb/data/figures.json (not inside pyq.json / nonpyq.json); loaded once, shared with the Question Bank */
let figP = null;
window.__getFigs = function () {   /* PYQ figures, plus practice figures (figures-np.json) for Premium: boot.js merges them */
  const C = window.AvantiContent;
  if (!figP) figP = (C && C.figures ? C.figures() : fetch('qb/data/figures.json').then(r => { if (!r.ok) throw new Error('figures'); return r.json(); })).catch(e => { figP = null; throw e; });
  return figP;
};
let bankP = null;
function loadBank() {
  if (window.__BANK) return Promise.resolve(window.__BANK);
  if (!bankP) bankP = (window.AvantiContent && window.AvantiContent.index ? window.AvantiContent.index().catch(() => null) : Promise.resolve()).then(() => Promise.all([fetch('bank-meta.json').then(r => { if (!r.ok) throw new Error('bank-meta'); return r.json(); }), qbJson('pyq'), qbJson('nonpyq'), window.__getFigs().catch(() => ({}))])).then(([meta, py, np, figs]) => {
    const qs = []; const today = window.AvantiContent && window.AvantiContent.today; py.concat(np).forEach(r => { if (today) today(r); if (figs && figs[r.id] && !r.figure) r.figure = figs[r.id]; const q = qbCompact(r); if (q) qs.push(q); });
    return { chapters: meta.chapters, syl: meta.syl, qs };
  }).catch(e => { bankP = null; throw e; });
  return bankP;
}
/* ---------- Question Bank tab "Export PPT": same black Avanti slides as the PYQ ChapterWise PPT, for any selection ---------- */
window.__qbCwPptx = async function (ids, explain, opt) {
  opt = opt || {};
  if (!need('pptx')) throw new Error('Your plan includes PDF downloads only');
  if (!BANK) { const bank = await loadBank(); BANK = bank; BANK.all = bank.qs.slice(); bank.qs.forEach(q => BYID.set(q.i, q)); bank.chapters.forEach(c => CHMAP.set(c.c, c)); }
  /* KCET questions are kept out of the main bank (a separate exam), so look any id that is not there up in the raw PYQ file */
  let xtra = null; if (ids.some(i => !BYID.has(i))) { xtra = new Map(); (await qbJson('pyq')).forEach(r => { if (r.exam === 'KCET' || r.exam === 'IAT' || r.exam === 'NDA') { const q = qbCompact(r, true); if (q) xtra.set(q.i, q); } }); }
  /* the same paper rules as the PDF and Word (section headings, CBSE written-answer sections without options, bold Assertion / Reason, the paper's numbers) */
  const qs0 = paperQs(ids.map(i => BYID.get(i) || (xtra && xtra.get(String(i)))), true), qs = opt && opt.topics ? topicHeads(qs0) : qs0; if (!qs.length) throw new Error('no questions found');   /* topic-wise list: the ids come already in topic order; a heading slide starts each topic */
  const ccs = [...new Set(qs.map(bookCh))].sort((a, b) => chOrder(a) - chOrder(b)), one = ccs.length === 1, c0 = CHMAP.get(ccs[0]);
  const cls = [...new Set(ccs.map(cc => CHMAP.get(cc).cl))].sort();
  const synIdx = (cc, tp) => { const s = (BANK.syl || {})[cc] || []; const k = s.findIndex(t => norm(t[1]) === norm(tp)); return k < 0 ? 999 : k; };
  const tname = q => (one ? '' : CHMAP.get(bookCh(q)).n + ' · ') + (bookTp(q) ? bookTp(q) : /^UNMAPPED/.test(q.tc || '') || !q.tp || q.tp === 'Unmapped' ? 'Other topics' : q.tp);
  const flat = qs.map(q => Object.assign({}, q, { _t: tname(q), _lab: q.s === 'P' ? pyqLabel(q) : '' }));
  const tm = new Map(); flat.forEach(q => { const k = bookCh(q) + '|' + q._t; if (!tm.has(k)) tm.set(k, { name: q._t, n: 0, o: chOrder(bookCh(q)) * 1000 + (bookTp(q) ? synPos(q) : synIdx(q.cc, q.tp)) }); tm.get(k).n++; });
  const topics = [...tm.values()].sort((a, b) => a.o - b.o).map(t => ({ name: t.name, n: t.n }));
  const years = {}; qs.filter(q => q.s === 'P' && q.y).forEach(q => { years[q.y] = (years[q.y] || 0) + 1; });
  const nP = qs.filter(q => q.s === 'P').length, nN = qs.length - nP, ex = [...new Set(qs.filter(q => q.s === 'P').map(q => q.e))];
  const kindLabel = nN && nP ? 'PYQs + practice' : nN ? 'Practice questions' : ex.length === 1 ? (qs.every(q => q.y && q.y < 2013) && { Main: 'AIEEE', Adv: 'IIT-JEE' }[ex[0]] || BUCKET_NAME[ex[0]] || ex[0]) + ' PYQs' : 'JEE Main + Advanced PYQs';
  const figs = {}; for (const q of flat) if (hasFig(q.f) && !figs[q.i]) { try { figs[q.i] = await figPng(q.f); } catch (e) { /* skip the picture */ } }
  let logo = null; try { const rs = await fetch('img/ankit-logo-dark.png?v=922'); if (rs.ok) { const bl = await rs.blob(), bm = await createImageBitmap(bl), dataUrl = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(bl); }); logo = { dataUrl, w: bm.width, h: bm.height }; } } catch (e) { /* no logo file: skip */ }
  const yl = Object.keys(years).map(Number).sort((a, b) => a - b);
  let examLogo = null; const exl = examLogoOf(qs); if (exl) { try { examLogo = await imgData(exl); } catch (e) { /* no exam logo: skip */ } }
  const d = { logo, examLogo, chapter: opt.paper && opt.title ? opt.title : one ? c0.n : opt.title || 'Selected Questions', cl: cls[0], cc: one ? ccs[0] : '', clLabel: 'CLASS ' + cls.join(' & '), chLabel: one ? 'CHAPTER ' + ccs[0].split(/[MNI]/)[1] : ccs.length + ' CHAPTERS',
    bucket: ex.length === 1 ? ex[0] : 'Main', bucketName: kindLabel, kindLabel, perQ: true, noFront: true, noTopic: true, year: yl.length ? (yl.length === 1 ? String(yl[0]) : 'all') : '\u2014', count: flat.length, years, topics, qs: flat, figs, meta: await pyqMeta() };
  await Promise.all([officeCode(), loadScript(CDN.zip), loadScript(CDN.pptx)]);
  if (explain) d.expl = await explForQs(qs);
  return window.OfficeDoc.buildCwPptx(window.PptxGenJS, window.JSZip, d, { CHMAP, figs });
};
function markPdfRows(T) { document.querySelectorAll('#' + T + 'List .pdfrow').forEach(e => e.setAttribute('aria-current', String(e.dataset.k === PDFT[T].sel))); }
const keySwitch = (id, act, extra) => h('label', { class: 'pick1 tgl tgl-hl' }, h('input', Object.assign({ type: 'checkbox', role: 'switch', id, 'data-act': act }, extra || {})), h('span', { class: 'tgl-track', 'aria-hidden': 'true' }), h('span', { text: 'Answer Key' }));
const expSwitch = (id, act, extra) => h('label', { class: 'pick1 tgl tgl-hl' }, h('input', Object.assign({ type: 'checkbox', role: 'switch', id, 'data-act': act }, extra || {})), h('span', { class: 'tgl-track', 'aria-hidden': 'true' }), h('span', { text: 'Explanation' }));
function renderPdfTab(T) {
  const view = $('#view' + (T === 'cw' ? 'Cw' : 'Sw')), P = PDFT[T]; if (!view || !BANK) return;
  if (!$('#' + T + 'List')) {
    view.textContent = '';
    view.append(
      h('div', { class: 'rail' }, h('div', { class: 'card' },
        h('div', { class: 'tglrow' }, keySwitch(T + 'Key', 'pdfkey', { 'data-t': T }), expSwitch(T + 'Expl', 'pdfexp', { 'data-t': T })),
        h('div', { class: 'pyqkind', role: 'group', 'aria-label': 'PYQs' }, [['sw', 'Question Paper', 'A whole shift paper'], ['cw', 'Chapterwise', 'Every chapter, all topics']].map(([k, t, d]) =>
          h('button', { type: 'button', class: 'pyqk', 'aria-pressed': String(T === k), onclick: () => { if (PYQSUB !== k) { PYQSUB = k; pyqShow(); } } }, h('strong', { text: t }), h('span', { text: d })))),
        /* Chapterwise PYQs: Chapter, Exam, Years. Question Paper: Exam, Year, Paper. */
        ...((a, b, c) => T === 'cw' ? [c, a, b] : [a, b, c])(
        h('div', { class: 'fld' }, h('label', { class: 'lbl', for: T + 'Ex', text: 'Exam' }), h('select', { id: T + 'Ex', onchange: e => { PDFT[T].bucket = e.target.value; PDFT[T].sel = null; PDFT[T].page = 0; renderPdfTab(T); } }, ['Main', 'Adv', 'KCET', 'IAT', 'NDA'].map(k => h('option', { value: k, text: BUCKET_NAME[k] })))),
        T === 'cw' ? h('div', { class: 'fld' }, h('span', { class: 'lbl', text: 'Years (tick one or many)' }), msel('cwYr', 'years')) : h('div', { class: 'fld' }, h('label', { class: 'lbl', for: T + 'Year', text: 'Year' }), h('select', { id: T + 'Year', onchange: e => { PDFT[T].year = e.target.value; PDFT[T].sel = null; PDFT[T].page = 0; renderPdfTab(T); } })),
        h('div', { class: 'pdflist', id: T + 'List' }, h('div', { class: 'fld' }, h('span', { class: 'lbl', text: T === 'cw' ? 'Chapter' : 'Question paper (date and shift)' }), ssel(T + 'Pick', T === 'cw' ? 'a chapter' : 'a shift')))
        ))),
      h('div', { class: 'stage' }, h('div', { class: 'statbar' }, h('div', { class: 'msg', id: T + 'Msg', 'aria-live': 'polite' }), h('div', { class: 'pgbtns', id: T + 'Pages', hidden: true }), h('div', { class: 'rowbtns', id: T + 'Exp', hidden: true }, ...[['docx', 'Word (editable)'], ['pdf', 'PDF'], ['pptx', 'PowerPoint (editable)']].map(([f, nm]) => h('button', { type: 'button', class: 'btn ibtn', 'data-act': 'pdfdl', 'data-t': T, 'data-k': '', 'data-f': f, title: 'Download ' + nm, 'aria-label': 'Download ' + nm, html: FIMG[f] })), ...['xprint', 'xshare'].map(a => { const b = a === 'xprint' ? prtBtn('pyq') : shrBtn('pyq'); b.dataset.t = T; b.dataset.k = ''; return b; }), wsRow(T)), h('button', { type: 'button', class: 'btn ibtn maxbtn', 'data-act': 'max', 'aria-pressed': 'false', title: 'Maximize', 'aria-label': 'Maximize', html: ICO.max })), h('div', { class: 'pgwrap', id: T + 'Prev' })));
    if (window.ResizeObserver) new ResizeObserver(rescale).observe($('#' + T + 'Prev'));
  }
  $('#' + T + 'Ex').value = P.bucket;
  const list = $('#' + T + 'List'); list.querySelectorAll('.hint').forEach(e => e.remove());
  let rows = pdfRows(T); const my = ++P.v;
  if (T === 'cw') {
    const all = pyqOf(P.bucket), cnt = {}; all.forEach(q => { if (q.y) cnt[q.y] = (cnt[q.y] || 0) + 1; });
    const ys = Object.keys(cnt).map(Number).sort((a, b) => b - a);
    const keep = P.years.filter(y => ys.includes(+y)); if (keep.length !== P.years.length) { P.years = keep; rows = pdfRows(T); }
    mfill('cwYr', ys.map(y => [String(y), y + ' (' + cnt[y] + ')']), P.years, v => { P.years = v; P.sel = null; P.page = 0; renderPdfTab('cw'); }, 'years', { none: 'All years' });
  }
  if (T === 'sw') {
    const ys = [...new Set(rows.map(r => r.qs[0].y))].filter(Boolean).sort((a, b) => b - a), sel = $('#swYear');
    if (P.year !== 'all' && !ys.includes(+P.year)) P.year = 'all';
    sel.textContent = ''; sel.append(h('option', { value: 'all', text: 'All years (' + rows.length + ' papers)' }));
    ys.forEach(y => sel.append(h('option', { value: String(y), text: y + ' (' + rows.filter(r => r.qs[0].y === y).length + ')' })));
    sel.value = P.year;
    if (P.year !== 'all') rows = rows.filter(r => String(r.qs[0].y) === P.year);
  }
  if (P.sel && !rows.some(r => r.k === P.sel)) P.sel = null;
  if (!rows.length) { list.append(h('p', { class: 'hint', text: 'No questions here yet.' })); }
  sfill(T + 'Pick', rows.map(r => [r.k, (T === 'cw' ? r.k + ' ' : '') + r.name + ' (' + qWord(r.qs.length) + ')']), P.sel, k => { P.sel = k; P.page = 0; const r0 = rows.find(r => r.k === k); if (r0) $('.mt', $('#' + T + 'Pick')).textContent = (T === 'cw' ? r0.k + ' ' : '') + r0.name; showPdfPrev(T); }, T === 'cw' ? 'a chapter' : 'a shift', { empty: 'No questions here yet' });
  markPdfRows(T);
  showPdfPrev(T);
}
function showPdfPrev(T) {
  const P = PDFT[T], wrap = $('#' + T + 'Prev'), msg = $('#' + T + 'Msg'), pb = $('#' + T + 'Pages'); if (!wrap) return;
  wrap.textContent = ''; pb.hidden = true; pb.textContent = '';
  const r = P.sel && pdfRows(T).find(x => x.k === P.sel), ex = $('#' + T + 'Exp'); if (ex) { ex.hidden = !r; ex.querySelectorAll('button:not(.wsbtn)').forEach(b => { b.dataset.k = r ? r.k : ''; }); }
  if (!r) { msg.className = 'msg'; msg.textContent = 'Click a row to preview it. The PDF, Word and PowerPoint buttons above the preview save it.'; return; }
  const pages = pdfPages(T, r).map(p => Object.assign({}, p, { key: !!P.key, exp: !!P.exp })), tok = P.tok = (P.tok || 0) + 1; let warn = false;
  const scalers = pages.map(() => { const sc = h('div', { class: 'pgscale' }); wrap.append(h('div', { class: 'pgbox' }, sc)); return sc; }); rescale();
  const say = (done) => { msg.className = 'msg' + (warn ? ' warn' : ''); msg.innerHTML = '<b>' + r.name + ':</b> ' + qWord(r.qs.length) + ', ' + pages.length + (pages.length === 1 ? ' page.' : ' pages' + (done ? ' (scroll to see all).' : ', loading\u2026')); };
  say(pages.length === 1);
  let i = 0;
  const step = () => { if (P.tok !== tok) return; const end = Math.min(i + 3, pages.length); for (; i < end; i++) { const L = layoutSheet(pages[i], scalers[i]); if (L.overflow) warn = true; } rescale(); say(i >= pages.length); if (i < pages.length) setTimeout(step, 0); else addKeyPages(wrap, pages); };
  step();
}
/* ---------- Handouts tab: compact PDF list ---------- */
let HO = null;
/* In-page handout viewer (PDF.js draws the pages; no download or print button). Handouts are for Premium members: the
   server sends the PDF only to Premium (and Avanti / Staff) accounts. */
let PDFJS_P = null;
function loadPdfJs() {
  if (!PDFJS_P) PDFJS_P = loadScript('vendor/pdfjs-3.11.174.min.js').then(() => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs-3.11.174.worker.min.js'; return window.pdfjsLib; }).catch(e => { PDFJS_P = null; throw e; });
  return PDFJS_P;
}
/* While a handout is docked on the left, the dashboard only has the right part of the screen. Media queries look at the whole window, so
   re-evaluate every width-only @media rule against the narrower width: the dashboard then takes its phone/tablet layout there. */
const MQ_ORIG = new Map();
function mqEmulate(width) {
  const re = /\(\s*(min|max)-width\s*:\s*([\d.]+)px\s*\)/g;
  const walk = list => { for (const r of list) {
    if (r.type === 4 && r.media) {
      let orig = MQ_ORIG.get(r); if (orig === undefined) { orig = r.media.mediaText; MQ_ORIG.set(r, orig); }
      if (width == null) { if (r.media.mediaText !== orig) r.media.mediaText = orig; }
      else {
        const rest = orig.replace(re, '').replace(/\b(only|screen|all|and)\b/g, '').trim();
        if (!rest) { let ok = true, any = false, mm; re.lastIndex = 0; while ((mm = re.exec(orig))) { any = true; const v = parseFloat(mm[2]); if (mm[1] === 'min' ? width < v : width > v) ok = false; }
          if (any) { const t = ok ? 'all' : 'not all'; if (r.media.mediaText !== t) r.media.mediaText = t; } }
      }
      try { walk(r.cssRules); } catch (e) { /* skip */ }
    } else if (r.type === 12 || r.type === 1 && false) { try { walk(r.cssRules); } catch (e) { /* skip */ } }
  } };
  for (const sh of Array.from(document.styleSheets)) { try { walk(sh.cssRules); } catch (e) { /* other site's sheet */ } }
  if (width == null) MQ_ORIG.clear();
}
let HV_CLOSE = null;
async function viewHandout(x, url) {
  if (HV_CLOSE) HV_CLOSE();   /* a second View replaces the handout that is already open */
  /* Wide landscape screens (PC, tablet landscape): the handout docks on the left and the dashboard stays usable on the right. */
  const mql = window.matchMedia ? window.matchMedia('(min-width: 900px) and (orientation: landscape)') : null;
  const root = document.documentElement;
  let frac = 0.5; try { const v = parseFloat(localStorage.getItem('hv-split')); if (v >= 0.25 && v <= 0.75) frac = v; } catch (e) { /* default 50/50 */ }
  const setFrac = f => { frac = Math.min(0.75, Math.max(0.25, f)); root.style.setProperty('--hv-w', (frac * 100).toFixed(2) + 'vw'); div.setAttribute('aria-valuenow', String(Math.round(frac * 100))); mqSync(); };
  let mqT = 0; const mqSync = () => { cancelAnimationFrame(mqT); mqT = requestAnimationFrame(() => mqEmulate(root.classList.contains('hv-split-on') ? Math.round(window.innerWidth * (1 - frac)) : null)); };
  const redraw = () => { if (rerender && doc) rerender(); };
  const applyMode = () => {
    const sp = !!(mql && mql.matches);
    m.classList.toggle('hv-split', sp); div.hidden = !sp; root.classList.toggle('hv-split-on', sp); document.body.classList.toggle('hv-on', !sp);
    m.setAttribute('aria-modal', sp ? 'false' : 'true');
    if (sp) setFrac(frac); else { root.style.removeProperty('--hv-w'); mqSync(); }
    redraw();
  };
  const close = () => { if (HV_CLOSE === close) HV_CLOSE = null; m.remove(); div.remove(); document.removeEventListener('keydown', onKey); document.removeEventListener('fullscreenchange', onFs); if (document.fullscreenElement === m) document.exitFullscreen().catch(() => {}); window.removeEventListener('resize', mqSync); if (mql && mql.removeEventListener) mql.removeEventListener('change', applyMode); document.body.classList.remove('hv-on'); root.classList.remove('hv-split-on'); root.style.removeProperty('--hv-w'); mqEmulate(null); if (io) io.disconnect(); };
  const onKey = e => { if (e.key === 'Escape' && !document.fullscreenElement) close(); };
  const pages = h('div', { class: 'hv-pages' }, h('p', { class: 'hv-msg', text: 'Loading the handout\u2026' }));
  const IC = d => '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const tb = (cls, label, icon, fn) => h('button', { type: 'button', class: 'hv-t ' + cls, title: label, 'aria-label': label, html: IC(icon), onclick: fn });
  let zoom = 1, ratio = 1.414, doc = null, pdfBlob = null, cur = 1, inv = false; try { inv = localStorage.getItem('hv-inv') === '1'; } catch (e) { /* default */ }
  const FS_IN = '<path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10"/>', FS_OUT = '<path d="M6 2.5V6H2.5M13.5 6H10V2.5M10 13.5V10h3.5M2.5 10H6v3.5"/>';
  const toggleFs = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else m.requestFullscreen().catch(() => toast('Full screen is not available here')); };
  const onFs = () => { const b = tools.querySelector('.hv-fs'), on = document.fullscreenElement === m; if (b) { b.innerHTML = IC(on ? FS_OUT : FS_IN); b.title = b.ariaLabel = on ? 'Exit full screen' : 'Full screen'; } if (rerender && doc) setTimeout(rerender, 120); };
  const zl = h('button', { type: 'button', class: 'hv-t hv-zl', title: 'Fit to width', 'aria-label': 'Zoom 100 percent, press to fit width', text: '100%', onclick: () => setZoom(1) });
  const pin = h('input', { type: 'text', class: 'hv-pin', value: '1', 'aria-label': 'Go to page number', title: 'Go to page', inputmode: 'numeric', maxlength: '3', autocomplete: 'off' });
  const pof = h('span', { class: 'hv-pof', text: '/ \u2013' });
  const tools = h('div', { class: 'hv-tools', role: 'toolbar', 'aria-label': 'Handout tools' },
    tb('hv-zo', 'Zoom out', '<path d="M3 8h10"/>', () => setZoom(zoom - 0.25)), zl, tb('hv-zi', 'Zoom in', '<path d="M3 8h10M8 3v10"/>', () => setZoom(zoom + 0.25)),
    h('span', { class: 'hv-sep' }),
    tb('hv-inv', 'Invert colours (dark pages)', '<circle cx="8" cy="8" r="5.5"/><path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor"/>', () => setInv(!inv)),
    h('span', { class: 'hv-sep' }),
    tb('hv-pv', 'Previous page', '<path d="M4 10l4-4 4 4"/>', () => goPage(cur - 1)), pin, pof, tb('hv-nx', 'Next page', '<path d="M4 6l4 4 4-4"/>', () => goPage(cur + 1)),
    h('span', { class: 'hv-sep' }),
    tb('hv-fit', 'Fit whole page to screen', '<rect x="4.5" y="3.5" width="7" height="9" rx="1"/><path d="M8 .8v1.2M8 14v1.2"/>', () => fitPage()),
    document.fullscreenEnabled ? tb('hv-fs', 'Full screen', FS_IN, () => toggleFs()) : null,
    tb('hv-dl', 'Download PDF', '<path d="M8 2v8m0 0L4.8 6.8M8 10l3.2-3.2M3 13h10"/>', () => saveFile()),
    navigator.share ? tb('hv-sh', 'Share PDF', '<circle cx="12" cy="3.5" r="1.8"/><circle cx="4" cy="8" r="1.8"/><circle cx="12" cy="12.5" r="1.8"/><path d="M5.6 7.1l4.8-2.7M5.6 8.9l4.8 2.7"/>', () => shareFile()) : null);
  const m = h('div', { class: 'hv', role: 'dialog', 'aria-modal': 'true', 'aria-label': x.title },
    h('div', { class: 'hv-bar' }, h('span', { class: 'hv-code', text: x.code }), h('strong', { class: 'hv-title', text: x.title }), tools,
      h('button', { type: 'button', class: 'hv-x', 'aria-label': 'Close viewer', html: '&times;', onclick: () => close() })), pages);
  const div = h('div', { class: 'hv-div', role: 'separator', 'aria-orientation': 'vertical', 'aria-label': 'Resize handout and dashboard', 'aria-valuemin': '25', 'aria-valuemax': '75', 'aria-valuenow': '50', tabindex: '0', hidden: true, title: 'Drag to resize' });
  div.addEventListener('pointerdown', e => {
    e.preventDefault(); div.setPointerCapture(e.pointerId); root.classList.add('hv-drag');
    const mv = ev => setFrac(ev.clientX / window.innerWidth);
    const up = () => { div.removeEventListener('pointermove', mv); div.removeEventListener('pointerup', up); div.removeEventListener('pointercancel', up); root.classList.remove('hv-drag'); try { localStorage.setItem('hv-split', String(frac)); } catch (er) { /* optional */ } redraw(); };
    div.addEventListener('pointermove', mv); div.addEventListener('pointerup', up); div.addEventListener('pointercancel', up);
  });
  div.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setFrac(frac + (e.key === 'ArrowRight' ? 0.02 : -0.02)); try { localStorage.setItem('hv-split', String(frac)); } catch (er) { /* optional */ } redraw(); } });
  div.addEventListener('dblclick', () => { setFrac(0.5); redraw(); });
  let io = null, rerender = null; const holders = []; HV_CLOSE = close;
  root.append(m, div); document.addEventListener('keydown', onKey); document.addEventListener('fullscreenchange', onFs); if (mql && mql.addEventListener) mql.addEventListener('change', applyMode); applyMode(); window.addEventListener('resize', mqSync); setTimeout(mqSync, 1200); m.querySelector('.hv-x').focus();
  const baseW = () => Math.max(200, Math.min(pages.clientWidth - 24, 1000));
  const layout = () => { const w = Math.round(baseW() * zoom); holders.forEach(d => { d.style.width = w + 'px'; d.style.height = Math.round(w * ratio) + 'px'; }); zl.textContent = Math.round(zoom * 100) + '%'; };
  const draw = async (n, holder) => {
    if (!doc || holder.dataset.done) return; holder.dataset.done = '1';
    const pg = await doc.getPage(n), w = holder.clientWidth || baseW(), v0 = pg.getViewport({ scale: 1 }), dpr = Math.min(window.devicePixelRatio || 1, 2);
    let sc = (w / v0.width) * dpr; if (v0.width * sc > 3200) sc = 3200 / v0.width;
    const vp = pg.getViewport({ scale: sc });
    const c = h('canvas', { class: 'hv-page', width: Math.floor(vp.width), height: Math.floor(vp.height), 'aria-label': 'Page ' + n });
    await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    holder.textContent = ''; holder.style.height = Math.round(holder.clientWidth * ratio) + 'px'; holder.append(c);
  };
  rerender = () => { layout(); if (!io) return; holders.forEach(d => { d.dataset.done = ''; io.unobserve(d); io.observe(d); }); };
  const setZoom = z => {
    const nz = Math.min(3, Math.max(0.25, setZoom.exact ? z : Math.round(z * 4) / 4)); setZoom.exact = false; if (nz === zoom && z !== 1) return;
    const r = pages.scrollHeight ? pages.scrollTop / pages.scrollHeight : 0; zoom = nz; layout();
    pages.scrollTop = r * pages.scrollHeight; clearTimeout(setZoom.t); setZoom.t = setTimeout(rerender, 160);
  };
  const fitPage = () => { if (!doc) return; setZoom.exact = true; setZoom(Math.min(1, Math.max(0.25, (pages.clientHeight - 24) / (baseW() * ratio)))); setTimeout(() => goPage(cur), 200); };
  const setInv = v => { inv = v; pages.classList.toggle('hv-inv', inv); tools.querySelector('.hv-inv').setAttribute('aria-pressed', String(inv)); try { localStorage.setItem('hv-inv', inv ? '1' : '0'); } catch (e) { /* optional */ } };
  const goPage = n => { if (!doc) return; n = Math.min(doc.numPages, Math.max(1, Math.round(n) || 1)); const d = holders[n - 1]; if (!d) return; pages.scrollTop += d.getBoundingClientRect().top - pages.getBoundingClientRect().top - 10; cur = n; pin.value = String(n); };
  const track = () => { if (!doc) return; const top = pages.getBoundingClientRect().top + pages.clientHeight * 0.3; let k = 1; for (let i = 0; i < holders.length; i++) { if (holders[i].getBoundingClientRect().bottom > top) { k = i + 1; break; } k = i + 1; } cur = k; if (document.activeElement !== pin) pin.value = String(k); };
  const fileName = x.file || (x.code + '.pdf');
  const saveFile = async () => { if (!pdfBlob) return; try { await downloads.save({ filename: fileName, data: pdfBlob }); toast('Saved ' + fileName); } catch (er) { toast(er && er.code === 'declined' ? 'Download cancelled' : 'Could not download'); } };
  const shareFile = async () => { if (!pdfBlob) return; try { const f = new File([pdfBlob], fileName, { type: 'application/pdf' }); if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: x.title }); else { await saveFile(); } } catch (er) { if (!er || er.name !== 'AbortError') toast('Could not share'); } };
  pin.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); goPage(+pin.value); } e.stopPropagation(); });
  pin.addEventListener('input', () => { pin.value = pin.value.replace(/\D/g, ''); });
  pin.addEventListener('focus', () => pin.select());
  pin.addEventListener('change', () => goPage(+pin.value));
  pages.addEventListener('scroll', () => { cancelAnimationFrame(track.t); track.t = requestAnimationFrame(track); }, { passive: true });
  pages.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); setZoom(zoom + (e.deltaY < 0 ? 0.25 : -0.25)); } }, { passive: false });
  setInv(inv);
  try {
    const lib = await loadPdfJs();
    const res = await fetch(url);
    if (!res.ok) throw new Error((res.status === 400 || res.status === 403) && !['11M1', '12M13'].includes(x.code) ? 'premium' : 'net');   /* the first handout of each class is free: if the server refuses it, that is a fault, not a Premium wall */
    const buf = await res.arrayBuffer(); pdfBlob = new Blob([buf], { type: 'application/pdf' });
    doc = await lib.getDocument({ data: new Uint8Array(buf.slice(0)), isEvalSupported: false }).promise;
    pof.textContent = '/ ' + doc.numPages;
    pages.textContent = '';
    const first = await doc.getPage(1), v1 = first.getViewport({ scale: 1 }); ratio = v1.height / v1.width;
    holders.length = 0;
    for (let n = 1; n <= doc.numPages; n++) { const d = h('div', { class: 'hv-slot', 'data-n': n }); holders.push(d); pages.append(d); }
    layout();
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) draw(+e.target.dataset.n, e.target).catch(() => {}); }), { root: pages, rootMargin: '600px 0px' });
    holders.forEach(d => io.observe(d));
  } catch (e) { pages.textContent = ''; pages.append(h('p', { class: 'hv-msg', text: e && e.message === 'premium' ? 'Handouts are part of the Premium membership.' : 'The handout could not be opened. Check your internet connection and try again.' })); tools.querySelectorAll('button,input').forEach(b => { b.disabled = true; }); }
}
async function renderHandouts() {
  const view = $('#viewHo'); if (!view) return;
  if (!HO) { try { const r = await fetch('handouts/index.json'); const j = r.ok ? await r.json() : []; HO = Array.isArray(j) ? j : []; } catch (e) { HO = null; } }
  view.textContent = '';
  if (!document.getElementById('hp-css')) {
    const st = document.createElement('style'); st.id = 'hp-css';
    st.textContent = '#viewHo.hoview{max-width:1080px;gap:16px;padding-block:4px 20px}'
      + '.hp-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 16px;padding-bottom:10px;border-bottom:1px solid var(--rule)}'
      + '.hp-head h1{margin:0;font-size:22px;line-height:1.2;letter-spacing:-.01em;color:var(--ink)}'
      + '.hp-head p{margin:0;font-size:13px;color:var(--muted)}'
      + '.hp-sec{display:flex;flex-direction:column;gap:8px;min-width:0}'
      + '.hp-sech{margin:6px 0 0;font-size:11.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--muted)}'
      + '.hp-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:10px}'
      + '.hp-card{--ac:#0a86c2;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:6px 14px;min-width:0;background:var(--panel);border:1px solid var(--rule);border-left:4px solid var(--ac);border-radius:10px;padding:11px 14px;transition:box-shadow .12s,border-color .12s}'
      + '.hp-card:hover{box-shadow:0 3px 12px color-mix(in srgb,var(--ac) 18%,transparent)}'
      + '.hp-code{font:700 12px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.04em;color:var(--ac);background:color-mix(in srgb,var(--ac) 12%,transparent);border-radius:6px;padding:6px 8px;white-space:nowrap}'
      + '.hp-main{min-width:0}'
      + '.hp-title{margin:0;font-size:15px;line-height:1.3;font-weight:650;color:var(--ink);overflow-wrap:anywhere}'
      + '.hp-meta{margin:2px 0 0;font-size:12px;color:var(--muted)}'
      + '.hp-act{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}'
      + '.hp-btn{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:5px 11px;border-radius:8px;border:1px solid var(--ac);background:var(--ac);color:#fff;font:600 12.5px Figtree,system-ui,sans-serif;cursor:pointer;white-space:nowrap}'
      + '.hp-btn:hover{filter:brightness(1.08)}.hp-btn:focus-visible{outline:3px solid color-mix(in srgb,var(--ac) 40%,transparent);outline-offset:2px}'
      + '.hp-btn.bw{background:transparent;color:var(--ink);border-color:var(--rule)}.hp-btn.bw:hover{background:var(--ink);color:var(--bg);filter:none}'
      + '.hp-btn svg{width:16px;height:16px;flex:none}.hp-btn{padding:5px 10px;min-width:38px;justify-content:center;gap:4px;text-decoration:none}'
      + '@media(max-width:480px){.hp-list{grid-template-columns:1fr}.hp-card{grid-template-columns:auto 1fr}.hp-act{grid-column:1 / -1;justify-content:flex-start}}';
    document.head.append(st);
  }
  const FREE_HO = new Set(['11M1', '12M13']);   /* the first Class 11 and the first Class 12 handout: free to view (downloading stays Premium) */
  const list = (HO || []).filter(Boolean);
  if (!list.length) { view.append(h('p', { class: 'hint', text: 'No handouts yet.' })); return; }
  const base = x => x.file.replace(/\.pdf$/, '');
  const path = (x, bw) => 'handouts/' + (bw ? x.dir + '/bw/' + base(x) + '_BW.pdf' : x.file);
  const dl = async (x, bw) => {
    const name = base(x) + (bw ? '_BW' : '') + '.pdf';
    if (!downloads) { toast('Downloads are not available in this view'); return; }
    try { toast('Preparing ' + name + '…'); const r = await fetch(path(x, bw)); if (!r.ok) { toast(r.status === 400 || r.status === 403 ? 'Handouts are part of the Premium membership.' : 'Could not download. Try again.'); return; } await downloads.save({ filename: name, data: await r.blob() }); toast('Saved ' + name); }
    catch (er) { if (er && er.code === 'declined') toast('Download cancelled'); else toast('Could not download'); }
  };
  const ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v8m0 0L4.8 6.8M8 10l3.2-3.2M3 13h10"/></svg>';
  const btn = (x, bw) => h('button', { type: 'button', class: 'hp-btn' + (bw ? ' bw' : ''), title: bw ? 'Download PDF (black and white, for printing)' : 'Download PDF', 'aria-label': 'Download ' + x.title + (bw ? ' PDF, black and white' : ' PDF'), html: bw ? ICON + BWI : ICON, onclick: () => dl(x, bw) });
  const BWI = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor"/></svg>';
  const LOCK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>';
  const ACC = ['#e0197a', '#0a86c2', '#16a06a', '#d98200', '#7a3fd1', '#e8590c', '#5a9a00'];
  const EYE = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/></svg>';
  const viewBtn = x => h('button', { type: 'button', class: 'hp-btn hp-view', title: 'Open in the viewer', 'aria-label': 'View ' + x.title, html: EYE, onclick: () => viewHandout(x, path(x, false)) });
  const card = (x, k) => h('article', { class: 'hp-card', style: '--ac:' + ACC[k % ACC.length] },
    h('span', { class: 'hp-code', text: x.code }),
    h('div', { class: 'hp-main' }, h('h3', { class: 'hp-title', text: x.title }), h('p', { class: 'hp-meta', text: [x.pages ? x.pages + ' pages' : '', x.orient || 'A4'].filter(Boolean).join(' · ') })),
    h('div', { class: 'hp-act' }, G('pdf') ? [viewBtn(x), btn(x, false), x.nobw ? null : btn(x, true)] : FREE_HO.has(x.code) ? [viewBtn(x)] : h('a', { class: 'hp-btn hp-view', href: '#/membership', title: 'Handouts are part of Premium', 'aria-label': 'Handouts are part of Premium. Open Membership', html: LOCK })));
  const secs = [['11', 'Class 11'], ['12', 'Class 12']].map(([c, t]) => { const L = list.filter(x => x.code.startsWith(c)); return L.length ? h('section', { class: 'hp-sec' }, h('h2', { class: 'hp-sech', text: t }), h('div', { class: 'hp-list' }, L.map((x, k) => card(x, k)))) : null; }).filter(Boolean);
  view.append(h('div', { class: 'hp-head' }, h('h1', { text: 'Handouts' }), h('p', { text: G('pdf') ? 'Handwritten revision notes · view or download as PDF' : 'Handwritten revision notes · the first handout of Class 11 and of Class 12 is free to view; the rest are part of the Premium membership' })), ...secs);
}


/* ---------- DPPs: seven blocks (v973) ----------
   Blocks 1-6 are sheet libraries (BB Ex, Ln DY, Ln Ex, Cg ill, Cg Ex, Cg DPPs): pick a chapter and a sheet and download it as a PDF.
   Block 7, Mixed Practice, is the existing DPP builder. The six libraries are part of Premium; Free accounts see them locked. */
let DPPMIX = false, DPP_IDX = null;
const DPP_BOOKS = [
  { k: 'BB Ex', sub: 'Exercise sheets, chapter by chapter', tone: '#2563eb' }, { k: 'Ln DY', sub: 'Do Yourself sheets after every class', tone: '#059669' },
  { k: 'Ln Ex', sub: 'Exercise sheets, level by level', tone: '#7c3aed' }, { k: 'Cg ill', sub: 'Worked illustrations', tone: '#b45309' },
  { k: 'Cg Ex', sub: 'Exercise sheets', tone: '#db2777' }, { k: 'Cg Concept App Ex', sub: 'Concept application exercises', tone: '#65a30d' }, { k: 'Cg DPPs', sub: 'Daily practice problems', tone: '#0891b2' }];
function sheetOf(q) {   /* the same sheets as sheetOf() in dash.js */
  const pm = /^CG-[^-]+-(DET|MAT)-/.exec(q.i), pre = pm ? (pm[1] === 'DET' ? 'Det' : 'Mat') + ' \u00b7 ' : '', off = pm && pm[1] === 'MAT' ? 100 : 0;   /* 12M15 holds two Cengage chapters: Det and Mat sheets never share a number */
  if (q.pb === 'Cg ill') return /^CG-/.test(q.i) ? { no: 1 + off, label: pre + 'Illustrations' } : null;
  if (q.pb === 'Cg Concept App Ex' || q.pb === 'Cg DPPs') { const m = (q.pb === 'Cg DPPs' ? /-DPP(\d+)-/ : /-CAE(\d+)-/).exec(q.i); return m ? { no: +m[1] + off, label: pre + (q.pb === 'Cg DPPs' ? 'DPP-' : 'CAE-') + (+m[1]) } : null; }
  if (q.pb === 'Cg Ex') { const m = /-EX(SC|MC|LC|MM|NV)-/.exec(q.i), N = { SC: [1, 'Single Correct'], MC: [2, 'Multiple Correct'], LC: [3, 'Linked Comprehension'], MM: [4, 'Matrix Match'], NV: [5, 'Numerical Value'] }; return m ? { no: N[m[1]][0] + off, label: pre + N[m[1]][1] } : null; }
  const m = q.pb === 'Ln DY' ? /-DY(\d+)-/.exec(q.i) : q.pb === 'Ln Ex' ? /-O(\d+)-/.exec(q.i) : q.pb === 'BB Ex' ? /^BB-\d+-(\d+)-/.exec(q.i) : null;
  return m ? { no: +m[1], label: (q.pb === 'Ln DY' ? 'DY-' : 'Ex-') + (+m[1]) } : null;
}
function dppIndex() {   /* book -> chapter code -> sheet number -> { label, ids } */
  if (DPP_IDX) return DPP_IDX;
  const idx = {};
  (BANK ? BANK.all : []).forEach(q => { if (q.s !== 'N' || !q.pb) return; const sh = sheetOf(q); if (!sh) return;
    const b = idx[q.pb] = idx[q.pb] || {}, c = b[q.cc] = b[q.cc] || {}, e = c[sh.no] = c[sh.no] || { label: sh.label, ids: [] }; e.ids.push(q.i); });
  Object.values(idx).forEach(b => Object.values(b).forEach(c => Object.values(c).forEach(e => e.ids.sort((x, y) => (parseInt(x.split('-').pop(), 10) - parseInt(y.split('-').pop(), 10)) || x.localeCompare(y)))));
  return (DPP_IDX = idx);
}
async function dppDownload(book, cc, sheets) {
  if (!PERM().pdf) { toast('The sheet libraries are part of Premium.'); return; }
  const c = CHMAP.get(cc), cn = c ? c.n : cc, ids = sheets.flatMap(s => s.ids), label = sheets.length === 1 ? sheets[0].label : sheets.length + ' sheets';
  const title = book + ' · ' + cn + ' · ' + label, pages = idPages(ids, title, 'Worksheet', '', book + ' · ' + cn);
  if (!pages.length) { toast('These questions are not in the bank now'); return; }
  await doExport('pdf', { pages, file: title });
}
function dppPicker(b) {
  const idx = dppIndex()[b.k] || {}, chapters = [...CHMAP.values()].filter(c => idx[c.c]).sort((x, y) => (x.o || 0) - (y.o || 0));
  let cur = chapters[0] ? chapters[0].c : null;
  const body = h('div', { class: 'dpp-pick' }), sel = h('select', { class: 'dpp-sel', 'aria-label': 'Chapter', onchange: e => { cur = e.target.value; draw(); } }, chapters.map(c => h('option', { value: c.c, text: c.c + ' ' + c.n })));
  const draw = () => {
    body.textContent = ''; const sheets = Object.keys(idx[cur] || {}).map(Number).sort((x, y) => x - y).map(n => idx[cur][n]);
    body.append(h('div', { class: 'dpp-all' }, h('button', { type: 'button', class: 'btn pri', text: 'Download all ' + sheets.length + ' sheets in one PDF', onclick: () => dppDownload(b.k, cur, sheets) }),
      h('small', { text: sheets.reduce((n, s) => n + s.ids.length, 0) + ' questions' })));
    sheets.forEach(s => body.append(h('div', { class: 'dpp-sheet' }, h('b', { text: s.label }), h('span', { text: s.ids.length + ' questions' }), h('button', { type: 'button', class: 'btn', text: 'Download PDF', onclick: () => dppDownload(b.k, cur, [s]) }))));
  };
  if (cur) draw();
  let ov; const esc = e => { if (e.key === 'Escape') close(); }, close = () => { if (ov) ov.remove(); document.removeEventListener('keydown', esc); };
  ov = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': b.k + ' sheets', onclick: e => { if (e.target === ov) close(); } },
    h('div', { class: 'mcard' }, h('div', { class: 'mbar' }, h('b', { text: b.k + ' · download sheets' }), h('button', { type: 'button', class: 'btn', text: 'Close', onclick: close })),
      h('div', { class: 'dpp-modal' }, h('label', { class: 'lbl', text: 'Chapter' }), sel, body)));
  document.body.append(ov); document.addEventListener('keydown', esc);
}
function renderDppHome() {
  const view = $('#viewDpp'); if (!view) return;
  const idx = dppIndex(), free = !PERM().pdf, count = k => { const b = idx[k] || {}; let sheets = 0, qs = 0; Object.values(b).forEach(c => Object.values(c).forEach(e => { sheets++; qs += e.ids.length; })); return { sheets, qs }; };
  const lockIc = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';
  const cards = DPP_BOOKS.map(b => {
    const n = count(b.k), none = !n.sheets, off = free || none;
    return h('button', { type: 'button', class: 'dpp-card' + (off ? ' is-off' : ''), 'aria-disabled': off ? 'true' : null, style: '--tone:' + b.tone,
      onclick: () => { if (free) { toast('The sheet libraries are part of Premium.'); location.hash = '#/membership'; return; } if (none) { toast(b.k + ' is coming soon.'); return; } dppPicker(b); } },
      h('span', { class: 'dpp-mark', text: b.k.toUpperCase().replace(' ', '-') }), h('b', { text: b.k }), h('small', { text: b.sub }),
      h('span', { class: 'dpp-n', text: none ? 'Coming soon' : n.sheets + ' sheets · ' + n.qs.toLocaleString('en-IN') + ' questions' }),
      free ? h('span', { class: 'dpp-lock', html: lockIc + ' Premium' }) : h('span', { class: 'dpp-go', text: none ? '' : 'Download PDFs ›' }));
  });
  cards.push(h('button', { type: 'button', class: 'dpp-card dpp-mix', style: '--tone:#1f3f95', onclick: () => { DPPMIX = true; setTabInner('lib'); } },
    h('span', { class: 'dpp-mark', text: 'MIX' }), h('b', { text: 'Mixed Practice' }), h('small', { text: 'Build your own DPP by chapter, subtopic, source, level and question type' }), h('span', { class: 'dpp-go', text: 'Open DPP builder ›' })));
  view.textContent = '';
  view.append(h('div', { class: 'dpp-head' }, h('h2', { text: 'DPPs' }), h('p', { text: 'Download ready-made sheets as PDF, or build a mixed practice set.' })), h('div', { class: 'dpp-grid' }, cards));
}

let PYQSUB = (() => { try { return localStorage.getItem('avanti-pyqsub') === 'cw' ? 'cw' : 'sw'; } catch (e) { return 'sw'; } })();
function pyqShow() {
  hideViews();
  try { localStorage.setItem('avanti-pyqsub', PYQSUB); } catch (e) { /* optional */ }
  setTabInner(PYQSUB);
  document.querySelectorAll('[data-act="tab"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === 'pyq')));
  syncQbPop('pyq');
  setTimeout(rescale, 0);
}
/* the overview menu shows which item is open: Syllabus Priority is a tab, the other three are panels inside the Question Bank */
function syncQbPop(t) {
  document.querySelectorAll('#qbPop .tb-item').forEach(b => {
    if (b.dataset.act === 'tab') { const on = b.dataset.k === t; b.setAttribute('aria-selected', String(on)); b.setAttribute('aria-checked', String(on)); }
    else if (t !== 'qb') { b.setAttribute('aria-selected', 'false'); b.setAttribute('aria-checked', 'false'); const pn = document.getElementById(b.getAttribute('data-qbpanel')); if (pn) pn.hidden = true; }
  });
}
function setTab(t) {
  if (t === 'lib') DPPMIX = false;   /* the DPPs tab always opens on the seven blocks */
  if (t === 'pyq') { pyqShow(); return; }
  const pv = $('#viewPyq'); if (pv) pv.hidden = true;
  setTabInner(t);
}
function hideViews() { ['Qb', 'Dpp', 'Lib', 'Cw', 'Sw', 'Ho', 'Syl', 'Pyq', 'Portal'].forEach(n => { const e = $('#view' + n); if (e) e.hidden = true; }); }
function setTabInner(t) {
  hideViews(); const v = $('#view' + ({ qb: 'Qb', lib: (DPPMIX ? 'Lib' : 'Dpp'), cw: 'Cw', sw: 'Sw', ho: 'Ho', syl: 'Syl' })[t]); if (v) v.hidden = false;
  if (window.AvantiPortal) window.AvantiPortal.leave();
  document.querySelectorAll('[data-act="tab"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === t)));
  syncQbPop(t);
  if (t === 'qb') qbInit(); else if (t === 'syl') renderSyl(); else if (t === 'ho') renderHandouts(); else if (t === 'cw' || t === 'sw') ensureDpp().then(() => { renderPdfTab(t); setTimeout(rescale, 0); }); else if (t === 'lib' && !DPPMIX) ensureDpp().then(renderDppHome); else ensureDpp().then(() => { renderLib(); setTimeout(rescale, 0); });
  setTimeout(rescale, 0);
}

/* ---------- preview ---------- */
function rescale() {
  ['#pgwrap', '#libPrev', '#cwPrev', '#swPrev'].forEach(id => {
    const wrap = $(id); if (!wrap || !wrap.clientWidth) return;
    const cs = getComputedStyle(wrap), k = Math.min(1.35, (wrap.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0)) / SHEET_W);
    wrap.querySelectorAll('.pgbox').forEach(bx => { const sc = $('.pgscale', bx); if (!sc) return; sc.style.transform = 'scale(' + k + ')'; bx.style.height = Math.ceil(SHEET_H * k) + 'px'; bx.style.width = Math.floor(SHEET_W * k) + 'px'; bx.style.margin = '0 auto'; });
  });
}

/* ---------- rail (settings) ---------- */

/* ---------- actions ---------- */
function onAct(e) {
  if (e.type === 'click' && e.target.isConnected && !e.target.closest('.msel')) document.querySelectorAll('.msel.open').forEach(x => { x.classList.remove('open'); x.querySelector('.mbtn').setAttribute('aria-expanded', 'false'); });
  if (e.type === 'click' && !e.target.closest('#qbInfoBtn')) { const pp = $('#qbPop'); if (pp && !pp.hidden) { if (e.target.closest('#qbPop')) { const vq = $('#viewQb'); if (vq && vq.hidden) setTab('qb'); } pp.hidden = true; const ib = $('#qbInfoBtn'); if (ib) ib.setAttribute('aria-expanded', 'false'); } }
  const t = e.target.closest('[data-act]'); if (!t) return;
  const a = t.dataset.act, k = t.dataset.k;
  if (e.type === 'change' && t.tagName !== 'INPUT' && t.tagName !== 'SELECT') return;
  if (e.type === 'click' && t.tagName === 'INPUT') return;
  const gate = { lexp: k, pdfdl: t.dataset.f || 'pdf', xprint: 'print', xshare: 'share', pdfshare: 'share' }[a];
  if (gate && !((a === 'xprint' || (gate === 'pdf' && a === 'lexp')) && PERM().pdfPyq) && !need(gate)) return;
  switch (a) {
    case 'lexp': libThen(() => exportLib(k)); break;
    case 'theme': themeToggle(); break;
    case 'guide': guideOpen(); break;
    case 'guideclose': guideClose(); break;
    case 'guideback': if (e.target === t) guideClose(); break;
    case 'qbinfo': { const pp = $('#qbPop'), op = pp.hidden; pp.hidden = !op; t.setAttribute('aria-expanded', String(op)); break; }
    case 'tab': if (k === 'tests') { location.hash = '#/modes'; break; } setTab(k); break;
    case 'pyqsub': PYQSUB = k; pyqShow(); break;
    case 'libkind': LS.kind = k; LS.idk = ''; LS.chTouched = false; renderLib(); break;
    case 'oos': { OOS.ex = k === 'ex'; try { localStorage.setItem('oosEx2', OOS.ex ? '1' : '0'); } catch (e) {} applyOos(); LS.idk = ''; syncOos(); renderLib(); toast(OOS.ex ? 'Out-of-syllabus questions excluded' : 'Out-of-syllabus questions included'); break; }
    case 'pdfex': { const T = t.dataset.t; PDFT[T].bucket = k; PDFT[T].sel = null; PDFT[T].page = 0; renderPdfTab(T); break; }
    case 'pdfrow': { const T = t.dataset.t; PDFT[T].sel = k; PDFT[T].page = 0; markPdfRows(T); showPdfPrev(T); break; }
    case 'max': toggleMax(t); break;
    case 'pdfshare': { const T = t.dataset.t, r = pdfRows(T).find(x => x.k === k); if (r) { const mk = extra => () => { const pages = pdfPages(T, r).map(p => Object.assign({}, p, { key: !!PDFT[T].key, exp: !!PDFT[T].exp })); doExport('pdf', Object.assign({ pages, file: r.file }, extra)); }; shareMenu(t, { title: r.name, drive: mk({ drive: true }), download: mk({}) }); } break; }
    case 'pdfpage': { const T = t.dataset.t; PDFT[T].page = +k; showPdfPrev(T); break; }
    case 'pdfdl': { const T = t.dataset.t, r = pdfRows(T).find(x => x.k === k); if (r && T === 'cw' && t.dataset.f === 'pptx') { exportCwPptx(r); break; } if (r) { const pages = pdfPages(T, r).map(p => Object.assign({}, p, { key: !!PDFT[T].key, exp: !!PDFT[T].exp })); doExport(t.dataset.f || 'pdf', { pages, file: r.file }); } break; }
    case 'libpub': { const n = LS.pubs.includes(k) ? LS.pubs.filter(x => x !== k) : LS.pubs.concat(k); if (!n.length) { toast('Keep at least one source'); break; } LS.pubs = PUBS.filter(x => n.includes(x)); LS.idk = ''; renderLib(); break; }
    case 'liblv': { const n = LS.lv.includes(k) ? LS.lv.filter(x => x !== k) : LS.lv.concat(k); if (!n.length) { toast('Keep at least one level'); break; } LS.lv = ['L1', 'L2', 'L3'].filter(x => n.includes(x)); renderLib(); break; }
    case 'mall': case 'mnone': { const boxe = $('#' + k); boxe.querySelectorAll('.ml input').forEach(x => { x.checked = a === 'mall'; }); boxe.querySelector('.ml input') ? boxe.querySelector('.ml input').dispatchEvent(new Event('change')) : 0; break; }
    case 'libshow': showLibPrev(); break;
    case 'wssave': case 'wstest': libThen(() => { const w = window.AvantiPortal && wsSource(t.dataset.src); if (w) { if (a === 'wssave') window.AvantiPortal.saveWorksheet(w.ids, w.title); else window.AvantiPortal.createTestFrom(w.ids, w.title); } }); break;
    case 'xprint': libThen(() => { const g = pdfSource(t); if (g) printFrom(g.get); }); break;
    case 'xshare': libThen(() => { const g = pdfSource(t); if (g) shareFrom(t, g.title, g.get); }); break;
    case 'libshuffle': { LS.seed = 1 + Math.floor(Math.random() * 2147483000); showLibPrev(); toast('New set of questions'); break; }
    case 'libswap': { const r = dppCur(); if (dppSwap(r, k)) showLibPrev(); else toast('No other question can replace this one'); break; }
    case 'libpage': LS.page = +k; showLibPrev(); break;
    case 'pdfkey': PDFT[t.dataset.t].key = t.checked; if (PDFT[t.dataset.t].sel) showPdfPrev(t.dataset.t); break;
    case 'pdfexp': PDFT[t.dataset.t].exp = t.checked; if (PDFT[t.dataset.t].sel) showPdfPrev(t.dataset.t); break;
    case 'libexp': if ($('#libExpl').checked && !PERM().pdf) { $('#libExpl').checked = false; toast('PDFs with worked solutions are part of Premium. The PDF with the answer key is free.'); } LS.exp = $('#libExpl').checked; if (LS.shown) showLibPrev(); break;
    case 'libkey': LS.key = $('#libKey').checked; if (LS.shown) showLibPrev(); break;
  }
}
async function copyText(txt) {
  if (!need('copy')) return;
  try { await navigator.clipboard.writeText(txt); toast('Copied'); }
  catch (e) { toast('Select the text and copy it'); }
}

/* ---------- export ---------- */
function exportHost() { const hst = h('div', { 'data-exphost': '', style: 'position:absolute;left:-10000px;top:0;width:794px;background:#fff' }); document.body.append(hst); return hst; }
async function shot(node, scale) {
  await document.fonts.ready;
  katexSvgToImg(node);
  await Promise.all([...node.querySelectorAll('img')].map(im => (im.decode ? im.decode().catch(() => {}) : Promise.resolve())));
  return window.html2canvas(node, { scale, backgroundColor: '#ffffff', logging: false, useCORS: true, onclone: d => { try { const ks = d.createElement('style'); ks.textContent = '.katex-mathml{display:none!important}'; d.head.appendChild(ks); } catch (e) { /* ignore */ } const x = d.querySelector('[data-exphost]'); if (x) { x.style.left = '0px'; x.style.top = '0px'; x.style.zIndex = '-1'; } } });
}
/* KaTeX draws tall delimiters (the bars of a determinant |...|, tall brackets and braces) and stretchy arrows as small SVGs sized in em
   inside its own boxes; the screenshot library draws them cut short (stray half bars). Before a sheet is photographed each such SVG
   is replaced by a picture of exactly its size and place, in the text colour (the sheet is a temporary copy, removed afterwards). */
function katexSvgToImg(root) {
  try {
    const d = root.ownerDocument || document, todo = [];
    root.querySelectorAll('.katex-html .delimsizing svg, .katex-html .stretchy svg').forEach(svg => {
      const r = svg.parentNode.getBoundingClientRect();
      if (r.width && r.height) todo.push({ svg, w: r.width, h: r.height, col: getComputedStyle(svg).color || '#000' });
    });
    todo.forEach(({ svg, w, h: hh, col }) => {
      /* the picture has the size of the SVG's own box; a wide SVG that the box crops (arrows) keeps its crop through its viewBox */
      const cl = svg.cloneNode(true), img = d.createElement('img');
      cl.setAttribute('width', w + 'px'); cl.setAttribute('height', hh + 'px'); cl.setAttribute('fill', col); cl.removeAttribute('style');
      cl.querySelectorAll('path').forEach(p => { p.setAttribute('fill', col); p.setAttribute('stroke', 'none'); });
      img.alt = ''; img.style.cssText = 'display:block;position:static;max-width:none;width:' + w + 'px;height:' + hh + 'px';
      img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(new XMLSerializer().serializeToString(cl));
      svg.replaceWith(img);
    });
  } catch (e) { /* keep the SVGs as they are */ }
}
const ansText = q => (q.a || '\u2014').replace(/\\[()\[\]]/g, '');
const fname = (p, ext) => (p.file || p.title || 'sheet').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') + ext;
/* ---------- Print handouts and share menu ---------- */
async function printHandout(x, bw) {
  if (!need('print')) return;
  const w = window.open('', '_blank');
  if (!w) { toast('This view does not allow a print window. Use Download PDF, then print the file.'); return; }
  try { w.document.write('<!doctype html><title>Preparing\u2026</title><body style="font-family:sans-serif;padding:24px">Preparing pages for printing\u2026</body>'); } catch (e) { toast('This view does not allow printing. Use Download PDF, then print the file.'); return; }
  try {
    const tob = b => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b); });
    const imgs = [];
    for (let i = 1; i <= x.pages; i++) { const r = await fetch('handouts/' + x.dir + (bw ? '/bw' : '') + '/p-' + i + '.jpg'); imgs.push(await tob(await r.blob())); }
    const html = '<!doctype html><html><head><meta charset="utf-8"><title>' + x.code + ' ' + x.title + (bw ? ' (black and white)' : '') + '</title><style>@page{size:A4 landscape;margin:0}html,body{margin:0;padding:0;background:#fff}img{display:block;width:297mm;height:210mm;page-break-after:always;break-after:page}img:last-child{page-break-after:auto;break-after:auto}</style></head><body>' + imgs.map(d => '<img src="' + d + '">').join('') + '</body></html>';
    w.document.open(); w.document.write(html); w.document.close();
    const ims = [...w.document.images]; await Promise.all(ims.map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
    w.focus(); w.print();
  } catch (e) { try { w.close(); } catch (x2) {} toast('Could not open the print view. Use Download PDF, then print the file.'); }
}
const DASH_URL = location.origin + location.pathname;
function closeShare() { const m = document.getElementById('shareMenu'); if (m) m.remove(); document.removeEventListener('click', closeShareOut, true); document.removeEventListener('keydown', closeShareKey, true); }
function closeShareOut(e) { const m = document.getElementById('shareMenu'); if (m && !m.contains(e.target)) closeShare(); }
function closeShareKey(e) { if (e.key === 'Escape') closeShare(); }
function shareMenu(btn, o) {
  if (!need('share')) return;
  closeShare();
  const text = o.title + ' (अंक-IT Mathematics Dashboard)', link = o.url || DASH_URL, full = text + '\n' + link;
  const item = (ico, label, attrs) => h(attrs.href ? 'a' : 'button', Object.assign({ class: 'smi', type: attrs.href ? undefined : 'button' }, attrs), h('span', { class: 'smic', html: ico }), h('span', { text: label }));
  const m = h('div', { id: 'shareMenu', class: 'smenu', role: 'menu' },
    h('div', { class: 'smh', text: 'Share ' + o.title }),
    item(ICO.chat, 'WhatsApp', { href: 'https://wa.me/?text=' + encodeURIComponent(full), target: '_blank', rel: 'noopener', onclick: closeShare }),
    item(ICO.mail, 'Email (Gmail)', { href: 'https://mail.google.com/mail/?view=cm&fs=1&su=' + encodeURIComponent(text) + '&body=' + encodeURIComponent(full), target: '_blank', rel: 'noopener', onclick: closeShare }),
    item(ICO.link, 'Copy link', { onclick: async () => { closeShare(); try { await navigator.clipboard.writeText(full); toast('Link copied'); } catch (e) { toast('Could not copy. Select and copy: ' + link); } } }),
    o.print ? item(ICO.print, 'Print', { onclick: () => { closeShare(); o.print(); } }) : null,
    o.download ? item(FIMG.pdf.replace('width="36" height="36"', 'width="20" height="20"'), 'Download PDF', { onclick: () => { closeShare(); o.download(); } }) : null,
    h('div', { class: 'smn', text: 'The link opens the dashboard. To print or send the file itself, download it first.' }));
  document.body.append(m);
  const r = btn.getBoundingClientRect(), mw = m.offsetWidth;
  m.style.top = Math.min(window.innerHeight - m.offsetHeight - 8, r.bottom + 6) + 'px';
  m.style.left = Math.max(8, Math.min(window.innerWidth - mw - 8, r.right - mw)) + 'px';
  setTimeout(() => { document.addEventListener('click', closeShareOut, true); document.addEventListener('keydown', closeShareKey, true); }, 0);
}
function toggleMax(btn) {
  const st = btn.closest('.stage'); if (!st) return;
  const on = !st.classList.contains('maxed'); st.classList.toggle('maxed', on); document.body.classList.toggle('hasmax', on);
  btn.innerHTML = on ? ICO.min : ICO.max; btn.title = on ? 'Close (Esc)' : 'Maximize'; btn.setAttribute('aria-label', on ? 'Close full screen' : 'Maximize'); btn.setAttribute('aria-pressed', String(on));
  setTimeout(rescale, 0); setTimeout(rescale, 150);
}
function closeMax() { const st = document.querySelector('.stage.maxed'); if (!st) return; const b = st.querySelector('[data-act="max"]'); if (b) toggleMax(b); }
/* Every file made from questions is counted by the database: at most 50 practice questions (Non-PYQs) a day in the files of one account, India time
   (owner's order, 1 Jan 2027). The same question in a second file of the day is not counted again. Past-paper questions have no limit. */
async function claimFile(pages, kind) {
  const np = new Set(), pyq = new Set(); pages.forEach(p => (p.qs || []).forEach(q => { if (q && q.i) (q.s === 'P' ? pyq : np).add(q.i); }));
  let r; try { r = await window.AvantiAuth.rpc('claim_download', { p_np: [...np], p_pyq: pyq.size, p_kind: kind }); } catch (e) { toast(e.message || 'Check your internet connection and try again.'); return false; }
  if (np.size) window.dispatchEvent(new CustomEvent('avanti-np-left', { detail: r.left }));
  if (r.ok) return true;
  if (r.reason === 'premium') { toast('PDFs of practice questions are part of Premium.'); return false; }
  const K = window.AvantiPortal && window.AvantiPortal.kit();
  const text = (r.left ? 'You have ' + r.left + ' of ' + r.limit + ' practice questions left for PDFs today, and this file needs ' + r.need + '. Choose fewer questions, or come back tomorrow.' : 'You have used the ' + r.limit + ' practice questions for PDFs of today. New ones are there tomorrow.') + ' The limit is there to keep you focused: solve what you have before you collect more. On the website you can practise as many as you like.';
  if (K) K.modal('Enough for today', K.h('p', { text }), [{ text: 'OK', pri: true, onclick: () => {} }]); else toast(text);
  return false;
}
/* a Free account's PYQ-only PDF opens the PDF check (G('pdf')) for that one export only, never for other downloads */
async function doExport(kind, p0) { try { return await doExport1(kind, p0); } finally { PYQ_PDF_OK = false; } }
async function doExport1(kind, p0) {
  if (!p0) return;
  const pages = p0.pages ? p0.pages : [p0], pk = p0 && p0.pages ? p0 : pages[0];
  const freePyq = kind === 'pdf' && !PERM().pdf && PERM().pdfPyq && pyqOnly(pages);
  if (kind === 'pdf' && !PERM().pdf && pages.some(p => p.exp)) { toast('PDFs with worked solutions are part of Premium. The PDF with the answer key is free.'); return; }   /* worked solutions in a file: Premium (owner's order, 26 Dec 2026) */
  if (kind === 'pdf' && !PERM().pdf && !freePyq) { toast('PDFs of practice questions are part of Premium. PDFs of previous year questions are free.'); return; }
  if (!freePyq && !need(kind)) return;
  if (freePyq) PYQ_PDF_OK = true;
  if (!pages.length || !pages[0].qs.length) { toast('Add some questions first'); return; }
  if (!downloads) { toast('Downloads are not available in this view'); return; }
  if (!await claimFile(pages, kind)) { if (pk.onFail) pk.onFail(Object.assign(new Error('the limit of today'), { code: 'limit' })); return; }
  const btns = document.querySelectorAll('[data-act="exp"],[data-act="lexp"],[data-act="lexpall"],[data-act="pdfdl"],[data-act="xprint"],[data-act="xshare"]'); btns.forEach(b => { b.disabled = true; });
  const multi = pages.length > 1, file = fname(pk, '.' + kind);
  toast('Preparing ' + kind.toUpperCase() + '\u2026');
  if (kind !== 'pdf') {
    try {
      /* every PowerPoint download, wherever it starts, is the black Avanti design (cover, black slides, coloured equations); the white layout is only a fallback */
      let blob = null;
      if (kind === 'pptx' && window.__qbCwPptx) {
        try { blob = await window.__qbCwPptx([...new Set([].concat(...pages.map(p => (p.qs || []).map(q => q && q.i))).filter(Boolean))], pages.some(p => p.exp), { title: (p0.pages && p0.title) || '', paper: !!(p0.pages && p0.title), topics: !!p0.topics }); }
        catch (e) { if (e && e.code === 'declined') throw e; blob = null; }
      }
      if (!blob) blob = await buildEditable(kind, pages.map(p => Object.assign({}, p, { key: p.key }, kind === 'docx' ? { cols: p.cols === 1 ? 1 : 2 } : {})));   /* Word keeps the page's own layout: one column for JEE Main, JEE Advanced, IIT-JEE and CBSE (see EXPORT_COLS), two for the rest */
      await downloads.save({ filename: file, data: blob });
      toast('Saved ' + file);
    } catch (e) {
      if (e && e.code === 'declined') toast('Download cancelled');
      else toast('Export failed: ' + (e && e.message ? e.message : 'try again'));
    } finally { btns.forEach(b => { b.disabled = false; }); }
    return;
  }
  const hst = exportHost();
  try {
    await Promise.all([mathReady(), loadScript(CDN.h2c), kind === 'pdf' ? loadScript(CDN.pdf) : kind === 'docx' ? officeCode().then(() => loadScript(CDN.docx)) : officeCode().then(() => loadScript(CDN.pptx))]);
    const pdf = kind === 'pdf' ? new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }) : null, items = [];
    for (let k = 0; k < pages.length; k++) {
      const p = pages[k]; if (multi) toast('Preparing page ' + (k + 1) + ' of ' + pages.length + '\u2026');
      const L = layoutSheet(p, hst, p.maxFs ? FIT_MIN : MAN_MIN); L.sheet.style.boxShadow = 'none';
      if (pdf) { const c = await shot(L.sheet, 2.5); if (k) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, 210, 297); }
      else { const imgs = []; for (const nd of L.nodes) { const c = await shot(nd, kind === 'pptx' ? (multi ? 3 : 4) : (multi ? 2 : 3)); imgs.push({ c, w: nd.offsetWidth, h: nd.offsetHeight }); } items.push({ p, L: { groups: L.groups.map(g => g.map(n => L.nodes.indexOf(n))), gap: L.gap }, imgs }); }
      L.sheet.remove();
    }
    let blob;
    if (pdf) {
      const kp = pages.filter(p => p.key);
      if (kp.length) for (const ks of keySheets(kp, hst)) { const c2 = await shot(ks, 2); pdf.addPage(); pdf.addImage(c2.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, 210, 297); ks.remove(); }
      const ep = pages.filter(p => p.exp);
      if (ep.length) { const items = await explItems(ep); if (!items.length) toast('None of these questions has an explanation yet'); else for (const es of explSheets(items, ep[0], hst)) { const c3 = await shot(es, 2); pdf.addPage(); pdf.addImage(c3.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, 210, 297); es.remove(); } }
      blob = pdf.output('blob');
    }
    if (pk.onBlob) await pk.onBlob(blob, file); else { await downloads.save({ filename: file, data: blob }); toast('Saved ' + file); }
  } catch (e) {
    if (pk.onFail) pk.onFail(e);
    if (e && e.code === 'declined') toast('Download cancelled');
    else toast('Export failed: ' + (e && e.message ? e.message : 'try again'));
  } finally { hst.remove(); btns.forEach(b => { b.disabled = false; }); }
}
/* Explanation toggle: full solutions (one file per chapter, fetched for the questions asked for), shown after the answer key on their own pages */
function loadSolsT(ids) { return window.AvantiContent.sols(ids).catch(() => ({})); }
/* the picture of a solution: stored in the figures file as "<id>#sol", its place in the text is {{solfig}}; the exports print it at a {{figure}} mark. A mark without a picture is dropped. */
const solFigsT = async m => { const ids = Object.keys(m).filter(i => /\{\{solfig\}\}/.test(typeof m[i] === 'string' ? m[i] : (m[i] && m[i].t) || '')); if (!ids.length) return {}; try { return (await window.AvantiContent.figures(ids)) || {}; } catch (e) { return {}; } };
function solPart(q, sv, F) {
  const id = q.i;
  let t = String((typeof sv === 'string' ? sv : sv.t) || ''), f = typeof sv === 'string' ? null : (sv.f || null);
  if (/\{\{solfig\}\}/.test(t)) { const v = F[id + '#sol'], ok = hasFig(v); let n = 0; if (ok) f = v; t = t.replace(/\s*\{\{solfig\}\}\s*/g, () => (ok && !n++ ? '\n{{figure}}\n' : '\n')); }
  if (q.e === 'CBSE' && !(q.o || []).length) t = t.replace(/\s*Hence, (?:statements? [^\n]* (?:is|are) correct|option \([A-D]\) is correct)\.\s*$/, '');   /* written-answer sections are printed without the statements (A) to (D) of the online test */
  if (window.AvantiMathFit && window.AvantiMathFit.lines) t = window.AvantiMathFit.lines(t);   /* a new line after every full stop, also in the files */
  return { t: t.trim(), f };
}
async function explItems(pages) {
  const want = [].concat(...pages.map(p => p.qs.map(q => q.i))), m0 = await loadSolsT(want), m = {}, out = []; want.forEach(i => { if (m0[i]) m[i] = m0[i]; }); const F = await solFigsT(m);
  pages.forEach(p => { const lab = String(p.badge || p.title).replace(/\s*\u00b7\s*Page \d+ of \d+$/, ''); p.qs.forEach((q, i) => { const sv = m[q.i]; if (!sv) return; const x = solPart(q, sv, F); if (!x.t) return; out.push({ n: q._lab || q._no || i + 1 + (p.start || 0), lab, text: x.t, f: x.f }); }); });
  return out;
}
async function explForQs(qs) {
  const m0 = await loadSolsT(qs.map(q => q.i)), m = {}, out = []; qs.forEach(q => { if (m0[q.i]) m[q.i] = m0[q.i]; }); const F = await solFigsT(m);
  for (let k = 0; k < qs.length; k++) { const sv = m[qs[k].i]; if (!sv) continue; const { t, f } = solPart(qs[k], sv, F); if (!t) continue; let fig = null; if (hasFig(f)) { try { fig = await figPng(f); } catch (e) { /* skip the picture */ } } out.push({ n: qs[k]._no || k + 1, text: String(t), fig }); }
  return out;
}
(function () { const st = document.createElement('style'); st.textContent = '.tglrow{display:flex;flex-wrap:wrap;gap:8px 24px;align-items:center;margin:4px 0 14px}.tglrow .tgl-hl{margin:0!important;padding:0 0 0 0!important;background:transparent!important;border:0!important;box-shadow:none!important;min-height:0!important;border-radius:0!important;font-weight:600}.tglrow .tgl-hl input{left:0!important}.gd-note{border-left:4px solid var(--accent,#0e6b84);background:var(--accent-soft,#dbeef3);padding:10px 14px;border-radius:8px;margin:0 0 14px;font-weight:600}'; document.head.append(st); })();
const keyLine = p => p.qs.map((q, i) => (q._no || i + 1 + (p.start || 0)) + '-' + (window.MathDoc ? window.MathDoc.plainText(q.a || '\u2014') : ansText(q))).join('    ');
/* figures: SVG -> PNG so Word and PowerPoint can hold them */
async function figPng(f) {
  const src = figSrc(f); if (!src) throw new Error('no figure');
  const img = new Image(); img.src = src;
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
  /* the size stored with the figure, else the picture's own size scaled to at most 300 px wide (Word and PowerPoint size it again) */
  const nw = img.naturalWidth || img.width || 300, nh = img.naturalHeight || img.height || 200, k = nw > 300 ? 300 / nw : 1;
  const w = +f.w || Math.round(nw * k), hh = +f.h || Math.round(nh * k), sc = Math.max(2, Math.min(4, nw / w)), c = document.createElement('canvas'); c.width = Math.round(w * sc); c.height = Math.round(hh * sc);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  const dataUrl = c.toDataURL('image/png'), data = await new Promise(r => c.toBlob(b => b.arrayBuffer().then(x => r(new Uint8Array(x))), 'image/png'));
  return { w, h: hh, data, dataUrl };
}
async function buildEditable(kind, pages) {
  const ep0 = pages.filter(p => p.exp), eItems = ep0.length ? (await explItems(ep0)).map(e => Object.assign(e, { lab: String(e.lab).replace(/\s*(?:\u00b7\s*)?Page \d+ of \d+$/, '') })) : [], eLab = new Set(eItems.map(x => x.lab)).size > 1;   /* Word / PowerPoint: the PDF's page numbers ("Page 1 of 3") are not headings there */
  for (const e of eItems) { e.lab = eLab ? e.lab : ''; e.fig = null; if (hasFig(e.f)) { try { e.fig = await figPng(e.f); } catch (x) { /* skip the picture */ } } }
  if (pages.length > 1 && pages[0].kind === 'test') pages = [Object.assign({}, pages[0], { qs: [].concat(...pages.map(p => p.qs)), start: 0, pageOf: '' })];
  await Promise.all([officeCode(), loadScript(CDN.zip), kind === 'docx' ? loadScript(CDN.docx) : loadScript(CDN.pptx)]);
  const figs = {};
  for (const p of pages) for (const q of p.qs) { const f = q._paraFig || q.f; if (hasFig(f) && !figs[q.i]) { try { figs[q.i] = await figPng(f); } catch (e) { /* skip the picture */ } } }
  let logo = null; try { const rs = await fetch('img/ankit-logo-light.png?v=932'); if (rs.ok) { const bl = await rs.blob(), bm = await createImageBitmap(bl); logo = { data: new Uint8Array(await bl.arrayBuffer()), w: bm.width, h: bm.height, dataUrl: await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(bl); }) }; } } catch (e) { /* no logo file: skip */ }
  let examLogo = null; if (pages[0].examLogo) { try { examLogo = await imgData(pages[0].examLogo); } catch (e) { /* no exam logo: skip */ } }
  const H = { CHMAP, DIFF, tagText, keyLine, figs, matchParts, expl: eItems, logo, examLogo };
  return kind === 'docx' ? window.OfficeDoc.buildDocx(window.docx, window.JSZip, pages, H) : window.OfficeDoc.buildPptx(window.PptxGenJS, window.JSZip, pages, H);
}


/* ---------- Syllabus Priority tab: JEE Main vs JEE Advanced since 2013, all 24 chapters and subtopics (from syllabus.json, built by .github/scripts/build_syllabus.py) ---------- */
async function renderSyl() {
  const box = $('#viewSyl'); if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  box.textContent = ''; box.append(h('p', { class: 'hint', text: 'Loading…' }));
  let D;
  try { D = await fetch('syllabus.json').then(r => { if (!r.ok) throw new Error('syl'); return r.json(); }); }
  catch (e) { delete box.dataset.ready; box.textContent = ''; box.append(h('p', { class: 'hint', text: 'Could not load the syllabus list. Switch tabs and back to try again.' })); return; }
  const ch = D.chapters, cnt = D.cnt, cntOf = (a, t) => cnt[a + '|' + t] || 0;
  const Y0 = D.from || 2013, Y1 = D.to || 2026, YEARS = []; for (let y = Y0; y <= Y1; y++) YEARS.push(y);
  const TM = D.tm || ch.reduce((t, c) => t + c.m, 0), TA = D.ta || ch.reduce((t, c) => t + c.a, 0);
  const T = D.tiers || { m: [20, 8], a: [5, 2] };
  const range = (a, b) => a === b ? 'exactly ' + a : a + ' to ' + b;
  const pct = (n, tot) => tot ? n / tot * 100 : 0, f1 = n => n.toFixed(1);
  const yv = (o, y) => (o && o[y]) || 0;
  const pill = t => h('span', { class: 'sy-pill sy-p-' + t.toLowerCase(), text: t });
  const numCell = n => h('td', { class: 'num' }, n ? String(n) : h('span', { class: 'sy-zero', text: '0' }));
  const tierItem = (t, txt, n) => h('li', {}, h('span', {}, pill(t), ' ' + txt), h('b', { text: String(n) }));
  const openChap = el => { const b = el && el.querySelector('.sy-chbtn'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); };
  const goTo = code => e => { e.preventDefault(); const el = box.querySelector('#sy-' + code); if (el) { openChap(el); el.scrollIntoView({ block: 'start' }); } };
  const svgEl = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  /* per chapter: share of all Main PYQs and of all Advanced PYQs, and which exam leans on it more */
  ch.forEach(c => { c.pm = pct(c.m, TM); c.pa = pct(c.a, TA); c.gap = c.pa - c.pm; });
  const rankBy = key => { const s = ch.slice().sort((a, b) => b[key] - a[key]); const r = {}; s.forEach((c, i) => { r[c.code] = i + 1; }); return r; };
  const rkM = rankBy('m'), rkA = rankBy('a');
  const focus = c => Math.abs(c.gap) < 1.5 ? { txt: 'Same in both', cls: 'same' } : c.gap > 0 ? { txt: 'Advanced leans', cls: 'adv' } : { txt: 'Main leans', cls: 'main' };
  const maxYear = Math.max(1, ...ch.flatMap(c => YEARS.map(y => Math.max(yv(c.ym, y), yv(c.ya, y)))));
  const trendSvg = c => {
    const W = 170, H = 38, P = 5, n = YEARS.length, mx = Math.max(1e-9, ...YEARS.map(y => Math.max(yv(c.ym, y) / Math.max(1, TM), yv(c.ya, y) / Math.max(1, TA))));
    /* each exam on its own share scale, so Main (many questions) and Advanced (few) can be compared fairly */
    const line = (o, tot, cls) => { const pts = YEARS.map((y, i) => ({ x: P + i * (W - 2 * P) / (n - 1), y: H - P - (yv(o, y) / Math.max(1, tot)) / mx * (H - 2 * P), v: yv(o, y), yr: y })); const g = svgEl('g', {}); g.append(svgEl('polyline', { points: pts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' '), fill: 'none', class: 'sy-tline ' + cls })); pts.forEach(p => { const d = svgEl('circle', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: 2.2, class: 'sy-tdot ' + cls }); const t = svgEl('title', {}); t.textContent = (cls === 'm' ? 'JEE Main ' : 'JEE Advanced ') + p.yr + ': ' + p.v; d.append(t); g.append(d); }); return g; };
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, class: 'sy-trend', role: 'img', 'aria-label': c.name + ' PYQs per year ' + Y0 + ' to ' + Y1 + ' (JEE Main and JEE Advanced, each as a share of its own total)' });
    svg.append(line(c.ym, TM, 'm'), line(c.ya, TA, 'a')); return svg;
  };
  let sortKey = 'order';
  const sorters = { order: null, main: (a, b) => b.m - a.m, adv: (a, b) => b.a - a.a, gap: (a, b) => Math.abs(b.gap) - Math.abs(a.gap) };
  const shareCell = (p, cls) => h('td', { class: 'sy-sh' }, h('span', { class: 'sy-shbar' }, h('span', { class: 'sy-shfill ' + cls, style: 'width:' + Math.min(100, p * 4) + '%' })), h('span', { class: 'sy-shv', text: f1(p) + '%' }));
  const compareTable = () => {
    const list = ch.slice(); if (sorters[sortKey]) list.sort(sorters[sortKey]);
    return h('div', { class: 'sy-tw' }, h('table', { class: 'sy-cmp' },
      h('thead', {}, h('tr', {}, h('th', { text: 'Code' }), h('th', { text: 'Chapter' }), h('th', { class: 'num', text: 'Main PYQs' }), h('th', { text: 'Share of Main' }), h('th', { class: 'num', text: 'Main rank' }), h('th', { class: 'num', text: 'Adv PYQs' }), h('th', { text: 'Share of Advanced' }), h('th', { class: 'num', text: 'Adv rank' }), h('th', { text: 'Which exam leans on it' }), h('th', { text: 'Per year ' + Y0 + '–' + String(Y1).slice(2) }))),
      h('tbody', {}, list.map(c => { const fc = focus(c); return h('tr', {},
        h('td', { class: 'mono' }, h('a', { href: '#', onclick: goTo(c.code) }, c.code)),
        h('td', {}, h('a', { href: '#', onclick: goTo(c.code) }, c.name)),
        numCell(c.m), shareCell(c.pm, 'm'), h('td', { class: 'num', text: '#' + rkM[c.code] }),
        numCell(c.a), shareCell(c.pa, 'a'), h('td', { class: 'num', text: '#' + rkA[c.code] }),
        h('td', {}, h('span', { class: 'sy-fc sy-fc-' + fc.cls, title: 'Share of Advanced minus share of Main: ' + (c.gap > 0 ? '+' : '') + f1(c.gap) + ' points', text: fc.txt })),
        h('td', { class: 'sy-trc' }, trendSvg(c))); }))));
  };
  const cmpHost = h('div', { class: 'sy-cmpwrap' });
  const redrawCmp = () => { cmpHost.textContent = ''; cmpHost.append(compareTable()); };
  const sortBar = h('div', { class: 'sy-sort', role: 'group', 'aria-label': 'Sort chapters' }, h('span', { text: 'Sort by' }),
    [['order', 'Syllabus order'], ['main', 'Most in JEE Main'], ['adv', 'Most in JEE Advanced'], ['gap', 'Biggest difference']].map(([k, t]) => h('button', { type: 'button', class: 'sy-chip', 'aria-pressed': String(k === sortKey), text: t, onclick: e => { sortKey = k; sortBar.querySelectorAll('.sy-chip').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); redrawCmp(); } })));
  /* year by year: how many chapters-in-syllabus PYQs each exam asked */
  const yTot = (k, y) => ch.reduce((t, c) => t + yv(c[k], y), 0);
  const maxT = Math.max(1, ...YEARS.map(y => yTot('ym', y)));
  const yearBlock = h('div', { class: 'sy-years', role: 'img', 'aria-label': 'PYQs per year, JEE Main and JEE Advanced, ' + Y0 + ' to ' + Y1 + ': ' + YEARS.map(y => y + ' Main ' + yTot('ym', y) + ', Advanced ' + yTot('ya', y)).join('; ') },
    YEARS.map(y => h('div', { class: 'sy-ycol' },
      h('div', { class: 'sy-ybars' }, h('div', { class: 'sy-yb m', title: 'JEE Main ' + y + ': ' + yTot('ym', y), style: 'height:' + Math.max(1, Math.round(yTot('ym', y) / maxT * 90)) + 'px' }), h('div', { class: 'sy-yb a', title: 'JEE Advanced ' + y + ': ' + yTot('ya', y), style: 'height:' + Math.max(1, Math.round(yTot('ya', y) / maxT * 90)) + 'px' })),
      h('span', { class: 'sy-yn', text: yTot('ym', y) + ' · ' + yTot('ya', y) }), h('span', { class: 'sy-by', text: String(y) }))));
  const topN = (k, n) => ch.slice().sort((a, b) => b[k] - a[k]).slice(0, n);
  const topShare = (k, tot) => topN(k, 5).reduce((t, c) => t + c[k], 0) / Math.max(1, tot) * 100;
  const common = topN('m', 5).filter(c => rkA[c.code] <= 5).length;
  const card = (big, small) => h('div', { class: 'sy-card' }, h('b', { text: big }), h('span', { text: small }));
  const chapterSection = c => {
    const body = h('div', { class: 'sy-chbody', id: 'sy-body-' + c.code, hidden: true },
      h('div', { class: 'sy-tw' }, h('table', {},
        h('thead', {}, h('tr', {}, h('th', { text: 'CMS code' }), h('th', { text: 'Subtopic' }), h('th', { class: 'num', text: 'Main PYQs' }), h('th', { text: 'Main priority' }), h('th', { class: 'num', text: 'Adv PYQs' }), h('th', { text: 'Adv priority' }))),
        h('tbody', {}, c.subs.map(s => h('tr', {},
          h('td', { class: 'mono sy-code' }, String(s.code).replace(/^J(?:M|EE)-/, '')),
          h('td', { class: 'sy-sn', text: s.no + '. ' + s.name }),
          numCell(s.m), h('td', {}, pill(s.mt)),
          numCell(s.a), h('td', {}, pill(s.at))))))));
    const bars = h('div', { class: 'sy-bars', role: 'img', 'aria-label': c.name + ' PYQs per year, ' + Y0 + ' to ' + Y1 + ': ' + YEARS.map(y => y + ' Main ' + yv(c.ym, y) + ' Advanced ' + yv(c.ya, y)).join(', ') },
      YEARS.map(y => h('div', { class: 'sy-bcol' },
        h('div', { class: 'sy-bbar2' }, h('div', { class: 'sy-bfill m', title: 'JEE Main ' + y + ': ' + yv(c.ym, y), style: 'height:' + Math.round(yv(c.ym, y) / maxYear * 46) + 'px' }), h('div', { class: 'sy-bfill a', title: 'JEE Advanced ' + y + ': ' + yv(c.ya, y), style: 'height:' + Math.round(yv(c.ya, y) / maxYear * 46) + 'px' })),
        h('span', { class: 'sy-by', text: String(y).slice(2) }))));
    const fc = focus(c);
    const btn = h('button', { type: 'button', class: 'sy-chbtn', 'aria-expanded': 'false', 'aria-controls': 'sy-body-' + c.code },
      h('span', { class: 'sy-chtxt' },
        h('span', { class: 'sy-eyebrow', text: (c.code.startsWith('11') ? 'Class 11' : 'Class 12') + ' · Chapter ' + Number(c.no) + ' · ' + c.code }),
        h('span', { class: 'sy-h', text: c.name }),
        h('span', { class: 'sy-cht', text: c.subs.length + ' subtopics · JEE Main ' + c.m + ' PYQs (' + f1(c.pm) + '% of Main, #' + rkM[c.code] + ') · JEE Advanced ' + c.a + ' PYQs (' + f1(c.pa) + '% of Advanced, #' + rkA[c.code] + ') · ' + fc.txt })),
      bars,
      h('span', { class: 'sy-caret', 'aria-hidden': 'true', text: '▾' }));
    btn.addEventListener('click', () => { const open = btn.getAttribute('aria-expanded') === 'true'; btn.setAttribute('aria-expanded', String(!open)); body.hidden = open; btn.classList.toggle('open', !open); });
    return h('section', { class: 'sy-chap', id: 'sy-' + c.code }, btn, body);
  };
  const c11 = ch.filter(c => c.code.startsWith('11')), c12 = ch.filter(c => c.code.startsWith('12'));
  redrawCmp();
  box.textContent = '';
  box.append(
    h('p', { class: 'sy-eyebrow', text: 'अंक-IT · Maths · Class 11 and 12' }),
    h('h2', { class: 'sy-title', text: 'JEE Maths Syllabus Priority: Main vs Advanced' }),
    h('p', { class: 'sy-lede', text: 'JEE Main and JEE Advanced compared side by side, using the past-year questions from ' + Y0 + ' to ' + Y1 + ' for all ' + ch.length + ' chapters and ' + D.tot_sub + ' subtopics.' }),
    h('div', { class: 'sy-cards' },
      card(TM.toLocaleString('en-US'), 'JEE Main PYQs, ' + Y0 + '–' + Y1),
      card(TA.toLocaleString('en-US'), 'JEE Advanced PYQs, ' + Y0 + '–' + Y1),
      card(f1(topShare('m', TM)) + '% · ' + f1(topShare('a', TA)) + '%', 'of Main · of Advanced come from their own top 5 chapters'),
      card(common + ' of 5', 'top-5 chapters are the same in both exams')),
    h('div', { class: 'sy-method' },
      h('p', { text: 'How priority is set. Only questions from ' + Y0 + ' onwards are counted (the current JEE Main and JEE Advanced pattern), separately for JEE Main and for JEE Advanced. Each subtopic is tiered by the PYQs tagged to it in the bank. Advanced papers have far fewer questions than Main, so its tiers start lower, and the chapter shares below let you compare the two fairly. This shows what the bank has seen, not the official weightage.' }),
      h('div', { class: 'sy-tiers' },
        h('div', { class: 'sy-tier' }, h('h4', { text: 'JEE Main tiers' }), h('ul', {},
          tierItem('High', T.m[0] + ' or more PYQs', cntOf('m', 'High')), tierItem('Medium', range(T.m[1], T.m[0] - 1), cntOf('m', 'Medium')), tierItem('Low', range(1, T.m[1] - 1), cntOf('m', 'Low')), tierItem('None', 'no PYQ yet', cntOf('m', 'None')))),
        h('div', { class: 'sy-tier' }, h('h4', { text: 'JEE Advanced tiers' }), h('ul', {},
          tierItem('High', T.a[0] + ' or more PYQs', cntOf('a', 'High')), tierItem('Medium', range(T.a[1], T.a[0] - 1), cntOf('a', 'Medium')), tierItem('Low', range(1, T.a[1] - 1), cntOf('a', 'Low')), tierItem('None', 'no PYQ yet', cntOf('a', 'None')))))),
    h('h3', { class: 'sy-h sy-idx', text: 'Questions per year' }),
    h('div', { class: 'sy-leg' }, h('span', { class: 'sy-lk m', text: 'JEE Main' }), h('span', { class: 'sy-lk a', text: 'JEE Advanced' })),
    yearBlock,
    h('p', { class: 'sy-yhint', text: 'Under each year: Main questions · Advanced questions (in-syllabus chapters). Main bars and Advanced bars use the same scale.' }),
    h('h3', { class: 'sy-h sy-idx', text: 'Chapter comparison' }),
    h('p', { class: 'sy-yhint', style: 'margin-top:0', text: 'Share is the chapter’s part of all JEE Main (or all JEE Advanced) questions, so the two exams can be compared fairly even though Main asks more. “Leans” means the share differs by 1.5 points or more. The small line chart shows each exam’s year-wise trend as a share of its own total.' }),
    sortBar, cmpHost,
    h('p', { class: 'sy-yhint', text: 'Bars on each chapter show PYQs per year (’' + String(Y0).slice(2) + ' to ’' + String(Y1).slice(2) + '), Main and Advanced on one scale. Tap a chapter to see its subtopics.' }),
    h('h3', { class: 'sy-band', text: 'Class 11' }), ...c11.map(chapterSection),
    h('h3', { class: 'sy-band', text: 'Class 12' }), ...c12.map(chapterSection));
}

/* ---------- boot ---------- */
/* ---------- light / dark toggle ---------- */
const THEME_KEY = 'avanti-teacher-theme';
function themeNow() { const a = document.documentElement.getAttribute('data-theme'); if (a === 'dark' || a === 'light') return a; try { return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { return 'light'; } }
function themeApply(m) {
  document.documentElement.setAttribute('data-theme', m);
  const b = document.getElementById('themeBtn');
  if (b) { b.setAttribute('aria-pressed', String(m === 'dark')); const to = m === 'dark' ? 'light' : 'dark'; b.title = 'Switch to ' + to + ' mode'; b.setAttribute('aria-label', 'Switch to ' + to + ' mode'); b.innerHTML = m === 'dark' ? THEME_ICONS.sun : THEME_ICONS.moon; }
}
const THEME_ICONS = {
  sun: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'
};
function themeInit() { let m = null; try { m = localStorage.getItem(THEME_KEY); } catch (e) { m = null; } if (m === 'dark' || m === 'light') document.documentElement.setAttribute('data-theme', m); themeApply(themeNow()); }
function themeToggle() { const m = themeNow() === 'dark' ? 'light' : 'dark'; themeApply(m); try { localStorage.setItem(THEME_KEY, m); } catch (e) { /* optional */ } }
const GUIDE_HTML = () => `
<p class="gd-lead">The Mathematics Dashboard is अंक-IT's one place for JEE Maths practice: previous year questions (PYQs) with solutions, practice questions, DPPs, handwritten handouts and online tests with reports. It also covers CBSE and ISC Class 12, CUET-UG, KCET, NDA, IAT, IIT JAM, CUET-PG, CSIR-NET and GATE papers.</p>
<nav class="gd-toc" aria-label="Guide sections"><a href="#gd-start">Getting started</a><a href="#gd-plans">Free and Premium</a><a href="#gd-home">Dashboard</a><a href="#gd-pyq">PYQs</a><a href="#gd-np">Non-PYQs</a><a href="#gd-dpp">DPPs</a><a href="#gd-games">Games</a><a href="#gd-test">Tests/Exams</a><a href="#gd-take">Taking a test</a><a href="#gd-rep">Reports and answers</a><a href="#gd-ho">Handouts</a><a href="#gd-dates">Exam dates</a><a href="#gd-exp">Downloads</a><a href="#gd-tips">Tips</a></nav>
<h3 id="gd-start">Getting started</h3>
<ul>
<li><b>Sign in</b> with Google, or with your Avanti ID if you are on the Avanti list. Signing up is free. The form after it is optional and can be changed later in Edit Profile.</li>
<li><b>One computer, one phone and one tablet at a time.</b> Your account can be open on one of each at the same time. If you sign in on another device of the same kind (for example a second phone), the older one is signed out.</li>
<li><b>Top bar:</b> Dashboard, PYQs, DPPs, Tests/Exams, Handouts and Games. The round icon on the right is your profile menu (Edit Profile, My Performance, Membership, I am with you, Contact Us and Logout). The home icon opens the public home page, the question mark opens this guide, and the moon/sun switches light and dark.</li>
<li><b>Exam countdown:</b> the days left for JEE Main and JEE Advanced are on your dashboard and at the top of the home page.</li>
</ul>
<h3 id="gd-plans">Free, Premium and Avanti</h3>
<p>Free is open to every account that signs in. <b>Every new account can use all Premium features free for 7 days.</b> If you like it, buy Premium: one plan for everybody, Rs. 365 a year, no auto-renewal. Nothing is charged by itself. Students on the Avanti list and Avanti staff have Premium without paying. A payment is not refunded once made, so try the free week first.</p>
<div class="gd-tw"><table class="gd-t"><thead><tr><th>What you get</th><th>Free</th><th>Premium / Avanti</th></tr></thead><tbody>
<tr><td>All PYQs of every exam (JEE, CBSE, ISC, CUET-UG, KCET, NDA, IAT, IIT JAM, CUET-PG, CSIR-NET, GATE) with answers and solutions</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Every kind of test: past papers, chapter-wise and full-length mocks, must-solve tests, your own tests (from PYQs)</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Report with topic analysis</td><td>Yes</td><td>Yes</td></tr>
<tr><td>PDF download of PYQs</td><td>Yes</td><td>Yes</td></tr>
<tr><td>First Class 11 and Class 12 handouts to view</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Non-PYQ practice questions (books and sheets)</td><td>Locked</td><td>Yes</td></tr>
<tr><td>DPPs and the Mix DPP Maker</td><td>Locked</td><td>Yes</td></tr>
<tr><td>Choosing Non-PYQ or Mix questions in a test (Free: PYQ only)</td><td>Locked</td><td>Yes</td></tr>
<tr><td>All handouts (view and PDF)</td><td>Locked</td><td>Yes</td></tr>
<tr><td>PDF download and printing of DPPs, papers and handouts</td><td>PYQs only</td><td>Yes (practice questions: up to 50 a day)</td></tr>
<tr><td>Your rank, the average and the top score</td><td>Locked</td><td>Yes</td></tr>
<tr><td>I am with you: questions to Ankit about studies, stress, career or anything else</td><td>3</td><td>No limit</td></tr>
<tr><td>Saved sheets in the Mix DPP Maker</td><td>Locked</td><td>Yes</td></tr>
</tbody></table></div>
<p>Upgrade from the profile menu &rarr; Membership. The Contact Us page compares the plans for you.</p>
<h3 id="gd-home">Dashboard</h3>
<p>Your home screen: a greeting with your numbers, the exam countdowns, <b>Special picks</b> (similar questions, sure-shot questions, mix-breed questions), cards for PYQs, Non-PYQs, DPPs, Tests/Exams, Handouts and Bookmarks, <b>Your progress</b> (PYQs and Non-PYQs attempted, correct answers) and your recent tests. The left menu always takes you to the same places, plus Bookmarked Qs and Test History.</p>
<h3 id="gd-pyq">PYQs</h3>
<ul>
<li><b>Path:</b> PYQs &rarr; choose an exam &rarr; choose a chapter. The chapter page has an <b>Overview</b> (your progress, difficulty split, year-wise graph for the last 5 years, table from 2013 and the 5 most important subtopics), <b>All PYQs</b>, <b>Topic-wise Qs</b>, <b>Must Do</b> (high-yield repeated questions), <b>Bookmarked</b> and Test History.</li>
<li><b>Levels:</b> Confidence Booster (Level 1, easy), Balanced (Level 2) and Rank Booster (Level 3, tough).</li>
<li><b>Each question row:</b> tap it to open. Tap an option to check it; for numerical questions type the answer and press Check. Open <b>Full explanation</b>, <b>Others' solutions</b> and <b>Comments</b> under the question. The three-lines menu on the right bookmarks the question or reports a mistake. The arrows go to the previous or next question.</li>
<li><b>Filters:</b> years, attempt status, difficulty and type, in the order MCQ, MSQ, Numerical, Matching, Para, Subjective. "Hide attempted" hides what you already did. Sort by year. Match the following questions show List-I and List-II as a table.</li>
<li><b>Written questions</b> (CBSE and ISC papers, old IIT-JEE Mains papers) are shown as printed, without options: open the full explanation to check your work. They are not part of any online test.</li>
<li><b>Export:</b> the panel on top downloads exactly the questions in your list (after filters) as a PDF, with an answer key and explanations if you switch them on. PYQ PDFs are free for every account.</li>
</ul>
<h3 id="gd-np">Non-PYQs (Premium)</h3>
<p>Practice questions from books and sheets, organised the same way as PYQs: chapter, overview, all questions, topic-wise, bookmarks. Free accounts see a Premium note instead.</p>
<h3 id="gd-dpp">DPPs (Premium)</h3>
<ul>
<li><b>Chapterwise DPPs</b> from BB Ex, Ln DY, Ln Ex and more, for PYQs and for Non-PYQs.</li>
<li><b>Create PYQs DPPs</b> and <b>Create Non-PYQs DPPs</b> open the same maker with only the exams or only the books.</li>
<li><b>Mix DPP Maker:</b> pick chapters and subtopics, choose the sources (books and PYQs), set the toughness (easy, mixed, tough) and the mix of practice and PYQs. The sheet is made as A4 pages with live preview; turn on Answer Key and Explanation, shuffle, then download or print it. <b>Saved</b> keeps your sheets for later.</li>
<li><b>50 practice questions a day in files:</b> this keeps you focused on solving instead of collecting PDFs. On the website there is no limit, and past-paper questions have none.</li>
</ul>
<h3 id="gd-games">Games</h3>
<p>Games are free for everybody, also without a login: <b>Tug of War</b> and <b>Cricket Run Chase</b> for two teams, and <b>Relay Race</b> for four houses, on one screen (made for the classroom smart board), or alone against the computer, with easy (L1) questions of CBSE, ISC, KCET and NDA papers. Log in to save your scores.</p>
<h3 id="gd-test">Tests/Exams</h3>
<p>Open Tests/Exams. Every test has marks and instructions shown before you start, and your result stays in your own account.</p>
<ul>
<li><b>Tests by अंक-IT:</b> when a test is made for everybody, it stands in a highlighted box at the top of Tests/Exams and on your dashboard.</li>
<li><b>Previous Year Papers:</b> sit a real paper, shift by shift (JEE Main, JEE Advanced, IIT-JEE, AIEEE, KCET, NDA, IAT, CBSE, ISC, CUET-UG, IIT JAM, CUET-PG, CSIR-NET, GATE), with the real time and real marking.</li>
<li><b>Chapter Wise Mock:</b> pick a chapter for a mixed test.</li>
<li><b>Must Solve / Similar Questions:</b> only the high-yield similar questions.</li>
<li><b>Full Length Mock:</b> a whole exam with its official duration, question count and marking, chapters mixed. <b>JEE Advanced</b> has Paper 1 (Sections 1 to 4: MCQ, MSQ, Numerical, Matching; Match the following is +4 for correct and −1 for incorrect) and Paper 2 (MCQ, MSQ, Numerical and Section 4 with 2 Para questions of 2 parts each), 65 minutes each. <b>NDA</b> questions come chapter by chapter (4 to 5 of a chapter in a row). Sections stay in order and questions are shuffled only inside a section. <b>CBSE Class 12</b> (board papers of 2024 to 2026): the 20 MCQs of Section A, 30 minutes, 20 marks, no negative marking. Sections B to E are written answers: they are not part of any online test. Download the whole paper under Previous Year Papers. The same holds for ISC Class 12.</li>
<li><b>Create Your Practice Test:</b> choose the source (PYQ, Non-PYQ or Mix), exam, years, chapters, difficulty slider, question types, number of questions and your own time in minutes, and the marking scheme (also JEE Advanced Paper 1 or 2).</li>
<li><b>Source and difficulty:</b> at the top of the mocks, PYQ / Non-PYQ / Mix and a difficulty slider from Easy to Tough. Free accounts can use PYQ only.</li>
</ul>
<h3 id="gd-take">Taking a test</h3>
<ul>
<li><b>Timer:</b> it counts only while the test page is open and online. If your internet or power goes it pauses by itself, and when you open the test again it carries on from where it stopped. Answers are saved while you write.</li>
<li><b>Screen:</b> question palette (answered, not answered, not visited, marked for review), Save &amp; next, Mark for review &amp; next, Clear response. Sections are shown on each question and above the palette. Answers are saved while you write; the test submits itself when the time ends.</li>
<li><b>Question types:</b> single correct, one or more correct, numerical (type the value), matching and Para questions.</li>
<li><b>Warnings:</b> switching to another tab or app, or leaving full screen, gives a warning. At 5 warnings the test is submitted automatically.</li>
</ul>
<h3 id="gd-rep">Reports and answers</h3>
<ul>
<li>After you submit you see your score, accuracy, time, topic-wise analysis (Premium: also your rank, the average and the top score) and a question-wise review with right or wrong, marks and time.</li>
<li><b>Correct answers open when the full exam time is over</b> (for a 3-hour paper, 3 hours after you started), also if you submitted early, so that nobody can pass the answers on while others are still writing. The answer-key PDFs open at the same time; the question paper PDF is available at once.</li>
<li><b>My Performance</b> (profile menu) lists all your tests, results and reports. The dashboard also shows your overall progress.</li>
</ul>
<h3 id="gd-care">I am with you</h3>
<p>Write about studies, exam stress, feeling low, family, career or anything else. Ankit reads it and answers in the same conversation. Three questions are free, then Premium; "Feeling low" is always free. Only you and Ankit can read a conversation, and you can delete it. In a difficult moment call 14416 (Tele-MANAS), 1098 (Childline, under 18) or 112 (emergency).</p>
<h3 id="gd-ho">Handouts</h3>
<p>Handwritten revision notes chapter by chapter, grouped by Class 11 and Class 12. The first handout of each class is free to view; all others are part of Premium. Each handout has buttons to view it, to download the PDF and to save a black-and-white version for printing. On a PC or a tablet held sideways the viewer opens with the contents list on the left.</p>
<h3 id="gd-dates">Exam dates</h3>
<p>Dates of the past papers in the bank (board papers of CBSE and ISC are listed by year only). The exam pages of the website also show the countdown, the safe scores and the exam pattern.</p>
<div id="gd-dates-box" style="max-height:340px;overflow:auto;border:1px solid var(--color-border-line,#ccc);border-radius:8px">Loading…</div>
<h3 id="gd-exp">Downloads</h3>
<ul>
<li>PDFs of previous year questions and whole past papers, with the answer key: every account, free. PDFs with worked solutions, practice questions, DPPs and handouts: Premium. Editable Word or PowerPoint files: Avanti staff only.</li>
<li>Question papers use two columns; equations are drawn as proper maths.</li>
<li>If your browser blocks a download, allow downloads for this page and try again.</li>
</ul>
<h3 id="gd-tips">Tips</h3>
<ul>
<li>On a phone everything works too; options go two per row or one per row so they stay readable.</li>
<li>Seen a wrong question, answer or figure? Use the three-lines menu on the question to report it, or write to us from Contact Us.</li>
<li>If a formula looks broken, refresh the page once. If you paid but are still on Free, wait two minutes and refresh, then write to us with the payment ID.</li>
</ul>
`;

function guideOpen() {
  let m = document.getElementById('guideModal');
  if (m) m.remove();
  m = h('div', { class: 'gd-back', id: 'guideModal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Site guide', 'data-act': 'guideback' },
    h('div', { class: 'gd-card' },
      h('div', { class: 'gd-top' }, h('h2', { text: 'How to use this dashboard' }), h('button', { type: 'button', class: 'gd-x', 'data-act': 'guideclose', 'aria-label': 'Close guide', html: '&times;' })),
      h('div', { class: 'gd-body', html: GUIDE_HTML() })));
  document.body.append(m);
  m.querySelectorAll('.gd-toc a').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); const t = m.querySelector(a.getAttribute('href')); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  guideDates(m);
  const x = m.querySelector('.gd-x'); if (x) x.focus();
}
function guideDates(m) {
  const box = m.querySelector('#gd-dates-box'); if (!box) return;
  const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  box.style.cssText = 'max-height:none;overflow:visible;border:0';
  fetch('qb/data/examdates.json').then(r => { if (!r.ok) throw new Error('dates'); return r.json(); }).then(d => {
    const exams = d.exams || []; let cur = 0;
    const line = 'var(--color-border-line,#d8d2c4)', mute = 'var(--color-text-secondary,#6E6757)';
    const draw = () => {
      const ex = exams[cur] || { rows: [] };
      let h = '<div style="display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px">' + exams.map((e, i) => '<button type="button" data-ex="' + i + '" style="cursor:pointer;font:inherit;font-size:12.5px;padding:4px 12px;border-radius:999px;border:1px solid ' + (i === cur ? 'transparent' : line) + ';background:' + (i === cur ? 'var(--color-fg,#1c1a16)' : 'transparent') + ';color:' + (i === cur ? 'var(--color-bg,#fff)' : 'inherit') + '">' + esc(e.name) + '</button>').join('') + '</div>';
      if (ex.sub) h += '<div style="font-size:12px;color:' + mute + ';margin:0 0 8px">' + esc(ex.sub) + ' · ' + (ex.rows || []).length + ' years</div>';
      h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px">';
      (ex.rows || []).forEach(r => {
        h += '<div style="border:1px solid ' + line + ';border-radius:10px;padding:8px 10px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:15px">' + esc(r.y) + '</b>' + (r.v ? '<span title="Checked against official or news sources" style="font-size:11px;color:#2f7d4f">✓ checked</span>' : '<span title="As stored in the bank, not checked online" style="font-size:11px;color:' + mute + '">from bank</span>') + '</div><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">';
        if (!(r.d || []).length) h += '<span style="font-size:12px;color:' + mute + ';font-style:italic">Date not added yet</span>';
        (r.d || []).forEach(x => { h += '<span style="font-size:12px;border-radius:6px;padding:2px 7px;background:var(--color-bg-subtle,rgba(127,127,127,.12))">' + esc(x[0]) + (x[1] ? ' <span style="color:' + mute + '">· ' + esc(x[1]) + '</span>' : '') + '</span>'; });
        h += '</div></div>';
      });
      h += '</div>';
      if (d.note) h += '<p style="font-size:12px;color:' + mute + ';margin:10px 0 0">' + esc(d.note) + (d.asof ? ' Updated ' + esc(d.asof) + '.' : '') + '</p>';
      box.innerHTML = h;
      box.querySelectorAll('button[data-ex]').forEach(b => b.addEventListener('click', () => { cur = +b.getAttribute('data-ex'); draw(); }));
    };
    draw();
  }).catch(() => { box.textContent = 'The dates could not load. Please refresh the page.'; });
}
function guideClose() { const m = document.getElementById('guideModal'); if (m) m.remove(); const b = document.getElementById('guideBtn'); if (b) b.focus(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('guideModal')) guideClose(); });
function buildShell() {
  const root = $('#app');
  root.innerHTML = '';
  const tb = (k, text, on) => h('button', { type: 'button', class: 'tb', 'data-act': 'tab', 'data-k': k, 'aria-pressed': String(!!on), text });
  root.append(
    h('div', { class: 'shell' },
      h('header', { class: 'topbar' },
        AvantiChrome.head(),
        AvantiChrome.home(),
        AvantiChrome.themeBtn(),
        ...AvantiChrome.tools(),
        AvantiChrome.nav('qbank', '')),
      h('main', { class: 'main' },
        h('div', { id: 'viewQb', class: 'qbhost' }),
        h('div', { id: 'viewDpp', class: 'dpph', hidden: true }),
        h('div', { id: 'viewLib', class: 'make', hidden: true }, h('p', { class: 'hint', text: 'Loading\u2026' })),
        h('div', { id: 'viewPyq', class: 'pyqpick', hidden: true }),
        h('div', { id: 'viewCw', class: 'make', hidden: true }, h('p', { class: 'hint', text: 'Loading\u2026' })),
        h('div', { id: 'viewSw', class: 'make', hidden: true }, h('p', { class: 'hint', text: 'Loading\u2026' })),
        h('div', { id: 'viewHo', class: 'hoview', hidden: true }, h('p', { class: 'hint', text: 'Loading\u2026' })),
        h('div', { id: 'viewSyl', class: 'sy-wrap', hidden: true }),
        h('div', { id: 'viewPortal', class: 'pt-wrap', hidden: true })),
      AvantiChrome.footer()));
  if (!document.getElementById('app-fit-css')) { const fs2 = document.createElement('style'); fs2.id = 'app-fit-css'; fs2.textContent = 'html,body{max-width:100%;overflow-x:hidden;overscroll-behavior-x:none}.tb-menu{max-width:100%}.katex-mathml{max-width:1px!important;overflow:hidden!important}'; document.head.appendChild(fs2); }
  if (!document.getElementById('app-foot-css')) { const st = document.createElement('style'); st.id = 'app-foot-css'; st.textContent = '.app-foot{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px 14px;margin:28px auto 0;padding:14px 16px 20px;border-top:1px solid var(--color-border-line,rgba(128,128,128,.28));font-size:12px;line-height:1.4;letter-spacing:.02em;color:var(--color-fg-muted,#6b7280)}.app-foot .af-brand{font-weight:600;order:3;flex-basis:100%;text-align:center;margin-top:8px}.app-foot .af-ver::before{display:none!important}.app-foot .af-ver:not(:empty)::before,.app-foot .af-link:not(:empty)::before{content:"|";margin-right:14px;opacity:.45}.app-foot .qb-sstat-link{font:inherit;color:inherit;text-decoration:none;cursor:pointer;border-bottom:1px dotted currentColor;padding:0}.app-foot .qb-sstat-link:hover{color:var(--color-fg,#111);border-bottom-style:solid}'; document.head.append(st); }
}
function buildLib() {
  if (!document.getElementById('dpp-css')) { const st = document.createElement('style'); st.id = 'dpp-css'; st.textContent = '.dslide{width:100%;margin:6px 0 2px;accent-color:#16306b;cursor:pointer}.dslide:disabled{opacity:.4;cursor:not-allowed}.dticks{display:flex;justify-content:space-between;gap:6px;font-size:12px;font-weight:600;color:var(--muted,#6b7280)}.dticks span:nth-child(2){text-align:center}.dticks span:last-child{text-align:right}.dswap{position:absolute;top:1.9em;left:0;z-index:3;width:23px;height:23px;display:flex;align-items:center;justify-content:center;font:700 13px/1 system-ui,sans-serif;padding:0;border-radius:999px;border:1px solid #c9d1e3;background:#fff;color:#1f3f95;cursor:pointer;opacity:.85}.dswap:hover{opacity:1;background:#e8eefc}'; document.head.append(st); }
  const slide = (id, label, key, ticks) => h('div', { class: 'fld' }, h('span', { class: 'lbl', text: label }),
    h('input', { type: 'range', class: 'dslide', id, min: '1', max: '3', step: '1', value: String(LS[key]), 'aria-label': label, onchange: e => { LS[key] = +e.target.value; renderLib(); }, oninput: e => { LS[key] = +e.target.value; } }),
    h('div', { class: 'dticks', 'aria-hidden': 'true' }, ticks.map(t => h('span', { text: t }))), h('p', { class: 'hint', id: id === 'toughSl' ? 'toughHint' : 'mixHint' }));
  return h('div', { id: 'viewLib', class: 'make' },
    h('div', { class: 'rail' },
      h('div', { class: 'card' },
        h('button', { type: 'button', class: 'btn dpp-back', text: '\u2039 All DPPs', onclick: () => { DPPMIX = false; setTab('lib'); } }),
        h('h3', { text: 'Topicwise DPPs (After every class)' }),
        h('p', { class: 'hint', id: 'libNote' }),
        h('div', { class: 'tglrow' },
          h('label', { class: 'pick1 tgl tgl-hl' }, h('input', { type: 'checkbox', role: 'switch', id: 'libKey', 'data-act': 'libkey' }), h('span', { class: 'tgl-track', 'aria-hidden': 'true' }), h('span', { text: 'Answer Key' })),
          h('label', { class: 'pick1 tgl tgl-hl' }, h('input', { type: 'checkbox', role: 'switch', id: 'libExpl', 'data-act': 'libexp' }), h('span', { class: 'tgl-track', 'aria-hidden': 'true' }), h('span', { text: 'Explanation' }))),
        h('div', { class: 'fld' }, h('span', { class: 'lbl', text: 'Chapters (tick one or many)' }), msel('libCh', 'chapters')),
        h('div', { class: 'fld', id: 'fldDpp' }, h('span', { class: 'lbl', id: 'lblDpp', text: 'Subtopics (tick one or many)' }), msel('libDpp', 'subtopics')),
        h('div', { class: 'fld', id: 'fldSrc' }, h('span', { class: 'lbl', text: 'Source (tick one or many)' }), msel('libSrc', 'sources')),
        h('div', { class: 'fld', id: 'fldYear', hidden: true }, h('span', { class: 'lbl', text: 'Years (none = all)' }), msel('libYr', 'years')),
        slide('toughSl', 'Toughness of the DPP', 'tough', ['1 · Easy', '2 · Mixed', '3 · Tough']),
        slide('mixSl', 'Practice questions or PYQs', 'mixv', ['N · Practice', 'O · 50 : 50', 'P · PYQ']),
        h('div', { class: 'fld', id: 'fldTy' }, h('span', { class: 'lbl', text: 'Question types (none = all)' }), msel('libTy', 'question types')),
        oosBox())),
    h('div', { class: 'rail' },
      h('div', { class: 'stage' }, h('div', { class: 'statbar' }, h('div', { class: 'msg', id: 'libMsg', 'aria-live': 'polite' }),
        h('div', { class: 'pgbtns', id: 'libPages', hidden: true }),
        h('div', { class: 'rowbtns', id: 'libExp' },
          h('button', { type: 'button', class: 'btn', 'data-act': 'libshuffle', title: 'Pick a different set of questions for the same settings', text: '\u21bb Shuffle' }),
          h('button', { type: 'button', class: 'btn ibtn', 'data-act': 'lexp', 'data-k': 'docx', title: 'Download Word (editable)', 'aria-label': 'Download Word (editable)', html: FIMG.docx }),
          h('button', { type: 'button', class: 'btn ibtn', 'data-act': 'lexp', 'data-k': 'pdf', title: 'Download PDF', 'aria-label': 'Download PDF', html: FIMG.pdf }),
          h('button', { type: 'button', class: 'btn ibtn', 'data-act': 'lexp', 'data-k': 'pptx', title: 'Download PowerPoint (editable)', 'aria-label': 'Download PowerPoint (editable)', html: FIMG.pptx }),
          prtBtn('lib'), shrBtn('lib'), wsRow('lib'))),
        h('div', { class: 'pgwrap', id: 'libPrev' }))));
}
/* Whole shift paper: take every question of one past paper, in paper order, as a 3 hour test */

let dppP = null, listeners = false;
function ensureDpp() {
  if (dppP) return dppP;
  return (dppP = (async () => {
    const [bank, css] = await Promise.all([loadBank(), document.getElementById('kcss') ? Promise.resolve(null) : fetch('katex.css').then(r => r.text())]);
    if (css) { const st = h('style', { text: css }); st.id = 'kcss'; document.head.append(st); }
    BANK = bank; BANK.all = bank.qs.slice(); bank.qs.forEach(q => BYID.set(q.i, q)); bank.chapters.forEach(c => CHMAP.set(c.c, c));
    (bank.extra || []).forEach(q => BYID.set(q.i, q));   /* CBSE board-paper questions can be exported, though they are not in the engine's lists */
    initPubs(); applyOos();
    KATEX_P = window.AvantiBoot.katex().then(() => loadScript(CDN.auto)).then(() => { if (LS.shown) showLibPrev(); PDFT.cw.v++; PDFT.sw.v++; ['cw', 'sw'].forEach(t => { if ($('#' + t + 'List') && !$('#view' + (t === 'cw' ? 'Cw' : 'Sw')).hidden) renderPdfTab(t); }); }).catch(() => {});
    const lib = $('#viewLib'); const wasLib = lib.hidden;
    const nl = buildLib();
    nl.hidden = wasLib; lib.replaceWith(nl);
    if (window.ResizeObserver) { const ro = new ResizeObserver(rescale); ro.observe($('#libPrev')); }
    renderLib();
  })().catch(e => { dppP = null; const m = $('#viewLib'); if (m) { m.textContent = ''; m.append(h('p', { class: 'hint', text: 'The library did not load. Refresh the page.' })); } throw e; }));
}
function boot() {
  if (/[?&]embed=1/.test(window.location.search)) document.documentElement.classList.add('embed');   /* shown inside a dashboard pop-up: only the panel */
  buildShell(); themeInit();
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMax(); }); document.addEventListener('click', onAct); document.addEventListener('change', onAct);
  window.addEventListener('resize', rescale);
  downloads = gatedDownloads(downloads);
  qbInit();
}
/* ---------- Question bank tab: the question bank's own page and code, loaded on first use ---------- */
let qbLoaded = false;
async function qbInit() {
  if (qbLoaded) return; qbLoaded = true;
  const host = $('#viewQb'); host.textContent = ''; host.append(h('div', { class: 'qbload' }, h('div', { class: 'spin' }), h('p', { text: 'Loading the question bank\u2026' })));
  try {
    const pre = window.__qbPre || {};
    const html = await (pre.html || fetch('qb/qb.b525.html').then(r => r.text()));
    await Promise.all([document.getElementById('kcss') ? null : fetch('katex.css').then(r => r.text()).then(c => { if (!document.getElementById('kcss')) { const st = h('style', { text: c }); st.id = 'kcss'; document.head.append(st); } }), window.AvantiBoot.katex()]).catch(() => {});
    host.innerHTML = '<div id="dash-root">' + html + '</div>';
    await window.AvantiBoot.loadScript(pre.js || ('qb/qb-all.b870.js?v=' + window.AvantiBoot.build));
    await window.__qbStart();
    try {   /* opened from a dashboard pop-up: open the panel (retrying until it shows), then tell the pop-up it is ready */
      const o = sessionStorage.getItem('avanti-qbopen');
      if (o) {
        sessionStorage.removeItem('avanti-qbopen'); let n = 0;
        const shown = () => { const el = o === 'syl' ? $('#viewSyl') : document.getElementById(o); return !!el && !el.hidden; };
        const ready = () => { try { if (window.parent !== window) window.parent.postMessage({ qbReady: 1 }, window.location.origin); } catch (e) { /* not in a pop-up */ } };
        const iv = setInterval(() => { if (shown() || ++n > 50) { clearInterval(iv); ready(); return; } if (o === 'syl') setTab('syl'); else { const b = document.querySelector('[data-qbpanel="' + o + '"]'); if (b) b.click(); } }, 300);
      }
    } catch (e) { /* optional */ }
  } catch (e) { qbLoaded = false; host.textContent = 'The question bank did not load. Refresh the page.'; }
}
/* the Mix DPP Maker of the dashboard: the same builder as the DPPs tab here, mounted inside the dashboard page */
let MK_INIT = false, MK_NODE = null;
/* only: 'P' the exams only (Create PYQs DPPs), 'N' the books only (Create Non-PYQs DPPs), '' everything (Mix DPP Maker) */
async function mountMaker(host, only) {
  if (!MK_INIT) { MK_INIT = true; const guard = e => { if (e.target.closest && e.target.closest('#guideBtn, #qbInfoBtn, #qbPop')) return; onAct(e); };   /* the dashboard handles its own top-bar buttons */
    document.addEventListener('click', guard); document.addEventListener('change', onAct); downloads = gatedDownloads(downloads); window.addEventListener('resize', rescale); }
  await ensureDpp(); await mathReady();
  const v = MK_NODE || (MK_NODE = $('#viewLib')); host.append(v); v.hidden = false; if (LS.only !== only) { LS.srcs = only === 'P' ? EXAMS.slice() : only === 'N' ? PUBS.slice() : EXAMS.concat(PUBS); LS.yrs = []; } LS.only = only || ''; renderLib(); setTimeout(rescale, 60); setTimeout(rescale, 400);
}
const keyExp = o => { const exp = !!(o.exp || o.explain); return { key: !!o.key || exp, exp }; };
window.AvantiTeacher = {
  start: o => { OPTS = o; boot(); },
  setTab: t => setTab(t), hideViews: () => hideViews(), toast: m => toast(m), guide: () => guideOpen(),
  /* the question bank (same data as the Question Bank, DPPs and PYQs tabs), for the test maker */
  bank: () => ensureDpp().then(() => ({ qs: BANK.all, byId: BYID, chapters: CHMAP })),
  /* saved worksheets: the same PDF / Word / PowerPoint export and share menu as DPPs (plan checks inside) */
  fill: (qs, o) => fillT(qs, o),   /* the text of these questions (dashboard: fetched by chapter or paper; /qbank: already there) */
  /* opts: { key, exp } or { explain }: explain (solutions / explanations) adds the answer key and then the explanations after it */
  exportIds: async (ids, title, kind, label, info, subLine, opts) => { await ensureDpp(); await mathReady(); await fillT(ids.map(i => BYID.get(i))); await figDims(ids.map(i => BYID.get(i))); let pages = idPages(ids, title, label, info, subLine, kind, !!(opts && opts.topics)); if (!pages.length) { toast('None of these questions is in the question bank now'); return; } if (opts) pages = pages.map(p => Object.assign({}, p, keyExp(opts))); doExport(kind, { pages, file: (opts && opts.file) || title, title, topics: !!(opts && opts.topics) }); },
  pdfIds: async (ids, title, label, info, subLine, opts) => { await ensureDpp(); await mathReady(); await fillT(ids.map(i => BYID.get(i))); await figDims(ids.map(i => BYID.get(i))); let pages = idPages(ids, title, label, info, subLine, 'pdf', !!(opts && opts.topics)); if (!pages.length) { toast('None of these questions is in the question bank now'); return null; } if (opts) pages = pages.map(p => Object.assign({}, p, keyExp(opts))); return pdfBlobOf({ pages, file: (opts && opts.file) || title }); },
  shareIds: async (btn, ids, title) => { await ensureDpp(); await mathReady(); await fillT(ids.map(i => BYID.get(i))); await figDims(ids.map(i => BYID.get(i))); const pages = idPages(ids, title); if (!pages.length) { toast('None of these questions is in the question bank now'); return; } shareFrom(btn, title, () => pdfBlobOf({ pages, file: title })); },
  math: node => math(node),
  viewHandout: (x, url) => viewHandout(x, url),
  mountMaker: (host, only) => mountMaker(host, only)
};


  /* the moment someone presses a download / print / Word / PowerPoint button, say so: the file itself takes a few seconds to prepare */
  try {
    document.addEventListener('click', e => {
      const b = e.target && e.target.closest ? e.target.closest('button, a, [role="menuitem"]') : null; if (!b) return;
      const lab = String(b.getAttribute('aria-label') || b.title || b.textContent || '').replace(/\s+/g, ' ').trim();
      if (document.body.classList.contains('ex-on') || b.closest('.ex')) return;   /* the test screen's Save / Save & next are not downloads */
      if (lab.length < 60 && /^(download|print)\b|^save (as )?(pdf|word|powerpoint|ppt|docx|pptx)\b|\b(download pdf|powerpoint|word file|\.docx|\.pptx)\b/i.test(lab)) toast('Preparing your file\u2026 it will start in a moment.');
    }, true);
  } catch (e) { /* optional */ }
})();
