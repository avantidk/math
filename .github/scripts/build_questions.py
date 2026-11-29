#!/usr/bin/env python3
"""Single-question public pages: /q/<question id>/ (PILOT).

One page = one question (text, options, answer, solution) for a visitor who arrives from a search engine. A page never links to
another question and never lists questions; "practice more" / "next" lead to the Login pop-up or the signed-in dashboard.

    python3 .github/scripts/build_questions.py <work folder> <question id> [<question id> ...]

<work folder> holds the private files exactly as they are in the bucket (pyq/<chapter>.json, sol/<chapter>.json, np/..., sol-np/...);
it is never committed. Only the generated q/<slug>/index.html (+ the figure) and sitemap-q.xml are.
The address is q/<first words>-<last words>-<6 letters of the id's hash>/ (owner's choice); NOINDEX=1 makes a page noindex."""
import base64, hashlib, json, os, re, subprocess, sys, html
sys.path.insert(0, os.path.dirname(__file__))
import build_seo as B

E = html.escape
INDEX = os.environ.get('NOINDEX') != '1'
CHAPTERS = {c['code']: c for c in B.CH} if 'code' in B.CH[0] else None


def chapter_of(code):
    no = int(re.sub(r'^\d+M', '', code))
    c = next((c for c in B.CH if int(c['no']) == no), None)
    if c is None: raise SystemExit(f'Chapter {code} is not in syllabus.json (out of the syllabus?): no /q/ page is made for it.')
    return c


def load(work, qid):
    for q_dir, s_dir in (('pyq', 'sol'), ('np', 'sol-np')):
        d = os.path.join(work, q_dir)
        for fn in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            rows = json.load(open(os.path.join(d, fn), encoding='utf-8'))
            for r in rows:
                if r['id'] == qid:
                    sp = os.path.join(work, s_dir, fn)
                    sol = json.load(open(sp, encoding='utf-8')).get(qid, '') if os.path.exists(sp) else ''
                    return r, sol
    raise SystemExit(f'question {qid} not found in {work}')



def words_of(text):
    """Plain prose words of a question (maths left out), lower-case ASCII."""
    t = re.sub(r'\\\(.*?\\\)|\\\[.*?\\\]|\{\{.*?\}\}', ' ', text, flags=re.S)
    return re.findall(r"[a-z]{2,}", t.lower())


def make_slug(qid, r):
    """first ~9 and last ~5 prose words of the question (maths left out) + 6 letters of the id's hash; at most ~90 characters."""
    w = words_of(r['question'])
    if len(w) < 6: w = words_of(r.get('topic') or '') + w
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
            d = json.load(open(p, encoding='utf-8'))
            if key in d and d[key].get('svg'): return d[key]['svg']
    return None


def raw_html(strings):
    """LEAN pages: the formulas stay as \\( \\) / \\[ \\] text (escaped) and q.js draws them with the site's own KaTeX in the browser; a page is a few KB, not 50 KB of pre-drawn maths."""
    out = []
    for t in strings:
        t = html.escape(str(t or ''), quote=False)
        t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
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


def opt_mode(opts):
    """Same rule as opts.js (which refines it in the browser): 4 short = 1 row, any very long = 4 rows, else 2x2. Never 3 rows."""
    if not opts: return ''   # numerical / subjective: no options
    n = [len(plain(str(o))) for o in opts]
    if len(opts) == 4 and max(n) <= 14: return 'opts-1row'
    if max(n) > 48 or len(opts) != 4: return 'opts-4row'
    return 'opts-2x2'


def paper_label(r):
    if r.get('source') == 'PYQ' or r.get('year'):
        return f"{r['exam']} {r['year']}", f"{r['paper']}, Q{r['qno']}"
    return 'Practice question', f"{r.get('section') or r.get('book', '')}, Q{r['qno']}"


def build(work, qid):
    r, sol = load(work, qid)
    sol_svg = None
    if isinstance(sol, dict):   # a solution stored with its own picture: {"t": text, "f": {"svg": ...}}
        sol_svg = (sol.get('f') or {}).get('svg'); sol = sol.get('t') or ''
    c = chapter_of(r['chapter_code'])
    is_pyq = bool(r.get('year'))
    exam_h, where = paper_label(r)
    opts = r.get('options') or []
    slug = make_slug(qid, r)
    opts = [str(o) for o in opts]
    qh, sh, *oh = katex([r['question'], sol or ''] + opts)
    # figures: the question's own figure goes where the text says {{figure}} (else under the text); a solution figure where it says {{solfig}}
    figs = {}
    for key, tag in ((qid, 'fig'), (qid + '#sol', 'solfig')):
        svg = (sol_svg if tag == 'solfig' and sol_svg else None) or figure_of(work, key)
        if svg:
            m = re.search(r'href="data:image/(png|jpeg|webp);base64,([^"]+)"', svg); dm = re.search(r'<svg[^>]*?width="(\d+)"[^>]*?height="(\d+)"', svg)
            if m:   # the picture is saved ONCE as a shared file (identical pictures share it) and the page only links to it
                data = base64.b64decode(m.group(2)); ext = {'jpeg': 'jpg'}.get(m.group(1), m.group(1)); fn = hashlib.sha1(data).hexdigest()[:12] + '.' + ext
                os.makedirs('q/f', exist_ok=True)
                if not os.path.exists('q/f/' + fn): open('q/f/' + fn, 'wb').write(data)
                wh = f' width="{dm.group(1)}" height="{dm.group(2)}"' if dm else ''
                alt = 'Figure for this question' if tag == 'fig' else 'Figure for the solution'
                figs[tag] = f'<img class="qp-fig" src="../f/{fn}"{wh} alt="{alt}" loading="lazy">'
    if '{{figure}}' in qh: qh = qh.replace('{{figure}}', figs.get('fig', ''))
    elif 'fig' in figs: qh += figs['fig']
    if '{{solfig}}' in sh: sh = sh.replace('{{solfig}}', figs.get('solfig', ''))
    elif 'solfig' in figs: sh += figs['solfig']
    letters = 'ABCDE'
    opt_html = ''.join(f'<div class="qp-opt"><b>{letters[i]}</b><span>{oh[i]}</span></div>' for i in range(len(opts)))
    ans = str(r.get('answer') if r.get('answer') is not None else '').strip()   # answers can be numbers
    topic = r.get('topic') or ''
    short = B.CH_SHORT.get(c['code'], c['name'])
    h1 = f"{exam_h} {c['name']} question" if is_pyq else f"{c['name']} practice question"
    if is_pyq:
        title = B.pick_title(f"{exam_h} {short} Q{r['qno']} Solution", f"{exam_h} {short} Question", f"{exam_h} {short}")
        tail = f"Practise {c['name']} PYQs free on अंक-IT."
        desc = B.compose(f"{exam_h} math question ({r['paper']}, Q{r['qno']}) on {topic or c['name']}, with the answer and a step-by-step solution.", tail)
        if len(desc) > B.DESC_MAX:   # a very long topic name: say the chapter instead
            desc = B.compose(f"{exam_h} math question ({r['paper']}, Q{r['qno']}) on {c['name']}, with the answer and a step-by-step solution.", tail)
    else:
        title = B.pick_title(f"{short}: {topic} Practice Question" if topic else f"{short} Practice Question", f"{short} Practice Question Solution", f"{short} Practice Question")
        desc = B.compose(f"{c['name']} practice question on {topic or c['name']} ({r.get('difficulty', '')}) with the answer and a step-by-step solution.",
                         f"Practise {c['name']} questions free on अंक-IT.")
    cu = f"{B.SITE}/q/{slug}/"
    crumbs = f'<a href="../../">Home</a> &rsaquo; <a href="../../maths/">Maths</a> &rsaquo; <a href="../../maths/{B.slug(c)}/">{E(c["name"])}</a>'
    dash_label = 'Open this exact question in your dashboard'
    dash_btns = (f'<a class="sb sb-gold sb-lg when-in" href="../../dashboard#d/q/{E(qid)}">{dash_label}</a>'
                 f'<a class="sb sb-gold sb-lg when-out" data-login data-next="#d/q/{E(qid)}" href="../../?login=1" rel="nofollow">{dash_label}</a>')
    side = f'''<aside class="qp-side" aria-label="About this question"><div class="qp-card qp-sidecard"><h2 class="qp-h">This question</h2>
<dl class="qp-dl"><dt>{"Exam" if is_pyq else "Type"}</dt><dd>{E(exam_h)}</dd><dt>{"Paper" if is_pyq else "Source"}</dt><dd>{E(where)}</dd><dt>Chapter</dt><dd>{E(c["name"])}</dd>{f"<dt>Topic</dt><dd>{E(topic)}</dd>" if topic else ""}<dt>Level</dt><dd>{E(r.get("difficulty", ""))}</dd></dl>
{dash_btns}
<p class="qp-note">See other students' solutions and comments, bookmark it and practise more.</p></div></aside>'''
    body = f'''<section class="pg-hero"><div class="swrap"><nav class="pg-crumbs" aria-label="Breadcrumb">{crumbs}</nav><h1>{E(h1)}</h1>
<p class="qp-meta">{E(exam_h)} &middot; {E(where)} &middot; {E(topic or c["name"])} &middot; Level {E(r.get("difficulty", ""))}</p></div></section>
<div class="swrap qp-wrap"><main id="main" class="qp-main">
<article class="qp-card"><h2 class="qp-h">Question</h2><div class="qp-q">{qh}</div>
{f'<div class="qp-opts {opt_mode(opts)}" data-opts style="--opts-n:{len(opts)}">{opt_html}</div>' if opts else ''}</article>
<article class="qp-card qp-sol"><h2 class="qp-h">Answer and solution</h2><p class="qp-ans">Correct answer: <b>{E(ans)}</b></p><div class="qp-s">{sh}</div></article>
<section class="qp-cta"><h2>Want more questions like this?</h2><p>Practise this chapter with full solutions, DPPs and online tests. Your progress is saved when you sign in.</p>
<p><a class="sb sb-gold sb-lg when-out" data-login href="../../?login=1" rel="nofollow">Login to practise more</a><a class="sb sb-gold sb-lg when-in" href="../../dashboard">Open your dashboard</a>
<a class="sb sb-pri sb-lg qp-alt" href="../../maths/{B.slug(c)}/">{E(c["name"])}: chapter guide</a></p></section>
</main>{side}</div>'''
    ld = [{'@context': 'https://schema.org', '@type': 'WebPage', 'name': title, 'url': cu, 'description': desc, 'inLanguage': B.LANG, 'isPartOf': {'@type': 'WebSite', 'name': 'अंक-IT Mathematics Dashboard', 'url': B.SITE + '/'}},
          {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(
              [('Home', B.SITE + '/'), ('Maths', B.SITE + '/maths/'), (c['name'], B.url(c)), (f'{exam_h} Q{r["qno"]}', cu)])]}]
    out = lean_page(title, desc, cu, body, ld, not INDEX)
    B.write(f'q/{slug}/index.html', out)
    print('wrote', f'q/{slug}/index.html', '|', title, '|', len(desc), 'char description', '| figures:', ', '.join(figs) or 'none')
    return slug


def lean_page(title, desc, canon, body, ld, noindex):
    """A /q/ page is made small on purpose (about 5 KB): a short head, a compact top bar and footer, the question; the shared site.css, katex css, KaTeX and q.js are cached by the browser."""
    if len(title) > B.TITLE_MAX or not title.endswith(B.BRAND): B.ERRORS.append(f'title must end with "{B.BRAND}" and fit {B.TITLE_MAX} characters: {title!r}')
    if '…' in title + desc or len(desc) > B.DESC_MAX: B.ERRORS.append(f'description longer than {B.DESC_MAX} characters or cut short ({len(desc)}): {desc!r}')
    csp = B.CSP.replace("style-src 'self';", "style-src 'self' 'unsafe-inline';").replace("font-src 'self';", "font-src 'self' data:;").replace("; manifest-src 'self'; worker-src 'self'", '')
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
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{E(canon)}">
<meta property="og:image" content="{B.SITE}/img/og-share.png">
<link rel="icon" type="image/png" sizes="32x32" href="../../img/icon/icon-32.png?v={v}">
<link rel="stylesheet" href="../../katex-q.css?v={v}">
<link rel="stylesheet" href="../../site.css?v={v}">
<script src="../../site.js?v={v}"></script>
<script src="../../login.js?v={v}" defer></script>
<script src="../../vendor/katex-0.16.9.min.js" defer></script>
<script src="../../vendor/katex-auto-render-0.16.9.min.js" defer></script>
<script src="../../opts.js?v={v}" defer></script>
<script src="../../q.js?v={v}" defer></script>
{ldj}
</head>
<body class="pg">
<header class="sh"><div class="swrap sh-in"><a class="sh-logo" href="../../" aria-label="अंक-IT Mathematics Dashboard, home"><img src="../../img/ankit-logo-light.png?v={v}" alt="अंक-IT" width="220" height="81"></a><nav class="sh-nav" aria-label="Main"><a class="sh-dash" href="../../dashboard"><span>Dashboard</span></a></nav></div></header>
{body}
<footer class="sf"><div class="swrap"><p>&copy; अंक-IT Mathematics Dashboard &middot; <a href="../../maths/">Maths chapters</a> &middot; <a href="../../exams/">Exams</a> &middot; <a href="../../privacy/">Privacy</a> &middot; <a href="../../terms/">Terms</a></p></div></footer>
</body>
</html>
'''


def sitemap(slugs):
    # every /q/ page already on disk stays listed (one run builds only the ids it is given); the old redirect addresses are left out
    slugs = set(slugs)
    qdir = 'q'   # paths are relative to the repository root, like B.write
    if os.path.isdir(qdir):
        for d in os.listdir(qdir):
            f = os.path.join(qdir, d, 'index.html')
            if os.path.isfile(f):
                t = open(f, encoding='utf-8').read()
                if 'http-equiv="refresh"' not in t and 'noindex' not in t: slugs.add(d)
    body = ''.join(f'<url><loc>{B.SITE}/q/{x}/</loc><priority>0.5</priority></url>\n' for x in sorted(slugs))
    B.write('sitemap-q.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}</urlset>\n')


def select_ids(work, chapter):
    """The PYQs of one chapter that get a public page: they have an answer, are not written-answer (Subjective, no options) questions, and a question that appears in several
    papers gets ONE page, from the oldest paper (the same rule as "Show repeated once")."""
    rows = json.load(open(os.path.join(work, 'pyq', chapter + '.json'), encoding='utf-8'))
    norm = lambda r: re.sub(r'[^0-9a-z]+', '', (r['question'] + ' ' + ' '.join(map(str, r.get('options') or []))).lower())
    seen, keep, skipped = {}, [], {'no answer': 0, 'written answer': 0, 'repeat': 0}
    for r in sorted((x for x in rows if x.get('source') == 'PYQ'), key=lambda x: (int(x.get('year') or 9999), str(x.get('sort_date') or ''), str(x['paper']), int(x['qno']))):
        if r.get('answer') in (None, ''): skipped['no answer'] += 1; continue
        if r.get('type') == 'Subjective' and not r.get('options'): skipped['written answer'] += 1; continue
        k = norm(r)
        if k in seen: skipped['repeat'] += 1; continue
        seen[k] = 1; keep.append(r['id'])
    print('chapter', chapter, ':', len(keep), 'pages;', 'skipped', skipped)
    return keep


if __name__ == '__main__':
    work, ids = sys.argv[1], sys.argv[2:]
    if ids and ids[0] == '--chapter': ids = select_ids(work, ids[1])
    sitemap([build(work, i) for i in ids])
    if B.ERRORS: raise SystemExit('\n'.join(B.ERRORS))
