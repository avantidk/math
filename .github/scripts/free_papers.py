#!/usr/bin/env python3
"""The free papers of the home page (owner's order, 25 Dec 2026): ONE latest paper of each exam, open to everybody without a login (/free-paper).

  python3 .github/scripts/free_papers.py <work folder>

<work folder> holds copies from the private bucket / database (never committed): papers/<key>.json of every key below, figures.json
(= qb/data/figures.json), sol/<chapter>.json of their chapters and marking.json (the paper_marking rows: [{paper_key, scheme}, ...]).
Writes free/<slug>.json (questions, options, answer keys, figures, marks; NO ids), free/<slug>-sol.json
(the full solutions in the same order, read only after Submit; owner's order, 25 Dec 2026) and .github/scripts/free-papers.json (light facts
for build_seo.py: the tiles). When a newer paper is added to the bank, change its row here, run this, then build_seo.py."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import board_syllabus as SY

# slug (= logo img/exams/<slug>.webp), exam name, paper key, when, minutes (the same time as the dashboard's test of that paper)
PAPERS = [
    ('jee-main', 'JEE Main', 'Main-2026-8-Apr-2026-Shift-2-c01257', '8 Apr 2026, Shift 2', 75),
    ('jee-advanced', 'JEE Advanced', 'Adv-2026-Paper-2-c061ad', '2026, Paper 2', 65),
    ('iit-jee', 'IIT-JEE', 'Adv-2012-8-Apr-2012-Paper-2-848fdc', '8 Apr 2012, Paper 2', 65),
    ('aieee', 'AIEEE', 'Main-2012-26-May-2012-Online-5a6fed', '26 May 2012, Online', 75),
    ('kcet', 'KCET', 'KCET-2026-24-Apr-2026-038e29', '24 Apr 2026', 80),
    ('nda', 'NDA', 'NDA-2026-13-Sep-2026-NDA-II-2bb2e5', '13 Sep 2026, NDA II', 150),
    ('iat', 'IAT', 'IAT-2026-7-Jun-2026-ad6b94', '7 Jun 2026', 50),
    ('cbse', 'CBSE Class 12', 'CBSE-2026-CBSE-12-2026-65-1-1-475368', '2026, Set 65/1/1', 30),
    ('isc', 'ISC Class 12', 'ISC-2026-2026-Improvement-908496', '2026 Improvement', 24),
    ('cuet-ug', 'CUET-UG', 'CUET-2026-14-May-2026-Shift-2-Slot-2-62ea55', '14 May 2026, Shift 2', 60),
    ('iit-jam', 'IIT JAM', 'JAM-2026-15-Feb-2026-Forenoon-2333dd', '15 Feb 2026, Forenoon', 180),
    ('cuet-pg', 'CUET-PG', 'CPG-2026-18-Mar-2026-Shift-2-c33c9b', '18 Mar 2026, Shift 2', 90),
    ('csir-net', 'CSIR-NET', 'NET-2026-17-Jul-2026-Shift-2-78cac7', 'June 2026', 180),
    ('gate', 'GATE', 'GATE-2026-7-Feb-2026-39aae5', '7 Feb 2026', 180),
]
SEC = {
    'jee-main': {'A': 'Section A · Multiple choice', 'B': 'Section B · Numerical value'},
    'jee-advanced': {'1': 'Section 1 · One correct option', '2': 'Section 2 · One or more correct', '3': 'Section 3 · Numerical value', '4': 'Section 4 · Paragraph Based Questions'},
    'iit-jee': {'I': 'Section I · One correct option', 'II': 'Section II · Paragraph questions', 'III': 'Section III · One or more correct'},
    'cbse': {'A': 'Section A · 1 mark each'},
    'isc': {'A': 'Section A · Compulsory', 'B': 'Section B · Vectors, 3D geometry, areas', 'C': 'Section C · Commerce mathematics'},
    'cuet-ug': {'A': 'Section A · Compulsory', 'B1': 'Section B1 · Mathematics', 'B2': 'Section B2 · Applied Mathematics'},
    'iit-jam': {'A1': 'Section A · MCQ, 1 mark each', 'A2': 'Section A · MCQ, 2 marks each', 'B': 'Section B · MSQ, 2 marks each', 'C1': 'Section C · Numerical, 1 mark each', 'C2': 'Section C · Numerical, 2 marks each'},
    'csir-net': {'A': 'Part A · General Aptitude', 'B': 'Part B · One correct option', 'C': 'Part C · One or more correct'},
    'gate': {'GA1': 'General Aptitude · 1 mark each', 'GA2': 'General Aptitude · 2 marks each', 'MA1': 'Mathematics · 1 mark each', 'MA2': 'Mathematics · 2 marks each'},
}
CHOICE = {'cuet-ug': ['B1', 'B2']}   # the student takes one of these sections

def main(work):
    figs = json.load(open(f'{work}/figures.json', encoding='utf-8'))
    marks = {r['paper_key']: r['scheme'] for r in json.load(open(f'{work}/marking.json', encoding='utf-8'))}
    os.makedirs('free', exist_ok=True); light = []
    for slug, exam, key, when, mins in PAPERS:
        rs = json.load(open(f'{work}/papers/{key}.json', encoding='utf-8')); sch = marks[key]; names = SEC.get(slug, {})
        rs.sort(key=lambda r: (int(r['qno']), r['id']))
        if slug == 'cbse': rs = [r for r in rs if r['section'] == 'A']   # board paper: the test is its 20 MCQs (owner, 26 Dec 2026); the written sections are for reading and download
        if slug == 'isc': rs = [r for r in rs if r['type'] == 'MCQ']   # ISC: its MCQs, of all three sections, like the dashboard's test (owner, 27 Dec 2026)
        def half(r):
            a = str(r['answer']).strip()
            t = {'Matching': 'MCQ'}.get(r['type'], r['type'])
            if t in ('Subjective', 'Comprehension'): t = 'MSQ' if ',' in a else 'MCQ'
            assert t in ('MCQ', 'MSQ', 'Numerical'), (r['id'], t)
            if a != 'BONUS': assert re.fullmatch(r'-?\d+(\.\d+)?( to -?\d+(\.\d+)?)?', a) if t == 'Numerical' else re.fullmatch(r'[A-D](,[A-D])*', a.replace(' ', '')), (r['id'], a)
            q = r['question']; f = (figs.get(r['id']) or {}).get('svg'); has = '{{figure}}' in q
            assert f or not has, (r['id'], 'figure missing')
            m = re.match(r'\s*<img\b[^>]*\ssrc="(data:image/[^"]+)"', f or '')
            o = {'t': t, 'q': q, 'a': a.replace(' ', '') if t == 'MSQ' else a}
            if t != 'Numerical': o['o'] = r['options']; assert len(r['options']) == 4, r['id']
            if f: o['f'] = {'img': m.group(1)} if m else {'svg': f}
            return o
        sols = {}
        for c in sorted({r['chapter_code'] for r in rs}):   # only the copy in the question's own chapter file: files can still hold old copies of moved questions
            d_ = json.load(open(f'{work}/sol/{c}.json', encoding='utf-8')); sols.update({r['id']: d_[r['id']] for r in rs if r['chapter_code'] == c})
        def sol(r):
            t = sols[r['id']]; o = {'s': re.sub(r'\{\{solfig\}\}', '{{figure}}', t)}; f = (figs.get(r['id'] + '#sol') or {}).get('svg')
            assert isinstance(t, str) and t.strip() and ('{{figure}}' in o['s']) == bool(f), (r['id'], 'solution figure')
            if f: m = re.match(r'\s*<img\b[^>]*\ssrc="(data:image/[^"]+)"', f); o['f'] = {'img': m.group(1)} if m else {'svg': f}
            return o
        qs, by, secs, ss = [], {}, [], []
        for r in rs:
            m = re.match(r'(CBSE\d+(?:S\d+)?-Q\d+)B$', r['id'])
            if m and m.group(1) in by: by[m.group(1)]['alt'] = half(r); ss[-1]['alt'] = sol(r); assert qs[-1] is by[m.group(1)]; continue   # the OR half of a CBSE question
            o = half(r); s = str(r.get('section') or '') if names else ''
            rule = (sch.get('sections') or {}).get(f"{s}:{o['t']}") or (sch.get('sections') or {}).get(s) or sch['types'][o['t']]
            o['c'], o['w'] = rule['c'], 0 if slug == 'cbse' else rule.get('w', 0)
            for k in ('p', 'pp'):
                if rule.get(k): o[k] = 1
            if s:
                o['s'] = s
                if s not in [x['k'] for x in secs]: secs.append({'k': s, 'name': names[s], 'note': '' if slug == 'isc' else r.get('section_note') or '', **({'mx': rule['max']} if rule.get('max') else {})})   # mx: "answer any n" (CSIR-NET)   # the ISC notes speak of the written questions
            by[re.sub(r'A$', '', r['id'])] = o; qs.append(o); ss.append(sol(r))
        ch = CHOICE.get(slug, []); taken = [q for q in qs if q.get('s') not in ch[1:]]
        d = {'slug': slug, 'exam': exam, 'when': when, 'mins': mins, 'secs': secs, 'qs': qs}
        if ch: d['choose'] = ch
        json.dump(d, open(f'free/{slug}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        json.dump(ss, open(f'free/{slug}-sol.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        cnt = {}
        for r in rs: cc = SY.shown(r)[0]; cnt.setdefault(cc, [cc, SY.label(cc) if cc in SY.NAME else r['chapter'], 0])[2] += 1
        lv = [sum(1 for r in rs if r.get('difficulty') == k) for k in ('L1', 'L2', 'L3')]; assert sum(lv) == len(rs), slug
        mxs = {x['k']: x['mx'] for x in secs if x.get('mx')}; most = sum(q['c'] for q in taken if q.get('s') not in mxs) + sum(n * next(q['c'] for q in taken if q.get('s') == k) for k, n in mxs.items())
        light.append({'slug': slug, 'exam': exam, 'when': when, 'mins': mins, 'n': len(taken), 'max': round(most, 2), 'lv': lv, 'ch': sorted(cnt.values(), key=lambda x: (-x[2], x[0]))})
        print(light[-1], os.path.getsize(f'free/{slug}.json'), os.path.getsize(f'free/{slug}-sol.json'))
    json.dump(light, open('.github/scripts/free-papers.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

main(sys.argv[1])
