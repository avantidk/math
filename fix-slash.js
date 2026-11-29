/* Used only by the 404 page: an address that ends with a slash (/maths/circle/) is sent to the same address without it (/maths/circle).
   If that page does not exist either, the 404 page simply stays (the new address has no slash, so there is no loop). */
(function () {
  var p = location.pathname;
  if (p.length > 1 && p.charAt(p.length - 1) === '/') {
    var q = p.replace(/\/+$/, '');
    if (q) location.replace(q + location.search + location.hash);
  }
})();
