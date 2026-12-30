#!/usr/bin/env python3
"""Draws exact geometry figures as small SVGs, for solutions of questions (figures.json, "<id>#sol") and for the class notes (/learn). Everything is computed from coordinates, never placed by eye.

    from geo import *
    G().circle(3, -2, 5).pt('C', 3, -2).pt('P', 6, 2).seg('C', 'P').line(3, 4, -26).right('C', 'P', (10, -1)).svg()

Points may be named (strings) once they are drawn with pt(). Labels find a free place themselves. Colours as in colour_figures.py: curves and lines blue, red, green, brown, violet in turn; axes, points and
letters black; dashed lines grey; regions light blue. A label may hold x_1, x^2 (one character or {...}); letters are slanted."""
import math, re
from math import sqrt, pi, sin, cos, tan, atan2, hypot, inf, floor
PAL = ['#1d4ed8', '#d62828', '#15803d', '#b45309', '#7c3aed']
GREY = '#64748b'


def foot(p, a, b, c): k = (a * p[0] + b * p[1] + c) / (a * a + b * b); return (p[0] - a * k, p[1] - b * k)   # of the perpendicular from p to ax + by + c = 0
def meet(l, m):   # of two lines (a, b, c)
    d = l[0] * m[1] - m[0] * l[1]; return ((l[1] * m[2] - m[1] * l[2]) / d, (l[2] * m[0] - m[2] * l[0]) / d)
def thru(p, q): return (q[1] - p[1], p[0] - q[0], q[0] * p[1] - p[0] * q[1])   # line through two points
def lc(l, c):   # line and circle (h, k, r)
    f = foot(c[:2], *l); d2 = c[2] ** 2 - (f[0] - c[0]) ** 2 - (f[1] - c[1]) ** 2; n = hypot(l[0], l[1]); t = sqrt(max(0, d2)) / n
    return ((f[0] - l[1] * t, f[1] + l[0] * t), (f[0] + l[1] * t, f[1] - l[0] * t))
def cc(c, d): return lc((2 * (d[0] - c[0]), 2 * (d[1] - c[1]), c[0] ** 2 + c[1] ** 2 - c[2] ** 2 - d[0] ** 2 - d[1] ** 2 + d[2] ** 2), c)   # two circles
def tangents(p, c): d = hypot(p[0] - c[0], p[1] - c[1]); return cc(c, (*p, sqrt(d * d - c[2] ** 2)))   # points of contact from p
def circum(p, q, r):
    m = lambda u, v: (2 * (v[0] - u[0]), 2 * (v[1] - u[1]), u[0] ** 2 + u[1] ** 2 - v[0] ** 2 - v[1] ** 2)
    c = meet(m(p, q), m(p, r)); return (*c, hypot(c[0] - p[0], c[1] - p[1]))
def mid(p, q): return ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
def dist(p, q): return hypot(p[0] - q[0], p[1] - q[1])
def cut(p, q, m, n=1): return ((m * q[0] + n * p[0]) / (m + n), (m * q[1] + n * p[1]) / (m + n))   # p to q in the ratio m : n


class G:
    def __init__(s, w=340, h=280, box=None, ax=None):   # box = (x0, y0, x1, y1) in the units of the figure; ax: axes on / off, None = when the origin is in the picture
        s.w, s.h, s.box, s.ax = w, h, box, ax; s.P, s.items, s.ext, s.k = {}, [], [], 0

    def _p(s, a): return s.P[a] if isinstance(a, str) else a
    def _c(s, col, dash):
        if col is not None: return PAL[col] if isinstance(col, int) else col
        if dash: return GREY
        s.k += 1; return PAL[(s.k - 1) % 5]
    def see(s, *pts): s.ext += pts; return s   # keep these points in the picture
    def circle(s, x, y, r, dash=0, fill=0, col=None):
        s.ext += [(x - r, y - r), (x + r, y + r)]; s.items.append(('c', x, y, r, s._c(col, dash), dash, fill)); return s
    def pt(s, name, x, y=None, d=None, dot=1, show=None):   # d = angle of the label in degrees; show = other text than the name ('' = none)
        if y is None: x, y = s._p(x)
        s.P[name] = (x, y); s.ext.append((x, y)); s.items.append(('p', x, y, name if show is None else show, d, dot)); return s
    def seg(s, *a, dash=0, col=None, w=None):   # seg(A, B) or a chain seg(A, B, C)
        q = [s._p(z) for z in a]; s.ext += q; s.items.append(('l', q, s._c(col if col is not None else 'black' if not dash else None, dash), dash, w or 1.5)); return s
    def vec(s, a, b, name=None, col=None, dash=0, d=None):   # an arrow from a to b, its name beside the middle
        a, b = s._p(a), s._p(b); s.ext += [a, b]; col = s._c(col, dash); s.items.append(('v', a, b, col, dash)); return s.mark(a, b, name, d, col if not dash else 'black') if name else s
    def poly(s, *a, fill=0, col=None): q = [s._p(z) for z in a]; s.ext += q; s.items.append(('l', q + q[:1], s._c(col, 0), 0, 1.8, fill)); return s
    def fill(s, *pts, col='#cfe3ff'): s.items.insert(0, ('f', [s._p(z) for z in pts], col)); return s
    def line(s, a, b, c, dash=0, col=None, name=None): s.items.append(('i', a, b, c, s._c(col, dash), dash, name)); return s   # ax + by + c = 0 across the picture
    def thru(s, p, q, **k): return s.line(*thru(s._p(p), s._p(q)), **k)
    def curve(s, f, t0, t1, dash=0, col=None, n=160, ext=1):
        q = [f(t0 + (t1 - t0) * i / n) for i in range(n + 1)]; s.ext += q if ext else []; s.items.append(('l', q, s._c(col, dash), dash, 1.8)); return s
    def arc(s, x, y, r, a, b, dash=0, col=None): return s.curve(lambda t: (x + r * cos(t), y + r * sin(t)), a * pi / 180, b * pi / 180, dash, col)
    def ellipse(s, h, k, a, b, **o): return s.curve(lambda t: (h + a * cos(t), k + b * sin(t)), 0, 2 * pi, **o)
    def par(s, f, t0, t1, **o): return s.curve(f, t0, t1, **o)
    def parx(s, h, k, a, y, **o): return s.curve(lambda t: (h + t * t / (4 * a), k + t), -y, y, **o)   # (y-k)^2 = 4a(x-h), |y-k| <= y
    def pary(s, h, k, a, x, **o): return s.curve(lambda t: (h + t, k + t * t / (4 * a)), -x, x, **o)   # (x-h)^2 = 4a(y-k)
    def hyp(s, h, k, a, b, t=1.6, col=None, up=0, **o):   # x^2/a^2 - y^2/b^2 = 1 about (h, k); up = 1: opens along y (a is then the half axis along y)
        col = s._c(col, 0)
        for g in (1, -1): s.curve((lambda u, g=g: (h + b * math.sinh(u), k + g * a * math.cosh(u))) if up else (lambda u, g=g: (h + g * a * math.cosh(u), k + b * math.sinh(u))), -t, t, col=col, **o)
        return s
    def right(s, a, b, c): s.items.append(('r', s._p(a), s._p(b), s._p(c))); return s   # right angle at b
    def angle(s, a, b, c, t='', r=20): s.items.append(('a', s._p(a), s._p(b), s._p(c), t, r)); return s
    def tick(s, a, b, n=1): s.items.append(('k', s._p(a), s._p(b), n)); return s   # equal lengths
    def text(s, x, y, t, col='black', d=None): s.items.append(('t', x, y, t, col, d)); return s   # a free label near (x, y)
    def mark(s, a, b, t, d=None, col='black'): m = mid(s._p(a), s._p(b)); s.items.append(('t', *m, t, col, d)); return s   # length of a segment

    def svg(s, attrs=False):
        W, H, M = s.w, s.h, 26
        if s.box: x0, y0, x1, y1 = s.box
        else:
            xs, ys = [p[0] for p in s.ext], [p[1] for p in s.ext]; x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
            if s.ax: x0, x1, y0, y1 = min(x0, 0), max(x1, 0), min(y0, 0), max(y1, 0)
        ax = s.ax if s.ax is not None else x0 - .12 * (x1 - x0) <= 0 <= x1 + .12 * (x1 - x0) and y0 - .12 * (y1 - y0) <= 0 <= y1 + .12 * (y1 - y0)
        if ax and not s.box: x0, x1, y0, y1 = min(x0, 0), max(x1, 0), min(y0, 0), max(y1, 0)
        u = min((W - 2 * M) / max(1e-9, x1 - x0), (H - 2 * M) / max(1e-9, y1 - y0))
        W = min(W, max(200, (x1 - x0) * u + 2 * M)); H = min(H, max(120, (y1 - y0) * u + 2 * M))   # no empty strips
        ox, oy = (W - (x1 - x0) * u) / 2 - x0 * u, H - (H - (y1 - y0) * u) / 2 + y0 * u
        T = lambda p: (ox + p[0] * u, oy - p[1] * u); f = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.').replace('-0', '0') if abs(v) < .05 else f'{v:.1f}'.rstrip('0').rstrip('.')
        out, busy, boxes, labels = [], [], [], []
        def ln(p, q, col, dash, w=1.5):
            out.append(f'<line x1="{f(p[0])}" y1="{f(p[1])}" x2="{f(q[0])}" y2="{f(q[1])}" stroke="{col}" stroke-width="{w}"' + (' stroke-dasharray="5 4"' if dash else '') + '/>')
            n = max(1, int(dist(p, q) / 4)); busy.extend((p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n) for i in range(n + 1))
        if ax:
            X, Y = T((0, 0))
            for a, b, h in (((6, Y), (W - 6, Y), f'{f(W-12)},{f(Y-3.5)} {f(W-5)},{f(Y)} {f(W-12)},{f(Y+3.5)}'), ((X, H - 6), (X, 6), f'{f(X-3.5)},12 {f(X)},5 {f(X+3.5)},12')):
                ln(a, b, 'black', 0, 1); out.append(f'<polygon points="{h}" fill="black"/>')
            labels += [(W - 9, Y, 'x', 'black', 270, 11), (X, 10, 'y', 'black', 180, 11)]
        def clip(a, b, c):   # the part of a line inside the picture
            P = []; L = ((4 - ox) / u, (W - 4 - ox) / u); V = ((oy - H + 4) / u, (oy - 4) / u)
            if abs(b) > 1e-12: P += [(x, -(a * x + c) / b) for x in L if V[0] - 1e-9 <= -(a * x + c) / b <= V[1] + 1e-9]
            if abs(a) > 1e-12: P += [(-(b * y + c) / a, y) for y in V if L[0] - 1e-9 <= -(b * y + c) / a <= L[1] + 1e-9]
            return max(((p, q) for p in P for q in P), key=lambda z: dist(*z)) if len(P) > 1 else None
        last = []
        for it in s.items:
            k = it[0]
            if k == 'c':
                _, x, y, r, col, dash, fl = it; X, Y = T((x, y)); R = r * u
                out.append(f'<circle cx="{f(X)}" cy="{f(Y)}" r="{f(R)}" fill="{"none" if not fl else "#cfe3ff" if fl == 1 else fl}" stroke="{col}" stroke-width="{1.3 if dash else 1.8}"' + (' stroke-dasharray="5 4"' if dash else '') + '/>')
                n = max(12, int(2 * pi * R / 4)); busy.extend((X + R * cos(2 * pi * i / n), Y + R * sin(2 * pi * i / n)) for i in range(n))
            elif k == 'l':
                q = [T(p) for p in it[1]]; fl = it[5] if len(it) > 5 else 0
                if len(q) == 2: ln(q[0], q[1], it[2], it[3], it[4])
                else:
                    runs, run = [], []   # leave out what lies far outside the picture
                    for p in q:
                        if -20 <= p[0] <= W + 20 and -20 <= p[1] <= H + 20: run.append(p)
                        elif run: runs.append(run); run = []
                    runs.append(run)
                    for run in runs:
                        if len(run) < 2: continue
                        out.append(f'<polyline points="{" ".join(f(a) + "," + f(b) for a, b in run)}" fill="{"none" if not fl else "#cfe3ff" if fl == 1 else fl}" stroke="{it[2]}" stroke-width="{it[4]}" stroke-linejoin="round"' + (' stroke-dasharray="5 4"' if it[3] else '') + '/>')
                        for a, b in zip(run, run[1:]): n = max(1, int(dist(a, b) / 4)); busy.extend((a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1))
            elif k == 'v':
                a, b = T(it[1]), T(it[2]); L = dist(a, b) or 1; e = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); m = (b[0] - 9 * e[0], b[1] - 9 * e[1]); ln(a, m, it[3], it[4], 1.8)
                out.append(f'<polygon points="{f(b[0])},{f(b[1])} {f(m[0]-4*e[1])},{f(m[1]+4*e[0])} {f(m[0]+4*e[1])},{f(m[1]-4*e[0])}" fill="{it[3]}"/>'); busy.extend([b, m])
            elif k == 'f': out.append(f'<polygon points="{" ".join(f(a) + "," + f(b) for a, b in map(T, it[1]))}" fill="{it[2]}" stroke="none"/>')
            elif k == 'i':
                z = clip(*it[1:4])
                if z:
                    ln(T(z[0]), T(z[1]), it[4], it[5], 1.3 if it[5] else 1.6)
                    if it[6]: labels.append(('line', T(z[0]), T(z[1]), it[6], it[4] if not it[5] else 'black'))
            elif k == 'r':
                a, b, c = map(T, it[1:]); v = lambda p: ((p[0] - b[0]) / dist(p, b) * 9, (p[1] - b[1]) / dist(p, b) * 9); m, n = v(a), v(c)
                out.append(f'<polyline points="{f(b[0]+m[0])},{f(b[1]+m[1])} {f(b[0]+m[0]+n[0])},{f(b[1]+m[1]+n[1])} {f(b[0]+n[0])},{f(b[1]+n[1])}" fill="none" stroke="black" stroke-width="1"/>'); busy.append((b[0] + m[0] + n[0], b[1] + m[1] + n[1]))
            elif k == 'a':
                a, b, c = map(T, it[1:4]); A, C = atan2(a[1] - b[1], a[0] - b[0]), atan2(c[1] - b[1], c[0] - b[0]); D = (C - A + pi) % (2 * pi) - pi; R = it[5]
                out.append(f'<path d="M {f(b[0]+R*cos(A))} {f(b[1]+R*sin(A))} A {R} {R} 0 0 {1 if D > 0 else 0} {f(b[0]+R*cos(A+D))} {f(b[1]+R*sin(A+D))}" fill="none" stroke="black" stroke-width="1"/>')
                if it[4]: h = A + D / 2; labels.append((b[0] + (R + 11) * cos(h), b[1] + (R + 11) * sin(h), it[4], 'black', 'on', 12))
            elif k == 'k':
                a, b = T(it[1]), T(it[2]); L = dist(a, b); e = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
                for i in range(it[3]): o = (i - (it[3] - 1) / 2) * 4; m = ((a[0] + b[0]) / 2 + e[0] * o, (a[1] + b[1]) / 2 + e[1] * o); out.append(f'<line x1="{f(m[0]-e[1]*4.5)}" y1="{f(m[1]+e[0]*4.5)}" x2="{f(m[0]+e[1]*4.5)}" y2="{f(m[1]-e[0]*4.5)}" stroke="black" stroke-width="1.2"/>')
            elif k == 'p':
                X, Y = T(it[1:3])
                if it[5]: last.append(f'<circle cx="{f(X)}" cy="{f(Y)}" r="2.8" fill="black"/>'); busy.extend((X + 3 * cos(i), Y + 3 * sin(i)) for i in range(6))
                if it[3]: labels.append((X, Y, it[3], 'black', it[4], 13))
            elif k == 't': X, Y = T(it[1:3]); labels.append((X, Y, it[3], it[4], it[5], 13))
        def size(t, z):
            t = re.sub(r'[_^]\{([^}]*)\}|[_^](.)', lambda m: '\0' * len(m[1] or m[2]), t); return sum(.36 if c == '\0' else .3 if c in "()',.|il1 " else .5 if c.islower() or c.isdigit() else .7 for c in t) * z + 2
        def put(X, Y, t, col, d, z):
            tw, th = size(t, z), z * .95; best = None
            if d == 'on': cand = [(0, X, Y)]
            else:
                ds = [d] if d is not None else [45, 135, 315, 225, 90, 270, 0, 180, 20, 160, 200, 340, 70, 110, 250, 290]; cand = []
                for g in (0, 5, 11, 18):
                    for a in ds: c, e = cos(a * pi / 180), -sin(a * pi / 180); cand.append((g * .35, X + c * (tw / 2 + 5 + g), Y + e * (th / 2 + 5 + g)))
            for pen, cx, cy in cand:
                bx = (cx - tw / 2, cy - th / 2, cx + tw / 2, cy + th / 2)
                q = pen + sum(1 for p in busy if bx[0] - 1 < p[0] < bx[2] + 1 and bx[1] - 1 < p[1] < bx[3] + 1) + 40 * sum(1 for b in boxes if bx[0] < b[2] and b[0] < bx[2] and bx[1] < b[3] and b[1] < bx[3])
                q += 60 * (bx[0] < 2 or bx[1] < 2 or bx[2] > W - 2 or bx[3] > H - 2)
                if best is None or q < best[0]: best = (q, cx, cy, bx)
            boxes.append(best[3]); s.worst = max(getattr(s, 'worst', 0), best[0])
            last.append(f'<text x="{f(best[1])}" y="{f(best[2] + z * .33)}" text-anchor="middle" font-size="{z}" fill="{col}"' + (' stroke="white" stroke-width="3" paint-order="stroke"' if best[0] > 2 else '') + f'>{s.tx(t)}</text>')
        def onl(p, q, t, col):   # the name of a line: beside it, where there is room
            best = None; z = 12; tw, th = size(t, z), z; L = dist(p, q) or 1; nx, ny = (q[1] - p[1]) / L, -(q[0] - p[0]) / L
            for r in (.06, .1, .15, .2, .8, .85, .9, .94, .3, .7, .4, .6):
                for g in (1, -1):
                    o = abs(nx) * tw / 2 + abs(ny) * th / 2 + 4; cx, cy = p[0] + (q[0] - p[0]) * r + g * nx * o, p[1] + (q[1] - p[1]) * r + g * ny * o
                    cx, cy = min(max(cx, tw / 2 + 2), W - tw / 2 - 2), min(max(cy, th / 2 + 2), H - th / 2 - 2); bx = (cx - tw / 2, cy - th / 2, cx + tw / 2, cy + th / 2)
                    n = sum(1 for k in busy if bx[0] - 1 < k[0] < bx[2] + 1 and bx[1] - 1 < k[1] < bx[3] + 1) + 40 * sum(1 for b in boxes if bx[0] < b[2] and b[0] < bx[2] and bx[1] < b[3] and b[1] < bx[3])
                    if best is None or n < best[0]: best = (n, cx, cy, bx)
            boxes.append(best[3]); s.worst = max(getattr(s, 'worst', 0), best[0])
            last.append(f'<text x="{f(best[1])}" y="{f(best[2] + z * .33)}" text-anchor="middle" font-size="{z}" fill="{col}"' + (' stroke="white" stroke-width="3" paint-order="stroke"' if best[0] > 2 else '') + f'>{s.tx(t)}</text>')
        for x in labels:
            if x[0] != 'line': put(*x)
        for x in labels:
            if x[0] == 'line': onl(*x[1:])
        x0, y0 = min([0] + [floor(b[0] - 2) for b in boxes]), min([0] + [floor(b[1] - 2) for b in boxes])   # room for a label that stands out
        W, H = round(max([W] + [b[2] + 2 for b in boxes])) - x0, round(max([H] + [b[3] + 2 for b in boxes])) - y0
        r = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {y0} {W} {H}" width="{W}" height="{H}" font-family="Georgia,\'Times New Roman\',serif" fill="black"><rect x="{x0}" y="{y0}" width="{W}" height="{H}" fill="white"/>' + ''.join(out + last) + '</svg>'
        return {'svg': r, 'w': W, 'h': H} if attrs else r

    @staticmethod
    def tx(t):
        E = lambda v: v.replace('-', '−').replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;'); o = ''; dy = 0
        for m in re.finditer(r'([_^])(?:\{([^}]*)\}|(.))|([A-Za-zα-ωΑ-Ω]+)|([^_^A-Za-zα-ωΑ-Ω]+)', t):
            if m[1]:
                k = 4 if m[1] == '_' else -5; o += f'<tspan dy="{k - dy}" font-size="9">{E(m[2] or m[3])}</tspan>'; dy = k
            else:
                v = E(m[4] or m[5]); it = ' font-style="italic"' if m[4] and len(m[4]) <= 2 and m[4] not in ('cm', 'km') else ''; sh = f' dy="{-dy}"' if dy else ''; dy = 0
                o += f'<tspan{sh}{it}>{v}</tspan>' if it or sh else v
        return o
