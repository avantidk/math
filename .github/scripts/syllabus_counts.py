#!/usr/bin/env python3
"""Recounts syllabus.json (JEE Main / JEE Advanced questions per chapter and subtopic, year by year) from the private bank.
Usage: python3 .github/scripts/syllabus_counts.py <folder with qb/data/pyq.json>   (run it together with exam_stats.py after ANY change of topics, chapters or questions)
Only numbers are written; names, codes and the order of the syllabus stay as they are."""
import sys, os, json, collections
rows = json.load(open(os.path.join(sys.argv[1], 'qb/data/pyq.json'), encoding='utf-8'))
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../syllabus.json')
raw = open(F, encoding='utf-8').read(); D = json.loads(raw)
Y0, Y1 = D['from'], max(int(r['year']) for r in rows if r['exam'] == 'JEE Main')
D['to'] = Y1; YR = [str(y) for y in range(Y0, Y1 + 1)]
M = [r for r in rows if r['exam'] == 'JEE Main']; A = [r for r in rows if r['exam'] == 'JEE Advanced']
def tier(n, t): return 'High' if n >= t[0] else 'Medium' if n >= t[1] else 'Low' if n else 'None'
tm, ta = collections.Counter(r['topic_code'] for r in M), collections.Counter(r['topic_code'] for r in A)
cnt = collections.Counter()
for c in D['chapters']:
    ym, ya = (collections.Counter(str(r['year']) for r in S if r['chapter_code'] == c['code']) for S in (M, A))
    c['m'], c['a'] = sum(ym.values()), sum(ya.values())
    c['ym'], c['ya'], c['yr'] = {y: ym[y] for y in YR}, {y: ya[y] for y in YR}, {y: ym[y] + ya[y] for y in YR}
    for s in c['subs']:
        s['m'], s['a'] = tm[s['code']], ta[s['code']]
        s['mt'], s['at'] = tier(s['m'], D['tiers']['m']), tier(s['a'], D['tiers']['a'])
        cnt['m|' + s['mt']] += 1; cnt['a|' + s['at']] += 1
D['tot_sub'] = sum(len(c['subs']) for c in D['chapters'])   # subtopics of the 24 chapters (290 stood here long after our own subtopics had replaced the old ones)
D['cnt'] = dict(cnt); D['tm'], D['ta'] = sum(c['m'] for c in D['chapters']), sum(c['a'] for c in D['chapters'])
json.dump(D, open(F, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':') if '": ' not in raw[:300] else None)
print('JEE Main', D['tm'], 'JEE Advanced', D['ta'], D['cnt'])
