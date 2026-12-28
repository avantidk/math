/* Relay Race: the picture. Four lanes seen from the side; the camera runs along with the runners. The runners and the stand are pictures rendered from our own 3D cartoon
   people (.github/scripts/tug/README.md); sky, track and grass are drawn here. new RelayScene(canvas, [{name, col}, ... 4]) ; the first house runs in the lane next to the viewer.
   The game calls  turn(i)        the house whose question it is (an arrow over its runner), -1 = nobody
                   sprint(lead, last, done)   lead = metres gained so far by each house; everybody runs, the baton changes hands (last: over the finish line), then done()
                   reset(), start(), stop(), size().
   Metres on the track are real; the distances between the runners are drawn closer together when the lead is large, never in another order. 1 m = k * s pixels, s = scale of the lane. */
(function () {
'use strict';
const TAU = Math.PI * 2, ART = window.RELAY_ART, K = window.AvantiKit, { clamp, lerp, mod, mixc, rnd, canvas } = K;
const LANE = [1, .895, .80, .715], EDGE = [1.055, .946, .846, .756, .676], CAM = 4, FAR = .60;   /* scale of each lane, of the lines between them, height of the camera (m), foot of the stand */
/* the frames in a sheet */
const F = { sprint: [0, 12], jog: [12, 6], go: [18, 8], wait: [26, 4], joy: [30, 8], win: [38, 6], tired: [44, 4], clap: [48, 4] };
/* who runs for each house, leg by leg: four different runners in every leg */
const CAST = [['b0', 'g1', 'b2', 'g0'], ['g0', 'b1', 'g3', 'b3'], ['b3', 'g2', 'b0', 'g1'], ['g3', 'b2', 'g2', 'b1']];
const JOG = 3.1, FAST = 9.4;

function RelayScene(cv, houses) { this.cv = cv; this.g = cv.getContext('2d', { alpha: false }); this.hs = houses; this.t = 0; this.on = false; this.pic = {}; this.calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); this.reset(); this.load(); this.size(); }
const P = RelayScene.prototype;
const glow = () => { const c = canvas(160, 160), g = c.getContext('2d'), q = g.createRadialGradient(80, 80, 19, 80, 80, 80); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.7, 'rgba(255,236,130,.75)'); q.addColorStop(1, 'rgba(255,236,130,0)'); g.fillStyle = q; g.fillRect(0, 0, 160, 160); return c; };
P.reset = function () {
  this.D = 0; this.v = JOG; this.leg = 0; this.mode = 'jog'; this.st = 0; this.who = -1; this.cheer = 0; this.parts = []; this.shown = [0, 0, 0, 0]; this.lead = [0, 0, 0, 0]; this.line = null; this.rank = null; this.flash = 0; this.fin = this.stopping = false; this.place = 0;
  this.R = this.hs.map((h, i) => ({ c: CAST[i][0], x: 0, ex: 0, ph: i * .23, next: null, gone: null, fin: null }));
};
P.houses = function (hs) { this.hs = hs; this.reset(); this.load(); };
P.load = function () {
  K.img('relay/stand0').then(s => { this.s0 = s; }).catch(() => {}); K.img('relay/stand1').then(s => { this.s1 = s; }).catch(() => {});
  /* the runners of this leg at once; those of the next one after another, so that nothing stops */
  this.hs.forEach((h, i) => this.sheet(CAST[i][this.leg], h.col)); clearTimeout(this.later); const l = this.leg + 1; let i = 0; const go = () => { if (l < 4 && i < 4) { this.sheet(CAST[i][l], this.hs[i].col); i++; this.later = setTimeout(go, 260); } }; if (this.leg) this.later = setTimeout(go, 1200); else go();
};
/* the runner in the shirt of the house; only the sheets of this leg and the next are kept, a smart board has little memory */
P.sheet = function (c, col) {
  const k = c + col; if (this.pic[k] !== undefined) return this.pic[k]; this.pic[k] = null; K.dye('relay/' + c, col, true).then(s => { if (this.pic[k] !== undefined) this.pic[k] = s; }).catch(() => { delete this.pic[k]; }); return null;
};
P.keep = function () { const need = {}; this.hs.forEach((h, i) => { const r = this.R[i]; [r.c, r.next && r.next.c, r.gone && r.gone.c, CAST[i][Math.min(3, this.leg + 1)]].forEach(c => { if (c) need[c + h.col] = 1; }); }); for (const k in this.pic) if (!need[k]) { delete this.pic[k]; K.undye('relay/' + k); } };
P.size = function () {
  const r = this.cv.getBoundingClientRect(); if (!r.width || !r.height) return; this.d = K.speed.scale(r.width, r.height); this.W = r.width; this.H = r.height; this.cv.width = Math.round(r.width * this.d); this.cv.height = Math.round(r.height * this.d);
  this.k = Math.min(this.H / (this.near ? 3.55 : 4.75), this.W / 4.7); this.hy = this.H - this.k * CAM * 1.105 - Math.max(0, this.H - this.k * 5.2) * .3; this.slant = Math.min(6.4 * this.k, this.W * 1.0); this.reach = Math.min(4.2, Math.max(.75, this.W / this.k / 2 - .85 - this.slant / this.k * .15)); this.bg = this.st0 = null; this.quiet = this.near; if (!this.on) this.draw();
};
P.turn = function (i) { this.who = i; };
P.sprint = function (lead, last, done) { this.lead = lead.slice(); this.mode = 'run'; this.st = 0; this.last = last; this.done = done; if (!last) this.hs.forEach((h, i) => this.sheet(CAST[i][this.leg + 1], h.col)); this.line = this.D + (last ? 46 : 42); this.fin = last; this.who = -1; this.cheer = 1; this.place = 0;
  if (!last) this.R.forEach((r, i) => { r.next = { c: CAST[i][this.leg + 1], x: this.line + 1.1, v: 0, on: false }; }); };
P.start = function () { K.play(this); };
P.stop = function () { this.on = false; cancelAnimationFrame(this.raf); };

/* ---------- movement ---------- */
/* where the houses stand on the screen: the order of the leads, squeezed so that everybody stays in the picture */
P.spots = function (lead) { const hi = Math.max(...lead), lo = Math.min(...lead), mid = (hi + lo) / 2, sp = hi - lo; const wide = this.reach * (1 - Math.exp(-sp / 9)); return lead.map(l => sp ? (l - mid) / (sp / 2) * wide : 0); };
P.step = function (dt) {
  this.t += dt; const run = this.mode === 'run', end = this.mode === 'end'; if (run) this.st += dt; if (end) this.st += dt;
  const want = run ? FAST : end ? 0 : JOG; if (!(this.fin && this.stopping)) this.v += (want - this.v) * Math.min(1, dt * 2.2);
  this.cheer = Math.max(run ? .85 : end ? .9 : .12, this.cheer - dt * .3); this.flash = Math.max(0, this.flash - dt * 1.6);
  const u = clamp((this.st - .4) / 3.4, 0, 1), e = u * u * (3 - 2 * u); if (run) this.shown = this.shown0 ? this.lead.map((l, i) => lerp(this.shown0[i], l, e)) : this.lead; if (!run) this.shown0 = this.lead.slice();
  const sp = this.spots(run ? this.shown : this.lead); if (!this.stopping) this.D += this.v * dt; else { const g = this.line + 1.1 - this.D; this.D += Math.max(0, Math.min(this.v, g * 1.6)) * dt; }
  this.R.forEach((r, i) => {
    r.x = sp[i] + (run && !this.fin ? Math.sin(this.t * 1.3 + i * 2) * .06 : 0) + r.ex; r.ex *= Math.exp(-dt * 1.6); let X;
    if (r.fin) { const f = r.fin; f.t += dt; const left = f.stop - f.x; f.v = Math.max(0, Math.min(f.v, left * 1.9 + .02)); f.x += f.v * dt; r.ph += dt * f.v / 4; return; }
    if (this.stopping) { r.w += FAST * dt; X = r.w; } else X = this.D + r.x;
    r.ph += dt * (run ? 2.35 : 1.45 * Math.max(.2, this.v / JOG)); r.w = X;
    if (run && this.fin && X >= this.line) { this.place++; r.fin = { x: X, v: FAST, stop: this.line + Math.min(this.reach + .5, 3.3) * (1 - .24 * (this.rank ? this.rank[i] - 1 : this.place - 1)) + .3, t: 0, p: this.rank ? this.rank[i] : this.place }; if (!this.stopping) { this.stopping = true; this.R.forEach((q, j) => { if (!q.fin) q.w = this.D + q.x; }); } this.flash = 1; this.burst(r, i, this.place === 1 ? 90 : 24); if (this.online) this.online(i, this.place); }
    const n = r.next; if (n) {
      if (!n.on && X > n.x - 3.4) n.on = true; if (n.on) { n.v = Math.min(FAST * .93, n.v + 15 * dt); n.x += n.v * dt; }
      if (X >= n.x - .82) { r.gone = { c: r.c, x: X, v: this.v * .9, ph: r.ph }; r.c = n.c; r.ex = n.x - X; r.next = null; this.place++; if (this.onbaton) this.onbaton(i, this.place); const s = LANE[i]; for (let q = 0; q < 9 && !this.calm; q++) { const a = Math.random() * TAU; this.parts.push({ x: X + .5, z: 1.05, s, vx: this.v + Math.cos(a) * 2.2, vz: Math.sin(a) * 2.2 + .6, t: .55, l: .55, r: .05, c: '#ffe27a', k: 'star' }); } }
    }
    const q = r.gone; if (q) { q.v = Math.max(1.2, q.v - 6.5 * dt); q.x += q.v * dt; q.ph += dt * (.5 + q.v * .2); if (q.x < this.D - this.W / this.k * 1.1 / LANE[i]) r.gone = null; }
    if (run && !this.calm && Math.random() < dt * 9) this.parts.push({ x: X - .25, z: .05, s: LANE[i], vx: 1.2 + Math.random(), vz: .5 + Math.random() * .5, t: .5, l: .5, r: .05 + Math.random() * .045, c: '#f6d3b8', k: 'dust' });
  });
  if (run && !this.fin && !this.R.some(r => r.next) && this.st > 6) { this.mode = 'jog'; this.leg++; this.shown0 = this.lead.slice(); this.keep(); this.load(); const f = this.done; this.done = null; if (f) f(); }
  if (run && this.fin && this.R.every(r => r.fin && r.fin.v < .2)) { this.mode = 'end'; this.st = 0; const f = this.done; this.done = null; if (f) f(); }
  if (end && !this.calm && Math.random() < dt * 14) this.parts.push(this.paper(this.D + (Math.random() - .5) * this.W / this.k, 3.9 + Math.random() * .5, 0, 0));
  this.parts = this.parts.filter(p => { p.t -= dt; p.x += p.vx * dt; p.z += p.vz * dt; if (p.k === 'paper') { p.vz = Math.max(-1.1, p.vz - 5 * dt); p.vx *= 1 - dt; p.a += dt * p.w; } else if (p.k === 'star') p.vz -= 5 * dt; return p.t > 0 && p.z > -.1; });
};
const PAPER = ['#ff4d5e', '#ffc21a', '#2fbf71', '#3f7ff0', '#ff7ac0', '#ffffff'];
P.paper = function (x, z, vx, vz) { return { x, z, vx, vz, s: lerp(.72, 1.02, Math.random()), t: 5, l: 5, r: .06 + Math.random() * .05, a: Math.random() * TAU, w: 3 + Math.random() * 6, c: PAPER[Math.random() * 6 | 0], k: 'paper' }; };
P.burst = function (r, i, n) { if (this.calm) return; if (K.speed.weak) n = Math.ceil(n * .45); for (let q = 0; q < n; q++) this.parts.push(this.paper(this.line + (Math.random() - .5), .6 + Math.random() * 1.6, (Math.random() - .3) * 7, 2 + Math.random() * 4.5)); };

/* ---------- drawing ---------- */
/* the camera looks a little from behind: a line across the track is slanted, so runners who are level do not hide each other */
P.sx = function (X, s) { return this.W / 2 + (X - this.D) * this.k * s + (.858 - s) * this.slant; };
P.sy = function (s, z) { return this.hy + (CAM - (z || 0)) * this.k * s; };
P.sky = function () {   /* sky, ground and lines never change: one picture */
  const c = canvas(this.cv.width, this.cv.height), g = c.getContext('2d'), W = this.W, H = this.H; g.scale(this.d, this.d); const y = s => this.sy(s), fill = (a, b, cs) => { const q = g.createLinearGradient(0, a, 0, b); cs.forEach((x, i) => q.addColorStop(i / (cs.length - 1), x)); g.fillStyle = q; g.fillRect(0, a, W, b - a); };
  fill(0, y(FAR), ['#38a8f5', '#7fd0ff', '#d8f3ff']); const sx = W * .82, sy = Math.max(this.k * .45, this.hy * .4), R = this.k * .34; let q = g.createRadialGradient(sx, sy, R * .5, sx, sy, R * 5); q.addColorStop(0, 'rgba(255,246,190,.95)'); q.addColorStop(1, 'rgba(255,246,190,0)'); g.fillStyle = q; g.fillRect(0, 0, W, y(FAR)); g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(sx, sy, R, 0, TAU); g.fill();
  g.fillStyle = 'rgba(214,236,255,.24)'; g.fillRect(0, 0, W, y(FAR));
  fill(y(FAR) - 2, y(EDGE[4]) + 1, ['#57b53d', '#74cf4e']); fill(y(EDGE[4]), y(EDGE[0]), ['#d9583a', '#e8694a', '#f07a58']); fill(y(EDGE[0]), H, ['#7ddb55', '#4fae38']);
  g.fillStyle = '#fff'; EDGE.forEach(s => { const w = this.k * .062 * s; g.fillRect(0, y(s) - w / 2, W, w); }); this.bg = c;
};
/* pictures made once for this size of the screen: a cloud, the stand in both moods, the boards on the wall (all a little pale: they are far away, so the runners stand out) */
P.strips = function () {
  const d = this.d, k = this.k, haze = (g, w, h) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(214,236,255,.24)'; g.fillRect(0, 0, w, h); };
  if (!this.puff) { const c = canvas(240, 120), g = c.getContext('2d'); g.fillStyle = 'rgba(255,255,255,.92)'; this.cloud(g, 120, 60, 40); this.puff = c; }
  if (!this.s0 || !this.s1) return; const s = this.s0, h = k * ART.stand, w = s.width * h / s.height, y = this.sy(FAR) - h + h * ART.foot, cw = Math.min(s.width, Math.ceil(w * d / 4) * 4), ch = Math.round(s.height * cw / s.width), one = i => { const c = canvas(cw, ch), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, cw, ch); haze(g, cw, ch); return c; };
  const bh = h * (ART.board[1] - ART.board[0]), bw = k * 6.2, c = canvas(Math.ceil(bw * d), Math.ceil(bh * d)), g = c.getContext('2d'); g.scale(c.width / bw, c.height / bh); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 ' + bh * .52 + 'px Poppins,system-ui,sans-serif';
  ['unkganit.com', '4 × 100 m RELAY'].forEach((x, i) => { g.fillStyle = i ? '#ffcf33' : '#ffffff'; g.fillRect(i * bw / 2 + 4, bh * .1, bw / 2 - 8, bh * .8); g.fillStyle = '#1d2f6f'; g.fillText(x, (i + .5) * bw / 2, bh * .52, bw * .43); }); haze(g, c.width, c.height);
  this.st0 = { a: one(this.s0), b: one(this.s1), w, h, y, board: c, bw, bh, by: y + h * ART.board[0] };
};
P.cloud = function (g, x, y, r) { g.beginPath(); [[0, 0, 1], [1.05, .18, .78], [-1.05, .2, .72], [.5, -.42, .82], [-.45, -.3, .7], [1.8, .36, .45], [-1.75, .38, .42]].forEach(q => { g.moveTo(x + q[0] * r + q[2] * r, y + q[1] * r); g.arc(x + q[0] * r, y + q[1] * r, q[2] * r, 0, TAU); }); g.fill(); };
P.man = function (g, i, c, set, ph, X, up) {
  const im = this.sheet(c, this.hs[i].col); if (!im) return; const [a, n] = F[set], f = ART.men[c][a + (Math.floor(mod(ph, 1) * n) % n)], s = LANE[i], q = this.k * s / ART.px; const z = im.z || 1; g.drawImage(im, f[0] * z, f[1] * z, f[2] * z, f[3] * z, this.sx(X, s) + f[4] * q, this.sy(s) + f[5] * q - (up || 0), f[2] * q, f[3] * q);
};
P.draw = function () {
  const g = this.g, W = this.W, H = this.H, k = this.k; if (!W) return; if (!this.bg) this.sky(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.bg, 0, 0); g.setTransform(this.d, 0, 0, this.d, 0, 0); g.imageSmoothingQuality = K.speed.weak ? 'low' : 'medium';
  const t = this.t, y = (s, z) => this.sy(s, z), far = this.D * .06 * k;
  if (this.s0 && this.s1 && !this.st0) this.strips(); else if (!this.puff) this.strips();
  for (let i = 0; i < 5; i++) { const w = W + k * 4, r = k * (.17 + .05 * (i % 2)), c = this.puff; g.drawImage(c, mod(i * w / 5 - far - t * 3, w) - k * 2 - r * 3, this.hy * .30 + k * (.05 + .22 * (i % 3)) - r * 1.5, r * 6, r * 3); }
  /* the stand: a strip that repeats; when the crowd cheers, its bays change between two pictures */
  if (this.st0) {
    const s = this.st0, w = s.w, y0 = s.y, off = mod(this.D * k * .40, w), B = 4, sw = s.a.width / B; for (let x = -off; x < W; x += w) for (let b = 0; b < B; b++) { const bx = x + b * w / B; if (bx > W || bx + w / B < 0) continue; const im = this.cheer > .1 && Math.sin(t * (this.cheer > .5 ? 7 : 2.4) + b * 2.1) > 0 ? s.b : s.a; g.drawImage(im, b * sw, 0, sw, im.height, bx, y0, w / B + .6, s.h); }
    for (let x = -mod(this.D * k * .40, s.bw); x < W; x += s.bw) g.drawImage(s.board, x, s.by, s.bw + .6, s.bh);
  }
  /* the ground moves: stripes in the grass, marks on the track */
  const band = (s1, s2, step, col) => { g.fillStyle = col; const half = W / 2 / k / s2 + step + 3; for (let n = Math.floor((this.D - half) / step); n * step < this.D + half; n++) { if (mod(n, 2)) continue; const a = n * step, b = a + step; g.beginPath(); g.moveTo(this.sx(a, s1), y(s1)); g.lineTo(this.sx(b, s1), y(s1)); g.lineTo(this.sx(b, s2), y(s2)); g.lineTo(this.sx(a, s2), y(s2)); g.fill(); } };
  band(FAR, EDGE[4] - .003, 2.4, 'rgba(255,255,255,.13)'); band(EDGE[0] + .006, Math.max(1.3, (H - this.hy) / k / CAM + .02), 2.4, 'rgba(255,255,255,.14)');
  for (let i = 0; i < 4; i++) { const s = LANE[i], half = W / 2 / k / s + 3; for (let n = Math.floor((this.D - half) / .9); n * .9 < this.D + half; n++) { const r = mod(Math.sin(n * 91.7 + i * 37.3) * 4371.3, 1), z = (EDGE[i] + (EDGE[i + 1] - EDGE[i]) * (.15 + .7 * r)), x = this.sx(n * .9 + r, z); g.fillStyle = r > .5 ? 'rgba(255,255,255,.17)' : 'rgba(120,30,10,.15)'; g.fillRect(x, y(z), k * z * (.12 + .2 * r + this.v * .02), k * .022); } }
  const across = (X, w, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(this.sx(X, EDGE[0]), y(EDGE[0])); g.lineTo(this.sx(X + w, EDGE[0]), y(EDGE[0])); g.lineTo(this.sx(X + w, EDGE[4]), y(EDGE[4])); g.lineTo(this.sx(X, EDGE[4]), y(EDGE[4])); g.fill(); };
  if (this.line !== null) { if (this.fin) this.finish(across); else { across(this.line - 3, .10, '#ffe27a'); across(this.line + 5, .10, '#ffe27a'); g.fillStyle = 'rgba(255,226,122,.20)'; g.beginPath(); g.moveTo(this.sx(this.line - 3, EDGE[0]), y(EDGE[0])); g.lineTo(this.sx(this.line + 5, EDGE[0]), y(EDGE[0])); g.lineTo(this.sx(this.line + 5, EDGE[4]), y(EDGE[4])); g.lineTo(this.sx(this.line - 3, EDGE[4]), y(EDGE[4])); g.fill(); } }
  /* the runners, far lane first */
  for (let i = 3; i >= 0; i--) {
    const r = this.R[i], run = this.mode === 'run', s = LANE[i]; if (this.who === i) { const x = this.sx(this.D + r.x, s), p = 1 + .08 * Math.sin(t * 6); const R = k * .85 * p; g.drawImage(this.glow || (this.glow = glow()), x - R, y(s) - R * .26, R * 2, R * .52); }
    if (r.gone) this.man(g, i, r.gone.c, r.gone.v > 2.4 ? 'jog' : 'tired', r.gone.v > 2.4 ? r.gone.ph : t * .8, r.gone.x);
    if (r.fin) { const f = r.fin, set = f.v > 1.2 ? 'win' : f.p === 1 ? 'joy' : f.p === 4 || (f.p === 3 && f.t < 4) ? (f.t < 5 ? 'tired' : 'clap') : 'clap'; this.man(g, i, r.c, set, f.v > 1.2 ? r.ph : t * (set === 'joy' ? 1.25 : set === 'clap' ? 1.7 : .8) + i * .3, f.x); }
    else this.man(g, i, r.c, run ? 'sprint' : 'jog', r.ph, this.stopping ? r.w : this.D + r.x);
    if (r.next) this.man(g, i, r.next.c, r.next.on ? 'go' : 'wait', r.next.on ? t * 2.2 : t * 1.3 + i * .3, r.next.x);
  }
  if (this.line !== null && this.fin) this.arch(false);
  this.parts.forEach(p => { const x = this.sx(p.x, p.s), yy = y(p.s, p.z), q = p.r * k * p.s, a = p.t / p.l; if (p.k === 'dust') { g.fillStyle = p.c; g.globalAlpha = a * .7; g.beginPath(); g.arc(x, yy, q * (2 - a), 0, TAU); g.fill(); } else if (p.k === 'star') { g.globalAlpha = a; g.fillStyle = p.c; g.beginPath(); for (let n = 0; n < 10; n++) { const b = n * TAU / 10, z = (n % 2 ? .45 : 1) * q * 1.5; g.lineTo(x + Math.cos(b) * z, yy + Math.sin(b) * z); } g.fill(); } else { g.globalAlpha = Math.min(1, p.t); g.fillStyle = p.c; g.save(); g.translate(x, yy); g.rotate(p.a); g.scale(1, Math.abs(Math.cos(p.a * 1.7)) + .12); g.fillRect(-q, -q * .6, q * 2, q * 1.2); g.restore(); } g.globalAlpha = 1; });
  /* names over the heads */
  if (!this.plain) for (let i = 3; i >= 0; i--) { const r = this.R[i], s = LANE[i], X = r.fin ? r.fin.x : this.stopping ? r.w : this.D + r.x, me = this.who === i; if (this.near && this.mode !== 'end' && !me && (W < 700 || H < 150)) continue; const jump = r.fin && r.fin.p === 1 && r.fin.v < 1.2 ? .3 : 0; this.tag(this.sx(X, s), y(s, (me ? 2.16 : 2.02) + jump) - (me ? Math.abs(Math.sin(t * 4)) * k * .06 : 0), this.hs[i], me, r.fin && this.rank ? this.rank[i] : 0, s); }
  if (this.mode === 'run' && !this.calm && this.v > 7 && !this.stopping) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = Math.max(1.5, k * .014); g.beginPath(); for (let i = 0; i < 9; i++) { const yy = this.hy + k * (.9 + i * .33), x = W - mod(t * W * 1.7 + i * 313, W * 1.5); g.moveTo(x, yy); g.lineTo(x + k * .8, yy); } g.stroke(); }
};
P.tag = function (x, y, h, me, place, s) {   /* drawn once, then only moved */
  const z = Math.max(11.5, this.k * (me ? .20 : .165) * (.6 + .4 * s)), tx = (place ? ['', '1st  ', '2nd  ', '3rd  ', '4th  '][place] : '') + h.name, key = [tx, h.col, z.toFixed(1), me ? 1 : 0, this.d.toFixed(2)].join('|'); this.tags = this.tags || new Map(); let q = this.tags.get(key);
  if (!q) {
    if (this.tags.size > 24) this.tags.clear(); const font = '800 ' + z + 'px Poppins,system-ui,sans-serif'; this.g.font = font; const w = this.g.measureText(tx).width + z * 1.3, hh = z * 1.65, W = w + 12, H = hh * 2 + z * 1.6, c = canvas(Math.ceil(W * this.d), Math.ceil(H * this.d)), g = c.getContext('2d'), X = W / 2, Y = H / 2; g.scale(this.d, this.d); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(10,20,50,.25)'; this.pill(X, Y + 2.5, w + 5, hh + 5, g); g.fillStyle = '#fff'; this.pill(X, Y, w + 5, hh + 5, g); if (me || place) { g.beginPath(); g.moveTo(X - z * .55, Y + hh * .5); g.lineTo(X + z * .55, Y + hh * .5); g.lineTo(X, Y + hh * .5 + z * .75); g.fill(); } g.fillStyle = h.col; this.pill(X, Y, w, hh, g); g.fillStyle = K.dark(h.col) ? '#fff' : '#1b2033'; g.fillText(tx, X, Y + z * .07);
    q = { c, w, W, H }; this.tags.set(key, q);
  }
  x = clamp(x, q.w / 2 + 4, this.W - q.w / 2 - 4); this.g.drawImage(q.c, x - q.W / 2, y - q.H / 2, q.W, q.H);
};
P.pill = function (x, y, w, h, g) { const r = h / 2; g.beginPath(); g.moveTo(x - w / 2 + r, y - r); g.arcTo(x + w / 2, y - r, x + w / 2, y, r); g.arcTo(x + w / 2, y + r, x, y + r, r); g.arcTo(x - w / 2, y + r, x - w / 2, y, r); g.arcTo(x - w / 2, y - r, x, y - r, r); g.fill(); };
/* the finish: a chequered line and an arch; one post stands behind the runners, the other in front of them */
P.finish = function () { const g = this.g, n = 12, y = s => this.sy(s); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = lerp(EDGE[4], EDGE[0], i / n), b = lerp(EDGE[4], EDGE[0], (i + 1) / n), X = this.line + j * .24; g.fillStyle = (i + j) % 2 ? '#fff' : '#1b2033'; g.beginPath(); g.moveTo(this.sx(X, a), y(a)); g.lineTo(this.sx(X + .24, a), y(a)); g.lineTo(this.sx(X + .24, b), y(b)); g.lineTo(this.sx(X, b), y(b)); g.fill(); } this.arch(true); };
P.arch = function (back) {
  const g = this.g, X = this.line + .36, a = EDGE[4] - .02, b = EDGE[0] + .02, k = this.k, post = (s, z) => { const x = this.sx(X, s), w = k * .15 * s; const q = g.createLinearGradient(x - w, 0, x + w, 0); q.addColorStop(0, '#ff8a4a'); q.addColorStop(.35, '#ffb27a'); q.addColorStop(1, '#e0561f'); g.fillStyle = q; g.fillRect(x - w / 2, this.sy(s, z), w, this.sy(s) - this.sy(s, z)); };
  if (back) return post(a, 2.7); post(b, 2.7); const x1 = this.sx(X, b), y1 = this.sy(b, 2.72), x2 = this.sx(X, a), y2 = this.sy(a, 2.72), h1 = k * .58 * b, h2 = k * .58 * a, L = x2 - x1;
  /* the banner between the two posts */
  g.beginPath(); g.moveTo(x1, y1 - h1 / 2); g.lineTo(x2, y2 - h2 / 2); g.lineTo(x2, y2 + h2 / 2); g.lineTo(x1, y1 + h1 / 2); g.closePath(); g.fillStyle = '#1d2f6f'; g.fill(); g.lineJoin = 'round'; g.lineWidth = Math.max(2, k * .035); g.strokeStyle = '#ffcf33'; g.stroke();
  g.save(); g.transform(1, (y2 - y1) / L, 0, 1, (x1 + x2) / 2, (y1 + y2) / 2); g.fillStyle = '#fff'; g.font = '800 ' + (h1 + h2) * .3 + 'px Poppins,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FINISH', 0, k * .02, L * .86); g.restore();
};
window.RelayScene = RelayScene;
})();
