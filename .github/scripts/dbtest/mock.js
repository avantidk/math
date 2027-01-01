/* A pretend Supabase for tests in a browser (Playwright): answers /rest/v1, /auth/v1, /functions/v1 and /storage/v1 from a local Postgres database (stub_db.sql, schema.sql, seed.sql; README there).
   Use: const M = require('./mock.js')('<database>'); const page = await M.as(browser, <seed user number or null>, {viewport, theme}); page.goto('http://localhost:8123/dashboard') */
const { spawn } = require('child_process'); const fs = require('fs');
const HOST = 'usehxhvzhdbcmnmqaxoo.supabase.co', FILES = process.env.NP_FILES || '';   // NP_FILES: a folder with copies of the private files (never committed)
module.exports = function (db) {
  const lit = v => v === null || v === undefined ? 'null' : "'" + (typeof v === 'object' ? JSON.stringify(v) : String(v)).replace(/'/g, "''") + "'";
  const arr = v => v === null ? 'null' : "'{" + v.map(x => '"' + String(x).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"').join(',').replace(/'/g, "''") + "}'";
  let types = null;
  function psql(sql) { return new Promise((res, rej) => { const p = spawn('sudo', ['-u', 'postgres', 'psql', '-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-d', db]); let o = '', e = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => e += d); p.on('close', c => c ? rej(new Error((/ERROR:\s*(.*)/.exec(e) || [, e])[1])) : res(o)); p.stdin.end(sql); }); }
  const uidOf = n => '00000000-0000-0000-0000-0000000000' + String(n).padStart(2, '0');
  const sessOf = uid => '11111111-1111-1111-1111-1111111111' + uid.slice(-2);   /* one login per account, so several accounts can be tested at once */
  const wrap = (uid, sql, sess = uid && sessOf(uid)) => `begin; select set_config('request.jwt.claims', ${lit(uid ? { sub: uid, role: 'authenticated', session_id: sess } : { role: 'anon' })}, true) \\g /dev/null\nset local role ${uid ? 'authenticated' : 'anon'};\n${sql};\ncommit;`;
  async function typeOf(fn, a) { if (!types) types = (await psql("select proname || '|' || unnest(proargnames) || '|' || format_type(unnest(proargtypes::oid[]), null) from pg_proc where pronamespace='public'::regnamespace and pronargs>0 and array_length(proargnames,1)=pronargs")).split('\n'); const r = types.find(x => x.startsWith(fn + '|' + a + '|')); return r ? r.split('|')[2] : 'text'; }
  async function rest(uid, method, path, q, body, hdr) {
    const J = s => ({ status: 200, body: s.trim() || 'null' });
    if (path.startsWith('rpc/')) {
      const fn = path.slice(4), args = []; for (const k of Object.keys(body || {})) { const t = await typeOf(fn, k); args.push(`${k} => ${/\[\]$/.test(t) && Array.isArray(body[k]) ? arr(body[k]) : lit(body[k])}::${t}`); }
      return J(await psql(wrap(uid, `select coalesce(to_json(public.${fn}(${args.join(',')}))::text,'null')`)));
    }
    const wh = [], one = /vnd.pgrst.object/.test(hdr.accept || ''); let sel = q.get('select') || '*', ord = '', lim = '';
    for (const [k, v] of q) { if (k === 'select' || k === 'columns') continue; if (k === 'order') ord = ' order by ' + v.replace(/\.(asc|desc)/g, ' $1'); else if (k === 'limit') lim = ' limit ' + (+v); else { const m = /^(eq|neq|is)\.(.*)$/.exec(v); if (m) wh.push(`${k} ${m[1] === 'eq' ? '=' : m[1] === 'neq' ? '<>' : 'is'} ${m[1] === 'is' ? m[2] : lit(m[2])}`); } }
    const w = wh.length ? ' where ' + wh.join(' and ') : ''; let sql;
    if (method === 'GET') sql = `select coalesce(json_agg(t),'[]') from (select ${sel} from public.${path}${w}${ord}${lim}) t`;
    else { const ret = `returning ${sel}`; const rows = Array.isArray(body) ? body : [body]; const val = v => Array.isArray(v) && v.every(x => typeof x === 'string') ? arr(v) : lit(v);
      if (method === 'POST') { const ks = Object.keys(rows[0]); sql = `with t as (insert into public.${path} (${ks.join(',')}) values ${rows.map(r => '(' + ks.map(k => val(r[k])).join(',') + ')').join(',')} ${ret}) select coalesce(json_agg(t),'[]') from t`; }
      if (method === 'PATCH') sql = `with t as (update public.${path} set ${Object.keys(body).map(k => k + '=' + val(body[k])).join(',')}${w} ${ret}) select coalesce(json_agg(t),'[]') from t`;
      if (method === 'DELETE') sql = `with t as (delete from public.${path}${w} ${ret}) select coalesce(json_agg(t),'[]') from t`; }
    const o = JSON.parse(await psql(wrap(uid, sql)) || '[]'); return { status: 200, body: JSON.stringify(one ? o[0] || null : o) };
  }
  const log = [];
  async function as(browser, n, o) {
    o = o || {}; const uid = n ? uidOf(n) : null, sess = uid && sessOf(uid); const b64 = x => Buffer.from(JSON.stringify(x)).toString('base64url'); const exp = Math.floor(Date.now() / 1000) + 86400;
    let u = null; if (uid) { const r = (await psql(`select json_build_object('id',id,'email',email,'user_metadata',raw_user_meta_data,'app_metadata',raw_app_meta_data) from auth.users where id='${uid}'`)).trim(); u = JSON.parse(r); u.aud = 'authenticated'; await psql(`insert into auth.sessions values('${sess}','${uid}') on conflict (id) do update set user_id=excluded.user_id`); }
    const c = await browser.newContext(Object.assign({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block', acceptDownloads: true }, o.ctx || {}, o.viewport ? { viewport: o.viewport } : {}));
    const ses = u && { access_token: b64({ alg: 'HS256' }) + '.' + b64({ sub: uid, role: 'authenticated', session_id: sess, exp }) + '.x', refresh_token: 'r', token_type: 'bearer', expires_in: 86400, expires_at: exp, user: u };
    await c.addInitScript(([s, t]) => { if (s && !sessionStorage.getItem('mock-in')) { localStorage.setItem('sb-usehxhvzhdbcmnmqaxoo-auth-token', JSON.stringify(s)); sessionStorage.setItem('mock-in', '1'); } if (t) localStorage.setItem('avanti-teacher-theme', t); }, [ses, o.theme || '']);
    await c.route(x => x.hostname === HOST, async r => {
      const q = r.request(), x = new URL(q.url()), p = x.pathname, cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*', 'content-type': 'application/json' };
      const go = (status, body, h) => r.fulfill({ status, body, headers: Object.assign({}, cors, h) }).catch(() => {});
      if (q.method() === 'OPTIONS') return go(200, '');
      try {
        if (p.startsWith('/rest/v1/')) { let b = null; try { b = q.postDataJSON(); } catch (e) { b = null; } const a = await rest(q.headers().authorization && uid && q.headers().authorization.includes('.') ? uid : null, q.method(), p.slice(9), x.searchParams, b, q.headers()); return go(a.status, a.body); }
        if (p.startsWith('/auth/v1/user')) return go(200, JSON.stringify(u)); if (p.startsWith('/auth/v1/token')) return go(200, JSON.stringify(ses)); if (p.startsWith('/auth/v1/')) return go(200, '{}');
        const f = p.startsWith('/functions/v1/content') ? x.searchParams.get('path') : p.startsWith('/storage/') && /content\/(.+)$/.exec(p) ? decodeURIComponent(/content\/(.+)$/.exec(p)[1]) : null;
        if (f) { const ok = (await psql(wrap(uid, `select public.content_allowed(${lit(f)})`))).trim() === 't'; const h = { 'X-Content-Fn': '1', 'content-type': /pdf$/.test(f) ? 'application/pdf' : 'application/json' }; if (!ok) return go(403, '{}', h); if (!fs.existsSync(FILES + '/' + f)) return go(404, '{}', h); return go(200, fs.readFileSync(FILES + '/' + f), h); }
        log.push(p); return go(200, '{}');
      } catch (e) { const m = String(e.message || e); if (!o.quiet) console.log('  [db]', p.slice(9), m.slice(0, 160)); return go(400, JSON.stringify({ message: m, code: 'P0001' })); }
    });
    await c.route(x => !['localhost', HOST].includes(x.hostname) && /^http/.test(x.protocol), r => r.abort());
    const g = await c.newPage(); g.on('pageerror', e => console.log('  [page error]', String(e).slice(0, 300))); return g;
  }
  return { as, psql, uid: uidOf, log };
};
