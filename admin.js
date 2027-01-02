/* The admin's pages, loaded only for the admin (the server sends these rows to nobody else: admin_rows, admin_* in supabase/schema.sql).
     #/others  Other Tests Results: one row per person, all tests, one PDF with all reports to share
     #/users   All Users: accounts, tests, practice, downloads, games, payments and the Avanti list as tables (filters, sorting, search, pages, Excel) */
window.AvantiAdmin = (() => {
  'use strict';
  let K = null;
  const PAGE = 25, MAIL = x => x.email || (x.avanti_id ? 'Avanti ID ' + x.avanti_id : '—');
  const PLAN = { free: 'Free', trial: 'Free week', premium: 'Premium', staff: 'Staff', avanti: 'Avanti', notyet: 'Not signed in yet' };
  const dt = v => (v ? K.when(v) : '—'), dd = v => (v ? K.day(v) : '—');
  const cache = {}; const rows = async kind => cache[kind] || (cache[kind] = (await K.rpc('admin_rows', { p_kind: kind })) || []);

  /* one table for everything. cols: { k, t, get?, show?, num?, date? }; filters: { k, t, name?, get? }; the Excel file holds the filtered rows in the order shown */
  function table(list, o) {
    const { h } = K, S = { q: '', by: o.sort || o.cols[0].k, dir: o.dir || -1, page: 0, f: {} };
    const col = k => o.cols.find(c => c.k === k), val = (c, x) => (c.get ? c.get(x) : x[c.k]);
    const count = h('span', { class: 'pt-meta', role: 'status' }), tbody = h('tbody'), nav = h('nav', { class: 'pt-pager', 'aria-label': o.name + ': pages' });
    const shown = () => {
      const q = S.q.toLowerCase(), c = col(S.by);
      const l = list.filter(x => (o.filters || []).every(f => !S.f[f.k] || String(f.get ? f.get(x) : x[f.k] || '') === S.f[f.k]) && (!q || o.cols.some(y => !y.no && String(val(y, x) == null ? '' : val(y, x)).toLowerCase().includes(q))));
      return l.sort((a, b) => { const p = val(c, a), r = val(c, b); if (p == null || p === '') return r == null || r === '' ? 0 : 1; if (r == null || r === '') return -1;
        return S.dir * (c.num ? p - r : c.date ? new Date(p) - new Date(r) : String(p).localeCompare(String(r), 'en', { numeric: true, sensitivity: 'base' })); });
    };
    const ths = o.cols.map(c => c.no ? h('th', { class: 'pt-num', text: c.t }) : h('th', { 'aria-sort': 'none' }, h('button', { type: 'button', class: 'um-th', onclick: () => { if (S.by === c.k) S.dir = -S.dir; else { S.by = c.k; S.dir = c.num || c.date ? -1 : 1; } S.page = 0; draw(); } }, c.t, h('i', { 'aria-hidden': 'true' }))));
    const draw = () => {
      const l = shown(), pages = Math.max(1, Math.ceil(l.length / PAGE)); S.page = Math.min(S.page, pages - 1);
      ths.forEach((t, i) => { if (o.cols[i].no) return; const on = o.cols[i].k === S.by; t.setAttribute('aria-sort', on ? (S.dir > 0 ? 'ascending' : 'descending') : 'none'); t.querySelector('i').textContent = on ? (S.dir > 0 ? '▲' : '▼') : '↕'; });
      tbody.replaceChildren(...(l.length ? l.slice(S.page * PAGE, S.page * PAGE + PAGE).map((x, i) => h('tr', o.open ? { class: 'pt-click', tabindex: '0', onclick: () => o.open(x), onkeydown: e => { if (e.key === 'Enter' && e.target === e.currentTarget) o.open(x); } } : {}, o.cols.map(c => h('td', { class: c.num ? 'pt-num' : null }, c.no ? String(S.page * PAGE + i + 1) : c.show ? c.show(x) : c.date ? dt(val(c, x)) : val(c, x) == null || val(c, x) === '' ? '—' : String(val(c, x)))), o.act ? h('td', {}, o.act(x)) : null))
        : [h('tr', {}, h('td', { colspan: String(o.cols.length + 1) }, K.empty('Nothing found', 'Change the search or the filters.')))]));
      count.textContent = (l.length === list.length ? list.length : l.length + ' of ' + list.length) + (list.length === 1 ? ' row' : ' rows');
      K.pagerNav(nav, S.page, pages, p => { S.page = p; draw(); });
    };
    const fs = (o.filters || []).map(f => { const vals = [...new Set(list.map(x => String(f.get ? f.get(x) : x[f.k] || '')).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true })); if (vals.length < 2) return null;
      return h('select', { class: 'pt-in', 'aria-label': f.t, onchange: e => { S.f[f.k] = e.target.value; S.page = 0; draw(); } }, h('option', { value: '', text: f.t + ': all' }), vals.map(v => h('option', { value: v, text: f.name ? f.name(v) : v }))); });
    const excel = h('button', { type: 'button', class: 'btn', text: 'Export to Excel', onclick: async () => { excel.disabled = true; try { const l = shown(); await K.saveXlsx('ankit_' + o.name, o.cols.map(c => c.t), l.map((x, i) => o.cols.map(c => { const v = c.no ? i + 1 : val(c, x); return v == null || v === '' ? '' : c.num ? +v : c.date ? dt(v) : typeof v === 'number' ? v : String(v); }))); } catch (e) { K.toast(e.message); } excel.disabled = false; } });
    const el = h('div', { class: 'um-tab' }, h('div', { class: 'pt-frow' }, h('input', { type: 'search', class: 'pt-in pt-search', placeholder: 'Search in this table', 'aria-label': 'Search in this table', oninput: e => { S.q = e.target.value.trim(); S.page = 0; draw(); } }), fs, excel), count,
      h('div', { class: 'pt-tw' }, h('table', { class: 'pt-t um-t' }, h('thead', {}, h('tr', {}, ths, o.act ? h('th', {}) : null)), tbody)), nav);
    draw(); return el;
  }

  const who = [{ k: 'full_name', t: 'Name', show: x => K.h('b', { text: x.full_name || '—' }) }, { k: 'mobile', t: 'Phone' }, { k: 'email', t: 'Mail', get: MAIL }];
  const planCol = { k: 'plan', t: 'Plan', get: x => PLAN[x.plan] || x.plan, show: x => K.badge(PLAN[x.plan] || x.plan, x.plan === 'free' || x.plan === 'notyet' ? '' : x.plan === 'trial' ? 'mid' : 'ok') };
  const n = (k, t, show) => ({ k, t, num: true, show });
  const NO = { k: '_no', t: 'S. No.', num: true, no: true };   /* owner, 2 Jan 2027: every table of All Users starts with its date (Joined ...), then S. No. = the number of the row in the order shown */
  const TABS = {
    accounts: { t: 'Accounts', sort: 'registered_at', cols: () => [{ k: 'registered_at', t: 'Joined', date: true, show: x => dd(x.registered_at) }, NO, ...who, { k: 'occupation', t: 'What they do' }, { k: 'institute', t: 'School / College' }, { k: 'class', t: 'Class' }, planCol, { k: 'plan_until', t: 'Plan ends', date: true, show: x => dd(x.plan_until) }, { k: 'last_seen', t: 'Last seen', date: true }, n('tests', 'Tests'), n('avg_pct', 'Average %'), n('practice', 'Practised'), n('downloads', 'Downloads'), n('games', 'Games'), n('paid', 'Paid (Rs.)'), n('asked', 'Asked'), { k: 'heard_from', t: 'Heard from' }, { k: 'login', t: 'Sign-in' }],
      filters: [{ k: 'plan', t: 'Plan', name: v => PLAN[v] || v }, { k: 'occupation', t: 'What they do' }, { k: 'class', t: 'Class', name: v => (/^\d/.test(v) ? 'Class ' + v : v) }, { k: 'login', t: 'Sign-in' }, { k: 'heard_from', t: 'Heard from' }], open: x => person(x), note: 'Click a row to see the tests of this person and to give or end Premium. People of your Avanti list who have never signed in stand at the end.' },
    tests: { t: 'Tests', sort: 'submitted_at', cols: () => [{ k: 'submitted_at', t: 'Submitted', date: true }, NO, ...who, { k: 'title', t: 'Test' }, { k: 'by', t: 'Made by', get: x => (x.by_admin ? 'You (for everybody)' : 'The learner') }, n('score', 'Score'), n('max_score', 'Out of'), n('pct', '%'), n('correct', 'Correct'), n('wrong', 'Wrong'), n('skipped', 'Skipped'), { k: 'time_taken_sec', t: 'Time', num: true, show: x => K.mmss(x.time_taken_sec) }],
      filters: [{ k: 'by', t: 'Made by', get: x => (x.by_admin ? 'You (for everybody)' : 'The learner') }], open: x => { location.hash = '#/report/' + x.id; } },
    practice: { t: 'Practice', sort: 'last_at', cols: () => [{ k: 'last_at', t: 'Last time', date: true }, NO, ...who, n('questions', 'Questions'), n('correct', 'Correct'), n('tries', 'Tries'), n('pct', '% correct')] },
    downloads: { t: 'DPPs / Downloads', sort: 'day', cols: () => [{ k: 'day', t: 'Day', date: true, show: x => dd(x.day) }, NO, ...who, { k: 'kind', t: 'Kind' }, n('files', 'Files'), n('questions', 'Questions'), n('np_questions', 'Non-PYQs')], filters: [{ k: 'kind', t: 'Kind' }] },
    games: { t: 'Games', sort: 'created_at', cols: () => [{ k: 'created_at', t: 'Played', date: true }, NO, ...who, { k: 'game', t: 'Game' }, { k: 'mode', t: 'Mode' }, n('points', 'Points'), { k: 'won', t: 'Won', get: x => (x.won == null ? '' : x.won ? 'Yes' : 'No') }], filters: [{ k: 'game', t: 'Game' }] },
    payments: { t: 'Payments', sort: 'created_at', cols: () => [{ k: 'created_at', t: 'Started', date: true }, NO, ...who, n('amount', 'Rs.'), { k: 'status', t: 'Status' }, { k: 'payment_id', t: 'Payment' }, { k: 'order_id', t: 'Order' }, { k: 'error', t: 'Problem' }, { k: 'paid_at', t: 'Paid', date: true }], filters: [{ k: 'status', t: 'Status' }] },
    avanti: { t: 'Avanti list', sort: 'created_at', cols: () => [{ k: 'created_at', t: 'Added', date: true }, NO, { k: 'avanti_id', t: 'Avanti ID' }, { k: 'full_name', t: 'Name', show: x => K.h('b', { text: x.full_name || '—' }) }, { k: 'dob', t: 'Date of birth', date: true, show: x => dd(x.dob) }, { k: 'institute', t: 'School / College' }, { k: 'class', t: 'Class' }, { k: 'used', t: 'Signed in', get: x => (x.user_id ? 'Yes' : 'Not yet') }, { k: 'last_seen', t: 'Last seen', date: true }], filters: [{ k: 'used', t: 'Signed in', get: x => (x.user_id ? 'Yes' : 'Not yet') }, { k: 'class', t: 'Class' }] }
  };
  /* all people: the accounts, then those of the Avanti list who have never signed in (owner's order, 2 Jan 2027: the number must hold both) */
  const everybody = async () => { const [a, l] = await Promise.all([rows('accounts'), rows('avanti')]); return a.concat(l.filter(x => !x.user_id).map(x => ({ id: null, full_name: x.full_name, avanti_id: x.avanti_id, institute: x.institute, class: x.class, plan: 'notyet', login: 'Not signed in yet' }))); };
  async function users(tab) {
    tab = TABS[tab] ? tab : 'accounts';
    const { h } = K, T = TABS[tab], list = await K.fresh(tab === 'accounts' ? everybody() : rows(tab));
    const tabs = h('div', { class: 'um-tabs', role: 'tablist' }, Object.keys(TABS).map(k => h('a', { role: 'tab', 'aria-selected': String(k === tab), href: '#/users/' + k, text: TABS[k].t })));
    const acc = tab === 'accounts' ? h('div', { class: 'pt-stats pt-stats-c' }, K.stat('All people', list.length), K.stat('Have signed in', list.filter(x => x.id).length), K.stat('Not signed in yet', list.filter(x => !x.id).length), K.stat('Free week', list.filter(x => x.plan === 'trial').length), K.stat('Premium', list.filter(x => x.plan === 'premium').length), K.stat('Paid by themselves', list.filter(x => +x.paid > 0).length), K.stat('Seen in the last 7 days', list.filter(x => x.last_seen && Date.now() - new Date(x.last_seen) < 7 * 864e5).length)) : null;
    K.show(K.head('All Users', 'Everything about all accounts. Only you can open this page.'), tabs, acc,
      K.card(tab === 'avanti' ? avantiTools() : null, T.note ? h('p', { class: 'pt-hint', text: T.note }) : null, table(list.slice(), { name: tab, cols: T.cols(), filters: T.filters, sort: T.sort, open: T.open })));
    const on = tabs.querySelector('[aria-selected="true"]'); if (on) tabs.scrollLeft = on.offsetLeft - 20;
  }

  /* ---------- the Avanti list: these students sign in with ID and date of birth and have Premium free ---------- */
  function avantiTools() {
    const { h } = K, msg = h('div', { role: 'status' });
    const F = [['avanti_id', 'Avanti ID'], ['dob', 'Date of birth', 'date'], ['full_name', 'Full name'], ['institute', 'School / College'], ['class', 'Class']].map(([k, t, ty]) => [k, h('input', { class: 'pt-in', type: ty || 'text', 'aria-label': t, placeholder: t, title: t, maxlength: '160' })]);
    const add = async list => { try { const r = await K.rpc('admin_add_avanti', { p_rows: list }); delete cache.avanti; const bad = r.problems || [];
      if (!bad.length) { K.toast(r.saved + ' saved.'); await users('avanti'); return; }
      msg.replaceChildren(h('p', { class: 'pt-msg', text: r.saved + ' saved. Not saved: ' + bad.length }), h('ul', { class: 'pt-hint' }, bad.slice(0, 20).map(b => h('li', { text: typeof b === 'string' ? b : [b.avanti_id || b.row, b.problem || b.error].filter(Boolean).join(': ') }))));
    } catch (x) { msg.replaceChildren(h('p', { class: 'pt-msg bad', text: x.message })); } };
    const iso = v => { if (v instanceof Date) return new Date(v.getTime() + 12 * 36e5).toISOString().slice(0, 10); const m = /^\s*(\d{1,2})[./-](\d{1,2})[./-](\d{4})\s*$/.exec(String(v || '')); return m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : String(v || '').trim(); };
    const file = h('input', { type: 'file', accept: '.xlsx,.xls,.csv', hidden: true, onchange: async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      try { await K.loadXlsx(); const wb = window.XLSX.read(await f.arrayBuffer(), { cellDates: true }), l = window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
        const key = s => String(s).toLowerCase().replace(/[^a-z]/g, ''), pick = (r, names) => { const k = Object.keys(r).find(x => names.includes(key(x))); return k == null ? '' : r[k]; };
        const out = l.map(r => ({ avanti_id: String(pick(r, ['avantiid', 'studentid', 'id'])).trim(), dob: iso(pick(r, ['dateofbirth', 'dob', 'birthdate'])), full_name: String(pick(r, ['fullname', 'name', 'studentname'])).trim(), institute: String(pick(r, ['schoolcollege', 'school', 'college', 'institute'])).trim(), class: String(pick(r, ['class', 'grade'])).trim() })).filter(r => r.avanti_id || r.full_name);
        if (!out.length) throw new Error('No rows found. The first line of the file needs the headings Avanti ID, Date of birth, Full name, School, Class.');
        if (await K.confirmBox('Add ' + out.length + ' students?', 'They can sign in with their Avanti ID and date of birth and have Premium free.', 'Add')) await add(out);
      } catch (x) { msg.replaceChildren(h('p', { class: 'pt-msg bad', text: x.message })); } } });
    const sample = () => K.saveXlsx('avanti_students', ['Avanti ID', 'Date of birth', 'Full name', 'School', 'Class'], [['1234567890', '15-08-2009', 'Asha Kumari', 'JNV Example', '11']]).catch(x => K.toast(x.message));
    const locked = h('div'); K.rpc('admin_locked_avanti').then(l => { if (!l || !l.length) return; locked.replaceChildren(h('h3', { text: 'Blocked after too many wrong tries' }), h('ul', { class: 'um-lock' }, l.map(x => { const id = x.avanti_id || x; return h('li', {}, h('span', { text: id + (x.full_name ? ' · ' + x.full_name : '') }), h('button', { type: 'button', class: 'btn', text: 'Unblock', onclick: async () => { try { await K.rpc('admin_unlock_avanti', { p_id: id }); K.toast('Unblocked.'); users('avanti'); } catch (e) { K.toast(e.message); } } })); }))); }).catch(() => {});
    return h('details', { class: 'um-add' }, h('summary', { text: 'Add Avanti students' }), h('p', { class: 'pt-hint', text: 'They sign in with ID and date of birth and have Premium free.' }),
      h('form', { class: 'pt-frow', onsubmit: e => { e.preventDefault(); add([Object.fromEntries(F.map(([k, i]) => [k, i.value.trim()]))]); } }, F.map(x => x[1]), h('button', { type: 'submit', class: 'btn pri', text: 'Add' })),
      h('div', { class: 'pt-actions' }, h('button', { type: 'button', class: 'btn', text: 'Add from an Excel file', onclick: () => file.click() }), file, h('button', { type: 'button', class: 'btn', text: 'Sample file', onclick: sample })), msg, locked);
  }

  /* ---------- one person ---------- */
  async function person(x) {
    if (!x.id) { K.toast((x.full_name || 'This person') + ' has not signed in yet. Results appear here after the first login.'); return; }
    const { h } = K; K.show(K.loading());
    let l; try { l = (await K.rpc('learner_attempts', { p_user: x.id })) || []; } catch (e) { K.show(K.errorBox(e.message)); return; }
    const sel = h('select', { class: 'pt-in', 'aria-label': 'Plan' }, [['free', 'Free'], ['premium', 'Premium until the date'], ['avanti', 'Premium free, without an end (Avanti)']].map(([v, t]) => h('option', { value: v, text: t }))); sel.value = x.plan === 'avanti' ? 'avanti' : x.plan === 'premium' ? 'premium' : 'free';
    const until = h('input', { type: 'date', class: 'pt-in', 'aria-label': 'Premium until', value: x.plan === 'premium' && x.plan_until ? String(x.plan_until).slice(0, 10) : new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10) });
    const save = h('button', { type: 'button', class: 'btn pri', text: 'Save plan', onclick: async () => { save.disabled = true; try { await K.rpc('admin_set_plan', { p_user: x.id, p_plan: sel.value, p_until: sel.value === 'premium' ? until.value : null }); delete cache.accounts; K.toast('Saved.'); const r = (await rows('accounts')).find(y => y.id === x.id); await person(r || x); } catch (e) { K.toast(e.message); save.disabled = false; } } });
    const kv = [['Phone', x.mobile], ['Mail', MAIL(x)], ['What they do', x.occupation], ['School / College', x.institute], ['Class', x.class], ['Joined', dd(x.registered_at)], ['Last seen', dt(x.last_seen)], ['Practised questions', x.practice], ['Downloads', x.downloads], ['Games', x.games], ['Paid', x.paid ? 'Rs. ' + K.num(x.paid, 0) : '']];
    K.show(h('div', { class: 'pt-rep-top' }, h('a', { class: 'pt-back', href: '#/users', text: '‹ All Users', onclick: e => { e.preventDefault(); if (location.hash === '#/users' || location.hash === '#/users/accounts') users('accounts'); else location.hash = '#/users'; } }), K.head(x.full_name || MAIL(x), 'Plan: ' + (PLAN[x.plan] || x.plan) + (x.plan_until ? ' until ' + dd(x.plan_until) : ''), l.length ? shareBtn(x, true) : null)),
      h('div', { class: 'pt-grid2' }, K.card(h('h2', { text: 'Details' }), h('dl', { class: 'um-kv' }, kv.flatMap(([a, b]) => [h('dt', { text: a }), h('dd', { text: b == null || b === '' ? '—' : String(b) })]))),
        x.plan === 'staff' ? K.card(h('h2', { text: 'Plan' }), h('p', { class: 'pt-hint', text: 'Avanti staff: Premium is included.' })) : K.card(h('h2', { text: 'Give or end Premium' }), sel, until, h('div', { class: 'pt-actions' }, save))),
      K.card(h('h2', { text: 'Tests' }), tests(l)));
  }
  const tests = l => (l.length ? table(l.slice(), { name: 'tests_of_one_user', sort: 'submitted_at', cols: [{ k: 'title', t: 'Test' }, { k: 'submitted_at', t: 'Submitted', date: true }, { k: 'score', t: 'Score', num: true, show: y => K.num(y.score, 2) + ' / ' + K.num(y.max_score, 2) }, { k: 'pct', t: '%', num: true, get: y => (+y.max_score ? Math.round(1000 * y.score / y.max_score) / 10 : null) }, n('correct', 'Correct'), n('wrong', 'Wrong'), n('skipped', 'Skipped'), { k: 'time_taken_sec', t: 'Time', num: true, show: y => K.mmss(y.time_taken_sec) }, { k: 'by', t: 'Made by', get: y => (y.by_admin ? 'You (for everybody)' : 'The learner') }], open: y => { location.hash = '#/report/' + y.id; } }) : K.empty('No tests yet', 'The tests of this person appear here after they are submitted.'));

  /* ---------- Other Tests Results ---------- */
  const SHARE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.4 10.7l7.2-4.3M8.4 13.3l7.2 4.3"/></svg>';
  const shareBtn = (x, text) => K.h('button', { type: 'button', class: 'btn' + (text ? '' : ' pt-iconbtn'), title: 'Share the results of ' + (x.full_name || 'this person'), 'aria-label': 'Share the results of ' + (x.full_name || 'this person'), onclick: e => { e.stopPropagation(); share(x); } }, K.h('span', { html: SHARE }), text ? 'Share results' : null);
  async function others(id) {
    const { h } = K, all = await K.fresh(rows('accounts')), me = K.P().id;
    if (id) { const x = all.find(y => y.id === id); if (!x) { location.replace('#/others'); return; } const l = (await K.fresh(K.rpc('learner_attempts', { p_user: id }))) || [];
      K.show(h('div', { class: 'pt-rep-top' }, h('a', { class: 'pt-back', href: '#/others', text: '‹ Other Tests Results' }), K.head(x.full_name || MAIL(x), [x.mobile, MAIL(x)].filter(Boolean).join(' · '), l.length ? shareBtn(x, true) : null)), K.card(tests(l))); return; }
    const list = all.filter(x => x.tests > 0 && x.id !== me);
    K.show(K.head('Other Tests Results', 'Everybody who has taken a test. Click a name to see all tests, or share all reports as one PDF.'), K.card(list.length ? table(list, { name: 'test_results', sort: 'last_test',
      cols: [...who, n('tests', 'Tests'), { k: 'avg_pct', t: 'Average', num: true, show: x => K.pct(x.avg_pct) }, { k: 'last_test', t: 'Last test', date: true }], filters: [{ k: 'class', t: 'Class', name: v => (/^\d/.test(v) ? 'Class ' + v : v) }, { k: 'plan', t: 'Plan', name: v => PLAN[v] || v }], open: x => { location.hash = '#/others/' + x.id; }, act: x => shareBtn(x) }) : K.empty('No results yet', 'Results of other people appear here after they submit a test.')));
  }

  /* One PDF with the reports of all tests of a person: first say what it holds, then make it, then the phone's share sheet (or the download) */
  async function share(x) {
    const { h } = K, l = ((await K.rpc('learner_attempts', { p_user: x.id }).catch(e => { K.toast(e.message); return null; })) || []); if (!l.length) { K.toast('No submitted tests yet.'); return; }
    const name = x.full_name || 'Learner', st = h('p', { class: 'pt-msg', role: 'status' });
    K.modal('Share the results of ' + name, h('div', { class: 'pt-form' }, h('p', { text: 'One PDF with ' + l.length + ' test' + (l.length === 1 ? '' : 's') + ': name, a summary of all tests, and for each test the score, the chapters and every question with its result.' }), h('p', { class: 'pt-hint', text: 'Phone number and mail address are NOT in the file.' }), st),
      [{ text: 'Cancel', onclick: () => {} }, { text: 'Make the PDF', pri: true, onclick: close => { (async () => { try { const f = await reportPdf(name, l, t => { st.textContent = t; }); close(); K.shareReady(f.blob, f.file, 'Test results of ' + name); } catch (e) { st.textContent = e.message || 'The PDF could not be made.'; st.className = 'pt-msg bad'; } })(); return false; } }]);
  }
  async function reportPdf(name, list, say) {
    await window.AvantiBoot.loadScript('vendor/jspdf-2.5.1.umd.min.js');
    const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true }), W = 210, M = 14; let y = 18;
    const room = k => { if (y + k > 282) { doc.addPage(); y = 18; } };
    /* the PDF's own letters are Latin only: a name or title in another script is drawn as a picture */
    const put = (t, px, py, size, bold, max) => { t = String(t == null ? '' : t).replace(/\\[()]/g, '').replace(/[−–—]/g, '-').replace(/[’‘]/g, "'"); 
      if (/^[\x20-\x7e\xa0-\xff]*$/.test(t)) { doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); if (max) { const w = doc.splitTextToSize(t, max); t = w.length > 1 ? w[0].replace(/\s*\S{0,3}$/, '') + '...' : w[0]; } doc.text(t, px, py); return; }
      const k = 8, mm = size * 0.3528, c = document.createElement('canvas'), g = c.getContext('2d'), f = (bold ? '700 ' : '400 ') + Math.round(mm * k) + 'px Inter, sans-serif'; g.font = f; c.width = Math.ceil(g.measureText(t).width) + 4; c.height = Math.ceil(mm * k * 1.6); g.font = f; g.fillStyle = '#111'; g.textBaseline = 'alphabetic'; g.fillText(t, 1, mm * k * 1.15);
      const w = Math.min(c.width / k, max || W - M - px); doc.addImage(c.toDataURL('image/png'), 'PNG', px, py - mm * 1.15 * (w / (c.width / k)), w, c.height / k * (w / (c.width / k))); };
    const line = () => { doc.setDrawColor(170); doc.line(M, y, W - M, y); };
    const row = (cells, xs, size, bold, maxs) => { cells.forEach((t, i) => put(t, xs[i], y, size, bold, maxs && maxs[i])); };
    const P = a => (+a.max_score ? 100 * a.score / a.max_score : 0), D = a => K.day(a.submitted_at);
    put('Test results', M, y, 18, true); y += 9; put(name, M, y, 14, true, 180); y += 7;
    const avg = list.reduce((s, a) => s + P(a), 0) / list.length, C = list.reduce((s, a) => s + (+a.correct || 0), 0), Wr = list.reduce((s, a) => s + (+a.wrong || 0), 0);
    put(list.length + ' test' + (list.length === 1 ? '' : 's') + '   |   average ' + K.num(avg, 1) + '%   |   best ' + K.num(Math.max(...list.map(P)), 1) + '%   |   accuracy ' + (C + Wr ? K.num(100 * C / (C + Wr), 1) + '%' : '-'), M, y, 10.5); y += 9;
    const X0 = [M, 24, 112, 140, 168], head = () => { row(['No.', 'Test', 'Date', 'Score', 'Percent'], X0, 10, true); y += 2; line(); y += 5; }; head();
    list.forEach((a, i) => { if (y > 276) { doc.addPage(); y = 18; head(); } row([i + 1, a.title, D(a), K.num(a.score, 2) + ' / ' + K.num(a.max_score, 2), K.num(P(a), 1) + '%'], X0, 9.5, false, [8, 84, 26, 27, 24]); y += 6; });
    const RES = { correct: 'Correct', partial: 'Partly correct', wrong: 'Wrong', skipped: 'Not answered' };
    for (let i = 0; i < list.length; i++) {
      say('Report ' + (i + 1) + ' of ' + list.length + '…');
      const R = await K.rpc('attempt_report', { p_attempt: list[i].id }), a = R.attempt, its = R.items || [];
      doc.addPage(); y = 18; put((i + 1) + '. ' + list[i].title, M, y, 14, true, 182); y += 7;
      put('Submitted ' + D(a) + '   |   ' + R.test.n_questions + ' questions   |   ' + R.test.duration_min + ' minutes', M, y, 10); y += 7;
      put('Score ' + K.num(a.score, 2) + ' / ' + K.num(a.max_score, 2) + '  (' + K.num(P(a), 1) + '%)', M, y, 12, true); y += 6;
      put(a.correct + ' correct   |   ' + a.wrong + ' wrong   |   ' + a.skipped + ' not answered   |   time ' + K.mmss(a.time_taken_sec) + (R.rank && R.rank.overall && R.rank.overall_of > 1 ? '   |   rank ' + R.rank.overall + ' of ' + R.rank.overall_of : ''), M, y, 10); y += 9;
      const ch = new Map(); its.forEach(q => { const c = ch.get(q.chapter || 'Other') || ch.set(q.chapter || 'Other', { n: 0, c: 0, w: 0, m: 0 }).get(q.chapter || 'Other'); c.n++; if (q.status === 'correct' || q.status === 'partial') c.c++; if (q.status === 'wrong') c.w++; c.m += +q.marks || 0; });
      const X1 = [M, 118, 142, 162, 182]; row(['Chapter', 'Questions', 'Correct', 'Wrong', 'Marks'], X1, 10, true); y += 2; line(); y += 5;
      [...ch].forEach(([t, c]) => { room(6); row([t, c.n, c.c, c.w, K.num(c.m, 2)], X1, 9.5, false, [100]); y += 5.6; }); y += 5; room(20);
      const X2 = [M, 26, 112, 144, 164, 182], qh = () => { row(['Q', 'Chapter', 'Result', 'Marks', 'Time'], X2, 10, true); y += 2; line(); y += 5; }; qh();
      its.forEach(q => { if (y > 278) { doc.addPage(); y = 18; qh(); } row([q.pos, q.chapter || 'Other', RES[q.status] || q.status, q.marks == null ? '-' : (q.marks > 0 ? '+' : '') + K.num(q.marks, 2), K.mmss(q.time_sec || 0)], X2, 9.5, false, [10, 84]); y += 5.4; });
    }
    const N = doc.getNumberOfPages(); for (let p = 1; p <= N; p++) { doc.setPage(p); doc.setTextColor(110); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.text('unkganit.com', M, 291); doc.text('Page ' + p + ' of ' + N, W - M, 291, { align: 'right' }); doc.setTextColor(0); }
    return { blob: doc.output('blob'), file: (name.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'learner') + '_test_results.pdf', pages: N };
  }
  return { page: (kit, page, arg) => { K = kit; Object.keys(cache).forEach(k => delete cache[k]); return page === 'others' ? others(arg) : users(arg); }, reportPdf: (kit, a, b, c) => { K = kit; return reportPdf(a, b, c); } };
})();
