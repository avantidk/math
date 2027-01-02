"""Figures of the chapter Groups (/learn/iit-jam-cuet-pg/groups), from exact coordinates with geo.py; the tables, cosets and lattices are worked out from the groups themselves. F: name -> figure."""
from itertools import permutations
from math import gcd
from geo import *
F = {}; BLUE, RED, GREEN, BROWN, VIOLET = PAL
PALE = ['#cfe3ff', '#ffd9c9', '#cdeed3', '#ffeab0', '#e3d8ff', '#f3d1e6']   # light grounds with black letters
def N(n, w=380, h=230, **k): F[n] = G(**{'w': w, 'h': h, 'ax': 0, **k}); return F[n]
def on(k, n, r=1, c=(0, 0)): t = pi / 2 - 2 * pi * k / n; return (c[0] + r * cos(t), c[1] + r * sin(t))   # point k of n on a clock
def cell(g, x, y, w, h, col, t='', c='black'):   # a box with its words in the middle
    p = [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]; g.poly(*p, fill=col, col='#64748b')
    if t: g.text(x + w / 2, y + h / 2, t, col=c, d='on')
def ball(g, p, t, col, r=.16): g.circle(*p, r, fill=col, col='#334155'); g.text(*p, t, d='on')
def cut_(a, b, r): d = dist(a, b); e = ((b[0] - a[0]) / d * r, (b[1] - a[1]) / d * r); return (a[0] + e[0], a[1] + e[1]), (b[0] - e[0], b[1] - e[1])
def arrow(g, a, b, r, **k): return g.vec(*cut_(a, b, r), **k)
def ring(g, n, c=(0, 0), r=1, R=1.2): g.circle(*c, r, dash=1); [(g.pt(f'{c}{k}', on(k, n, r, c), show=''), g.text(*on(k, n, R * r, c), str(k), d='on')) for k in range(n)]
# S_3 as maps of 0, 1, 2; mul(a, b) = first b, then a
S3 = [(0, 1, 2), (1, 2, 0), (2, 0, 1), (1, 0, 2), (2, 1, 0), (0, 2, 1)]; NM = dict(zip(S3, ('e', '(1 2 3)', '(1 3 2)', '(1 2)', '(1 3)', '(2 3)'))); mul = lambda a, b: tuple(a[i] for i in b)
def cosets(H, left=True):
    o = []
    for a in S3:
        c = {mul(a, h) if left else mul(h, a) for h in H}
        if c not in o: o.append(c)
    return o
# 1
g = N('l1a', w=300, h=250); ring(g, 12, R=1.17)
def jump(t): z = 9 + 5 * t; return on(z, 12, .82)
g.curve(jump, 0, .95, col=RED).vec(jump(.95), jump(1.01), col=RED); g.text(0, 0, '9 + 5 = 2', d='on')
g = N('l1b', w=400, h=200)
for x0, nm, el, f in ((0, 'Z_4', '0123', lambda a, b: (a + b) % 4), (6.4, 'V_4', ('e', 'a', 'b', 'ab'), lambda a, b: a ^ b)):
    g.text(x0 + .5, 4.5, nm, d='on')
    for i in range(4):
        g.text(x0 + 1.5 + i, 4.5, el[i], col=BLUE, d='on'); g.text(x0 + .5, 3.5 - i, el[i], col=BLUE, d='on')
        for j in range(4): v = f(i, j); cell(g, x0 + 1 + j, 3 - i, 1, 1, PALE[v], el[v])
g = N('l1c', w=440, h=250); V = [(-.5, .5), (.5, .5), (.5, -.5), (-.5, -.5)]   # corners 1, 2, 3, 4; r = a quarter turn to the left, s = the mirror with the vertical axis
for k in range(8):
    x, y = (k % 4) * 1.75, -(k // 4) * 1.95; P = []
    for p in V:
        if k > 3: p = (-p[0], p[1])
        for _ in range(k % 4): p = (-p[1], p[0])
        P.append((x + p[0], y + p[1]))
    g.fill(*P, col=PALE[0] if k < 4 else PALE[1]); g.poly(*P, col=BLUE if k < 4 else RED)
    for j, p in enumerate(P): g.text(x + (p[0] - x) * .68, y + (p[1] - y) * .68, str(j + 1), d='on')
    if k > 3: t = pi / 2 + (k - 4) * pi / 4; g.seg((x - .72 * cos(t), y - .72 * sin(t)), (x + .72 * cos(t), y + .72 * sin(t)), dash=1)
    g.text(x, y - .9, ('e', 'r', 'r^2', 'r^3', 's', 'rs', 'r^2 s', 'r^3 s')[k], d='on')
g = N('l1d', w=300, h=250); g.circle(0, 0, 1, dash=1)
for k in range(1, 5): arrow(g, on(k, 10), on(10 - k, 10), .14, col=PAL[k - 1]); arrow(g, on(10 - k, 10), on(k, 10), .14, col=PAL[k - 1])
for k in range(10): ball(g, on(k, 10), str(k), PALE[3] if k == 5 else '#e2e8f0' if k == 0 else 'white', .13)
# 2
g = N('l2a', w=430, h=230)
for c, s, col in (((0, 0), 5, BLUE), ((2.9, 0), 4, RED)):
    ring(g, 12, c); k = 0
    while True:
        g.vec(on(k, 12, 1, c), on(k + s, 12, 1, c), col=col); k = (k + s) % 12
        if not k: break
    g.text(c[0], -1.5, f'step {s}', col=col, d='on')
g = N('l2b', w=340, h=280); Q = {1: (1, 3), 2: (0, 2), 3: (2, 2), 4: (0, 1), 6: (2, 1), 12: (1, 0)}
for a in Q:
    for b in Q:
        if b % a == 0 and a < b and not any(c % a == 0 and b % c == 0 and a < c < b for c in Q): g.seg((Q[a][0] * 1.5, Q[a][1]), (Q[b][0] * 1.5, Q[b][1]), col='#64748b')
for i, a in enumerate(Q): x, y = Q[a]; cell(g, x * 1.5 - .62, y - .22, 1.24, .44, PALE[i], f'⟨{a % 12}⟩, order {12 // a}')
g = N('l2c', w=390, h=250); g.circle(0, 0, 1, dash=1); ds = [1, 2, 3, 4, 6, 12]
for k in range(12): ball(g, on(k, 12), str(k), ['#e2e8f0', *PALE[1:5], PALE[0]][ds.index(12 // gcd(12, k))], .15)
for i, d in enumerate(ds): cell(g, 1.6, .85 - i * .36, .26, .26, ['#e2e8f0', *PALE[1:5], PALE[0]][i]); g.text(2.62, .98 - i * .36, f'order {d}: {sum(gcd(d, j) == 1 for j in range(1, d + 1))} element' + ('' if d < 3 else 's'), d='on')
g = N('l2d', w=430, h=230)
for c, th, m, nm in (((0, 0), .4, 5, 'θ = 2/5: five points'), ((2.9, 0), sqrt(2), 60, 'θ = √2: the first 60 powers')):
    g.circle(*c, 1, dash=1)
    for k in range(m): t = 2 * pi * th * k; p = (c[0] + cos(t), c[1] + sin(t)); g.circle(*p, .035, fill=BLUE if m < 9 else RED, col=BLUE if m < 9 else RED)
    if m < 9: [g.vec((c[0] + cos(2 * pi * th * k), c[1] + sin(2 * pi * th * k)), (c[0] + cos(2 * pi * th * (k + 1)), c[1] + sin(2 * pi * th * (k + 1))), col=BLUE) for k in range(5)]
    g.text(c[0] + 1.14, c[1], '1', d='on'); g.text(c[0], -1.3, nm, d='on')
# 3
g = N('l3a', w=400, h=220); ta, sg = {1: 2, 2: 1, 3: 3}, {1: 1, 2: 3, 3: 2}
for i in (1, 2, 3):
    arrow(g, (0, 3 - i), (2, 3 - ta[i]), .2, col=PAL[i - 1]); arrow(g, (2, 3 - ta[i]), (4, 3 - sg[ta[i]]), .2, col=PAL[i - 1])
for x in (0, 2, 4): [ball(g, (x, 3 - i), str(i), PALE[i - 1] if x == 0 else 'white', .17) for i in (1, 2, 3)]
g.text(1, 2.5, 'first τ', d='on'); g.text(3, 2.5, 'then σ', d='on')
g = N('l3b', w=400, h=200)
for c, cy, i in (((0, 0), (1, 2, 4), 0), ((2.9, 0), (3, 6), 2), ((5, 0), (5,), 3)):
    n = len(cy); R = {3: .85, 2: .6, 1: 0}[n]; p = [on(k, n, R, c) for k in range(n)]
    for k in range(n):
        if n == 3: arrow(g, p[k], p[(k + 1) % n], .22, col=PAL[i])
        if n == 2: s = 1 - 2 * k; f = lambda t, s=s: (c[0] + .42 * sin(t) * s, c[1] + R * cos(t) * s); g.curve(f, .42, 2.6, col=PAL[i]).vec(f(2.6), f(2.72), col=PAL[i])
    if n == 1: f = lambda t: (c[0] + .42 * sin(t), c[1] + .42 - .42 * cos(t)); g.curve(f, .5, 5.6, col=PAL[i]).vec(f(5.6), f(5.78), col=PAL[i])
    for k in range(n): ball(g, p[k], str(cy[k]), PALE[i], .2)
g = N('l3c', w=340, h=210); s = (3, 1, 4, 2)
L = [((i * 1.2, 2), ((s[i] - 1) * 1.2, 0)) for i in range(4)]
for i, (a, b) in enumerate(L): arrow(g, a, b, .2, col=PAL[i])
for i in range(4):
    for j in range(i):
        if s[j] > s[i]: g.circle(*meet(thru(*L[i]), thru(*L[j])), .11, fill='#ffeab0', col='black')
    ball(g, (i * 1.2, 2), str(i + 1), 'white', .18); ball(g, (i * 1.2, 0), str(i + 1), 'white', .18)
# 4
g = N('l4a', w=440, h=250); X = [0, 1.9, 3.8, 6]
for i, x in enumerate(X): g.seg((3, 2), (x, 1), col='#64748b'); g.seg((x, 1), (3, 0), col='#64748b')
cell(g, 2.3, 1.8, 1.4, .42, PALE[0], 'S_3, order 6'); cell(g, 2.5, -.2, 1, .42, '#e2e8f0', '{e}')
for x, t in zip(X, ('⟨(1 2)⟩', '⟨(1 3)⟩', '⟨(2 3)⟩')): cell(g, x - .7, .78, 1.4, .44, PALE[1], t)
cell(g, 5.1, .78, 1.8, .44, PALE[2], '⟨(1 2 3)⟩')
g = N('l4b', w=390, h=250); g.circle(0, 0, 1, dash=1)
for k in range(4): g.poly(*[on(k + 4 * j, 12) for j in range(3)], col=PAL[k])
for k in range(12): ball(g, on(k, 12), str(k), PALE[k % 4], .15)
for k in range(4): cell(g, 1.5, .62 - k * .44, .26, .26, PALE[k]); g.text(2.5, .75 - k * .44, ('H' if not k else f'{k} + H') + f' = {{{k}, {k + 4}, {k + 8}}}', d='on')
g = N('l4c', w=420, h=170)
for k, t in enumerate(('H', 'aH', 'bH', 'cH')):
    cell(g, k * 2, 0, 1.8, 1.5, PALE[k]); g.text(k * 2 + .9, -.28, t, d='on')
    for i in range(6): g.circle(k * 2 + .4 + .5 * (i % 3), .45 + .6 * (i // 3), .09, fill=PAL[k], col=PAL[k])
# 5
H = [S3[0], S3[3]]; g = N('l5a', w=440, h=170)
for r, (left, t) in enumerate(((True, 'left cosets'), (False, 'right cosets'))):
    g.text(-1.1, .4 - r * 1.2, t, d='on')
    for k, c in enumerate(cosets(H, left)):
        for j, x in enumerate(sorted(c, key=S3.index)): cell(g, k * 2.9 + j * 1.3, -r * 1.2, 1.3, .8, PALE[S3.index(x)], NM[x])
g = N('l5b', w=440, h=200); x = 0; W = (1.5, 2, 2.4, 2, 2)
for k, (n, t) in enumerate(((1, 'e'), (3, '(1 2)(3 4)'), (8, '(1 2 3)'), (6, '(1 2)'), (6, '(1 2 3 4)'))):
    cell(g, x, 0, W[k], .8, PALE[k] if k else '#e2e8f0', str(n)); g.text(x + W[k] / 2, -.3, t, d='on'); x += W[k]
for i, (e, t) in enumerate(((1.5, '{e}: 1'), (3.5, 'V: 1 + 3 = 4'), (5.9, 'A_4: 1 + 3 + 8 = 12'), (9.9, 'S_4: 24'))): y = 1.05 + .5 * i; g.seg((0, y), (e, y), col=PAL[i], w=3); g.text(e, y, t, col=PAL[i], d=0)
g = N('l5c', w=460, h=250)
for x0, K, t in ((0, [S3[0], S3[1], S3[2]], 'N = A_3'), (7.6, H, 'H = {e, (1 2)}')):
    C = cosets(K); o = [x for c in C for x in sorted(c, key=S3.index)]; n = len(K); col = lambda z: PALE[next(i for i, c in enumerate(C) if z in c)]
    for i, a in enumerate(o):
        for j, b in enumerate(o): cell(g, x0 + j, 5 - i, 1, 1, col(mul(a, b)))
    for k in range(0, 7, n): g.seg((x0 + k, 0), (x0 + k, 6), w=2.6); g.seg((x0, k), (x0 + 6, k), w=2.6)
    g.text(x0 + 3, -.55, t, d='on')
g = N('l5d', w=430, h=230); g.seg((-1.9, 0), (2.7, 0)); c = (4.1, 0)
for k in range(-1, 3): g.seg((k, -.09), (k, .09)); g.text(k, -.28, str(k), d='on')
for x in (-1.7, -.7, .3, 1.3, 2.3): g.circle(x, 0, .055, fill=RED, col=RED); g.text(x, .25, f'{x:g}', col=RED, d='on')
g.circle(*c, .9); t = 2 * pi * .3; g.seg((c[0] + .82, 0), (c[0] + .98, 0)); g.text(c[0] + 1.1, 0, '0', d='on'); p = (c[0] + .9 * cos(t), .9 * sin(t)); g.circle(*p, .055, fill=RED, col=RED); g.text(p[0] - .12, p[1] + .22, '0.3 + Z', col=RED, d='on'); g.angle((c[0] + .9, 0), c, p, '', 22); g.seg(c, p, dash=1).seg(c, (c[0] + .9, 0), dash=1)
# 6
g = N('l6a', w=380, h=270, ax=1); a, b = .5, .8
g.curve(lambda t: (t * 2.2, math.exp(t)), -1.2, 1.45, col=BLUE)
for x, t, u in ((a, 'a', 'e^{a}'), (b, 'b', 'e^{b}'), (a + b, 'a + b', 'e^{a}e^{b}')): X, Y = x * 2.2, math.exp(x); g.seg((X, 0), (X, Y), dash=1).seg((X, Y), (0, Y), dash=1).pt(t, (X, Y), show='').text(X, 0, t, d=270).text(0, Y, u, d=180)
g = N('l6b', w=420, h=240)
for k, (t, u) in enumerate((('K', "e'"), ('aK', 'f(a)'), ('bK', 'f(b)'))):
    y = 2.1 - k; cell(g, 0, y - .42, 2.6, .84, PALE[k]); g.text(-.32, y, t, d='on')
    for i in range(4): q = (.4 + .6 * i, y + (.16 if i % 2 else -.14)); g.circle(*q, .05, fill=PAL[k], col=PAL[k]); g.seg(q, (4.7, y), col=PAL[k], w=.8)
    g.circle(4.8, y, .08, fill=PAL[k], col=PAL[k]); g.text(5.3, y, u, d='on')
g.text(1.3, 2.8, 'G', d='on'); g.text(4.8, 2.8, 'f(G)', d='on')
g = N('l6c', w=300, h=200); A, B, C = (0, 1.5), (3, 1.5), (0, 0)
arrow(g, A, B, .3, name='f', col=0, d=90); arrow(g, A, C, .25, name='π', col=2, d=180); arrow(g, C, B, .36, name='f̄', col=1, d=315)
g.text(*A, 'G', d='on'); g.text(3.05, 1.5, 'f(G)', d='on'); g.text(*C, 'G/K', d='on')
g = N('l6d', w=300, h=300); P = lambda x: (cos(2 * pi * x), .32 * sin(2 * pi * x) + .75 * x)
g.curve(P, -1.15, 2.1, col=BLUE, n=300).ellipse(0, -2.1, 1, .32, col=RED)
for k in (-1, 0, 1, 2): g.circle(*P(k), .05, fill=BLUE, col=BLUE); g.text(1.2, P(k)[1], str(k), d='on')
g.vec((1, P(-1)[1] - .12), (1, -2.02), col='black', dash=1); g.circle(1, -2.1, .06, fill=RED, col=RED); g.text(1.2, -2.1, '1', col=RED, d='on'); g.text(-1.3, 1, 'R', col=BLUE, d='on'); g.text(-1.3, -2.1, 'S^1', col=RED, d='on')
g = N('l6e', w=430, h=240)
for c, x, col, t in (((0, 0), 3, GREEN, 'f(1) = 3: four steps give 0'), ((3.6, 0), 2, RED, 'f(1) = 2: four steps give 2')):
    ring(g, 6, c, R=1.22)
    for k in range(4 if x == 2 else 2):
        a, b = on(k * x, 6, 1, c), on(k * x + x, 6, 1, c)
        if x == 3: s = 1 - 2 * k; f = lambda t, s=s: (c[0] + .16 * sin(t) * s, c[1] + cos(t) * s); g.curve(f, 0, 2.9, col=col).vec(f(2.9), f(pi), col=col)
        elif k < 3: g.vec(a, b, col=col)
    if x == 2: g.circle(*on(2, 6, 1, c), .09, col=RED)
    g.text(c[0], -1.55, t, col=col, d='on')
