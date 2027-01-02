/* Simulations of the chapter Groups (see engine.js), for /learn/iit-jam-cuet-pg */
(function () {
  'use strict'; var A = window.AvantiSim, n = A.num, T = 2 * Math.PI, PAL = ['b', 'r', 'g', 'o', 'v', '#0e7490', '#be185d', '#4d7c0f', '#64748b', '#9a3412', '#1e3a8a', '#a21caf'];
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; } function lcm(a, b) { return a / gcd(a, b) * b; } function phi(m) { var s = 0, k; for (k = 1; k <= m; k++) if (gcd(k, m) === 1) s++; return s; }
  function on(k, m, r, c) { var t = Math.PI / 2 - T * k / m; c = c || [0, 0]; return [c[0] + (r || 1) * Math.cos(t), c[1] + (r || 1) * Math.sin(t)]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } function short(a, b, r) { var d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [mix(a, b, r / d), mix(a, b, 1 - r / d)]; }
  function ring(g, m, r, c, hot) { g.circ(c || [0, 0], r || 1, 'y', 1.2, true); for (var k = 0; k < m; k++) { var p = on(k, m, r, c); g.circ(p, .04, 'k', 1, 0, hot && hot[k] ? hot[k] : '#ffffff', 1); if (m < 25) g.txt(on(k, m, (r || 1) + .17, c), String(k), hot && hot[k] ? 'k' : 'y', 0, 5, 1); } }
  function seq(a, m) { return a.slice(0, m).join(', ') + (a.length > m ? ', …' : ''); }
  /* the cyclic subgroup made by one element of Z_n */
  A.add('jump', { full: 1, w: [-1.35, 1.35, -1.3, 1.3], s: [['n', 'n (number of points)', 3, 24, 12, 1, 0], ['a', 'Jump a', 1, 23, 5, 1, 0], ['t', 'Jumps made', 0, 24, 24, 1, 0]], play: ['t', 8, 'loop'], draw: function (g, v) {
    var m = v.n, a = v.a % m, d = gcd(a, m), o = m / d, hot = {}, L = [0], x = 0, j = Math.floor(v.t + .001); hot[0] = 'b'; for (var i = 0; i < Math.min(j, o); i++) { x = (x + a) % m; hot[x] = 'b'; if (x) L.push(x); }
    ring(g, m, 1, 0, hot); x = 0; for (i = 0; i < Math.min(j, o) && a; i++) { var q = short(on(x, m), on((x + a) % m, m), .05); g.arrow(q[0], q[1], 'b', 2); x = (x + a) % m; }
    var full = j >= o; return ['Points reached: ' + seq(L, 12), full ? 'The order of ' + a + ' is ' + m + ' / gcd(' + m + ', ' + a + ') = *' + o + '*' : 'Jump ' + j + ': not back at 0 yet', o === m ? '*gcd = 1: ' + a + ' is a generator.* Z_n has ' + phi(m) + ' generators for n = ' + m + '.' : 'gcd(' + m + ', ' + a + ') = ' + d + ': ' + a + ' is not a generator.']; } });
  /* the symmetries of a regular polygon */
  A.add('mirror', { full: 1, w: [-1.9, 1.9, -1.6, 1.6], s: [['n', 'Number of corners', 3, 8, 4, 1, 0], ['k', 'Turns by 360°/n', 0, 7, 1, 1, 0], ['m', 'First the reflection s', false], ['t', 'Movement', 0, 1, 1, .01]], play: ['t', 4, 'loop'], draw: function (g, v) {
    var m = v.n, k = v.k % m, s = v.m, t1 = s ? Math.min(1, v.t * 2) : 0, t2 = s ? Math.max(0, v.t * 2 - 1) : v.t, P = [], i, e = [];
    for (i = 0; i < m; i++) { var p = on(i, m, 1.15); if (s) p = [p[0] * Math.cos(Math.PI * t1), p[1]]; var a = T * k / m * t2, c = Math.cos(a), z = Math.sin(a); P.push([p[0] * c - p[1] * z, p[0] * z + p[1] * c]); e.push(on(i, m, 1.15)); }
    g.path(e.concat([e[0]]), 'y', 1.2, true).path(P, s ? 'r' : 'b', 2.6, 0, s ? '#ffd9c9' : 'f', .8); if (s && v.t < .5) g.seg([0, -1.5], [0, 1.5], 'o', 1.6, true);
    if (s && v.t > .99) { a = Math.PI / 2 + Math.PI * k / m; g.seg([-1.5 * Math.cos(a), -1.5 * Math.sin(a)], [1.5 * Math.cos(a), 1.5 * Math.sin(a)], 'o', 1.6, true); }
    for (i = 0; i < m; i++) { g.circ(P[i], .1, 'k', 1, 0, '#ffffff', 1).txt(P[i], String(i + 1), 'k', 0, 5, 1); g.txt(on(i, m, 1.42), String(i + 1), 'y', 0, 5, 1); }
    var w = (k > 1 ? 'r^' + k : k ? 'r' : '') + (s ? 's' : '') || 'e'; return ['This is *' + w + '*, one of the ' + 2 * m + ' elements of D_' + m, s ? 'A reflection in the dashed axis. Its order is *2*.' : k ? 'A rotation by ' + n(360 * k / m, 1) + '°. Its order is ' + m + ' / gcd(' + m + ', ' + k + ') = *' + m / gcd(m, k) + '*.' : 'The identity, order 1.']; } });
  /* how many elements of each order */
  A.add('orders', { full: 1, w: [-1.35, 1.35, -1.3, 1.3], s: [['n', 'n', 2, 36, 12, 1, 0], ['d', 'Show one order only (0 = all)', 0, 36, 0, 1, 0]], play: ['n', 20, 'loop'], draw: function (g, v) {
    var m = Math.round(v.n), D = [], k; for (k = 1; k <= m; k++) if (m % k === 0) D.push(k); g.circ([0, 0], 1, 'y', 1.2, true);
    for (k = 0; k < m; k++) { var o = m / gcd(k, m), p = on(k, m), sh = !v.d || v.d === o; g.circ(p, m > 24 ? .07 : .1, 'k', 1, 0, sh ? PAL[D.indexOf(o) % 12] : '#ffffff', sh ? .9 : 1); g.txt(on(k, m, 1.2), String(k), 'y', 0, 5, 1); }
    return ['Elements of order d, for every divisor d of ' + m + ':', D.map(function (d) { return 'order ' + d + ': *' + phi(d) + '*'; }).join(',  '), D.map(phi).join(' + ') + ' = *' + m + '*', v.d && m % v.d ? v.d + ' does not divide ' + m + ': no element has this order.' : 'The numbers are φ(d).']; } });
  /* powers of a point of the unit circle */
  A.add('circlegroup', { full: 1, w: [-1.35, 1.35, -1.3, 1.3], s: [['k', 'θ in 24ths of a full turn', 1, 23, 5, 1, 0], ['i', 'Add an irrational number (√2/100)', false], ['m', 'Number of powers', 1, 300, 24, 1, 0]], play: ['m', 14, 'loop'], draw: function (g, v) {
    var th = v.k / 24 + (v.i ? Math.SQRT2 / 100 : 0), d = gcd(v.k, 24), q = 24 / d, m = Math.round(v.m), c = v.i ? m : Math.min(m, q), j; g.circ([0, 0], 1, 'y', 1.2, true).txt([1, 0], '1', 'k', 10, 5);
    for (j = 0; j < c; j++) g.circ([Math.cos(T * th * j), Math.sin(T * th * j)], c > 60 ? .018 : .035, v.i ? 'r' : 'b', 1, 0, v.i ? 'r' : 'b', 1); g.arrow([0, 0], [Math.cos(T * th), Math.sin(T * th)], 'g', 2.4);
    return v.i ? ['θ = ' + v.k + '/24 + √2/100, an irrational number', m + ' powers give *' + m + ' different points*', 'No power comes back to 1: the order is infinite.'] : ['θ = ' + v.k / d + '/' + q + ' in lowest terms', m + ' powers give *' + c + '* different points', c === q ? 'After ' + q + ' steps we are back at 1: *the order is ' + q + '*.' : 'Not back at 1 yet.']; } });
  /* powers of a permutation with three cycles */
  A.add('cycles', { full: 1, w: [-.3, 8.5, -1.9, 1.9], s: [['a', 'Length of the first cycle', 1, 7, 4, 1, 0], ['b', 'Length of the second cycle', 1, 6, 3, 1, 0], ['c', 'Length of the third cycle', 1, 5, 2, 1, 0], ['t', 'Power m of σ', 0, 60, 0, .05, 1]], play: ['t', 40, 'loop'], draw: function (g, v) {
    var L = [v.a, v.b, v.c], X = [1.3, 4.3, 7], o = lcm(lcm(v.a, v.b), v.c), m = Math.floor(v.t + 1e-6), u = Math.min(1, (v.t - m) * 1.6), home = 1, no = 1;
    L.forEach(function (l, i) { var r = l < 2 ? 0 : .5 + .095 * l, c = [X[i], 0], k; if (r) g.circ(c, r, 'y', 1.2, true); var ok = m % l === 0; if (!ok) home = 0;
      for (k = 0; k < l; k++) g.circ(r ? on(k, l, r, c) : c, .27, 'y', 1, 0, '#ffffff', 1);
      for (k = 0; k < l; k++) { var p = r ? on(k + m + u, l, r, c) : c; g.circ(p, .24, 'k', 1, 0, ok && u === 0 ? '#bbf7d0' : ['#cfe3ff', '#ffd9c9', '#ffeab0'][i], 1).txt(p, String(no++), 'k', 0, 5, 1); }
      g.txt([X[i], -1.65], ok ? 'all at home' : 'not at home', ok ? 'g' : 'r', 0, 0, 1); });
    return ['σ has cycles of length ' + L.join(', ') + ',  m = *' + m + '*', 'Order of σ = lcm(' + L.join(', ') + ') = *' + o + '*', home ? '*σ^m is the identity* (' + m + ' = ' + m / o + ' × ' + o + ').' : 'σ^m is not the identity.', L.filter(function (l) { return l % 2 === 0; }).length % 2 ? 'σ is odd.' : 'σ is even.']; } });
  /* cosets of a subgroup of Z_n */
  A.add('cosets', { full: 1, w: [-1.35, 1.35, -1.3, 1.3], s: [['n', 'n', 4, 24, 12, 1, 0], ['g', 'The subgroup H is made by', 1, 24, 4, 1, 0], ['a', 'Show the coset of a', 0, 23, 1, 1, 0], ['all', 'Show all cosets', true]], play: ['a', 10, 'loop'], draw: function (g, v) {
    var m = v.n, d = gcd(v.g, m), o = m / d, a = Math.floor(v.a + .001) % m, c = a % d, k, S = [], P; g.circ([0, 0], 1, 'y', 1.2, true);
    for (var i = 0; i < d; i++) if (v.all || i === c) { P = []; for (k = 0; k < o; k++) P.push(on(i + k * d, m)); if (o > 1) g.path(P.concat([P[0]]), PAL[i % 12], i === c ? 3.6 : 1.4); }
    for (k = 0; k < m; k++) { i = k % d; g.circ(on(k, m), .09, 'k', 1, 0, v.all || i === c ? PAL[i % 12] : '#ffffff', .85).txt(on(k, m, 1.2), String(k), 'k', 0, 5, 1); if (i === c) S.push(k); }
    return ['H = ⟨' + v.g % m + '⟩ has *' + o + '* elements', 'a = ' + a + ':  a + H = {' + seq(S, 12) + '}', m + ' = ' + d + ' × ' + o + ': *' + d + ' coset' + (d > 1 ? 's' : '') + '* of ' + o + ' element' + (o > 1 ? 's' : ''), a % d === 0 ? 'a lies in H, so a + H = H.' : 'This coset does not contain 0: it is not a subgroup.']; } });
  /* the table of D_4 in blocks: element r^i s^j = [i, j] */
  var E = [], SUB = [['{e, r^2}, the centre', [0, 2]], ['{e, r, r^2, r^3}', [0, 1, 2, 3]], ['{e, r^2, s, r^2s}', [0, 2, 4, 6]], ['{e, r^2, rs, r^3s}', [0, 2, 5, 7]], ['{e, s}', [0, 4]], ['{e, rs}', [0, 5]], ['{e, r^2s}', [0, 6]], ['{e, r^3s}', [0, 7]]]; for (var q = 0; q < 8; q++) E.push([q % 4, q > 3 ? 1 : 0]);
  function mul(a, b) { var x = E[a], y = E[b]; return (x[0] + (x[1] ? 4 - y[0] : y[0])) % 4 + 4 * (x[1] ^ y[1]); }
  function nm(a) { var x = E[a]; return (x[0] > 1 ? 'r' + ['', '', '²', '³'][x[0]] : x[0] ? 'r' : '') + (x[1] ? 's' : '') || 'e'; }
  A.add('blocks', { full: 1, w: [-1.2, 8.2, -.2, 9.2], s: [['k', 'Number of the subgroup N', 1, 8, 1, 1, 0], ['x', 'Show the names', true]], play: ['k', 20, 'loop'], draw: function (g, v) {
    var S = SUB[Math.min(7, Math.floor(v.k + .001) - 1)], H = S[1], C = [], o = [], i, j, clean = 1; for (i = 0; i < 8; i++) if (o.indexOf(i) < 0) { var c = H.map(function (h) { return mul(i, h); }); C.push(c); o = o.concat(c); }
    function co(z) { for (var t = 0; t < C.length; t++) if (C[t].indexOf(z) >= 0) return t; } var F = ['#cfe3ff', '#ffd9c9', '#cdeed3', '#ffeab0'], l = H.length, seen = {};
    for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) { var z = mul(o[i], o[j]), t = co(z), b = Math.floor(i / l) + '/' + Math.floor(j / l); if (seen[b] == null) seen[b] = t; else if (seen[b] !== t) clean = 0; g.path([[j, 8 - i], [j + 1, 8 - i], [j + 1, 7 - i], [j, 7 - i]], '#94a3b8', 1, 0, F[t], 1); if (v.x) g.txt([j + .5, 7.5 - i], nm(z), 'k', 0, 5, 1); }
    for (i = 0; i < 8; i++) { g.txt([-.5, 7.5 - i], nm(o[i]), 'b', 0, 5, 1); g.txt([i + .5, 8.5], nm(o[i]), 'b', 0, 5, 1); } for (i = 0; i <= 8; i += l) g.seg([0, i], [8, i], 'k', 2.6).seg([i, 0], [i, 8], 'k', 2.6);
    return ['The table of D_4. Equal colour = the same left coset of N.', 'N = ' + S[0], clean ? '*Every block has one colour: N is normal*, and the ' + C.length + ' blocks of a row form the group D_4/N.' : '*Blocks with two colours: N is not normal.* There is no quotient group.']; } });
  /* homomorphisms from Z_m to Z_n */
  A.add('homs', { full: 1, w: [-1.4, 4.6, -1.4, 1.4], s: [['m', 'm', 2, 12, 4, 1, 0], ['n', 'n', 2, 12, 6, 1, 0], ['x', 'Image x of 1', 0, 11, 3, 1, 0], ['t', 'Steps', 0, 12, 12, 1, 0]], play: ['t', 8, 'loop'], draw: function (g, v) {
    var m = v.m, k = v.n, x = v.x % k, c = [3.2, 0], j = Math.min(m, Math.floor(v.t + .001)), i, H1 = {}, H2 = {}, ok = m * x % k === 0, d = gcd(m, k), im = k / gcd(x, k); for (i = 0; i <= j; i++) { H1[i % m] = 'b'; H2[i * x % k] = ok ? 'g' : 'r'; }
    ring(g, m, 1, 0, H1); ring(g, k, 1, c, H2); for (i = 0; i < j; i++) { var a = short(on(i, m), on(i + 1, m), .05); g.arrow(a[0], a[1], 'b', 2); if (x) { a = short(on(i * x, k, 1, c), on(i * x + x, k, 1, c), .05); g.arrow(a[0], a[1], ok ? 'g' : 'r', 2); } }
    g.txt([1.28, .1], 'f', 'k', 8, -6, 1).arrow([1.25, 0], [1.95, 0], 'k', 2);
    return ['f(1) = ' + x + '. After ' + m + ' steps the left side is back at 0, the right side is at ' + m + ' × ' + x + ' = *' + m * x % k + '*', ok ? '*f is a homomorphism.* Image: ' + im + ' element' + (im > 1 ? 's' : '') + ', kernel: ' + m / im + ' element' + (m / im > 1 ? 's' : '') : '*Not allowed: f(0) would have two values.*', 'Allowed x: ' + d + ', because gcd(' + m + ', ' + k + ') = ' + d + '.']; } });
  /* R -> S^1 */
  A.add('windline', { d3: 1, yaw: .5, w: [-2.6, 2.6, -3.4, 3.4], s: [['x', 'x', -2, 2, .7, .01, 2]], play: ['x', 10, 'swing'], draw: function (g, v) {
    function H(x) { return [Math.cos(T * x), Math.sin(T * x), x * .8 + .6]; } function B(x) { return [Math.cos(T * x), Math.sin(T * x), -1.9]; } var x = v.x, i, f = ((x % 1) + 1) % 1; g.curve(H, -2, 2, 'b', 2.4).curve(B, 0, 1, 'r', 2.4);
    for (i = -2; i <= 2; i++) g.dot(H(i), String(i), 'y'); for (i = -2; i <= 2; i++) if (f + i <= 2 && f + i >= -2) g.dot(H(f + i), '', 'g'); g.seg(H(x), B(x), 'y', 1.4, true).dot(H(x), 'x', 'b', -18, 4).dot(B(x), '', 'r').dot(B(0), '1', 'k', 8, 16);
    return ['x = ' + n(x) + ' is mapped to cos 2πx + i sin 2πx: the angle is *' + n(f * 360, 0) + '°*', 'The green points x, x ± 1, x ± 2 have the same image: they form the coset x + Z.', Math.abs(f) < .005 || f > .995 ? '*x is an integer: it lies in the kernel Z.*' : 'x is not an integer: it does not lie in the kernel.']; } });
})();
