#!/usr/bin/env python3
"""Practice (Non-PYQ) questions used as solved examples in the lectures (owner's order, 30 Dec 2026, v1296): `exn: <id> | <title>` in learn/<chapter>.md.
usage: python3 .github/scripts/learn_np.py <folder>     folder = copies from the private bucket: np/<chapter>.json, sol-np/<chapter>.json and qb/data/figures-np.json
It writes learn/np.json with ONLY the questions named by an `exn:` line (they become public; every other practice question stays in Supabase) and their figures as img/learn/np/<hash>.svg.
The practice questions of the Non-PYQ DPPs are in learn/np-dpp.json, without solutions (learn_dpp.py). Run it after adding or removing an `exn:` line, then build_seo.py and learn_pdf.py.
guard.sh stops when np.json holds a question that no lecture uses, or more than 8 of one lecture."""
import glob, hashlib, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..'); D = 'img/learn/np'
def fig(F, key):
    svg = (F.get(key) or {}).get('svg')
    if not svg: return ''
    if not svg.lstrip().startswith('<svg') or re.search(r'<script|<foreignObject|\son\w+=|href=', svg, re.I): raise SystemExit(f'{key}: not a clean vector figure')
    fn = hashlib.sha1(svg.strip().encode()).hexdigest()[:12] + '.svg'; os.makedirs(D, exist_ok=True); open(f'{D}/{fn}', 'w', encoding='utf-8').write(svg.strip())
    w, h = re.search(r'<svg[^>]*?width="([\d.]+)"[^>]*?height="([\d.]+)"', svg).groups(); return [fn, round(float(w)), round(float(h))]
def row(q, F, sol):
    """What the public files keep of a practice question; sol = None for a DPP (answer key only)."""
    i = q['id']; r = {'t': q['type'], 'q': q['question'], 'o': q.get('options') or [], 'a': str(q['answer']), 'f': fig(F, i)}
    return r if sol is None else {**r, 's': sol, 'g': fig(F, i + '#sol')}
def sweep():
    """Takes away the figures that no public practice question uses any more."""
    used = {x[0] for f in ('np.json', 'np-dpp.json') if os.path.exists(f'{HERE}/learn/{f}') for r in json.load(open(f'{HERE}/learn/{f}', encoding='utf-8')).values() for x in (r['f'], r.get('g')) if x}
    for x in os.listdir(D):
        if x not in used: os.remove(f'{D}/{x}')
    return used
def main():
    W = os.path.abspath(sys.argv[1]); os.chdir(ROOT); F = json.load(open(f'{W}/qb/data/figures-np.json', encoding='utf-8')); out = {}
    for f in sorted(glob.glob(f'{HERE}/learn/*.md')):
        ids = re.findall(r'(?m)^exn: (\S+) \|', open(f, encoding='utf-8').read())
        if not ids: continue
        c = os.path.basename(f).split('-')[0]; Q = {q['id']: q for q in json.load(open(f'{W}/np/{c}.json', encoding='utf-8'))}; S = json.load(open(f'{W}/sol-np/{c}.json', encoding='utf-8'))
        for i in ids:
            if i in out: raise SystemExit(f'{i} is used twice')
            if Q[i].get('pyq'): raise SystemExit(f'{i} is a past-paper question ({Q[i].get("pyq_ref")}): use exq: with that id')
            out[i] = row(Q[i], F, S[i])
    json.dump(out, open(f'{HERE}/learn/np.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(out), 'practice questions,', len(sweep()), 'figures')
if __name__ == '__main__': main()
