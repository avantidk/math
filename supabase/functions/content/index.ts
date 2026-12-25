// Supabase Edge Function: content
// The ONLY way a non-admin account can get a Premium file (practice questions, their solutions and figures, paid handouts,
// the Word / PowerPoint export code). Every request is checked again, at the moment it is made:
//   - the login must be valid and still active on its device (one computer, one phone, one tablet: content_allowed -> session_ok),
//   - the plan must allow the file now (a plan that ended is refused at once), and no test may be running (in_test),
// and only then is the file read from the private bucket with the service key and sent back. Nothing handed out works later
// or without a login: Supabase cannot make signed links for these files any more, because supabase/schema.sql
// (policy content_read) no longer lets ordinary accounts read the Premium paths directly.
//
//   GET /functions/v1/content?path=np/11M8.json      Authorization: Bearer <the user's access token>
//   -> the file (200), "not modified" (304, when If-None-Match matches), 401 (not signed in), 403 (not allowed), 404 (no such file)
//   Every answer of this function carries the header X-Content-Fn: 1 (boot.js uses it to tell "function not deployed yet" apart).
//
// Deploy: Supabase -> Edge Functions -> Deploy a new function -> Via Editor -> name it  content  -> paste this file -> Deploy.
//         Then open the function -> Details -> turn OFF "Verify JWT" (this function checks the login itself, through the database) -> Save.
// Secrets: none to add (SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase).
// Order: deploy this function FIRST, then run supabase/schema.sql (until then boot.js still reads the files directly).

const SUPABASE_URL = (Deno.env.get('SUPABASE_URL') ?? '').replace(/\/+$/, '');
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const ORIGIN = Deno.env.get('ALLOWED_ORIGIN') ?? 'https://unkganit.com';

const cors = {
  'Access-Control-Allow-Origin': ORIGIN,
  'Vary': 'Origin',
  'Access-Control-Allow-Headers': 'authorization, apikey, if-none-match, x-client-info',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Expose-Headers': 'ETag, X-Content-Fn',
  'X-Content-Fn': '1',
};
const fail = (status: number, msg: string) =>
  new Response(JSON.stringify({ error: msg }), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

// The same paths that schema.sql keeps away from direct reading (keep the two lists in step)
const GUARDED = /^(np\/|sol-np\/|qb\/data\/nonpyq\.json$|qb\/data\/figures-np\.json$|handouts\/|admin\/)/;

function keyHeaders(key: string): Record<string, string> {
  const h: Record<string, string> = { apikey: key };
  if (!key.startsWith('sb_secret_') && !key.startsWith('sb_publishable_')) h.Authorization = 'Bearer ' + key;   // the new key format goes in apikey only
  return h;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'GET') return fail(405, 'Only GET');

  const path = new URL(req.url).searchParams.get('path') ?? '';
  if (!path || path.length > 300 || path.includes('..') || path.startsWith('/') || !/^[A-Za-z0-9_\-./ ()&+,]+$/.test(path)) return fail(400, 'Bad path');
  if (!GUARDED.test(path)) return fail(400, 'This file is not served here');   // free files are read straight from Storage

  const auth = req.headers.get('Authorization') ?? '';
  if (!/^Bearer\s+\S+/.test(auth)) return fail(401, 'Not signed in');

  // 1. Is this login allowed to have this file right now? The database decides (content_allowed, with the user's own token).
  const rpc = await fetch(SUPABASE_URL + '/rest/v1/rpc/content_allowed', {
    method: 'POST',
    headers: { apikey: ANON_KEY, Authorization: auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_name: path }),
  });
  if (rpc.status === 401) return fail(401, 'Not signed in');
  if (!rpc.ok) return fail(403, 'Not allowed');
  if ((await rpc.json().catch(() => false)) !== true) return fail(403, 'Not allowed');

  // 2. Read it from the private bucket with the service key (an unchanged file answers 304, so a repeat visit costs almost nothing)
  const h: Record<string, string> = keyHeaders(SERVICE_KEY);
  const inm = req.headers.get('If-None-Match'); if (inm) h['If-None-Match'] = inm;
  const obj = await fetch(SUPABASE_URL + '/storage/v1/object/authenticated/content/' + path.split('/').map(encodeURIComponent).join('/'), { headers: h });
  if (obj.status === 304) return new Response(null, { status: 304, headers: { ...cors, ETag: obj.headers.get('ETag') ?? inm ?? '' } });
  if (obj.status === 400 || obj.status === 404) return fail(404, 'No such file');
  if (!obj.ok) return fail(502, 'Storage error ' + obj.status);
  return new Response(obj.body, {
    status: 200,
    headers: {
      ...cors,
      'Content-Type': obj.headers.get('Content-Type') ?? 'application/octet-stream',
      'ETag': obj.headers.get('ETag') ?? '',
      'Cache-Control': 'private, no-cache',   // the browser may keep it but must ask again each time (plan and test checks)
    },
  });
});
