/* Used by the 404 page and FIRST in /dashboard and /qbank (whose files are relative, so /dashboard/ would load nothing): an address that ends with a slash (/maths/circle/) is sent to the same address without it (/maths/circle).
   If that page does not exist either, the 404 page simply stays (the new address has no slash, so there is no loop).
   Safety stop: the same address is never redirected twice within 3 seconds (a real loop comes back in well under a second; a person typing the address again a few seconds later is sent on again) (in case a server ever sent it back to the slash version). */
(function () {
  var p = location.pathname, old = /^(\/learn\/pdf\/.+?)-(np-)?dpp\.pdf$/.exec(p);
  if (old && !/-pyqs-dpp\.pdf$/.test(p)) { location.replace(old[1] + (old[2] ? '-non-pyqs-dpp.pdf' : '-pyqs-dpp.pdf')); return; }   /* names of the DPP files before 2 Jan 2027 */
  if (p.length > 1 && p.charAt(p.length - 1) === '/') {
    var q = p.replace(/\/+$/, '');
    if (!q) return;
    try {
      var last = JSON.parse(window.sessionStorage.getItem('fixSlash') || 'null'), now = Date.now();
      if (last && last.p === q && now - last.t < 3000) return;   /* we just sent this visitor there: stop, show the 404 page */
      window.sessionStorage.setItem('fixSlash', JSON.stringify({ p: q, t: now }));
    } catch (e) { /* no storage: still redirect once */ }
    location.replace(q + location.search + location.hash);
  }
})();
