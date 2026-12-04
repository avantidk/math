// Supabase Edge Function: telegram-login
// "Continue with Telegram" (owner's order, 5 Dec 2026). The Telegram Login Widget on the website hands the browser a signed
// set of fields (id, first_name, last_name, username, photo_url, auth_date, hash). This function checks the signature with the
// bot token (https://core.telegram.org/widgets/login#checking-authorization), then finds or makes the account whose
// profiles.telegram_id is that Telegram id and returns a one-time sign-in token (the same kind as avanti-login).
// Telegram gives no email: the account gets a placeholder address tg<id>@telegram.invalid that is never shown or mailed,
// and its profile keeps email = null and telegram_id = <id> (handle_new_user in schema.sql).
//
// Deploy: Supabase → Edge Functions → Deploy a new function → Via Editor → name it  telegram-login → paste this file → Deploy.
//         Then open the function → Details → turn OFF "Verify JWT" (Enforce JWT) → Save.
// Secret (Supabase → Edge Functions → Secrets): TELEGRAM_BOT_TOKEN = the token BotFather gave for the login bot.
//         Never put the token in the repository or in the website code.

import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN') ?? '';
const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const ORIGIN = Deno.env.get('ALLOWED_ORIGIN') ?? 'https://unkganit.com';
const cors = {
  'Access-Control-Allow-Origin': ORIGIN,
  'Vary': 'Origin',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
function sameHex(a: string, b: string) {   // constant-time comparison
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function validSignature(f: Record<string, string>) {
  // data-check-string: every field except hash, "key=value", sorted by key, joined by \n; key = SHA-256(bot token); sign with HMAC-SHA-256
  const check = Object.keys(f).filter((k) => k !== 'hash').sort().map((k) => `${k}=${f[k]}`).join('\n');
  const secret = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(BOT_TOKEN));
  const key = await crypto.subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(check));
  return sameHex(hex(sig), String(f.hash || '').toLowerCase());
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Use POST' }, 405);
  const origin = req.headers.get('origin');
  if (origin && origin !== ORIGIN) return json({ error: 'Not allowed' }, 403);
  if (!BOT_TOKEN) return json({ error: 'Telegram sign-in is not set up yet.' }, 503);

  let raw: Record<string, unknown>;
  try {
    const t = await req.text();
    if (t.length > 4000) return json({ error: 'Bad request' }, 400);
    raw = JSON.parse(t);
  } catch { return json({ error: 'Bad request' }, 400); }
  const ALLOWED = ['id', 'first_name', 'last_name', 'username', 'photo_url', 'auth_date', 'hash'];
  const f: Record<string, string> = {};
  for (const k of ALLOWED) if (raw[k] !== undefined && raw[k] !== null && raw[k] !== '') f[k] = String(raw[k]);
  if (!/^\d{1,20}$/.test(f.id || '') || !/^[0-9a-f]{64}$/i.test(f.hash || '') || !/^\d+$/.test(f.auth_date || '')) return json({ error: 'Bad request' }, 400);
  if (!(await validSignature(f))) return json({ error: 'Telegram could not confirm this sign-in. Please try again.' }, 401);
  if (Date.now() / 1000 - Number(f.auth_date) > 600) return json({ error: 'This Telegram sign-in has expired. Please try again.' }, 401);

  const tgId = f.id;
  const email = `tg${tgId}@telegram.invalid`;   // placeholder: Supabase needs an address to issue the one-time token; never mailed
  const name = [f.first_name, f.last_name].filter(Boolean).join(' ').slice(0, 120) || null;

  // the account already linked to this Telegram id (by profiles.telegram_id), else a new one
  const { data: prof } = await admin.from('profiles').select('id').eq('telegram_id', tgId).maybeSingle();
  let userEmail = email;
  if (prof?.id) {
    const { data: u } = await admin.auth.admin.getUserById(prof.id);
    if (u?.user?.email) userEmail = u.user.email;
  } else {
    const { error: createErr } = await admin.auth.admin.createUser({
      email, email_confirm: true,
      app_metadata: { provider: 'telegram', providers: ['telegram'], telegram_id: tgId },
      user_metadata: { full_name: name, telegram_username: f.username ?? null },
    });
    if (createErr && !/already|exists|registered/i.test(createErr.message)) {
      console.error('createUser', createErr.message);
      return json({ error: 'Could not open your account. Please try again.' }, 500);
    }
  }
  const { data: link, error: linkErr } = await admin.auth.admin.generateLink({ type: 'magiclink', email: userEmail });
  const tokenHash = link?.properties?.hashed_token;
  if (linkErr || !tokenHash) {
    console.error('generateLink', linkErr?.message);
    return json({ error: 'Could not sign you in. Please try again.' }, 500);
  }
  return json({ token_hash: tokenHash });
});
