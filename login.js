/* अंक-IT · Mathematics Dashboard · the Login / register pop-up, shared by the home page and every public page.
   Any element with data-login opens it in place (no redirect). Google sign-in and Avanti ID sign-in work exactly as on the dashboard:
   the sign-in is saved in this browser and the dashboard (index.html) picks it up. On pages without auth.js the sign-in library is
   loaded only when the pop-up is opened, so public pages stay light. No secrets here: the key below is the public (publishable) key. */
(function () {
  'use strict';
  var SUPABASE_URL = 'https://usehxhvzhdbcmnmqaxoo.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_QQ_N_B6kl416kbGMF0DQtw_9Jg58PoN';
  var NEXT_OK = /^#(d\/handouts(?:\/1[12]M[0-9]+)?|d\/q\/[A-Za-z0-9_#-]+|d\/pyq\/[a-z0-9-]+|\/modes\/pyq\/[A-Za-z0-9-]+|\/care|\/membership)$/;   /* what a public page may ask the dashboard to open after the login: one question, the questions of one exam, one past paper */
  var NEXT_KEY = 'avanti-md-next';   /* same key as auth.js */
  /* Telegram sign-in (owner's order, 5 Dec 2026): the NUMBER before the ":" of the login bot's token (public; the token itself is a
     Supabase secret of the Edge Function telegram-login and never goes here). Empty = the Telegram button is not shown. */
  var TELEGRAM_BOT_ID = '';
  /* Discord button: hidden until the owner finishes the Discord / Edge Function setup (owner's order, 5 Dec 2026). true = shown. */
  var DISCORD_ON = false;
  var DISCORD_IC = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#5865F2" d="M19.6 5.3A17.6 17.6 0 0 0 15.3 4l-.5 1.1a16.3 16.3 0 0 0-5.6 0L8.7 4a17.5 17.5 0 0 0-4.4 1.3A18 18 0 0 0 1.2 17.5a17.7 17.7 0 0 0 5.4 2.7l1.1-1.8a11.5 11.5 0 0 1-1.8-.9l.4-.3a12.6 12.6 0 0 0 11.4 0l.4.3a11.5 11.5 0 0 1-1.8.9l1.1 1.8a17.6 17.6 0 0 0 5.4-2.7 17.9 17.9 0 0 0-3.2-12.2zM8.5 15c-1 0-1.9-1-1.9-2.2s.8-2.2 1.9-2.2 1.9 1 1.9 2.2-.8 2.2-1.9 2.2zm7 0c-1 0-1.9-1-1.9-2.2s.8-2.2 1.9-2.2 1.9 1 1.9 2.2-.8 2.2-1.9 2.2z"/></svg>';
  var TELEGRAM_IC = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#229ED9"/><path fill="#fff" d="M5.9 11.7l10.4-4c.5-.2.9.1.8.8l-1.8 8.4c-.1.6-.5.7-1 .5l-2.7-2-1.3 1.3c-.1.1-.3.3-.6.3l.2-2.8 5.1-4.6c.2-.2 0-.3-.3-.1l-6.3 4-2.7-.9c-.6-.2-.6-.6.2-.9z"/></svg>';
  var base = document.currentScript ? new URL('.', document.currentScript.src).href : location.origin + '/';
  var GOOGLE_G = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };
  function h(tag, props) {
    var e = document.createElement(tag); props = props || {};
    for (var k in props) {
      var v = props[k]; if (v == null || v === false) continue;
      if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); }
    return e;
  }

  /* the sign-in library: already there on the dashboard page, loaded on first use elsewhere */
  var sbP = null;
  function getSb() {
    if (window.AvantiAuth && window.AvantiAuth.sb) return Promise.resolve(window.AvantiAuth.sb);
    if (sbP) return sbP;
    sbP = new Promise(function (res, rej) {
      function make() { res(window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: false, detectSessionInUrl: false } })); }
      if (window.supabase) return make();
      var s = document.createElement('script'); s.src = base + 'vendor/supabase-js-2.45.4.min.js'; s.onload = make;
      s.onerror = function () { sbP = null; rej(new Error('Could not load sign-in. Check your internet connection.')); };
      document.head.append(s);
    });
    return sbP;
  }
  function rememberNext() { if (/^#\/t\//.test(location.hash)) store.set(NEXT_KEY, location.hash); }

  var root = null, api = { after: null }, lastFocus = null;
  function close(signedIn) {
    if (signedIn !== true && /^(#(d\/(q\/|pyq\/|handouts)|\/(membership|care)$)|\/games)/.test(store.get(NEXT_KEY) || '')) store.set(NEXT_KEY, null);   /* closed without signing in: the question link is not kept for a later sign-in */
    if (root) root.hidden = true; document.body.classList.remove('lm-open'); if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { /* the page may have changed */ } } lastFocus = null; }
  /* keep Tab inside the pop-up while it is open */
  function trap(e) {
    if (e.key !== 'Tab' || !root || root.hidden) return;
    var f = Array.prototype.filter.call(root.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'), function (x) { return !x.disabled && !x.hidden && x.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1], act = document.activeElement;
    if (!root.contains(act)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && act === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && act === last) { e.preventDefault(); first.focus(); }
  }

  function mount() {
    if (!root) {
      root = h('div', { class: 'lm', id: 'loginModal', hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lmTitle' });
      root.addEventListener('mousedown', function (e) { if (e.target === root) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root && !root.hidden) close(); else trap(e); });
      document.body.append(root);
    }
    if (!lastFocus && document.activeElement && document.activeElement !== document.body) lastFocus = document.activeElement;
  }
  /* "I am with you" for visitors without an account (owner's order, 2 Jan 2027): any element with data-guest; the form is guest() in care.js */
  function guest() {
    var box = h('div', { class: 'lm-dialog cg-d' }, h('button', { type: 'button', class: 'lm-x', 'aria-label': 'Close', text: '×', onclick: close }));
    function go() {
      box.append(window.AvantiCare.guest(h, async function (fn, a) { var r, sb = await getSb(); r = await sb.rpc(fn, a); if (r.error) throw new Error(/fetch|network/i.test(r.error.message) ? 'No connection. Your text is still here: please try again.' : /could not find|does not exist/i.test(r.error.message) ? 'This form is not ready yet. Please log in and write there.' : r.error.message); return r.data; }, close));
      mount(); root.textContent = ''; root.append(box); root.hidden = false; document.body.classList.add('lm-open'); box.setAttribute('tabindex', '-1'); var i = box.querySelector('input'), touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches; root.scrollTop = box.scrollTop = 0; setTimeout(function () { (touch || !i ? box : i).focus({ preventScroll: true }); }, 30);   /* on a phone the first field is never focused by itself: the keyboard would open and scroll the heading away */
    }
    if (window.AvantiCare) return go();
    var s = document.createElement('script'); s.src = base + 'care.js?v=1320'; s.onload = go; s.onerror = function () { toast('The form could not be loaded. Please try again.'); }; document.head.append(s);
  }

  function open(opts) {
    opts = opts || {}; mount();
    var testLink = /^#\/t\//.test(location.hash) || /^#\/t\//.test(store.get(NEXT_KEY) || '');
    var msg = opts.msg || '';
    var err = h('p', { class: 'lm-err', role: 'alert', hidden: !msg, text: msg });
    var avBox = h('section', { class: 'lm-av', hidden: true });   /* opened by the small link "Avanti student? Use your ID" */
    var gBtn = null;
    gBtn = h('button', { type: 'button', class: 'lm-google', html: GOOGLE_G + '<span>Continue with Google</span>', onclick: async function () {
      err.hidden = true; gBtn.disabled = true; gBtn.lastChild.textContent = 'Opening Google…';
      try {
        rememberNext();
        var sb = await getSb();
        var r = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: base,   /* the home page forwards ?code= to /qbank (site.js); `/` is the address already allowed in Supabase */ queryParams: { prompt: 'select_account' } } });
        if (r.error) throw r.error;
      } catch (e) { gBtn.disabled = false; gBtn.lastChild.textContent = 'Continue with Google'; err.textContent = 'Google sign-in did not start: ' + (e.message || e); err.hidden = false; }
    } });
    /* Discord (owner's order, 5 Dec 2026): the same OAuth way as Google; Discord gives the email */
    var dBtn = !DISCORD_ON ? null : h('button', { type: 'button', class: 'lm-google lm-discord', html: DISCORD_IC + '<span>Continue with Discord</span>', onclick: async function () {
      err.hidden = true; dBtn.disabled = true; dBtn.lastChild.textContent = 'Opening Discord…';
      try {
        rememberNext();
        var sb = await getSb();
        var r = await sb.auth.signInWithOAuth({ provider: 'discord', options: { redirectTo: base, scopes: 'identify email' } });
        if (r.error) throw r.error;
      } catch (e) { dBtn.disabled = false; dBtn.lastChild.textContent = 'Continue with Discord'; err.textContent = 'Discord sign-in did not start: ' + (e.message || e); err.hidden = false; }
    } });
    /* Telegram: Telegram's own sign-in page (no script from another site: the pages' security rules forbid that) sends the visitor back
       here with #tgAuthResult=...; the Edge Function telegram-login checks Telegram's signature and signs the account in */
    var tBtn = TELEGRAM_BOT_ID ? h('button', { type: 'button', class: 'lm-google lm-telegram', html: TELEGRAM_IC + '<span>Continue with Telegram</span>', onclick: function () {
      rememberNext();
      location.href = 'https://oauth.telegram.org/auth?bot_id=' + encodeURIComponent(TELEGRAM_BOT_ID) + '&origin=' + encodeURIComponent(location.origin) +
        '&request_access=write&return_to=' + encodeURIComponent(location.origin + '/');
    } }) : null;
    var idIn = h('input', { type: 'text', id: 'lgId', autocomplete: 'username', placeholder: 'e.g. 2401234567', required: true, maxlength: 40 });
    var dobIn = h('input', { type: 'date', id: 'lgDob', autocomplete: 'bday', required: true, max: new Date().toISOString().slice(0, 10) });
    var avErr = h('p', { class: 'lm-err', role: 'alert', hidden: true });
    var avBtn = h('button', { type: 'submit', class: 'lm-btn', text: 'Login with Avanti ID' });
    avBox.append(h('h3', { text: 'Login with Avanti ID' }),
      h('p', { class: 'lm-sub', text: 'Only for Avanti students. Use your Avanti ID and date of birth. Everybody else: use Continue with Google above.' }),
      h('form', { class: 'lm-form', onsubmit: async function (e) {
        e.preventDefault(); avErr.hidden = true;
        if (!idIn.value.trim() || !dobIn.value) { avErr.textContent = 'Enter your Avanti ID and date of birth.'; avErr.hidden = false; return; }
        avBtn.disabled = true; avBtn.textContent = 'Checking…';
        try {
          rememberNext();
          var r, body;
          try { r = await fetch(SUPABASE_URL + '/functions/v1/avanti-login', { method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ avanti_id: idIn.value.trim(), dob: dobIn.value }) }); }
          catch (x) { throw new Error('Could not reach the server. Check your internet connection.'); }
          body = await r.json().catch(function () { return {}; });
          if (!r.ok || !body.token_hash) throw new Error(body.error || 'Sign-in failed. Please try again.');
          var sb = await getSb();
          var v = await sb.auth.verifyOtp({ token_hash: body.token_hash, type: 'magiclink' });
          /* a whole class behind one school internet connection: Supabase lets only some sign-ins per minute through from one address (429). The one-time token is still good: wait and try again. */
          for (var n = 0; v.error && v.error.status === 429 && n < 12; n++) {
            avBtn.textContent = 'Many students are signing in. Please wait\u2026';
            await new Promise(function (ok) { setTimeout(ok, 8000 + Math.random() * 8000); });
            v = await sb.auth.verifyOtp({ token_hash: body.token_hash, type: 'magiclink' });
          }
          if (v.error && v.error.status === 429) throw new Error('Many students are signing in from this internet connection. Please try again in a few minutes.');
          if (v.error) throw new Error('Sign-in failed: ' + v.error.message);
          close(true);
          if (opts.after || api.after) await (opts.after || api.after)(); else location.href = base + 'dashboard';
        } catch (x) { avErr.textContent = x.message || String(x); avErr.hidden = false; avBtn.disabled = false; avBtn.textContent = 'Login with Avanti ID'; }
      } },
        h('label', { 'for': 'lgId', text: 'Avanti ID' }), idIn, h('label', { 'for': 'lgDob', text: 'Date of birth' }), dobIn, avErr, avBtn));
    var avLink = h('button', { type: 'button', class: 'lm-link lm-avl', 'aria-expanded': 'false', text: 'Avanti student? Use your ID', onclick: function () { avBox.hidden = !avBox.hidden; avLink.setAttribute('aria-expanded', String(!avBox.hidden)); if (!avBox.hidden) idIn.focus(); } });
    var helpBox = h('section', { class: 'lm-help' }, h('span', { text: 'Trouble signing in?' }),
      h('button', { type: 'button', class: 'lm-link', text: 'Contact Us', onclick: async function (ev) {
        if (helpBox.querySelector('.lm-helpbox')) return;
        var inner = h('div', { class: 'lm-helpbox' }, h('p', { class: 'lm-sub', text: 'Loading…' })); helpBox.append(inner);
        var c = null; try { var sb = await getSb(); var r = await sb.rpc('support_contact'); c = r.data; } catch (e) { c = null; }
        inner.textContent = '';
        if (!c || !c.email) { inner.append(h('p', { class: 'lm-sub', text: 'Contact details could not be loaded. Please try again.' })); return; }
        inner.append(h('a', { class: 'lm-btn lm-mail', href: 'mailto:' + c.email + '?subject=' + encodeURIComponent('Mathematics Dashboard: help with signing in'), text: '✉ Email ' + c.email }));
        if (c.phone) inner.append(h('a', { class: 'lm-btn lm-ghost', href: 'tel:' + c.phone.replace(/[^+\d]/g, ''), text: '☎ Call ' + c.phone }));
      } }));
    var dialog = h('div', { class: 'lm-dialog' },
      h('button', { type: 'button', class: 'lm-x', 'aria-label': 'Close', text: '×', onclick: close }),
      h('img', { class: 'lm-logo', src: base + 'img/ankit-logo-light.png?v=1320', alt: 'अंक-IT Mathematics', width: 220, height: 81 }),
      h('h2', { id: 'lmTitle', text: 'Log in or sign up' }),
      h('p', { class: 'lm-sub', text: 'One account for everybody, free of charge. New here? Continue with Google' + (DISCORD_ON ? ', Discord' : '') + (TELEGRAM_BOT_ID ? ' or Telegram' : '') + ' and your account is created for you.' }),
      /* what is free, what Premium gives and the free week (owner's order, 1 Jan 2027) */
      h('p', { class: 'lm-week' }, h('b', { text: '7 days free to use all Premium features.' }), ' If you like it, buy Premium (Rs. 365 a year). No payment details are asked now, and nothing is charged by itself.'),
      h('div', { class: 'lm-free', role: 'note' },
        h('ul', {}, h('li', {}, h('b', { text: 'Always free:' }), ' all past papers and PYQs with solutions, tests of PYQs, your scores and your performance.'),
          h('li', {}, h('b', { text: 'Premium:' }), ' practice questions (Non-PYQs) and their DPPs, handouts, PDFs with worked solutions.'))),
      testLink ? h('p', { class: 'lm-note', text: 'Sign in to open your test.' }) : null,
      gBtn, dBtn, tBtn, err, avLink, avBox,
      store.get(NEXT_KEY) === '#/care' ? h('p', { class: 'lm-note cg-l' }, 'No account? ', h('button', { type: 'button', class: 'lm-link', text: 'Write to Ankit as a guest', onclick: function () { store.set(NEXT_KEY, null); guest(); } })) : null,
      helpBox);
    root.textContent = ''; root.append(dialog); root.hidden = false; document.body.classList.add('lm-open');
    setTimeout(function () { try { gBtn.focus({ preventScroll: true }); } catch (e) { /* optional */ } }, 30);
  }

  /* Google's quick sign-in box (owner's order, 22 Dec 2026): "Sign in to unkganit.com with google.com", the visitor's Google accounts, one click.
     The BROWSER draws the box (FedCM: Chrome, Edge and other Chromium browsers) and talks to Google itself, so no script from another site is
     loaded (the pages' security rules forbid that; only connect-src names https://accounts.google.com/gsi/). It asks for the same thing as
     Google's own library: an ID token for our client, which Supabase checks (signature, client, nonce) before it signs anyone in. Browsers
     without it, visitors with no Google account in the browser and visitors who closed the box simply see the normal Login button. */
  var GOOGLE_CLIENT_ID = '243976742192-ck43jdmafbb150uasm9sgpusppmvv786.apps.googleusercontent.com';   /* public: the same client as "Continue with Google" */
  var GOOGLE_FEDCM = 'https://accounts.google.com/gsi/fedcm/config/passive.json';
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function toast(t) {
    var el = document.querySelector('.lg-toast') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'lg-toast', role: 'status' }));
    el.textContent = t; el.classList.add('on'); clearTimeout(el._t);
  }
  async function quickGoogle() {
    var de = document.documentElement, cred = null, raw;
    if (!('IdentityCredential' in window) || !navigator.credentials || !(window.crypto && crypto.subtle)) return;
    if (window.top !== window.self || de.classList.contains('signed-in') || de.classList.contains('embed')) return;
    if (/^\/(free-paper|games\/)/.test(location.pathname)) return;   /* the free test and the games need no login: no box over them (and no jump to the dashboard in the middle) */
    if (/[?&](code|error_description)=/.test(location.search) || /^#tgAuthResult=/.test(location.hash)) return;   /* another sign-in is being finished */
    try {
      raw = hex(crypto.getRandomValues(new Uint8Array(32)));
      var nonce = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)));   /* Google gets the hash, Supabase the value: a stolen token cannot be used again */
      cred = await navigator.credentials.get({ mediation: 'required', identity: { context: 'signin', mode: 'passive', providers: [{
        configURL: GOOGLE_FEDCM, clientId: GOOGLE_CLIENT_ID, nonce: nonce, fields: ['name', 'email', 'picture'],
        params: { response_type: 'id_token', scope: 'email profile openid', ss_domain: location.origin, nonce: nonce }
      }] } });
    } catch (e) { return; }   /* closed by the visitor, no Google account here, or not allowed now: the Login button is still there */
    var tok = cred && /eyJ[\w-]+\.[\w-]+\.[\w-]+/.exec(typeof cred.token === 'string' ? cred.token : JSON.stringify(cred.token || ''));
    if (!tok) return open({ msg: 'Google sign-in was not completed. Please use Continue with Google.' });
    try {
      toast('Signing you in…');
      var sb = await getSb(), v = await sb.auth.signInWithIdToken({ provider: 'google', token: tok[0], nonce: raw });
      if (v.error) throw v.error;
      rememberNext();
      var qb = document.querySelector('.qp-btns [data-next], [data-login][data-next]'), nx = qb && qb.getAttribute('data-next');
      if (nx && (/^\/q\//.test(location.pathname) || document.querySelector('.pq-sheet')) && NEXT_OK.test(nx)) store.set(NEXT_KEY, nx);   /* a question page or a past paper: the dashboard opens it */
      location.href = base + 'dashboard';
    } catch (e) {
      var t = document.querySelector('.lg-toast'); if (t) t.classList.remove('on');
      open({ msg: 'Google sign-in was not completed (' + (e.message || e) + '). Please use Continue with Google.' });
    }
  }
  /* started by the visitor's first move, touch, wheel or key, never by the page itself (no 'scroll': drawing the formulas scrolls too): a browser without a Google account (search engines, Lighthouse) writes an error for every try */
  var WAKE = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown'], woken = false;
  function wake() {
    if (woken) return; woken = true;
    WAKE.forEach(function (n) { window.removeEventListener(n, wake, true); });
    if (document.readyState === 'complete') quickGoogle(); else window.addEventListener('load', quickGoogle);
  }
  WAKE.forEach(function (n) { window.addEventListener(n, wake, { capture: true, passive: true }); });

  /* sign out from a public page (the dashboard page uses AvantiAuth.signOut, which does the same) */
  api.signOut = async function () {
    var gone = false;
    try { var sb = await getSb(); var r = await sb.auth.signOut({ scope: 'local' }); gone = !(r && r.error); } catch (e) { /* removed below */ }
    if (!gone) { try { Object.keys(window.localStorage).filter(function (k) { return /^sb-.*-auth-token/.test(k); }).forEach(function (k) { window.localStorage.removeItem(k); }); } catch (e) { /* storage blocked */ } }
    try { if (window.caches) { var ks = await window.caches.keys(); await Promise.all(ks.filter(function (k) { return k.indexOf('avanti-c-') === 0 || k.indexOf('avanti-teacher-') === 0; }).map(function (k) { return window.caches.delete(k); })); } } catch (e) { /* nothing cached */ }
    store.set('avanti-md-menu', null);
    location.href = base;
  };
  api.open = open; api.close = close; api.client = getSb;   /* client: the games save scores with it (games/games.js) */
  window.AvantiLogin = api;
  function byHash() { if (location.hash === '#guest' && /^\/i-am-with-you/.test(location.pathname)) guest(); }
  window.addEventListener('hashchange', byHash); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', byHash); else byHash();
  /* /?login=1 (sent by the dashboard when nobody is signed in) and test links open the pop-up straight away */
  (function () {
    var qs = new URLSearchParams(location.search), m = qs.get('loginmsg') || '';
    /* the address bar is not trusted: only the dashboard's own "Sign-in was not completed" message is shown, short, without links or phone numbers */
    m = /^Sign-in was not completed: /.test(m) ? m.slice(0, 160).replace(/https?:\/\/\S+|www\.\S+|\+?\d[\d\s-]{6,}\d/gi, '') : '';
    if (!qs.has('login') && !qs.has('loginmsg')) return;
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* optional */ }
    var go = function () { open({ msg: m }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();
  /* back from Telegram's sign-in page: #tgAuthResult=<base64 of the signed fields> */
  (function () {
    var m = /^#tgAuthResult=([A-Za-z0-9_\-+\/=]+)$/.exec(location.hash);
    if (!m) return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* optional */ }
    var fields; try { var b = m[1].replace(/-/g, '+').replace(/_/g, '/'); fields = JSON.parse(decodeURIComponent(escape(atob(b + '==='.slice((b.length + 3) % 4))))); } catch (e) { fields = null; }
    var fail = function (t) { var go = function () { open({ msg: t }); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); };
    if (!fields || !fields.id || !fields.hash) return fail('Telegram sign-in was not completed. Please try again.');
    (async function () {
      try {
        var r = await fetch(SUPABASE_URL + '/functions/v1/telegram-login', { method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(fields) });
        var body = await r.json().catch(function () { return {}; });
        if (!r.ok || !body.token_hash) throw new Error(body.error || 'Telegram sign-in failed. Please try again.');
        var sb = await getSb();
        var v = await sb.auth.verifyOtp({ token_hash: body.token_hash, type: 'magiclink' });
        if (v.error) throw new Error('Sign-in failed: ' + v.error.message);
        location.href = base + 'dashboard';   /* the dashboard opens a remembered test or question link itself (auth.js, NEXT_KEY) */
      } catch (x) { fail(x.message || String(x)); }
    })();
  })();
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-guest]')) { e.preventDefault(); return guest(); }
    var l = e.target.closest && e.target.closest('[data-login]');
    if (l && document.documentElement.classList.contains('signed-in')) {   /* already signed in: no sign-in pop-up, just say so */
      e.preventDefault(); var t = document.querySelector('.lg-toast') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'lg-toast', role: 'status' }));
      t.textContent = 'You are already logged in.'; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('on'); }, 3000); return;
    }
    if (l) { e.preventDefault(); var nx = l.getAttribute('data-next'); if (nx && NEXT_OK.test(nx)) store.set(NEXT_KEY, nx); open(); }
  });
})();
