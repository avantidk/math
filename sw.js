/* अंक-IT service worker. It only makes the site installable and gives a friendly page when there is no internet.
   Never cached here: sign-in, the database and the private question files (they are cross-origin, so this worker does not see them;
   boot.js keeps its own per-account copy of the content). Pages are always fetched fresh first, so a new release shows at once. */
const VER = 'avanti-sw-v1296';   /* bump with every release (boot.js BUILD): the offline page and shell are fetched again and old caches are dropped */
const MAX_PAGES = 120;   /* pages kept for offline use (the newest visits); there are about 9,000 question pages, the cache must not grow with every visit */
const OFFLINE = '/offline.html';
const SHELL = [OFFLINE, '/img/icon/pwa-192.png', '/vendor/fonts/inter-latin.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('avanti-sw-') && k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* keeps only the newest MAX_PAGES saved pages (cache keys keep insertion order; a page put again moves to the end) */
function trimPages(c) {
  return c.keys().then(ks => { const pages = ks.filter(k => !STATIC.test(new URL(k.url).pathname) && new URL(k.url).pathname !== OFFLINE); return Promise.all(pages.slice(0, Math.max(0, pages.length - MAX_PAGES)).map(k => c.delete(k))); }).catch(() => {});
}
const STATIC = /\.(?:css|js|woff2|png|webp|jpg|jpeg|svg|ico)$|^\/games\/\w+\.json$/i;
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    /* pages: the network first; with no internet, the last copy of that page, or the offline page */
    /* one saved copy per page address, without its ?query (sign-in codes and messages are never stored, and the cache does not grow) */
    const key = url.origin + url.pathname;
    e.respondWith(fetch(req).then(res => { if (res.ok && !res.redirected) { const copy = res.clone(); caches.open(VER).then(c => c.delete(key).then(() => c.put(key, copy)).then(() => trimPages(c))); } return res; })
      .catch(() => caches.match(key).then(hit => hit || caches.match(OFFLINE))));
    return;
  }
  if (STATIC.test(url.pathname)) {
    /* files (their address changes with every release): the saved copy at once, refreshed in the background */
    e.respondWith(caches.open(VER).then(c => c.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); c.keys().then(ks => Promise.all(ks.filter(k => { const u = new URL(k.url); return u.pathname === url.pathname && u.search !== url.search; }).map(k => c.delete(k)))).then(() => c.put(req, copy)); }   /* older ?v= copies of the same file are dropped */
        return res; }).catch(() => hit);
      return hit || net;
    })));
  }
});
