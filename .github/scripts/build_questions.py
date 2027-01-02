#!/usr/bin/env python3
"""Single-question public pages: /q/<question id>/ (PILOT).

One page = one question (text, options, answer, solution) for a visitor who arrives from a search engine. A page never links to
another question and never lists questions; "practice more" / "next" lead to the Login pop-up or the signed-in dashboard.

    python3 .github/scripts/build_questions.py <work folder> <question id> [<question id> ...]

<work folder> holds the private files exactly as they are in the bucket (pyq/<chapter>.json, sol/<chapter>.json, np/..., sol-np/...);
it is never committed. Only the generated q/<slug>/index.html (+ the figure) and sitemap-q.xml are.
The address is q/<first words>-<last words>-<6 letters of the id's hash>/ (owner's choice); NOINDEX=1 makes a page noindex."""
import collections, base64, functools, hashlib, io, json, os, re, subprocess, sys, html
sys.path.insert(0, os.path.dirname(__file__))
import build_seo as B

E = html.escape
INDEX = os.environ.get('NOINDEX') != '1'
CHAPTERS = {c['code']: c for c in B.CH} if 'code' in B.CH[0] else None


# Chapters that left the JEE syllabus have no /maths page. Their past-paper questions have /q/ pages too (v1277: the exam pages show EVERY question of the exam); such a page belongs to
# the exam's own page of the chapter (/exams/<exam>/maths-pyqs?chapter=<chapter>).
OOS = ('12M25', '12M26', '12M27', '12M28')


# Linear Programming (12M25) has no /maths page (it left the JEE syllabus). In the board exams and CUET-UG, KCET, NDA, IAT it is a chapter of its own (owner, 26 Dec 2026):
# such a question says "Linear Programming" and links to that exam's page of the chapter (/exams/<exam>/maths-pyqs?chapter=linear-programming-problem).
LPP_EXAMS = {'JEE Main': 'jee-main', 'JEE Advanced': 'jee-advanced', 'IIT': 'iit-jee', 'AIEEE': 'aieee', 'CUET-UG': 'cuet', 'CBSE': 'cbse', 'ISC': 'isc', 'KCET': 'kcet', 'IAT': 'iat', 'NDA': 'nda', **B.PGS.EXAMS}
# CUET-UG also asks Linear Programming and the four Applied Mathematics chapters, which have no /maths page: their CUET-UG questions get pages too (owner's order for CUET-UG SEO,
# 26 Dec 2026), shown under the CUET-UG page of that chapter (/exams/cuet-ug/maths-pyqs?chapter=<chapter>)
CUET_ONLY = ['12M25'] + [c for c, _, _ in B.APPLIED]


def own_book(r):
    """(chapter, address of its page, topic) as the question's own exam has it: CBSE, KCET, IAT, NDA, CUET-UG = the NCERT books, ISC = its own book (owner, 27 Dec 2026; board_syllabus.py).
    The address of the /q/ page and the "similar questions" still go by the stored chapter and topic."""
    cc, tp = B.SY.shown(r)
    if cc in B.SY_CH: return {'code': cc, 'no': B.SY_CH[cc]['no'], 'name': B.SY_CH[cc]['name']}, f"exams/{B.SLUG_OF.get(LPP_EXAMS[r['exam']], LPP_EXAMS[r['exam']])}/maths-pyqs?chapter={B.ANY_SLUG[cc]}", tp
    return None


def chapter_of(code):
    if code in B.PGS.CH: return B.PGS.CH[code]
    if code in CUET_ONLY and code != '12M25': return {'code': code, 'no': re.sub(r'^\d+M', '', code), 'name': B.CH_NAME[code]}
    if code in OOS: return {'code': code, 'no': code[3:], 'name': B.CH_NAME[code]}
    no = int(re.sub(r'^\d+M', '', code))
    c = next((c for c in B.CH if int(c['no']) == no), None)
    if c is None: raise SystemExit(f'Chapter {code} is not in syllabus.json (out of the syllabus?): no /q/ page is made for it.')
    return c


@functools.lru_cache(maxsize=None)
def _json(path):
    return json.load(open(path, encoding='utf-8'))


_AT = {}   # work folder -> {question id: (record, solution file)}; so a page does not search the whole bank
def load(work, qid):
    if work not in _AT:
        at = _AT[work] = {}
        for q_dir, s_dir in (('pyq', 'sol'), ('np', 'sol-np')):
            d = os.path.join(work, q_dir)
            for fn in sorted(os.listdir(d)) if os.path.isdir(d) else []:
                for r in _json(os.path.join(d, fn)): at.setdefault(r['id'], (r, os.path.join(work, s_dir, fn)))
    if qid not in _AT[work]: raise SystemExit(f'question {qid} not found in {work}')
    r, sp = _AT[work][qid]
    return r, (_json(sp).get(qid, '') if os.path.exists(sp) else '')



def words_of(text):
    """Plain prose words of a question (maths left out), lower-case ASCII."""
    t = re.sub(r'\\\(.*?\\\)|\\\[.*?\\\]|\{\{.*?\}\}', ' ', text, flags=re.S)
    return re.findall(r"[a-z]{2,}", t.lower())


FORMAT_CMDS = r'left|right|big|Big|bigg|Bigg|bigl|bigr|Bigl|Bigr|biggl|biggr|frac|dfrac|tfrac|cfrac|text|textbf|mathrm|mathbf|mathbb|mathcal|operatorname|displaystyle|limits|overrightarrow|overline|underline|vec|hat|widehat|bar|tilde|dot|ddot|quad|qquad|cdot|cdots|ldots|dots|times|div|lbrack|rbrack|lbrace|rbrace|langle|rangle|prime|circ|mid|vert|lvert|rvert|in|leq|geq|le|ge|neq|ne|to|rightarrow|Rightarrow|leftarrow|Leftarrow|leftrightarrow|Leftrightarrow|Longrightarrow|implies|iff|pm|mp|approx|equiv|sim|subset|subseteq|cup|cap|forall|exists|infty|partial|nabla|underset|overset|stackrel|substack|hline|boxed|phantom'

def math_words(text):
    """The question as it reads, formulas included (owner's order, 30 Nov 2026): brackets, symbols and formatting commands are dropped, the letters,
    numbers and words stay ("If f(x) = x e^{x(1-x)}, then f(x) is" -> if f x x e x 1 x then f x is). Function names such as sin, log, lim stay."""
    t = re.sub(r'\{\{.*?\}\}', ' ', str(text))
    t = re.sub(r'\\(begin|end)\{[^}]*\}', ' ', t)
    t = re.sub(r'\\(?:' + FORMAT_CMDS + r')(?![A-Za-z])', ' ', t)
    t = re.sub(r'\\([A-Za-z]+)', r' \1 ', t)   # what is left: sin, cos, log, lim, alpha, theta, omega ...
    return re.findall(r'[a-z]+|\d+', t.lower())


LPP_LEAD = re.compile(r'^\s*Solve the following linear programming problem(?:\s*\(LPP\))? graphically\s*[:.,]?\s*', re.I)


def lead(q):
    """The question without "Solve the following linear programming problem graphically:", so title, heading, description and address start with the real
    problem ("Minimize Z=13x-15y subject to the constraints ..."): owner's order, 26 Dec 2026, v1230."""
    q = str(q); m = LPP_LEAD.match(q)
    return re.sub(r'\\\)[ \t]*\n\s*\\\(', r'\\), \\(', re.sub(r'(\\\))\s*\n\s*Subject', r'\1 subject', q[m.end():])) if m else q   # constraints on lines of their own: commas between them


def make_slug(qid, r):
    """first ~9 and last ~5 prose words of the question (maths left out) + 6 letters of the id's hash; at most ~90 characters.
    A question that is mostly formula (fewer than 6 plain words) is named by its whole text with the letters and numbers of its formulas
    (math_words), never by its topic name: "/q/if-f-x-x-e-x-1-x-then-f-x-is-2ffcea", not "/q/monotonicity-if-then-is-2ffcea"."""
    if LPP_LEAD.match(str(r['question'])):   # a graphical LPP: "minimize-z-13x-15y-subject-to-the-constraints-x-y-7-..."
        q = re.sub(r'\\\(\s*(?:[xy]\s*,?\s*)+\\geq?\s*0(?:\s*,\s*y\s*\\geq?\s*0)?\s*\\\)', ' ', lead(r['question']))   # x >= 0, y >= 0 says nothing in an address
        t = ' '.join(re.sub(r'(\d) (?=[xy]\b)', r'\1', ' '.join(math_words(p))) for p in re.split(r'(\\\(.*?\\\))', q)); t = re.sub(r'\s+', ' ', t).strip()
        s = t.replace(' ', '-'); s = s if len(s) <= 82 else s[:83].rsplit('-', 1)[0]
        return s + '-' + hashlib.sha1(qid.encode()).hexdigest()[:6]
    w = words_of(r['question'])
    if len(w) < 6:
        m = math_words(re.sub(r'^Para:\s*', '', r['question']))
        w = m if len(m) >= 3 else words_of(r.get('topic') or '') + w
    head, tail = (w[:9], w[-5:]) if len(w) > 14 else (w, [])
    while len('-'.join(head + tail)) > 82 and len(head) + len(tail) > 4:
        if len(head) > len(tail) + 3: head = head[:-1]
        elif tail: tail = tail[1:]
        else: head = head[:-1]
    s = '-'.join(head + tail)
    return (s + '-' if s else '') + hashlib.sha1(qid.encode()).hexdigest()[:6]


def figure_of(work, key):
    for fn in ('figures.json', 'figures-np.json'):
        p = os.path.join(work, 'qb', 'data', fn)
        if os.path.exists(p):
            d = _json(p)   # cached: figures.json is about 25 MB and was read again for every page
            if key in d and d[key].get('svg'): return d[key]['svg']
    return None


def figure_img(svg, alt):
    """<img> of a figure. The picture is saved ONCE as a shared file q/f/<hash> (identical pictures share it); '' when it cannot be shown."""
    m = re.search(r'(?:href|src)="data:image/(png|jpeg|webp);base64,([^"]+)"', svg); dm = re.search(r'<svg[^>]*?width="(\d+)"[^>]*?height="(\d+)"', svg)
    os.makedirs('q/f', exist_ok=True); wh = f' width="{dm.group(1)}" height="{dm.group(2)}"' if dm else ''
    if m:
        data = base64.b64decode(m.group(2)); ext = {'jpeg': 'jpg'}.get(m.group(1), m.group(1)); size = None
        try:
            from PIL import Image
            im = Image.open(io.BytesIO(data)); size = im.size
            if ext == 'png':   # figures are stored as lossless WebP (owner's rule), also the old PNG ones
                b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, method=6); data, ext = b.getvalue(), 'webp'
        except Exception: pass
        if not dm and size:   # always give the size, so the page does not jump while the picture loads (shown at most 300 px wide)
            w = min(size[0], 300); wh = f' width="{w}" height="{round(size[1] * w / size[0])}"'
    elif svg.lstrip().startswith('<svg') and 'xmlns=' in svg and not re.search(r'<script|<foreignObject|\son\w+=|href=', svg, re.I): data, ext = svg.strip().encode('utf-8'), 'svg'   # a drawn (vector) figure
    else: return ''
    fn = hashlib.sha1(data).hexdigest()[:12] + '.' + ext
    if not os.path.exists('q/f/' + fn): open('q/f/' + fn, 'wb').write(data)
    return f'<img class="qp-fig" src="/q/f/{fn}"{wh} alt="{alt}" loading="lazy">'


def raw_html(strings):
    """LEAN pages: the formulas stay as \\( \\) / \\[ \\] text (escaped) and q.js draws them with the site's own KaTeX in the browser; a page is a few KB, not 50 KB of pre-drawn maths."""
    out = []
    for t in strings:
        t = re.sub(r'\\\(.*?\\\)|\\\[.*?\\\]', lambda m: re.sub(r'\s*\n\s*', ' ', m.group(0)), str(t or ''), flags=re.S)   # a formula stored over several lines stays one formula (a <br> inside it would break it)
        t = html.escape(re.sub(r'^\s*Para(graph)?:\s*', '', str(t or '')), quote=False)   # the bank's internal "Para:" marker is never shown (owner: no PARA word outside the box)
        t = re.sub(r'[ \t]*\n[ \t]*((?:\([ivx]{1,4}\)\s*)?\([a-z]\))\s*\[OR\][ \t]*', r'\nOR\n\1 ', t)   # a case-study choice: "OR" on its own line (mathfit.js sets it bold in the middle)
        t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
        t = re.sub(r'\{\{graph:([a-z0-9-]+)\}\}', r'<img class="opt-fig" src="/img/opt/\1.svg" width="230" height="170" alt="Graph">', t)   # a small graph inside an option
        out.append(t.replace('\n', '<br>'))
    return out


def katex(strings):
    if os.environ.get('PRERENDER') != '1': return raw_html(strings)
    p = subprocess.run(['node', os.path.join(os.path.dirname(__file__), 'katex_render.js')], input=json.dumps(strings), capture_output=True, text=True, check=True)
    return json.loads(p.stdout)


def plain(t):
    t = re.sub(r'\\\(|\\\)|\\\[|\\\]', '', t)
    t = re.sub(r'\\(left|right|mathbb|mathrm|text|operatorname)\b', '', t)
    t = re.sub(r'\\([a-zA-Z]+)', r'\1', t)
    return re.sub(r'\s+', ' ', re.sub(r'[{}^_]', '', t)).strip()


GREEK = dict(zip('alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi rho sigma tau upsilon phi varphi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Phi Psi Omega'.split(),
                 'α β γ δ ε ε ζ η θ θ ι κ λ μ ν ξ π ρ σ τ υ φ φ χ ψ ω Γ Δ Θ Λ Ξ Π Σ Φ Ψ Ω'.split()))
SYM = {'int': '∫', 'iint': '∬', 'oint': '∮', 'sum': 'Σ', 'prod': '∏', 'infty': '∞', 'times': '×', 'cdot': '·', 'div': '÷', 'pm': '±', 'mp': '∓', 'le': '≤', 'leq': '≤', 'leqslant': '≤', 'ge': '≥', 'geq': '≥', 'geqslant': '≥', 'ne': '≠', 'neq': '≠', 'in': '∈',
       'notin': '∉', 'to': '→', 'rightarrow': '→', 'Rightarrow': '⇒', 'implies': '⇒', 'Leftrightarrow': '⇔', 'iff': '⇔', 'cup': '∪', 'cap': '∩', 'subset': '⊂', 'subseteq': '⊆', 'circ': '°', 'angle': '∠', 'triangle': '△', 'perp': '⊥', 'parallel': '∥', 'ldots': '...', 'dots': '...', 'cdots': '...',
       'forall': '∀', 'exists': '∃', 'emptyset': '∅', 'phi': 'φ', 'mid': '|', 'vert': '|', 'lvert': '|', 'rvert': '|', 'approx': '≈', 'equiv': '≡', 'sim': '~', 'wedge': '∧', 'vee': '∨', 'neg': '¬', 'lbrace': '{', 'rbrace': '}', 'langle': '<', 'rangle': '>', 'prime': "'", 'partial': '∂', 'colon': ':', 'land': '∧', 'lor': '∨', 'sim': '~', 'setminus': '\\'}
FUNCS = set('sin cos tan cot sec csc cosec log ln lim max min det adj arg exp sgn gcd arcsin arccos arctan Re Im deg'.split())
SUP = str.maketrans('0123456789+-=()ni', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱ'); SUB = str.maketrans('0123456789+-=()', '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎')
BLACKB = {'R': 'ℝ', 'N': 'ℕ', 'Z': 'ℤ', 'Q': 'ℚ', 'C': 'ℂ'}


def tex_words(t):
    """A formula in one line of plain characters, as a search result can show it: \\frac{x^{2}}{3} -> x²/3, \\sqrt{x+1} -> √(x+1). None when it cannot be written like that (matrices, tables, cases)."""
    if re.search(r'\\begin|\\\\|\\binom|\\overset|\\underset|\\stackrel|&', t): return None
    t = re.sub(r'\\(left|right|[bB]igg?[lrm]?|displaystyle|textstyle|limits|nolimits)(?![A-Za-z])\s*\.?', '', t); t = re.sub(r'\\[,;:! ]|\\q?quad\b|~', ' ', t)
    t = t.replace('\\{', '\x01').replace('\\}', '\x02').replace('\\|', '|').replace('\\%', '%').replace('\\_', '_')
    grp = r'\{((?:[^{}])*)\}'
    par = lambda x: x if re.fullmatch(r"[\w'²³ⁿ√.α-ωΑ-Ω]+|\([^()]*\)", x) else f'({x})'
    def cmd(m): k = m.group(1); return GREEK.get(k) or SYM.get(k) or (' ' + k + ' ' if k in FUNCS else '\x03')
    t = re.sub(r'\\([A-Za-z]+)', lambda m: GREEK.get(m.group(1), m.group(0)), t)
    for _ in range(12):
        o = t
        t = re.sub(r'([\^_])\s*(\d)', lambda m: m.group(2).translate(SUP if m.group(1) == '^' else SUB), t)
        t = re.sub(r'\\(?:text|textbf|mathrm|mathbf|mathit|operatorname|textit|rm|vec|hat|widehat|bar|overline|overrightarrow|boldsymbol|mathcal|underline)\s*' + grp, r'\1', t)
        t = re.sub(r'\\(?:vec|hat|bar|overline)\s*(\w)', r'\1', t); t = re.sub(r'\\mathbb\s*\{?(\w)\}?', lambda m: BLACKB.get(m.group(1), m.group(1)), t)
        t = re.sub(r'\^\{?\s*\\circ\s*\}?', '°', t); t = re.sub(r"\^\{?\s*\\prime\s*\}?", "'", t)
        t = re.sub(r'\\sqrt\s*\[([^\]{}]*)\]\s*' + grp, lambda m: ('∛' if m.group(1) == '3' else f'{m.group(1)}√') + par(m.group(2).strip()), t)
        t = re.sub(r'\\sqrt\s*' + grp, lambda m: '√' + par(m.group(1).strip()), t); t = re.sub(r'\\sqrt\s*(\w)', r'√\1', t)
        t = re.sub(r'\\[dtc]?frac\s*(\w)\s*(\w)', r'\1/\2', t); t = re.sub(r'\\[dtc]?frac\s*' + grp + r'\s*' + grp, lambda m: par(m.group(1).strip()) + '/' + par(m.group(2).strip()), t)
        def script(m):
            b = re.sub(r'\\([A-Za-z]+)', cmd, m.group(2)).strip(); tab = SUP if m.group(1) == '^' else SUB; ok = '0123456789+-=()' + ('ni' if m.group(1) == '^' else '')
            if b and all(c in ok for c in b): return b.translate(tab)
            return (m.group(1) if m.group(1) == '^' or len(b) > 1 else '') + (b if len(b) == 1 else f'({b})')
        t = re.sub(r'([\^_])\s*' + grp, script, t)
        if t == o: break
    t = re.sub(r'([\^_])\s*(\w)', lambda m: m.group(2).translate(SUP if m.group(1) == '^' else SUB) if m.group(2).isdigit() or (m.group(1) == '^' and m.group(2) in 'ni') else ('^' if m.group(1) == '^' else '') + m.group(2), t)
    t = re.sub(r'\\([A-Za-z]+)', cmd, t); t = re.sub(r'[{}]', '', t).replace('\x01', '{').replace('\x02', '}')
    if '\x03' in t or re.search(r'\\[A-Za-z]', t): return None
    t = re.sub(r'\b(' + '|'.join(FUNCS) + r')\s+(?=[⁰¹²³⁴-⁹⁻ⁿ₀-₉_^])', r'\1', t)   # sin²x, log₂(x), not sin ²x
    return re.sub(r'\s+', ' ', t).strip()


def plain_start(q, limit):
    """(text, whole): the first words of a question as plain text of at most `limit` characters, cut only between words; it stops before a formula that plain text cannot show."""
    q = lead(re.sub(r'^\s*Para(graph)?:\s*', '', str(q))); q = re.sub(r'\{\{.*?\}\}', ' ', q).replace('**', '')
    out = ''; whole = True; gaps = 0
    for part in re.split(r'(\\\(.*?\\\)|\\\[.*?\\\])', q, flags=re.S):
        if part.startswith(('\\(', '\\[')):
            w = tex_words(part[2:-2].strip())
            if w is None:   # shown as dots; after the third one the text would say nothing any more
                whole = False; gaps += 1
                if gaps > 2: break
                w = ' … '
            out += w
        else: out += part.replace('\n', ' ')
    t = re.sub(r'\\_|(?:_\s*){2,}', ' ', out); t = re.sub(r'([(\[|])\s+(?=\S)', lambda m: m.group(1) if m.group(1) != '|' else m.group(0), t)
    t = re.sub(r'\s+([,.;:?)])', r'\1', re.sub(r'\s+', ' ', t)).strip()
    if len(t) > limit: t = t[:limit + 1].rsplit(' ', 1)[0]; whole = False
    if whole: t = re.sub(r'\s*:$', '', t)
    if not whole: t = re.sub(r'[\s,;:(=+\-…]+$', '', t)
    return t, whole


def opt_mode(opts):
    """Same rule as opts.js (which refines it in the browser): 4 short = 1 row, any very long = 4 rows, else 2x2. Never 3 rows."""
    if not opts: return ''   # numerical / subjective: no options
    n = [len(plain(str(o))) for o in opts]
    if len(opts) == 4 and max(n) <= 14: return 'opts-1row'
    if max(n) > 48 or len(opts) != 4: return 'opts-4row'
    return 'opts-2x2'


ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv']
def isc_part(qid):
    """ISC papers: the parts of one question (ISC2026-Q01-04) and the two halves of an OR (ISC2026-Q03A, Q03B) are printed as 1(iv), 3(i), 3(ii). '' for every other id."""
    m = re.match(r'^ISC\d{4}I?-Q\d+(?:-(\d+)|([AB]))$', str(qid))
    return f"({ROMAN[int(m[1]) - 1 if m[1] else 'AB'.index(m[2])]})" if m else ''


def paper_short(r):
    """The paper in a few characters for titles: "10 Apr 2019 Shift 1" -> "10 Apr S1", "Paper 2" -> "P2", "16 Apr 2023 (NDA I)" -> "16 Apr NDA I", "CBSE.12.2026.65/1/1" -> "65/1/1"."""
    if r.get('exam') == 'CSIR-NET': return str(r.get('session') or '').split(' ')[0]   # June / December
    if r.get('exam') == 'ISC': return 'Improvement' if 'Improvement' in str(r.get('paper')) else 'Class 12'   # the main paper and the Improvement paper of a year
    p = str(r.get('paper') or '')
    m = re.match(r'^CBSE\.\d+\.\d{4}\.(.+)$', p)
    if m: return m.group(1)
    p = re.sub(r'\b(19|20)\d\d\b', '', p); p = re.sub(r'\((Slot|Offline)[^)]*\)|\bOffline\b', '', p)
    p = re.sub(r'\bShift\s*(\d)', r'S\1', p); p = re.sub(r'\bPaper\s*(\d)', r'P\1', p)
    return re.sub(r'\s+', ' ', re.sub(r'[()]', ' ', p)).strip()


def same_text(r):
    """Key of "the same question": text and options with spacing and LaTeX spacing/sizing commands removed, but signs, brackets and the order
    of the options KEPT (deleting every symbol made "x + 1" and "x - 1" the same question: wrong canonicals and wrong "Similar question" tags)."""
    t = (str(r.get('question') or '') + ' || ' + ' || '.join(map(str, r.get('options') or []))).lower()
    t = re.sub(r'\\(left|right|big+l?|big+r?|displaystyle|textstyle|[,;:! ])', '', t).replace('\\dfrac', '\\frac').replace('\\tfrac', '\\frac')
    return re.sub(r'\s+', '', t)


def answered(r): return r.get('answer') not in (None, '') or (r.get('exam') == 'CBSE' and r.get('type') == 'Subjective')   # the written questions of a CBSE paper: the solution is the answer


@functools.lru_cache(maxsize=None)
def canonical_of(work):
    """id -> id of the OLDEST copy of the same question (same text and options, every copy has its own page by the owner's order): the copies point
    their canonical address to that one page, so search engines do not see the same page many times. Questions without an answer get no page and are skipped."""
    rows = {}
    d = os.path.join(work, 'pyq')
    for fn in sorted(os.listdir(d)):
        for r in _json(os.path.join(d, fn)):
            if r.get('source') == 'PYQ' and r.get('year') and answered(r): rows[r['id']] = r
    norm = same_text
    groups = {}
    for i, r in rows.items(): groups.setdefault((norm(r), str(r.get('answer')).strip().upper()), []).append(i)   # an exact copy also has the same answer
    key = lambda i: (int(rows[i].get('year') or 9999), str(rows[i].get('sort_date') or ''), i)
    out = {}
    for g in groups.values():
        if len(g) > 1:
            first = min(g, key=key)
            for i in g: out[i] = (first, rows[first])
    return out


def paper_name(r):
    """The paper as shown to visitors: "CBSE.12.2026.65/1/1" -> "65/1/1", every other paper as it is stored."""
    return ('Class 12 Improvement' if 'Improvement' in str(r.get('paper')) else 'Class 12') if r.get('exam') == 'ISC' else re.sub(r'^CBSE\.\d+\.\d{4}\.', '', str(r.get('paper') or ''))


def paper_label(r):
    if r.get('source') == 'PYQ' or r.get('year'):
        return f"{r['exam']} {r['year']}", f"{paper_name(r)}, Q{r['qno']}{isc_part(r['id'])}"
    return 'Practice question', f"{r.get('section') or r.get('book', '')}, Q{r['qno']}"


# ---------- "Most Important" (repeated + sure-shot) and "Similar questions" -------------------------------------------------------------------
# Owner's order (29 Nov 2026): a /q/ page may show (a) up to 4 "Similar questions" of the SAME TOPIC, written into the page (search engines read them), and (b) a
# sidebar widget "Most Important <exam> Ques" (10 questions of that exam only), filled by q.js from the one small shared file q/w/<exam>.js. Nothing else links to
# another question. The hub pages /most-important/<exam>/ list the most important questions of one exam (titles only, no question text, no solutions).
MANIFEST = os.path.join(os.path.dirname(__file__), 'q-manifest.json')
REDIRECTS = os.path.join(os.path.dirname(__file__), 'q-redirects.json')   # old /q/ slug -> question id: the old address keeps a redirect page   # slug -> light facts of every built page (no question text)
EXAMS = {'JEE Main': ('jee-main', 'JEE Main'), 'JEE Advanced': ('jee-advanced', 'JEE Advanced'), 'AIEEE': ('aieee', 'AIEEE'), 'IIT': ('iit-jee', 'IIT-JEE')}


def load_manifest():
    return json.load(open(MANIFEST, encoding='utf-8')) if os.path.exists(MANIFEST) else {}


def save_manifest(m):
    json.dump(m, open(MANIFEST, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)


def short_label(r):
    paper = re.sub(r'\s+', ' ', re.sub(r'[()]', ' ', re.sub(r'\b(19|20)\d\d\b', '', paper_name(r)))).strip()
    return f"{r['exam']} {r['year']}" + (f" ({paper})" if paper else '') + f" Q{r['qno']}"


@functools.lru_cache(maxsize=None)
def repeat_index(work):
    """id -> (label, id) of the other papers that asked the same question again: the same text (any copy), and the hand-made links of must.json (both ways).
    Never a link (owner): on the page each label is a button that opens the other question in a pop-up (q.js fetches that page)."""
    rows = {}
    d = os.path.join(work, 'pyq')
    for fn in sorted(os.listdir(d)):
        for r in _json(os.path.join(d, fn)):
            if r.get('source') == 'PYQ' and r.get('year'): rows[r['id']] = r
    norm = same_text
    groups = {}
    for i, r in rows.items(): groups.setdefault(norm(r), []).append(i)
    part = {}
    for g in groups.values():
        for i in g: part.setdefault(i, set()).update(x for x in g if x != i)
    mp = os.path.join(work, 'must.json')
    if os.path.exists(mp):
        for ch in json.load(open(mp, encoding='utf-8')):
            for it in ch.get('i', []):
                for o in it.get('m', []):
                    if it['r'] in rows and o in rows:
                        part.setdefault(it['r'], set()).add(o); part.setdefault(o, set()).add(it['r'])
            for a, b in ch.get('s', []):   # the same question in another paper; not counted by importance()
                if a in rows and b in rows: part.setdefault(a, set()).add(b); part.setdefault(b, set()).add(a)
    key = lambda i: (int(rows[i].get('year') or 9999), str(rows[i].get('sort_date') or ''), i)
    return {i: [(short_label(rows[x]), x) for x in sorted(v, key=key)] for i, v in part.items() if v}


def importance(work):
    """id -> how many papers asked this question again (size of its group of hand-made links in must.json, both ways). Only questions that are in must.json (or linked from it) count."""
    p = os.path.join(work, 'must.json')
    if not os.path.exists(p): return {}
    par = {}
    def find(x):
        while par.setdefault(x, x) != x: par[x] = par[par[x]]; x = par[x]
        return x
    for ch in json.load(open(p, encoding='utf-8')):
        for it in ch.get('i', []):
            find(it['r'])
            for o in it.get('m', []): par[find(o)] = find(it['r'])
    size = {}
    for x in par: size[find(x)] = size.get(find(x), 0) + 1
    return {x: size[find(x)] for x in par}


snippet = B.snippet   # the start of a question, formulas never cut


def entry_of(qid, r, slug, imp):
    c = chapter_of(r['chapter_code'])
    exam_h, where = paper_label(r); own = own_book(r)
    topic = own[2] if own else r.get('topic') or ''
    paper = re.sub(r'\s+', ' ', re.sub(r'[()]', ' ', re.sub(r'\b(19|20)\d\d\b', '', paper_name(r)))).strip()   # "65/1/1", "25 Jan Shift 1", "16 Apr NDA I"
    lab = f"{exam_h}" + (f" ({paper})" if paper else '') + f" Q{r['qno']}{isc_part(qid)}" + (f": {topic}" if topic else '')
    cap = f"{exam_h}" + (f" · {paper}" if paper else '') + f" · Q{r['qno']}{isc_part(qid)}"
    e = {'id': qid, 'e': r.get('exam'), 'y': int(r.get('year') or 0), 'c': r['chapter_code'], 'tc': r.get('topic_code') or '', 'l': lab, 'n': imp.get(qid, 0), 'o': c['no']}
    e['cp'] = cap
    if imp.get(qid): e['x'] = snippet(r['question'], 130)   # the widget shows the question; the "Similar questions" block takes its text from the chapter file of the same run
    return e


def similar_of(qid, man):
    """At most 4 other built questions of the SAME TOPIC (owner's order: never another topic; fewer when the topic has fewer), same exam first, then the nearest year. Always the same answer for the same data."""
    me = next((v for v in man.values() if v['id'] == qid), None)
    if not me: return []
    def key(v): return (v['e'] != me['e'], abs(v['y'] - me['y']), v['id'])
    same = sorted((s for s, v in man.items() if v['id'] != qid and v['c'] == me['c'] and v['tc'] == me['tc'] and me['tc']), key=lambda s: key(man[s]))
    return same[:4]


Q_TITLE_MAX = 80   # a title that starts with the question may be longer than B.TITLE_MAX: Google reads all of it and shows about the first 60 characters
PAPER_ORDER = {}
def neighbours(slug, man):
    """(previous, next) built page of the same paper, in the paper's own numbering (owner, 26 Dec 2026, v1223); None at the ends."""
    if PAPER_ORDER.get('of') != id(man):
        PAPER_ORDER.clear(); PAPER_ORDER['of'] = id(man); by = {}
        for k, v in man.items(): by.setdefault((v['e'], v['y'], v['cp'].rsplit(' · Q', 1)[0]), []).append((int(re.match(r'\d+', v['cp'].rsplit(' · Q', 1)[1])[0]), v['id'], k))
        for g in by.values():
            g = [k for _, _, k in sorted(g)]
            for i, k in enumerate(g): PAPER_ORDER[k] = (g[i - 1] if i else None, g[i + 1] if i + 1 < len(g) else None)
    return PAPER_ORDER.get(slug, (None, None))


def build(work, qid, man=None):
    r, sol = load(work, qid)
    sol_svg = None
    if isinstance(sol, dict):   # a solution stored with its own picture: {"t": text, "f": {"svg": ...}}
        sol_svg = (sol.get('f') or {}).get('svg'); sol = sol.get('t') or ''
    c = chapter_of(r['chapter_code']); cuet = r.get('exam') == 'CUET-UG'
    ch_path = f"exams/cuet-ug/maths-pyqs?chapter={B.ANY_SLUG[r['chapter_code']]}" if cuet and r['chapter_code'] in CUET_ONLY else f"exams/{B.SLUG_OF.get(LPP_EXAMS.get(r.get('exam'), 'jee-main'), LPP_EXAMS.get(r.get('exam'), 'jee-main'))}/maths-pyqs?chapter={B.ANY_SLUG[c['code']]}" if c['code'] in OOS else f"exams/{B.PGS.EXAMS[r['exam']]}/maths-pyqs?chapter={B.ANY_SLUG[c['code']]}" if c['code'] in B.PGS.CH else f'maths/{B.slug(c)}'
    own = own_book(r)
    if own: c, ch_path, _ = own
    pg = r['chapter_code'] in B.PGS.CH   # an exam after graduation: its chapters never stand among the maths chapters of the school exams
    is_pyq = bool(r.get('year'))
    exam_h, where = paper_label(r)
    ps = paper_short(r) if is_pyq else ''
    sub = re.search(r'\d([a-z])$', qid); orb = r.get('exam') == 'CBSE' and re.search(r'Q\d+B$', qid)
    qn = f"{r['qno']}({sub.group(1)})" if sub else f"{r['qno']} (OR)" if orb else f"{r['qno']}{isc_part(qid)}"   # sub-parts 1(a), 1(b) and the OR choice of a CBSE question get their own label
    opts = r.get('options') or []
    slug = make_slug(qid, r)
    opts = [str(o) for o in opts]
    qh, sh, ah, *oh = katex([r['question'], sol or '', str(r.get('answer') if r.get('answer') is not None else '').strip()] + opts)
    # figures: the question's own figure goes where the text says {{figure}} (else under the text); a solution figure where it says {{solfig}}
    figs = {}
    for key, tag in ((qid, 'fig'), (qid + '#sol', 'solfig')):
        svg = (sol_svg if tag == 'solfig' and sol_svg else None) or figure_of(work, key)
        if svg:
            im = figure_img(svg, 'Figure for this question' if tag == 'fig' else 'Figure for the solution')
            if im: figs[tag] = im
            else: print(f'WARNING: the {tag} picture of {qid} is not shown on its page')
    if '{{figure}}' in qh: qh = qh.replace('{{figure}}', figs.get('fig', ''))
    elif 'fig' in figs: qh += figs['fig']
    sh = sh.replace('{{figure}}', '{{solfig}}')   # a solution's own picture is stored with either word
    if '{{solfig}}' in sh: sh = sh.replace('{{solfig}}', figs.get('solfig', ''))
    elif 'solfig' in figs: sh += figs['solfig']
    letters = 'ABCDE'
    opt_html = ''.join(f'<div class="qp-opt"><b>{letters[i]}</b><span>{oh[i]}</span></div>' for i in range(len(opts)))
    ans = str(r.get('answer') if r.get('answer') is not None else '').strip()   # answers can be numbers
    topic = own[2] if own else r.get('topic') or ''
    short = B.CH_SHORT.get(c['code'], c['name'])
    h1 = f"{exam_h} {c['name']} question · {ps} Q{qn}" if is_pyq else f"{c['name']} practice question"
    if cuet: h1 = f"{exam_h} Maths {c['name']} question · {re.sub(r' *[(]Slot.*', '', r['paper']).replace(' ' + str(r['year']), '')} Q{qn}"
    if is_pyq:   # every title names the paper and the question number, so no two pages share a title
        title = B.pick_title(*([f"CUET-UG Maths {r['year']} {short} Q{qn} ({ps})", f"CUET-UG Maths {r['year']} Q{qn} ({ps}) Solution"] if cuet else []), f"{exam_h} {short} Q{qn} ({ps}) Solution", f"{exam_h} {short} Q{qn} ({ps})", f"{exam_h} {ps} Q{qn} {short}",
                             f"{exam_h} {ps} Q{qn} Solution", f"{exam_h} {ps} Q{qn}", f"{exam_h} {short} Question", f"{exam_h} {short}")
        # the question's own words (owner, 26 Dec 2026, v1223): students paste the question into Google, so the description starts with it, and a very short question is the title
        lab = f"{exam_h} ({ps}, Q{qn})"; tail_q = f"{lab}: answer with step-by-step solution."
        qt, whole = plain_start(r['question'], B.DESC_MAX - len(tail_q) - 3)
        # title and heading start with the question itself (owner's order, 26 Dec 2026, v1224); the brand is left out of such a title to give the question its room
        end = f' | {exam_h} {ps} Q{qn}'; st, all_ = plain_start(r['question'], Q_TITLE_MAX - len(end) - 2)
        if len(st) >= (12 if all_ else 25) and len(st) <= Q_TITLE_MAX - len(end) - 2: title = f"{st}{'' if all_ else ' …'}{end}"
        tail = f"Practise {c['name']} PYQs free on अंक-IT."
        desc = B.compose(f"{exam_h} maths question ({paper_name(r)}, Q{r['qno']}) on {topic or c['name']}, with the answer and a step-by-step solution.", tail)
        if len(desc) > B.DESC_MAX:   # a very long topic name: say the chapter instead
            desc = B.compose(f"{exam_h} maths question ({paper_name(r)}, Q{r['qno']}) on {c['name']}, with the answer and a step-by-step solution.", tail)
        if len(desc) > B.DESC_MAX:   # still too long (long paper name and chapter): the short paper name
            desc = B.compose(f"{exam_h} maths question ({ps}, Q{r['qno']}) on {c['name']}, with the answer and a step-by-step solution.", tail)
        if len(qt) >= 25: desc = f"{qt}{'' if whole and qt[-1] in '.?!:' else '' if whole else ' …'}{'' if whole and qt[-1] in '.?!' else '.' if whole else ''} {tail_q}"
    else:
        title = B.pick_title(f"{short}: {topic} Practice Question" if topic else f"{short} Practice Question", f"{short} Practice Question Solution", f"{short} Practice Question")
        desc = B.compose(f"{c['name']} practice question on {topic or c['name']} ({r.get('difficulty', '')}) with the answer and a step-by-step solution.",
                         f"Practise {c['name']} questions free on अंक-IT.")
    h1_html = E(h1)
    if is_pyq:
        ht, hw = plain_start(r['question'], 120)
        if 18 <= len(ht) <= 120: h1_html = f'<span class="qp-k">{E(ht)}{"" if hw else " …"}</span>'   # exam, date, number, topic and level stand once, in the line below
    cu = f"{B.SITE}/q/{slug}/"
    canon = canonical_of(work).get(qid) if is_pyq else None
    canon_u = f"{B.SITE}/q/{make_slug(*canon)}/" if canon and canon[0] != qid else cu   # a copy points to the oldest copy's page
    pp = B.paper_path(r) if is_pyq else ''
    where_h = f'<a href="/{pp}">{E(paper_name(r))}</a>, Q{E(str(r["qno"]) + isc_part(qid))}' if pp else E(where)   # the paper's own page
    up_n, up_u = (exam_h.rsplit(' ', 1)[0], f"exams/{LPP_EXAMS[r['exam']]}") if pg else ('Maths chapters', 'maths')
    crumbs = f'<a href="../../">Home</a> &rsaquo; <a href="/{up_u}">{E(up_n)}</a> &rsaquo; <a href="/{ch_path}">{E(c["name"])}</a>'
    ex_dir = B.SLUG_OF.get(LPP_EXAMS.get(r.get('exam'), 'jee-main'), LPP_EXAMS.get(r.get('exam'), 'jee-main'))
    ex_row = next(x for x in B.ALL_EXAMS if x[2] == LPP_EXAMS.get(r.get('exam'), 'jee-main'))
    more = B.more_box(ex_row, c['code'], c['name'], topic, pp, store=r['chapter_code'], name=chapter_of(r['chapter_code'])['name'])   # six buttons (owner's order, 30 Dec 2026, v1291)
    man = man or {}
    rep = repeat_index(work).get(qid, []) if is_pyq else []
    rep_html = ''
    if rep:
        by_id = {v['id']: k for k, v in man.items()}
        # owner's order (4 Dec 2026): a label opens that question in a pop-up on this page (a button with data-q, never an href to another /q/ page)
        tag = lambda lab, oid: f'<button type="button" class="qp-repq" data-q="{E(by_id[oid])}">{E(lab)}</button>' if oid in by_id else E(lab)
        shown = '; '.join(tag(*x) for x in rep[:3]) + (f' and {len(rep) - 3} more' if len(rep) > 3 else '')
        rep_html = f'<p class="qp-rep"><b>Similar question</b> &middot; similar to {shown}</p>'
    sim = similar_of(qid, man)
    sim_html = ''
    if sim:
        def li(x):
            rr, _ = load(work, man[x]['id'])
            return f'<li><a href="../{x}/"><small>{E(man[x].get("cp", man[x]["l"]))}</small><div class="qt">{E(snippet(rr["question"], 170))}</div></a></li>'
        sim_html = '<section class="qp-card qp-sim"><h2 class="qp-h">Similar questions</h2><ul class="qp-simg">' + ''.join(li(x) for x in sim) + '</ul></section>'
    pn = neighbours(slug, man) if is_pyq else (None, None)
    pn_html = ''
    if any(pn):
        cell = lambda k, t: f'<a href="../{k}/" rel="{t[:4].lower()}"><small>{t} question of this paper</small><b>{E(man[k]["cp"].rsplit(" · ", 1)[1])}{" (OR)" if man[k]["cp"] == man[slug]["cp"] and re.search(r"Q[0-9]+[AB]$", qid) else ""}</b></a>' if k else '<span></span>'
        pn_html = f'<nav class="qp-pn pq-pn" aria-label="Questions of this paper">{cell(pn[0], "Previous")}{cell(pn[1], "Next")}</nav>\n'
    # sidebar (owner's order, 26 Dec 2026, v1223): share icons, the latest 10 papers of the exam, the 5 most important questions of all time. The two lists are filled by q.js from q/w/<exam>.js.
    widget = paper_dir(r.get('exam')) if is_pyq and os.environ.get('NOWIDGET') != '1' else ''
    side = (f'<aside class="qp-side" aria-label="Sidebar" data-self="{slug}"><div class="side-box side-share"><h2 class="side-title">Share this question</h2><div class="share" data-share></div></div></aside>') if widget else ''   # practice pages: no sidebar, the question takes the whole width (.qp-one)
    body = f'''<section class="pg-hero"><div class="swrap"><nav class="pg-crumbs" aria-label="Breadcrumb">{crumbs}</nav><h1>{h1_html}</h1>
<p class="qp-meta">{f'<a href="/exams/{ex_dir}">{E(exam_h)}</a>' if is_pyq else E(exam_h)} &middot; {where_h} &middot; {E(topic or c["name"])} &middot; Level {E(r.get("difficulty", ""))}</p></div></section>
<div class="swrap qp-wrap{"" if side else " qp-one"}"><main id="main" class="qp-main">
<article class="qp-card qp-qc"><h2 class="qp-h">Question</h2>{rep_html}<div class="qp-q">{qh}</div>
{f'<div class="qp-opts {opt_mode(opts)}" data-opts style="--opts-n:{len(opts)}">{opt_html}</div>' if opts else ''}</article>
<article class="qp-card qp-sol"><h2 class="qp-h">{"Answer and solution" if ans else "Solution"}</h2>{f'''<p class="qp-ans">{"Correct answer" if opts else "Answer"}: {f'<b>{ah}</b>' if len(ans) <= 60 and '\n' not in ans else f'<span class="qp-av">{ah}</span>'}</p>''' if ans else ''}<div class="qp-s">{sh}</div></article>
{more}
{pn_html}{sim_html}
</main>{side}</div>'''
    ld = [{'@context': 'https://schema.org', '@type': 'WebPage', 'name': title, 'url': cu, 'description': desc, 'inLanguage': B.LANG, 'isPartOf': {'@type': 'WebSite', 'name': 'अंक-IT Mathematics Dashboard', 'url': B.SITE + '/'}},
          {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(
              [('Home', B.SITE + '/'), (up_n, f'{B.SITE}/{up_u}'), (c['name'], f'{B.SITE}/{ch_path}'), (f'{exam_h} Q{r["qno"]}', cu)])]}]
    out = lean_page(title, desc, canon_u, body, ld, not INDEX, widget=widget)
    B.write(f'q/{slug}/index.html', out, keep=True)
    print('wrote', f'q/{slug}/index.html', '|', title, '|', len(desc), 'char description', '| figures:', ', '.join(figs) or 'none')
    return slug


def lean_page(title, desc, canon, body, ld, noindex, widget='', og=False):
    """A /q/ page is made small on purpose (about 5 KB): a short head, a compact top bar and footer, the question; the shared site.css, katex css, KaTeX and q.js are cached by the browser."""
    if not (len(title) <= B.TITLE_MAX and title.endswith(B.BRAND) or len(title) <= Q_TITLE_MAX and re.search(r' \| .* Q[0-9]+[^|]*$', title)): B.ERRORS.append(f'title must end with "{B.BRAND}" and fit {B.TITLE_MAX} characters: {title!r}')
    if len(desc) > B.DESC_MAX: B.ERRORS.append(f'description longer than {B.DESC_MAX} characters or cut short ({len(desc)}): {desc!r}')
    csp = B.CSP.replace("style-src 'self';", "style-src 'self' 'unsafe-inline';").replace("font-src 'self';", "font-src 'self' data:;").replace("; manifest-src 'self'; worker-src 'self'", '').replace('connect-src ', "connect-src 'self' ")   # 'self': the Similar-question pop-up reads that question's own page
    ldj = '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': [{k: v for k, v in j.items() if k != '@context'} for j in ld]}, ensure_ascii=False, separators=(',', ':')) + '</script>'
    robots = 'noindex, follow' if noindex else 'index, follow, max-image-preview:large'
    v = B.VER
    return f'''<!doctype html>
<html lang="{B.LANG}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{E(canon)}">
<meta name="robots" content="{robots}">
{f'<meta property="og:type" content="website">{chr(10)}<meta property="og:title" content="{E(title)}">{chr(10)}<meta property="og:description" content="{E(desc)}">{chr(10)}<meta name="twitter:card" content="summary_large_image">{chr(10)}' if og else ''}<meta property="og:url" content="{E(canon)}">
<meta property="og:image" content="{B.SITE}/img/og-share.png">
<link rel="icon" type="image/png" sizes="32x32" href="../../img/icon/icon-32.png?v={v}">
<link rel="stylesheet" href="../../katex-q.css?v={v}">
<link rel="stylesheet" href="../../site.css?v={v}">
<script src="../../site.js?v={v}"></script>
<script src="../../q/load.js?v={v}" data-v="{v}"{f' data-w="{widget}"' if widget else ''} defer></script>
{ldj}
</head>
<body class="pg">
<header class="sh"><div class="swrap sh-in"><a class="sh-logo" href="../../" aria-label="अंक-IT Mathematics Dashboard, home"><img src="../../img/ankit-logo-light.png?v={v}" alt="अंक-IT" width="220" height="81"></a><nav class="sh-nav" aria-label="Main"><a class="sh-dash" href="../../dashboard"><span>Dashboard</span></a></nav></div></header>
{body}
<footer class="sf"><div class="swrap"><p>&copy; अंक-IT Mathematics Dashboard &middot; <a href="/maths">Maths chapters</a> &middot; <a href="../../exams/">Exams</a> &middot; <a href="../../privacy/">Privacy</a> &middot; <a href="../../terms/">Terms</a></p></div></footer>
</body>
</html>
'''


SITEMAP_TOP = 1600   # owner's order, 26 Dec 2026: Google reads about 100 addresses a day here, so sitemap-q.xml offers only the best pages; raise this number step by step once they are indexed
def best_pages(slugs, man):
    """The SITEMAP_TOP best question pages: (1) the 10 most important of every chapter page, (2) questions asked again in 3 or more papers,
    (3) the newest JEE Main and JEE Advanced year, (4) the newest paper of every other running exam, (5) questions asked in 2 papers, (6) then JEE Main / JEE Advanced, newest first."""
    B.QMAN = man
    first = {k for c in B.CH for k in B.top_questions(c['code'])}
    top = max(v['y'] for v in man.values() if v['e'] == 'JEE Main')
    jee = ('JEE Main', 'JEE Advanced')
    def paper(v): return v['cp'].rsplit(' · Q', 1)[0]
    last = {}
    for v in man.values():   # newest paper of an exam: the last id of its newest year (CBSE has 16 sets a year: the first one, 65/1/1)
        if v['e'] not in jee and v['e'] not in ('AIEEE', 'IIT') and not re.match(r'CBSE\d+S', v['id']) and (v['y'], v['id']) > last.get(v['e'], (0, '', ''))[:2]: last[v['e']] = (v['y'], v['id'], paper(v))
    def group(k):
        v = man[k]
        if k in first: return 0
        if v['n'] >= 3: return 1
        if v['e'] in jee and v['y'] == top: return 2
        if v['e'] in last and paper(v) == last[v['e']][2]: return 3
        if v['n'] == 2: return 4
        return 5 if v['e'] in jee else 6
    rank = sorted((k for k in slugs if k in man), key=lambda k: (group(k), -man[k]['n'], -man[k]['y'], man[k]['id']))
    best = rank[:SITEMAP_TOP]; cnt = [sum(1 for k in best if group(k) == g) for g in range(7)]
    print('sitemap-q.xml:', len(best), 'of', len(slugs), 'pages; by group', cnt)
    return best

def sitemap(slugs, man):
    # every /q/ page already on disk stays listed (one run builds only the ids it is given); redirect stubs and noindex pages are left out
    slugs = set(slugs); cuet = {k for k, v in man.items() if v['e'] == 'CUET-UG'}
    if os.path.isdir('q'):
        for fn in os.listdir('q'):
            if fn.endswith('.html'):
                t = open(os.path.join('q', fn), encoding='utf-8').read()
                cm = re.search(r'<link rel="canonical" href="([^"]*)"', t)
                if cm and not cm.group(1).rstrip('/').endswith('/q/' + fn[:-5]): slugs.discard(fn[:-5]); continue   # a copy: its canonical is another page
                if 'http-equiv="refresh"' not in t and 'noindex' not in t: slugs.add(fn[:-5])
    # One sitemap per exam (owner's order, 26 Dec 2026), so Search Console shows how many pages of each exam are indexed. sitemap-q.xml (the address already given to Google) is the index
    # of these files. CUET-UG offers ALL its pages; the other exams share the SITEMAP_TOP best pages.
    by = {}
    for x in slugs & cuet: by.setdefault('CUET-UG', []).append((x, '0.6'))
    for x in best_pages(slugs - cuet, man): by.setdefault(man[x]['e'], []).append((x, '0.5'))
    urls = {e: [f'<url><loc>{B.SITE}/q/{x}/</loc><priority>{pr}</priority></url>' for x, pr in sorted(v)] for e, v in by.items()}
    for e, (xs, _) in EXAMS.items(): urls.setdefault(e, []).append(f'<url><loc>{B.SITE}/most-important/{xs}/</loc><priority>0.6</priority></url>')
    for d in dict.fromkeys(x['dir'] for x in B.PAPERS):   # the question papers of each exam (build_papers.py): its list page and every paper
        ps = [x for x in B.PAPERS if x['dir'] == d]
        urls.setdefault(ps[0]['e'], [])[:0] = [f'<url><loc>{B.SITE}/exams/{d}/maths-pyps</loc><priority>0.9</priority></url>'] + [f'<url><loc>{B.SITE}/{x["path"]}</loc><priority>0.8</priority></url>' for x in ps]
    names = {}
    for e in sorted(urls):
        names[e] = 'sitemap-' + (EXAMS[e][0] if e in EXAMS else e.lower().replace(' ', '-')) + '.xml'
        B.write(names[e], '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(urls[e]) + '\n</urlset>\n')
    B.write('sitemap-q.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<sitemap><loc>{B.SITE}/{n}</loc></sitemap>\n' for n in names.values()) + '</sitemapindex>\n')
    print('sitemaps:', {n: len(urls[e]) for e, n in names.items()})


def select_ids(work, chapter):
    """EVERY PYQ of one chapter gets a public page (owner's order, 29 Nov 2026): also the written-answer ones (no options) and every copy of a repeated question; a repeat carries the red tag "Similar question"."""
    rows = json.load(open(os.path.join(work, 'pyq', chapter + '.json'), encoding='utf-8'))
    keep, skipped = [], {'no answer': 0}
    for r in sorted((x for x in rows if x.get('source') == 'PYQ'), key=lambda x: (int(x.get('year') or 9999), str(x.get('sort_date') or ''), str(x['paper']), int(x['qno']))):
        if not answered(r): skipped['no answer'] += 1; continue
        keep.append(r['id'])
    print('chapter', chapter, ':', len(keep), 'pages;', 'skipped', skipped)
    return keep


def top_of(man, exam):
    return sorted((s for s, v in man.items() if v['e'] == exam and v['n'] > 0), key=lambda s: (-man[s]['n'], -man[s]['y'], man[s]['id']))


def write_chrome():
    """q/chrome.js: the site's full top bar (Dashboard, Exams, Resources, Plans, Help, Login) and footer, shared by every /q/ and /most-important/ page; q.js puts them in place of the small static ones, so a page does not carry them (about 8 KB each)."""
    B.write('q/chrome.js', 'window.QCH=' + json.dumps({'h': B.clean_text(B.header(2), 'q/x'), 'f': B.clean_text(B.footer(2, share=True), 'q/x')}, ensure_ascii=False, separators=(',', ':')) + ';\n')


def paper_dir(exam): return next((x['dir'] for x in B.PAPERS if x['e'] == exam), '')


def rows_y(work, qid): return load(work, qid)[0].get('year')


def write_widgets(man, work):
    """q/w/<exam>.js: what the sidebar of the exam's question pages shows (q.js): the latest 10 papers and the 5 (+1 spare, in case the page itself is one of them) most important
    questions of that exam. At most one question per topic (the top of the list is otherwise the same question again and again). ONLY questions of that exam (owner, 26 Dec 2026): an exam with fewer than 6 repeated or sure-shot ones is
    filled up with its own questions, those asked in the most years first (board papers: the written ones before the one-mark MCQs), then those of its most asked topics."""
    os.makedirs('q/w', exist_ok=True); names = {f['slug']: f['exam'] for f in B.FREE}
    rep = repeat_index(work)
    for exam in dict.fromkeys(v['e'] for v in man.values()):
        d = paper_dir(exam)
        if not d: continue
        pick, seen = [], set()
        own = [k for k, v in man.items() if v['e'] == exam]; tc = collections.Counter(man[k]['tc'] for k in own)
        rest = sorted((k for k in own if not man[k]['n']), key=lambda k: (-len({rows_y(work, i) for _, i in rep.get(man[k]['id'], [])} | {man[k]['y']}), exam in ('CBSE', 'ISC') and load(work, man[k]['id'])[0]['type'] == 'MCQ', -tc[man[k]['tc']], -len(rep.get(man[k]['id'], [])), -man[k]['y'], man[k]['id']))
        for k in top_of(man, exam) + rest:
            if len(pick) == 6: break
            if man[k]['tc'] not in seen: pick.append(k); seen.add(man[k]['tc'])
        B.write(f'q/w/{d}.js', 'window.QW=' + json.dumps({'e': names.get(d, exam), 'd': d, 'h': f'/most-important/{EXAMS[exam][0]}' if exam in EXAMS else '', 'p': [[x['path'], x['head']] for x in B.PAPERS if x['dir'] == d][:10],
                 'i': [[k, man[k]['cp'], man[k].get('x') or snippet(load(work, man[k]['id'])[0]['question'], 130)] for k in pick]}, ensure_ascii=False, separators=(',', ':')) + ';\n')


def write_hubs(man):
    """/most-important/<exam>/: every built question of one exam that was asked again or is a sure-shot, by chapter (titles only: no question text, no solutions)."""
    for exam, (xs, xh) in EXAMS.items():
        ids = top_of(man, exam)
        by = {}
        for s in ids: by.setdefault(man[s]['o'], []).append(s)
        secs = ''
        for no in sorted(by, key=int):
            c = next((c for c in B.CH if int(c['no']) == int(no)), None) or chapter_of(f'12M{no}')
            secs += B.fold(B.ANY_SLUG[c['code']], E(c['name']), '<ul class="qp-hubl">' + ''.join(
                f'<li><a href="../../q/{x}/">{E(man[x]["l"])}</a>' + (f' <span class="qp-times">asked {man[x]["n"]} times</span>' if man[x]['n'] > 1 else '') + '</li>' for x in by[no]) + '</ul>', not secs, small=f'{len(by[no])} question{"" if len(by[no]) == 1 else "s"}') + '\n'
        if not secs: secs = '<section class="qp-card"><p>These questions are being added chapter by chapter. Please check again soon.</p></section>'
        title = B.pick_title(f'Most Important {xh} Maths Questions', f'Most Important {xh} Questions')
        desc = B.compose(f'The most important {xh} maths questions: questions that came again and again and hand-picked sure-shot ones, chapter by chapter.',
                         f'Open any question for the answer and a step-by-step solution, free on अंक-IT.')
        if len(desc) < B.DESC_MIN: B.ERRORS.append(f'hub description too short: {desc!r}')
        cu = f'{B.SITE}/most-important/{xs}/'
        crumbs, bc = B.exam_trail(xh, xs, ('Most important questions', f'most-important/{xs}'))
        body = (B.band(crumbs, f'Most Important {E(xh)} Maths Questions', 'Questions that came again and again, and hand-picked sure-shot ones, each with its answer and solution.', ((f'{len(ids):,}', 'questions'), (len(by), 'chapters'))) + '\n' +
                f'<div class="swrap qp-hubwrap"><main id="main">{secs}</main></div>')
        ld = [{'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': title, 'url': cu, 'description': desc, 'inLanguage': B.LANG, 'isPartOf': {'@type': 'WebSite', 'name': 'अंक-IT Mathematics Dashboard', 'url': B.SITE + '/'}},
              bc]
        B.write(f'most-important/{xs}/index.html', lean_page(title, desc, cu, body, ld, not INDEX, og=True))
        print('hub', xs, len(ids), 'questions')


if __name__ == '__main__':
    if sys.argv[1:] == ['--sitemap']:   # only write sitemap-q.xml again (after SITEMAP_TOP is changed)
        sitemap([], json.load(open('.github/scripts/q-manifest.json', encoding='utf-8'))); raise SystemExit
    work, ids = sys.argv[1], sys.argv[2:]
    full = bool(ids) and ids[0] == '--all'   # every chapter in one run; pages, manifest rows and figures no longer made are removed
    if full: ids = [i for fn in sorted(os.listdir(os.path.join(work, 'pyq'))) if fn.endswith('.json') and (fn[:-5] in B.PGS.CH or re.match(r'^\d+M\d+$', fn[:-5]) and any(int(c['no']) == int(re.sub(r'^\d+M', '', fn[:-5])) for c in B.CH)) for i in select_ids(work, fn[:-5])]
    elif ids and ids[0] == '--chapter': ids = select_ids(work, ids[1])
    man = load_manifest(); imp = importance(work)
    if full: ids += [i for c in OOS for i in select_ids(work, c)]
    if full: ids += [i for c in CUET_ONLY if c not in OOS and os.path.exists(os.path.join(work, 'pyq', c + '.json')) for i in select_ids(work, c) if i.startswith('CUET') and i not in set(ids)]
    old_man = dict(man)
    if full: man = {}
    for i in ids:   # first the facts of every page of this run (so "similar questions" can point to pages built later in the same run)
        r, _ = load(work, i); man[make_slug(i, r)] = entry_of(i, r, make_slug(i, r), imp)
    for v in man.values(): v['n'] = imp.get(v['id'], v['n'])   # the importance can change when must.json changes
    slugs = [build(work, i, man) for i in ids]
    if full:
        keep = set(slugs)
        # an address that changed keeps working: q/<old slug>.html becomes a one-file redirect to the question's new page (noindex, canonical = new page)
        moved = json.load(open(REDIRECTS, encoding='utf-8')) if os.path.exists(REDIRECTS) else {}   # old slug -> question id
        now = {v['id']: k for k, v in man.items()}
        for k, v in old_man.items():
            if k not in man and v['id'] in now: moved[k] = v['id']
        moved = {k: i for k, i in moved.items() if i in now and k != now[i] and k not in keep}
        for k, i in sorted(moved.items()):
            B.write(f'q/{k}/index.html', B.redirect_page(f'q/{now[i]}/', 2, 'This question'), keep=True); keep.add(k)
        json.dump(moved, open(REDIRECTS, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
        print(len(moved), 'moved addresses redirect to their new page')
        for fn in os.listdir('q'):
            if fn.endswith('.html') and fn[:-5] not in keep: os.remove(os.path.join('q', fn)); print('removed old page q/' + fn)
        used = set()
        for fn in os.listdir('q'):
            if fn.endswith('.html'): used.update(re.findall(r'/q/f/([0-9a-f]+\.\w+)', open(os.path.join('q', fn), encoding='utf-8').read()))
        for x in B.PAPERS:   # figures of the question paper pages
            if os.path.exists(x['path'] + '.html'): used.update(re.findall(r'/q/f/([0-9a-f]+\.\w+)', open(x['path'] + '.html', encoding='utf-8').read()))
        for fn in os.listdir('q/f'):
            if fn not in used: os.remove(os.path.join('q/f', fn))
    save_manifest(man); write_chrome(); write_widgets(man, work); write_hubs(man)
    sitemap(slugs + [], man); B.stamp_sitemaps()
    if B.ERRORS: raise SystemExit('\n'.join(B.ERRORS))
