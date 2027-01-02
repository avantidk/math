#!/usr/bin/env python3
"""Small SVG graphs with a scale of their own on each axis, for questions and solutions (geo.py keeps both axes equal; this does not).
    from plot import *
    P(-1, 4, -1, 7).axes('x', 'y', xt=[1, 2], yt=[2, 4]).f(lambda x: x*x, -1, 2.6).dot(1, 1, 'A').svg()
P(x0, x1, y0, y1, w, h): the window in the units of the graph and the size in pixels; eq=1 keeps both scales equal. Colours: 0 to 4 = blue, red, green, brown, violet; dashed lines are grey.
Every function returns the graph, so calls can be chained. off = (dx, dy) moves a label in pixels; a = start / middle / end."""
import re
from math import *
PAL = ['#1d4ed8', '#d62828', '#15803d', '#b45309', '#7c3aed']; GREY = '#64748b'; SKY = '#cfe3ff'
def tx(t):
    E = lambda v: v.replace('-', '−').replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;'); o = ''; dy = 0
    for m in re.finditer(r'([_^])(?:\{([^}]*)\}|(.))|([A-Za-zα-ωΑ-Ω]+)|([^_^A-Za-zα-ωΑ-Ω]+)', str(t)):
        if m[1]: k = 4 if m[1] == '_' else -5; o += f'<tspan dy="{k - dy}" font-size="9">{E(m[2] or m[3])}</tspan>'; dy = k
        else:
            v = E(m[4] or m[5]); it = ' font-style="italic"' if m[4] and len(m[4]) <= 1 and m[4] not in 'IV' else ''; sh = f' dy="{-dy}"' if dy else ''; dy = 0
            o += f'<tspan{sh}{it}>{v}</tspan>' if it or sh else v
    return o
class P:
    def __init__(s, x0=0, x1=10, y0=0, y1=10, w=320, h=240, m=22, eq=0):
        s.a, s.w, s.h, s.m, s.o, s.k = (x0, x1, y0, y1), w, h, m, [], 0
        s.ux, s.uy = (w - 2 * m) / (x1 - x0), (h - 2 * m) / (y1 - y0)
        if eq: s.ux = s.uy = min(s.ux, s.uy); s.w, s.h = round(s.ux * (x1 - x0) + 2 * m), round(s.uy * (y1 - y0) + 2 * m)
    def X(s, x): return round(s.m + (x - s.a[0]) * s.ux, 1)
    def Y(s, y): return round(s.h - s.m - (y - s.a[2]) * s.uy, 1)
    def c(s, col, dash=0):
        if col is None:
            if dash: return GREY
            s.k += 1; return PAL[(s.k - 1) % 5]
        return PAL[col] if isinstance(col, int) else col
    def seg(s, *q, col='black', dash=0, w=1.5, fill='none', close=0, arrow=0, over=1):
        d = ' '.join(f'{s.X(x)},{s.Y(y)}' for x, y in q); col = s.c(None if dash and col == 'black' else col, dash)
        t = f'<{"polygon" if close else "polyline"} points="{d}" fill="{fill}" stroke="{col}" stroke-width="{w}" stroke-linejoin="round"' + (' stroke-dasharray="5 4"' if dash else '') + '/>'
        s.o.append(t) if over else s.o.insert(0, t)
        if arrow:
            (a, b), (c, e) = [(s.X(x), s.Y(y)) for x, y in q[-2:]]; n = hypot(c - a, e - b) or 1; u, v = (c - a) / n, (e - b) / n; z = 8
            s.o.append(f'<polygon points="{c:.1f},{e:.1f} {c - z * u + 3.5 * v:.1f},{e - z * v - 3.5 * u:.1f} {c - z * u - 3.5 * v:.1f},{e - z * v + 3.5 * u:.1f}" fill="{col}"/>')
        return s
    def poly(s, *q, col=0, fill='none', **k): return s.seg(*q, col=col, fill=fill, close=1, **k)
    def area(s, *q, col=SKY): return s.seg(*q, col='none', fill=col, close=1, over=0)
    def f(s, g, a, b, col=None, dash=0, n=200, w=1.8): return s.seg(*[(t, min(max(g(t), s.a[2] - 1e3), s.a[3] + 1e3)) for t in (a + (b - a) * i / n for i in range(n + 1))], col=s.c(col, dash), dash=dash, w=w)
    def par(s, g, a, b, col=None, dash=0, n=200, w=1.8, **k): return s.seg(*[g(a + (b - a) * i / n) for i in range(n + 1)], col=s.c(col, dash), dash=dash, w=w, **k)
    def ell(s, x, y, a, b=None, col=None, dash=0, t0=0, t1=360, r=0, **k):   # r = turned by r degrees
        b = a if b is None else b; C, S = cos(radians(r)), sin(radians(r)); return s.par(lambda t: (x + a * cos(t) * C - b * sin(t) * S, y + a * cos(t) * S + b * sin(t) * C), radians(t0), radians(t1), col=col, dash=dash, **k)
    def dot(s, x, y, t='', off=(7, -6), a='start', col='black', open=0):
        s.o.append(f'<circle cx="{s.X(x)}" cy="{s.Y(y)}" r="3" fill="{"white" if open else s.c(col)}" stroke="{s.c(col)}"/>'); return s.t(x, y, t, off, a) if t != '' else s
    def t(s, x, y, t, off=(0, 4), a='middle', col='black', size=12, bold=0):
        s.o.append(f'<text x="{s.X(x) + off[0]:.1f}" y="{s.Y(y) + off[1]:.1f}" text-anchor="{a}" font-size="{size}"' + (f' fill="{s.c(col)}"' if col != 'black' else '') + (' font-weight="bold"' if bold else '') + f'>{tx(t)}</text>'); return s
    def axes(s, xn='x', yn='y', xt=(), yt=(), o='O', grid=0):   # ticks: numbers or (place, text)
        x0, x1, y0, y1 = s.a; ox, oy = min(max(0, x0), x1), min(max(0, y0), y1)
        for v in xt:
            v, n = v if isinstance(v, tuple) else (v, v)
            if grid: s.seg((v, y0), (v, y1), col='#e2e8f0', w=1)
            s.o.append(f'<path d="M{s.X(v)} {s.Y(oy) - 3}v6" stroke="black"/>'); s.t(v, oy, n, (0, 15), size=11)
        for v in yt:
            v, n = v if isinstance(v, tuple) else (v, v)
            if grid: s.seg((x0, v), (x1, v), col='#e2e8f0', w=1)
            s.o.append(f'<path d="M{s.X(ox) - 3} {s.Y(v)}h6" stroke="black"/>'); s.t(ox, v, n, (-6, 4), 'end', size=11)
        s.seg((x0, oy), (x1, oy), w=1.2, arrow=1).seg((ox, y0), (ox, y1), w=1.2, arrow=1).t(x1, oy, xn, (6, 14)).t(ox, y1, yn, (8, -4), 'start')
        return s.t(ox, oy, o, (-7, 13), size=11) if o else s
    def raw(s, x): s.o.append(x); return s
    def svg(s): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s.w} {s.h}" width="{s.w}" height="{s.h}" font-family="Georgia,\'Times New Roman\',serif" fill="black"><rect width="{s.w}" height="{s.h}" fill="white"/>' + ''.join(s.o) + '</svg>'
