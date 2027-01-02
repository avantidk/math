"""Textbook Solutions (owner's orders, 1 Jan 2027; v1303). Called by build_seo.py main(); B = the names of build_seo.py.
  /textbook-solutions                                    the books and their chapters
  /textbook-solutions/<book>/class-<n>/<chapter>         one chapter: the book's own numbering and wording of the questions, with OUR OWN solutions and figures
Source of a chapter: textbook/<book>-<code>.txt and textbook/tbfigs_<code>.py (chapters without these files say "coming later").
Format:  "== section | address | small words", then the questions:  "Ex 5 | 2 L1" or "Q 5 | 2 L1" (subtopic number of board_syllabus.py, level); the question; options as lines "(A) ..."; qfig: figure of the question; note: our remark
about a misprint; "S:" and the solution, one step per line; sfig: figure of the solution; ans: the answer; chk: a sum in Python that must be true (python3 build_textbook.py check; needs sympy).
Shorthand: $..$ = formula, @a = vector a, @AB = vector AB, #i = unit vector i, <2,-1,1> = 2i - j + k, [[a,b,c;d,e,f]] = determinant with the first row i, j, k.
SHOW_TEXT = False hides the wording of the book on every page at once (the numbers, solutions and figures stay): for the case that the publisher objects. Never copy the book's theory, solutions or pictures.
Ids: N-Ex5, N-10.2-6, N-M-5 (NCERT), E-Ex5, E-12 (Exemplar); the lectures and the Non-PYQs DPPs of /learn/ncert and /learn/isc read the questions from here (load())."""
import html, importlib, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SHOW_TEXT = True
BOOKS = [('ncert', 'NCERT', 'Examples, exercises and the miscellaneous exercise', 'N'), ('ncert-exemplar', 'NCERT Exemplar', 'Solved examples and the exercise: short answer, long answer and objective questions', 'E')]
NAMES = {'ncert': 'NCERT Mathematics, Class 12, Part II', 'ncert-exemplar': 'NCERT Exemplar Problems, Mathematics, Class 12'}

def vec(m):
    o = ''
    for c, u in zip(m[1].split(','), 'ijk'):
        c = c.strip()
        if c != '0': s = '' if c == '1' else '-' if c == '-1' else c; o += ('+' if o and not s.startswith('-') else '') + s + rf'\hat{{{u}}}'
    return o
def tex(t):
    t = re.sub(r'<(-?\d+,-?\d+,-?\d+)>', vec, t)
    t = re.sub(r'\[\[(.*?)\]\]', lambda m: r'\begin{vmatrix}\hat i&\hat j&\hat k\\' + r'\\'.join(r.replace(',', '&') for r in m[1].split(';')) + r'\end{vmatrix}', t)
    t = re.sub(r'@([A-Z]{2})', r'\\overrightarrow{\1}', t); t = re.sub(r'@(\w)', r'\\vec{\1}', t); return re.sub(r'#([ijk])', r'\\hat{\1}', t).replace('\\imath', 'i')
def line(t): return re.sub(r'\$(.*?)\$', lambda m: '\\(' + tex(m[1]) + '\\)', t)
def load(book, code):
    """[(section, address, words, [question])] of a chapter; question = {id, no, sub, lv, q, opts, qfig, note, sol, sfig, ans, chk}."""
    out = []; z = None; pre = {b[0]: b[3] for b in BOOKS}[book]; n = ''
    for l in open(f'{HERE}/textbook/{book}-{code}.txt', encoding='utf-8'):
        l = l.rstrip('\n'); m = re.match(r'(Ex|Q) (\d+) \| (\d) (L\d)$', l); k = re.match(r'(qfig|sfig|ans|note|chk): (.*)', l)
        if not l.strip() or l[0] == '#' and not m and not l.startswith('#i'): continue
        if l.startswith('== '): t, a, w = l[3:].split(' | '); n = 'Ex' if 'xample' in t and 'Miscellaneous Ex' != t[:16] or 'Examples' in t else '-M-' if t.startswith('Misc') else '-' if pre == 'E' else '-' + t.split()[1] + '-'; out.append((t, a, w, []))
        elif m: z = {'id': pre + ('-Ex' if n == 'Ex' else n) + m[2], 'no': ('Example ' if m[1] == 'Ex' else 'Question ') + m[2], 'sub': int(m[3]), 'lv': m[4], 'q': [], 'opts': [], 'sol': None}; out[-1][3].append(z)
        elif k: z[k[1]] = k[2] if k[1] in ('chk', 'qfig', 'sfig') else line(k[2])
        elif l == 'S:': z['sol'] = []
        elif z['sol'] is not None: z['sol'].append(line(l))
        elif re.match(r'\([A-D]\) ', l): z['opts'].append(line(l[4:]))
        else: z['q'].append(line(l))
    return out
def every(code): return {z['id']: {**z, 'book': b[0], 'sec': s[0], 'at': f'textbook-solutions/{b[0]}/class-{code[:2]}/{{}}#{anchor(z["id"])}'} for b in BOOKS if os.path.exists(f'{HERE}/textbook/{b[0]}-{code}.txt') for s in load(b[0], code) for z in s[3]}
def anchor(i): return i.split('-', 1)[1].replace('.', '-').lower() if i[2:3] == 'E' else 'q-' + i.split('-', 1)[1].replace('.', '-').lower()
bold = lambda s: re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', html.escape(s, quote=False))
def figure(name, code, alt, ver, cls='qp-fig'):
    sys.path[:0] = [p for p in (HERE, HERE + '/textbook') if p not in sys.path]; svg = importlib.import_module('tbfigs_' + code).F[name].svg(); f = f'img/textbook/{code.lower()}/{name}.svg'
    if not os.path.exists(f) or open(f, encoding='utf-8').read() != svg: os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf-8').write(svg)
    w, h = re.search(r'viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"', svg).groups(); return f'<img class="{cls}" src="/{f}?v={ver}" width="{round(float(w))}" height="{round(float(h))}" alt="{html.escape(alt)}" loading="lazy">'
def parts(z, code, ver):
    """(question, answer and solution) as HTML: also for the solved examples and DPPs of /learn."""
    from build_questions import opt_mode
    q = '<br>'.join(bold(x) for x in z['q']) if SHOW_TEXT else f'Read {z["no"]} in your copy of the book.'
    op = (f'<div class="qp-opts {opt_mode(z["opts"])}" data-opts style="--opts-n:{len(z["opts"])}">' + ''.join(f'<div class="qp-opt"><b>{"ABCD"[k]}</b><span>{bold(x)}</span></div>' for k, x in enumerate(z['opts'])) + '</div>') if z['opts'] and SHOW_TEXT else ''
    nt = f'<p class="tb-note"><b>Note:</b> {bold(z["note"])}</p>' if z.get('note') else ''
    s = ''.join(f'<p class="ln-l">{bold(x)}</p>' for x in z['sol']) + (figure(z['sfig'], code, f'Figure for the solution of {z["no"]}', ver) if z.get('sfig') else '')
    fq = figure(z['qfig'], code, f'Figure for {z["no"]}', ver) if z.get('qfig') else ''
    return f'<div class="qp-q">{q}</div>{fq}{op}', f'{nt}<div class="tb-s">{s}</div><p class="qp-ans">Answer: <b>{bold(z["ans"])}</b></p>'

def chapter(B, book, name, code, cl, i, nm, learn):
    """The page of one chapter."""
    S = load(book, code); u = f'textbook-solutions/{book}/class-{cl}/{B.slugify(nm)}'; no = sum(len(s[3]) for s in S); ex = sum(z['no'].startswith('Ex') for s in S for z in s[3]); src = NAMES[book]
    crumbs, ld = B.trail(('Textbook Solutions', 'textbook-solutions'), (f'{name} Class {cl}', f'textbook-solutions#{book}-class-{cl}'), (nm, u)); fg = sum(bool(z.get('qfig')) + bool(z.get('sfig')) for s in S for z in s[3])
    def one(z):
        q, a = parts(z, code, B.VER); st = learn and learn(z['sub'])
        return f'<article class="ln-q tb-q" id="{anchor(z["id"])}"><p class="ln-src"><b>{z["no"]}</b>{f"<a href=\"/{st[0]}\">{B.E(st[1])}</a>" if st else ""}</p>{q}<details class="ln-a"><summary>Show solution</summary><div>{a}</div></details></article>'
    nav = ''.join(f'<li><a href="#{a}"><b>{B.E(t)}</b><small>{len(q)} {"examples" if q[0]["no"][0] == "E" else "questions"}</small></a></li>' for t, a, w, q in S); oth = [b for b in BOOKS if b[0] != book and os.path.exists(f'{HERE}/textbook/{b[0]}-{code}.txt')]
    side = f'<nav class="ln-side" aria-label="Exercises of {B.E(nm)}"><button type="button" class="ln-tg" aria-expanded="false"><span>Exercises</span>All exercises</button><p class="ln-st">Chapter {i}: {B.E(nm)}</p><ol>{nav}</ol></nav>'
    more = ''.join(f'<a href="/textbook-solutions/{b[0]}/class-{cl}/{B.slugify(nm)}"><b>{b[1]}: {B.E(nm)}</b></a>' for b in oth) + (f'<a href="/learn/ncert/{B.slugify(nm)}"><b>Learn {B.E(nm)}</b></a>' if learn else '') + ''.join(f'<a href="/{B.pyqs_url(e, code)}"><b>{e[0]} {B.E(nm)} PYQs</b></a>' for e in B.CH_EXAMS if e[0] in ('CBSE', 'KCET', 'NDA', 'CUET-UG', 'CUET'))
    body = B.band(crumbs, f'{B.E(nm)}: {name} Solutions', f'Chapter {i} of Class {cl} Mathematics, in the numbering of the book. The solutions and figures are our own.', ((ex, 'solved examples'), (no - ex, 'questions'), (fg, 'figures'), ('Free', 'no login needed')))
    body += (f'<div class="swrap ln-wrap">{side}<main id="main" class="ln-main"><article class="ln-art"><p>Try each question first. Then open the solution and compare your steps.</p>' + ''.join(B.fold(a, B.E(t), ''.join(one(z) for z in q), k == 0, small=B.E(w)) for k, (t, a, w, q) in enumerate(S))
             + f'<p class="tb-src">The questions are quoted from the textbook <b>{B.E(src)}</b>, Chapter {i}. The book is published by the National Council of Educational Research and Training (NCERT), which holds the copyright. You can read the whole book free of charge on ncert.nic.in. This website is not connected with NCERT. All solutions, notes and figures here are our own.</p></article>'
             + f'<section class="qp-cta mbox"><h2>Study this chapter further</h2><p class="mbox-g">{more}</p></section></main></div>')
    desc = f'{name} solutions for Class {cl} Maths Chapter {i}, {nm}: all {ex} examples and {no - ex} questions solved step by step, with figures. Free, no login.'
    lds = [ld, {'@context': 'https://schema.org', '@type': 'LearningResource', 'name': f'{name} Solutions: {nm}', 'url': f'{B.SITE}/{u}', 'description': desc, 'inLanguage': 'en-IN', 'learningResourceType': 'Solutions', 'educationalLevel': f'Class {cl}', 'isAccessibleForFree': True, 'isBasedOn': {'@type': 'Book', 'name': src, 'publisher': 'National Council of Educational Research and Training'}}]
    t = [f'{name} Solutions Class {cl} Maths Chapter {i} {nm}', f'{name} Class {cl} Maths {nm} Solutions', f'{name} Solutions: {nm}, Class {cl}', f'{name} {nm} Solutions']
    B.write(u + '.html', B.maths_shell(B.page(B.pick_title(*t), desc, f'{B.SITE}/{u}', body, 0, lds, up='/', wide=True))); return u, no

def build(B):
    import board_syllabus as BS
    urls = ['textbook-solutions']; crumbs, ld = B.trail(('Textbook Solutions', 'textbook-solutions')); desc = 'NCERT and NCERT Exemplar maths solutions for Class 11 and 12, question by question in the numbering of the book, with every step and our own figures.'
    import build_learn; BL = build_learn.BOARD; sec = ''; total = 0
    for key, name, what, _ in BOOKS:
        for cl, n in ((12, 13), (11, 14)):
            li = ''; here = 0
            for i in range(1, n + 1):
                code = f'{cl}N{i}'; nm = BS.NAME[code]; done = os.path.exists(f'{HERE}/textbook/{key}-{code}.txt')
                if done: u, k = chapter(B, key, name, code, cl, i, nm, (lambda n, c=code: BL.get((c, n))) if (code, 1) in BL else None); urls.append(u); total += k; here += 1
                a = f'<span class="ln-no">{i}</span><span class="ln-cn"><b>{B.E(nm)}</b><small>{f"{k} examples and questions solved" if done else "Coming later"}</small></span>'
                li += f'<li><a href="/{u}">{a}<em>Open</em></a></li>' if done else f'<li><div class="off">{a}</div></li>'
            sec += B.fold(f'{key}-class-{cl}', f'<span class="ln-no">{cl}</span><span class="tb-bk">{name} Class {cl}<small>{n} chapters, {f"{here} ready" if here else "coming later"}<i>. {what}.</i></small></span>', f'<ol class="ln-chs">{li}</ol>', cls='tb-book')
    # owner's order, 2 Jan 2027: all books on one screen, closed; a click opens the chapters. Beside them: share and the Learn pages.
    done_ = lambda d: [(f'{d}/{x[:-5]}', B.E(open(f'{HERE}/../../learn/{d}/{x}', encoding='utf-8').read().split('<h1>')[1].split('</h1>')[0].split(':')[0])) for x in sorted(os.listdir(f'{HERE}/../../learn/{d}'), key=lambda x: x[:-5]) if x.endswith('.html')]
    lk = ''.join(f'<h3><a href="/learn/{h}">{t}</a></h3><ul>' + ''.join(f'<li><a href="/learn/{u}">{x}</a></li>' for u, x in done_(d)) + '</ul>' for t, h, d in (('JEE Main and Advanced', 'jee-main', 'jee'), ('CBSE and NCERT exams', 'ncert', 'ncert'), ('ISC', 'isc', 'isc')))
    side = f'<aside class="pg-side pq-side tb-side" aria-label="Sidebar"><div class="side-box side-share"><h2 class="side-title">Share this page</h2><div class="share" data-share></div></div><div class="side-box"><h2 class="side-title">Learn (Tutorials)</h2><p>Full class notes with solved examples and DPPs.</p>{lk}<a class="side-more" href="/learn">All chapters of Learn &rarr;</a></div></aside>'
    body = B.band(crumbs, 'Textbook Solutions', 'NCERT and NCERT Exemplar maths, question by question in the numbering of the book. Our own solutions, with every step.', ((total, 'questions solved'), (len(BOOKS), 'books'), ('Free', 'no login needed')))
    body += f'<div class="swrap tb-hub"><main id="main" class="pg-main">{sec}</main>{side}</div>'
    B.write('textbook-solutions.html', B.page(B.pick_title('NCERT and Exemplar Maths Solutions, Class 11 and 12', 'NCERT and Exemplar Maths Solutions', 'NCERT Maths Solutions'), desc, f'{B.SITE}/textbook-solutions', body, 0, [ld], up='/', wide=True))
    return urls

if __name__ == '__main__' and sys.argv[1:] == ['check']:   # the sums of the chk: lines, and nothing left out
    from sympy import sqrt, Rational, acos, pi, simplify, S as _S
    env = dict(sqrt=sqrt, Rational=Rational, acos=acos, pi=pi, simplify=simplify, add=lambda a, b: tuple(x + y for x, y in zip(a, b)), sub=lambda a, b: tuple(x - y for x, y in zip(a, b)), mul=lambda k, a: tuple(k * x for x in a), dot=lambda a, b: sum(x * y for x, y in zip(a, b)),
               cross=lambda a, b: (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]), n=lambda *a: sqrt(sum(_S(x) ** 2 for x in a)))
    bad = ok = 0
    for f in sorted(os.listdir(HERE + '/textbook')):
        m = re.fullmatch(r'(ncert|ncert-exemplar)-(\w+)\.txt', f)
        if not m: continue
        ids = []
        for s in load(*m.groups()):
            print(f, s[0], len(s[3]), s[3][0]['id'], s[3][-1]['id'])
            for z in s[3]:
                ids.append(z['id'])
                if not z['q'] or not z['sol'] or not z.get('ans') or len(z['opts']) not in (0, 4) or re.search(r'[@$]|#[ijk]|\[\[', ' '.join(z['q'] + z['opts'] + z['sol'] + [z['ans']])): bad += 1; print('CHECK', z['id'])
                if z['opts'] and not re.match(r'\([A-D]\)', z['ans']): bad += 1; print('ANSWER', z['id'])
                if 'chk' in z:
                    ok += 1
                    if not eval(z['chk'], env): bad += 1; print('WRONG', z['id'], z['chk'])
        if len(ids) != len(set(ids)): bad += 1; print('an id twice')
    print(ok, 'sums right' if not bad else f'sums, {bad} faults'); sys.exit(bool(bad))
