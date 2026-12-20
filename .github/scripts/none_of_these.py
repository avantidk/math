#!/usr/bin/env python3
"""Owner's order (20 Dec 2026): the option "None of the above" / "none of these" is always written "None of these"
and is always option D (the last option).

    python3 -I .github/scripts/none_of_these.py <folder> [--write]

<folder> holds qb/data/pyq.json and/or qb/data/nonpyq.json, and sol/<chapter>.json / sol-np/<chapter>.json for the
questions whose option has to move (download them first). Without --write it only reports.
When the option is not the last one it is moved to the end, the options after it move up one place, and the answer
letter(s) and every "option (X)" in the solution are renamed to match. Other single letters "(X)" in a solution are
reported as CHECK lines (read them by hand). Run it after every converter, before split_content.py.
"""
import json, os, re, sys

NONE = re.compile(r'^\s*(?:\\text\{\s*)?none\s+of\s+(?:the\s+)?(?:above|these)\s*\.?\s*\}?\s*$', re.I)
LET = 'ABCDEFGH'


def remap_ans(a, m):
    if not re.fullmatch(r'\s*[A-H](\s*,\s*[A-H])*\s*', a or ''): return a
    return ','.join(sorted(m[x.strip()] for x in a.split(',')))


def remap_sol(s, m, rid, report):
    def opt(mm): return mm.group(1) + '(' + m[mm.group(2)] + ')'
    s2 = re.sub(r'((?:[Oo]ption|[Cc]hoice)s?\s*)\(([A-H])\)', opt, s)
    s2 = re.sub(r'((?:[Oo]ption|[Cc]hoice)s?\s*)\b([A-H])\b(?!\))', lambda mm: mm.group(1) + m[mm.group(2)], s2)
    s2 = re.sub(r'(?<=,\s)\(([A-H])\)(?=\s*(?:,|and|or)\s*\([A-H]\))|(?<=and\s)\(([A-H])\)|(?<=or\s)\(([A-H])\)',
                lambda mm: '(' + m[mm.group(1) or mm.group(2) or mm.group(3)] + ')', s2) if re.search(r'[Oo]ptions', s) else s2
    for x in re.findall(r'(?<![Oo]ption )(?<![Oo]ptions )\(([A-H])\)', s2):
        report.append(f'CHECK {rid}: a "({x})" left in the solution')
    return s2


def fix(folder, write):
    report, changed_sol = [], {}
    for name, soldir in (('pyq', 'sol'), ('nonpyq', 'sol-np')):
        p = os.path.join(folder, 'qb', 'data', name + '.json')
        if not os.path.exists(p): continue
        raw = open(p, encoding='utf-8').read()
        recs = json.loads(raw)
        sep = (', ', ': ') if '", "' in raw[:2000] else (',', ':')
        n_txt = n_move = 0
        for r in recs:
            o = r.get('options') or []
            hits = [i for i, x in enumerate(o) if NONE.match(str(x))]
            if not hits: continue
            for i in hits:
                if o[i] != 'None of these': o[i] = 'None of these'; n_txt += 1
            i = hits[-1]
            if i == len(o) - 1 or len(hits) > 1: continue
            order = [k for k in range(len(o)) if k != i] + [i]
            m = {LET[old]: LET[new] for new, old in enumerate(order)}
            r['options'] = [o[k] for k in order]
            a0 = r.get('answer'); r['answer'] = remap_ans(a0, m)
            n_move += 1
            ch = r.get('chapter_code')
            sp = os.path.join(folder, soldir, f'{ch}.json')
            if os.path.exists(sp):
                if sp not in changed_sol: changed_sol[sp] = json.load(open(sp, encoding='utf-8'))
                sd = changed_sol[sp]
                if r['id'] in sd: sd[r['id']] = remap_sol(sd[r['id']], m, r['id'], report)
            else:
                report.append(f'NO SOLUTION FILE {sp} for {r["id"]}: rename its option letters by hand')
            report.append(f'MOVED {r["id"]} ({r.get("exam")} {r.get("paper")} Q{r.get("qno")}): "None of these" was option {LET[i]}, now D; answer {a0} -> {r["answer"]}')
        report.append(f'{name}: {n_txt} option texts set to "None of these", {n_move} options moved to D')
        if write: open(p, 'w', encoding='utf-8').write(json.dumps(recs, ensure_ascii=False, separators=sep))
    if write:
        for sp, sd in changed_sol.items():
            raw = open(sp, encoding='utf-8').read()
            sep = (', ', ': ') if '", "' in raw[:2000] else (',', ':')
            open(sp, 'w', encoding='utf-8').write(json.dumps(sd, ensure_ascii=False, separators=sep))
    print('\n'.join(report))


if __name__ == '__main__':
    fix(sys.argv[1], '--write' in sys.argv)
