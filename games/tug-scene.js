/* Tug of War: the picture (realistic since v1248). The people, the field and the crowd are pictures rendered from 3D models (see .github/scripts/tug/README.md);
   this file plays them on one canvas: it picks the frame of each player, colours the shirts in the team colour, and draws the rope, dust, mud and confetti.
   new TugScene(canvas, {a:{kind,col}, b:{kind,col}}) ; kind = boys | girls | mix | bot. The game calls pull(side, steps), set(pos), finish(side | 'd'), reset(), start(), stop().
   Side 'a' stands on the left, 'b' on the right. pos = steps won (minus: towards the left team, plus: towards the right team), from -WIN to WIN.
   1 unit = 1.54 cm; k = screen pixels in a unit; gy = the grass line the players stand on. */
(function () {
'use strict';
const TAU = Math.PI * 2, STEP = 27, WIN = 5, ROPE = 57.7, GAP = 74, ART = window.TUG_ART, V = (/[?&]v=(\w+)/.exec((document.currentScript || {}).src) || [])[1] || '';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, mod = (a, n) => ((a % n) + n) % n;
const mixc = (c, d, t) => { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), a = p(c), b = p(d); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join(''); };
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const TEAM = { boys: [['b0', 'b1', 'b2', 'b3'], ['b3', 'b2', 'b0', 'b1']], girls: [['g0', 'g1', 'g2', 'g3'], ['g3', 'g2', 'g0', 'g1']], mix: [['b0', 'g0', 'b1', 'g1'], ['g3', 'b3', 'g2', 'b2']], bot: [['r0', 'r0', 'r0', 'r0'], ['r0', 'r0', 'r0', 'r0']] };
const PLAIN = ['#f3f1ec', '#31466f', '#d8b545', '#8795a3'];   /* shirts of spectators who wear no team colour */

/* pictures: loaded once, tried again when the connection drops */
const got = {};
function img(name) {
  return got[name] || (got[name] = new Promise((ok, no) => {
    const u = '/games/tug/' + name + '.webp'; let n = 0; const go = () => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { if (++n > 4) { delete got[name]; no(new Error(name)); } else setTimeout(go, 900 * n); }; i.src = window.AVANTI_OFFLINE ? window.AVANTI_OFFLINE.files[u] : u + (V ? '?v=' + V : ''); }; go(); }));
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* the sheet of one person with the shirt in a colour: the shirts are rendered grey, <name>m holds their shape */
const dyed = {}, order = [];
function dye(name, col) {
  const key = name + col; if (dyed[key]) return dyed[key];
  if (order.length > 20) order.splice(0, 8).forEach(k => delete dyed[k]); order.push(key);
  return (dyed[key] = Promise.all([img(name), img(name + 'm')]).then(([s, m]) => {
    const w = s.naturalWidth, h = s.naturalHeight, t = canvas(w, h), g = t.getContext('2d'); g.drawImage(m, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.drawImage(s, 0, 0);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = mixc(col, '#ffffff', .1); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0, w, h);
    const c = canvas(w, h), q = c.getContext('2d'); q.drawImage(s, 0, 0); q.drawImage(t, 0, 0); return c;
  }).catch(e => { delete dyed[key]; throw e; }));
}

function TugScene(cv, o) {
  this.cv = cv; this.g = cv.getContext('2d'); this.o = o; this.t = 0; this.on = false; this.parts = []; this.calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  this.pad = 0; this.reset(); this.load(); this.size();
}
const P = TugScene.prototype;
TugScene.WIN = WIN;

P.reset = function () {
  this.pos = 0; this.target = 0; this.vel = 0; this.x = 0; this.heave = { a: 0, b: 0 }; this.lean = { a: .5, b: .5 }; this.cheer = .15; this.end = null; this.endT = 0; this.mud = false; this.parts.length = 0; this.ropeY = ROPE; this.team();
};
P.teams = function (o) { this.o = o; this.reset(); this.load(); };
P.team = function () {
  const n = this.n || 4; this.men = [];
  for (let i = 0; i < n; i++) ['a', 'b'].forEach(s => {   /* from the front to the back: the hands of the player behind lie over the back of the player in front */
    const f = s === 'a' ? 1 : -1, who = TEAM[this.o[s].kind][s === 'a' ? 0 : 1][i];
    this.men.push({ s, f, i, who, off: -f * (96 + i * GAP), ph: [.11, .61, .16, .56][(i + (s === 'b' ? 1 : 0)) % 4], w: i * 1.7 + (s === 'b' ? 2.3 : 0), li: 2, sheet: null });
  });
  this.dress();
};
/* fills in the pictures as they arrive; the field shows first */
P.dress = function () { this.men.forEach(m => dye(m.who, this.o[m.s].col).then(c => { m.sheet = c; if (!this.on) this.draw(); }).catch(() => {})); };
P.load = function () {
  const need = this.o; img('field').then(i => { this.field = i; this.back = null; if (!this.on) this.draw(); }).catch(() => {}); img('rope').then(i => { this.ropeImg = i; }).catch(() => {});
  Promise.all([need.a.col, need.b.col, ...PLAIN].map(c => dye('crowd', c))).then(v => { if (this.o === need) { this.fans = v; this.crowdT = -1; if (!this.on) this.draw(); } }).catch(() => {});
};
P.size = function () {
  const r = this.cv.getBoundingClientRect(); if (!r.width || !r.height) return;
  const d = Math.min(window.devicePixelRatio || 1, r.width > 1500 ? 1.5 : 2); this.W = r.width; this.H = r.height; this.d = d;
  this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d);
  const n = r.width < 480 ? 2 : r.width < 760 ? 3 : 4; if (n !== this.n) { this.n = n; this.team(); }
  const room = this.H - this.pad, half = 96 + (n - 1) * GAP + (n < 3 ? 60 : 82) + STEP * 2.6;
  this.k = Math.min(this.W / (half * 2), room / 170); this.gy = this.H - this.pad - Math.max(10, room * .08); this.back = null; this.crowdT = -1; if (!this.on) this.draw();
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
  const want = { a: .55 + .47 * H.a - .5 * H.b, b: .55 + .47 * H.b - .5 * H.a }; ['a', 'b'].forEach(s => { this.lean[s] = lerp(this.lean[s], want[s], 1 - Math.exp(-dt * 6)); });
  const calm = this.calm ? 0 : 1; this.x = this.pos * STEP + (over ? 0 : calm * (Math.sin(t * 1.7) * 2.2 + Math.sin(t * 3.9) * .9));
  this.ropeY = lerp(this.ropeY, over ? 2 : ROPE, over ? 1 - Math.exp(-dt * 7) : 1);
  const drag = Math.abs(this.vel) > .35;
  this.men.forEach(m => {
    const L = clamp(this.lean[m.s] + calm * Math.sin(t * 2.3 + m.w) * .09, 0, 1) * 4; if (Math.abs(L - m.li) > .62) m.li = Math.round(L);
    const st = Math.floor(this.phase(m) * 2 + .1); if (st !== m.st) { m.st = st; if (drag && calm) this.dust(this.x + m.off + m.f * 10, m); }
  });
  if (this.end && this.end !== 'd' && calm && this.endT < 5 && Math.random() < dt * 60) this.confetti();
  if (this.end && this.end !== 'd' && !this.mud && this.endT > .8) { this.mud = true; for (let i = 0; i < 30; i++) this.parts.push({ k: 'm', x: (Math.random() - .5) * 90 + this.x * .2, y: 4, vx: (Math.random() - .5) * 190, vy: 80 + Math.random() * 150, l: 1.2, c: ['#4a2f1b', '#5d3d24', '#6e4b2e'][Math.random() * 3 | 0], r: .8 + Math.random() * 2 }); }
  this.parts = this.parts.filter(p => { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'd') { p.r += dt * 20; p.vx *= .96; } else if (p.k === 'c') { p.vy -= 60 * dt; p.vx += Math.sin(t * 6 + p.q) * 30 * dt; p.q += dt * 7; } else p.vy -= 520 * dt; return p.l > 0 && p.y > -30; });
};
P.dust = function (x, m) { for (let i = 0; i < 4; i++) this.parts.push({ k: 'd', x: x + (Math.random() - .5) * 16, y: 2 + Math.random() * 3, vx: m.f * (8 + Math.random() * 22), vy: 5 + Math.random() * 12, l: .7, r: 4 + Math.random() * 3 }); };
P.confetti = function () { const w = this.W / this.k, c = this.o[this.end].col; this.parts.push({ k: 'c', x: (Math.random() - .5) * w, y: this.gy / this.k + 8, vx: (Math.random() - .5) * 50, vy: -50 - Math.random() * 50, l: 4, q: Math.random() * 6, r: 1.8 + Math.random() * 1.8, c: [c, '#ffd23f', '#ffffff', mixc(c, '#ffffff', .45)][Math.random() * 4 | 0] }); };
/* place in the step: tied to the distance walked, so planted feet stay where they are on the grass */
P.phase = function (m) { return mod(m.ph - m.f * this.x / STEP, 1); };
P.frame = function (m) {
  const F = ART.at, u = this.endT - .15 - m.i * .1;
  if (this.end && u > 0) {
    if (this.end === 'd') return F.s; if (this.end === m.s) return this.calm ? F.j + 1 : F.j + (mod(this.t * 1.15 + m.w * .31, 1) * 8 | 0);
    return F.f + Math.min(5, u / .11 | 0);
  }
  return F.p + m.li * 8 + (this.phase(m) * 8 | 0);
};

/* ---------- the field and the crowd ---------- */
const VIEW = ART.view;   /* the camera of the field picture: eye = height of the eye (units), D = its distance to the players (m), u = metres in a unit */
P.ground = function () {
  const c = canvas(this.cv.width, this.cv.height), g = c.getContext('2d'), W = this.W, H = this.H, k = this.k, gy = this.gy, f = this.field, w = VIEW.w * k, h = (VIEW.top + VIEW.low) * k, y = gy - VIEW.top * k; g.scale(this.d, this.d); g.imageSmoothingQuality = 'high';
  if (y > 0) { const q = g.createLinearGradient(0, 0, 0, y + 2); q.addColorStop(0, VIEW.sky[0]); q.addColorStop(1, VIEW.sky[1]); g.fillStyle = q; g.fillRect(0, 0, W, y + 2); }
  const x0 = (W - w) / 2; g.drawImage(f, x0, y, w, h);
  for (let i = 1; x0 - (i - 1) * w > 0; i++) [-1, 1].forEach(s => { g.save(); g.translate(s < 0 ? x0 - (i - 1) * w : x0 + i * w, y); if (i % 2) g.scale(-1, 1); g.drawImage(f, (s < 0) === (i % 2 === 1) ? 0 : -w, 0, w, h); g.restore(); });   /* a very wide window: the picture goes on mirrored */
  if (y + h < H) { g.fillStyle = VIEW.grass; g.fillRect(0, y + h - 1, W, H); }
  /* the two winning lines in the team colours, dyed into the white chalk */
  const at = (x, z) => { const s = VIEW.D / (VIEW.D + z); return [W / 2 + x * s * k, gy - VIEW.eye * (1 - s) * k]; };
  g.globalCompositeOperation = 'multiply'; [['a', -1], ['b', 1]].forEach(v => { const X = v[1] * WIN * STEP, b = 5.4; g.fillStyle = mixc(this.o[v[0]].col, '#ffffff', .12); g.beginPath(); [[X - b, -1.42], [X + b, -1.42], [X + b, 1.72], [X - b, 1.72]].forEach((p, i) => { const q = at(p[0], p[1]); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.fill(); }); g.globalCompositeOperation = 'source-over';
  this.back = c;
  /* places of the spectators: three steps, some seats stay empty */
  const r = rnd(41); this.seats = []; ART.rows.slice().reverse().forEach((o, n) => { const s = VIEW.D / (VIEW.D + o.y), gap = .55 / VIEW.u * s; for (let i = -Math.ceil(W / 2 / k / gap) - 1, e = -i; i <= e; i++) { const q = r(), a = r(), b = r(), z = r(); if (q < .07) continue; const x = W / 2 + (i + (z - .5) * .3) * gap * k; this.seats.push({ x, s, y: gy - (VIEW.eye + (o.z / VIEW.u - VIEW.eye) * s) * k, who: a * 12 | 0, c: b < .66 ? (x < W / 2 ? 0 : 1) : 2 + (z * 4 | 0), p: q * 40, v: z }); } });
};
P.crowd = function () {   /* drawn 12 times a second on its own canvas: enough for people far away, and light for a smart board */
  const c = this.crowdCv && this.crowdCv.width === this.cv.width && this.crowdCv.height === this.cv.height ? this.crowdCv : (this.crowdCv = canvas(this.cv.width, this.cv.height)), g = c.getContext('2d'), t = this.t, K = ART.crowd, ch = this.calm ? 0 : this.cheer, W = this.W;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(this.d, 0, 0, this.d, 0, 0);
  this.seats.forEach(p => {
    const mine = p.x < W / 2, hot = this.end ? this.end !== 'd' && (this.end === 'a') === mine : ch > .3 && (this.heave.a === this.heave.b || (this.heave.a > this.heave.b) === mine), beat = mod(t * (1.6 + p.v) + p.p, 1);
    let f = 0, up = 0; if (hot && ch > .35 + p.v * .4) { f = p.v < .45 ? 3 + (beat * 2 | 0) : p.v < .75 ? 1 + (beat * 4 | 0) % 2 : 5; up = 1; } else if (ch > .3 || mod(t * .11 + p.p, 1) < .16) f = p.v < .7 ? 1 + (beat * 4 | 0) % 2 : 0;
    p.up = lerp(p.up || 0, up, .35); const s = p.s * this.k, h = K.h * s, w = h * K.w / K.ph;
    g.drawImage(this.fans[p.c], f * K.w, p.who * K.ph, K.w, K.ph, p.x - w / 2, p.y - (K.z0 + K.h - 24 * (1 - p.up) + (up && !this.calm ? Math.abs(Math.sin(beat * Math.PI)) * 3 : 0)) * s, w, h);
  });
  /* the boards stand in front of the people */
  const k = this.k, top = ART.board[0], low = ART.board[1], dy = this.gy - top * k; g.drawImage(this.back, 0, dy * this.d, c.width, (top - low) * k * this.d, 0, dy, W, (top - low) * k);
};

/* ---------- one picture ---------- */
P.draw = function () {
  if (!this.W) return; const g = this.g, k = this.k, W = this.W, gy = this.gy; g.setTransform(1, 0, 0, 1, 0, 0);
  if (!this.field) { g.fillStyle = '#7fa9c9'; g.fillRect(0, 0, this.cv.width, this.cv.height); return; }
  if (!this.back) this.ground(); g.drawImage(this.back, 0, 0);
  if (this.fans) { if (this.crowdT < 0 || this.t - this.crowdT > .08 || this.t < this.crowdT) { this.crowdT = this.t; this.crowd(); } g.drawImage(this.crowdCv, 0, 0); }
  g.setTransform(this.d, 0, 0, this.d, 0, 0); g.translate(W / 2, gy); g.scale(k, k); g.imageSmoothingQuality = 'high';
  const held = m => ART.at.p <= m.fr && m.fr < ART.at.p + 40, n = this.n, x = this.x; this.men.forEach(m => { m.fr = this.frame(m); });
  const down = this.ropeY < ROPE - 1, end = 96 + (n - 1) * GAP + 45 + 26;
  if (!down) { g.fillStyle = 'rgba(12,28,8,.2)'; g.beginPath(); g.ellipse(x, -4.4, end, 1.3, 0, 0, TAU); g.fill(); }   /* its shadow on the grass */
  if (down) this.rope(x - end, x + end, true); else { this.rope(x - 96 + 29, x + 96 - 29); this.rope(x - end, x - end + 26); this.rope(x + end - 26, x + end); }
  this.men.forEach(m => {
    if (!m.sheet) return; if (!down && !held(m)) this.rope(x + m.off - (m.f > 0 ? 45 : 29), x + m.off + (m.f > 0 ? 29 : 45));
    const r = ART.men[m.who][m.fr], q = ART.px; g.save(); g.translate(x + m.off, 0); g.scale(m.f, 1); g.drawImage(m.sheet, r[0], r[1], r[2], r[3], r[4] / q, r[5] / q, r[2] / q, r[3] / q); g.restore();
  });
  this.flag(down);
  this.parts.forEach(p => {
    if (p.k === 'd') { const q = g.createRadialGradient(p.x, -p.y, 0, p.x, -p.y, p.r); q.addColorStop(0, 'rgba(176,152,112,' + clamp(p.l * .5, 0, .3) + ')'); q.addColorStop(1, 'rgba(176,152,112,0)'); g.fillStyle = q; g.fillRect(p.x - p.r, -p.y - p.r, p.r * 2, p.r * 2); }
    else if (p.k === 'c') { g.save(); g.translate(p.x, -p.y); g.rotate(p.q); g.scale(1, Math.cos(p.q * 1.7)); g.fillStyle = p.c; g.fillRect(-p.r, -p.r * .55, p.r * 2, p.r * 1.1); g.restore(); }
    else { g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, -p.y, p.r, p.r * .75, p.vx, 0, TAU); g.fill(); }
  });
};
/* the rope: one rendered piece, 74 units long, repeated; lying on the grass it bends a little */
P.rope = function (a, b, down) {
  const i = this.ropeImg; if (!i) return; const g = this.g, w = i.naturalWidth, h = i.naturalHeight, th = GAP * h / w, step = down ? 4 : GAP, x0 = this.x - 45 - 22;
  for (let x = a; x < b - .01;) { const o = mod(x - x0, GAP), l = Math.max(.05, Math.min(step, GAP - o, b - x)), y = down ? Math.sin((x - this.x) / 26) * 1.6 + Math.sin((x - this.x) / 61) * 2 : 0; g.drawImage(i, o / GAP * w, 0, l / GAP * w, h, x, -this.ropeY - th / 2 + y, l + .15, th); x += l; }
};
P.flag = function (down) {   /* the red marker in the middle */
  const g = this.g, x = this.x, y = -this.ropeY, w = Math.sin(this.t * 3.1) * 1.8 + Math.sin(this.t * 7.3) * .6 - this.vel * 5, l = down ? 9 : 25, q = g.createLinearGradient(x - 6 + w, 0, x + 7 + w, 0); q.addColorStop(0, '#8f1420'); q.addColorStop(.3, '#d3283a'); q.addColorStop(.55, '#a91a2a'); q.addColorStop(.8, '#df3546'); q.addColorStop(1, '#9c1725');
  g.fillStyle = q; g.beginPath(); g.moveTo(x - 4, y + 1); g.lineTo(x + 4, y + 1); g.bezierCurveTo(x + 6, y + l * .4, x + 5 + w, y + l * .6, x + 6.5 + w, y + l); g.lineTo(x + .5 + w, y + l * .84); g.lineTo(x - 5.5 + w, y + l); g.bezierCurveTo(x - 4 + w, y + l * .6, x - 6, y + l * .4, x - 4, y + 1); g.fill();
  const r = g.createLinearGradient(0, y - 3, 0, y + 3); r.addColorStop(0, '#ef5a69'); r.addColorStop(.45, '#c92435'); r.addColorStop(1, '#7c101b'); g.fillStyle = r; g.beginPath(); g.roundRect(x - 4.6, y - 2.9, 9.2, 5.8, 1.6); g.fill();
};
window.TugScene = TugScene;
})();
