#!/usr/bin/env python3
"""Puts the merged and shortened subtopics into a work folder (owner's order, 30 Dec 2026, v1291: a subtopic with only 2 or 3 questions in ten years is no subtopic of its own; short names).
Usage: python3 .github/scripts/merge_topics.py <work folder of bank.py pull>     (safe to run again)
jee-subtopics.json = the subtopics of today (code, name, order); topic-merge.json = {code that is gone: code that holds its questions now}. A code that is gone is never used again.
Every record (past papers, and practice when qb/data/nonpyq.json is in the folder) gets the code and name of today; the board subtopics (topic_old, board_syllabus.py) must not move.
The practice files in Supabase may still hold the old codes: split_content.py sends the same table with the past-paper index ("mg") and boot.js translates them.
Then: split_content.py, bank.py publish, syllabus_counts.py, exam_stats.py, build_questions.py --all, chapter_lists.py, build_seo.py."""
import json, os, sys
w, here = sys.argv[1], os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import board_syllabus as SY
rd = lambda p: json.load(open(p, encoding='utf-8'))
def wr(p, o): json.dump(o, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
NEW, GONE = rd(f'{here}/jee-subtopics.json'), rd(f'{here}/topic-merge.json')
name = {t['topic_code']: t['topic'] for v in NEW.values() for t in v}
for p in ('qb/data/pyq.json', 'qb/data/nonpyq.json'):
    p = os.path.join(w, p)
    if not os.path.exists(p): continue
    rows = rd(p); n = 0
    for r in rows:
        c = r.get('topic_code') or ''
        if not c.startswith('JEE-'): continue
        was, to = SY.topic(r), GONE.get(c, c)
        if (to, name[to]) != (c, r.get('topic')): r['topic_code'], r['topic'] = to, name[to]; n += 1
        if SY.topic(r) != was: sys.exit('the board subtopic of ' + str(r['id']) + ' changed')
    wr(p, rows); print(p, n, 'questions changed')
T = os.path.join(w, 'qb/data/topics.json'); tops = rd(T); out, done = [], set()
for t in tops:
    c = t['chapter_code']
    if c not in NEW: out.append(t)
    elif c not in done: done.add(c); out += NEW[c]
wr(T, out)
B = os.path.join(w, 'bank-meta.json'); m = rd(B)   # the topic order of the downloads and of the Question Bank (teacher.b870.js, BANK.syl) goes by these names
m['syl'].update({c: [[i, t['topic'], t['topic_code'][4:]] for i, t in enumerate(v, 1)] for c, v in NEW.items()}); wr(B, m)
F = os.path.join(here, '../../syllabus.json'); raw = open(F, encoding='utf-8').read(); D = json.loads(raw)
for c in D['chapters']:
    c['subs'] = [{'no': str(i), 'code': t['topic_code'], 'name': t['topic'], 'm': 0, 'a': 0, 'mt': 'None', 'at': 'None'} for i, t in enumerate(NEW[c['code']], 1)]
json.dump(D, open(F, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':') if '": ' not in raw[:300] else None)
