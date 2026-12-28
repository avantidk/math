#!/usr/bin/env python3
"""Questions of the public games (/games; owner's order, 27 Dec 2026): ONLY L1 multiple-choice questions of past papers of CBSE, ISC, KCET and NDA.

  python3 .github/scripts/games_data.py <work folder>

<work folder> holds copies made by bank.py pull: qb/data/pyq.json and index/pyq.json. Writes games/l1.json, shared by every game:
The chapters are those of the CBSE syllabus (the NCERT books, codes 11N1 to 12N13; owner's order, 28 Dec 2026), also for ISC, KCET and NDA questions: board_syllabus.py. A question outside
the NCERT books (number systems, regression, Mathematical Reasoning ...) is left out.
{"ch": {code: chapter name}, "q": [[exam, chapter code, question, [4 options], answer 0-3, /q/ page slug, paper label], ...]}. Left out: questions with a figure, long texts
(they must be readable on a classroom board), BONUS, copies of one question (the oldest paper's copy stays) and questions without a public /q/ page (the page holds the solution).
Run it again after questions, answers or levels of these exams change. Never a practice (non-PYQ) question: those are Premium."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import board_syllabus as bs
EXAMS = ('CBSE', 'ISC', 'KCET', 'NDA')

def main(work):
    qs = json.load(open(f'{work}/qb/data/pyq.json', encoding='utf-8'))
    slug = {v['id']: (s, v['cp']) for s, v in json.load(open('.github/scripts/q-manifest.json', encoding='utf-8')).items()}
    norm = lambda r: re.sub(r'[\s$\\{}().,:;]|left|right|dfrac|frac|displaystyle', '', r['question'] + '|'.join(sorted(r['options']))).lower()
    out, seen, names, no = [], set(), set(), []
    for r in sorted((r for r in qs if r['exam'] in EXAMS and r['difficulty'] == 'L1'), key=lambda r: (str(r.get('sort_date') or r['year']), r['id'])):
        q, o = r['question'].strip(), r.get('options') or []
        if r['type'] != 'MCQ' or r['answer'] not in list('ABCD') or len(o) != 4 or r['id'] not in slug: continue
        if '{{' in q + ''.join(o) or 'fig' in r: continue
        if len(q) > 240 or q.count('\n') > 3 or max(map(len, o)) > 80 or re.search(r'Para:|List[- ]I|Column|figure|graph shown|given below|Assertion|<', q): continue
        k = norm(r)
        if k in seen: continue
        c = bs.ncert(r).split('.')[0]; seen.add(k)
        if not c or re.search('Regression', r.get('topic') or ''): no.append((r['id'], r['chapter_code'], r.get('topic'))); continue
        names.add(c)
        out.append([r['exam'], c, q, o, 'ABCD'.index(r['answer']), slug[r['id']][0], slug[r['id']][1]])
    json.dump({'ch': {c['code']: c['name'] for c in bs.CHAPTERS if c['code'] in names}, 'q': out}, open('games/l1.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(len(out), {e: sum(1 for x in out if x[0] == e) for e in EXAMS}, 'outside the CBSE syllabus:', no)

main(sys.argv[1])
