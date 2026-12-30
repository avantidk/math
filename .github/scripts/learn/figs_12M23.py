"""Figures of the 3D Geometry lectures, computed with geo3.py (true shape in one plane, planes and boxes seen from the side). F: name -> figure."""
import geo3
from geo3 import *
F = {}; O = (0, 0); BLUE, RED, GREEN = PAL[:3]; pl = geo3._pl
def K(n): F[n] = geo3.F.pop(n); return F[n]
def N(n, w=400, h=260, **k): F[n] = G(**{'w': w, 'h': h, 'ax': 0, **k}); return F[n]
def sheet(g, x0=-1.2, x1=1.8, y0=-1, y1=1, z=0, f=1): return g.poly(pl(x0, y0, z), pl(x1, y0, z), pl(x1, y1, z), pl(x0, y1, z), fill=f, col='#94a3b8')
def at(p, q, t): return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)

# 1
g = space('l1a', w=360, h=300).P3('P', 3, 4, 5).axes((5, 6, 6.2)); g.drop('P'); g.P3('N', 3, 4, 0, d=300, show='(3, 4, 0)').vec('O', 'P', col=1); T = g.T3
g.mark(T(0, 0, 0), T(3, 0, 0), '3', d=180).mark(T(3, 0, 0), T(3, 4, 0), '4', d=270).mark(T(3, 4, 0), T(3, 4, 5), '5', d=0); K('l1a')
N('l1b', h=130).pt('P', 0, 0, d=90).pt('Q', 5, 0, d=90).pt('R', 3, 0, d=90).seg('P', 'Q', col=0, w=1.8).mark('P', 'R', 'm', d=270).mark('R', 'Q', 'n', d=270).see((0, .6), (0, -.6))
A, B = (3, 0), (5 * cos(1.0), 5 * sin(1.0)); C = at(A, B, 3 / 8)
N('l1c').pt('O', O, d=200).pt('A', A, d=320).pt('B', B, d=60).pt('C', C, d=20).poly('O', 'A', 'B', col=0).seg('O', 'C', col=1).angle('A', 'O', 'C', '', 34).angle('C', 'O', 'B', '', 28).mark('O', 'A', 'OA', d=270).mark('O', 'B', 'OB', d=150)
# 3
dc('l3a', (2, 3, 3), name='', n='P(l, m, n)', w=360, h=300); K('l3a')
cross('l3b', an='b_1', bn='b_2', cn='b_1 × b_2', O_='', w=360); K('l3b')
P, Q_ = (.6, 1.2), (3.4, 2.4)
N('l3c', h=200).line(0, 1, 0, col=0).see((0, 0), (4.2, 0)).pt('P', P, d=100).pt('Q', Q_, d=80).pt("P'", P[0], 0, d=270).pt("Q'", Q_[0], 0, d=270).vec('P', 'Q', col=1).seg('P', "P'", dash=1).seg('Q', "Q'", dash=1).right('P', "P'", "Q'").right('Q', "Q'", "P'").seg("P'", "Q'", col=2, w=3)
u, v = (cos(-.45), sin(-.45)), (cos(.45), sin(.45)); w = (u[0] + v[0], 0)
N('l3d', h=230).pt('O', O, d=235).seg((-.5 * u[0], -.5 * u[1]), (1.7 * u[0], 1.7 * u[1]), col=0).seg((-.5 * v[0], -.5 * v[1]), (1.7 * v[0], 1.7 * v[1]), col=2).vec('O', u, 'u', col=0, d=270).vec('O', v, 'v', col=2, d=90).seg(u, w, dash=1).seg(v, w, dash=1).vec('O', w, col=1).text(w[0], 0, 'u + v', RED, 0).vec(v, u, col=4).text(v[0] - .02, .1, 'u − v', PAL[4], 0).tick('O', u).tick('O', v)
# 4
A, b = (1.5, .9), (1.6, .55); n = lambda t: (A[0] + t * b[0], A[1] + t * b[1])
g = N('l4a', h=240).pt('O', 0, -.9, d=235).seg(n(-1.1), n(2.3), col=0, w=1.8).pt('A', A, d=110).vec('O', 'A', 'a', col='black', d=180).pt('R', n(1.6), d=100).vec('O', 'R', 'r', col=2, d=300).vec('A', n(.75), 'b', col=1, d=100).text(*n(2.3), 'L', BLUE, 90)
g = N('l4b', h=150).seg((-3.4, 0), (3.6, 0), col=0, w=1.8).pt('A', 0, 0, d=90).pt('P', -2.5, 0, d=90).pt('Q', 2.5, 0, d=90).vec('A', (.9, 0), 'b', col=1, d=270).mark('P', 'A', 'd', d=270).mark((1, 0), 'Q', 'd', d=270).see((0, .7), (0, -.6))
g = N('l4c', h=250); sheet(g, -1.2, 1.7); g.pt('P', *pl(0, 0), d=225).vec('P', pl(1.2, -.4), 'b_1', col=0, d=270).vec('P', pl(.4, .8), 'b_2', col=2, d=90).seg(pl(0, 0, -.7), pl(0, 0, 1.6), col=1).vec('P', pl(0, 0, 1.2), col=1).text(*pl(0, 0, 1.3), 'b_1 × b_2', RED, 0).right(pl(0, 0, 1), 'P', pl(1.2, -.4))
# 5
g = N('l5a', w=460, h=190); g.seg((0, 0), (2, .5), col=0, w=1.8).seg((0, .8), (2, 1.3), col=2, w=1.8).text(1, -.45, 'parallel', d=270)
g.seg((3, 0), (5, 1.2), col=0, w=1.8).seg((3, 1.2), (5, 0), col=2, w=1.8).pt('M', 4, .6, d=90).text(4, -.45, 'intersecting', d=270)
a, b, c, d_ = (6, .1), (8.2, .1), (6.3, .75), (7.9, 1.45); g.seg(a, b, col=0, w=1.8).seg(c, d_, col=2, w=1.8).seg((7.1, .1), (7.1, 1.1), dash=1).text(7.1, -.45, 'skew', d=270)
tv('l5b', (0, 0, 0), (1, 1, 1), c=0, L=''); K('l5b')
# 6
lines('l6a', (0, 0, 0), (1, 0, 0), (0, 0, 3), (1, 2, 0), c=0, D=0, w=400); K('l6a')
N('l6b', h=190).seg((-.6, 0), (4.4, 0), col=0, w=1.8).seg((-.6, 1.5), (4.4, 1.5), col=2, w=1.8).pt('A', 0, 0, d=250).pt('B', 2.2, 1.5, d=90).pt('M', 2.2, 0, d=270).seg('A', 'B', col='black').seg('B', 'M', col=1).right('B', 'M', 'A').mark('B', 'M', 'd', d=0).angle((1, 0), 'A', 'B', 'θ', 26).vec('A', (1.1, 0), 'b', col=0, d=270)
cuboid('l6c', 1, 1, 1, w=340, h=290); g = K('l6c'); g.seg('O', 'F', col=1, w=2).seg('A', 'C', col=2, w=2)
# 8
A, P, M = (0, 0), (2.6, 1.7), (2.6, 0)
N('l8a', h=210).seg((-.6, 0), (4, 0), col=0, w=1.8).text(4, 0, 'L', BLUE, 90).pt('A', A, d=250).pt('P', P, d=60).pt('M', M, d=270).seg('A', 'P', col='black').seg('P', 'M', col=1, w=1.8).right('P', 'M', 'A').angle((1, 0), 'A', 'P', 'θ', 28).mark('P', 'M', 'd', d=0).vec('A', (1.2, 0), 'b', col=0, d=270)
F['l8b'] = G(w=400, h=210, ax=0).seg((-.6, 0), (4, 0), col=0, w=1.8).text(4, 0, 'L', BLUE, 90).pt('P', 2.6, 1.7, d=60).pt('Q', 1, 0, d=270).pt('N', 2.6, 0, d=270).seg('P', 'Q', col=2, w=1.8).seg('P', 'N', dash=1).right('P', 'N', 'Q').seg((-.2, .55), (.9, .55 + 1.1 * 1.7 / 1.6), col='black').text(.9, .55 + 1.1 * 1.7 / 1.6, 'M', d=60)
# 9
N('l9a', h=250).seg((-1.6, 0), (2.6, 0), col=0, w=1.8).text(2.6, 0, 'L', BLUE, 90).pt('P', .5, 1.4, d=60).pt('M', .5, 0, d=315).pt('Q', .5, -1.4, d=300).pt('A', -1, 0, d=250).seg('P', 'M', col=1).seg('M', 'Q', col=1, dash=1).right('P', 'M', (2, 0)).tick('P', 'M').tick('M', 'Q').seg('A', 'P', dash=1)
N('l9b', h=210).seg((-1.2, 0), (3.2, 0), col=0, w=1.8).text(3.2, 0, 'L', BLUE, 90).pt('P', 0, 1.6, d=100).pt('M', 0, 0, d=270).pt('R', 2.3, 0, d=270).seg('P', 'M', col=1).seg('P', 'R', col='black').right('P', 'M', 'R')
# 10
u, v = (3, 0), (1, 1.6); w = (4, 1.6)
N('l10a', h=210).fill(O, u, v).pt('A', O, d=225).pt('B', u, d=300).pt('C', v, d=110).seg(u, w, dash=1).seg(v, w, dash=1).seg('B', 'C', col='black').vec('A', 'B', 'u', col=0, d=270).vec('A', 'C', 'v', col=1, d=150).angle(u, O, v, 'θ', 24)
N('l10b', h=210).seg((-.8, 0), (4.6, 0), col=0, w=1.8).pt('B', .3, 0, d=270).pt('C', 3.4, 0, d=270).pt('A', 1.5, 1.7, d=90).seg('B', 'A', 'C', col='black').seg('A', (1.5, 0), col=1).right('A', (1.5, 0), 'C').mark('A', (1.5, 0), 'h', d=0)
# 11
pn('l11a', 'n', 'A', B='R', w=360); K('l11a')
nc('l11b', (3, 0, 0), (1, 2, 0), O_='A', n=('u', 'v', 'n = u × v'), t='', w=360); K('l11b')
ip('l11c', 3, 4, 3, L=0, w=360, h=290); K('l11c')
# 12
g = N('l12a', h=250); sheet(g, -1.6, 1.6); g.pt('A', *pl(-1.1, .1), d=250).pt('M', *pl(.6, 0), d=315).pt('P', *pl(.6, 0, 1.4), d=45).seg('A', 'P', col='black').seg('P', 'M', col=1, w=1.8).right('P', 'M', 'A').vec('A', pl(-1.1, .1, .9), 'n', col=2, d=180)
planes('l12b', (0, 0, 1), 2, (0, 0, 1), 0, p1='P_1', p2='P_2', D=0, w=360); K('l12b').mark('A', 'B', 'd', d=0)
# 13
g = N('l13a', h=290); sheet(g, -1.4, 1.5); g.pt('P', *pl(0, 0, 1.2), d=60).pt('M', *pl(0, 0), d=200).pt('Q', *pl(0, 0, -1.2), d=315).seg('P', 'M', col=1).seg('M', 'Q', col=1, dash=1).right('P', 'M', pl(1, 0)).tick('P', 'M').tick('M', 'Q')
g = N('l13b', h=250); sheet(g, -1.6, 1.8); g.pt('A', *pl(-.9, 0, .7), d=120).pt('B', *pl(1.1, 0, 1.5), d=60).pt("A'", *pl(-.9, 0), d=250).pt("B'", *pl(1.1, 0), d=290).seg('A', 'B', col=0, w=1.8).seg("A'", "B'", col=2, w=2).seg('A', "A'", dash=1).seg('B', "B'", dash=1).right('A', "A'", "B'").right('B', "B'", "A'")
g = N('l13c', h=290); sheet(g, -1.5, 1.9); g.pt('R', *pl(-.9, 0), d=190).pt('A', *pl(.7, 0, 1.2), d=90).pt('M', *pl(.7, 0), d=310).pt("A'", *pl(.7, 0, -1.2), d=270)
for q, c, t, nm in (('A', 0, 1.35, 'L'), ('M', 2, 1.45, 'L_1'), ("A'", 1, 1.35, 'L_2')): e = at(g.P['R'], g.P[q], t); g.seg('R', e, col=c, w=1.8).text(*e, nm, PAL[c], 0)
g.seg('A', "A'", dash=1).right('A', 'M', 'R').tick('A', 'M').tick('M', "A'")
# 14
planes('l14a', (0, 0, 1), 0, (0, 1, .45), 0, w=360); K('l14a')
fam('l14b', p='P_1 + λP_2 = 0', w=380); K('l14b')
g = N('l14c', w=460, h=210)
for t in (20, 85, 150): a = t * pi / 180; g.seg((-1.3 * cos(a), -1.3 * sin(a)), (1.3 * cos(a), 1.3 * sin(a)), col={20: 0, 85: 1, 150: 2}[t], w=1.8)
g.pt('L', 0, 0, d=235); q = [(3.4, -.75), (5.4, -.75), (4.3, .85)]
for k in range(3): a, b = q[k], q[(k + 1) % 3]; g.seg(at(a, b, -.25), at(a, b, 1.25), col=k, w=1.8)
# 15
lpa('l15a', (3, 0, 2), (0, 0, 1), w=380); K('l15a')
g = N('l15b', h=250); sheet(g, -1.4, 2); g.pt('P', *pl(-.5, 0, 1.4), d=100).pt('M', *pl(-.5, 0), d=235).pt('Q', *pl(1.1, 0), d=300).seg('P', 'M', dash=1).seg('P', 'Q', col=0, w=1.8).seg('M', 'Q', dash=1).right('P', 'M', 'Q'); a = pl(.7, 0, 1.6); b = (a[0] + .8, a[1] - .7); g.seg(a, b, col=1, w=1.8).text(*at(a, b, .4), 'line', RED, 45)
# 16
g = space('l16a', w=360, h=290).P3('A', 3, 0, 0, c=0).P3('B', 0, 3.4, 0, c=0).P3('C', 0, 0, 3, c=0).axes(4.1); g.poly('A', 'B', 'C', fill=1, col=0); g.items.insert(0, g.items.pop()); g.mark('O', 'A', 'a', d=180).mark('O', 'B', 'b', d=270).mark('O', 'C', 'c', d=180); K('l16a')
g = space('l16b', w=360, h=290)
for n_, p in (('P', (3, 0, 0)), ('Q', (3, 3, 0)), ('R', (0, 3, 0)), ('T', (1.5, 1.5, 0)), ('S', (1.5, 1.5, 3))): g.P3(n_, *p, c=0, d={'P': 200, 'Q': 300, 'R': 60, 'T': 270, 'S': 90}[n_])
g.axes((4, 4, 3.6)).seg('P', 'Q', 'R', col=0).seg('O', 'P', dash=1).seg('O', 'R', dash=1).seg('O', 'Q', dash=1)
for z in 'PQR': g.seg('S', z, col=0)
g.seg('S', 'O', dash=1).seg('S', 'T', col=1); K('l16b')
r, p = 1, .55; k = sqrt(r * r - p * p)
N('l16c', h=270).circle(0, 0, 1, col=0).ellipse(0, -p, k, .2, col=2).pt('C', 0, 0, d=90).pt('M', 0, -p, d=225).pt('A', k, -p, d=0).seg('C', 'M', col=1).seg('C', 'A', col='black').seg('M', 'A', dash=1).right('C', 'M', 'A').mark('C', 'M', 'p', d=180).mark('C', 'A', 'r', d=60)
