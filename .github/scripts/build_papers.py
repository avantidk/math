#!/usr/bin/env python3
"""Public past-paper pages (owner's order, 26 Dec 2026): ONE page for every past paper, open to everybody without a login.

    SEO_VER=<build> python3 .github/scripts/build_papers.py <work folder>

<work folder> = copies from the private bucket / database (never committed): papers/<key>.json, qb/data/figures.json and marking.json (the paper_marking rows).
Writes /exams/<exam>/maths-pyps/<...>.html (the paper: heading, time, marks, instructions, sections, questions in their own order, answer key at the end, short analysis),
/exams/<exam>/maths-pyps.html (the list of one exam), .github/scripts/papers.json (light facts read by build_seo.py)
and the sitemaps again. Run it AFTER build_questions.py (the pages link to the /q/ pages of the questions) and BEFORE the last build_seo.py.
A page holds NO worked solutions and never a practice question; PDFs with solutions, practice questions and handouts are Premium.
IIT JAM has its own syllabus and chapters (pg_syllabus.py)."""
import ast, html, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
import build_seo as B
import build_questions as Q

E = html.escape
LATEST = 20   # papers in the sidebar list
MON = {m[:3]: m for m in B.MONTHS}
# exam field of the records -> folder, name, key in exam-stats.json, slug of its exam pages, logo, minutes (the same time as the dashboard's test of that paper), is that time only the maths part?
EXAMS = {
    'JEE Main': ('jee-main', 'JEE Main', 'JEE Main', 'jee-main', 'jee-main', 75, True),
    'JEE Advanced': ('jee-advanced', 'JEE Advanced', 'JEE Advanced', 'jee-advanced', 'jee-advanced', 65, True),
    'CUET-UG': ('cuet-ug', 'CUET-UG', 'CUET', 'cuet', 'cuet-ug', 60, False),
    'CBSE': ('cbse', 'CBSE Class 12', 'CBSE', 'cbse', 'cbse', 180, False),
    'ISC': ('isc', 'ISC Class 12', 'ISC', 'isc', 'isc', 180, False),
    'NDA': ('nda', 'NDA', 'NDA', 'nda', 'nda', 150, False),
    'KCET': ('kcet', 'KCET', 'KCET', 'kcet', 'kcet', 80, False),
    'IAT': ('iat', 'IAT', 'IAT', 'iat', 'iat', 50, True),
    'AIEEE': ('aieee', 'AIEEE', 'AIEEE', 'aieee', 'aieee', 75, True),
    'IIT': ('iit-jee', 'IIT-JEE', 'IIT', 'iit-jee', 'iit-jee', 65, True),
    'IIT JAM': ('iit-jam', 'IIT JAM', 'IIT JAM', 'iit-jam', 'iit-jam', 180, False),
    'CUET-PG': ('cuet-pg', 'CUET-PG', 'CUET-PG', 'cuet-pg', 'cuet-pg', 90, False),
    'CSIR-NET': ('csir-net', 'CSIR-NET', 'CSIR-NET', 'csir-net', 'csir-net', 180, False),
    'GATE': ('gate', 'GATE', 'GATE', 'gate', 'gate', 180, False),
}


def num(v): return f'{v:.2f}'.rstrip('0').rstrip('.')


def label_of(r, alone):
    """-> (short label for titles, long label for the heading, address part). `alone`: the only paper of its exam and year."""
    e, y, p = r['exam'], str(r['year']), str(r['paper'])
    d = re.match(r'(\d+) (\w{3})\w* \d{4}\s*(.*)$', p)
    rest = re.sub(r'\s+', ' ', re.sub(r'\((Slot|Forenoon|Afternoon)[^)]*\)', '', d[3] if d else p)).strip()
    rest = re.sub(r'[()]', '', rest)
    if e == 'CBSE':
        s = re.sub(r'^CBSE\.\d+\.\d{4}\.', '', p)
        return f'{y} ({s})' if '(' not in s else f'{y} {s}', f'{y}, Set {s}', f'{y}-' + re.sub(r'\W+', '-', s).strip('-').lower()
    if e == 'NDA':
        k = re.sub(r'\bII\b', '2', rest); k = re.sub(r'\bI\b', '1', k)   # "NDA I & II" -> "NDA 1 & 2"
        k = re.sub(r'^NDA ', '', k)
        return f'{k} {y}', f'{k} {y} ({d[1]} {MON[d[2]]} {y})', f'{y}-nda-' + k.replace(' & ', '-and-')
    if e == 'JEE Advanced' or (e == 'IIT' and re.search(r'Paper|Screening|Mains', rest)):
        return f'{y} {rest}', f'{y} {rest}' + (f' ({d[1]} {MON[d[2]]} {y})' if d else ''), f'{y}-' + re.sub(r'\W+', '-', rest).lower()
    if e == 'CSIR-NET': c = r['session']; hy = re.search(r'\b(20\d\d)\b', p)[1]; return c, f'{c} ({d[1]} {MON[d[2]]} {hy}{", " + rest if rest else ""})', c.lower().replace(' ', '-')   # named by its cycle: "June 2026"; the December cycle is often held in the next year
    if e == 'ISC': return p, p, p.lower().replace(' ', '-')   # "2025", "2025 Improvement"
    if alone and e in ('IIT', 'AIEEE', 'KCET', 'IAT', 'IIT JAM', 'GATE'):
        return y, y + (f' ({d[1]} {MON[d[2]]} {y})' if d else ''), y
    return f'{d[1]} {d[2]} {y}' + (f' {rest}' if rest else ''), f'{d[1]} {MON[d[2]]} {y}' + (f' {rest}' if rest else ''), re.sub(r'\W+', '-', f'{y}-{d[1]}-{MON[d[2]]} {rest}'.strip()).lower()


def paper_order(rs):
    """The same order as paperOrder() in portal.js: by the paper's own number; sections whose numbers are mixed (JEE Main 2020) stand one after the other."""
    rs = sorted(rs, key=lambda r: (int(re.match(r'\d+', str(r['qno']))[0]), r['id']))
    secs = [str(r.get('section') or '') for r in rs]
    if any(i and s != secs[i - 1] and secs.index(s) < i for i, s in enumerate(secs)): rs.sort(key=lambda r: str(r.get('section') or ''))
    return rs


def rule_of(r, sch):
    s = (sch.get('sections') or {}).get(str(r.get('section') or '')); t = sch.get('types') or {}
    return (sch.get('sections') or {}).get(f"{r.get('section')}:{r['type']}") or s or t.get(r['type']) or t.get('MCQ') or next(iter(t.values()))


def max_marks(rs, sch):
    if rs[0]['exam'] == 'CUET-UG': return 250.0 if rs[0]['year'] >= 2025 else 200.0   # 2023 and 2024: 15 + any 25 of 35 = 40 answers
    if rs[0]['exam'] == 'ISC': return 80.0 if rs[0]['year'] >= 2023 else 100.0   # Section A 65 + Section B or C 15; the 2020 pattern: 80 + 20
    tot, cnt, seen = 0, {}, set()
    for r in rs:
        k = re.sub(r'(Q\d+)[AB]$', r'\1', r['id']) if r['exam'] == 'CBSE' else r['id']
        if k in seen: continue
        seen.add(k); u = rule_of(r, sch); s = str(r.get('section') or ''); cnt[s] = cnt.get(s, 0) + 1
        if u.get('max') and cnt[s] > u['max']: continue
        tot += u['c']
    return tot


def marking_line(rs, sch):
    """One line for a paper whose records carry no marking text of their own."""
    say = lambda u: f'+{num(u["c"])} for each correct answer, ' + (f'−{num(u["w"])} for each wrong answer' if u.get('w') else 'no negative marking')
    ty = {}
    for r in rs: ty.setdefault(r['type'], rule_of(r, sch))
    names = {'MCQ': 'Multiple choice questions', 'Numerical': 'Numerical value questions', 'MSQ': 'Questions with one or more correct options', 'Matching': 'Matching questions'}
    if len({say(u) for u in ty.values()}) == 1: return 'Marking scheme: ' + say(next(iter(ty.values()))) + ', 0 for an unattempted question.'
    return 'Marking scheme: ' + '; '.join(f'{names.get(t, t)}: {say(u)}' for t, u in ty.items()) + '.'


def text(t):
    t = re.sub(r'\n{2,}', '\n', str(t or '').strip())
    return Q.raw_html([t])[0]


def shared_para(rs):
    """JEE Advanced / IIT-JEE paragraph questions: the lines that questions next to each other begin with are shown once, in a box above them (like the PDF of the dashboard).
    -> {index: (paragraph, number of questions)}, {index: own text}"""
    P = re.compile(r'^\s*Para(?:graph)?\s*:\s*', re.I); box, own, k = {}, {}, 0
    while k < len(rs):
        t = rs[k]['question']
        if rs[k]['exam'] not in ('JEE Advanced', 'IIT') or not P.match(t): k += 1; continue
        rows = [[x.strip() for x in P.sub('', t).split('\n')]]; e = k + 1
        while e < len(rs) and P.match(rs[e]['question']) and rs[e].get('section') == rs[k].get('section'):
            L = [x.strip() for x in P.sub('', rs[e]['question']).split('\n')]
            if L[0] != rows[0][0]: break
            rows.append(L); e += 1
        m = 0
        while all(len(r) > m + 1 for r in rows) and len({r[m] for r in rows}) == 1: m += 1
        if len(rows) == 1: m = len(rows[0]) - 1
        if m:
            box[k] = ('\n'.join(rows[0][:m]), e - k)
            for i, r in enumerate(rows): own[k + i] = '\n'.join(r[m:]).strip()
        k = e
    return box, own


def key_text(r):
    a = str(r.get('answer') if r.get('answer') is not None else '').strip()
    if a.upper() == 'BONUS': return 'Bonus'
    if a == '0 to 999999': return 'any value from 0'
    return re.sub(r'\s*,\s*', ', ', a) if re.fullmatch(r'[A-E](\s*,\s*[A-E])*', a) else a


def analysis(rs):
    by, top = {}, {}
    for r in rs:
        cc, tp = B.SY.shown(r)   # CBSE, KCET, IAT, NDA, CUET-UG, ISC: the chapters and topics of their own book
        d = by.setdefault(cc, {'n': 0, 'name': B.CH_NAME[cc] if cc in B.SY_CH or cc == '12M25' else r['chapter'], 'L1': 0, 'L2': 0, 'L3': 0}); d['n'] += 1; d[r.get('difficulty') or 'L2'] += 1
        k = (tp, cc, by[cc]['name'])
        if k[0]: top[k] = top.get(k, 0) + 1
    return dict(sorted(by.items(), key=lambda kv: (-kv[1]['n'], kv[0]))), sorted(((t, c, n, k) for (t, c, n), k in top.items() if k > 1), key=lambda x: (-x[3], x[0]))[:8]


def ch_link(code, name, exam):
    stat = EXAMS[exam][2]; d = B.book(stat)['chapters'].get(code) if stat in B.STATS else None
    return f'<a href="/exams/{EXAMS[exam][0]}/maths-pyqs?chapter={B.ANY_SLUG[code]}">{E(name)}</a>' if d and code in B.ANY_SLUG else E(name)


def full_names():
    """paper key -> address of the free test (the latest paper of each exam, /free-paper/<exam>)."""
    src = open(os.path.join(os.path.dirname(__file__), 'free_papers.py'), encoding='utf-8').read()
    node = next(n for n in ast.parse(src).body if isinstance(n, ast.Assign) and n.targets[0].id == 'PAPERS')
    return {row[2]: f'/free-paper/{row[0]}' for row in ast.literal_eval(node.value)}


def load(work):
    marks = {r['paper_key']: r['scheme'] for r in json.load(open(f'{work}/marking.json', encoding='utf-8'))}
    out, cnt = [], {}
    for fn in sorted(os.listdir(f'{work}/papers')):
        rs = paper_order(json.load(open(f'{work}/papers/{fn}', encoding='utf-8')))
        if rs[0]['exam'] not in EXAMS: raise SystemExit(f'build_papers: unknown exam {rs[0]["exam"]!r} in {fn}')
        out.append({'key': fn[:-5], 'rs': rs, 'exam': rs[0]['exam'], 'y': int(rs[0]['year']), 'sch': marks.get(fn[:-5])}); k = (rs[0]['exam'], rs[0]['year']); cnt[k] = cnt.get(k, 0) + 1
    paths = set()
    for p in out:
        d, name, *_ = EXAMS[p['exam']]
        p['when'], p['long'], a = label_of(p['rs'][0], cnt[p['exam'], p['rs'][0]['year']] == 1); p['old'] = a
        p['path'] = f'exams/{d}/maths-pyps/' + re.sub(r'[^a-z0-9]+', '-', f'{name} {p["when"]}'.lower().replace('&', 'and')).strip('-')   # the paper's full name (owner's order, 29 Dec 2026, v1287); /<exam>/maths-<old> and /exams/<exam>/maths-pyps/<old> lead here (old_addresses() in build_seo.py)
        if p['path'] in paths: raise SystemExit(f'build_papers: two papers with the address {p["path"]}')
        paths.add(p['path']); p['head'] = f'{name} {p["when"]}'; p['headl'] = f'{name} {p["long"]}'
        units = {re.sub(r'(Q\d+)[AB]$', r'\1', r['id']) if p['exam'] == 'CBSE' else r['qno'] if p['exam'] == 'ISC' else r['id'] for r in p['rs']}; p['n'] = len(units)
        p['written'] = p['exam'] != 'CBSE' and any(r['type'] == 'Subjective' for r in p['rs'])
        p['mcq'] = sum(r['type'] == 'MCQ' for r in p['rs']) if p['exam'] in ('CBSE', 'ISC') else 0   # board papers (owner, 26 Dec 2026): the online test has only the MCQs, the whole paper is a download
        p['max'] = max_marks(p['rs'], p['sch']) if p['sch'] and p['path'] != 'exams/iit-jee/maths-pyps/iit-jee-2001-mains' else None   # 2001 Mains: parts (a), (b) share marks in a way the stored scheme does not say
        for l in ('L1', 'L2', 'L3'): p[l] = sum(r.get('difficulty') == l for r in p['rs'])
        p['by'], p['top'] = analysis(p['rs'])
        s = str(p['rs'][0].get('sort_date') or ''); m = re.search(r'Paper (\d)|Shift (\d)|65/(\d)/(\d)', p['rs'][0]['paper']); sh = tuple(int(x) for x in m.groups() if x) if m else ()
        dm = re.match(r'(\d+) (\w{3})\w* (\d{4})', p['rs'][0]['paper'])
        if dm: s = f'{dm[3]}-{list(MON).index(dm[2]) + 1:02d}-{int(dm[1]):02d}'
        p['sort'] = (p['y'], s[:10], tuple(-x for x in sh))
    out.sort(key=lambda p: p['sort'], reverse=True)
    return out


def tough(p): return B.tough_score({'L1': p['L1'], 'L2': p['L2'], 'L3': p['L3'], 'n': len(p['rs'])})


def time_text(p):
    if p['written'] and p['exam'] != 'ISC': return ''   # written papers of 2000 to 2005: no tested time of our own
    m = EXAMS[p['exam']][5]
    return '3 hours' if m == 180 else f'{m} minutes' if m % 60 else f'{m // 60} hour{"s" if m > 60 else ""}'


def nos_part(r, n, k): return f'{n}{Q.isc_part(r["id"])}' if r['exam'] == 'ISC' else f'{n}({"abcdefgh"[k]})'   # 1(a) in every exam, 1(i) in ISC


def sheet(p, slug_of):
    """The question paper itself: the only part that is printed."""
    rs = p['rs']; ex = p['exam']; d, name, _, _, logo, mins, part = EXAMS[ex]
    nos = [int(re.match(r'\d+', str(r['qno']))[0]) for r in rs]
    own = all(i == 0 or n >= nos[i - 1] for i, n in enumerate(nos))
    if not own: nos = list(range(1, len(rs) + 1))   # the same rule as the dashboard's PDF
    secs = list(dict.fromkeys(str(r.get('section') or '') for r in rs)); notes = {}
    for r in rs:
        s = str(r.get('section') or '')
        if r.get('section_note'): notes.setdefault(s, r['section_note'])
    heads = len(secs) > 1 or any(notes.values())
    box, own_t = shared_para(rs); out, key, longk, last = [], [], [], None; L = 'ABCDE'
    boxfig = {}
    for i, (t, k) in box.items():   # a picture shared by all questions of a paragraph is shown once, inside the box
        f = {Q.figure_of(p['work'], rs[j]['id']) for j in range(i, i + k)}
        if k > 1 and len(f) == 1 and None not in f:
            boxfig[i] = f.pop()
            for j in range(i, i + k): boxfig[('no', j)] = 1; own_t[j] = re.sub(r'\s*\{\{figure\}\}\s*', '\n', own_t[j]).strip()
    CB = {'A': 1, 'B': 2, 'C': 3, 'D': 5, 'E': 4}
    for i, r in enumerate(rs):
        s = str(r.get('section') or '')
        if heads and s != last:
            if last is not None: out.append('</section>')
            nm = r.get('section_name') or ''; t = f'Section {s}' if s else 'Questions'
            if ex == 'CBSE': c = len({n for n, x in zip(nos, rs) if x.get('section') == s}); nm = f'{c} × {CB[s]} = {c * CB[s]} marks'
            out.append(f'<section class="pq-sec"><div class="pq-sh"><h2>{E(t)}{f" <span>{E(nm)}</span>" if nm else ""}</h2>' + (f'<p class="pq-note">{E(notes[s])}</p>' if notes.get(s) else '') + '</div>')
        last = s if heads else last
        if i in box:
            fig = Q.figure_img(boxfig[i], 'Figure for these questions') if i in boxfig else ''; bt = text(box[i][0])
            bt = bt.replace('{{figure}}', fig) if '{{figure}}' in bt else bt + fig
            n1, n2 = nos[i], nos[i + box[i][1] - 1]
            out.append(f'<div class="pq-para"><b>Paragraph for {"Question " + str(n1) if n1 == n2 else f"Questions {n1} to {n2}"}</b><div class="qp-q">{bt}</div></div>')
        q = own_t.get(i, r['question'])
        if ex == 'CBSE': q = re.sub(r'[ \t]*\[OR\][ \t]*', '\n{{OR}}\n', re.sub(r'[ \t]*((?:\([ivx]{1,4}\)\s*)?\([a-z]\))\s*\[OR\][ \t]*', r'\n{{OR}}\n\1 ', q, flags=re.I), flags=re.I)
        qh = re.sub(r'(?:<br>)?\s*\{\{OR\}\}\s*(?:<br>)?', '<span class="pq-or">OR</span>', text(q))
        svg = None if ('no', i) in boxfig else Q.figure_of(p['work'], r['id'])
        fig = Q.figure_img(svg, 'Figure for this question') if svg else ''
        qh = qh.replace('{{figure}}', fig, 1).replace('{{figure}}', '') if '{{figure}}' in qh else qh + fig
        same = [j for j in range(len(rs)) if nos[j] == nos[i]] if own else [i]; k = same.index(i)
        lab = f'{nos[i]}.' if len(same) == 1 or (ex == 'CBSE' and not k) else '' if ex == 'CBSE' else nos_part(r, nos[i], k)
        written = ex == 'CBSE' and s in 'BCDE'
        opts = [] if written else [str(o) for o in r.get('options') or []]
        oh = ''.join(f'<div class="qp-opt"><b>{L[j]}</b><span>{text(o)}</span></div>' for j, o in enumerate(opts))
        sl = slug_of.get(r['id'])
        if (ex == 'CBSE' and k) or (ex == 'ISC' and r['id'].endswith('B')): out.append('<div class="pq-or">OR</div>')
        out.append(f'<div class="pq-q" id="q{nos[i]}{"abcdefghijklmnop"[k] if len(same) > 1 else ""}"><b class="pq-n">{lab}</b><div class="pq-b"><div class="qp-q">{qh}</div>'
                   + (f'<div class="qp-opts {Q.opt_mode(opts)}" data-opts style="--opts-n:{len(opts)}">{oh}</div>' if opts else '')
                   + (f'<a class="pq-sol" href="/q/{sl}" target="_blank" rel="noopener">Solution<span class="pq-vh"> of question {nos[i]}</span> &rsaquo;</a>' if sl else '') + '</div></div>')
        klab = lab.rstrip('.') or f'{nos[i]} OR'
        if written:
            # every written answer, linear programming too (the graph matters as much as the value: owner, 26 Dec 2026), is a link to its solution page
            if not sl: raise SystemExit(f'build_papers: {r["id"]} has no page for the answer key')
            key.append(f'<li><b>{klab}</b><a href="/q/{sl}" target="_blank" rel="noopener">solution</a></li>')
        else:
            a = key_text(r); (longk if p['written'] or len(Q.plain_start(a, 999)[0]) > 16 or len(a) > 60 else key).append(f'<li><b>{klab}</b><span>{text(a)}</span></li>')
    if heads: out.append('</section>')
    t = time_text(p); note = str(rs[0].get('paper_note') or '')
    if not note and p['sch'] and not (heads and all(notes.get(s) for s in secs)): note = marking_line(rs, p['sch'])
    if ex == 'CBSE': note = '38 questions in five sections. All questions are compulsory; where a question has an OR, answer only one of the two. There is no negative marking.'
    facts = [('Time', t + (' (Maths part)' if part and t else '')), ('Maximum marks', num(p['max']) if p['max'] else ''), ('Questions', str(p['n']) + (f" (answer {50 if p['y'] >= 2025 else 40})" if ex == 'CUET-UG' else ' (answer 60)' if ex == 'CSIR-NET' else ' (answer 18)' if ex == 'ISC' else ' (answer 25)' if ex == 'JEE Main' and p['n'] == 30 and 2021 <= p['y'] <= 2024 else ''))]
    # the same head as the dashboard's exported papers (owner's order, 26 Dec 2026, v1221): logos, "JEE Main 2026" over "6 April 2026 · Shift 1", Mathematics
    small = re.sub(r'^\((.*)\)$', r'\1', re.sub(rf'^{p["y"]}\b,?\s*', '', p['long']).strip()); small = re.sub(r'(\d{4}) (Shift|\()', r'\1 · \2', small)
    small = re.sub(r'^(\d(?: & \d)?) \d{4} · \((.*)\)$', r'NDA \1 · \2', small) if ex == 'NDA' else small
    head = (f'<header class="pq-head"><span class="pq-br"><img src="/img/ankit-logo-light.png" alt="अंक-IT" width="108" height="40"><img class="pq-ex" src="/img/exams/{logo}.webp" alt="" width="40" height="40"></span>'
            f'<div><h2>{E(name)} {p["y"]}</h2><p>{E(small or "Question paper")}</p></div><b class="pq-sub">Mathematics</b></header>'
            '<dl class="pq-facts">' + ''.join(f'<div><dt>{a}</dt><dd>{E(b)}</dd></div>' for a, b in facts if b) + '</dl>' + (f'<p class="pq-inst">{E(note)}</p>' if note else ''))
    ks = '<p class="pq-note">Bonus: every student gets the marks of this question.</p>' if any('Bonus' in x for x in key + longk) else ''
    if ex == 'CBSE': ks += '<p class="pq-note">Questions 21 to 38 are written answers: open the step-by-step solution of each one on the website.</p>'
    return (f'<article class="pq-sheet">{head}{"".join(out)}<section class="pq-key" id="answers"><h2>Answer key</h2>{ks}{f'<ol class="pq-kl">{"".join(key)}</ol>' if key else ""}{f'<ol class="pq-kl pq-klw">{"".join(longk)}</ol>' if longk else ""}</section>'
            f'<p class="pq-foot">unkganit.com/{p["path"]}</p></article>')


def paper_page(p, allp, slug_of, free):
    ex = p['exam']; d, name, stat, sl, logo, mins, part = EXAMS[ex]; same = [x for x in allp if x['exam'] == ex]; i = same.index(p); jam = ex in B.PGS.EXAMS
    M = 'Mathematics' if jam else 'Maths'; nq = p['n']
    title = B.pick_title(f'{p["head"]} {M} Question Paper & Answer Key', f'{p["head"]} {M} Paper with Answer Key', f'{p["head"]} {M} Paper & Answers', f'{p["head"]} {M} Question Paper', f'{p["head"]} {M} Paper')
    mk = f'{num(p["max"])} marks' if p['max'] else ''
    desc = B.compose(f'{p["head"]} {M} question paper with answer key: all {nq} questions on one page{", " + mk if mk else ""}.', 'Read it free and download the PDF.' if p['written'] and not p['mcq'] else 'Read it free, download the PDF or take ' + ('its MCQs' if p['mcq'] else 'it') + ' as a timed test.', 'No login needed to read.', 'Solutions included.')
    if len(desc) < B.DESC_MIN: desc = B.compose(desc, 'Step-by-step solution of every question.')
    hub = f'exams/{d}/maths-pyps'
    if p['written'] and not p['mcq']: go = ''
    elif p['key'] in free: go = f'<a class="sb sb-gold sb-lg" href="{free[p["key"]]}">{f"Take the {p['mcq']} MCQs as a test, free" if p["mcq"] else "Take it as a timed test, free"}</a>'
    else:
        nx = f'#/modes/pyq/{p["key"]}'
        go = (f'<a class="sb sb-gold sb-lg when-in" href="/dashboard{nx}">Attempt this paper online</a><a class="sb sb-gold sb-lg when-out" data-login data-next="{nx}" href="/?login=1" rel="nofollow">Attempt this paper online</a>')
        if p['mcq']: go = go.replace('Attempt this paper online', f'Attempt the {p["mcq"]} MCQs online')
    hint = 'Reading, sharing and the PDF are free, without a login.' + ('' if p['written'] and not p['mcq'] else ' The test of its MCQs is free too, without a login.' if p['mcq'] and p['key'] in free else ' To attempt its MCQs as a test with your score, sign up (free). The written questions are for reading and download.' if p['mcq'] else ' The timed test of this paper is free too, without a login.' if p['key'] in free else ' To attempt it as a timed test with your score, sign up (free).')
    nav = lambda x, t: f'<a href="/{x["path"]}"><small>{t}</small><b>{E(x["head"])}</b></a>' if x else '<span></span>'
    lv = lambda v: ''.join(f'<td class="num lc l{k[1]}">{v[k]}</td>' for k in ('L1', 'L2', 'L3'))
    rows = ''.join(f'<tr><td>{ch_link(c, v["name"], ex)}</td><td class="num"><b>{v["n"]}</b></td>{lv(v)}</tr>' for c, v in p['by'].items())
    tops = ''.join(f'<li><span>{E(t)}<small>{E(n)}</small></span><b>{k}</b></li>' for t, c, n, k in p['top'])
    latest = ''.join(f'<li><a href="/{x["path"]}"{" aria-current=\"page\"" if x is p else ""}>{E(x["head"])}</a></li>' for x in same[:LATEST])
    lead = list(p['by'].items())[:3]; names = [f'{ch_link(c, v["name"], ex)} ({v["n"]})' for c, v in lead]
    ts = tough(p); av = sum(map(tough, same)) / len(same)
    say = f'<p>Most questions came from {", ".join(names[:-1]) + " and " + names[-1] if len(names) > 1 else names[0]}. {p["L1"]} questions were easy (L1), {p["L2"]} medium (L2) and {p["L3"]} hard (L3).'
    if len(same) > 2: say += f' With an average level of {ts:.2f} out of 3 it is {"tougher than" if ts > av + .03 else "easier than" if ts < av - .03 else "about as tough as"} the average of our {len(same)} {name} papers ({av:.2f}).'
    say += '</p>'
    if ex == 'CUET-UG': who = 'Every answer is worked out by us. For the official key, use the <a href="https://cuet.nta.nic.in/" target="_blank" rel="noopener">NTA CUET-UG website</a>.'
    elif ex == 'ISC': who = 'Every answer is worked out by us. CISCE does not print an answer key with the paper: this key has not been compared with an official one.'
    else: who = 'Every question was worked out again by us and compared with the official or published answer key. Where a key is clearly wrong, the page of that question says so.'
    prem = 'A PDF of the paper <b>with full solutions</b>, practice questions, DPPs and handouts are part of Premium.'
    links = [f'<a href="/exams/{d}/maths-pyqs">{name} chapterwise questions (PYQs)</a>'] + ([f'<a href="/exams/{d}">{name}: Basic Info</a>'])
    links = [f'<a href="/{hub}">All {name} previous year papers (PYPs)</a>', '<a href="/maths-pyps">Previous year papers of every exam</a>'] + links
    crumbs, bc = B.exam_trail(name, hub.split('/')[1], ('Paperwise (PYPs)', hub), (p['when'], p['path']))
    body = f'''<section class="pg-hero"><div class="swrap"><nav class="pg-crumbs" aria-label="Breadcrumb">{crumbs}</nav><h1>{E(p["headl"])} {M} Question Paper</h1>
<p class="qp-meta">{nq} questions{" &middot; " + mk if mk else ""}{" &middot; " + time_text(p) if time_text(p) else ""} &middot; with answer key</p></div></section>
<div class="swrap pq-wrap"><main id="main">
<div class="pq-bar"><p class="qp-btns"><button type="button" class="sb sb-pri sb-lg" data-pq="pdf">Download PDF</button><button type="button" class="sb sb-lg pq-alt" data-pq="share">Share</button>{go}</p>
<p class="pq-hint"><label><input type="checkbox" data-pq="key" checked> Answer key in the PDF</label> {hint}</p></div>
{sheet(p, slug_of)}
<section class="qp-card pq-more"><h2 class="qp-h">Are these the official answers?</h2><p>{who}</p></section>
<section class="qp-cta"><h2>Practise more of this</h2><p>{prem}</p><p class="qp-btns">{go}<a class="sb sb-pri sb-lg qp-alt" href="/{hub}">More {E(name)} papers</a></p></section>
<nav class="pq-pn" aria-label="Other papers">{nav(same[i + 1] if i + 1 < len(same) else None, "Older paper")}{nav(same[i - 1] if i else None, "Newer paper")}</nav>
<p class="relb"><b>Related:</b> {" &middot; ".join(links)}</p>
</main>
{side(name, hub, say, rows, tops, latest, min(LATEST, len(same)))}
</div>'''
    cu = f'{B.SITE}/{p["path"]}'
    ld = [{'@context': 'https://schema.org', '@type': 'LearningResource', 'name': title, 'url': cu, 'description': desc, 'inLanguage': B.LANG, 'learningResourceType': 'Question paper', 'isAccessibleForFree': True, 'about': 'Mathematics', 'isPartOf': {'@type': 'WebSite', 'name': 'अंक-IT Mathematics Dashboard', 'url': B.SITE + '/'}},
          bc]
    return Q.lean_page(title, desc, cu, body, ld, False, og=True)


def side(name, hub, say, rows, tops, latest, k):
    """The sidebar of a paper (owner's order, 26 Dec 2026, v1221): share icons, the paper analysis, the latest 20 papers of the same exam. On a phone it stands under the paper."""
    return (f'<aside class="pg-side pq-side" aria-label="Sidebar"><div class="side-box side-share"><h2 class="side-title">Share this paper</h2><div class="share" data-share></div></div>'
            f'<div class="side-box pq-an"><h2 class="side-title">Paper analysis</h2>{say}{B.tbl(["Chapter", "Qs", B.LVH], rows, "", (1,))}'
            + (f'<h3>Topics asked more than once</h3><ul class="pq-tp">{tops}</ul>' if tops else '') + '</div>'
            f'<div class="side-box pq-lt"><h2 class="side-title">{f"Latest {k}" if k == LATEST else "All"} {E(name)} papers</h2><ul>{latest}</ul><a class="side-more" href="/{hub}">Full list of {E(name)} papers &rarr;</a></div></aside>')


def exam_hub(ex, allp):
    d, name, stat, sl, logo, mins, part = EXAMS[ex]; ps = [p for p in allp if p['exam'] == ex]; jam = ex in B.PGS.EXAMS; M = 'Mathematics' if jam else 'Maths'
    y1, y0 = ps[0]['y'], ps[-1]['y']; yr = str(y1) if y0 == y1 else f'{y0}–{y1}'; tot = sum(len(p['rs']) for p in ps)
    title = B.pick_title(f'{name} {M} Question Papers {yr} with Answer Key', f'{name} {M} Question Papers {yr}', f'{name} {M} Question Papers')
    desc = B.compose(f'{name} {M} question papers of {yr.replace("–", " to ")}: {f"{len(ps)} papers, {tot:,} questions, each" if len(ps) > 1 else f"the whole paper, {tot:,} questions and parts,"} on one page with its answer key.', 'Read online, download the PDF or take a timed test.', 'Free, no login needed.')
    years = list(dict.fromkeys(p['y'] for p in ps)); lab = 'Set' if ex == 'CBSE' else 'Paper'
    label = B.tough_label(sorted(map(tough, ps))); q_ = lambda p: {**{k: p[k] for k in B.LV}, 'n': len(p['rs'])}
    def rows(q): return ''.join(f'<tr data-y="{p["y"]}"><td><a href="/{p["path"]}"><b>{E(p["head"])}</b></a></td><td class="num">{p["n"]}</td><td class="num">{num(p["max"]) if p["max"] else "&ndash;"}</td>' + ''.join(f'<td class="num lc l{k[1]}">{p[k]}</td>' for k in B.LV) + f'<td>{B.lv_bar(q_(p))}</td>{B.tough_cell(tough(p), label)}</tr>' for p in q)
    head = [lab, 'Questions', 'Marks', B.LVH, 'Mix', 'Toughness']   # the paper wise analysis stands in this list (owner's order, 28 Dec 2026, v1274): toughness, never the most-asked chapters (those are on the chapterwise pages)
    split = len(ps) > 40   # JEE Main, CBSE: one fold a year (owner's order, 29 Dec 2026, v1278), the newest one open; they need no year buttons
    # the year filter (owner, 26 Dec 2026, v1234): buttons on the list page of EVERY exam with more than one year; site.js shows only the rows (or, for JEE Main, the tables) of that year
    pick = '<div class="yrs" data-yrs role="group" aria-label="Year" hidden><b>Choose year</b><button type="button" aria-pressed="true" data-y="">All years</button>' + ''.join(f'<button type="button" aria-pressed="false" data-y="{y}">{y}</button>' for y in years) + '</div>' if len(years) > 1 else ''
    if split: tables = f'<h2 id="papers">Papers of every year</h2><p class="pg-fine">Tap a year to open or close it.</p>' + ''.join(B.fold(f'y{y}', f'{name} {y}', B.tbl(head, rows([p for p in ps if p['y'] == y]), 'pq-t', (1, 2)), y == years[0], 'fold-t', f'{sum(p["y"] == y for p in ps)} papers') for y in years)
    else: tables = f'<h2 id="papers">{"All papers: " + str(len(ps)) + ", " + yr if len(ps) > 1 else "The " + yr + " paper"}</h2>' + pick + B.tbl(head, rows(ps), 'pq-t', (1, 2))
    L = [sum(p[k] for p in ps) for k in B.LV]; avg = sum(map(tough, ps)) / len(ps); pct = lambda a, n: f'{round(100 * a / n)}%'
    kp = ((len(ps), 'past papers' if len(ps) > 1 else 'past paper'), (f'{tot:,}', 'questions'), (yr.replace('–', '&ndash;'), 'years' if y0 != y1 else 'year'), (f'{avg:.2f}/3', 'average toughness'))
    yrows = ''
    for y in years:
        ys = [p for p in ps if p['y'] == y]; n = sum(len(p['rs']) for p in ys)
        yrows += f'<tr><th scope="row">{y}</th><td class="num">{len(ys)}</td><td class="num">{n:,}</td>' + ''.join(f'<td class="num lc l{k[1]}">{pct(sum(p[k] for p in ys), n)}</td>' for k in B.LV) + f'{B.tough_cell(sum(map(tough, ys)) / len(ys), label)}</tr>'
    ana = f'<h2 id="years">Year by year</h2><p class="pg-fine">Average of the papers of each year: share of easy (L1), medium (L2) and hard (L3) questions, and the toughness.</p>{B.tbl(["Year", "Papers", "Questions", B.LVH, "Toughness"], yrows, "", (1, 2))}' if len(years) > 1 else ''
    if len(ps) >= 10:
        top5 = lambda lst: ''.join(f'<li><b><a href="/{p["path"]}">{E(p["head"])}</a></b><span>{p["L1"]} L1 · {p["L2"]} L2 · {p["L3"]} L3</span><em>{tough(p):.2f}</em></li>' for p in lst)
        ana += f'<h2 id="extremes">Toughest and easiest papers</h2><div class="pw-two"><div><h3>Toughest 5</h3><ol class="pw-list">{top5(sorted(ps, key=tough, reverse=True)[:5])}</ol></div><div><h3>Easiest 5</h3><ol class="pw-list">{top5(sorted(ps, key=tough)[:5])}</ol></div></div>'
    if split: ana = B.fold_h2(ana, False)   # the analysis under a long list is folded too
    same = '' if len(ps) < 2 else f' The label compares a paper with our {len(ps)} {E(name)} papers: the easiest fifth are Easy, the toughest fifth Very tough.'
    e = next((x for x in B.ALL_EXAMS if x[2] == (sl or d)), None)
    old = {'AIEEE': ' AIEEE became JEE Main in 2013.', 'IIT': ' IIT-JEE became JEE Advanced in 2013.'}.get(ex, '')
    rel = [('maths-pyps', 'Papers of every exam')] + ([(f'exams/{d}/maths-pyqs', f'{name} chapterwise questions (PYQs)')]) + [(f'exams/{d}/marking-scheme', f'{name} marking scheme')] + [(f'exams/{d}', f'{name}: Basic Info')]
    main = f'''{B.res_tabs(e, 'pp')}
{f'''<div class="know"><div><b>Try the latest {E(name)} paper as a real test</b><span>With the clock, your score and full solutions at the end. No login needed.</span></div><a class="know-btn" href="/free-paper/{logo}">{B.BOOK}Start the free paper{B.ARROW}</a></div>'''}
{tables}
<p class="pg-fine">L1 easy, L2 medium, L3 hard: our level of every question. Toughness is the average level of a paper's questions, from 1 (all easy) to 3 (all hard).{same}</p>
{ana}
{B.related("/", *rel)}'''
    main += '\n' + B.cta(2, f'Practise {name} questions chapter-wise and take whole papers in exam format. Starting is free.', exam=e)
    path = f'exams/{d}/maths-pyps'; crumbs, bc = B.exam_trail(name, d, ('Paperwise (PYPs)', path))
    ld = [bc,
          {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': title, 'url': f'{B.SITE}/{path}', 'description': desc, 'inLanguage': B.LANG,
           'mainEntity': {'@type': 'ItemList', 'numberOfItems': len(ps), 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': f'{p["head"]} {M}', 'url': f'{B.SITE}/{p["path"]}'} for i, p in enumerate(ps)]}}]
    return path, B.page(title, desc, f'{B.SITE}/{path}', B.band(crumbs, f'{E(name)}: {M if jam else "Maths"} Previous Year Papers (PYPs)', f'Each paper on one page with its marking scheme and answer key: read it, share it or save it as a PDF. No login needed.{old}', kp) + '\n' + B.grid(main, 2, sl or None), 2, ld, wide=True)


def main(work):
    allp = load(work); only = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None   # ONLY=CUET-UG: the pages of some exams only
    if only: allp = [p for p in allp if p['exam'] in only]
    slug_of = {v['id']: k for k, v in Q.load_manifest().items()}; free = full_names(); titles = {}
    for p in allp: p['work'] = work
    for p in allp:
        B.write(p['path'] + '.html', paper_page(p, allp, slug_of, free), keep=True)
    n = 0
    exs = [e for e in EXAMS if any(p['exam'] == e for p in allp)]
    for ex in exs:
        path, h = exam_hub(ex, allp); B.write(path + '.html', h); d = EXAMS[ex][0]
        keep = {p['path'] for p in allp if p['exam'] == ex} | {f'{path}/{p["old"]}' for p in allp if p['exam'] == ex}   # the second set: redirects
        for fn in os.listdir(path):
            if f'{path}/{fn[:-5]}' not in keep: print('removed old page', f'{path}/{fn}'); os.remove(f'{path}/{fn}')
    rows = [{'ex': EXAMS[p['exam']][2] or p['exam'], 'e': p['exam'], 'dir': EXAMS[p['exam']][0], 'p': p['rs'][0]['paper'], 'y': p['y'], 'path': p['path'], 'old': p['old'], 'head': p['head'], 'n': p['n'], 'q': len(p['rs']), 'L1': p['L1'], 'L2': p['L2'], 'L3': p['L3'], 'key': p['key']} for p in allp]
    if only:   # the rows of the other exams stay as they are
        old = json.load(open(B.PAPERS_FILE, encoding='utf-8')); at = next((i for i, r in enumerate(old) if r['e'] in only), len(old)); k = sum(r['e'] not in only for r in old[:at]); old = [r for r in old if r['e'] not in only]; rows = old[:k] + rows + old[k:]
    json.dump(rows, open(B.PAPERS_FILE, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    B.PAPERS[:] = rows; Q.sitemap([], Q.load_manifest()); B.stamp_sitemaps()
    print(len(allp), 'paper pages,', len(exs), 'exam lists')
    if B.ERRORS: raise SystemExit('\n'.join(B.ERRORS))


if __name__ == '__main__': main(sys.argv[1])
