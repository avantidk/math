#!/usr/bin/env python3
"""The light lists behind the public question pages (owner's order, 28 Dec 2026, v1276, v1277):
  maths/list/<chapter code>.json   one chapter, all exams     -> counts of /maths/<chapter> (build_seo.py)
  exams/list/<exam>.json           one exam, all its chapters -> /exams/<exam>/maths-pyqs?chapter=<chapter> (chapters and topics as that exam has them: board_syllabus.py)

PAST PAPERS ONLY, read from bank/ (never a practice question). The list holds no question text: only the address of each question's own /q/ page, its paper label, exam, year,
level, topic and the number of its group of copies. chq.js reads the /q/ pages of the questions on screen.
Run it after ANY change of questions, topics, levels or /q/ addresses (after build_questions.py, before build_seo.py):  python3 .github/scripts/chapter_lists.py
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_seo as B
EX = {'JEE Main': 'jee-main', 'JEE Advanced': 'jee-advanced', 'IIT': 'iit-jee', 'AIEEE': 'aieee', 'KCET': 'kcet', 'NDA': 'nda', 'IAT': 'iat', 'CUET-UG': 'cuet-ug', 'CBSE': 'cbse', 'ISC': 'isc', **B.PGS.EXAMS}


def qn(r): return int((re.match(r'\d+', str(r.get('qno'))) or [0])[0])
def newest_first(rs):   # newest paper first, a paper in its own order
    rs.sort(key=lambda r: (qn(r), r['id'])); rs.sort(key=lambda r: (int(r['year']), str(r.get('sort_date') or ''), r['exam'], str(r.get('paper') or '')), reverse=True)


def exam_lists(man, grp):
    rs = [r for f in sorted(os.listdir('bank/pyq')) if re.fullmatch(r'(\d+M\d+|JAM\d+|C?PG\d+|PGA)\.json', f) for r in json.load(open('bank/pyq/' + f, encoding='utf-8'))]
    os.makedirs('exams/list', exist_ok=True); total = 0
    for e in B.Q_EXAMS:
        mine = [r for r in rs if EX[r['exam']] == B.rslug(e)]; newest_first(mine); book = B.book(e[0])['chapters']; tops, rows, rp = [], [], {}
        miss = [r['id'] for r in mine if r['id'] not in man]
        if miss: raise SystemExit(f'chapter_lists: {len(miss)} questions of {e[1]} have no /q/ page yet (run build_questions.py first): {miss[:5]}')
        codes = sorted(book, key=lambda c: (B.SY_CH[c]['cls'], B.SY_CH[c]['no']) if c in B.SY_CH else (99, int(re.search(r'\d+$', c).group())) if B.SY_CH.keys() & book.keys() else (0, int(re.search(r'\d+$', c).group())))
        base = lambda c: c if c in B.CH_SLUG else book[c].get('src') if book[c].get('src') in B.CH_SLUG else None
        chs = [[B.SY_CH[c]['name'] if c in B.SY_CH and e[2] == 'cbse' else B.CH_NAME[c], B.ANY_SLUG[c], B.CH_SLUG[base(c)] if base(c) else ''] for c in codes]
        for r in mine:
            slug, v = man[r['id']]; c, t = B.SY.shown(r); t = t or 'Other'
            if t not in tops: tops.append(t)
            g = grp.get(r['id']) or 0; g = rp.setdefault(g, len(rp) + 1) if g else 0
            rows.append([slug, codes.index(c), int(r['year']), v['cp'], int((r.get('difficulty') or 'L2')[1]), tops.index(t), g])
        for i, c in enumerate(codes):   # the same count as the tables of the page
            n = sum(x[1] == i for x in rows)
            if n != book[c]['questions']: raise SystemExit(f'chapter_lists: {e[1]} {c} has {n} questions, exam-stats.json says {book[c]["questions"]} (run exam_stats.py)')
        json.dump({'c': chs, 't': tops, 'r': rows}, open(f'exams/list/{B.rslug(e)}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); total += len(rows)
    print('exam lists:', total, 'questions')


def main():
    man = {v['id']: (k, v) for k, v in json.load(open('.github/scripts/q-manifest.json', encoding='utf-8')).items()}
    ix = json.load(open('bank/index.json', encoding='utf-8')); ci, cr = ix['cols'].index('i'), ix['cols'].index('rp'); grp = {r[ci]: r[cr] if len(r) > cr else 0 for r in ix['rows']}
    os.makedirs('maths/list', exist_ok=True); total = 0
    for c in json.load(open('syllabus.json', encoding='utf-8'))['chapters']:
        rs = json.load(open(f'bank/pyq/{c["code"]}.json', encoding='utf-8')); tops, exs, rows, rp = [], [], [], {}
        miss = [r['id'] for r in rs if r['id'] not in man]
        if miss: raise SystemExit(f'chapter_lists: {len(miss)} questions of {c["code"]} have no /q/ page yet (run build_questions.py first): {miss[:5]}')
        newest_first(rs)
        for r in rs:
            slug, v = man[r['id']]; e = EX[r['exam']]; t = r.get('topic') or 'Other'
            if t not in tops: tops.append(t)
            if e not in exs: exs.append(e)
            g = grp.get(r['id']) or 0; g = rp.setdefault(g, len(rp) + 1) if g else 0
            rows.append([slug, exs.index(e), int(r['year']), v['cp'], int((r.get('difficulty') or 'L2')[1]), tops.index(t), g])
        json.dump({'e': exs, 't': tops, 'r': rows}, open(f'maths/list/{c["code"]}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); total += len(rows)
    print('chapter lists:', total, 'questions'); exam_lists(man, grp)


if __name__ == '__main__': main()
