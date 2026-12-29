// Supabase Edge Function: send-emails
// Sends the emails that the database has queued (table email_queue) from admin@unkganit.com through Resend (answers go to unkganit@gmail.com):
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
// Plain letters (29 Dec 2026: Gmail blocked nine of the designed ones as suspicious): short factual sentences, no banner, no button, no praise or offer words, at most one link, written as its full address.
// The paragraphs are plain text; the HTML part is the same text, so both parts always say the same.
const SIGN = 'अंक-IT Mathematics\nunkganit.com\nReply to this email if you need help.';
function mail(subject: string, paras: string[]): Mail {
  const all = [...paras, SIGN];
  const html = all.map((p) => `<p style="margin:0 0 14px">${esc(p).replace(/https:\/\/[^\s<]+/g, (u) => `<a href="${u}" style="text-decoration:none">${u}</a>`).replace(/\n/g, '<br>')}</p>`).join('\n');
  return { subject, text: all.join('\n\n'), html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55">${html}</div>` };
}

const ID_ASK = (role: string) => `The school is not verified yet. To verify it, the admin needs to see your ${role === 'teacher' ? 'school or teacher' : 'school'} ID card: you can send a photo of it as a reply to this email.`;
const WHAT_PENDING = (role: string) =>
  role === 'teacher'
    ? 'Everything else in your plan is open already. Verification is needed only to make online tests for your school, to add your students and, with Premium, to see how they are doing.'
    : 'Everything else in your plan is open already. Verification is needed only to join your school: your teachers can then see your results and, with Premium, you can take the tests they make.';
// the plan as it is now (an account can be Premium or Avanti from the first day)
const planName = (role: string, u: Who) =>
  (u.is_staff || u.is_avanti ? 'Avanti' : u.premium_until && new Date(u.premium_until).getTime() > Date.now() ? 'Premium' : 'Free') + (role === 'teacher' ? ' Teacher' : ' Student');
const OPEN = `Your dashboard: ${SITE}/dashboard`;
const NO_SCHOOL = /^\s*not (in school|working)\s*$/i;

type Who = { full_name: string | null; role: string | null; is_staff?: boolean; is_avanti?: boolean; premium_until?: string | null };
export function build(kind: string, p: Record<string, any>, who: Who): Mail {
  const hi = `Hi ${first(who.full_name)},`;
  const role = String(p.role || who.role || 'student');
  if (kind === 'welcome') {
    const paras = [hi, `Your account on unkganit.com is ready. Your plan is ${planName(role, who)}.`];
    if (p.pending) paras.push(`You chose the school ${p.school}. ${ID_ASK(role)}`, WHAT_PENDING(role));
    else if (NO_SCHOOL.test(p.school)) paras.push(`You chose "${p.school}". If you join a school later, choose it in Edit profile.`);
    else paras.push(`Your school is ${p.school}, and it is verified.`);
    return mail('Your unkganit.com account is ready', [...paras, OPEN]);
  }
  if (kind === 'school_changed') {
    const paras = [hi, `Your school on unkganit.com was changed${p.old ? ` from ${p.old}` : ''} to ${p.new}.`];
    if (p.pending) paras.push(ID_ASK(role), WHAT_PENDING(role));
    paras.push('If this is not right, reply to this email and we will correct it.');
    return mail('Your school on unkganit.com', paras);
  }
  if (kind === 'school_approved')
    return mail('Your school on unkganit.com is verified', [hi, `Your school ${p.school} is now verified on unkganit.com.`,
      role === 'teacher' ? 'You can make online tests for your school and add your students. With Premium you also see how each student is doing.'
        : 'You have joined your school, so your teachers can see your results. With Premium you can also take the tests they make.', OPEN]);
  if (kind === 'membership') {
    const rows = [['Plan', role === 'teacher' ? 'Premium Teacher (1 year)' : 'Premium Student (1 year)'], ['Amount paid', rupees(Number(p.amount_paise || 0))],
      ['Valid until', dateIn(p.until)], ['Payment ID', String(p.payment_id || '')], ['Order ID', String(p.order_id || '')]];
    return mail('Receipt for your unkganit.com payment', [hi, 'Thank you. Your payment was received and your Premium plan is active. This email is your receipt.', rows.map(([k, v]) => `${k}: ${v}`).join('\n'), OPEN]);
  }
  if (kind === 'premium_given') {
    const until = dateIn(who.premium_until ?? p.until);
    return mail(`Your unkganit.com plan until ${until}`, [hi, `The admin of unkganit.com has changed your plan to Premium ${role === 'teacher' ? 'Teacher' : 'Student'}. It is valid until ${until}.`,
      role === 'teacher' ? 'The plan has all practice questions, DPPs, handouts and PDF downloads, unlimited test links and the results of your students.'
        : 'The plan has all practice questions, DPPs, handouts and PDF downloads, your own mock tests and your rank among all students.',
      'If the website is open already, refresh the page once.', OPEN]);
  }
  if (kind === 'premium_ending')
    return mail(`Your unkganit.com plan ends on ${dateIn(p.until)}`, [hi, `Your Premium plan on unkganit.com ends on ${dateIn(p.until)}.`,
      `You can renew it for one more year for ${rupees(Number(p.price_paise || (role === 'teacher' ? 59900 : 29900)))}. The year is added to the days you have left.`,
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
      await transport.sendMail({ from: `"अंक-IT Mathematics" <${FROM}>`, replyTo: GMAIL_USER, to: u.email, subject: m.subject, text: m.text, html: m.html });
      await admin.from('email_queue').update({ sent_at: new Date().toISOString(), error: null }).eq('id', r.id);
      sent++;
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
