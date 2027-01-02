#!/usr/bin/env python3
"""Split the question bank into small files, so a signed-in account downloads only what is on its screen.

    RE-RUN THIS AFTER ANY CHANGE of qb/data/pyq.json or qb/data/nonpyq.json in the work folder, or the dashboard shows the old questions:

        python3 .github/scripts/bank.py pull <work folder>          (past papers, from this repository: no download)
        python3 .github/scripts/split_content.py <work folder> --from <work folder>
        python3 .github/scripts/bank.py publish <work folder>       (past papers: into bank/, then commit)

    Only a change of PRACTICE questions needs Supabase: put the bucket's qb/data/nonpyq.json into the work folder first and add --upload
    (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment; the key is only sent in request headers, never printed). --upload sends
    only np/<chapter>.json and index/np.json. Without nonpyq.json only the past-paper files are made.

What is made:
    index/pyq.json, index/np.json   every question WITHOUT its text, options, answer or solution: only what the dashboard needs for
                           counts, filters, progress, tests and paper lists (np: from Supabase, signed-in accounts)
    pyq/<chapter>.json     the PYQ records of one chapter (public: bank/)
    papers/<slug>.json     the PYQ records of one past paper, grouped by the site's paper key exam|year|paper (public: bank/)
    qb/data/fig/<chapter>.json   the figures of one PYQ chapter (public: bank/)
    np/<chapter>.json      the practice records of one chapter (Supabase, Premium and Staff)

The index is columns + rows (see COLS); text values are numbers into the lists of "dict" (pp: [exam, year, paper, paper
file slug]; tt: [topic code without "JM-" (or "=" + the code), topic]). Columns at the end of a row that are empty are left
out. f is a set of bits: 1 practice question (else PYQ), 2 has an answer key a test can mark, 4 out of syllabus, 8 paragraph
question, 16 "mix-breed" PYQ (3 or more concept families). pg = paragraph group (same stem). rp = the same number on every copy of one PYQ ("Show similar once"). These mirror the rules in
boot.js (light()); keep both in step if one changes."""
import argparse, collections, difflib, hashlib, json, os, re, ssl, sys, time, urllib.error, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import board_syllabus

BUCKET = 'content'
QB_EXAM = {'JEE Main': 'Main', 'AIEEE': 'Main', 'JEE Advanced': 'Adv', 'IIT': 'Adv', 'KCET': 'KCET', 'IAT': 'IAT', 'NDA': 'NDA', 'CBSE': 'CBSE', 'CBSE 12': 'CBSE', 'ISC': 'ISC', 'CUET-UG': 'CUET', 'CUET UG': 'CUET', 'CUET': 'CUET', 'IIT JAM': 'JAM', 'JAM': 'JAM', 'CUET-PG': 'CPG', 'CSIR-NET': 'NET', 'GATE': 'GATE'}
COLS = ['i', 'f', 'c', 'tt', 'd', 't', 'n', 'k', 'b', 'sec', 'pg', 'pq', 'rp', 'bt']   # bt: the subtopic of the NCERT book / chapter of the ISC book (board_syllabus.py)
A = re.ASCII
NUM = r'-?\d+(?:\.\d+)?'
NUM_ANS = re.compile('(' + NUM + r'(\s+or\s+' + NUM + ')*|' + NUM + r'\s*to\s*' + NUM + ')', re.I | A)
KEY4, KEY5 = re.compile(r'[A-D](,[A-D])*', A), re.compile(r'[A-E](,[A-E])*', A)
PARA = re.compile(r'^\s*Para:', re.I)
MIXF = [re.compile(p, A) for p in [
    r'\\(sin|cos|tan|cot|sec|csc)\b', r'\\(log|ln)\b', r'\\int', r'\\lim', r"\\frac\{d|derivative|differentiable|f'|\\prime",
    r'matri|determinant|vmatrix|adj\b', r'\\vec|\\hat|vector|overrightarrow', r'complex|\\bar\{z\}|\|z|\\omega|\barg\b',
    r'parabola|ellipse|hyperbola|circle|focus|directrix|eccentric', r'probabilit|dice|coin|randomly',
    r'\ba\.?p\b|\bg\.?p\b|arithmetic|geometric|sequence|progression',
    r'\\binom|binomial|permutation|combination|arrange|\^\{?n\}?c|\{\}\^', r'relation|\\cup|\\cap|bijective|injective|one-one|onto',
    r'quadratic|discriminant']]


def js_str(v):
    """String(v) as JavaScript writes it (for numbers that are whole: 2 not 2.0)."""
    if v is None:
        return ''
    if isinstance(v, bool):
        return 'true' if v else 'false'
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v)


def options(r):
    o = r.get('options') or []
    if isinstance(o, str):
        try:
            o = json.loads(o)
        except ValueError:
            o = []
    return o if isinstance(o, list) else []


def gradable(r):
    a = js_str(r.get('answer')).strip()
    if not a:
        return 0
    if a.upper() == 'BONUS':   # a bonus question: every student gets the full marks (see mark_attempt in supabase/schema.sql)
        return 1
    if r.get('type') == 'Numerical':
        return 1 if NUM_ANS.fullmatch(a) else 0
    n = len(options(r))
    return 1 if n > 0 and (KEY5 if n >= 5 else KEY4).fullmatch(re.sub(r'\s+', '', a)) else 0


def is_para(r):
    return r.get('type') == 'Comprehension' or (r.get('type') == 'Numerical' and bool(PARA.match(r.get('question') or '')))


def para_group(r):
    t = js_str(r.get('question'))
    k = t[:max(0, t.rfind('\n'))] or t
    return hashlib.sha1(k.encode('utf-8')).hexdigest()[:10]


def mix(r):
    t = (js_str(r.get('question')) + ' ' + ' '.join(js_str(x) for x in options(r))).lower()
    return 1 if sum(1 for f in MIXF if f.search(t)) >= 3 else 0


def year_of(r):
    y = r.get('year')
    if y in (None, ''):
        return None
    try:
        return int(float(y))
    except (TypeError, ValueError):
        return None


def paper_key(r):
    """portal.js paperKey: compact exam | year | paper (only PYQs with a paper and a known exam are in papers)."""
    e = QB_EXAM.get(r.get('exam'))
    if not e or r.get('source') != 'PYQ' or not r.get('paper'):
        return None
    y = year_of(r)
    return e + '|' + (str(y) if y else '') + '|' + str(r['paper'])


def slug_of(key):
    s = re.sub(r'[^A-Za-z0-9]+', '-', key).strip('-')[:60]
    return s + '-' + hashlib.sha1(key.encode('utf-8')).hexdigest()[:6]


def safe(name):
    return re.sub(r'[^A-Za-z0-9._-]', '_', str(name or 'other'))


def norm_q(t):
    """dash-list.js normQ: the text without figures, formatting, spaces and punctuation."""
    t = re.sub(r'\{\{(sol)?figure\}\}', '', js_str(t))
    t = re.sub(r'\\(?:(?:left|right|displaystyle|textstyle|quad|qquad)(?![a-zA-Z])|[,;:!])', '', t)
    t = re.sub(r'\\[()\[\]]', '', re.sub(r'\\[dt]frac', r'\\frac', t)).replace('**', '')
    return re.sub(r'[\s.,;:]+', '', t).lower()


def copies(pyq, must):
    """id -> group number for every PYQ that is in the bank more than once. A copy is THE SAME question: the same text (dash-list.js
    repKey), or a pair of "s" in must.json with the same numbers
    and the same correct answer, or such a pair of "m" with nearly the same words.
    The other "m" links join DIFFERENT questions of one kind: they must never be merged, or lists would lose questions."""
    rec, par = {js_str(r['id']): r for r in pyq}, {}

    def root(x):
        while par.get(x, x) != x:
            x = par[x]
        return x

    def join(a, b):
        if a in rec and b in rec and (rec[a].get('exam'), rec[a].get('year'), rec[a].get('paper')) != (rec[b].get('exam'), rec[b].get('year'), rec[b].get('paper')):
            a, b = root(a), root(b)
            if a != b:
                par[max(a, b)] = min(a, b)

    def key(r):
        q, k = js_str(r.get('question')), norm_q(r.get('question'))
        if len(k) < 40:   # a short text ("Find x."): only with the same options, never when it rests on a figure
            return '' if '{{figure}}' in q or len(k) < 12 else k + '|' + '|'.join(sorted(norm_q(o) for o in options(r)))
        return k + '|' + '|'.join(norm_q(o) for o in options(r)) if '{{figure}}' in q or (len(k) < 90 and k.startswith('whichofthefollowing')) else k

    def right(r):
        a, o = js_str(r.get('answer')).strip(), options(r)
        return norm_q(o['ABCD'.index(a)]) if len(a) == 1 and a in 'ABCD' and len(o) > 'ABCD'.index(a) else norm_q(a)

    def same(a, b, least):
        if a not in rec or b not in rec:
            return False
        x, y = norm_q(rec[a].get('question')), norm_q(rec[b].get('question'))
        return (bool(right(rec[a])) and right(rec[a]) == right(rec[b]) and sorted(re.findall(r'\d+', x)) == sorted(re.findall(r'\d+', y))
                and difflib.SequenceMatcher(None, x, y, False).ratio() >= least)
    first = {}
    for i, r in rec.items():
        k = key(r) if r.get('paper') else ''
        if k:
            join(first.setdefault(k, i), i)
    for c in must or []:
        for a, b in c.get('s') or []:
            if same(a, b, 0):
                join(a, b)
        for x in c.get('i') or []:
            for b in x.get('m') or []:
                if same(x['r'], b, 0.75):
                    join(x['r'], b)
    n = collections.Counter(root(i) for i in rec)
    num = {g: k for k, g in enumerate(sorted(g for g, c in n.items() if c > 1), 1)}
    return {i: num[root(i)] for i in rec if root(i) in num}


def build(pyq, nonpyq, must=None):
    files = {}
    rp = copies(pyq, must)
    by_ch = collections.defaultdict(list)
    for r in pyq:
        by_ch['pyq/' + safe(r.get('chapter_code')) + '.json'].append(r)
    for r in nonpyq:
        by_ch['np/' + safe(r.get('chapter_code')) + '.json'].append(r)
    files.update(by_ch)
    papers = collections.OrderedDict()
    for r in pyq:
        k = paper_key(r)
        if k:
            papers.setdefault(k, []).append(r)
    slugs = {k: slug_of(k) for k in papers}
    assert len(set(slugs.values())) == len(slugs), 'two papers got the same file name'
    for k, rs in papers.items():
        files['papers/' + slugs[k] + '.json'] = rs

    return files, make_index(pyq, True, slugs, rp), make_index(nonpyq, False, slugs, rp) if nonpyq else None


def make_index(recs, P, slugs, rp):
    """index/pyq.json (P) or index/np.json: the light rows of these records."""
    dicts = {k: [] for k in ('c', 'tt', 'pp', 't', 'd', 'b', 'sec', 'bt')}
    pos = {k: {} for k in dicts}

    def ref(k, v):
        key = json.dumps(v, ensure_ascii=False)
        if key not in pos[k]:
            pos[k][key] = len(dicts[k])
            dicts[k].append(v)
        return pos[k][key]
    ref('b', '')
    ref('bt', '')
    ref('sec', '')   # number 0 of these two lists is "none"

    rows = []
    for r in recs:
        tc = js_str(r.get('topic_code'))
        k = paper_key(r) if P else None
        para = is_para(r)
        v = {
            'i': js_str(r['id']),
            'f': (0 if P else 1) | (2 if gradable(r) else 0) | (4 if r.get('oos') else 0) | (8 if para else 0) | (16 if P and mix(r) else 0),
            'c': ref('c', js_str(r.get('chapter_code'))),
            'tt': ref('tt', [tc[3:] if tc.startswith('JM-') else '=' + tc, js_str(r.get('topic'))]),
            'd': ref('d', js_str(r.get('difficulty'))), 't': ref('t', js_str(r.get('type'))), 'n': js_str(r.get('qno')),
            'k': ref('pp', [js_str(r.get('exam')), (year_of(r) or 0) if P else 0, js_str(r.get('paper')), slugs[k] if k else '']),
            'b': 0 if P else ref('b', js_str(r.get('publisher') or r.get('book'))), 'sec': ref('sec', js_str(r.get('section'))),
            'pg': para_group(r) if para else '', 'pq': js_str(r.get('pyq_ref')) if (not P and r.get('pyq')) else '',
            'rp': rp.get(js_str(r['id']), 0) if P else 0, 'bt': ref('bt', board_syllabus.topic(r))}
        row = [v[c] for c in COLS]
        while row and row[-1] in (0, ''):
            row.pop()
        rows.append(row)
    index = {'v': 1, 'cols': COLS, 'dict': dicts, 'rows': rows,
             **({'mg': topic_table()} if P else {}),
             'board': [] if not P else [{'c': c['code'], 'no': c['no'], 'cl': c['cls'], 'n': board_syllabus.label(c['code']), 'b': c['book'], 't': c['topics']} for c in board_syllabus.CHAPTERS],
             'note': 'Question ids and metadata only (no text, options, answers or solutions). Made by .github/scripts/split_content.py.'}
    return index


def topic_table():
    """{subtopic code: [code of today, name of today]}: boot.js translates practice rows that still carry a merged subtopic (merge_topics.py)."""
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, 'jee-subtopics.json'), encoding='utf-8') as f, open(os.path.join(here, 'topic-merge.json'), encoding='utf-8') as g:
        name = {t['topic_code']: t['topic'] for v in json.load(f).values() for t in v}
        return {**{c: [c, n] for c, n in name.items()}, **{a: [b, name[b]] for a, b in json.load(g).items()}}


def dump(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode('utf-8')


# ---------- Supabase Storage ----------
def session():
    url = os.environ.get('SUPABASE_URL', 'https://usehxhvzhdbcmnmqaxoo.supabase.co').rstrip('/')
    key = os.environ.get('SUPABASE_SERVICE_ROLE_KEY', '')
    ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or None)

    def call(method, path, body=None, extra=None, tries=4):
        h = dict(extra or {})
        if key:
            h['apikey'] = key
            if not key.startswith('sb_secret_'):
                h['Authorization'] = 'Bearer ' + key
        for t in range(tries):
            req = urllib.request.Request(url + path, data=body, method=method, headers=h)
            try:
                with urllib.request.urlopen(req, timeout=120, context=ctx) as r:
                    return r.status, r.read()
            except urllib.error.HTTPError as e:
                if e.code < 500 or t == tries - 1:
                    return e.code, e.read()
            except urllib.error.URLError:
                if t == tries - 1:
                    raise
            time.sleep(3 * (t + 1))
    return call


def quote(p):
    return '/'.join(urllib.parse.quote(x) for x in p.split('/'))


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('out', help='work folder: the split files are written here')
    ap.add_argument('--from', dest='src', required=True, help='folder holding qb/data/pyq.json, qb/data/figures.json, must.json (bank.py pull) and, for a change of practice questions, qb/data/nonpyq.json')
    ap.add_argument('--upload', action='store_true', help='upload the PRACTICE files (np/, index/np.json) to the bucket')
    a = ap.parse_args()

    def rd(n):
        with open(os.path.join(a.src, *n.split('/')), encoding='utf-8') as f:
            return json.load(f)
    has_np = os.path.exists(os.path.join(a.src, 'qb', 'data', 'nonpyq.json'))
    if a.upload and not has_np:
        sys.exit('--upload needs qb/data/nonpyq.json in the work folder.')
    pyq, nonpyq = rd('qb/data/pyq.json'), rd('qb/data/nonpyq.json') if has_np else []
    files, ix, ixn = build(pyq, nonpyq, rd('must.json'))
    # PYQ figures one file per chapter: opening a question downloads only the pictures of its chapter. Same keys as figures.json ("<id>" and "<id>#sol").
    ch_of = {str(r['id']): r.get('chapter_code') for r in pyq}
    for c in set(ch_of.values()):   # a chapter without figures gets an empty file
        files.setdefault('qb/data/fig/' + safe(c) + '.json', {})
    for k, v in rd('qb/data/figures.json').items():
        files.setdefault('qb/data/fig/' + safe(ch_of.get(k.split('#')[0])) + '.json', {})[k] = v
    out = {p: dump(v) for p, v in files.items()}
    out['index/pyq.json'] = dump(ix)
    if ixn:
        out['index/np.json'] = dump(ixn)
    for p, b in out.items():
        fp = os.path.join(a.out, *p.split('/'))
        os.makedirs(os.path.dirname(fp), exist_ok=True)
        with open(fp, 'wb') as f:
            f.write(b)
    big = max((p for p in out if not p.startswith('index/')), key=lambda p: len(out[p]))
    print(f"{len(out)} files: {sum(1 for p in out if p.startswith('pyq/'))} pyq, {sum(1 for p in out if p.startswith('np/'))} np, "
          f"{sum(1 for p in out if p.startswith('papers/'))} papers, {sum(1 for p in out if p.startswith('qb/data/fig/'))} figure files; index {len(out['index/pyq.json']) // 1024} KB; largest {big} {len(out[big]) // 1024} KB")
    if not a.upload:
        return
    call = session()
    # the index goes LAST, and only when every chapter and paper file went up: a new index must never point at old or missing records
    def put(p):
        try:
            st, body = call('POST', f'/storage/v1/object/{BUCKET}/{quote(p)}', out[p],
                            {'Content-Type': 'application/json', 'x-upsert': 'true', 'cache-control': 'no-cache'})
        except Exception as e:   # network error after the retries
            st, body = 0, str(e).encode()
        if st not in (200, 201):
            print(f'  FAILED {p}: HTTP {st} {body[:160]!r}')
            return False
        return True
    bad = sum(1 for p in sorted(out) if p.startswith('np/') and not put(p))
    if bad:
        print(f'{bad} file(s) failed. index/np.json was NOT uploaded (the live index still matches the live files). Run again.')
        sys.exit(1)
    if not put('index/np.json'):
        print('All data files went up, but index/np.json failed. Run again.')
        sys.exit(1)
    print('Uploaded.')


if __name__ == '__main__':
    main()
