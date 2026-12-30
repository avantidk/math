"""Figures of the Conic Sections lectures, drawn from exact coordinates with geo.py. F: name -> figure."""
from geo import *
F = {}; O = (0, 0); s2, s3 = sqrt(2), sqrt(3); D = pi / 180
def N(i, **k): F[i] = G(**{'w': 400, 'h': 300, **k}); return F[i]
def par(a, t): return (a * t * t, 2 * a * t)
def el(a, b, t): return (a * cos(t * D), b * sin(t * D))
def go(p, q, k): return (p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k)
def ln(p, m): return (m, -1, p[1] - m * p[0])   # line through p with slope m
RED, BLUE, GREEN = '#d62828', '#1d4ed8', '#15803d'

# 2 what is a conic, the parabola
def pol(e, l): return lambda t: (l * cos(t) / (1 - e * cos(t)), l * sin(t) / (1 - e * cos(t)))   # focus at the origin, directrix x = -l/e
g = N('l2a', ax=0, box=(-3.4, -3.4, 7, 3.4)); g.curve(pol(.5, 1), 0, 2 * pi, col=0).curve(pol(1, 2), .9, 2 * pi - .9, col=1)
g.curve(pol(2, 4), pi / 3 + .32, 2 * pi - pi / 3 - .32, col=2).line(1, 0, 2, col='black', name='directrix').pt('S', O, d=0).text(2.0, -.5, 'e = 1/2', BLUE, 0).text(2.1, 2.9, 'e = 1', RED, 0).text(-.7, 2.6, 'e = 2', GREEN, 180)
P = par(1, 1.5)
N('l2b').parx(0, 0, 1, 4, col=0).line(1, 0, 1, col='black', name='directrix').pt('S(a, 0)', 1, 0, d=300).pt('P', P, d=100).pt('M', -1, P[1], d=180).pt('A', O, d=235).seg('S(a, 0)', 'P', col=1).seg('P', 'M', col=1).right('P', 'M', (-1, 0)).tick('S(a, 0)', 'P').tick('P', 'M').seg((1, 2), (1, -2), dash=1).text(1, -2, 'latus rectum', d=330)
N('l2c').parx(2, 2, 2, 6.4, col=0).pt('V(2, 2)', 2, 2, d=200).pt('S(4, 2)', 4, 2, d=300).line(0, 1, -2, dash=1, name='axis y = 2').seg((4, 6), (4, -2), dash=1).pt('(4, 6)', 4, 6, d=130).pt('(4, −2)', 4, -2, d=235).see((-1.5, 0))
def turn(u, v): return (1 + (u - v) / s2, 1 + (u + v) / s2)   # along the axis u, across v
N('l2d').curve(lambda t: turn(t * t / (8 * s2), t), -7.5, 7.5, col=0).line(1, -1, 0, dash=1).line(1, 1, 2, col='black', name='directrix').line(1, 1, -2, dash=1).pt('V', 1, 1, d=0).pt('S', 3, 3, d=0).pt('Z', -1, -1, d=280).text(5, 5, 'axis', d=300).see((-3.4, 1.4), (1.4, -3.4)).right('S', 'Z', (-2, 0)).tick('Z', 'V').tick('V', 'S')

# 3 focal chord
P, Q = par(1, 1.7), par(1, -1 / 1.7)
def foc(i): return N(i).parx(0, 0, 1, 4, col=0).line(1, 0, 1, col='black', name='directrix').pt('S', 1, 0, d=290)
foc('l3a').pt('P', P, d=100).pt('Q', Q, d=270).pt('M', -1, P[1], d=180).pt('N', -1, Q[1], d=180).seg('P', 'Q', col=1).seg('P', 'M', dash=1).seg('Q', 'N', dash=1).tick('S', 'P').tick('P', 'M').tick('S', 'Q', 2).tick('Q', 'N', 2)
c = mid(P, Q)
foc('l3b').circle(*c, dist(P, Q) / 2, col=2).pt('P', P, d=90).pt('Q', Q, d=270).seg('P', 'Q', col=1).pt('C', c, d=330).pt('T', -1, c[1], d=180).seg('C', 'T', dash=1).right('C', 'T', (-1, 0))
c = mid(P, (1, 0))
N('l3c').parx(0, 0, 1, 4, col=0).circle(*c, dist(P, (1, 0)) / 2, col=2).pt('S', 1, 0, d=300).pt('P', P, d=60).seg('S', 'P', col=1).pt('C', c, d=0).pt('Y', 0, c[1], d=180).seg('C', 'Y', dash=1).see((-1, 0))

# 4 chords
g = N('l4a').parx(0, 0, 1, 7, col=0).pt('O', O, d=225).pt('(4a, 0)', 4, 0, d=310)
for t, n in ((1.5, 1), (2.8, 2)):
    p, q = par(1, t), par(1, -4 / t); g.seg(p, q, col=n).seg('O', p, dash=1).seg('O', q, dash=1).right(p, O, q).pt('P_%d' % n, p, d=100).pt('Q_%d' % n, q, d=270)
g = N('l4b').parx(0, 0, 1, 8.8, col=0)
for r in (1.2, 2.2, 3.2): a, b = par(1, 1 + r), par(1, 1 - r); g.seg(a, b, col=1).pt('m%s' % r, mid(a, b), show='').tick(a, mid(a, b)).tick(mid(a, b), b)
g.seg((1, 2), (17, 2), dash=1).text(17, 2, 'diameter', d=0).see((21, 0))
r = 8 * s3; g = N('l4c').parx(0, 0, 1, 8.5, col=0).pt('O', O, d=200).pt('A', 12, 4 * s3, d=100).pt('B', 12, -4 * s3, d=260); g.poly('O', 'A', 'B', fill=1, col=1).angle((12, 0), 'O', 'A', '30°', 40).tick('O', 'A').tick('O', 'B').tick('A', 'B')

# 5 tangents
P, Q = par(1, 1.7), par(1, -1 / 1.7); T = (-1, 1.7 - 1 / 1.7)
foc('l5a').pt('P', P, d=100).pt('Q', Q, d=270).seg('P', 'Q', col=1).pt('T', T, d=180).seg('T', go(T, P, 1.2), col=2).seg('T', go(T, Q, 1.7), col=2).right('P', 'T', 'Q')
A, B = par(1, 2), par(1, -1); P = (-2, 1)
N('l5b').parx(0, 0, 1, 5, col=0).pt('P(h, k)', P, d=120).pt('A', A, d=100).pt('B', B, d=260).seg('P(h, k)', go(P, A, 1.15), col=2).seg('P(h, k)', go(P, B, 1.3), col=2).seg('A', 'B', col=1).mark('A', 'B', 'T = 0', d=0, col=RED)
P = par(1, 1.4); T = (-P[0], 0)
N('l5c').parx(0, 0, 1, 3.6, col=0).pt('T', T, d=250).pt('P', P, d=100).pt('S', 1, 0, d=300).pt('Y', 0, 1.4, d=130).seg('T', go(T, P, 1.2), col=2).seg('S', 'P', col=1).seg('S', 'Y', dash=1).right('S', 'Y', 'P').tick('T', 'S').tick('S', 'P').pt('M', -1, P[1], d=180).seg('M', 'P', dash=1).line(1, 0, 1, dash=1)
g = N('l5d', ax=0).parx(0, 0, 1, 3.8, col=0).pt('S', 1, 0, d=300).line(0, 1, 0, dash=1, name='axis')
for t in (1.65, 1.1, .5, -.8, -1.4): g.vec((5, 2 * t), (par(1, t)[0] + 1.2 if t * t < 2 else 3.9, 2 * t), col=1).seg((5, 2 * t), par(1, t), 'S', col=1, w=1.2)

# 6 normals
P = par(1, 1.4); T = (-P[0], 0); Gg = (2 + P[0], 0)
N('l6a').parx(0, 0, 1, 3.4, col=0).pt('T', T, d=250).pt('P', P, d=100).pt('S', 1, 0, d=270).pt('G', Gg, d=290).pt('N', P[0], 0, d=270).seg('T', go(T, P, 1.2), col=2).seg('P', go(P, Gg, 1.2), col=1).seg('S', 'P').seg('P', 'N', dash=1).tick('T', 'S').tick('S', 'P').tick('S', 'G').right('T', 'P', 'G').right('P', 'N', 'G').mark('N', 'G', '2a', d=90)
P, Q = par(1, 1.2), par(1, -1.2 - 2 / 1.2)
N('l6b').parx(0, 0, 1, 6.4, col=0).pt('P(t_1)', P, d=110).pt('Q(t_2)', Q, d=250).seg('P(t_1)', 'Q(t_2)', col=1).seg(go(P, (-P[0], 0), .8), go(P, (-P[0], 0), -.9), col=2).right(go(P, (-P[0], 0), -.9), 'P(t_1)', 'Q(t_2)')
g = N('l6c').parx(0, 0, 1, 5, col=0).pt('A', 5, 1, d=0)   # m^3 - 3m + 1 = 0
for n, w in enumerate((40, 160, 280)): m = 2 * cos(w * D); g.pt('P_%d' % (n + 1), m * m, -2 * m, d=(250, 100, 160)[n]).seg('A', 'P_%d' % (n + 1), col=1); m and g.right('A', 'P_%d' % (n + 1), (m * m + m, -2 * m - 1) if n < 2 else (m * m - m, -2 * m + 1))

# 7 ellipse
def ell(i, a, b, **k):
    c = sqrt(a * a - b * b); g = N(i, **k).ellipse(0, 0, a, b, col=0); return g.pt('S', c, 0, d=300).pt("S'", -c, 0, d=240)
ell('l7a', 5, 3.6, w=460).pt('A', 5, 0, d=320).pt("A'", -5, 0, d=220).pt('B', 0, 3.6, d=130).pt("B'", 0, -3.6, d=230).line(1, 0, -25 / sqrt(12.04), col='black', name='x = a/e').line(1, 0, 25 / sqrt(12.04), col='black').seg('B', 'S', dash=1).mark('B', 'S', 'a', d=30).seg((sqrt(12.04), 2.592), (sqrt(12.04), -2.592), dash=1).see((8.6, 0), (-8.2, 0), (0, 4.6), (0, -4.6))
g = N('l7b', ax=0)
for n, e in enumerate((.3, .7, .95)): b = 4 * sqrt(1 - e * e); g.ellipse(0, 0, 4, b, col=n).text(0, b, 'e = %s' % e, [BLUE, RED, GREEN][n], 270)
N('l7c').ellipse(0, 0, 3, 4, col=0).pt('S(0, √7)', 0, sqrt(7), d=0).pt("S'(0, −√7)", 0, -sqrt(7), d=0).pt('(3, 0)', 3, 0, d=320).pt('(0, 4)', 0, 4, d=50).see((-4, 0), (4.6, 0))

# 8 focal distances
P = el(5, 3.6, 55)
ell('l8a', 5, 3.6).pt('P', P, d=60).seg('S', 'P', "S'", col=1).mark('S', 'P', 'a − ex', d=0).mark("S'", 'P', 'a + ex', d=130)
P = el(5, 3, 52); Q = (P[0], 5 * sin(52 * D))
N('l8b').ellipse(0, 0, 5, 3, col=0).circle(0, 0, 5, col=1).pt('O', O, d=225).pt('Q', Q, d=50).pt('P', P, d=0).pt('N', P[0], 0, d=290).seg('O', 'Q').seg('Q', 'N', dash=1).seg('O', 'P', dash=1).angle((5, 0), 'O', 'Q', 'θ', 24).right('P', 'N', (5, 0))
P = el(5, 3, 65)
ell('l8c', 5, 3).pt('P', P, d=70).poly('P', 'S', "S'", fill=1, col=1).angle('S', 'P', "S'", 'φ', 20)

# 9 chords
a, b = 5, 3.2; th = 40; P, Q = el(a, b, th), el(a, b, th + 90); g = N('l9a', ax=0).ellipse(0, 0, a, b, col=0)
for k in (.45, .75): r = sqrt(1 - k * k); u = (P[0] * k + Q[0] * r, P[1] * k + Q[1] * r); v = (P[0] * k - Q[0] * r, P[1] * k - Q[1] * r); g.seg(u, v, col=1).tick(u, mid(u, v)).tick(mid(u, v), v)
g.pt('P', P, d=30).pt('D', Q, d=130).pt('C', O, d=250).seg('P', (-P[0], -P[1])).seg('D', (-Q[0], -Q[1]))
g = N('l9b').ellipse(0, 0, 5, 3, col=0).circle(0, 0, 15 / sqrt(34), col=2)
def ray(w): r = 1 / sqrt(cos(w * D) ** 2 / 25 + sin(w * D) ** 2 / 9); return (r * cos(w * D), r * sin(w * D))
for w, n in ((25, 1), (155, 3)): g.seg(ray(w), ray(w + 90), col=n).seg(ray(w), O, ray(w + 90), dash=1).right(ray(w), O, ray(w + 90))
g.pt('P', ray(25), d=30).pt('Q', ray(115), d=110).pt('O', O, d=330)

# 10 ellipse tangents
a, b = 4, 2.6; R = sqrt(a * a + b * b); P = (R * cos(48 * D), R * sin(48 * D)); q = [(-2 * P[0] * P[1]), P[0] ** 2 - a * a, P[1] ** 2 - b * b]; d_ = sqrt(q[0] ** 2 - 4 * q[1] * q[2]); m1, m2 = (-q[0] + d_) / 2 / q[1], (-q[0] - d_) / 2 / q[1]
def con(m, p, a=a, b=b): c = p[1] - m * p[0]; return (-a * a * m / c, b * b / c)
N('l10a').ellipse(0, 0, a, b, col=0).circle(0, 0, R, col=2).pt('P', P, d=50).pt('A', con(m1, P), d=200).pt('B', con(m2, P), d=250).seg('P', go(P, con(m1, P), 1.3), col=1).seg('P', go(P, con(m2, P), 1.3), col=1).right('A', 'P', 'B')
a, b = 5, 3.4; P = el(a, b, 50); e2 = 1 - b * b / a / a; Gg = (e2 * P[0], 0); mt = -b * b * P[0] / a / a / P[1]
ell('l10b', a, b).pt('P', P, d=60).seg('S', 'P', col=1).seg("S'", 'P', col=1).pt('G', Gg, d=250).seg('P', 'G', col=3).seg((P[0] - 2.6, P[1] - 2.6 * mt), (P[0] + 2.6, P[1] + 2.6 * mt), col=2).angle("S'", 'P', 'G', '', 24).angle('G', 'P', 'S', '', 24).right('G', 'P', (P[0] + 2.6, P[1] + 2.6 * mt)).text(P[0] + 2.6, P[1] + 2.6 * mt, 'tangent', GREEN, 0)
c = sqrt(a * a - b * b); l = ln(P, mt); Y, Z = foot((c, 0), *l), foot((-c, 0), *l)
ell('l10c', a, b).circle(0, 0, a, col=2).line(*l, col=1).pt('Y', Y, d=30).pt("Y'", Z, d=100).seg('S', 'Y', dash=1).seg("S'", "Y'", dash=1).right('S', 'Y', "Y'").right("S'", "Y'", 'Y').see((-6.5, 0), (6.5, 0))

# 11 hyperbola
a, b = 2, 1.6; c = sqrt(a * a + b * b)
N('l11a', w=460).hyp(0, 0, a, b, 1.55, col=0).pt('A', a, 0, d=310).pt("A'", -a, 0, d=230).pt('S', c, 0, d=310).pt("S'", -c, 0, d=230).line(1, 0, -a * a / c, col='black', name='x = a/e').line(1, 0, a * a / c, col='black').seg((c, b * b / a), (c, -b * b / a), dash=1).pt('B', 0, b, d=180).pt("B'", 0, -b, d=180)
def rect(g, a, b, k=2.2): return g.poly((a, b), (-a, b), (-a, -b), (a, -b), col=GREY).seg((-a * k, -b * k), (a * k, b * k), dash=1).seg((-a * k, b * k), (a * k, -b * k), dash=1)
a, b = 2, 1.5; g = N('l11b').hyp(0, 0, a, b, 1.35, col=0).hyp(0, 0, b, a, 1.35, col=1, up=1); rect(g, a, b).pt('S', 2.5, 0, d=290).pt("S'", -2.5, 0, d=250).pt('T', 0, 2.5, d=0, show='F').pt("T'", 0, -2.5, d=0, show="F'")
g = N('l11c', ax=0, box=(-4.4, -3.4, 4.4, 3.4))
for n, e in enumerate((1.1, s2, 2.2)): b = sqrt(e * e - 1); g.hyp(0, 0, 1, b, 3.2, col=n, ext=0).text(*((3.6, 1.45), (3.3, 2.7), (1.3, 3))[n], ('e = 1.1', 'e = √2', 'e = 2.2')[n], (BLUE, RED, GREEN)[n], (270, 300, 150)[n])

# 12 hyperbola chords
a, b = 2, 1.6; c = sqrt(a * a + b * b); P = (a * math.cosh(1.05), b * math.sinh(1.05))
N('l12a').hyp(0, 0, a, b, 1.5, col=0).pt('S', c, 0, d=290).pt("S'", -c, 0, d=240).pt('P', P, d=130).seg('S', 'P', "S'", col=1).mark('S', 'P', 'ex − a', d=0).mark("S'", 'P', 'ex + a', d=120)
def hp(m, k, a=a, b=b): A_ = b * b - a * a * m * m; B_ = -2 * a * a * m * k; C_ = -a * a * (k * k + b * b); d = sqrt(B_ * B_ - 4 * A_ * C_); return [(x, m * x + k) for x in ((-B_ - d) / 2 / A_, (-B_ + d) / 2 / A_)]
u, v = hp(.35, .5), hp(1.5, -4.2); g = N('l12b').hyp(0, 0, a, b, 1.75, col=0); rect(g, a, b, 2.2).seg(*u, col=2).seg(*v, col=1)
for p in u + v: g.pt('z%.2f' % p[0], p, show='')
a, b = 1.6, 1.6; x = 1 / sqrt(1 / a / a - 1 / 3 / b / b); N('l12c').hyp(0, 0, a, b, 1.4, col=0).pt('O', O, d=225).pt('P', x, x / s3, d=100).pt('Q', x, -x / s3, d=260).poly('O', 'P', 'Q', fill=1, col=1).angle((3, 0), 'O', 'P', '30°', 34)

# 13 asymptotes
a, b = 2, 1.5; g = N('l13a').hyp(0, 0, a, b, 1.6, col=0); rect(g, a, b, 2.5).pt('A', a, 0, d=300).pt('B', 0, b, d=60).text(a * 2.5, b * 2.5, 'y = bx/a', d=90)
u = .62; A, B = (a / u, b / u), (a * u, -b * u); g = N('l13b').fill(O, A, B).hyp(0, 0, a, b, 1.5, col=0).seg((-a * 2, -b * 2), (a * 2.2, b * 2.2), dash=1).seg((-a * 2, b * 2), (a * 2.2, -b * 2.2), dash=1).pt('O', O, d=180).pt('A', A, d=120).pt('B', B, d=250).seg('A', 'B', col=1).pt('P', mid(A, B), d=0).tick('A', 'P').tick('P', 'B')
g = N('l13c').fill(O, (3.2, 0), (0, 5)); k = 4
for z in (1, -1): g.curve(lambda t, z=z: (z * t, z * k / t), .62, 6.4, col=0)
g.pt('P', 1.6, 2.5, d=45).pt('A', 3.2, 0, d=270).pt('B', 0, 5, d=180).seg('A', 'B', col=1).tick('A', 'P').tick('P', 'B').pt('O', O, d=225)

# 15 common tangents
N('l15a').parx(0, 0, 1, 4, col=0).pary(0, 0, 1, 4, col=1).line(1, 1, 1, col=2, name='x + y + 1 = 0').pt('(1, −2)', 1, -2, d=0).pt('(−2, 1)', -2, 1, d=250).see((0, -4.2), (4.6, 0))
N('l15b').parx(0, 0, 1, 3.4, col=0).circle(0, 0, 1 / s2, col=1).pt('(−1, 0)', -1, 0, d=180).seg('(−1, 0)', (2.4, 3.4), col=2).seg('(−1, 0)', (2.4, -3.4), col=2).pt('(1, 2)', 1, 2, d=110).pt('(1, −2)', 1, -2, d=250).pt('Q', -.5, .5, d=120, show='').pt('R', -.5, -.5, d=240, show='').see((-2, 0))
g = N('l15c').ellipse(0, 0, 5, 2, col=0).circle(0, 0, 4, col=1); m = 2 / s3; k = 4 * sqrt(7 / 3)
for z in (1, -1):
    for w in (1, -1): p, q = (-25 * m * z / (w * k), 4 / (w * k)), (-16 * m * z / (w * k), 16 / (w * k)); g.seg(go(q, p, 1.3), go(p, q, 1.5), col=2)

# 16 two conics
P = (8 / 3, sqrt(35) / 3); m = 5 * P[0] / 4 / P[1]
N('l16a').ellipse(0, 0, 4, sqrt(7), col=0).hyp(0, 0, 2, sqrt(5), 1.25, col=1).pt('S', 3, 0, d=300).pt("S'", -3, 0, d=240).pt('P', P, d=0).seg((P[0] - .75, P[1] - .75 * m), (P[0] + .75, P[1] + .75 * m), col='black').seg((P[0] - 1.7, P[1] + 1.7 / m), (P[0] + 1.7, P[1] - 1.7 / m), col='black').right((P[0] + .75, P[1] + .75 * m), 'P', (P[0] + 1.7, P[1] - 1.7 / m)).seg('S', 'P', "S'", dash=1)
N('l16b').ellipse(0, 0, 5, 4, col=0).parx(0, 0, 3, 5.6, col=1).pt('S(3, 0)', 3, 0, d=320).pt('A', 1.25, sqrt(15), d=60).pt('B', 1.25, -sqrt(15), d=300).seg('A', 'B', col=2)
N('l16c').parx(0, 0, 1, 4.6, col=0).pary(0, 0, 1, 4.6, col=1).pt('(4, 4)', 4, 4, d=0).pt('O', O, d=225).seg('O', '(4, 4)', dash=1).seg((2, 3), (5.6, 4.8), col=2).seg((3, 2), (4.6, 5.2), col=2)

# 17 areas, max and min
P = (4, 4); A = (3, 6)
N('l17a').parx(0, 0, 1, 5.4, col=0).pt('A', A, d=90).pt('P', P, d=0).seg('A', 'P', col=1).seg((0, 2), (7, 5.5), col=2).right('A', 'P', (7, 5.5)).circle(3, 6, sqrt(5), dash=1).text(0, 2, 'tangent', GREEN, 180).see((-1, 0))
N('l17b').parx(0, 0, 1, 4, col=0).seg((-3, 1), (2.4, 6.4), col='black').seg((-2, -1), (4, 5), col=2).pt('P', 1, 2, d=300).pt('N', -.5, 3.5, d=130).seg('P', 'N', col=1).right('P', 'N', (2.4, 6.4)).right('N', 'P', (4, 5)).text(2.4, 6.4, 'L', d=0).text(4, 5, 'tangent', GREEN, 0)
x, y = 5 / s2, 3.2 / s2
N('l17c').ellipse(0, 0, 5, 3.2, col=0).poly((x, y), (-x, y), (-x, -y), (x, -y), fill=1, col=1).pt('(a cos θ, b sin θ)', x, y, d=30)

# 18 locus
g = N('l18a').parx(0, 0, 2, 7, col=0).parx(2, 0, 1, 3.8, col=1).pt('S', 2, 0, d=230)
for n, t in enumerate((1.6, -1.3)): p, q = par(2, t), par(2, -1 / t); g.seg(p, q, col=2, w=1.2).pt('m%d' % n, mid(p, q), show='').tick(p, mid(p, q), n + 1).tick(mid(p, q), q, n + 1)
th = 50; A, B = (10 * cos(th * D), 0), (0, 10 * sin(th * D)); P = go(A, B, .4)
g = N('l18b').arc(0, 0, 1, 0, 0, dash=1).curve(lambda t: (6 * cos(t), 4 * sin(t)), 0, pi / 2, col=0).pt('A', A, d=300).pt('B', B, d=180).pt('P', P, d=40).seg('A', 'B', col=1).mark('A', 'P', '4', d=40).mark('P', 'B', '6', d=40).angle('B', 'A', O, 'θ', 22).pt('O', O, d=225).seg((9.4, 0), (0, sqrt(100 - 88.36)), dash=1).seg((2.5, 0), (0, sqrt(93.75)), dash=1)
h = 2.4; k = sqrt(10 * h - 5); P = (h, k)
N('l18c').parx(.5, 0, 2.5, 6.2, col=0).circle(3, 0, 2, col='black').circle(h, k, h, col=1).pt('C(3, 0)', 3, 0, d=300).pt('P', P, d=90).seg('P', 'C(3, 0)', dash=1).line(1, 0, 2, dash=1, name='x = −2').pt('M', -2, k, d=180).seg('P', 'M', dash=1).tick('P', 'M').tick('P', 'C(3, 0)')
