"""Figures of the textbook solutions of Vector Algebra (both books): our own drawings, from exact coordinates with geo.py. F: name -> figure."""
import geo3
from geo3 import *
F = {}; O = (0, 0); BLUE, RED, GREEN, BROWN, VIOLET = PAL
def N(n, w=340, h=240, **k): F[n] = G(**{'w': w, 'h': h, 'ax': 0, **k}); return F[n]
def K(n): F[n] = geo3.F.pop(n); return F[n]
def at(p, q, t): return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
def d_(a, r=1): return (r * cos(a * pi / 180), r * sin(a * pi / 180))
def compass(n, a, b0, t):   # 40 km in the direction a, measured from the axis b0
    g = N(n, w=300, h=300).seg((-3.2, 0), (3.2, 0), col='black').seg((0, -4.6 if b0 < 0 else -2), (0, 2 if b0 < 0 else 4.6), col='black').pt('O', O, d=135 if b0 < 0 else 225, dot=0)
    for p, q, e in (((0, 2 if b0 < 0 else 4.6), 'N', 0), ((0, -4.6 if b0 < 0 else -2), 'S', 0), ((3.2, 0), 'E', 90), ((-3.2, 0), 'W', 90)): g.text(*p, q, d=e)
    g.vec('O', d_(a, 4), col=1).pt('P', d_(a, 4), d=a, dot=0).angle((0, b0), 'O', 'P', '30°', 40).text(*d_(a, 2.2), '40 km', d=180 if b0 < 0 else 0)
    for i in (1, 2, 3): p = d_(a, i); e = d_(a + 90, .09); g.seg((p[0] - e[0], p[1] - e[1]), (p[0] + e[0], p[1] + e[1]), col='black')
    return g
compass('ex1', 240, -1, ''); compass('q1011', 60, 1, '')
# Example 3: a = c = 2 units, d = 3 units the other way, b = 3 units from the common point
u, v = d_(112), d_(200); P = O; L = at(P, v, 3)
N('ex3', h=260).pt('p', P, show='').pt('q', L, show='').vec('q', (L[0] + 2 * u[0], L[1] + 2 * u[1]), 'a', col=0).vec('p', 'q', 'b', col=2).vec('p', (2 * u[0], 2 * u[1]), 'c', col=1).vec('p', (-3 * u[0], -3 * u[1]), 'd', col=3)
g = F['ex3']
for s, e, n in ((L, u, 2), (P, v, 3), (P, u, 2), (P, (-u[0], -u[1]), 3)):
    for i in range(1, n): p = (s[0] + i * e[0], s[1] + i * e[1]); w = (-e[1] * .1, e[0] * .1); g.seg((p[0] - w[0], p[1] - w[1]), (p[0] + w[0], p[1] + w[1]), col='black')
g.seg((-5.6, -2.6), (-4.6, -2.6), col='black').text(-5.1, -2.6, '1 unit', d=270)
N('q1014', w=260, h=240).vec((0, 2), (2, 2), 'a', col=0, d=90).vec((2, 2), (2, 0), 'b', col=1, d=0).vec((2, 0), (0, 0), 'c', col=2, d=270).vec((0, 2), (0, 0), 'd', col=3, d=180)
A, B, C = (0, 0), (2.4, 0), (3.6, 1.6)
N('q10218', h=180).pt('A', A, d=200, dot=0).pt('B', B, d=320, dot=0).pt('C', C, d=45, dot=0).vec('A', 'B', col=0).vec('B', 'C', col=0).vec('A', 'C', col=0)
N('triineq', h=190).pt('A', A, d=200).pt('B', B, d=320).pt('C', C, d=45).vec('A', 'B', 'a', col=0, d=270).vec('B', 'C', 'b', col=2, d=330).vec('A', 'C', 'a + b', col=1, d=120)
P, Q_ = (0, 0), (2.4, 0)
N('section', h=150).pt('P', P, d=90).pt('Q', Q_, d=90).pt('R', at(P, Q_, 2 / 3), d=90).pt("R'", at(P, Q_, 2), d=90).seg('P', 'Q', col=0, w=1.8).seg('Q', "R'", dash=1).mark('P', 'R', '2', d=270).mark('R', 'Q', '1', d=270).mark('Q', "R'", 'PQ = QR\'', d=270).see((0, .5), (0, -.5))
proj('proj', (2, 3, 2), (1, 2, 1), val=0); K('proj')
def area(n, a, b, **o): cross(n, a, b, 'AB', 'AC', '', O_='A', **o); return K(n)
tri('area', 1, A=(1, 1, 1), B=(1, 2, 3), C=(2, 3, 1)); K('area').poly('A', 'B', 'C', col=0, fill=1)
u, v = d_(-26, 2), d_(26, 2); S = (u[0] + v[0], 0)
N('rhombus', h=210).pt('O', O, d=180).vec('O', u, 'u', col=0, d=270).vec('O', v, 'v', col=2, d=90).seg(u, S, dash=1).seg(v, S, dash=1).vec('O', S, col=1).text(*at(O, S, .78), 'u + v', col=RED, d=90).vec(v, u, col=4).text(*at(v, u, .25), 'u − v', col=VIOLET, d=0).right('O' if 0 else (S[0], 0), (S[0] / 2, 0), v)
P = d_(38, 1)
N('unitcircle', w=300, h=300, ax=1).circle(0, 0, 1, col=0).pt('P', P, d=38, show='P(cos θ, sin θ)').pt('O', O, d=225).vec('O', 'P', 'r', col=1, d=120).seg('P', (P[0], 0), dash=1).angle((1, 0), 'O', 'P', 'θ', 30).see((-1.15, -1.15), (1.9, 1.15))
dec('parts', (2, 1, -3), (3, -1, 0)); K('parts')
A, B = (-4, 0), (-2.5, 3 * sqrt(3) / 2)
N('girl', h=250).seg((-5, 0), (1, 0), dash=1).seg((0, -.5), (0, 3.2), dash=1).seg((-4, 0), (-4, 2.6), dash=1).pt('O', O, d=315).pt('A', A, d=250).pt('B', B, d=60).vec('O', 'A', '4 km', col=0, d=270).vec('A', 'B', '3 km', col=2, d=340).vec('O', 'B', col=1).angle((-4, 2), 'A', 'B', '30°', 46).text(1, 0, 'East', d=270).text(0, 3.2, 'North', d=0)
cubd('cube'); K('cube')
# Exemplar
P, Q_ = d_(62, 1), d_(24, 1)
N('cosab', h=250, ax=1).pt('O', O, d=225).arc(0, 0, 1, 0, 90, dash=1).pt('P', P, d=62).pt('Q', Q_, d=20).vec('O', 'P', 'p', col=0, d=130).vec('O', 'Q', col=1).text(*at(O, Q_, .8), 'q', col=RED, d=300).angle((1, 0), 'O', 'Q', 'B', 50).angle('Q', 'O', 'P', 'A − B', 62).see((-.15, -.15), (1.35, 1.15))
A, B, C = (1.3, 2.1), (0, 0), (3.2, 0)
def T(n, **k): return N(n, h=220).pt('A', A, d=90).pt('B', B, d=210).pt('C', C, d=330)
T('sinerule').poly('A', 'B', 'C', col=0, fill=1).mark('B', 'C', 'a', d=270).mark('C', 'A', 'b', d=45).mark('A', 'B', 'c', d=150).angle('B', 'A', 'C', 'A', 22).angle('C', 'B', 'A', 'B', 24).angle('A', 'C', 'B', 'C', 26)
T('cosrule').vec('A', 'B', 'AB', col=0, d=150).vec('A', 'C', 'AC', col=2, d=40).vec('B', 'C', 'BC = AC − AB', col=1, d=270).angle('B', 'A', 'C', 'A', 22)
T('threesides').vec('B', 'C', 'a', col=0, d=270).vec('C', 'A', 'b', col=2, d=45).vec('A', 'B', 'c', col=1, d=150).fill('A', 'B', 'C')
A = (0, 0); B, C = (2.2, 1.5), (3.4, -.5); D = mid(B, C)
N('median', h=220).pt('A', A, d=180).pt('B', B, d=80).pt('C', C, d=320).pt('D', D, d=20).vec('A', 'B', 'AB', col=0, d=120).vec('A', 'C', 'AC', col=2, d=270).seg('B', 'C', col='black').vec('A', 'D', 'AD', col=1, d=80).tick('B', 'D').tick('D', 'C')
B, A, C = (0, 0), (2, 0), (3, 0)
N('produced', h=130).pt('B', B, d=90).pt('A', A, d=90).pt('C', C, d=90).seg('B', 'A', col=0, w=1.8).seg('A', 'C', col=1, w=1.8).mark('B', 'A', 'BA', d=270).mark('A', 'C', '0.5 BA', d=270).see((0, .4), (0, -.4))
A, B, D, F_ = (0, 0), (2.4, 0), (.5, 1.4), (1.9, 1.4); C, E = (2.9, 1.4), (4.3, 1.4)
N('sameparallels', w=380, h=200).seg((-.4, 0), (4.6, 0), dash=1).seg((-.4, 1.4), (4.6, 1.4), dash=1).fill('A' if 0 else A, B, C, D).pt('A', A, d=225).pt('B', B, d=315).pt('C', C, d=90).pt('D', D, d=90).pt('E', E, d=90).pt('F', F_, d=90).poly(A, B, C, D, col=0).poly(A, B, E, F_, col=1)
u, v = (2.6, 0), (.8, 1.5); S = (3.4, 1.5)
N('diagonals', h=200).pt('O', O, d=210, show='', dot=0).vec('O', u, 'p', col=0, d=270).vec('O', v, 'q', col=0, d=150).seg(u, S, dash=1).seg(v, S, dash=1).vec('O', S, col=1).text(*at(O, S, .8), 'a = p + q', col=RED, d=140).vec(u, v, col=2).text(*at(u, v, .8), 'b = q − p', col=GREEN, d=30)
