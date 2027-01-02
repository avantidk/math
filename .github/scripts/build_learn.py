"""Learn: lecture-wise class notes (owner's orders, 30 Dec 2026, v1291 and v1295). Called by build_seo.py main(); B = the names of build_seo.py.
  /learn                          choose an exam
  /learn/<exam>                   the chapters of the exam (JEE Main, JEE Advanced)
  /learn/jee/<chapter>            the contents page of the chapter: what every lecture holds, how to study the chapter, the tags, all PDFs
  /learn/jee/<chapter>/<topic>    one lecture (also lecture 1): lectures on the left, notes on the right, its DPP, previous / next topic, the box with six buttons
Source of a chapter: learn/<code>-<slug>.md (text), learn/figs_<code>.py (its figures, drawn with geo.py from exact coordinates) and learn/dpp.json (the questions of the two DPPs, chosen by learn_dpp.py; learn/hints.json holds the hints).
Before the first lecture: "about:" / "need:" ... end and "part: <from>-<to> | <title> | <text>" (lecture numbers) for the contents page.
One lecture = "# <number of the subtopic in jee-subtopics.json> | <name>". Inside it: "tag: adv" or "tag: star" (see TAG; a heading takes it as "## heading {adv}"), "> aim" (contents page only), "## heading", "- item", "1. item", \\[ formula \\],
**bold**, and the blocks def: / thm: / note: / trick: <title> ... end;  start: <title> (a real-life start, first thing of a lecture) ... end;  proof: <what is proved> ... end (after its thm:, one line = one step, may hold its fig:);  exq: <question id> | <title> (a solved example that is a real past-paper question; owner: examples come from PYQs);  exn: <id> | <title> (the same with a practice question, see learn_np.py);  ex: <title> / question / sol: / steps ... end (our own, only where no
past question fits);  sum: ... end;  fig: <name> | caption;  pyq: <question ids>;  try: and own: question || answer ... end (our own questions for the DPP);  npown: own questions for the Non-PYQ DPP;  dppx: <ids> (past questions of a neighbouring topic for the DPP).
The past-paper questions are read from their own /q/ pages, so run build_questions.py first. Solutions are always closed until the reader opens them. The PDFs are made by learn_pdf.py after this script."""
import os, re, json, importlib, sys, html, hashlib
HERE = os.path.dirname(os.path.abspath(__file__))

def gen(t):
    """\\gen{a} and \\gen5: the cyclic group <a>."""
    while (i := t.find('\\gen')) >= 0:
        j = i + 4
        if t[j] != '{': m = re.match(r'\s*(\\[a-z]+|.)', t[j:]); a, j = m[1], j + m.end()
        else:
            k, d = j, 0
            while True:
                d += {'{': 1, '}': -1}.get(t[k], 0); k += 1
                if not d: break
            a, j = t[j + 1:k - 1], k
        big = 'frac' in a; t = t[:i] + ('\\left\\langle ' if big else '\\langle ') + a + ('\\right\\rangle ' if big else '\\rangle ') + t[j:]
    return t
def read(path):
    """The text of a chapter file. The chapters of the NCERT book (12N10 ...) use the shorthand of build_textbook.py in $..$ and \\[ \\]: @a = vector a, @AB, #i, <1,2,3>."""
    s = open(path, encoding='utf-8').read()
    if os.path.basename(path).startswith(('JAM', 'CPG', 'PG')):   # exams after graduation: $..$ with the short names below
        m = lambda t: re.sub(r'\\([ZQRCN])(?![A-Za-z])', r'\\mathbb{\1}', re.sub(r'\\nor(?![A-Za-z])', r'\\trianglelefteq ', re.sub(r'\\Aut(?![A-Za-z])', r'\\operatorname{Aut}', gen(t))))
        return re.sub(r'(?m)^\\\[.*?\\\]$', lambda x: m(x[0]).replace('\n', ' '), re.sub(r'\$(.*?)\$', lambda x: '\\(' + m(x[1]) + '\\)', s), flags=re.S)
    if not re.match(r'\d\dN', os.path.basename(path)): return s
    import build_textbook as T
    return re.sub(r'(?m)^\\\[.*\\\]$', lambda m: T.tex(m[0]), re.sub(r'\$(.*?)\$', lambda m: '\\(' + T.tex(m[1]) + '\\)', s))
def parse(path):
    out = []
    for part in re.split(r'(?m)^# ', read(path))[1:]:
        head, body = part.split('\n', 1); n, name = head.split(' | '); out.append({'n': int(n), 'name': name.strip(), 'src': body})
    return out

def text(s):
    """Inline text: escaped, **bold**; formulas stay as TeX for q.js."""
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', html.escape(s, quote=False))
TAG = {'ext': ('Not in CBSE', 'Asked in KCET, NDA, CUET-UG and IAT'), 'opt': ('Short questions only', 'Asked now and then in ISC papers'), 'adv': ('JEE Advanced only', 'Deleted from JEE Main'), 'star': ('Important', 'Deleted from JEE Main, but still asked')}
class JEE:   # the words that change with the exams of a chapter
    key, root, both, asked, sec, list = 'jee', 'learn/jee', 'JEE Main + Advanced', 'Questions asked in JEE', 'jee-questions', 'pyq'
    fr, frs, ab, tt, qs, lvl, syl = 'JEE Main and JEE Advanced', 'JEE Main and Advanced', 'JEE', 'JEE Maths', 'JEE questions', 'JEE Main, JEE Advanced', 'both exams'
class NCERT:   # one set of notes for all exams that follow the NCERT books (owner's order, 1 Jan 2027)
    key, root, both, asked, sec, list = 'ncert', 'learn/ncert', 'CBSE + KCET, NDA, CUET-UG, IAT', 'Questions asked in the exams', 'exam-questions', 'pyq'
    fr, frs, ab, tt, qs, lvl, syl = 'CBSE, KCET, NDA, CUET-UG and IAT', 'CBSE, KCET, NDA and CUET-UG', 'Class 12', 'Class 12 Maths', 'past questions', 'Class 12', 'all five exams'
class ISC(NCERT):   # the same lectures in the chapters of the ISC book; the search engines are sent to the NCERT lecture (canonical)
    key, root, both, asked, sec, list = 'isc', 'learn/isc', 'ISC Class 12', 'Questions asked in ISC', 'isc-questions', 'pyqi'
    fr, frs, ab, tt, qs, lvl, syl = 'ISC Class 12', 'ISC Class 12', 'ISC', 'ISC Maths', 'ISC questions', 'ISC Class 12', 'the ISC syllabus'
class PGE:   # the M.Sc. entrance exams IIT JAM and CUET-PG (owner's order, 2 Jan 2027): one set of notes; only ONE DPP (solo) until the owner sends practice questions for these chapters
    key, root, both, asked, sec, list = 'pg', 'learn/iit-jam-cuet-pg', 'IIT JAM + CUET-PG', 'Questions asked in the exams', 'exam-questions', 'pyq'
    fr, frs, ab, tt, qs, lvl, syl = 'IIT JAM and CUET-PG', 'IIT JAM and CUET-PG', 'IIT JAM', 'IIT JAM Maths', 'past questions', 'Undergraduate (B.Sc.)', 'both exams'
P = JEE
TITLE = {'Basic Concepts, Types and Direction Cosines of a Vector': 'Types of Vectors, Direction Cosines', 'Addition, Components and Multiplication by a Scalar': 'Addition of Vectors, Components', "Subgroups and Lagrange's Theorem for Finite Groups": "Subgroups, Lagrange's Theorem"}   # a shorter name for the page title only
BOARD = {}   # (code of the NCERT chapter, number of the subtopic) -> (address, name) of its lecture, for build_textbook.py
def tag(t, small=False): return f'<span class="ln-tag t-{t}"><b>{TAG[t][0]}</b>{"" if small else TAG[t][1]}</span>' if t in TAG else f'<span class="ln-tag t-main"><b>{P.both}</b></span>'
START = re.compile(r'(<section class="ln-b ln-start">)<h3>(.*?)</h3>')
STEP = re.compile(r'(?<=[.;:]) (?=(?:Now p|P)ut |Similarly, put |(?:Now s|S)ubtract(?:ing)? |(?:Now s|S)olv(?:e|ing) |(?:Now a|A)dd(?:ing)? |Squar(?:e|ing) |Multiply(?:ing)? |Divid(?:e|ing) |Equat(?:e|ing) )')
def steps(s):
    """A step such as "Put y = 0: ..." always starts a new line (owner's order)."""
    return STEP.split(s)
def sentences(s):
    """Every sentence starts on a new line (owner's order, 30 Dec 2026, v1297), never inside a formula or bold words."""
    o = ['']; k = 0
    for m in re.finditer(r'(?<=[.!?])(?<!\b[A-Z]\.)(?<!vs\.) (?=[A-Z\\*])', s):
        a = s[:m.start()]
        if a.count('\\(') == a.count('\\)') and a.count('**') % 2 == 0: o[-1] += s[k:m.start()]; o.append(''); k = m.end()
    o[-1] += s[k:]; return o
def paras(s):
    """One paragraph: its sentences one below the other (ln-l), the last one with the usual space after it."""
    p = [y for x in steps(s) for y in sentences(x)]; return ''.join(f'<p{"" if y is p[-1] else " class=\"ln-l\""}>{text(y)}</p>' for y in p)
def flow(src):
    """Paragraphs, lists and display formulas."""
    o, buf, lst = [], [], None
    def para():
        if buf: o.append(paras(' '.join(buf))); buf.clear()
    def close():
        nonlocal lst
        if lst: o.append(f'</{lst}>'); lst = None
    lines = src.strip('\n').split('\n'); i = 0
    while i < len(lines):
        s = lines[i].strip(); m = re.match(r'(- |\d+\. )(.*)', s)
        if m:
            para(); k = 'ul' if m[1] == '- ' else 'ol'
            if lst != k: close(); o.append(f'<{k}>'); lst = k
            o.append(f'<li>{text(m[2])}</li>')
        elif not s: para()
        elif s.startswith('\\['):
            close(); para(); f = s
            while '\\]' not in f: i += 1; f += ' ' + lines[i].strip()
            a, b = f.split('\\]', 1); o.append(f'<div class="ln-eq">{text(a)}\\]</div>')
            if b.strip(): buf.append(b.strip())
        else: close(); buf.append(s)
        i += 1
    para(); close()
    return ''.join(o)

NP = {}
def hkey(q): return 'own-' + hashlib.sha1(q.encode()).hexdigest()[:10]   # our own question in learn/hints.json
def practice(B, i):
    """A practice (Non-PYQ) question as a solved example: from learn/np.json (learn_np.py), drawn like a question page."""
    from build_questions import raw_html, opt_mode
    if not NP: [NP.update(json.load(open(f'{HERE}/learn/{f}', encoding='utf-8'))) for f in ('np-dpp.json', 'np.json') if os.path.exists(f'{HERE}/learn/{f}')]
    if i not in NP: raise SystemExit(f'build_learn: {i} is not in learn/np.json (run learn_np.py)')
    r = NP[i]; im = lambda f, alt: f'<img class="qp-fig" src="/img/learn/np/{f[0]}" width="{f[1]}" height="{f[2]}" alt="{alt}" loading="lazy">' if f else ''
    q, s, a, *o = raw_html([r['q'], r.get('s') or '', r['a']] + r['o']); f, g = im(r['f'], 'Figure for this question'), im(r.get('g'), 'Figure for the solution')
    q = q.replace('{{figure}}', f) if '{{figure}}' in q else q + f; s = s.replace('{{figure}}', '{{solfig}}'); s = s.replace('{{solfig}}', g) if '{{solfig}}' in s else s + g
    op = f'<div class="qp-opts {opt_mode(r["o"])}" data-opts style="--opts-n:{len(o)}">' + ''.join(f'<div class="qp-opt"><b>{"ABCDE"[k]}</b><span>{x}</span></div>' for k, x in enumerate(o)) + '</div>' if o else ''
    return f'<div class="qp-q">{q}</div>{op}', f'<p class="qp-ans">{"Correct answer" if o else "Answer"}: <b>{a}</b></p><div class="qp-s">{s}</div>'
def pyq(B, i, slug_of, parts=False):
    sl = slug_of.get(i)
    if not sl or not os.path.exists(f'q/{sl}.html'): raise SystemExit(f'build_learn: {i} has no question page (run build_questions.py first)')
    h = open(f'q/{sl}.html', encoding='utf-8').read(); q = re.search(r'<div class="qp-q">.*?(?=</article>)', h, re.S)[0]; a = (re.search(r'<p class="qp-ans">.*?(?=</article>)', h, re.S) or re.search(r'<div class="qp-s">.*?(?=</article>)', h, re.S))[0]   # a written question of a board paper has only its solution
    if parts: return q, a, sl
    return (f'<article class="ln-q"><p class="ln-src"><a href="/q/{sl}">{B.E(slug_of["label", i])}</a></p>{q}<details class="ln-a"><summary>{"Show answer and solution" if "qp-ans" in a else "Show solution"}</summary><div>{a}</div></details></article>')

BQ = {}
def BOOKQ(i):
    """A question of the textbooks by its id (build_textbook.py): N-10.2-6, E-Ex3."""
    if not BQ:
        import build_textbook as T, board_syllabus as BS
        for f in sorted(os.listdir(HERE + '/textbook')):
            m = re.fullmatch(r'ncert-(1[12]N\d+)\.txt', f)
            for k, z in (T.every(m[1]) if m else {}).items(): BQ[k] = {**z, 'code': m[1], 'at': z['at'].format(re.sub(r'[^a-z0-9]+', '-', BS.NAME[m[1]].lower()).strip('-'))}
    return BQ[i]
def options(s):
    from build_questions import opt_mode
    o = [x.strip() for x in s.split(' ;; ')]; return f'<div class="qp-opts {opt_mode(o)}" data-opts style="--opts-n:{len(o)}">' + ''.join(f'<div class="qp-opt"><b>{"ABCDE"[k]}</b><span>{text(x)}</span></div>' for k, x in enumerate(o)) + '</div>'
def book_label(z): return ('NCERT' if z['book'] == 'ncert' else 'NCERT Exemplar') + ' · ' + (z['no'] if z['no'][0] == 'E' else f'{re.sub(" on Chapter.*|: .*", "", z["sec"])}, {z["no"]}')
def proof(lines, fig):
    """A proof: one line of the source = one numbered step; \\[ formula \\] lines belong to the step before; "fig: name | caption" stands first."""
    st, f = [], ''
    for x in lines:
        x = x.strip()
        if x.startswith('fig:'): f += fig(x[4:].strip())
        elif x.startswith('\\['): st[-1] += f'<div class="ln-eq">{text(x)}</div>'
        elif x: st.append(text(x))
    return f'{f}<ol class="ln-pf">{"".join(f"<li>{x}</li>" for x in st)}</ol>'

def lesson(B, src, figs, slug_of, sl):
    """The notes of one lecture and what it holds: (html, aims, figures, examples, questions)."""
    o, aims, n = [], [], {'fig': 0, 'ex': 0, 'pyq': 0}; lines = src.split('\n'); i = 0; buf = []
    def put():
        if any(x.strip() for x in buf): o.append(flow('\n'.join(buf)))
        buf.clear()
    def fig(spec):
        k, cap = [x.strip() for x in spec.split('|', 1)]; svg = figs[k].svg(); n['fig'] += 1; f = f'img/learn/{sl}/{k}.svg'
        if not os.path.exists(f) or open(f, encoding='utf-8').read() != svg: os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf-8').write(svg)
        w, h = re.search(r'viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"', svg).groups(); alt = re.sub(r'\s+', ' ', re.sub(r'\\\(|\\\)|\\[a-z]+|[{}$]', ' ', cap)).strip()
        return f'<figure class="ln-fig"><img src="/{f}?v={B.VER}" width="{round(float(w))}" height="{round(float(h))}" alt="{B.E(alt)}" loading="lazy"><figcaption>{text(cap)}</figcaption></figure>'
    LABEL = {'def': 'Definition', 'thm': 'Result', 'note': 'Take care', 'trick': 'Trick'}
    while i < len(lines):
        s = lines[i]; m = re.match(r'(def|thm|proof|start|note|trick|exq|exn|ext|ex|sum|try|own|npown|dppx|past|exs|tag|fig|pyqi|pyq):\s*(.*)', s)
        if s.startswith('> '): aims.append(text(s[2:]))
        elif s.startswith('## '): put(); t, g = re.fullmatch(r'(.*?)(?: \{(\w+)\})?', s[3:].strip()).groups(); o.append(f'<h2 id="{B.slugify(t)}">{text(t)}{tag(g) if g else ""}</h2>')
        elif m and m[1] == 'fig':
            put(); o.append(fig(m[2]))
        elif m and m[1] in ('tag', 'dppx'): pass
        elif m and m[1] == 'exq':
            put(); k, title = m[2].split(' | '); q, a, qs = pyq(B, k, slug_of, True); n['ex'] += 1
            o.append(f'<section class="ln-b ln-ex"><h3><span>Example {n["ex"]}</span><a href="/q/{qs}">{B.E(slug_of["label", k])}</a></h3>{q}<details class="ln-a"><summary>Show solution</summary><div>{a}</div></details></section>')
        elif m and m[1] == 'exn':
            put(); k, title = m[2].split(' | '); q, a = practice(B, k); n['ex'] += 1
            o.append(f'<section class="ln-b ln-ex"><h3><span>Example {n["ex"]}</span>Practice question</h3>{q}<details class="ln-a"><summary>Show solution</summary><div>{a}</div></details></section>')
        elif m and m[1] == 'ext':   # a question of the textbook, with the solution of /textbook-solutions
            put(); import build_textbook as T; z = BOOKQ(m[2]); q, a = T.parts(z, z['code'], B.VER); n['ex'] += 1
            o.append(f'<section class="ln-b ln-ex"><h3><span>Example {n["ex"]}</span><a href="/{z["at"]}">{B.E(book_label(z))}</a></h3>{q}<details class="ln-a"><summary>Show solution</summary><div>{a.replace("tb-s", "qp-s")}</div></details></section>')
        elif m and m[1] in ('pyq', 'pyqi') and m[1] != P.list: pass
        elif m and m[1] == P.list:
            put(); ids = m[2].split(); n['pyq'] += len(ids)
            o.append(f'<h2 id="{P.sec}">{P.asked}</h2><p>Try each question first. Then open the solution and compare your steps.</p>' + ''.join(pyq(B, x, slug_of) for x in ids))
        elif m:
            put(); kind, title = m[1], m[2]; body = []; i += 1
            while lines[i].strip() != 'end': body.append(lines[i]); i += 1
            if kind == 'ex':
                k = next(j for j, x in enumerate(body) if x.strip() == 'sol:'); n['ex'] += 1
                sol = ''.join(paras(x) if not x.startswith('\\[') else f'<div class="ln-eq">{text(x)}</div>' for x in body[k + 1:] if x.strip())
                o.append(f'<section class="ln-b ln-ex"><h3><span>Example {n["ex"]}</span>Practice question</h3>{flow(chr(10).join(body[:k]))}<details class="ln-a"><summary>Show solution</summary><div>{sol}</div></details></section>')
            elif kind == 'sum': o.append(f'<h2 id="summary">Summary</h2><section class="ln-b ln-sum">{flow(chr(10).join(body))}</section>')
            elif kind == 'start': o.append(f'<section class="ln-b ln-start"><h3>{text(title)}</h3>{flow(chr(10).join(body))}</section>')
            elif kind == 'proof': o.append(f'<details class="ln-b ln-proof"><summary><h3><span>Proof</span>To prove: {text(title)}</h3></summary>{proof(body, fig)}</details>')   # closed (owner's order, 2 Jan 2027); flat() opens it for the PDF
            elif kind == 'exs':   # a question of a real paper that is not in the bank (CUET-PG): question, "opt: a ;; b", "ans: B", "sol:" and its steps; the title is the name of the paper
                k = next(j for j, y in enumerate(body) if y.startswith('opt: ')); n['ex'] += 1; sol = ''.join(paras(y) if not y.startswith('\\[') else f'<div class="ln-eq">{text(y)}</div>' for y in body[k + 3:] if y.strip())
                o.append(f'<section class="ln-b ln-ex"><h3><span>Example {n["ex"]}</span>{text(title)}</h3><div class="qp-q">{text(" ".join(body[:k]))}</div>{options(body[k][5:])}<details class="ln-a"><summary>Show solution</summary><div><p class="qp-ans">Correct answer: <b>{body[k + 1][5:].strip()}</b></p>{sol}</div></details></section>')
            elif kind in ('try', 'own', 'npown', 'past'): pass   # for the DPP (learn_dpp.py)
            else: o.append(f'<section class="ln-b ln-{kind}"><h3><span>{LABEL[kind]}</span>{text(title)}</h3>{flow(chr(10).join(body))}</section>')
        else: buf.append(s)
        i += 1
    put()
    return ''.join(o), aims, n

def sims(code):
    """The simulations of a chapter from learn/sims.txt: [{name, fig, title, text, tasks}]; drawn by sims/engine.js and sims/<chapter>.js (owner's order, 1 Jan 2027)."""
    on, o = '', []
    for l in open(HERE + '/learn/sims.txt', encoding='utf-8'):
        if l.startswith('@'): on = l[1:].strip()
        elif on == code and l.strip() and l[0] != '#': a = [x.strip() for x in l.split(' | ')]; o.append({'name': a[0], 'fig': a[1], 'title': a[2], 'text': a[3], 'tasks': a[4:]})
    return o
def sim_box(B, z, root):
    """A moving graphic inside a lecture; learn_pdf.py never sees it (the PDF keeps the still figure)."""
    return f'<details class="sim" data-sim="{z["name"]}" data-auto><summary><h3><span>Play it</span>{B.E(z["title"])}</h3></summary><p>{B.E(z["text"])}</p><p class="sim-try"><a href="/{root}/simulations#{z["name"]}">Tasks for this simulation</a></p></details>'
def flat(h):
    """For the PDF: no simulation, every proof open."""
    h = re.sub(r'<details class="sim".*?</details>', '', h, flags=re.S)
    return re.sub(r'<details class="ln-b ln-proof"><summary>(.*?)</summary>(.*?)</details>', r'<section class="ln-b ln-proof">\1\2</section>', h, flags=re.S)
def put_sims(B, h, S, root, k):
    """Each simulation stands after its figure; when the figure belongs to a proof, after the proof."""
    for z in S:
        m = re.search(rf'<figure class="ln-fig"><img src="/img/learn/[a-z-]+/{z["fig"]}\.svg', h)
        if not m: continue
        e = h.index('</figure>', m.start()) + 9; a, b = h.rfind('<section', 0, e), h.rfind('</section>', 0, e)
        if a > b: e = h.index('</section>', e) + 10
        a, b = h.rfind('<details class="ln-b ln-proof"', 0, e), h.rfind('</details>', 0, e)
        if a > b: e = h.index('</details>', e) + 10
        h = h[:e] + sim_box(B, z, root) + h[e:]; z['no'] = k
    return h

def blocks(src, k):
    m = re.search(rf'(?ms)^{k}:\s*\n(.*?)^end$', src); return m[1] if m else ''
DL = '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'; SH = '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.4 10.8l7.2-4.4M8.4 13.2l7.2 4.4"/>'
KIND = {'notes': 'notes', 'dpp': 'pyqs-dpp', 'np-dpp': 'non-pyqs-dpp'}   # names of the files (owner's order, 1 Jan 2027); fix-slash.js sends the old names -dpp.pdf and -np-dpp.pdf on
def pdf_url(sl, x, kind): return f'learn/pdf/{x.get("pd", {}).get(kind, sl)}/{x["slug"]}-{KIND[kind]}.pdf'
# the PDF opens in a new tab, where the reader looks at it first and saves it there (owner's order, 30 Dec 2026, v1298): never a download attribute
def dbtn(B, href, words, cls='', name=''): return f'<a class="ln-btn {cls}" href="/{href}?v={B.VER}" target="_blank" rel="noopener" title="{B.E(name)}">{B.svg(DL, 18)}{words}</a>'
def sbtn(B, words, kind, title, pdf='', name=''): return f'<button type="button" class="ln-btn" data-lshare="{kind}" data-title="{B.E(title)}"{f" data-pdf=\"/{pdf}?v={B.VER}\" data-name=\"{B.E(name)}\"" if pdf else ""}>{B.svg(SH, 18)}<span>{words}</span></button>'

def chapter(B, code, sl, slug_of, dpp, prints, pf=JEE, book=''):
    """book: the ISC chapter (12I21) that takes its lectures from the file of the NCERT chapter code. All pages of a chapter: [(address, html)]; the first one is the contents page. prints collects what learn_pdf.py turns into PDFs."""
    global P
    P = pf; solo = P is PGE; DP = 'a PYQs DPP' if solo else 'two DPPs'; sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, 'learn')); figs = importlib.import_module('figs_' + code).F; src_sl = B.slugify(next(f for f in os.listdir(HERE + '/learn') if f.startswith(code + '-') and f.endswith('.md'))[len(code) + 1:-3])
    md = next(os.path.join(HERE, 'learn', f) for f in os.listdir(HERE + '/learn') if f.startswith(code + '-') and f.endswith('.md')); key = book or code; root = f'{P.root}/{sl}'; L = parse(md); pre = read(md).split('\n# ')[0]; S = sims(code); su = f'{root}/simulations'; out = []
    if P is JEE: names = {int(k.split('.')[1]): v for k, v in B.subtopics(code)}; nm = B.short(next(c for c in B.CH if c['code'] == code))
    elif P is PGE: names = {int(t['topic_code'].split('.')[1]): t['topic'] for t in json.load(open(f'{HERE}/../../bank/meta/jam-topics.json', encoding='utf-8')) if t['chapter_code'] == code}; nm = B.CH_NAME[code]
    else:
        import board_syllabus as BS
        names = dict(enumerate((t['topic'] if isinstance(t, dict) else t[1] if isinstance(t, (tuple, list)) else t for t in next(c for c in BS.CHAPTERS if c['code'] == code)['topics']), 1)); nm = BS.NAME[key]
    for x in L:
        if names.get(x['n']) != x['name']: raise SystemExit(f'build_learn: {code} lecture "{x["name"]}" is not the subtopic {x["n"]} ({names.get(x["n"])})')
    if len(L) != len(names): raise SystemExit(f'build_learn: {code} has {len(names)} subtopics and {len(L)} lectures')
    if P is not JEE:
        q = re.split(r'(?m)^isc (\w+): (\d)-(\d)$', pre)
        if book: k = q.index(book); pre = q[k + 3]; L = L[int(q[k + 1]) - 1:int(q[k + 2])]
        else: pre = q[0]
    for x in L:
        x['slug'] = B.topic_slug(x['name']); x['url'] = f'{root}/{x["slug"]}'; m = re.search(r'(?m)^tag: (\w+)', x['src']); x['tag'] = m[1] if m else 'main'; x['canon'] = x['url'] if not book else f'learn/ncert/{src_sl}/{x["slug"]}'; x['dpp'], x['npd'] = (dpp.get(key, {}).get(str(x['n']), {}).get(k, []) for k in ('pyq', 'np'))
        if book: x['pd'] = {'notes': src_sl, 'np-dpp': src_sl, 'dpp': 'isc-' + sl}; x['tag'] = 'opt' if x['tag'] == 'ext' else x['tag']
        if P is NCERT: BOARD[code, x['n']] = (x['url'], x['name'])
        if len(x['dpp']) < 12 or not solo and len(x['npd']) < 5: raise SystemExit(f'build_learn: the DPPs of {code} "{x["name"]}" have {len(x["dpp"])} and {len(x["npd"])} questions (run learn_dpp.py)')
        x['body'], x['aims'], x['cnt'] = lesson(B, x['src'], figs, slug_of, src_sl); x['web'] = START.sub(r'\1<p class="ln-sh" role="heading" aria-level="2">\2</p>', put_sims(B, x['body'], S, root, L.index(x)))   # the first box stands before the first <h2>: no <h3> there
    if book: S = [z for z in S if 'no' in z]
    for z in S:
        if 'no' not in z: raise SystemExit(f'build_learn: the figure {z["fig"]} of the simulation {z["name"]} is not in {code}')
    arrow = lambda d: B.svg('<path d="M15 5l-7 7 7 7"/>' if d < 0 else '<path d="M9 5l7 7-7 7"/>', 18); main, adv = B.EXAMS[0], B.EXAMS[1]; lv = lambda x, k, d='dpp': sum(z['l'] == k for z in x[d]); HN = json.load(open(HERE + '/learn/hints.json', encoding='utf-8'))
    def side(on):
        rows = ''.join(f'<li><a href="/{y["url"]}"{" class=\"on\" aria-current=\"page\"" if y is on else ""}><small>Lecture {j + 1}{"" if y["tag"] == "main" else f" <i class=\"t-{y["tag"]}\">{TAG[y["tag"]][0]}</i>"}</small><b>{B.E(y["name"])}</b></a></li>' for j, y in enumerate(L))
        return (f'<nav class="ln-side" aria-label="Lectures of {B.E(nm)}"><button type="button" class="ln-tg" aria-expanded="false"><span>{"Simulations" if on == "sims" else f"Lecture {L.index(on) + 1} of {len(L)}" if on else "Contents"}</span>All lectures</button><p class="ln-st">{B.E(nm)}: {len(L)} lectures</p>'
                f'<ol><li><a class="ln-ct{"" if on else " on"}" href="/{root}"{"" if on else " aria-current=\"page\""}><b>Contents and how to study</b></a></li>{rows}' + (f'<li><a href="/{su}"{" class=\"on\" aria-current=\"page\"" if on == "sims" else ""}><small>Last lecture</small><b>Simulations</b></a></li>' if S else '') + '</ol></nav>')
    six = lambda first: '<section class="qp-cta mbox"><h2>Want to practise more questions?</h2><p class="mbox-g">' + ''.join(f'<a href="{h}"><b>{B.E(b)}</b></a>' for h, b in first) + '</p></section>'
    W_ = ('CBSE', 'KCET', 'NDA', 'CUET', 'CUET-UG', 'IAT') if P is NCERT else ('IIT JAM',) if solo else ('ISC',); EX = sorted((e for e in (B.PG if solo else B.CH_EXAMS) if e[0] in W_), key=lambda e: W_.index(e[0])); mu, au = (B.pyqs_url(main, code), B.pyqs_url(adv, code)) if P is JEE else ('', ''); rest = [(f'/{mu}', f'JEE Main {nm} PYQs'), (f'/{au}', f'JEE Advanced {nm} PYQs'), (f'/dashboard#d/handouts/{code}', f'{nm} Handouts'), (f'/maths/{sl}', f'{nm} Analysis'), ('/learn', 'All Chapters')] if P is JEE else (
        [(f'/{B.pyqs_url(e, code)}', f'{e[1]} {nm} PYQs') for e in EX] + [(f'/textbook-solutions/ncert/class-{code[:2]}/{src_sl}', 'NCERT Solutions'), (f'/textbook-solutions/ncert-exemplar/class-{code[:2]}/{src_sl}', 'NCERT Exemplar Solutions')] if P is NCERT else
        [(f'/{B.pyqs_url(EX[0], key)}', f'ISC {nm} PYQs'), (f'/textbook-solutions/ncert/class-{code[:2]}/{src_sl}', 'NCERT Solutions'), (f'/textbook-solutions/ncert-exemplar/class-{code[:2]}/{src_sl}', 'NCERT Exemplar Solutions'), ('/exams/isc/maths-pyps', 'ISC Question Papers'), ('/learn/isc', 'All Chapters')])
    if solo: cp = next(e for e in B.PG if e[2] == 'cuet-pg'); rest = [(f'/{B.pyqs_url(EX[0], code)}', f'IIT JAM {nm} PYQs'), (f'/{B.papers_url(EX[0])}', 'IIT JAM Question Papers'), (f'/{B.xdir(EX[0])}/syllabus', 'IIT JAM Syllabus'), (f'/{B.xdir(cp)}/syllabus', 'CUET-PG Syllabus'), (f'/{root.rsplit("/", 1)[0]}', 'All Chapters')]
    first = [(f'/{B.pyqs_url(main)}', 'JEE Main PYQs')] if P is JEE else [(f'/{B.pyqs_url(EX[0])}', 'IIT JAM PYQs')] if solo else []
    # ---------- the contents page ----------
    up_ = () if P is JEE else (((P.fr if solo else 'ISC Class 12' if book else 'CBSE, KCET, NDA, CUET-UG, IAT'), P.root),)
    crumbs, ld = B.trail(('Learn', 'learn'), *up_, (nm, root)); tot = {k: sum(x['cnt'][k] for x in L) for k in ('fig', 'ex', 'pyq')}
    desc = f'{nm} for {P.frs}: contents of all {len(L)} lectures, how to study the chapter, notes as PDF and {DP} with answer key for every topic.'
    if len(desc) > B.DESC_MAX: desc = f'{nm} for {P.ab}: contents of all {len(L)} lectures, how to study the chapter, notes as PDF and {DP} for every topic.'
    hero = B.band(crumbs, B.E(nm), f'Contents of the chapter: what you study in each lecture, and how to study it for {P.fr}.', ((len(L), 'lectures'), (tot['ex'], 'solved examples'), (tot['fig'], 'figures'), (sum(len(x['dpp']) + len(x['npd']) for x in L), 'DPP questions')))
    cnt = lambda e: sum((B.STATS[e[0]] if P is JEE else B.book(e[0]))['chapters'].get(key, {}).get('by_year', {}).values()); parts_ = [re.match(r'(\d+)-(\d+) \| (.*?) \| (.*)', p).groups() for p in re.findall(r'(?m)^part: (.*)$', pre)]
    if [int(p[0]) for p in parts_] != [1] + [int(p[1]) + 1 for p in parts_[:-1]] or int(parts_[-1][1]) != len(L): raise SystemExit(f'build_learn: the "part:" lines of {code} do not cover lectures 1 to {len(L)}')
    thumb = lambda x, n='': (re.search(r'<img src="/img/learn/[^"]*"[^>]*>' if not n else rf'<img src="/img/learn/[a-z-]+/{n}\.svg[^"]*"[^>]*>', x['body']) or [''])[0]
    def card(j, x):
        c = x['cnt']; nd = f'{nm} {j + 1}. {x["name"]}'; im = re.sub(r' loading="\w+"|(?<=alt=")[^"]*', '', thumb(x)).replace('<img ', '<img loading="lazy" ')
        return (f'<li class="ln-lc"><a class="ln-th" href="/{x["url"]}" tabindex="-1" aria-hidden="true">{im}</a><div class="ln-lh"><span class="ln-no">{j + 1}</span><h4><a href="/{x["url"]}">{B.E(x["name"])}</a></h4>{tag(x["tag"])}</div><ul>{"".join(f"<li>{a}</li>" for a in x["aims"])}</ul>'
                f'<p class="ln-meta"><span>{c["fig"]} figures</span><span>{c["ex"]} solved examples</span><span>{c["pyq"]} {P.qs}</span><span>{len(x["dpp"])}{"" if solo else f" + {len(x["npd"])}"} DPP questions</span></p>'
                f'<p class="ln-bar"><a class="ln-btn pri" href="/{x["url"]}">Start lecture {j + 1}</a>{dbtn(B, pdf_url(sl, x, "notes"), "Notes", name=nd + " - Notes.pdf")}{dbtn(B, pdf_url(sl, x, "dpp"), f"PYQs DPP {j + 1}", name=f"{nd} - PYQs DPP {j + 1}.pdf")}{"" if solo else dbtn(B, pdf_url(sl, x, "np-dpp"), f"Non-PYQs DPP {j + 1}", name=f"{nd} - Non-PYQs DPP {j + 1}.pdf")}</p></li>')
    span_ = lambda a, b: f'Lecture {a}' if a == b else f'Lectures {a} to {b}'
    lst = ''.join(f'<section class="ln-part c{i % 4 + 1}" id="part-{i + 1}"><div class="ln-ph"><span class="ln-pi">{i + 1}</span><div><h3><small>{span_(a, b)}</small>{B.E(t)}</h3>{flow(d)}</div></div><ol class="ln-lcs">' + ''.join(card(j, L[j]) for j in range(int(a) - 1, int(b))) + '</ol></section>' for i, (a, b, t, d) in enumerate(parts_))
    path = ''.join(f'<li class="c{i % 4 + 1}"><a href="#part-{i + 1}"><span class="ln-pi">{i + 1}</span><b>{B.E(t)}</b><small>{span_(a, b)}</small></a></li>' for i, (a, b, t, d) in enumerate(parts_)) + (f'<li class="c5"><a href="/{su}"><span class="ln-pi">{B.svg('<path d="M8 5l11 7-11 7z"/>', 20)}</span><b>Simulations</b><small>{len(S)} moving graphics</small></a></li>' if S else '')
    if S: lst += f'<section class="ln-part c5"><div class="ln-ph"><span class="ln-pi">{B.svg('<path d="M8 5l11 7-11 7z"/>', 22)}</span><div><h3><small>Last lecture</small>Simulations</h3><p>{len(S)} moving graphics of this chapter, each with small tasks. They work on a phone and on a smart board.</p><p class="ln-bar"><a class="ln-btn pri" href="/{su}">Open the simulations</a></p></div></div></section>'
    has = {'ext' if x['tag'] == 'opt' else x['tag'] for x in L} | set(re.findall(r'(?m)^## .* \{(\w+)\}$', open(md, encoding='utf-8').read())); leg = f'<li>{tag("main")}<span>In the syllabus of {P.syl}. Study it completely.</span></li>'
    if 'star' in has: leg += f'<li>{tag("star")}<span>Not named in the present JEE Main syllabus, but JEE Main papers since 2024 still asked it. Do not leave it out.</span></li>'
    if 'adv' in has: leg += f'<li>{tag("adv")}<span>Needed for JEE Advanced. If you prepare only for JEE Main, read it last or leave it out.</span></li>'
    if 'ext' in has: leg += f'<li>{tag("ext")}<span>Deleted from the CBSE syllabus. Leave it out if you prepare only for the CBSE board. KCET, NDA, CUET-UG and IAT still ask it.</span></li>' if P is NCERT else f'<li>{tag("opt")}<span>ISC papers ask only short questions on it.</span></li>'
    how = ['<b>Read the theory with a pencil.</b> Draw every figure yourself and write down each result with its reason.', '<b>Solve the example before you open its solution.</b> The solutions are closed for this reason. Give each question at least three minutes.',
           '<b>Copy the tricks and the summary</b> into one notebook. This is your revision sheet before the exam.', f'<b>Try the {"JEE" if P is JEE else "past"} questions</b> at the end of the lecture without looking back at the theory.',
           '<b>Solve the PYQs DPP the same day.</b> Its questions go from easy to a bit tough. Stuck? Read the hint on the last page. Check the answer key only at the end.', '<b>Then take the Non-PYQs DPP.</b> ' + ('It has two pages of practice questions that no JEE paper has asked.' if P is JEE else 'Its practice questions are not from past papers. Most of them are from the NCERT book and the NCERT Exemplar.'), '<b>Come back after a week.</b> Solve the questions you got wrong once more, then go to the past questions of the chapter.']
    if solo: del how[5]   # no Non-PYQs DPP yet
    cq = [(cnt(main), 'JEE Main questions', 'since 2013'), (cnt(adv), 'JEE Advanced questions', 'since 2013')] if P is JEE else [(cnt(e), f'{e[1]} questions', 'from past papers') for e in EX if cnt(e)] + ([(tot['ex'], 'solved examples', 'real and our own'), (sum(len(x['dpp']) for x in L), 'DPP questions', 'with hints')] if solo else [])
    cq = ''.join(f'<li><b>{a}</b><span>{B.E(b)}</span><small>{c}</small></li>' for a, b, c in cq)
    cv = re.search(r'(?m)^cover: (\w+)$', pre); im = next((t for x in L if (t := thumb(x, cv[1]))), '') if cv else thumb(L[0])
    if not im: raise SystemExit(f'build_learn: the cover figure of {code} is not in a lecture')
    need = re.findall(r'(?m)^- (.*)$', blocks(pre, 'need')); IC = ['<path d="M4 20l1-5L16 4l4 4L9 19z"/>', '<path d="M12 3a6 6 0 0 1 4 10.5V16H8v-2.5A6 6 0 0 1 12 3zM9 20h6"/>', '<path d="M5 4h14v17l-7-4-7 4z"/>', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>', '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7"/>', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', '<path d="M4 12a8 8 0 1 0 3-6M4 4v5h5"/>']
    steps = ''.join(f'<li><span class="ln-si">{B.svg(IC[i], 22)}</span><div><small>Step {i + 1}</small>{re.sub(r"</b>", "</b><span>", x, count=1)}</span></div></li>' for i, x in enumerate(how))
    # the look of this page: owner's order, 2 Jan 2027 ("very boring, make it attractive"): a figure of the chapter, its parts as coloured steps, a figure on every lecture card
    body = (f'<article class="ln-art ln-cont"><section class="ln-ab"><div class="ln-abt"><h2 id="about">What this chapter is about</h2>{flow(blocks(pre, "about"))}<p class="ln-bar"><a class="ln-btn pri" href="/{L[0]["url"]}">Start with lecture 1</a><a class="ln-btn" href="#lectures">See all lectures</a></p></div><div class="ln-abf">{re.sub(r' loading="\w+"', "", im)}</div></section>'
            f'<ul class="ln-cq">{cq}</ul><h2 id="path">The chapter in {len(parts_) + bool(S)} steps</h2><ol class="ln-path">{path}</ol>'
            f'<h2 id="need">What you should know before</h2><ul class="ln-need">{"".join(f"<li>{B.CHECK}<span>{text(x)}</span></li>" for x in need)}</ul><h2 id="how">How to study this chapter</h2><ol class="ln-how2">{steps}</ol><h2 id="tags">What the tags mean</h2><ul class="ln-leg">{leg}</ul>'
            f'<h2 id="lectures">What you will study in each lecture</h2>{lst}</article><nav class="ln-pn" aria-label="Start"><span></span><a class="n" href="/{L[0]["url"]}" rel="next"><span><small>Start with lecture 1</small><b>{B.E(L[0]["name"])}</b></span>{arrow(1)}</a></nav>')
    lds = [ld, {'@context': 'https://schema.org', '@type': 'Course', 'name': f'{nm} for {P.tt}', 'url': f'{B.SITE}/{root}', 'description': desc, 'inLanguage': 'en-IN', 'isAccessibleForFree': True, 'provider': {'@type': 'Organization', 'name': 'अंक-IT Mathematics Dashboard', 'url': B.SITE + '/'}}]
    out.append((root, B.maths_shell(B.page(B.pick_title(f'{nm} for {P.ab}: Lecture Notes, Contents and DPPs', f'{nm} for {P.ab}: Lecture Notes and DPPs', f'{nm}: {P.ab} Notes and DPPs'), desc, f'{B.SITE}/{root}', hero + f'<div class="swrap ln-wrap">{side(None)}<main id="main" class="ln-main">{body}{six(first + rest)}</main></div>', 0, lds, up='/', wide=True))))
    # ---------- the lectures ----------
    for k, x in enumerate(L):
        body, n = x['web'], x['cnt']; num = iter(range(1, 99)); body = re.sub(r'<h2 id="([^"]+)">', lambda m: f'<h2 id="{m[1]}"><span class="ln-hn">{k + 1}.{next(num)}</span> ', body); nq, nn = next(num), next(num)   # 5.1, 5.2 ... as in "Parts of this lecture" (owner's order)
        toc = ''.join(f'<li><a href="#{i}">{re.sub(r"<span class=.ln-tag.*?</span>", "", t)}</a></li>' for i, t in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body)) + f'<li><a href="#pyqs-dpp"><span class="ln-hn">{k + 1}.{nq}</span> PYQs DPP {k + 1}</a></li>' + ('' if solo else f'<li><a href="#non-pyqs-dpp"><span class="ln-hn">{k + 1}.{nn}</span> Non-PYQs DPP {k + 1}</a></li>')
        pv, nx = L[k - 1] if k else None, L[k + 1] if k + 1 < len(L) else None; nd = f'{nm} {k + 1}. {x["name"]}'
        pn = ('<nav class="ln-pn" aria-label="Previous and next topic">' + (f'<a class="p" href="/{pv["url"]}" rel="prev">{arrow(-1)}<span><small>Previous Topic</small><b>{B.E(pv["name"])}</b></span></a>' if pv else f'<a class="p" href="/{root}">{arrow(-1)}<span><small>{B.E(nm)}</small><b>Contents</b></span></a>')
              + (f'<a class="n" href="/{nx["url"]}" rel="next"><span><small>Next Topic</small><b>{B.E(nx["name"])}</b></span>{arrow(1)}</a>' if nx else f'<a class="n" href="/{su}" rel="next"><span><small>Last lecture</small><b>Simulations</b></span>{arrow(1)}</a>' if S else f'<a class="n" href="/{"learn" if P is JEE else P.root}"><span><small>Chapter complete</small><b>Choose another chapter</b></span></a>') + '</nav>')
        box = six(([(f'/{mu}&amp;topic={x["slug"]}', f'{x["name"]} PYQs')] if P is JEE else []) + rest)
        crumbs, ld = B.trail(('Learn', 'learn'), *up_, (nm, root), (x['name'], x['url']))
        tn = TITLE.get(x['name'], x['name'])
        title = B.pick_title(f'{tn}: {nm} Notes for {P.tt}', f'{tn}: {nm} Notes for {P.ab}', f'{tn}: {nm} Notes', f'{tn} Notes')
        desc = f'Lecture {k + 1} of {len(L)} on {nm} for {P.frs}: {x["name"]}, with theory, {n["fig"]} figures, {n["ex"]} solved examples and {DP}' + ('.' if P is JEE else ' with answer key.')
        if len(desc) > B.DESC_MAX: desc = f'{nm}, lecture {k + 1} for {P.ab}: {x["name"]}, with theory, {n["fig"]} figures, {n["ex"]} solved examples and {DP}.'
        hero = B.band(crumbs, B.E(x['name']), f'{B.E(nm)} for {P.fr}: complete class notes.', ((f'{k + 1} of {len(L)}', 'lecture'), (n['fig'], 'figures'), (n['ex'], 'solved examples'), (n['pyq'], P.qs)))
        why = {'main': '', 'star': '<p class="ln-why t-star">This topic is not named in the present JEE Main syllabus, but JEE Main papers since 2024 still asked it. Study it for both exams.</p>', 'adv': '<p class="ln-why t-adv">This topic was deleted from the JEE Main syllabus. JEE Advanced still asks it.</p>', 'ext': '<p class="ln-why t-adv">This topic is not in the CBSE syllabus (deleted from the NCERT book). KCET, NDA, CUET-UG and IAT ask it.</p>', 'opt': ''}[x['tag']]
        bar = f'<div class="ln-bar ln-top">{tag(x["tag"])}<span class="ln-sp"></span>{sbtn(B, "Share this lecture", "page", f"{x["name"]}: {nm} notes for {P.ab}")}{dbtn(B, pdf_url(sl, x, "notes"), "Download PDF", "pri", nd + " - Notes.pdf")}</div>'
        jee = sum(bool(re.match('JM|JA' if P is JEE else 'JAM|NET|GATE' if solo else 'ISC' if book else 'CBSE|KCET|NDA|CUET|IAT', z.get('i', '')) or 's' in z) for z in x['dpp']); pgs = lambda d, e: max(z['p'] for z in x[d]) + e; bk = sum('t' in z for z in x['npd']); mix = lambda d: ' and '.join(', '.join(f'{lv(x, z, d)} {w}' for z, w in (('L1', 'easy'), ('L2', 'medium'), ('L3', 'a bit tough')) if lv(x, z, d)).rsplit(', ', 1))
        def drow(i, no, h, p, kind, old): return (f'<div class="ln-dr" id="{i}"><span id="{old}"></span><div><h2><span class="ln-hn">{k + 1}.{no}</span> {h} {k + 1}: {B.E(x["name"])}</h2><p>{p}</p></div><p class="ln-bar">{dbtn(B, pdf_url(sl, x, kind), "Download DPP", "pri", f"{nd} - {h} {k + 1}.pdf")}{sbtn(B, "Share PDF", "pdf", f"{h} {k + 1}: {x["name"]} ({nm})", pdf_url(sl, x, kind), f"{nd} - {h}.pdf")}</p></div>')   # old: the address of before 2027
        dbox = ('<section class="ln-dpp" aria-label="DPPs of this lecture">' + drow('pyqs-dpp', nq, 'PYQs DPP', f'{len(x["dpp"])} questions of this topic only: {mix("dpp")}. {jee} of them are from {"JEE Main and JEE Advanced" if P is JEE else "past papers of IIT JAM, CUET-PG, CSIR-NET and GATE" if solo else "ISC papers, the others from CBSE, KCET, NDA and CUET-UG" if book else "past papers of CBSE, KCET, NDA, CUET-UG and IAT"}. {pgs("dpp", 1)} pages, with the answer key and a hint for every question.', 'dpp', 'dpp')
                + ('' if solo else drow('non-pyqs-dpp', nn, 'Non-PYQs DPP', f'{len(x["npd"])} practice questions that are not from past papers: {mix("npd")}. {f"{bk} of them are from the NCERT book and the NCERT Exemplar. " if bk else ""}{pgs("npd", 0)} pages, with the answer key.', 'np-dpp', 'non-pyq-dpp')) + '</section>')
        html_ = (hero + f'<div class="swrap ln-wrap">{side(x)}<main id="main" class="ln-main"><article class="ln-art">{bar}{why}<details class="ln-toc" open><summary>Parts of this lecture</summary><ol>{toc}</ol></details>{body}{dbox}</article>{pn}{box}</main></div>')
        lds = [ld, {'@context': 'https://schema.org', '@type': 'LearningResource', 'name': f'{x["name"]}: {nm}', 'url': f'{B.SITE}/{x["url"]}', 'description': desc, 'inLanguage': 'en-IN', 'learningResourceType': 'Lecture notes', 'educationalLevel': P.lvl, 'isAccessibleForFree': True}]
        out.append((x['url'], B.maths_shell(B.page(title, desc, f'{B.SITE}/{x["canon"]}', html_, 0, lds, up='/', wide=True))))
        ex_ = {} if P is JEE else {'for': P.fr, 'past': 'Past questions of IIT JAM, CUET-PG, CSIR-NET and GATE, and our own' if solo else 'Past questions of ISC, CBSE, KCET, NDA and CUET-UG' if book else 'Past questions of CBSE, KCET, NDA, CUET-UG and IAT', 'pages': {'dpp': pgs('dpp', 1), **({} if solo else {'np-dpp': pgs('npd', 0)})}}
        if not book: prints.append({**ex_, 'pdf': pdf_url(sl, x, 'notes'), 'kind': 'notes', 'chapter': nm, 'no': k + 1, 'of': len(L), 'name': x['name'], 'tag': x['tag'], 'url': x['url'], 'html': why + flat(body)})
        for kd, d, hn in (('dpp', 'dpp', HN), ('np-dpp', 'npd', None)):
            if (book or solo) and kd == 'np-dpp': continue
            prints.append({**ex_, 'pdf': pdf_url(sl, x, kd), 'kind': kd, 'chapter': nm, 'no': k + 1, 'of': len(L), 'name': x['name'], 'tag': x['tag'], 'url': x['url'], 'levels': [lv(x, z, d) for z in ('L1', 'L2', 'L3')], 'html': dpp_html(B, x[d], slug_of, hn)})
    # ---------- the last lecture: simulations ----------
    if S:
        crumbs, ld = B.trail(('Learn', 'learn'), *up_, (nm, root), ('Simulations', su)); desc = f'{len(S)} interactive simulations on {nm}: {"" if solo else "drag the points, "}move the sliders and see every result of the chapter at work. Free, for phone and smart board.'
        if len(desc) > B.DESC_MAX: desc = f'{len(S)} interactive simulations on {nm}: drag the points, move the sliders and see the results of the chapter at work.'
        hero = B.band(crumbs, f'{B.E(nm)}: Simulations', ('Move the sliders' if solo else 'Move the points and the sliders') + ', and see the results of the chapter at work.', ((len(S), 'simulations'), (sum(len(z['tasks']) for z in S), 'small tasks')))
        toc = ''.join(f'<li><a href="#{z["name"]}">{B.E(z["title"])}</a></li>' for z in S)
        secs = ''.join(f'<details class="sim" id="{z["name"]}" data-sim="{z["name"]}"><summary><h2><span class="ln-hn">{i}.</span> {B.E(z["title"])}</h2></summary><p>{B.E(z["text"])}</p><div class="sim-try"><b>Your tasks</b><ol>{"".join(f"<li>{B.E(t)}</li>" for t in z["tasks"])}</ol><p>Theory: <a href="/{L[z["no"]]["url"]}">Lecture {z["no"] + 1}, {B.E(L[z["no"]]["name"])}</a></p></div></details>' for i, z in enumerate(S, 1))
        how = '<p>' + ('' if solo else 'Drag the orange points. ') + 'Move a slider, or press Play. ' + ('Drag the picture itself to turn it in space. ' if code == '12M23' else '') + 'First guess what will happen, then look. Click a title to open its simulation.</p>'
        pn = f'<nav class="ln-pn" aria-label="Previous and next topic"><a class="p" href="/{L[-1]["url"]}" rel="prev">{arrow(-1)}<span><small>Previous Topic</small><b>{B.E(L[-1]["name"])}</b></span></a><a class="n" href="/{"learn" if P is JEE else P.root}"><span><small>Chapter complete</small><b>Choose another chapter</b></span></a></nav>'
        html_ = hero + f'<div class="swrap ln-wrap">{side("sims")}<main id="main" class="ln-main"><article class="ln-art">{how}<details class="ln-toc" open><summary>All simulations</summary><ol>{toc}</ol></details>{secs}</article>{pn}{six(first + rest)}</main></div>'
        lds = [ld, {'@context': 'https://schema.org', '@type': 'LearningResource', 'name': f'{nm}: Simulations', 'url': f'{B.SITE}/{su}', 'description': desc, 'inLanguage': 'en-IN', 'learningResourceType': 'Simulation', 'educationalLevel': P.lvl, 'isAccessibleForFree': True}]
        out.append((su, B.maths_shell(B.page(B.pick_title(f'{nm} Simulations: Interactive {P.tt}', f'{nm} Simulations for {P.tt}', f'{nm}: Simulations'), desc, f'{B.SITE}/{su if not book else f"learn/ncert/{src_sl}/simulations"}', html_, 0, lds, up='/', wide=True))))
    return out, [x['name'] for x in L]

def dq(B, z, slug_of):
    """One question of a DPP: (html, answer, link to its page)."""
    if 'q' in z: return f'<div class="qp-q">{text(z["q"])}</div>' + (options(z['o']) if z.get('o') else ''), text(z['a']), f'<span class="dp-src">{html.escape(z["s"])}</span>' if z.get('s') else ''   # o, s: a question of a paper that is not in the bank, its options and the name of the paper
    if 't' in z:
        import build_textbook as T
        w = BOOKQ(z['t']); q, a = T.parts(w, w['code'], getattr(B, 'VER', 0)); return q, text(z.get('a') or (w['ans'][1] if w['opts'] else w['ans'])), f'<a class="dp-src" href="https://unkganit.com/{w["at"]}">{html.escape(book_label(w))}</a>'
    if re.match(r'(CG|BB|AL)-', z['i']): q, a = practice(B, z['i']); src = ''
    else: q, a, sl = pyq(B, z['i'], slug_of, True); src = f'<a class="dp-src" href="https://unkganit.com/q/{sl}">{html.escape(slug_of["label", z["i"]])}</a>'
    if z.get('m'): q = q.replace('<div class="qp-q">', '<div class="qp-q"><i class="dp-m">One or more correct.</i> ', 1)
    return q, text(z['a']) if z.get('a') else re.search(r'<p class="qp-ans">.*?<b>(.*?)</b></p>', a, re.S)[1], src   # a: the short answer of a written question of a board paper
def dpp_html(B, rows, slug_of, hints=None):
    """The questions of a DPP, page by page, its answer key and hints (learn_pdf.py lays them out)."""
    pages, key, hs = {}, [], []; last = ''; LV = {'L1': 'Easy', 'L2': 'Medium', 'L3': 'A bit tough'}
    for n, z in enumerate(rows, 1):
        q, a, src = dq(B, z, slug_of); h = f'<h2 class="dp-l {z["l"]}">{LV[z["l"]]}</h2>' if z['l'] != last else ''; last = z['l']
        pages[z['p']] = pages.get(z['p'], '') + f'<div class="dp-w">{h}<section class="dp-q"><b class="dp-n">{n}.</b><div>{q}{src}</div></section></div>'; key.append((n, a))
        if hints is not None:
            k = z.get('i') or z.get('t') or hkey(z['q'])
            if z.get('h'): hs.append((n, text(z['h']))); continue   # the hint stands in the chapter file
            if k not in hints: raise SystemExit(f'build_learn: no hint for {k} in learn/hints.json')
            hs.append((n, text(hints[k])))
    return [pages[k] for k in sorted(pages)], key, hs

def build(B):
    man = json.load(open(os.path.join(HERE, 'q-manifest.json'), encoding='utf-8')); slug_of = {}
    for s, r in man.items(): slug_of[r['id']] = s; slug_of['label', r['id']] = r['cp']
    urls, topics, prints = [], {}, []; dpp = json.load(open(os.path.join(HERE, 'learn', 'dpp.json'), encoding='utf-8'))
    for code, sl in B.LEARN.items():
        pages, topics[code] = chapter(B, code, sl, slug_of, dpp, prints)
        for u, h in pages: B.write(u + '.html', h); urls.append(u)
    board = {}   # the chapters for the NCERT exams and ISC (owner's order, 1 Jan 2027): {'12N10': (address, lectures)}
    import board_syllabus as BS, pg_syllabus as P
    for f in sorted(os.listdir(HERE + '/learn')):
        m = re.fullmatch(r'(1[12]N\d+)-([a-z-]+)\.md', f)
        if not m: continue
        for bk in [''] + re.findall(r'(?m)^isc (\w+):', open(f'{HERE}/learn/{f}', encoding='utf-8').read()):
            sl = m[2] if not bk else B.slugify(BS.NAME[bk]); pages, names = chapter(B, m[1], sl, slug_of, dpp, prints, ISC if bk else NCERT, bk); board[bk or m[1]] = (pages[0][0], len(names))
            for u, h in pages:
                B.write(u + '.html', h)
                if not bk or u == pages[0][0]: urls.append(u)   # the ISC lectures name the NCERT lecture as their canonical page: not in the sitemap
    pgd = {}   # the chapters of the exams after graduation (owner's order, 2 Jan 2027): {'JAM9': (address, lectures)}
    for f in sorted(os.listdir(HERE + '/learn')):
        m = re.fullmatch(r'(JAM\d+)-([a-z-]+)\.md', f)
        if not m: continue
        pages, names = chapter(B, m[1], m[2], slug_of, dpp, prints, PGE); pgd[m[1]] = (pages[0][0], len(names))
        for u, h in pages: B.write(u + '.html', h); urls.append(u)
    json.dump(prints, open(os.path.join(HERE, 'learn', '.prints.json'), 'w', encoding='utf-8'), ensure_ascii=False)   # for learn_pdf.py, not committed
    ready = [B.EXAMS[0], B.EXAMS[1]]; soon = [e for e in B.ALL_EXAMS if e not in ready and e[2] not in ('aieee', 'iit-jee')]; cnt = lambda e, c: sum(B.STATS[e[0]]['chapters'].get(c, {}).get('by_year', {}).values())
    nl = sum(len(t) for t in topics.values())
    # ---------- /learn ----------
    PGL = {'iit-jam': 'iit-jam-cuet-pg', 'cuet-pg': 'iit-jam-cuet-pg', 'csir-net': 'net-gate', 'gate': 'net-gate'}; pgl = {k: P.learn_list(k) for k in ('iit-jam-cuet-pg', 'net-gate')}   # exams after graduation (owner's order, 2 Jan 2027): one link for two exams, and NEVER the school notes
    card = lambda e, on: f'<a class="ln-ex1" href="/learn/{B.rslug(e) if on else PGL.get(e[2]) or ("isc" if e[2] == "isc" else "ncert")}">{B.exlogo(e, "/", 52)}<span><b>{B.E(e[1])}</b><small>{f"{len(B.CH)} chapters, {len(topics)} ready" if on else (lambda l: f"{len(l)} chapters, " + (f"{r} ready" if (r := sum(c in pgd for *_, c in l)) else "coming later"))(pgl[PGL[e[2]]]) if e[2] in PGL else "Vectors ready, more chapters follow"}</small></span></a>'
    crumbs, ld = B.trail(('Learn', 'learn')); desc = 'Free lecture-wise maths notes for JEE Main and JEE Advanced: full theory in simple English, exact figures, solved examples and real past questions.'
    body = B.band(crumbs, 'Learn Maths, Lecture by Lecture', 'Complete class notes: theory with proofs, figures, real past questions as examples and DPPs for every topic. First choose your exam.', ((nl, 'lectures ready'), ('Free', 'no login needed')))
    body += '<div class="swrap"><main id="main" class="pg-main">' + B.an_sec('exam', 'Choose your exam', 'JEE Main and JEE Advanced share the same notes. CBSE, KCET, NDA, CUET-UG and IAT follow the NCERT books and share one set. ISC has its own. After graduation, IIT JAM and CUET-PG share one set, and CSIR-NET and GATE share one.', '<div class="ln-exs">' + ''.join(card(e, True) for e in ready) + ''.join(card(e, False) for e in soon) + '</div>')
    body += B.an_sec('how', 'What a lecture holds', 'Every lecture has the same parts. You can also download it as a PDF.', '<ol class="ln-how"><li><b>Theory</b>Definitions and results, each with its reason.</li><li><b>Figures</b>Drawn to scale from exact coordinates.</li><li><b>Solved examples</b>Real past questions. Try first, then open the solution.</li><li><b>Tricks and summary</b>The short ways, and all results in one place.</li><li><b>DPPs</b>Past questions with hints, and for most chapters Non-PYQs too, as PDFs with an answer key.</li></ol>') + '</main></div>'
    B.write('learn.html', B.page(B.pick_title('Learn Maths: Free Lecture Notes for JEE', 'Learn Maths: JEE Lecture Notes'), desc, f'{B.SITE}/learn', body, 0, [ld], up='/', wide=True)); urls.insert(0, 'learn')
    # ---------- /learn/<exam> ----------
    for e in ready:
        rows = {11: '', 12: ''}
        for c in B.CH:
            k = c['code']; q = cnt(e, k); on = k in topics; a = f'<span class="ln-no">{c["no"]}</span><span class="ln-cn"><b>{B.E(B.short(c))}</b><small>{f"{len(topics[k])} lectures" if on else "Notes coming soon"} &middot; {q} {B.E(e[1])} questions</small></span>'
            rows[int(k[:2])] += f'<li><a href="/learn/jee/{B.LEARN[k]}">{a}<em>Start</em></a></li>' if on else f'<li><div class="off">{a}</div></li>'
        crumbs, ld = B.trail(('Learn', 'learn'), (e[1], f'learn/{B.rslug(e)}')); desc = f'{e[1]} maths notes, chapter by chapter: choose a chapter and read its lectures with theory, figures, solved examples and past {e[1]} questions.'
        body = B.band(crumbs, f'{B.E(e[1])}: Learn Maths', 'Choose a chapter. Its contents page shows what every lecture holds and how to study the chapter.', ((len(B.CH), 'chapters'), (len(topics), 'ready to read'), (nl, 'lectures')))
        body += '<div class="swrap"><main id="main" class="pg-main">' + ''.join(B.an_sec(f'class-{k}', f'Class {k} chapters', 'Chapters with a Start button are ready.', f'<ol class="ln-chs">{rows[k]}</ol>') for k in (11, 12)) + '</main></div>'
        u = f'learn/{B.rslug(e)}'; B.write(u + '.html', B.page(B.pick_title(f'{e[1]} Maths Notes, Chapter by Chapter', f'{e[1]} Maths Notes'), desc, f'{B.SITE}/{u}', body, 0, [ld], up='/', wide=True)); urls.append(u)
    # ---------- /learn/ncert and /learn/isc: the chapters of the books (board_syllabus.py); their lectures come later ----------
    for key, name, codes, who, book in (('ncert', 'NCERT', {11: [f'11N{i}' for i in range(1, 15)], 12: [f'12N{i}' for i in range(1, 14)]}, 'CBSE, KCET, NDA, CUET-UG and IAT', 'the NCERT books'), ('isc', 'ISC', {12: [f'12I{i}' for i in range(1, 29)]}, 'ISC Class 12', 'the ISC syllabus')):
        rows = {c: ''.join((f'<li><a href="/{board[x][0]}"><span class="ln-no">{i}</span><span class="ln-cn"><b>{B.E(BS.NAME[x])}</b><small>{board[x][1]} lectures</small></span><em>Start</em></a></li>' if x in board else f'<li><div class="off"><span class="ln-no">{i}</span><span class="ln-cn"><b>{B.E(BS.NAME[x])}</b><small>Coming later</small></span></div></li>') for i, x in enumerate(v, 1)) for c, v in codes.items()}
        crumbs, ld = B.trail(('Learn', 'learn'), (name, f'learn/{key}')); desc = f'Free maths notes for {who}, in the chapter order of {book}. Vectors is ready, the other chapters follow.'
        body = B.band(crumbs, f'{name}: Learn Maths', f'Lecture-wise notes for {who}, in the order of {book}.', ((sum(len(v) for v in codes.values()), 'chapters'), ('Free', 'no login needed')))
        body += '<div class="swrap"><main id="main" class="pg-main">' + ''.join(B.an_sec(f'class-{c}', f'Class {c} chapters', 'Chapters with a Start button are ready. The others are being written.', f'<ol class="ln-chs">{r}</ol>') for c, r in rows.items()) + '</main></div>'
        B.write(f'learn/{key}.html', B.page(B.pick_title(f'{name} Maths Notes, Chapter by Chapter', f'{name} Maths Notes'), desc, f'{B.SITE}/learn/{key}', body, 0, [ld], up='/', wide=True)); urls.append(f'learn/{key}')
    # ---------- /learn/iit-jam-cuet-pg and /learn/net-gate: one link for two exams, each chapter says which exam asks it; the lectures come when the owner orders them ----------
    for key, a, b, why in (('iit-jam-cuet-pg', 'IIT JAM', 'CUET-PG', 'the two entrance exams for M.Sc. Mathematics'), ('net-gate', 'CSIR-NET', 'GATE', 'the exams for Ph.D., JRF and M.Tech.')):
        l = pgl[key]; n2 = sum(' and ' in w for _, w, _ in l); on = [n for n, _, c in l if c in pgd]; two = f'{a} and {b}'; crumbs, ld = B.trail(('Learn', 'learn'), (two, f'learn/{key}'))
        rows = ''.join((f'<li><a href="/{pgd[c][0]}"><span class="ln-no">{i}</span><span class="ln-cn"><b>{B.E(n)}</b><small>{pgd[c][1]} lectures &middot; {B.E(w)}</small></span><em>Start</em></a></li>' if c in pgd else f'<li><div class="off"><span class="ln-no">{i}</span><span class="ln-cn"><b>{B.E(n)}</b><small>{B.E(w)}</small></span></div></li>') for i, (n, w, c) in enumerate(l, 1)); ex = [e for e in B.PG if PGL[e[2]] == key]
        desc = f'{two} Mathematics: all {len(l)} chapters in one list, with the exam that asks each chapter.' + (f' Lecture notes ready: {" and ".join(on)}.' if on else f' For {why}.')
        body = B.band(crumbs, f'{two}: Learn Maths', f'One list for {why.rstrip(".")}. Every chapter says which exam asks it.', ((len(l), 'chapters'), (n2, 'in both exams')))
        body += '<div class="swrap"><main id="main" class="pg-main">' + B.an_sec('chapters', 'Chapters', f'{n2} chapters are asked in both exams: study them once. ' + ('The chapters with a Start button are ready. The others are being written.' if on else 'The lectures are coming later.'), f'<ol class="ln-chs">{rows}</ol>') + B.an_sec('exams', 'The two exams', 'Pattern, dates, syllabus and marking scheme of each exam.', '<div class="ln-exs">' + ''.join(f'<a class="ln-ex1" href="/{B.xdir(e)}">{B.exlogo(e, "/", 52)}<span><b>{B.E(e[1])}</b><small>Basic Info, syllabus{", past questions" if e in B.Q_EXAMS else ""}</small></span></a>' for e in ex) + '</div>') + '</main></div>'
        B.write(f'learn/{key}.html', B.page(B.pick_title(f'{two} Maths: Chapters to Study', f'{two} Maths'), desc, f'{B.SITE}/learn/{key}', body, 0, [ld], up='/', wide=True)); urls.append(f'learn/{key}')
    B.write('learn/jee.html', B.redirect_page('learn', 1, 'Learn Maths'))
    return urls
