"""Learn: lecture-wise class notes (owner's order, 30 Dec 2026, v1291). Called by build_seo.py main(); B = the names of build_seo.py.
  /learn                       choose an exam
  /learn/<exam>                the chapters of the exam (JEE Main, JEE Advanced)
  /learn/jee/<chapter>         lecture 1; /learn/jee/<chapter>/<topic> the others: lectures on the left, notes on the right, previous / next topic, the box with six buttons
Source of a chapter: learn/<code>-<slug>.md (text) and learn/figs_<code>.py (its figures, drawn with geo.py from exact coordinates).
One lecture = "# <number of the subtopic in jee-subtopics.json> | <name>". Inside it: "> aim", "## heading", "- item", "1. item", \\[ formula \\], **bold**, and the blocks
def: / thm: / note: <title> ... end;  ex: <title> / question / sol: / steps ... end;  sum: ... end;  try: question || answer ... end;  fig: <name> | caption;  pyq: <question ids>.
The questions of "pyq:" (2 or 3 real past-paper questions) are read from their own /q/ pages, so run build_questions.py first. No solved example may repeat one of them."""
import os, re, json, importlib, sys, html
HERE = os.path.dirname(os.path.abspath(__file__))

def parse(path):
    out = []
    for part in re.split(r'(?m)^# ', open(path, encoding='utf-8').read())[1:]:
        head, body = part.split('\n', 1); n, name = head.split(' | '); out.append({'n': int(n), 'name': name.strip(), 'src': body})
    return out

def text(s):
    """Inline text: escaped, **bold**; formulas stay as TeX for q.js."""
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', html.escape(s, quote=False))
def flow(src):
    """Paragraphs, lists and display formulas."""
    o, buf, lst = [], [], None
    def para():
        if buf: o.append('<p>' + text(' '.join(buf)) + '</p>'); buf.clear()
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

def pyq(B, i, slug_of):
    sl = slug_of.get(i)
    if not sl or not os.path.exists(f'q/{sl}.html'): raise SystemExit(f'build_learn: {i} has no question page (run build_questions.py first)')
    h = open(f'q/{sl}.html', encoding='utf-8').read(); q = re.search(r'<div class="qp-q">.*?(?=</article>)', h, re.S)[0]; a = re.search(r'<p class="qp-ans">.*?(?=</article>)', h, re.S)[0]
    return (f'<article class="ln-q"><p class="ln-src"><a href="/q/{sl}">{B.E(slug_of["label", i])}</a></p>{q}<details class="ln-a"><summary>Show answer and solution</summary><div>{a}</div></details></article>')

def lesson(B, src, figs, slug_of, sl):
    """The notes of one lecture and what it holds: (html, aims, figures, examples, questions)."""
    o, aims, n = [], [], {'fig': 0, 'ex': 0, 'pyq': 0}; lines = src.split('\n'); i = 0; buf = []
    def put():
        if any(x.strip() for x in buf): o.append(flow('\n'.join(buf)))
        buf.clear()
    LABEL = {'def': 'Definition', 'thm': 'Result', 'note': 'Take care'}
    while i < len(lines):
        s = lines[i]; m = re.match(r'(def|thm|note|ex|sum|try|fig|pyq):\s*(.*)', s)
        if s.startswith('> '): aims.append(text(s[2:]))
        elif s.startswith('## '): put(); t = s[3:]; o.append(f'<h2 id="{B.slugify(t)}">{text(t)}</h2>')
        elif m and m[1] == 'fig':
            put(); k, cap = [x.strip() for x in m[2].split('|', 1)]; svg = figs[k].svg(); n['fig'] += 1; f = f'img/learn/{sl}/{k}.svg'
            if not os.path.exists(f) or open(f, encoding='utf-8').read() != svg: os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf-8').write(svg)
            w, h = re.search(r'viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"', svg).groups(); alt = re.sub(r'\s+', ' ', re.sub(r'\\\(|\\\)|\\[a-z]+|[{}$]', ' ', cap)).strip()
            o.append(f'<figure class="ln-fig"><img src="/{f}?v={B.VER}" width="{round(float(w))}" height="{round(float(h))}" alt="{B.E(alt)}" loading="lazy"><figcaption>{text(cap)}</figcaption></figure>')
        elif m and m[1] == 'pyq':
            put(); ids = m[2].split(); n['pyq'] += len(ids)
            o.append('<h2 id="jee-questions">Questions asked in JEE</h2><p>Try each question first. Then open the solution and compare your steps.</p>' + ''.join(pyq(B, x, slug_of) for x in ids))
        elif m:
            put(); kind, title = m[1], m[2]; body = []; i += 1
            while lines[i].strip() != 'end': body.append(lines[i]); i += 1
            if kind == 'ex':
                k = next(j for j, x in enumerate(body) if x.strip() == 'sol:'); n['ex'] += 1
                steps = ''.join(f'<p>{text(x)}</p>' if not x.startswith('\\[') else f'<div class="ln-eq">{text(x)}</div>' for x in body[k + 1:] if x.strip())
                o.append(f'<section class="ln-b ln-ex"><h3><span>Example {n["ex"]}</span>{text(title)}</h3>{flow(chr(10).join(body[:k]))}<div class="ln-sol"><b class="ln-sl">Solution</b>{steps}</div></section>')
            elif kind == 'sum': o.append(f'<h2 id="summary">Summary</h2><section class="ln-b ln-sum">{flow(chr(10).join(body))}</section>')
            elif kind == 'try':
                q = [x.split(' || ') for x in body if x.strip()]
                o.append('<h2 id="practice">Now try these</h2><ol class="ln-try">' + ''.join(f'<li><p>{text(a)}</p><details class="ln-a"><summary>Show answer</summary><div>{text(b)}</div></details></li>' for a, b in q) + '</ol>')
            else: o.append(f'<section class="ln-b ln-{kind}"><h3><span>{LABEL[kind]}</span>{text(title)}</h3>{flow(chr(10).join(body))}</section>')
        else: buf.append(s)
        i += 1
    put()
    return ''.join(o), aims, n

def chapter(B, code, sl, slug_of):
    """All lecture pages of a chapter: [(address, html)]."""
    sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, 'learn')); figs = importlib.import_module('figs_' + code).F
    L = parse(os.path.join(HERE, 'learn', f'{code}-{sl}.md')); names = dict(B.subtopics(code))
    ch = next(c for c in B.CH if c['code'] == code); nm = B.short(ch); root = f'learn/jee/{sl}'; out = []
    for x in L:
        if names.get(f'JEE-{code}.{x["n"]}') != x['name']: raise SystemExit(f'build_learn: {code} lecture "{x["name"]}" is not the subtopic {x["n"]} ({names.get(f"JEE-{code}.{x["n"]}")})')
    if len(L) != len(names): raise SystemExit(f'build_learn: {code} has {len(names)} subtopics and {len(L)} lectures')
    for k, x in enumerate(L): x['url'] = root if k == 0 else f'{root}/{B.topic_slug(x["name"])}'
    arrow = lambda d: B.svg('<path d="M15 5l-7 7 7 7"/>' if d < 0 else '<path d="M9 5l7 7-7 7"/>', 18)
    main, adv = B.EXAMS[0], B.EXAMS[1]
    for k, x in enumerate(L):
        body, aims, n = lesson(B, x['src'], figs, slug_of, sl)
        toc = ''.join(f'<li><a href="#{i}">{t}</a></li>' for i, t in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body))
        side = ''.join(f'<li><a href="/{y["url"]}"{" class=\"on\" aria-current=\"page\"" if y is x else ""}><small>Lecture {j + 1}</small><b>{B.E(y["name"])}</b></a></li>' for j, y in enumerate(L))
        pv, nx = L[k - 1] if k else None, L[k + 1] if k + 1 < len(L) else None
        pn = ('<nav class="ln-pn" aria-label="Previous and next topic">' + (f'<a class="p" href="/{pv["url"]}" rel="prev">{arrow(-1)}<span><small>Previous Topic</small><b>{B.E(pv["name"])}</b></span></a>' if pv else '<span></span>')
              + (f'<a class="n" href="/{nx["url"]}" rel="next"><span><small>Next Topic</small><b>{B.E(nx["name"])}</b></span>{arrow(1)}</a>' if nx else '<a class="n" href="/learn"><span><small>Chapter complete</small><b>Choose another chapter</b></span></a>') + '</nav>')
        t = f'&amp;topic={B.topic_slug(x["name"])}'; mu, au = B.pyqs_url(main, code), B.pyqs_url(adv, code)
        btn = [(f'/{mu}{t}', f'{x["name"]} PYQs'), (f'/{mu}', f'JEE Main {nm} PYQs'), (f'/{au}', f'JEE Advanced {nm} PYQs'), (f'/dashboard#d/handouts/{code}', f'{nm} Handouts'), (f'/maths/{sl}', f'{nm} Analysis'), ('/learn', 'All Chapters')]
        box = '<section class="qp-cta mbox"><h2>Want to practise this topic?</h2><p class="mbox-g">' + ''.join(f'<a href="{h}"><b>{B.E(b)}</b></a>' for h, b in btn) + '</p></section>'
        crumbs, ld = B.trail(('Learn', 'learn'), (nm, root), *(((x['name'], x['url']),) if k else ()))
        title = B.pick_title(f'{x["name"]}: {nm} Notes for JEE Maths', f'{x["name"]}: {nm} Notes for JEE', f'{x["name"]}: {nm} Notes', f'{x["name"]} Notes')
        desc = f'Lecture {k + 1} of {len(L)} on {nm} for JEE Main and Advanced: {x["name"]}, with theory, {n["fig"]} figures, {n["ex"]} solved examples and {n["pyq"]} past questions.'
        if len(desc) > B.DESC_MAX: desc = f'{nm}, lecture {k + 1} for JEE: {x["name"]}, with theory, {n["fig"]} figures, {n["ex"]} solved examples and {n["pyq"]} past questions.'
        hero = B.band(crumbs, B.E(x['name']), f'{B.E(nm)} for JEE Main and JEE Advanced: complete class notes.', ((f'{k + 1} of {len(L)}', 'lecture'), (n['fig'], 'figures'), (n['ex'], 'solved examples'), (n['pyq'], 'JEE questions')))
        html_ = (hero + f'<div class="swrap ln-wrap"><nav class="ln-side" aria-label="Lectures of {B.E(nm)}"><button type="button" class="ln-tg" aria-expanded="false"><span>Lecture {k + 1} of {len(L)}</span>All lectures</button><p class="ln-st">{B.E(nm)}: {len(L)} lectures</p><ol>{side}</ol></nav>'
                 f'<main id="main" class="ln-main"><article class="ln-art"><section class="ln-aim"><h2>In this lecture you will learn to</h2><ul>{"".join(f"<li>{a}</li>" for a in aims)}</ul></section><details class="ln-toc"><summary>Parts of this lecture</summary><ol>{toc}</ol></details>{body}</article>{pn}{box}</main></div>')
        lds = [ld, {'@context': 'https://schema.org', '@type': 'LearningResource', 'name': f'{x["name"]}: {nm}', 'url': f'{B.SITE}/{x["url"]}', 'description': desc, 'inLanguage': 'en-IN', 'learningResourceType': 'Lecture notes', 'educationalLevel': 'JEE Main, JEE Advanced', 'isAccessibleForFree': True}]
        out.append((x['url'], B.maths_shell(B.page(title, desc, f'{B.SITE}/{x["url"]}', html_, 0, lds, up='/', wide=True))))
    return out, [x['name'] for x in L]

def build(B):
    man = json.load(open(os.path.join(HERE, 'q-manifest.json'), encoding='utf-8')); slug_of = {}
    for s, r in man.items(): slug_of[r['id']] = s; slug_of['label', r['id']] = r['cp']
    urls, topics = [], {}
    for code, sl in B.LEARN.items():
        pages, topics[code] = chapter(B, code, sl, slug_of)
        for u, h in pages: B.write(u + '.html', h); urls.append(u)
    ready = [B.EXAMS[0], B.EXAMS[1]]; soon = [e for e in B.ALL_EXAMS if e not in ready]; cnt = lambda e, c: sum(B.STATS[e[0]]['chapters'].get(c, {}).get('by_year', {}).values())
    nl = sum(len(t) for t in topics.values())
    # ---------- /learn ----------
    card = lambda e, on: (f'<a class="ln-ex1" href="/learn/{B.rslug(e)}">' if on else '<div class="ln-ex1 off">') + f'{B.exlogo(e, "/", 52)}<span><b>{B.E(e[1])}</b><small>{f"{len(B.CH)} chapters, {len(topics)} ready" if on else "Notes coming later"}</small></span>' + ('</a>' if on else '</div>')
    crumbs, ld = B.trail(('Learn', 'learn')); desc = 'Free lecture-wise maths notes for JEE Main and JEE Advanced: full theory in simple English, exact figures, solved examples and real past questions.'
    body = B.band(crumbs, 'Learn Maths, Lecture by Lecture', 'Complete class notes: theory with proofs, figures, solved examples and real JEE questions. First choose your exam.', ((nl, 'lectures ready'), ('Free', 'no login needed')))
    body += '<div class="swrap"><main id="main" class="pg-main">' + B.an_sec('exam', 'Choose your exam', 'JEE Main and JEE Advanced share the same notes. Notes for the other exams come later.', '<div class="ln-exs">' + ''.join(card(e, True) for e in ready) + ''.join(card(e, False) for e in soon) + '</div>')
    body += B.an_sec('how', 'What a lecture holds', 'Every lecture has the same parts, in this order.', '<ol class="ln-how"><li><b>Theory</b>Definitions and results, each with its reason.</li><li><b>Figures</b>Drawn to scale from exact coordinates.</li><li><b>Solved examples</b>From easy to the level of the exam.</li><li><b>JEE questions</b>Two or three real past questions with solutions.</li><li><b>Practice</b>Short questions with answers.</li></ol>') + '</main></div>'
    B.write('learn.html', B.page(B.pick_title('Learn Maths: Free Lecture Notes for JEE', 'Learn Maths: JEE Lecture Notes'), desc, f'{B.SITE}/learn', body, 0, [ld], up='/', wide=True)); urls.insert(0, 'learn')
    # ---------- /learn/<exam> ----------
    for e in ready:
        rows = {11: '', 12: ''}
        for c in B.CH:
            k = c['code']; q = cnt(e, k); on = k in topics; a = f'<span class="ln-no">{c["no"]}</span><span class="ln-cn"><b>{B.E(B.short(c))}</b><small>{f"{len(topics[k])} lectures" if on else "Notes coming soon"} &middot; {q} {B.E(e[1])} questions</small></span>'
            rows[int(k[:2])] += f'<li><a href="/learn/jee/{B.LEARN[k]}">{a}<em>Start</em></a></li>' if on else f'<li><div class="off">{a}</div></li>'
        crumbs, ld = B.trail(('Learn', 'learn'), (e[1], f'learn/{B.rslug(e)}')); desc = f'{e[1]} maths notes, chapter by chapter: choose a chapter and read its lectures with theory, figures, solved examples and past {e[1]} questions.'
        body = B.band(crumbs, f'{B.E(e[1])}: Learn Maths', 'Choose a chapter. Its lectures open with the list of topics on the left and the notes on the right.', ((len(B.CH), 'chapters'), (len(topics), 'ready to read'), (nl, 'lectures')))
        body += '<div class="swrap"><main id="main" class="pg-main">' + ''.join(B.an_sec(f'class-{k}', f'Class {k} chapters', 'Chapters with a Start button are ready.', f'<ol class="ln-chs">{rows[k]}</ol>') for k in (11, 12)) + '</main></div>'
        u = f'learn/{B.rslug(e)}'; B.write(u + '.html', B.page(B.pick_title(f'{e[1]} Maths Notes, Chapter by Chapter', f'{e[1]} Maths Notes'), desc, f'{B.SITE}/{u}', body, 0, [ld], up='/', wide=True)); urls.append(u)
    B.write('learn/jee.html', B.redirect_page('learn', 1, 'Learn Maths'))
    return urls
