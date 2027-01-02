#!/usr/bin/env python3
"""Builds the public, search-engine-readable pages from syllabus.json (public data only):
   the home page (inside index.html), maths/index.html, maths/<chapter>/index.html, about/, contact/, privacy/, terms/,
   robots.txt and sitemap.xml. Run from the repository root:  python3 .github/scripts/build_seo.py
   Nothing here reads the private content (questions, answers, solutions, handouts)."""
import functools, glob
import hashlib, json, html, re, os, datetime

SITE = os.environ.get('SITE_URL', 'https://unkganit.com').rstrip('/')
SITE_NAME = 'अंक-IT Mathematics'
TODAY = os.environ.get('SEO_DATE', datetime.date.today().isoformat())
VER = os.environ.get('SEO_VER', '927')
E = html.escape
D = json.load(open('syllabus.json', encoding='utf-8'))
CH = D['chapters']
for _c in CH:
    if _c['name'] == 'Fundamental of Mathematics': _c['name'] = 'Fundamentals of Mathematics'   # the same words as its address (owner, 28 Dec 2026); the bank keeps its own spelling
Y0, Y1 = D['from'], D['to']
# Chapters that are no longer in the JEE syllabus. They are listed (not given pages of their own: there is no syllabus data for them).
OOS = [('12M25', 'Linear Programming'), ('12M26', 'Mathematical Reasoning'), ('12M27', 'Solution of Triangle'), ('12M28', 'Height and Distance')]
CONTACT_EMAIL = os.environ.get('CONTACT_EMAIL', 'unkganit@gmail.com')   # public contact address shown on the Contact, Privacy and Terms pages
UPDATED = '2 January 2027'

SLUG = {1: 'fundamentals-of-mathematics', 2: 'sets-relations-and-functions', 3: 'trigonometry', 4: 'quadratic-equations',
        5: 'complex-numbers', 6: 'sequences-and-series', 7: 'permutations-and-combinations', 8: 'binomial-theorem',
        9: 'straight-lines', 10: 'circle', 11: 'conic-sections', 12: 'statistics', 13: 'functions',
        14: 'inverse-trigonometric-functions', 15: 'matrices-and-determinants', 16: 'limits',
        17: 'continuity-and-differentiability', 18: 'application-of-derivatives', 19: 'indefinite-integration',
        20: 'definite-integration', 21: 'differential-equations', 22: 'vectors', 23: 'three-dimensional-geometry', 24: 'probability'}
# Short original introductions (what the chapter is and how it is usually tested).
INTRO = {
 1: 'The toolkit behind every other chapter: intervals, inequalities, modulus, and exponential and logarithmic functions. Quick, accurate algebra here saves time in calculus and coordinate geometry later.',
 2: 'Sets and their operations, relations and their types, and then functions: domain, range and standard graphs. Questions are usually short counting or classification problems that reward clear definitions.',
 3: 'Ratios of any angle, identities, compound and multiple angles, transformation formulae and trigonometric equations. It supports calculus, complex numbers, vectors and coordinate geometry.',
 4: 'Roots and their relation to coefficients, the nature of roots, common roots, the quadratic function and location of roots. A scoring chapter in both JEE Main and JEE Advanced.',
 5: 'The algebra and geometry of complex numbers: powers of iota, modulus and argument, polar and Euler form, De Moivre\'s theorem and roots of unity. Geometry-of-the-plane questions are common.',
 6: 'Arithmetic, geometric and harmonic progressions, the A.M.-G.M.-H.M. inequality and summation of series by sigma and by the method of difference. Heavily tested in JEE Main.',
 7: 'The counting principle, permutations, combinations, division and distribution, and derangements. Success depends on choosing the right model for the problem, not on formulas alone.',
 8: 'Binomial expansions and their coefficients, multinomial expansions, summation of series and the theorem for any index. Frequently tested with general-term and coefficient questions.',
 9: 'Distance, section and area formulae, slope, the different forms of a line, locus, images and concurrency. The foundation for circles and conic sections.',
 10: 'Equation of a circle, tangents, chords, chord of contact, family of circles, radical axis and the relative position of two circles. Often combined with straight lines and conics.',
 11: 'The parabola, ellipse and hyperbola: standard equations, tangents, normals, chords and focal properties. One of the highest-weight chapters in coordinate geometry.',
 12: 'Mean, median and mode, and the measures of dispersion: range, mean deviation, variance and standard deviation. Compact and formula-driven.',
 13: 'Domain, range, types of mappings, even and odd functions, periodicity, composition and inverse, including greatest-integer and fractional-part functions. It underpins limits, continuity and calculus.',
 14: 'Principal value branches, graphs, properties and identities of inverse trigonometric functions, with substitution-based simplification. Short, formula-based questions are typical.',
 15: 'Types and algebra of matrices, adjoint and inverse, systems of linear equations, and the properties and evaluation of determinants. A high-weight chapter in JEE Main.',
 16: 'The concept of a limit, algebraic, trigonometric, exponential and logarithmic limits, the 1-to-infinity form, series expansion and L\'Hospital\'s rule. A base for continuity and differentiation.',
 17: 'Continuity, types of discontinuity, differentiability, derivatives of standard and composite functions, and the main theorems. Greatest-integer and modulus functions appear often.',
 18: 'Rate of change, approximations, monotonicity, maxima and minima and their applications. Tangent and normal questions and optimisation problems are common.',
 19: 'Standard integrals, substitution, integration by parts, partial fractions and integrals involving quadratic and irrational functions. Fluency here drives definite integration.',
 20: 'Properties of definite integrals, odd, even and periodic functions, Leibnitz\'s rule, inequalities and the area under curves. The chapter with the most questions in this bank.',
 21: 'Forming and solving differential equations by variable separation, homogeneous and linear methods, and their applications. Short problems with predictable patterns.',
 22: 'Vector algebra: position vectors, direction cosines, dot and cross products, scalar triple product and their geometric applications. Often combined with three-dimensional geometry.',
 23: 'Direction cosines and ratios, equations of lines and planes, angles and shortest distance between lines. Vectors make many problems faster.',
 24: 'Events and their algebra, classical and axiomatic probability, conditional probability, independence, the total probability theorem and Bayes\' theorem. Careful reading of the problem is the key skill.'}

def cls(c): return '11' if int(c['no']) <= 12 else '12'
def slug(c): return SLUG[int(c['no'])]
def url(c): return f"{SITE}/maths/{slug(c)}/"
def short(c): return c['name']

def svg(d, w=24, extra=''):
    return f'<svg viewBox="0 0 24 24" width="{w}" height="{w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"{extra}>{d}</svg>'
BOOK = svg('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM19 19v2H6M9 8h6M9 12h6"/>', 20)
ARROW = svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 20)
CHECK = svg('<path d="M20 6 9 17l-5-5"/>', 20)

# ---------- social channels (owner's order, 5 Dec 2026): the same list on every public page (footer, Contact, About, JSON-LD sameAs), /q/ pages (q/chrome.js) and the apps (chrome.js) ----------
PHONE, PHONE_SHOW = '+918445151733', '+91 84451 51733'
SOCIAL = [  # (name, link, label, icon path drawn on a 24 x 24 grid with currentColor)
    ('Instagram', 'https://www.instagram.com/unkganit', '@unkganit', '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/>'),
    ('Facebook', 'https://www.facebook.com/unkganit', 'unkganit', '<path fill="currentColor" d="M13.5 21v-7.5H16l.5-3h-3V8.6c0-.9.3-1.6 1.6-1.6h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.3H8v3h2.5V21z"/>'),
    ('YouTube', 'https://www.youtube.com/@unkganit', '@unkganit', '<path fill="currentColor" d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>'),
    ('WhatsApp channel', 'https://whatsapp.com/channel/0029VbEKNRW9WtBwyAihHy0T', 'WhatsApp channel', '<path fill="currentColor" d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.5 21.5l4.9-1.3A9.4 9.4 0 1 0 12 2.5zm0 17.1a7.7 7.7 0 0 1-3.9-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A7.7 7.7 0 1 1 12 19.6zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8.9-.3.2-.5 0a6.3 6.3 0 0 1-3.1-2.7c-.2-.4.2-.4.7-1.2.1-.1 0-.3 0-.4l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/>'),
    ('Email', 'mailto:' + CONTACT_EMAIL, CONTACT_EMAIL, '<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m3.5 7 8.5 6 8.5-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'),
    ('Phone', 'tel:' + PHONE, PHONE_SHOW, '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M5 3.5h3.2l1.6 4.2-2 1.3a11 11 0 0 0 5.2 5.2l1.3-2 4.2 1.6V17a2.5 2.5 0 0 1-2.7 2.5A15.5 15.5 0 0 1 2.5 6.2 2.5 2.5 0 0 1 5 3.5z"/>'),
]
SAME_AS = [u for n, u, _, _ in SOCIAL if u.startswith('https://')]

def social_row(cls='soc', labels=False):
    """The row of channel icons (never underlined, opens in a new tab except mail and phone)."""
    def one(n, u, lab, d):
        ext = '' if u.startswith(('mailto:', 'tel:')) else ' target="_blank" rel="noopener me"'
        return (f'<a class="soc-a" href="{E(u)}"{ext} aria-label="{E(n)}" title="{E(n)}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">{d}</svg>'
                + (f'<span>{E(lab)}</span>' if labels else '') + '</a>')
    return f'<div class="{cls}">' + ''.join(one(*x) for x in SOCIAL) + '</div>'

# ---------- self-promotion (owner's order, 5 Dec 2026): PYQ PDFs are free (26 Dec 2026); a public page only points there, never lists questions ----------
PROMOS = [  # (title, line, dashboard address)
    ('Every past paper on one page, free PDF', 'Read a whole paper with its marks, sections and answer key, and save it as a PDF. No login needed.', 'maths-pyps'),
    ('Download PDF of JEE Main Previous Year Questions', 'Every JEE Main paper from 2013 to 2026 as a clean PDF with the answer key.', 'exams/jee-main/maths-pyps'),
    ('Download chapterwise, topicwise, yearwise PDF of any question paper', 'Choose an exam, then a chapter, a topic or a year, and download it in one click.', 'dashboard#d/pyq'),
]
PROMO_IC = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M12 12v6M9 15l3 3 3-3"/></svg>'

def promo_band(up):
    """A wide band of the three promotions (home page and the bottom of chapter and exam pages)."""
    cards = ''.join(f'<a class="promo-c" href="{up}{h}"><span class="promo-ic">{PROMO_IC}</span><b>{E(t)}</b><small>{E(x)}</small><span class="promo-go">{"Open in your dashboard" if h.startswith("dashboard") else "Open the papers"} &rarr;</span></a>' for t, x, h in PROMOS)
    return f'<section class="promo-band" aria-label="Downloads"><div class="promo-grid">{cards}</div></section>'


# ---------- exams (counts come from .github/scripts/exam-stats.json, made by exam_stats.py; only numbers, no questions) ----------
STATS = json.load(open('.github/scripts/exam-stats.json', encoding='utf-8'))
if 'CUET-UG' in STATS and 'CUET' not in STATS: STATS['CUET'] = STATS['CUET-UG']   # the bank stores the exam as CUET-UG (owner's name); the pages use the short key CUET
GUIDES = json.load(open('.github/scripts/exam-guides.json', encoding='utf-8')) if os.path.exists('.github/scripts/exam-guides.json') else {}   # text of the exam guides (guides_from_pdf.py)
if os.path.exists('.github/scripts/board-guides.json'): GUIDES.update(json.load(open('.github/scripts/board-guides.json', encoding='utf-8'))); GUIDES.update(json.load(open('.github/scripts/pg-guides.json', encoding='utf-8')))   # CBSE and ISC Class 12 (written by hand: guides_from_pdf.py never touches this file)
# The size of the bank in words ("16,700+"): the real total, rounded down to a hundred, so the pages never overstate it.
BANK_N = f"{(STATS['_all']['pyq_questions'] + STATS['_all']['nonpyq_questions']) // 100 * 100:,}+"
CH_NAME = {c['code']: c['name'] for c in CH}
CH_NAME.update({code: n for code, n in OOS})
CH_SLUG = {c['code']: slug(c) for c in CH}
OOS_SLUG = {'12M25': 'linear-programming-problem', '12M26': 'mathematical-reasoning', '12M27': 'solution-of-triangle', '12M28': 'height-and-distance'}
# CUET-UG Applied Mathematics (Section B2) chapters: in the bank since the 2026 CUET-UG papers, not part of the JEE syllabus or the 24-chapter maths pages
APPLIED = [('12M29', 'Numbers, Quantification and Numerical Applications', 'numbers-quantification-and-numerical-applications'), ('12M30', 'Index Numbers and Time Based Data', 'index-numbers-and-time-based-data'),
           ('12M31', 'Inferential Statistics', 'inferential-statistics'), ('12M32', 'Financial Mathematics', 'financial-mathematics')]
CH_NAME.update({code: n for code, n, _ in APPLIED})
CH_SHORT_APPLIED = {'12M29': 'Numerical Applications', '12M30': 'Index Numbers', '12M31': 'Inferential Statistics', '12M32': 'Financial Maths'}
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import board_syllabus as SY, pg_syllabus as PGS
def book(key):
    """The chapters of an exam as its pages show them: those of the NCERT / ISC book for CBSE, KCET, IAT, NDA, CUET-UG and ISC (owner, 27 Dec 2026), the JEE chapters for the others. STATS[key]['chapters'] keeps the JEE chapters of every exam (for the /maths pages)."""
    return STATS[key].get('book') or STATS[key]
CH_NAME.update({c['code']: SY.label(c['code']) for c in SY.CHAPTERS}); SY_CH = {c['code']: c for c in SY.CHAPTERS}
CH_NAME.update({c['code']: c['name'] for c in PGS.CHAPTERS}); SY_CH.update(PGS.CH)
SY_SHORT = {'12I7': 'Continuity & Differentiability', '11N11': '3D Geometry (Class 11)', '12N11': '3D Geometry', '12I20': 'Probability Distribution', '12I26': 'Calculus in Commerce', '11N4': 'Complex Numbers & Quadratics'}
def ch_page(e, code):
    """Name of the exam's page of a (JEE) chapter: in an NCERT / ISC exam the chapter that holds most of these questions there."""
    return ANY_SLUG[STATS[e[0]]['book']['moved'][code] if 'book' in STATS[e[0]] else code]
ANY_SLUG = dict(CH_SLUG); ANY_SLUG.update(OOS_SLUG); ANY_SLUG.update({code: sl for code, _, sl in APPLIED}); ANY_SLUG.update({c['code']: SY.slug(c['code']) for c in SY.CHAPTERS}); ANY_SLUG.update({c: PGS.slug(c) for c in PGS.CH})
LOGO = 'img/ankit-logo-light.png'
EXAMS = [   # (key in the stats, name shown, url slug, short line, about)
 ('JEE Main', 'JEE Main', 'jee-main', 'Engineering entrance for NITs, IIITs and other institutes; the qualifier for JEE Advanced.',
  'JEE Main is the national-level engineering entrance examination conducted by the National Testing Agency (NTA). It is used for admission to NITs, IIITs and other centrally funded technical institutions, and its rank list decides who may appear for JEE Advanced. Mathematics is one of the three subjects.'),
 ('JEE Advanced', 'JEE Advanced', 'jee-advanced', 'The entrance examination for admission to the IITs.',
  'JEE Advanced is held for admission to the Indian Institutes of Technology (IITs). It is conducted each year by one of the IITs on rotation, and candidates qualify through JEE Main. Its mathematics papers are known for multi-concept problems and a mix of question types.'),
 ('IIT', 'IIT-JEE', 'iit-jee', 'The IIT entrance examination until 2012; continued as JEE Advanced.',
  'IIT-JEE, the Joint Entrance Examination, was the entrance examination for the IITs until 2012. From 2013 it continued as JEE Advanced. These older papers remain valuable for concept-heavy practice.'),
 ('AIEEE', 'AIEEE', 'aieee', 'The all-India engineering entrance until 2012; replaced by JEE Main.',
  'AIEEE, the All India Engineering Entrance Examination, was conducted by the CBSE until 2012 for admission to NITs, IIITs and other institutions. From 2013 it was replaced by JEE Main.'),
 ('KCET', 'KCET', 'kcet', 'Karnataka\'s common entrance test for professional courses.',
  'KCET, the Karnataka Common Entrance Test, is conducted by the Karnataka Examinations Authority (KEA) for admission to professional courses in Karnataka. Mathematics is one of its subjects.'),
 ('NDA', 'NDA', 'nda', 'The UPSC entrance for the National Defence Academy: the Mathematics paper.',
  'The National Defence Academy (NDA) examination is conducted by the Union Public Service Commission (UPSC). Its Mathematics paper tests Class 11 and 12 topics, and this bank covers the questions of that paper.'),
 ('IAT', 'IAT', 'iat', 'The IISER Aptitude Test for the BS-MS programmes.',
  'The IISER Aptitude Test (IAT) is the entrance test for the BS-MS programmes of the Indian Institutes of Science Education and Research (IISERs). Mathematics is one of its sections.'),
]

# CUET-UG has a guide and score tables but no questions in the bank yet, so it is kept apart from EXAMS (which need question counts).
CUET = ('CUET', 'CUET-UG', 'cuet', 'The Common University Entrance Test for DU, BHU and other central universities.',
  'CUET-UG, the Common University Entrance Test (UG), is conducted by the National Testing Agency (NTA) for admission to undergraduate programmes of the University of Delhi, BHU, JNU, Allahabad University and many other central, state and private universities. Mathematics is one of its domain subjects.')
CUET_IN = [CUET] if CUET[0] in STATS else []   # CUET-UG analysis pages exist once its papers are in the stats
BANK_EXAMS = EXAMS + CUET_IN   # every exam with questions in the bank
CBSE = ('CBSE', 'CBSE Class 12', 'cbse', 'The Class 12 Mathematics board papers of 2026 (all 16 sets), 2025 (19 sets) and 2024 (16 sets).',
  'The CBSE Class 12 board examination is conducted by the Central Board of Secondary Education (CBSE). Its Mathematics paper (code 041) has 38 questions in five sections: 80 marks in three hours, with no negative marking.')   # exam page since v1233
ISC = ('ISC', 'ISC Class 12', 'isc', 'The Class 12 Mathematics board papers of CISCE schools (2020 and 2023 to 2026), with the Improvement papers.',
  'The ISC (Indian School Certificate) is the Class 12 board examination of the Council for the Indian School Certificate Examinations (CISCE). Its Mathematics paper (code 860) carries 80 marks in three hours, and project work carries 20 more.')
BOARDS = [CBSE, ISC]   # Class 12 board exams: exam pages /cbse and /isc (owner, 26 Dec 2026, v1233), but no cutoffs, seats or colleges
JAM = ('IIT JAM', 'IIT JAM', 'iit-jam', 'The entrance test for M.Sc. programmes at the IITs and IISc: the Mathematics (MA) paper.',
       'IIT JAM, the Joint Admission Test for Masters, is held once a year by one of the IITs for admission to M.Sc., M.Sc.-Ph.D. and other postgraduate programmes at the IITs, IISc, the NITs and more institutes. This page is about its Mathematics (MA) paper.')
NET = ('CSIR-NET', 'CSIR-NET', 'csir-net', 'For JRF, Assistant Professor and Ph.D. admission: the Mathematical Sciences (704) paper.',
       'The Joint CSIR-UGC NET is held twice a year by NTA. It decides who gets the Junior Research Fellowship (JRF), who may become an Assistant Professor and who may be admitted to a Ph.D. This page is about its Mathematical Sciences (704) paper.')
GATE = ('GATE', 'GATE', 'gate', 'For M.Tech., Ph.D. and jobs in public companies: the Mathematics (MA) paper.',
        'GATE, the Graduate Aptitude Test in Engineering, is held once a year by one of the IITs or IISc. This page is about its Mathematics (MA) paper.')
CPG = ('CUET-PG', 'CUET-PG', 'cuet-pg', 'The entrance test for M.Sc. Mathematics at Delhi University, BHU and other universities: paper SCQP19.',
       'CUET-PG, the Common University Entrance Test (Postgraduate), is held once a year by the National Testing Agency (NTA). This page is about its Mathematics paper (SCQP19).')
PG = [JAM, CPG, NET, GATE]   # exams after graduation (owner's order, 2 Jan 2027, v1313): all pages like the other exams, with chapters of their own (pg_syllabus.py)
ALL_EXAMS = EXAMS + [CUET] + BOARDS + PG
CH_EXAMS = BANK_EXAMS + [e for e in BOARDS if e[0] in STATS]   # exams in 'Questions by exam' and 'Year-wise trend' of a chapter page (owner, 25 Dec 2026); the exams after graduation have their own syllabus and are never here
Q_EXAMS = CH_EXAMS + [e for e in PG if e[0] in STATS]   # every exam with pages of its own questions
def rslug(e): return {'cuet': 'cuet-ug'}.get(e[2], e[2])   # folder of an exam's papers, syllabus and marking pages
def xdir(e): return f'exams/{rslug(e)}'   # folder of an exam's own five pages; the whole papers stand in /<exam>/maths-...
def papers_url(e): return f'{xdir(e)}/maths-pyps'   # its list of papers, with the paper wise analysis (v1274)
SLUG_OF = {'cuet': 'cuet-ug'}
def yr_span(s, dash='–'): return str(s['first']) if s['first'] == s['last'] else f"{s['first']}{dash}{s['last']}"   # "2026", never "2026–2026"
def nyrs(n): return f"{n} year{'' if n == 1 else 's'}"
COMP = GUIDES.get('compendium'); IMPORTANT = GUIDES.get('important')
COMP_SEC = {'jee-main': 0, 'jee-advanced': 1, 'kcet': 2, 'iat': 3, 'nda': 4, 'cuet': 5}   # which section of the cutoff compendium belongs to which exam

# Plain facts for the exam pages. Patterns change, so the pages tell readers to check the official notification.
FACTS = {
 'JEE Main': [('Full name', 'Joint Entrance Examination (Main)'), ('Conducted by', 'National Testing Agency (NTA)'),
   ('Held for', 'Admission to B.E. / B.Tech at NITs, IIITs and other centrally funded institutions; also the qualifying round for JEE Advanced'),
   ('Who can appear', 'Students who have passed, or are appearing in, Class 12'), ('Mode', 'Computer-based test'),
   ('How often', 'Twice a year (January and April sessions), held in several shifts'), ('Subjects', 'Physics, Chemistry and Mathematics'),
   ('Maths in the paper', 'Multiple-choice and numerical-answer questions. Recent shift papers have 25 maths questions (20 multiple-choice and 5 numerical).')],
 'JEE Advanced': [('Full name', 'Joint Entrance Examination (Advanced)'), ('Conducted by', 'One of the IITs, chosen by rotation each year'),
   ('Held for', 'Admission to the undergraduate programmes of the IITs'), ('Who can appear', 'Top candidates who qualify through JEE Main'),
   ('Mode', 'Computer-based test'), ('How often', 'Once a year, in two papers (Paper 1 and Paper 2)'), ('Subjects', 'Physics, Chemistry and Mathematics in each paper'),
   ('Maths in the paper', 'A mix of question types (single correct, multiple correct, numerical and matching). The pattern can change from year to year.')],
 'IIT': [('Full name', 'Joint Entrance Examination for the IITs'), ('Conducted by', 'The IITs (one IIT organised it each year)'),
   ('Held for', 'Admission to the IITs'), ('Who can appear', 'Students who had passed, or were appearing in, Class 12'), ('Mode', 'Pen and paper'),
   ('How often', 'Once a year until 2012. From 2013 it continued as JEE Advanced.'), ('Subjects', 'Physics, Chemistry and Mathematics'),
   ('Maths in the paper', 'Question styles changed over the years and included single-correct, multiple-correct, integer-answer and matching questions.')],
 'AIEEE': [('Full name', 'All India Engineering Entrance Examination'), ('Conducted by', 'Central Board of Secondary Education (CBSE)'),
   ('Held for', 'Admission to B.E. / B.Tech and B.Arch at NITs, IIITs and other institutions'), ('Who can appear', 'Students who had passed, or were appearing in, Class 12'),
   ('Mode', 'Mainly pen and paper, with an online option in later years'), ('How often', 'Once a year from 2002 to 2012. From 2013 it was replaced by JEE Main.'),
   ('Subjects', 'Physics, Chemistry and Mathematics'), ('Maths in the paper', 'Multiple-choice questions on the Class 11 and 12 syllabus')],
 'KCET': [('Full name', 'Karnataka Common Entrance Test'), ('Conducted by', 'Karnataka Examinations Authority (KEA)'),
   ('Held for', 'Admission to engineering, pharmacy, farm science and other professional courses in Karnataka'), ('Who can appear', 'Students who have passed, or are appearing in, Class 12 (II PUC)'),
   ('Mode', 'Pen and paper (OMR answer sheet)'), ('How often', 'Once a year'), ('Subjects', 'Physics, Chemistry, Mathematics and Biology (engineering uses Physics, Chemistry and Mathematics)'),
   ('Maths in the paper', 'Multiple-choice questions based on the Class 11 and 12 (PUC) syllabus')],
 'NDA': [('Full name', 'National Defence Academy and Naval Academy Examination'), ('Conducted by', 'Union Public Service Commission (UPSC)'),
   ('Held for', 'Entry to the Army, Navy and Air Force wings of the National Defence Academy and to the Indian Naval Academy'),
   ('Who can appear', 'Candidates who have passed, or are appearing in, Class 12 and meet the age limits'), ('Mode', 'Pen and paper (OMR answer sheet)'),
   ('How often', 'Twice a year (NDA I and NDA II)'), ('Written test', 'Mathematics paper (300 marks, 2.5 hours) and General Ability Test (600 marks)'),
   ('Maths in the paper', 'Objective questions on algebra, matrices, trigonometry, analytical geometry, calculus, vectors, statistics and probability')],
 'IAT': [('Full name', 'IISER Aptitude Test'), ('Conducted by', 'The Indian Institutes of Science Education and Research (organised by one IISER)'),
   ('Held for', 'Admission to the BS-MS dual degree programmes of the IISERs'), ('Who can appear', 'Students who have passed, or are appearing in, Class 12'),
   ('Mode', 'Computer-based test'), ('How often', 'Once a year'), ('Subjects', 'Physics, Chemistry, Mathematics and Biology'),
   ('Maths in the paper', 'Multiple-choice questions at Class 11 and 12 level')],
}
SHORT = {'JEE Main': ('NTA', 'NITs, IIITs and other institutes; qualifier for JEE Advanced', 'Computer-based'),
         'JEE Advanced': ('One of the IITs (rotating)', 'The IITs', 'Computer-based'),
         'IIT': ('The IITs', 'The IITs (until 2012)', 'Pen and paper'),
         'AIEEE': ('CBSE', 'NITs, IIITs and other institutes (until 2012)', 'Pen and paper / online'),
         'KCET': ('KEA, Karnataka', 'Professional courses in Karnataka', 'Pen and paper (OMR)'),
         'NDA': ('UPSC', 'National Defence Academy and Naval Academy', 'Pen and paper (OMR)'),
         'IAT': ('IISERs', 'BS-MS programmes of the IISERs', 'Computer-based'),
         'CBSE': ('CBSE', 'Class 12 board certificate', 'Pen and paper'),
         'ISC': ('CISCE', 'Class 12 board certificate', 'Pen and paper'),
         'CUET': ('NTA', 'Central universities (DU, BHU, JNU and more)', 'Computer-based'),
         'CUET-PG': ('NTA', 'M.Sc. at Delhi University, BHU and more', 'Computer-based'),
         'IIT JAM': ('One of the IITs (rotating)', 'M.Sc. at the IITs, IISc, NITs and more', 'Computer-based'),
         'CSIR-NET': ('NTA', 'JRF, Assistant Professor and Ph.D. admission', 'Computer-based'),
         'GATE': ('One of the IITs or IISc (rotating)', 'M.Tech., Ph.D. and jobs in public companies', 'Computer-based')}
# One address per exam (owner's order, 28 Dec 2026, v1276): /exams/<exam> = Basic Info, and its four subparts maths-pyqs, maths-pyps, syllabus, marking-scheme below it.
def exam_url(e): return f"{SITE}/{xdir(e)}/"
def info_url(e): return f'{xdir(e)}/'
def pyqs_url(e, code=None): return f'{xdir(e)}/maths-pyqs' + (f'?chapter={ANY_SLUG[code]}' if code else '')   # ONE question list per exam; a chapter is a choice in it, never a page of its own (owner's order, 29 Dec 2026)
def exam_meta(e):
    if e[0] not in STATS: return 'Date, pattern and unit-wise marks' if e in BOARDS else 'Guide, dates and safe scores · questions coming soon'
    s = STATS[e[0]]
    yrs = f"{s['first']}" if s['first'] == s['last'] else f"{s['first']}–{s['last']}"
    return f"{s['questions']:,} questions · {yrs} · {s['papers']} paper{'' if s['papers'] == 1 else 's'}"

def menu_meta(e):
    """The two short lines of a card in the Exams menu (owner, 26 Dec 2026, v1234): ten compact cards in two rows of five; the long description is on /exams."""
    s = STATS.get(e[0])
    if not s: return '<span class="mc-tag">Date and pattern</span>'
    yrs = f"{s['first']}" if s['first'] == s['last'] else f"{s['first']}–{s['last']}"
    return f'<span class="mc-meta">{s["questions"]:,} questions</span><span class="mc-tag">{yrs}</span>'

# ---------- shared pieces ----------
def head(title, desc, canon, depth, jsonld=None, og_title=None, index=False):
    up = '../' * depth
    ld = ''.join(f'<script type="application/ld+json">{json.dumps(j, ensure_ascii=False, separators=(",", ":"))}</script>\n' for j in (jsonld or []))
    canon_tag = f'<link rel="canonical" href="{E(canon)}">\n' if canon else ''
    return f'''<meta name="description" content="{E(desc)}">
{canon_tag}<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="अंक-IT Mathematics Dashboard">
<meta property="og:title" content="{E(og_title or title)}">
<meta property="og:description" content="{E(desc)}">
{f'<meta property="og:url" content="{E(canon)}">' + chr(10) if canon else ''}<meta property="og:image" content="{SITE}/img/og-share.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{E(og_title or title)}">
<meta name="twitter:description" content="{E(desc)}">
<meta name="twitter:image" content="{SITE}/img/og-share.png">
{ld}'''

BRAND = ' | अंक-IT'   # the one brand suffix every page title ends with
TITLE_MAX, DESC_MIN, DESC_MAX = 60, 120, 155
LANG = 'en-IN'      # <html lang> and JSON-LD inLanguage use the same value
ERRORS = []         # titles or descriptions that break the rules; the build fails at the end and lists them all

def pick_title(*cands):
    """The first candidate (brand added) that fits in TITLE_MAX characters. Titles are never cut: add a shorter candidate instead."""
    for t in cands:
        t = t if t.endswith(BRAND) else t + BRAND
        if len(t) <= TITLE_MAX: return t
    ERRORS.append(f'no title fits {TITLE_MAX} characters: {cands!r}'); return t

def compose(*parts, hi=DESC_MAX):
    """A description made of whole sentences: the first part, then each later part that still fits. Nothing is cut mid-phrase."""
    out = parts[0]
    for p in parts[1:]:
        if p and len(out) + 1 + len(p) <= hi: out += ' ' + p
    return out

# Shorter chapter names, used only where the full name would make a title or description too long.
CH_SHORT = {'11M1': 'Fundamentals of Maths', '11M2': 'Sets, Relations & Functions', '11M6': 'Sequences & Series', '11M7': 'Permutations & Combinations',
            '12M14': 'Inverse Trig Functions', '12M15': 'Matrices & Determinants', '12M17': 'Continuity & Differentiability',
            '12M20': 'Definite Integration & Area', '12M23': '3D Geometry', '12M25': 'Linear Programming'}
CH_SHORT.update(CH_SHORT_APPLIED)

def page(title, desc, canon, body, depth, jsonld=None, og_title=None, up=None, noindex=False, raw=False, wide=False):
    up = '../' * depth if up is None else up
    if len(title) > TITLE_MAX or not title.endswith(BRAND): ERRORS.append(f'title must end with "{BRAND}" and fit {TITLE_MAX} characters: {title!r}')
    if '…' in title + desc or len(desc) > DESC_MAX: ERRORS.append(f'description longer than {DESC_MAX} characters or cut short ({len(desc)}): {desc!r}')
    if len(desc) < DESC_MIN: print(f'build_seo: note, short description ({len(desc)}): {canon}')
    body = re.sub(r'<div class="pg-table', '<div tabindex="0" role="group" aria-label="Table (scrolls sideways on small screens)" class="pg-table', body) if isinstance(body, str) else body
    return f'''<!doctype html>
<html lang="{LANG}"{' data-page="index"' if raw else ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{E(title)}</title>
{head(title, desc, canon, depth, jsonld, og_title).replace('index, follow, max-image-preview:large', 'noindex, follow') if noindex else head(title, desc, canon, depth, jsonld, og_title)}<meta name="theme-color" content="#0c1a3d">
<link rel="icon" type="image/png" sizes="32x32" href="{up}img/icon/icon-32.png?v={VER}">
<link rel="apple-touch-icon" sizes="180x180" href="{up}img/icon/pwa-180.png?v={VER}">
<link rel="manifest" href="{up}manifest.json?v={VER}">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="अंक-IT">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="preload" href="{up}vendor/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{up}vendor/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{up}site.css?v={VER}">
<link rel="stylesheet" href="{up}pwa.css?v={VER}">
<script src="{up}site.js?v={VER}"></script>
<script src="{up}pwa.js?v={VER}" defer></script>
<script src="{up}login.js?v={VER}" defer></script>
</head>
<body class="{'site' if raw else 'pg pg-wide' if wide else 'pg'}">
{body if raw else header(depth, up) + chr(10) + body + chr(10) + footer(depth, up)}
</body>
</html>
'''


OOS_INTRO = {'12M25': 'Forming linear constraints, drawing the feasible region and finding the best value of an objective function. A chapter of the CBSE, ISC and CUET-UG syllabus; it is no longer part of the JEE syllabus.',
             '12M26': 'Statements, logical connectives, truth tables, tautologies and contradictions. This chapter is no longer part of the current JEE syllabus.',
             '12M27': 'Sine and cosine rules, area, half-angle formulae and the circles related to a triangle. This chapter is no longer part of the current JEE syllabus.',
             '12M28': 'Angles of elevation and depression, and finding heights and distances with trigonometry. This chapter is no longer part of the current JEE syllabus.'}


LV = ('L1', 'L2', 'L3')
LVH = ''.join(f'<th scope="col" class="num lh l{k[1]}" title="Level {k[1]}">{k}</th>' for k in LV)
def lvcells(d):
    return ''.join(f'<td class="num lc l{k[1]}">{d.get(k, 0)}</td>' for k in LV)

def heat(rows, y0, y1, label='Exam'):
    """Compact year strip: one row per series, one small coloured cell per year (instead of a tall one-row-per-year table)."""
    years = list(range(y0, y1 + 1))
    th = ''.join(f'<th scope="col" title="{y}">&rsquo;{str(y)[2:]}</th>' for y in years)
    body = ''
    for lab, by in rows:
        vals = [int(by.get(str(y), 0)) for y in years]; mx = max(vals) or 1
        tds = ''.join(f'<td class="h{0 if v == 0 else min(4, 1 + int(3.999 * v / mx))}" title="{y}: {v}">{v if v else "&middot;"}</td>' for y, v in zip(years, vals))
        body += f'<tr><th scope="row" class="exn">{lab}</th>{tds}<td class="tot">{sum(vals)}</td></tr>'
    return f'<div class="pg-table yr"><table class="heat"><thead><tr><th scope="col">{label}</th>{th}<th scope="col" class="tot">Total</th></tr></thead><tbody>{body}</tbody></table></div>'

SHARE_FOOT = '<div class="sf-share"><span>Share अंक-IT</span><div class="share share-dark" data-share></div></div>'

def exlogo(e, up, size=40):
    return f'<img class="exlogo" src="{up}img/exams/{e[2]}.webp?v={VER}" alt="{E(e[1])} exam logo" width="{size}" height="{size}" loading="lazy">'

STUDY = re.findall(r"^  \['(\w)', '([^']*)', '([^']*)', '([^']*)', '([^']*)'\]", open('chrome.js', encoding='utf-8').read(), re.M)   # the cards of the Study menu: one list for the whole site
assert len(STUDY) == 4
MOON = '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>'
def header(depth, up=None):
    up = '../' * depth if up is None else up
    home = up or './'
    chev = svg('<path d="m6 9 6 6 6-6"/>', 16)
    grid_ico = svg('<rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/>', 20)
    def dd(label, href, panel, cls=''):
        b = f'<a class="sh-ddb" href="{href}" aria-haspopup="true" aria-expanded="false">{label} {chev}</a>' if href else f'<button type="button" class="sh-ddb" aria-haspopup="true" aria-expanded="false">{label} {chev}</button>'
        return f'<div class="sh-dd {cls}">{b}{panel}</div>'
    cards_of = lambda pg: ''.join(f'<div class="mega-card" role="none">{exlogo(e, up, 44)}<span class="mc-body"><a class="stretch" role="menuitem" href="{up}{info_url(e)}">{E(e[1])}</a>{menu_meta(e)}</span></div>' for e in ALL_EXAMS if (e in PG) == pg)
    cards, cards_pg = cards_of(False), cards_of(True)
    exams_panel = (f'<div class="sh-mega" role="menu"><div class="mega-in"><p class="mega-h">Exams we cover <span>previous-year maths questions, dates and safe scores</span></p><div class="mega-grid">{cards}</div><p class="mega-h mega-h2">After graduation <span>M.Sc., JRF, Ph.D. and M.Tech.</span></p><div class="mega-grid">{cards_pg}</div>'
                   f'<div class="mega-foot"><a class="mega-all" href="{up}exams/">View all exams &rarr;</a></div></div></div>')
    # Resources menu: six items (owner's orders, 28 and 29 Dec 2026, v1274 / v1280); "Resources" itself is no link, it only opens the menu. One icon, one name, one short line each: never a second line of text.
    def ritem(href, title, sub, cls_, ico): return f'<a role="menuitem" class="rm rm-{cls_}" href="{up}{href}"><i aria-hidden="true">{svg(ico, 20)}</i><span><b>{E(title)}</b><small>{E(sub)}</small></span></a>'
    res_panel = ('<div class="sh-panel" role="menu"><div class="pn-in pn-res">'
                 + ritem('maths', 'Chapterwise Analysis', 'Every chapter: exams, topics, levels, trends', 'an', '<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>')
                 + ritem('maths-pyqs', 'Maths Chapterwise Previous Year Questions (PYQs)', 'Choose an exam, then a chapter', 'ch', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>')
                 + ritem('maths-pyps', 'Maths Previous Year Papers (PYPs)', 'Each paper: levels, toughness, answer key', 'pp', PDF_PATH)
                 + ritem('syllabus/', 'Maths Syllabus', 'Chapters and topics of each exam', 'sy', '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM19 19v2H6M9 8h6M9 12h6"/>')
                 + ritem('marking-scheme/', 'Marking Scheme', 'Marks and negative marking of each exam', 'ms', '<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.5 12.5l2.5 2.5 4.5-5"/>')
                 + ritem('resources/important-exams/', 'Important Exams after Class 12', 'A roadmap of every maths-based exam', 'ie', '<path d="M12 3l9 5-9 5-9-5 9-5zM7 11v5c0 1 2.2 3 5 3s5-2 5-3v-5"/>')
                 + '</div></div>')
    dash = f'<a class="sh-dash" href="{up}dashboard">{grid_ico}<span>Dashboard</span></a>'   # on the right, beside Login / the round profile icon (owner's order, 27 Dec 2026)
    # Study (owner's order, 1 Jan 2027): like Resources a button without a link
    study_panel = ('<div class="sh-panel" role="menu"><div class="pn-in sm">' + ''.join(
        f'<a role="menuitem" class="sm-a sm-{k}" href="{"/" + u[1:] if "#" in u else up + u[1:]}"><i class="sm-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="29" height="29" fill="none">{d}</svg></i><span><b>{E(n)}</b><small>{E(t)}</small></span></a>' for k, n, u, t, d in STUDY) + '</div></div>')
    nav = (dd('Exams', f'{up}exams/', exams_panel) + dd('Study', '', study_panel, 'rel study') + dd('Resources', '', res_panel, 'rel')
           + f'<a href="/#plans">Plans</a><a href="/i-am-with-you">I am with you 🤗</a><a href="{up}contact/">Contact Us</a>')
    theme = f'<button type="button" class="sh-theme" data-theme-btn aria-label="Dark mode" title="Dark mode">{svg(MOON, 20)}</button>'
    login = f'<a class="sb sb-pri when-out" data-login href="#login" rel="nofollow">Login</a>'
    user = (f'<div class="sh-user when-in"><div class="sh-pf"><a class="sh-av" data-av data-profile href="{up}dashboard#/profile" aria-label="Your account" aria-haspopup="true" aria-expanded="false">&nbsp;</a><div class="pfm" role="menu"></div></div></div>')
    burger = svg('<path d="M4 7h16M4 12h16M4 17h16"/>', 22)
    return f"""<a class="skip" href="#main">Skip to content</a>
<header class="sh"><div class="swrap sh-in">
<a class="sh-logo" href="{home}" aria-label="अंक-IT Mathematics Dashboard, home"><img src="{up}{LOGO}?v={VER}" alt="अंक-IT Mathematics Dashboard logo" width="220" height="81"></a>
<nav class="sh-nav" aria-label="Main">{nav}</nav>
<div class="sh-end">{theme}{dash}{login}{user}
<details class="sh-menu"><summary aria-label="Menu">{burger}</summary><nav aria-label="Menu" data-built="js"></nav></details></div>
</div></header>"""

def footer(depth, up=None, share=False):
    up = '../' * depth if up is None else up
    a = lambda frag: '/' + frag   # sections of the home page, from every page
    ex = ''.join(f'<li><a href="{up}{info_url(e)}">{E(e[1])}</a></li>' for e in EXAMS[:4])
    return f"""<footer class="sf"><div class="swrap">
<div class="sf-grid">
<div><img src="{up}img/ankit-logo-dark-sm.png?v={VER}" alt="अंक-IT Mathematics Dashboard logo" width="139" height="52"><p>Maths practice for Class 11 and 12 and for JEE, CBSE, ISC, CUET-UG, KCET, NDA, IAT, IIT JAM, CUET-PG, CSIR-NET and GATE: a {BANK_N} question bank with full solutions, past papers from 2000, DPPs, handwritten handouts and NTA-style online tests.</p><p class="sf-h sf-fh">Follow us</p>{social_row('soc soc-foot')}{SHARE_FOOT if share else ''}</div>
<div><p class="sf-h">Explore</p><ul><li><a href="{up}learn">Learn (Tutorials)</a></li><li><a href="{up}textbook-solutions">Textbook Solutions</a></li><li><a href="{up}maths-pyqs">Chapterwise previous year questions (PYQs)</a></li><li><a href="{up}maths-pyps">Previous year papers (PYPs)</a></li><li><a href="{up}syllabus/">Maths syllabus</a></li><li><a href="{up}marking-scheme/">Marking scheme</a></li><li><a href="{up}maths">Chapterwise analysis</a></li><li><a href="{up}exams/">All exams</a></li><li><a href="{up}games/">Maths games</a></li><li><a href="{up}resources/important-exams/">Important exams after Class 12</a></li><li><a href="{a("#features")}">Feature overview</a></li><li><a href="{a("#plans")}">Plans and pricing</a></li><li><a href="{a("#faq")}">Common questions</a></li></ul></div>
<div><p class="sf-h">Company</p><ul><li><a href="{up}about/">About us</a></li><li><a href="/i-am-with-you">I am with you 🤗</a></li><li><a href="{up}contact/">Contact us</a></li><li><a href="{up}privacy/">Privacy policy</a></li><li><a href="{up}terms/">Terms of use</a></li><li><a href="{up}refund-policy/">Refund policy</a></li></ul></div>
</div>
<div class="sf-base"><span>&copy; 2027 अंक-IT Mathematics Dashboard</span><span>JEE Main · JEE Advanced · CBSE · ISC · CUET-UG · KCET · NDA · IAT · IIT JAM · CUET-PG · CSIR-NET · GATE</span></div>
</div></footer>"""

def aside(depth, current=None, up=None):
    """Owner's order, 2 Jan 2027: share, popular chapters OF THE EXAM of the page, then the exams of the same level (after Class 12, or after graduation). No selection ratio, no help box, no social box."""
    up = '../' * depth if up is None else up
    cur = ' aria-current="page"'; pg = current in [e[2] for e in PG]
    def sub(e): return f"{STATS[e[0]]['questions']:,} questions" if e[0] in STATS else 'Date, pattern and syllabus'
    ex = ''.join(f'<li><a href="{up}{info_url(e)}"{cur if e[2] == current else ""}>{exlogo(e, up, 34)}<span><b>{E(e[1])}</b><small>{sub(e)}</small></span></a></li>' for e in (PG if pg else EXAMS + CUET_IN + BOARDS))
    me = next((e for e in EXAMS + CUET_IN + BOARDS + PG if e[2] == current and e[0] in STATS), None)
    if me:
        bc = book(me[0])['by_chapter']; top = [c for c in sorted(bc, key=lambda c: -bc[c]) if c != 'PGA'][:8]
        chs, more = ''.join(f'<li><a href="/{pyqs_url(me, c)}"><span>{E(SY_SHORT.get(c, CH_NAME[c]))}</span><small>{bc[c]} Qs</small></a></li>' for c in top), ('/' + pyqs_url(me), f'All chapters of {E(me[1])}')
    else:
        chs, more = ''.join(f'<li><a href="{up}maths/{slug(c)}/"><span>{E(short(c))}</span><small>{c["m"]} Main</small></a></li>' for c in sorted(CH, key=lambda c: -c['m'])[:8]), (f'{up}maths', 'All chapters')
    pop = '' if pg and not me else f'<div class="side-box"><p class="side-title">{f"Popular chapters in {E(me[1])}" if me else "Popular chapters"}</p><ul class="side-list side-ch">{chs}</ul><a class="side-more" href="{more[0]}">{more[1]} &rarr;</a></div>'
    return (f'<aside class="pg-side" aria-label="Sidebar"><div class="side-box side-share"><p class="side-title">Share this page</p><div class="share" data-share></div></div>{pop}'
            f'<div class="side-cta"><p class="side-title">Practise free</p><p>Question bank, DPPs, past papers and tests, with full solutions.</p>'
            f'<a class="sb sb-gold when-out" data-login href="#login" rel="nofollow">Login or register</a><a class="sb sb-gold when-in" href="{up}dashboard">Open your dashboard</a></div>'
            f'<div class="side-box"><p class="side-title">{"Exams after graduation" if pg else "Exams after Class 12"}</p><ul class="side-list">{ex}</ul><a class="side-more" href="{up}exams/">All exams &rarr;</a></div></aside>')

def grid(main_html, depth, current=None, cls_='', up=None):
    return f'<div class="swrap pg-grid"><main id="main" class="pg-main {cls_}">{main_html}</main>{aside(depth, current, up)}</div>'

def tbl(head, rows, cls_='', nums=()):
    th = ''.join(h if h.startswith('<th') else f'<th scope="col"{" class=\"num\"" if i in nums else ""}>{h}</th>' for i, h in enumerate(head))
    return f'<div class="pg-table {cls_}"><table><thead><tr>{th}</tr></thead><tbody>{rows}</tbody></table></div>'

def band(crumbs, h1, sub='', kpis=(), side=''):
    """The dark heading of EVERY public page (one look since v1283): the trail, the name, one line that says what the page is for, and up to four figures. kpis: (figure, words); side: other html on the right."""
    k = '<ul class="an-kpi">' + ''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a, b in kpis) + '</ul>' if kpis else side
    return (f'<section class="pg-hero an-hero"><div class="swrap"><nav class="pg-crumbs" aria-label="Breadcrumb">{crumbs}</nav><div class="an-hd"><div class="an-hl"><h1>{h1}</h1>{f"<p>{sub}</p>" if sub else ""}</div>{k}</div></div></section>')

# ---------- the analysis pages /maths, /maths/<chapter> and /exams/<exam>/chapterwise-analysis share these pieces (owner's order, 29 Dec 2026, v1281: "make them professional") ----------
band_an = band   # the name used by the analysis pages
def an_bar(v, mx, cls_='b'):
    """A flat bar, drawn as SVG (the security policy of the site allows no style attributes)."""
    w = 0 if not v else max(1.5, 100 * v / (mx or 1))
    return f'<svg class="an-bar an-{cls_}" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><rect class="t" width="100" height="8"/><rect class="v" width="{w:.1f}" height="8"/></svg>'
def an_lv(d):
    """L1 / L2 / L3 as one bar in three colours."""
    n = sum(d.get(k, 0) for k in LV) or 1; x = 0; o = ''
    for k in LV:
        w = 100 * d.get(k, 0) / n; o += f'<rect class="l{k[1]}" x="{x:.2f}" width="{w:.2f}" height="8"/>' if w else ''; x += w
    return f'<svg class="an-bar" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><rect class="t" width="100" height="8"/>{o}</svg>'
def lv_cell(d):
    if not sum(d.get(k, 0) for k in LV): return '<td class="an-lv an-0" data-l="Levels">&ndash;</td>'
    return f'<td class="an-lv" data-l="Levels">{an_lv(d)}<span class="an-ln">' + ''.join(f'<b class="l{k[1]}" title="{t}">{d.get(k, 0):,}</b>' for k, t in zip(LV, ('Easy', 'Medium', 'Hard'))) + '</span></td>'
def bar_cell(label, txt, v, mx): return f'<td class="an-sh" data-l="{label}"><span>{txt}</span>{an_bar(v, mx)}</td>'
LV_KEY = '<ul class="an-key" aria-label="Levels"><li class="l1">L1 Easy</li><li class="l2">L2 Medium</li><li class="l3">L3 Hard</li></ul>'
HEAT_KEY = '<p class="an-key an-hk" aria-hidden="true">Fewer <i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i> More</p>'
def an_sec(id_, title, text, body, key=''):
    return f'<section class="an-s"><div class="an-sh1"><div><h2 id="{id_}">{title}</h2><p>{text}</p></div>{key}</div>{body}</section>'
def an_tbl(head, rows, cls_=''):
    """A table that becomes a list of small cards on phones (the names of the columns stand in data-l). head: (name, class)."""
    return f'<table class="an-t {cls_}"><thead><tr>'.replace(' "', '"') + ''.join(f'<th scope="col" class="{c}">{h}</th>' for h, c in head) + f'</tr></thead><tbody>{rows}</tbody></table>'
def ex_cell(e, href, small=''): return f'<th scope="row" class="exn">{exlogo(e, "/", 36)}<a href="/{href}">{E(e[1])}</a>{f"<small>{small}</small>" if small else ""}</th>'
def go_cell(href, text, label): return f'<td class="an-do"><a class="sb sb-pri" href="/{href}" aria-label="{E(label)}">{text}</a></td>'
def parts(h, toc=True):
    """The text of a page as white parts, one for every <h2> (v1283), with the list "On this page" above them."""
    p = re.split(r'(?=<h2[ >])', h); o = ''; nav = ''
    for k, x in enumerate(p[1:], 1):
        m = re.match(r'<h2(?: id="([^"]*)")?>(.*?)</h2>', x, re.S); id_ = m[1] or 'p-' + slugify(m[2]); nav += f'<a href="#{id_}">{m[2]}</a>'
        o += f'<section class="an-s"><h2 id="{id_}">{m[2]}</h2>{x[m.end():].strip()}</section>'
    return p[0] + (f'<nav class="qlinks" aria-label="On this page">{nav}</nav>' if toc and len(p) > 4 else '') + o
def slugify(s): return re.sub(r'[^a-z0-9]+', '-', re.sub(r'<[^>]+>|&\w+;', '', s).lower()).strip('-')
def an_card(title, body): return f'<section class="an-c"><h2>{title}</h2>{body}</section>'
def an_rank(items):
    """The first entries of a list with bars. items: (html name, value, text)."""
    mx = max([v for _, v, _ in items] or [1])
    return '<ol class="an-rk">' + ''.join(f'<li><span class="n">{n}</span><b>{t}</b>{an_bar(v, mx)}</li>' for n, v, t in items) + '</ol>'
def an_mix(d):
    n = sum(d.get(k, 0) for k in LV) or 1; w = {'L1': 'Easy', 'L2': 'Medium', 'L3': 'Hard'}; q = {k: 100 * d.get(k, 0) / n for k in LV}; pc = {k: int(q[k]) for k in LV}
    for k in sorted(LV, key=lambda k: pc[k] - q[k])[:100 - sum(pc.values())]: pc[k] += 1   # rounded so that the three make 100
    return an_lv(d) + '<ul class="an-mx">' + ''.join(f'<li class="l{k[1]}"><b>{pc[k] or ("&lt;1" if d.get(k, 0) else 0)}%</b><span>{w[k]}</span><small>{d.get(k, 0):,}</small></li>' for k in LV) + '</ul>'

def cta(depth, text, cur=None, exam=None):
    """'Recommended Reading': four page cards at the bottom of every public page (the page itself is left out)."""
    up = '../' * depth
    pool = []
    if exam and exam[2] == 'cbse': pool.append(('free-paper/cbse/', 'Free CBSE Class 12 maths paper', 'Take the latest board paper as a timed test, with solutions. No login.', 'book'))
    if exam:
        pool.append((info_url(exam), f'{exam[1]}: Basic Info', 'Date, countdown, pattern, unit-wise marks and pass marks.' if exam in BOARDS else 'Dates, countdown, safe scores, pattern, fees and colleges.', 'book'))
        if exam[0] in STATS: pool.append((pyqs_url(exam), f'{exam[1]}: chapterwise questions (PYQs)', 'Chapter-wise and year-wise counts with levels.', 'chart'))
        if papers_of(exam[0]): pool.append((papers_url(exam), f'{exam[1]}: previous year papers (PYPs)', 'Every paper with its levels, toughness and answer key.', 'list'))
        pool.append((f'{xdir(exam)}/marking-scheme', f'{exam[1]}: marking scheme', 'Marks, negative marking and sections, year by year.', 'cap'))
    pool += [('maths-pyqs', 'Maths chapterwise previous year questions (PYQs)', 'Choose an exam, then a chapter, a year or a topic.', 'list'), ('maths', 'Maths analysis: chapters and exams', f'{len(CH)} chapters and {D["tot_sub"]} subtopics, with question counts.', 'chart'),
             ('exams/', 'All exams we cover', 'JEE, CBSE, ISC, CUET-UG, KCET, NDA, IAT and more.', 'cap'),
             ('exams/jee-main/', 'JEE Main: Basic Info', 'Dates, safe scores, pattern, fees, seats and colleges.', 'book'),
             ('exams/kcet/', 'KCET: Basic Info', 'Dates, safe scores, pattern, seat matrix and colleges.', 'book'),
             ('exams/nda/', 'NDA: Basic Info', 'Written paper, SSB interview, vacancies and salary.', 'book'),
             ('maths-pyps', 'Maths previous year papers (PYPs)', 'Every paper: levels, toughness and answer key.', 'chart'),
             ('syllabus/', 'Maths syllabus of each exam', 'Chapters and topics, exam by exam.', 'list'),
             ('marking-scheme/', 'Marking scheme of each exam', 'Marks and negative marking, year by year.', 'cap'),
             ('resources/important-exams/', 'Important exams after Class 12', 'Every major mathematics-based entrance exam in one roadmap.', 'cap')]
    seen, picks = set(), []
    for path, t, b, ic in pool:
        if path.strip('/') == (cur or '').strip('/') or path in seen: continue
        seen.add(path); picks.append((path, t, b, ic))
    icons = {'book': BOOK, 'chart': svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', 22), 'list': svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', 22), 'cap': svg('<path d="M12 3l9 5-9 5-9-5 9-5zM7 12v5c0 1 2.2 3 5 3s5-2 5-3v-5"/>', 22)}
    cards = ''.join(f'<li class="rr-card"><span class="rr-ico">{icons[ic]}</span><span class="rr-body"><a class="stretch" href="{up}{path}">{E(t)}</a><small>{E(b)}</small></span><i class="rr-go" aria-hidden="true">&rarr;</i></li>' for path, t, b, ic in picks[:4])
    return f'<section class="rr"><h2>Recommended Reading</h2><ul class="rr-grid">{cards}</ul></section>'

# ---------- chapter pages ----------
# Titles are written the way students search (owner's order, 25 Dec 2026): "3D Geometry JEE Main PYQs with Solutions"
CH_SEARCH = {'11M1': 'Basic Maths', '11M2': 'Sets & Relations', '11M6': 'Sequence and Series', '11M7': 'Permutation & Combination', '12M14': 'Inverse Trigonometry', '12M15': 'Matrices & Determinants',
             '12M17': 'Continuity & Differentiability', '12M18': 'Application of Derivatives', '12M20': 'Definite Integration', '12M23': '3D Geometry', '12M22': 'Vector Algebra'}
QMAN = json.load(open('.github/scripts/q-manifest.json', encoding='utf-8')) if os.path.exists('.github/scripts/q-manifest.json') else {}   # facts of the /q/ pages (build_questions.py)
TOPQ = 10
def top_questions(code):
    """The 10 most important JEE Main / JEE Advanced questions of a chapter (owner's order, 25 Dec 2026): asked again in the most papers first, then the newest; of the copies of one question only one."""
    rows = sorted((k for k, v in QMAN.items() if v['c'] == code and v['e'] in ('JEE Main', 'JEE Advanced')), key=lambda k: (-QMAN[k]['n'], -QMAN[k]['y'], QMAN[k]['id']))
    out, seen = [], set()
    for k in rows:
        f = f'q/{k}.html'
        if k in seen or not os.path.exists(f): continue
        h = open(f, encoding='utf-8').read()
        if f'<link rel="canonical" href="{SITE}/q/{k}">' not in h: continue   # an exact copy: search engines get the oldest copy's page
        seen.add(k); seen.update(re.findall(r'class="qp-repq" data-q="([^"]+)"', h)); out.append(k)
        if len(out) == TOPQ: break
    return out
def snippet(q, limit=230):
    """The start of a question for the sidebar widget: formulas stay as \\( \\) text (q.js draws them) and are never cut in the middle; tables and pictures are left out."""
    t = re.sub(r'\{\{(?:figure|solfig)\}\}', '', str(q)); t = re.sub(r'^Para:\s*', '', t); t = t.replace('**', '')   # bold marks are not drawn in a snippet
    t = re.sub(r'\\\[(?:(?!\\\]).)*?\\begin\{array\}.*?\\end\{array\}\s*\\\]', ' … ', t, flags=re.S)
    t = re.sub(r'\\\)[ \t]*\n\s*\\\(', r'\\), \\(', t)   # equations on lines of their own: a comma between them in the one-line text
    t = re.sub(r'\s+', ' ', t).strip()
    out, n = [], 0
    for part in re.split(r'(\\\(.*?\\\)|\\\[.*?\\\])', t, flags=re.S):
        atoms = [part] if part.startswith('\\(') or part.startswith('\\[') else re.findall(r'\s*\S+\s*', part)
        for a in atoms:
            if n + len(a) > limit and out: return ''.join(out).rstrip() + ' …'
            out.append(a); n += len(a)
    return ''.join(out).strip()
def sim_js(h, v):
    """The scripts of the simulations on a page of Learn (sims/engine.js and the file of the chapter)."""
    m = re.search(r'rel="canonical" href="[^"]*/learn/[a-z-]+/([a-z-]+)', h) if 'data-sim="' in h else None
    return (f'sims/engine.js{v}', f'sims/{m[1]}.js{v}') if m else ()
def maths_shell(h):
    """A page with formulas (the first lines of the 10 questions): KaTeX and q.js, and the style permission KaTeX needs (the same as the /q/ pages)."""
    if 'class="qp-hubl ch-top' not in h and 'class="cq"' not in h and 'class="ln-art' not in h: return h
    v = f'?v={VER}'
    return h.replace("style-src 'self';", "style-src 'self' 'unsafe-inline';").replace('connect-src ', "connect-src 'self' ").replace('</head>', f'<link rel="stylesheet" href="/katex-q.css{v}">\n' + ''.join(f'<script src="/{x}" defer></script>\n' for x in ('vendor/katex-0.16.22.min.js', 'vendor/katex-auto-render-0.16.22.min.js', f'mathfit.js{v}', f'opts.js{v}', f'q.js{v}', f'learn.js{v}' if 'class="ln-art' in h else f'chq.js{v}') + sim_js(h, v)) + '</head>', 1)
def know_box(title, text, href, btn, attr=''):
    """The green box that leads from the questions to the analysis and back (owner's order, 29 Dec 2026, v1277)."""
    return f'<div class="know"{attr}><div><b>{E(title)}</b><span>{E(text)}</span></div><a class="know-btn" href="{href}">{BOOK}{E(btn)}{ARROW}</a></div>'
CARE_URLS = []   # filled by build_care.py
LEARN_URLS = []; TEXTBOOK_URLS = []   # filled by build_learn.py and build_textbook.py
def subtopics(code):
    """[(code, name)] of a chapter, from jee-subtopics.json."""
    return [(x['topic_code'], x['topic']) for x in json.load(open('.github/scripts/jee-subtopics.json', encoding='utf-8'))[code]]
def topic_slug(t): return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')   # ?topic= of a question list: the same rule in chq.js
LEARN_DIR = '.github/scripts/learn'
LEARN = {f[:-3].split('-', 1)[0]: f[:-3].split('-', 1)[1] for f in sorted(os.listdir(LEARN_DIR)) if re.fullmatch(r'1[12]M[0-9]+-[a-z-]+[.]md', f)} if os.path.isdir(LEARN_DIR) else {}   # chapters whose class notes are written: {'11M10': 'circle'}
LEARN_B = {}   # the same for the exams of the NCERT books and for ISC (owner's order, 1 Jan 2027): {'12N10': ('learn/ncert/vector-algebra', 'Vector Algebra'), '12I21': ('learn/isc/vectors', 'Vectors')}
for _f in sorted(os.listdir(LEARN_DIR)) if os.path.isdir(LEARN_DIR) else []:
    _m = re.fullmatch(r'(1[12]N[0-9]+)-([a-z-]+)[.]md', _f)
    if _m:
        import board_syllabus as _BS
        LEARN_B[_m[1]] = (f'learn/ncert/{_m[2]}', _BS.NAME[_m[1]])
        for _k in re.findall(r'(?m)^isc (\w+):', open(f'{LEARN_DIR}/{_f}', encoding='utf-8').read()): LEARN_B[_k] = (f'learn/isc/{slugify(_BS.NAME[_k])}', _BS.NAME[_k])
    _m = re.fullmatch(r'(JAM[0-9]+)-([a-z-]+)[.]md', _f)   # an exam after graduation (owner's order, 2 Jan 2027)
    if _m: LEARN_B[_m[1]] = (f'learn/iit-jam-cuet-pg/{_m[2]}', PGS.CH[_m[1]]['name'])
def more_box(e, code, ch, topic, paper='', head='Want more questions like this?', store=None, name=None, study=True):
    """The box with six buttons, three in a row, under every question and every lesson (owner's order, 30 Dec 2026, v1291): exam PYQs, chapter PYQs, topic PYQs, handouts (only in the dashboard), Learn, the whole paper.
    e = the exam's row in ALL_EXAMS; code / ch = the chapter as this exam names it; store = the storage chapter (handouts and Learn), name = its name; paper = address of the whole paper."""
    store = store or code; nm = name or CH_NAME.get(store, ch); u = pyqs_url(e, code); has = store in CH_SLUG
    b = [(f'/{pyqs_url(e)}', f'{e[1]} PYQs', ''), (f'/{u}', f'{ch} PYQs', '')]
    if topic: b.append((f'/{u}&amp;topic={topic_slug(topic)}', f'{topic} PYQs', ''))
    if code not in PGS.CH: b.append((f'/dashboard#d/handouts{"/" + store if has else ""}', f'{nm} Handouts' if has else 'All Handouts', ''))
    if study and code in LEARN_B: b.append((f'/{LEARN_B[code][0]}', f'Study {LEARN_B[code][1]}', ''))
    elif code in PGS.CH: pass   # no handouts for the exams after graduation, and Learn only for a chapter that is written
    elif study: b.append((f'/learn/jee/{LEARN[store]}', f'Study {nm}', '') if store in LEARN else ('/learn', f'Study {nm}', '<small>Notes coming soon</small>'))
    if paper: b.append((f'/{paper}', 'See the Whole Paper', ''))
    return f'<section class="qp-cta mbox"><h2>{E(head)}</h2><p class="mbox-g">' + ''.join(f'<a href="{h}"><b>{E(t)}</b>{s}</a>' for h, t, s in b) + '</p></section>'
def pdf_box(e):
    """The golden card under the green one (owner's order, 29 Dec 2026, v1285): chapterwise and topicwise PDFs of past questions (with the answer key) are free for every account; after the login the dashboard opens this exam."""
    nx = '#d/pyq/' + {'cbse': 'cbse-12', 'isc': 'isc-12'}.get(e[2], e[2]); btn = lambda c, a, t: f'<a class="know-btn {c}" {a}>{t}{ARROW}</a>'
    return (f'<div class="know know-g"><div><b>Want to download chapterwise PYQs as a PDF?</b><span>Login or sign up free: no Premium needed. Download chapterwise and topicwise PDFs of {E(e[1])} questions with the answer key.</span></div>'
            + btn('when-out', f'data-login data-next="{nx}" href="/?login=1" rel="nofollow"', 'Login / Sign up free') + btn('when-in', f'href="/dashboard{nx}"', 'Download PDFs') + '</div>')
def cq_shell(lst, head, text, attr=''):
    """The question list of a page: the page holds only the buttons, chq.js reads the light list (chapter_lists.py) and shows 10 questions at a time from their own /q/ pages. PAST PAPERS only."""
    return (f'<section class="cq" id="questions" data-list="/{lst}?v={VER}"{attr}><h2>{E(head)}</h2><p>{text}</p><div class="cq-f" hidden></div><p class="cq-n" role="status"></p><ol class="cq-l"></ol>'
            '<button type="button" class="sb sb-pri sb-lg cq-more" hidden>Show 10 more questions</button><noscript><p>Turn on JavaScript to see the questions.</p></noscript></section>')
def chapter_list(c): return json.load(open(f'maths/list/{c["code"]}.json', encoding='utf-8'))
def topic_heat(c):
    """Subtopic by exam: how many past-paper questions of each subtopic every exam has asked (the same colours as the year strips)."""
    d = chapter_list(c); by = {rslug(e): e for e in CH_EXAMS}; ex = [x for x in by if x in d['e']]; n = {}
    for x in d['r']: k = (x[5], d['e'][x[1]]); n[k] = n.get(k, 0) + 1
    tot = {t: sum(n.get((t, x), 0) for x in ex) for t in range(len(d['t']))}; mx = {x: max(n.get((t, x), 0) for t in tot) for x in ex}
    body = ''.join(f'<tr><th scope="row">{E(d["t"][t])}</th>' + ''.join((lambda v: f'<td class="h{0 if not v else min(4, 1 + int(3.999 * v / mx[x]))}">{v or "&middot;"}</td>')(n.get((t, x), 0)) for x in ex) + f'<td class="tot">{tot[t]}</td></tr>' for t in sorted(tot, key=lambda t: -tot[t]))
    body += '<tr><th scope="row">Total</th>' + ''.join(f'<td class="tot">{sum(n.get((t, x), 0) for t in tot)}</td>' for x in ex) + f'<td class="tot">{len(d["r"])}</td></tr>'
    th = ''.join(f'<th scope="col">{exlogo(by[x], "/", 26)}<br>{E(by[x][1].replace(" Class 12", ""))}</th>' for x in ex)
    return an_sec('topics-exams', 'Which exam asks which subtopic', 'Past-paper questions of each subtopic in every exam. The darker the cell, the more that exam likes the subtopic.',
            f'<div class="pg-table yr"><table class="heat heat-t"><thead><tr><th scope="col">Subtopic</th>{th}<th scope="col" class="tot">All</th></tr></thead><tbody>{body}</tbody></table></div>', HEAT_KEY)
def chapter_page(i, c):
    n = int(c['no']); prev = CH[i - 1] if i > 0 else None; nxt = CH[i + 1] if i < len(CH) - 1 else None
    name = short(c); cl = cls(c)
    sh = CH_SHORT.get(c['code'], name)
    sn = CH_SEARCH.get(c['code'], name); title = pick_title(f'{sn}: JEE Weightage & PYQ Analysis', f'{sn} Weightage & PYQ Analysis', f'{sn} PYQ Analysis')
    lead = lambda n_: f'{n_} (Class {cl} maths): {len(c["subs"])} subtopics, with {c["m"]} JEE Main and {c["a"]} JEE Advanced previous-year questions tagged {Y0}–{Y1}.'
    desc = compose(lead(name) if len(lead(name)) <= 125 else lead(sh), 'Trends of every exam.', 'Free on अंक-IT.')
    links = ''
    if prev: links += f'<a class="pg-prev" href="/maths/{slug(prev)}">&larr; {E(short(prev))}</a>'
    if nxt: links += f'<a class="pg-next" href="/maths/{slug(nxt)}">{E(short(nxt))} &rarr;</a>'
    have = [e for e in CH_EXAMS if c['code'] in STATS[e[0]]['chapters']]
    ex_rows = ''; none = []; share = {e[2]: 100 * STATS[e[0]]['chapters'][c['code']]['questions'] / STATS[e[0]]['questions'] for e in have}; mxs = max(share.values())
    for e in CH_EXAMS:
        if e not in have:
            if e not in EXAMS: continue   # CUET-UG and CBSE papers hold the Class 12 syllabus only
            none.append(e[1]); ex_rows += f'<tr><th scope="row" class="exn">{exlogo(e, "/", 32)}{E(e[1])}</th><td class="num" data-l="Questions">0</td>{bar_cell("Share", "0%", 0, 1)}<td class="num" data-l="Per paper">0</td>{lv_cell({})}<td class="nw" data-l="Years">{yr_span(STATS[e[0]])}</td><td></td></tr>'
            continue
        d = STATS[e[0]]['chapters'][c['code']]; ys = sorted(int(y) for y in d['by_year'])
        ex_rows += f'<tr><th scope="row" class="exn">{exlogo(e, "/", 32)}<a href="/{pyqs_url(e)}?chapter={ch_page(e, c["code"])}">{E(e[1])}</a></th><td class="num" data-l="Questions">{d["questions"]}</td>{bar_cell("Share", f"{share[e[2]]:.1f}%", share[e[2]], mxs)}<td class="num" data-l="Per paper">{d["questions"] / STATS[e[0]]["papers"]:.1f}</td>{lv_cell(d["by_level"])}<td class="nw" data-l="Years">{ys[0] if ys[0] == ys[-1] else f"{ys[0]}–{ys[-1]}"}</td><td class="an-do"><a class="sb sb-pri" href="/{pyqs_url(e)}?chapter={ch_page(e, c["code"])}" aria-label="Practise the {E(e[1])} questions">Practise</a></td></tr>'
    by_exam = an_sec('by-exam', 'Questions by exam', 'Share is the part of all maths questions of that exam, per paper the average number in one paper. Practise opens the questions of the exam with answers and solutions. Exams that follow the NCERT books can name and count the chapter differently.',
                     an_tbl((('Exam', ''), ('Questions', 'num'), ('Share', 'an-w'), ('Per paper', 'num'), ('Levels', 'an-w'), ('Years', ''), ('', '')), ex_rows)
                     + (f'<p class="pg-fine">0 means that none of the {" and ".join(none)} papers in our bank has a question from this chapter.</p>' if none else ''), LV_KEY)
    modern = [(f'{exlogo(e, "/", 24)}{E(e[1])}', STATS[e[0]]['chapters'].get(c['code'], {}).get('by_year', {})) for e in CH_EXAMS if (e in have or e in EXAMS) and STATS[e[0]]['last'] >= 2013]
    legacy = [(f'{exlogo(e, "/", 24)}{E(e[1])}', STATS[e[0]]['chapters'].get(c['code'], {}).get('by_year', {})) for e in CH_EXAMS if (e in have or e in EXAMS) and STATS[e[0]]['last'] < 2013]
    trend = an_sec('years', 'Year-wise trend', 'Questions of this chapter in every exam and year.', (heat(modern, 2013, Y1) if modern else '') + ('<h3>Earlier exams, before 2013</h3>' + heat(legacy, 2000, 2012) if legacy else ''), HEAT_KEY)
    crumbs, bc = trail(('Chapterwise Analysis', 'maths'), (name, f'maths/{slug(c)}'))
    lst = chapter_list(c); total = len(lst['r']); tn = {}
    for x in lst['r']: tn[x[5]] = tn.get(x[5], 0) + 1
    mix = {k: sum(STATS[e[0]]['chapters'][c['code']]['by_level'].get(k, 0) for e in have) for k in LV}
    glance = ('<div class="an-g an-g2">' + an_card('Most asked subtopics', an_rank([(E(lst['t'][t]), v, f'{v}') for t, v in sorted(tn.items(), key=lambda kv: -kv[1])[:4]]))
              + an_card('How hard the questions are', an_mix(mix)) + '</div>')
    main = f"""{know_box('Want to practise the PYQs of this chapter?', f'{total:,} questions of {len(have)} exams with answers and solutions: choose your exam.', '#by-exam', 'Choose your exam')}
{by_exam}
{glance}
{topic_heat(c)}
{trend}
{cta(2, f"Solve {name} questions chapter-wise with full solutions, take NTA-style online tests and see your rank. The question bank, previous-year papers, DPPs and handouts are inside after you sign in.")}
<nav class="pg-pn" aria-label="Chapters">{links}</nav>"""
    body = band_an(crumbs, f'{E(name)}: Chapter Analysis', f'<b>Class {cl} &middot; Chapter {n} of {len(CH)}</b>{E(INTRO[n])}', ((f'{total:,}', f'questions in {len(have)} exams'), (f'{c["m"]:,}', 'in JEE Main'), (f'{c["a"]:,}', 'in JEE Advanced'), (len(c['subs']), 'subtopics'))) + '\n' + grid(main, 2)
    ld = [bc,
          {'@context': 'https://schema.org', '@type': 'WebPage', 'name': f'{name}: chapter analysis', 'description': desc, 'url': url(c),
           'inLanguage': LANG, 'isPartOf': {'@type': 'WebSite', 'name': 'अंक-IT Mathematics Dashboard', 'url': SITE + '/'}}]
    return page(title, desc, url(c), body, 2, ld, wide=True)

def analysis_hub():
    """/maths, opened by the menu item "Chapterwise Analysis" (owner's orders, 29 Dec 2026, v1279 / v1280): ONLY the names of all chapters, the exams and the links to every analysis page. No question lists here: those start at /maths-pyqs."""
    title = pick_title('Maths Chapterwise Analysis: All Chapters, All Exams', 'Maths Chapterwise Analysis of All Exams')
    desc = compose(f'Analysis of all {len(CH)} maths chapters of Class 11 and 12: how many questions {len(CH_EXAMS)} exams asked, with subtopics, levels and year-wise trends.', 'Free on अंक-IT.')
    crumbs, bc = trail(('Chapterwise Analysis', 'maths'))
    n = lambda e, c: STATS[e[0]]['chapters'].get(c['code'], {}).get('questions', 0)
    mx = {e[2]: max(n(e, c) for c in CH) for e in CH_EXAMS}
    th = ''.join(f'<th scope="col">{exlogo(e, "/", 26)}<br>{E(e[1].replace(" Class 12", ""))}</th>' for e in CH_EXAMS)
    def row(c):
        return (f'<tr><th scope="row"><a href="/maths/{slug(c)}">{E(short(c))}</a></th>' + ''.join((lambda v: f'<td class="h{0 if not v else min(4, 1 + int(3.999 * v / mx[e[2]]))}">{v or "&middot;"}</td>')(n(e, c)) for e in CH_EXAMS)
                + '</tr>')
    total = '<tbody class="an-tot"><tr><th scope="row">Total</th>' + ''.join(f'<td class="tot">{sum(n(e, c) for c in CH):,}</td>' for e in CH_EXAMS) + '</tr></tbody>'   # one total for each exam, none for a chapter (owner's order, 29 Dec 2026, v1286)
    chs = (f'<div class="pg-table yr"><table class="heat heat-t"><thead><tr><th scope="col">Chapter</th>{th}</tr></thead>'
           + ''.join(f'<tbody id="class-{k}"><tr class="an-gr"><th scope="rowgroup" colspan="{len(CH_EXAMS) + 1}">Class {k}</th></tr>{"".join(row(c) for c in CH if cls(c) == k)}</tbody>' for k in ('11', '12')) + total + '</table></div>')
    def card(e):
        s = STATS[e[0]]; t, d = max(book(e[0])['chapters'].items(), key=lambda kv: kv[1]['questions'])
        return (f'<li class="an-e"><div class="an-eh">{exlogo(e, "/", 42)}{ARROW}</div><h3><a class="stretch" href="/{ana_url(e)}">{E(e[1])}</a></h3><p>{yr_span(s, "&ndash;")}</p>'
                f'<dl><div><dt>Papers</dt><dd>{s["papers"]}</dd></div><div><dt>Questions</dt><dd>{s["questions"]:,}</dd></div><div class="w"><dt>Most asked chapter</dt><dd>{E(CH_SHORT.get(t, CH_NAME[t]))}</dd></div></dl>{an_lv(s["by_level"])}</li>')
    ex = ''.join(card(e) for e in Q_EXAMS)
    main = f"""{an_sec('exams', 'Analysis of each exam', 'Open an exam to see the weight, the topics and the year-wise trend of each of its chapters.', f'<ul class="an-es">{ex}</ul>', LV_KEY)}
{an_sec('chapters', 'Analysis of each chapter', 'Open a chapter for its subtopics, levels and year-wise trend. The numbers are its past-paper questions in the school-level exams; a darker cell means that the exam asks the chapter more often.', chs, HEAT_KEY)}"""
    ld = [bc, {'@context': 'https://schema.org', '@type': 'ItemList', 'name': 'Maths chapters', 'itemListElement': [{'@type': 'ListItem', 'position': k + 1, 'name': short(c), 'url': url(c)} for k, c in enumerate(CH)]}]
    return page(title, desc, f'{SITE}/maths', band_an(crumbs, 'Maths Chapterwise Analysis', 'Which chapters every exam asks, how often and how hard: counted from real past papers, question by question.', ((len(CH), 'chapters'), (len(Q_EXAMS), 'exams'), (sum(STATS[e[0]]['papers'] for e in Q_EXAMS), 'past papers'), (f'{sum(STATS[e[0]]["questions"] for e in Q_EXAMS):,}', 'questions'))) + '\n' + grid(main, 1), 1, ld, wide=True)

def pyqs_hub():
    """/maths-pyqs: "Maths Chapterwise Previous Year Questions (PYQs)" (owner's order, 29 Dec 2026, v1279): like /maths-pyps the student ONLY chooses an exam here, never a chapter; the chapter is chosen on the exam's page."""
    title = pick_title('Maths Chapterwise PYQs with Solutions, All Exams')
    total = sum(STATS[e[0]]['questions'] for e in Q_EXAMS)
    desc = compose(f'{total:,} maths previous-year questions with solutions, chapter by chapter: JEE Main, JEE Advanced, CUET-UG, CBSE, ISC, NDA, KCET, IAT and more.', 'Free on अंक-IT.')
    crumbs, bc = trail(('Maths PYQs', 'maths-pyqs'))
    mx = max(STATS[e[0]]['questions'] for e in Q_EXAMS)
    ex = ''.join(f'<tr>{ex_cell(e, pyqs_url(e))}{bar_cell("Questions", f"{STATS[e[0]]['questions']:,}", STATS[e[0]]["questions"], mx)}<td class="num" data-l="Papers">{STATS[e[0]]["papers"]}</td><td class="nw" data-l="Years">{yr_span(STATS[e[0]])}</td>{lv_cell(STATS[e[0]]["by_level"])}{go_cell(pyqs_url(e), "Practise", E(e[1]) + ": chapterwise questions")}</tr>' for e in Q_EXAMS)
    main = f"""{an_sec('exams', 'Choose an exam', 'Its page lets you pick the chapter, the year, the topic and the level.', an_tbl((('Exam', ''), ('Questions', 'an-w'), ('Papers', 'num'), ('Years', 'nw'), ('Levels', 'an-w'), ('', '')), ex), LV_KEY)}
{related('/', ('maths-pyps', 'Maths previous year papers (PYPs)'), ('maths', 'Chapterwise analysis of all exams'), ('syllabus', 'Maths syllabus of each exam'), ('exams', 'All exams we cover'))}"""
    kp = ((f'{total:,}', 'questions'), (len(Q_EXAMS), 'exams'), (sum(STATS[e[0]]['papers'] for e in Q_EXAMS), 'past papers'), (len(CH), 'chapters'))
    ld = [bc, {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': title, 'url': f'{SITE}/maths-pyqs', 'description': desc, 'inLanguage': LANG}]
    body = re.sub(r'<div class="side-box"><p class="side-title">Popular chapters[^<]*</p>.*?</div>', '', grid(main, 1), flags=re.S)   # no chapter names on this page, not even in the sidebar
    return page(title, desc, f'{SITE}/maths-pyqs', band(crumbs, 'Maths Chapterwise Previous Year Questions (PYQs)', 'Every past-paper question with its answer and full solution, free to read.', kp) + '\n' + body, 1, ld, wide=True)

# ---------- exam pages ----------
# ---------- exam guide pages: /exams/<exam>/about/ ----------
def fold(id_, head, body, open_=False, cls='', small=''):
    """One part of a long page that opens and closes with a click (owner's order, 29 Dec 2026, v1278: "use these wherever pages are long"). site.js opens the part named in the address (#id), adds "Open all"
    to a page with four or more parts and opens them for the print. The text stays in the page, so search engines read it."""
    return f'<details class="pw-y fold {cls}"' + (f' id="{id_}"' if id_ else '') + (' open' if open_ else '') + f'><summary><h2>{head}' + (f'<small>{small}</small>' if small else '') + f'</h2></summary><div class="fold-b">{body}</div></details>'
def fold_h2(h, first=True):
    """Every <h2 id="..."> part of some HTML becomes a fold; the first one is open."""
    p = re.split(r'<h2 id="([^"]+)">(.*?)</h2>', h, flags=re.S)
    return p[0] + ''.join(fold(p[i], p[i + 1], p[i + 2], first and i == 1) for i in range(1, len(p), 3))
def gd_fold(i, head, body): return fold('selection-ratio' if 'Selection Ratio' in head else f'sec{i}', f'<span class="gd-ico">{svg(GD_ICONS[(i - 1) % len(GD_ICONS)], 20)}</span><span class="gd-t">{E(head)}</span>', body, i == 1, 'gd-f')

# ---------- selection ratio (owner's order, 2 Jan 2027): how many clear the exam, how many get a seat. Numbers in selection.json (change them every season); the ratios are counted here ----------
SEL = json.load(open('.github/scripts/selection.json', encoding='utf-8'))
def inr(n): s = str(int(n)); return s if len(s) < 4 else re.sub(r'(?<=\d)(?=(\d\d)+$)', ',', s[:-3]) + ',' + s[-3:]
def one_in(a, b):
    x = a / b; return f'1 in {inr(round(x, -1 if x >= 1000 else None))}' if x >= 9.5 else f'1 in {x:.1f}'.replace('.0', '') if x >= 1.5 else f'{100 * b / a:.0f} in 100'
def sel_body(sl):
    """A row of selection.json: words, candidates, selected, flag (1 = the second number is an estimate, 2 = the first, 3 = both). Three columns only, so the ratio is seen on a phone without swiping."""
    x = SEL[sl]; ab = lambda n, on: ('about ' if on else '') + inr(n)
    def row(lv, t, a, b, f=0, of=True):
        p = 100 * b / a
        return (f'<tr><th scope="row">{f"<em>{E(lv)}</em>" if lv else ""}{E(t)}{f"<small>of {ab(a, f & 2)} candidates</small>" if of else ""}</th><td class="num">{ab(b, f & 1)}</td><td class="num"><b>{one_in(a, b)}</b><small>{p:.{2 if p < 1 else 1 if p < 10 else 0}f}%</small></td></tr>')
    num = lambda *a: [f'<th scope="col" class="num">{t}</th>' for t in a]
    h = f'<p>The selection ratio says how many candidates compete for one place. Numbers of {E(x["year"])}.</p>'
    if x['clear']: h += '<h3>To clear the exam</h3>' + tbl(['Step', *num('Cleared', 'Ratio')], ''.join(row('', *r) for r in x['clear']), 'sel')
    if x['col']:
        c = x.get('cols', ['Level', 'Colleges', 'Seats']); r0 = x['col'][0]
        h += f'<h3>{x.get("h2", "To get into a college")}</h3><p>Counted from {ab(r0[2], (r0[4] if len(r0) > 4 else 0) & 2)} candidates who wrote the exam.</p>' + tbl([c[1], *num(c[2], 'Ratio')], ''.join(row(*(r + [0])[:5], of=False) for r in x['col']), 'sel')
    return h + f'<p>{E(x["note"])}</p>' + ('<p class="pg-fine">Seats are also divided by category (OPEN, OBC-NCL, SC, ST, EWS), so your own ratio can be different. Compiled from official results and public reports.</p>' if x['col'] and 'cols' not in x and sl != 'nda' else '<p class="pg-fine">Compiled from official results and public reports.</p>')
def sel_all(order):
    """The comparison table of /exams."""
    def cell(l, v): return f'<td data-l="{l}"><b>{one_in(*v[1:3])}</b><small>{E(v[0])}</small></td>' if v else f'<td class="sel-no" data-l="{l}">&ndash;</td>'
    def row(e):
        x = SEL[e[2]]; c = [v[1:] for v in x['col']]; no = '<td data-l="To clear the exam"><b>No pass mark</b><small>Everybody gets a rank or a score</small></td>'
        return f'<tr>{ex_cell(e, info_url(e) + "#selection-ratio")}{cell("To clear the exam", x["clear"][0]) if x["clear"] else no}{cell("Top or good colleges", c[0] if c and "cols" not in x else None)}{cell("Any seat", c[-1] if len(c) > 1 and "cols" not in x else None)}</tr>'
    return an_tbl((('Exam', ''), ('To clear the exam', ''), ('Top or good colleges', ''), ('Any seat', '')), ''.join(row(e) for e in order if SEL.get(e[2], {}).get('clear') or SEL.get(e[2], {}).get('col')), 'sel-t')

def trail(*items):
    """The line "Home > Exams > JEE Main > Chapterwise (PYQs)" above a heading and the same trail for search engines. items: (name, address without the site); the last one is the open page.
    A page below /exams/<exam> always names Exams and the exam first (owner's order, 29 Dec 2026)."""
    items = [('Home', '/'), *((n, '/' + u.strip('/')) for n, u in items)]
    return ' &rsaquo; '.join([f'<a href="{u}">{E(n)}</a>' for n, u in items[:-1]] + [f'<span aria-current="page">{E(items[-1][0])}</span>']), crumb_ld(*items)
def exam_trail(name, xs, *items):
    """xs = the folder of the exam ("jee-main");"""
    return trail(('Exams', 'exams'), (name, f'exams/{xs}'), *items)

def gd_cell(c):
    if isinstance(c, dict): return '<ul class="gd-ul">' + ''.join(f'<li>{E(x)}</li>' for x in c['list']) + '</ul>'
    return E(c)

def gd_table(t):
    head, rows = t[0], t[1:]
    span = {}   # an empty cell continues the cell above it (merged cells in the PDF)
    last = {}
    for ri, r in enumerate(rows):
        for ci, c in enumerate(r):
            if c == '' and ci in last: span[last[ci]] = span.get(last[ci], 1) + 1; r[ci] = None
            else: last[ci] = (ri, ci)
    th = ''.join(f'<th scope="col">{gd_cell(h)}</th>' for h in head)
    body = ''
    for ri, r in enumerate(rows):
        tds = ''
        for ci, c in enumerate(r):
            if c is None: continue
            rs = span.get((ri, ci), 1); at = f' rowspan="{rs}"' if rs > 1 else ''
            tds += (f'<th scope="row"{at}>{gd_cell(c)}</th>' if ci == 0 else f'<td{at}>{gd_cell(c)}</td>')
        body += f'<tr>{tds}</tr>'
    short = all(isinstance(r[0], str) and len(r[0]) <= 10 for r in rows)   # a narrow first column (#, Step, Day) stays narrow
    return f'<div class="pg-table gd-tbl{" gd-n1" if short else ""}"><table><thead><tr>{th}</tr></thead><tbody>{body}</tbody></table></div>'

def gd_blocks(blocks):
    return ''.join(f'<p>{E(b["p"])}</p>' if 'p' in b else gd_table(b['table']) for b in blocks)

GD_ICONS = ['<path d="M9 12l2 2 4-4M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/>', '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', '<path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', '<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/>', '<path d="M12 3l9 5-9 5-9-5 9-5zM7 12v5c0 1 2.2 3 5 3s5-2 5-3v-5"/>', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '<path d="M4 4h16v16H4zM4 10h16M10 4v16"/>']

OFFICIAL = {'jee-main': [('NTA JEE Main (official site)', 'https://jeemain.nta.nic.in/'), ('JoSAA counselling', 'https://josaa.nic.in/')],
            'jee-advanced': [('JEE Advanced (official site)', 'https://jeeadv.ac.in/'), ('JoSAA counselling', 'https://josaa.nic.in/')],
            'nda': [('UPSC (official site)', 'https://upsc.gov.in/')],
            'kcet': [('Karnataka Examinations Authority (official site)', 'https://cetonline.karnataka.gov.in/kea/')],
            'iat': [('IISER admissions (official site)', 'https://iiseradmission.in/')]}

# Important dates. Only dates the owner supplied or the exam body has announced are shown; every other exam says the date is not announced yet.
DATES = {'jee-main': {
    'title': 'JEE Main 2027: important dates (NTA schedule)', 'cols': ['Event', 'Session 1 (January 2027)', 'Session 2 (April 2027)'], 'bold': ('Dates of examination',),
    'rows': [('Online submission of application form', '24 October 2026 to 22 November 2026 (up to 11:50 P.M.)', '05 January 2027 to 03 February 2027 (up to 11:50 P.M.)'),
             ('Last date for successful transaction of the prescribed application fee', '22 November 2026 (up to 11:50 P.M.)', '03 February 2027 (up to 11:50 P.M.)'),
             ('Submission of the online application form with late fee', '23 November 2026 to 26 November 2026 (up to 11:50 P.M.). (An additional late fee of Rs. 500 is payable over and above the applicable category-wise examination fee. The late fee shall be uniform for all categories of candidates, irrespective of the examination fee applicable to their respective categories.)', '04 February 2027 to 07 February 2027 (up to 11:50 P.M.). (An additional late fee of Rs. 500 is payable over and above the applicable category-wise examination fee. The late fee shall be uniform for all categories of candidates, irrespective of the examination fee applicable to their respective categories.)'),
             ('Correction in particulars of the online application form', '27 November 2026 to 29 November 2026 (up to 11:50 P.M.)', '08 February 2027 to 10 February 2027 (up to 11:50 P.M.)'),
             ('City intimation slip', '30 December 2026', '12 March 2027'),
             ('Downloading admit cards from the NTA website', '13 January 2027', '25 March 2027'),
             ('Dates of examination', '20, 21, 22, 23, 24 and 28 January 2027', '2, 3, 4, 5, 6 and 7 April 2027'),
             ('Display of the question paper attempted by the candidate and answer keys for inviting challenges', 'Will be displayed on the NTA website', 'Will be displayed on the NTA website')],
    'note': 'This is the schedule published by NTA for JEE Main 2027. Dates can change, so confirm on the official website.'},
 'kcet': {'title': 'KCET 2027: important dates (KEA calendar)', 'cols': ['Event', 'Date and time'], 'bold': ('Mathematics',),
    'rows': [('Online application', '10 January 2027 to 10 February 2027'), ('Kannada language test (only for those who need it)', 'Thursday, 15 April 2027, 10:30 A.M. to 11:30 A.M.'), ('Physics', 'Friday, 16 April 2027, 10:30 A.M. to 11:50 A.M.'), ('Chemistry', 'Friday, 16 April 2027, 2:00 P.M. to 3:20 P.M.'), ('Mathematics', 'Saturday, 17 April 2027, 10:30 A.M. to 11:50 A.M.'), ('Biology', 'Saturday, 17 April 2027, 2:00 P.M. to 3:20 P.M.')],
    'note': 'From the examination calendar announced by KEA, as reported in the press. Dates can change, so confirm on the KEA website.'},
 'nda': {'title': 'NDA & NA (I) 2027: important dates (UPSC)', 'cols': ['Event', 'Date'], 'bold': ('Date of examination',),
    'rows': [('Notification (No. 3/2027-NDA-I) and start of online applications', '2 December 2026'), ('Last date to apply online', '24 December 2026 (up to 6:00 P.M.)'), ('Date of examination', 'Sunday, 11 April 2027')],
    'note': 'The vacancies announced are 394 (provisional). Dates can change, so confirm on the UPSC website.'}}
NEXT_DATE = {'jee-main': ('2027-01-20', 'JEE Main 2027 · Session 1', 'Wednesday, 20 January 2027'),
             'jee-advanced': ('2027-05-23', 'JEE Advanced 2027', 'Sunday, 23 May 2027'),
             'nda': ('2027-04-11', 'NDA & NA (I) 2027', 'Sunday, 11 April 2027'),
             'kcet': ('2027-04-16', 'KCET 2027', 'Friday, 16 April 2027'),
             'iat': ('2027-06-06', 'IAT 2027', 'Sunday, 6 June 2027')}   # exam day (Indian time)
BULLETIN = {'jee-main': ('NTA JEE Main', 'https://jeemain.nta.nic.in/'), 'jee-advanced': ('JEE Advanced', 'https://jeeadv.ac.in/'),
            'kcet': ('Karnataka Examinations Authority', 'https://cetonline.karnataka.gov.in/kea/'), 'nda': ('UPSC', 'https://upsc.gov.in/'),
            'iat': ('IISER admissions', 'https://iiseradmission.in/'), 'cuet': ('NTA CUET-UG', 'https://cuet.nta.nic.in/')}
BULLETIN.update({'cbse': ('CBSE', 'https://www.cbse.gov.in/'), 'isc': ('CISCE', 'https://cisce.org/')})
OFFICIAL.update({'cbse': [('CBSE (date sheet and results)', 'https://www.cbse.gov.in/'), ('CBSE Academic (syllabus and sample papers)', 'https://cbseacademic.nic.in/')], 'isc': [('CISCE (timetable, syllabus and specimen papers)', 'https://cisce.org/')]})
DATES.update({'cbse': {'title': 'CBSE Class 12 board exams 2027: date sheet', 'cols': ['Event', 'Date and time'], 'bold': ('Mathematics (041)',),
    'rows': [('Class 12 examinations begin', 'Tuesday, 16 February 2027'), ('Mathematics (041)', 'Tuesday, 9 March 2027, 10:30 A.M. to 1:30 P.M.'), ('Applied Mathematics (241)', 'Tuesday, 9 March 2027, 10:30 A.M. to 1:30 P.M.'), ('Class 12 examinations end', 'Friday, 9 April 2027')],
    'note': 'From the CBSE date sheet of November 2026, as reported in the press. Dates can change, so confirm on the CBSE website.'},
 'isc': {'title': 'ISC Class 12 board exams 2027: timetable', 'cols': ['Event', 'Date and time'], 'bold': ('Mathematics (860)',),
    'rows': [('ISC examinations begin', 'Tuesday, 9 February 2027'), ('Applied Mathematics (885)', 'Friday, 12 February 2027'), ('Mathematics (860)', 'Monday, 1 March 2027, 2:00 P.M. (3 hours)'), ('ISC examinations end', 'Thursday, 8 April 2027')],
    'note': 'From the CISCE timetable of November 2026, as reported in the press. Dates can change, so confirm on the CISCE website.'}})
NEXT_DATE.update({'gate': ('2027-02-21', 'GATE 2027, Mathematics (MA)', 'Sunday, 21 February 2027'), 'iit-jam': ('2027-02-14', 'IIT JAM 2027', 'Sunday, 14 February 2027'), 'cbse': ('2027-03-09', 'CBSE Class 12 Mathematics 2027', 'Tuesday, 9 March 2027'), 'isc': ('2027-03-01', 'ISC Class 12 Mathematics 2027', 'Monday, 1 March 2027')})   # dates given by the owner
DATES['iit-jam'] = {'title': 'IIT JAM 2027: important dates (IIT Kharagpur)', 'cols': ['Event', 'Date and time'], 'bold': ('Mathematics (MA)',),
    'rows': [('Online application starts', '11 September 2026'), ('Last date to apply (extended)', '24 October 2026'), ('Mathematics (MA)', 'Sunday, 14 February 2027, 9:30 A.M. to 12:30 P.M.'), ('Mathematical Statistics (MS)', 'Sunday, 14 February 2027, 2:30 P.M. to 5:30 P.M.'), ('Result', '18 March 2027')],
    'note': 'From the official JAM 2027 website of IIT Kharagpur. Dates can change, so confirm there.'}
BULLETIN['iit-jam'] = ('JAM 2027, IIT Kharagpur', 'https://jam.iitkgp.ac.in/'); OFFICIAL['iit-jam'] = [('JAM 2027 (IIT Kharagpur)', 'https://jam.iitkgp.ac.in/'), ('JOAPS: application, admit card and result', 'https://joaps.iitkgp.ac.in/')]
DATES['gate'] = {'title': 'GATE 2027: important dates (IIT Madras)', 'cols': ['Event', 'Date and time'], 'bold': ('Mathematics (MA)',),
    'rows': [('Exam days of all papers', '6, 7, 13, 14, 20 and 21 February 2027'), ('Exam city', '4 January 2027'), ('Mathematics (MA)', 'Sunday, 21 February 2027, 9:30 A.M. to 12:30 P.M.'), ('Result', '19 March 2027')],
    'note': 'From the paper-wise schedule of IIT Madras (December 2026, tentative), as reported in the press. Dates can change, so confirm on the GATE 2027 website.'}
DATES['csir-net'] = {'title': 'CSIR-NET December 2026: dates', 'cols': ['Event', 'Date and time'], 'bold': ('Mathematical Sciences (704)',),
    'rows': [('Online application', '7 October to 5 November 2026'), ('Mathematical Sciences (704)', 'Sunday, 27 December 2026, 3:00 P.M. to 6:00 P.M.'), ('Result of December 2026', 'Not announced yet'), ('Next exam', 'June 2027: dates not announced yet')],
    'note': 'From the official information bulletin of NTA. The exam is held twice a year: the June and the December cycle.'}
NEXT_DATE['cuet-pg'] = ('2027-03-02', 'CUET-PG 2027 begins', 'Tuesday, 2 March 2027')
DATES['cuet-pg'] = {'title': 'CUET-PG 2027: important dates (NTA)', 'cols': ['Event', 'Date'], 'bold': ('Exam days of all subjects',),
    'rows': [('Online application', '21 December 2026 to 11 January 2027'), ('Application with a late fee', '12 to 15 January 2027'), ('Correction of the form', '16 to 18 January 2027'), ('City of the exam', '10 February 2027'), ('Admit card', '23 February 2027'), ('Exam days of all subjects', 'From 2 to 31 March 2027, on selected days'), ('Mathematics (SCQP19)', 'The day is not announced yet')],
    'note': 'From the schedule of NTA, as reported in the press in December 2026. Dates can change, so confirm on the NTA website.'}
BULLETIN['cuet-pg'] = ('NTA, CUET-PG', 'https://exams.nta.nic.in/cuet-pg/'); OFFICIAL['cuet-pg'] = [('NTA: CUET-PG', 'https://exams.nta.nic.in/cuet-pg/')]
BULLETIN['gate'] = ('GATE 2027, IIT Madras', 'https://gate2027.iitm.ac.in/'); OFFICIAL['gate'] = [('GATE 2027 (IIT Madras)', 'https://gate2027.iitm.ac.in/')]
BULLETIN['csir-net'] = ('NTA, Joint CSIR-UGC NET', 'https://csirnet.nta.nic.in/'); OFFICIAL['csir-net'] = [('NTA: Joint CSIR-UGC NET', 'https://csirnet.nta.nic.in/'), ('CSIR-HRDG: syllabus and fellowships', 'https://csirhrdg.res.in/')]
OFFICIAL['cuet'] = [('NTA CUET-UG (official site)', 'https://cuet.nta.nic.in/')]
PDF_ICO = svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 14h6M9 17h4"/>', 20)

def countdown(e):
    key, name, sl = e[0], e[1], e[2]
    if sl in NEXT_DATE:
        iso, label, nice = NEXT_DATE[sl]
        return (f'<div class="cd" data-cd="{iso}" role="timer" aria-label="Countdown to {E(label)}"><p class="cd-t"><b>{E(label)}</b> &middot; {E(nice)}</p>'
                '<div class="cd-n"><div><b data-u="d">&ndash;</b><span>days</span></div><div><b data-u="h">&ndash;</b><span>hours</span></div><div><b data-u="m">&ndash;</b><span>minutes</span></div><div><b data-u="s">&ndash;</b><span>seconds</span></div></div>'
                f'<p class="cd-fine">Counting down to {E(nice)}. Dates can change: confirm on the official website.</p></div>')
    who = SHORT.get(key, ('the conducting body',))[0] if key in SHORT else 'the conducting body'
    return (f'<div class="cd cd-tba"><p class="cd-t"><b>Next {E(name)} exam</b></p><p class="cd-wait">Date to be announced by {E(who)}.</p>'
            '<p class="cd-fine">A live countdown appears here as soon as the exam date is published.</p></div>')

def dates_block(e, cd=True):
    key, name, sl = e[0], e[1], e[2]
    if sl in ('aieee', 'iit-jee'): return ''
    out = (f'<h2 id="dates">{E(name)}: exam date and countdown</h2>' + countdown(e)) if cd else f'<h2>{E(name)}: important dates</h2>'
    d = DATES.get(sl)
    if d:
        th = ''.join(f'<th scope="col">{E(c)}</th>' for c in d['cols'])
        rows = ''
        for r in d['rows']:
            b = r[0] in d['bold']
            rows += f'<tr><th scope="row">{E(r[0])}</th>' + ''.join(f'<td>{"<b>" + E(c) + "</b>" if b else E(c)}</td>' for c in r[1:]) + '</tr>'
        out += f'<h3 class="dt-h">{E(d["title"])}</h3><div class="pg-table gd-tbl dt-tbl"><table><thead><tr>{th}</tr></thead><tbody>{rows}</tbody></table></div><p class="pg-fine">{E(d["note"])}</p>'
    bl = BULLETIN.get(sl)
    if bl:
        out += (f'<p class="bulletin"><a class="bl-btn" href="{bl[1]}" target="_blank" rel="noopener noreferrer">{PDF_ICO}<span>{'Official date sheet and syllabus' if sl in ('cbse', 'isc') else 'Official information bulletin'}<small>{E(bl[0])}: {'the original documents are published here' if sl in ('cbse', 'isc') else 'the original bulletin (PDF) is published here'}</small></span></a></p>')
    return out

def rank_range(txt, vmax):
    nums = [float(x.replace(',', '')) for x in re.findall(r'\d[\d,]*(?:\.\d+)?', txt or '')]
    if not nums: return None
    lo = nums[0]; hi = nums[1] if len(nums) > 1 else (vmax if '+' in (txt or '') else lo)
    return min(lo, hi), max(lo, hi)

def rank_chart(table, vcol, rcol, vmax, caption, prefix='', unit='marks'):
    items = ''
    for r in table[1:]:
        rg = rank_range(r[vcol] if isinstance(r[vcol], str) else '', vmax)
        if not rg: continue
        lo, hi = rg; o = max(0, min(100, round(100 * lo / vmax))); w = max(2, min(100 - o, round(100 * (hi - lo) / vmax)))
        r_txt = r[rcol] if isinstance(r[rcol], str) else ''
        items += f'<li><span class="rk-v">{E(r[vcol])}</span><span class="rk-track"><i class="o{o} w{w}"></i></span><span class="rk-r">{E(prefix + r_txt)}</span></li>'
    if not items: return ''
    return (f'<figure class="rk"><figcaption>{E(caption)}</figcaption><ol class="rk-list">{items}</ol><p class="rk-ax"><span>0</span><span>{vmax:g} {unit}</span></p></figure>')

# (sub-section number, column of the score, column of the rank, highest score, caption, text before the rank)
RK_CHART = {'jee-main': (1, 0, 2, 300, 'Raw marks (out of 300) and the approximate All India Rank', 'AIR '),
            'jee-advanced': (0, 1, 2, 360, 'Marks (equivalent out of 360) and the Common Rank List range', 'CRL '),
            'kcet': (0, 0, 3, 180, 'KCET score (out of 180) and the engineering merit rank', 'Rank '),
            'iat': (0, 0, 1, 240, 'IAT score (out of 240) and the approximate general-category rank', 'AIR '),
            'cuet': (0, 1, 0, 250, 'CUET-UG Mathematics marks (out of 250) and the percentile', '')}

def safe_block(e, h2=True, hid=True, lead=True):
    key, name, sl = e[0], e[1], e[2]
    if not COMP or sl not in COMP_SEC: return ''
    sec = COMP['sections'][COMP_SEC[sl]]
    out = (f'<h2{" id=\"safe-scores\"" if hid else ""}>{E(name)}: safe scores and 10-year marks vs rank</h2>' if h2 else '')
    out += gd_blocks(sec['blocks'] if lead or any('table' in b for b in sec['blocks']) else [])
    for i, sb in enumerate(sec['subs']):
        out += f'<div class="gd-sub"><h3>{E(sb["h"])}</h3>{gd_blocks(sb["blocks"])}'
        c = RK_CHART.get(sl)
        if c and c[0] == i:
            tb = next((b['table'] for b in sb['blocks'] if 'table' in b), None)
            if tb: out += rank_chart(tb, c[1], c[2], c[3], c[4], c[5])
        out += '</div>'
    return out + '<p class="pg-fine">Compiled from published cutoffs and public reports for 2015&ndash;2026. These are approximate: they move every year with paper difficulty, the number of candidates, category and counselling round. Use them to plan, and always check the official results.</p>'

OLD_ANA = 'resources/questions-analysis'   # until v1275; every address below it leads to /exams/<exam>/maths-pyqs

EXAM_LINKS = [('JEE Advanced', 'jee-advanced'), ('JEE Main', 'jee-main'), ('KCET', 'kcet'), ('NDA', 'nda'), ('IAT', 'iat'), ('CUET-UG', 'cuet')]   # board names are not linked: they stand in too many running texts
def autolink(html_, up, skip=''):
    """Link the first mention of each exam name in running text to that exam's page (never inside links, headings, buttons or table headers)."""
    done = {skip}; out = []; blocked = 0
    for part in re.split(r'(<[^>]+>)', html_):
        if part.startswith('<'):
            m = re.match(r'<(/?)(a|h[1-6]|button|th|summary|script|style)\b', part, re.I)
            if m: blocked += -1 if m.group(1) else 1; blocked = max(blocked, 0)
            out.append(part); continue
        if not blocked and part.strip():
            for nm, sl in EXAM_LINKS:
                if sl in done: continue
                m = re.search(r'(?<![\w/-])' + re.escape(nm) + r'(?![\w-])', part)
                if m:
                    part = part[:m.start()] + f'<a class="xl" href="/exams/{SLUG_OF.get(sl, sl)}">{nm}</a>' + part[m.end():]; done.add(sl)
        out.append(part)
    return ''.join(out)
PDF_PATH = '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 14h6M9 17h4"/>'
def related(up, *links):
    return '<p class="relb"><b>Related:</b> ' + ' &middot; '.join(f'<a href="{up}{h}">{E(t)}</a>' for h, t in links) + '</p>'

# parts of the guide that say the same thing as another part of the page, and are therefore left out
# search titles of the exam guides (owner's order, 25 Dec 2026). Change the year here when the next cycle starts; never promise a date that is not announced (IAT, CUET-UG).
EXAM_TITLE = {'jee-main': 'JEE Main 2027 Exam Date, Cutoff, Pattern & Fees', 'jee-advanced': 'JEE Advanced 2027 Date, Cutoff, Pattern & Seats', 'nda': 'NDA 1 2027 Exam Date, Pattern, Cutoff & Salary',
              'kcet': 'KCET 2027 Exam Date, Cutoff, Pattern & Colleges', 'iat': 'IAT 2027 (IISER): Pattern, Cutoff, Seats & Fees', 'cuet': 'CUET-UG 2027: Pattern, Cutoff, Fees & Colleges',
              'cuet-pg': 'CUET-PG Mathematics 2027: Date, Pattern & Syllabus', 'iit-jam': 'IIT JAM Mathematics 2027: Date, Pattern & Cutoff', 'csir-net': 'CSIR-NET Mathematics 2027: Cutoff, Pattern & Fee', 'gate': 'GATE Mathematics (MA) 2027: Date, Pattern, Cutoff', 'cbse': 'CBSE Class 12 Maths 2027: Exam Date & Pattern', 'isc': 'ISC Class 12 Maths 2027: Exam Date & Pattern',
              'aieee': 'AIEEE Full Form, Exam Pattern & Past Papers', 'iit-jee': 'IIT-JEE Full Form, Exam Pattern & Past Papers'}
EXAM_LEAD = {'cuet-pg': 'CUET-PG 2027 Mathematics (SCQP19): exam in March, paper pattern, marking, fees, admission, and how it differs from IIT JAM.',
             'csir-net': 'CSIR-NET Mathematical Sciences (704): paper pattern, marking, JRF and Assistant Professor cutoffs, age limit, fees and eligibility.',
             'gate': 'GATE 2027 Mathematics (MA): exam on 21 February, countdown, paper pattern, marking, qualifying marks, fees and what the score is good for.',
             'iit-jam': 'IIT JAM 2027 Mathematics (MA): exam on 14 February, countdown, paper pattern, marking, fees, cutoffs and institutes.',
             'cbse': 'CBSE Class 12 Maths (041) 2027: exam on 9 March, countdown, paper pattern, unit-wise marks, pass marks and paper codes.',
             'isc': 'ISC Class 12 Maths (860) 2027: exam on 1 March, countdown, the new paper pattern, unit-wise marks, project work and pass marks.',
             'aieee': 'AIEEE full form: All India Engineering Entrance Examination, replaced by JEE Main in 2013. Its pattern, marking and maths papers from 2002 to 2012.',
             'iit-jee': 'IIT-JEE full form: Indian Institute of Technology Joint Entrance Examination, now JEE Advanced. Its pattern, marking and maths papers.',
             'kcet': 'KCET (UGCET), the Karnataka Common Entrance Test: 2027 exam date and countdown, pattern, fees, safe scores, cutoffs, seats and colleges.'}
GUIDE_DROP = {'jee-main': ['Recent JEE Main Qualifying Cutoff Percentiles (Paper 1)'], 'iat': ['Safe Target Scores & Expected Rank Range (Out of 240 Marks)']}
COMP_DROP_LEAD = {'jee-main'}   # the short opening paragraph of the safe-scores block repeats the pattern section

def hkpi(e):
    s = STATS.get(e[0])
    return ((f'{s["questions"]:,}', 'past questions'), (s['papers'], 'past papers' if s['papers'] > 1 else 'past paper'), (yr_span(s, '&ndash;'), 'years')) if s else ()

def exam_page(e):
    """/exams/<exam> ("Basic Info", the first of the five pages of an exam): everything about the exam in one place, in the order a student reads it:
    countdown, overview, paper pattern, important dates, step-by-step timeline, safe scores, numbers, fees, seats, colleges."""
    key, name, sl, tag, about = e
    g = GUIDES.get(sl); s = STATS.get(key)
    title = pick_title(EXAM_TITLE.get(sl, f'{name}: Everything You Should Know'))
    intro = (g['intro'].split('. ', 1)[1] if '. ' in g['intro'] else g['intro']) if g else tag
    first = intro.split('. ')[0].rstrip('.') + '.'
    lead = EXAM_LEAD[sl] if sl in EXAM_LEAD else (f'{name}: the old exam explained, with its paper pattern, marking and past maths papers (held until 2012).' if sl in ('aieee', 'iit-jee')   # discontinued exams: no dates, fees or seats
            else f'{name}: exam date and countdown, pattern, fees, safe scores and cutoffs, seats and colleges, all in one place.')
    desc = compose(lead, first if g else '', tag,
                   f'Conducted by {SHORT[key][0]}.' if key in SHORT else '', f'{s["questions"]:,} past maths questions analysed.' if s else '')
    has_dates = sl not in ('aieee', 'iit-jee')
    drop = set(GUIDE_DROP.get(sl, []))
    def gsec(sec):
        subs = ''.join(f'<div class="gd-sub"><h3>{E(sb["h"])}</h3>{gd_blocks(sb["blocks"])}</div>' for sb in sec['subs'] if sb['h'] not in drop)
        return gd_blocks(sec['blocks']) + subs
    items = []   # (title, body html)
    if g:
        secs = g['sections']
        pi = next((i for i, x in enumerate(secs) if re.search(r'pattern|structure', x['h'], re.I)), min(1, len(secs) - 1))
        tl = [x for x in secs if re.search(r'timeline', x['h'], re.I)]
        head_secs = secs[:pi + 1]; rest = [x for x in secs[pi + 1:] if x not in tl]
        items += [(x['h'], gsec(x)) for x in head_secs]
        if sl in SEL: items.insert(1, (f'{name} Selection Ratio', sel_body(sl)))
        if items: items[-1] = (items[-1][0], items[-1][1] + related('/', *([(pyqs_url(e), f'{name}: chapterwise questions (PYQs)')] if s else []) + ([(papers_url(e), f'{name}: previous year papers (PYPs)')] if s else []) + ([('learn/iit-jam-cuet-pg', 'IIT JAM and CUET-PG: chapters to study'), (f'{xdir(e)}/syllabus', f'{name}: syllabus'), ('exams/iit-jam', 'IIT JAM Mathematics')] if sl == 'cuet-pg' else [(ana_url(e) if e in Q_EXAMS else 'maths', f'{name}: chapterwise analysis' if e in Q_EXAMS else 'All maths chapters')]) + ([('exams/isc' if sl == 'cbse' else 'exams/cbse', 'ISC Class 12' if sl == 'cbse' else 'CBSE Class 12')] if e in BOARDS else [])))
        d = dates_block(e, cd=False) if has_dates else ''
        if d and ('<table' in d or 'bulletin' in d): items.append((f'{name}: important dates', d.split('</h2>', 1)[1]))
        items += [(x['h'], gsec(x)) for x in tl]
        sb_html = safe_block(e, h2=False, lead=(sl not in COMP_DROP_LEAD))
        if sb_html: items.append((f'Safe scores and 10-year marks vs rank', sb_html))
        items += [(x['h'], gsec(x)) for x in rest]
    else:
        d = dates_block(e, cd=False) if has_dates else ''
        if d and ('<table' in d or 'bulletin' in d): items.append((f'{name}: important dates', d.split('</h2>', 1)[1]))
        sb_html = safe_block(e, h2=False)
        if sb_html: items.append(('Safe scores and 10-year marks vs rank', sb_html))
    secs_html = ''.join(gd_fold(i, h2, autolink(body, "/", sl)) for i, (h2, body) in enumerate(items, 1))
    facts = ''
    if not g and key in FACTS:
        facts = f'<h2 id="glance">{E(name)} at a glance</h2><div class="pg-table pg-facts"><table><tbody>' + ''.join(f'<tr><th scope="row">{E(k)}</th><td>{E(v)}</td></tr>' for k, v in FACTS[key]) + '</tbody></table></div>'
    if s:
        nyr = s['last'] - s['first'] + 1
        qline = (f'<div class="know"><div><b>{E(name)} maths questions: {s["questions"]:,} in our bank</b><span>{yr_span(s, "&ndash;")} ({nyrs(nyr)}, {s["papers"]} paper{"" if s["papers"] == 1 else "s"}). Chapter-wise and year-wise analysis, with levels.</span></div>'
                 f'<a class="know-btn" href="/{pyqs_url(e)}">{BOOK}{E(name)}: Chapterwise PYQs{ARROW}</a></div>')
    else:
        qline = '<div class="soon"><b>Maths questions for this exam are coming.</b><span>Practise the Class 12 chapters from the dashboard until then.</span></div>' if sl == 'cuet' else '<div class="soon"><b>Past papers of CUET-PG are coming.</b><span>Until then practise the common chapters with the <a href="/exams/iit-jam/maths-pyqs">IIT JAM questions</a>.</span></div>' if sl == 'cuet-pg' else ''
    if sl == 'cbse':
        qline += (f'<div class="know"><div><b>Want to try the latest board paper?</b><span>Take it as a timed test, with your score and every solution at the end. No login needed.</span></div>'
                  f'<a class="know-btn" href="/free-paper/cbse/">{BOOK}Free CBSE Class 12 maths paper{ARROW}</a></div>')
    others = ''.join(f'<li><a href="/{info_url(x)}">{exlogo(x, "/", 32)}<span>{E(x[1])}: Basic Info</span></a></li>' for x in ALL_EXAMS if x[2] != sl and (x[2] in GUIDES))
    official = ('<p class="gd-off"><b>Official websites (the exam\'s information bulletin is published there):</b> ' + ' &middot; '.join(f'<a href="{u}" target="_blank" rel="noopener">{E(t)}</a>' for t, u in OFFICIAL[sl]) + '</p>') if sl in OFFICIAL else ''
    cd_top = f'<div id="dates">{countdown(e)}</div>' if has_dates else ''
    lead = '' if g else f'<p class="pg-lead">{E(tag)}</p>'
    main = f"""{res_tabs(e, 'in')}
{papers_box(e)}
{cd_top}
{lead}
{facts}
{secs_html}
{official}<p class="pg-fine">The figures here are rounded or approximate and are compiled from the official notifications and public reports. They change from year to year, so always confirm the latest rules, dates and fees on the official website of the exam.</p>
{qline}
{('<h2 class="gd-more-h">Other exams</h2><ul class="side-list gd-more">' + others + '</ul>') if others else ''}
{cta(2, f"Practise {name} maths questions chapter-wise with full solutions, build DPPs and open whole papers. Everything is inside after you sign in.", cur=info_url(e), exam=e)}"""
    crumbs = f'<a href="/">Home</a> &rsaquo; <a href="/exams">Exams</a> &rsaquo; <span aria-current="page">{E(name)}</span>'
    body = band(crumbs, f'{exlogo(e, "/", 44)} {E(name)}: Basic Info', E(about), hkpi(e)) + '\n' + grid(main, 2, sl)
    ld = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Exams', 'item': SITE + '/exams/'},
            {'@type': 'ListItem', 'position': 3, 'name': name, 'item': exam_url(e)}]}]
    return page(title, desc, exam_url(e), body, 2, ld, wide=True)

MOST = ('jee-main', 'jee-advanced', 'aieee', 'iit-jee')   # the exams with a page /most-important/<exam> (build_questions.py write_hubs): linked from the questions of the exam, or no page would lead there
def analysis_page(e):
    """/exams/<exam>/maths-pyqs (/resources/questions-analysis/<exam> until v1275): ALL past-paper questions of the exam with chapter, year, topic and level as filters (owner's order, 29 Dec 2026, v1277: no analysis here)."""
    key, name, sl, tag, about = e
    s = STATS[key]
    title = pick_title(f'{name} Maths Chapterwise PYQs with Solutions', f'{name} Maths Chapterwise PYQs {yr_span(s)}', f'{name} Maths PYQs {yr_span(s)}')
    desc = compose(f'All {s["questions"]:,} {name} maths previous-year questions with solutions, {s["first"] if s["first"] == s["last"] else str(s["first"]) + " to " + str(s["last"])}: choose a chapter, a year, a topic or a level.', 'Free on अंक-IT.')
    bk = book(key)
    know = know_box('Want to try the latest board paper?', 'Take it as a timed test, with your score and every solution at the end. No login needed.', '/free-paper/cbse', 'Free CBSE Class 12 maths paper') if sl == 'cbse' else ''
    crumbs, bc = exam_trail(name, xdir(e).split('/')[-1], ('Chapterwise (PYQs)', pyqs_url(e)))
    ch_ul = ''.join(f'<li><a href="/{pyqs_url(e, c)}">{E(SY_CH[c]["name"] if sl == "cbse" and c in SY_CH else CH_NAME[c])}</a><span>{d["questions"]:,} question{"" if d["questions"] == 1 else "s"}</span></li>' for c, d in sorted(bk['chapters'].items(), key=lambda kv: (-kv[1]['questions'], kv[0])))
    ask = 'Want to analyse a chapter first?'
    main = f"""{res_tabs(e, 'ch')}
{know_box(ask, f'See how often {name} asks it, its important topics, the levels and the year-wise trend.', f'/{ana_url(e)}', 'Chapterwise Analysis', f' data-an="{ask}"')}
{pdf_box(e)}
{cq_shell(f'exams/list/{rslug(e)}.json', f'All {name} maths PYQs', f'{s["questions"]:,} questions of {s["papers"]} paper{"" if s["papers"] == 1 else "s"} ({yr_span(s, "&ndash;")}), newest first. Choose a chapter, a year or a level. Click the paper name above a question to open it with its answer and solution. A question that came again in another paper is shown once.', f' data-name="{E(name)}"')}
<h2 id="chapters">Questions of each chapter</h2>
<ul class="pg-chlist exam-list">{ch_ul}</ul>
{papers_box(e)}
{know}
{related('/', (papers_url(e), f'{name} previous year papers (PYPs)'), *([(f'most-important/{sl}', f'Most important {name} questions')] if sl in MOST else []), ('maths', 'Chapterwise analysis of all exams'), (f'{info_url(e)}#dates', f'{name} dates and countdown') if sl not in ('aieee', 'iit-jee') else (info_url(e), f'{name}: Basic Info'), ('resources/important-exams/', 'Important exams after Class 12'))}
{cta(3, f"Practise {name} questions chapter-wise with full solutions, build DPPs and open whole papers in exam format. Everything is inside after you sign in.", cur=pyqs_url(e), exam=e)}"""
    body = band(crumbs, f'{exlogo(e, "/", 44)} {E(name)}: Maths Chapterwise Previous Year Questions (PYQs)', f'Every past question of {E(name)} with its answer and solution. Choose a chapter, a year, a topic or a level.', ((f'{s["questions"]:,}', 'questions in all'), *hkpi(e)[1:])) + '\n' + grid(main, 3, sl)
    u = f'{SITE}/{pyqs_url(e)}'
    ld = [bc]
    return page(title, desc, u, body, 3, ld, wide=True)

def ana_url(e, code=None): return f'{xdir(e)}/chapterwise-analysis' + (f'#{ANY_SLUG[code]}' if code else '')
def chapters_page(e):
    """/exams/<exam>/chapterwise-analysis (owner's order, 29 Dec 2026, v1280): the analysis of every chapter for ONE exam: share, per paper, levels, years, topics. Numbers only, never questions."""
    key, name, sl = e[:3]; s = STATS[key]; bk = book(key)['chapters']; u = ana_url(e); span = yr_span(s)
    cs = sorted(bk.items(), key=lambda kv: (-kv[1]['questions'], kv[0])); nm = lambda c: SY_CH[c]['name'] if sl == 'cbse' and c in SY_CH else CH_NAME[c]
    title = pick_title(f'{name} Maths Chapterwise Analysis {span}', f'{name} Maths Chapter Analysis {span}', f'{name} Maths Chapter Analysis')
    desc = compose(f'{name} maths chapterwise analysis: {len(cs)} chapters with questions asked, share, average per paper, levels and year-wise trend, {span}.', 'Free on अंक-IT.')
    crumbs, bc = exam_trail(name, xdir(e).split('/')[-1], ('Chapterwise Analysis', u))
    few = lambda v: f'{v:.1f}' if v >= .05 else '&lt;0.1'
    ys = sorted((int(y) for y in s['by_year']), reverse=True); tot = {y: s['by_year'][str(y)] for y in ys}
    kl = lambda c: '13' if c in PGS.CH else '11' if c in ('12M26', '12M27', '12M28') else c[:2]; pc = lambda v: 100 * v / s['questions']; big = cs[0][1]['questions']; one = {kl(c) for c, _ in cs}
    rows = ''.join(f'<tr><td class="an-no">{i}</td><th scope="row"><a href="#{ANY_SLUG[c]}">{E(nm(c))}</a>' + (f'<small>Class {kl(c)}</small>' if len(one) > 1 and sl != 'isc' else '') + f'</th><td class="num" data-l="Questions">{d["questions"]}</td>{bar_cell("Share", few(pc(d["questions"])) + "%", d["questions"], big)}<td class="num" data-l="Per paper">{few(d["questions"] / s["papers"])}</td>{lv_cell(d["by_level"])}</tr>' for i, (c, d) in enumerate(cs, 1))
    half = run = 0
    while run * 2 < s['questions']: run += cs[half][1]['questions']; half += 1
    c12 = sum(d['questions'] for c, d in cs if kl(c) == '12')
    split = '' if len(one) < 2 or sl == 'isc' else f'<div class="an-sp">{an_bar(s["questions"] - c12, s["questions"], "sp")}<p><span>Class 11 <b>{100 - pc(c12):.0f}%</b></span><span>Class 12 <b>{pc(c12):.0f}%</b></span></p></div>'
    ly = ys[0]; new = sorted(((d['by_year'].get(str(ly), 0), c) for c, d in cs), key=lambda t: (-t[0], t[1]))[:3]
    glance = ('<div class="an-g">' + an_card('Most asked chapters', an_rank([(f'<a href="#{ANY_SLUG[c]}">{E(nm(c))}</a>', d['questions'], few(pc(d['questions'])) + '%') for c, d in cs[:5]]))
              + an_card('How hard the questions are', an_mix(s['by_level']))
              + an_card('Chapters that matter most', f'<p class="an-hf"><b>{half}</b><span>of {len(cs)} chapters hold half of all questions ({pc(run):.0f}%).</span></p>{split}<p class="an-ny"><b>Most asked in {ly}</b>' + '<br>'.join(f'{E(nm(c))} <span>{v}</span>' for v, c in new) + '</p>') + '</div>')
    sh = {(c, y): d['by_year'].get(str(y), 0) / tot[y] for c, d in cs for y in ys}; mx = max(sh.values())
    def cell(c, d, y): v = d['by_year'].get(str(y), 0); return f'<td class="h{0 if not v else min(4, 1 + int(3.999 * sh[c, y] / mx))}" title="{y}: {v} of {tot[y]} questions">{v or "&middot;"}</td>'
    yt = ('<div class="pg-table yr"><table class="heat heat-t heat-y"><thead><tr><th scope="col">Chapter</th>' + ''.join(f'<th scope="col">{y}</th>' for y in ys) + '<th scope="col" class="tot">All</th></tr></thead><tbody>'
          + ''.join(f'<tr><th scope="row">{E(nm(c))}</th>' + ''.join(cell(c, d, y) for y in ys) + f'<td class="tot">{d["questions"]}</td></tr>' for c, d in cs)
          + '<tr><th scope="row">All chapters</th>' + ''.join(f'<td class="tot">{tot[y]}</td>' for y in ys) + f'<td class="tot">{s["questions"]:,}</td></tr></tbody></table></div>')
    def part(i, c, d):
        n = d['questions']; full = CH_SLUG.get(c) or CH_SLUG.get(d.get('src'))
        tp = sorted(d['topics_lv'].items(), key=lambda kv: (-kv[1]['n'], kv[0]))
        t = ''.join(f'<tr><th scope="row">{E(k)}</th><td class="num" data-l="Questions">{v["n"]}</td>{bar_cell("Share", f"{100 * v["n"] / n:.0f}%", v["n"], tp[0][1]["n"])}{lv_cell(v)}</tr>' for k, v in tp)
        go = f'<p class="an-go"><a class="sb sb-pri" href="/{pyqs_url(e, c)}">Practise these questions</a>' + (f'<a class="sb sb-line" href="/maths/{full}">This chapter in all exams</a>' if full else '') + '</p>'
        return fold(ANY_SLUG[c], E(nm(c)), an_tbl((('Topic', ''), ('Questions', 'num'), ('Share', 'an-w'), ('Levels', 'an-w')), t) + go, i == 0, 'an-ch', f'{n} question{"" if n == 1 else "s"} &middot; {few(100 * n / s["questions"])}%')
    note = ' The chapters are those of the ' + ('O.P. Malhotra ISC book' if sl == 'isc' else 'NCERT books') + ', as in the syllabus of this exam.' if 'book' in s else ''
    main = f"""{res_tabs(e, 'an')}
{know_box('Want to practise a chapter now?', f'All {s["questions"]:,} {name} questions with answers and solutions: choose a chapter, a year or a level.', f'/{pyqs_url(e)}', 'Chapterwise (PYQs)')}
{glance}
<nav class="qlinks" aria-label="On this page"><a href="#chapters">All chapters</a><a href="#years">Year-wise</a><a href="#topics">Topics of each chapter</a></nav>
{an_sec('chapters', 'Weight of each chapter', f'The most asked chapter stands first; per paper is the average number of questions in one paper. Click a chapter for its topics.{note}', an_tbl((('#', 'an-no'), ('Chapter', ''), ('Questions', 'num'), ('Share', 'an-w'), ('Per paper', 'num'), ('Levels', 'an-w')), rows), LV_KEY)}
{an_sec('years', 'Year-wise trend of each chapter', 'Questions of each chapter in every year. Some years had more papers than others, so the colour shows the share of that year&rsquo;s questions.', yt, HEAT_KEY)}
<h2 id="topics">Topics of each chapter</h2>
<p>Every topic with its questions, its share of the chapter and its levels, most asked first.</p>
{''.join(part(i, c, d) for i, (c, d) in enumerate(cs))}
{related('/', (pyqs_url(e), f'{name} chapterwise questions (PYQs)'), (papers_url(e), f'{name} previous year papers (PYPs)'), ('maths', 'Chapterwise analysis of all exams'))}
{cta(3, f"Practise {name} questions chapter-wise with full solutions, build DPPs and open whole papers in exam format. Everything is inside after you sign in.", cur=u, exam=e)}"""
    body = band_an(crumbs, f'{exlogo(e, "/", 44)} {E(name)}: Maths Chapterwise Analysis', f'Which chapters {E(name)} asks, how often and how hard, counted from its past papers.', ((f'{s["questions"]:,}', 'questions'), (s['papers'], 'past papers' if s['papers'] > 1 else 'past paper'), (len(cs), 'chapters'), (yr_span(s, '&ndash;'), 'years'))) + '\n' + grid(main, 3, sl)
    return page(title, desc, f'{SITE}/{u}', body, 3, [bc], wide=True)

def tough_score(p): return (p['L1'] + 2 * p['L2'] + 3 * p['L3']) / max(1, p['n'])

def tough_label(sc):
    """-> f(score): label and colour of a paper, compared with all papers of its exam (sorted scores): the easiest fifth is Easy, the toughest fifth Very tough."""
    def f(v):
        r = sum(1 for x in sc if x < v) / len(sc)
        return ('Easy', 'e') if r < .2 else ('Moderately easy', 'me') if r < .4 else ('Moderate', 'm') if r < .6 else ('Tough', 't') if r < .8 else ('Very tough', 'vt')
    return f
def tough_cell(v, label): lb, k = label(v); return f'<td class="nw"><span class="tg tg-{k}">{lb}</span> <small class="tg-v">{v:.2f}/3</small></td>'
def lv_bar(p):
    w = lambda k: round(100 * p[k] / max(1, p['n']))
    return f'<span class="lvbar" aria-hidden="true"><i class="l1 w{w("L1")}"></i><i class="l2 w{w("L2")}"></i><i class="l3 w{w("L3")}"></i></span>'   # the L1/L2/L3 columns carry the same numbers

def res_tabs(e, cur=''):
    """The six pages of one exam, one click apart (owner's orders, 28 and 29 Dec 2026, v1276 / v1280): /exams/<exam> (Basic Info) and its subparts chapterwise-analysis, maths-pyqs, maths-pyps, syllabus, marking-scheme."""
    x = xdir(e); t = [('in', f'/{x}', 'Basic Info')] if e in ALL_EXAMS else []
    if e in Q_EXAMS: t.append(('an', f'/{x}/chapterwise-analysis', 'Chapterwise Analysis'))
    if e in Q_EXAMS: t.append(('ch', f'/{x}/maths-pyqs', 'Chapterwise (PYQs)'))
    if papers_of(e[0]): t.append(('pp', f'/{x}/maths-pyps', 'Paperwise (PYPs)'))
    if e[2] in SYL_OF: t.append(('sy', f'/{x}/syllabus', 'Syllabus'))
    t.append(('ms', f'/{x}/marking-scheme', 'Marking scheme'))
    return f'<nav class="rtabs" aria-label="{E(e[1])}: pages">' + ''.join(f'<a href="{h}"{" aria-current=\"page\"" if k == cur else ""}>{n}</a>' for k, h, n in t) + '</nav>'

# ---------- syllabus and marking scheme of each exam (owner's order, 28 Dec 2026, v1274) ----------
# Facts: exam-refs.json, made by exam_refs.py from the owner's skills "math-syllabus" and "math-marking-scheme". Never type a syllabus or a scheme here.
REFS = json.load(open('.github/scripts/exam-refs.json', encoding='utf-8'))
SYL_OF = {'jee-main': 'jee', 'jee-advanced': 'jee', 'cbse': 'ncert', 'isc': 'isc', 'cuet': 'ncert', 'kcet': 'ncert', 'nda': 'ncert', 'iat': 'ncert', 'iit-jam': 'jam', 'cuet-pg': 'cpg', 'csir-net': 'net', 'gate': 'gate'}
SYL_SRC = {
 'cuet-pg': ('2026', "Taken from NTA's official syllabus of Mathematics (SCQP19) for CUET-PG 2026. Check the syllabus of 2027 on the NTA website too."),   # which syllabus was read, said to the student as it is
 'jee-main': ('2027', "Compared with NTA's official &ldquo;Syllabus for JEE (Main) - 2027&rdquo;."),
 'jee-advanced': ('2026', 'The official JEE Advanced 2027 syllabus is not published yet: this is the syllabus of 2026, taken from published copies.'),
 'cbse': ('2026-27', 'Compared with the official CBSE Mathematics (041) syllabus of 2026-27.'),
 'isc': ('2027', "Taken from CISCE's Mathematics (860) syllabus document for 2028, which gives the same marks to each unit as 2027. Check the 2027 document on the CISCE website before you leave out a topic."),
 'iit-jam': ('2027', 'Compared with the official JAM 2027 Information Brochure.'),
 'csir-net': ('2026', 'Our own chapters, which cover the CSIR-NET syllabus of Mathematical Sciences and the papers. Read the official syllabus on the CSIR-HRDG website too.'),
 'gate': ('2027', 'Our own chapters, which cover the GATE syllabus of Mathematics (MA) and the papers. Read the official syllabus on the GATE 2027 website too.')}
SYL_SOFT = 'The list follows the NCERT chapters and what the papers of {} really asked. It has not been compared with an official 2027 syllabus, so check the official notification of the exam too.'
def asked(e, code):
    """Questions of a chapter in the latest years of the exam -> (number, years)."""
    s = STATS[e[0]]; y0 = max(s['first'], s['last'] - 3); d = book(e[0])['chapters'].get(code)
    return (sum(n for y, n in d['by_year'].items() if int(y) >= y0) if d else 0), f'{y0}–{s["last"]}' if y0 < s['last'] else str(y0)

def syllabus_page(e):
    name, sl = e[1], e[2]; kind = SYL_OF[sl]; col = 2 if sl == 'jee-advanced' else 1; jam = sl in [x[2] for x in PG]; strict = sl in ('cbse', 'isc')
    chs = REFS['syllabus'][kind]; groups = []; gone = []; soft = False; n_top = n_ch = 0
    if kind == 'jee': groups = [('Class 11', [c for c in chs if c['c'].startswith('11')]), ('Class 12', [c for c in chs if c['c'].startswith('12')])]
    elif sl == 'cbse': groups = [('Class 12 (the board exam)', [c for c in chs if c['c'].startswith('12')]), ('Class 11 (the school exam)', [c for c in chs if c['c'].startswith('11')])]
    elif sl == 'cuet': groups = [('Class 12 chapters: Section A and Section B1, many also in B2', [c for c in chs if c['c'].startswith('12')]), ('Applied Mathematics: Section B2 only', REFS['syllabus']['applied'])]
    elif kind == 'ncert': groups = [('Class 11', [c for c in chs if c['c'].startswith('11')]), ('Class 12', [c for c in chs if c['c'].startswith('12')])]
    else: groups = [('', chs)]
    body = ''; toc = ''; span = ''
    for gi, (g, cl) in enumerate(groups, 1):
        out = ''; k = 0
        for c in cl:
            st = lambda t: 'y' if len(t) == 1 or (kind == 'ncert' and not strict) else t[col]
            tops = [(t[0], st(t)) for t in c['t'] if st(t) != 'o']; off = [t[0] for t in c['t'] if st(t) == 'o']
            nm = re.sub(r' \(Class 1[12]\)$', '', c['n'])
            if not tops: gone.append(nm); continue
            k += 1; n_ch += 1; n_top += len(tops); soft = soft or any(x == 's' for _, x in tops)
            cnt = ''
            if e[0] in STATS and not (sl == 'cbse' and c['c'].startswith('11')):
                n, span = asked(e, c['c']); cnt = f'<span class="sy-n">{n} question{"" if n == 1 else "s"}<small>{span}</small></span>'
            page_ = e[0] in STATS and c['c'] in book(e[0])['chapters'] and c['c'] in ANY_SLUG
            more_ = f'<p class="sy-go"><a href="/{pyqs_url(e, c["c"])}">{E(name)} questions of this chapter &rarr;</a></p>' if page_ else ''
            li = ''.join(f'<li{" class=\"s\"" if x == "s" else ""}>{E(t)}</li>' for t, x in tops)
            cut_ = f'<p class="sy-off"><b>Not in the {SYL_SRC[sl][0]} syllabus:</b> {E("; ".join(off))}</p>' if strict and off else ''
            out += f'<details class="sy-ch fold"{" open" if k == 1 else ""}><summary><h3><i>{k}</i><span>{E(nm)}</span>{cnt}</h3></summary><ul>{li}</ul>{cut_}{more_}</details>'
        if g: toc += f'<a href="#g{gi}">{E(g.split(":")[0].split(" (")[0])}</a>'; body += f'<h2 id="g{gi}">{E(g)}</h2>'
        else: body += '<h2>Chapters and topics</h2>'
        body += f'<div class="sy">{out}</div>'
    src = SYL_SRC.get(sl); note = src[1] if src else SYL_SOFT.format(f'{max(STATS[e[0]]["first"], STATS[e[0]]["last"] - 3)} to {STATS[e[0]]["last"]}')
    extra = {'nda': 'NDA also asks a few questions on number systems (for example binary numbers), which are outside the NCERT books.', 'kcet': 'Older KCET papers also asked Mathematical Reasoning, which is no longer in the NCERT books.',
             'cuet': 'Everybody answers Section A, and then either Section B1 (Mathematics) or Section B2 (Applied Mathematics).', 'cbse': 'The board paper has questions from the Class 12 chapters only.'}.get(sl, '')
    if gone: extra += f' Not in the syllabus any more: {E(", ".join(gone))}.'
    legend = '<p class="pg-fine sy-leg"><i></i> The official syllabus does not name this topic, but recent papers asked it: learn it briefly.</p>' if soft else ''
    yr = src[0] if src and sl in ('jee-main', 'cbse', 'isc', 'iit-jam', 'cuet-pg', 'csir-net', 'gate') else ''
    title = pick_title(*([f'{name} Maths Syllabus {yr}: Chapters & Topics', f'{name} Maths Syllabus {yr}: All Topics', f'{name} Maths Syllabus {yr}'] if yr else [f'{name} Maths Syllabus: Chapters & Topics', f'{name} Maths Syllabus']))
    desc = compose(f'{name} maths syllabus{" " + yr if yr else ""}: all {n_ch} chapters with {n_top} topics{", and how many questions each chapter had in recent papers" if e[0] in STATS else " of the official NTA syllabus"}.', 'Chapter by chapter, on one page.', 'Free on अंक-IT.', 'No login needed.')
    main = f"""{res_tabs(e, 'sy')}
<div class="pg-table pg-facts"><table><tbody><tr><th scope="row">Source</th><td>{note}</td></tr>{f'<tr><th scope="row">Good to know</th><td>{extra.strip()}</td></tr>' if extra else ''}</tbody></table></div>
{f'<nav class="qlinks" aria-label="On this page">{toc}</nav>' if toc else ''}
{legend}
{body}
<p class="pg-fine">The names of the topics are our own, so that every question of our bank has one place.{f" The number beside a chapter counts the questions of the {E(name)} papers in our bank." if span else ""}</p>
{cta(2, '', cur=f'{xdir(e)}/syllabus', exam=e)}"""
    u = f'/{xdir(e)}/syllabus'
    crumbs, bc = exam_trail(name, xdir(e).split('/')[-1], ('Syllabus', u))
    return page(title, desc, SITE + u, band(crumbs, f'{exlogo(e, "/", 44)} {E(name)}: Maths Syllabus', 'Every chapter with its topics' + (' and the number of questions in recent papers.' if e[0] in STATS else ', from the official syllabus.'), ((n_ch, 'chapters'), (n_top, 'topics'), *(((yr, 'syllabus'),) if yr else ()))) + '\n' + grid(main, 2, sl), 2, wide=True, jsonld=[bc])

def syllabus_hub():
    ex = [x for x in ALL_EXAMS if x[2] in SYL_OF]; rows = ''
    for e in ex:
        kind = SYL_OF[e[2]]; n = {'jee': 'Class 11 and 12, JEE chapters', 'ncert': 'Class 12 chapters' if e[2] == 'cbse' else 'Class 12 chapters and Applied Mathematics' if e[2] == 'cuet' else 'Class 11 and 12, NCERT chapters', 'isc': 'Class 12, ISC chapters', 'jam': 'College mathematics: analysis, algebra, differential equations', 'cpg': 'College mathematics, with complex analysis and vector calculus', 'net': 'M.Sc. mathematics, statistics and General Aptitude', 'gate': 'M.Sc. mathematics and General Aptitude'}[kind]
        y = SYL_SRC.get(e[2], ('Recent papers',))[0]
        rows += f'<tr>{ex_cell(e, f"{xdir(e)}/syllabus")}<td class="an-tx" data-l="What it covers">{n}</td><td class="nw" data-l="Syllabus read">{y}</td>{go_cell(f"{xdir(e)}/syllabus", "Open", E(e[1]) + ": maths syllabus")}</tr>'
    title = pick_title('Maths Syllabus of JEE, CUET, NDA, KCET, IAT & Boards', 'Maths Syllabus of Every Exam')
    desc = compose('Maths syllabus of JEE Main, JEE Advanced, CUET-UG, NDA, KCET, IAT, CBSE, ISC, IIT JAM, CUET-PG, CSIR-NET and GATE: every chapter with its topics.', 'Free on अंक-IT.')
    main = f"""{an_sec('exams', 'Choose an exam', 'Its page shows every chapter, the topics of the chapter and how many questions the recent papers asked from it.', an_tbl((('Exam', ''), ('What it covers', ''), ('Syllabus read', 'nw'), ('', '')), rows) + '<p class="pg-fine">&ldquo;Recent papers&rdquo;: the list follows the NCERT chapters and the papers of the last four years, because the official syllabus of 2027 has not been compared yet.</p>')}
{an_sec('share', 'Which exams share a syllabus?', 'Prepare once, write several exams.', '<ul class="fr-g"><li><b>JEE Main and JEE Advanced</b><p>Nearly the same chapters. JEE Advanced also asks planes, tangents and normals and a few older topics that JEE Main has dropped.</p></li><li><b>KCET, NDA, IAT and CUET-UG</b><p>They follow the NCERT chapters of the boards, so preparing for CBSE covers most of them.</p></li><li><b>CSIR-NET and GATE</b><p>Nearly the same M.Sc. chapters. CSIR-NET also asks statistics, integral equations and classical mechanics.</p></li><li><b>IIT JAM and CUET-PG</b><p>Most chapters are the same. CUET-PG also asks rings, complex analysis, vector calculus and linear programming.</p></li></ul>')}
{related('/', ('maths-pyqs', 'Maths chapterwise previous year questions (PYQs)'), ('marking-scheme', 'Marking scheme of each exam'), ('maths', 'Chapterwise analysis of all exams'), ('exams', 'All exams we cover'))}
{cta(1, '', cur='syllabus/')}"""
    return page(title, desc, f'{SITE}/syllabus', band('<a href="/">Home</a> &rsaquo; <span aria-current="page">Maths syllabus</span>', 'Maths Syllabus of Each Exam', 'Every chapter with its topics, exam by exam, so that you study only what is asked.', ((len(ex), 'exams'), (len(CH), 'JEE chapters'), (D['tot_sub'], 'JEE topics'))) + '\n' + grid(main, 1), 1, wide=True, jsonld=[crumb_ld(('Home', '/'), ('Maths syllabus', '/syllabus'))])

MK = REFS['marking']
MK_ROW = {'jee-main': 'JEE Main', 'jee-advanced': 'JEE Advanced', 'cbse': 'CBSE Class 12 (041)', 'isc': 'ISC Class 12 (860)', 'cuet': 'CUET-UG', 'kcet': 'KCET', 'nda': 'NDA, Paper 1', 'iat': 'IAT (IISER)', 'iit-jam': 'IIT JAM (MA)', 'cuet-pg': 'CUET-PG (SCQP19)', 'csir-net': 'CSIR-NET (704)', 'gate': 'GATE (MA)'}
MK_NOTES = {
 'cuet-pg': ['All 75 questions are compulsory, and all are from Mathematics.', 'A wrong answer costs 1 mark, a quarter of the marks of a question.'],   # rules of one exam that the tables cannot show
 'jee-main': ['From 2021 to 2024 Section B had 10 numerical questions and you could answer any 5. Only the first 5 answered questions count.'],
 'jee-advanced': ['The pattern changes every year and is printed only on the question paper: always read the instructions of each section.', 'Partial marks (one or more correct, since 2016): +4 when all the correct options and no wrong one are chosen; when only some of them are chosen, +1 for each; any wrong option gives the negative marks shown. In 2015 and before there were no partial marks.',
                  'In 2015 Paper 1, Section 3 (matching), each fully correct row carried +2 and each wrong row −1, so a question could give at most 8.'],
 'iit-jee': ['IIT-JEE became JEE Advanced in 2013.', 'In the matching questions of 2006 to 2011 the marks were given row by row. The table shows the full marks of a question.'],
 'aieee': ['AIEEE became JEE Main in 2013.'],
 'cbse': ['There is no negative marking.', 'Two questions joined by OR are one question: answer only one of them.', 'Internal assessment carries 20 more marks: periodic tests 10 and mathematics activities 10.'],
 'isc': ['There is no negative marking.', 'Project work carries 20 more marks: two projects of 10 marks.'],
 'cuet': ['Everybody answers Section A. Then choose Section B1 (Mathematics) or Section B2 (Applied Mathematics), never both.'],
 'nda': ['A wrong answer costs one third of the marks of the question (0.83).'], 'kcet': ['There is no negative marking, so answer every question.'], 'iat': ['Until 2022 a question carried 3 marks and a wrong answer cost 0.75.'],
 'iit-jam': ['Negative marks apply only to the multiple-choice questions of Section A. Section B has no partial marks.'],
 'csir-net': ['In Part C the marks are given only when all the correct options and no wrong option are chosen.', 'If you answer more questions than a part allows, only the first ones count: 15 in Part A, 25 in Part B, 20 in Part C.', 'No calculator is allowed.'],
 'gate': ['Negative marks apply only to multiple-choice questions: one third of the marks of the question.', 'Questions with one or more correct options have no partial marks.', 'An on-screen calculator is given.']}
SEC_TBL = {'cbse': 'cbse', 'isc': 'isc', 'iit-jam': 'jam', 'csir-net': 'net', 'gate': 'gate'}
MK_2027 = {'jee-advanced': 'Never announced before the exam: the pattern is printed on the paper', 'cbse': 'Yes, the 2026-27 pattern', 'isc': 'Yes, from the 2027 specimen paper'}
def mk_tbl(t, cls_=''):
    head, rows = t
    def td(h, v):
        x = E(v[:1].upper() + v[1:] if h == 'Type' else v)
        if h in ('Correct', 'Marks each', 'Marks for each') and re.match(r'[+\d]', v): return f'<td class="mk-p">{x}</td>'
        if h == 'Wrong': return f'<td class="{"mk-n" if v[:1] == "−" else "mk-0"}">{x}</td>'
        return f'<td>{x}</td>'
    return tbl([E(h) for h in head], ''.join('<tr>' + ''.join(td(h, v) for h, v in zip(head, r)) + '</tr>' for r in rows), ('mk ' + cls_).strip())

@functools.lru_cache(maxsize=None)
def para_sections():
    """(exam, "2026 Paper 2" / "9 Apr 2006", section) of the JEE Advanced and IIT-JEE sections whose questions all stand on a shared PARA: their type is "paragraph" (owner, 29 Dec 2026). Read from the papers themselves."""
    by = {}
    for f in glob.glob('bank/pyq/*M*.json'):
        for r in json.load(open(f, encoding='utf-8')):
            if r['exam'] in ('JEE Advanced', 'IIT'): by.setdefault((r['exam'], str(r['year']), r['paper'], str(r.get('section'))), []).append(str(r['question']).lstrip().startswith('Para:'))
    return {('IIT-JEE', p, x) if e == 'IIT' else (e, f'{y} {p}', x) for (e, y, p, x), v in by.items() if all(v)}
def with_para(name, r):
    if not r['table']: return r['table']
    p = para_sections(); return [r['table'][0], [[*x[:2], f'paragraph ({x[2]})', *x[3:]] if (name, r['h'], x[0]) in p else x for x in r['table'][1]]]

def mk_kpi(now):
    """Questions, marks, correct, wrong of the current pattern, only where each is one figure."""
    v = [None if re.search(r'\d/\d| or ', x) else re.match(r'[+−]?\d[\d.]*', x) for x in (now[1], now[2], now[4], now[5])] if now else []
    return [(a[0], w) for a, w in zip(v, ('maths questions', 'marks', 'correct answer', 'wrong answer')) if a] if v and v[0] else ()

def marking_page(e):
    name, sl = e[1], e[2]; now = next((r for r in MK['current'][1] if r[0] == MK_ROW.get(sl)), None); ys = MK['years'].get(name, []); body = ''; toc = ''
    if now:
        rows = [('Maths questions', now[1]), ('Marks', now[2]), ('Time', now[3]), ('Correct answer', now[4]), ('Wrong answer', now[5]), ('Not attempted', '0'), ('Is this confirmed for 2027?', MK_2027.get(sl, 'Not announced yet. This is the pattern of 2026.'))]
        body += '<h2 id="now">' + ('Pattern of the 2027 exam' if sl in ('cbse', 'isc') else 'Current pattern') + '</h2><div class="pg-table pg-facts"><table><tbody>' + ''.join(f'<tr><th scope="row">{k}</th><td>{E(v.replace(", see below", ""))}</td></tr>' for k, v in rows) + '</tbody></table></div>'; toc += '<a href="#now">Current pattern</a>'
    if sl in SEC_TBL: body += '<h3>Section by section</h3>' + mk_tbl(MK[SEC_TBL[sl]])
    yrs = [int(m) for r in ys if isinstance(r, dict) for m in re.findall(r'\b20\d\d\b', r['h'])]
    if sl == 'cbse': body += '<h2 id="years">Earlier years</h2><p>The papers of 2024, 2025 and 2026 (all sets) have the same pattern: 38 questions, 80 marks, 3 hours and 15 minutes to read.</p>'
    elif sl == 'iit-jam': body += '<h2 id="years">Earlier years</h2><p>The scheme has been the same in every paper from 2020 to 2026.</p>'
    elif sl == 'gate': body += '<h2 id="years">Earlier years</h2><p>The scheme has been the same in every paper from 2021 to 2026.</p>'
    elif sl == 'csir-net': body += '<h2 id="years">Earlier years</h2><p>The papers from June 2024 on have this scheme: answer 60 of the 120 questions for 200 marks. All of them are in our bank.</p>'
    elif sl in ('isc', 'cuet', 'cuet-pg'):
        t = [ys[0], [[c.replace(': see "Current patterns"', '') for c in r] for r in ys[1]]]; body += '<h2 id="years">Year by year</h2>' + mk_tbl(t)
    elif sl in ('jee-advanced', 'iit-jee'):
        by = {}
        for r in ys: by.setdefault(re.search(r'20\d\d', r['h'])[0], []).append(r)
        body += '<h2 id="years">Year by year, paper by paper</h2><p class="pg-fine">Marks of the mathematics part. Tap a year to open or close it.</p>'
        for i, y in enumerate(sorted(by, reverse=True)):
            inner = ''
            for r in sorted(by[y], key=lambda r: (not re.search('Paper 1|Screening', r['h']), r['h'])):
                h = re.sub(r'^(\d+ \w+) (20\d\d) ?(.*)$', r'\3 (\1 \2)', r['h']).strip() if sl == 'iit-jee' else r['h'][5:]
                if h.startswith('('): h = h.strip('()')
                inner += f'<h3>{E(h)}{f"<small>{r["marks"]} marks</small>" if r["marks"] else ""}</h3>' + (mk_tbl(with_para(name, r)) if r['table'] else f'<p>{r["unknown"]} questions. We have not found the marks of this paper in a reliable source.</p>')
            body += f'<details class="pw-y mk-y fold" id="y{y}"{" open" if i == 0 else ""}><summary><h2>{y}</h2></summary>{inner}</details>'
    elif ys:
        body += '<h2 id="years">Year by year</h2><p class="pg-fine">Marks of the mathematics part.</p>'
        for k, r in enumerate(ys): body += fold('', f'{E(name)} {E(r["h"])}', mk_tbl(r['table']), k == 0, 'fold-t', f'{r["marks"]} marks')
    toc += '<a href="#years">Year by year</a><a href="#rules">Rules</a>'
    whole = [r for r in MK['whole'][1] if r[0].startswith(name)] if sl in ('iit-jee', 'aieee') else []
    if whole: body += '<h2 id="whole">Total of the whole paper</h2>' + tbl(['Exam', 'All subjects together'], ''.join(f'<tr><td>{E(a)}</td><td>{E(b)}</td></tr>' for a, b in whole))
    rules = MK_NOTES.get(sl, []) + ['A question that is not attempted gives 0.'] + ([] if sl in ('cbse', 'isc') else ['A bonus or dropped question gives full marks in our tests, whether you answered it or not.']) + ['An old paper is marked by the scheme of its own year, also in our online tests.']
    body += '<h2 id="rules">Rules to remember</h2><ul>' + ''.join(f'<li>{E(x)}</li>' for x in rules) + '</ul>'
    ended = not now; span = f'{min(yrs)} to {max(yrs)}' if yrs and min(yrs) < max(yrs) else ''
    title = pick_title(*([f'{name} Maths Marking Scheme {span}'] if ended else [f'{name} Maths Marking Scheme 2027, Year by Year', f'{name} Maths Marking Scheme 2027']))
    desc = compose(f'{name} maths marking scheme: questions, marks, time and negative marking{f" of every paper from {span}" if span else ""}, section by section.', *([] if ended else ['Current pattern for 2027.']), 'Free on अंक-IT.', 'No login needed to read it.')
    main = f"""{res_tabs(e, 'ms')}
<nav class="qlinks" aria-label="On this page">{toc}</nav>
{body}
<p class="pg-fine">Taken from the papers themselves. Always read the instructions on your own question paper and the official bulletin of the year.</p>
{cta(2, '', cur=f'{xdir(e)}/marking-scheme', exam=e)}"""
    u = f'/{xdir(e)}/marking-scheme'
    crumbs, bc = exam_trail(name, xdir(e).split('/')[-1], ('Marking scheme', u))
    return page(title, desc, SITE + u, band(crumbs, f'{exlogo(e, "/", 44)} {E(name)}: Maths Marking Scheme', 'Marks, negative marking, questions and time, now and in earlier years.', mk_kpi(now)) + '\n' + grid(main, 2, sl), 2, wide=True, jsonld=[bc])

def marking_hub():
    by = {r[0]: r for r in MK['current'][1]}; rows = ''; order = ['jee-main', 'jee-advanced', 'cuet', 'cbse', 'isc', 'nda', 'kcet', 'iat', 'iit-jam', 'cuet-pg', 'csir-net', 'gate']; ex = {x[2]: x for x in ALL_EXAMS}
    for sl in order:
        e = ex[sl]; r = [x.replace(', see below', '') for x in by[MK_ROW[sl]]]; cl = 'mk-n' if r[5][:1] == '−' else 'mk-0'
        rows += f'<tr>{ex_cell(e, f"{xdir(e)}/marking-scheme")}<td class="an-tx" data-l="Maths questions">{E(r[1])}</td><td class="an-tx" data-l="Marks">{E(r[2])}</td><td class="an-tx" data-l="Time">{E(r[3])}</td><td class="mk-p an-tx" data-l="Correct">{E(r[4])}</td><td class="{cl} an-tx" data-l="Wrong">{E(r[5])}</td>{go_cell(f"{xdir(e)}/marking-scheme", "Open", E(e[1]) + ": marking scheme")}</tr>'
    title = pick_title('Maths Marking Scheme of JEE, CUET, NDA, KCET & Boards', 'Maths Marking Scheme of Every Exam')
    desc = compose('Maths marking scheme of JEE Main, JEE Advanced, CUET-UG, NDA, KCET, IAT, CBSE, ISC, JAM, CUET-PG, NET and GATE: questions, marks and negative marking.', 'Year by year.')
    old = ''.join(f'<li><b><a href="/exams/{sl}/marking-scheme">{ex[sl][1]}</a></b><p>{t}</p></li>' for sl, t in (('iit-jee', '2000 to 2012, paper by paper. It is JEE Advanced now.'), ('aieee', '2002 to 2012, year by year. It is JEE Main now.')))
    main = f"""{an_sec('exams', 'Choose an exam', 'Its page has the sections and the scheme of every earlier year.', an_tbl((('Exam', ''), ('Maths questions', ''), ('Marks', ''), ('Time', ''), ('Correct', ''), ('Wrong', ''), ('', '')), rows, 'mk') + '<p class="pg-fine">CBSE and ISC: confirmed for 2027. The other exams have not announced a new pattern yet, so the table shows that of 2026.</p>')}
{an_sec('negative', 'Negative marking', 'Know before you guess.', '<ul class="fr-g"><li><b>None: attempt everything</b><p>KCET, CBSE Class 12 and ISC Class 12.</p></li><li><b>A wrong answer costs marks</b><p>JEE Main, CUET-UG, CUET-PG, NDA and IAT.</p></li><li><b>It depends on the section</b><p>JEE Advanced, IIT JAM, CSIR-NET and GATE.</p></li></ul>')}
{an_sec('old', 'Exams of earlier years', 'These two are held under a new name today.', f'<ul class="fr-g">{old}</ul>')}
{related('/', ('syllabus', 'Maths syllabus of each exam'), ('maths-pyps', 'Maths previous year papers (PYPs)'), ('exams', 'All exams we cover'))}
{cta(1, '', cur='marking-scheme/')}"""
    return page(title, desc, f'{SITE}/marking-scheme', band('<a href="/">Home</a> &rsaquo; <span aria-current="page">Marking scheme</span>', 'Marking Scheme of Each Exam', 'Questions, marks, time and negative marking of every maths paper, now and in earlier years.', ((len(order) + 2, 'exams'), ('2000&ndash;2026', 'years covered'))) + '\n' + grid(main, 1), 1, wide=True, jsonld=[crumb_ld(('Home', '/'), ('Marking scheme', '/marking-scheme'))])

def doc_sections(g):
    secs = ''
    for i, sec in enumerate(g['sections'], 1):
        subs = ''.join(f'<div class="gd-sub"><h3>{E(sb["h"])}</h3>{gd_blocks(sb["blocks"])}</div>' for sb in sec['subs'])
        secs += gd_fold(i, sec['h'], gd_blocks(sec['blocks']) + subs)
    return secs

IMP_NAMES = [('Research and Pure Mathematics', 'Mathematics, statistics and science degrees'), ('National and Private Engineering', 'IITs, NITs, IIITs, BITS and private universities'), ('State Engineering Exams', 'State colleges, many with double marks for maths'), ('Management, Architecture, Maritime and Defence', 'IIMs, B.Arch, Merchant Navy and the armed forces')]
def important_page():
    """/resources/important-exams: the calendar first, then the exams in four groups (v1283); on phones every exam is a card, never a table that must be swiped."""
    g = IMPORTANT; linked = set(); num = 0; secs = ''; cards = ''; *groups, cal = g['sections']
    if len(groups) != len(IMP_NAMES): raise SystemExit('important exams: the groups changed, see IMP_NAMES')
    def cell(c): return '<ul>' + ''.join(f'<li>{E(x)}</li>' for x in c['list']) + '</ul>' if isinstance(c, dict) else f'<p>{E(c)}</p>'
    def name(n):
        for nm, sl in EXAM_LINKS:   # the name of each exam with a guide on this site opens that guide
            if n.startswith(nm): linked.add(nm); e = next(x for x in ALL_EXAMS if x[2] == sl); return f'<th scope="row" class="an-lg">{exlogo(e, "/", 36)}<span><a href="/{info_url(e)}">{E(n)}</a><a class="an-gd" href="/{info_url(e)}">Full guide &rarr;</a></span></th>'
        return f'<th scope="row">{E(n)}</th>'
    for k, (sec, (h, small)) in enumerate(zip(groups, IMP_NAMES), 1):
        ts = [b['table'] for b in sec['blocks'] if 'table' in b]; n = sum(len(t) - 1 for t in ts); num += n; head = ts[0][0]
        rows = ''.join('<tr>' + name(r[0]) + ''.join(f'<td data-l="{E(head[i])}">{cell(c)}</td>' for i, c in enumerate(r) if i) + '</tr>' for t_ in ts for r in t_[1:])
        secs += fold(f'sec{k}', f'<span class="gd-ico">{svg(GD_ICONS[(k - 1) % len(GD_ICONS)], 20)}</span><span class="gd-t">{h}</span>', ''.join(f'<p>{E(b["p"])}</p>' for b in sec['blocks'] if 'p' in b) + an_tbl([(E(x), '') for x in head], rows, 'an-d'), k == 1, 'gd-f', f'{n} exams')
        cards += f'<li><a href="#sec{k}"><span class="gd-ico">{svg(GD_ICONS[(k - 1) % len(GD_ICONS)], 20)}</span><span><b>{h}</b><small>{small}</small></span><i>{n}</i></a></li>'
    if len(linked) != len(EXAM_LINKS): raise SystemExit('important exams: an exam of EXAM_LINKS has no row')
    ct = next(b['table'] for b in cal['blocks'] if 'table' in b); tip = next(b['p'] for b in cal['blocks'] if 'p' in b)
    cals = ''.join(f'<li><b>{E(m)}</b><p>{"".join(f"<span>{E(x)}</span>" for x in re.split(r", (?![^(]*[)])", ex))}</p><small>{E(to)}</small></li>' for m, ex, to in ct[1:])
    title = pick_title('Maths Exams After Class 12: Complete Roadmap')
    desc = 'JEE Main, JEE Advanced, NDA, IAT, KCET, CUET-UG and every other maths exam after Class 12: colleges, maths pattern, seats, dates and calendar.'
    crumbs = '<a href="../../">Home</a> &rsaquo; <span>Resources</span> &rsaquo; <span aria-current="page">Important exams after Class 12</span>'
    t1, _, t2 = tip.partition(': ')
    main = f"""<ul class="im-g">{cards}</ul>
{an_sec('calendar', 'When the exams are held', 'The usual months, so that you can plan the year. The exact dates are announced by each exam.', f'<ol class="im-c">{cals}</ol><p class="im-t"><b>{E(t1)}</b>{E(t2)}</p>')}
<h2 id="all">Every exam, group by group</h2>
{secs}
<p class="pg-fine">Dates, fees and patterns change every year. Always confirm them on the official website of each exam.</p>
{cta(2, "Practise mathematics chapter by chapter for JEE, KCET, NDA, IAT and more, with full solutions. Starting is free.", cur='resources/important-exams/')}"""
    body = band(crumbs, 'Important Mathematics Exams After Class 12', 'Every major entrance exam you can write with maths: which colleges it opens, how much maths it asks and when it is held.', ((num, 'exams'), (len(groups), 'groups'), (len(linked), 'full guides on this site'))) + '\n' + grid(main, 2)
    ld = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'}, {'@type': 'ListItem', 'position': 2, 'name': 'Important exams after Class 12', 'item': SITE + '/resources/important-exams/'}]}]
    return page(title, desc, SITE + '/resources/important-exams/', body, 2, ld, wide=True)

CSP = "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src https://usehxhvzhdbcmnmqaxoo.supabase.co https://accounts.google.com/gsi/; manifest-src 'self'; worker-src 'self'; base-uri 'self'; form-action 'none'"

def redirect_page(to, depth, name, alt=None):
    """An old address (for example /jee-maths/..., /exams/<exam>/<chapter>/, /exams/<exam>/about/). It sends the visitor on at once,
    its canonical is the new page and it is left out of the sitemap. NEVER noindex (v1284): search engines read refresh 0 as a permanent move and hand the value of the old address
    to the new page, but a noindex can make them drop the old one first."""
    up = '../' * depth; target = f'{SITE}/{to}'
    title = pick_title(f'Moved: {name}', *([f'Moved: {alt}'] if alt else []), f'Moved: {name.split(":")[0]}')
    return f'''<!doctype html>
<html lang="{LANG}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta http-equiv="refresh" content="0;url={E(target)}">
<title>{E(title)}</title>
<link rel="canonical" href="{E(target.split('#')[0])}">
<link rel="icon" type="image/png" sizes="32x32" href="{up}img/icon/icon-32.png?v={VER}">
<link rel="stylesheet" href="{up}site.css?v={VER}">
</head>
<body class="pg">
<main id="main" class="pg-moved"><h1>This page has moved</h1><p>This page has moved to <a href="{up}{to}">{E(name)}</a>.</p><p class="pg-fine">If you are not taken there automatically, use the link above.</p></main>
</body>
</html>
'''

def exams_hub():
    total = sum(STATS[e[0]]['questions'] for e in Q_EXAMS)
    title = pick_title('Exams: JEE Main, Advanced, KCET, NDA, IAT, CUET-UG, CBSE', 'Exams: JEE Main, Advanced, KCET, NDA, IAT, CUET-UG')
    desc = compose('Compare JEE Main, JEE Advanced, IIT-JEE, AIEEE, KCET, NDA, IAT, CUET-UG and CBSE: who conducts each exam, what it is for and the mode.',
                   f'{total:,} past maths questions.', 'Free on अंक-IT.')
    mx = max(STATS[e[0]]['questions'] for e in Q_EXAMS); old = ('aieee', 'iit-jee'); now = {'iit-jee': 'Now JEE Advanced', 'aieee': 'Now JEE Main'}
    def row(e):
        s = STATS.get(e[0]); who, to, mode = SHORT[e[0]]; d = NEXT_DATE.get(e[2])
        nx = f'<b>{E(d[2].split(", ")[1])}</b>' if d else f'<span class="mut">{now.get(e[2], "Not announced")}</span>'
        return (f'<tr>{ex_cell(e, info_url(e))}<td class="an-tx" data-l="For admission to">{E(to)}<small>{E(who)} · {E(mode)}</small></td>' + (bar_cell('Past questions', f'{s["questions"]:,}', s['questions'], mx) + f'<td class="nw" data-l="Years">{yr_span(s)}</td>' if s else '<td></td><td></td>')
                + f'<td class="nw" data-l="Next exam">{nx}</td>{go_cell(info_url(e), "Open", E(e[1]) + ": Basic Info")}</tr>')
    order = [e for e in ALL_EXAMS if e[2] not in old] + [e for e in ALL_EXAMS if e[2] in old]
    rows = ''.join(map(row, order))
    dated = sorted((e for e in ALL_EXAMS if e[2] in NEXT_DATE), key=lambda e: NEXT_DATE[e[2]][0]); wait = [e for e in ALL_EXAMS if e[2] not in NEXT_DATE and e[2] not in old]
    cds = ''.join(f'<div class="cd-card"><h3><a href="/{info_url(e)}#dates">{exlogo(e, "/", 30)} {E(e[1])}</a></h3>{countdown(e)}</div>' for e in dated)
    crumbs = '<a href="/">Home</a> &rsaquo; <span aria-current="page">Exams</span>'
    main = f"""{an_sec('compare', 'Compare the exams', 'Open an exam for its dates, pattern, safe scores, fees, seats and colleges; its other tabs hold the past questions, the papers, the syllabus and the marking scheme.', an_tbl((('Exam', ''), ('For admission to', ''), ('Past questions', 'an-w'), ('Years', 'nw'), ('Next exam', 'nw'), ('', '')), rows, 'an-ex'))}
{an_sec('selection-ratio', 'Selection ratio of each exam', 'How many candidates compete for one place: to clear the exam, and to get a seat. The exam page has the full table with good, medium and other colleges.', sel_all(order))}
{an_sec('dates', 'Next exam dates', 'The nearest exam stands first. For CBSE and ISC it is the day of the Mathematics paper.', f'<div class="cd-grid">{cds}</div>' + (f'<p class="pg-fine">{E(" and ".join(e[1] for e in wait))}: the date of 2027 is not announced yet. Dates can change, so confirm them on the official website of the exam.</p>' if wait else ''))}
{cta(1, "Pick an exam, open its papers shift by shift and practise with full solutions. Starting is free.", cur='exams/')}"""
    body = band(crumbs, 'Exams We Cover', 'Every exam with its date, pattern, colleges and all of its past maths questions.', ((len(ALL_EXAMS), 'exams'), (f'{total:,}', 'past questions'), (sum(STATS[e[0]]['papers'] for e in Q_EXAMS), 'past papers'), (f'{min(STATS[e[0]]["first"] for e in Q_EXAMS)}&ndash;{max(STATS[e[0]]["last"] for e in Q_EXAMS)}', 'years'))) + '\n' + grid(main, 1)
    ld = [crumb_ld(('Home', '/'), ('Exams', '/exams')), {'@context': 'https://schema.org', '@type': 'ItemList', 'name': 'Exams', 'itemListElement': [
            {'@type': 'ListItem', 'position': k + 1, 'name': e[1], 'url': exam_url(e)} for k, e in enumerate(ALL_EXAMS)]}]
    return page(title, desc, f'{SITE}/exams/', body, 1, ld, wide=True)

# ---------- About, Contact, Privacy, Terms ----------
def info_page(slug_, title, h1, desc, inner, ptype='WebPage', sub='', kpis=(), side='', toc=True):
    crumbs = f'<a href="../">Home</a> &rsaquo; <span aria-current="page">{E(h1)}</span>'
    body = band(crumbs, E(h1), sub, kpis, side) + '\n' + grid((inner if 'class="an-s"' in inner else parts(inner, toc)) + cta(1, '', cur=slug_ + '/'), 1, cls_='pg-text')
    canon = f'{SITE}/{slug_}/'
    ld = [{'@context': 'https://schema.org', '@type': ptype, 'name': h1, 'url': canon, 'description': desc, 'inLanguage': LANG,
           'isPartOf': {'@type': 'WebSite', 'name': 'अंक-IT Mathematics Dashboard', 'url': SITE + '/'}}, crumb_ld(('Home', '/'), (h1, '/' + slug_))]
    return page(title, desc, canon, body, 1, ld)

MAIL = f'<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>'

HELPLINES = (('14416', 'Tele-MANAS', 'Free mental health support of the Government of India, in many Indian languages. Also 1800-891-4416.'), ('1098', 'Childline', 'For everybody under 18, for any kind of trouble.'), ('112', 'Emergency', 'When you or somebody else is in danger.'))
def care_box(h='h2'):
    """The helplines: on every page of "I am with you" (the same numbers stand in care.js: change both together)."""
    li = ''.join(f'<li><a href="tel:{n}">{n}</a><b>{E(t)}</b>{E(x)}</li>' for n, t, x in HELPLINES)
    return f'<section class="cw-tel"><{h}>If things feel too heavy, talk to someone right now</{h}><p>These numbers are free and open day and night. You can also go to a person you trust: a parent, a teacher, a friend.</p><ul>{li}</ul></section>'

def about_page():
    A = STATS['_all']
    nprac = A['nonpyq_questions']
    I = lambda d, w=26: svg(d, w)
    offer = [
     ('i-green', '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', 'Question bank', f'More than {BANK_N[:-1]} questions, filtered by chapter, topic, level, exam and year, each with its answer and a full solution.'),
     ('i-purple', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M8 7h8M8 11h6"/>', 'Past papers, 2000 to 2026', 'JEE Main, JEE Advanced, CUET-UG, CBSE, ISC, KCET, NDA, IAT and more, paper by paper and chapter by chapter.'),
     ('i-rose', '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>', 'Daily practice problems', 'Ready-to-print sheets (DPPs) for every chapter, with an answer key.'),
     ('i-gold', '<path d="M12 3 3 8l9 5 9-5z"/><path d="M5 11v5c0 1.5 3 3 7 3s7-1.5 7-3v-5"/>', 'Handwritten handouts', 'Neat revision notes for every chapter of Class 11 and Class 12.'),
     ('i-blue', '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M7 9h4M7 12h7"/>', 'Online tests and reports', 'An exam-like screen with a timer and question palette, then your score, rank and weak topics.'),
     ('i-teal', '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 5.2a3 3 0 0 1 0 5.6M18 19a5 5 0 0 0-2.5-4.3"/>', 'I am with you', 'Studies, stress or a bad day: write to Ankit and get a personal answer.')]
    offer_html = ''.join(f'<article class="ab-card"><span class="ico {c}">{I(d)}</span><h3>{E(t)}</h3><p>{E(x)}</p></article>' for c, d, t, x in offer)
    steps = [('Sign in free', 'Use your Google account, and get all Premium features free for 7 days. Avanti students can use their ID.'),
             ('Practise by chapter', 'Open the question bank, DPPs, past papers and handouts, and check every answer against its full solution.'),
             ('Test and improve', 'Take timed tests, read your report, and go back to the topics where marks were lost.')]
    steps_html = ''.join(f'<li class="ab-step"><b>{i + 1}</b><div><h3>{E(t)}</h3><p>{E(x)}</p></div></li>' for i, (t, x) in enumerate(steps))
    who = [('Students', 'Class 11, Class 12 and droppers preparing for JEE, the boards, CUET-UG, KCET, NDA and IAT.', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/>'),
           ('Everybody who teaches', 'Ready questions, printable sheets and past papers with answer keys for a class.', '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/>'),
           ('Everybody who likes maths', 'Working, in college or just curious: one free account, the same for all.', '<path d="M12 3v18M3 12h18"/>'),
           ('Avanti Fellows learners', 'Avanti Fellows students get Premium free and sign in with their Avanti ID.', '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>')]
    who_html = ''.join(f'<article class="ab-who"><span class="ab-wi">{I(d, 22)}</span><div><h3>{E(t)}</h3><p>{E(x)}</p></div></article>' for t, x, d in who)
    vals = [('Accuracy first', 'Every question has an answer and a worked solution. If something looks wrong, tell us and we correct it.'),
            ('Clear, not clever', 'Solutions are written to be followed step by step, in the order a student would think.'),
            ('Free to start', 'You can begin without paying. Premium adds practice questions, DPPs, all handouts and PDFs with worked solutions.')]
    vals_html = ''.join(f'<div class="ab-val"><h3>{E(t)}</h3><p>{E(x)}</p></div>' for t, x in vals)
    inner = f"""<h2>What you get</h2>
<div class="ab-grid">{offer_html}</div>
<h2>How it works</h2>
<ol class="ab-steps">{steps_html}</ol>
<h2>Who it is for</h2>
<div class="ab-whos">{who_html}</div>
<h2>What we believe</h2>
<div class="ab-vals">{vals_html}</div>
<h2>The person behind it</h2>
<div class="ab-person"><span class="ab-av" aria-hidden="true">AK</span><div><h3>Ankit Kamboj</h3><p>Ankit is a maths teacher and the creator of अंक-IT. He builds and maintains the dashboard so that students can practise the questions that matter for each chapter, test themselves, and ask when something is heavy.</p><p><a class="sb sb-pri" href="../contact/">Get in touch</a></p>{social_row('soc soc-about')}</div></div>
"""
    return info_page('about', 'About Us: Free-to-Start JEE Maths Practice | अंक-IT', 'About us', 'About अंक-IT Mathematics Dashboard: a free-to-start JEE maths question bank with past papers, DPPs, handouts and online tests, built by Ankit Kamboj.', inner, 'AboutPage', 'Serious maths practice that is free to start and easy to follow, for everybody who learns maths.', ((BANK_N, 'questions'), (f'{nprac:,}', 'practice questions'), (len(CH), 'chapters'), (len(ALL_EXAMS), 'exams, 2000 to 2026')), toc=False)

def contact_page():
    from urllib.parse import quote
    def mt(subject, body):
        return E(f'mailto:{CONTACT_EMAIL}?subject={quote(subject, safe="")}&body={quote(body, safe="")}')
    I = lambda d, w=24: svg(d, w)
    topics = [
     ('i-blue', '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 'Trouble signing in', 'Google or Avanti ID sign-in is not working.', 'Help with signing in', 'Hello,\n\nMy name: \nThe email or Avanti ID I use: \nWhat happens when I try to sign in: \n\nThank you'),
     ('i-gold', '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>', 'Premium and payments', 'A payment was taken but Premium is not showing, or you were charged by mistake.', 'Premium or payment problem', 'Hello,\n\nMy name: \nThe email or Avanti ID I use: \nPayment date and Razorpay reference: \nWhat went wrong: \n\nThank you'),
     ('i-rose', '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>', 'A mistake in a question', 'Found a wrong answer, a typo or an unclear solution? We want to fix it.', 'Mistake in a question', 'Hello,\n\nQuestion ID (shown on the question): \nWhat is wrong: \nWhat you think is correct: \n\nThank you'),
     ('i-purple', '<path d="M12 3 4 6v6c0 4.5 3.2 7.5 8 9 4.8-1.5 8-4.5 8-9V6z"/>', 'Your personal data', 'Ask what we hold about you, correct it, or delete your account.', 'Request about my personal data', 'Hello,\n\nI would like to: (see my data / correct my data / delete my account)\nThe email or Avanti ID I use: \n\nThank you'),
     ('i-green', '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>', 'Ideas and suggestions', 'A feature you would like, a chapter we should add, or feedback on the site.', 'Suggestion for the dashboard', 'Hello,\n\nMy suggestion: \n\nThank you')]
    cards = ''.join(f'<article class="ct-card"><span class="ico {c}">{I(d)}</span><h3>{E(t)}</h3><p>{E(x)}</p><a class="sb sb-line" href="{mt(sub, body)}">Email about this</a></article>' for c, d, t, x, sub, body in topics)
    faqs = [('I cannot sign in. What should I check?', 'Make sure you picked the right option: Google for most users, and your Avanti ID with date of birth only if you are an Avanti student. If it still fails, use the Help & Support button in the Login window or write to us.'),
            ('I paid for Premium but it is not showing.', 'Sign out and sign in again first. If it still shows Free, write to us with the payment date and the Razorpay payment reference so we can check it.'),
            ('What happens when my free week ends?', 'Nothing is charged and nothing is lost. Your account becomes Free, and your results stay. Buy Premium only if you liked it.'),
            ('How do I delete my account?', 'Write to us from the email or Avanti ID you use, with the subject "Request about my personal data", and tell us you want your account deleted.')]
    faq_html = ''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in faqs)
    check = ['Your name', 'The email or Avanti ID you sign in with', 'What you were doing and what went wrong', 'A screenshot, if it helps', 'The question ID, for a mistake in a question']
    check_html = ''.join(f'<li>{CHECK}<span>{E(c)}</span></li>' for c in check)
    inner = f"""{an_sec('help', 'How can we help?', 'Choose a topic: an email opens with the right questions already in it.', f'<div class="ct-grid">{cards}</div>')}
<div class="ct-two">{an_sec('faq', 'Quick answers', 'The four questions we get most often.', f'<div class="faq faq-s">{faq_html}</div>')}
{an_sec('write', 'Before you write', 'These details help us answer you faster.', f'<ul class="ticks">{check_html}</ul><p class="pg-fine">You can also open <b>Help &amp; Support</b> in the Login window. How we handle your information: <a href="../privacy/">privacy policy</a>.</p>')}</div>
{an_sec('talk', 'Need to talk, not about the website?', 'Studies, stress, family, the future.', '<p>Write to Ankit in <a href="/i-am-with-you"><b>I am with you</b></a>. The page also has helplines that answer day and night.</p>')}
{an_sec('channels', 'Find us on', 'New papers, tests and handouts are announced here.', social_row('soc soc-list', labels=True))}"""
    mail = f'<div class="ct-h"><span class="ct-ic">{I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', 28)}</span><div><small>Write to us</small><b>{MAIL}</b><span>We reply from this address. Please check your spam folder too.</span></div></div>'
    return info_page('contact', 'Contact Us: Help With Sign-in, Plans & Questions | अंक-IT', 'Contact us', 'Contact अंक-IT Mathematics Dashboard for help with sign-in, Premium and payments, a mistake in a question, or your personal data.', inner, 'ContactPage', 'We read every message about the dashboard: sign-in, plans, a mistake in a question, or an idea.', side=mail, toc=False)

def not_found_page():
    I = '/'
    cards = [('Exams', 'JEE, CBSE, ISC, CUET-UG, KCET, NDA, IAT and more', I + 'exams/'), ('Chapterwise analysis', 'Every chapter and exam in numbers', I + 'maths'),
             ('Most important questions', 'Similar and sure-shot JEE Main questions', I + 'most-important/jee-main/'), ('Previous year papers', 'Every paper with its answer key', I + 'maths-pyps'),
             ('Plans', 'Free, and one Premium plan for everybody', I + '#plans'), ('Contact us', 'Tell us what you were looking for', I + 'contact/')]
    items = ''.join(f'<a class="nf-card" href="{h}"><b>{E(t)}</b><span>{E(d)}</span></a>' for t, d, h in cards)
    body = (f'<main id="main"><section class="nf"><div class="nf-sym" aria-hidden="true"><i>&sum;</i><i>&int;</i><i>&pi;</i><i>&radic;</i><i>&infin;</i><i>&theta;</i></div>'
            f'<div class="swrap nf-in"><p class="nf-code">404</p><h1>This page took a wrong turn</h1>'
            f'<p class="nf-sub">The page you opened does not exist, or it has moved. Let\u2019s get you back to practising.</p>'
            f'<p class="nf-btns"><a class="sb sb-gold sb-lg" href="{I}">Go to the home page</a><a class="sb sb-lg nf-alt when-in" href="{I}dashboard">Open your dashboard</a>'
            f'<a class="sb sb-lg nf-alt when-out" data-login href="#login" rel="nofollow">Login</a></p></div></section>'
            f'<div class="swrap nf-wrap"><h2 class="nf-h">Or try one of these</h2><div class="nf-grid">{items}</div></div></main>')
    html = page('Page not found | अंक-IT', 'This page does not exist or has moved. Try the home page, the exams, the maths chapters or the past papers on अंक-IT instead.', None, body, 0, up=I, noindex=True)
    # an address that ends with a slash (/maths/circle/) is normally served by Cloudflare's URL Rewrite rule "Slash at the end" and never reaches this page.
    # Safety net (visitors whose internet provider still sends them straight to GitHub, or if Cloudflare is ever turned off): fix-slash.js, FIRST in the head,
    # sends them to the address without the slash before anything is drawn.
    return re.sub(r'(<meta http-equiv="Content-Security-Policy"[^>]*>\n)', lambda m: m.group(1) + f'<script src="/fix-slash.js?v={VER}"></script>\n', html, count=1)

def privacy_page():
    inner = f'''<p>This policy explains what information अंक-IT Mathematics Dashboard (“we”, “the website”) collects, why, and the choices you have. It applies to this website and the services behind it.</p>
<h2>Information we collect</h2>
<ul>
<li><b>Account details:</b> your name and email from Google sign-in, your mobile number if you choose to give it, or your Avanti ID if you are an Avanti student.</li>
<li><b>Profile details:</b> what you are doing (studying, teaching, working or other), your school or college and your class, if you choose to fill them in. Every field is optional. For Avanti students, the details in the Avanti list.</li>
<li><b>Practice and test data:</b> the tests you attempt, your answers, scores, time taken, ranks and reports, the questions you practise, bookmarks, saved sheets, game scores, and how many questions you put into PDFs and other files.</li>
<li><b>I am with you:</b> what you write there and the answers. If you write as a guest: your name, the mail address or mobile number you give, and your message.</li>
<li><b>What you post:</b> comments, error reports and photos of your own solutions that you add to a question. Please do not write personal details in them.</li>
<li><b>Payment records:</b> for Premium, the order and payment reference, the amount and the status. Card, UPI and bank details are entered on Razorpay’s payment window and are never seen or stored by us.</li>
<li><b>Security information:</b> the IP address and time of Avanti ID sign-in attempts, used to block guessing of IDs. For Avanti ID sign-in we check the date of birth you enter against the school record; we do not display it.</li>
<li><b>Browser storage:</b> your sign-in session, your light or dark theme choice and a copy of question files so the site opens faster. These stay on your device and are cleared when you sign out where possible.</li>
</ul>
<h2>How we use it</h2>
<ul><li>To sign you in, give you the right plan and show your own results.</li>
<li>To let the administrator, Ankit Kamboj, see how the dashboard is used and help learners.</li>
<li>To count the limits of each plan.</li>
<li>To take and confirm payments for Premium.</li>
<li>To keep the service secure, fix problems and answer your messages.</li></ul>
<p>We do not sell your personal information.</p>
<h2>Who can see it</h2>
<ul><li><b>You</b> can see your own profile, results and payments.</li>
<li><b>The administrator</b> (Ankit Kamboj) sees what every learner does here: account and profile details, all tests with their reports, practice, downloads, games and payments. Ankit may share your test results as a PDF, for example with you or your parents; the file never holds your phone number or email address.</li>
<li><b>“I am with you”</b> is private: only you and Ankit can read it. No email is sent about it, and the administrator’s tables show only how many questions you asked, never the text. You can delete a conversation at any time, and it is then gone for both. Ankit answers a guest by mail or phone, uses these details only for that, and deletes them when the guest asks.</li>
<li><b>Other students and the public</b> cannot see your results. Ranks compare scores without showing other students’ names.</li>
<li><b>Comments and own solutions</b> that you add to a question can be seen by other signed-in members with Premium, and by administrators.</li></ul>
<h2>Services we rely on</h2>
<p>We use <b>Google</b> for sign-in, <b>Supabase</b> to store accounts and results and to serve the question files, <b>Razorpay</b> to process payments, <b>GitHub Pages</b> to host the website and <b>Cloudflare</b> to deliver it quickly and safely. These providers process data as needed to provide their service and under their own privacy policies.</p>
<h2>Cookies and similar technologies</h2>
<p>The website uses browser storage to keep you signed in and to remember your settings. It does not use advertising or tracking cookies at the moment. If that changes, this page will be updated first.</p>
<h2>How long we keep data</h2>
<p>We keep your account and results while your account is active, and payment records as long as needed for accounting. Sign-in attempt records are kept for a limited time for security.</p>
<h2>Children</h2>
<p>The dashboard is used by school students, many of them under 18. If you are a parent or guardian and have a concern, contact us.</p>
<h2>Your choices</h2>
<p>You can change your profile and delete your conversations yourself. You can ask us to correct or delete your account and data, or ask what we hold about you, by writing to {MAIL} from the email or Avanti ID you use. We will respond as soon as we reasonably can.</p>
<h2>Changes</h2>
<p>If we change this policy we will update the date above. Questions? See the <a href="../contact/">contact page</a>.</p>'''
    return info_page('privacy', 'Privacy Policy | अंक-IT', 'Privacy policy', 'How अंक-IT Mathematics Dashboard collects, uses and protects your information, including sign-in, test results, messages and payments.', inner, sub=f'What information we collect, why, who can see it and the choices you have.<small>Last updated: {UPDATED}</small>')

def terms_page():
    inner = f'''<p>By signing in to or using अंक-IT Mathematics Dashboard (“the website”) you agree to these terms. If you do not agree, please do not use it.</p>
<h2>Using the website</h2>
<ul><li>Sign in with your own account and keep it secure. Do not share your account.</li>
<li>Every field of the profile is optional. What you do fill in should be correct.</li>
<li>Use the website for learning and teaching. Do not try to break, overload or bypass its security or plan limits, and do not use automated tools to copy the question bank.</li></ul>
<h2>Plans and payments</h2>
<ul><li><b>Free:</b> available to anyone who signs in.</li>
<li><b>Free week:</b> every new account has all Premium features for 7 days, once. No payment details are asked, nothing is charged, and it ends by itself.</li>
<li><b>Premium:</b> a paid membership for one year from purchase. The price shown at checkout applies (currently ₹365, the same for everybody) and payment is handled by Razorpay. It does not renew by itself. Files with practice questions are limited to 50 questions a day.</li>
<li><b>Avanti:</b> Avanti Fellows students and staff get Premium free.</li>
<li>All payments are final: please read the <a href="../refund-policy/">refund policy</a>. If a payment itself went wrong (for example money was deducted but your plan did not start), <a href="../contact/">contact us</a> and we will look into it.</li></ul>
<h2>Content and copyright</h2>
<p>The questions, solutions, handouts, tests and design of the website are provided for your own study and teaching. You may not copy, resell, republish or share paid content, or share your Premium account. Previous-year questions come from the examinations of their respective conducting bodies and are included for practice.</p>
<h2>I am with you</h2>
<p>This is a place to write to Ankit, a person, who answers as soon as possible. It is not an emergency service and does not replace a doctor or a counsellor. In danger call 112; Tele-MANAS (14416) and Childline (1098) answer day and night.</p>
<h2>Tests and results</h2>
<p>Tests, scores and ranks are for practice and self-assessment. We work to keep questions and answers correct, but mistakes can happen. Please report them. We do not guarantee any result in an examination.</p>
<h2>Availability</h2>
<p>We try to keep the website available but it may sometimes be unavailable for maintenance or because of problems outside our control. Features and plans may change over time.</p>
<h2>Ending access</h2>
<p>We may suspend or close accounts that break these terms. You can stop using the website at any time and ask us to delete your account.</p>
<h2>Limits of responsibility</h2>
<p>The website is provided “as is”. To the extent the law allows, we are not responsible for losses that come from using it, such as a result in an examination.</p>
<h2>Governing law</h2>
<p>These terms are governed by the laws of India.</p>
<h2>Changes and contact</h2>
<p>We may update these terms and will change the date above when we do. Questions? Write to {MAIL} or see the <a href="../contact/">contact page</a>. Our <a href="../privacy/">privacy policy</a> explains how we handle your information.</p>'''
    return info_page('terms', 'Terms of Use | अंक-IT', 'Terms of use', 'Terms of use for अंक-IT Mathematics Dashboard: your account, the Free and Premium plans, payments, tests and results, content and acceptable use.', inner, sub=f'The rules for using the website, its plans and its content.<small>Last updated: {UPDATED}</small>')

def refund_page():
    inner = f'''<div class="know"><div><b>No refund once paid</b><span>When you buy a Premium membership and the payment goes through, the amount is not returned. Please decide before you pay.</span></div></div>
<h2>What this means</h2>
<ul><li>Every payment for a plan on अंक-IT Mathematics Dashboard is final. We do not refund it, wholly or in part, whether you used the plan a lot, a little or not at all.</li>
<li>We also do not refund if you change your mind, buy the wrong plan, forget to use it, or lose access because you broke the <a href="../terms/">terms of use</a>.</li>
<li>A plan is not paused, cancelled early for money back, or moved to another person.</li></ul>
<h2>Why we work this way</h2>
<p>A Premium membership gives you full access the moment it starts: the whole question bank, solutions, handouts and tests. Digital content cannot be handed back, so we keep the rule simple and the price low.</p>
<h2>Try before you pay</h2>
<p>The Free plan is open to everyone who signs in, and the previous-year questions stay free. Use it first, look at the <a href="../#plans">plans and prices</a>, and buy Premium only when you are sure it is what you want.</p>
<h2>When a payment itself goes wrong</h2>
<p>This is not a refund: it is fixing a mistake in the payment. If money left your account but your Premium did not start, write to us with the date, the amount and the payment reference you got from your bank or UPI app, and we will check it and set it right. Payments that fail are returned to your account by your bank or payment provider on their own schedule.</p>
<h2>Contact</h2>
<p>Questions about a payment? Write to {MAIL} or use the <a href="../contact/">contact page</a>. See also our <a href="../terms/">terms of use</a> and <a href="../privacy/">privacy policy</a>.</p>'''
    return info_page('refund-policy', 'Refund Policy | अंक-IT', 'Refund Policy', 'Refund policy of अंक-IT Mathematics Dashboard: once a Premium payment goes through it is not refunded, so try the free plan first. Help if a payment fails.', inner, sub=f'A Premium payment is final. Please try the Free plan before you pay.<small>Last updated: {UPDATED}</small>')

FAQ = [
 ('Do I need to sign up?', 'Not for reading: every past paper and every previous year question with its answer and solution is open without a login, and so are the free tests of the latest papers and the games. Sign up (free) to save your scores and track your performance, and to open the dashboard with its mock tests, practice questions (Non-PYQs), DPPs and handouts.'),
 ('Is the Mathematics Dashboard free?', 'Yes, you can start free. Sign in with Google to practise every previous year question with its answer and solution, sit past papers and mock tests, and see your reports. PDFs of past papers with the answer key are free too. Premium adds the practice questions from books and sheets, DPPs and the Mix DPP Maker, all handouts, PDFs with worked solutions, and your rank. Every new account gets all Premium features free for 7 days.'),
 ('Who is it for?', 'Students of Class 11, Class 12 and droppers preparing for maths in JEE Main, JEE Advanced, the CBSE and ISC Class 12 boards, CUET-UG, KCET, NDA, IAT, IIT JAM, CUET-PG, CSIR-NET and GATE. Everybody else who likes or teaches maths is welcome too: there is one kind of account for all.'),
 ('What is in the Free plan and what is in Premium?', 'Free: all previous year questions with solutions, every past paper with a free PDF and answer key, chapter-wise and full-length mocks made from PYQs, your own tests, reports with topic analysis, the first Class 11 and Class 12 handouts, and three questions in I am with you. Premium adds practice questions from books and sheets, DPPs, the Mix DPP Maker, all handouts, PDFs with worked solutions, mocks with a PYQ, practice or mixed source, your rank among everyone who took the test, and as many questions in I am with you as you need.'),
 ('How much does Premium cost?', '₹365 a year, the same for everybody. The first 7 days are free: all Premium features, no payment details, and nothing is charged by itself. Avanti students get Premium free. A payment is not refunded once made, so use your free week first.'),
 ('What tests can I take?', 'Previous year papers of every exam, shift by shift, chapter-wise mocks, must-solve similar questions, full-length mocks with the official duration and marking, and your own tests with the chapters, difficulty and time you choose.'),
 ('When do I see the correct answers after a test?', 'You see your score, ranks, right and wrong answers, marks and topic analysis as soon as you submit. The correct answers open when the time of the paper is over, for example 3 hours after you started a 3-hour paper, even if you submitted early, so answers cannot be passed on while others are still writing.'),
 ('What if my internet or power goes during a test?', 'The timer pauses by itself while your internet or power is gone and carries on from where it stopped when you open the test again. Your saved answers stay in your account. Switching tabs or apps is different: it is a warning, and the fifth warning submits the test.'),
 ('How do I sign in?', 'Use your Google account: pick it in the small Google box at the top of the page, or click Login. Avanti students can use their Avanti ID instead. A short form follows; every field is optional. Your account can be open on one computer, one phone and one tablet at the same time.'),
 ('What is I am with you?', 'A private place to write about studies, stress, family or the future. Ankit reads it and answers in the same conversation. Three questions are free, and a learner who feels low is never stopped by a limit. Helplines that answer day and night stand on the same page.'),
 ('How many practice questions can I download?', 'Files can hold up to 50 practice questions a day on Premium, so that the time goes into solving and not into collecting PDFs. Practising on the screen has no limit, and past-paper PDFs do not count.'),
]


def clock_strip():
    """The countdown to JEE Main and JEE Advanced, at the very top of the home page."""
    cards = ''
    for sl in ('jee-main', 'jee-advanced'):
        e = next(x for x in EXAMS if x[2] == sl); iso, label, nice = NEXT_DATE[sl]
        cards += (f'<div class="clk clk-{sl}" data-cd="{iso}"><div class="clk-top">{exlogo(e, "", 52).replace(' loading="lazy"', '')}'
                  f'<div><p class="clk-n">{E(label)}</p><p class="clk-d">{E(nice)}</p></div></div>'
                  f'<div class="cd-n clk-t" role="timer" aria-label="Countdown to {E(label)}"><div><b data-u="d">&ndash;</b><span>days</span></div><div><b data-u="h">&ndash;</b><span>hours</span></div><div><b data-u="m">&ndash;</b><span>minutes</span></div><div><b data-u="s">&ndash;</b><span>seconds</span></div></div>'
                  f'<a class="clk-go" href="exams/{SLUG_OF.get(sl, sl)}">Dates, safe scores and pattern &rarr;</a></div>')
    return ('<section class="clock" aria-label="Countdown to JEE Main and JEE Advanced"><div class="swrap"><div class="clock-head">'
            '<p class="clock-kick">Want to explore IIT (GTA campus), Practice More, Work Hard.</p>'
            '<p class="clock-h">Your exams are coming. Make every day count.</p></div>'
            f'<div class="clock-grid">{cards}</div><p class="clock-fine">Dates can change: always confirm on the official website.</p></div></section>')

# ---------- the home page (goes inside index.html) ----------
# ---------- the latest paper of each exam, free and without a login (owner's order, 25 Dec 2026): free.js, free/<exam>.json (free_papers.py) ----------
FREE = json.load(open('.github/scripts/free-papers.json', encoding='utf-8'))
def free_tiles(skip=None):
    return '<div class="fpt-grid">' + ''.join(f'<a class="fpt" data-p="{f["slug"]}" href="/free-paper/{f["slug"]}"><img class="exlogo" src="/img/exams/{f["slug"]}.webp?v={VER}" alt="" width="52" height="52" loading="lazy"><b>{E(f["exam"])}</b><span>{E(f["when"])}</span><small>{f["n"]} questions &middot; {f["mins"]} min</small><i>Start free &rarr;</i></a>' for f in FREE if f['slug'] != skip) + '</div>'

def free_shell(html, *scripts):
    # opts.js writes a small style element and the papers are read from this site: two additions to the page's security policy (the same as the /q/ pages)
    html = html.replace("style-src 'self';", "style-src 'self' 'unsafe-inline';").replace("connect-src https", "connect-src 'self' https")
    v = f'?v={VER}'
    return html.replace('</head>', (f'<link rel="stylesheet" href="/katex-q.css{v}">\n' if scripts else '') + f'<link rel="stylesheet" href="/free.css{v}">\n'
                        + ''.join(f'<script src="/{x}" defer></script>\n' for x in scripts + (f'free.js{v}',)) + '</head>', 1)

def free_page():
    """/free-paper: the list of the free papers. Each paper has its own address, /free-paper/<exam> (owner's order, 25 Dec 2026)."""
    crumbs = '<a href="./">Home</a> &rsaquo; <span aria-current="page">Free papers</span>'
    body = (band(crumbs, 'Mathematics Exams - Without Login (NTA Style)', 'Take the latest maths paper of any exam as a real timed test. Your score and the full solutions follow as soon as you submit.')
            + f'<main id="main" class="swrap fp-wrap">{free_tiles()}</main>')
    return free_shell(page('Free Maths Mock Test: Latest Papers | अंक-IT', 'Take the latest JEE Main, JEE Advanced, KCET, NDA, IAT, CBSE, ISC and CUET-UG maths paper as a free timed test. No login needed, and your score at once.', SITE + '/free-paper', body, 0, [crumb_ld(('Home', '/'), ('Free papers', '/free-paper'))]))

# ---------- Games (owner's order, 27 Dec 2026): free for everybody without a login, saving a score needs an account. /games = the games dashboard (every game and "Your scores");
# each game has its own page /games/<slug> (what it is, instructions, settings, Start Game, its scores). A new game = its page function, a row in GAMES and its own script (see games/games.js). ----------
def games_shell(html, *scripts):
    v = f'?v={VER}'
    html = html.replace("style-src 'self';", "style-src 'self' 'unsafe-inline';").replace("connect-src https", "connect-src 'self' https")   # as in free_shell()
    return html.replace('</head>', (f'<link rel="stylesheet" href="/katex-q.css{v}">\n' if scripts else '') + f'<link rel="stylesheet" href="/games/games.css{v}">\n' + ''.join(f'<script src="/{x}" defer></script>\n' for x in ('games/games.js' + v,) + scripts + ('games/offline.js' + v,)) + '</head>', 1)

def free_note():
    tick = svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 20)
    return ('<section class="gm-free"><p>Learn by playing, in the classroom or at home.</p><ul>' + ''.join(f'<li>{tick}{t}</li>' for t in ('100% free', 'No login needed', 'No app to install', 'Works offline too')) + '</ul><small>Log in only if you want to save your scores.</small></section>')
def offline_btn(g):   # games/offline.js puts the whole game into one file in the visitor's browser
    return f'<button type="button" class="sb gm-dl" data-offline="{g["slug"]}">{svg("<path d=\'M12 4v11m-5-4.5 5 5 5-5M5 20h14\'/>", 20)}<span>Download to play offline</span></button>'

def tug_page(g):
    n = len(json.load(open('games/l1.json', encoding='utf-8'))['q']); steps = [
        ('Two teams, one rope', 'Stand on the left and the right of the board. Each team has its own four big buttons A, B, C and D at the bottom.'),
        ('Read, solve, press', 'The question is in the upper half. The first team with the correct answer pulls the rope one step.'),
        ('Wrong means out', 'A wrong answer puts your team out for that question, and the other team can still answer. So solve first, then press.'),
        ('Pull the flag over your line', 'Five steps win the match at once. After the last question the team in the lead wins. A level match goes to a golden question.')]
    how = ''.join(f'<li><b>{E(a)}</b><span>{E(b)}</span></li>' for a, b in steps)
    crumbs = '<a href="/">Home</a> &rsaquo; <a href="/games">Games</a> &rsaquo; <span aria-current="page">Tug of War</span>'
    body = f"""<section class="gm-hero"><div class="swrap"><nav class="pg-crumbs" aria-label="Breadcrumb">{crumbs}</nav><h1>Tug of War: Maths Game</h1><p>Two teams, one rope and easy maths questions from real CBSE, ISC, KCET and NDA papers. Play on the classroom smart board, or alone against the computer.</p><div class="gm-top"><div class="gm-act"><a class="sb sb-gold sb-lg" href="#setup">Play now</a>{offline_btn(g)}</div><p class="gm-badges"><b>No login needed</b><b>100% free</b></p></div></div><canvas id="tugPreview" role="img" aria-label="Two teams of students pulling a rope"></canvas></section>
<main id="main" class="swrap gm-wrap gm-full">
<section class="gm-card" id="setup"><div class="gm-h"><h2>Set up your match</h2><a class="gm-link" href="#how">How to play</a></div><div id="tugSetup"><p class="gm-mute">Loading the game&hellip;</p></div></section>
<section class="gm-card" id="how"><h2>How to play</h2><ol class="gm-how">{how}</ol>
<ul class="gm-tips"><li><b>Power pull:</b> three correct answers in a row pull two steps.</li><li><b>Against the computer:</b> press the answer itself. A correct answer gives 10 points and up to 10 more for speed; a win gives 25.</li><li><b>Keyboard:</b> left team A S D F, right team J K L ; for the answers A to D. Alone: 1 to 4. P pauses the game.</li></ul></section>
<div class="gm-three"><section class="gm-card gm-off"><div><h2>Play without internet</h2><p>Download the whole game as one file. Copy it to the smart board, a laptop or a pen drive and open it with a double click: all questions and pictures are inside.</p></div>{offline_btn(g)}</section>
<section class="gm-card"><h2>Your scores</h2><div data-scores="tug-of-war"></div></section>
<section class="gm-card gm-about"><h2>About the questions</h2><p>All {n:,} questions are Level 1 (one idea, one or two steps) multiple choice questions of real past papers. Choose one exam or one chapter, or mix everything. After the match you see every question with its answer and a link to the full solution.</p></section></div></main>"""
    ld = [crumb_ld(('Home', '/'), ('Games', '/games'), ('Tug of War', '/games/tug-of-war')), {'@context': 'https://schema.org', '@type': 'VideoGame', 'name': 'Tug of War: Maths Game', 'url': f'{SITE}/games/tug-of-war', 'image': f'{SITE}/img/games/tug-of-war.webp', 'gamePlatform': 'Web browser', 'applicationCategory': 'Game', 'operatingSystem': 'Any', 'isAccessibleForFree': True, 'inLanguage': LANG, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'INR'}}]
    v = f'?v={VER}'
    return games_shell(page('Tug of War Maths Game for Class 11, 12 | अंक-IT', 'Free maths tug of war for the classroom smart board: two teams answer easy CBSE, ISC, KCET and NDA questions and pull the rope. No login needed.', f'{SITE}/games/tug-of-war', body, 0, jsonld=ld),
                       f'mathfit.js{v}', 'vendor/katex-0.16.22.min.js', 'vendor/katex-auto-render-0.16.22.min.js', f'opts.js{v}', f'games/tug-art.js{v}', f'games/kit.js{v}', f'games/tug-scene.js{v}', f'games/tug.js{v}')

def cricket_page(g):
    n = len(json.load(open('games/l1.json', encoding='utf-8'))['q']); steps = [
        ('One question, one ball', 'The batting team answers with its own four big buttons A, B, C and D. The question is in the upper half.'),
        ('Fast answers hit sixes', 'A quick correct answer is a SIX. Later it is worth 4, then 2, then 1. The yellow number shows what it is worth now.'),
        ('Wrong means a catch', 'A wrong answer, or no answer in time, is a chance for the fielding team. If they answer correctly, the wicket falls.'),
        ('Chase the score', 'The second team has to beat the score of the first team before its overs or its wickets are over.')]
    how = ''.join(f'<li><b>{E(a)}</b><span>{E(b)}</span></li>' for a, b in steps)
    crumbs = '<a href="/">Home</a> &rsaquo; <a href="/games">Games</a> &rsaquo; <span aria-current="page">Cricket Run Chase</span>'
    body = f"""<section class="gm-hero ck-hero"><div class="swrap"><nav class="pg-crumbs" aria-label="Breadcrumb">{crumbs}</nav><h1>Cricket Run Chase: Maths Game</h1><p>Answer easy maths questions from real CBSE, ISC, KCET and NDA papers and hit fours and sixes. Two teams on the smart board, or you against the computer.</p><div class="gm-top"><div class="gm-act"><a class="sb sb-gold sb-lg" href="#setup">Play now</a>{offline_btn(g)}</div><p class="gm-badges"><b>No login needed</b><b>100% free</b></p></div></div><canvas id="ckPreview" role="img" aria-label="A cricket match: a bowler, a batter and a crowd"></canvas></section>
<main id="main" class="swrap gm-wrap gm-full">
<section class="gm-card" id="setup"><div class="gm-h"><h2>Set up your match</h2><a class="gm-link" href="#how">How to play</a></div><div id="ckSetup"><p class="gm-mute">Loading the game&hellip;</p></div></section>
<section class="gm-card" id="how"><h2>How to play</h2><ol class="gm-how">{how}</ol>
<ul class="gm-tips"><li><b>Against the computer:</b> the computer has batted first and you chase its score. Press the answer itself; a wrong answer or no answer is a wicket.</li><li><b>Points when you play alone:</b> 5 for every run, 25 for a win and 5 for every wicket left.</li><li><b>Keyboard:</b> left team A S D F, right team J K L ; for the answers A to D. Alone: 1 to 4. P pauses the game.</li></ul></section>
<div class="gm-three"><section class="gm-card gm-off"><div><h2>Play without internet</h2><p>Download the whole game as one file. Copy it to the smart board, a laptop or a pen drive and open it with a double click: all questions and pictures are inside.</p></div>{offline_btn(g)}</section>
<section class="gm-card"><h2>Your scores</h2><div data-scores="cricket-run-chase"></div></section>
<section class="gm-card gm-about"><h2>About the questions</h2><p>All {n:,} questions are Level 1 (one idea, one or two steps) multiple choice questions of real past papers. Choose one exam or one chapter, or mix everything. After the match you see every question with its answer and a link to the full solution.</p></section></div></main>"""
    ld = [crumb_ld(('Home', '/'), ('Games', '/games'), ('Cricket Run Chase', '/games/cricket-run-chase')), {'@context': 'https://schema.org', '@type': 'VideoGame', 'name': 'Cricket Run Chase: Maths Game', 'url': f'{SITE}/games/cricket-run-chase', 'image': f'{SITE}/img/games/cricket-run-chase.webp', 'gamePlatform': 'Web browser', 'applicationCategory': 'Game', 'operatingSystem': 'Any', 'isAccessibleForFree': True, 'inLanguage': LANG, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'INR'}}]
    v = f'?v={VER}'
    return games_shell(page('Cricket Maths Game for Class 11, 12 | अंक-IT', 'Free maths cricket game for the classroom smart board: answer easy CBSE, ISC, KCET and NDA questions fast to hit fours and sixes. No login needed.', f'{SITE}/games/cricket-run-chase', body, 0, jsonld=ld),
                       f'mathfit.js{v}', 'vendor/katex-0.16.22.min.js', 'vendor/katex-auto-render-0.16.22.min.js', f'opts.js{v}', f'games/cricket-art.js{v}', f'games/kit.js{v}', f'games/cricket-scene.js{v}', f'games/cricket.js{v}')

def relay_page(g):
    n = len(json.load(open('games/l1.json', encoding='utf-8'))['q']); steps = [
        ('Four houses, four runners each', 'It is a 4 &times; 100 m relay race. Every house has four runners and one baton.'),
        ('One question for each house', 'Blue, Green, Red, Yellow: each house gets its own question and touches the answer on the board.'),
        ('Fast answers win metres', 'The lead is inversely proportional to the time: 60 &divide; seconds. In 10 seconds you win 6 m, in 5 seconds 12 m. A wrong or late answer wins nothing.'),
        ('Run and pass the baton', 'After four questions all four run and hand the baton to the next runner. After 4 rounds and 16 questions the house in front wins.')]
    how = ''.join(f'<li><b>{E(a)}</b><span>{b}</span></li>' for a, b in steps)
    crumbs = '<a href="/">Home</a> &rsaquo; <a href="/games">Games</a> &rsaquo; <span aria-current="page">Relay Race</span>'
    body = f"""<section class="gm-hero rl-hero"><div class="swrap"><nav class="pg-crumbs" aria-label="Breadcrumb">{crumbs}</nav><h1>Relay Race: Maths Game</h1><p>A 4 &times; 100 m relay for the four houses of your class, with easy maths questions from real CBSE, ISC, KCET and NDA papers. The faster you answer, the farther ahead you run.</p><div class="gm-top"><div class="gm-act"><a class="sb sb-gold sb-lg" href="#setup">Play now</a>{offline_btn(g)}</div><p class="gm-badges"><b>No login needed</b><b>100% free</b></p></div></div><canvas id="rlPreview" role="img" aria-label="Four children in blue, green, red and yellow shirts running a relay race in a stadium"></canvas></section>
<main id="main" class="swrap gm-wrap gm-full">
<section class="gm-card" id="setup"><div class="gm-h"><h2>Set up your race</h2><a class="gm-link" href="#how">How to play</a></div><div id="rlSetup"><p class="gm-mute">Loading the game&hellip;</p></div></section>
<section class="gm-card" id="how"><h2>How to play</h2><ol class="gm-how">{how}</ol>
<ul class="gm-tips"><li><b>In class:</b> make four rows or four houses. Type your own house names or use the JNV houses, and choose the shirt colours.</li><li><b>Alone:</b> you run against three computer houses, with two questions for each runner.</li><li><b>Keyboard:</b> A to D or 1 to 4 for the answers. P pauses the race.</li></ul></section>
<div class="gm-three"><section class="gm-card gm-off"><div><h2>Play without internet</h2><p>Download the whole game as one file. Copy it to the smart board, a laptop or a pen drive and open it with a double click: all questions and pictures are inside.</p></div>{offline_btn(g)}</section>
<section class="gm-card"><h2>Your scores</h2><div data-scores="relay-race"></div></section>
<section class="gm-card gm-about"><h2>About the questions</h2><p>All {n:,} questions are Level 1 (one idea, one or two steps) multiple choice questions of real past papers. Choose one exam or one chapter, or mix everything. After the race you see every question with its answer and a link to the full solution.</p></section></div></main>"""
    ld = [crumb_ld(('Home', '/'), ('Games', '/games'), ('Relay Race', '/games/relay-race')), {'@context': 'https://schema.org', '@type': 'VideoGame', 'name': 'Relay Race: Maths Game', 'url': f'{SITE}/games/relay-race', 'image': f'{SITE}/img/games/relay-race.webp', 'gamePlatform': 'Web browser', 'applicationCategory': 'Game', 'operatingSystem': 'Any', 'isAccessibleForFree': True, 'inLanguage': LANG, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'INR'}}]
    v = f'?v={VER}'
    return games_shell(page('Relay Race Maths Game for 4 Teams, Class 11, 12 | अंक-IT', 'Free maths relay race for four houses on the classroom smart board: 16 easy CBSE, ISC, KCET and NDA questions. Fast answers run ahead. No login needed.', f'{SITE}/games/relay-race', body, 0, jsonld=ld),
                       f'mathfit.js{v}', 'vendor/katex-0.16.22.min.js', 'vendor/katex-auto-render-0.16.22.min.js', f'opts.js{v}', f'games/relay-art.js{v}', f'games/kit.js{v}', f'games/relay-scene.js{v}', f'games/relay.js{v}')

GAMES = [{'slug': 'relay-race', 'name': 'Relay Race', 'text': 'A 4 × 100 m relay for four houses. The faster the answer, the farther ahead the runner.', 'tags': ('4 teams or 1 player', 'Smart board', 'Easy questions'), 'page': relay_page},
         {'slug': 'cricket-run-chase', 'name': 'Cricket Run Chase', 'text': 'Answer fast to hit fours and sixes, then defend your score or chase the target.', 'tags': ('2 teams or 1 player', 'Smart board', 'Easy questions'), 'page': cricket_page},
         {'slug': 'tug-of-war', 'name': 'Tug of War', 'text': 'The first team with the correct answer pulls the rope. Pull the flag over your line to win.', 'tags': ('2 teams or 1 player', 'Smart board', 'Easy questions'), 'page': tug_page}]
def games_page():
    cards = ''.join(f'<div class="gm-item"><a class="gm-game" href="/games/{g["slug"]}"><img src="/img/games/{g["slug"]}.webp?v={VER}" alt="" width="960" height="480"><span class="gm-gt"><b>{E(g["name"])}</b><span>{E(g["text"])}</span><small>{"".join(f"<i>{E(t)}</i>" for t in g["tags"])}</small><em>Play free &rarr;</em></span></a>{offline_btn(g)}</div>' for g in GAMES)
    body = (band('<a href="/">Home</a> &rsaquo; <span aria-current="page">Games</span>', 'Maths Games', 'Race, bat and pull with real exam questions, alone or with the whole class.')
            + f'<main id="main" class="swrap gm-wrap">{free_note()}<div class="gm-grid">{cards}<div class="gm-game gm-soon"><b>More games are coming</b><span>New games will appear here.</span></div></div>'
            + '<section class="gm-card"><h2>Your scores</h2><div data-scores=""></div></section></main>')
    return games_shell(page('Free Maths Games for Class 11 and 12 | अंक-IT', 'Free maths games for the classroom smart board and for home, with real CBSE, ISC, KCET and NDA questions. Play without a login; log in to save scores.', SITE + '/games', body, 0, [crumb_ld(('Home', '/'), ('Games', '/games'))]))

def free_exam_page(f):
    P = json.load(open(f'free/{f["slug"]}.json', encoding='utf-8')); ex, sl = f['exam'], f['slug']; year = re.search(r'20\d\d', f['when']).group()
    h1 = f'{ex} Mathematics Exam - Without Login (NTA Style)'
    secs = [(s['name'].split(' · ', 1), sum(1 for q in P['qs'] if q['s'] == s['k'])) for s in P['secs']]
    # the pattern, the marking and the chapters of THIS paper, so the ten pages do not read alike (owner, 26 Dec 2026)
    kinds, rows_ = {'MCQ': 'One correct option', 'MSQ': 'One or more correct options', 'Numerical': 'Numerical answer'}, []
    for k in dict.fromkeys((q.get('s', ''), q['t'], q['c'], q['w']) for q in P['qs']):
        n = sum(1 for q in P['qs'] if (q.get('s', ''), q['t'], q['c'], q['w']) == k); nm = next((x['name'].split(' · ')[0] for x in P['secs'] if x['k'] == k[0]), '')
        c, w = (f'{float(v):.2f}'.rstrip('0').rstrip('.') for v in k[2:])
        rows_.append(f'<tr><td>{E(nm + ": " if nm else "") + kinds[k[1]]}</td><td class="num">{n}</td><td class="num">+{c}</td><td class="num">{"0" if w == "0" else "&minus;" + w}</td></tr>')
    chl = lambda c, nm: f'<a href="/maths/{CH_SLUG[c]}">{E(nm)}</a>' if c in CH_SLUG else E(nm)
    ab = next((e[4] for e in EXAMS + [CUET] if e[2] == {'cuet-ug': 'cuet'}.get(sl, sl)), {'cbse': 'The CBSE Class 12 Mathematics (041) board paper has 38 questions in five sections: 80 marks in three hours, with no negative marking. This online test has the 20 multiple choice questions of Section A in 30 minutes; the written questions of Sections B to E are in the whole paper, which you can read and download.', 'isc': 'The ISC Class 12 Mathematics (860) board paper of 2026 has 22 questions for 80 marks in three hours, with no negative marking: Section A for everyone, then Section B or Section C. This online test has the 16 multiple choice questions of all three sections in 24 minutes; the written questions are in the whole paper, which you can read and download.', 'iit-jam': 'IIT JAM is the entrance test for the MSc programmes of the IITs and the IISc. Its Mathematics (MA) paper covers real analysis, multivariable calculus, differential equations, linear algebra and algebra.', 'cuet-pg': 'CUET-PG Mathematics (SCQP19) is the entrance test for M.Sc. Mathematics at Delhi University, BHU and many other universities. It has 75 questions of Mathematics, all to be answered in 90 minutes.', 'csir-net': 'CSIR-NET Mathematical Sciences (704) decides JRF, Assistant Professor and Ph.D. admission. Of its 120 questions you answer 60: any 15 in Part A, any 25 in Part B and any 20 in Part C.', 'gate': 'GATE Mathematics (MA) has 10 questions of General Aptitude and 55 of Mathematics, all to be answered. The score is used for M.Tech. and Ph.D. admission.'}[sl] if sl in ('cbse', 'isc', 'iit-jam', 'cuet-pg', 'csir-net', 'gate') else '')
    facts = (f'<h2>{E(ex)} maths pattern and marking in this paper</h2><p>{E(ab)}</p>' + tbl(['Type of question', 'Questions', 'Correct', 'Wrong'], ''.join(rows_), 'pg-narrow', (1, 2, 3))
             + f'<h2>Chapters asked in this {E(ex)} paper</h2><p>{f["lv"][0]} questions are easy, {f["lv"][1]} medium and {f["lv"][2]} hard by our levels.</p>' + tbl(['Chapter', 'Questions'], ''.join(f'<tr><td>{chl(c, nm)}</td><td class="num">{n}</td></tr>' for c, nm, n in f['ch']), 'pg-narrow', (1,)))
    parts = f'<p>The sections are {"; ".join(f"<strong>{E(n[0])}</strong> ({E(n[1])}, {k} questions)" for n, k in secs)}.' + (' You choose either Section B1 or Section B2.' if P.get('choose') else '') + '</p>' if secs else ''
    guide = {'cuet-ug': 'cuet'}.get(sl, sl); guide = f' Read more about the exam in our <a href="/exams/{sl}">{E(ex)} page</a>.' if any(e[2] == guide for e in ALL_EXAMS) else ''
    more = f' See also <a href="/exams/{sl}/maths-pyps">all {f["exam"]} maths question papers</a>.' if any(x['dir'] == sl for x in PAPERS) else ''
    join = ('<section class="fp-up" id="fp-join" aria-label="Create a free account"><div><h2>Save your score and keep practising</h2><p>This test is open to everyone, so your score is not saved. With a free account you can:</p>'
            '<ul><li>Save every score, with topic-wise analysis</li><li>Take every other previous year paper, with full solutions</li><li>Take chapter-wise and full-length mock tests</li></ul></div>'
            '<div class="fp-go"><a class="sb sb-gold sb-lg when-out" data-login href="#login" rel="nofollow">Create your free account</a><a class="sb sb-gold sb-lg when-in" href="/dashboard">Open your dashboard</a><small class="when-out">Free to join. No credit card required.</small></div></section>')
    about = (f'<section class="fp-about"><h2>About this {E(ex)} maths paper</h2><p>This is the Mathematics paper of {E(ex)}, {E(f["when"])}{" (its multiple choice questions)" if sl in ("cbse", "isc") else ""}, as an online test: {f["n"]} questions in {f["mins"]} minutes for {f["max"]:g} marks. '
             f'It is marked by the marking scheme of the exam, and your result appears as soon as you submit: score, accuracy, marks by section, and the correct answer and full solution of every question.{guide}{more}</p>{parts}{facts}<h2>Latest papers of other exams</h2>{free_tiles(sl)}</section>')
    crumbs = f'<a href="/">Home</a> &rsaquo; <a href="/free-paper">Free papers</a> &rsaquo; <span aria-current="page">{E(ex)}</span>'
    body = band(crumbs, h1) + f'<main id="main" class="swrap fp-wrap"><div id="fp" data-p="{sl}"><p class="fp-wait">Loading the paper…</p></div><noscript><p>The test needs JavaScript. Please turn it on in your browser.</p></noscript>{join}{about}</main>'
    ld = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + u} for i, (n, u) in enumerate((('Home', '/'), ('Free papers', '/free-paper'), (ex, f'/free-paper/{sl}')))]}]
    html = page(f'{ex} Mathematics Exam {year} - Without Login | अंक-IT', compose(f'Take the {ex} maths paper ({f["when"]}) as a free online test without login.', f'{f["n"]} questions, {f["mins"]} minutes, NTA style.', 'Score and full solutions at once.'), f'{SITE}/free-paper/{sl}', body, 2, jsonld=ld)
    v = f'?v={VER}'
    return free_shell(html, f'mathfit.js{v}', 'vendor/katex-0.16.22.min.js', 'vendor/katex-auto-render-0.16.22.min.js', f'opts.js{v}', f'match.js{v}')

def home_block():
    feats = [
     ('i-blue', svg('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M7 9h4M7 12h7"/>'), 'NTA-style online tests', 'A full-screen test with timer, question palette, mark for review and auto-submit. Past papers, chapter-wise and full-length mocks, or a test of your own. The timer pauses if your internet or power goes.'),
     ('i-gold', svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'), 'Instant reports and ranks', 'Score, accuracy, your rank, topic-wise analysis and time per question. Correct answers open when the paper time is over.'),
     ('i-green', svg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'), f'{BANK_N} question bank', 'Filter by chapter, topic, level, exam and year. Every question comes with its answer and a full solution.'),
     ('i-purple', svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M8 7h8M8 11h6"/>'), f'{len(PAPERS)} past papers, 2000–2026', 'JEE, CBSE, ISC, CUET-UG, KCET, NDA, IAT and more, paper by paper and chapter by chapter, with answer keys and free PDFs.'),
     ('i-rose', svg('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>'), 'DPPs and handouts', 'Daily practice sheets and handwritten revision notes for every chapter.'),
     ('i-teal', svg('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 5.2a3 3 0 0 1 0 5.6M18 19a5 5 0 0 0-2.5-4.3"/>'), 'I am with you', 'Studies, stress, family or a bad day: write to Ankit and get a personal answer. Three questions are free.'),
     ('i-blue', svg('<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>'), 'Chapterwise analysis', 'How often each exam asks every chapter and topic, year by year and level by level, counted from real papers. No login needed.'),
     ('i-green', svg('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M12 12v6M9 15l3 3 3-3"/>'), 'Free papers and tests', 'Read any past paper, save it as a PDF, and take the latest paper of every exam as a timed test without a login.'),
     ('i-gold', svg('<path d="M7.5 7h9a5 5 0 0 1 5 5.4l-.4 3.3a2.6 2.6 0 0 1-4.7 1.1L15 15H9l-1.4 1.8a2.6 2.6 0 0 1-4.7-1.1l-.4-3.3A5 5 0 0 1 7.5 7z"/><path d="M8 9.6v3M6.5 11.1h3"/>'), 'Maths games for the class', f'{", ".join(g["name"] for g in GAMES)}: free games with real exam questions, made for the smart board and for one player.')]
    feat_html = ''.join(f'<article class="fcard"><span class="ico {c}">{i}</span><p class="hd">{E(t)}</p><p>{E(d)}</p></article>' for c, i, t, d in feats)
    def frame(src, alt, first=False):
        load = 'fetchpriority="high"' if first else 'loading="lazy"'
        return (f'<div class="frame"><div class="frame-bar"><i></i><i></i><i></i><span>unkganit.com</span></div>'
                f'<img src="img/shots/{src}.webp" width="1366" height="800" alt="{E(alt)}" {load} decoding="async"></div>')
    hero_shot = (f'<div class="hero-shot">{frame("dashboard-home", "The अंक-IT dashboard: exam countdowns, practice cards for PYQs, DPPs and tests, and your progress", True)}'
                 f'<div class="mock-float"><span class="ic">{svg("<circle cx=\'11\' cy=\'11\' r=\'7\'/><path d=\'M21 21l-4.3-4.3\'/>", 22)}</span><div><small>Dashboard</small><b>{BANK_N} questions</b><em>with full solutions</em></div></div></div>')
    pts = ''.join(f'<li>{CHECK}{t}</li>' for t in ['Free to start', 'Questions with full solutions', 'Made for JEE, boards and CUET-UG', 'Works on phone and laptop'])
    # ----- real dashboard screens in a swipeable carousel (script adds the arrows, tabs and dots; without it the slides still swipe/scroll) -----
    shots = [('dashboard-home', 'Dashboard', 'Everything you practise, in one place', 'Your home screen: PYQs, practice questions, DPPs, tests, handouts and games, the countdown to JEE Main and JEE Advanced, and your own progress.', 'The अंक-IT dashboard home with the exam countdowns, practice cards and a progress panel'),
             ('pyq-overview', 'PYQs', 'Every chapter, understood at a glance', 'See how many questions each chapter had, how many came in the last 5 years, which subtopics matter most, the year-wise graph and your own progress, then practise by level, topic or year.', 'The overview of the chapter Application of Derivative in JEE Main: 239 questions, 13 topics and your progress'),
             ('mock-tests', 'Tests/Exams', 'Five ways to be tested', 'Past papers shift by shift, chapter-wise mocks, must-solve similar questions, full-length mocks with the official timing and marking, and tests you design yourself.', 'The Tests page with previous year papers, chapter wise mock, full length mock and a practice test builder'),
             ('own-test', 'Your Own Test', 'Design the exact test you need', 'Choose PYQ, practice or a mix, the chapters, a difficulty slider, the number of questions and the time. JEE Advanced Paper 1 and Paper 2 patterns are built in.', 'The practice test builder with source, chapters, difficulty and time'),
             ('dpp-maker', 'Mix DPP Maker', 'A ready-to-print DPP in one click', 'Pick chapters and subtopics, set the toughness and the mix of previous-year and practice questions, and get a clean practice sheet with answer key and explanations.', 'The Mix DPP Maker with toughness and source sliders'),
             ('handouts', 'Handouts', 'Handwritten revision notes for every chapter', 'Neatly handwritten notes for all chapters of Class 11 and 12. Read them in the built-in viewer, or download them to revise offline.', 'The Handouts page with a note for every chapter'),
             ('online-test', 'Online Test', 'The real exam screen, before the real exam', 'A full-screen, timed test with the question palette, mark for review and auto-submit, followed by your score, rank and topic-wise report.', 'The online test window with the question palette and timer')]
    PIX = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
    def slide_img(s, i):
        if i == 0: return frame(s[0], s[4])
        f = frame(s[0], s[4]).replace(f'src="img/shots/{s[0]}.webp"', f'src="{PIX}" data-src="img/shots/{s[0]}.webp"').replace(' loading="lazy"', '')
        return f + f'<noscript><img src="img/shots/{s[0]}.webp" width="1366" height="800" alt="{E(s[4])}"></noscript>'
    slides = ''.join(f'<div class="car-slide" id="car-s{i}" role="tabpanel" aria-roledescription="slide" aria-label="{i + 1} of {len(shots)}: {E(s[1])}" data-title="{E(s[1])}">{slide_img(s, i)}<div class="car-cap"><p class="hd">{E(s[2])}</p><p>{E(s[3])}</p></div></div>' for i, s in enumerate(shots))
    showcase = ('<div class="car" data-car><div class="car-tabs" hidden></div><div class="car-view">'
                f'<div class="car-track" tabindex="0" role="group" aria-roledescription="carousel" aria-label="Screens from the dashboard">{slides}</div>'
                '<button type="button" class="car-btn car-prev" aria-label="Previous screen" hidden>&lsaquo;</button><button type="button" class="car-btn car-next" aria-label="Next screen" hidden>&rsaquo;</button></div>'
                '<div class="car-dots" hidden></div></div>')
    # ----- chapters as cards -----
    def chcard(c):
        return (f'<div class="chc"><span class="chc-code">{c["code"]}</span><p class="chc-name"><a class="stretch" href="maths/{slug(c)}/">{E(short(c))}</a></p>'
                f'<p class="chc-sub">{len(c["subs"])} subtopics</p><div class="chc-st"><span><b>{c["m"]}</b> JEE Main</span><span><b>{c["a"]}</b> Advanced</span></div><i class="chc-go" aria-hidden="true">&rarr;</i></div>')
    c11 = ''.join(chcard(c) for c in CH if cls(c) == '11'); c12 = ''.join(chcard(c) for c in CH if cls(c) == '12')
    oos = ''.join(f'<div class="chc chc-oos"><span class="chc-code">{code}</span><p class="chc-name">{E(n)}</p><p class="chc-sub">Out of syllabus</p></div>' for code, n in OOS)
    # ----- exams -----
    exam_cards = ''.join(f'<div class="exc"><div class="exc-top">{exlogo(e, "", 52)}<p class="exc-name"><a class="stretch" href="{info_url(e)}">{E(e[1])} papers</a></p></div><p>{E(e[3])}</p><dl class="exc-facts"><div><dt>Conducted by</dt><dd>{E(SHORT[e[0]][0])}</dd></div><div><dt>Mode</dt><dd>{E(SHORT[e[0]][2])}</dd></div></dl><div class="exc-st"><span><b>{STATS[e[0]]["questions"]:,}</b> questions</span><span><b>{STATS[e[0]]["first"]}–{STATS[e[0]]["last"]}</b></span><span><b>{STATS[e[0]]["papers"]}</b> papers</span></div></div>' for e in Q_EXAMS)
    tick = lambda items: ''.join(f'<li>{CHECK}<span>{E(t)}</span></li>' for t in items)
    def card(p, hot=False):
        btn_cls = 'sb sb-gold' if hot else 'sb sb-line'
        return (f'<div class="plan{" hot" if hot else ""}">{"<span class=\"ptag\">7 days free</span>" if hot else ""}<p class="plan-name">{E(p["name"])}</p><div class="price">{p["price"]}</div><p class="for">{E(p["for"])}</p>'
                f'<ul>{tick(p["items"])}</ul><a class="{btn_cls}" data-login href="#login" rel="nofollow">{E(p["cta"])}</a></div>')
    plans = ('<div class="plan-week"><b>7 days free to use all Premium features.</b><span>Sign-up and login are free. If you like it, buy Premium (Rs. 365 a year). No payment details now, and nothing is charged by itself.</span></div><div class="plans plans-2">'
        + card({'name': 'Free', 'price': '&#8377;0', 'for': 'For everybody, for as long as you like', 'cta': 'Sign up free', 'items': ['All previous year questions of every exam, with answers and solutions', 'Past papers, chapter-wise and full-length mocks from PYQs, and your own tests', 'Reports with topic analysis', 'PDFs of past papers and previous year questions, with answer key', 'First Class 11 and Class 12 handouts to view', 'Three questions in I am with you']})
        + card({'name': 'Premium', 'price': '&#8377;365 <small>a year</small>', 'for': 'One plan, the same for everybody', 'cta': 'Start 7 days free', 'items': ['Everything in Free', 'All practice questions from books and sheets, with solutions', 'DPPs and the Mix DPP Maker, with PDFs (50 practice questions a day)', 'All handouts to view and download', 'PDFs with worked solutions', 'Mocks and own tests with PYQ, practice or a mix, and a difficulty slider', 'Your rank, the average and the top score of a test', 'I am with you, as often as you need']}, True)
        + '</div><p class="plan-av">Avanti student? Premium is free for you: log in and choose <b>Use your ID</b>.</p>')
    faq_html = ''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in FAQ)
    return f"""{header(0)}
<main id="main">
{clock_strip()}
<section class="hero"><div class="swrap hero-in">
<div><span class="eyebrow"><i></i>JEE · CBSE · ISC · CUET-UG · KCET · NDA · IAT · IIT JAM · CUET-PG · CSIR-NET · GATE</span>
<h1>Maths question bank, PYQs and DPPs <em>with full solutions</em></h1>
<p class="lead">Practise maths with a question bank, PYQs (previous-year papers), DPPs, handouts and NTA-style online tests, all with full solutions, for Class 11 and 12 and for JEE, CBSE, ISC, CUET-UG, KCET, NDA and IAT.</p>
<div class="hero-cta"><a class="sb sb-gold sb-lg when-out" data-login href="#login" rel="nofollow">Start practising free</a><a class="sb sb-gold sb-lg when-in" href="dashboard">Open your dashboard</a><a class="sb sb-white-line sb-lg" href="/maths-pyqs">ChapterWise PYQs</a></div>
<ul class="hero-pts">{pts}</ul></div>
{hero_shot}
</div></section>
<section class="stats" aria-label="At a glance"><div class="swrap stats-in">
<div class="stat"><b>{BANK_N}</b><span>Questions in the bank</span></div><div class="stat"><b>{STATS["_all"]["nonpyq_questions"]:,}</b><span>Non-PYQ practice questions</span></div>
<div class="stat"><b>{len(CH)}</b><span>Chapters, {D["tot_sub"]} subtopics</span></div><div class="stat"><b>{len(PAPERS)}</b><span>Past papers, 2000–2026</span></div></div></section>
<section class="sec sec-alt sec-free" id="free-papers"><div class="swrap"><div class="sec-head"><span class="kick">Free &middot; No login</span><h2>Previous year papers of every exam</h2><p>Open any paper with its answer key. The latest one of each exam is also a free timed test, with your score and full solutions at once.</p></div>{paper_tiles()}</div></section>
<section class="sec" id="dashboard"><div class="swrap"><div class="sec-head"><span class="kick">Inside the dashboard</span><h2>See what you get after you log in</h2><p>Real screens from the dashboard: question bank, DPP builder, past papers, handouts and the online test window.</p></div>{showcase}</div></section>
<section class="sec sec-alt" id="features"><div class="swrap"><div class="sec-head"><span class="kick">Everything in one place</span><h2>Everything you need to practise maths</h2><p>Practise, test yourself and track your progress without juggling PDFs, apps and notebooks.</p></div>
<div class="grid3">{feat_html}</div></div></section>
<section class="sec sec-alt" id="chapters"><div class="swrap"><div class="sec-head"><span class="kick">Syllabus</span><h2>Every maths chapter, covered</h2><p>{len(CH)} chapters and {D["tot_sub"]} subtopics, with the number of JEE Main and JEE Advanced questions asked from each. Open a chapter to see its subtopics.</p></div>
<h3 class="chc-h">Class 11 <small>{sum(1 for c in CH if cls(c) == "11")} chapters</small></h3><div class="chc-grid">{c11}</div>
<h3 class="chc-h">Class 12 <small>{sum(1 for c in CH if cls(c) == "12")} chapters</small></h3><div class="chc-grid">{c12}</div>
<h3 class="chc-h">Out of syllabus <small>no longer in the current JEE syllabus, but still in the question bank</small></h3><div class="chc-grid">{oos}</div>
<p class="chp-note"><a class="sb sb-line" href="maths">See all chapters with question counts</a></p></div></section>
<section class="sec" id="exams"><div class="swrap"><div class="sec-head"><span class="kick">Exams</span><h2>Built for the exams you are preparing for</h2><p>{sum(STATS[e[0]]["questions"] for e in Q_EXAMS):,} previous-year maths questions, paper by paper. Open an exam to see its questions by chapter and year.</p></div><div class="exc-grid">{exam_cards}</div><p class="home-more"><a href="exams/#dates">All exam dates and countdowns</a> &middot; <a href="/maths-pyps">Previous year papers with answer key (PDF)</a> &middot; <a href="/maths-pyqs">Chapterwise previous year questions</a> &middot; <a href="resources/important-exams/">Important exams after Class 12</a> &middot; <a href="exams/cuet-ug">CUET-UG guide</a></p></div></section>
<section class="sec sec-alt" id="with-you"><div class="swrap split"><div><span class="kick">I am with you</span><h2>A bad day is easier with someone beside you.</h2><p>Studies, exam stress, family, the future: write to Ankit in your own words, in Hindi, Hinglish or English. A real person reads it and answers.</p>
<ul class="ticks">{tick(['Private: only you and Ankit can read it', 'Three questions free, and help on a heavy day is always free', 'Short pages for a bad test, exam fear, sleep and a plan for today'])}</ul>
<a class="sb sb-pri" href="/i-am-with-you">Open I am with you</a> <button type="button" class="sb sb-line when-out" data-guest>Write as a guest</button></div>
{care_box('h3')}</div></section>
<section class="sec sec-promo"><div class="swrap"><div class="sec-head"><span class="kick">Downloads</span><h2>Free PDFs of every past paper</h2><p>Each paper on one page with its answer key. Chapterwise, topicwise and yearwise PDFs are in your dashboard.</p></div>{promo_band('')}</div></section>
<section class="sec" id="plans"><div class="swrap"><div class="sec-head"><span class="kick">Plans</span><h2>Start free. Upgrade when you are ready.</h2><p>One plan for everybody, one price for a year.</p></div>{plans}</div></section>
<section class="sec sec-alt" id="faq"><div class="swrap"><div class="sec-head"><span class="kick">FAQ</span><h2>Frequently asked questions</h2></div><div class="faq">{faq_html}</div></div></section>
<section class="cta"><h2>Ready to practise smarter?</h2><p>Create your free account and start with any chapter today.</p><a class="sb sb-gold sb-lg when-out" data-login href="#login" rel="nofollow">Login or register</a><a class="sb sb-gold sb-lg when-in" href="dashboard">Continue to the dashboard</a></section>
</main>
{footer(0, share=True)}"""

# ---------- public number pages: question counts, chapter-wise count, chapter weightage ----------
ALL = STATS['_all']
PYQ_N, NP_N = ALL['pyq_questions'], ALL['nonpyq_questions']

def num(n): return f'{int(n):,}'

# ---------- past-paper pages (owner's order, 26 Dec 2026) ----------
# /exams/<exam>/maths-pyps lists the papers of one exam, /<exam>/maths-<...> is one whole paper with its answer key: made by build_papers.py, which leaves the light facts
# of every page in papers.json. Here: the page of all exams (/maths-pyps) and the links to them from the other public pages.
MONTHS = ('January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December')
PAPERS_FILE = '.github/scripts/papers.json'
PAPERS = json.load(open(PAPERS_FILE, encoding='utf-8')) if os.path.exists(PAPERS_FILE) else []
def crumb_ld(*items): return {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + u} for i, (n, u) in enumerate(items)]}
def paper_path(r):
    """The address of the paper page of a record (or of a row of exam-stats.json: exam key and label), '' when it has none."""
    return next((x['path'] for x in PAPERS if x['p'] == r['paper'] and x['y'] == int(r['year']) and r['exam'] in (x['e'], x['ex'])), '')
def papers_of(stat): return [x for x in PAPERS if x['ex'] == stat]
def papers_span(ps): a, b = min(x['y'] for x in ps), max(x['y'] for x in ps); return str(a) if a == b else f'{a}&ndash;{b}'
def papers_box(e):
    """Banner at the TOP of the exam, analysis and paper-wise pages (owner, 26 Dec 2026)."""
    ps = papers_of(e[0])
    if not ps: return ''
    return (f'<div class="know"><div><b>{E(e[1])} maths question papers with answer key</b><span>{f"{len(ps)} papers of {papers_span(ps)}, each" if len(ps) > 1 else f"The {papers_span(ps)} paper"} on one page: read it, share it or save it as a PDF. No login needed.</span></div>'
            f'<a class="know-btn" href="/exams/{ps[0]["dir"]}/maths-pyps">{BOOK}{E(e[1])} question papers{ARROW}</a></div>')

def paper_tiles():
    """Home page: every card opens the list of all papers of its exam; the free test of the latest paper is the first button there (owner's order, 26 Dec 2026, v1226)."""
    out = ''
    for f in FREE:
        ps = [x for x in PAPERS if x['dir'] == f['slug']]
        out += f'<a class="fpt" data-p="{f["slug"]}" href="/exams/{f["slug"]}/maths-pyps"><img class="exlogo" src="/img/exams/{f["slug"]}.webp?v={VER}" alt="" width="52" height="52" loading="lazy"><b>{E(f["exam"])}</b><span>{len(ps)} papers</span><small>{papers_span(ps)}</small><i>See all papers &rarr;</i></a>'
    return f'<div class="fpt-grid">{out}</div>'

def papers_hub_page():
    """/maths-pyps: "Maths Previous Year Papers (PYPs)" (owner's order, 28 Dec 2026, v1274, v1276; /question-papers until v1275): the papers of every exam WITH their levels and toughness; the old pages /resources/paper-wise-analysis/... lead to the lists."""
    dirs = list(dict.fromkeys(x['dir'] for x in PAPERS)); order = ['jee-main', 'jee-advanced', 'cuet-ug', 'cbse', 'isc', 'nda', 'kcet', 'iat', 'aieee', 'iit-jee', 'iit-jam', 'cuet-pg', 'csir-net', 'gate']; dirs.sort(key=lambda d: order.index(d) if d in order else 99)
    tot = len(PAPERS); by = {rslug(e): e for e in ALL_EXAMS}
    title = pick_title('Maths Question Papers with Answer Key (PDF), All Exams', 'Maths Question Papers with Answer Key')
    desc = compose(f'{tot} maths question papers with answer keys and toughness: JEE Main, JEE Advanced, CUET-UG, CBSE Class 12, NDA, KCET, IAT and more.', 'Free to read and to save as a PDF.')
    def card(d):
        ps = [x for x in PAPERS if x['dir'] == d]; q = sum(x['q'] for x in ps); e = by[d]; av = sum(tough_score({**x, 'n': x['q']}) for x in ps) / len(ps)
        return (f'<tr>{ex_cell(e, f"exams/{d}/maths-pyps")}{bar_cell("Papers", len(ps), len(ps), mxp)}<td class="nw" data-l="Years">{papers_span(ps)}</td><td class="num" data-l="Questions">{q:,}</td>{lv_cell({k: sum(x[k] for x in ps) for k in LV})}<td class="num nw" data-l="Toughness"><b>{av:.2f}/3</b></td>{go_cell(f"exams/{d}/maths-pyps", "Papers", E(e[1]) + ": previous year papers")}</tr>')
    mxp = max(sum(x['dir'] == d for x in PAPERS) for d in dirs)
    main = f"""{an_sec('exams', 'Choose an exam', 'Its page lists every paper with its levels and toughness; a paper opens on one page with its answer key.', an_tbl((('Exam', ''), ('Papers', 'an-w'), ('Years', 'nw'), ('Questions', 'num'), ('Levels', 'an-w'), ('Toughness', 'num'), ('', '')), ''.join(card(d) for d in dirs)) + '<p class="pg-fine">Toughness is the average level of the questions of a paper, from 1 (all easy) to 3 (all hard).</p>', LV_KEY)}
{an_sec('free', 'What is free and what needs an account', 'Reading never needs a login.', '<ul class="fr-g"><li><b>No login</b><p>Read a paper, share its link, save it as a PDF with the answer key and see the solution of each question. The newest paper of each exam can be <a href="/free-paper">attempted as a test</a>.</p></li><li><b>Free account</b><p>Attempt any paper as a timed test, with your score and report.</p></li><li><b>Premium</b><p>PDFs with full solutions, practice questions, DPPs and handouts. The first 7 days are free.</p></li></ul>')}
{related('/', ('free-paper', 'Take the latest paper of every exam, free'), ('maths-pyqs', 'Maths chapterwise previous year questions (PYQs)'), ('marking-scheme', 'Marking scheme of each exam'), ('exams', 'All exams we cover'))}"""
    body = band('<a href="/">Home</a> &rsaquo; <span aria-current="page">Maths PYPs</span>', 'Maths Previous Year Papers (PYPs)', 'Every past maths paper on one page: read it, share it, save it as a PDF or take it as a test.', ((tot, 'past papers'), (len(dirs), 'exams'), (f'{sum(x["q"] for x in PAPERS):,}', 'questions'), (papers_span(PAPERS), 'years'))) + '\n' + grid(main, 1, None)
    ld = [crumb_ld(('Home', '/'), ('Maths PYPs', '/maths-pyps')), {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': title, 'url': f'{SITE}/maths-pyps', 'description': desc, 'inLanguage': LANG}]
    return page(title, desc, f'{SITE}/maths-pyps', body, 1, ld, wide=True)

def sitemap():
    one = lambda p, w: (f'{SITE}/{p}', w); EX = [e for e in ALL_EXAMS if e not in Q_EXAMS] + Q_EXAMS
    urls = [(SITE + '/', '1.0'), one('exams', '0.9'), one('maths', '0.9'), one('maths-pyqs', '0.9'), one('maths-pyps', '0.9'), *(one(u, '0.8') for u in LEARN_URLS + TEXTBOOK_URLS), *(one(u, '0.6') for u in CARE_URLS), one('syllabus', '0.8'), one('marking-scheme', '0.8'), one('free-paper', '0.8'), one('games', '0.8'), one('resources/important-exams', '0.8')]
    urls += [one(f'games/{g["slug"]}', '0.8') for g in GAMES] + [one(f'free-paper/{f["slug"]}', '0.8') for f in FREE] + [(url(c), '0.8') for c in CH]
    for e in EX:   # the five pages of each exam (its maths-pyps page stands in the sitemap of its papers), then its chapters
        if e in ALL_EXAMS: urls.append((exam_url(e), '0.9'))
        if e in Q_EXAMS: urls += [one(ana_url(e), '0.8'), one(pyqs_url(e), '0.8')]
        if e[2] in SYL_OF: urls.append(one(f'{xdir(e)}/syllabus', '0.8'))
        urls.append(one(f'{xdir(e)}/marking-scheme', '0.8'))
    urls += [one(p, '0.3') for p in ('about', 'contact', 'privacy', 'terms', 'refund-policy')]
    body = ''.join(f'<url><loc>{u}</loc><priority>{p}</priority></url>\n' for u, p in urls)   # the dates are put in by stamp_sitemaps()
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}</urlset>\n'

LASTMOD_FILE = '.github/scripts/lastmod.json'
def page_sig(h):
    """Fingerprint of what a visitor reads on a page: title, description and the text and pictures of its main part (sidebar, menus, scripts and release numbers left out)."""
    t = re.search(r'<title>(.*?)</title>', h, re.S); d = re.search(r'<meta name="description" content="([^"]*)"', h); m = re.search(r'<main\b.*?</main>', h, re.S)
    b = re.sub(r'<(script|style|aside|nav)\b.*?</\1>', ' ', m.group(0) if m else h[h.find('<body'):], flags=re.S)
    b = re.sub(r'<img\b[^>]*?src="([^"?]*)[^>]*>', r' \1 ', b)
    return hashlib.sha1(re.sub(r'\s+', ' ', '|'.join((t.group(1) if t else '', d.group(1) if d else '', re.sub(r'<[^>]+>', ' ', b)))).encode()).hexdigest()[:12]

def stamp_sitemaps():
    """Every address in the sitemaps gets the day its page last really changed (owner, 26 Dec 2026, v1223): lastmod.json keeps the fingerprint and the day of each page, and the
    day moves only when the fingerprint changes, never because of a new release number. The index sitemap-q.xml gets the newest day of each file. Runs at the end of every build script."""
    old = json.load(open(LASTMOD_FILE, encoding='utf-8')) if os.path.exists(LASTMOD_FILE) else {}; new, day = {}, {}
    files = sorted(f for f in os.listdir('.') if re.fullmatch(r'sitemap.*\.xml', f)); files.sort(key=lambda f: f == 'sitemap-q.xml')
    for f in files:
        x = re.sub(r'<lastmod>[^<]*</lastmod>', '', open(f, encoding='utf-8').read()); days = []
        def put(m):
            p = m.group(1)[len(SITE):].strip('/') or 'index'
            if p.endswith('.xml'): d = day.get(p)
            else:
                if not os.path.exists(p + '.html'): ERRORS.append(f'{f}: no page for {m.group(1)}'); return m.group(0)
                g = page_sig(open(p + '.html', encoding='utf-8').read()); d = old[p][1] if p in old and old[p][0] == g else TODAY
                new[p] = [g, d]; days.append(d)
            return m.group(0) + (f'<lastmod>{d}</lastmod>' if d else '')
        x = re.sub(r'<loc>([^<]*)</loc>', put, x)
        if days: day[f] = max(days)
        open(f, 'w', encoding='utf-8').write(x)
    json.dump(new, open(LASTMOD_FILE, 'w', encoding='utf-8'), indent=0, sort_keys=True)

def clean_url(u, basedir=''):
    """Clean addresses (owner's order, 29 Nov 2026): a page is the file name.html and opens at /name (no .html, no folder, no trailing slash).
    Every link is made root-absolute and loses a trailing slash / index.html; `basedir` is the folder the page used to live in (page a/b/index.html -> 'a/b')."""
    import posixpath
    if u.startswith(SITE): u, site = u[len(SITE):] or '/', SITE
    else: site = ''
    if not u or u.startswith('#') or u.startswith('//') or re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*:', u): return (site + u) if site else u
    path, suf = re.match(r'^([^?#]*)(.*)$', u).groups()
    if not path: return u
    slash = path.endswith('/')
    if not path.startswith('/'): path = posixpath.normpath(posixpath.join('/' + basedir, path)) + ('/' if slash and not path.endswith('/') else '')
    elif path != '/': path = posixpath.normpath(path) + ('/' if slash else '')
    if path.endswith('/index.html'): path = path[:-10]
    if len(path) > 1 and path.endswith('/'): path = path[:-1]
    return site + path + suf


def clean_text(text, basedir=''):
    text = re.sub(r'\b(href|src)="([^"]*)"', lambda m: f'{m.group(1)}="{clean_url(m.group(2), basedir)}"', text)
    text = re.sub(r'(http-equiv="refresh" content="0;url=)([^"]*)"', lambda m: f'{m.group(1)}{clean_url(m.group(2), basedir)}"', text)
    text = re.sub(re.escape(SITE) + r'(/[^"\s<>\']+)/(?=["<\'\s])', lambda m: SITE + m.group(1), text)   # canonical, og:url, JSON-LD, sitemap <loc>
    return text


def flat_path(path):
    return path[:-len('/index.html')] + '.html' if path.endswith('/index.html') else path


def same_but_version(a, b): return re.sub(r'(\?v=|data-v=")\d+', r'\1', a) == re.sub(r'(\?v=|data-v=")\d+', r'\1', b)

def write(path, text, keep=False):
    """keep=True: a page whose only change would be the release number is left as it is (thousands of rewritten pages make the repository grow by about 20 MB a release); FORCE=1 writes it anyway.
    a/b/index.html is written as a/b.html (no folder only to hold one index.html) and its links are made clean (see clean_url)."""
    if path.endswith('.html') or path.endswith('.xml'):
        text = clean_text(text, os.path.dirname(path) if path.endswith('/index.html') else '')
        path = flat_path(path)
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    if keep and os.environ.get('FORCE') != '1' and os.path.exists(path) and same_but_version(open(path, encoding='utf-8').read(), text): return
    open(path, 'w', encoding='utf-8').write(text)

def old_addresses():
    """Every address the site ever had leads straight to its page of today (never through a second old one)."""
    def go(old, to, name, alt=None):
        if old != to: write(old + '.html', redirect_page(to, 1, name, alt))
    go('math-pyqs', 'maths-pyqs', 'Maths PYQs'); go('math-pyps', 'maths-pyps', 'Maths PYPs'); go('jee-maths', 'maths', 'Maths Analysis'); go(OLD_ANA, 'maths', 'Maths Analysis')
    for c in CH: go(f'math-pyqs/{slug(c)}', pyqs_url(EXAMS[0], c['code']), f'{short(c)} PYQs', f'{CH_SHORT.get(c["code"], short(c))} PYQs')   # one page per chapter for all exams, only in v1277
    go('question-papers', 'maths-pyps', 'Maths PYPs'); go('resources/paper-wise-analysis', 'maths-pyps', 'Maths PYPs')
    for old in ('chapter-weightage', 'syllabus-priority', 'question-counts', 'chapter-wise-count'): go(old, 'maths', 'Maths Analysis')   # the weightage page was removed (owner's order, 29 Dec 2026, v1282)
    go('exams/important-exams', 'resources/important-exams', 'Important Exams After Class 12'); go('exams/safe-scores', 'exams', 'Exams We Cover')
    for p in PAPERS:   # a whole paper stood at /<exam>/maths-<...> until v1285 and at /exams/<exam>/maths-pyps/<...> without the name of the exam in v1286
        for old in (f'{p["dir"]}/maths-{p["old"]}', f'exams/{p["dir"]}/maths-pyps/{p["old"]}'): go(old, p['path'], f'{p["head"]} Maths Paper', p['head'])
    for e in ALL_EXAMS:
        x, X, n = rslug(e), xdir(e), e[1]; home = X if e in ALL_EXAMS else papers_url(e)
        go(x, home, f'{n}: Basic Info' if e in ALL_EXAMS else f'{n}: Maths PYPs')   # /jee-main: the folder of its whole papers
        if papers_of(e[0]): go(f'{x}/maths-question-papers', papers_url(e), f'{n}: Maths PYPs')
        if papers_of(e[0]): go(f'{X}/math-pyps', papers_url(e), f'{n}: Maths PYPs')   # "maths" everywhere since v1279
        if e in Q_EXAMS: go(f'{X}/math-pyqs', pyqs_url(e), f'{n}: Maths PYQs')
        if e[2] in SYL_OF: go(f'syllabus/{x}', f'{X}/syllabus', f'{n}: Maths Syllabus')
        go(f'marking-scheme/{x}', f'{X}/marking-scheme', f'{n}: Maths Marking Scheme')
        if home != X: go(X, home, f'{n}: Maths PYPs')
        if e[2] != x: go(f'exams/{e[2]}', home, f'{n}: Basic Info')
        if e[2] in GUIDES: go(f'exams/{e[2]}/about', home, f'{n}: Basic Info')
        if e not in Q_EXAMS: continue
        go(f'{OLD_ANA}/{e[2]}', pyqs_url(e), f'{n}: Maths PYQs')
        if e not in BOARDS: go(f'resources/paper-wise-analysis/{e[2]}', papers_url(e), f'{n}: Maths PYPs')
        now = book(e[0])['chapters']; moved = STATS[e[0]].get('book', {}).get('moved', {}); live = {ANY_SLUG[c] for c in now}
        for code, sl in ANY_SLUG.items():
            to = code if code in now else moved.get(code)   # a chapter this exam has no more: the chapter that holds its questions now, else the list of its chapters
            if code not in now and sl in live: continue
            for old in (f'{OLD_ANA}/{e[2]}/{sl}', f'exams/{e[2]}/{sl}', f'{X}/math-pyqs/{sl}'):
                if os.path.exists(old + '.html') and old != pyqs_url(e, to).strip('/'): go(old, pyqs_url(e, to), f'{n} {CH_NAME[to]} PYQs' if to else f'{n}: Maths PYQs', f'{n}: Maths PYQs')

def main():
    for i, c in enumerate(CH):
        write(f'maths/{slug(c)}/index.html', maths_shell(chapter_page(i, c)))
        write(f'jee-maths/{slug(c)}/index.html', redirect_page(f'maths/{slug(c)}/', 2, f'Maths: {short(c)}'))   # the old address keeps working
    write('maths.html', analysis_hub()); write('maths-pyqs.html', pyqs_hub())
    if PAPERS: write('maths-pyps.html', papers_hub_page())   # the papers themselves and the lists /exams/<exam>/maths-pyps: build_papers.py
    write('404.html', not_found_page())
    write('exams/index.html', exams_hub())
    write('resources/important-exams/index.html', important_page())
    write('syllabus.html', syllabus_hub()); write('marking-scheme.html', marking_hub())
    # one exam = /exams/<exam> (Basic Info) and its subparts (owner's order, 28 Dec 2026, v1276)
    for e in ALL_EXAMS:
        x = xdir(e)
        if e in ALL_EXAMS: write(f'{x}/index.html', exam_page(e))
        if e[2] in SYL_OF: write(f'{x}/syllabus.html', syllabus_page(e))
        write(f'{x}/marking-scheme.html', marking_page(e))
        if e in Q_EXAMS:
            write(f'{x}/chapterwise-analysis.html', chapters_page(e))
            write(f'{x}/maths-pyqs/index.html', maths_shell(analysis_page(e)))
    old_addresses()
    for slug_, fn in (('about', about_page), ('contact', contact_page), ('privacy', privacy_page), ('terms', terms_page), ('refund-policy', refund_page)): write(f'{slug_}/index.html', fn())
    # folders that have no page of their own get one that sends the visitor on: without it GitHub answers /resources with a redirect to /resources/,
    # Cloudflare's slash rule serves /resources for that again, and the browser loops ("too many redirects")
    for folder, to, name in (('resources', 'maths', 'Resources'), ('most-important', 'most-important/jee-main/', 'Most Important Questions'), ('q', 'maths-pyqs', 'Maths Questions'), ('qb', 'dashboard', 'Question Bank')):
        write(f'{folder}/index.html', redirect_page(to, 1, name))
    write('free-paper.html', free_page())
    write('games.html', games_page())
    for g in GAMES: write(f'games/{g["slug"]}.html', g['page'](g))
    for f in FREE: write(f'free-paper/{f["slug"]}/index.html', free_exam_page(f))
    import build_learn, build_care, types
    CARE_URLS[:] = build_care.build(types.SimpleNamespace(**globals()))
    LEARN_URLS[:] = build_learn.build(types.SimpleNamespace(**globals()))
    import build_textbook, dark_css
    TEXTBOOK_URLS[:] = build_textbook.build(types.SimpleNamespace(**globals())); dark_css.main()
    write('sitemap.xml', sitemap())
    write('robots.txt', f'User-agent: *\nAllow: /\nDisallow: /qb/\nDisallow: /bank/\nDisallow: /learn/pdf/\nDisallow: /qbank\n\nSitemap: {SITE}/sitemap.xml\nSitemap: {SITE}/sitemap-q.xml\n')
    write('index.html', page('JEE Maths PYQs with Solutions, Mock Tests & DPPs | अंक-IT', 'Free maths practice for Class 11 and 12: question bank with solutions, PYQs, DPPs, handouts and online tests for JEE, boards, CUET-UG, KCET, NDA and IAT.', SITE + '/', home_block(), 0,
        jsonld=[{"@context": "https://schema.org", "@graph": [{"@type": "WebSite", "@id": SITE + "/#site", "url": SITE + "/", "name": "अंक-IT Mathematics Dashboard", "inLanguage": LANG},
        {"@type": "FAQPage", "@id": SITE + "/#faq", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ans}} for q, ans in FAQ]},
        {"@type": "EducationalOrganization", "@id": SITE + "/#org", "name": "अंक-IT Mathematics", "url": SITE + "/", "logo": SITE + "/img/icon/icon-180.png", "description": "Maths question bank, previous-year papers, DPPs, handouts and online tests for Class 11 and 12.", "email": CONTACT_EMAIL, "telephone": PHONE, "sameAs": SAME_AS}]}], raw=True))
    stamp_sitemaps()
    if ERRORS: raise SystemExit('build_seo: fix these titles / descriptions (they are never cut automatically):\n  ' + '\n  '.join(dict.fromkeys(ERRORS)))
    print('built', len(CH), 'chapter pages +', len(EXAMS), 'exam pages + hubs + about/contact/privacy/terms + sitemap + robots + home page')

if __name__ == '__main__':
    main()
