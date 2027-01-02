"""Figures of the Vector Algebra lectures (/learn/ncert and /learn/isc), from exact coordinates with geo.py / geo3.py. F: name -> figure."""
import geo3
from geo3 import *
F = {}; O = (0, 0); BLUE, RED, GREEN, BROWN, VIOLET = PAL
def K(n): F[n] = geo3.F.pop(n); return F[n]
def N(n, w=380, h=230, **k): F[n] = G(**{'w': w, 'h': h, 'ax': 0, **k}); return F[n]
def at(p, q, t): return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
def box3(n, P, **k):
    g = space(n, w=360, h=300).P3('P', *P, **k).axes(tuple(x + 1.6 for x in P)); g.drop('P'); return g
# 1
N('l1a', h=170).vec((0, 0), (1.6, 1), 'a', col=0).vec((2.6, 1), (1, 0), 'b', col=1).vec((2.6, 0), (4.2, 1), 'c', col=2).vec((4.3, 0), (5.1, .5), 'd', col=3)
g = box3('l1b', (3, 4, 5)); g.P3('N', 3, 4, 0, d=300, c=0).vec('O', 'P', 'r', col=1); T = g.T3; g.seg('O', 'N', dash=1).mark(T(0, 0, 0), T(3, 0, 0), 'x', d=180).mark(T(3, 0, 0), T(3, 4, 0), 'y', d=270).mark(T(3, 4, 0), T(3, 4, 5), 'z', d=0); K('l1b')
dc('l1c', (2, 3, 3), name='r', n='P', w=360, h=300); K('l1c')
# 2
A, B, C = (0, 0), (2.4, -.3), (3.3, 1.6)
N('l2a').pt('A', A, d=200).pt('B', B, d=300).pt('C', C, d=45).vec('A', 'B', 'a', col=0, d=270).vec('B', 'C', 'b', col=2, d=340).vec('A', 'C', 'a + b', col=1, d=130)
a, b = (2.6, 0), (.9, 1.6); s = (3.5, 1.6)
N('l2b').pt('O', O, d=210).vec('O', a, 'a', col=0, d=270).vec('O', b, 'b', col=2, d=150).seg(a, s, dash=1).seg(b, s, dash=1).vec('O', s, col=1).text(*at(O, s, .78), 'a + b', col=RED, d=330).vec(b, a, col=4).text(*at(b, a, .24), 'a − b', col=VIOLET, d=45)
N('l2c').pt('O', O, d=210).pt('A', a, d=300).pt('B', b, d=130).pt('C', s, d=45).vec('O', 'A', 'a', col=0, d=270).vec('A', 'C', 'b', col=2, d=340).vec('O', 'B', 'b', col=2, d=150).vec('B', 'C', 'a', col=0, d=90).vec('O', 'C', 'a + b', col=1, d=120)
N('l2d', h=170).vec((0, 0), (1.5, .5), 'a', col=0).vec((1.7, 0), (4.7, 1), 'b', col=2).vec((6.2, .5), (4.7, 0), 'c', col=1)
N('l2e').pt('O', O, d=210).pt('P', (.7, 1.7), d=130).pt('Q', (3.4, .8), d=20).vec('O', 'P', col=0).vec('O', 'Q', col=2).vec('P', 'Q', 'PQ', col=1, d=60)
# 3
P, Q_, R = (0, 1.6), (4, 1.2), None; R = at(P, Q_, .6); o = (1.2, -.6)
N('l3a').pt('O', o, d=250).pt('P', P, d=150).pt('Q', Q_, d=30).pt('R', R, d=80).seg('P', 'Q', col='black').vec('O', 'P', 'a', col=0, d=200).vec('O', 'Q', 'b', col=2, d=300).vec('O', 'R', 'r', col=1, d=0).text(*at(P, R, .5), 'm', d=90).text(*at(R, Q_, .5), 'n', d=90)
P, Q_, R = (0, 1.5), (2.4, 1.1), (3.6, .9)
N('l3b').pt('O', (1, -.6), d=250).pt('P', P, d=150).pt('Q', Q_, d=80).pt('R', R, d=30).seg('P', 'Q', col='black').seg('Q', 'R', dash=1).vec('O', 'P', 'a', col=0, d=200).vec('O', 'Q', 'b', col=2, d=170).vec('O', 'R', 'r', col=1, d=300)
A, B, C = (1.3, 2.3), (0, 0), (3.6, 0); D, E_, H = mid(B, C), mid(C, A), mid(A, B); G0 = ((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3)
N('l3c', h=250).pt('A', A, d=90).pt('B', B, d=210).pt('C', C, d=330).pt('D', D, d=270).pt('G', G0, d=60).poly('A', 'B', 'C', col=0).seg('A', 'D', col=1).seg('B', E_, dash=1).seg('C', H, dash=1).tick('B', 'D').tick('D', 'C').text(*at(A, G0, .55), '2', col=RED, d=180).text(*at(G0, D, .5), '1', col=RED, d=180)
# 4
a, b = (3.4, 0), (1.3, 1.8)
N('l4a').pt('O', O, d=210).vec('O', a, 'a', col=0, d=270).vec('O', b, 'b', col=2, d=150).vec(b, a, 'a − b', col=1, d=45).angle(a, 'O', b, 'θ', 30)
a, b = (2.3, 1.7), (4.2, 0)
N('l4b').pt('O', O, d=180).vec('O', b, 'b', col=0, d=270).vec('O', a, 'a', col=1, d=130).pt('N', (a[0], 0), d=300).seg(a, 'N', dash=1).right(a, 'N', 'O').angle(b, 'O', a, 'θ', 30).vec((0, -.35), (a[0], -.35), 'projection', col=2, d=270)
a, b = (2.6, 0), (.9, 1.6); s = (3.5, 1.6)
N('l4c').pt('O', O, d=210).vec('O', a, 'a', col=0, d=270).vec('O', b, 'b', col=2, d=150).seg(a, s, dash=1).seg(b, s, dash=1).vec('O', s, col=1).text(*at(O, s, .8), '|a + b|', col=RED, d=330).vec(b, a, col=4).text(*at(b, a, .2), '|a − b|', col=VIOLET, d=45)
A, B, C = (0, 0), (2.4, -.3), (3.3, 1.6)
N('l4d').pt('A', A, d=200, show='').pt('B', B, d=300, show='').pt('C', C, d=45, show='').vec('A', 'B', '|a|', col=0, d=270).vec('B', 'C', '|b|', col=2, d=340).vec('A', 'C', '|a + b|', col=1, d=130)
# 5
cross('l5a'); K('l5a')
g = N('l5b', w=260, h=230); p = [(cos(t * pi / 180), sin(t * pi / 180)) for t in (90, 330, 210)]
for n, q, d in zip('ijk', p, (90, 330, 210)): g.pt(n, q, d=d)
for t in (72, -48, -168): g.arc(0, 0, 1, t, t - 72, col=0)
for t in (0, -120, -240): w = (cos(t * pi / 180), sin(t * pi / 180)); u = (sin(t * pi / 180), -cos(t * pi / 180)); g.vec((w[0] - .1 * u[0], w[1] - .1 * u[1]), (w[0] + .12 * u[0], w[1] + .12 * u[1]), col=0)
g.text(0, 0, '+', d=None)
a, b = (3, 0), (1.1, 1.7); s = (4.1, 1.7)
N('l5c').fill(O, a, s, b).pt('O', O, d=210).vec('O', a, 'a', col=0, d=270).vec('O', b, 'b', col=2, d=150).seg(a, s, dash=1).seg(b, s, dash=1).seg(b, (b[0], 0), dash=1).right(b, (b[0], 0), (3, 0)).angle(a, 'O', b, 'θ', 26).text(b[0], .8, '|b| sin θ', d=0)
idt('l5d', 3, 1.9); K('l5d')
# 6
box('l6a', an='b', bn='c', cn='a'); K('l6a')
# the tetrahedron in the same box
def q3(p): return (p[0] + .5 * p[1], .42 * p[1] + p[2])
a, b, c = (3, 0, 0), (1, 3, 0), (.6, .8, 2.4); A, B, C = map(q3, (a, b, c)); S = lambda *v: q3(tuple(map(sum, zip(*v))))
g = N('l6b', w=380, h=270).fill(O, A, B, C)
for p, q in ((A, S(a, b)), (B, S(a, b)), (C, S(a, c)), (C, S(b, c)), (A, S(a, c)), (B, S(b, c)), (S(a, b), S(a, b, c)), (S(a, c), S(a, b, c)), (S(b, c), S(a, b, c))): g.seg(p, q, dash=1)
g.pt('O', O, d=210).vec('O', A, 'a', col=0, d=270).vec('O', B, 'b', col=2, d=90).vec('O', C, 'c', col=1, d=150).seg(A, B, col=3, w=1.8).seg(B, C, col=3, w=1.8).seg(C, A, col=3, w=1.8)
cop('l6c'); K('l6c')
pl = geo3._pl
g = N('l6d', h=260).poly(pl(-1.8, -1.3), pl(2.4, -1.3), pl(2.4, 1.6), pl(-1.8, 1.6), fill=1, col='#94a3b8').pt('O', O, d=225)
g.vec('O', pl(1.8, 0), 'b', col=0, d=280).vec('O', pl(.7, 1.3), 'c', col=2, d=90).vec('O', pl(0, 0, 1.7), 'b × c', col=4, d=180).vec('O', pl(.65, -.9), 'a × (b × c)', col=1, d=200).vec('O', pl(1.25, .9, .9), 'a', col=3).text(*pl(1.25, .9, .9), 'a', col=BROWN, d=60)
