#!/usr/bin/env python3
"""Moves ONE chapter from the old CMS subtopics (JM-11M4.6) to our own subtopics (JEE-11M4.5) (owner's order, 28 Dec 2026).
Usage: python3 .github/scripts/retag.py <work folder of bank.py pull, with qb/data/nonpyq.json> <tags.json> <chapter code>
tags.json = {"<question id>": "JEE-11M4.5", ...} for EVERY question of the chapter, past papers and practice, made by reading the questions.
A question that belongs to ANOTHER chapter gets a code of that chapter there ("JM-12M13.3", or "JEE-..." when that chapter is done): it is moved with its solution.
The names of the subtopics are in jee-subtopics.json (all 28 chapters). The old code stays in the record as topic_old: board_syllabus.py needs it for the
CBSE / KCET / NDA / IAT / CUET-UG lists. Then: split_content.py, bank.py publish, upload of the practice files, syllabus_counts.py, exam_stats.py and the page builds."""
import sys, os, json
w, tags, ch = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8')), sys.argv[3]
here = os.path.dirname(os.path.abspath(__file__))
NEW = json.load(open(os.path.join(here, 'jee-subtopics.json'), encoding='utf-8'))[ch]
sys.path.insert(0, here); import board_syllabus as SY
rd = lambda p: json.load(open(os.path.join(w, p), encoding='utf-8'))
def wr(p, o):
    with open(os.path.join(w, p), 'w', encoding='utf-8') as f: json.dump(o, f, ensure_ascii=False, separators=(',', ':'))
tops = rd('qb/data/topics.json'); names = {t['topic_code']: t['topic'] for t in tops + NEW}
for p, sd in (('qb/data/pyq.json', 'sol'), ('qb/data/nonpyq.json', 'sol-np')):
    rows = rd(p); home = {r['chapter_code']: (r['chapter'], r.get('class')) for r in rows}; gone = {}; board = p.endswith('/pyq.json'); before = {r['id']: SY.topic(r) for r in rows} if board else {}; n = 0
    for r in rows:
        if r['chapter_code'] != ch: continue
        new = tags[r['id']]
        if not str(r.get('topic_code')).startswith('JEE-') and not r.get('topic_old'): r['topic_old'] = r.get('topic_code') or ''
        r['topic_code'], r['topic'] = new, names[new]; n += 1; to = new.split('-')[1].split('.')[0]
        if to != ch: r['chapter_code'], (r['chapter'], r['class']) = to, home[to]; gone.setdefault(to, []).append(r['id'])
    moved = [r['id'] for r in rows if board and SY.topic(r) != before[r['id']]]
    if moved: sys.exit('the board subtopic changed: ' + ' '.join(moved[:10]))
    wr(p, rows); print(p, n, 'questions', {k: len(v) for k, v in gone.items()} or '')
    for to, ids in gone.items():   # students find a solution only in the file of the question's current chapter
        a, b = rd(f'{sd}/{ch}.json'), rd(f'{sd}/{to}.json')
        for i in ids:
            if i in a: b[i] = a.pop(i)
        wr(f'{sd}/{ch}.json', a); wr(f'{sd}/{to}.json', b)
k = next(i for i, t in enumerate(tops) if t['chapter_code'] == ch)
rest = [t for t in tops if t['chapter_code'] != ch]; wr('qb/data/topics.json', rest[:k] + NEW + rest[k:])
F = os.path.join(here, '../../syllabus.json'); raw = open(F, encoding='utf-8').read(); D = json.loads(raw)
for c in D['chapters']:
    if c['code'] == ch: c['subs'] = [{'no': str(i), 'code': t['topic_code'], 'name': t['topic'], 'm': 0, 'a': 0, 'mt': 'None', 'at': 'None'} for i, t in enumerate(NEW, 1)]
json.dump(D, open(F, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':') if '": ' not in raw[:300] else None)
