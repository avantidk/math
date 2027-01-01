#!/usr/bin/env python3
"""Chooses the questions of the two DPPs of every lecture (owner's orders, 30 Dec 2026, v1295 and v1297):
  "pyq"  the DPP: exactly 4 pages (3 pages of questions in ONE column, 1 page with the answer key and a hint for every question), at most 30 questions, the newest JEE Main and JEE Advanced questions first; other exams only
         where JEE has none, then our own questions ("own:" and "try:" in the lecture), written where the past papers of the topic are used up;
  "np"   the Non-PYQ DPP: exactly 2 pages, at most 20 practice questions, answer key only; "npown:" = own questions for topics with few.
Only questions of the lecture's own subtopic (or named by its "dppx:" line), about a fifth easy (L1) and a quarter tough (L3); never one that stands in a lecture, a BONUS, a written past question, or nearly the same question again.
Usage: python3 .github/scripts/learn_dpp.py <folder> [chapter]     folder as for learn_np.py (np/<chapter>.json, qb/data/figures-np.json); a chapter that has its DPPs is left as it is, FORCE=1 chooses again
-> learn/dpp.json  {chapter: {lecture: {"pyq": [{"p": page, "l": level, "i": id | "q": text, "a": answer, "m": 1 = one or more correct}], "np": [...]}}}  and  learn/np-dpp.json (the chosen practice questions WITHOUT solutions).
Afterwards write the missing hints (learn/hints.json; the script lists them in <folder>/hints-todo.txt), then build_seo.py and learn_pdf.py.
The real height of every question is measured in the browser (learn_pdf.measure), so the pages come out exactly full."""
import json, os, re, sys, glob, difflib, hashlib
import build_learn
from build_learn import parse, HERE, hkey
plain = lambda s: re.sub(r'\s+', ' ', re.sub(r'\\[a-zA-Z]+|[\\{}$()\[\]]', ' ', s.lower())).strip()
nums = lambda s: sorted(re.findall(r'\d+', s))
def adv(q): return q['id'].startswith(('JA2', 'IIT'))
def same(a, b):   # the same question again: nearly the same words, or the same numbers in similar words
    x, y = set(a.split()), set(b.split()); j = len(x & y) / (len(x | y) or 1)
    if j < .35: return False
    r = difflib.SequenceMatcher(None, a, b, autojunk=False); eq = nums(a) == nums(b) and len(nums(a)) > 1; lim = .6 if eq else .92
    return r.real_quick_ratio() > lim and r.quick_ratio() > lim and r.ratio() > lim
def lines(src, k):
    m = re.search(rf'(?ms)^{k}:\s*\n(.*?)^end$', src); return [x for x in m[1].split('\n') if x.strip()] if m else []
def tier(q):   # 0 = newest JEE papers ... 4 = other exams
    i, y = q['id'], int(q.get('year') or 0)
    return 0 if i.startswith('JM') and y >= 2021 or i.startswith('JA2') and y >= 2016 else 1 if i.startswith(('JM', 'JA2')) else 2 if i.startswith(('IIT', 'AIEEE')) and y >= 2005 else 3 if i.startswith(('IIT', 'AIEEE')) else 4
# read and left out: another topic, a chapter of Class 12, plane geometry, nearly the same as another one, or no clear answer
DROP = set('''AL-11M10-DY1-8 BB-18-2-003 BB-18-1-043 BB-18-1-004 AL-11M11-DY18-3 AL-11M11-O2-27 AL-11M11-O2-22 AL-11M11-O4-8 AL-11M11-DY19-1 AL-11M11-DY3-12 AL-11M11-O1-70 AL-11M11-DY7-1
AL-12M23-O4-8 AL-12M23-DY10-4 AL-12M23-O1-23 BB-26-3-009 AL-12M23-DY1-3 AL-12M23-O2-15 BB-26-1-022 BB-26-2-020 AL-12M23-O3-5 AL-12M23-O3-6 AL-12M23-O2-7 AL-12M23-O1-28 AL-12M23-O1-17 AL-12M23-O3-10 BB-26-2-001 BB-26-2-003 BB-26-2-011 BB-26-3-001 BB-26-3-002 BB-26-4-001 BB-17-1-046 AL-11M9-DY3-5 AL-11M9-O1-36 AL-11M9-O1-32 AL-11M9-O1-34 AL-11M9-O1-35 AL-11M9-O1-41 AL-11M9-O1-46 AL-11M9-DY2-4 AL-11M9-DY2-6 AL-11M9-DY3-6 AL-11M9-DY4-4 AL-11M9-DY2-3 AL-11M9-DY3-1 AL-11M9-DY1-6 AL-11M9-DY1-3 AL-11M9-O1-33 AL-11M9-DY3-3 AL-11M9-O1-37 AL-11M9-DY1-1 AL-11M9-DY4-1 AL-11M9-DY1-5 AL-11M9-DY3-2 AL-11M9-O1-38 AL-11M9-O1-31 BB-17-1-052 AL-11M9-O2-24 AL-11M9-DY14-3 BB-17-1-014 BB-17-5-004 AL-11M9-O3-4 AL-11M9-DY10-10 BB-17-4-003'''.split())
PAGE, GAP, HEAD = 256, 6, 10   # millimetres: height of a page, least space between two questions, the strip "Easy"
def breaks(rows, caps):
    """The best page breaks: [(first, last+1)...] with every page filled about equally, or None when the rows do not fit."""
    H = [r['h'] + GAP + (HEAD if k == 0 or rows[k - 1]['l'] != r['l'] else 0) for k, r in enumerate(rows)]; n = len(rows); best = None
    def slack(a, b, c): s = c - sum(H[a:b]); return None if s < 0 or b <= a else s
    cuts = [()] if len(caps) == 1 else [(a,) for a in range(1, n)] if len(caps) == 2 else [(a, b) for a in range(1, n) for b in range(a + 1, n)]
    for c in cuts:
        e = [0, *c, n]; s = [slack(e[k], e[k + 1], caps[k]) for k in range(len(caps))]
        if None in s: continue
        v = sum((x / (e[k + 1] - e[k])) ** 2 for k, x in enumerate(s))
        if best is None or v < best[0]: best = (v, e)
    return best[1] if best else None
def fill(E, M, T, caps, most, key):
    """Takes questions from the three lists (already in order of preference) until the pages are full."""
    pick = {'L1': [], 'L2': [], 'L3': []}; src = {'L1': list(E), 'L2': list(M), 'L3': list(T)}; ok = None; dead = 0
    def rows(): return [z for k in ('L1', 'L2', 'L3') for z in pick[k]]
    while sum(map(len, pick.values())) < most and any(src.values()) and dead < 6:
        n = len(rows()) + 1; want = {'L1': .2 * n, 'L3': .26 * n, 'L2': .54 * n}
        k = max((k for k in src if src[k]), key=lambda k: want[k] - len(pick[k])); z = src[k].pop(0); pick[k].append(z); r = rows(); b = breaks(r, key(r)) if len(r) >= len(caps) else [0]
        if b is None: pick[k].remove(z); dead += 1; continue   # too long for the room that is left: try the next one
        ok = b
    r = rows(); b = breaks(r, key(r))
    for k, z in enumerate(r): z['p'] = next(j for j in range(len(caps)) if k < b[j + 1]) + 1
    return r
def main():
    import learn_pdf
    W = os.path.abspath(sys.argv[1]); os.chdir(HERE + '/../..'); f = f'{HERE}/learn/dpp.json'; out = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
    fn = f'{HERE}/learn/np-dpp.json'; NP = json.load(open(fn, encoding='utf-8')) if os.path.exists(fn) else {}; mg = json.load(open(f'{HERE}/topic-merge.json', encoding='utf-8'))
    man = {r['id'] for r in json.load(open(f'{HERE}/q-manifest.json', encoding='utf-8')).values()}; bank = {}
    for p in glob.glob('bank/pyq/*.json'):
        d = json.load(open(p, encoding='utf-8'))
        for q in (d.values() if isinstance(d, dict) else d): bank[q['id']] = q
    for p in sorted(glob.glob(f'{HERE}/learn/1*.md')):
        code = os.path.basename(p).split('-')[0]
        if len(sys.argv) > 2 and sys.argv[2] != code or code in out and not os.environ.get('FORCE'): continue
        raw = open(p, encoding='utf-8').read(); L = parse(p); used = set(re.findall(r'(?m)^ex[qn]: (\S+)', raw)) | {x for l in re.findall(r'(?m)^pyq: (.*)', raw) for x in l.split()}
        extra = {x for l in re.findall(r'(?m)^dppx: (.*)', raw) for x in l.split()}; F = json.load(open(f'{W}/qb/data/figures-np.json', encoding='utf-8')); PQ = {q['id']: q for q in json.load(open(f'{W}/np/{code}.json', encoding='utf-8'))}
        seen = [plain((bank.get(x) or PQ[x])['question']) for x in used]; chap = [plain(q['question']) for q in bank.values() if q['chapter_code'] == code]; cand = {}
        for x in L:   # everything that could be taken
            mine = ' '.join(re.findall(r'(?m)^dppx: (.*)', x['src'])).split(); t = f'JEE-{code}.{x["n"]}'; c = cand[x['n']] = {'pyq': [], 'np': []}
            for q in bank.values():
                if q['id'] in used or q['id'] not in man or not (q['topic_code'] == t and q['id'] not in extra or q['id'] in mine): continue
                if q['answer'] == 'BONUS' or q['type'] in ('Subjective', 'Matching') or 'Para:' in q['question'] or not q.get('options') and q['type'] != 'Numerical' or len(q['question']) > 700: continue
                if q['id'].startswith(('CBSE', 'ISC', 'CUET', 'JAM')): continue
                c['pyq'].append({'l': q['difficulty'], 'i': q['id'], **({'m': 1} if q['type'] == 'MSQ' else {}), '_': (tier(q), -int(re.sub(r'\D', '', q['sort_date'])[:8])), 'w': plain(q['question'])})
            for l in lines(x['src'], 'own') + ['L1 | ' + y for y in lines(x['src'], 'try')]:
                lv, r = l.split(' | ', 1); q, a = r.split(' || ')[:2]; c['pyq'].append({'l': lv, 'q': q, 'a': a, '_': (9, 0), 'w': plain(q)})
            for l in lines(x['src'], 'npown'):
                lv, r = l.split(' | ', 1); q, a = r.split(' || ')[:2]; c['np'].append({'l': lv, 'q': q, 'a': a, '_': (2, ''), 'w': plain(q), 'z': {'answer': a}})
            for q in PQ.values():
                if q['id'] in DROP: continue
                if q['id'] in used or q.get('pyq') or mg.get(q['topic_code'], q['topic_code']) != t or q['answer'] in ('BONUS', '') or len(q['question']) > 650: continue
                a = str(q['answer'])
                if q['type'] == 'Subjective' and (len(a) > 60 or '\n' in a or re.search(r'(?i)prov|show that|hence', q['question'] + a)): continue   # a written question only with one short answer
                if q['type'] == 'Comprehension' and re.search(r'(?i)above|previous|same (circle|line|parabola)', q['question'].split('\n')[-1]): continue
                w = plain(q['question'])
                if any(same(w, y) for y in chap): continue   # it is really a past question
                if (q['id'] in F) and not F[q['id']]['svg'].lstrip().startswith('<svg'): continue
                c['np'].append({'l': q['difficulty'], 'i': q['id'], **({'m': 1} if q['type'] == 'MSQ' or q['type'] == 'Comprehension' and ',' in a and q.get('options') else {}), '_': ({'MCQ': 0, 'Numerical': 0, 'MSQ': 0, 'Matching': 1, 'Comprehension': 1}.get(q['type'], 3), hashlib.sha1(q['id'].encode()).hexdigest()), 'w': w, 'z': q})
        import learn_np
        allq = {}
        for c in cand.values():
            for k in ('pyq', 'np'):
                for z in c[k]:
                    if k == 'np' and 'i' in z: NP[z['i']] = learn_np.row(z['z'], F, None)
                    allq[z.get('i') or hkey(z['q'])] = z
        json.dump(NP, open(fn, 'w', encoding='utf-8'), ensure_ascii=False); build_learn.NP.clear(); h = learn_pdf.measure(allq); res = {}
        # the questions with the fewest candidates first, so that a poor topic keeps its own
        for x in L:
            c = cand[x['n']]; r_ = {}
            for k in ('pyq', 'np'):
                pool = []
                for z in sorted(c[k], key=lambda z: z['_']):
                    z['h'] = h[z.get('i') or hkey(z['q'])]
                    if z['h'] > 105 or (z.get('i') or z['q']) in used or any(same(z['w'], s) for s in seen): continue
                    if any(same(z['w'], y['w']) for y in pool): continue
                    pool.append(z)
                E, M, T = ([z for z in pool if z['l'] == l] for l in ('L1', 'L2', 'L3'))
                if k == 'pyq':
                    jee = lambda P: [z for z in P if z['_'][0] <= 2]; oth = lambda P: [z for z in P if z['_'][0] > 2]
                    a = [z for z in jee(T) if z['i'].startswith('JA2')]; b = [z for z in jee(T) if z not in a]; T = [z for y in zip(a, b) for z in y] + a[len(b):] + b[len(a):] + oth(T)
                    a = [z for z in M if z.get('i', '').startswith('JA2')][:4]; M = [z for z in M if z not in a]
                    for n, z in enumerate(a): M.insert(3 * n + 2, z)   # a JEE Advanced question after every second or third one
                    caps = [PAGE - 24, PAGE, PAGE]; most = 30; key = lambda r: caps
                else:
                    short = lambda r: sum(1 for z in r if len(re.sub(r'\\[a-z]+|[\\(){}$ ]', '', str(z['z']['answer']))) <= 5)
                    caps = [PAGE - 24, PAGE]; most = 20; key = lambda r: [caps[0], caps[1] - 12 - 15 * -(-short(r) // 10) - 9 * -(-(len(r) - short(r)) // 2)]
                r = fill(E, M, T, caps, most, key)
                for z in r: used.add(z.get('i') or z['q']); seen.append(z['w'])
                r_[k] = [{a: b for a, b in z.items() if a in ('p', 'l', 'i', 'q', 'a', 'm')} for z in r]; n = [sum(z['l'] == l for z in r) for l in ('L1', 'L2', 'L3')]; t = [sum(z['_'][0] == y for z in r) for y in (0, 1, 2, 3, 4, 9)]
                print(f'{code} {x["n"]:>2} {x["name"][:36]:<36} {k:<3} {len(r):>2} {n}', f'JEE new {t[0]} old {t[1]} IIT/AIEEE {t[2] + t[3]} other {t[4]} own {t[5]}' if k == 'pyq' else '', f'filled {sum(z["h"] + GAP for z in r) / sum(key(r)):.0%}')
            res[str(x['n'])] = r_
        out[code] = res
    for k, a in EXACT.items():
        if k in NP: NP[k]['a'] = a
    on = {z['i'] for c in out.values() for l in c.values() for z in l['np'] if 'i' in z}; json.dump({k: NP[k] for k in sorted(on)}, open(fn, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); __import__('learn_np').sweep()
    json.dump(out, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); hf = f'{HERE}/learn/hints.json'; H = json.load(open(hf, encoding='utf-8')) if os.path.exists(hf) else {}; sol = {}; todo = []
    for c, ls in out.items():
        sol.update(json.load(open(f'bank/sol/{c}.json', encoding='utf-8')))
        for n, l in ls.items():
            todo.append(f'\n## {c}.{n}')
            for z in l['pyq']:
                k = z.get('i') or hkey(z['q'])
                if k not in H: s = sol.get(k, ''); s = s if isinstance(s, str) else s.get('t', ''); todo.append(f'{k} | {z["q"] if "q" in z else bank[k]["question"]} => {z.get("a") or bank[k]["answer"]} || {s[:260]}'.replace('\n', ' '))
    open(f'{W}/hints-todo.txt', 'w', encoding='utf-8').write('\n'.join(todo)); print(sum(' | ' in t for t in todo), 'hints to write')
# answers stored as a range for the online tests: the printed key shows the exact value
EXACT = {'AL-11M9-O3-7': r'\(\frac{32}3\)', 'AL-12M23-O3-7': r'\(\sqrt2\)', 'AL-12M23-O3-8': r'\(\frac23\)', 'AL-12M23-O4-10': r'\(\sqrt6\)'}
if __name__ == '__main__': main()
