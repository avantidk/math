#!/usr/bin/env python3
"""Figures of three-dimensional geometry and vectors on top of geo.py, computed from the numbers of the question. Every function takes the question id first, returns the G (so more can be drawn) and keeps it in F.
What lies in one plane is drawn in its TRUE shape (foot on a line, triangles, crossing lines, projections); planes, skew lines and boxes are seen from the side; a point very far away is brought nearer.

    foot(id, P, A, d)            the foot (and image, img=1) of P in the line through A along d
    plane(id, P, n, k)           the foot (and image) of P in n . r = k; d=direction: the line through P meets the plane
    lines(id, A, d, B, e)        two lines: crossing, parallel or skew (with the shortest distance)
    planes(id, m, j, n, k)       two planes: crossing or parallel
    tri(id, A=.., B=.., C=..)    points of one plane, true shape; seg / poly / right by the names
    space(id)                    x, y, z axes: .P3(name, x, y, z), .drop(name)
    add2, para, proj, cross, box, ang   vectors"""
from geo import *
from fractions import Fraction as Q
from math import gcd, isqrt, acos, degrees, radians
F = {}
def fr(v): return tuple(Q(x) if isinstance(x, (int, Q)) else x for x in v)
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def sub(a, b): return tuple(x - y for x, y in zip(a, b))
def add(a, b, t=1): return tuple(x + t * y for x, y in zip(a, b))
def X(a, b): return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
def ln(a): return sqrt(float(dot(a, a)))
def unit(a): n = ln(a); return tuple(float(x) / n for x in a)
def num(x):   # 7/3, or None when it is not a nice number
    if not isinstance(x, (int, Q)):
        q = Q(float(x)).limit_denominator(60)
        if abs(float(q) - x) > 1e-9: return None
        x = q
    x = Q(x); return None if x.denominator > 40 else str(x)
def co(p): z = [num(x) for x in p]; return None if None in z else '(' + ', '.join(z) + ')'
def surd(x2):   # the square root of a rational number, as text
    if not isinstance(x2, (int, Q)):
        q = Q(float(x2)).limit_denominator(400)
        if abs(float(q) - x2) > 1e-9: return f'{sqrt(x2):.2f}'
        x2 = q
    x2 = Q(x2); p, q = x2.numerator, x2.denominator; o = lambda n: max(i for i in range(1, isqrt(n) + 1) if n % (i * i) == 0) if n else 0
    a, c = o(p), o(q); r, t = (p // (a * a) if p else 0), q // (c * c); g = gcd(a, c); a, c = a // g, c // g
    if t > 1 and r % t == 0: r //= t; t = 1
    if t > 1 and a % t == 0: a //= t; r *= t; t = 1
    n = (str(a) if a != 1 or r == 1 else '') + (f'√{r}' if r > 1 else ''); d = (str(c) if c != 1 else '') + (f'√{t}' if t > 1 else '')
    return n + ('/' + d if d else '')
def new(i, **k): F[i] = G(**{'w': 340, 'h': 260, 'ax': 0, **k}); return F[i]
def lab(n, p, c=1): t = co(p) if c else None; return n + t if t and n else n
def near(s, h, lo=.35, hi=2.4): return 0 if abs(s) < 1e-9 else (1 if s > 0 else -1) * min(max(abs(s), lo * h), hi * h)


def foot(i, P, A, d, img=0, P_='P', N_='N', I_='Q', A_='', line='L', pts={}, D=1, c=1, **k):
    P, A, d = fr(P), fr(A), fr(d); t = dot(sub(P, A), d) / dot(d, d); N = add(A, d, t); h2 = dot(sub(P, N), sub(P, N)); h = sqrt(float(h2)); u = unit(d); s = lambda p: near(float(dot(sub(p, N), u)), h, .8)
    g = new(i, h=280 if img else 220, **k); xs = {A_: A} if A_ else {}; xs.update(pts); at = {n: s(fr(p)) for n, p in xs.items()}; lo, hi = min([0, *at.values()]) - .9 * h, max([0, *at.values()]) + .9 * h
    g.pt(P_, 0, h, d=30 if img else 90, show=lab(P_, P, c)).seg((lo, 0), (hi, 0), col=0, w=1.8).text(hi, 0, line, col=PAL[0], d=90).pt(N_, 0, 0, d=300 if img else 270, show=lab(N_, N, c)).seg(P_, N_, col=1).right(P_, N_, (hi, 0))
    if D: g.mark(P_, N_, surd(h2), d=0)
    if img: g.pt(I_, 0, -h, d=330, show=lab(I_, add(P, sub(N, P), 2), c)).seg(N_, I_, col=1, dash=1).tick(P_, N_).tick(N_, I_)
    for n, p in xs.items():
        if abs(at[n]) > 1e-9: g.pt(n, at[n], 0, d=270, show=lab(n, fr(p), c)).seg(P_, n, dash=1)
    return g


def _pl(x, y, z=0): return (x + .55 * y, .42 * y + z)   # a flat plane seen from the side, z up
def plane(i, P, n, k, d=None, img=0, P_='P', N_='N', I_='Q', R_='R', name='', D=1, c=1, normal='', perp=1, to=None, pts={}, **o):
    P, n = fr(P), fr(n); t = (Q(k) if isinstance(k, (int, Q)) else k) - dot(n, P); t = t / dot(n, n); N = add(P, n, t); h2 = t * t * dot(n, n); h = 1.25; r = sqrt(float(h2)) or 1
    g = new(i, h=300 if img else 240, **o); q = 0; R = None
    if d:
        d = fr(d); m = dot(n, d)
        if m: R = add(P, d, ((Q(k) if isinstance(k, (int, Q)) else k) - dot(n, P)) / m); q = min(max(dist3(N, R) / r * h, .0), 2.4); q = 0 if q < 1e-9 else max(q, .5)
        else: q = 0
    a, b = -1.1, max(q, .4) + .9; g.poly(_pl(a, -1), _pl(b, -1), _pl(b, 1), _pl(a, 1), fill=1, col='#94a3b8')
    if name: g.text(*_pl(b - .1, -1), name, d=200)
    if perp or not R:
        g.pt(P_, *_pl(0, 0, h), d=90 if not (d and not R) else 135, show=lab(P_, P, c)).pt(N_, *_pl(0, 0), d=225 if q or img else 315, show=lab(N_, N, c)).seg(P_, N_, col=1).right(P_, N_, _pl(1, 0))
        if D: g.mark(P_, N_, surd(h2), d=180)
    else: g.pt(P_, *_pl(0, 0, h), d=90, show=lab(P_, P, c))
    if img: g.pt(I_, *_pl(0, 0, -h), d=0, show=lab(I_, add(P, sub(N, P), 2), c)).seg(N_, I_, col=1, dash=1).tick(P_, N_).tick(N_, I_)
    if R and q: g.pt(R_, *_pl(q, 0), d=300, show=lab(R_, R, c)).seg(P_, R_, col=0, w=1.8); perp and g.seg(N_, R_, dash=1)
    if to and R and q: T = fr(to[1]); r = min(max(dist3(T, R) / dist3(P, R), .3), 1.2); a = _pl(0, 0, h); b = _pl(q, 0); g.pt(to[0], b[0] + (b[0] - a[0]) * r, b[1] + (b[1] - a[1]) * r, show=lab(to[0], T, c)).seg(R_, to[0], dash=1)
    if d and not R: g.seg(_pl(-1.2, 0, h), _pl(1.6, 0, h), col=0, w=1.8)
    if normal: g.vec(_pl(a + .5, .4), _pl(a + .5, .4, .9), normal, col=2, d=0)
    return g
def dist3(a, b): return ln(sub(a, b))


def lines(i, A, d, B, e, A_='A', B_='B', P_='P', Q_='Q', M_='M', l1='L_1', l2='L_2', D=1, c=1, pts=1, ang='', **o):
    A, d, B, e = fr(A), fr(d), fr(B), fr(e); e = e if dot(d, e) >= 0 else tuple(-x for x in e); n = X(d, e); w = sub(B, A); g = None
    if ln(n) < 1e-9:   # parallel
        t = dot(w, d) / dot(d, d); N = add(A, d, t); h2 = dot(sub(B, N), sub(B, N)); g = new(i, h=200, **o); s = near(-float(t) * ln(d) / sqrt(float(h2)), 1, .4, 1.6); lo, hi = min(0, s) - .9, max(0, s) + .9
        g.seg((lo, 0), (hi, 0), col=0, w=1.8).text(hi, 0, l1, col=PAL[0], d=270).seg((lo, 1), (hi, 1), col=2, w=1.8).text(hi, 1, l2, col=PAL[2], d=90).pt(A_, s, 0, d=270, show=lab(A_, A, c)).pt(B_, 0, 1, d=90, show=lab(B_, B, c)).pt(P_, 0, 0, show='' if not s else P_, d=270, dot=bool(s)).seg(B_, P_, col=1).right(B_, P_, (hi, 0)).seg(A_, B_, dash=1)
        return g.mark(B_, P_, surd(h2), d=0) if D else g
    nn = dot(n, n); T = dot(w, n); a = dot(X(w, e), n) / nn; b = dot(X(w, d), n) / nn; P, R = add(A, d, a), add(B, e, b); cs = float(dot(d, e)) / ln(d) / ln(e); cl = lambda v: near(v, 1, .9, 1.9)
    s, r = cl(-float(a) * ln(d)), cl(-float(b) * ln(e))
    if abs(float(T)) < 1e-9:   # crossing, true angle
        th = acos(max(-1, min(1, cs))); g = new(i, h=240, **o); ph = max(min(th, pi - th), .5) / 2; u = (cos(ph), -sin(ph)); v = (cos(ph), sin(ph)); v = v if cs >= 0 else (-v[0], -v[1])
        for (x, y), z, nm, cc_ in ((u, s, l1, 0), (v, r, l2, 2)): lo, hi = min(0, z) - .8, max(0, z) + .8; g.seg((lo * x, lo * y), (hi * x, hi * y), col=cc_, w=1.8); q = hi if x > 0 else lo; g.text(q * x, q * y, nm, col=PAL[cc_], d=90 if y * q > 0 else 270)
        g.pt(M_, 0, 0, d=180 if ph > .5 else 90, show=lab(M_, P, c))
        if pts:
            if s: g.pt(A_, s * u[0], s * u[1], d=270, show=lab(A_, A, c))
            if r: g.pt(B_, r * v[0], r * v[1], d=90, show=lab(B_, B, c))
        return g.angle(u, M_, (cos(ph), sin(ph)), ang, 24) if ang else g
    g = new(i, h=260, **o); H = 1.15; th = acos(max(-1, min(1, cs))); th = min(max(th, .45), 1.25); z = lambda q, y: _pl(q * cos(th) * 1.0, q * sin(th) * 1.25, y)   # skew: the common perpendicular is upright
    for nm, q, f, cc_, y in ((l1, s, lambda q: _pl(q, 0), 0, 270), (l2, r, lambda q: z(q, H), 2, 90)): lo, hi = min(0, q) - .9, max(0, q) + .9; g.seg(f(lo), f(hi), col=cc_, w=1.8).text(*f(hi), nm, col=PAL[cc_], d=y)
    g.pt(P_, *_pl(0, 0), d=270, show=lab(P_, P, c)).pt(Q_, *_pl(0, 0, H), d=90, show=lab(Q_, R, c)).seg(P_, Q_, col=1, w=2).right(Q_, P_, _pl(1, 0)).right(P_, Q_, z(1, H))
    if pts:
        if s: g.pt(A_, *_pl(s, 0), d=270, show=lab(A_, A, c))
        if r: g.pt(B_, *z(r, H), d=90, show=lab(B_, B, c))
    return g.mark(P_, Q_, surd(T * T / nn), d=0) if D else g


def planes(i, m, j, n, k, p1='P_1', p2='P_2', D=1, ang='θ', line='L', nor=0, **o):
    m, n = fr(m), fr(n); x = X(m, n); g = new(i, h=250, **o)
    if ln(x) < 1e-9:
        t = Q(j) / 1 if isinstance(j, (int, Q)) else j; r = dot(m, n) / dot(m, m); h2 = (t - k / r) ** 2 / dot(m, m); H = 1.1
        for z, nm in ((0, p2), (H, p1)): g.poly(_pl(-1.4, -.8, z), _pl(1.4, -.8, z), _pl(1.4, .8, z), _pl(-1.4, .8, z), fill=1, col='#94a3b8').text(*_pl(1.35, -.8, z), nm, d=200)
        g.pt('A', *_pl(0, 0, H), show='', dot=1).pt('B', *_pl(0, 0), show='', dot=1).seg('A', 'B', col=1).right('A', 'B', _pl(1, 0)); return g.mark('A', 'B', surd(h2), d=180) if D else g
    cs = float(dot(m, n)) / ln(m) / ln(n); th = acos(min(1, abs(cs))); th = max(th, .5); z = lambda x, q: _pl(q * cos(th), x, q * sin(th))
    g.poly(_pl(-1.5, -1), _pl(1.7, -1), _pl(1.7, 1), _pl(-1.5, 1), fill=1, col='#94a3b8').poly(z(-1, 0), z(-1, 1.6), z(1, 1.6), z(1, 0), fill='#fde8d7', col='#94a3b8').seg(_pl(0, -1), _pl(0, 1), col=1, w=2.2).text(*_pl(0, -1), line, col=PAL[1], d=270).text(*_pl(-1.45, -.9), p1, d=45).text(*z(1, 1.6), p2, d=200)
    if ang: g.angle(_pl(1, 0), _pl(0, 0), z(0, 1), ang, 24).seg(_pl(0, 0), _pl(1.1, 0), dash=1).seg(_pl(0, 0), z(0, 1.1), dash=1)
    return g


def tri(i, c=1, **p):   # the first two points lie on a level line
    o = {k: p.pop(k) for k in list(p) if k in ('w', 'h')}; p = {k: fr(v) for k, v in p.items()}; ns = list(p); A, B = p[ns[0]], p[ns[1]]; u = unit(sub(B, A)); C = max((p[z] for z in ns[2:]), key=lambda z: ln(X(sub(z, A), sub(B, A))))
    w = add(sub(C, A), u, -dot(sub(C, A), u)); v = unit(w); g = new(i, **{'h': 250, **o}); f = {n: (float(dot(sub(q, A), u)), float(dot(sub(q, A), v))) for n, q in p.items()}
    m = (sum(z[0] for z in f.values()) / len(f), sum(z[1] for z in f.values()) / len(f))
    for n, z in f.items(): g.pt(n, *z, d=round(degrees(atan2(z[1] - m[1], z[0] - m[0]))) % 360 if abs(z[0] - m[0]) + abs(z[1] - m[1]) > 1e-6 else None, show=lab(n, p[n], c))
    return g


class S(G):   # x towards us, y to the right, z up
    def T3(s, x, y, z): return (y - .5 * x, z - .38 * x)
    def P3(s, n, x, y=None, z=None, d=None, c=1, show=None):
        if y is None: x, y, z = x
        s.R[n] = (x, y, z); return s.pt(n, *s.T3(*map(float, (x, y, z))), d=d, show=show if show is not None else lab(n, fr((x, y, z)), c))
    def axes(s, L=None):
        L = L or 1.25 * max([1] + [abs(float(v)) for p in s.R.values() for v in p]) if not isinstance(L, tuple) else L; L = L if isinstance(L, tuple) else (L, L, L); s.pt('O', 0, 0, d=135)
        for n, p in (('x', (L[0], 0, 0)), ('y', (0, L[1], 0)), ('z', (0, 0, L[2]))): s.vec((0, 0), s.T3(*p), col='black').text(*s.T3(*p), n, d={'x': 180, 'y': 0, 'z': 0}[n])
        return s
    def drop(s, n):   # the box from the point to the axes
        x, y, z = map(float, s.R[n]); t = s.T3; a = (x, 0, 0); b = (x, y, 0); c = (0, y, 0)
        return s.seg(t(*a), t(*b), t(*c), dash=1).seg(t(*b), t(x, y, z), dash=1)
def space(i, **o): g = F[i] = S(**{'w': 320, 'h': 280, 'ax': 0, **o}); g.R = {}; return g


def _ab(a, b):   # two vectors given by components, or by (length, length, angle in degrees)
    x, y = ln(a), ln(b); th = acos(max(-1, min(1, float(dot(a, b)) / x / y))); return (x, 0.), (y * cos(th), y * sin(th)), th
def pol(x, y, deg): return (x, 0, 0), (y * cos(radians(deg)), y * sin(radians(deg)), 0)
def ang(i, a, b, an='a', bn='b', t='θ', **o): u, v, _ = _ab(a, b); return new(i, h=220, **o).pt('O', 0, 0, d=225).vec('O', u, an, col=0, d=270).vec('O', v, bn, col=1).angle(u, 'O', v, t, 24)
def add2(i, a, b, an='a', bn='b', cn='a + b', t='', **o):   # head to tail
    u, v, _ = _ab(a, b); w = (u[0] + v[0], v[1]); return new(i, h=220, **o).pt('O', 0, 0, d=200).pt('A', u, d=300).pt('B', w, d=60).vec('O', 'A', an, col=0, d=270).vec('A', 'B', bn, col=1, d=0).vec('O', 'B', cn, col=2, d=135)
def para(i, a, b, an='a', bn='b', sn='a + b', dn='a − b', t='', **o):   # parallelogram with both diagonals
    u, v, _ = _ab(a, b); w = (u[0] + v[0], v[1]); g = new(i, h=220, **o).seg(u, w, dash=1).seg(v, w, dash=1).vec((0, 0), u, an, col=0, d=270).vec((0, 0), v, bn, col=1, d=180)
    if sn: g.vec((0, 0), w, col=2).text(w[0] * .72, w[1] * .72, sn, col=PAL[2], d=300)
    if dn: g.vec(v, u, col=3).text(v[0] + (u[0] - v[0]) * .3, v[1] + (u[1] - v[1]) * .3, dn, col=PAL[3], d=45)
    return g.angle(u, (0, 0), v, t, 22) if t else g
def proj(i, a, b, an='a', bn='b', t='', val=1, **o):   # a projected on b
    v, u, th = _ab(b, a); L = max(v[0], abs(u[0]) * 1.25, .6 * ln(a)); p2 = Q(1) * 0; x = dot(a, b); v2 = (x * x / dot(b, b) if not isinstance(x * x, int) or not isinstance(dot(b, b), int) else Q(x * x, dot(b, b)))
    g = new(i, h=210, **o).pt('O', 0, 0, d=225).vec('O', (L, 0), col=0).text(L, 0, bn, col=PAL[0], d=90).vec('O', u, an, col=1).pt('N', u[0], 0, show='', dot=0).seg(u, 'N', dash=1).right(u, 'N', 'O').angle((1, 0), 'O', u, t or 'θ', 22)
    if u[0] < 0: g.seg('O', 'N', dash=1)
    if val: y = -.16 * max(u[1], .5 * L); m = u[0]; g.vec((0, y), (m, y), col=2).text(m / 2, y, ('−' if m < 0 else '') + surd(v2) if val == 1 else val, col=PAL[2], d=270)
    return g
def cross(i, a=(3, 0, 0), b=(1, 2, 0), an='a', bn='b', cn='a × b', t='θ', pg=1, minus=0, O_='O', **o):   # a x b upright on the plane of a and b
    u, v, th = _ab(a, b); m = max(ln(a), ln(b)); th = min(max(th, .5), pi - .5); p = 1.7 * max(.55, ln(a) / m); q = 1.7 * max(.55, ln(b) / m); f = lambda x, y, z=0: _pl(x, y * 1.3, z); A, B = f(p, 0), f(q * cos(th), q * sin(th)); C = (A[0] + B[0], A[1] + B[1]); g = new(i, h=230, **o)
    if pg: g.fill((0, 0), A, C, B).seg(A, C, dash=1).seg(B, C, dash=1)
    g.pt('O', 0, 0, d=225, show=O_).vec('O', A, an, col=0, d=270).vec('O', B, bn, col=1).vec('O', (0, 1.5), col=2).text(0, 1.5, cn, col=PAL[2], d=0).right((0, 1), 'O', A)
    if minus: g.vec('O', (0, -1.1), col=2, dash=1).text(0, -1.1, minus, d=0)
    return g.angle(A, 'O', B, t, 22) if t else g
def _view(ps):   # the direction from which the points stand apart best
    best = None
    for az in range(0, 360, 12):
        for el in (18, 28, 38):
            a, e = radians(az), radians(el); r = (-sin(a), cos(a), 0); w = (-sin(e) * cos(a), -sin(e) * sin(a), cos(e)); q = [(float(dot(p, r)), float(dot(p, w))) for p in ps]; z = max(dist(x, y) for x in q for y in q)
            s = min(dist(x, y) for n, x in enumerate(q) for y in q[:n]) / z; s += .6 * min(abs((x[0] - y[0]) * (k[1] - y[1]) - (x[1] - y[1]) * (k[0] - y[0])) / z / z for n, x in enumerate(q) for m, y in enumerate(q[:n]) for k in q[:m]) if len(q) < 6 else 0
            if best is None or s > best[0]: best = (s, r, w)
    r, w = best[1:]; k = X(r, w); T = lambda p: (float(dot(p, r)), float(dot(p, w))); T.near = lambda p: float(dot(p, k)); return T   # near: how close to the eye
def box(i, a=(3, 0, 0), b=(1, 3, 0), c=(.6, .8, 2.4), an='a', bn='b', cn='c', **o):   # parallelepiped on three edges
    s = lambda *v: tuple(sum(float(x) for x in z) for z in zip((0, 0, 0), *v)); V = [s(), s(a), s(b), s(c), s(a, b), s(b, c), s(a, c), s(a, b, c)]; T = _view(V); p = [T(v) for v in V]; g = new(i, h=240, **o)
    for x, y in ((1, 4), (2, 4), (1, 6), (3, 6), (2, 5), (3, 5), (4, 7), (5, 7), (6, 7)): g.seg(p[x], p[y], col='#94a3b8')
    return g.pt('O', p[0]).vec('O', p[1], an, col=0).vec('O', p[2], bn, col=1).vec('O', p[3], cn, col=2)
def tetra(i, A, B, C, D, ns='ABCD', c=1, **o):
    P = [fr(z) for z in (A, B, C, D)]; T = _view(P); g = new(i, h=260, **o); q = [T(z) for z in P]; m = (sum(z[0] for z in q) / 4, sum(z[1] for z in q) / 4)
    for n, z, p in zip(ns, q, P): g.pt(n, *z, d=round(degrees(atan2(z[1] - m[1], z[0] - m[0]))) % 360, show=lab(n, p, c))
    for a in range(4):
        for b in range(a):
            u, v = [k for k in range(4) if k not in (a, b)]; l, m = thru(q[a], q[b]), thru(q[u], q[v]); hid = 0; z = lambda l, p: l[0] * p[0] + l[1] * p[1] + l[2]
            if z(l, q[u]) * z(l, q[v]) < 0 and z(m, q[a]) * z(m, q[b]) < 0: M = meet(l, m); at = lambda i, j: T.near(add(P[i], sub(P[j], P[i]), dist(q[i], M) / dist(q[i], q[j]))); hid = at(a, b) < at(u, v)
            g.seg(ns[a], ns[b], dash=int(hid), col=None if hid else 0)
    return g


def deg(a, b): t = degrees(acos(max(-1, min(1, float(dot(a, b)) / ln(a) / ln(b))))); return f'{round(t)}°' if abs(t - round(t)) < 1e-6 else 'θ'
def la(i, d=(1, 0, 0), e=(0, 1, 0), t=None, l1='L_1', l2='L_2', bis=None, **o):   # two lines through one point, the acute angle marked
    if dot(d, e) < 0: e = tuple(-x for x in e)
    u, v, th = _ab(d, e); h = max(th, .4) / 2; g = new(i, h=230, **o); p, q = (cos(h), -sin(h)), (cos(h), sin(h)); g.seg((-.7 * p[0], -.7 * p[1]), (1.5 * p[0], 1.5 * p[1]), col=0, w=1.8).seg((-.7 * q[0], -.7 * q[1]), (1.5 * q[0], 1.5 * q[1]), col=2, w=1.8).text(1.5 * p[0], 1.5 * p[1], l1, col=PAL[0], d=270).text(1.5 * q[0], 1.5 * q[1], l2, col=PAL[2], d=90)
    t = t or ('' if bis else deg(d, e)); (g.right(p, (0, 0), q).text(.42, 0, '90°', d=0) if t == '90°' else g.angle(p, (0, 0), q, t, 26)); return g.vec((0, 0), (1.5, 0), bis, col=1) if bis else g
def dc(i, v, t=('α', 'β', 'γ'), n='', name='r', L=1.25, **o):   # a direction and its angles with the axes
    v = unit(v); g = space(i, **o).P3('P', *v, c=0, show=n).axes(L); g.seg((0, 0), 'P', col=1, w=.1).vec('O', 'P', col=1); n or g.text(*g.T3(*[1.0 * x for x in v]), name, col=PAL[1])
    for k, (a, w) in enumerate(zip(((1, 0, 0), (0, 1, 0), (0, 0, 1)), t)): w and g.angle(g.T3(*a), 'O', 'P', w, 18 + 9 * k)
    return g
def pt3(i, n, p, vec='', **o): g = space(i, **o).P3(n, p).axes(); g.drop(n); return g.vec('O', n, vec if vec != 1 else None, col=1) if vec else g
def sec(i, A, B, t, a='A', b='B', p='P', c=1, r=None, **o):   # P = A + t(B - A) on the line AB
    A, B = fr(A), fr(B); t = Q(t) if isinstance(t, (int, Q)) else t; P = add(A, sub(B, A), t); g = new(i, h=130, w=400, **o); s = t if -.9 < t < 1.9 else 1.9 if t > 0 else -.9; s = s if s <= 0 or s >= 1 else min(max(s, .25), .75); g.seg((min(0, s), 0), (max(1, s), 0), col=0, w=1.8)
    z = sorted([(0, a, A), (1, b, B), (float(s), p, P)]); [g.pt(n, x, 0, d=(90, 270, 90)[k], show=lab(n, q, c)) for k, (x, n, q) in enumerate(z)]
    if t not in (0, 1):
        q = Q(t) / (1 - Q(t)) if isinstance(t, (int, Q)) else None; r = r or (str(abs(q.numerator)), str(q.denominator)) if q else r
        if r: g.mark(a, p, r[0], d=270 if z[1][1] != a else 90).mark(p, b, r[1], d=270 if z[1][1] != b else 90)
    return g
def cuboid(i, a, b, c, ns='OABCDEFG', co_=0, **o):   # edges along the axes; corners O, A (x), B (x, y), C (y), D (z), E (x, z), F (x, y, z), G (y, z)
    V = [(0, 0, 0), (a, 0, 0), (a, b, 0), (0, b, 0), (0, 0, c), (a, 0, c), (a, b, c), (0, b, c)]; g = space(i, **o)
    for n, p in zip(ns, V): g.P3(n, p, c=co_)
    for x, y in ((0, 1), (0, 3), (0, 4)): g.seg(ns[x], ns[y], dash=1)
    for x, y in ((1, 2), (2, 3), (4, 5), (5, 6), (6, 7), (7, 4), (1, 5), (2, 6), (3, 7)): g.seg(ns[x], ns[y], col=0)
    return g
def tv(i, P, R, P_='P', Q_='Q', l1='L_1', l2='L_2', L='L', D=0, c=1, **o):   # a line L that meets two skew lines at P and R (sketch)
    g = new(i, h=230, **o); g.seg((-1.6, -.35), (1.6, .35), col=0, w=1.8).text(1.6, .35, l1, col=PAL[0], d=270).seg((-1.5, 1.9), (1.7, 1.2), col=2, w=1.8).text(1.7, 1.2, l2, col=PAL[2], d=90)
    a, b = (-.5, -.35 * .5 / 1.6), (.6, 1.9 - .7 * 2.1 / 3.2); e = sub(b, a); g.seg(add(a, e, -.3), add(b, e, .3), col=1, w=1.8).pt(P_, *a, d=300, show=lab(P_, P, c)).pt(Q_, *b, d=200, show=lab(Q_, R, c)).text(*add(b, e, .3), L, col=PAL[1], d=0)
    return g.mark(P_, Q_, surd(dot(sub(fr(P), fr(R)), sub(fr(P), fr(R)))), d=0) if D else g
def ls(i, s, **o): v = [Q(x) for x in s.split()]; return lines(i, v[:3], v[3:6], v[6:9], v[9:], **o)
def xpt(A, d, B, e):   # where two lines come nearest: the point of the first one
    n = X(d, e); return add(fr(A), fr(d), Q(dot(X(sub(B, A), e), n)) / dot(n, n))
def tvs(i, s, v=None, T=None, **o):   # the line parallel to v, or through T, that meets two given lines
    z = [Q(x) for x in s.split()]; A, d, B, e = z[:3], z[3:6], z[6:9], z[9:]
    v = v or X(X(d, sub(T, A)), X(e, sub(T, B))); n = X(d, v); m = X(e, v)   # P: on line 1 and in the plane of line 2 and v
    P = add(A, d, dot(sub(B, A), m) / dot(d, m)); R = add(B, e, dot(sub(A, B), n) / dot(e, n)); return tv(i, P, R, **o)
def fl(i, s, img=0, pts={}, **o):   # nine numbers: the point, a point of the line, its direction
    v = [Q(x) for x in s.split()]; g = foot(i, v[:3], v[3:6], v[6:9], img, pts=pts, **o)
    return g
def slant(i, P, Q_, d, P_='P', qn='Q', line='L', c=1, **o):   # from P to the line in a given direction
    P, Q_, d = fr(P), fr(Q_), fr(d); w = sub(P, Q_); a = float(dot(w, d)) / ln(d) / ln(w); s = sqrt(max(.1, 1 - a * a)); g = new(i, h=220, **o); x = max(-.85, min(.85, a)); g.pt(P_, x, sqrt(1 - x * x), d=90, show=lab(P_, P, c)).seg((-.9, 0), (.9, 0), col=0, w=1.8).text(.9, 0, line, col=PAL[0], d=90).pt(qn, 0, 0, d=270, show=lab(qn, Q_, c)).vec(qn, P_, col=1)
    return g.mark(P_, qn, surd(dot(w, w)), d=0 if x <= 0 else 180)
def pn(i, n='n', A='A', name='', B='', **o):   # a plane with its normal at a point; B: another point of it
    g = new(i, h=210, **o).poly(_pl(-1.2, -1), _pl(1.3, -1), _pl(1.3, 1), _pl(-1.2, 1), fill=1, col='#94a3b8').pt('0', *_pl(0, 0), d=225, show=A).vec('0', _pl(0, 0, 1.1), n, col=2, d=0).right(_pl(0, 0, 1), '0', _pl(1, 0))
    if B: g.pt('1', *_pl(.9, .1), d=300, show=B).vec('0', '1', col=1)
    return g.text(*_pl(1.2, -1), name, d=200) if name else g
def nc(i, a, b, O_='O', n=('n_1', 'n_2', 'n'), **o): return cross(i, a, b, *n, O_=O_, **o)   # the normal from two directions
def ip(i, a, b, c, G_='', L=1, **o):   # a plane by its intercepts, with the centroid when G_ is given
    g = space(i, **o).P3('A', a, 0, 0, c=L).P3('B', 0, b, 0, c=L).P3('C', 0, 0, c, c=L).axes(); g.poly('A', 'B', 'C', fill=1, col=0); g.items.insert(0, g.items.pop())
    return g.P3(G_, Q(a) / 3, Q(b) / 3, Q(c) / 3) if G_ else g
def pb(i, A, B, a='A', b='B', M='M', **o): A, B = fr(A), fr(B); n = sub(B, A); return plane(i, A, n, dot(n, add(A, n, Q(1, 2))), img=1, P_=a, I_=b, N_=M, D=0, **o)   # the plane that bisects AB at right angles
def fam(i, P='', p='P', bis=0, L='L', p1='P_1', p2='P_2', **o):   # three planes through one line; P: a point of the third; bis: the third is halfway
    A, B = (0, 58) if bis else (0, 32); T = 29 if bis else 84; g = new(i, h=250, **o); z = lambda x, q, t: _pl(q * cos(radians(t)), x, q * sin(radians(t)))
    g.poly(_pl(-1.4, -1), _pl(1.7, -1), _pl(1.7, 1), _pl(-1.4, 1), fill=1, col='#94a3b8').text(*_pl(-1.35, -.9), p1, d=45)
    for t, nm, f, c in ((B, p2, '#fde8d7', 'black'), (T, p, '#d9f2e0', PAL[2])): g.poly(z(-1, 0, t), z(-1, 1.7, t), z(1, 1.7, t), z(1, 0, t), fill=f, col='#94a3b8').text(*z(-1, 1.65, t) if t == T else z(1, 1.7, t), nm, col=c, d=(180 if t == 84 else 315) if t == T else 0)
    g.seg(_pl(0, -1), _pl(0, 1), col=1, w=2.2).text(*_pl(0, -1), L, col=PAL[1], d=270)
    return g.pt('0', *z(.2, 1.1, T), show=P, d=0) if P else g
def lpa(i, d, n, t='θ', **o):   # the angle between a line and a plane
    d = [-x for x in d] if dot(d, n) < 0 else d; a = asin(min(1, float(dot(d, n)) / ln(d) / ln(n))); g = new(i, h=210, **o); s = 1.7; x = s * cos(a); a_ = _pl(0, 0); g.poly(_pl(-1, -1), _pl(x + .6, -1), _pl(x + .6, 1), _pl(-1, 1), fill=1, col='#94a3b8')
    g.pt('A', *a_, d=225, show='').pt('P', x, s * sin(a), show='').pt('N', x, 0, show='').seg('A', 'P', col=0, w=1.8).text(x, s * sin(a), 'L', col=PAL[0], d=90).seg('P', 'N', dash=1).seg('A', 'N', dash=1).right('P', 'N', 'A'); g.vec('A', (0, 1.2), col=2).text(0, 1.2, 'n', col=PAL[2], d=0)
    return g.angle('P', 'A', 'N', t, 30)
from math import asin
def lin(i, A='A', b='b', **o): return pn(i, 'n', A, **o).seg(_pl(-1, 0), _pl(1.1, 0), col=0, w=1.8).text(*_pl(1.1, 0), 'L', col=PAL[0], d=90)   # a line that lies in the plane
def ball(i, r, C_='C', A='', B='', P='', t='r', **o):   # a sphere seen from outside; A, B the ends of a diameter
    g = new(i, h=230, **o).circle(0, 0, 1).ellipse(0, 0, 1, .28, dash=1).pt('C', 0, 0, show=C_, d=270 if A and B else 135); a = (cos(.5), sin(.5))
    if A: g.pt('A', *a, show=A, d=30).seg('C', 'A', col=1); B or g.mark('C', 'A', t, d=300)
    if B: g.pt('B', -a[0], -a[1], show=B, d=210).seg('C', 'B', col=1)
    if P: g.pt('P', cos(2.1), sin(2.1), show=P, d=120).seg('A', 'P', 'B', col=0).right('A', 'P', 'B')
    return g
def pp(i, a='a', b='b', **o): g = new(i, h=200, w=300, **o).pt('O', 0, 0, d=225); return g.vec('O', (1.6, 0), a, col=0, d=270).vec('O', (0, 1.2), b, col=1, d=180).right((1, 0), 'O', (0, 1))   # two perpendicular vectors
def cop(i, a='a', b='b', c='c', O_='O', **o):   # three vectors in one plane
    g = new(i, h=200, **o).poly(_pl(-.5, -.6), _pl(2.1, -.6), _pl(2.1, 1.3), _pl(-.5, 1.3), fill=1, col='#94a3b8').pt('O', 0, 0, show=O_, d=225)
    for k, (n, p) in enumerate(zip((a, b, c), (_pl(1.7, -.3), _pl(1.5, .55), _pl(.35, 1.1)))): g.vec('O', p, col=k).text(*p, n, col=PAL[k])
    return g
def cubd(i, a='a', b='b', c='c', d='a + b + c', n=(1, 1, 1), t='θ', **o):   # three perpendicular vectors and the diagonal
    g = space(i, **o); T = g.T3; x, y, z = n; V = [(x, 0, 0), (0, y, 0), (0, 0, z), (x, y, 0), (0, y, z), (x, 0, z), (x, y, z)]; q = [T(*v) for v in V]
    for u, v in ((0, 3), (1, 3), (0, 5), (2, 5), (1, 4), (2, 4), (3, 6), (4, 6), (5, 6)): g.seg(q[u], q[v], col='#94a3b8')
    g.pt('O', 0, 0, d=180)
    for k, m in enumerate((a, b, c)): g.vec('O', q[k], col=(0, 2, 4)[k]).text(*q[k], m, col=PAL[(0, 2, 4)[k]])
    g.vec('O', q[6], col=1).text(*q[6], d, col=PAL[1], d=30); return g.angle(q[1], 'O', q[6], t, 26) if t else g
def rt(i, A, B, C, p=2.2, q=1.4): return new(i, h=200).pt(A, 0, 0, d=225).pt(B, p, 0, d=315).pt(C, 0, q, d=90).poly(A, B, C, col=0).right(B, A, C)   # a triangle with the right angle at A
def med(i, u, v, A='A', B='B', C='C', D='D', un='', vn=''):   # sides AB = u, AC = v, the median AD
    a, b, _ = _ab(u, v); g = new(i, h=220).pt('A', 0, 0, d=200, show=A).pt('B', *a, d=315, show=B).pt('C', *b, d=60, show=C).pt('D', (a[0] + b[0]) / 2, b[1] / 2, d=0, show=D); g.seg('B', 'C', col='black').tick('B', 'D').tick('D', 'C')
    return g.vec('A', 'B', un or None, col=0, d=270).vec('A', 'C', vn or None, col=1, d=135).vec('A', 'D', col=2)
def dec(i, b, a, bn='β', an='α', p='β_1', q='β_2', **o):   # b = p + q, p along a and q at right angles to it
    u, v, _ = _ab(a, b); s = 1 if v[0] >= 0 else -1; g = new(i, h=210, **o)
    L = max(1.4 * v[0], .6 * v[1]) if s > 0 else max(.8 * -v[0], .5 * v[1]); g.pt('O', 0, 0, d=225 if s > 0 else 315).vec('O', (L, 0), col=0).text(L, 0, an, col=PAL[0], d=90); N = (v[0], 0)
    return g.vec('O', N, col=2).text(v[0] / 2, 0, p, col=PAL[2], d=270).vec(N, v, col=3).text(v[0], v[1] / 2, q, col=PAL[3], d=0 if s > 0 else 180).vec('O', v, bn, col=1, d=135 if s > 0 else 45).right(v, N, 'O')
def sides(i, A, B, C, a, b, c, la_='', lb='', lc='', t='', at='', **o):   # a triangle from its sides: BC = a, CA = b, AB = c; at: the corner whose angle is t
    x = (a * a + b * b - c * c) / (2 * a); g = new(i, h=230, **o).pt(B, 0, 0, d=225).pt(C, a, 0, d=315).pt(A, a - x, sqrt(b * b - x * x), d=90).poly(B, C, A, col=0); la_ and g.mark(B, C, la_, d=270); lb and g.mark(C, A, lb, d=30); lc and g.mark(B, A, lc, d=150)
    if t: p, q = [n for n in (A, B, C) if n != at]; g.angle(p, at, q, t, 22)
    return g
def closed(i, a, b, c, an='a', bn='b', cn='c', t='θ', **o):   # a + b + c = 0: a closed triangle, the angle between a and b outside at the corner
    x = (a * a + b * b - c * c) / (2 * a); y = sqrt(max(b * b - x * x, 0)); B, C = (a, 0), (a - x, y); g = new(i, h=220, **o); g.vec((0, 0), B, an, col=0, d=270).vec(B, C, bn, col=1).vec(C, (0, 0), cn, col=2).seg(B, (a * 1.35, 0), dash=1)
    return g.angle((a * 1.3, 0), B, C, t, 22) if t else g
def sb(i, a, b, an='a', bn='b', dn='a − b', t='θ', **o):   # two vectors from one point and their difference
    u, v, _ = _ab(a, b); g = new(i, h=220, **o).pt('O', 0, 0, d=225).vec('O', u, an, col=0, d=270).vec('O', v, bn, col=1).vec(v, u, dn, col=2); return g.angle(u, 'O', v, t, 24) if t else g
def idt(i, x, y, h='|a||b|', xn='a · b', yn='|a × b|', t='θ', **o):   # |a.b|, |a x b| and |a||b| as the sides of one right triangle
    return new(i, h=210, **o).pt('A', 0, 0, show='', dot=0).pt('B', x, 0, show='', dot=0).pt('C', x, y, show='', dot=0).seg('A', 'B', col=0).seg('B', 'C', col=2).seg('A', 'C', col=1).right('A', 'B', 'C').mark('A', 'B', xn, d=270, col=PAL[0]).mark('B', 'C', yn, d=0, col=PAL[2]).mark('A', 'C', h, d=135, col=PAL[1]).angle('B', 'A', 'C', t, 26)
def dg(i, d, e, dn='d_1', en='d_2', **o): d, e = fr(d), fr(e); h = lambda t: tuple((x + t * y) / 2 for x, y in zip(d, e)); return para(i, h(1), h(-1), '', '', dn, en, **o)   # a parallelogram from its diagonals
def inp(i, v, right=None, s={}, **o):   # vectors of one plane in their true directions: v = {'a': (..), ...}; right: two names at right angles
    n = list(v); a = v[n[0]]; g = new(i, h=230, **o).pt('O', 0, 0, d=250); u = unit(a); w = None; q = {}
    for m in n[1:]:
        r = add(v[m], tuple(dot(v[m], u) * x for x in u), -1)
        if w is None and ln(r) > 1e-6: w = unit(r)
    for k, m in enumerate(n): z = s.get(m, 1); q[m] = (float(dot(v[m], u)) * z, float(dot(v[m], w)) * z); assert abs(ln(v[m]) * z - hypot(*q[m])) < 1e-6, i; g.vec('O', q[m], col=k).text(*q[m], m, col=PAL[k])
    return g.right(q[right[0]], 'O', q[right[1]]) if right else g
from math import hypot
def lam(i, c, b, t, tn, cn='c', bn='b', rn='r', **o):   # r = c + t b, because r - c is parallel to b
    v = tuple(t * x for x in b); f = ln(v) / ln(c); f = min(max(f, .45), 2.2); v = tuple(float(x) / ln(v) * f * ln(c) for x in v); return add2(i, tuple(map(float, c)), v, cn, tn + bn, rn, **o)
def rcb(i, a, b, c, k=0, names=('c', 'b', 'r'), **o):   # r x b = c x b and r . a = k
    t = Q(k - dot(c, a)) / Q(dot(b, a)); s = '' if t == 1 else '−' if t == -1 else num(t) or 'λ'; return lam(i, c, b, t, s if '/' not in s else 'λ', *names, **o)
def axc(i, a, b, k, n=('a', 'c', 'b'), **o): s = dot(a, a); return cross(i, a, tuple(Q(x) / s for x in add(tuple(k * x for x in a), X(a, b), -1)), *n, **o)   # c from a x c = b, a . c = k
