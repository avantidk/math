#!/usr/bin/env python3
"""IIT JAM Mathematics (MA) solved .docx -> bank records, solutions and solution figures (owner's "IIT JAM <year> Mathematics (MA) Solved" files).

    pandoc -t json <paper.docx> -o paper.json ; unzip <paper.docx> 'word/media/*' -d <media folder>
    [JAM_L3=15,16,...] [JAM_WHEN="2 Feb 2025, Forenoon session (9:30 AM to 12:30 PM)"] [JAM_BY="IIT Delhi"] python3 -I .github/scripts/paper_jam_from_docx.py paper.json <media folder>/word/media <ABSOLUTE out folder> <year> "2 Feb 2025 (Forenoon)" JAM<year>MA <folder with chapters.json and topics.json>

The file's layout: "Section A (Part I): Q.1 -- Q.10 ..." headings, then for each question
    **Q.n** `[JAMk: chapter | JAMk.t subtopic | 1 Mark]`, the question, options (A)-(D) as a Word list, **Answer:** ..., **Sol:** ...
Sections are stored as A1 (MCQ 1 mark), A2 (MCQ 2 marks), B (MSQ), C1 (NAT 1 mark), C2 (NAT 2 marks); NAT answers are the official key range
("1.98 to 2.02", a single number when both ends are equal); MTA (Marks to All) = BONUS. Chapters and subtopics come from the bucket's
qb/data/jam/chapters.json and topics.json (download them into the last folder). Levels: 1 mark = L1, 2 marks = L2, JAM_L3 lists the L3 questions
(judged by reading them). JAM_WHEN (e.g. "15 Feb 2026, Forenoon session (9:30 AM to 12:30 PM)"), JAM_BY (organising IIT) and
JAM_MONTH (default 02) go into the paper note and sort_date; the paper label is the date, e.g. "15 Feb 2026 (Forenoon)". Writes records.json, solutions.json ({id: solution}), figures.json ({id#sol: {svg}}) and report.txt."""
import base64, io, json, os, re, sys
from PIL import Image

src, media, out, YEAR, PAPER, PFX, META = sys.argv[1:8]
YEAR = int(YEAR)
d = json.load(open(src))
chs = {c['chapter_code']: c for c in json.load(open(os.path.join(META, 'chapters.json')))}
tps = {t['topic_code']: t for t in json.load(open(os.path.join(META, 'topics.json')))}


def one_line(m):
    m = re.sub(r'\s*\n\s*', ' ', m).strip()
    m = re.sub(r'\\\s*$', '', m).strip()        # never end with a lone backslash
    return m


def inl(xs):
    o = []
    for x in xs:
        t = x['t']
        if t == 'Str': o.append(x['c'])
        elif t in ('Space', 'SoftBreak'): o.append(' ')
        elif t == 'LineBreak': o.append('\n')
        elif t == 'Math':
            kind, m = x['c'][0]['t'], one_line(x['c'][1])
            o.append(('\\(' + m + '\\)') if kind == 'InlineMath' else ('\n\\[' + m + '\\]\n'))
        elif t == 'Strong': o.append('**' + inl(x['c']) + '**')
        elif t == 'Emph': o.append(inl(x['c']))
        elif t == 'Code': o.append(x['c'][1])
        elif t in ('Quoted',): o.append('"' + inl(x['c'][1]) + '"')
        elif t == 'Image': o.append('{{IMG:' + x['c'][2][0] + '}}')
        elif t in ('Span', 'Underline', 'SmallCaps', 'Strikeout', 'Superscript', 'Subscript'):
            o.append(inl(x['c'][1] if t == 'Span' else x['c']))
        else: raise SystemExit('inline ' + t)
    return ''.join(o)


def tidy(s):
    s = re.sub(r'(^|(?<=[\s.:]))-\s+(?=\*\*)', '\n\u2022 ', s)
    s = re.sub(r'\*\*\s*\*\*', '', s)
    s = re.sub(r'[ \t]+\n', '\n', s); s = re.sub(r'\n[ \t]+', '\n', s)
    s = re.sub(r'\n{2,}', '\n', s)
    s = re.sub(r'\*\*(\s*)(\\\(.*?\\\))(\s*)\*\*', r'\1\2\3', s)   # no bold around a lone formula
    return s.strip()


def block_text(b):
    t = b['t']
    if t in ('Para', 'Plain'): return inl(b['c'])
    if t == 'BulletList': return '\n'.join('\u2022 ' + ' '.join(block_text(x) for x in item) for item in b['c'])
    if t == 'OrderedList':
        st = b['c'][0][1]['t']
        lab = (lambda i: f'({chr(64 + i)}) ') if st == 'UpperAlpha' else (lambda i: f'({chr(96 + i)}) ') if st == 'LowerAlpha' else (lambda i: f'{i}. ')
        return '\n'.join(lab(i) + ' '.join(block_text(x) for x in item) for i, item in enumerate(b['c'][1], b['c'][0][0]))
    if t in ('RawBlock', 'HorizontalRule', 'Null'): return ''
    if t == 'Div': return '\n'.join(block_text(x) for x in b['c'][1])
    if t == 'BlockQuote': return '\n'.join(block_text(x) for x in b['c'])
    raise SystemExit('block ' + t)


HDR = re.compile(r'^\*\*Q\.(\d+)\*\*\s*\[(JAM\d+):[^|]*\|\s*(JAM\d+\.\d+)[^|]*\|\s*(\d)\s*Marks?\]\s*$')
blocks = d['blocks']
KEY = {}   # the "Consolidated Official Answer Key" table: it wins over the answer written under a question
qs, cur, sec = [], None, None
for b in blocks:
    if b['t'] == 'Header':
        txt = inl(b['c'][2]).replace('*', '')
        m = re.search(r'Section ([ABC])(?: \(Part (I+)\))?: Q\.\d+', txt)
        if m: sec = m.group(1) + ('' if not m.group(2) else str(len(m.group(2))))
        elif re.match(r'Section [ABC]\b|Q\.\d+ -', txt): sec = None
        if b['c'][0] <= 2: cur = None
        continue
    if b['t'] == 'Table':
        cur = None
        tb = b['c']; rows = list(tb[3][1]) + [r for body in tb[4] for r in body[3]]
        cells = [[tidy(' '.join(block_text(x) for x in c[4])).replace('**', '') for c in r[1]] for r in rows]
        if cells and any(re.search(r'Q\.?\s*No', x) for x in cells[0]) and any('Key' in x for x in cells[0]):
            for r in cells[1:]:
                for k in range(0, len(r) - 1, 3):
                    m = re.fullmatch(r'(?:Q\.?\s*)?(\d+)', r[k].strip())
                    if m: KEY[int(m.group(1))] = r[k + 1].strip()
        continue
    txt = block_text(b)
    if txt is not None:
        m = HDR.match(txt.strip())
        if m:
            n = int(m.group(1))   # the JAM pattern is fixed: the section follows from the number
            sec_n = 'A1' if n <= 10 else 'A2' if n <= 30 else 'B' if n <= 40 else 'C1' if n <= 50 else 'C2'
            assert sec in (None, sec_n), (n, sec)
            cur = {'no': n, 'ch': m.group(2), 'tc': m.group(3), 'mk': int(m.group(4)), 'sec': sec_n, 'q': [], 'opts': [], 'ans': None, 'sol': [], 'part': 'q'}
            qs.append(cur); continue
    if cur is None: continue
    if b['t'] == 'OrderedList' and b['c'][0][1]['t'] == 'UpperAlpha' and cur['part'] == 'q':
        cur['opts'] = [tidy(' '.join(block_text(x) for x in item)) for item in b['c'][1]]
        continue
    s = txt.strip()
    if s.startswith('**Answer:**'):
        cur['ans'] = s[len('**Answer:**'):].strip(); cur['part'] = 'a'; continue
    if s.startswith('**Sol:**'):
        cur['part'] = 'sol'; s = s[len('**Sol:**'):].strip()
    if cur['part'] == 'q': cur['q'].append(s)
    elif cur['part'] == 'sol': cur['sol'].append(s)
    else: raise SystemExit(f'text between answer and solution in Q{cur["no"]}: {s[:80]}')

assert [q['no'] for q in qs] == list(range(1, 61)), [q['no'] for q in qs]

SEC_NAME = {'A1': 'Multiple Choice Questions (MCQ), Part I: 1 mark each',
            'A2': 'Multiple Choice Questions (MCQ), Part II: 2 marks each',
            'B': 'Multiple Select Questions (MSQ): 2 marks each',
            'C1': 'Numerical Answer Type (NAT), Part I: 1 mark each',
            'C2': 'Numerical Answer Type (NAT), Part II: 2 marks each'}
SEC_NOTE = {'A1': 'Q.1 to Q.10 carry ONE mark each. Each question has four options, only ONE of which is correct. Wrong answer: \u22121/3 mark.',
            'A2': 'Q.11 to Q.30 carry TWO marks each. Each question has four options, only ONE of which is correct. Wrong answer: \u22122/3 mark.',
            'B': 'Q.31 to Q.40 carry TWO marks each. Each question has four options, ONE OR MORE of which are correct. Full marks only if ALL the correct options and no wrong option are chosen; no negative and no partial marks.',
            'C1': 'Q.41 to Q.50 carry ONE mark each. Enter a numerical value. No negative marks.',
            'C2': 'Q.51 to Q.60 carry TWO marks each. Enter a numerical value. No negative marks.'}


def level(q):
    if q['no'] in HARD: return 'L3'
    return 'L1' if q['mk'] == 1 else 'L2'


HARD = set(int(x) for x in os.environ.get('JAM_L3', '').split(',') if x)


def fig_of(path):
    im = Image.open(path)
    im.load()
    w0, h0 = im.size
    if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA')
    if im.width > 800:
        im = im.resize((800, round(im.height * 800 / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, method=6)
    sw = min(300, w0); sh = round(h0 * sw / w0)
    return {'svg': f'<img src="data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}" width="{sw}" height="{sh}" alt="">'}


recs, sols, figs, report = [], {}, {}, []
for q in qs:
    rid = f'{PFX}-Q{q["no"]:02d}'
    a = q['ans']
    sec = q['sec']
    ty = 'MCQ' if sec in ('A1', 'A2') else 'MSQ' if sec == 'B' else 'Numerical'
    k = KEY.get(q['no'], '')
    assert k, f'Q{q["no"]}: not in the answer key table'
    if k.upper().startswith('MTA'):
        ans = 'BONUS'   # Marks to All in the official key: every student gets the full marks
    elif ty == 'MCQ':
        assert re.fullmatch(r'[A-D]', k), (q['no'], k); ans = k
    elif ty == 'MSQ':
        L = re.split(r'\s*[;,]\s*', k); assert all(re.fullmatch(r'[A-D]', x) for x in L), (q['no'], k); ans = ','.join(sorted(L))
    else:
        m = re.fullmatch(r'(-?[\d.]+)\s*to\s*(-?[\d.]+)', k)
        if not m: m = re.fullmatch(r'(-?[\d.]+)', k); m = (m.group(1), m.group(1)) if m else None
        else: m = (m.group(1), m.group(2))
        assert m, (q['no'], k)
        lo, hi = m
        nice = lambda v: str(int(float(v))) if float(v) == int(float(v)) else v
        ans = nice(lo) if float(lo) == float(hi) else f'{lo} to {hi}'
    # the answer written under the question must agree with the table
    inl = 'BONUS' if a.startswith('MTA') else ','.join(sorted(re.findall(r'\(([A-D])\)', a))) if ty != 'Numerical' else (re.match(r'-?[\d.]+', a).group(0) if re.match(r'-?[\d.]+', a) else a)
    if ty != 'Numerical' and inl != ans: report.append(f'CHECK Q{q["no"]}: key table {ans}, under the question {inl}')
    if ty == 'Numerical' and ans != 'BONUS':
        v = float(inl); lo_, hi_ = (float(ans), float(ans)) if ' to ' not in ans else map(float, ans.split(' to '))
        if not (lo_ - 0.011 <= v <= hi_ + 0.011): report.append(f'CHECK Q{q["no"]}: key table {ans}, under the question {inl}')
    assert (len(q['opts']) == 4) == (ty != 'Numerical'), q['no']
    qtext = tidy('\n'.join(q['q']))
    assert '{{IMG' not in qtext, q['no']
    sol = tidy('\n'.join(q['sol']))
    imgs = re.findall(r'\{\{IMG:([^}]+)\}\}', sol)
    assert len(imgs) <= 1, q['no']
    if imgs:
        figs[rid + '#sol'] = fig_of(os.path.join(media, os.path.basename(imgs[0])))
        # the italic caption repeats the picture's description: drop it
        sol = re.sub(r'\{\{IMG:[^}]+\}\}\n?([^\n]*)?', lambda m: '{{solfig}}\n' if m.group(1) and m.group(1).strip() and not m.group(1).startswith(('\u2022', '\\[')) and len(m.group(1)) < 160 else '{{solfig}}\n' + (m.group(1) or ''), sol)
        sol = tidy(sol)
    c = chs[q['ch']]; t = tps[q['tc']]
    assert t['chapter_code'] == q['ch'], q['no']
    r = {'id': rid, 'source': 'PYQ', 'exam': 'IIT JAM', 'year': YEAR, 'session': f'{YEAR - 1}-{str(YEAR)[2:]}', 'paper': PAPER, 'qno': q['no'], 'type': ty,
         'section': sec, 'section_name': SEC_NAME[sec], 'class': 'JAM', 'chapter_code': q['ch'], 'chapter': c['chapter'], 'difficulty': level(q),
         'question': qtext, 'options': q['opts'] if ty != 'Numerical' else [], 'answer': ans, 'topic_code': q['tc'], 'topic': t['topic'], 'topic_status': 'mapped',
         'sort_date': f'{YEAR}-{os.environ.get("JAM_MONTH", "02")}-{q["no"]:03d}'}
    if q['no'] in (1, 11, 31, 41, 51): r['section_note'] = SEC_NOTE[sec]
    if q['no'] == 1:
        r['paper_note'] = 'IIT JAM Mathematics (MA)' + (', ' + os.environ['JAM_WHEN'] if os.environ.get('JAM_WHEN') else '') + (', organised by ' + os.environ['JAM_BY'] if os.environ.get('JAM_BY') else '') + ': 3 hours, 60 questions, 100 marks. Section A: MCQ (Q.1 to Q.30), Section B: MSQ (Q.31 to Q.40), Section C: NAT (Q.41 to Q.60).'
    if ans == 'BONUS':
        m = re.search(r'\((.*)\)\s*$', a)
        r['answer_text'] = re.sub(r'[`*]', '', m.group(1)) if m else 'Marks to All (MTA) in the official answer key.'
    recs.append(r); sols[rid] = sol
    report.append(f'Q{q["no"]:>2} {rid} {sec:<2} {ty:<9} {q["mk"]}M {q["ch"]:<4} {q["tc"]:<7} {r["difficulty"]} ans={ans}{"  fig" if imgs else ""}')

os.makedirs(out, exist_ok=True)
json.dump(recs, open(os.path.join(out, 'records.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(sols, open(os.path.join(out, 'solutions.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(figs, open(os.path.join(out, 'figures.json'), 'w'), ensure_ascii=False)
open(os.path.join(out, 'report.txt'), 'w').write('\n'.join(report) + '\n')
print('\n'.join(report)); print(len(recs), 'records,', len(figs), 'figures')
