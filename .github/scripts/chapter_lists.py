#!/usr/bin/env python3
"""maths/list/<chapter code>.json: the light list behind "Questions from this chapter" of the public chapter pages (/maths/<chapter>; owner's order, 28 Dec 2026, v1276).

PAST PAPERS ONLY, read from bank/ (never a practice question). The list holds no question text: only the address of each question's own /q/ page, its paper label, exam, year,
level, topic and the number of its group of copies. chq.js reads the /q/ pages of the questions on screen.
Run it after ANY change of questions, topics, levels or /q/ addresses (after build_questions.py, before build_seo.py):  python3 .github/scripts/chapter_lists.py
"""
import json, os, re
EX = {'JEE Main': 'jee-main', 'JEE Advanced': 'jee-advanced', 'IIT': 'iit-jee', 'AIEEE': 'aieee', 'KCET': 'kcet', 'NDA': 'nda', 'IAT': 'iat', 'CUET-UG': 'cuet-ug', 'CBSE': 'cbse', 'ISC': 'isc'}


def main():
    man = {v['id']: (k, v) for k, v in json.load(open('.github/scripts/q-manifest.json', encoding='utf-8')).items()}
    ix = json.load(open('bank/index.json', encoding='utf-8')); ci, cr = ix['cols'].index('i'), ix['cols'].index('rp'); grp = {r[ci]: r[cr] if len(r) > cr else 0 for r in ix['rows']}
    os.makedirs('maths/list', exist_ok=True); total = 0
    for c in json.load(open('syllabus.json', encoding='utf-8'))['chapters']:
        rs = json.load(open(f'bank/pyq/{c["code"]}.json', encoding='utf-8')); tops, exs, rows, rp = [], [], [], {}
        miss = [r['id'] for r in rs if r['id'] not in man]
        if miss: raise SystemExit(f'chapter_lists: {len(miss)} questions of {c["code"]} have no /q/ page yet (run build_questions.py first): {miss[:5]}')
        qn = lambda r: int((re.match(r'\d+', str(r.get('qno'))) or [0])[0])
        rs.sort(key=lambda r: (r['exam'], qn(r), r['id'])); rs.sort(key=lambda r: (int(r['year']), str(r.get('sort_date') or '')), reverse=True)   # newest paper first, a paper in its own order
        for r in rs:
            slug, v = man[r['id']]; e = EX[r['exam']]; t = r.get('topic') or 'Other'
            if t not in tops: tops.append(t)
            if e not in exs: exs.append(e)
            g = grp.get(r['id']) or 0; g = rp.setdefault(g, len(rp) + 1) if g else 0
            rows.append([slug, exs.index(e), int(r['year']), v['cp'], int((r.get('difficulty') or 'L2')[1]), tops.index(t), g])
        json.dump({'e': exs, 't': tops, 'r': rows}, open(f'maths/list/{c["code"]}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); total += len(rows)
    print('chapter lists:', total, 'questions')


if __name__ == '__main__': main()
