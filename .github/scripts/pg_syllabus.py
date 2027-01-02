"""Exams after graduation (M.Sc. entrance, Ph.D., JRF): IIT JAM, CSIR-NET Mathematical Sciences (704) and GATE Mathematics (MA) (owner's order, 2 Jan 2027). Their chapters and subtopics are our own and
TOTALLY SEPARATE from the JEE / school chapters: never in /maths/<chapter>, never in a count of school questions. IIT JAM: JAM1 to JAM9 (bank/meta/jam-*.json). CSIR-NET and GATE share ONE list, PG1 to PG16 and PGA,
written below; each exam shows only its own topics (N = CSIR-NET, G = GATE, B = both). PGA = General Aptitude, the first part of both papers: the last chapter of both exams.
`python3 .github/scripts/pg_syllabus.py` writes bank/meta/pg-chapters.json and pg-topics.json (for the dashboard). A new subtopic goes at the END of its chapter: the codes are stored in the questions."""
import json, os, re
EXAMS = {'IIT JAM': 'iit-jam', 'CSIR-NET': 'csir-net', 'GATE': 'gate', 'CUET-PG': 'cuet-pg'}   # exam field of the records -> address
APT = 'PGA'
_PG = """
Calculus of Several Variables and Vector Calculus
 B Limits, Continuity and Partial Derivatives | B Directional Derivatives and Differentiability | B Maxima, Minima and Lagrange Multipliers | G Double and Triple Integrals | G Gradient, Divergence and Curl | G Line and Surface Integrals: Green, Stokes and Gauss | B Inverse and Implicit Function Theorems
Real Analysis
 N Sets, Countability and the Real Line | N Sequences, limsup and liminf | N Series of Real Numbers | N Limits, Continuity and Uniform Continuity | N Differentiation and Mean Value Theorems | N Riemann and Improper Integrals | N Monotone Functions and Bounded Variation | B Sequences and Series of Functions, Uniform Convergence | B Power Series | B Metric Spaces: Completeness, Compactness and Connectedness | G Arzela-Ascoli and Weierstrass Theorems | G Contraction Mapping Principle
Measure Theory and Functional Analysis
 B Lebesgue Measure and Measurable Functions | B Lebesgue Integral and Convergence Theorems | B Normed Linear Spaces and Banach Spaces | G Bounded Linear Operators | G Hahn-Banach, Open Mapping and Closed Graph Theorems | G Inner Product Spaces and Hilbert Spaces | G Riesz Representation and Compact Self-Adjoint Operators
Linear Algebra
 B Vector Spaces, Subspaces and Dimension | B Linear Transformations, Rank and Nullity | B Matrix Representation and Change of Basis | B Systems of Linear Equations, Rank and Determinant | B Eigenvalues, Eigenvectors and Cayley-Hamilton Theorem | B Minimal Polynomial and Diagonalisation | B Jordan and Triangular Forms | B Inner Product Spaces and Orthonormal Bases | B Hermitian, Unitary and Normal Matrices | B Quadratic and Bilinear Forms
Complex Analysis
 B Complex Numbers, Analytic Functions and Cauchy-Riemann Equations | B Contour Integrals, Cauchy's Theorem and Integral Formula | B Liouville, Maximum Modulus and Schwarz Lemma | B Power Series, Taylor and Laurent Series | B Zeros, Singularities and Residues | B Argument Principle and Rouche's Theorem | B Conformal Maps and Mobius Transformations
Algebra
 N Combinatorics | N Number Theory: Congruences, Euler and Chinese Remainder Theorem | B Groups, Subgroups and Cyclic Groups | B Normal Subgroups, Homomorphisms and Automorphisms | B Permutation Groups and Group Actions | B Sylow Theorems | B Rings, Ideals and Homomorphisms | B UFD, PID and Euclidean Domains | B Polynomial Rings and Irreducibility | B Fields, Finite Fields and Extensions | N Galois Theory
Topology
 B Topologies, Bases and Subspaces | B Closed Sets, Closure and Dense Sets | B Product, Quotient and Metric Topology | B Connectedness and Compactness | B Countability and Separation Axioms | B Continuous, Open and Closed Maps
Ordinary Differential Equations
 B First Order Equations, Existence and Uniqueness | B Higher Order Linear Equations | B Variation of Parameters | B Systems of Linear Equations and Stability | B Sturm-Liouville Problems and Green's Function | G Laplace Transforms | G Power Series Solutions, Legendre and Bessel Functions
Partial Differential Equations
 B First Order Equations: Lagrange and Charpit Methods | B Cauchy Problem and Characteristics | B Classification of Second Order Equations | B Higher Order Equations with Constant Coefficients | B Laplace Equation | B Heat Equation | B Wave Equation | G Laplace and Fourier Transform Methods
Numerical Analysis
 B Roots of Equations: Newton-Raphson and Fixed Point Iteration | B Linear Systems: Elimination, Jacobi and Gauss-Seidel | B Interpolation and Finite Differences | B Numerical Differentiation and Integration | B Initial Value Problems: Euler and Runge-Kutta Methods
Calculus of Variations
 N Euler-Lagrange Equation | N Isoperimetric and Boundary Value Problems
Linear Integral Equations
 N Volterra Equations and Initial Value Problems | N Fredholm Equations with Separable Kernels | N Eigenvalues and Resolvent Kernel
Classical Mechanics
 N Generalised Coordinates and Constraints | N Lagrange's and Hamilton's Equations | N Rigid Body Motion and Small Oscillations
Probability and Stochastic Processes
 N Probability Spaces, Fields and Independence | N Random Variables and Distributions | N Joint and Conditional Distributions, Expectation | N Modes of Convergence and Limit Theorems | N Markov Chains | N Poisson and Birth-Death Processes
Statistics
 N Sufficiency and Unbiased Estimation | N Method of Moments and Maximum Likelihood | N Tests of Hypotheses | N Non-Parametric Tests and Order Statistics | N Linear Models and Regression | N Analysis of Variance and Design of Experiments | N Multivariate Normal and Wishart Distributions | N Principal Components, Classification and Correlation | N Sampling Methods | N Hazard Functions and Reliability | N Logistic Regression
Linear Programming and Queueing
 B Feasible Region, Vertices and Graphical Method | B Simplex Method | B Duality | G Transportation and Assignment Problems | N Queueing Models: M/M/1 and M/M/c
"""
_meta = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'bank', 'meta')
CHAPTERS, TOPICS = [], {}   # TOPICS: code -> (name, letter)
_p = os.path.join(_meta, 'jam-chapters.json')
if os.path.exists(_p): CHAPTERS += [{'code': c['chapter_code'], 'no': c['order'], 'cls': 13, 'name': c['chapter'], 'in': {'IIT JAM'}} for c in json.load(open(_p, encoding='utf-8'))]
_l = _PG.strip().split('\n')
for _i, (_n, _t) in enumerate(zip(_l[::2], _l[1::2]), 1):
    _ts = [(x.strip()[2:], x.strip()[0]) for x in _t.split('|')]
    for _k, v in enumerate(_ts, 1): TOPICS[f'PG{_i}.{_k}'] = v
    _in = {e for _, w in _ts for e, l in (('CSIR-NET', 'N'), ('GATE', 'G')) if w in (l, 'B')}
    CHAPTERS.append({'code': f'PG{_i}', 'no': _i, 'cls': 14, 'name': _n, 'in': _in})
CHAPTERS.append({'code': APT, 'no': 17, 'cls': 14, 'name': 'General Aptitude', 'in': {'CSIR-NET', 'GATE'}})
TOPICS.update({f'{APT}.{k}': (n, 'B') for k, n in enumerate(('Arithmetic and Algebra', 'Data Interpretation', 'Reasoning and Series', 'Geometry and Spatial Reasoning', 'General Science', 'Verbal Ability'), 1)})
CH = {c['code']: c for c in CHAPTERS}
def slug(code): return re.sub(r'[^a-z0-9]+', '-', CH[code]['name'].lower()).strip('-')
def topics_of(exam, code): l = {'CSIR-NET': 'N', 'GATE': 'G'}[exam]; return [n for k, (n, w) in TOPICS.items() if k.split('.')[0] == code and w in (l, 'B')]
# IIT JAM and CUET-PG: the two M.Sc. entrance exams share ONE Learn link (owner's order, 2 Jan 2027). JAM<n> = a chapter of the JAM list above, CPG<n> = only in CUET-PG (SCQP19).
# The topics are those of NTA's syllabus of SCQP19; "+" = not in the syllabus of IIT JAM. The questions of CUET-PG are stored under these codes
# and under the subtopics of the JAM list (bank/meta/jam-topics.json); MORE = subtopics only CUET-PG uses, Q_ONLY = a last chapter for questions outside NTA's syllabus.
_CPG = """
JAM1 Sequences and Series of Real Numbers
 Convergence and Divergence of a Sequence | Bounded and Monotone Sequences | Cauchy Sequences | Absolute and Conditional Convergence | Comparison, Ratio and Root Tests | Leibnitz Test for Alternating Series | Power Series and Domain of Convergence | Taylor's and Maclaurin's Series | Term-wise Differentiation and Integration
CPG1 Topology of the Real Line
 + Interior Points and Limit Points | + Open and Closed Sets | + Bounded, Connected and Compact Sets | + Completeness of R
JAM2 Functions of One Real Variable
 Limit, Continuity and Differentiation | Rolle's Theorem and Cauchy's Mean Value Theorem | Taylor's Theorem | Definite Integrals and Their Properties | Fundamental Theorem of Integral Calculus
JAM3 Functions of Two or Three Real Variables
 Limit and Continuity | Partial Derivatives and Differentiability | Maxima and Minima | Lagrange Multipliers | Homogeneous Functions and Euler's Theorem
JAM4 Integral Calculus
 Double and Triple Integrals | Change of Order of Integration | Surface Areas and Volumes by Double Integrals | Volumes by Triple Integrals
JAM5 Differential Equations
 First Order Equations and Bernoulli's Equation | Exact Equations and Integrating Factors | Orthogonal Trajectories | Homogeneous and Separable Equations | Linear Equations with Constant Coefficients | Variation of Parameters | Cauchy-Euler Equation
JAM7 Matrices
 Rank, Inverse and Determinant | Systems of Linear Equations and Consistency | Eigenvalues and Eigenvectors | Cayley-Hamilton Theorem | Symmetric, Hermitian, Orthogonal and Unitary Matrices
JAM8 Finite Dimensional Vector Spaces
 Linear Dependence and Independence | Basis and Dimension | Linear Transformations and Their Matrices | Range Space, Null Space and Rank-Nullity Theorem
JAM9 Groups
 Groups, Subgroups and Abelian Groups | Cyclic Groups and Permutation Groups | Normal Subgroups and Quotient Groups | Lagrange's Theorem | Group Homomorphisms
CPG2 Rings and Fields
 + Rings and Subrings | + Ideals, Prime and Maximal Ideals | + Fields and Quotient Field
CPG3 Complex Analysis
 + Differentiability, Analyticity and Cauchy-Riemann Equations | + Power Series as Analytic Functions | + Line Integrals, Goursat and Cauchy Theorems | + Index of a Closed Curve | + Cauchy's Integral Formula and Morera's Theorem | + Liouville's Theorem and Fundamental Theorem of Algebra | + Harmonic Functions
CPG4 Vector Calculus
 + Gradient, Divergence, Curl and Laplacian | + Line Integrals | + Surface Integrals | + Green's, Stokes and Gauss Theorems
CPG5 Linear Programming
 + Convex Sets, Extreme Points and Convex Hull | + Hyperplanes, Polyhedral Sets and Convex Functions | + Formulation and Graphical Method | + Basic Feasible Solutions | + Simplex Method
"""
_c = _CPG.strip().split('\n')
CPG = [{'c': n.split(' ', 1)[0], 'n': n.split(' ', 1)[1], 't': [[x.strip().lstrip('+ ')] for x in t.split('|')], 'own': t.strip()[0] == '+'} for n, t in zip(_c[::2], _c[1::2])]   # chapters of CUET-PG, in the order of exam-refs.json
MORE = {'JAM3.6': "Homogeneous Functions and Euler's Theorem", 'JAM7.6': 'Symmetric, Hermitian, Orthogonal and Unitary Matrices', 'CPG3.8': 'Singularities and Residues', 'CPG3.9': 'Complex Numbers and Elementary Functions', 'CPG3.10': 'Möbius Transformations', 'CPG4.5': 'Vectors and Their Products'}
Q_ONLY = {'CPG6': ('Other Topics', ['Partial Differential Equations', 'Sets, Relations and Functions', 'Number Theory and Algebra'])}
CPG_IN = [c['c'] for c in CPG] + list(Q_ONLY)   # the chapters of the questions of CUET-PG, in this order
for _c in CPG: CH.get(_c['c'], {'in': set()})['in'].add('CUET-PG')
for _i, _k in enumerate(k for k in CPG_IN if k[0] == 'C'):
    _n, _t = Q_ONLY.get(_k) or next((c['n'], [t[0] for t in c['t']]) for c in CPG if c['c'] == _k)
    CHAPTERS.append({'code': _k, 'no': 21 + _i, 'cls': 13, 'name': _n, 'in': {'CUET-PG'}}); TOPICS.update({f'{_k}.{j}': (t, 'C') for j, t in enumerate(_t, 1)})
TOPICS.update({k: (n, 'C') for k, n in MORE.items()}); CH = {c['code']: c for c in CHAPTERS}
def learn_list(key):
    """The chapters of a shared Learn link: [(name, which exam asks it, chapter code)]."""
    if key == 'iit-jam-cuet-pg':
        k = {c['c']: c for c in CPG}; out = []
        for c in CPG: out.append((c['n'], 'CUET-PG only' if c['own'] else 'IIT JAM and CUET-PG', c['c']))
        out.insert(6, (CH['JAM6']['name'] if 'JAM6' in CH else 'Basic Algebra', 'IIT JAM only', 'JAM6')); return out
    return [(c['name'], 'CSIR-NET and GATE' if len(c['in']) == 2 else f"{next(iter(c['in']))} only", c['code']) for c in CHAPTERS if c['cls'] == 14]
if __name__ == '__main__':
    pg = [c for c in CHAPTERS if c['code'][:3] != 'JAM']
    json.dump([{'chapter_code': c['code'], 'chapter': c['name'], 'exam': 'CUET-PG' if c['cls'] == 13 else 'CSIR-NET, GATE', 'in': sorted(c['in']), 'order': c['no']} for c in pg], open(os.path.join(_meta, 'pg-chapters.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    json.dump([{'chapter_code': k.split('.')[0], 'topic_code': k, 'topic': n, 'in': w} for k, (n, w) in TOPICS.items()], open(os.path.join(_meta, 'pg-topics.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(len(pg), 'chapters', len(TOPICS), 'topics')
