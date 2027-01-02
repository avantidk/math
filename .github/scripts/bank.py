#!/usr/bin/env python3
"""The public past-paper bank: the folder bank/ of this website (owner's order, 27 Dec 2026: every PYQ is public, with its solution).

    python3 .github/scripts/bank.py pull <work folder>      make a work folder from bank/ (no download from Supabase)
    python3 .github/scripts/bank.py publish <work folder>   check a work folder and write its past-paper files into bank/
    python3 .github/scripts/bank.py check                   check bank/ itself (run by guard.sh)

bank/ is the MASTER copy of every past paper; Supabase holds only the practice (Non-PYQ) questions, the handouts and the export code.
A work folder has the names the other scripts use; in bank/ the same files are:
    pyq/<chapter>.json, sol/<chapter>.json, papers/<paper>.json    the same names
    qb/data/fig/<chapter>.json      -> fig/<chapter>.json
    index/pyq.json                  -> index.json
    must.json, bank-meta.json       -> meta/must-solve.json, meta/bank-meta.json
    qb/data/<chapters|topics|examdates>.json, qb/data/jam/<...>.json, qb/data/pg/<...>.json -> meta/<...>.json, meta/jam-<...>.json, meta/pg-<...>.json
The whole files qb/data/pyq.json and qb/data/figures.json are not kept (they would be a second copy of everything): pull puts them together again.
boot.js (OPEN, openPath) uses the same table: change both together.

Order of work after a change: pull, patch qb/data/pyq.json / figures.json / sol/<chapter>.json, split_content.py <folder> --from <folder>, publish, commit."""
import glob, json, os, re, sys

BANK = 'bank'
META = {'must.json': 'must-solve', 'bank-meta.json': 'bank-meta', 'qb/data/chapters.json': 'chapters', 'qb/data/topics.json': 'topics', 'qb/data/examdates.json': 'examdates',
        'qb/data/jam/chapters.json': 'jam-chapters', 'qb/data/jam/topics.json': 'jam-topics', 'qb/data/pg/chapters.json': 'pg-chapters', 'qb/data/pg/topics.json': 'pg-topics'}
DROP = ('source_url', 'attention')   # working notes, not part of a question


def rd(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def dump(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode('utf-8')


def put(p, b):
    if os.path.exists(p):
        with open(p, 'rb') as f:
            if f.read() == b:
                return 0
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'wb') as f:
        f.write(b)
    return 1


def names(root, d):
    return sorted(os.path.basename(p) for p in glob.glob(f'{root}/{d}/*.json'))


def problems(files):
    """Nothing but past papers may be public. files: {bank path: object}. Returns the list of what is wrong."""
    bad, ids = [], set()
    for p, o in files.items():
        if p.startswith('pyq/'):
            for r in o:
                ids.add(str(r['id']))
                if r.get('source') != 'PYQ' or not r.get('exam') or not r.get('paper') or r.get('book') or r.get('publisher'):
                    bad.append(f'{p}: {r["id"]} is not a past-paper question')
                if [k for k in DROP if k in r]:
                    bad.append(f'{p}: {r["id"]} has a working note ({", ".join(DROP)})')
    for p, o in files.items():
        if p.startswith('papers/'):
            bad += [f'{p}: {r["id"]} is not in pyq/' for r in o if str(r['id']) not in ids]
        elif p.startswith(('sol/', 'fig/')):
            bad += [f'{p}: {k} is not a past-paper question' for k in o if k.split('#')[0] not in ids]
        elif p == 'index.json':
            rows = [str(r[0]) for r in o['rows']]
            bad += [f'{p}: {i} is not in pyq/' for i in rows if i not in ids]
            if len(rows) != len(ids):
                bad.append(f'{p}: {len(rows)} questions, but pyq/ has {len(ids)}')
        elif not p.startswith(('pyq/', 'meta/')):
            bad.append(f'{p}: not a file of the public bank')
    if len(ids) < 10000:
        bad.append(f'only {len(ids)} questions: something is missing')
    return bad


def publish(w):
    clean = lambda rs: [{k: v for k, v in r.items() if k not in DROP} for r in rs]
    files = {'index.json': rd(f'{w}/index/pyq.json')}
    for d, src in (('pyq', 'pyq'), ('papers', 'papers'), ('sol', 'sol'), ('fig', 'qb/data/fig')):
        for n in names(w, src):
            o = rd(f'{w}/{src}/{n}')
            files[f'{d}/{n}'] = clean(o) if d in ('pyq', 'papers') else o
    for a, b in META.items():
        if os.path.exists(f'{w}/{a}'):
            files[f'meta/{b}.json'] = rd(f'{w}/{a}')
    bad = problems(files)
    for d in ('pyq', 'papers', 'sol', 'fig'):   # a chapter missing in the work folder would look like a deletion
        lost = [n for n in names(BANK, d) if f'{d}/{n}' not in files]
        if lost and d != 'papers':
            bad.append(f'{d}/: the work folder lacks {", ".join(lost[:5])}')
    if bad:
        sys.exit('NOT published:\n' + '\n'.join(bad[:20]))
    n = sum(put(f'{BANK}/{p}', dump(o)) for p, o in files.items())
    for x in names(BANK, 'papers'):   # a paper whose name (key) changed leaves no old copy behind
        if f'papers/{x}' not in files:
            os.remove(f'{BANK}/papers/{x}')
            print('removed papers/' + x)
    print(f'{n} of {len(files)} files changed in {BANK}/')


def pull(w):
    order = [str(r[0]) for r in rd(f'{BANK}/index.json')['rows']]
    recs, figs = {}, {}
    for d, dst in (('pyq', 'pyq'), ('papers', 'papers'), ('sol', 'sol'), ('fig', 'qb/data/fig')):
        for n in names(BANK, d):
            o = rd(f'{BANK}/{d}/{n}')
            put(f'{w}/{dst}/{n}', dump(o))
            if d == 'pyq':
                recs.update((str(r['id']), r) for r in o)
            if d == 'fig':
                figs.update(o)
    put(f'{w}/index/pyq.json', dump(rd(f'{BANK}/index.json')))
    for a, b in META.items():
        put(f'{w}/{a}', dump(rd(f'{BANK}/meta/{b}.json')))
    put(f'{w}/qb/data/pyq.json', dump([recs[i] for i in order]))
    put(f'{w}/qb/data/figures.json', dump(figs))
    print(f'{len(order)} questions, {len(figs)} figures -> {w}')


def check():
    files = {os.path.relpath(p, BANK).replace(os.sep, '/'): rd(p) for p in glob.glob(BANK + '/**/*.json', recursive=True)}
    other = [p for p in glob.glob(BANK + '/**/*', recursive=True) if os.path.isfile(p) and not p.endswith('.json')]
    bad = problems(files) + [p + ': not a file of the public bank' for p in other]
    if bad:
        print('\n'.join(bad[:10]))
        sys.exit(1)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['check']:
        check()
    elif len(a) == 2 and a[0] in ('pull', 'publish'):
        {'pull': pull, 'publish': publish}[a[0]](a[1].rstrip('/'))
    else:
        sys.exit(__doc__)
