/* Moving graphics of Learn (owner's order, 1 Jan 2027): AvantiSim.add(name, {...}) describes one simulation, <section class="sim" data-sim="name"> shows it.
   w [x1,x2,y1,y2] the part of the plane that is shown; s sliders [key, words, min, max, start, step] or ticks [key, words, true/false]; p points to drag {P: [x,y] or {at:[x,y], on: f(point) -> point}};
   play [key, seconds, 'loop' or 'swing'] the slider that the Play button moves; d3 true = drag turns the view; draw(g, v, P) draws and returns the lines under the picture.
   Own code, no library (strict security policy). Nothing moves for visitors who switched motion off; a picture that is not on the screen stands still. */
(function () {
  'use strict';
  var S = {}, C = { b: '#1d4ed8', r: '#d62828', g: '#15803d', o: '#b45309', v: '#7c3aed', k: '#111827', y: '#64748b', f: '#cfe3ff', h: '#ffe3c2' };
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function col(c) { return C[c] || c || C.k; }
  function num(x, d) { var k = Math.pow(10, d == null ? 2 : d), r = Math.round(x * k) / k; return (r < 0 ? '−' + (-r) : String(r === 0 ? 0 : r)); }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function label(t) { return esc(t).replace(/_(\w)/g, '<tspan dy="4" font-size="70%">$1</tspan><tspan dy="-4">\u200b</tspan>'); }
  function rich(t) { return esc(t).replace(/_(\w)/g, '<sub>$1</sub>').replace(/\^(−?\w)/g, '<sup>$1</sup>').replace(/\*(.+?)\*/g, '<b>$1</b>'); }
  function G(box, W, view, rec) {   /* rec: a list that collects the places of everything drawn (not the grid and not endless lines) */
    var mute = 0;
    var k = W / (box[1] - box[0]), H = Math.round((box[3] - box[2]) * k), o = [], cy = Math.cos(view[0]), sy = Math.sin(view[0]), cp = Math.cos(view[1]), sp = Math.sin(view[1]);
    function pr(p) { var a = p[0] * cy + p[1] * sy, b = -p[0] * sy + p[1] * cy; return [b, p[2] * cp - a * sp]; }   /* space to plane: turn about z, then tilt */
    function q(p, r) { var t = p.length > 2 ? pr(p) : p; if (rec && !mute) rec(p, r || 0); return [(t[0] - box[0]) * k, H - (t[1] - box[2]) * k]; }
    function f(x) { return Math.round(x * 10) / 10; }
    function st(c, w, d, fill, op) { return ' stroke="' + (c === 'none' ? c : col(c)) + '" stroke-width="' + (w || 2) + '"' + (d ? ' stroke-dasharray="' + (d === true ? '6 5' : d) + '"' : '') + ' fill="' + (fill ? col(fill) : 'none') + '"' + (op ? ' fill-opacity="' + op + '"' : '') + ' stroke-linecap="round" stroke-linejoin="round"'; }
    var g = {
      W: W, H: H, k: k, box: box, q: q, pr: pr, html: function () { return o.join(''); },
      seg: function (a, b, c, w, d) { a = q(a); b = q(b); o.push('<path d="M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]) + '"' + st(c, w, d) + '/>'); return g; },
      line: function (a, b, c, w, d) { var n = a.length, u = a.map(function (x, i) { return b[i] - x; }), l = Math.sqrt(u.reduce(function (s, x) { return s + x * x; }, 0)) || 1, t = 40 / l; function e(s) { var r = []; for (var i = 0; i < n; i++) r.push(a[i] + s * t * u[i]); return r; } mute++; g.seg(e(-1), e(1), c, w, d); mute--; return g; },
      lin: function (A, B, D, c, w, d) { var n = A * A + B * B, p = [-A * D / n, -B * D / n]; return g.line(p, [p[0] - B, p[1] + A], c, w, d); },
      path: function (P, c, w, d, fill, op) { o.push('<path d="' + P.map(function (p, i) { p = q(p); return (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); }).join('') + (fill ? 'Z' : '') + '"' + st(c, w, d, fill, op) + '/>'); return g; },
      curve: function (F, a, b, c, w, d, fill, op) { var P = [], n = 90; for (var i = 0; i <= n; i++) P.push(F(a + (b - a) * i / n)); return g.path(P, c, w, d, fill, op); },
      circ: function (m, r, c, w, d, fill, op) { var a = q(m, Math.abs(r)); o.push('<circle cx="' + f(a[0]) + '" cy="' + f(a[1]) + '" r="' + f(Math.abs(r) * k) + '"' + st(c, w, d, fill, op) + '/>'); return g; },
      dot: function (p, t, c, dx, dy) { var a = q(p); o.push('<circle cx="' + f(a[0]) + '" cy="' + f(a[1]) + '" r="4.5" fill="' + col(c) + '"/>'); if (t) g.txt(p, t, c, dx == null ? 9 : dx, dy == null ? -9 : dy); return g; },
      txt: function (p, t, c, dx, dy, mid) { var a = q(p); o.push('<text x="' + f(a[0] + (dx || 0)) + '" y="' + f(a[1] + (dy || 0)) + '" fill="' + col(c) + '"' + (mid ? ' text-anchor="middle"' : '') + '>' + label(t) + '</text>'); return g; },
      arrow: function (a, b, c, w, d) { var x = q(a), y = q(b), u = [y[0] - x[0], y[1] - x[1]], l = Math.hypot(u[0], u[1]); if (l < 2) return g; u = [u[0] / l, u[1] / l]; var h = Math.min(13, l * .5), e = [y[0] - u[0] * h, y[1] - u[1] * h];
        o.push('<path d="M' + f(x[0]) + ' ' + f(x[1]) + 'L' + f(e[0]) + ' ' + f(e[1]) + '"' + st(c, w || 2.6, d) + '/><path d="M' + f(y[0]) + ' ' + f(y[1]) + 'L' + f(e[0] - u[1] * h * .42) + ' ' + f(e[1] + u[0] * h * .42) + 'L' + f(e[0] + u[1] * h * .42) + ' ' + f(e[1] - u[0] * h * .42) + 'Z" fill="' + col(c) + '"/>'); return g; },
      right: function (v, a, b, s) { s = s || .28; function u(p) { var d = p.map(function (x, i) { return x - v[i]; }), l = Math.sqrt(d.reduce(function (t, x) { return t + x * x; }, 0)) || 1; return d.map(function (x) { return x / l * s; }); } var x = u(a), y = u(b), A = v.map(function (t, i) { return t + x[i]; }), B = v.map(function (t, i) { return t + y[i]; }), M = v.map(function (t, i) { return t + x[i] + y[i]; }); return g.path([A, M, B], 'k', 1.4); },
      ang: function (v, a, b, r, t, c) { var x, y; if (v.length > 2) { var n = function (p) { var d = p.map(function (z, i) { return z - v[i]; }), l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) || 1; return d.map(function (z) { return z / l; }); }; x = n(a); y = n(b); var P = []; for (var i = 0; i <= 20; i++) { var s = i / 20, m = [0, 1, 2].map(function (j) { return x[j] * (1 - s) + y[j] * s; }), l = Math.hypot(m[0], m[1], m[2]) || 1; P.push([0, 1, 2].map(function (j) { return v[j] + m[j] / l * r; })); } g.path(P, c || 'o', 2); if (t) g.txt(P[10], t, c || 'o', 5, -4); return g; }
        x = Math.atan2(a[1] - v[1], a[0] - v[0]); y = Math.atan2(b[1] - v[1], b[0] - v[0]); while (y - x > Math.PI) y -= 2 * Math.PI; while (y - x < -Math.PI) y += 2 * Math.PI; g.curve(function (z) { return [v[0] + r * Math.cos(z), v[1] + r * Math.sin(z)]; }, x, y, c || 'o', 2); if (t) { var z = (x + y) / 2, R = r + 15 / k; g.txt([v[0] + R * Math.cos(z), v[1] + R * Math.sin(z)], t, c || 'o', 0, 5, 1); } return g; },
      axes: function (step) { mute++; step = step === 0 ? 0 : step || 1; var i; if (step) { for (i = Math.ceil(box[0] / step) * step; i <= box[1]; i += step) g.seg([i, box[2]], [i, box[3]], '#edf1f7', 1); for (i = Math.ceil(box[2] / step) * step; i <= box[3]; i += step) g.seg([box[0], i], [box[1], i], '#edf1f7', 1); }
        g.arrow([box[0], 0], [box[1], 0], 'y', 1.4).arrow([0, box[2]], [0, box[3]], 'y', 1.4).txt([box[1], 0], 'x', 'y', -12, 17).txt([0, box[3]], 'y', 'y', 8, 13); mute--; return g; },
      axes3: function (n, no) { [[n, 0, 0, 'x'], [0, n, 0, 'y'], [0, 0, n, 'z']].forEach(function (a) { var e = a.slice(0, 3); g.seg(e.map(function (x) { return -x * .25; }), [0, 0, 0], 'y', 1.2, true).arrow([0, 0, 0], e, 'y', 1.6).txt(e, a[3], 'y', 7, -5); }); if (!no) g.txt([0, 0, 0], 'O', 'y', -16, 15); return g; }
    };
    return g;
  }
  function make(el) {
    var d = S[el.getAttribute('data-sim')]; if (!d || el._on) return; el._on = 1;
    var v = {}, P = {}, view = [d.yaw == null ? .55 : d.yaw, .42], W = 0, g, H = 0, pts = null, run = false, last = 0, dir = 1, seen = true, want = false, pl = d.play, inp = {}, NS = 'http://www.w3.org/2000/svg';
    var fig = document.createElement('div'), svg = document.createElementNS(NS, 'svg'), art = document.createElementNS(NS, 'g'), top = document.createElementNS(NS, 'g'), out = document.createElement('div'), ctl = document.createElement('div'), bar = document.createElement('div');
    fig.className = 'sim-f'; out.className = 'sim-o'; ctl.className = 'sim-c'; bar.className = 'sim-b'; svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', (el.querySelector('h3') || {}).textContent || 'Simulation'); svg.appendChild(art); svg.appendChild(top); fig.appendChild(svg);
    function reset() { (d.s || []).forEach(function (s) { v[s[0]] = s.length > 3 ? s[4] : s[2]; if (inp[s[0]]) inp[s[0]].set(); }); Object.keys(d.p || {}).forEach(function (k) { var a = d.p[k]; P[k] = (Array.isArray(a) ? a : a.at).slice(); }); view = [d.yaw == null ? .55 : d.yaw, .42]; dir = 1; fr = null; if (d.d3) { pts = null; H = 0; } }
    /* no empty space (owner's order, 2 Jan 2027): the picture shows only the part that is used at some position of the sliders; d.w is the outer limit */
    var had = {};
    function rec(p, r) { var k = p.map(function (x) { return Math.round(x * 5); }).join() + '|' + Math.round(r * 5); if (!had[k] && p.every(isFinite)) { had[k] = 1; pts.push([p.slice(), r]); } }
    function now() { try { d.draw(G(d.w, 600, view, rec), v, P); } catch (e) { } }
    function measure() {
      had = {}; pts = [];
      var s = d.s || [], save = {};
      if (d.d3) { now(); return; }   /* in space: tight around the first position; it grows only when something would leave the picture (draw) */
      Object.keys(v).forEach(function (k) { save[k] = v[k]; });
      (function go(i) { if (i === s.length) { now(); return; }
        var x = s[i], n = x.length <= 3 ? 0 : pl && x[0] === pl[0] ? 12 : 2; if (!n) { v[x[0]] = true; go(i + 1); return; }
        for (var j = 0; j <= n; j++) { v[x[0]] = x[2] + (x[3] - x[2]) * j / n; go(i + 1); } })(0);
      Object.keys(save).forEach(function (k) { v[k] = save[k]; });
    }
    function fit() {
      if (!pts) measure(); if (d.p || d.full || !pts.length) return d.w.slice();   /* points to drag need the room */
      var o = G(d.w, 600, view), b = [1e9, -1e9, 1e9, -1e9];
      pts.forEach(function (x) { var t = x[0].length > 2 ? o.pr(x[0]) : x[0], r = x[1]; b = [Math.min(b[0], t[0] - r), Math.max(b[1], t[0] + r), Math.min(b[2], t[1] - r), Math.max(b[3], t[1] + r)]; });
      if (!d.d3) b = [Math.max(b[0], d.w[0]), Math.min(b[1], d.w[1]), Math.max(b[2], d.w[2]), Math.min(b[3], d.w[3])];
      var k = W / (b[1] - b[0] + 1), mx = 30 / k, my = 24 / k; return [b[0] - mx, b[1] + mx, b[2] - my * 1.2, b[3] + my];
    }
    function frame() {   /* the height stays the same while the view is turned */
      var b = fit(), bw = b[1] - b[0], bh = b[3] - b[2], k, x, y;
      if (!H) H = Math.round(Math.max(220, Math.min(W * bh / bw, Math.max(300, Math.min(520, W * 1.06, window.innerHeight * .66)))));
      k = Math.min(W / bw, H / bh); x = (W / k - bw) / 2; y = (H / k - bh) / 2; return [b[0] - x, b[1] + x, b[2] - y, b[3] + y];
    }
    var fr = null;
    function draw() {
      var w = Math.round(fig.clientWidth); if (!w) return; if (w !== W) { W = w; H = 0; fr = null; } if (d.d3 && pts) { var n = pts.length; now(); if (pts.length > n) fr = null; } if (!fr) fr = frame();
      g = G(fr, W, view); var t = d.draw(g, v, P) || []; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + g.H); svg.setAttribute('width', W); svg.setAttribute('height', g.H); art.innerHTML = g.html();
      Object.keys(hs).forEach(function (k) { var a = g.q(P[k]); hs[k].setAttribute('transform', 'translate(' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ')'); }); out.innerHTML = t.map(function (x) { return '<p>' + rich(x) + '</p>'; }).join('');
    }
    var wait = false; function later() { if (wait) return; wait = true; requestAnimationFrame(function () { wait = false; draw(); }); }
    var hs = {}; Object.keys(d.p || {}).forEach(function (k) {
      var h = document.createElementNS(NS, 'g'), on = false; h.setAttribute('class', 'sim-h'); h.innerHTML = '<circle r="24" fill="transparent"/><circle r="11" fill="#f59e0b" fill-opacity=".28" stroke="#d97706" stroke-width="1.5"/>'; top.appendChild(h); hs[k] = h;
      h.addEventListener('pointerdown', function (e) { on = true; h.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); });
      h.addEventListener('pointermove', function (e) { if (!on) return; var r = svg.getBoundingClientRect(), b = g.box, x = b[0] + (e.clientX - r.left) / r.width * (b[1] - b[0]), y = b[3] - (e.clientY - r.top) / r.height * (b[3] - b[2]), m = 14 / g.k; x = Math.max(b[0] + m, Math.min(b[1] - m, x)); y = Math.max(b[2] + m, Math.min(b[3] - m, y)); P[k] = d.p[k].on ? d.p[k].on([x, y], v, P) : [x, y]; later(); });
      ['pointerup', 'pointercancel'].forEach(function (n) { h.addEventListener(n, function () { on = false; }); });
    });
    if (d.d3) { var px = null; svg.classList.add('sim-3'); svg.addEventListener('pointerdown', function (e) { px = [e.clientX, e.clientY]; svg.setPointerCapture(e.pointerId); }); svg.addEventListener('pointermove', function (e) { if (!px) return; view[0] -= (e.clientX - px[0]) * .01; view[1] = Math.max(-.2, Math.min(1.4, view[1] + (e.clientY - px[1]) * .008)); px = [e.clientX, e.clientY]; fr = null; later(); }); ['pointerup', 'pointercancel'].forEach(function (n) { svg.addEventListener(n, function () { px = null; }); }); }
    (d.s || []).forEach(function (s) {
      var l = document.createElement('label'), i = document.createElement('input'), a = document.createElement('span');
      if (s.length <= 3) { i.type = 'checkbox'; l.className = 'sim-t'; a.textContent = s[1]; l.appendChild(i); l.appendChild(a); i.onchange = function () { v[s[0]] = i.checked; draw(); }; inp[s[0]] = { set: function () { i.checked = v[s[0]]; } }; }
      else { var b = document.createElement('output'); i.type = 'range'; i.min = s[2]; i.max = s[3]; i.step = s[5] || (s[3] - s[2]) / 200; a.innerHTML = rich(s[1]); l.appendChild(a); l.appendChild(i); l.appendChild(b); i.oninput = function () { v[s[0]] = +i.value; stop(); inp[s[0]].set(1); draw(); }; inp[s[0]] = { set: function (own) { if (!own) i.value = v[s[0]]; b.textContent = num(v[s[0]], s[6] == null ? 2 : s[6]) + (s[7] || ''); } }; }
      ctl.appendChild(l);
    });
    function btn(t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ln-btn'; b.textContent = t; b.onclick = f; bar.appendChild(b); return b; }
    function tick(t) {
      if (!run) return; requestAnimationFrame(tick); if (t - last < 30) return; var dt = last ? Math.min(.1, (t - last) / 1000) : .03; last = t; if (!seen) return;
      var s = d.s.filter(function (x) { return x[0] === pl[0]; })[0], x = v[pl[0]] + dir * dt * (s[3] - s[2]) / pl[1];
      if (pl[2] === 'swing') { if (x >= s[3]) { x = s[3]; dir = -1; } if (x <= s[2]) { x = s[2]; dir = 1; } } else if (x > s[3]) x = s[2] + (x - s[3]);
      v[pl[0]] = x; inp[pl[0]].set(); draw();
    }
    function stop() { run = false; if (pb) { pb.textContent = '▶ Play'; pb.setAttribute('aria-pressed', 'false'); } }
    function start() { if (run || !pl) return; run = true; last = 0; pb.textContent = '❚❚ Pause'; pb.setAttribute('aria-pressed', 'true'); requestAnimationFrame(tick); }
    var pb = pl ? btn('▶ Play', function () { if (run) { want = false; stop(); } else start(); }) : null; btn('Reset', function () { stop(); reset(); draw(); });
    var box = document.createElement('div'), side = document.createElement('div'); box.className = 'sim-in'; side.className = 'sim-s'; [out, ctl, bar].forEach(function (x) { side.appendChild(x); }); box.appendChild(fig); box.appendChild(side); var ref = el.querySelector('.sim-try'); el.insertBefore(box, ref);
    reset(); draw();
    if (window.ResizeObserver) new ResizeObserver(function () { if (Math.round(fig.clientWidth) !== W) draw(); }).observe(fig);
    if (window.IntersectionObserver) { want = el.hasAttribute('data-auto') && !still; seen = false; new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen && want) { want = false; start(); } }, { threshold: .35 }).observe(fig); }
  }
  function all() { document.querySelectorAll('.sim[data-sim]').forEach(function (el) {
    function go() { try { make(el); } catch (e) { console.error(e); } }
    if (el.tagName !== 'DETAILS') return go();   /* closed until it is opened (owner's order, 2 Jan 2027): drawn only then */
    if (!el._w) { el._w = 1; el.addEventListener('toggle', function () { if (el.open) go(); }); }
    if (el.id && '#' + el.id === location.hash) { el.open = true; el.scrollIntoView(); } if (el.open) go();
  }); }
  window.AvantiSim = { add: function (n, d) { S[n] = d; }, num: num, all: all, names: S };
  if (document.readyState === 'complete') setTimeout(all, 0); else window.addEventListener('load', all);
  window.addEventListener('hashchange', all);
})();
