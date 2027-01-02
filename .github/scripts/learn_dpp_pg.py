#!/usr/bin/env python3
"""The DPP of the lectures for the exams after graduation (/learn/iit-jam-cuet-pg; owner's order, 2 Jan 2027). Only ONE DPP for each lecture, past questions: the Non-PYQs DPP follows when the owner has sent practice questions of these chapters.
  All past questions of the topic that do not stand in a lecture ("dppx:" = of a neighbouring topic), newest first; "past:" questions of CUET-PG papers that are not in the bank (level | paper | question || a ;; b ;; c ;; d || answer || hint); then our own ("own:" level | question || answer || hint).
Everything comes from the chapter file, so the DPP is written again at every run. Hints of the bank's questions stand in learn/hints.json (the missing ones are printed).
Usage: python3 .github/scripts/learn_dpp_pg.py      then build_seo.py and learn_pdf.py"""
import glob, json, os, re
import build_learn as BL, learn_pdf
from build_learn import HERE, parse, hkey
from learn_dpp import lines, breaks, PAGE
LEAVE = {}   # question id -> why it is left out
def main():
    f = f'{HERE}/learn/dpp.json'; out = json.load(open(f, encoding='utf-8')); H = json.load(open(f'{HERE}/learn/hints.json', encoding='utf-8')); bank = {}
    for p in glob.glob(f'{HERE}/../../bank/pyq/*.json'):
        d = json.load(open(p, encoding='utf-8')); bank.update({q['id']: q for q in (d.values() if isinstance(d, dict) else d) if re.match('JAM|NET|GATE|CUETPG', q['id'])})
    for p in sorted(glob.glob(f'{HERE}/learn/JAM*.md')):
        code = os.path.basename(p).split('-')[0]; raw = BL.read(p); used = {y for l in re.findall(r'(?m)^(?:pyq|exq): (.*)', raw) for y in l.split(' | ')[0].split()}; moved = {y for l in re.findall(r'(?m)^dppx: (.*)', raw) for y in l.split()}; rows = {}
        for x in parse(p):
            mine = ' '.join(re.findall(r'(?m)^dppx: (.*)', x['src'])).split(); r = []
            for i, q in sorted(bank.items(), key=lambda z: z[1]['sort_date'], reverse=True):
                if i in used or i in LEAVE or q['answer'] == 'BONUS' or not (i in mine or i not in moved and q['topic_code'] == f'{code}.{x["n"]}'): continue
                r.append({'l': q['difficulty'], 'i': i, **({'m': 1} if q['type'] == 'MSQ' else {})})
            for l in lines(x['src'], 'past'): lv, s, t = l.split(' | ', 2); q, o, a, h = t.split(' || '); r.append({'l': lv, 's': 'CUET-PG, ' + s, 'q': q, 'o': o, 'a': a.strip(), 'h': h})
            for l in lines(x['src'], 'own'): lv, t = l.split(' | ', 1); q, a, h = t.split(' || '); r.append({'l': lv, 'q': q, 'a': a, 'h': h})
            r.sort(key=lambda z: z['l']); rows[x['n']] = (x['name'], r)
        k = lambda z: z.get('i') or hkey(z['q']); h = learn_pdf.measure({k(z): z for _, r in rows.values() for z in r}); out[code] = {}
        for n, (name, r) in rows.items():
            for pg, room in ((1, .74), (2, .74), (3, .74), (3, .88)):   # short questions need more space between them than the measure says
                caps = [PAGE * room - 24] + [PAGE * room] * (pg - 1); b = breaks([{'h': h[k(z)], 'l': z['l']} for z in r], caps)
                if b: break
            else: raise SystemExit(f'{code}.{n}: the DPP needs more than 3 pages of questions')
            for j, z in enumerate(r): z['p'] = next(c for c in range(pg) if j < b[c + 1]) + 1
            out[code][str(n)] = {'pyq': r, 'np': []}; print(f'{code}.{n} {name[:34]:<34} {len(r)} questions {[sum(z["l"] == l for z in r) for l in ("L1", "L2", "L3")]}, bank {sum("i" in z for z in r)}, CUET-PG {sum("s" in z for z in r)}, own {sum("q" in z and "s" not in z for z in r)}, {pg} pages')
            for z in r:
                if 'i' in z and z['i'] not in H: print('  no hint:', z['i'])
    json.dump(out, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
if __name__ == '__main__': main()
