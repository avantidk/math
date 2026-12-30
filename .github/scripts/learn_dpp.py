#!/usr/bin/env python3
"""Chooses the 20 questions of the DPP of every lecture (owner's order, 30 Dec 2026, v1295): only questions of the lecture's own subtopic, 5 easy (L1), 10 medium (L2), 5 a bit tough (L3), from KCET, NDA, IAT, AIEEE, JEE Main,
JEE Advanced and IIT-JEE papers (bank/), never one that is an example or a "JEE question" of a lecture, a BONUS or a written question. What the papers lack is filled with our own questions ("own:" and "try:" in the lecture).
Never practice-book (Non-PYQ) questions: these files are public.  Usage: python3 .github/scripts/learn_dpp.py [chapter]   -> .github/scripts/learn/dpp.json  {chapter: {lecture number: [[level, question id | "own", text, answer]...]}}
A chapter that already has its DPPs is left as it is (students share them); FORCE=1 chooses again."""
import json, os, re, sys, glob, difflib
from build_learn import parse, HERE
E = {'JM': 'JEE Main', 'Adv': 'JEE Advanced', 'IIT': 'IIT-JEE'}
KEEP = ('KCET', 'NDA', 'IAT', 'AIEEE', 'JM', 'JEE Main', 'JEE Advanced', 'Adv', 'IIT', 'IIT-JEE', 'JEE Advanced', 'JA')
plain = lambda s: re.sub(r'\s+', ' ', re.sub(r'\\[a-zA-Z]+|[\\{}$()\[\]]', ' ', s.lower())).strip()
def adv(q): return q['id'].startswith(('JA2', 'IIT'))
def same(a, b):   # the same question again: nearly the same words, or the same numbers in similar words
    x, y = set(a.split()), set(b.split()); j = len(x & y) / (len(x | y) or 1); n = lambda s: sorted(re.findall(r'\d+', s))
    if j < .35: return False
    r = difflib.SequenceMatcher(None, a, b, autojunk=False); eq = n(a) == n(b) and len(n(a)) > 1; lim = .6 if eq else .92
    return r.real_quick_ratio() > lim and r.quick_ratio() > lim and r.ratio() > lim
def lines(src, k):
    m = re.search(rf'(?ms)^{k}:\s*\n(.*?)^end$', src); return [x for x in m[1].split('\n') if x.strip()] if m else []
def main():
    f = f'{HERE}/learn/dpp.json'; out = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
    man = {r['id'] for r in json.load(open(f'{HERE}/q-manifest.json', encoding='utf-8')).values()}; bank = {}
    for p in glob.glob('bank/pyq/*.json'):
        d = json.load(open(p, encoding='utf-8'))
        for q in (d.values() if isinstance(d, dict) else d): bank[q['id']] = q
    for p in sorted(glob.glob(f'{HERE}/learn/1*.md')):
        code = os.path.basename(p).split('-')[0]
        if len(sys.argv) > 1 and sys.argv[1] != code or code in out and not os.environ.get('FORCE'): continue
        raw = open(p, encoding='utf-8').read(); L = parse(p); used = set(re.findall(r'(?m)^exq: (\S+)', raw)) | {x for l in re.findall(r'(?m)^pyq: (.*)', raw) for x in l.split()}
        extra = {x for l in re.findall(r'(?m)^dppx: (.*)', raw) for x in l.split()}; seen = [plain(bank[x]['question']) for x in used]; res = {}
        for x in L:
            mine = re.findall(r'(?m)^dppx: (.*)', x['src']); mine = mine[0].split() if mine else []; t = f'JEE-{code}.{x["n"]}'; pool = []
            for q in list(bank.values()):
                if q['id'] in used or q['id'] not in man or not (q['topic_code'] == t and q['id'] not in extra or q['id'] in mine): continue
                if q['answer'] == 'BONUS' or q['type'] in ('Subjective', 'Matching') or 'Para:' in q['question'] or not q.get('options') and q['type'] != 'Numerical' or len(q['question']) > 900: continue
                if q['id'].startswith(('CBSE', 'ISC', 'CUET', 'JAM')): continue
                pool.append(q)
            pool.sort(key=lambda q: q['sort_date'], reverse=True)
            easy = sorted([q for q in pool if q['difficulty'] == 'L1'], key=lambda q: not q['id'].startswith(('KCET', 'NDA', 'IAT')))
            hard = sorted([q for q in pool if q['difficulty'] == 'L3'], key=lambda q: not adv(q)); med = [q for q in pool if q['difficulty'] == 'L2']; own = {'L1': [], 'L2': [], 'L3': []}
            for l in lines(x['src'], 'own'): lv, r = l.split(' | ', 1); own[lv].append(r.split(' || '))
            own['L1'] += [l.split(' || ') for l in lines(x['src'], 'try')]; pick = {'L1': [], 'L2': [], 'L3': []}
            def take(lv, qs, n, cap=99):
                k = 0
                for q in qs:
                    if len(pick[lv]) >= n or k >= cap: break
                    if q['id'] in used: continue
                    w = plain(q['question'])
                    if any(same(w, s) for s in seen): continue
                    used.add(q['id']); seen.append(w); pick[lv].append([lv, q['id']]); k += 1
            def mineq(lv, n):
                for q, a in own[lv]:
                    if len(pick[lv]) >= n: break
                    if ['own', q, a] not in [z[1:] for z in pick[lv]]: pick[lv].append([lv, 'own', q, a])
            take('L1', easy, 5); mineq('L1', 5)
            take('L3', hard, 5, 3); take('L3', [q for q in hard if not adv(q)], 5); take('L3', hard, 5); mineq('L3', 5); a = [q for q in med if adv(q)]; take('L3', a, 5)
            take('L2', [q for q in med if q['id'].startswith(('KCET', 'NDA', 'IAT'))], 3); take('L2', [q for q in med if adv(q)], 5, 2); take('L2', [q for q in med if q['id'].startswith('JM')], 10); take('L2', med, 10); mineq('L2', 10)
            if len(pick['L3']) < 5: take('L3', med, 5)
            for lv, n in (('L2', 12), ('L1', 5), ('L3', 6)):   # still short: more of another level
                miss = 20 - sum(map(len, pick.values()))
                if miss > 0: take(lv, med if lv == 'L2' else hard if lv == 'L3' else easy, min(n, len(pick[lv]) + miss)); mineq(lv, min(n, len(pick[lv]) + 20 - sum(map(len, pick.values()))))
            row = pick['L1'] + pick['L2'] + pick['L3']; res[str(x['n'])] = row; c = [len(pick[k]) for k in ('L1', 'L2', 'L3')]; o = sum(z[1] == 'own' for z in row)
            print(f'{code} {x["n"]:>2} {x["name"]:<42} {c} own {o}', '' if len(row) == 20 else '<<< SHORT')
        out[code] = res
    json.dump(out, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
if __name__ == '__main__': main()
