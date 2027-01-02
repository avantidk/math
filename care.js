/* "I am with you" (owner's order, 1 Jan 2027): a learner writes, Ankit answers as a person, in the same conversation. Loaded when #/care is opened.
     #/care  (learner: own conversations and a new message; admin: all conversations)   #/care/<id>  one conversation
   Guests (2 Jan 2027): guest() is the pop-up of the public pages (login.js, [data-guest]): name, mail or mobile, the message; the admin answers by mail or phone.
   Rules: three questions are free, then Premium, counted by the database (care_start). A learner in distress is NEVER stopped: the topic "Feeling low" and
   messages with the words of CARE_WORDS are always sent. The helplines stand on every screen. No automatic advice, no emails, no selling while somebody writes. */
window.AvantiCare = (() => {
  'use strict';
  let K = null;
  const TOPICS = [['studies', 'Studies'], ['stress', 'Exam stress'], ['low', 'Feeling low'], ['family', 'Family'], ['career', 'Career'], ['other', 'Something else']];
  const topicName = k => (TOPICS.find(t => t[0] === k) || ['', 'Something else'])[1];
  /* the same list as care_words() in supabase/schema.sql: change both together */
  const CARE_WORDS = /(suicid|sucid|kill (my ?self|me)|end (my|this) life|ending (my life|it all)|end it all|take my (own )?life|want to die|wanna die|wish i (was|were) dead|better off dead|no reason to live|don'?t want to (live|be alive|wake up)|not want to live|can'?t go on|cannot go on|self.?harm|hurt(ing)? my ?self|harm(ing)? my ?self|cut(ting)? my ?self|overdose|hopeless|worthless|no hope|hate my ?(self|life)|give up on (life|everything)|depress|no one (cares|loves me)|nobody (cares|loves me)|abus(e|ed|ing)|molest|\brape|mar ?(na|jana|jaana|jau|jaun|jaaun|jaunga|jaungi) ?(chaht|hai|hoon|hu|$)|\bmarna|mar jaun|mar jau|jeena nahi|jina nahi|jeene ka (man|mann)|jine ka (man|mann)|zindagi (khatam|se thak|se pareshan)|jaan de|khudkushi|khudkhushi|atmahatya|aatmahatya|आत्महत्या|खुदकुशी|ख़ुदकुशी|मरना|मर जा|जीना नहीं|जीने का मन|जान दे|ज़िंदगी खत्म|जिंदगी खत्म|निराश|डिप्रेशन)/i;
  const heavy = t => CARE_WORDS.test(String(t || '').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' '));
  const ago = d => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  let DRAFT = { topic: '', body: '' };   /* kept only in the memory of this page */

  /* the helplines: always visible on these pages */
  function helplines(strong) {
    const { h } = K, call = (no, name, sub) => h('li', {}, h('a', { href: 'tel:' + no.replace(/\D/g, '') }, h('b', { text: no }), h('span', { text: name })), h('small', { text: sub }));
    return h('section', { class: 'cw-help' + (strong ? ' on' : ''), role: strong ? 'alert' : 'note' },
      h('h2', { text: strong ? 'You are not alone. Please talk to someone now.' : 'If things feel too heavy, talk to someone right now' }),
      strong ? h('p', { text: 'What you wrote sounds heavy, and it matters. These people are there at this moment, free of charge. Your message reaches Ankit too.' }) : h('p', { text: 'These numbers are free and open day and night. You can also go to a person you trust: a parent, a teacher, a friend.' }),
      h('ul', {}, call('14416', 'Tele-MANAS', 'Mental health support in many Indian languages. Also 1800-891-4416.'), call('1098', 'Childline', 'For everybody under 18.'), call('112', 'Emergency', 'When you or somebody else is in danger.')));
  }
  const promise = () => K.h('p', { class: 'cw-fine', text: 'A real person, Ankit, reads every message and answers personally. That can take a day or two. This is not an emergency service and not a doctor. Only Ankit can read what you write, and you can delete it at any time.' });
  const links = () => K.h('p', { class: 'cw-read' }, 'Good to read: ', [['a-bad-test', 'After a bad test'], ['exam-fear', 'Exam fear'], ['feeling-alone', 'Feeling alone'], ['sleep', 'Sleep'], ['a-plan-for-today', 'A plan for today']].flatMap(([s, t], i) => [i ? ' · ' : '', K.h('a', { href: '/i-am-with-you/' + s, target: '_blank', rel: 'noopener', text: t })]));

  async function home() {
    const { h } = K, H = await K.fresh(K.rpc('care_home'));
    const hl = h('div', {}, helplines(false)), msg = h('p', { class: 'pt-msg', role: 'status' });
    const box = h('textarea', { class: 'pt-in cw-in', rows: '7', maxlength: '5000', 'aria-label': 'Your message', placeholder: 'Write as you would talk. Hindi, Hinglish or English, all are fine.' });
    box.value = DRAFT.body;
    let strong = false;
    const look = () => { const s = DRAFT.topic === 'low' || heavy(box.value); if (s !== strong) { strong = s; hl.replaceChildren(helplines(s)); } };
    box.addEventListener('input', () => { DRAFT.body = box.value; look(); });
    const chips = h('div', { class: 'cw-chips', role: 'group', 'aria-label': 'What is it about?' }, TOPICS.map(([k, t]) => h('button', { type: 'button', class: 'cw-chip', 'aria-pressed': String(DRAFT.topic === k), text: t, onclick: e => {
      DRAFT.topic = k; chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); look(); } })));
    const send = h('button', { type: 'button', class: 'btn pri pt-big', text: 'Send', onclick: async () => {
      if (!box.value.trim()) { msg.textContent = 'Write a few words first. Anything is fine.'; msg.className = 'pt-msg'; box.focus(); return; }
      send.disabled = true; msg.textContent = '';
      try {
        const r = await K.rpc('care_start', { p_topic: DRAFT.topic || 'other', p_body: box.value });
        if (r.ok) { DRAFT = { topic: '', body: '' }; HEAVY = !!r.care; location.hash = '#/care/' + r.id; return; }
        msg.textContent = ''; after.replaceChildren(r.reason === 'many' ? h('p', { class: 'cw-note', text: 'You have sent many messages today. Please write on in one of your conversations below, or come back tomorrow.' }) : premium());
        after.scrollIntoView({ block: 'nearest' });
      } catch (x) { msg.textContent = x.message; msg.className = 'pt-msg bad'; }
      send.disabled = false;
    } });
    const after = h('div');
    const premium = () => h('div', { class: 'cw-note' }, h('p', { text: 'Your three free questions are used. Your text is still here. You can write on in your earlier conversations at any time; for new questions you need Premium.' }), h('p', { text: 'If you are not feeling well, choose "Feeling low": that is always free and always reaches Ankit.' }), K.link('#/membership', 'See Premium', 'btn'));
    const list = H.threads || [];
    const own = list.length ? K.card(h('h2', { text: 'Your conversations' }), h('ul', { class: 'cw-list' }, list.map(t => h('li', {}, h('a', { href: '#/care/' + t.id, class: t.unread ? 'new' : '' },
      h('b', { text: topicName(t.topic) }), h('span', { text: t.first }), h('small', { text: ago(t.last_at) + ' · ' + (t.unread ? 'New answer' : t.answered ? 'Answered' : 'Waiting for an answer') })))))) : null;
    K.show(h('div', { class: 'cw' }, h('header', { class: 'cw-head' }, h('h1', { text: 'I am with you' }), h('p', { text: 'Studies, stress, family, the future, or a day that went wrong: write to me. I read it and I answer you.' }), h('span', { class: 'cw-sig', text: 'Ankit' })),
      h('div', { class: 'cw-grid' }, h('div', { class: 'cw-main' },
        K.card(h('h2', { text: 'What is on your mind?' }), chips, box, h('p', { class: 'cw-slow', text: 'Take your time.' }), h('div', { class: 'pt-actions' }, send), msg, after,
          h('p', { class: 'pt-hint', text: H.unlimited ? '' : H.free_left ? 'You can ask ' + H.free_left + ' more question' + (H.free_left === 1 ? '' : 's') + ' free. Writing on in a conversation is not a new question. "Feeling low" never counts.' : 'Writing on in your conversations is always free, and so is "Feeling low".' })), own),
      h('aside', { class: 'cw-side' }, hl, K.card(promise(), links())))));
    look();
  }

  let HEAVY = false;
  const STARTS = ['Thank you for writing to me. ', 'I can understand how this feels. ', 'You are not alone in this. ', 'Let us take it one step at a time. '];
  async function one(id) {
    const { h } = K, T = await K.fresh(K.rpc('care_thread', { p_id: id })), admin = !T.mine;
    window.dispatchEvent(new Event('avanti-counts'));
    const msg = h('p', { class: 'pt-msg', role: 'status' }), hl = h('div', {}, helplines(HEAVY || (!admin && T.topic === 'low'))); HEAVY = false;
    const box = h('textarea', { class: 'pt-in cw-in', rows: '5', maxlength: '5000', 'aria-label': admin ? 'Your answer' : 'Write on', placeholder: admin ? 'Write your answer…' : 'Write on. Take your time.' });
    if (!admin) box.addEventListener('input', () => { if (heavy(box.value) && !hl.firstChild.classList.contains('on')) hl.replaceChildren(helplines(true)); });
    const send = h('button', { type: 'button', class: 'btn pri', text: admin ? 'Send answer' : 'Send', onclick: async () => {
      if (!box.value.trim()) { box.focus(); return; }
      send.disabled = true;
      try { const r = await K.rpc('care_reply', { p_id: id, p_body: box.value }); if (!r.ok) { msg.textContent = 'You have written a lot today. Please come back tomorrow, I read everything.'; } else { HEAVY = !!r.care; await one(id); return; } }
      catch (x) { msg.textContent = x.message; msg.className = 'pt-msg bad'; }
      send.disabled = false;
    } });
    const mark = async (m, done) => { try { await K.rpc('admin_care_mark', { p_id: id, p_mark: m }); K.toast(done); await one(id); } catch (x) { K.toast(x.message); } };
    const waiting = T.last_from === 'learner' && T.mine ? h('p', { class: 'cw-wait', text: 'Your message has arrived. The answer comes here; a number in the menu tells you when it is there.' }) : null;
    /* a guest has no conversation here: the answer goes by mail, WhatsApp or phone */
    const first = encodeURIComponent('Hello ' + (T.name || '') + ',\n\nthank you for writing to me on unkganit.com.\n\n'), dig = (T.mobile || '').replace(/\D/g, '');
    const reach = T.guest ? h('div', { class: 'pt-actions cw-reach' }, T.email ? h('a', { class: 'btn pri', href: 'mailto:' + encodeURIComponent(T.email).replace(/%40/g, '@') + '?subject=' + encodeURIComponent('Your message to Ankit (I am with you)') + '&body=' + first, text: 'Answer by mail' }) : null,
      dig ? h('a', { class: 'btn', href: 'https://wa.me/' + dig + '?text=' + first, target: '_blank', rel: 'noopener', text: 'WhatsApp' }) : null, dig ? h('a', { class: 'btn', href: 'tel:+' + dig, text: 'Call' }) : null,
      T.last_from !== 'admin' ? h('button', { type: 'button', class: 'btn', text: 'Mark as answered', onclick: () => mark('answered', 'Marked as answered.') }) : null) : null;
    K.show(h('div', { class: 'cw' }, h('div', { class: 'pt-rep-top' }, h('a', { class: 'pt-back', href: '#/care', text: '‹ All conversations' }),
      K.head(topicName(T.topic), admin ? [T.name || 'No name', T.email, T.mobile, 'Plan: ' + T.plan].filter(Boolean).join(' · ') : 'Since ' + ago(T.created_at),
        admin ? h('button', { type: 'button', class: 'btn', text: T.care ? 'Remove "needs care"' : 'Mark "needs care"', onclick: () => mark(T.care ? 'nocare' : 'care', 'Saved.') }) : null,
        admin && T.last_from === 'learner' ? h('button', { type: 'button', class: 'btn', text: 'No answer needed', onclick: () => mark('closed', 'Moved out of the new ones.') }) : null,
        T.guest ? h('button', { type: 'button', class: 'btn pt-danger', text: 'Delete', onclick: async () => { if (!await K.confirmBox('Delete this message?', 'The name, the contact details and the message of this guest are deleted for good.', 'Delete', true)) return; try { await K.rpc('admin_care_mark', { p_id: id, p_mark: 'delete' }); K.toast('Deleted.'); location.hash = '#/care'; } catch (x) { K.toast(x.message); } } }) : null,
        T.mine ? h('button', { type: 'button', class: 'btn pt-danger', text: 'Delete', onclick: async () => { if (!await K.confirmBox('Delete this conversation?', 'It is deleted for you and for Ankit, at once and for good.', 'Delete', true)) return; try { await K.rpc('care_delete', { p_id: id }); K.toast('Deleted.'); location.hash = '#/care'; } catch (x) { K.toast(x.message); } } }) : null)),
      h('div', { class: 'cw-grid' }, h('div', { class: 'cw-main' }, K.card(h('ol', { class: 'cw-msgs' }, (T.messages || []).map(m => h('li', { class: m.from_admin === admin ? 'me' : 'you' }, h('b', { text: m.from_admin ? 'Ankit' : admin ? (T.name || 'Learner') : 'You' }), h('p', { text: m.body }), h('small', { text: ago(m.at) })))), waiting,
        T.guest ? h('p', { class: 'cw-fine', text: 'This person has no account: answer by mail, WhatsApp or phone, then mark it as answered.' }) : null, reach,
        admin && !T.guest ? h('div', { class: 'cw-chips', role: 'group', 'aria-label': 'Ready-made starts' }, STARTS.map(s => h('button', { type: 'button', class: 'cw-chip', text: s.trim(), onclick: () => { box.value = s + box.value; box.focus(); } }))) : null,
        T.guest ? null : box, T.guest ? null : h('div', { class: 'pt-actions' }, send), msg)),
      h('aside', { class: 'cw-side' }, admin ? K.card(h('p', { class: 'cw-fine', text: T.care ? 'This learner may be in distress. Answer first and gently, name the helplines (14416, 1098, 112) and ask whether someone is with them.' : 'The helplines stand beside every message of the learner.' })) : hl, admin ? null : K.card(promise(), links())))));
  }

  /* the pop-up for visitors without an account; h and rpc come from login.js */
  function guest(h, rpc, close) {
    K = { h };
    const id = n => 'cg-' + n, F = {}, field = (n, t, a) => h('div', { class: 'cg-f' }, h('label', { for: id(n), text: t }), F[n] = h(a.tag || 'input', { id: id(n), ...a, tag: null }));
    const hl = h('div', {}), err = h('p', { class: 'lm-err', role: 'alert', hidden: true }), box = h('div');
    const form = h('form', { class: 'lm-form cg', novalidate: true },
      field('name', 'Your name', { autocomplete: 'name', maxlength: 80 }),
      h('div', { class: 'cg-2' }, field('email', 'Mail address', { type: 'email', autocomplete: 'email', maxlength: 120 }), field('mobile', 'Mobile number', { type: 'tel', autocomplete: 'tel-national', inputmode: 'numeric', maxlength: 16 })),
      h('p', { class: 'cg-s', text: 'One of the two is enough. Ankit answers there.' }),
      field('topic', 'What is it about?', { tag: 'select' }), field('body', 'What do you want to share?', { tag: 'textarea', rows: 5, maxlength: 5000, placeholder: 'Write as you would talk. Hindi, Hinglish or English, all are fine.' }));
    TOPICS.forEach(([k, t]) => F.topic.append(h('option', { value: k, text: t }))); F.topic.value = 'other';
    let strong = null; const look = () => { const s = F.topic.value === 'low' || heavy(F.body.value); if (s !== strong) { strong = s; hl.replaceChildren(helplines(s)); } };
    F.topic.addEventListener('change', look); F.body.addEventListener('input', look);
    const send = h('button', { type: 'submit', class: 'lm-btn', text: 'Send to Ankit' });
    form.append(hl, err, send, h('p', { class: 'cg-s', text: 'Only Ankit reads this. It can take a day or two. This is not an emergency service.' }));
    form.addEventListener('submit', async e => {
      e.preventDefault(); err.hidden = true;
      const say = (t, f) => { err.textContent = t; err.hidden = false; send.disabled = false; send.textContent = 'Send to Ankit'; if (f) f.focus(); };
      const v = n => F[n].value.trim(), mob = v('mobile').replace(/\D/g, '').replace(/^(0|91)(?=[6-9]\d{9}$)/, '');
      if (!v('name')) return say('Please write your name.', F.name);
      if (!v('email') && !mob) return say('Please give your mail address or your mobile number, so that the answer finds you.', F.email);
      if (v('email') && !/^[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}$/i.test(v('email'))) return say('Please check your mail address.', F.email);
      if (v('mobile') && !/^[6-9]\d{9}$/.test(mob)) return say('Please check your mobile number: 10 digits.', F.mobile);
      if (!v('body')) return say('Write a few words first. Anything is fine.', F.body);
      send.disabled = true; send.textContent = 'Sending…';
      try {
        const r = await rpc('care_guest', { p_name: v('name'), p_email: v('email'), p_mobile: mob, p_topic: F.topic.value, p_body: v('body') });
        if (!r.ok) return say('Many people are writing at this moment. Your text is still here: please try again later, or log in and write there.');
        const ok = h('button', { type: 'button', class: 'lm-btn', text: 'Close', onclick: () => close() });
        box.replaceChildren(h('h2', { id: 'lmTitle', text: 'Thank you, ' + v('name') + '.' }), h('p', { class: 'lm-sub', text: 'Your message has reached Ankit. The answer comes to ' + [v('email'), mob && '+91 ' + mob].filter(Boolean).join(' or ') + ', usually in a day or two.' }), helplines(!!r.care), ok); ok.focus();
      } catch (x) { say(x.message || 'This did not work. Please try again.'); }
    });
    look(); box.append(h('h2', { id: 'lmTitle', text: 'Write to Ankit as a guest' }), h('p', { class: 'lm-sub', text: 'No login needed.' }), form);
    return box;
  }

  const SEEN = { f: 'new' };
  async function inbox() {
    const { h } = K, all = (await K.fresh(K.rpc('admin_care_list'))) || [];
    const FI = [['new', 'New', x => x.state === 'new'], ['care', 'Needs care', x => x.care], ['guest', 'Guests', x => x.guest], ['answered', 'Answered', x => x.state === 'answered'], ['all', 'All', () => true]];
    if (!all.some(FI[0][2]) && SEEN.f === 'new') SEEN.f = 'all';
    const ul = h('ul', { class: 'cw-list' }), sort = h('select', { class: 'pt-in', 'aria-label': 'Sort', onchange: () => draw() }, [['care', 'Needs care first'], ['new', 'Newest first'], ['old', 'Oldest first']].map(([v, t]) => h('option', { value: v, text: t })));
    const q = h('input', { type: 'search', class: 'pt-in', placeholder: 'Search name or mail', 'aria-label': 'Search', oninput: () => draw() });
    const chips = h('div', { class: 'cw-chips', role: 'group', 'aria-label': 'Show' }, FI.map(([k, t, f]) => h('button', { type: 'button', class: 'cw-chip', 'data-k': k, text: t + ' (' + all.filter(f).length + ')', onclick: () => { SEEN.f = k; draw(); } })));
    const draw = () => {
      chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === SEEN.f)));
      const s = q.value.trim().toLowerCase(), l = all.filter(FI.find(x => x[0] === SEEN.f)[2]).filter(x => !s || ((x.name || '') + ' ' + (x.email || '')).toLowerCase().includes(s));
      if (sort.value !== 'care') l.sort((a, b) => (sort.value === 'new' ? 1 : -1) * (new Date(b.last_at) - new Date(a.last_at)));
      ul.replaceChildren(...(l.length ? l.map(x => h('li', {}, h('a', { href: '#/care/' + x.id, class: x.state === 'new' ? 'new' : '' }, h('b', {}, x.name || x.email || 'No name', ' ', x.care ? K.badge('Needs care', 'bad') : null, x.guest ? K.badge('Guest') : null), h('span', { text: x.last }), h('small', { text: topicName(x.topic) + ' · ' + ago(x.last_at) + ' · ' + { new: 'New', answered: 'Answered', closed: 'No answer needed' }[x.state] })))) : [h('li', {}, K.empty('Nothing here', 'Messages of learners appear here.'))]));
    };
    K.show(h('div', { class: 'cw' }, K.head('I am with you', 'Messages of learners and guests. A learner reads your answer in the same conversation; a guest gets it by mail or phone.'), K.card(chips, h('div', { class: 'pt-frow' }, q, sort), ul)));
    draw();
  }
  return { page: (kit, id) => { K = kit; return id ? one(id) : K.can('isAdmin') ? inbox() : home(); }, heavy, guest };
})();
