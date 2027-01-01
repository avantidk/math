// Supabase Edge Function: send-emails
// Sends the emails that the database has queued (table email_queue) from admin@unkganit.com through Resend (answers go to unkganit@gmail.com):
//   welcome          the account was created (with the end date of the free week)
//   membership       receipt after Premium was bought
//   premium_ending   a PAID Premium ends in 7 days (queued by queue_premium_reminders(), called at the start of every run)
// ONLY these three (owner's order, 1 Jan 2027). Resend sends at most 100 mails a day: this function stops at DAILY and the rest waits for the next day.
// The browser cannot write to the queue: the database does it. Anybody may start a run (the website does after a sign-up, the scheduled
// GitHub job does every 8 hours); a run only sends mail that is already waiting, so it cannot be abused to send anything else.
//
// Deploy: Supabase → Edge Functions → Deploy a new function → Via Editor → name it  send-emails → paste → Deploy.
//         Then open the function → Details → turn OFF "Verify JWT" (like the other two functions) → Save.
// Secrets (Supabase → Edge Functions → Secrets):
//   RESEND_API_KEY       the key of resend.com ("Sending access"). While it is missing, the mails go through Gmail as before.
//   GMAIL_APP_PASSWORD   a Google "App password" of unkganit@gmail.com (Google account → Security → 2-Step Verification → App passwords)
//   GMAIL_USER           optional, default unkganit@gmail.com

import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import nodemailer from 'npm:nodemailer@6.9.14';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const GMAIL_USER = Deno.env.get('GMAIL_USER') ?? 'unkganit@gmail.com';
const GMAIL_PASS = Deno.env.get('GMAIL_APP_PASSWORD') ?? '';
const RESEND_KEY = (Deno.env.get('RESEND_API_KEY') ?? '').trim();
const FROM = RESEND_KEY ? 'admin@unkganit.com' : GMAIL_USER;   // Resend sends only from the verified domain
const SITE = 'https://unkganit.com';
const DAILY = Number(Deno.env.get('MAILS_A_DAY') ?? '95') || 95;
const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const ORIGIN = Deno.env.get('ALLOWED_ORIGIN') ?? SITE;
const cors = {
  'Access-Control-Allow-Origin': ORIGIN,
  'Vary': 'Origin',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
const first = (n: string | null) => (n || '').trim().split(/\s+/)[0] || 'there';
const rupees = (paise: number) => 'Rs. ' + (paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const dateIn = (d: string | null) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '');

type Mail = { subject: string; text: string; html: string };
// One clean, light look for all (owner, 1 Jan 2027): the site name as text, short factual sentences, a small table for the receipt, one link written as its full
// address, a footer. No banner, no picture, no button and no offer words: Gmail blocked the designed ones of December 2026 as suspicious.
// The text part always says the same as the HTML part.
type Part = string | [string, string][];
function mail(subject: string, parts: Part[]): Mail {
  const link = (t: string) => esc(t).replace(/https:\/\/[^\s<]+/g, (u) => `<a href="${u}" style="color:#1f3f95;text-decoration:none">${u}</a>`).replace(/\n/g, '<br>');
  const html = parts.map((p) => typeof p === 'string' ? `<p style="margin:0 0 14px">${link(p)}</p>`
    : `<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 16px;width:100%">${p.map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #e5e8ef;color:#5b6475">${esc(k)}</td><td style="padding:8px 0;border-bottom:1px solid #e5e8ef;text-align:right">${esc(v)}</td></tr>`).join('')}</table>`).join('\n');
  const text = parts.map((p) => typeof p === 'string' ? p : p.map(([k, v]) => `${k}: ${v}`).join('\n'));
  return { subject, text: [...text, 'अंक-IT Mathematics\nunkganit.com\nReply to this email if you need help.'].join('\n\n'),
    html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#1c2333;max-width:560px">
<p style="margin:0 0 18px;padding:0 0 10px;border-bottom:2px solid #1f3f95;font-size:17px;font-weight:bold;color:#1f3f95">अंक-IT Mathematics</p>
${html}
<p style="margin:22px 0 0;padding:12px 0 0;border-top:1px solid #e5e8ef;font-size:13px;color:#5b6475">unkganit.com<br>Reply to this email if you need help.</p></div>` };
}
const OPEN = `Your dashboard: ${SITE}/dashboard`;

type Who = { full_name: string | null; is_staff?: boolean; is_avanti?: boolean; premium_until?: string | null; trial_until?: string | null };
export function build(kind: string, p: Record<string, any>, who: Who): Mail {
  const hi = `Hi ${first(who.full_name)},`;
  if (kind === 'welcome') {
    const trial = who.trial_until ?? p.trial_until;
    const plan = who.is_staff || who.is_avanti ? 'Premium is included in your account.'
      : trial && new Date(trial).getTime() > Date.now() ? `All Premium features are open for you until ${dateIn(trial)}. After that your account becomes Free by itself. Nothing is charged.` : '';
    return mail('Your unkganit.com account is ready', [hi, 'Your account on unkganit.com is ready.', ...(plan ? [plan] : []),
      'Past papers, previous year questions with solutions, and tests are free at any time.', OPEN]);
  }
  if (kind === 'membership')
    return mail('Receipt for your unkganit.com payment', [hi, 'Your payment was received and Premium is active. This email is your receipt.',
      [['Plan', 'Premium, 1 year'], ['Amount paid', rupees(Number(p.amount_paise || 0))], ['Valid until', dateIn(p.until)], ['Payment ID', String(p.payment_id || '')], ['Order ID', String(p.order_id || '')]], OPEN]);
  if (kind === 'premium_ending')
    return mail(`Your unkganit.com plan ends on ${dateIn(p.until)}`, [hi, `Your Premium plan on unkganit.com ends on ${dateIn(p.until)}.`,
      `You can renew it for one more year for ${rupees(Number(p.price_paise || 36500))}. The year is added to the days you have left.`,
      'If you do not renew, your account becomes Free. Your tests, results and bookmarks stay. Nothing is charged by itself.', `Renew here: ${SITE}/dashboard#/membership`]);
  throw new Error('Unknown email kind ' + kind);
}

// The mail service itself cannot be used now (wrong key or password, domain not verified, no connection, daily limit reached): every other mail would fail too. The mails must wait, not be used up.
const mailDown = (e: any) => /^(EAUTH|ECONNECTION|ETIMEDOUT|ESOCKET|EDNS|ECONNREFUSED|ECONNRESET)$/.test(String(e?.code ?? '')) || [421, 450, 454, 534, 535].includes(Number(e?.responseCode)) || /5\.4\.5|sending limit|quota|rate limit|too many requests|not verified|api key/i.test(String(e?.message ?? ''));

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  if (!RESEND_KEY && !GMAIL_PASS) return json({ error: 'RESEND_API_KEY is not set in the function secrets' }, 500);
  const transport = nodemailer.createTransport(RESEND_KEY
    ? { host: 'smtp.resend.com', port: 465, secure: true, auth: { user: 'resend', pass: RESEND_KEY } }
    : { host: 'smtp.gmail.com', port: 465, secure: true, auth: { user: GMAIL_USER, pass: GMAIL_PASS } });
  await admin.rpc('queue_premium_reminders');   // a missing function (schema.sql not run yet) only means no reminders
  // the daily limit of the mail service: what is over it waits for the next day and is never lost
  const { count: today } = await admin.from('email_queue').select('id', { count: 'exact', head: true }).gte('sent_at', new Date(Date.now() - 86400000).toISOString()).is('error', null);
  let room = DAILY - (today ?? 0);
  if (room <= 0) return json({ ok: true, sent: 0, failed: 0, waiting: 'daily limit' });
  // receipts first, then the oldest first; one run stops after about 45 seconds, the next run goes on
  const { data: rows, error } = await admin.from('email_queue').select('*').is('sent_at', null).lt('attempts', 5).order('id').limit(100);
  if (error) return json({ error: error.message }, 500);
  (rows ?? []).sort((a, b) => Number(b.kind === 'membership') - Number(a.kind === 'membership') || a.id - b.id);
  let sent = 0, failed = 0;
  const started = Date.now();
  for (const r of rows ?? []) {
    if (Date.now() - started > 45000 || room <= 0) break;
    // claim the row first so two runs at the same time never send it twice; a row another run claimed less than 2 minutes ago is being sent right now
    const busy = /^sending since (.+)$/.exec(r.error ?? '');
    if (busy && Date.now() - new Date(busy[1]).getTime() < 120000) continue;
    const { data: claimed } = await admin.from('email_queue').update({ attempts: r.attempts + 1, error: 'sending since ' + new Date().toISOString() }).eq('id', r.id).eq('attempts', r.attempts).is('sent_at', null).select('id');
    if (!claimed || !claimed.length) continue;
    try {
      const { data: u, error: ue } = await admin.from('profiles').select('full_name, email, is_staff, is_avanti, premium_until, trial_until').eq('id', r.user_id).maybeSingle();
      if (ue) throw new Error(ue.message);
      if (!u || !u.email || /\.invalid$/i.test(u.email)) { await admin.from('email_queue').update({ sent_at: new Date().toISOString(), error: 'no email address' }).eq('id', r.id); continue; }
      // no longer true: renewed before the reminder went out
      const until = u.premium_until ? new Date(u.premium_until).getTime() : 0;
      if (r.kind === 'premium_ending' && (u.is_staff || u.is_avanti || until !== new Date(r.payload?.until).getTime())) {
        await admin.from('email_queue').update({ sent_at: new Date().toISOString(), error: 'not needed any more' }).eq('id', r.id); continue;
      }
      const m = build(r.kind, r.payload || {}, u);
      await transport.sendMail({ from: `"अंक-IT Mathematics" <${FROM}>`, replyTo: GMAIL_USER, to: u.email, subject: m.subject, text: m.text, html: m.html });
      await admin.from('email_queue').update({ sent_at: new Date().toISOString(), error: null }).eq('id', r.id);
      sent++; room--;
    } catch (e) {
      const why = String((e as Error).message || e).slice(0, 300);
      if (mailDown(e)) {   // give the try back and stop; the answer 500 makes the scheduled job fail, so the owner gets a message from GitHub
        await admin.from('email_queue').update({ attempts: r.attempts, error: why }).eq('id', r.id);
        return json({ error: 'The mail service is not available: ' + why, sent, failed }, 500);
      }
      failed++;
      await admin.from('email_queue').update({ error: why }).eq('id', r.id);
    }
  }
  return json({ ok: true, sent, failed });
});
