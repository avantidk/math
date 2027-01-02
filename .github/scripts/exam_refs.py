#!/usr/bin/env python3
"""The facts of the public pages /syllabus and /marking-scheme (owner's order, 28 Dec 2026, v1274).

    python3 .github/scripts/exam_refs.py <syllabus.md> <marking-schemes.md>
    python3 .github/scripts/exam_refs.py pg        (only CSIR-NET and GATE: their chapters are in pg_syllabus.py, their marking in PG_MK below)

The two files are the owner's own skills "math-syllabus" (references/syllabus.md) and "math-marking-scheme" (references/marking-schemes.md): THEY are the master.
When a syllabus or a pattern changes, change the skill, run this script and then build_seo.py. It writes .github/scripts/exam-refs.json (names only: no codes, no working remarks)."""
import json, os, re, sys

HEAD = ['Section', 'Questions', 'Type', 'Correct', 'Wrong']
PG_MK = {   # CSIR-NET: official information bulletin of December 2026; GATE: the GATE 2026 paper
 'net': (['CSIR-NET (704)', '120, answer 60', '200', '3 hours', 'By part, see below', 'By part, see below', 'No, same as 2026'],
         [HEAD, [['A, Q.1 to Q.20: General Aptitude', '20, answer any 15', 'MCQ', '+2', '−0.5'], ['B, Q.21 to Q.60: Mathematics', '40, answer any 25', 'MCQ', '+3', '−0.75'],
                 ['C, Q.61 to Q.120: Mathematics', '60, answer any 20', 'one or more correct', '+4.75', '0, no partial marks']]]),
 'gate': (['GATE (MA)', '65, all to be answered', '100', '3 hours', '+1 or +2 by question', '−1/3 or −2/3 in MCQs only', 'No, same as 2026'],
          [HEAD, [['General Aptitude, Q.1 to Q.5', '5', 'MCQ', '+1', '−1/3'], ['General Aptitude, Q.6 to Q.10', '5', 'MCQ', '+2', '−2/3'],
                  ['Mathematics, Q.11 to Q.35', '25', 'MCQ', '+1', '−1/3'], ['Mathematics, Q.11 to Q.35', '', 'one or more correct, numerical', '+1', '0, no partial marks'],
                  ['Mathematics, Q.36 to Q.65', '30', 'MCQ', '+2', '−2/3'], ['Mathematics, Q.36 to Q.65', '', 'one or more correct, numerical', '+2', '0, no partial marks']]])}

CPG_MK = ['CUET-PG (SCQP19)', '75, all compulsory', '300', '90 minutes', '+4', '−1', 'No, same as 2026']   # NTA: syllabus of SCQP19; the question papers of 2023 and 2024 on nta.ac.in
CPG_YEARS = [['Year', 'Questions', 'Marks', 'Time', 'Correct', 'Wrong'], [['2025 and 2026', '75', '300', '90 minutes', '+4', '−1'], ['2024', '75', '300', '105 minutes', '+4', '−1'], ['2022 and 2023', '100 (75 of Mathematics)', '400', '120 minutes', '+4', '−1']]]


def pg(d):
    import pg_syllabus as P
    d['syllabus']['cpg'] = [{k: c[k] for k in 'cnt'} for c in P.CPG]; cur = d['marking']['current'][1]; cur[:] = [r for r in cur if r[0] != CPG_MK[0]] + [CPG_MK]; d['marking']['years']['CUET-PG'] = CPG_YEARS
    for k, e in (('net', 'CSIR-NET'), ('gate', 'GATE')):
        d['syllabus'][k] = [{'c': c, 'n': v['name'], 't': [[t] for t in P.topics_of(e, c)]} for c, v in P.CH.items() if e in v['in']]
        row, t = PG_MK[k]; d['marking'][k] = t; cur = d['marking']['current'][1]; cur[:] = [r for r in cur if r[0] != row[0]] + [row]
    return d


def cells(line): return [c.strip().replace('\\|', '|') for c in re.split(r'(?<!\\)\|', line.strip())[1:-1]]


def tables(lines):
    """-> list of (head, rows) of the Markdown tables in some lines."""
    out, cur = [], None
    for l in lines:
        if l.startswith('|'):
            c = cells(l)
            if cur is None: cur = [c, []]; out.append(cur)
            elif not all(re.fullmatch(r':?-+:?', x) for x in c): cur[1].append(c)
        else: cur = None
    return out


def syllabus(path):
    part, ch, out = 0, None, {}
    for l in open(path, encoding='utf-8'):
        if m := re.match(r'# (\d)\. ', l): part = int(m[1]); ch = None; continue
        if m := re.match(r'## (.+?) \(`(\w+)`\)', l): ch = {'c': m[2], 'n': m[1], 't': []}; out.setdefault(part, []).append(ch); continue
        if ch and l.startswith('| ') and not l.startswith('| Code'):    # name, then the status columns; a name may hold "|z|"
            k = {1: 2, 2: 1, 3: 1}.get(part, 0); x = l.strip()[1:-1].split('|', 1)[1].rsplit('|', k)
            ch['t'].append([y.strip() for y in x])
    st = {'Yes': 'y', 'Not named, sometimes asked': 's', 'Old papers only': 'o', 'No': 'o'}
    for chs in out.values():
        for c in chs: c['t'] = [[t[0]] + [st[x] for x in t[1:]] for t in c['t']]
    return {'jee': out[1], 'ncert': out[2], 'isc': out[3], 'jam': out[4], 'applied': out[5]}


def marking(path):
    secs, h2, h3 = {}, '', ''
    for l in open(path, encoding='utf-8'):
        l = l.rstrip('\n')
        if l.startswith('## '): h2, h3 = l[3:], ''; secs[h2] = {'': []}; continue
        if l.startswith('### '): h3 = l[4:]; secs[h2][h3] = []; continue
        if h2: secs[h2][h3].append(l)
    cur = secs['Current patterns (2027)']; out = {'current': tables(cur[''])[0], 'years': {}}
    out['cbse'] = tables(next(v for k, v in cur.items() if k.startswith('CBSE')))[0]
    out['isc'] = tables(next(v for k, v in cur.items() if k.startswith('ISC')))[0]
    out['jam'] = tables(next(v for k, v in cur.items() if k.startswith('IIT JAM')))[0]
    for k, v in secs.items():
        if not k.endswith('year by year'): continue
        name = k.split(' (')[0].split(':')[0]; rows = []
        for h, lines in v.items():
            if not h: continue
            m = re.search(r'\((\d+) papers?, (\d+) marks', h); full = re.sub(r' \(\d+ papers?.*', '', h); body = '\n'.join(lines)
            mk = m[2] if m else (x[1] if (x := re.search(r'^(\d+) marks', body, re.M)) else '')
            nq = x[1] if (x := re.search(r'^(\d+) questions\. The marks were never', body, re.M)) else ''
            for one in full.replace(name, '').replace('(Paper 1, Mathematics)', '').split(','):
                rows.append({'h': one.strip(), 'papers': int(m[1]) if m else 1, 'marks': mk, 'unknown': nq, 'table': (tables(lines) or [None])[0]})
        if rows: out['years'][name] = rows
        elif t := tables(v['']): out['years'][name] = t[0]
    out['whole'] = tables(secs['Whole-paper totals of older exams'][''])[0]
    return out


if __name__ == '__main__':
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    d = pg(json.load(open('.github/scripts/exam-refs.json', encoding='utf-8')) if sys.argv[1] == 'pg' else {'syllabus': syllabus(sys.argv[1]), 'marking': marking(sys.argv[2])})
    json.dump(d, open('.github/scripts/exam-refs.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print({k: (len(v), sum(len(c['t']) for c in v)) for k, v in d['syllabus'].items()}); print({k: len(v) for k, v in d['marking']['years'].items()})
