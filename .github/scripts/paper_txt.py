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
Short lines for what comes again and again (CUET-PG; they work in every paper):
    O: a ;; b ;; c ;; d                          four options in one line
    ST: I || II || true                          "Given below are two statements" with its four usual options (true / correct)
    AR: A || R || true                           Assertion and Reason with the four usual options
    S: s1 ;; s2 ;; s3      P: 124 14 234* 2      statements (1), (2) ... and the options "(1), (2) and (4) only" (* = without "only")
    L1[heading]: a ;; b    L2[heading]: p ;; q   List-I (1) to (4) and List-II (I) to (IV);   M: 4321 1423 2134 1234  the four matchings: numbers of List-II for (1), (2), (3), (4)
A subtopic with letters is taken as it stands (JAM7.5, CPG3.1). CUET-PG: a 4th argument = the first question number (26).
Figures: the python file fills F['11'] (question) and F['11s'] (solution) with SVG text, O['9-a'] = an option picture (written to img/opt/<prefix>-9-a.svg, used as {{graph:<prefix>-9-a}})."""
import json, os, re, sys
def tex(s):
    for k in 'RCQZN': s = re.sub(rf'\\{k}(?![A-Za-z])', rf'\\mathbb{{{k}}}', s)
    s = re.sub(r'\\pdd\{([^{}]*)\}\{([^{}]*)\}', r'\\frac{\\partial^2 \1}{\\partial \2^2}', s); s = re.sub(r'\\pd\{([^{}]*)\}\{([^{}]*)\}', r'\\frac{\\partial \1}{\\partial \2}', s)
    s = re.sub(r'\\pdd(?![A-Za-z])\s*(?:\{([^{}]*)\}|(\\[A-Za-z]+|\w))\s*(?:\{([^{}]*)\}|(\\[A-Za-z]+|\w))', lambda m: f'\\frac{{\\partial^2 {m[1] or m[2]}}}{{\\partial {m[3] or m[4]}^2}}', s)   # \pdd ux = \pdd{u}{x}
    s = re.sub(r'\\pd(?![A-Za-z])\s*(?:\{([^{}]*)\}|(\\[A-Za-z]+|\w))\s*(?:\{([^{}]*)\}|(\\[A-Za-z]+|\w))', lambda m: f'\\frac{{\\partial {m[1] or m[2]}}}{{\\partial {m[3] or m[4]}}}', s)   # \pd ux = \pd{u}{x}
    for a, b in (('mat', 'pmatrix'), ('bmat', 'bmatrix'), ('dt', 'vmatrix')):
        while (i := s.find('\\' + a + '{')) >= 0:
            j = i + len(a) + 2; d = 1
            while d: d += {'{': 1, '}': -1}.get(s[j], 0); j += 1
            s = s[:i] + '\\begin{' + b + '}' + s[i + len(a) + 2:j - 1] + '\\end{' + b + '}' + s[j:]
    return s
def text(s):
    s = tex(s.strip()); assert s.count('$') % 2 == 0, s[:200]
    s = re.sub(r'\$\$(.+?)\$\$', lambda m: '\\[' + m[1].strip() + '\\]', s, flags=re.S); return re.sub(r'\$(.+?)\$', lambda m: '\\(' + m[1].replace('\n', ' ') + '\\)', s, flags=re.S)
ROM = ('', 'I', 'II', 'III', 'IV', 'V')
def many(d): l = [f'({c})' for c in d]; return l[0] if len(l) == 1 else ', '.join(l[:-1]) + ' and ' + l[-1]
def short(q):   # the short lines -> full text; `opts` = the options they make
    out, opts = [], None; parts = lambda l: [x.strip() for x in l.split(';;')]; CH = 'Choose the correct answer from the options given below:'
    for l in q.split('\n'):
        k, _, v = l.partition(':'); v = v.strip()
        if k == 'O': opts = parts(v)
        elif k == 'ST':
            a, b, w = [x.strip() for x in v.split('||')]; f = {'true': 'false', 'correct': 'incorrect'}[w]
            out += ['Given below are two statements:', 'Statement I: ' + a, 'Statement II: ' + b, 'In the light of the above statements, choose the correct answer from the options given below:']
            opts = [f'Both Statement I and Statement II are {w}', f'Both Statement I and Statement II are {f}', f'Statement I is {w} but Statement II is {f}', f'Statement I is {f} but Statement II is {w}']
        elif k == 'AR':
            a, b, w = [x.strip() for x in v.split('||')]; f = {'true': 'false', 'correct': 'not correct'}[w]
            out += ['Given below are two statements: one is labelled as Assertion (A) and the other is labelled as Reason (R).', 'Assertion (A): ' + a, 'Reason (R): ' + b, 'In the light of the above statements, choose the correct answer from the options given below:']
            opts = [f'Both (A) and (R) are {w} and (R) is the correct explanation of (A)', f'Both (A) and (R) are {w} but (R) is NOT the correct explanation of (A)', f'(A) is {w} but (R) is {f}', f'(A) is {f} but (R) is {w}']
        elif k == 'S': out += [f'({i}) {x}' for i, x in enumerate(parts(v), 1)] + [CH]
        elif k == 'P': opts = [many(d.rstrip('*')) + ('' if d[-1] == '*' else ' only') for d in v.split()]
        elif k == 'M': out.append(CH); opts = [', '.join(f'({i}) - ({ROM[int(c)]})' for i, c in enumerate(d, 1)) for d in v.split()]
        elif re.fullmatch(r'L[12]\[.*\]', k.strip()) or re.match(r'L[12]\[', l):
            m = re.match(r'L([12])\[(.*?)\]: ?(.*)', l); out.append(f'List-{ROM[int(m[1])]}' + (f' ({m[2]})' if m[2] else '') + ':'); out += [f'({i if m[1] == "1" else ROM[i]}) {x}' for i, x in enumerate(parts(m[3]), 1)]
        else: out.append(l)
    return '\n'.join(out), opts
def main(src, figs, out, first=1):
    F, O = {}, {}
    if figs != '-': ns = {'__name__': 'figs'}; exec(open(figs, encoding='utf-8').read(), ns); F, O = ns['F'], ns.get('O', {})
    raw, tags = [], []
    for b in re.split(r'^@ ', open(src, encoding='utf-8').read(), flags=re.M)[1:]:
        h, b = b.split('\n', 1); n, t, tc, lv, a = h.split(' ', 4); q, s = re.split(r'^=\s*$', b, maxsplit=1, flags=re.M); q, sh = short(q)
        p = re.split(r'^([A-D])\) ', q, flags=re.M)
        if sh: assert len(p) == 1 and len(sh) == 4, n; p += [y for x in zip('ABCD', sh) for y in x]
        o = [text(x) for x in p[2::2]]; assert p[1::2] == ([] if t == 'NAT' else list('ABCD')), n
        n = int(n); x = {'n': n, 'sec': 'GA1' if n < 6 else 'GA2' if n < 11 else 'MA1' if n < 36 else 'MA2', 't': 'Numerical' if t == 'NAT' else t, 'q': text(p[0]), 'o': o, 'a': a.strip(), 's': text(s)}
        for k, m in (('fig', ''), ('figs', 's')):
            if f'{n}{m}' in F: x[k] = F[f'{n}{m}']; f = 'q' if not m else 's'; w = '{{figure}}' if not m else '{{solfig}}'; x[f] += '' if w in x[f] else '\n' + w
        raw.append(x); tags.append(f'{tc} {lv}')
    assert [x['n'] for x in raw] == list(range(int(first), int(first) + len(raw))), [x['n'] for x in raw]
    os.makedirs(out, exist_ok=True); json.dump(raw, open(f'{out}/raw.json', 'w', encoding='utf-8'), ensure_ascii=False); open(f'{out}/tags.txt', 'w').write('\n'.join(tags))
    for k, v in O.items(): open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'img', 'opt', k + '.svg'), 'w').write(v)
    print(len(raw), 'questions', {t: sum(x['t'] == t for x in raw) for t in ('MCQ', 'MSQ', 'Numerical')}, len(F), 'figures', len(O), 'option pictures')
if __name__ == '__main__': main(*sys.argv[1:5])
