/* Games: "Download to play offline" (owner's order, 27 Dec 2026). The button builds ONE .html file in the visitor's browser: the game's own page with its styles, fonts,
   scripts, pictures and questions inside, so it opens with a double click on a smart board without internet. Nothing is stored in the repository and the file is always the
   current version. The scripts see window.AVANTI_OFFLINE = {files: {path: data address}, json: the questions}: a new game reads its files through it (see tug-scene.js, tug.js). */
(function () {
'use strict';
const d = document, V = (/[?&]v=(\w+)/.exec(d.currentScript.src) || [])[1] || '';
/* the picture list of a game: on the page of all games its script is loaded first (never read as text: the live copy is compressed) */
const art = (name, src) => async () => { if (!window[name]) await new Promise((ok, no) => { const s = d.createElement('script'); s.src = src + '?v=' + V; s.onload = ok; s.onerror = () => no(new Error(src)); d.head.append(s); }); return window[name].files; };
const FILES = { 'tug-of-war': { name: 'Tug-of-War-unkganit.html', json: '/games/l1.json', files: art('TUG_ART', '/games/tug-art.js') },
  'cricket-run-chase': { name: 'Cricket-Run-Chase-unkganit.html', json: '/games/l1.json', files: art('CRICKET_ART', '/games/cricket-art.js') },
  'relay-race': { name: 'Relay-Race-unkganit.html', json: '/games/l1.json', files: art('RELAY_ART', '/games/relay-art.js') } };
/* one file; a second try after a short wait, because a school line can be weak */
const get = async (u, again) => { try { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r; } catch (e) { if (again) throw e; await new Promise(ok => setTimeout(ok, 800)); return get(u, true); } }, v = u => u + (/\?/.test(u) ? '' : '?v=' + V);
const data = async u => { const b = await (await get(u)).blob(); return new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); }); };
async function css(u) {   /* fonts and pictures of a style sheet go inside it; the older font formats are not needed */
  const base = new URL(u, location.origin); let t = await (await get(base.href)).text(); t = t.replace(/,\s*url\([^)]*\.(?:woff|ttf)[^)]*\)\s*format\([^)]*\)/g, '');
  const all = [...new Set([...t.matchAll(/url\((['"]?)(?!data:|#)([^)'"]+)\1\)/g)].map(m => m[2]))], got = {};
  await Promise.all(all.map(async x => { try { got[x] = await data(new URL(x, base).href); } catch (e) { got[x] = 'data:,'; } }));
  return t.replace(/url\((['"]?)(?!data:|#)([^)'"]+)\1\)/g, (m, q, x) => 'url("' + got[x] + '")');
}
async function build(slug, say) {
  const G = FILES[slug], page = new DOMParser().parseFromString(await (await get('/games/' + slug)).text(), 'text/html'), $ = s => [...page.querySelectorAll(s)];
  const sheets = $('link[rel=stylesheet]').map(x => x.getAttribute('href')), scripts = $('script[src]').map(x => x.getAttribute('src')).filter(x => /^\/(?!cdn-cgi\/|\/)/.test(x) && !/(?:^|\/)(?:site|login|pwa|offline|fix-slash)\.js/.test(x));   /* Cloudflare adds a script of its own (/cdn-cgi/) to the live page */
  $('header.sh, footer.sf, .skip, script, link, meta[http-equiv], noscript, [data-offline], .gm-off, .pg-crumbs').forEach(x => x.remove()); $('[data-scores]').forEach(x => x.closest('section').remove());
  $('a[href^="/"]').forEach(a => a.setAttribute('href', 'https://unkganit.com' + a.getAttribute('href')));
  let done = 0; const list = await G.files(), n = list.length + sheets.length + scripts.length + 1, tick = x => { say(Math.round(++done / n * 100)); return x; }, files = {};
  const [styles, code, json] = await Promise.all([Promise.all(sheets.map(u => css(u).then(tick))), Promise.all(scripts.map(u => get(u).then(r => r.text()).then(tick))), get(v(G.json)).then(r => r.text()).then(tick), Promise.all(list.map(u => data(v(u)).then(x => { files[u] = tick(x); })))]);
  const esc = t => t.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
  return new Blob(['<!doctype html>\n<html lang="en-IN">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>' + page.title.replace(/[<&]/g, '') + '</title>\n<style>', styles.join('\n').replace(/<\/style/gi, ''), '</style>\n</head>\n<body class="' + page.body.className + '">\n', page.body.innerHTML,
    '\n<script>window.AVANTI_OFFLINE={files:' + esc(JSON.stringify(files)) + ',json:' + esc(json) + '};</script>\n', ...code.map(t => '<script>' + esc(t) + '\n</script>\n'), '</body>\n</html>\n'], { type: 'text/html' });
}
d.querySelectorAll('[data-offline]').forEach(b => {
  const t = b.querySelector('span'), was = t.textContent;
  let back = 0;
  b.addEventListener('click', async () => {
    if (b.disabled) return; clearTimeout(back); b.disabled = true; t.textContent = 'Preparing the file…'; let on = true;   /* on: progress may still be written */
    try {
      const f = await build(b.dataset.offline, p => { if (on) t.textContent = 'Preparing the file… ' + p + '%'; }), u = URL.createObjectURL(f), a = d.createElement('a');
      a.href = u; a.download = FILES[b.dataset.offline].name; d.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); on = false; t.textContent = '✓ Downloaded (' + (f.size / 1048576).toFixed(1) + ' MB). Open the file to play'; back = setTimeout(() => { t.textContent = was; }, 20000);
    } catch (e) { on = false; console.error('Offline game:', e); t.textContent = 'Could not download. Tap to try again'; }
    b.disabled = false;
  });
});
})();
