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
UPDATED = '25 December 2026'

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
LEVEL = {'High': 'High', 'Medium': 'Medium', 'Low': 'Low', 'None': 'Rare'}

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
if os.path.exists('.github/scripts/board-guides.json'): GUIDES.update(json.load(open('.github/scripts/board-guides.json', encoding='utf-8')))   # CBSE and ISC Class 12 (written by hand: guides_from_pdf.py never touches this file)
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
import board_syllabus as SY
def book(key):
    """The chapters of an exam as its pages show them: those of the NCERT / ISC book for CBSE, KCET, IAT, NDA, CUET-UG and ISC (owner, 27 Dec 2026), the JEE chapters for the others. STATS[key]['chapters'] keeps the JEE chapters of every exam (for the /maths pages)."""
    return STATS[key].get('book') or STATS[key]
CH_NAME.update({c['code']: SY.label(c['code']) for c in SY.CHAPTERS}); SY_CH = {c['code']: c for c in SY.CHAPTERS}
SY_SHORT = {'12I7': 'Continuity & Differentiability', '11N11': '3D Geometry (Class 11)', '12N11': '3D Geometry', '12I20': 'Probability Distribution', '12I26': 'Calculus in Commerce', '11N4': 'Complex Numbers & Quadratics'}
def ch_page(e, code):
    """Name of the exam's page of a (JEE) chapter: in an NCERT / ISC exam the chapter that holds most of these questions there."""
    return ANY_SLUG[STATS[e[0]]['book']['moved'][code] if 'book' in STATS[e[0]] else code]
ANY_SLUG = dict(CH_SLUG); ANY_SLUG.update(OOS_SLUG); ANY_SLUG.update({code: sl for code, _, sl in APPLIED}); ANY_SLUG.update({c: SY.slug(c) for c in SY_CH})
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
ALL_EXAMS = EXAMS + [CUET] + BOARDS
CH_EXAMS = BANK_EXAMS + [e for e in BOARDS if e[0] in STATS]   # exams in 'Questions by exam' and 'Year-wise trend' of a chapter page (owner, 25 Dec 2026); IIT JAM has its own syllabus and is never here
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
         'CUET': ('NTA', 'Central universities (DU, BHU, JNU and more)', 'Computer-based')}
def exam_logo(e, size=44):
    return f'<img class="exlogo" src="{{up}}img/exams/{e[2]}.svg" alt="" width="{size}" height="{size}" loading="lazy">'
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
    return f'<span class="mc-meta">{s["questions"]:,} questions</span><span class="mc-tag">{yrs} · {s["papers"]} paper{"" if s["papers"] == 1 else "s"}</span>'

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

def yrtbl(byl, y0, y1):
    """Year-wise table, newest year first, one year per row: questions and L1/L2/L3."""
    rows, tot = '', {'n': 0, 'L1': 0, 'L2': 0, 'L3': 0}
    for y in range(y1, y0 - 1, -1):
        d = byl.get(str(y), {}); 
        for k in tot: tot[k] += d.get(k if k != 'n' else 'n', 0)
        rows += f'<tr><th scope="row">{y}</th><td class="num">{d.get("n", 0)}</td>{lvcells(d)}</tr>'
    rows += f'<tr class="tot-row"><th scope="row">Total</th><td class="num">{tot["n"]}</td>{lvcells(tot)}</tr>'
    return tbl(['Year', 'Questions', LVH], rows, 'pg-narrow yrl', (1,))

def spark(by_year, last, n=5):
    """Small dot graph of the last n years (same look as the dashboard's Syllabus Priority trend)."""
    ys = [last - n + 1 + i for i in range(n)]; vals = [int(by_year.get(str(y), 0)) for y in ys]; mx = max(vals) or 1
    W, H, P = 92, 28, 5
    pts = [(P + i * (W - 2 * P) / (n - 1), H - P - (v / mx) * (H - 2 * P)) for i, v in enumerate(vals)]
    line = ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    dots = ''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{3.3 if i == n - 1 else 2.5}" class="sp-dot"/>' for i, (x, y) in enumerate(pts))
    tip = ', '.join(f'{y}: {v}' for y, v in zip(ys, vals))
    return f'<svg class="spark" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Questions per year, {tip}"><title>{tip}</title><polyline points="{line}" class="sp-line"/>{dots}</svg>'

def trend_svg(c, TM, TA):
    """Both exams over all years, each as a share of its own total (like the dashboard)."""
    years = list(range(Y0, Y1 + 1)); n = len(years); W, H, P = 150, 36, 5
    def share(by, tot): return [int(by.get(str(y), 0)) / max(1, tot) for y in years]
    sm, sa = share(c['ym'], TM), share(c['ya'], TA); mx = max(sm + sa + [1e-9])
    def line(vals, cls):
        pts = [(P + i * (W - 2 * P) / (n - 1), H - P - v / mx * (H - 2 * P)) for i, v in enumerate(vals)]
        return f'<polyline points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" class="{cls}"/>' + ''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2" class="{cls}-d"/>' for x, y in pts[-1:])
    return f'<svg class="spark wide" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{E(c["name"])} questions per year {Y0} to {Y1}, JEE Main and JEE Advanced">{line(sm, "tr-m")}{line(sa, "tr-a")}</svg>'

SHARE_FOOT = '<div class="sf-share"><span>Share अंक-IT</span><div class="share share-dark" data-share></div></div>'

def exlogo(e, up, size=40):
    return f'<img class="exlogo" src="{up}img/exams/{e[2]}.webp?v={VER}" alt="{E(e[1])} exam logo" width="{size}" height="{size}" loading="lazy">'

def header(depth, up=None):
    up = '../' * depth if up is None else up
    home = up or './'
    chev = svg('<path d="m6 9 6 6 6-6"/>', 16)
    grid_ico = svg('<rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/>', 20)
    def dd(label, href, panel, cls=''):
        b = f'<a class="sh-ddb" href="{href}" aria-haspopup="true" aria-expanded="false">{label} {chev}</a>' if href else f'<button type="button" class="sh-ddb" aria-haspopup="true" aria-expanded="false">{label} {chev}</button>'
        return f'<div class="sh-dd {cls}">{b}{panel}</div>'
    cards = ''.join(f'<div class="mega-card" role="none">{exlogo(e, up, 44)}<span class="mc-body"><a class="stretch" role="menuitem" href="{up}{info_url(e)}">{E(e[1])}</a>{menu_meta(e)}</span></div>' for e in ALL_EXAMS)
    exams_panel = (f'<div class="sh-mega" role="menu"><div class="mega-in"><p class="mega-h">Exams we cover <span>previous-year maths questions, dates and safe scores</span></p><div class="mega-grid">{cards}</div>'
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
    nav = (dd('Exams', f'{up}exams/', exams_panel) + dd('Resources', '', res_panel, 'rel')
           + f'<a href="{up}games/">Games</a><a href="{up}#plans">Plans</a><a href="{up}contact/">Help</a>')
    login = f'<a class="sb sb-pri when-out" data-login href="#login" rel="nofollow">Login</a>'
    user = (f'<div class="sh-user when-in"><div class="sh-pf"><a class="sh-av" data-av data-profile href="{up}dashboard#/profile" aria-label="Your account" aria-haspopup="true" aria-expanded="false">&nbsp;</a><div class="pfm" role="menu"></div></div></div>')
    burger = svg('<path d="M4 7h16M4 12h16M4 17h16"/>', 22)
    return f"""<a class="skip" href="#main">Skip to content</a>
<header class="sh"><div class="swrap sh-in">
<a class="sh-logo" href="{home}" aria-label="अंक-IT Mathematics Dashboard, home"><img src="{up}{LOGO}?v={VER}" alt="अंक-IT Mathematics Dashboard logo" width="220" height="81"></a>
<nav class="sh-nav" aria-label="Main">{nav}</nav>
<div class="sh-end">{dash}{login}{user}
<details class="sh-menu"><summary aria-label="Menu">{burger}</summary><nav aria-label="Menu" data-built="js"></nav></details></div>
</div></header>"""

def footer(depth, up=None, share=False):
    up = '../' * depth if up is None else up
    a = lambda frag: up + frag
    ex = ''.join(f'<li><a href="{up}{info_url(e)}">{E(e[1])}</a></li>' for e in EXAMS[:4])
    return f"""<footer class="sf"><div class="swrap">
<div class="sf-grid">
<div><img src="{up}img/ankit-logo-dark-sm.png?v={VER}" alt="अंक-IT Mathematics Dashboard logo" width="139" height="52"><p>Maths practice for Class 11 and 12 and for JEE, KCET, NDA and IAT: a {BANK_N} question bank with full solutions, past papers from 2000, DPPs, handwritten handouts and NTA-style online tests.</p><p class="sf-h sf-fh">Follow us</p>{social_row('soc soc-foot')}{SHARE_FOOT if share else ''}</div>
<div><p class="sf-h">Explore</p><ul><li><a href="{up}maths-pyqs">Chapterwise previous year questions (PYQs)</a></li><li><a href="{up}maths-pyps">Previous year papers (PYPs)</a></li><li><a href="{up}syllabus/">Maths syllabus</a></li><li><a href="{up}marking-scheme/">Marking scheme</a></li><li><a href="{up}chapter-weightage/">Chapter weightage</a></li><li><a href="{up}exams/">All exams</a></li><li><a href="{up}games/">Maths games</a></li><li><a href="{up}resources/important-exams/">Important exams after Class 12</a></li><li><a href="{a("#features")}">Feature overview</a></li><li><a href="{a("#plans")}">Plans and pricing</a></li><li><a href="{a("#faq")}">Common questions</a></li></ul></div>
<div><p class="sf-h">Company</p><ul><li><a href="{up}about/">About us</a></li><li><a href="{up}contact/">Contact us</a></li><li><a href="{up}privacy/">Privacy policy</a></li><li><a href="{up}terms/">Terms of use</a></li><li><a href="{up}refund-policy/">Refund policy</a></li></ul></div>
</div>
<div class="sf-base"><span>&copy; 2026 अंक-IT Mathematics Dashboard</span><span>JEE Main · JEE Advanced · KCET · NDA · IAT · CUET-UG</span></div>
</div></footer>"""

def aside(depth, current=None, up=None):
    up = '../' * depth if up is None else up
    cur = ' aria-current="page"'
    ex = ''.join(f'<li><a href="{up}{info_url(e)}"{cur if e[2] == current else ""}>{exlogo(e, up, 34)}<span><b>{E(e[1])}</b><small>{STATS[e[0]]["questions"]:,} questions</small></span></a></li>' for e in EXAMS + CUET_IN + [CBSE]) + (f'<li><a href="{up}exams/isc/"{cur if current == "isc" else ""}>{exlogo(ISC, up, 34)}<span><b>{ISC[1]}</b><small>{f"{STATS['ISC']['questions']:,} questions" if "ISC" in STATS else "Date, pattern and marks"}</small></span></a></li>')
    pop = sorted(CH, key=lambda c: -c['m'])[:8]
    chs = ''.join(f'<li><a href="{up}maths/{slug(c)}/"><span>{E(short(c))}</span><small>{c["m"]} Main</small></a></li>' for c in pop)
    return (f'<aside class="pg-side" aria-label="Sidebar"><div class="side-box side-share"><p class="side-title">Share this page</p><div class="share" data-share></div></div><div class="side-cta"><p class="side-title">Practise free</p><p>Question bank, DPPs, past papers and tests, with full solutions.</p>'
            f'<a class="sb sb-gold when-out" data-login href="#login" rel="nofollow">Login or register</a><a class="sb sb-gold when-in" href="{up}dashboard">Open your dashboard</a></div>'
            f'<div class="side-box"><p class="side-title">Exams</p><ul class="side-list">{ex}</ul></div>'
            f'<div class="side-box"><p class="side-title">Popular chapters</p><ul class="side-list side-ch">{chs}</ul><a class="side-more" href="{up}maths">All chapters &rarr;</a></div>'
            f'<div class="side-box side-help"><p class="side-title">Need help?</p><p>Questions about signing in, plans or a question in the bank?</p><a href="{up}contact/">Contact us &rarr;</a></div><div class="side-box"><p class="side-title">Follow us</p>{social_row('soc soc-side')}</div></aside>')

def grid(main_html, depth, current=None, cls_='', up=None):
    return f'<div class="swrap pg-grid"><main id="main" class="pg-main {cls_}">{main_html}</main>{aside(depth, current, up)}</div>'

def tbl(head, rows, cls_='', nums=()):
    th = ''.join(h if h.startswith('<th') else f'<th scope="col"{" class=\"num\"" if i in nums else ""}>{h}</th>' for i, h in enumerate(head))
    return f'<div class="pg-table {cls_}"><table><thead><tr>{th}</tr></thead><tbody>{rows}</tbody></table></div>'

def band(crumbs, h1):
    return f'<section class="pg-hero"><div class="swrap"><nav class="pg-crumbs" aria-label="Breadcrumb">{crumbs}</nav><h1>{h1}</h1></div></section>'

# ---------- the analysis pages /maths, /maths/<chapter> and /exams/<exam>/chapterwise-analysis share these pieces (owner's order, 29 Dec 2026, v1281: "make them professional") ----------
def band_an(crumbs, h1, sub, kpis):
    """Dark heading of an analysis page: what it is about in one line and its four main figures. kpis: (figure, words)."""
    return (f'<section class="pg-hero an-hero"><div class="swrap"><nav class="pg-crumbs" aria-label="Breadcrumb">{crumbs}</nav><div class="an-hd"><div class="an-hl"><h1>{h1}</h1><p>{sub}</p></div>'
            '<ul class="an-kpi">' + ''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a, b in kpis) + '</ul></div></div></section>')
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
def an_tbl(head, rows):
    """A table that becomes a list of small cards on phones (the names of the columns stand in data-l). head: (name, class)."""
    return '<table class="an-t"><thead><tr>' + ''.join(f'<th scope="col" class="{c}">{h}</th>' for h, c in head) + f'</tr></thead><tbody>{rows}</tbody></table>'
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
    pool += [('chapter-weightage/', 'Chapter weightage', 'Which chapters and topics are asked the most.', 'chart'),
             ('maths-pyqs', 'Maths chapterwise previous year questions (PYQs)', 'Choose an exam, then a chapter, a year or a topic.', 'list'), ('maths', 'Maths analysis: chapters and exams', f'{len(CH)} chapters and {D["tot_sub"]} subtopics, with question counts.', 'chart'),
             ('exams/', 'All exams we cover', 'JEE Main, JEE Advanced, KCET, NDA, IAT and more.', 'cap'),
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
def first_line(k):
    """The first line of a question, read from its own /q/ page, with the formulas as \\( \\) text (q.js draws them)."""
    h = open(f'q/{k}.html', encoding='utf-8').read(); i = h.index('<div class="qp-q">') + 18
    t = h[i:h.index('<div class="qp-opts', i) if '<div class="qp-opts' in h[i:] else h.index('</article>', i)]
    t = html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'\s*<br[^>]*>\s*', '\n', t)))
    t = re.sub(r'\\[\[(](?:(?!\\[\])]).)*?\\begin\{array\}\{\|.*?\\end\{array\}\s*\\[\])]', ' … ', t, flags=re.S)   # a data table is not part of the first line
    t = t.replace('\\[', '\\(').replace('\\]', '\\)')
    for n in (160, 230, 300, 400, 600):   # a long formula near the start: allow more, so the line says something
        x = snippet(t, n)
        if len(x) >= 70 or '\u2026' not in x[-1:]: break
    return x.replace(' \u2026', '\u00a0\u2026')   # the dots never stand alone on a line
def maths_shell(h):
    """A page with formulas (the first lines of the 10 questions): KaTeX and q.js, and the style permission KaTeX needs (the same as the /q/ pages)."""
    if 'class="qp-hubl ch-top' not in h and 'class="cq"' not in h: return h
    v = f'?v={VER}'
    return h.replace("style-src 'self';", "style-src 'self' 'unsafe-inline';").replace('connect-src ', "connect-src 'self' ").replace('</head>', f'<link rel="stylesheet" href="/katex-q.css{v}">\n' + ''.join(f'<script src="/{x}" defer></script>\n' for x in ('vendor/katex-0.16.22.min.js', 'vendor/katex-auto-render-0.16.22.min.js', f'mathfit.js{v}', f'opts.js{v}', f'q.js{v}', f'chq.js{v}')) + '</head>', 1)
def know_box(title, text, href, btn, attr=''):
    """The green box that leads from the questions to the analysis and back (owner's order, 29 Dec 2026, v1277)."""
    return f'<div class="know"{attr}><div><b>{E(title)}</b><span>{E(text)}</span></div><a class="know-btn" href="{href}">{BOOK}{E(btn)}{ARROW}</a></div>'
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
    tl = STATS['_all']['topic_levels']; subs = sorted(c['subs'], key=lambda s: -(s['m'] + s['a'])); mt = max(s['m'] + s['a'] for s in subs)
    pill = lambda t: f'<i class="lv lv-{LEVEL[t].lower()}">{LEVEL[t]}</i>'
    rows = ''.join(f'<tr><th scope="row">{E(s["name"])}</th>{bar_cell("JEE questions", s["m"] + s["a"], s["m"] + s["a"], mt)}<td class="an-p" data-l="Main"><b>{s["m"]}</b>{pill(s["mt"])}</td><td class="an-p" data-l="Advanced"><b>{s["a"]}</b>{pill(s["at"])}</td>{lv_cell(tl.get(s["code"], {}))}</tr>' for s in subs)
    links = ''
    if prev: links += f'<a class="pg-prev" href="/maths/{slug(prev)}">&larr; {E(short(prev))}</a>'
    if nxt: links += f'<a class="pg-next" href="/maths/{slug(nxt)}">{E(short(nxt))} &rarr;</a>'
    have = [e for e in CH_EXAMS if c['code'] in STATS[e[0]]['chapters']]
    ex_rows = ''; none = []; share = {e[2]: 100 * STATS[e[0]]['chapters'][c['code']]['questions'] / STATS[e[0]]['questions'] for e in have}; mxs = max(share.values())
    for e in CH_EXAMS:
        if e not in have:
            if e not in EXAMS: continue   # CUET-UG and CBSE papers hold the Class 12 syllabus only
            none.append(e[1]); ex_rows += f'<tr><th scope="row" class="exn">{exlogo(e, "/", 32)}<a href="/{pyqs_url(e)}">{E(e[1])}</a></th><td class="num" data-l="Questions">0</td>{bar_cell("Share", "0%", 0, 1)}<td class="num" data-l="Per paper">0</td>{lv_cell({})}<td class="nw" data-l="Years">{yr_span(STATS[e[0]])}</td></tr>'
            continue
        d = STATS[e[0]]['chapters'][c['code']]; ys = sorted(int(y) for y in d['by_year'])
        ex_rows += f'<tr><th scope="row" class="exn">{exlogo(e, "/", 32)}<a href="/{pyqs_url(e)}?chapter={ch_page(e, c["code"])}">{E(e[1])}</a></th><td class="num" data-l="Questions">{d["questions"]}</td>{bar_cell("Share", f"{share[e[2]]:.1f}%", share[e[2]], mxs)}<td class="num" data-l="Per paper">{d["questions"] / STATS[e[0]]["papers"]:.1f}</td>{lv_cell(d["by_level"])}<td class="nw" data-l="Years">{ys[0] if ys[0] == ys[-1] else f"{ys[0]}–{ys[-1]}"}</td></tr>'
    by_exam = an_sec('by-exam', 'Questions by exam', 'Share is the part of all maths questions of that exam, per paper the average number in one paper. Open an exam to see the questions. Exams that follow the NCERT books can name and count the chapter differently.',
                     an_tbl((('Exam', ''), ('Questions', 'num'), ('Share', 'an-w'), ('Per paper', 'num'), ('Levels', 'an-w'), ('Years', '')), ex_rows)
                     + (f'<p class="pg-fine">0 means that none of the {" and ".join(none)} papers in our bank has a question from this chapter.</p>' if none else ''), LV_KEY)
    modern = [(f'{exlogo(e, "/", 24)}{E(e[1])}', STATS[e[0]]['chapters'].get(c['code'], {}).get('by_year', {})) for e in CH_EXAMS if (e in have or e in EXAMS) and STATS[e[0]]['last'] >= 2013]
    legacy = [(f'{exlogo(e, "/", 24)}{E(e[1])}', STATS[e[0]]['chapters'].get(c['code'], {}).get('by_year', {})) for e in CH_EXAMS if (e in have or e in EXAMS) and STATS[e[0]]['last'] < 2013]
    trend = an_sec('years', 'Year-wise trend', 'Questions of this chapter in every exam and year.', (heat(modern, 2013, Y1) if modern else '') + ('<h3>Earlier exams, before 2013</h3>' + heat(legacy, 2000, 2012) if legacy else ''), HEAT_KEY)
    crumbs, bc = trail(('Chapterwise Analysis', 'maths'), (name, f'maths/{slug(c)}'))
    lst = chapter_list(c); total = len(lst['r']); tn = {}
    for x in lst['r']: tn[x[5]] = tn.get(x[5], 0) + 1
    mix = {k: sum(STATS[e[0]]['chapters'][c['code']]['by_level'].get(k, 0) for e in have) for k in LV}
    glance = ('<div class="an-g">' + an_card('Most asked subtopics', an_rank([(E(lst['t'][t]), v, f'{v}') for t, v in sorted(tn.items(), key=lambda kv: -kv[1])[:4]]))
              + an_card('Exams that ask it most', an_rank([(exlogo(e, '/', 24) + E(e[1]), share[e[2]], f'{share[e[2]]:.1f}%') for e in sorted(have, key=lambda e: -share[e[2]])[:4]]) + '<p class="pg-fine">Share of all maths questions of the exam.</p>')
              + an_card('How hard the questions are', an_mix(mix)) + '</div>')
    main = f"""{glance}
<nav class="qlinks" aria-label="On this page"><a href="#topics">Subtopics</a><a href="#by-exam">By exam</a><a href="#topics-exams">Subtopics by exam</a><a href="#years">Year-wise</a></nav>
{an_sec('topics', 'Subtopics and how important each one is', f'JEE Main and JEE Advanced questions of {Y0}–{Y1}, most asked first. The label shows how often the exam asks the subtopic: High, Medium, Low or Rare.', an_tbl((('Subtopic', ''), ('JEE questions', 'an-w'), ('JEE Main', ''), ('JEE Advanced', ''), ('Levels', 'an-w')), rows), LV_KEY)}
{by_exam}
{topic_heat(c)}
{trend}
{related('/', ('maths', 'Analysis of all chapters and exams'), ('maths-pyqs', 'Maths chapterwise previous year questions (PYQs)'), ('maths-pyps', 'Maths previous year papers (PYPs)'), ('chapter-weightage/', 'Chapter weightage'), ('exams/jee-main', 'JEE Main: Basic Info'))}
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
                + f'<td class="tot">{sum(n(e, c) for e in CH_EXAMS):,}</td></tr>')
    chs = (f'<div class="pg-table yr"><table class="heat heat-t"><thead><tr><th scope="col">Chapter</th>{th}<th scope="col" class="tot">All</th></tr></thead>'
           + ''.join(f'<tbody id="class-{k}"><tr class="an-gr"><th scope="rowgroup" colspan="{len(CH_EXAMS) + 2}">Class {k}</th></tr>{"".join(row(c) for c in CH if cls(c) == k)}</tbody>' for k in ('11', '12')) + '</table></div>')
    def card(e):
        s = STATS[e[0]]; t, d = max(book(e[0])['chapters'].items(), key=lambda kv: kv[1]['questions'])
        return (f'<li class="an-e"><div class="an-eh">{exlogo(e, "/", 42)}{ARROW}</div><h3><a class="stretch" href="/{ana_url(e)}">{E(e[1])}</a></h3><p>{yr_span(s, "&ndash;")}</p>'
                f'<dl><div><dt>Papers</dt><dd>{s["papers"]}</dd></div><div><dt>Questions</dt><dd>{s["questions"]:,}</dd></div><div class="w"><dt>Most asked chapter</dt><dd>{E(CH_SHORT.get(t, CH_NAME[t]))}</dd></div></dl>{an_lv(s["by_level"])}</li>')
    ex = ''.join(card(e) for e in CH_EXAMS)
    more = ''.join(f'<li><a href="/chapter-weightage{a}">{t}</a><span>{x}</span></li>' for a, t, x in (
        ('', 'Chapter weightage', 'The most asked chapters of JEE Main and JEE Advanced as a chart.'), ('#priority', 'Which chapters to study first', 'Every chapter with its priority.'),
        ('#topics', 'Most asked topics', 'The subtopics that come again and again.'), ('#question-counts', 'Questions per exam and year', 'How many questions of each year we hold.')))
    main = f"""<nav class="qlinks" aria-label="On this page"><a href="#exams">Exams</a><a href="#chapters">Chapters</a><a href="#more">Weightage and topics</a></nav>
{an_sec('exams', 'Analysis of each exam', 'Open an exam to see the weight, the topics and the year-wise trend of each of its chapters.', f'<ul class="an-es">{ex}</ul>', LV_KEY)}
{an_sec('chapters', 'Analysis of each chapter', 'Open a chapter for its subtopics, levels and year-wise trend. The numbers are its past-paper questions; a darker cell means that the exam asks the chapter more often.', chs, HEAT_KEY)}
{an_sec('more', 'Weightage and topics', 'The most asked chapters and topics of JEE Main and JEE Advanced.', f'<ul class="an-more">{more}</ul>')}"""
    ld = [bc, {'@context': 'https://schema.org', '@type': 'ItemList', 'name': 'Maths chapters', 'itemListElement': [{'@type': 'ListItem', 'position': k + 1, 'name': short(c), 'url': url(c)} for k, c in enumerate(CH)]}]
    return page(title, desc, f'{SITE}/maths', band_an(crumbs, 'Maths Chapterwise Analysis', 'Which chapters every exam asks, how often and how hard: counted from real past papers, question by question.', ((len(CH), 'chapters'), (len(CH_EXAMS), 'exams'), (sum(STATS[e[0]]['papers'] for e in CH_EXAMS), 'past papers'), (f'{sum(STATS[e[0]]["questions"] for e in CH_EXAMS):,}', 'questions'))) + '\n' + grid(main, 1), 1, ld, wide=True)

def pyqs_hub():
    """/maths-pyqs: "Maths Chapterwise Previous Year Questions (PYQs)" (owner's order, 29 Dec 2026, v1279): like /maths-pyps the student ONLY chooses an exam here, never a chapter; the chapter is chosen on the exam's page."""
    title = pick_title('Maths Chapterwise PYQs with Solutions, All Exams')
    total = sum(STATS[e[0]]['questions'] for e in CH_EXAMS)
    desc = compose(f'{total:,} maths previous-year questions with solutions, chapter by chapter: JEE Main, JEE Advanced, CUET-UG, CBSE, ISC, NDA, KCET, IAT and more.', 'Free on अंक-IT.')
    crumbs, bc = trail(('Maths PYQs', 'maths-pyqs'))
    ex = ''.join(f'<tr><td class="exn">{exlogo(e, "/", 38)}<a href="/{pyqs_url(e)}"><b>{E(e[1])}</b></a></td><td class="num">{STATS[e[0]]["questions"]:,}</td><td class="nw">{yr_span(STATS[e[0]])}</td><td class="num">{STATS[e[0]]["papers"]}</td>{lvcells(STATS[e[0]]["by_level"])}</tr>' for e in CH_EXAMS)
    main = f"""<p class="pg-lead">{total:,} past-paper maths questions of {len(CH_EXAMS)} exams, each with its answer and solution. Choose an exam; its page lets you pick the chapter, the year, the topic and the level.</p>
{tbl(['Exam', 'Questions', 'Years', 'Papers', LVH], ex, '', (1, 3))}
<p class="pg-fine">L1 easy, L2 medium, L3 hard: the number of questions of each level.</p>
{related('/', ('maths-pyps', 'Maths previous year papers (PYPs)'), ('maths', 'Chapterwise analysis of all exams'), ('syllabus', 'Maths syllabus of each exam'), ('exams', 'All exams we cover'))}"""
    ld = [bc, {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': title, 'url': f'{SITE}/maths-pyqs', 'description': desc, 'inLanguage': LANG}]
    body = re.sub(r'<div class="side-box"><p class="side-title">Popular chapters</p>.*?</div>', '', grid(main, 1), flags=re.S)   # no chapter names on this page, not even in the sidebar
    return page(title, desc, f'{SITE}/maths-pyqs', band(crumbs, 'Maths Chapterwise Previous Year Questions (PYQs)') + '\n' + body, 1, ld, wide=True)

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
def gd_fold(i, head, body): return fold(f'sec{i}', f'<span class="gd-ico">{svg(GD_ICONS[(i - 1) % len(GD_ICONS)], 20)}</span><span class="gd-t">{E(head)}</span>', body, i == 1, 'gd-f')

def trail(*items):
    """The line "Home > Exams > JEE Main > Chapterwise (PYQs)" above a heading and the same trail for search engines. items: (name, address without the site); the last one is the open page.
    A page below /exams/<exam> always names Exams and the exam first (owner's order, 29 Dec 2026)."""
    items = [('Home', '/'), *((n, '/' + u.strip('/')) for n, u in items)]
    return ' &rsaquo; '.join([f'<a href="{u}">{E(n)}</a>' for n, u in items[:-1]] + [f'<span aria-current="page">{E(items[-1][0])}</span>']), crumb_ld(*items)
def exam_trail(name, xs, *items):
    """xs = the folder of the exam ("jee-main"); IIT JAM has no Basic Info page, so its papers page stands for it."""
    return trail(('Exams', 'exams'), (name, f'exams/{xs}/maths-pyps' if xs == 'iit-jam' else f'exams/{xs}'), *items)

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
             'kcet': ('2027-04-16', 'KCET 2027', 'Friday, 16 April 2027')}   # exam day (Indian time)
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
NEXT_DATE.update({'cbse': ('2027-03-09', 'CBSE Class 12 Mathematics 2027', 'Tuesday, 9 March 2027'), 'isc': ('2027-03-01', 'ISC Class 12 Mathematics 2027', 'Monday, 1 March 2027')})   # dates given by the owner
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
              'cbse': 'CBSE Class 12 Maths 2027: Exam Date & Pattern', 'isc': 'ISC Class 12 Maths 2027: Exam Date & Pattern',
              'aieee': 'AIEEE Full Form, Exam Pattern & Past Papers', 'iit-jee': 'IIT-JEE Full Form, Exam Pattern & Past Papers'}
EXAM_LEAD = {'cbse': 'CBSE Class 12 Maths (041) 2027: exam on 9 March, countdown, paper pattern, unit-wise marks, pass marks and paper codes.',
             'isc': 'ISC Class 12 Maths (860) 2027: exam on 1 March, countdown, the new paper pattern, unit-wise marks, project work and pass marks.',
             'aieee': 'AIEEE full form: All India Engineering Entrance Examination, replaced by JEE Main in 2013. Its pattern, marking and maths papers from 2002 to 2012.',
             'iit-jee': 'IIT-JEE full form: Indian Institute of Technology Joint Entrance Examination, now JEE Advanced. Its pattern, marking and maths papers.',
             'kcet': 'KCET (UGCET), the Karnataka Common Entrance Test: 2027 exam date and countdown, pattern, fees, safe scores, cutoffs, seats and colleges.'}
GUIDE_DROP = {'jee-main': ['Recent JEE Main Qualifying Cutoff Percentiles (Paper 1)'], 'iat': ['Safe Target Scores & Expected Rank Range (Out of 240 Marks)']}
COMP_DROP_LEAD = {'jee-main'}   # the short opening paragraph of the safe-scores block repeats the pattern section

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
        if items: items[-1] = (items[-1][0], items[-1][1] + related('/', *([(pyqs_url(e), f'{name}: chapterwise questions (PYQs)')] if s else []) + ([(papers_url(e), f'{name}: previous year papers (PYPs)')] if s else []) + [('chapter-weightage/', 'Chapter weightage'), ('maths', 'All maths chapters')] + ([('exams/isc' if sl == 'cbse' else 'exams/cbse', 'ISC Class 12' if sl == 'cbse' else 'CBSE Class 12')] if e in BOARDS else [])))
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
        qline = (f'<div class="know"><div><b>{E(name)} maths questions: {s["questions"]:,} in our bank</b><span>{yr_span(s, "&ndash;")} ({nyrs(nyr)}, {s["papers"]} papers). Chapter-wise and year-wise analysis, with levels.</span></div>'
                 f'<a class="know-btn" href="/{pyqs_url(e)}">{BOOK}{E(name)}: Chapterwise PYQs{ARROW}</a></div>')
    else:
        qline = '<div class="soon"><b>Maths questions for this exam are coming.</b><span>Practise the Class 12 chapters from the dashboard until then.</span></div>' if sl == 'cuet' else ''
    if sl == 'cbse':
        qline += (f'<div class="know"><div><b>Want to try the latest board paper?</b><span>Take it as a timed test, with your score and every solution at the end. No login needed.</span></div>'
                  f'<a class="know-btn" href="/free-paper/cbse/">{BOOK}Free CBSE Class 12 maths paper{ARROW}</a></div>')
    others = ''.join(f'<li><a href="/{info_url(x)}">{exlogo(x, "/", 32)}<span>{E(x[1])}: Basic Info</span></a></li>' for x in ALL_EXAMS if x[2] != sl and (x[2] in GUIDES))
    official = ('<p class="gd-off"><b>Official websites (the exam\'s information bulletin is published there):</b> ' + ' &middot; '.join(f'<a href="{u}" target="_blank" rel="noopener">{E(t)}</a>' for t, u in OFFICIAL[sl]) + '</p>') if sl in OFFICIAL else ''
    cd_top = f'<div id="dates">{countdown(e)}</div>' if has_dates else ''
    lead = f'<p class="pg-lead">{E(about)}</p>' if g else f'<p class="pg-lead">{E(tag)}</p><p>{E(about)}</p>'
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
    body = band(crumbs, f'{exlogo(e, "/", 44)} {E(name)}: Basic Info') + '\n' + grid(main, 2, sl)
    ld = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Exams', 'item': SITE + '/exams/'},
            {'@type': 'ListItem', 'position': 3, 'name': name, 'item': exam_url(e)}]}]
    return page(title, desc, exam_url(e), body, 2, ld, wide=True)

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
{cq_shell(f'exams/list/{rslug(e)}.json', f'All {name} maths PYQs', f'{s["questions"]:,} questions of {s["papers"]} paper{"" if s["papers"] == 1 else "s"} ({yr_span(s, "&ndash;")}), newest first, each with its answer and solution. Choose a chapter, a year or a level. A question that came again in another paper is shown once.', f' data-name="{E(name)}"')}
<h2 id="chapters">Questions of each chapter</h2>
<ul class="pg-chlist exam-list">{ch_ul}</ul>
{papers_box(e)}
{know}
{related('/', (papers_url(e), f'{name} previous year papers (PYPs)'), ('chapter-weightage/', 'Chapter weightage'), (f'{info_url(e)}#dates', f'{name} dates and countdown'), ('resources/important-exams/', 'Important exams after Class 12'))}
{cta(3, f"Practise {name} questions chapter-wise with full solutions, build DPPs and open whole papers in exam format. Everything is inside after you sign in.", cur=pyqs_url(e), exam=e)}"""
    body = band(crumbs, f'{exlogo(e, "/", 44)} {E(name)}: Maths Chapterwise Previous Year Questions (PYQs)') + '\n' + grid(main, 3, sl)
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
    kl = lambda c: '11' if c in ('12M26', '12M27', '12M28') else c[:2]; pc = lambda v: 100 * v / s['questions']; big = cs[0][1]['questions']; one = {kl(c) for c, _ in cs}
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
    """The six pages of one exam, one click apart (owner's orders, 28 and 29 Dec 2026, v1276 / v1280): /exams/<exam> (Basic Info) and its subparts chapterwise-analysis, maths-pyqs, maths-pyps, syllabus, marking-scheme. IIT JAM has no Basic Info and no chapterwise page."""
    x = xdir(e); t = [('in', f'/{x}', 'Basic Info')] if e in ALL_EXAMS else []
    if e in CH_EXAMS: t.append(('an', f'/{x}/chapterwise-analysis', 'Chapterwise Analysis'))
    if e in CH_EXAMS: t.append(('ch', f'/{x}/maths-pyqs', 'Chapterwise (PYQs)'))
    if papers_of(e[0]): t.append(('pp', f'/{x}/maths-pyps', 'Paperwise (PYPs)'))
    if e[2] in SYL_OF: t.append(('sy', f'/{x}/syllabus', 'Syllabus'))
    t.append(('ms', f'/{x}/marking-scheme', 'Marking scheme'))
    return f'<nav class="rtabs" aria-label="{E(e[1])}: pages">' + ''.join(f'<a href="{h}"{" aria-current=\"page\"" if k == cur else ""}>{n}</a>' for k, h, n in t) + '</nav>'

# ---------- syllabus and marking scheme of each exam (owner's order, 28 Dec 2026, v1274) ----------
# Facts: exam-refs.json, made by exam_refs.py from the owner's skills "math-syllabus" and "math-marking-scheme". Never type a syllabus or a scheme here.
REFS = json.load(open('.github/scripts/exam-refs.json', encoding='utf-8'))
JAM = ('IIT JAM', 'IIT JAM', 'iit-jam', 'The entrance test for M.Sc. and other postgraduate programmes at the IITs and IISc: the Mathematics (MA) paper.', '')
SYL_OF = {'jee-main': 'jee', 'jee-advanced': 'jee', 'cbse': 'ncert', 'isc': 'isc', 'cuet': 'ncert', 'kcet': 'ncert', 'nda': 'ncert', 'iat': 'ncert', 'iit-jam': 'jam'}
SYL_SRC = {   # which syllabus was read, said to the student as it is
 'jee-main': ('2027', "Compared with NTA's official &ldquo;Syllabus for JEE (Main) - 2027&rdquo;."),
 'jee-advanced': ('2026', 'The official JEE Advanced 2027 syllabus is not published yet: this is the syllabus of 2026, taken from published copies.'),
 'cbse': ('2026-27', 'Compared with the official CBSE Mathematics (041) syllabus of 2026-27.'),
 'isc': ('2027', "Taken from CISCE's Mathematics (860) syllabus document for 2028, which gives the same marks to each unit as 2027. Check the 2027 document on the CISCE website before you leave out a topic."),
 'iit-jam': ('2027', 'Compared with the official JAM 2027 Information Brochure.')}
SYL_SOFT = 'The list follows the NCERT chapters and what the papers of {} really asked. It has not been compared with an official 2027 syllabus, so check the official notification of the exam too.'
def asked(e, code):
    """Questions of a chapter in the latest years of the exam -> (number, years)."""
    s = STATS[e[0]]; y0 = max(s['first'], s['last'] - 3); d = book(e[0])['chapters'].get(code)
    return (sum(n for y, n in d['by_year'].items() if int(y) >= y0) if d else 0), f'{y0}–{s["last"]}' if y0 < s['last'] else str(y0)

def syllabus_page(e):
    name, sl = e[1], e[2]; kind = SYL_OF[sl]; col = 2 if sl == 'jee-advanced' else 1; jam = sl == 'iit-jam'; strict = sl in ('cbse', 'isc')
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
            if not jam and not (sl == 'cbse' and c['c'].startswith('11')):
                n, span = asked(e, c['c']); cnt = f'<span class="sy-n">{n} question{"" if n == 1 else "s"}<small>{span}</small></span>'
            page_ = not jam and c['c'] in book(e[0])['chapters'] and c['c'] in ANY_SLUG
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
    yr = src[0] if src and sl in ('jee-main', 'cbse', 'isc', 'iit-jam') else ''
    title = pick_title(*([f'{name} Maths Syllabus {yr}: Chapters & Topics', f'{name} Maths Syllabus {yr}: All Topics', f'{name} Maths Syllabus {yr}'] if yr else [f'{name} Maths Syllabus: Chapters & Topics', f'{name} Maths Syllabus']))
    desc = compose(f'{name} maths syllabus{" " + yr if yr else ""}: all {n_ch} chapters with {n_top} topics{"" if jam else ", and how many questions each chapter had in recent papers"}.', 'Chapter by chapter, on one page.', 'Free on अंक-IT.', 'No login needed.')
    main = f"""{res_tabs(e, 'sy')}
<p class="pg-lead">{n_ch} chapters and {n_top} topics of the {E(name)} mathematics syllabus{" " + yr if yr else ""}, on one page.</p>
<div class="pg-table pg-facts"><table><tbody><tr><th scope="row">Source</th><td>{note}</td></tr>{f'<tr><th scope="row">Good to know</th><td>{extra.strip()}</td></tr>' if extra else ''}</tbody></table></div>
{f'<nav class="qlinks" aria-label="On this page">{toc}</nav>' if toc else ''}
{legend}
{body}
<p class="pg-fine">The names of the topics are our own, so that every question of our bank has one place.{f" The number beside a chapter counts the questions of the {E(name)} papers in our bank." if span else ""}</p>
{cta(2, '', cur=f'{xdir(e)}/syllabus', exam=e if not jam else None)}"""
    u = f'/{xdir(e)}/syllabus'
    crumbs, bc = exam_trail(name, xdir(e).split('/')[-1], ('Syllabus', u))
    return page(title, desc, SITE + u, band(crumbs, f'{exlogo(e, "/", 44)} {E(name)}: Maths Syllabus') + '\n' + grid(main, 2, sl), 2, wide=True, jsonld=[bc])

def syllabus_hub():
    ex = [x for x in ALL_EXAMS + [JAM] if x[2] in SYL_OF]; rows = ''
    for e in ex:
        kind = SYL_OF[e[2]]; n = {'jee': 'Class 11 and 12, JEE chapters', 'ncert': 'Class 12 chapters' if e[2] == 'cbse' else 'Class 12 chapters and Applied Mathematics' if e[2] == 'cuet' else 'Class 11 and 12, NCERT chapters', 'isc': 'Class 12, ISC chapters', 'jam': 'College mathematics: analysis, algebra, differential equations'}[kind]
        y = SYL_SRC.get(e[2], ('Recent papers',))[0]
        rows += f'<tr><td class="exn">{exlogo(e, "/", 38)}<a href="/{xdir(e)}/syllabus">{E(e[1])}</a></td><td>{n}</td><td>{y}</td></tr>'
    title = pick_title('Maths Syllabus of JEE, CUET, NDA, KCET, IAT & Boards', 'Maths Syllabus of Every Exam')
    desc = compose('Maths syllabus of JEE Main, JEE Advanced, CUET-UG, NDA, KCET, IAT, CBSE and ISC Class 12 and IIT JAM: every chapter with its topics.', 'Free on अंक-IT.')
    main = f"""<p class="pg-lead">The mathematics syllabus of {len(ex)} exams. Choose an exam to see its chapters, the topics of each chapter and how many questions the recent papers asked from it.</p>
{tbl(['Exam', 'What it covers', 'Syllabus read'], rows)}
<p class="pg-fine">&ldquo;Recent papers&rdquo;: the list follows the NCERT chapters and the papers of the last four years, because the official syllabus of 2027 has not been compared yet.</p>
<h2>Which exams share a syllabus?</h2>
<ul><li><b>JEE Main and JEE Advanced</b> have nearly the same chapters. JEE Advanced also asks planes, tangents and normals and a few older topics that JEE Main has dropped.</li>
<li><b>KCET, NDA, IAT and CUET-UG</b> follow the NCERT chapters of the boards, so preparing for CBSE covers most of them.</li>
<li><b>IIT JAM</b> is for graduates and has a syllabus of its own.</li></ul>
{related('/', ('maths-pyqs', 'Maths chapterwise previous year questions (PYQs)'), ('marking-scheme', 'Marking scheme of each exam'), ('chapter-weightage', 'Chapter weightage'), ('exams', 'All exams we cover'))}
{cta(1, '', cur='syllabus/')}"""
    return page(title, desc, f'{SITE}/syllabus', band('<a href="/">Home</a> &rsaquo; <span aria-current="page">Maths syllabus</span>', 'Maths Syllabus of Each Exam') + '\n' + grid(main, 1), 1, wide=True, jsonld=[crumb_ld(('Home', '/'), ('Maths syllabus', '/syllabus'))])

MK = REFS['marking']
MK_ROW = {'jee-main': 'JEE Main', 'jee-advanced': 'JEE Advanced', 'cbse': 'CBSE Class 12 (041)', 'isc': 'ISC Class 12 (860)', 'cuet': 'CUET-UG', 'kcet': 'KCET', 'nda': 'NDA, Paper 1', 'iat': 'IAT (IISER)', 'iit-jam': 'IIT JAM (MA)'}
MK_NOTES = {   # rules of one exam that the tables cannot show
 'jee-main': ['From 2021 to 2024 Section B had 10 numerical questions and you could answer any 5. Only the first 5 answered questions count.'],
 'jee-advanced': ['The pattern changes every year and is printed only on the question paper: always read the instructions of each section.', 'Partial marks (one or more correct, since 2016): +4 when all the correct options and no wrong one are chosen; when only some of them are chosen, +1 for each; any wrong option gives the negative marks shown. In 2015 and before there were no partial marks.',
                  'In 2015 Paper 1, Section 3 (matching), each fully correct row carried +2 and each wrong row −1, so a question could give at most 8.'],
 'iit-jee': ['IIT-JEE became JEE Advanced in 2013.', 'In the matching questions of 2006 to 2011 the marks were given row by row. The table shows the full marks of a question.'],
 'aieee': ['AIEEE became JEE Main in 2013.'],
 'cbse': ['There is no negative marking.', 'Two questions joined by OR are one question: answer only one of them.', 'Internal assessment carries 20 more marks: periodic tests 10 and mathematics activities 10.'],
 'isc': ['There is no negative marking.', 'Project work carries 20 more marks: two projects of 10 marks.'],
 'cuet': ['Everybody answers Section A. Then choose Section B1 (Mathematics) or Section B2 (Applied Mathematics), never both.'],
 'nda': ['A wrong answer costs one third of the marks of the question (0.83).'], 'kcet': ['There is no negative marking, so answer every question.'], 'iat': ['Until 2022 a question carried 3 marks and a wrong answer cost 0.75.'],
 'iit-jam': ['Negative marks apply only to the multiple-choice questions of Section A. Section B has no partial marks.']}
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

def marking_page(e):
    name, sl = e[1], e[2]; now = next((r for r in MK['current'][1] if r[0] == MK_ROW.get(sl)), None); ys = MK['years'].get(name, []); body = ''; toc = ''
    if now:
        rows = [('Maths questions', now[1]), ('Marks', now[2]), ('Time', now[3]), ('Correct answer', now[4]), ('Wrong answer', now[5]), ('Not attempted', '0'), ('Is this confirmed for 2027?', MK_2027.get(sl, 'Not announced yet. This is the pattern of 2026.'))]
        body += '<h2 id="now">' + ('Pattern of the 2027 exam' if sl in ('cbse', 'isc') else 'Current pattern') + '</h2><div class="pg-table pg-facts"><table><tbody>' + ''.join(f'<tr><th scope="row">{k}</th><td>{E(v.replace(", see below", ""))}</td></tr>' for k, v in rows) + '</tbody></table></div>'; toc += '<a href="#now">Current pattern</a>'
    if sl in ('cbse', 'isc', 'iit-jam'): body += '<h3>Section by section</h3>' + mk_tbl(MK['jam' if sl == 'iit-jam' else sl])
    yrs = [int(m) for r in ys if isinstance(r, dict) for m in re.findall(r'\b20\d\d\b', r['h'])]
    if sl == 'cbse': body += '<h2 id="years">Earlier years</h2><p>The papers of 2024, 2025 and 2026 (all sets) have the same pattern: 38 questions, 80 marks, 3 hours and 15 minutes to read.</p>'
    elif sl == 'iit-jam': body += '<h2 id="years">Earlier years</h2><p>The scheme has been the same in every paper from 2020 to 2026.</p>'
    elif sl in ('isc', 'cuet'):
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
<p class="pg-lead">Marks, negative marking, number of questions and time of the {E(name)} mathematics paper{", now and in earlier years" if now else f", {span}"}.</p>
<nav class="qlinks" aria-label="On this page">{toc}</nav>
{body}
<p class="pg-fine">Taken from the papers themselves. Always read the instructions on your own question paper and the official bulletin of the year.</p>
{cta(2, '', cur=f'{xdir(e)}/marking-scheme', exam=e if sl != 'iit-jam' else None)}"""
    u = f'/{xdir(e)}/marking-scheme'
    crumbs, bc = exam_trail(name, xdir(e).split('/')[-1], ('Marking scheme', u))
    return page(title, desc, SITE + u, band(crumbs, f'{exlogo(e, "/", 44)} {E(name)}: Maths Marking Scheme') + '\n' + grid(main, 2, sl), 2, wide=True, jsonld=[bc])

def marking_hub():
    by = {r[0]: r for r in MK['current'][1]}; rows = ''; order = ['jee-main', 'jee-advanced', 'cuet', 'cbse', 'isc', 'nda', 'kcet', 'iat', 'iit-jam']; ex = {x[2]: x for x in ALL_EXAMS + [JAM]}
    for sl in order:
        e = ex[sl]; r = [x.replace(', see below', '') for x in by[MK_ROW[sl]]]; cl = 'mk-n' if r[5][:1] == '−' else 'mk-0'
        rows += f'<tr><td class="exn">{exlogo(e, "/", 38)}<a href="/{xdir(e)}/marking-scheme">{E(e[1])}</a></td><td>{E(r[1])}</td><td>{E(r[2])}</td><td>{E(r[3])}</td><td class="mk-p">{E(r[4])}</td><td class="{cl}">{E(r[5])}</td></tr>'
    title = pick_title('Maths Marking Scheme of JEE, CUET, NDA, KCET & Boards', 'Maths Marking Scheme of Every Exam')
    desc = compose('Maths marking scheme of JEE Main, JEE Advanced, CUET-UG, NDA, KCET, IAT, CBSE, ISC and IIT JAM: questions, marks, time and negative marking.', 'Year by year.')
    old = ''.join(f'<li><a href="/exams/{sl}/marking-scheme">{ex[sl][1]}: marking scheme</a><span>{t}</span></li>' for sl, t in (('iit-jee', '2000 to 2012, paper by paper; now JEE Advanced'), ('aieee', '2002 to 2012, year by year; now JEE Main')))
    main = f"""<p class="pg-lead">How the mathematics paper of each exam is marked: questions, marks, time and negative marking. Choose an exam for its sections and for every earlier year.</p>
{tbl(['Exam', 'Maths questions', 'Marks', 'Time', 'Correct', 'Wrong'], rows, 'mk mk-hub')}
<p class="pg-fine">CBSE and ISC: confirmed for 2027. The other exams have not announced a new pattern yet, so the table shows that of 2026.</p>
<h2>Exams of earlier years</h2>
<ul class="pg-chlist exam-list">{old}</ul>
<h2>Which exams have no negative marking?</h2>
<p>KCET, CBSE Class 12 and ISC Class 12: attempt every question. In JEE Main, CUET-UG, NDA and IAT a wrong answer costs marks; in JEE Advanced and IIT JAM it depends on the section.</p>
{related('/', ('syllabus', 'Maths syllabus of each exam'), ('maths-pyps', 'Maths previous year papers (PYPs)'), ('exams', 'All exams we cover'))}
{cta(1, '', cur='marking-scheme/')}"""
    return page(title, desc, f'{SITE}/marking-scheme', band('<a href="/">Home</a> &rsaquo; <span aria-current="page">Marking scheme</span>', 'Marking Scheme of Each Exam') + '\n' + grid(main, 1), 1, wide=True, jsonld=[crumb_ld(('Home', '/'), ('Marking scheme', '/marking-scheme'))])

def doc_sections(g):
    secs = ''
    for i, sec in enumerate(g['sections'], 1):
        subs = ''.join(f'<div class="gd-sub"><h3>{E(sb["h"])}</h3>{gd_blocks(sb["blocks"])}</div>' for sb in sec['subs'])
        secs += gd_fold(i, sec['h'], gd_blocks(sec['blocks']) + subs)
    return secs

def important_page():
    g = IMPORTANT; secs = doc_sections(g)
    for nm, sl in EXAM_LINKS:   # the name of each exam with a guide on this site opens that guide
        row = f'<th scope="row">{nm}'
        if row not in secs: raise SystemExit(f'important exams: no row for {nm}')
        secs = re.sub(re.escape(row) + r'([^<]*)</th>', lambda m: f'<th scope="row"><a class="xl" href="/exams/{SLUG_OF.get(sl, sl)}">{nm}{m.group(1)}</a></th>', secs, count=1)
    title = pick_title('Maths Exams After Class 12: Complete Roadmap')
    desc = 'JEE Main, JEE Advanced, NDA, IAT, KCET, CUET-UG and every other maths exam after Class 12: colleges, maths pattern, seats, dates and calendar.'
    crumbs = '<a href="../../">Home</a> &rsaquo; <span>Resources</span> &rsaquo; <span aria-current="page">Important exams after Class 12</span>'
    main = f"""<p class="gd-kick">{E(g["kicker"].title())}</p>
<p class="pg-lead">{E(g["intro"])}</p>
{secs}
<p class="pg-fine">Dates, fees and patterns change every year. Always confirm them on the official website of each exam.</p>
{cta(2, "Practise mathematics chapter by chapter for JEE, KCET, NDA, IAT and more, with full solutions. Starting is free.", cur='resources/important-exams/')}"""
    body = band(crumbs, 'Important Mathematics Exams After Class 12') + '\n' + grid(main, 2)
    ld = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'}, {'@type': 'ListItem', 'position': 2, 'name': 'Important exams after Class 12', 'item': SITE + '/resources/important-exams/'}]}]
    return page(title, desc, SITE + '/resources/important-exams/', body, 2, ld)

def priority_parts():
    """The JEE Main / JEE Advanced priority table and the most-asked subtopics (sections of /chapter-weightage; a page of its own, /syllabus-priority, until v1222)."""
    TM = D.get('tm') or sum(c['m'] for c in CH); TA = D.get('ta') or sum(c['a'] for c in CH)
    tm, ta = D['tiers']['m'], D['tiers']['a']
    rk = lambda key: {c['code']: i + 1 for i, c in enumerate(sorted(CH, key=lambda c: -c[key]))}
    rm, ra = rk('m'), rk('a')
    def focus(c):
        gap = c['a'] / TA * 100 - c['m'] / TM * 100
        return ('Same in both', 'same') if abs(gap) < 1.5 else (('Advanced leans', 'adv') if gap > 0 else ('Main leans', 'main'))
    rows = ''
    for c in sorted(CH, key=lambda c: -c['m']):
        f = focus(c)
        rows += (f'<tr><td><span class="chc-code">{c["code"]}</span> <a href="../maths/{slug(c)}/">{E(short(c))}</a></td><td class="num">{c["m"]}</td><td class="num">{round(100 * c["m"] / TM, 1)}%</td><td class="num">#{rm[c["code"]]}</td>'
                 f'<td class="num">{c["a"]}</td><td class="num">{round(100 * c["a"] / TA, 1)}%</td><td class="num">#{ra[c["code"]]}</td><td><span class="fc fc-{f[1]}">{f[0]}</span></td><td class="sp">{trend_svg(c, TM, TA)}</td></tr>')
    subs = sorted(((s, c) for c in CH for s in c['subs']), key=lambda t: -(t[0]['m'] + t[0]['a']))[:20]
    srows = ''.join(f'<tr><td>{E(s["name"])}<br><small><a href="../maths/{slug(c)}/">{E(short(c))}</a></small></td><td class="num">{s["m"]}</td><td><span class="lv lv-{LEVEL[s["mt"]].lower()}">{LEVEL[s["mt"]]}</span></td><td class="num">{s["a"]}</td><td><span class="lv lv-{LEVEL[s["at"]].lower()}">{LEVEL[s["at"]]}</span></td></tr>' for s, c in subs)
    return f"""<h2 id="priority">Which chapters to study first: JEE Main and JEE Advanced</h2>
<p>{len(CH)} chapters · {TM:,} JEE Main and {TA} JEE Advanced questions, {Y0}–{Y1}. Each chapter is ranked by the number of questions it has had in JEE Main and in JEE Advanced since {Y0}, with its share of all questions and its yearly trend.</p>
<p class="pg-fine">Only the {len(CH)} chapters of the current syllabus are counted here. The <a href="/exams/jee-main/maths-pyqs">JEE Main</a> and <a href="/exams/jee-advanced/maths-pyqs">JEE Advanced</a> analysis pages also count the {len(OOS)} out-of-syllabus chapters ({STATS["JEE Main"]["questions"]:,} and {STATS["JEE Advanced"]["questions"]:,} questions in total).</p>
<div class="pg-table"><table class="prio"><thead><tr><th scope="col">Chapter</th><th scope="col" class="num">Main Qs</th><th scope="col" class="num">Share</th><th scope="col" class="num">Rank</th><th scope="col" class="num">Adv. Qs</th><th scope="col" class="num">Share</th><th scope="col" class="num">Rank</th><th scope="col">Leans</th><th scope="col">Trend</th></tr></thead><tbody>{rows}</tbody></table></div>
<p class="pg-fine">Trend lines show questions per year as a share of each exam's total (blue: JEE Main, orange: JEE Advanced).</p>
<h2 id="topics">The 20 most important topics for JEE maths</h2>
<div class="pg-table"><table><thead><tr><th scope="col">Topic</th><th scope="col" class="num">Main Qs</th><th scope="col">Main</th><th scope="col" class="num">Adv. Qs</th><th scope="col">Adv.</th></tr></thead><tbody>{srows}</tbody></table></div>
<p class="pg-fine">JEE Main: {tm[0]}+ questions is High and {tm[1]}+ is Medium. JEE Advanced: {ta[0]}+ is High and {ta[1]}+ is Medium. Anything lower is Low.</p>"""

CSP = "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src https://usehxhvzhdbcmnmqaxoo.supabase.co https://accounts.google.com/gsi/; manifest-src 'self'; worker-src 'self'; base-uri 'self'; form-action 'none'"

def redirect_page(to, depth, name, alt=None):
    """An old address (for example /jee-maths/..., /exams/<exam>/<chapter>/, /exams/<exam>/about/). It sends the visitor on at once,
    its canonical is the new page, and it is noindex and left out of the sitemap, so only the new page is indexed."""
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
<meta name="robots" content="noindex, follow">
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
    total = sum(STATS[e[0]]['questions'] for e in CH_EXAMS)
    title = pick_title('Exams: JEE Main, Advanced, KCET, NDA, IAT, CUET-UG, CBSE', 'Exams: JEE Main, Advanced, KCET, NDA, IAT, CUET-UG')
    desc = compose('Compare JEE Main, JEE Advanced, IIT-JEE, AIEEE, KCET, NDA, IAT, CUET-UG and CBSE: who conducts each exam, what it is for and the mode.',
                   f'{total:,} past maths questions.', 'Free on अंक-IT.')
    rows = ''.join(f'<tr><td class="exn">{exlogo(e, "/", 38)}<a href="/{info_url(e)}">{E(e[1])}</a></td><td>{E(SHORT[e[0]][0])}</td><td>{E(SHORT[e[0]][1])}</td><td>{E(SHORT[e[0]][2])}</td>'
                   f'<td class="num">{STATS[e[0]]["questions"]:,}</td><td>{STATS[e[0]]["first"]}–{STATS[e[0]]["last"]}</td></tr>' for e in EXAMS)
    rows += f'<tr><td class="exn">{exlogo(CUET, "/", 38)}<a href="/exams/cuet-ug">{E(CUET[1])}</a></td><td>{E(SHORT["CUET"][0])}</td><td>{E(SHORT["CUET"][1])}</td><td>{E(SHORT["CUET"][2])}</td><td class="num">{STATS["CUET"]["questions"]:,}</td><td>{yr_span(STATS["CUET"])}</td></tr>' if CUET_IN else ''
    cards = ''.join(f'<li><a href="/{info_url(e)}">{E(e[1])}</a><span>{E(e[3])}</span><span>{E(exam_meta(e))}</span></li>' for e in ALL_EXAMS)
    for e in BOARDS:
        c = STATS.get(e[0])
        rows += f'<tr><td class="exn">{exlogo(e, "/", 38)}<a href="/{info_url(e)}">{E(e[1])}</a></td><td>{E(SHORT[e[0]][0])}</td><td>{E(SHORT[e[0]][1])}</td><td>{E(SHORT[e[0]][2])}</td><td class="num">{f"{c['questions']:,}" if c else "&ndash;"}</td><td>{yr_span(c) if c else "&ndash;"}</td></tr>'
    cds = ''.join(f'<div class="cd-card"><h3><a href="/{info_url(e)}#dates">{exlogo(e, "/", 30)} {E(e[1])}</a></h3>{countdown(e)}</div>' for e in ALL_EXAMS if e[2] not in ('aieee', 'iit-jee'))
    crumbs = '<a href="/">Home</a> &rsaquo; <span aria-current="page">Exams</span>'
    main = f"""<p class="pg-lead">{len(ALL_EXAMS)} exams · {total:,} previous-year maths questions</p>
<p>Every previous-year maths question in the bank, grouped by exam. The table compares the exams at a glance. Open an exam for its date and countdown, safe scores, pattern, fees, seats and colleges. The pages of the two Class 12 boards, CBSE and ISC, have the maths exam date, the paper pattern and the unit-wise marks.</p>
<h2>Exams compared</h2>
<div class="pg-table"><table class="wide"><thead><tr><th scope="col">Exam</th><th scope="col">Conducted by</th><th scope="col">For admission to</th><th scope="col">Mode</th><th scope="col" class="num">Questions</th><th scope="col">Years</th></tr></thead><tbody>{rows}</tbody></table></div>
<p class="pg-fine">Exam patterns change from year to year. Always check the official notification for the latest rules and dates.</p>
<h2 id="dates">Exam dates and countdown</h2>
<p>The next date of each exam; for CBSE and ISC Class 12 it is the day of the Mathematics paper. A live countdown appears for every exam whose date has been announced.</p>
<div class="cd-grid">{cds}</div>
<h2>Open an exam</h2>
<ul class="pg-chlist exam-list">{cards}</ul>
{cta(1, "Pick an exam, open its papers shift by shift and practise with full solutions. Starting is free.", cur='exams/')}"""
    body = band(crumbs, "Exams we cover") + '\n' + grid(main, 1)
    ld = [{'@context': 'https://schema.org', '@type': 'ItemList', 'name': 'Exams', 'itemListElement': [
            {'@type': 'ListItem', 'position': k + 1, 'name': e[1], 'url': exam_url(e)} for k, e in enumerate(ALL_EXAMS)]}]
    return page(title, desc, f'{SITE}/exams/', body, 1, ld, wide=True)

# ---------- About, Contact, Privacy, Terms ----------
def info_page(slug_, title, h1, desc, inner, ptype='WebPage'):
    crumbs = f'<a href="../">Home</a> &rsaquo; <span aria-current="page">{E(h1)}</span>'
    body = band(crumbs, E(h1)) + '\n' + grid(inner + cta(1, '', cur=slug_ + '/'), 1, cls_='pg-text')
    canon = f'{SITE}/{slug_}/'
    ld = [{'@context': 'https://schema.org', '@type': ptype, 'name': h1, 'url': canon, 'description': desc, 'inLanguage': LANG,
           'isPartOf': {'@type': 'WebSite', 'name': 'अंक-IT Mathematics Dashboard', 'url': SITE + '/'}}]
    return page(title, desc, canon, body, 1, ld)

MAIL = f'<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>'

def about_page():
    A = STATS['_all']
    nprac = A['nonpyq_questions']
    I = lambda d, w=26: svg(d, w)
    offer = [
     ('i-green', '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', 'Question bank', f'More than {BANK_N[:-1]} questions, filtered by chapter, topic, level, exam and year, each with its answer and a full solution.'),
     ('i-purple', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M8 7h8M8 11h6"/>', 'Past papers, 2000 to 2026', 'JEE Main, JEE Advanced, KCET, NDA, IAT and the older IIT-JEE and AIEEE, shift by shift and chapter by chapter.'),
     ('i-rose', '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>', 'DPPs and handouts', 'Ready-to-print practice sheets and handwritten revision notes for every chapter.'),
     ('i-gold', '<path d="M12 3 3 8l9 5 9-5z"/><path d="M5 11v5c0 1.5 3 3 7 3s7-1.5 7-3v-5"/>', 'Handwritten handouts', 'Neat revision notes for every chapter of Class 11 and Class 12.'),
     ('i-blue', '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M7 9h4M7 12h7"/>', 'Online tests and reports', 'An exam-like screen with a timer and question palette, then your score, rank and weak topics.'),
     ('i-teal', '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 5.2a3 3 0 0 1 0 5.6M18 19a5 5 0 0 0-2.5-4.3"/>', 'Tools for teachers', 'Build a test, share one link, and follow every student of your school.')]
    offer_html = ''.join(f'<article class="ab-card"><span class="ico {c}">{I(d)}</span><h3>{E(t)}</h3><p>{E(x)}</p></article>' for c, d, t, x in offer)
    steps = [('Sign in free', 'Use Google, or your Student ID if you are an Avanti student. Choose Student or Teacher once.'),
             ('Practise by chapter', 'Open the question bank, DPPs, past papers and handouts, and check every answer against its full solution.'),
             ('Test and improve', 'Take timed tests, read your report, and go back to the topics where marks were lost.')]
    steps_html = ''.join(f'<li class="ab-step"><b>{i + 1}</b><div><h3>{E(t)}</h3><p>{E(x)}</p></div></li>' for i, (t, x) in enumerate(steps))
    who = [('Students', 'Class 11, Class 12 and droppers preparing for JEE Main and JEE Advanced, and also KCET, NDA and IAT.', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/>'),
           ('Teachers', 'Teachers who want ready questions, printable sheets and online tests for their classes, with results in one place.', '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/>'),
           ('Avanti Fellows learners', 'Students and teachers of Avanti Fellows get Premium free and sign in with their Student ID.', '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>')]
    who_html = ''.join(f'<article class="ab-who"><span class="ab-wi">{I(d, 22)}</span><div><h3>{E(t)}</h3><p>{E(x)}</p></div></article>' for t, x, d in who)
    vals = [('Accuracy first', 'Every question has an answer and a worked solution. If something looks wrong, tell us and we correct it.'),
            ('Clear, not clever', 'Solutions are written to be followed step by step, in the order a student would think.'),
            ('Free to start', 'You can begin without paying. Premium adds practice questions, DPPs, all handouts and PDFs with worked solutions.')]
    vals_html = ''.join(f'<div class="ab-val"><h3>{E(t)}</h3><p>{E(x)}</p></div>' for t, x in vals)
    inner = f"""<p class="ab-lead">अंक-IT Mathematics Dashboard exists to make serious JEE-level maths practice <b>free to start</b> and easy to follow, for every student and for the teachers who coach them.</p>
<ul class="pg-stats ab-stats"><li><b>{BANK_N}</b><span>questions in the bank</span></li><li><b>{nprac:,}</b><span>Non-PYQ practice questions</span></li><li><b>{len(CH)} + {len(OOS)}</b><span>chapters in the syllabus, plus out-of-syllabus</span></li><li><b>{len(BANK_EXAMS)}</b><span>exams, with papers from 2000 to 2026</span></li></ul>
<h2>What you get</h2>
<div class="ab-grid">{offer_html}</div>
<h2>How it works</h2>
<ol class="ab-steps">{steps_html}</ol>
<h2>Who it is for</h2>
<div class="ab-whos">{who_html}</div>
<h2>What we believe</h2>
<div class="ab-vals">{vals_html}</div>
<h2>The person behind it</h2>
<div class="ab-person"><span class="ab-av" aria-hidden="true">AK</span><div><h3>Ankit Kamboj</h3><p>Ankit is a maths teacher and the creator of अंक-IT. He builds and maintains the dashboard so that students can practise the questions that matter for each chapter, and teachers can set tests and see results without extra tools.</p><p><a class="sb sb-pri" href="../contact/">Get in touch</a></p>{social_row('soc soc-about')}</div></div>
"""
    return info_page('about', 'About Us: Free-to-Start JEE Maths Practice | अंक-IT', 'About us', 'About अंक-IT Mathematics Dashboard: a free-to-start JEE maths question bank with past papers, DPPs, handouts and online tests, built by Ankit Kamboj.', inner, 'AboutPage')

def contact_page():
    from urllib.parse import quote
    def mt(subject, body):
        return E(f'mailto:{CONTACT_EMAIL}?subject={quote(subject, safe="")}&body={quote(body, safe="")}')
    I = lambda d, w=24: svg(d, w)
    topics = [
     ('i-blue', '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 'Trouble signing in', 'Google or Student ID sign-in is not working, or you chose the wrong role.', 'Help with signing in', 'Hello,\n\nMy name: \nThe email or Student ID I use: \nWhat happens when I try to sign in: \n\nThank you'),
     ('i-gold', '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>', 'Premium and payments', 'A payment was taken but Premium is not showing, or you were charged by mistake.', 'Premium or payment problem', 'Hello,\n\nMy name: \nThe email or Student ID I use: \nPayment date and Razorpay reference: \nWhat went wrong: \n\nThank you'),
     ('i-rose', '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>', 'A mistake in a question', 'Found a wrong answer, a typo or an unclear solution? We want to fix it.', 'Mistake in a question', 'Hello,\n\nQuestion ID (shown on the question): \nWhat is wrong: \nWhat you think is correct: \n\nThank you'),
     ('i-teal', '<path d="M3 10 12 5l9 5-9 5z"/><path d="M7 12.5V17c0 1 2.2 2 5 2s5-1 5-2v-4.5"/>', 'Teachers and schools', 'School approval, your plan, or creating a test.', 'Teacher or school help', 'Hello,\n\nMy name: \nMy school: \nWhat I need help with: \n\nThank you'),
     ('i-purple', '<path d="M12 3 4 6v6c0 4.5 3.2 7.5 8 9 4.8-1.5 8-4.5 8-9V6z"/>', 'Your personal data', 'Ask what we hold about you, correct it, or delete your account.', 'Request about my personal data', 'Hello,\n\nI would like to: (see my data / correct my data / delete my account)\nThe email or Student ID I use: \n\nThank you'),
     ('i-green', '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>', 'Ideas and suggestions', 'A feature you would like, a chapter we should add, or feedback on the site.', 'Suggestion for the dashboard', 'Hello,\n\nMy suggestion: \n\nThank you')]
    cards = ''.join(f'<article class="ct-card"><span class="ico {c}">{I(d)}</span><h3>{E(t)}</h3><p>{E(x)}</p><a class="sb sb-line" href="{mt(sub, body)}">Email about this</a></article>' for c, d, t, x, sub, body in topics)
    faqs = [('I cannot sign in. What should I check?', 'Make sure you picked the right option: Google for most users, and your Avanti ID with date of birth only if you are an Avanti student. If it still fails, use the Help & Support button in the Login window or write to us.'),
            ('I paid for Premium but it is not showing.', 'Sign out and sign in again first. If it still shows Free, write to us with the payment date and the Razorpay payment reference so we can check it.'),
            ('I chose the wrong role (Teacher or Student).', 'The role is saved the first time you sign in. Write to us from the email you used and we will help change it.'),
            ('How do I delete my account?', 'Write to us from the email or Student ID you use, with the subject "Request about my personal data", and tell us you want your account deleted.')]
    faq_html = ''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in faqs)
    check = ['Your name', 'The email or Student ID you sign in with', 'What you were doing and what went wrong', 'A screenshot, if it helps', 'The question ID, for a mistake in a question']
    check_html = ''.join(f'<li>{CHECK}<span>{E(c)}</span></li>' for c in check)
    inner = f"""<p class="ab-lead">We read every message about the dashboard. Pick the topic that fits best and we will open an email that is ready to fill in.</p>
<div class="ct-main"><span class="ct-ic">{I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', 30)}</span><div><p class="ct-k">Write to us</p><p class="ct-mail">{MAIL}</p><p class="pg-fine">Replies come from this same address. Please check your spam folder if you are waiting for one.</p></div></div>
<h2>Find us on</h2>
{social_row('soc soc-list', labels=True)}
<h2>How can we help?</h2>
<div class="ct-grid">{cards}</div>
<div class="ct-two"><div><h2>Before you write</h2><p>A few details help us answer you faster:</p><ul class="ticks">{check_html}</ul></div>
<div><h2>Quick answers</h2><div class="faq faq-s">{faq_html}</div></div></div>
<p class="pg-fine">You can also open <b>Help &amp; Support</b> in the Login window. Read how we handle your information in the <a href="../privacy/">privacy policy</a>.</p>"""
    return info_page('contact', 'Contact Us: Help With Sign-in, Plans & Questions | अंक-IT', 'Contact us', 'Contact अंक-IT Mathematics Dashboard for help with sign-in, Premium and payments, a mistake in a question, teacher and school help, or your personal data.', inner, 'ContactPage')

def not_found_page():
    I = '/'
    cards = [('Exams', 'JEE Main, JEE Advanced, KCET, NDA, IAT and more', I + 'exams/'), ('Maths chapters', 'All chapters with question counts', I + 'maths'),
             ('Most important questions', 'Similar and sure-shot JEE Main questions', I + 'most-important/jee-main/'), ('Chapter weightage', 'Which chapters are asked the most', I + 'chapter-weightage/'),
             ('Plans', 'Free, Premium and Avanti plans', I + '#plans'), ('Contact us', 'Tell us what you were looking for', I + 'contact/')]
    items = ''.join(f'<a class="nf-card" href="{h}"><b>{E(t)}</b><span>{E(d)}</span></a>' for t, d, h in cards)
    body = (f'<main id="main"><section class="nf"><div class="nf-sym" aria-hidden="true"><i>&sum;</i><i>&int;</i><i>&pi;</i><i>&radic;</i><i>&infin;</i><i>&theta;</i></div>'
            f'<div class="swrap nf-in"><p class="nf-code">404</p><h1>This page took a wrong turn</h1>'
            f'<p class="nf-sub">The page you opened does not exist, or it has moved. Let\u2019s get you back to practising.</p>'
            f'<p class="nf-btns"><a class="sb sb-gold sb-lg" href="{I}">Go to the home page</a><a class="sb sb-lg nf-alt when-in" href="{I}dashboard">Open your dashboard</a>'
            f'<a class="sb sb-lg nf-alt when-out" data-login href="#login" rel="nofollow">Login</a></p></div></section>'
            f'<div class="swrap nf-wrap"><h2 class="nf-h">Or try one of these</h2><div class="nf-grid">{items}</div></div></main>')
    html = page('Page not found | अंक-IT', 'This page does not exist or has moved. Try the home page, the exams, the maths chapters or the syllabus priority on अंक-IT instead.', None, body, 0, up=I, noindex=True)
    # an address that ends with a slash (/maths/circle/) is normally served by Cloudflare's URL Rewrite rule "Slash at the end" and never reaches this page.
    # Safety net (visitors whose internet provider still sends them straight to GitHub, or if Cloudflare is ever turned off): fix-slash.js, FIRST in the head,
    # sends them to the address without the slash before anything is drawn.
    return re.sub(r'(<meta http-equiv="Content-Security-Policy"[^>]*>\n)', lambda m: m.group(1) + f'<script src="/fix-slash.js?v={VER}"></script>\n', html, count=1)

def privacy_page():
    inner = f'''<p class="pg-lead">Last updated: {UPDATED}</p>
<p>This policy explains what information अंक-IT Mathematics Dashboard (“we”, “the website”) collects, why, and the choices you have. It applies to this website and the services behind it.</p>
<h2>Information we collect</h2>
<ul>
<li><b>Account details:</b> your name and email from Google sign-in, your mobile number if you give it on the profile form, or your Student ID if you are an Avanti student, and whether you are a teacher or a student.</li>
<li><b>Profile details:</b> school, class, stream, batch, category and gender, where you or your school give them. Teachers add these for their students.</li>
<li><b>Practice and test data:</b> the tests you attempt, your answers, scores, time taken, ranks and reports, and worksheets that teachers save.</li>
<li><b>What you post:</b> comments, error reports and photos of your own solutions that you add to a question. Please do not write personal details in them.</li>
<li><b>Payment records:</b> for Premium, the order and payment reference, the amount and the status. Card, UPI and bank details are entered on Razorpay’s payment window and are never seen or stored by us.</li>
<li><b>Security information:</b> the IP address and time of Student ID sign-in attempts, used to block guessing of IDs. For Student ID sign-in we check the date of birth you enter against the school record; we do not display it.</li>
<li><b>Browser storage:</b> your sign-in session, your light or dark theme choice and a copy of question files so the site opens faster. These stay on your device and are cleared when you sign out where possible.</li>
</ul>
<h2>How we use it</h2>
<ul><li>To sign you in, give you the right plan and show your own results.</li>
<li>To let teachers see the results of students in their approved school, and to let Avanti administrators approve schools and manage accounts.</li>
<li>To take and confirm payments for Premium.</li>
<li>To keep the service secure, fix problems and answer your messages.</li></ul>
<p>We do not sell your personal information.</p>
<h2>Who can see it</h2>
<ul><li><b>You</b> can see your own profile, results and payments.</li>
<li><b>Teachers</b> approved for a school can see the details and results of students of that school.</li>
<li><b>Administrators</b> of the dashboard can see account details needed to run the service.</li>
<li><b>Other students and the public</b> cannot see your results. Ranks compare scores without showing other students’ names.</li>
<li><b>Comments and own solutions</b> that you add to a question can be seen by other signed-in members with Premium, and by administrators.</li></ul>
<h2>Services we rely on</h2>
<p>We use <b>Google</b> for sign-in, <b>Supabase</b> to store accounts and results and to serve the question files, <b>Razorpay</b> to process payments <b>GitHub Pages</b> to host the website and <b>Cloudflare</b> to deliver it quickly and safely. These providers process data as needed to provide their service and under their own privacy policies.</p>
<h2>Cookies and similar technologies</h2>
<p>The website uses browser storage to keep you signed in and to remember your settings. It does not use advertising or tracking cookies at the moment. If that changes, this page will be updated first.</p>
<h2>How long we keep data</h2>
<p>We keep your account and results while your account is active, and payment records as long as needed for accounting. Sign-in attempt records are kept for a limited time for security.</p>
<h2>Children</h2>
<p>The dashboard is used by school students, many of them under 18. Students usually join through their school or teacher. If you are a parent or guardian and have a concern, contact us.</p>
<h2>Your choices</h2>
<p>You can ask us to correct or delete your account and data, or ask what we hold about you, by writing to {MAIL} from the email or Student ID you use. We will respond as soon as we reasonably can.</p>
<h2>Changes</h2>
<p>If we change this policy we will update the date above. Questions? See the <a href="../contact/">contact page</a>.</p>'''
    return info_page('privacy', 'Privacy Policy | अंक-IT', 'Privacy policy', 'How अंक-IT Mathematics Dashboard collects, uses and protects your information, including sign-in, test results and payments.', inner)

def terms_page():
    inner = f'''<p class="pg-lead">Last updated: {UPDATED}</p>
<p>By signing in to or using अंक-IT Mathematics Dashboard (“the website”) you agree to these terms. If you do not agree, please do not use it.</p>
<h2>Using the website</h2>
<ul><li>Sign in with your own account and keep it secure. Do not share your account.</li>
<li>Give correct details. Teachers must use the school they actually teach at; the school is approved by an administrator.</li>
<li>Use the website for learning and teaching. Do not try to break, overload or bypass its security or plan limits, and do not use automated tools to copy the question bank.</li></ul>
<h2>Plans and payments</h2>
<ul><li><b>Free:</b> available to anyone who signs in.</li>
<li><b>Premium:</b> a paid membership for one year from purchase. The price shown at checkout applies (currently ₹299 for students and ₹599 for teachers) and payment is handled by Razorpay.</li>
<li><b>Avanti:</b> Avanti Fellows students and staff get access as part of their programme.</li>
<li>All payments are final: please read the <a href="../refund-policy/">refund policy</a>. If a payment itself went wrong (for example money was deducted but your plan did not start), <a href="../contact/">contact us</a> and we will look into it.</li></ul>
<h2>Content and copyright</h2>
<p>The questions, solutions, handouts, tests and design of the website are provided for your own study and teaching. You may not copy, resell, republish or share paid content, or share your Premium account. Previous-year questions come from the examinations of their respective conducting bodies and are included for practice.</p>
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
    return info_page('terms', 'Terms of Use | अंक-IT', 'Terms of use', 'Terms of use for अंक-IT Mathematics Dashboard: your account, the Free and Premium plans, payments, tests and results, content and acceptable use.', inner)

def refund_page():
    inner = f'''<p class="pg-lead">Last updated: {UPDATED}</p>
<div class="know"><div><b>No refund once paid</b><span>When you buy a Premium membership and the payment goes through, the amount is not returned. Please decide before you pay.</span></div></div>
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
    return info_page('refund-policy', 'Refund Policy | अंक-IT', 'Refund Policy', 'Refund policy of अंक-IT Mathematics Dashboard: once a Premium payment goes through it is not refunded, so try the free plan first. Help if a payment fails.', inner)

FAQ = [
 ('Is the Mathematics Dashboard free?', 'Yes, you can start free. Sign in with Google to practise every previous year question with its answer and solution, sit past papers and mock tests, and see your reports. PDFs of past papers with the answer key are free too. Premium adds the practice questions from books and sheets, DPPs and the Own DPP Maker, all handouts, PDFs with worked solutions, and your rank among all students.'),
 ('Who is it for?', 'Students of Class 11, Class 12 and droppers preparing for maths in JEE Main, JEE Advanced, KCET, NDA, IAT and similar exams. Teachers can use it to make tests and track their students.'),
 ('What is in the Free plan and what is in Premium?', 'Free: all previous year questions with solutions, every past paper with a free PDF and answer key, chapter-wise and full-length mocks made from PYQs, your own tests, reports with your school rank, and the first Class 11 and Class 12 handouts. Premium adds practice questions from books and sheets, DPPs, the Own DPP Maker, all handouts, PDFs with worked solutions, mocks with a PYQ, practice or mixed source, and all-India ranks.'),
 ('How much does Premium cost?', 'Premium is ₹299 a year for students and ₹599 a year for teachers. Avanti students get Premium free. A payment is not refunded once made, so try the Free plan first.'),
 ('What tests can I take?', 'Previous year papers shift by shift, chapter-wise mocks, must-solve similar questions, full-length mocks with the official duration and marking (JEE Main, JEE Advanced Paper 1 and Paper 2, KCET, NDA, IAT), and your own tests with the chapters, difficulty and time you choose.'),
 ('When do I see the correct answers after a test?', 'You see your score, ranks, right and wrong answers, marks and topic analysis as soon as you submit. The correct answers open when the time of the paper is over, for example 3 hours after you started a 3-hour paper, even if you submitted early, so answers cannot be passed on while others are still writing.'),
 ('What if my internet or power goes during a test?', 'The timer pauses by itself while your internet or power is gone and carries on from where it stopped when you open the test again. Your saved answers stay in your account. Switching tabs or apps is different: it is a warning, and the fifth warning submits the test.'),
 ('How do I sign in?', 'Use your Google account: pick it in the small Google box at the top of the page, or click Login. Avanti students can sign in with their Student ID instead. You choose Student or Teacher the first time, and your account can be open on one computer, one phone and one tablet at the same time.'),
 ('Can teachers create tests?', 'Yes. Teachers whose school has been approved can build an online test from the questions, share one link with their students and see results and ranks.'),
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
    body = (band(crumbs, 'Mathematics Exams - Without Login (NTA Style)')
            + f'<main id="main" class="swrap fp-wrap"><p class="fp-lead">Choose an exam and take its latest maths paper as a real timed test. No login is needed, and you see your score and the full solutions as soon as you submit.</p>{free_tiles()}</main>')
    return free_shell(page('Free Maths Mock Test: Latest Papers | अंक-IT', 'Take the latest JEE Main, JEE Advanced, KCET, NDA, IAT, CBSE, ISC and CUET-UG maths paper as a free timed test. No login needed, and your score at once.', SITE + '/free-paper', body, 0))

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
    body = (band('<a href="/">Home</a> &rsaquo; <span aria-current="page">Games</span>', 'Maths Games')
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
    ab = next((e[4] for e in EXAMS + [CUET] if e[2] == {'cuet-ug': 'cuet'}.get(sl, sl)), {'cbse': 'The CBSE Class 12 Mathematics (041) board paper has 38 questions in five sections: 80 marks in three hours, with no negative marking. This online test has the 20 multiple choice questions of Section A in 30 minutes; the written questions of Sections B to E are in the whole paper, which you can read and download.', 'isc': 'The ISC Class 12 Mathematics (860) board paper of 2026 has 22 questions for 80 marks in three hours, with no negative marking: Section A for everyone, then Section B or Section C. This online test has the 16 multiple choice questions of all three sections in 24 minutes; the written questions are in the whole paper, which you can read and download.', 'iit-jam': 'IIT JAM is the entrance test for the MSc programmes of the IITs and the IISc. Its Mathematics (MA) paper covers real analysis, multivariable calculus, differential equations, linear algebra and algebra.'}[sl] if sl in ('cbse', 'isc', 'iit-jam') else '')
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
     ('i-gold', svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'), 'Instant reports and ranks', 'Score, accuracy, rank in your school and among all students, topic-wise analysis and time per question. Correct answers open when the paper time is over.'),
     ('i-green', svg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'), f'{BANK_N} question bank', 'Filter by chapter, topic, level, exam and year. Every question comes with its answer and a full solution.'),
     ('i-purple', svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M8 7h8M8 11h6"/>'), 'Past papers 2000–2026', 'JEE Main, JEE Advanced and more, paper by paper and chapter by chapter, with answer keys.'),
     ('i-rose', svg('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>'), 'DPPs and handouts', 'Daily practice sheets and handwritten revision notes for every chapter.'),
     ('i-teal', svg('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 5.2a3 3 0 0 1 0 5.6M18 19a5 5 0 0 0-2.5-4.3"/>'), 'Built for teachers', 'Make a test in minutes, share one link with your class and see every student\'s result.')]
    feat_html = ''.join(f'<article class="fcard"><span class="ico {c}">{i}</span><p class="hd">{E(t)}</p><p>{E(d)}</p></article>' for c, i, t, d in feats)
    def frame(src, alt, first=False):
        load = 'fetchpriority="high"' if first else 'loading="lazy"'
        return (f'<div class="frame"><div class="frame-bar"><i></i><i></i><i></i><span>unkganit.com</span></div>'
                f'<img src="img/shots/{src}.webp" width="1366" height="800" alt="{E(alt)}" {load} decoding="async"></div>')
    hero_shot = (f'<div class="hero-shot">{frame("dashboard-home", "The अंक-IT dashboard: exam countdowns, practice cards for PYQs, DPPs and tests, and your progress", True)}'
                 f'<div class="mock-float"><span class="ic">{svg("<circle cx=\'11\' cy=\'11\' r=\'7\'/><path d=\'M21 21l-4.3-4.3\'/>", 22)}</span><div><small>Dashboard</small><b>{BANK_N} questions</b><em>with full solutions</em></div></div></div>')
    pts = ''.join(f'<li>{CHECK}{t}</li>' for t in ['Free to start', 'Questions with full solutions', 'Made for JEE Main and Advanced', 'Works on phone and laptop'])
    # ----- real dashboard screens in a swipeable carousel (script adds the arrows, tabs and dots; without it the slides still swipe/scroll) -----
    shots = [('dashboard-home', 'Dashboard', 'Everything you practise, in one place', 'Your home screen: PYQs, practice questions, DPPs, tests and handouts, the countdown to JEE Main and JEE Advanced, and your own progress.', 'The अंक-IT dashboard home with the exam countdowns, practice cards and a progress panel'),
             ('pyq-overview', 'PYQs', 'Every chapter, understood at a glance', 'See how many questions each chapter had, which subtopics matter most in the last 5 years, the year-wise graph and your own progress, then practise by level, topic or year.', 'A chapter overview with progress, difficulty split, year-wise graph and the 5 most important subtopics'),
             ('mock-tests', 'Mock Tests', 'Five ways to be tested', 'Past papers shift by shift, chapter-wise mocks, must-solve similar questions, full-length mocks with the official timing and marking, and tests you design yourself.', 'The Tests page with previous year papers, chapter wise mock, full length mock and a practice test builder'),
             ('own-test', 'Your Own Test', 'Design the exact test you need', 'Choose PYQ, practice or a mix, the chapters, a difficulty slider, the number of questions and the time. JEE Advanced Paper 1 and Paper 2 patterns are built in.', 'The practice test builder with source, chapters, difficulty and time'),
             ('dpp-maker', 'Own DPP Maker', 'A ready-to-print DPP in one click', 'Pick chapters and subtopics, set the toughness and the mix of previous-year and practice questions, and get a clean practice sheet with answer key and explanations.', 'The Own DPP Maker with toughness and source sliders'),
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
    exam_cards = ''.join(f'<div class="exc"><div class="exc-top">{exlogo(e, "", 52)}<p class="exc-name"><a class="stretch" href="{info_url(e)}">{E(e[1])} papers</a></p></div><p>{E(e[3])}</p><dl class="exc-facts"><div><dt>Conducted by</dt><dd>{E(SHORT[e[0]][0])}</dd></div><div><dt>Mode</dt><dd>{E(SHORT[e[0]][2])}</dd></div></dl><div class="exc-st"><span><b>{STATS[e[0]]["questions"]:,}</b> questions</span><span><b>{STATS[e[0]]["first"]}–{STATS[e[0]]["last"]}</b></span><span><b>{STATS[e[0]]["papers"]}</b> papers</span></div></div>' for e in EXAMS)
    tick = lambda items: ''.join(f'<li>{CHECK}<span>{E(t)}</span></li>' for t in items)
    def plan_set(cls_, free, prem, av):
        def card(p, hot=False):
            btn_cls = 'sb sb-gold' if hot else 'sb sb-line'
            tagh = '<span class="ptag">Most popular</span>' if hot else ''
            return (f'<div class="plan{" hot" if hot else ""}">{tagh}<p class="plan-name">{E(p["name"])}</p><div class="price">{p["price"]}</div><p class="for">{E(p["for"])}</p>'
                    f'<ul>{tick(p["items"])}</ul><a class="{btn_cls}" data-login href="#login" rel="nofollow">{E(p["cta"])}</a></div>')
        return f'<div class="plans {cls_}">{card(free)}{card(prem, True)}{card(av)}</div>'
    stu = plan_set('plans-s',
        {'name': 'Free', 'price': '&#8377;0', 'for': 'For every student', 'cta': 'Start free as a student', 'items': ['All previous year questions (JEE Main, JEE Advanced, KCET, NDA, IAT) with answers and solutions', 'Past papers, chapter-wise and full-length mocks from PYQs, and your own tests', 'Reports with your school rank and topic analysis', 'PDFs of past papers and previous year questions, with answer key', 'First Class 11 and Class 12 handouts to view']},
        {'name': 'Premium', 'price': '&#8377;299 <small>a year</small>', 'for': 'For students who want it all', 'cta': 'Get Premium for students', 'items': ['Everything in Free', 'All practice questions from books and sheets, with solutions', 'DPPs and the Own DPP Maker, with PDFs', 'All handouts to view and download', 'PDFs with worked solutions', 'Mocks and own tests with PYQ, practice or a mix, and a difficulty slider', 'Rank among all students and the all-India average and top score']},
        {'name': 'Avanti', 'price': 'Free <small>with Avanti</small>', 'for': 'For Avanti students', 'cta': 'Login with Student ID', 'items': ['Premium included at no cost', 'Sign in with your Student ID', 'School tests from your teacher', 'Rank in school and among all students']})
    tea = plan_set('plans-t',
        {'name': 'Free', 'price': '&#8377;0', 'for': 'For every teacher', 'cta': 'Start free as a teacher', 'items': ['All previous year questions with answers and solutions', 'PDFs of past papers and previous year questions, with answer key', 'Past papers, mocks and your own tests', 'One test link for your school as a free trial', 'First Class 11 and Class 12 handouts to view']},
        {'name': 'Premium', 'price': '&#8377;599 <small>a year</small>', 'for': 'For teachers who run a class', 'cta': 'Get Premium for teachers', 'items': ['Everything in Free', 'Practice questions from books and sheets, with solutions', 'DPPs and the Own DPP Maker, with PDFs', 'All handouts and PDFs with worked solutions', 'Unlimited test links for your class and batch', 'Saved worksheets', 'My Students with performance and test history', 'Results export and My School']},
        {'name': 'Avanti', 'price': 'Free <small>with Avanti</small>', 'for': 'For Avanti teachers', 'cta': 'Avanti teacher login', 'items': ['Full teaching tools at no cost', 'Create tests for your school', 'All handouts and PDFs, also Word and PowerPoint', 'Student list and bulk upload']})
    plans = (f'<div class="who"><input type="radio" name="who" id="who-s" class="sr" checked><input type="radio" name="who" id="who-t" class="sr">'
             f'<div class="who-bar" role="radiogroup" aria-label="Plans for"><label for="who-s">Student</label><label for="who-t">Teacher</label></div>{stu}{tea}</div>')
    faq_html = ''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in FAQ)
    rows = [('1', 92), ('2', 88), ('3', 84), ('4', 79)]
    rep = ''.join(f'<div class="report-row"><b>{r}</b><div><i class="w{p}"></i></div><span>{p}%</span></div>' for r, p in rows)
    return f"""{header(0)}
<main id="main">
{clock_strip()}
<section class="hero"><div class="swrap hero-in">
<div><span class="eyebrow"><i></i>JEE · KCET · NDA · IAT Mathematics</span>
<h1>Maths question bank, PYQs and DPPs <em>with full solutions</em></h1>
<p class="lead">Practise maths with a question bank, PYQs (previous-year papers), DPPs, handouts and NTA-style online tests, all with full solutions, for Class 11 and 12 and for exams such as JEE, KCET, NDA and IAT.</p>
<div class="hero-cta"><a class="sb sb-gold sb-lg when-out" data-login href="#login" rel="nofollow">Start practising free</a><a class="sb sb-gold sb-lg when-in" href="dashboard">Open your dashboard</a><a class="sb sb-white-line sb-lg" href="#dashboard">See the dashboard</a></div>
<ul class="hero-pts">{pts}</ul></div>
{hero_shot}
</div></section>
<section class="stats" aria-label="At a glance"><div class="swrap stats-in">
<div class="stat"><b>{BANK_N}</b><span>Questions in the bank</span></div><div class="stat"><b>{STATS["_all"]["nonpyq_questions"]:,}</b><span>Non-PYQ practice questions</span></div>
<div class="stat"><b>{len(CH)}</b><span>Chapters, {D["tot_sub"]} subtopics</span></div><div class="stat"><b>2000–2026</b><span>Past papers</span></div></div></section>
<section class="sec sec-alt sec-free" id="free-papers"><div class="swrap"><div class="sec-head"><span class="kick">Free &middot; No login</span><h2>Previous year papers of every exam</h2><p>Open any paper with its answer key. The latest one of each exam is also a free timed test, with your score and full solutions at once.</p></div>{paper_tiles()}</div></section>
<section class="sec" id="dashboard"><div class="swrap"><div class="sec-head"><span class="kick">Inside the dashboard</span><h2>See what you get after you log in</h2><p>Real screens from the dashboard: question bank, DPP builder, past papers, handouts and the online test window.</p></div>{showcase}</div></section>
<section class="sec sec-alt" id="features"><div class="swrap"><div class="sec-head"><span class="kick">Everything in one place</span><h2>Everything you need to practise maths</h2><p>Practise, test yourself and track your progress without juggling PDFs, apps and notebooks.</p></div>
<div class="grid3">{feat_html}</div></div></section>
<section class="sec sec-alt" id="chapters"><div class="swrap"><div class="sec-head"><span class="kick">Syllabus</span><h2>Every maths chapter, covered</h2><p>{len(CH)} chapters and {D["tot_sub"]} subtopics, with the number of JEE Main and JEE Advanced questions asked from each. Open a chapter to see its subtopics.</p></div>
<h3 class="chc-h">Class 11 <small>{sum(1 for c in CH if cls(c) == "11")} chapters</small></h3><div class="chc-grid">{c11}</div>
<h3 class="chc-h">Class 12 <small>{sum(1 for c in CH if cls(c) == "12")} chapters</small></h3><div class="chc-grid">{c12}</div>
<h3 class="chc-h">Out of syllabus <small>no longer in the current JEE syllabus, but still in the question bank</small></h3><div class="chc-grid">{oos}</div>
<p class="chp-note"><a class="sb sb-line" href="maths">See all chapters with question counts</a></p></div></section>
<section class="sec" id="exams"><div class="swrap"><div class="sec-head"><span class="kick">Exams</span><h2>Built for the exams you are preparing for</h2><p>{sum(STATS[e[0]]["questions"] for e in CH_EXAMS):,} previous-year maths questions, paper by paper. Open an exam to see its questions by chapter and year.</p></div><div class="exc-grid">{exam_cards}</div><p class="home-more"><a href="exams/#dates">All exam dates and countdowns</a> &middot; <a href="/maths-pyps">Previous year papers with answer key (PDF)</a> &middot; <a href="/maths-pyqs">Chapterwise previous year questions</a> &middot; <a href="resources/important-exams/">Important exams after Class 12</a> &middot; <a href="exams/cuet-ug">CUET-UG guide</a></p></div></section>
<section class="sec sec-alt" id="teachers"><div class="swrap split"><div><span class="kick">For teachers</span><h2>Set a test in minutes. See every result.</h2><p>Build an online test from the question bank, share one link with your class and get a ranked report the moment students finish.</p>
<ul class="ticks">{tick(['Create tests from DPPs, PYQs or your own selection', 'One link for the whole class, with an exam window', 'Ranks, averages and question-wise analysis', 'Students register themselves and choose your school'])}</ul>
<a class="sb sb-pri when-out" data-login href="#login" rel="nofollow">Login as a teacher</a><a class="sb sb-pri when-in" href="dashboard">Go to my dashboard</a></div>
<div class="report" aria-hidden="true"><p class="report-h">Class result · Mock Test 3</p><small>Top scorers · example</small>{rep}</div></div></section>
<section class="sec sec-promo"><div class="swrap"><div class="sec-head"><span class="kick">Downloads</span><h2>Free PDFs of every past paper</h2><p>Each paper on one page with its answer key. Chapterwise, topicwise and yearwise PDFs are in your dashboard.</p></div>{promo_band('')}</div></section>
<section class="sec" id="plans"><div class="swrap"><div class="sec-head"><span class="kick">Plans</span><h2>Start free. Upgrade when you are ready.</h2><p>Premium is a one-year membership. Avanti students and teachers get it free.</p></div>{plans}</div></section>
<section class="sec sec-alt" id="faq"><div class="swrap"><div class="sec-head"><span class="kick">FAQ</span><h2>Frequently asked questions</h2></div><div class="faq">{faq_html}</div></div></section>
<section class="cta"><h2>Ready to practise smarter?</h2><p>Create your free account and start with any chapter today.</p><a class="sb sb-gold sb-lg when-out" data-login href="#login" rel="nofollow">Login or register</a><a class="sb sb-gold sb-lg when-in" href="dashboard">Continue to the dashboard</a></section>
</main>
{footer(0, share=True)}"""

# ---------- public number pages: question counts, chapter-wise count, chapter weightage ----------
ALL = STATS['_all']
PYQ_N, NP_N = ALL['pyq_questions'], ALL['nonpyq_questions']
GROUP_ORDER = [('JEE Main', 'h-main'), ('JEE Advanced', 'h-adv'), ('AIEEE', 'h-old'), ('IIT', 'h-old'), ('KCET', 'h-kcet'), ('IAT', 'h-iat'), ('NDA', 'h-nda'), ('CUET', 'h-main'), ('CBSE', 'h-kcet')] + ([('ISC', 'h-nda')] if 'ISC' in STATS else [])
EXAM_BY_KEY = {e[0]: e for e in CH_EXAMS}

def num(n): return f'{int(n):,}'

def upgrade_block():
    return ('<section class="upg"><div><h2>Want to know more, in depth?</h2><p>Get a one-year Premium membership: practice questions, DPPs, all handouts, PDFs with worked solutions and all-India ranks, on top of the free previous year questions and past papers. '
            'Students pay &#8377;299 a year and teachers &#8377;599 a year. Avanti students and teachers get Premium free.</p></div>'
            '<div class="upg-go"><a class="upg-btn when-in" href="../dashboard#/membership">Purchase Premium</a><a class="upg-btn when-out" data-login href="#login" rel="nofollow">Purchase Premium</a>'
            '<small>Login or register first, then choose Premium in your profile menu.</small></div></section>')

def stat_shell(slug_, title, h1, desc, lead, inner, crumb):
    crumbs = f'<a href="../">Home</a> &rsaquo; <span aria-current="page">{E(crumb)}</span>'
    body = band(crumbs, E(h1)) + '\n' + grid(f'<p class="pg-lead">{E(lead)}</p>' + inner + upgrade_block() + cta(1, '', cur=slug_ + '/'), 1)
    ld = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'}, {'@type': 'ListItem', 'position': 2, 'name': h1, 'item': f'{SITE}/{slug_}/'}]}]
    return page(title, desc, f'{SITE}/{slug_}/', body, 1, ld)

def counts_part():
    def tile(cls_, lbl, n, href=None):
        l = f'<a class="stretch" href="{href}">{E(lbl)}</a>' if href else E(lbl)
        return f'<div class="{cls_}"><div class="lbl">{l}</div><div class="num">{num(n)}</div></div>'
    rows = f'<div class="qc-row h-all">{tile("qc-tile all", "All questions", PYQ_N + NP_N)}{tile("qc-tile", "PYQs", PYQ_N)}{tile("qc-tile", "Non-PYQ", NP_N)}</div>'
    for k, hue in GROUP_ORDER:
        s = STATS[k]; e = EXAM_BY_KEY[k]
        yrs = ''.join(tile('qc-y', y, n) for y, n in sorted(s['by_year'].items(), key=lambda kv: -int(kv[0])))
        rows += f'<div class="qc-row {hue}">{tile("qc-tile", e[1], s["questions"], "/" + pyqs_url(e))}{yrs}</div>'
    oos = ALL['oos_by_exam']
    rows += f'<div class="qc-row h-oos">{tile("qc-tile", "Out of syllabus", sum(oos.values()))}' + ''.join(tile('qc-y', 'Advanced' if k == 'JEE Advanced' else k, n) for k, n in sorted(oos.items(), key=lambda kv: -kv[1])) + '</div>'
    rows += f'<div class="qc-row h-np">{tile("qc-tile", "Non-PYQ", NP_N)}' + ''.join(tile('qc-y', k, n) for k, n in sorted(ALL['by_source'].items(), key=lambda kv: -kv[1])) + '</div>'
    return (f'<h2 id="question-counts">Questions of every exam, year by year</h2><p>{num(PYQ_N + NP_N)} maths questions in all: {num(PYQ_N)} previous-year questions (PYQs) of {len(CH_EXAMS)} exams and {num(NP_N)} practice questions from books and sheets.</p>'
            f'<div class="qc">{rows}</div><p class="pg-fine">These are counts only; the questions and solutions are inside the dashboard after you sign in.</p>')

def chapter_counts_part():
    cols = [('JEE Main', lambda c: c['exams'].get('JEE Main', 0) + c['exams'].get('AIEEE', 0), 'All JEE Main questions, including AIEEE (the exam before 2013)'),
            ('JEE Adv', lambda c: c['exams'].get('JEE Advanced', 0) + c['exams'].get('IIT', 0), 'All JEE Advanced questions, including IIT-JEE (the exam before 2013)'),
            ('CUET-UG', lambda c: c['exams'].get('CUET-UG', 0), 'CUET-UG Mathematics, a separate exam'),
            ('CBSE', lambda c: c['exams'].get('CBSE', 0), 'CBSE Class 12 board papers'),
            ('ISC', lambda c: c['exams'].get('ISC', 0), 'ISC Class 12 board papers'),
            ('KCET', lambda c: c['exams'].get('KCET', 0), 'KCET (Karnataka CET), a separate exam'),
            ('IAT', lambda c: c['exams'].get('IAT', 0), 'IAT (IISER Aptitude Test), maths section, a separate exam'),
            ('NDA', lambda c: c['exams'].get('NDA', 0), 'NDA (National Defence Academy), mathematics paper, a separate exam'),
            ('Practice', lambda c: sum(c['src'].values()), 'Practice questions from books and sheets')]
    head = '<th scope="col">Code</th><th scope="col">Chapter</th>' + ''.join(f'<th scope="col" class="num" title="{E(t)}">{E(n)}</th>' for n, _, t in cols) + '<th scope="col" class="num">Total</th><th scope="col" class="num" title="Previous-year questions that the source lists as out of the current syllabus">Out of syllabus</th>'
    tot = [0] * (len(cols) + 2); body = ''
    order = [c['code'] for c in CH] + [code for code, _ in OOS] + [code for code, _, _ in APPLIED]
    for code in order:
        c = ALL['chapter_table'].get(code)
        if not c: continue
        vals = [f(c) for _, f, _ in cols]; total = sum(vals); vals += [total, c['oos']]
        for i, v in enumerate(vals): tot[i] += v
        nm = E(CH_NAME[code]); label = f'<a href="../maths/{CH_SLUG[code]}/">{nm}</a>' if code in CH_SLUG else f'{nm} <span class="lv">{"Applied Maths" if code in dict((x, y) for x, y, _ in APPLIED) else "out of JEE syllabus"}</span>'
        body += f'<tr><td class="nw">{code}</td><td>{label}</td>' + ''.join(f'<td class="num">{num(v) if v else "&middot;"}</td>' for v in vals) + '</tr>'
    body += '<tr class="tot-row"><td></td><th scope="row">All chapters</th>' + ''.join(f'<td class="num">{num(v)}</td>' for v in tot) + '</tr>'
    assert tot[-2] == PYQ_N + NP_N, ('chapter table total', tot[-2], PYQ_N + NP_N)
    return ('<h2 id="chapter-count">Questions in every chapter, exam by exam</h2><p>How many questions each maths chapter has: previous-year questions by exam, plus practice questions. JEE Main includes AIEEE and JEE Adv includes IIT-JEE, the exams before 2013.</p>'
            f'<div class="pg-table cw"><table class="wide"><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>'
            '<p class="pg-fine">Total is previous-year plus practice questions. Out of syllabus counts the previous-year questions that are no longer in the current syllabus (they are also counted in the exam columns).</p>')

def weightage_page():
    W = ALL['wchart']; rows = []
    for code in [c['code'] for c in CH] + [code for code, _ in OOS]:
        w = W.get(code)
        if not w: continue
        rows.append((code, w))
    def n_of(w): return sum(w['main'].values()) + sum(w['adv'].values())
    rows.sort(key=lambda r: -n_of(r[1]))
    total = sum(n_of(w) for _, w in rows); top = max(n_of(rows[0][1]), 1); third = -(-len(rows) // 3)
    items = ''
    for i, (code, w) in enumerate(rows, 1):
        n = n_of(w); band_ = 'hi' if i <= third else ('mid' if i <= 2 * third else 'lo')
        cl = f'Class {"11" if code.startswith("11") else "12"}'
        nm = E(CH_NAME[code]); link = f'<a href="../maths/{CH_SLUG[code]}/">{nm}</a>' if code in CH_SLUG else nm
        dm, da = E(json.dumps(w['main'], separators=(',', ':'))), E(json.dumps(w['adv'], separators=(',', ':')))
        items += (f'<li class="wc-row" data-code="{code}" data-syl="{(order_idx := ([c["code"] for c in CH] + [x for x, _ in OOS]).index(code))}" data-main="{dm}" data-adv="{da}"><span class="wc-rk">#{i}</span>'
                  f'<span class="wc-lbl">{link}<small>{code} &middot; {cl}</small></span><span class="wc-track"><i class="wc-seg {band_} w{round(n / top * 100)}"></i></span>'
                  f'<span class="wc-val"><b>{n}</b><span>{n / total * 100:.1f}% of all</span></span></li>')
    top5 = sum(n_of(w) for _, w in rows[:5])
    btn = lambda g, v, t, on=False: f'<button type="button" class="wc-chip" data-g="{g}" data-v="{v}" aria-pressed="{"true" if on else "false"}">{t}</button>'
    ctl = ('<div class="wc-ctl"><div><span>Exam</span>' + btn('exam', 'all', 'All', True) + btn('exam', 'main', 'JEE Main') + btn('exam', 'adv', 'JEE Advanced') + '</div>'
           '<div><span>Period</span>' + btn('yrs', 'all', 'All years', True) + btn('yrs', '2013', 'Since 2013') + btn('yrs', '10', 'Last 10 years') + btn('yrs', '5', 'Last 5 years') + '</div>'
           '<div><span>Sort by</span>' + btn('sort', 'count', 'Most asked', True) + btn('sort', 'syl', 'Syllabus order') + '</div></div>')
    cards = (f'<div class="wc-cards"><div><b data-wc-total>{num(total)}</b><span>previous-year questions counted</span></div>'
             f'<div><b data-wc-top>{E(CH_NAME[rows[0][0]])}</b><span data-wc-topn>most asked chapter ({n_of(rows[0][1])} questions)</span></div>'
             f'<div><b data-wc-top5>{round(top5 / total * 100)}%</b><span>of all questions come from the top 5 chapters</span></div></div>')
    inner = (f'<h2 id="weightage">Chapter weightage, most asked first</h2><p class="wc-note" data-wc-note>Showing JEE Main and JEE Advanced questions from all years. A longer bar means more questions came from that chapter. Chapters whose old papers are still being added may show fewer questions.</p>'
             f'{ctl}{cards}<ol class="wc-list" data-wc-list>{items}</ol>'
             '<div class="wc-leg"><span class="k hi">Most asked (top third)</span><span class="k mid">Often asked</span><span class="k lo">Asked less</span></div>'
             + priority_parts() + chapter_counts_part() + counts_part()); inner = (fold_h2(inner) + f'<script src="../weightage.js?v={VER}" defer></script>')
    return stat_shell('chapter-weightage', 'JEE Maths Chapter Wise Weightage (Main & Advanced) | अंक-IT', 'JEE Maths Chapter Wise Weightage',
        'JEE maths weightage by chapter: the most asked chapters and topics of JEE Main and JEE Advanced, with question counts for every exam and year.',
        f'Which maths chapters and topics matter most, from {num(PYQ_N)} previous-year questions. Choose the exam and the period.', inner, 'Chapter weightage')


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
    dirs = list(dict.fromkeys(x['dir'] for x in PAPERS)); order = ['jee-main', 'jee-advanced', 'cuet-ug', 'cbse', 'isc', 'nda', 'kcet', 'iat', 'aieee', 'iit-jee', 'iit-jam']; dirs.sort(key=lambda d: order.index(d) if d in order else 99)
    tot = len(PAPERS); by = {rslug(e): e for e in ALL_EXAMS + [JAM]}
    title = pick_title('Maths Question Papers with Answer Key (PDF), All Exams', 'Maths Question Papers with Answer Key')
    desc = compose(f'{tot} maths question papers with answer keys and toughness: JEE Main, JEE Advanced, CUET-UG, CBSE Class 12, NDA, KCET, IAT and more.', 'Free to read and to save as a PDF.')
    def card(d):
        ps = [x for x in PAPERS if x['dir'] == d]; q = sum(x['q'] for x in ps); e = by[d]; av = sum(tough_score({**x, 'n': x['q']}) for x in ps) / len(ps)
        return (f'<tr><td class="exn">{exlogo(e, "/", 38)}<a href="/exams/{d}/maths-pyps"><b>{E(e[1])}</b></a></td><td class="num">{len(ps)}</td><td class="nw">{papers_span(ps)}</td><td class="num">{q:,}</td>' + ''.join(f'<td class="num lc l{k[1]}">{round(100 * sum(x[k] for x in ps) / q)}%</td>' for k in LV) + f'<td class="num"><b>{av:.2f}</b>/3</td></tr>')
    main = f"""<p class="pg-lead">{tot} past maths papers of {len(dirs)} exams. Choose an exam to see each of its papers with its levels and toughness; open a paper to read it with its answer key.</p>
{tbl(['Exam', 'Papers', 'Years', 'Questions', LVH, 'Toughness'], ''.join(card(d) for d in dirs), '', (1, 3, 5))}
<p class="pg-fine">L1 easy, L2 medium, L3 hard: the share of the questions of each level. Toughness is the average level of a paper's questions, from 1 (all easy) to 3 (all hard).</p>
<h2>What is free and what needs an account</h2>
<ul><li><b>Free, without a login:</b> reading a paper, sharing its link, saving it as a PDF with the answer key, and the solution of each single question.</li>
<li><b>Free, with an account:</b> attempting any paper as a timed test with your score, rank and report. The newest paper of each exam can be <a href="/free-paper">attempted without an account</a>.</li>
<li><b>Premium:</b> PDFs with full solutions, practice questions, DPPs and handouts.</li></ul>
{related('/', ('free-paper', 'Take the latest paper of every exam, free'), ('maths-pyqs', 'Maths chapterwise previous year questions (PYQs)'), ('marking-scheme', 'Marking scheme of each exam'), ('exams', 'All exams we cover'))}"""
    body = band('<a href="/">Home</a> &rsaquo; <span aria-current="page">Maths PYPs</span>', 'Maths Previous Year Papers (PYPs)') + '\n' + grid(main, 1, None)
    ld = [crumb_ld(('Home', '/'), ('Maths PYPs', '/maths-pyps')), {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': title, 'url': f'{SITE}/maths-pyps', 'description': desc, 'inLanguage': LANG}]
    return page(title, desc, f'{SITE}/maths-pyps', body, 1, ld, wide=True)

def sitemap():
    one = lambda p, w: (f'{SITE}/{p}', w); EX = [e for e in ALL_EXAMS if e not in CH_EXAMS] + CH_EXAMS
    urls = [(SITE + '/', '1.0'), one('exams', '0.9'), one('maths', '0.9'), one('maths-pyqs', '0.9'), one('maths-pyps', '0.9'), one('syllabus', '0.8'), one('marking-scheme', '0.8'), one('chapter-weightage', '0.9'), one('free-paper', '0.8'), one('games', '0.8'), one('resources/important-exams', '0.8')]
    urls += [one(f'games/{g["slug"]}', '0.8') for g in GAMES] + [one(f'free-paper/{f["slug"]}', '0.8') for f in FREE] + [(url(c), '0.8') for c in CH]
    for e in EX + [JAM]:   # the five pages of each exam (its maths-pyps page stands in the sitemap of its papers), then its chapters
        if e in ALL_EXAMS: urls.append((exam_url(e), '0.9'))
        if e in CH_EXAMS: urls += [one(ana_url(e), '0.8'), one(pyqs_url(e), '0.8')]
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
    def go(old, to, name, alt=None): write(old + '.html', redirect_page(to, 1, name, alt))
    go('math-pyqs', 'maths-pyqs', 'Maths PYQs'); go('math-pyps', 'maths-pyps', 'Maths PYPs'); go('jee-maths', 'maths', 'Maths Analysis'); go(OLD_ANA, 'maths', 'Maths Analysis')
    for c in CH: go(f'math-pyqs/{slug(c)}', pyqs_url(EXAMS[0], c['code']), f'{short(c)} PYQs', f'{CH_SHORT.get(c["code"], short(c))} PYQs')   # one page per chapter for all exams, only in v1277
    go('question-papers', 'maths-pyps', 'Maths PYPs'); go('resources/paper-wise-analysis', 'maths-pyps', 'Maths PYPs')
    for old, sec, name in (('syllabus-priority', 'priority', 'Syllabus Priority'), ('question-counts', 'question-counts', 'Question Counts'), ('chapter-wise-count', 'chapter-count', 'Chapter-wise Count')): go(old, f'chapter-weightage#{sec}', name)   # sections of /chapter-weightage since v1223
    go('exams/important-exams', 'resources/important-exams', 'Important Exams After Class 12'); go('exams/safe-scores', 'exams', 'Exams We Cover')
    for e in ALL_EXAMS + [JAM]:
        x, X, n = rslug(e), xdir(e), e[1]; home = X if e in ALL_EXAMS else papers_url(e)
        go(x, home, f'{n}: Basic Info' if e in ALL_EXAMS else f'{n}: Maths PYPs')   # /jee-main: the folder of its whole papers
        if papers_of(e[0]): go(f'{x}/maths-question-papers', papers_url(e), f'{n}: Maths PYPs')
        if papers_of(e[0]): go(f'{X}/math-pyps', papers_url(e), f'{n}: Maths PYPs')   # "maths" everywhere since v1279
        if e in CH_EXAMS: go(f'{X}/math-pyqs', pyqs_url(e), f'{n}: Maths PYQs')
        if e[2] in SYL_OF: go(f'syllabus/{x}', f'{X}/syllabus', f'{n}: Maths Syllabus')
        go(f'marking-scheme/{x}', f'{X}/marking-scheme', f'{n}: Maths Marking Scheme')
        if home != X: go(X, home, f'{n}: Maths PYPs')
        if e[2] != x: go(f'exams/{e[2]}', home, f'{n}: Basic Info')
        if e[2] in GUIDES: go(f'exams/{e[2]}/about', home, f'{n}: Basic Info')
        if e not in CH_EXAMS: continue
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
    write('chapter-weightage/index.html', weightage_page())
    write('404.html', not_found_page())
    write('exams/index.html', exams_hub())
    write('resources/important-exams/index.html', important_page())
    write('syllabus.html', syllabus_hub()); write('marking-scheme.html', marking_hub())
    # one exam = /exams/<exam> (Basic Info) and its subparts (owner's order, 28 Dec 2026, v1276)
    for e in ALL_EXAMS + [JAM]:
        x = xdir(e)
        if e in ALL_EXAMS: write(f'{x}/index.html', exam_page(e))
        if e[2] in SYL_OF: write(f'{x}/syllabus.html', syllabus_page(e))
        write(f'{x}/marking-scheme.html', marking_page(e))
        if e in CH_EXAMS:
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
    write('sitemap.xml', sitemap())
    write('robots.txt', f'User-agent: *\nAllow: /\nDisallow: /qb/\nDisallow: /bank/\nDisallow: /qbank\n\nSitemap: {SITE}/sitemap.xml\nSitemap: {SITE}/sitemap-q.xml\n')
    write('index.html', page('JEE Maths PYQs with Solutions, Mock Tests & DPPs | अंक-IT', 'Free maths practice for Class 11 and 12: question bank with solutions, PYQs, DPPs, handouts and online tests for JEE, KCET, NDA and IAT.', SITE + '/', home_block(), 0,
        jsonld=[{"@context": "https://schema.org", "@graph": [{"@type": "WebSite", "@id": SITE + "/#site", "url": SITE + "/", "name": "अंक-IT Mathematics Dashboard", "inLanguage": LANG},
        {"@type": "FAQPage", "@id": SITE + "/#faq", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ans}} for q, ans in FAQ]},
        {"@type": "EducationalOrganization", "@id": SITE + "/#org", "name": "अंक-IT Mathematics", "url": SITE + "/", "logo": SITE + "/img/icon/icon-180.png", "description": "Maths question bank, previous-year papers, DPPs, handouts and online tests for Class 11 and 12.", "email": CONTACT_EMAIL, "telephone": PHONE, "sameAs": SAME_AS}]}], raw=True))
    stamp_sitemaps()
    if ERRORS: raise SystemExit('build_seo: fix these titles / descriptions (they are never cut automatically):\n  ' + '\n  '.join(dict.fromkeys(ERRORS)))
    print('built', len(CH), 'chapter pages +', len(EXAMS), 'exam pages + hubs + about/contact/privacy/terms + sitemap + robots + home page')

if __name__ == '__main__':
    main()
