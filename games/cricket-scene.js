/* Cricket Run Chase: the picture, seen from behind the bowler like on television. People, field and crowd are rendered pictures (see .github/scripts/tug/README.md);
   this file plays one ball at a time: run-up, delivery, shot (or wicket), umpire's signal, joy.
   new CricketScene(canvas, {a:{kind,col}, b:{kind,col}}) ; bat = 'a' | 'b' (who bats). play(what, hit) : what = 6 | 4 | 2 | 1 | 'w' (wicket) | 0 (beaten, no run);
   hit() is called when bat (or stumps) and ball meet; the returned promise ends when the next ball can come. finish(side | 'd'), reset(), start(), stop().
   World in metres: x to the right, y away from the camera (0 = the batter's crease, -18.9 = the bowler's stumps), z up. */
(function () {
'use strict';
const TAU = Math.PI * 2, ART = window.CRICKET_ART, { clamp, lerp, mod, mixc, rnd, canvas, person, far, FANS } = window.AvantiKit, img = n => window.AvantiKit.img(n), dye = (n, c) => window.AvantiKit.dye(n, c);
const VIEW = ART.view, D = VIEW.D, E = VIEW.eye, BIG = 1.36;   /* people, stumps and ball are drawn larger than the field, so that a whole class sees them */
const TEAM = { boys: { bat: ['bat-b0', 'bat-b2'], bowl: ['bowl-b1'], keep: 'keep-b3' }, girls: { bat: ['bat-g0', 'bat-g3'], bowl: ['bowl-g2'], keep: 'keep-g1' }, mix: { bat: ['bat-b0', 'bat-g0', 'bat-b2', 'bat-g3'], bowl: ['bowl-b1', 'bowl-g2'], keep: 'keep-g1' }, bot: { bat: ['bat-b0'], bowl: ['bowl-r0'], keep: 'keep-r0' } };
const REL = 1.5, FLY = .72, HIT = REL + FLY;   /* seconds: the ball leaves the hand, meets the bat */
const LEN = { 6: 5.2, 4: 4.6, 2: 3.9, 1: 3.7, w: 5.2, 0: 3.6 };

function CricketScene(cv, o) {
  this.cv = cv; this.g = cv.getContext('2d'); this.o = o; this.t = 0; this.on = false; this.calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); this.pad = 0; this.bat = 'a'; this.reset(); this.size();
}
const P = CricketScene.prototype;
P.reset = function () { this.ball = null; this.wk = { a: 0, b: 0 }; this.over = 0; this.parts = []; this.cheer = { a: .1, b: .1 }; this.end = null; this.endT = 0; this.dress(); };
P.teams = function (o) { this.o = o; this.bat = 'a'; this.reset(); };
P.side = function (s) { this.bat = s; this.ball = null; this.dress(); };
P.field = function () { return this.bat === 'a' ? 'b' : 'a'; };
/* the people of this ball: the next batter comes in after a wicket, the bowler changes with the over */
P.dress = function () {
  const o = this.o, b = this.bat, f = this.field(), T = TEAM[o[b].kind], F = TEAM[o[f].kind], who = { bat: [T.bat[this.wk[b] % T.bat.length], o[b].col], bowl: [F.bowl[this.over % F.bowl.length], o[f].col], keep: [F.keep, o[f].col], ump: ['ump-b3', '#a9c4e4'] };
  this.man = this.man || {}; const again = () => { if (!this.on) this.draw(); };
  Object.keys(who).forEach(r => { const k = who[r].join(), m = this.man[r]; if (m && m.k === k) return; const n = this.man[r] = { k, art: ART.men[who[r][0]], sheet: m && m.role === who[r][0] ? m.sheet : null, role: who[r][0], px: ART.fine && ART.fine[who[r][0]] }; dye('cricket/' + who[r][0], who[r][1]).then(c => { if (this.man[r] === n) { n.sheet = c; again(); } }).catch(() => {}); });
  T.bat.forEach(n => dye('cricket/' + n, o[b].col).catch(() => {}));   /* ready before they are needed */
  img('cricket/field').then(i => { if (this.plate !== i) { this.plate = i; this.back = null; again(); } }).catch(() => {});
  if (!this.fans) Promise.all(FANS.map(c => dye('tug/crowd', c))).then(v => { this.fans = v; this.crowdT = -1; again(); }).catch(() => {});
};
P.size = function () {
  const r = this.cv.getBoundingClientRect(); if (!r.width || !r.height) return; const d = Math.min(window.devicePixelRatio || 1, r.width > 1500 ? 1.5 : 2), W = this.W = r.width, H = this.H = r.height; this.d = d; this.cv.width = Math.round(W * d); this.cv.height = Math.round(H * d);
  const off = (W > 900 ? 0 : this.pad), room = H - off; this.k = Math.min(Math.min(room, this.cap || room) / 4.95, W / 5); this.gy = room - this.k * 2.05; this.mx = W * (this.mid || .5); this.back = null; this.crowdT = -1; if (!this.on) this.draw();
};
P.at = function (x, y, z) { const s = D / (D + y); return [this.mx + x * s * this.k, this.gy - (E + (z - E) * s) * this.k, s * this.k]; };
P.start = function () { if (this.on) return; this.on = true; let last = performance.now(); const f = now => { if (!this.on) return; const dt = Math.min(.05, (now - last) / 1000); last = now; this.step(dt); this.draw(); this.raf = requestAnimationFrame(f); }; this.raf = requestAnimationFrame(f); };
P.stop = function () { this.on = false; cancelAnimationFrame(this.raf); };
P.finish = function (s) { this.end = s; this.endT = 0; this.ball = null; if (s !== 'd') this.cheer[s] = 1; };

/* ---------- one ball ---------- */
P.play = function (what, hit) {
  const r = Math.random, sg = r() < .5 ? -1 : 1, b = { what, hit, t: 0, trail: [], sticks: null };
  /* where the ball goes after the bat: end point, height of the arc, seconds */
  b.to = what === 6 ? (r() < .5 ? { p: [sg * (3 + r() * 6), 31, 7], h: 10, s: 2.1 } : { p: [sg * (2.5 + r() * 3), -52, 7.2], h: 3.4, s: 1.15 })
    : what === 4 ? (r() < .5 ? { p: [sg * (5.5 + r() * 5), 20.3, .08], h: .5, s: 1.45, roll: 1 } : { p: [sg * 11, -7 - r() * 5, .06], h: .35, s: 1.05, roll: 1 })
    : what === 2 ? { p: [sg * (4.2 + r()), 9 - r() * 14, .05], h: .25, s: 1.7, roll: 1, slow: 1 } : what === 1 ? { p: [sg * (2.4 + r()), -6 - r() * 4, .05], h: .15, s: 1.6, roll: 1, slow: 1 } : null;
  this.ball = b; return new Promise(ok => { b.done = ok; });
};
P.step = function (dt) {
  this.t += dt; ['a', 'b'].forEach(s => { this.cheer[s] = Math.max(this.end === s ? .9 : .1, this.cheer[s] - dt / 4); }); const b = this.ball;
  if (this.end) { this.endT += dt; if (this.end !== 'd' && !this.calm && this.endT < 6 && Math.random() < dt * 60) this.confetti(this.end); }
  if (b) {
    const was = b.t; b.t += dt; const me = this.bat, f = this.field();
    if (was < HIT && b.t >= HIT) { if (b.what === 'w') { this.cheer[f] = 1; this.smash(b); } else if (b.what) this.cheer[me] = Math.max(this.cheer[me], b.what >= 4 ? 1 : .45); if (b.hit) b.hit(); }
    if (b.what === 6 && b.t > HIT + .3 && b.t < HIT + 2 && !this.calm && Math.random() < dt * 40) this.confetti(me);
    if (b.sticks) b.sticks.forEach(q => { if (q.z <= .03 && q.vz < 0) { q.vz *= -.3; q.vx *= .5; q.vy *= .5; q.w *= .4; q.z = .03; } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= 9 * dt; q.a += q.w * dt; });
    if (b.t >= LEN[b.what]) { this.ball = null; if (b.what === 'w') this.wk[me]++; b.done(); this.dress(); }
  }
  this.parts = this.parts.filter(p => { p.l -= dt; p.vy += 42 * dt; p.vx += Math.sin(this.t * 6 + p.q) * 26 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.q += dt * 7; return p.l > 0 && p.y < this.H + 20; });
};
P.next = function (over) { this.over = over; this.dress(); };
P.confetti = function (s) { const c = this.o[s].col; this.parts.push({ x: Math.random() * this.W, y: -8, vx: (Math.random() - .5) * 60, vy: 60 + Math.random() * 70, l: 4.5, q: Math.random() * 6, r: 3 + Math.random() * 3, c: [c, '#ffd23f', '#ffffff', mixc(c, '#ffffff', .45)][Math.random() * 4 | 0] }); };
P.smash = function (b) { const r = Math.random; b.sticks = [-.095, 0, .095].map((x, i) => ({ x, y: 1.22, z: .36, l: .72, w: (i === 1 ? -5 : (r() - .5) * 5), a: 0, vx: x * 9 + (r() - .5), vy: 3 + r() * 3, vz: i === 1 ? 3 : 1 + r() * 1.5 })).concat([-.048, .048].map(x => ({ x, y: 1.22, z: .73, l: .1, bail: 1, a: TAU / 4, w: 12 * (r() - .5), vx: x * 26, vy: 2, vz: 4.4 + r() * 1.5 }))); };
/* place of the ball at time t; null = not to be seen */
P.where = function (b) {
  const t = b.t; if (t < REL) return null; if (t < HIT) { const u = (t - REL) / FLY, m = .66; return u < m ? [lerp(-.46, -.24, u / m), lerp(-18.1, -5.4, u / m), 2.05 * (1 - Math.pow(u / m, 1.55))] : [lerp(-.24, b.what === 'w' ? -.02 : b.what ? -.33 : -.12, (u - m) / (1 - m)), lerp(-5.4, -.25, (u - m) / (1 - m)), Math.sin((u - m) / (1 - m) * 1.45) * .62]; }
  let u = t - HIT;
  if (b.what === 'w') { if (u < .06) return [-.02, lerp(-.25, 1.2, u / .06), .55]; u -= .06; return u > 1.2 ? null : [.02 + u * 1.3, 1.25 + u * 5, Math.abs(Math.cos(u * 5)) * .5 * Math.exp(-u * 2) + .04]; }
  if (!b.what) { u /= .42; return u >= 1 ? (t < LEN[0] - .4 ? [.42, 9, 1.0] : null) : [lerp(-.12, .42, u), lerp(-.25, 9, u), lerp(.62, 1.0, u) + Math.sin(u * Math.PI) * .25]; }
  const o = b.to, q = u / o.s; if (q >= 1 && !o.slow) return null; const v = o.slow ? 1 - Math.pow(1 - Math.min(1, q), 2.2) : q, z = o.roll ? Math.abs(Math.sin(v * Math.PI * 3)) * o.h * (1 - v) + lerp(.5, o.p[2], Math.min(1, v * 6)) : lerp(.6, o.p[2], v) + 4 * o.h * v * (1 - v);
  return [lerp(-.33, o.p[0], v), lerp(-.35, o.p[1], v), z];
};
/* frames of the people (see the lists in cricket.py) */
P.frames = function () {
  const b = this.ball, t = this.t, F = { bat: 0, bowl: 15, keep: 0, ump: 0, by: -18.4 }, joy = n => n + (this.calm ? 1 : [0, 1, 2, 1][(t * 6 | 0) % 4]);
  if (this.end) { const me = this.end === this.bat, wait = this.endT > .2; if (this.end !== 'd' && wait) { F.bat = me ? joy(19) : 18; F.bowl = me ? 20 : 16 + (t * 7 | 0) % 4; F.keep = me ? 7 : joy(4); } else F.keep = 7; F.by = -17.4; return F; }
  if (!b) { const u = mod(t * .55, 1); F.bat = this.calm ? 0 : u < .1 ? 1 : u < .2 ? 2 : u < .3 ? 1 : 0; return F; }
  const q = b.t, u = q - HIT, w = b.what;
  /* the bowler: run-up, then the frame that belongs to the moment; 12 = the ball leaves the hand */
  if (q < 1.05) { F.bowl = (q * 13 | 0) % 8; F.by = lerp(-23, -19.6, q / 1.05); } else { const s = [[1.05, 8], [1.19, 9], [1.33, 10], [1.42, 11], [1.5, 12], [1.6, 13], [1.8, 14], [2.1, 15]]; s.forEach(x => { if (q >= x[0]) F.bowl = x[1]; }); F.by = lerp(-19.6, -17.4, clamp((q - 1.05) / .8, 0, 1)); }
  if (q > REL - .35) F.bat = q > REL ? 4 : 3;
  if (w === 6 || w === 4) { [[-.2, 5], [-.1, 6], [-.03, 7], [.07, 8], [.16, 9], [.28, 10]].forEach(x => { if (u >= x[0]) F.bat = x[1]; }); if (u > 1.5) F.bat = joy(19); }
  else if (w === 1 || w === 2) { [[-.16, 11], [-.04, 12], [.12, 13], [.3, 12]].forEach(x => { if (u >= x[0]) F.bat = x[1]; }); if (u > 1.2) F.bat = 0; }
  else { [[-.16, 14], [-.03, 15], [.3, 16], [.5, 17]].forEach(x => { if (u >= x[0]) F.bat = x[1]; }); if (w === 'w') { if (u > 1.2) F.bat = 18; } else if (u > 1) F.bat = 0; }
  if (u > -.45) F.keep = 1; if (u > -.2) F.keep = 2; if (u > .1 && w) F.keep = 7; if (!w && u > .3) F.keep = u < .9 ? 3 : 7;
  if (w === 'w' && u > .3) { F.bowl = 16 + (t * 7 | 0) % 4; F.keep = joy(4); } if (w === 6 && u > .7) F.bowl = 20;
  if (w === 6 && u > .9) F.ump = 1; else if (w === 4 && u > .7) F.ump = this.calm || (t * 3.4 | 0) % 2 ? 2 : 3; else if (w === 'w' && u > .55) F.ump = 4; else if (w === 1 && u > .8) F.ump = 5;
  return F;
};

/* ---------- field and crowd ---------- */
P.ground = function () {
  const c = canvas(this.cv.width, this.cv.height), g = c.getContext('2d'), W = this.W, H = this.H, k = this.k, f = this.plate, w = VIEW.w * k, h = (VIEW.top + VIEW.low) * k, y = this.gy - VIEW.top * k, x0 = this.mx - w / 2; g.scale(this.d, this.d); g.imageSmoothingQuality = 'high';
  if (y > 0) { const q = g.createLinearGradient(0, 0, 0, y + 2); q.addColorStop(0, VIEW.sky[0]); q.addColorStop(1, VIEW.sky[1]); g.fillStyle = q; g.fillRect(0, 0, W, y + 2); }
  g.drawImage(f, x0, y, w, h); for (let i = 1; x0 - (i - 1) * w > 0 || x0 + i * w < W; i++) [-1, 1].forEach(s => { g.save(); g.translate(s < 0 ? x0 - (i - 1) * w : x0 + i * w, y); if (i % 2) g.scale(-1, 1); g.drawImage(f, (s < 0) === (i % 2 === 1) ? 0 : -w, 0, w, h); g.restore(); });
  if (y + h < H) { g.fillStyle = VIEW.grass; g.fillRect(0, y + h - 1, W, H); }
  far(c, (this.gy - ART.board[1] * k) * this.d, this.d); this.back = c; const r = rnd(41); this.seats = []; ART.rows.slice().reverse().forEach(o => { const s = D / (D + o.y), gap = .55 * s; for (let i = -Math.ceil(Math.max(this.mx, W - this.mx) / k / gap) - 1, e = -i; i <= e; i++) { const q = r(), a = r(), b = r(), z = r(); if (q < .07) continue; const x = this.mx + (i + (z - .5) * .3) * gap * k; this.seats.push({ x, s, y: this.gy - (E + (o.z - E) * s) * k, who: a * 12 | 0, c: b * 4 | 0, p: q * 40, v: z }); } });
};
P.crowd = function () {   /* 12 times a second on its own canvas */
  const q = .62, cw = Math.round(this.W * q), chh = Math.round(this.H * q), c = this.crowdCv && this.crowdCv.width === cw && this.crowdCv.height === chh ? this.crowdCv : (this.crowdCv = canvas(cw, chh)), g = c.getContext('2d'), t = this.t, K = ART.crowd, U = VIEW.u, W = this.W, k = this.k; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(q, 0, 0, q, 0, 0);
  this.seats.forEach(p => {
    const ch = this.calm ? 0 : this.cheer[p.x < W / 2 ? 'a' : 'b'], beat = mod(t * (1.6 + p.v) + p.p, 1); let f = 0, up = 0; if (ch > .4 + p.v * .4) { f = p.v < .45 ? 3 + (beat * 2 | 0) : p.v < .75 ? 1 + (beat * 4 | 0) % 2 : 5; up = 1; } else if (ch > .3 || mod(t * .11 + p.p, 1) < .16) f = p.v < .7 ? 1 + (beat * 4 | 0) % 2 : 0;
    p.up = lerp(p.up || 0, up, .35); const s = p.s * k * U, h = K.h * s, w = h * K.w / K.ph; g.drawImage(this.fans[p.c], f * K.w, p.who * K.ph, K.w, K.ph, p.x - w / 2, p.y - (K.z0 + K.h - 24 * (1 - p.up) + (up ? Math.abs(Math.sin(beat * Math.PI)) * 3 : 0)) * s, w, h);
  });
  const top = ART.board[0], low = ART.board[1], dy = this.gy - top * k; g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(236,243,250,.4)'; g.fillRect(0, 0, W, this.H); g.globalCompositeOperation = 'source-over'; g.drawImage(this.back, 0, dy * this.d, this.cv.width, (top - low) * k * this.d, 0, dy, W, (top - low) * k);   /* the boards stand in front of them */
};

/* ---------- one picture ---------- */
P.draw = function () {
  if (!this.W) return; const g = this.g, W = this.W; g.setTransform(1, 0, 0, 1, 0, 0); if (!this.plate) { g.fillStyle = '#7fa9c9'; g.fillRect(0, 0, this.cv.width, this.cv.height); return; }
  if (!this.back) this.ground(); g.drawImage(this.back, 0, 0); if (this.fans) { if (this.crowdT < 0 || this.t - this.crowdT > .08 || this.t < this.crowdT) { this.crowdT = this.t; this.crowd(); } g.drawImage(this.crowdCv, 0, 0, this.cv.width, this.cv.height); }
  g.setTransform(this.d, 0, 0, this.d, 0, 0); g.imageSmoothingQuality = 'high'; const F = this.frames(), b = this.ball, pos = b && this.where(b), M = this.man;
  const man = (m, f, x, y) => { if (!m.sheet) return; const r = m.art[f] || m.art[0], a = this.at(x, y, 0), q = a[2] * BIG / (m.px || ART.px); person(g, m.sheet, r, a[0] + r[4] * q, a[1] + r[5] * q, r[2] * q, r[3] * q, Math.max(1.3, Math.min(2.2, a[2] / 42))); };
  const L = [[9.4, () => man(M.keep, F.keep, 1.15, 9.4)], [5, () => man(M.ump, F.ump, Math.min(3.9, (W - this.mx) / this.k - .8), 5)], [1.22, () => this.stumps(b && b.sticks)], [0, () => man(M.bat, F.bat, .12, 0)], [F.by, () => man(M.bowl, F.bowl, -1.12, F.by)]];
  if (pos) { if (!this.calm) { b.trail.push(pos); if (b.trail.length > 7) b.trail.shift(); } L.push([pos[1] - .01, () => this.drawBall(b, pos)]); }
  L.sort((p, q) => q[0] - p[0]).forEach(l => l[1]());
  this.parts.forEach(p => { g.save(); g.translate(p.x, p.y); g.rotate(p.q); g.scale(1, Math.cos(p.q * 1.7)); g.fillStyle = p.c; g.fillRect(-p.r, -p.r * .55, p.r * 2, p.r * 1.1); g.restore(); });
};
P.stumps = function (fly) {
  const g = this.g, stick = (x, y, z, l, a, w) => { w *= BIG; const c = this.at(x * BIG, y, z * BIG), n = l / 2 * c[2] * BIG, q = g.createLinearGradient(-w * c[2], 0, w * c[2], 0); q.addColorStop(0, '#a98650'); q.addColorStop(.4, '#f3dfae'); q.addColorStop(1, '#b8945c'); g.save(); g.translate(c[0], c[1]); g.rotate(a); g.fillStyle = q; g.beginPath(); g.roundRect(-w * c[2], -n, w * 2 * c[2], n * 2, w * c[2]); g.fill(); g.restore(); };
  if (fly) { fly.forEach(q => stick(q.x, q.y, q.z, q.l, q.a, q.bail ? .015 : .021)); return; }
  const s = this.at(0, 1.22, 0); g.fillStyle = 'rgba(40,28,12,.28)'; g.beginPath(); g.ellipse(s[0] + .14 * s[2], s[1], .32 * s[2], .04 * s[2], 0, 0, TAU); g.fill();
  [-.095, 0, .095].forEach(x => stick(x, 1.22, .36, .72, 0, .021)); [-.048, .048].forEach(x => stick(x, 1.22, .735, .1, TAU / 4, .014));
};
P.drawBall = function (b, p) {
  const g = this.g, R = .085, at = q => this.at(q[0] * BIG, q[1], q[2] * BIG), a = at(p), r = Math.max(2.4, R * a[2]); if (p[1] > -40 && p[1] < 20.5) { const s = this.at(p[0] * BIG, p[1], 0); g.fillStyle = 'rgba(12,24,6,' + clamp(.36 - p[2] * .03, .08, .36) + ')'; g.beginPath(); g.ellipse(s[0] + p[2] * .1 * s[2], s[1], r * 1.2, r * .4, 0, 0, TAU); g.fill(); }
  b.trail.forEach((q, i) => { const c = at(q); g.fillStyle = 'rgba(255,240,225,' + i * .045 + ')'; g.beginPath(); g.arc(c[0], c[1], Math.max(2, R * c[2]) * (.4 + i * .08), 0, TAU); g.fill(); });
  g.fillStyle = '#fff'; g.beginPath(); g.arc(a[0], a[1], r + 1.3, 0, TAU); g.fill();
  const q = g.createRadialGradient(a[0] - r * .35, a[1] - r * .4, r * .1, a[0], a[1], r); q.addColorStop(0, '#f08a80'); q.addColorStop(.35, '#c3202c'); q.addColorStop(1, '#5e0a12'); g.fillStyle = q; g.beginPath(); g.arc(a[0], a[1], r, 0, TAU); g.fill();
  if (r > 4) { g.strokeStyle = 'rgba(255,235,215,.85)'; g.lineWidth = r * .13; g.beginPath(); g.ellipse(a[0], a[1], r * .3, r * .95, this.t * 9, 0, TAU); g.stroke(); }
};
window.CricketScene = CricketScene;
})();
