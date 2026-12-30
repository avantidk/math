"""Figures of the Straight Lines lectures, drawn from exact coordinates with geo.py. F: name -> figure."""
from geo import *
F = {}; O = (0, 0); s2, s3 = sqrt(2), sqrt(3); D = pi / 180
def N(i, **k): F[i] = G(**{'w': 380, 'h': 290, **k}); return F[i]
def on(c, r, a): return (c[0] + r * cos(a * D), c[1] + r * sin(a * D))
def go(p, v, t): return (p[0] + v[0] * t, p[1] + v[1] * t)

# 2 distance, section formula, area
N('l2a').pt('A(x_1, y_1)', 1, 1, d=200).pt('B(x_2, y_2)', 5, 4, d=70).pt('N', 5, 1, d=320).seg('A(x_1, y_1)', 'B(x_2, y_2)').seg('A(x_1, y_1)', 'N', 'B(x_2, y_2)', dash=1).right('A(x_1, y_1)', 'N', 'B(x_2, y_2)').see(O, (6, 4.6))
A, B = (0, 0), (6, 4.2); P = cut(A, B, 3, 2)
N('l2b', ax=0).pt('A(x_1, y_1)', A, d=230).pt('B(x_2, y_2)', B, d=70).pt('P(x, y)', P, d=130).pt('M', P[0], 0, d=270).pt('N', B[0], P[1], d=320).seg('A(x_1, y_1)', 'B(x_2, y_2)').seg('A(x_1, y_1)', 'M', 'P(x, y)', dash=1).seg('P(x, y)', 'N', 'B(x_2, y_2)', dash=1).right('A(x_1, y_1)', 'M', 'P(x, y)').right('P(x, y)', 'N', 'B(x_2, y_2)').mark('A(x_1, y_1)', 'P(x, y)', 'm', d=130).mark('P(x, y)', 'B(x_2, y_2)', 'n', d=130)
F['l2c'] = G(w=380, h=290).pt('O', O, d=225).pt('P(X_1, Y_1)', 5, 1.4, d=330).pt('Q(X_2, Y_2)', 1.8, 4, d=70); F['l2c'].poly('O', 'P(X_1, Y_1)', 'Q(X_2, Y_2)', fill=1).mark('O', 'P(X_1, Y_1)', 'r_1', d=285).mark('O', 'Q(X_2, Y_2)', 'r_2', d=150).angle((4, 0), 'O', 'P(X_1, Y_1)', 'α', 62).angle((4, 0), 'O', 'Q(X_2, Y_2)', 'β', 26)
A, B, C = (2.2, 4), O, (6.5, 0); P = cut(B, C, 2, 3)
N('l2d', ax=0).fill(A, B, P).pt('A', A).pt('B', B, d=200).pt('C', C, d=340).pt('D', P, d=270).poly('A', 'B', 'C').seg('A', 'D').seg('A', (2.2, 0), dash=1).right('A', (2.2, 0), 'B')

# 3 centres
A, B, C = (2, 4.4), O, (6.4, 0); g = ((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3)
def tri(i, **k): return N(i, ax=0, **k).pt('A', A, d=90).pt('B', B, d=210).pt('C', C, d=330).poly('A', 'B', 'C')
tri('l3a').pt('D', mid(B, C), d=270).pt('E', mid(A, C), d=30).pt('F', mid(A, B), d=150).seg('A', 'D', col=1).seg('B', 'E', col=1).seg('C', 'F', col=1).pt('G', g, d=20).tick('B', 'D').tick('D', 'C').tick('A', 'E', 2).tick('E', 'C', 2).tick('A', 'F', 3).tick('F', 'B', 3)
a, b, c = dist(B, C), dist(C, A), dist(A, B); q = a + b + c; I = ((a * A[0] + b * B[0] + c * C[0]) / q, (a * A[1] + b * B[1] + c * C[1]) / q); T = cut(B, C, c, b)
tri('l3b').circle(*I, I[1], col=2).pt('I', I, d=20).pt('D', T, d=270).seg('A', 'D', col=1).seg('B', 'I', col=1).seg('C', 'I', col=1)
o = circum(A, B, C); g3 = tri('l3c').circle(*o, dash=1).pt('O', o[:2], d=20).seg('O', 'A', col=1).seg('O', 'B', col=1).seg('O', 'C', col=1)
for p, q_, n in ((B, C, 1), (A, C, 2), (A, B, 3)): m = mid(p, q_); g3.seg('O', m, dash=1).right('O', m, p).tick(p, m, n).tick(m, q_, n)
g3.mark('O', 'B', 'R', d=100).mark('O', 'C', 'R', d=80).mark('O', 'A', 'R', d=0)
X = foot(A, *thru(B, C)); Y = foot(B, *thru(A, C)); H = meet(thru(A, X), thru(B, Y))
tri('l3d').seg('A', X, col=1).seg('B', Y, col=1).pt('H', H, d=20).right('A', X, C).right('B', Y, A)
tri('l3e').pt('H', H, d=190).pt('O', o[:2], d=20).pt('G', g, d=70).seg('H', 'O', col=1)

# 4 locus
A, B = (1, 3), (5, 1); M = mid(A, B); P = go(M, (1, 2), 1.3)
N('l4a', ax=0).pt('A', A, d=180).pt('B', B, d=0).seg('A', 'B').line(2, -1, -4, col=1, name='locus').pt('P', P, d=0).seg('P', 'A', dash=1).seg('P', 'B', dash=1).tick('A', M).tick(M, 'B').right('A', M, 'P').see((3, -.6), (3, 5.2))
P = on((5, 0), 4, 118)
N('l4b', w=420).circle(5, 0, 4, col=1).pt('A(−3, 0)', -3, 0, d=290).pt('B(3, 0)', 3, 0, d=290).pt('P', P, d=100).pt('(1, 0)', 1, 0, d=235).pt('(9, 0)', 9, 0, d=315).seg('A(−3, 0)', 'P').seg('P', 'B(3, 0)').see((11, 0))
N('l4c').pt('A(a, 0)', 4, 0, d=300).pt('B(0, b)', 0, 3, d=150).pt('M(h, k)', 2, 1.5, d=40).pt('O', O, d=225).seg('A(a, 0)', 'B(0, b)').seg('O', 'M(h, k)', dash=1).tick('A(a, 0)', 'M(h, k)').tick('M(h, k)', 'B(0, b)').arc(0, 0, 2.5, 0, 90, col=1).see((5, 0), (0, 3.8))
N('l4d').line(9, 4, -36, col=0).pt('A', 4, 0, d=250).pt('B', 0, 9, d=200).pt('F', 2, 4.5, d=210).pt('P(h, k)', 4, 9, d=45).pt('O', O, d=225).seg('A', 'P(h, k)', 'B', dash=1).see((10, 0), (0, 10.5)).seg((8, 0), (0, 6), dash=1)

# 5 angle
N('l5a').line(3, -4, 1, col=0).pt('A(x_1, y_1)', 1, 1, d=110).pt('B(x_2, y_2)', 5, 4, d=110).seg('A(x_1, y_1)', (5, 1), 'B(x_2, y_2)', dash=1).text(3, 1, 'run', d=270).text(5, 2.5, 'rise', d=0).right('A(x_1, y_1)', (5, 1), 'B(x_2, y_2)').angle((5, 1), 'A(x_1, y_1)', 'B(x_2, y_2)', 'θ', 34).see((-1, -.6), (6.4, 5))
a1, a2 = 72, 28; p = (2.4, 0); q = (-1.6, 0); K = meet((sin(a1 * D), -cos(a1 * D), -p[0] * sin(a1 * D)), (sin(a2 * D), -cos(a2 * D), -q[0] * sin(a2 * D)))
N('l5b', ax=0).seg((-2.6, 0), (6, 0), col='black', w=1).pt('P', p, d=300, show='', dot=0).pt('Q', q, d=230, show='', dot=0).seg(go(q, (cos(a2 * D), sin(a2 * D)), -.8), go(K, (cos(a2 * D), sin(a2 * D)), 1.5), col=0).seg(go(p, (cos(a1 * D), sin(a1 * D)), -.6), go(K, (cos(a1 * D), sin(a1 * D)), 1.4), col=1).angle((6, 0), 'P', K, 'θ_1', 22).angle((6, 0), 'Q', K, 'θ_2', 30).angle('Q', K, 'P', 'φ', 22).text(*go(K, (cos(a1 * D), sin(a1 * D)), 1.4), 'slope m_1', '#d62828', 0).text(*go(K, (cos(a2 * D), sin(a2 * D)), 1.5), 'slope m_2', '#1d4ed8', 270)
P = (2, 3); l = (1, -2, 0); x = meet(l, (3, -1, -3)); y = meet(l, (1, 3, -11))
N('l5c', ax=0).line(*l, name='given line').line(3, -1, -3, col=1).line(1, 3, -11, col=1).pt('P', P, d=90).angle((8, 4), x, P, 'α', 22).angle((0, 0), y, P, 'α', 26).see((-.2, 0), (6.4, 3.4), (2.3, 4))
N('l5d', box=(-3.2, -3, 3.2, 3), ax=1).line(1, -2, 0, col=0, name='x = 2y').line(1, -3, 0, col=0, name='x = 3y').line(s2 - 1, -1, 0, dash=1).line(1 + s2, 1, 0, dash=1).pt('O', O, d=250)

# 6 parallel, perpendicular
N('l6a', ax=0).line(1, -2, 0, col=0, name='slope m').line(1, -2, 4, col=0, name='slope m').line(2, 1, -7, col=1, name='slope -1/m').right((0, 0), meet((1, -2, 0), (2, 1, -7)), (2.6, 1.8)).right((0, 2), meet((1, -2, 4), (2, 1, -7)), (2.6, 1.8)).see((-1.4, -1), (6, 5.4))
A, C = (1, 2), (7, 4); B = (13 / 3, 16 / 3); d_ = (11 / 3, 2 / 3); M = (4, 3)
N('l6b', ax=0).pt('A', A, d=190).pt('B', B, d=100).pt('C', C, d=0).pt('D', d_, d=270).poly('A', 'B', 'C', 'D').seg('A', 'C', dash=1).seg('B', 'D', dash=1).pt('M', M, d=55).tick('A', 'M').tick('M', 'C').tick('B', 'M', 2).tick('M', 'D', 2)
A, B, C, d_ = (1, 1), (5, 2.4), (3.6, 6.4), (-.4, 5)
N('l6c', ax=0).pt('A', A, d=230).pt('B', B, d=0).pt('C', C, d=70).pt('D', d_, d=130).poly('A', 'B', 'C', 'D').seg('A', (5, 1), 'B', dash=1).seg('A', (1, 5), 'D', dash=1).text(3, 1, 'p', d=270).text(5, 1.7, 'q', d=0).text(1, 3, 'p', d=0).text(.3, 5, 'q', d=90).right('B', 'A', 'D').right(A, (5, 1), B).right(A, (1, 5), d_)
N('l6d').pt('(a, 0)', 1, 0, d=315).pt('(0, a)', 0, 1, d=40).pt('(−a, 0)', -1, 0, d=225).pt('(0, −a)', 0, -1, d=320).poly('(a, 0)', '(0, a)', '(−a, 0)', '(0, −a)', fill=1).see((1.4, 1.35), (-1.4, -1.35))
F['l6d'].items.sort(key=lambda z: z[0] != 'l')

# 7 forms
N('l7a').line(3, 4, -12, col=0).pt('A(a, 0)', 4, 0, d=240).pt('B(0, b)', 0, 3, d=200).pt('O', O, d=225).see((5.2, 0), (0, 4))
n = foot(O, 4, 5, -20)
N('l7b').line(4, 5, -20, col=0).pt('A', 5, 0, d=240).pt('B', 0, 4, d=200).pt('O', O, d=225).pt('N', n, d=45).seg('O', 'N').mark('O', 'N', 'p', d=140).right('O', 'N', 'A').angle('A', 'O', 'N', 'α', 28).see((6.2, 0), (0, 5))
P = (1, 1); Q = go(P, (4, 3), .95)
N('l7c').line(3, -4, 1, col=0).pt('P(x_1, y_1)', P, d=110).pt('(x, y)', Q, d=110).seg('P(x_1, y_1)', (Q[0], P[1]), '(x, y)', dash=1).right('P(x_1, y_1)', (Q[0], P[1]), '(x, y)').mark('P(x_1, y_1)', '(x, y)', 'r', d=130).text((P[0] + Q[0]) / 2, P[1], 'r cos θ', d=270).text(Q[0], (P[1] + Q[1]) / 2, 'r sin θ', d=0).angle((9, 1), 'P(x_1, y_1)', '(x, y)', 'θ', 34).see((-.8, -.5), (6.6, 4.8))

# 9 distance
l = (1, -2.4, 1); P = (2, 4.2); n = foot(P, *l)
N('l9a', ax=0).line(*l, col=0, name='ax + by + c = 0').pt('P(x_1, y_1)', P, d=90).pt('N', n, d=290).seg('P(x_1, y_1)', 'N').mark('P(x_1, y_1)', 'N', 'd', d=0).seg('P(x_1, y_1)', (0, 1 / 2.4), dash=1).seg('P(x_1, y_1)', (5.4, 6.4 / 2.4), dash=1).right('P(x_1, y_1)', 'N', (0, 1 / 2.4)).see((-1, 0), (6.4, 1))
P = (4, 2.6); m = (.22, -1, 2.6 - .88); n = foot(O, *m)
N('l9b', ax=0).pt('O', O, d=220).pt('P', P, d=60).seg('O', 'P', dash=1).line(*m, col=0).pt('N', n, d=110).seg('O', 'N').right('O', 'N', 'P').line(4, 2.6, -(16 + 6.76), col=1, name='farthest').right('O', 'P', (4 - 2.6, 2.6 + 4)).see((-.8, 0), (6, 4))
N('l9c', ax=0).fill((-2.6, -1.7), (6.6, 2.9), (6.6, -2.6), (-2.6, -2.6)).line(1, -2, -.8, col=0, name='L = 0').pt('P', .6, 2.6, d=90).pt('Q', 4, -.6, d=0).text(1.6, 2.6, 'L > 0', d=0).text(2.4, -1.1, 'L < 0', d=180)
F['l9c'].box = (-2, -2, 6, 4)
N('l9d', ax=0).pt('(2, 4)', 2, 4, d=90).pt('(−1, 1)', -1, 1, d=230).pt('(5, 1)', 5, 1, d=310).poly('(2, 4)', '(−1, 1)', '(5, 1)', fill=1).line(0, 1, -2, col=1, name='y = 2').pt('Q', 0, 2, d=130).pt('R', 4, 2, d=50).see((-2, 1), (6, 1))

# 10 foot, image
l = (1, -2.6, 1.5); P = (2, 4); n = foot(P, *l); q = (2 * n[0] - 2, 2 * n[1] - 4)
N('l10a', ax=0).line(*l, col=0, name='ax + by + c = 0').pt('P(x_1, y_1)', P, d=60).pt("P'", q, d=300).pt('N(h, k)', n, d=330).seg('P(x_1, y_1)', "P'").tick('P(x_1, y_1)', 'N(h, k)').tick('N(h, k)', "P'").right('P(x_1, y_1)', 'N(h, k)', (6, 7.5 / 2.6)).see((-1.2, 0), (6.4, 2))
N('l10b', ax=0).seg((-.2, 0), (8, 0), col='black', w=2).pt('P(1, 4)', 1, 4, d=130).pt('Q(7, 2)', 7, 2, d=60).pt("P'(1, −4)", 1, -4, d=230).pt('A(5, 0)', 5, 0, d=300).seg('P(1, 4)', 'A(5, 0)', 'Q(7, 2)').seg("P'(1, −4)", 'A(5, 0)', dash=1).seg('P(1, 4)', "P'(1, −4)", dash=1).tick('P(1, 4)', (1, 0)).tick((1, 0), "P'(1, −4)").right('P(1, 4)', (1, 0), 'A(5, 0)').seg('A(5, 0)', (5, 2.6), dash=1).angle('P(1, 4)', 'A(5, 0)', (5, 2.6), '', 26).angle((5, 2.6), 'A(5, 0)', 'Q(7, 2)', '', 26).text(8, 0, 'mirror', d=200)
N('l10c', ax=0).seg((-.2, 0), (8, 0), col='black', w=2).pt('P', 1, 3, d=130).pt('Q', 7, 2.2, d=60).pt("P'", 1, -3, d=230).pt('A', 2.6, 0, d=285).seg('P', 'A', 'Q', col=0).seg("P'", 'A', col=0, w=1.2).seg("P'", 'Q', col=1).pt('T', cut((1, -3), (7, 2.2), 3, 2.2), d=310, show='').seg('P', "P'", dash=1).tick('P', (1, 0)).tick((1, 0), "P'")
N('l10d').fill(O, (4, 0), (0, 6)).pt('O', O, d=225).pt('A', 4, 0, d=240).pt('B', 0, 6, d=200).pt('F(h, k)', 2, 3, d=30).seg('A', 'B').seg((2.6, 0), (0, 13), dash=1).seg((8, 0), (0, 4), dash=1).tick('A', 'F(h, k)').tick('F(h, k)', 'B').see((9, 0))
F['l10d'].box = (-.8, -.8, 9, 7.5)

# 13 concurrent lines, bisectors
g = N('l13a', ax=0).line(1, 1, -3, col=0, name='L_1 = 0').line(2, -1, -3, col=1, name='L_2 = 0').pt('P', 2, 1, d=0)
for k in (.25, 1.6, -3): g.line(1 + 2 * k, 1 - k, -3 - 3 * k, dash=1)
g.see((-.6, -1.4), (4.8, 3.4))
u, v = 8, 62; w = (u + v) / 2; g = N('l13b', ax=0, box=(-3.2, -2.6, 5, 4))
for a, c in ((u, 0), (v, 0)): g.line(sin(a * D), -cos(a * D), 0, col=c)
P = on(O, 3.6, w); p1, p2 = foot(P, sin(u * D), -cos(u * D), 0), foot(P, sin(v * D), -cos(v * D), 0)
g.line(sin(w * D), -cos(w * D), 0, col=1, name='bisector').line(cos(w * D), sin(w * D), 0, col=1, name='bisector').pt('P', P, d=0).seg('P', p1, dash=1).seg('P', p2, dash=1).right('P', p1, O).right('P', p2, O).tick('P', p1).tick('P', p2).right(on(O, 1, w), O, on(O, 1, w + 90))
A, B, C = (3, -1), (0, 5), (-5, -5)
N('l13c', ax=0).pt('A', A, d=320).pt('B', B, d=60).pt('C', C, d=230).poly('A', 'B', 'C').line(1, 0, 0, dash=1, name='x = 0').line(1, -1, 0, dash=1, name='y = x').pt('A_1(−3, −1)', -3, -1, d=170).pt('A_2(−1, 3)', -1, 3, d=170).seg('A', 'A_1(−3, −1)', dash=1).seg('A', 'A_2(−1, 3)', dash=1).see((4, 5.6))
