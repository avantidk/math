#!/usr/bin/env python3
"""The two DPPs of the lectures for the exams of the NCERT books and for ISC (/learn/ncert, /learn/isc; owner's order, 1 Jan 2027). The JEE ones are chosen by learn_dpp.py, whose page filling is used here.
  "pyq"  past papers of CBSE, KCET, NDA, CUET-UG and IAT (ISC chapters: the ISC questions first, then these), newest first; 2 or 3 pages of questions and the page with the answer key and the hints; then our own questions ("own:");
  "np"   2 pages from the NCERT book and the NCERT Exemplar (build_textbook.py), then our own ("npown:"); never a book question that stands as an example in a lecture or has no short answer; the same for ISC.
A written question of CBSE or ISC is taken only with its short answer in WRITTEN below (worked out from our own solution).
Usage: python3 .github/scripts/learn_dpp_board.py [chapter]      FORCE=1 chooses again; then the missing hints (it prints them), build_seo.py, learn_pdf.py."""
import json, os, re, sys, glob
import build_learn as BL, build_textbook as T, board_syllabus as BS, learn_pdf
from build_learn import HERE, parse, hkey
from learn_dpp import plain, same, lines, fill, PAGE, GAP
M = lambda s: '\\(' + s + '\\)'
WRITTEN = {k: re.sub(r'\$(.*?)\$', lambda m: M(T.tex(m[1])), v) for k, v in {
    'ISC2023-Q15-05': '14', 'ISC2024-Q15-04': '3', 'ISC2020-Q16B': r'$\dfrac{\sqrt{165}}2$', 'ISC2023-Q15-03': r'$2\sqrt2$', 'ISC2026I-Q16B': r'$\dfrac\pi3$',
    'CBSE26S42-Q21B': r'$\theta=\dfrac\pi3$; $\dfrac1{\sqrt2},\dfrac12,\dfrac12$', 'CBSE25S11-Q25B': '$<-18,6,9>$', 'CBSE25S21-Q24': r'$\dfrac14$', 'CBSE25S6-Q24B': '$-3$', 'CBSE26S42-Q24': '$2#i+2#j$',
    'CBSE24S31-Q24': r'$-\dfrac53#i+\dfrac23#j+\dfrac53#k$; $3:1$', 'CBSE25S11-Q29B': '$2:3$', 'CBSE25S21-Q21B': r'$\dfrac{3\vec\beta-\vec\alpha}2$', 'CBSE24S21-Q29': r'$A=\cos^{-1}\sqrt{\dfrac{35}{41}}$, $B=\cos^{-1}\sqrt{\dfrac6{41}}$, $C=90^\circ$',
    'CBSE24S22-Q27': r'$\pi$', 'CBSE24S32-Q23': r'$\dfrac\pi3$', 'CBSE24S33-Q21': r'$\dfrac27$', 'CBSE25S11-Q25A': r'$\cos^{-1}\dfrac3{\sqrt{21}}$', 'CBSE25S23-Q24': r'$2\sqrt{14}$', 'CBSE25S6-Q24A': '22', 'CBSE25S71-Q31A': '$-5$', 'CBSE26S31-Q24': r'$\dfrac\pi2$',
    'CBSE24S11-Q25': r'$@AD=<-1,2,3>$; area $11\sqrt5$', 'CBSE25S11-Q23': r'$\dfrac{\sqrt{62}}2$', 'CBSE25S51-Q24A': r'$\pm\dfrac5{\sqrt{390}}(<1,10,17>)$', 'CBSE25S6-Q29': r'$\pm\dfrac1{\sqrt2}(-#j+#k)$', 'CBSE26-Q24': r'$<4,-2,4>$ and $2#i-2#j$; lengths $6$, $2\sqrt2$',
    'CBSE26S51-Q24B': r'$\dfrac{\sqrt{62}}2$', 'CBSE26S6-Q24': r'$\pm\dfrac1{\sqrt{165}}(<10,7,-4>)$'}.items()}
# read and left out: nearly the same as another one, a drawing, a note, or an answer that is only words
DROP = set('''NDA20250413029 CUET20260520S1-032 CBSE25S22-Q25A CBSE25S61-Q24B CBSE26S42-Q21A N-Ex1 N-Ex2 N-10.1-1 N-10.1-2 N-10.1-3 N-10.2-2 N-10.2-3 N-10.2-18 N-10.2-19 N-10.3-7 N-10.3-12 N-10.3-14 N-10.4-6 N-10.4-8 N-M-4 N-M-14 N-Ex26 N-Ex27 N-Ex12 N-10.2-17 N-10.3-17 E-16 E-35 E-42'''.split())
def main():
    f = f'{HERE}/learn/dpp.json'; out = json.load(open(f, encoding='utf-8')); man = {r['id'] for r in json.load(open(f'{HERE}/q-manifest.json', encoding='utf-8')).values()}; bank = {}
    for p in glob.glob(f'{HERE}/../../bank/pyq/*.json'):
        d = json.load(open(p, encoding='utf-8'))
        for q in (d.values() if isinstance(d, dict) else d):
            if re.match('CBSE|KCET|NDA|CUET|IAT|ISC', q['id']): bank[q['id']] = q; q['bt'] = BS.topic(q)
    H = json.load(open(f'{HERE}/learn/hints.json', encoding='utf-8'))
    for p in sorted(glob.glob(f'{HERE}/learn/1?N*.md')):
        code = os.path.basename(p).split('-')[0]; raw = BL.read(p); L = parse(p)
        if len(sys.argv) > 1 and sys.argv[1] != code or code in out and not os.environ.get('FORCE'): continue
        books = re.findall(r'(?m)^isc (\w+): (\d)-(\d)$', raw); ex = set(re.findall(r'(?m)^exq: (\S+)', raw)); ext = set(re.findall(r'(?m)^ext: (\S+)', raw)); moved = {y for l in re.findall(r'(?m)^dppx: (.*)', raw) for y in l.split()}; TB = T.every(code); cand = {}; allq = {}
        for x in L:
            mine = ' '.join(re.findall(r'(?m)^dppx: (.*)', x['src'])).split(); t = f'{code}.{x["n"]}'; c = cand[x['n']] = {'pyq': [], 'np': []}
            for q in bank.values():
                i = q['id']; isc = i.startswith('ISC'); a = WRITTEN.get(i)
                if i in DROP or i in ex or i not in man or q['answer'] == 'BONUS' or len(q['question']) > 650 or q['type'] == 'Matching' or 'Para:' in q['question'] or q['type'] == 'Subjective' and not a: continue
                if not (i in mine or i not in moved and q['bt'] == t or i not in moved and isc and q['bt'].split('.')[0] in [b[0] for b in books] and BS.topic({**q, 'id': 'CBSE-' + i, 'exam': 'CBSE'}) == t): continue
                c['pyq'].append({'l': q['difficulty'], 'i': i, **({'a': a} if a else {}), 'isc': isc, '_': -int(re.sub(r'\D', '', q['sort_date'])[:8]), 'w': plain(q['question']) + ' ' + plain(' '.join(map(str, q.get('options') or [])))})
            for k, d in (('own', 'pyq'), ('npown', 'np')):
                for l in lines(x['src'], k): lv, r = l.split(' | ', 1); q, a = r.split(' || ')[:2]; c[d].append({'l': lv, 'q': q, 'a': a, 'isc': False, '_': 9, 'w': plain(q)})
            for i, z in TB.items():
                a = z['ans'] if isinstance(z['ans'], str) else z['ans'][1]
                if i in DROP or i in ext or z['sub'] != x['n'] or re.match(r'Proved|Yes|For example|Example', a) or len(re.sub(r'\\[a-z]+|[{}()\\]', '', a)) > 46 or len(z['q']) > 5: continue
                c['np'].append({'l': z['lv'], 't': i, 'isc': False, '_': 0 if i[2] not in 'E1' else 1, 'w': plain(' '.join(z['q']))})
            for d in c.values():
                for z in d: allq[z.get('i') or z.get('t') or hkey(z['q'])] = z
        h = learn_pdf.measure(allq); res = {}
        for key, a, b, isc in [(code, 1, len(L), False)] + [(k, int(u), int(v), True) for k, u, v in books]:
            res = out[key] = {}; own = {y for l in re.findall(rf'(?m)^{"pyqi" if isc else "pyq"}: (.*)', raw) for y in l.split()}; seen = [plain(bank[i]['question']) + ' ' + plain(' '.join(map(str, bank[i].get('options') or []))) for i in ex | own]
            for x in L[a - 1:b]:
                r_ = {}
                for k in ('pyq', 'np'):
                    if isc and k == 'np': r_[k] = out[code][str(x['n'])][k]; continue
                    pool = []
                    for z in sorted(cand[x['n']][k], key=lambda z: (not (isc and z['isc']), z['_'])):
                        z = {**z, 'h': h[z.get('i') or z.get('t') or hkey(z['q'])]}
                        if z['isc'] and not isc or z['h'] > 110 or z.get('i') in own or any(same(z['w'], s) for s in seen) or any(same(z['w'], y['w']) for y in pool): continue
                        pool.append(z)
                    low = [z for z in pool if z['h'] <= 52]; pool = low if len(low) > 11 else pool   # short ones, so that a DPP holds enough of them
                    E, Mi, To = ([z for z in pool if z['l'] == l] for l in ('L1', 'L2', 'L3'))
                    if k == 'pyq': three = sum(z['h'] + GAP for z in pool) > 2.9 * PAGE; one = sum(z['h'] + GAP for z in pool) < .8 * PAGE; caps = [PAGE - 24] + [PAGE] * (0 if one else 1 + three); fn = lambda r: caps; most = 30
                    else:
                        one = sum(z['h'] + GAP for z in pool) < .6 * PAGE; caps = [PAGE - 24] if one else [PAGE - 24, PAGE]; most = 22; fn = lambda r: [*caps[:-1], caps[-1] - 12 - 9 * -(-len(r) // 2)]
                    r = fill(E, Mi, To, caps, most, fn); seen += [z['w'] for z in r]
                    r_[k] = [{u: v for u, v in z.items() if u in ('p', 'l', 'i', 't', 'q', 'a')} for z in r]
                    print(f'{key} {x["n"]} {x["name"][:30]:<30} {k:<3} {len(r):>2} of {len(pool):<3} {[sum(z["l"] == l for z in r) for l in ("L1", "L2", "L3")]} own {sum("q" in z for z in r)} ISC {sum(z["isc"] for z in r)} pages {len(caps)} filled {sum(z["h"] + GAP for z in r) / sum(fn(r)):.0%}')
                res[str(x['n'])] = r_
    json.dump(out, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); todo = {}
    for c, ls in out.items():
        for n, l in ls.items():
            for z in l['pyq']:
                k = z.get('i') or hkey(z['q'])
                if k not in H: q = bank.get(k); todo[k] = re.sub(r'\\overrightarrow|\\left|\\right|\\hat|\\vec', '', ' '.join([z['q'] if 'q' in z else q['question'], *([' / '.join(map(str, q.get('options') or []))] if 'i' in z else []), '=>', z.get('a') or q['answer']])).replace('\n', ' ')
    print(*(f'{k} | {v[:330]}' for k, v in todo.items()), sep='\n')
if __name__ == '__main__': main()
