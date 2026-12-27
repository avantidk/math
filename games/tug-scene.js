/* Tug of War: the picture. Everything is drawn by this file on one canvas (no image files): the ground, the crowd, the rope and the two teams.
   new TugScene(canvas, {a:{kind,col}, b:{kind,col}}) ; kind = boys | girls | mix | bot. The game calls pull(side, steps), set(pos), finish(side | 'd'), reset(), start(), stop().
   Side 'a' stands on the left, 'b' on the right. pos = steps won (minus: towards the left team, plus: towards the right team), from -WIN to WIN. */
(function () {
'use strict';
const TAU = Math.PI * 2, STEP = 27, WIN = 5, ROPE = 59, INK = '#1b2440';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const mixc = (c, d, t) => { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), a = p(c), b = p(d); return 'rgb(' + a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',') + ')'; };
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const SKIN = ['#e0a878', '#c68a5b', '#f0c39a', '#a86f45', '#d69a6a'], HAIR = ['#20160f', '#2b1a12', '#17131a', '#3a2417', '#1d1d22'];
const BOYS = ['short', 'curly', 'turban', 'spike', 'short'], GIRLS = ['pony', 'braids', 'bob', 'bun', 'pony'], MIX = ['short', 'pony', 'curly', 'braids', 'spike'];

function TugScene(cv, o) {
  this.cv = cv; this.g = cv.getContext('2d'); this.o = o; this.t = 0; this.on = false; this.parts = []; this.calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  this.pad = 0; this.reset(); this.size();
}
const P = TugScene.prototype;
TugScene.WIN = WIN;

P.reset = function () {
  this.pos = 0; this.target = 0; this.vel = 0; this.heave = { a: 0, b: 0 }; this.lean = { a: .5, b: .5 }; this.cheer = .15; this.end = null; this.endT = 0; this.parts.length = 0; this.ropeY = ROPE; this.team();
};
P.teams = function (o) { this.o = o; this.reset(); this.bg = null; };
P.team = function () {
  const n = this.n || 4; this.men = [];
  ['a', 'b'].forEach(s => {
    const kind = this.o[s].kind, looks = kind === 'girls' ? GIRLS : kind === 'boys' ? BOYS : MIX, f = s === 'a' ? 1 : -1, off = s === 'b' ? 2 : 0;
    for (let i = n - 1; i >= 0; i--) {   /* the last one first: the front player is drawn on top */
      const bx = -f * (96 + i * 74);
      this.men.push({ s, f, i, off: bx, bot: kind === 'bot', look: looks[(i + (kind === 'mix' ? off : 0)) % 5], skin: SKIN[(i * 2 + off) % 5], hair: HAIR[(i + off) % 5], ph: i * .9 + (s === 'b' ? 2 : 0), size: [1, .96, 1.03, 1.07, 1][i],
        feet: [{ x: bx + f * 12, t: 1 }, { x: bx - f * 16, t: 1 }] });
    }
  });
};
P.size = function () {
  const r = this.cv.getBoundingClientRect(); if (!r.width || !r.height) return;
  const d = Math.min(window.devicePixelRatio || 1, r.width > 1500 ? 1.5 : 2); this.W = r.width; this.H = r.height; this.d = d;
  this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d);
  const n = r.width < 480 ? 2 : r.width < 760 ? 3 : 4; if (n !== this.n) { this.n = n; this.team(); }
  const room = this.H - this.pad, half = 96 + (n - 1) * 74 + (n < 3 ? 60 : 82) + STEP * 2.6;
  this.k = Math.min(this.W / (half * 2), room / 178); this.gy = this.H - this.pad - Math.max(10, room * .07); this.bg = null; if (!this.on) this.draw();
};
P.pull = function (side, steps) { this.target = clamp(this.target + (side === 'a' ? -1 : 1) * steps, -WIN, WIN); this.heave[side] = 1; this.cheer = 1; };
P.set = function (pos) { this.pos = this.target = pos; this.vel = 0; };
P.finish = function (side) { this.end = side; this.endT = 0; this.cheer = 1; };
P.start = function () { if (this.on) return; this.on = true; let last = performance.now(); const f = now => { if (!this.on) return; const dt = Math.min(.05, (now - last) / 1000); last = now; this.step(dt); this.draw(); this.raf = requestAnimationFrame(f); }; this.raf = requestAnimationFrame(f); };
P.stop = function () { this.on = false; cancelAnimationFrame(this.raf); };

/* ---------- movement ---------- */
P.step = function (dt) {
  const t = this.t += dt, H = this.heave, over = this.end && this.endT > .35; if (this.end) this.endT += dt;
  const pulse = .35 + .65 * Math.max(0, Math.sin(t * 7)), k = (H.a > .02 || H.b > .02) ? 9 * pulse : 5;
  this.vel += ((this.target - this.pos) * k * 2 - this.vel * 6) * dt; this.pos += this.vel * dt;
  H.a = Math.max(0, H.a - dt / 1.9); H.b = Math.max(0, H.b - dt / 1.9); this.cheer = Math.max(this.end && this.end !== 'd' ? .9 : .15, this.cheer - dt / 3);
  const want = { a: .52 + .5 * H.a - .42 * H.b, b: .52 + .5 * H.b - .42 * H.a }; ['a', 'b'].forEach(s => { this.lean[s] = lerp(this.lean[s], want[s], 1 - Math.exp(-dt * 6)); });
  this.x = this.pos * STEP + (over ? 0 : Math.sin(t * 2.2) * 1.8 + Math.sin(t * 5.1) * .9);
  this.ropeY = lerp(this.ropeY, over ? 3 : ROPE, over ? 1 - Math.exp(-dt * 7) : 1);
  const drag = Math.abs(this.vel) > .35;
  this.men.forEach(m => {
    const bx = this.x + m.off, L = this.lean[m.s], id = [bx + m.f * (4 + 12 * L), bx - m.f * (22 - 6 * L)];
    m.feet.forEach((ft, i) => {
      if (ft.t < 1) { ft.t = Math.min(1, ft.t + dt / .17); ft.x = lerp(ft.a, ft.b, ease(ft.t)); if (ft.t === 1 && drag && !this.calm) this.dust(ft.x, m); }
      else if (Math.abs(ft.x - id[i]) > 9 && m.feet[1 - i].t >= 1) { ft.a = ft.x; ft.b = id[i] + clamp(this.vel * STEP * .12, -8, 8); ft.t = 0; }
    });
  });
  if (this.end && this.end !== 'd' && !this.calm && this.endT < 5 && Math.random() < dt * 60) this.confetti();
  if (this.end && this.end !== 'd' && !this.mud && this.endT > .8) { this.mud = true; for (let i = 0; i < 26; i++) this.parts.push({ k: 'm', x: (Math.random() - .5) * 90 + this.x * .2, y: 4, vx: (Math.random() - .5) * 190, vy: 90 + Math.random() * 170, l: 1.2, c: Math.random() < .5 ? '#6b4426' : '#8a5a33', r: 2 + Math.random() * 4 }); }
  if (!this.end) this.mud = false;
  this.parts = this.parts.filter(p => { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'd') { p.r += dt * 16; p.vx *= .96; } else if (p.k === 'c') { p.vy -= 60 * dt; p.vx += Math.sin(t * 6 + p.q) * 30 * dt; p.q += dt * 7; } else p.vy -= 520 * dt; return p.l > 0 && p.y > -30; });
};
P.dust = function (x, m) { for (let i = 0; i < 3; i++) this.parts.push({ k: 'd', x: x + (Math.random() - .5) * 10, y: 3 + Math.random() * 4, vx: m.f * (12 + Math.random() * 26), vy: 8 + Math.random() * 14, l: .55, r: 3 }); };
P.confetti = function () { const w = this.W / this.k, c = this.o[this.end].col; this.parts.push({ k: 'c', x: (Math.random() - .5) * w, y: this.gy / this.k + 8, vx: (Math.random() - .5) * 50, vy: -50 - Math.random() * 50, l: 4, q: Math.random() * 6, r: 3.5 + Math.random() * 3, c: [c, '#ffd23f', '#ffffff', mixc(c, '#ffffff', .45)][Math.random() * 4 | 0] }); };

/* ---------- the ground, drawn once for each size ---------- */
P.back = function () {
  const c = document.createElement('canvas'); c.width = this.cv.width; c.height = this.cv.height; const g = c.getContext('2d'), W = this.W, H = this.H, k = this.k, gy = this.gy, hz = gy - 62 * k, r = rnd(77);
  g.scale(this.d, this.d);
  let q = g.createLinearGradient(0, 0, 0, hz); q.addColorStop(0, '#4aa7ee'); q.addColorStop(.6, '#9fd5f8'); q.addColorStop(1, '#e8f6fd'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  if (!(this.plain && W < 760)) { const sx = W * .82, sy = Math.max(26, hz * .3); q = g.createRadialGradient(sx, sy, 4, sx, sy, 130 * k); q.addColorStop(0, 'rgba(255,249,214,1)'); q.addColorStop(.17, 'rgba(255,244,190,.95)'); q.addColorStop(.22, 'rgba(255,240,180,.4)'); q.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = q; g.fillRect(0, 0, W, hz); }
  const hill = (y, a, col, s) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, hz); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y - (Math.sin(x / (110 * k) + s) * a + Math.sin(x / (53 * k) + s * 2) * a * .4) * k); g.lineTo(W, hz); g.fill(); };
  hill(hz - 52 * k, 12, '#a9d3c2', 1); hill(hz - 38 * k, 9, '#86bf9c', 3.4);
  /* stand: a roofless gallery, its people are drawn live */
  const st = 46 * k; q = g.createLinearGradient(0, hz - st, 0, hz + 6 * k); q.addColorStop(0, '#3b4d80'); q.addColorStop(1, '#25335c'); g.fillStyle = q; g.fillRect(0, hz - st, W, st + 6 * k);
  g.fillStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i < 3; i++) g.fillRect(0, hz - st + (i * 15 + 2) * k, W, 1.5 * k);
  /* grass */
  q = g.createLinearGradient(0, hz, 0, H); q.addColorStop(0, '#5fb552'); q.addColorStop(.45, '#4aa144'); q.addColorStop(1, '#2f7c35'); g.fillStyle = q; g.fillRect(0, hz + 4 * k, W, H - hz);
  g.fillStyle = 'rgba(255,255,255,.07)'; const vx = W / 2, vy = hz - 210 * k;
  for (let i = -12; i < 12; i += 2) { const a = x => vx + (x - vx) * ((H - vy) / (gy - vy)), b = x => vx + (x - vx) * ((hz + 4 * k - vy) / (gy - vy)), x0 = vx + i * 74 * k, x1 = x0 + 74 * k; g.beginPath(); g.moveTo(b(x0), hz + 4 * k); g.lineTo(b(x1), hz + 4 * k); g.lineTo(a(x1), H); g.lineTo(a(x0), H); g.fill(); }
  for (let i = 0; i < W * .5; i++) { const y = lerp(hz + 8 * k, H, Math.pow(r(), .8)), x = r() * W, s = (2 + 4 * (y - hz) / (H - hz)) * k; g.strokeStyle = r() < .5 ? 'rgba(24,92,36,.28)' : 'rgba(190,240,140,.25)'; g.lineWidth = Math.max(.7, k * .8); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * s, y - s); g.stroke(); }
  /* advertising boards in front of the stand */
  const bh = 17 * k, bw = 150 * k; for (let i = 0, x = (W / 2 - bw / 2) % bw - bw; x < W; x += bw, i++) { g.fillStyle = i % 2 ? '#f5b82e' : '#0c1a3d'; g.fillRect(x, hz - 9 * k, bw - 2 * k, bh); g.fillStyle = i % 2 ? '#0c1a3d' : '#ffffff'; g.font = '700 ' + 9.5 * k + 'px Inter,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i % 2 ? 'TUG OF WAR' : 'unkganit.com', x + bw / 2, hz - 9 * k + bh / 2 + .5 * k); }
  /* mud pit, centre line and the two winning lines */
  const X = x => W / 2 + x * k, e = (x, y, a, b, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(X(x), gy + y * k, a * k, b * k, 0, 0, TAU); g.fill(); };
  e(0, 5, 62, 11.5, '#3f8a35'); e(0, 5, 58, 9.5, '#7a4d2b'); e(3, 6, 50, 7, '#5f3a1f'); e(-16, 4, 17, 2.4, 'rgba(255,255,255,.13)'); e(20, 8, 12, 1.6, 'rgba(255,255,255,.12)');
  const line = (x, col, w) => { g.strokeStyle = col; g.lineWidth = w * k; g.lineCap = 'butt'; g.beginPath(); g.moveTo(X(x) - x * .1 * k, gy - 13 * k); g.lineTo(X(x) + x * .13 * k, gy + 17 * k); g.stroke(); };
  for (let i = 1; i < WIN; i++) [-1, 1].forEach(s => line(s * i * STEP, 'rgba(255,255,255,.38)', 1.6));
  line(-WIN * STEP, '#fff', 8); line(-WIN * STEP, this.o.a.col, 4.6); line(WIN * STEP, '#fff', 8); line(WIN * STEP, this.o.b.col, 4.6); line(0, 'rgba(255,255,255,.85)', 3);
  /* crowd places */
  this.crowd = []; const rr = rnd(5); for (let row = 0; row < 3; row++) for (let x = (row % 2) * 6; x < W / k + 12; x += 12.5) this.crowd.push({ x: (x + (rr() - .5) * 4) * k, y: hz - (40 - row * 13.5) * k, p: rr() * TAU, s: SKIN[rr() * 5 | 0], h: HAIR[rr() * 5 | 0], c: x * k < W / 2 ? this.o.a.col : this.o.b.col, v: rr() });
  this.clouds = [[.12, .2, 1], [.42, .12, .7], [.68, .3, .85]]; this.hz = hz; this.bg = c;
};

/* ---------- parts of a person ---------- */
P.limb = function (a, b, c, w, col) {   /* two bones with an outline */
  const g = this.g; g.lineCap = g.lineJoin = 'round';
  [[w + 2.6, INK], [w, col]].forEach(z => { g.strokeStyle = z[1]; g.lineWidth = z[0]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.stroke(); });
};
const joint = (a, c, l1, l2, dir) => { const dx = c[0] - a[0], dy = c[1] - a[1], d = clamp(Math.hypot(dx, dy), .01, l1 + l2 - .05), A = Math.atan2(dy, dx), q = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); return [[a[0] + Math.cos(A + q * dir) * l1, a[1] + Math.sin(A + q * dir) * l1], [a[0] + Math.cos(A) * d, a[1] + Math.sin(A) * d]]; };
P.shape = function (fn, fill, lw) { const g = this.g; g.beginPath(); fn(g); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };

/* one player; all drawn facing right, the right team is mirrored. part 0 = behind the rope, 1 = the hands and the near arm in front of it */
P.pose = function (m) {
  const t = this.t, end = this.end, et = this.endT - m.i * .09, win = end === m.s, lose = end && end !== 'd' && !win, L = clamp(this.lean[m.s] + Math.sin(t * 3.1 + m.ph) * .05, 0, 1.1), bx = this.x + m.off, F = v => (v - bx) * m.f, z = { L };
  const lift = ft => ft.t < 1 ? Math.sin(ft.t * Math.PI) * 7 : 0;
  z.hip = [-(12 + 15 * L), -(43 - 9 * L) + Math.sin(t * 6.2 + m.ph) * .8]; const an = .1 + .62 * L; z.an = an;
  z.sh = [z.hip[0] - Math.sin(an) * 31, z.hip[1] - Math.cos(an) * 31];
  z.f1 = [F(m.feet[0].x), -4 - lift(m.feet[0])]; z.f2 = [F(m.feet[1].x), -4 - lift(m.feet[1])]; z.h1 = [2, -this.ropeY]; z.h2 = [-11, -this.ropeY]; z.mood = this.heave[m.s] > .15 ? 'pull' : this.heave[m.s === 'a' ? 'b' : 'a'] > .15 ? 'drag' : 'set'; z.rot = 0; z.up = 0;
  if (end && et > 0) {
    const u = ease(clamp(et / .45, 0, 1));
    if (lose) { z.rot = ease(clamp((et - .1) / .5, 0, 1)) * 1.28; z.h1 = [lerp(2, 20, u), lerp(-ROPE, -78, u)]; z.h2 = [lerp(-11, 12, u), lerp(-ROPE, -82, u)]; z.hip = [lerp(z.hip[0], -6, u), -44]; z.an = lerp(an, -.1, u); z.sh = [z.hip[0] - Math.sin(z.an) * 31, z.hip[1] - Math.cos(z.an) * 31]; z.f1[0] = lerp(z.f1[0], 2, u); z.f2[0] = lerp(z.f2[0], -12, u); z.mood = 'fall'; }
    else {
      const j = win ? Math.abs(Math.sin(t * 5.4 + m.ph)) : 0; z.up = j * 17 * u; z.hip = [lerp(z.hip[0], -10, u), -45]; z.an = lerp(an, .02, u); z.sh = [z.hip[0] - Math.sin(z.an) * 31, z.hip[1] - Math.cos(z.an) * 31];
      z.f1 = [lerp(z.f1[0], 0, u), -4 + j * 5]; z.f2 = [lerp(z.f2[0], -20, u), -4 + j * 5]; const w = Math.sin(t * 9 + m.ph) * 4;
      z.h1 = win ? [lerp(2, 9 + w, u), lerp(-ROPE, -116, u)] : [lerp(2, 2, u), lerp(-ROPE, -42, u)]; z.h2 = win ? [lerp(-11, -31 - w, u), lerp(-ROPE, -116, u)] : [lerp(-11, -24, u), lerp(-ROPE, -42, u)]; z.mood = win ? 'joy' : 'set';
    }
  }
  return z;
};
P.man = function (m, z, part) {
  const g = this.g, col = this.o[m.s].col, dark = mixc(col, '#0b1024', .32), light = mixc(col, '#ffffff', .35), skin = m.bot ? '#b9c4d6' : m.skin, pants = m.bot ? '#8492aa' : mixc(col, '#0b1024', .68);
  g.save(); g.translate(this.x + m.off, 0); g.scale(m.f * m.size, m.size); if (z.up) g.translate(0, -z.up); if (z.rot) { g.translate(-6, 0); g.rotate(z.rot); g.translate(6, 0); }
  const sh1 = [z.sh[0] + 2, z.sh[1] + 5], arm = (h, far) => { const q = joint(sh1, h, 21, 21, z.mood === 'joy' ? -1 : 1), e = q[0], w = q[1], c = far ? .22 : 0; this.limb(sh1, e, w, 7.6, mixc(m.bot ? '#b9c4d6' : m.skin, '#1b2440', c)); const mid = [lerp(sh1[0], e[0], .62), lerp(sh1[1], e[1], .62)]; this.limb(sh1, mid, mid, 9.6, far ? dark : col); this.shape(p => p.arc(w[0], w[1], 5, 0, TAU), mixc(skin, '#1b2440', c), 1.4); };
  if (part) { if (z.mood !== 'joy') arm(z.h1, false); g.restore(); return; }
  const leg = (ft, far) => { const q = joint([z.hip[0] + (far ? 2 : -1), z.hip[1]], [ft[0] - 2, ft[1] - 3], 23, 23, -1), c = far ? .3 : 0; this.limb(z.hip, q[0], q[1], 10, m.bot ? mixc('#8492aa', '#1b2440', c) : mixc(this.o[m.s].col, '#0b1024', .62 + c * .5));
    this.shape(p => { const x = q[1][0], y = q[1][1] + 3; p.moveTo(x - 6, y - 5); p.lineTo(x + 3, y - 5); p.quadraticCurveTo(x + 12, y - 2, x + 12, y + 3.5); p.lineTo(x - 6.5, y + 3.5); p.closePath(); }, far ? '#c9d2e4' : '#ffffff', 1.4); this.shape(p => p.rect(q[1][0] - 6, q[1][1] + 4.4, 17.5, 2.1), far ? dark : col); };
  arm(z.h2, true); leg(z.f2, true); leg(z.f1, false);
  /* body */
  g.save(); g.translate(z.hip[0], z.hip[1]); g.rotate(-z.an); const q = g.createLinearGradient(-11, 0, 12, 0); q.addColorStop(0, m.bot ? '#8f9db5' : dark); q.addColorStop(.45, m.bot ? '#d5dde9' : col); q.addColorStop(1, m.bot ? '#eef2f8' : light);
  this.shape(p => { p.moveTo(-9, 4); p.quadraticCurveTo(-12, -14, -11, -28); p.quadraticCurveTo(-10, -35, -2, -35); p.lineTo(3, -35); p.quadraticCurveTo(11, -34, 11, -26); p.quadraticCurveTo(12, -12, 9, 4); p.quadraticCurveTo(0, 8, -9, 4); }, q, 1.6);
  if (m.bot) { this.shape(p => p.roundRect(-5, -25, 12, 9, 2), '#1b2440'); this.shape(p => p.arc(1, -20.5, 2.6, 0, TAU), Math.sin(this.t * 6 + m.ph) > 0 ? '#5df2c2' : '#ffb84d'); }
  else { this.shape(p => p.rect(-9.4, -1, 18.8, 4.4), pants); g.fillStyle = 'rgba(255,255,255,.95)'; g.save(); g.scale(m.f, 1); g.font = '800 14px Inter,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String([7, 10, 3, 18][m.i]), 0, -16); g.restore(); }
  /* neck and head */
  this.shape(p => p.roundRect(-4, -41, 8, 9, 3), m.bot ? '#8492aa' : mixc(skin, '#1b2440', .16), 1.2);
  g.translate(1.5, -50); g.rotate(z.an * .75 + (z.mood === 'pull' ? -.12 : 0)); this.head(m, z, skin, col, light); g.restore();
  if (z.mood === 'joy') arm(z.h1, false);
  g.restore();
};
P.head = function (m, z, skin, col, light) {
  const g = this.g, t = this.t, hair = m.hair, sw = Math.sin(t * 5 + m.ph) * .12 - z.L * .15 + (z.mood === 'joy' ? Math.sin(t * 10.8) * .25 : 0), blink = Math.sin(t * .9 + m.ph * 3) > .985;
  if (m.bot) {
    this.shape(p => { p.moveTo(0, -13); p.lineTo(0, -21); }, 'none'); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); this.shape(p => p.arc(0, -23, 3.2, 0, TAU), col, 1.3);
    const q = g.createLinearGradient(-13, 0, 14, 0); q.addColorStop(0, '#93a1b9'); q.addColorStop(1, '#eef2f8'); this.shape(p => p.roundRect(-13, -13, 27, 25, 7), q, 1.7); this.shape(p => p.roundRect(-6, -8, 20, 11, 4), '#101a35');
    const e = z.mood === 'drag' || z.mood === 'fall' ? '#ff7a7a' : '#5df2c2'; this.shape(p => { p.arc(0, -2.5, 2.3, 0, TAU); p.moveTo(10, -2.5); p.arc(8, -2.5, 2.3, 0, TAU); }, e); this.shape(p => p.rect(-1, 6, 10, 2), '#5b6a86'); this.shape(p => p.roundRect(-16, -5, 5, 9, 2), col, 1.2); return;
  }
  const tail = (x, y, len, w) => { g.save(); g.translate(x, y); g.rotate(.45 + sw); this.shape(p => { p.moveTo(-w, 0); p.quadraticCurveTo(-w * 1.7, len * .55, -1, len); p.quadraticCurveTo(w * 1.4, len * .5, w, 0); }, hair, 1.4); this.shape(p => p.roundRect(-w, -2, w * 2, 4, 2), light, 1); g.restore(); };
  if (m.look === 'pony') tail(-11, -7, 25, 5); if (m.look === 'braids') tail(-9, 5, 23, 3.6); if (m.look === 'bun') this.shape(p => p.arc(-11, -11, 7, 0, TAU), hair, 1.4);
  if (m.look === 'bob') this.shape(p => { p.moveTo(6, -13); p.quadraticCurveTo(-17, -17, -16, 2); p.quadraticCurveTo(-16, 13, -8, 13); p.lineTo(-2, 6); }, hair, 1.4);
  this.shape(p => { p.moveTo(-12, -2); p.quadraticCurveTo(-13, -15, 1, -15); p.quadraticCurveTo(13, -15, 13, -3); p.quadraticCurveTo(13, 7, 7, 11); p.quadraticCurveTo(1, 14, -5, 10); p.quadraticCurveTo(-12, 6, -12, -2); }, skin, 1.6);
  /* hair on top */
  const cap = p => { p.moveTo(-13, 3); p.quadraticCurveTo(-16, -17, 1, -17.5); p.quadraticCurveTo(14, -17, 13.4, -7); p.quadraticCurveTo(6, -6, 2, -10); p.quadraticCurveTo(-4, -6, -7.5, -5); p.quadraticCurveTo(-8, 1, -9, 4); p.closePath(); };
  if (m.look === 'turban') { this.shape(p => { p.moveTo(-14, -1); p.quadraticCurveTo(-18, -21, 0, -23); p.quadraticCurveTo(17, -21, 14, -5); p.quadraticCurveTo(3, -10, -14, -1); }, light, 1.6); g.strokeStyle = mixc(col, '#0b1024', .1); g.lineWidth = 1.4; g.beginPath(); g.moveTo(-14, -8); g.quadraticCurveTo(-2, -18, 14, -11); g.moveTo(-11, -15); g.quadraticCurveTo(0, -21, 12, -16); g.stroke(); }
  else {
    if (m.look === 'curly') this.shape(p => { [[-12, -3, 5], [-12, -10, 6], [-5, -15, 6.5], [4, -16, 6], [11, -11, 5]].forEach(c => { p.moveTo(c[0] + c[2], c[1]); p.arc(c[0], c[1], c[2], 0, TAU); }); }, hair, 1.4);
    if (m.look === 'spike') this.shape(p => { p.moveTo(-14, 0); [[-18, -8], [-13, -10], [-14, -19], [-7, -15], [-3, -24], [2, -16], [9, -22], [9, -14], [16, -14], [13, -6]].forEach(c => p.lineTo(c[0], c[1])); p.quadraticCurveTo(0, -11, -14, 0); }, hair, 1.4);
    this.shape(cap, hair, 1.3); this.shape(p => { p.moveTo(-13.6, -5.5); p.quadraticCurveTo(0, -13.5, 13.6, -9.5); p.lineTo(13.6, -5.8); p.quadraticCurveTo(0, -9.6, -13.6, -1.6); }, col, 1); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-7, -14); g.quadraticCurveTo(-1, -16.5, 4, -15.5); g.stroke();
  }
  this.shape(p => p.ellipse(-8.5, 1.5, 3, 3.8, 0, 0, TAU), skin, 1.3);
  /* face */
  const M = z.mood; g.lineCap = 'round'; g.strokeStyle = INK;
  if (blink || M === 'fall' || M === 'pull') { g.lineWidth = 1.7; g.beginPath(); [2, 9].forEach(x => { if (M === 'fall') { const e = x < 5 ? 1 : -1; g.moveTo(x - 2 * e, -3); g.lineTo(x + 2 * e, -.9); g.lineTo(x - 2 * e, 1.2); } else { g.moveTo(x - 2.4, -1.6); g.quadraticCurveTo(x, .8, x + 2.4, -1.6); } }); g.stroke(); }
  else [2, 9].forEach(x => { this.shape(p => p.ellipse(x, -1, M === 'drag' ? 3.1 : 2.6, M === 'drag' ? 3.7 : 3.1, 0, 0, TAU), '#fff', .9); this.shape(p => p.arc(x + .8, -.7, 1.6, 0, TAU), INK); });
  g.lineWidth = 1.8; g.beginPath(); const b = M === 'drag' ? [-7.5, -6] : M === 'joy' ? [-6.2, -6.2] : [-5.8, -4.2]; g.moveTo(-.6, b[0]); g.lineTo(4.2, b[1]); g.moveTo(7, b[1]); g.lineTo(11.4, b[0]); g.stroke();
  g.fillStyle = 'rgba(232,84,84,.3)'; g.beginPath(); g.ellipse(.2, 4.4, 2.8, 1.9, 0, 0, TAU); g.ellipse(10.4, 4.2, 2.2, 1.8, 0, 0, TAU); g.fill();
  if (M === 'joy') { this.shape(p => { p.moveTo(1.5, 4); p.quadraticCurveTo(6, 5, 10, 3.8); p.quadraticCurveTo(9, 10, 5.6, 10); p.quadraticCurveTo(2.4, 9.6, 1.5, 4); }, '#7c1f2b', 1.1); this.shape(p => p.rect(3, 4.4, 5.8, 1.5), '#fff'); }
  else if (M === 'drag' || M === 'fall') this.shape(p => p.ellipse(6, 6.8, 2.5, 3, 0, 0, TAU), '#7c1f2b', 1.1);
  else { this.shape(p => p.roundRect(2, 4.6, 8, 4, 1.8), '#fff', 1.2); g.lineWidth = .8; g.beginPath(); g.moveTo(2.4, 6.6); g.lineTo(9.8, 6.6); g.moveTo(6, 4.8); g.lineTo(6, 8.4); g.stroke(); }
  if (M === 'pull' || M === 'drag') { const u = (t * 1.6 + m.ph) % 1; g.fillStyle = 'rgba(120,200,255,' + (.95 - u) + ')'; g.beginPath(); g.ellipse(-12 - u * 8, -10 - u * 7, 1.6, 2.4, -.8, 0, TAU); g.fill(); }
};

/* ---------- one picture ---------- */
P.draw = function () {
  if (!this.W) return; if (!this.bg) this.back(); if (this.x == null) this.x = 0;
  const g = this.g, k = this.k, W = this.W, t = this.t, gy = this.gy; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.bg, 0, 0); g.setTransform(this.d, 0, 0, this.d, 0, 0);
  const sky = this.hz - 46 * k; if (sky > 30 && !(this.plain && W < 760)) {   /* the page's title stands there on a phone */ g.fillStyle = 'rgba(255,255,255,.85)'; this.clouds.forEach(c => { const s = c[2] * k * 1.1, x = ((c[0] * W + t * 5 * c[2]) % (W + 160 * s)) - 80 * s, y = sky * c[1] + 14 * k; g.beginPath(); g.ellipse(x, y, 30 * s, 9 * s, 0, 0, TAU); g.ellipse(x - 12 * s, y - 6 * s, 13 * s, 10 * s, 0, 0, TAU); g.ellipse(x + 8 * s, y - 9 * s, 16 * s, 13 * s, 0, 0, TAU); g.fill(); }); }
  /* the crowd: supporters in the colour of the side they stand on */
  const ch = this.calm ? 0 : this.cheer; this.crowd.forEach(c => { const hot = this.end ? (this.end === 'a') === (c.x < W / 2) : true, y = c.y - Math.abs(Math.sin(t * (3 + ch * 5) + c.p)) * ch * (hot ? 5 : 1.5) * k; g.fillStyle = c.v < .72 ? c.c : '#eef2fb'; g.beginPath(); g.roundRect(c.x - 4.6 * k, y + 3 * k, 9.2 * k, 11 * k, 3 * k); g.fill(); if (ch > .5 && hot && c.v < .4) { g.strokeStyle = c.s; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(c.x - 4 * k, y + 5 * k); g.lineTo(c.x - 6.5 * k, y - 4 * k); g.moveTo(c.x + 4 * k, y + 5 * k); g.lineTo(c.x + 6.5 * k, y - 4 * k); g.stroke(); } g.fillStyle = c.s; g.beginPath(); g.arc(c.x, y, 3.7 * k, 0, TAU); g.fill(); g.fillStyle = c.h; g.beginPath(); g.arc(c.x, y - .7 * k, 3.8 * k, Math.PI, TAU); g.fill(); });
  g.drawImage(this.bg, 0, (this.hz - 9 * k) * this.d, this.bg.width, 14 * k * this.d, 0, this.hz - 9 * k, W, 14 * k);   /* the boards stay in front of the crowd */
  g.save(); g.translate(W / 2, gy); g.scale(k, k);
  const ps = this.men.map(m => this.pose(m));
  this.men.forEach((m, i) => { g.fillStyle = 'rgba(16,44,20,.3)'; g.beginPath(); g.ellipse(this.x + m.off - m.f * (8 - ps[i].rot * 34), 1, 30 + ps[i].rot * 16, 5, 0, 0, TAU); g.fill(); });
  this.men.forEach((m, i) => this.man(m, ps[i], 0));
  this.rope();
  this.men.forEach((m, i) => this.man(m, ps[i], 1));
  this.parts.forEach(p => { if (p.k === 'd') { g.fillStyle = 'rgba(214,190,150,' + clamp(p.l, 0, .5) + ')'; g.beginPath(); g.arc(p.x, -p.y, p.r, 0, TAU); g.fill(); } else if (p.k === 'c') { g.save(); g.translate(p.x, -p.y); g.rotate(p.q); g.scale(1, Math.cos(p.q * 1.7)); g.fillStyle = p.c; g.fillRect(-p.r, -p.r * .55, p.r * 2, p.r * 1.1); g.restore(); } else { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, -p.y, p.r, 0, TAU); g.fill(); } });
  g.restore();
};
P.rope = function () {
  const g = this.g, x = this.x, y = -this.ropeY, n = this.n, len = 96 + (n - 1) * 74 + 34, down = this.ropeY < 30, sag = down ? 0 : 2 - 1.6 * Math.max(this.heave.a, this.heave.b), Y = u => y + sag * Math.cos(u / 60) * (Math.abs(u) < 94 ? 1 : .1) + (down ? Math.sin(u / 24) * 2.4 : 0);
  const path = () => { g.beginPath(); for (let u = -len; u <= len; u += 8) u === -len ? g.moveTo(x + u, Y(u)) : g.lineTo(x + u, Y(u)); };
  g.lineCap = 'round'; g.lineJoin = 'round'; path(); g.strokeStyle = '#5b3a1c'; g.lineWidth = 8.4; g.stroke(); path(); g.strokeStyle = '#d9a862'; g.lineWidth = 6; g.stroke(); g.strokeStyle = 'rgba(110,68,28,.75)'; g.lineWidth = 1.3; g.beginPath(); for (let u = -len; u < len; u += 6) { g.moveTo(x + u, Y(u) + 2.7); g.lineTo(x + u + 4.4, Y(u) - 2.7); } g.stroke(); g.strokeStyle = 'rgba(255,238,200,.55)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x - len, Y(0) - 1.9); g.lineTo(x + len, Y(0) - 1.9); if (!down && sag < 1) g.stroke();
  [-len, len].forEach(u => this.shape(p => p.arc(x + u, Y(u), 6, 0, TAU), '#c08d48', 1.6));
  /* the marker in the middle */
  const w = Math.sin(this.t * 5) * 3 - this.vel * 6, fy = Y(0); this.shape(p => { p.moveTo(x - 7, fy + 3); p.lineTo(x + 7, fy + 3); p.quadraticCurveTo(x + 9 + w * .5, fy + 15, x + 8 + w, fy + 29); p.lineTo(x + w, fy + 23); p.lineTo(x - 8 + w, fy + 29); p.quadraticCurveTo(x - 8 + w * .4, fy + 15, x - 7, fy + 3); }, '#e02b3c', 1.6); this.shape(p => p.roundRect(x - 8, fy - 5.5, 16, 11, 3.5), '#ff4d5e', 1.6); this.shape(p => p.roundRect(x - 5.5, fy - 3.8, 11, 2.6, 1.2), 'rgba(255,255,255,.5)');
};
window.TugScene = TugScene;
})();
