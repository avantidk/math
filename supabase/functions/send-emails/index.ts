// Supabase Edge Function: send-emails
// Sends the emails that the database has queued (table email_queue) from unkganit@gmail.com:
//   welcome          after someone chooses a role and a school (asks for the school / teacher ID card while the school is pending)
//   school_changed   when a person's school is changed (by themselves after approval, or by the admin)
//   school_approved  when the admin verifies a school
//   premium_given    when the admin gives Premium to a Free account
//   premium_ending   reminder 7 days before Premium ends (queued by queue_premium_reminders(), called at the start of every run)
//   membership       thank-you and receipt after a Premium payment
// The browser cannot write to the queue: the database does it. Anybody may start a run (the website does after a sign-up, the scheduled
// GitHub job does every 8 hours); a run only sends mail that is already waiting, so it cannot be abused to send anything else.
//
// Deploy: Supabase → Edge Functions → Deploy a new function → Via Editor → name it  send-emails → paste → Deploy.
//         Then open the function → Details → turn OFF "Verify JWT" (like the other two functions) → Save.
// Secrets (Supabase → Edge Functions → Secrets):
//   GMAIL_APP_PASSWORD   a Google "App password" of unkganit@gmail.com (Google account → Security → 2-Step Verification → App passwords)
//   GMAIL_USER           optional, default unkganit@gmail.com

import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import nodemailer from 'npm:nodemailer@6.9.14';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const GMAIL_USER = Deno.env.get('GMAIL_USER') ?? 'unkganit@gmail.com';
const GMAIL_PASS = Deno.env.get('GMAIL_APP_PASSWORD') ?? '';
const SITE = 'https://unkganit.com';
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
// one simple, readable layout for every email
function layout(title: string, paras: string[], footer = 'Reply to this email if you need help.'): Mail['html'] {
  const body = paras.map((p) => `<p style="margin:0 0 14px;line-height:1.55">${p}</p>`).join('');
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1b2540;max-width:560px;word-break:break-word;overflow-wrap:anywhere;margin:0 auto;padding:20px">
<div style="background:#0c1a3d;color:#fff;padding:14px 18px;border-radius:10px 10px 0 0;font-size:18px;font-weight:700">अंक-IT Mathematics</div>
<div style="border:1px solid #e1e6ef;border-top:0;border-radius:0 0 10px 10px;padding:20px">
<h2 style="margin:0 0 14px;font-size:19px">${esc(title)}</h2>${body}
<p style="margin:18px 0 0;color:#66728b;font-size:13px">${esc(footer)}<br><a href="${SITE}" style="color:#2456c7;text-decoration:none">unkganit.com</a></p></div></div>`;
}
// the same text without HTML: links keep their address, &amp; becomes & again
const plain = (paras: string[]) => paras.map((p) => p.replace(/<a href="([^"]+)"[^>]*>([^<]*)<\/a>/g, '$2: $1').replace(/<[^>]+>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')).join('\n\n');

const ID_ASK = (role: string) =>
  role === 'teacher'
    ? 'Please <b>reply directly to this email with a clear photo or PDF of your School / Teacher ID card</b> and wait for the admin to verify it.'
    : 'Please <b>reply directly to this email with a clear photo or PDF of your School ID card</b> and wait for the admin to verify it.';
const WHAT_PENDING = (role: string) =>
  role === 'teacher'
    ? 'You do not have to wait: everything else in your plan is open right away. Verification is needed only to make online tests for your school, to add your students and, with Premium, to see how they are doing.'
    : 'You do not have to wait: everything else in your plan is open right away. Verification is needed only to join your school: your teachers can then see your results and, with Premium, you can take the tests they make.';
// the plan as it is now (an account can be Premium or Avanti from the first day)
const planName = (role: string, u: Who) =>
  (u.is_staff || u.is_avanti ? 'Avanti' : u.premium_until && new Date(u.premium_until).getTime() > Date.now() ? 'Premium' : 'Free') + (role === 'teacher' ? ' Teacher' : ' Student');
const OPEN = `<a href="${SITE}/dashboard" style="display:inline-block;background:#0c1a3d;color:#fff;text-decoration:none;font-weight:700;padding:10px 18px;border-radius:8px">Open your dashboard</a>`;
const NO_SCHOOL = /^\s*not (in school|working)\s*$/i;

type Who = { full_name: string | null; role: string | null; is_staff?: boolean; is_avanti?: boolean; premium_until?: string | null };
export function build(kind: string, p: Record<string, any>, who: Who): Mail {
  const name = esc(first(who.full_name));
  const role = String(p.role || who.role || 'student');
  if (kind === 'welcome') {
    const paras = [`Hi ${name},`, `Thank you for registering on <b>unkganit.com</b>. Your account is ready. Your plan: <b>${planName(role, who)}</b>.`];
    if (p.pending) {
      paras.push(`The school you chose, <b>${esc(p.school)}</b>, is currently <b>Pending</b> verification.`, ID_ASK(role), WHAT_PENDING(role));
    } else if (NO_SCHOOL.test(p.school)) {
      paras.push(`You chose <b>${esc(p.school)}</b>. If you join a school later, choose it in Edit profile.`);
    } else {
      paras.push(`Your school is <b>${esc(p.school)}</b>, and it is verified.`);
    }
    paras.push(OPEN);
    return { subject: 'Welcome to अंक-IT Mathematics', text: plain(paras), html: layout('Welcome!', paras) };
  }
  if (kind === 'school_changed') {
    const paras = [`Hi ${name},`, `Your school on <b>unkganit.com</b> has been updated${p.old ? ' from <b>' + esc(p.old) + '</b>' : ''} to <b>${esc(p.new)}</b>.`];
    if (p.pending) paras.push('This school is <b>Pending</b> verification.', ID_ASK(role), WHAT_PENDING(role));
    else paras.push('You do not have to do anything more.');
    paras.push('If you did not expect this change, reply to this email and we will look into it.');
    return { subject: 'Your school was updated', text: plain(paras), html: layout('School updated', paras) };
  }
  if (kind === 'school_approved') {
    const paras = [`Hi ${name},`, `Good news: your school, <b>${esc(p.school)}</b>, has been <b>verified</b>.`,
      role === 'teacher' ? 'You can now make online tests for your school and add your students. With Premium you also see how each student is doing.'
        : 'You have joined your school: your teachers can now see your results. With Premium you can also take the tests they make.',
      OPEN];
    return { subject: 'Your school is verified', text: plain(paras), html: layout('School verified', paras) };
  }
  if (kind === 'membership') {
    const rows = [['Plan', role === 'teacher' ? 'Premium Teacher (1 year)' : 'Premium Student (1 year)'], ['Amount paid', rupees(Number(p.amount_paise || 0))],
      ['Valid until', dateIn(p.until)], ['Payment ID', String(p.payment_id || '')], ['Order ID', String(p.order_id || '')]];
    const table = '<table style="border-collapse:collapse;width:100%;margin:6px 0 14px">' +
      rows.map(([k, v]) => `<tr><td style="padding:7px 10px;border:1px solid #e1e6ef;background:#f6f8fc;width:38%">${esc(k)}</td><td style="padding:7px 10px;border:1px solid #e1e6ef">${esc(v)}</td></tr>`).join('') + '</table>';
    const paras = [`Hi ${name},`, 'Thank you for upgrading to <b>Premium</b>. Your payment was received and your plan is active. This email is your receipt.', table, OPEN];
    const txt = [`Hi ${first(who.full_name)},`, 'Thank you for upgrading to Premium. Your payment was received and your plan is active. This email is your receipt.', rows.map(([k, v]) => `${k}: ${v}`).join('\n'), `Open your dashboard: ${SITE}/dashboard`].join('\n\n');
    return { subject: 'Thank you for going Premium: your receipt', text: txt, html: layout('Payment received', paras, 'Keep this email as your receipt. Reply if anything looks wrong.') };
  }
  if (kind === 'premium_given') {
    const paras = [`Hi ${name},`, `Good news: your account on <b>unkganit.com</b> is now <b>Premium ${role === 'teacher' ? 'Teacher' : 'Student'}</b>, until <b>${dateIn(who.premium_until ?? p.until)}</b>. You do not have to pay anything.`,
      role === 'teacher' ? 'You now have all practice questions, DPPs, handouts and PDF downloads, unlimited test links and the results of your students.'
        : 'You now have all practice questions, DPPs, handouts and PDF downloads, mocks the way you want them and your rank among all students.',
      'If the page is open already, refresh it once.', OPEN];
    return { subject: 'Your account is now Premium', text: plain(paras), html: layout('You are now Premium', paras) };
  }
  if (kind === 'premium_ending') {
    const paras = [`Hi ${name},`, `Your Premium on <b>unkganit.com</b> ends on <b>${dateIn(p.until)}</b>.`,
      `You can renew for one more year for <b>${rupees(Number(p.price_paise || (role === 'teacher' ? 59900 : 29900)))}</b>. The year is added to the days you have left, so you lose nothing by renewing early.`,
      'If you do not renew, your account becomes Free. Your tests, results and bookmarks stay. Nothing is charged by itself.',
      OPEN.replace('/dashboard"', '/dashboard#/membership"').replace('Open your dashboard', 'Renew Premium')];
    return { subject: `Your Premium ends on ${dateIn(p.until)}`, text: plain(paras), html: layout('Your Premium ends soon', paras) };
  }
  throw new Error('Unknown email kind ' + kind);
}

// Gmail itself cannot be used now (wrong app password, no connection, daily limit reached): every other mail would fail too. The mails must wait, not be used up.
const mailDown = (e: any) => /^(EAUTH|ECONNECTION|ETIMEDOUT|ESOCKET|EDNS|ECONNREFUSED|ECONNRESET)$/.test(String(e?.code ?? '')) || [421, 450, 454, 534, 535].includes(Number(e?.responseCode)) || /5\.4\.5|sending limit/i.test(String(e?.message ?? ''));

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  if (!GMAIL_PASS) return json({ error: 'GMAIL_APP_PASSWORD is not set in the function secrets' }, 500);
  const transport = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user: GMAIL_USER, pass: GMAIL_PASS } });
  await admin.rpc('queue_premium_reminders');   // a missing function (schema.sql not run yet) only means no reminders
  // the oldest first; one run stops after about 45 seconds, the next run goes on
  const { data: rows, error } = await admin.from('email_queue').select('*').is('sent_at', null).lt('attempts', 5).order('id').limit(100);
  if (error) return json({ error: error.message }, 500);
  let sent = 0, failed = 0;
  const started = Date.now();
  for (const r of rows ?? []) {
    if (Date.now() - started > 45000) break;
    // claim the row first so two runs at the same time never send it twice; a row another run claimed less than 2 minutes ago is being sent right now
    const busy = /^sending since (.+)$/.exec(r.error ?? '');
    if (busy && Date.now() - new Date(busy[1]).getTime() < 120000) continue;
    const { data: claimed } = await admin.from('email_queue').update({ attempts: r.attempts + 1, error: 'sending since ' + new Date().toISOString() }).eq('id', r.id).eq('attempts', r.attempts).is('sent_at', null).select('id');
    if (!claimed || !claimed.length) continue;
    try {
      const { data: u } = await admin.from('profiles').select('full_name, email, role, is_staff, is_avanti, premium_until').eq('id', r.user_id).maybeSingle();
      if (!u || !u.email || /\.invalid$/i.test(u.email)) { await admin.from('email_queue').update({ sent_at: new Date().toISOString(), error: 'no email address' }).eq('id', r.id); continue; }
      // no longer true: the plan was taken back, or renewed before the reminder went out
      const until = u.premium_until ? new Date(u.premium_until).getTime() : 0;
      if ((r.kind === 'premium_given' && until <= Date.now()) || (r.kind === 'premium_ending' && (u.is_staff || u.is_avanti || until !== new Date(r.payload?.until).getTime()))) {
        await admin.from('email_queue').update({ sent_at: new Date().toISOString(), error: 'not needed any more' }).eq('id', r.id); continue;
      }
      const m = build(r.kind, r.payload || {}, u);
      await transport.sendMail({ from: `"अंक-IT Mathematics" <${GMAIL_USER}>`, replyTo: GMAIL_USER, to: u.email, subject: m.subject, text: m.text, html: m.html });
      await admin.from('email_queue').update({ sent_at: new Date().toISOString(), error: null }).eq('id', r.id);
      sent++;
    } catch (e) {
      const why = String((e as Error).message || e).slice(0, 300);
      if (mailDown(e)) {   // give the try back and stop; the answer 500 makes the scheduled job fail, so the owner gets a message from GitHub
        await admin.from('email_queue').update({ attempts: r.attempts, error: why }).eq('id', r.id);
        return json({ error: 'Gmail is not available: ' + why, sent, failed }, 500);
      }
      failed++;
      await admin.from('email_queue').update({ error: why }).eq('id', r.id);
    }
  }
  return json({ ok: true, sent, failed });
});
