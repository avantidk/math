#!/usr/bin/env python3
"""The facts of the public pages /syllabus and /marking-scheme (owner's order, 28 Dec 2026, v1274).

    python3 .github/scripts/exam_refs.py <syllabus.md> <marking-schemes.md>

The two files are the owner's own skills "math-syllabus" (references/syllabus.md) and "math-marking-scheme" (references/marking-schemes.md): THEY are the master.
When a syllabus or a pattern changes, change the skill, run this script and then build_seo.py. It writes .github/scripts/exam-refs.json (names only: no codes, no working remarks)."""
import json, re, sys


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
    d = {'syllabus': syllabus(sys.argv[1]), 'marking': marking(sys.argv[2])}
    json.dump(d, open('.github/scripts/exam-refs.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print({k: (len(v), sum(len(c['t']) for c in v)) for k, v in d['syllabus'].items()}); print({k: len(v) for k, v in d['marking']['years'].items()})
