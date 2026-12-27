#!/usr/bin/env python3
"""Questions of the public games (/games; owner's order, 27 Dec 2026): ONLY L1 multiple-choice questions of past papers of CBSE, ISC, KCET and NDA.

  python3 .github/scripts/games_data.py <work folder>

<work folder> holds copies from the private bucket (never committed): qb/data/pyq.json and index/questions.json. Writes games/l1.json, shared by every game:
{"ch": {code: chapter name}, "q": [[exam, chapter code, question, [4 options], answer 0-3, /q/ page slug, paper label], ...]}. Left out: questions with a figure, long texts
(they must be readable on a classroom board), BONUS, copies of one question (the oldest paper's copy stays) and questions without a public /q/ page (the page holds the solution).
Run it again after questions, answers or levels of these exams change. Never a practice (non-PYQ) question: those are Premium."""
import json, re, sys
EXAMS = ('CBSE', 'ISC', 'KCET', 'NDA')

def main(work):
    qs = json.load(open(f'{work}/qb/data/pyq.json', encoding='utf-8'))
    slug = {v['id']: (s, v['cp']) for s, v in json.load(open('.github/scripts/q-manifest.json', encoding='utf-8')).items()}
    norm = lambda r: re.sub(r'[\s$\\{}().,:;]|left|right|dfrac|frac|displaystyle', '', r['question'] + '|'.join(sorted(r['options']))).lower()
    out, seen, names = [], set(), {}
    for r in sorted((r for r in qs if r['exam'] in EXAMS and r['difficulty'] == 'L1'), key=lambda r: (str(r.get('sort_date') or r['year']), r['id'])):
        q, o = r['question'].strip(), r.get('options') or []
        if r['type'] != 'MCQ' or r['answer'] not in list('ABCD') or len(o) != 4 or r['id'] not in slug: continue
        if '{{' in q + ''.join(o) or 'fig' in r: continue
        if len(q) > 240 or q.count('\n') > 3 or max(map(len, o)) > 80 or re.search(r'Para:|List[- ]I|Column|figure|graph shown|given below|Assertion|<', q): continue
        k = norm(r)
        if k in seen: continue
        seen.add(k); names[r['chapter_code']] = r['chapter']
        out.append([r['exam'], r['chapter_code'], q, o, 'ABCD'.index(r['answer']), slug[r['id']][0], slug[r['id']][1]])
    order = {c: (int(c[:2]), int(c.split('M')[1])) for c in names}
    json.dump({'ch': {c: names[c] for c in sorted(names, key=order.get)}, 'q': out}, open('games/l1.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(len(out), {e: sum(1 for x in out if x[0] == e) for e in EXAMS})

main(sys.argv[1])
