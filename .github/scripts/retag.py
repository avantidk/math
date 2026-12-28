#!/usr/bin/env python3
"""Moves ONE chapter from the old CMS subtopics (JM-11M4.6) to our own subtopics (JEE-11M4.5) (owner's order, 28 Dec 2026).
Usage: python3 .github/scripts/retag.py <work folder of bank.py pull, with qb/data/nonpyq.json> <tags.json> <chapter code>
tags.json = {"<question id>": "JEE-11M4.5", ...} for EVERY question of the chapter, past papers and practice, made by reading the questions.
The names of the subtopics are in jee-subtopics.json (all 28 chapters). The old code stays in the record as topic_old: board_syllabus.py needs it for the
CBSE / KCET / NDA / IAT / CUET-UG lists. Then: split_content.py, bank.py publish, upload of the practice files, syllabus_counts.py, exam_stats.py and the page builds."""
import sys, os, json
w, tags, ch = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8')), sys.argv[3]
here = os.path.dirname(os.path.abspath(__file__))
NEW = json.load(open(os.path.join(here, 'jee-subtopics.json'), encoding='utf-8'))[ch]
names = {t['topic_code']: t['topic'] for t in NEW}
sys.path.insert(0, here); import board_syllabus as SY
rd = lambda p: json.load(open(os.path.join(w, p), encoding='utf-8'))
def wr(p, o):
    with open(os.path.join(w, p), 'w', encoding='utf-8') as f: json.dump(o, f, ensure_ascii=False, separators=(',', ':'))
for p in ('qb/data/pyq.json', 'qb/data/nonpyq.json'):
    rows = rd(p); board = p.endswith('/pyq.json'); before = {r['id']: SY.topic(r) for r in rows} if board else {}; n = 0
    for r in rows:
        if r['chapter_code'] != ch: continue
        new = tags[r['id']]
        if not str(r.get('topic_code')).startswith('JEE-'): r['topic_old'] = r.get('topic_code') or ''
        r['topic_code'], r['topic'] = new, names[new]; n += 1
    moved = [r['id'] for r in rows if board and SY.topic(r) != before[r['id']]]
    if moved: sys.exit('the board subtopic changed: ' + ' '.join(moved[:10]))
    wr(p, rows); print(p, n, 'questions')
tops = rd('qb/data/topics.json'); k = next(i for i, t in enumerate(tops) if t['chapter_code'] == ch)
rest = [t for t in tops if t['chapter_code'] != ch]; wr('qb/data/topics.json', rest[:k] + NEW + rest[k:])
F = os.path.join(here, '../../syllabus.json'); raw = open(F, encoding='utf-8').read(); D = json.loads(raw)
for c in D['chapters']:
    if c['code'] == ch: c['subs'] = [{'no': str(i), 'code': t['topic_code'], 'name': t['topic'], 'm': 0, 'a': 0, 'mt': 'None', 'at': 'None'} for i, t in enumerate(NEW, 1)]
json.dump(D, open(F, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':') if '": ' not in raw[:300] else None)
