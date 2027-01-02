/* The top bar and the footer of the two apps (/dashboard and /qbank) come from here, so they are always the same.
   Menu: Dashboard, DPPs, PYPs, Tests/Exams, Study (Learn, Textbook Solutions, Handouts, Games). Question Bank lives in the profile menu (the round icon on the right). */
(function () {
'use strict';
const { h } = window.AvantiUtil;
const ICON = {
  home: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/></svg>',
  sun: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/></svg>'
};
/* the cards of the Study menu, here and on the public pages (build_seo.py reads them from this file): [letter, name, address, short line, icon] */
const STUDY = [
  ['l', 'Learn (Tutorials)', '/learn', 'Lectures with proofs and moving graphics', '<path fill="#fff" d="M11.5 6.6C9.6 5.3 6.8 4.8 3.4 4.8v12.6c3.4 0 6.2.5 8.1 1.8z"/><path fill="#fff" opacity=".72" d="M12.5 6.6c1.9-1.3 4.7-1.8 8.1-1.8v12.6c-3.4 0-6.2.5-8.1 1.8z"/><path class="sm-flip" fill="#dbe7ff" d="M12.3 6.6c1.9-1.3 4.7-1.8 8.1-1.8v12.6c-3.4 0-6.2.5-8.1 1.8z"/>'],
  ['t', 'Textbook Solutions', '/textbook-solutions', 'NCERT and Exemplar, step by step', '<rect x="4.5" y="3" width="15" height="18" rx="2.6" fill="#fff"/><path d="M8 3v18" stroke="currentColor" stroke-width="1.5" opacity=".45"/><path class="sm-tick" d="M10.6 12.4l2.3 2.3 4.1-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'],
  ['h', 'Handouts', '/dashboard#d/handouts', 'Handwritten revision notes', '<path d="M5 3.4h9.4L18.6 7.6V20.6H5z" fill="#fff"/><path d="M14.4 3.4v4.2h4.2" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".5"/><path class="sm-ln" d="M7.6 11.4h8" stroke="currentColor" stroke-width="1.7"/><path class="sm-ln sm-ln2" d="M7.6 15.4h8" stroke="currentColor" stroke-width="1.7"/><g class="sm-pen"><path d="M15.6 15.4l.8-2.9 5-5 2.1 2.1-5 5z" fill="#3b2500" stroke="#fff" stroke-width=".8"/></g>'],
  ['g', 'Games', '/games', 'Play maths with your class', '<g class="sm-pad"><path d="M7.3 6.6h9.4a5.2 5.2 0 0 1 5.2 5.6l-.4 3.6a2.8 2.8 0 0 1-5 1.2L15 15.2H9L7.5 17a2.8 2.8 0 0 1-5-1.2l-.4-3.6a5.2 5.2 0 0 1 5.2-5.6z" fill="#fff"/><path d="M8 9v4M6 11h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle class="sm-b1" cx="15.4" cy="12.2" r="1.25" fill="#e11d74"/><circle class="sm-b2" cx="18" cy="9.9" r="1.25" fill="#2563eb"/></g>']
];
const card = ([k, n, u, s, d]) => h('a', { class: 'sm-a sm-' + k, href: u.replace('/dashboard#', 'dashboard#'), html: '<i class="sm-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="29" height="29" fill="none">' + d + '</svg></i><span><b>' + n + '</b><small>' + s + '</small></span>' });
/* [key, label, link]. Every item opens a dashboard page, on /dashboard and on /qbank alike; /qbank itself is only the Question Bank (profile menu). */
const NAV = [['dash', 'Dashboard', 'dashboard#d/'], ['pyq', 'PYQs', 'dashboard#d/pyq'], ['lib', 'DPPs/Exercises', 'dashboard#d/dpp'], ['tests', 'Tests/Exams', 'dashboard#/modes'], ['study', 'Study', STUDY]];
/* the Guide and Question Bank overview buttons, in the top bar of both apps */
const QB_ITEMS = [['heroov', 'Mathematics Bank: Question Counts'], ['overview', 'Chapter-wise Count'], ['syl', 'Syllabus Priority'], ['wchart', 'Chapter Weightage']];
/* on /dashboard (dash = true) the chart button opens the public page /maths; the menu of four panels is only for the Question Bank (/qbank) */
const tools = dash => [
  h('button', { type: 'button', class: 'tb-theme tb-guide', id: 'guideBtn', 'data-act': 'guide', title: 'Guide: what is in this site', 'aria-label': 'Guide: what is in this site', html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4.2 2.6c-.9.5-1.4 1.1-1.4 2.1"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/></svg>' }),
  h('button', { type: 'button', class: 'tb-theme tb-info', id: 'qbInfoBtn', 'data-act': 'qbinfo', 'aria-haspopup': dash ? 'dialog' : 'true', 'aria-expanded': dash ? null : 'false', title: dash ? 'Chapterwise analysis of all exams' : 'Question counts and charts', 'aria-label': dash ? 'Chapterwise analysis of all exams' : 'Question counts and charts', html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>' }),
  dash ? null : h('div', { class: 'tb-pop', id: 'qbPop', hidden: true, role: 'menu' }, QB_ITEMS.map(([k, t]) => k === 'syl' ? h('button', { type: 'button', class: 'tb-item', role: 'menuitemradio', 'aria-selected': 'false', 'aria-checked': 'false', 'data-act': 'tab', 'data-k': 'syl', text: t }) : h('button', { type: 'button', class: 'tb-item', role: 'menuitemradio', 'aria-selected': 'false', 'aria-checked': 'false', 'data-qbpanel': k, text: t })))].filter(Boolean);
const THEME_KEY = 'avanti-teacher-theme';
const head = () => h('div', { class: 'tb-head' }, h('img', { class: 'tb-logo', src: 'img/ankit-logo-dark-sm.png?v=922', alt: 'अंक-IT', width: 139, height: 52 }), h('h1', { class: 'tb-title', text: 'Mathematics Dashboard' }), h('span', { class: 'tb-sub', text: 'JEE, CET, NDA, IAT, PYPs, DPPs, Handouts' }));
const home = () => h('a', { class: 'tb-theme tb-home', id: 'homeBtn', href: '/', title: 'Home page', 'aria-label': 'Home page', html: ICON.home });
const themeBtn = () => h('button', { type: 'button', class: 'tb-theme', id: 'themeBtn', 'data-act': 'theme', 'aria-pressed': 'false' });
/* mode 'qbank': tab buttons handled by teacher.b870.js; mode 'dash': plain links. active = the key that is lit. */
function nav(mode, active) {
  return h('nav', { class: 'tb-menu' }, NAV.map(([k, t, to]) => {
    if (Array.isArray(to)) return h('details', { class: 'tb-dd', 'data-k': k }, h('summary', { class: 'tb', 'data-k': k, text: t }), h('div', { class: 'tb-pm sm' }, to.map(card)));   /* Study: opens under the mouse, with a tap or the keyboard */
    return h('a', { class: 'tb', href: to, 'data-k': k, 'aria-pressed': String(k === active), text: t });
  }), h('div', { class: 'tb-prof', id: 'tbProfile' }));
}
/* light / dark switch for the dashboard (on /qbank teacher.b870.js does the same job) */
function themeInit() {
  const can = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.querySelectorAll('.tb-dd').forEach(d => {
    let t = 0;
    if (can) {   /* the menu follows the mouse, like the menus of the public pages; a click on the word changes nothing */
      d.addEventListener('mouseenter', () => { clearTimeout(t); d.open = true; });
      d.addEventListener('mouseleave', () => { clearTimeout(t); t = setTimeout(() => { d.open = false; }, 160); });
      d.firstChild.addEventListener('click', e => { if (e.detail > 0) e.preventDefault(); });
    }
    d.lastChild.addEventListener('click', e => { if (e.target.closest('a')) d.open = false; });
  });
  document.addEventListener('click', e => { document.querySelectorAll('.tb-dd[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.tb-dd[open]').forEach(d => { d.open = false; d.firstChild.focus(); }); });
  const now = () => { const a = document.documentElement.getAttribute('data-theme'); if (a === 'dark' || a === 'light') return a; try { return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { return 'light'; } };
  const apply = m => { document.documentElement.setAttribute('data-theme', m); const b = document.getElementById('themeBtn'); if (b) { b.setAttribute('aria-pressed', String(m === 'dark')); const to = m === 'dark' ? 'light' : 'dark'; b.title = 'Switch to ' + to + ' mode'; b.setAttribute('aria-label', 'Switch to ' + to + ' mode'); b.innerHTML = m === 'dark' ? ICON.sun : ICON.moon; } };
  apply(now());
  const b = document.getElementById('themeBtn'); if (b) b.addEventListener('click', () => { const m = now() === 'dark' ? 'light' : 'dark'; apply(m); try { localStorage.setItem(THEME_KEY, m); } catch (e) { /* optional */ } });
}
const FOOT_CSS = '.app-foot{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px 14px;margin:28px auto 0;padding:14px 16px 20px;border-top:1px solid var(--color-border-line,rgba(128,128,128,.28));font-size:12px;line-height:1.4;letter-spacing:.02em;color:var(--color-fg-muted,#6b7280)}.app-foot .af-brand{font-weight:600;order:3;flex-basis:100%;text-align:center;margin-top:8px}.app-foot .af-ver::before{display:none!important}.app-foot .af-ver:not(:empty)::before,.app-foot .af-link:not(:empty)::before{content:"|";margin-right:14px;opacity:.45}.app-foot .qb-sstat-link{font:inherit;font-weight:600;color:inherit;text-decoration:none;cursor:pointer;border:0;padding:0}.app-foot .qb-sstat-link:hover{color:var(--color-fg,#111)}.app-foot .af-soc{order:4;flex-basis:100%;display:flex;justify-content:center;gap:8px;margin-top:6px}.app-foot .af-soc a{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:10px;color:inherit;text-decoration:none;background:var(--color-bg-subtle,rgba(128,128,128,.1))}.app-foot .af-soc a:hover{color:var(--color-fg,#111);background:var(--color-border-line,rgba(128,128,128,.22))}';
/* social channels (owner's order, 5 Dec 2026): the same list as the public pages (build_seo.py SOCIAL) */
const SOCIAL = [
  ['Instagram', 'https://www.instagram.com/unkganit', '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/>'],
  ['Facebook', 'https://www.facebook.com/unkganit', '<path fill="currentColor" d="M13.5 21v-7.5H16l.5-3h-3V8.6c0-.9.3-1.6 1.6-1.6h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.3H8v3h2.5V21z"/>'],
  ['YouTube', 'https://www.youtube.com/@unkganit', '<path fill="currentColor" d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>'],
  ['WhatsApp channel', 'https://whatsapp.com/channel/0029VbEKNRW9WtBwyAihHy0T', '<path fill="currentColor" d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.5 21.5l4.9-1.3A9.4 9.4 0 1 0 12 2.5zm0 17.1a7.7 7.7 0 0 1-3.9-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A7.7 7.7 0 1 1 12 19.6zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8.9-.3.2-.5 0a6.3 6.3 0 0 1-3.1-2.7c-.2-.4.2-.4.7-1.2.1-.1 0-.3 0-.4l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/>'],
  ['Email', 'mailto:unkganit@gmail.com', '<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m3.5 7 8.5 6 8.5-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'],
  ['Phone +91 84451 51733', 'tel:+918445151733', '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M5 3.5h3.2l1.6 4.2-2 1.3a11 11 0 0 0 5.2 5.2l1.3-2 4.2 1.6V17a2.5 2.5 0 0 1-2.7 2.5A15.5 15.5 0 0 1 2.5 6.2 2.5 2.5 0 0 1 5 3.5z"/>']
];
function social() {
  return h('span', { class: 'af-soc' }, SOCIAL.map(([n, u, d]) => h('a', { href: u, 'aria-label': n, title: n, target: /^(mailto|tel):/.test(u) ? null : '_blank', rel: /^(mailto|tel):/.test(u) ? null : 'noopener', html: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">' + d + '</svg>' })));
}
function footer() {
  if (!document.getElementById('app-foot-css')) { const st = document.createElement('style'); st.id = 'app-foot-css'; st.textContent = FOOT_CSS; document.head.append(st); }
  return h('footer', { class: 'app-foot', id: 'appFoot' },
    social(),
    h('span', { class: 'af-brand' }, 'Made with ', h('span', { class: 'af-heart', style: 'color:#e11d48', 'aria-label': 'love', text: '♥' }), ' by Ankit'),
    h('span', { class: 'af-ver', id: 'appFootSite' }), h('span', { class: 'af-ver', id: 'appFootVer' }), h('span', { class: 'af-link', id: 'appFootLink' }));
}
/* "Website v979 · 21 Nov 2026": tap it to see what changed in each version */
function footerInit() {
  const f = document.getElementById('appFootSite'), b = window.AvantiBoot; if (!f || !b) return;
  f.textContent = 'Website v' + b.build + ' · ' + b.released; f.setAttribute('role', 'button'); f.tabIndex = 0; f.title = 'See what changed in each version'; f.classList.add('af-click');
  const open = () => { if (window.AvantiPortal) window.AvantiPortal.showChangelog(); };
  f.addEventListener('click', open); f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
}
window.AvantiChrome = Object.freeze({ ICON, NAV, QB_ITEMS, SOCIAL, head, home, themeBtn, tools, nav, footer, footerInit, themeInit });
})();
