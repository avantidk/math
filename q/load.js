/* /q/ pages: one small tag instead of seven on 9,000 pages (owner: keep the question pages lean). Loads the page scripts in this order
   (async = false keeps the order, as defer did): sign-in pop-up, maths fitting, KaTeX, options layout, the exam's sidebar widget, the shared
   top bar / footer, then q.js (which waits for the page itself when needed). data-v = release number, data-w = exam of the widget. */
(function () {
  var me = document.currentScript, v = me && me.getAttribute('data-v') || '', w = me && me.getAttribute('data-w'), q = v ? '?v=' + v : '';
  var list = ['/login.js' + q, '/mathfit.js' + q, '/vendor/katex-0.16.22.min.js', '/vendor/katex-auto-render-0.16.22.min.js', '/opts.js' + q];
  if (w && /^[a-z0-9-]+$/.test(w)) list.push('/q/w/' + w + '.js' + q);
  list.push('/q/chrome.js' + q, '/q.js' + q);
  list.forEach(function (src) { var s = document.createElement('script'); s.src = src; s.async = false; document.head.appendChild(s); });
})();
