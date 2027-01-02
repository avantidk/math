"""The syllabus of the board-type exams (owner's order, 27 Dec 2026).
CBSE, KCET, IAT, NDA and CUET-UG follow the NCERT books: 14 chapters of Class 11 (codes 11N1 to 11N14) and 13 of Class 12 (12N1 to 12N13), with the subtopics below.
ISC follows the chapters of the O.P. Malhotra Class 12 book (12I1 to 12I28). JEE Main, JEE Advanced, AIEEE, IIT-JEE and the practice books keep their own chapters.
Nothing in the bank changes: `chapter_code` / `topic_code` stay the storage chapter of every question (its files, solution, figures); topic(r) gives the subtopic of the NCERT / ISC book
under which the question is SHOWN in these exams ('' = its own chapter: number systems, Mathematical Reasoning, the Applied Mathematics chapters of CUET-UG).
Chapters with the same name in both classes (Relations and Functions, Probability, three-dimensional geometry) are told apart by the SUBTOPIC and the text, never by the name.
Used by split_content.py (index column bt), exam_stats.py, build_seo.py, build_papers.py and build_questions.py."""
import re

# chapter: [ (subtopic, stored topics that belong to it) ]
_C11 = [
 ('Sets', [('Sets and Their Types', '11M2.1 11M2.2 11M2.3 11M2.4'), ('Subsets and Power Set', '11M2.5 11M2.6 11M2.7'), ('Operations on Sets and Venn Diagrams', '11M2.8 11M2.9 11M2.10 11M2.11'), ('Number of Elements: Practical Problems', '11M2.12')]),
 ('Relations and Functions', [('Cartesian Product of Sets', '11M2.13'), ('Relations: Domain, Codomain and Range', '11M2.14 11M2.15'), ('Functions and Their Values', '11M2.17 11M2.18 12M13.1 12M13.2 12M13.15'),
   ('Domain and Range of Real Functions', '11M2.19 11M2.20 12M13.3 12M13.4'), ('Modulus and Greatest Integer Functions', '12M13.7 12M13.8 11M1.7'), ('Algebra of Functions and Functional Equations', '12M13.C'),
   ('Even, Odd and Periodic Functions', '12M13.10 12M13.11 12M13.12'), ('Logarithms', '11M1.8 11M1.9 11M1.10 11M1.11 12M13.6')]),
 ('Trigonometric Functions', [('Angles and Their Measure', '11M3.3'), ('Trigonometric Functions, Signs and Standard Values', '11M3.1 11M3.2 11M3.4 11M3.5 11M3.6 11M3.7 11M3.12'), ('Allied Angles', '11M3.8'),
   ('Sum and Difference of Angles', '11M3.9'), ('Multiple and Sub-multiple Angles', '11M3.11'), ('Sum and Product Formulae', '11M3.10'), ('Trigonometric Identities', '11M3.13 11M3.14'),
   ('Greatest and Least Values', '11M3.18'), ('Trigonometric Equations', '11M3.19 11M3.15 11M3.16 11M3.17'), ('Sine Rule, Cosine Rule and Triangles', '12M27.*'), ('Heights and Distances', '12M28.*')]),
 ('Complex Numbers and Quadratic Equations', [('Powers of i', '11M5.1 11M5.2'), ('Algebra of Complex Numbers', '11M5.3 11M5.6 11M5.8'), ('Modulus and Conjugate', '11M5.7 11M5.9 11M5.10'),
   ('Argand Plane, Argument and Polar Form', '11M5.4 11M5.5 11M5.11 11M5.15 11M5.16 11M5.17 11M5.18'), ('De Moivre’s Theorem and Roots of Unity', '11M5.12 11M5.13 11M5.14'),
   ('Quadratic Equations and Their Roots', '11M4.*'), ('Common Roots and Equations of Higher Degree', '11M4.3 11M4.4 11M4.7 11M4.9')]),
 ('Linear Inequalities', [('Linear Inequalities in One Variable', '11M1.1 11M1.2 11M1.3'), ('Modulus and Rational Inequalities', '11M1.4 11M1.5 11M1.6 12M13.B')]),
 ('Permutations and Combinations', [('Fundamental Principle of Counting', '11M7.1 11M7.2'), ('Factorial Notation', '11M7.3'), ('Permutations', '11M7.4'), ('Combinations', '11M7.*')]),
 ('Binomial Theorem', [('Binomial Expansion', '11M8.*'), ('General Term and Coefficients', '11M8.4 11M8.5'), ('Properties of Binomial Coefficients', '11M8.3'), ('Applications of the Binomial Theorem', '11M8.7'), ('Mathematical Induction', '11M8.A')]),
 ('Sequences and Series', [('Sequences and Sums of Special Series', '11M6.*'), ('Arithmetic Progression (A.P.)', '11M6.3'), ('Geometric Progression (G.P.)', '11M6.4'), ('Harmonic Progression (H.P.)', '11M6.5'), ('Relation Between A.M., G.M. and H.M.', '11M6.6')]),
 ('Straight Lines', [('Distance, Section Formula and Area of a Triangle', '11M9.1 11M9.2 11M9.3 11M9.4 11M9.5 11M9.6'), ('Slope and Angle Between Two Lines', '11M9.8'), ('Various Forms of the Equation of a Line', '11M9.9 11M9.10'),
   ('Distance of a Point From a Line', '11M9.11 11M9.12 11M9.13'), ('Locus, Concurrent Lines and Pair of Lines', '11M9.*')]),
 ('Conic Sections', [('Circle', '11M10.*'), ('Parabola', '11M11.3 11M11.4 11M11.5 11M11.6 11M11.7 11M11.8'), ('Ellipse', '11M11.9 11M11.10 11M11.11 11M11.12'), ('Hyperbola', '11M11.*'), ('Sections of a Cone', '11M11.1 11M11.2')]),
 ('Introduction to Three-Dimensional Geometry', [('Coordinate Axes, Planes and Octants', '12M23.1'), ('Distance Between Two Points', '12M23.3'), ('Section Formula', '12M23.4'), ('Locus and Sphere', '12M23.A')]),
 ('Limits and Derivatives', [('Concept of a Limit', '12M16.*'), ('Limits of Algebraic Functions', '12M16.4'), ('Limits of Trigonometric Functions', '12M16.5'), ('Exponential and Logarithmic Limits', '12M16.6 12M16.7'), ('Derivatives and First Principle', '')]),
 ('Statistics', [('Mean, Median and Mode', '11M12.*'), ('Range and Mean Deviation', '11M12.6 11M12.7 11M12.8'), ('Variance and Standard Deviation', '11M12.9 11M12.10 11M12.11'), ('Correlation and Regression', '11M12.A'), ('Representation of Data', '11M12.B')]),
 ('Probability', [('Random Experiments and Events', '12M24.1 12M24.2 12M24.3 12M24.4'), ('Axiomatic Approach to Probability', '12M24.5'), ('Equally Likely Outcomes', '12M24.6'), ('Addition Rule: A or B, Not A', '12M24.7')])]
_C12 = [
 ('Relations and Functions', [('Types of Relations and Equivalence Relations', '11M2.16'), ('One-One and Onto Functions', '12M13.*'), ('Composition of Functions', '12M13.13'), ('Invertible Functions', '12M13.14'), ('Binary Operations', '12M13.D 11M2.A')]),
 ('Inverse Trigonometric Functions', [('Principal Values', '12M14.*'), ('Domain, Range and Graphs', '12M14.4 12M13.5'), ('Properties of Inverse Trigonometric Functions', '12M14.5 12M14.6 12M14.7'), ('Simplification by Substitution', '12M14.8'), ('Sum and Difference Formulae', '12M14.9 12M14.10')]),
 ('Matrices', [('Order and Types of Matrices', '12M15.1 12M15.2'), ('Operations on Matrices', '12M15.*'), ('Transpose, Symmetric and Skew-Symmetric Matrices', '12M15.6'), ('Elementary Operations', '12M15.8')]),
 ('Determinants', [('Value of a Determinant', '12M15.3 12M15.10'), ('Properties of Determinants', '12M15.11 12M15.12 12M15.13 12M15.14'), ('Area of a Triangle', ''), ('Minors and Cofactors', ''), ('Adjoint and Inverse of a Matrix', '12M15.7'), ('System of Linear Equations', '12M15.9 12M15.15')]),
 ('Continuity and Differentiability', [('Continuity', '12M17.2 12M17.3 12M17.4 12M17.5'), ('Differentiability', '12M17.6 12M17.7 12M17.A'), ('Derivatives of Standard and Composite Functions', '12M17.*'), ('Derivatives of Inverse Trigonometric Functions', '12M17.12'),
   ('Derivatives of Implicit Functions', '12M17.14'), ('Exponential, Logarithmic Functions and Logarithmic Differentiation', '12M17.17'), ('Parametric Forms and One Function With Respect to Another', '12M17.15 12M17.16'), ('Second Order Derivatives', '12M17.18'), ('Rolle’s and Mean Value Theorems', '12M18.B')]),
 ('Application of Derivatives', [('Rate of Change of Quantities', '12M18.1 12M18.2'), ('Increasing and Decreasing Functions', '12M18.4'), ('Tangents and Normals', '12M18.A'), ('Approximations', '12M18.3'), ('Local Maxima and Minima', '12M18.*'),
   ('Absolute Maximum and Minimum Values', '12M18.7'), ('Practical Problems on Maxima and Minima', '12M18.8'), ('Marginal Cost and Marginal Revenue', '12M18.F')]),
 ('Integrals', [('Integration as the Inverse of Differentiation', '12M19.*'), ('Integration by Substitution', '12M19.3'), ('Integrals of Some Particular Functions', '12M19.4 12M19.6'), ('Integration by Partial Fractions', '12M19.7'), ('Integration by Parts', '12M19.5'),
   ('Definite Integrals and the Fundamental Theorem', '12M20.*'), ('Properties of Definite Integrals', '12M20.2 12M20.3 12M20.4'), ('Definite Integral as the Limit of a Sum', '12M20.A')]),
 ('Application of Integrals', [('Area of the Region Bounded by Curves', '12M20.7 12M20.8'), ('Consumer and Producer Surplus', '12M20.B')]),
 ('Differential Equations', [('Order, Degree, Formation and Solutions', '12M21.*'), ('Variables Separable', '12M21.2 12M21.5'), ('Homogeneous Differential Equations', '12M21.3'), ('Linear Differential Equations', '12M21.4'), ('Applications: Growth and Decay', '12M21.6 12M21.B')]),
 ('Vector Algebra', [('Basic Concepts, Types and Direction Cosines of a Vector', '12M22.1 12M22.2 12M22.3 12M22.4 12M22.5'), ('Addition, Components and Multiplication by a Scalar', '12M22.6 12M22.7 12M22.8 12M22.9 12M22.11 12M22.12'), ('Section Formula', '12M22.10'),
   ('Scalar (Dot) Product and Projection', '12M22.*'), ('Vector (Cross) Product', '12M22.15'), ('Scalar and Vector Triple Products', '12M22.B 12M22.C 12M22.D')]),
 ('Three Dimensional Geometry', [('Direction Cosines and Direction Ratios of a Line', '12M23.*'), ('Equation of a Line in Space', '12M23.5'), ('Angle Between Two Lines', '12M23.6'), ('Shortest Distance Between Two Lines', '12M23.7'), ('Foot of Perpendicular, Image and Projection', '12M23.B'), ('The Plane', '12M23.C 12M23.D 12M23.E')]),
 ('Linear Programming', [('Terms and Mathematical Formulation', '12M25.*'), ('Graphical Method and Feasible Region', '12M25.3'), ('Corner Point Method and Optimal Solution', '12M25.4'), ('Unbounded Regions and Multiple Optimal Solutions', '12M25.5')]),
 ('Probability', [('Conditional Probability', '12M24.8'), ('Multiplication Theorem', '12M24.9'), ('Independent Events', '12M24.10'), ('Theorem of Total Probability', '12M24.11'), ('Bayes’ Theorem', '12M24.12'), ('Random Variables and Their Distributions', '12M24.*'),
   ('Bernoulli Trials, Binomial and Poisson Distributions', '12M24.A'), ('Normal Distribution', '12M24.C')])]
# the names as the owner sent them (27 Dec 2026): Section A = 1 to 20, Section B = 21 to 25, Section C = 26 to 28
_ISC = ['Relations', 'Functions', 'Binary Operations', 'Inverse Trigonometric Functions', 'Determinants', 'Matrices', 'Continuity and Differentiability of Functions', 'Differentiation', 'Indeterminate Forms of Limits',
        'Mean Value Theorems', 'Applications of Derivatives', 'Maxima and Minima', 'Indefinite Integral – 1', 'Indefinite Integral – 2', 'Indefinite Integral – 3', 'Definite Integrals', 'Differential Equations',
        'Probability', 'Bayes’ Theorem', 'Theoretical Probability Distribution', 'Vectors', 'Vectors (Continued)', 'Three-Dimensional Geometry', 'The Plane', 'Application of Integrals',
        'Application of Calculus in Commerce and Economics', 'Linear Regression', 'Linear Programming']
def isc_section(no): return 'A' if no <= 20 else 'B' if no <= 25 else 'C'
NCERT_EXAMS = ('CBSE', 'KCET', 'IAT', 'NDA', 'CUET-UG')
EXAMS = NCERT_EXAMS + ('ISC',)

CHAPTERS, TOPICS, _MAP, _ANY = [], {}, {}, {}
for _p, _cl, _list in (('11N', 11, _C11), ('12N', 12, _C12)):
    for _i, (_n, _subs) in enumerate(_list, 1):
        _c = f'{_p}{_i}'; CHAPTERS.append({'code': _c, 'no': _i, 'cls': _cl, 'name': _n, 'book': 'NCERT', 'topics': [t for t, _ in _subs]})
        for _k, (_t, _src) in enumerate(_subs, 1):
            TOPICS[f'{_c}.{_k}'] = _t
            for _s in _src.split():
                if _s.endswith('.*'): _ANY[_s[:-2]] = f'{_c}.{_k}'
                else: assert _s not in _MAP, _s; _MAP[_s] = f'{_c}.{_k}'
CHAPTERS += [{'code': f'12I{i}', 'no': i, 'cls': 12, 'name': n, 'book': 'ISC', 'topics': []} for i, n in enumerate(_ISC, 1)]
NAME = {c['code']: c['name'] for c in CHAPTERS}
_SLUG = {'12N12': 'linear-programming-problem', '12I28': 'linear-programming-problem', '12I7': 'continuity-and-differentiability', '11N2': 'relations-and-functions-class-11', '11N14': 'probability-class-11'}   # linear programming keeps the address it had
def slug(code): return _SLUG.get(code) or re.sub(r'[^a-z0-9]+', '-', NAME[code].lower()).strip('-')
def label(code):
    """The name in a list that holds both classes: the two chapters of the same name say their class."""
    return NAME[code] + (f' (Class {code[:2]})' if code in ('11N2', '12N1', '11N14', '12N13') else '')

_REL = re.compile(r'reflexive|symmetric|transitive|equivalence relation', re.I)
_ONTO = re.compile(r'one-one|one-to-one|\bonto\b|\binto\b|bijecti|injecti|surjecti|many-one', re.I)
_COND = re.compile(r'P\s*(?:\\left)?\s*[(\[][^()]{1,40}?(?:\||\\mid|/)[^()]{1,40}?[)\]]|conditional', re.I)
_DET = re.compile(r'vmatrix|\\det|\bdet\b|determinant|\|\s*(?:\d*\s*)?[A-Z](?:\s*[A-Z])?(?:\^\{?\w+\}?)?\s*\||\\operatorname\{?adj|\badj|adjoint|(?:[A-Z)\]]|matrix\})\s*\^\{-1\}|\binverse\b|invertible|singular|system of (?:linear )?equations', re.I)
_INV = re.compile(r'\badj|\{adj|adjoint|(?:[A-Z)\]]|matrix\})\s*\^\{-1\}|\binverse\b|invertible|singular', re.I)
_ISC_ID = {   # ISC<year>, or ISC<year>I = the Improvement paper of that year
    '2024': {'Q01-01': 1, 'Q01-02': 17, 'Q01-03': 1, 'Q01-04': 7, 'Q01-05': 4, 'Q01-06': 16, 'Q01-07': 6, 'Q01-08': 13, 'Q01-09': 11, 'Q01-10': 6, 'Q01-11': 8, 'Q01-12': 18, 'Q01-13': 2, 'Q01-14': 16, 'Q01-15': 11, 'Q02A': 2, 'Q02B': 2, 'Q03': 5, 'Q04A': 7, 'Q04B': 10, 'Q05': 16, 'Q06': 18, 'Q07': 8, 'Q08A': 4, 'Q08B': 4, 'Q09A': 14, 'Q09B': 14, 'Q10': 19, 'Q11': 6, 'Q12A': 12, 'Q12B': 12, 'Q13A': 17, 'Q13B': 17, 'Q14': 20, 'Q15-01': 21, 'Q15-02': 23, 'Q15-03': 23, 'Q15-04': 21, 'Q15-05': 21, 'Q16A': 22, 'Q16B': 22, 'Q17': 24, 'Q18A': 25, 'Q18B': 25, 'Q19-01': 26, 'Q19-02': 27, 'Q19-03': 26, 'Q19-04': 27, 'Q19-05': 26, 'Q20A': 26, 'Q20B': 26, 'Q21A': 27, 'Q21B': 27, 'Q22': 28},
    '2023': {'Q01-01': 1, 'Q01-02': 5, 'Q01-03': 7, 'Q01-04': 11, 'Q01-05': 2, 'Q01-06': 11, 'Q01-07': 13, 'Q01-08': 8, 'Q01-09': 11, 'Q01-10': 16, 'Q01-11': 17, 'Q01-12': 6, 'Q01-13': 16, 'Q01-14': 13, 'Q01-15': 18, 'Q02A': 2, 'Q02B': 2, 'Q03': 5, 'Q04': 18, 'Q05': 4, 'Q06A': 13, 'Q06B': 13, 'Q07': 4, 'Q08': 8, 'Q09A': 19, 'Q09B': 18, 'Q10A': 17, 'Q10B': 17, 'Q11': 6, 'Q12A': 12, 'Q12B': 12, 'Q13A': 15, 'Q13B': 15, 'Q14': 20, 'Q15-01': 22, 'Q15-02': 24, 'Q15-03': 22, 'Q15-04': 24, 'Q15-05': 21, 'Q16A': 21, 'Q16B': 21, 'Q17A': 24, 'Q17B': 23, 'Q18': 25, 'Q19-01': 26, 'Q19-02': 27, 'Q19-03': 27, 'Q19-04': 26, 'Q19-05': 26, 'Q20A': 26, 'Q20B': 26, 'Q21': 28, 'Q22A': 27, 'Q22B': 27},
    '2020': {'Q01-01': 3, 'Q01-02': 4, 'Q01-03': 5, 'Q01-04': 6, 'Q01-05': 8, 'Q01-06': 11, 'Q01-07': 16, 'Q01-08': 17, 'Q01-09': 18, 'Q01-10': 18, 'Q02': 2, 'Q03A': 4, 'Q03B': 4, 'Q04': 5, 'Q05': 10, 'Q06': 8, 'Q07A': 11, 'Q07B': 9, 'Q08A': 13, 'Q08B': 13, 'Q09': 17, 'Q10': 18, 'Q11': 6, 'Q12A': 12, 'Q12B': 12, 'Q13A': 14, 'Q13B': 15, 'Q14': 20, 'Q15-01': 21, 'Q15-02': 23, 'Q15-03': 24, 'Q16A': 22, 'Q16B': 22, 'Q17A': 24, 'Q17B': 23, 'Q18': 25, 'Q19-01': 26, 'Q19-02': 26, 'Q19-03': 27, 'Q20A': 27, 'Q20B': 27, 'Q21A': 26, 'Q21B': 26, 'Q22': 28},
    '2026': {'Q01-01': 5, 'Q01-02': 7, 'Q01-03': 18, 'Q01-04': 7, 'Q01-05': 16, 'Q01-06': 4, 'Q01-07': 6, 'Q01-08': 11, 'Q01-09': 2, 'Q01-10': 17, 'Q01-11': 6, 'Q01-12': 8, 'Q01-13': 5,
           'Q01-14': 4, 'Q01-15': 1, 'Q02': 5, 'Q03A': 2, 'Q03B': 2, 'Q04': 14, 'Q05': 18, 'Q06A': 11, 'Q06B': 11, 'Q07': 6, 'Q08A': 4, 'Q08B': 4, 'Q09': 8, 'Q10A': 18, 'Q10B': 20,
           'Q11': 12, 'Q12A': 15, 'Q12B': 16, 'Q13': 19, 'Q14A': 17, 'Q14B': 17, 'Q15-01': 21, 'Q15-02': 22, 'Q15-03': 23, 'Q15-04': 22, 'Q15-05': 24, 'Q16A': 21, 'Q16B': 22,
           'Q17A': 23, 'Q17B': 24, 'Q18': 25, 'Q19-01': 27, 'Q19-02': 26, 'Q19-03': 26, 'Q19-04': 27, 'Q19-05': 26, 'Q20A': 26, 'Q20B': 26, 'Q21A': 27, 'Q21B': 27, 'Q22': 28},
    '2025': {'Q01-01': 6, 'Q01-02': 17, 'Q01-03': 11, 'Q01-04': 16, 'Q01-05': 18, 'Q01-06': 5, 'Q01-07': 11, 'Q01-08': 7, 'Q01-09': 2, 'Q01-10': 20, 'Q01-11': 6, 'Q01-12': 1, 'Q01-13': 6,
        'Q01-14': 18, 'Q01-15': 13, 'Q02': 11, 'Q03': 4, 'Q04A': 8, 'Q04B': 12, 'Q05': 6, 'Q06A': 8, 'Q06B': 17, 'Q07': 5, 'Q08A': 15, 'Q08B': 14, 'Q09A': 8, 'Q09B': 12, 'Q10': 18, 'Q11A':
        16, 'Q11B': 15, 'Q12A': 17, 'Q12B': 17, 'Q13': 4, 'Q14': 19, 'Q15-01': 22, 'Q15-02': 24, 'Q15-03': 23, 'Q15-04': 23, 'Q16A': 24, 'Q16B': 24, 'Q17': 22, 'Q18A': 25, 'Q18B': 25,
        'Q19-01': 26, 'Q19-02': 27, 'Q19-03': 27, 'Q20A': 27, 'Q20B': 27, 'Q21A': 26, 'Q21B': 26, 'Q22': 28},
    '2025I': {'Q01-01': 5, 'Q01-02': 8, 'Q01-03': 8, 'Q01-04': 14, 'Q01-05': 5, 'Q01-06': 17, 'Q01-07': 6, 'Q01-08': 8, 'Q01-09': 18, 'Q01-10': 2, 'Q01-11': 5, 'Q01-12': 18, 'Q01-13': 1,
        'Q01-14': 6, 'Q01-15': 18, 'Q02': 16, 'Q03A': 14, 'Q03B': 14, 'Q04': 11, 'Q05A': 16, 'Q05B': 4, 'Q06': 6, 'Q07': 5, 'Q08A': 8, 'Q08B': 12, 'Q09A': 14, 'Q09B': 15, 'Q10': 20, 'Q11A':
        16, 'Q11B': 15, 'Q12A': 17, 'Q12B': 17, 'Q13': 19, 'Q14': 4, 'Q15-01': 21, 'Q15-02': 24, 'Q15-03': 24, 'Q15-04': 24, 'Q15-05': 24, 'Q16A': 23, 'Q16B': 23, 'Q17': 22, 'Q18A': 25,
        'Q18B': 25, 'Q19-01': 27, 'Q19-02': 26, 'Q19-03': 27, 'Q20A': 27, 'Q20B': 27, 'Q21A': 26, 'Q21B': 26, 'Q22': 28},
    '2026I': {'Q01-01': 6, 'Q01-02': 4, 'Q01-03': 1, 'Q01-04': 6, 'Q01-05': 5, 'Q01-06': 7, 'Q01-07': 16, 'Q01-08': 18, 'Q01-09': 7, 'Q01-10': 5, 'Q01-11': 4, 'Q01-12': 14, 'Q01-13': 17,
        'Q01-14': 8, 'Q01-15': 2, 'Q02A': 2, 'Q02B': 2, 'Q03': 5, 'Q04A': 11, 'Q04B': 11, 'Q05': 11, 'Q06': 18, 'Q07A': 4, 'Q07B': 4, 'Q08A': 6, 'Q08B': 5, 'Q09': 8, 'Q10': 19, 'Q11': 12,
        'Q12A': 15, 'Q12B': 16, 'Q13A': 17, 'Q13B': 17, 'Q14': 20, 'Q15-01': 22, 'Q15-02': 21, 'Q15-03': 22, 'Q15-04': 24, 'Q15-05': 24, 'Q16A': 22, 'Q16B': 22, 'Q17A': 24, 'Q17B': 23,
        'Q18': 25, 'Q19-01': 26, 'Q19-02': 27, 'Q19-03': 26, 'Q19-04': 26, 'Q19-05': 27, 'Q20A': 26, 'Q20B': 26, 'Q21': 27, 'Q22A': 28, 'Q22B': 28}}
# questions read one by one: the text belongs to another subtopic than the stored topic says
_FIX = {}
def _fix(code, ids): _FIX.update(dict.fromkeys(ids.split(), code))
_fix('12N11.1', 'CBSE25S21-Q06 CBSE25S22-Q02 CBSE25S23-Q14')   # the angles a LINE makes with the axes
_fix('12N3.2', 'CBSE25S21-Q10 CBSE25S22-Q08 CBSE25S23-Q17')
_fix('11N7.1', 'KCET20260424068')
_fix('11N2.5', 'NDA20200419089 NDA20230416021')
_fix('11N11.1', 'KCET20170502070 KCET20250417120')
_fix('12N1.3', 'CUET20230522S3-046')
_fix('11N12.5', 'KCET20180418091 KCET20210828082 KCET20230520100 KCET20250417103 NDA20260913094 NDA20220410077 NDA20220904090 CUET20260518S1-014 CUET20260520S1-011 CUET20230617S3-062 CUET20230615S2-006')   # derivatives of polynomials and of sin, cos only
_fix('12N4.3', 'CUET20230615S2-025 CUET20230702S3-004')   # collinear points, as in the chapter Determinants
_fix('12N3.1', 'CUET20230615S2-022')
_fix('12N13.4', 'CUET20260514S2-029 CUET20260520S1-046')
_fix('12N13.2', 'CUET20260514S2-018 CUET20260514S2-020 KCET20180418079')

def ncert(r):
    if r.get('id') in _FIX: return _FIX[r['id']]
    c, t = r.get('chapter_code') or '', re.sub('^JM-', '', r.get('topic_old') or r.get('topic_code') or '')
    q = str(r.get('question') or ''); full = q + ' ' + ' '.join(str(o) for o in r.get('options') or [])
    if t == '11M1.A': return ''   # number systems are not in the NCERT books
    if c == '12M15':
        if t == '12M15.12' or t in ('12M15.10', '12M15.3', '12M15.11'):
            if re.search(r'area|collinear', q, re.I): return '12N4.3'
        if t in ('12M15.10', '12M15.3', '12M15.11') and re.search(r'cofactor|\bminors?\b', q, re.I): return '12N4.4'
        if (_MAP.get(t) or '12N3').startswith('12N3') and _DET.search(q): return '12N4.5' if _INV.search(q) else '12N4.1'
    if t in ('11M2.14', '11M2.15', '11M2.17', '11M2.18', '11M2.20', '12M13.1', '12M13.2', '12M13.3', '12M13.C'):
        if _REL.search(full): return '12N1.1'
        if _ONTO.search(full): return '12N1.2'
    if t in ('12M24.3', '12M24.5', '12M24.6', '12M24.7'):
        if _COND.search(full): return '12N13.1'
        if re.search(r'independent', full, re.I) and t != '12M24.6': return '12N13.3'
    out = _MAP.get(t) or _ANY.get(c) or next((v for k, v in _MAP.items() if k.startswith(c + '.')), '')
    if r.get('exam') in ('CBSE', 'CBSE 12') and out.startswith('11'):   # the CBSE papers are Class 12 papers: nothing of them stands under a Class 11 chapter
        out = {'11N2': '12N1.2', '11N11': '12N11.1', '11N12': '12N5.3', '11N14': '12N13.6' if t == '12M24.6' else '12N13.1'}.get(out.split('.')[0], out)
    return out
def isc(r):
    m = re.match(r'ISC(\d{4}I?)-(Q.+)$', str(r.get('id'))); n = m and _ISC_ID.get(m.group(1), {}).get(m.group(2))
    if n: return f'12I{n}'
    raise SystemExit(f"board_syllabus.py: give {r.get('id')} its chapter of the ISC book")   # a new ISC paper: read each question and add it above
def topic(r):
    """'12N5.3' (NCERT subtopic), '12I8' (chapter of the ISC book) or ''. JEE and practice questions get their NCERT subtopic too: it is used only where a test is made for an NCERT exam."""
    e = r.get('exam')
    return '' if e in ('IIT JAM', 'JAM', 'CUET-PG', 'CSIR-NET', 'GATE') else isc(r) if e == 'ISC' else ncert(r)
def shown(r):
    """(chapter code, topic name) under which the question stands in the pages of its own exam."""
    b = topic(r) if r.get('exam') in EXAMS else ''
    return (b.split('.')[0], TOPICS.get(b) or r.get('topic') or '') if b else (r.get('chapter_code') or '', r.get('topic') or '')
