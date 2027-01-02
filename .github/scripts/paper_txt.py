#!/usr/bin/env python3
"""A paper typed in ONE compact text file -> raw.json and tags.txt for paper_pg_merge.py (GATE; cheap to write, no JSON or HTML by hand).
    python3 .github/scripts/paper_txt.py <paper.txt> <figures.py or -> <out folder>
Format of one question:
    @ 11 MCQ 4.6 2 B          number, type (MCQ / MSQ / NAT), subtopic of pg_syllabus.py (4.6 = PG4.6, A.1 = PGA.1), level, answer ("A,C"; a range "1.2 to 1.3")
    the question, any number of lines
    A) option ... D) option   (none for NAT)
    =
    the solution, one step per line
$..$ = formula in a line, $$..$$ = displayed formula; \\R \\C \\Q \\Z \\N, \\pd{u}{x}, \\pdd{u}{x}, \\mat{..} (round brackets), \\dt{..} (determinant), \\e (upright set braces not needed).
Figures: the python file fills F['11'] (question) and F['11s'] (solution) with SVG text, O['9-a'] = an option picture (written to img/opt/<prefix>-9-a.svg, used as {{graph:<prefix>-9-a}})."""
import json, os, re, sys
def tex(s):
    for k in 'RCQZN': s = re.sub(rf'\\{k}(?![A-Za-z])', rf'\\mathbb{{{k}}}', s)
    s = re.sub(r'\\pdd\{([^{}]*)\}\{([^{}]*)\}', r'\\frac{\\partial^2 \1}{\\partial \2^2}', s); s = re.sub(r'\\pd\{([^{}]*)\}\{([^{}]*)\}', r'\\frac{\\partial \1}{\\partial \2}', s)
    for a, b in (('mat', 'pmatrix'), ('dt', 'vmatrix')):
        while (i := s.find('\\' + a + '{')) >= 0:
            j = i + len(a) + 2; d = 1
            while d: d += {'{': 1, '}': -1}.get(s[j], 0); j += 1
            s = s[:i] + '\\begin{' + b + '}' + s[i + len(a) + 2:j - 1] + '\\end{' + b + '}' + s[j:]
    return s
def text(s):
    s = tex(s.strip()); assert s.count('$') % 2 == 0, s[:200]
    s = re.sub(r'\$\$(.+?)\$\$', lambda m: '\\[' + m[1].strip() + '\\]', s, flags=re.S); return re.sub(r'\$(.+?)\$', lambda m: '\\(' + m[1].replace('\n', ' ') + '\\)', s, flags=re.S)
def main(src, figs, out):
    F, O = {}, {}
    if figs != '-': ns = {'__name__': 'figs'}; exec(open(figs, encoding='utf-8').read(), ns); F, O = ns['F'], ns.get('O', {})
    raw, tags = [], []
    for b in re.split(r'^@ ', open(src, encoding='utf-8').read(), flags=re.M)[1:]:
        h, b = b.split('\n', 1); n, t, tc, lv, a = h.split(' ', 4); q, s = re.split(r'^=\s*$', b, maxsplit=1, flags=re.M)
        p = re.split(r'^([A-D])\) ', q, flags=re.M); o = [text(x) for x in p[2::2]]; assert p[1::2] == ([] if t == 'NAT' else list('ABCD')), n
        n = int(n); x = {'n': n, 'sec': 'GA1' if n < 6 else 'GA2' if n < 11 else 'MA1' if n < 36 else 'MA2', 't': 'Numerical' if t == 'NAT' else t, 'q': text(p[0]), 'o': o, 'a': a.strip(), 's': text(s)}
        for k, m in (('fig', ''), ('figs', 's')):
            if f'{n}{m}' in F: x[k] = F[f'{n}{m}']; f = 'q' if not m else 's'; w = '{{figure}}' if not m else '{{solfig}}'; x[f] += '' if w in x[f] else '\n' + w
        raw.append(x); tags.append(f'{tc} {lv}')
    assert [x['n'] for x in raw] == list(range(1, len(raw) + 1)), [x['n'] for x in raw]
    os.makedirs(out, exist_ok=True); json.dump(raw, open(f'{out}/raw.json', 'w', encoding='utf-8'), ensure_ascii=False); open(f'{out}/tags.txt', 'w').write('\n'.join(tags))
    for k, v in O.items(): open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'img', 'opt', k + '.svg'), 'w').write(v)
    print(len(raw), 'questions', {t: sum(x['t'] == t for x in raw) for t in ('MCQ', 'MSQ', 'Numerical')}, len(F), 'figures', len(O), 'option pictures')
if __name__ == '__main__': main(*sys.argv[1:4])
