#!/usr/bin/env python3
"""Cengage Algebra practice questions from the owner's two Word files (29 Nov 2026), written into the practice (non-PYQ) bank.

    python3 -I .github/scripts/cengage_from_docx.py <Chapter ... Cleaned.docx> <Chapter ... DPP.docx> <ABSOLUTE out folder>

Sections (books): "Cg ill" (Class Illustrations), "Cg Concept App Ex" (Concept Application Exercises 8.1 to 8.8), "Cg Ex" (Exercises: Single Correct, Multiple Correct,
Linked Comprehension, Matrix Match, Numerical Value) and "Cg DPPs" (DPP 8.1 to 8.7). The book's own numbering and order are kept (qno = the number printed in the book).
Types (owner's rules): Illustrations and Concept Application questions are Subjective (no options, answer = the final result of the worked solution);
Single Correct = MCQ, Multiple Correct = MSQ, Numerical Value = Numerical; a Linked Comprehension question is type Comprehension and starts with "Para: <passage>";
a Matrix Match question becomes a one-correct-option Matching question (Column I rows (1) to (4), Column II (p) to (t), four options A to D: matching_rows_to_options.py).
Editorial notes about the source file are never stored. Writes <out>/records.json, sol.json, figs.json, report.txt (merged into the bank by the usual patch / split_content.py / upload steps)."""
import base64, collections, hashlib, importlib.util, io, json, os, re, struct, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CH, CHN, CLS = '11M8', 'Binomial Theorem', '11'

# ---- helpers borrowed from the other converters (they run on import, so their source is executed in part)
_pn = open(os.path.join(HERE, 'paper_new_from_docx.py'), encoding='utf-8').read()
_ns = {'re': re, 'base64': base64, 'struct': struct, 'io': io, 'os': os, 'json': json}
exec(_pn[_pn.index('SYM = {'):_pn.index('def board_remarks')], _ns)   # SYM, FUN, clean_math
exec(_pn[_pn.index('def png_size'):_pn.index('def text_of')], _ns)    # png_size, img_info, fig_of (WebP, at most 800 px)
_a2 = open(os.path.join(HERE, 'paper_from_docx_adv2.py'), encoding='utf-8').read()
UNI = eval(re.search(r'UNI = (\{.*?\})\n', _a2, re.S).group(1))
fig_of = _ns['fig_of']
spec = importlib.util.spec_from_file_location('mro', os.path.join(HERE, 'matching_rows_to_options.py')); mro = importlib.util.module_from_spec(spec); spec.loader.exec_module(mro)


def clean_math(t):
    t = re.sub(r'(?<![A-Za-z\\])([ijkIJK])\\hat\{\}', r'\\hat{\1}', t)
    t = re.sub(r'\\hat\{\}\s*([A-Za-z0-9])', r'{}^{\1}', t)
    t = re.sub(r'\\text\{\s*(\\[A-Za-z]+(?:\{[^{}]*\})?)\s*\}', r'\1', t)
    t = re.sub(r'(\\\(|\\\[)(.*?)(\\\)|\\\])', lambda m: m.group(1) + re.sub(r'(\\q?quad)(?=[A-Za-z])', r'\1 ', ''.join(UNI.get(c, c) for c in m.group(2))) + m.group(3), t, flags=re.S)
    return _ns['clean_math'](t)


def mbody(b):
    b = b.strip()
    while b.endswith('\\') and not b.endswith('\\\\'): b = b[:-1].rstrip()
    return b


def inl(x):
    if isinstance(x, list): return ''.join(inl(i) for i in x)
    if not isinstance(x, dict): return ''
    t, c = x['t'], x.get('c')
    if t == 'Str': return c.replace('\u2060', '')
    if t in ('Space', 'SoftBreak'): return ' '
    if t == 'LineBreak': return '\n'
    if t == 'Math':
        b = mbody(c[1])
        return ('\\[' + b + '\\]') if c[0]['t'] == 'DisplayMath' else '\\(' + b + '\\)'
    if t == 'Image': return '{{IMG}}'
    if t in ('Para', 'Plain'): return inl(c)
    if t == 'Span': return inl(c[1])
    if t in ('Strong', 'Emph', 'Underline', 'Superscript', 'Subscript', 'SmallCaps'): return inl(c)
    return inl(c) if isinstance(c, list) else ''


def btext(b):
    t = b['t']
    if t in ('Para', 'Plain'): return inl(b['c'])
    if t == 'Header': return inl(b['c'][2])
    if t == 'BlockQuote': return ' '.join(btext(x) for x in b['c'])
    if t in ('BulletList', 'OrderedList'):
        items = b['c'] if t == 'BulletList' else b['c'][1]
        return '\n'.join('\u2022 ' + ' '.join(btext(x) for x in it) for it in items)
    return ''


def table_rows(b):
    c = b['c']; rows = []
    for part in [c[3][1]] + [bd[3] for bd in c[4]]:
        for r in part: rows.append([' '.join(btext(x) for x in cell[4]).strip() for cell in r[1]])
    return rows


def tidy(t):
    t = clean_math(t)
    t = re.sub(r'[ \t]+\n', '\n', t); t = re.sub(r'\n{3,}', '\n\n', t)
    return t.strip()


def load(path, media=None):
    cmd = ['pandoc', path, '-t', 'json'] + (['--extract-media=' + media] if media else [])
    return json.loads(subprocess.run(cmd, capture_output=True, text=True, check=True).stdout)['blocks']


# ---------------------------------------------------------------- options, answers
def split_options(text, labels):
    """'(1) 7 only (2) 14 only ...' -> ['7 only', '14 only', ...]; formulas are protected while splitting"""
    prot = []
    def keep(m): prot.append(m.group(0)); return '\x00%d\x00' % (len(prot) - 1)
    s = re.sub(r'\\\(.*?\\\)|\\\[.*?\\\]', keep, text, flags=re.S)
    marks = [(m.start(), m.end(), m.group(1)) for m in re.finditer(r'(?:^|\s)\(([' + labels + r'])\)\s', ' ' + s)]
    opts, pos, k = [], 0, 0   # the markers must come in order 1, 2, 3 ... (an option such as "both (1) and (3)" holds markers of its own)
    sel = []
    for m in marks:
        if k < len(labels) and m[2] == labels[k]: sel.append(m); k += 1
    if len(sel) < 2: return None
    out = []
    for i, m in enumerate(sel):
        v = (' ' + s)[m[1]:(sel[i + 1][0] if i + 1 < len(sel) else len(s) + 1)]
        out.append(re.sub(r'\x00(\d+)\x00', lambda mm: prot[int(mm.group(1))], v).strip())
    return out


def letters_of(s, labels):
    return ', '.join('ABCDE'[labels.index(x)] for x in re.findall(r'[' + labels + ']', s))


def final_result(sol, q):
    """answer of a written-answer question = the final result of its worked solution (the claim itself for 'prove that' questions)"""
    ql = re.sub(r'^\s*(?:Illustration[^:]*:|Q\d+\.)\s*', '', q)
    m = re.search(r'(?i)(?:^|[,.]\s*|\s)(?:prove|show|establish|verify)\s+that\s+(.*)$', ql, re.S) or re.match(r'(?i)\s*(?:prove|show|establish|verify)\s*:?\s*(.*)$', ql, re.S)
    if m and m.group(1).strip(): return re.sub(r'[\s.]+$', '', m.group(1).strip().split('\n')[0])
    last = [p for p in re.split(r'\n+', sol.strip()) if p.strip()][-1].strip().rstrip('.').strip()
    sents = re.split(r'(?<=[.])\s+(?=[A-Z\\])', last)
    sent = sents[-1].strip().rstrip('.').strip()
    spans = re.findall(r'\\\((.*?)\\\)|\\\[(.*?)\\\]', sent, re.S)
    spans = [a or b for a, b in spans]
    items = []
    for sp in spans:
        seg = re.split(r'\\Rightarrow|\\implies|\\therefore|\\Leftrightarrow', sp)[-1].strip()
        eqs, depth = [], 0   # '=' signs at brace depth 0 only (not the "r = 1" of a sum's limits)
        for i_, ch in enumerate(seg):
            depth += (ch == '{') - (ch == '}')
            if ch == '=' and depth == 0: eqs.append(i_)
        if eqs:
            lhs, val = seg[:eqs[0]].strip(), seg[eqs[-1] + 1:].strip()
            items.append((lhs, val) if (len(lhs) <= 10 and lhs != val) else ('', val))
        else: items.append(('', seg))
    words = re.sub(r'\\\(.*?\\\)|\\\[.*?\\\]', '', sent).strip(' ,;:.')
    if items and len(words) <= 45:   # the sentence is a result statement: keep just the result(s)
        last = items[-1]; out = [last]
        if len(items) > 1 and items[-2][0] and last[0] and items[-2][0] != last[0]: out = [items[-2], last]
        return ', '.join('\\(' + ((l + ' = ') if l else '') + v + '\\)' for l, v in out)
    return sent


# ---------------------------------------------------------------- topics (11M8) and levels
TOPICS = {'1': 'Introduction', '2': 'Some Standard Expansions', '3': 'Properties of Binomial Coefficients', '4': 'Tips For Finding Coefficients of Required Terms', '5': 'Multinomial Expansions',
          '6': 'Analysis of Binomial Expansion', '7': 'Applications of Binomial Expansion', '8': 'Sum of Series', '9': 'Series From Multiplication of Two Series',
          '10': 'Binomial Theorem for Any Index', 'A': 'Mathematical Induction'}


def topic_of(q, sol):
    t = q + ' ' + sol[:600]
    low = q.lower()
    R = lambda p, s=low: re.search(p, s)
    if R(r'induction'): return 'A'
    if R(r'negative|fractional index|\|x\|\s*<|any index|rational index|\^\{-\s*\d|\^\{-n\}|\\frac\{1\}\{\(1\s*[-+]') or R(r'approximat|\(1\s*[+-]\s*x\)\^\{(?:-|\\frac)'): return '10'
    if R(r'\(a\s*\+\s*b\s*\+\s*c\)|\(x\s*\+\s*y\s*\+\s*z\)|trinomial|multinomial|1\s*\+\s*x\s*\+\s*x\^\{2\}|1\s*\+\s*x\s*\+\s*x\^2|number of terms in the expansion of \\\(\\left\( ?\w ?\+ ?\w ?\+') or R(r'\(\s*x\s*\+\s*y\s*\+\s*z|three or more'): return '5'
    if R(r'divisib|remainder|last (?:two |three )?digit|number of digits|integral part|fractional part|greater than|which is larger|which is greater|is (?:divisible|not divisible)|\\\(\[\.\]\\\)|unit digit|(?:the )?digit') or R(r'\\sqrt\{?\d\}?\s*\+\s*\d\)\^|7\^\{|11\^\{|99\^|101\^|100\^|\^\{100\}'): return '7'
    if R(r'c_\{0\}\^\{\d+\}\s*\\cdot|c_\{r\}\^\{n\}\s*c_\{k|c_\{k - r\}|c_\{r\}\^\{\d+\}c_\{k|c_\{r\}\^\{n\}\)\^\{2\}|\(c_\{r\}\)\^\{2\}|\\sum_\{r = 0\}\^\{[\w]+\}\s*\(?c_\{r\}\^\{[\w]+\}\)?\^\{2\}|product of two|vandermonde|c_\{r\}\^\{m\}c_\{n - r\}|c_\{r\}\^\{m\}\s*c_|multiplication of'): return '9'
    if R(r'greatest term|greatest coefficient|numerically greatest|middle term|rational term|free from radical|term independent|ratio of (?:the )?(?:fifth|\d)|fifth term from|nth term from the end|general term|\d+(?:th|st|nd|rd) term|\\\(\d+\\\)th term|t_\{r|t_\{\d+\}|terms are in (?:a\.?p|g\.?p)|consecutive terms|number of (?:irrational|rational|distinct|dissimilar) terms|number of terms|which has the same power|binomial coefficient[s]? of the|coefficients of the'): return '6'
    if R(r'coefficient of|constant term|independent of|term containing|term involving|x\^\{\d+\}.*coefficient|find the term|power of'): return '4'
    if R(r'sum of (?:the )?(?:series|coefficients)|\\sum|\\frac\{c_|series|c_\{0\}\s*\+\s*c_\{1\}|c_\{0\}\^\{n\}\s*\+|sum of'): return '8' if R(r'\\sum|series|c_\{0\}|\bc_|sum') else '3'
    if R(r'c_\{r\}\^\{n\}|c_\{\d+\}|binomial coefficient|\^\{n\}c_\{r|c_r\b|properties'): return '3'
    if R(r'expansion|expand|simplify'): return '2'
    return '1'


def level_of(q, sol, typ):
    """rubric of the three-level rule (L1 direct, one concept, 1 or 2 steps; L2 standard multi-step; L3 several concepts, an insight, heavy working)"""
    steps = len(re.findall(r'\\Rightarrow|\\implies|\\therefore|=', sol))
    n = len(re.findall(r'\\\(|\\\[', sol))
    hard = len(re.findall(r'(?i)\\sum|\\int|complex|\bi\b|\\omega|modulus|greatest|remainder|digit|prove|show that|divisib|integral part|fractional|\\lfloor|\[\.\]|induction|(?:\\frac\{d)|\\lim|\\log|\\ln|\\sqrt\[', q + sol))
    score = steps * 0.6 + n * 0.25 + hard * 1.4 + len(sol) / 450
    if typ in ('Comprehension', 'Matching'): score += 1.2
    if score < 3.2: return 'L1', score
    if score < 7.2: return 'L2', score
    return 'L3', score


# ---------------------------------------------------------------- main file
def parse_main(blocks, media):
    units = []; sec = None; cur = None; mode = None; passage = None; excat = None; caen = None; fig_unit = None
    for b in blocks:
        t = b['t']; txt = btext(b).strip() if t != 'Table' else ''
        if t == 'Table':
            if cur is not None and cur['kind'] == 'ex' and cur['ext'] == 'Matrix Match Type' and mode == 'q': cur['table'] = table_rows(b)
            continue
        if not txt: continue
        m = re.match(r'^(\d)\. (Class Illustrations|Concept Application Exercises|Exercises)$', txt)
        if m: sec = {'1': 'ill', '2': 'cae', '3': 'ex'}[m.group(1)]; cur = None; continue
        if sec is None: continue
        m = re.match(r'^Concept Application Exercise 8\.(\d)$', txt)
        if m: caen = int(m.group(1)); cur = None; continue
        if txt in ('Single Correct Answer Type', 'Multiple Correct Answers Type', 'Linked Comprehension Type', 'Matrix Match Type', 'Numerical Value Type'):
            excat = txt; cur = None; passage = None; continue
        m = re.match(r'^Illustration 8\.(\d+):\s*(.*)$', txt, re.S)
        if sec == 'ill' and m:
            cur = {'kind': 'ill', 'num': int(m.group(1)), 'q': [m.group(2)], 'sol': [], 'opts': None}; units.append(cur); mode = 'q'; continue
        m = re.match(r'^Q(\d+)\.\s*(.*)$', txt, re.S)
        if m and sec in ('cae', 'ex'):
            cur = {'kind': sec, 'num': int(m.group(1)), 'q': [m.group(2)], 'sol': [], 'opts': None, 'cae': caen, 'ext': excat, 'passage': passage}; units.append(cur); mode = 'q'; continue
        m = re.match(r'^Passage:\s*(.*)$', txt, re.S)
        if sec == 'ex' and m:
            body = re.sub(r'^For Problems?\s*[\d\u2013\-\u2014 and,]+:\s*', '', m.group(1)).strip()
            passage = [body]; cur = None; mode = 'passage'; continue
        if cur is None:
            if mode == 'passage' and passage is not None: passage.append(txt)
            continue
        if re.match(r'^Sol:', txt): mode = 'sol'; cur['sol'].append(re.sub(r'^Sol:\s*', '', txt)); continue
        if t == 'BlockQuote' and mode == 'q': cur['opts'] = txt; continue
        (cur['q'] if mode == 'q' else cur['sol']).append(txt)
        if 'Image' in json.dumps(b): fig_unit = (cur, mode)
    return units, fig_unit


def make_main(units, fig_unit, media, report):
    recs, sols, figs = [], {}, {}
    order = {'Single Correct Answer Type': 1, 'Multiple Correct Answers Type': 2, 'Linked Comprehension Type': 3, 'Matrix Match Type': 4, 'Numerical Value Type': 5}
    code = {1: 'SC', 2: 'MC', 3: 'LC', 4: 'MM', 5: 'NV'}
    for u in units:
        q = tidy('\n'.join(u['q'])); sol = tidy('\n'.join(drop_notes(u['sol'])))
        if u['kind'] == 'ill':
            id_ = f"CG-{CH}-ILL-{u['num']:03d}"; book, section = 'Cg ill', 'Class Illustrations'; typ = 'Subjective'; sd = f"X1-ILL-{u['num']:04d}"; qno = str(u['num'])
        elif u['kind'] == 'cae':
            id_ = f"CG-{CH}-CAE{u['cae']}-{u['num']:03d}"; book, section = 'Cg Concept App Ex', f"Concept Application Exercise 8.{u['cae']}"; typ = 'Subjective'; sd = f"X2-{u['cae']}-{u['num']:04d}"; qno = str(u['num'])
        else:
            k = order[u['ext']]; id_ = f"CG-{CH}-EX{code[k]}-{u['num']:03d}"; book, section = 'Cg Ex', u['ext']; sd = f"X3-{k}-{u['num']:04d}"; qno = str(u['num'])
            typ = {1: 'MCQ', 2: 'MSQ', 3: 'Comprehension', 4: 'Matching', 5: 'Numerical'}[k]
        opts = []; ans = ''
        if u['kind'] == 'ex' and typ in ('MCQ', 'MSQ', 'Comprehension'):
            opts = split_options(u['opts'] or '', '1234') or split_options(u['opts'] or '', '12345')
            if not opts: report.append(f'{id_}: OPTIONS NOT READ: {u["opts"]!r}'); continue
            mm = re.match(r'^((?:\(\d\)\s*,?\s*)+)', sol)
            if not mm: report.append(f'{id_}: NO ANSWER in solution'); continue
            ans = letters_of(mm.group(1), '12345'); sol = sol[mm.end():].strip()
            opts = [nonmath_apply(o, lambda t: re.sub(r'\(([1-5])\)', lambda m: '(' + 'ABCDE'[int(m.group(1)) - 1] + ')', t)) for o in opts]   # an option that names other options: "both (1) and (3)" -> "both (A) and (C)"
            sol = re.sub(r'((?:[Oo]ption|[Oo]ptions)\s*)\(([1-5])\)', lambda m: m.group(1) + '(' + 'ABCDE'[int(m.group(2)) - 1] + ')', sol)
            if typ in ('MCQ', 'Comprehension') and len(ans.split(', ')) != 1: report.append(f'{id_}: {typ} with answer {ans}')
            if typ == 'MCQ' and len(ans.split(', ')) > 1: typ = 'MSQ'
        elif typ == 'Numerical':
            mm = re.match(r'^\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*', sol)
            if not mm: report.append(f'{id_}: NO NUMERICAL ANSWER'); continue
            ans = mm.group(1).strip().replace('\u2212', '-'); sol = sol[mm.end():].strip()
        elif typ == 'Matching' and u.get('opts'):   # the file gives the four complete matchings itself: kept (Column I rows (1) to (4), Column II (p) to (t))
            tb = u.get('table'); rows = tb[1:] if re.match(r'(?i)list|column', tb[0][0]) else tb
            L = [re.sub(r'^[a-d]\.\s*', '', r[0]) for r in rows]; Rr = [re.sub(r'^[p-t]\.\s*', '', r[1]) for r in rows]
            q = q + '\nColumn I:\n' + '\n'.join(f'({i + 1}) {x}' for i, x in enumerate(L)) + '\nColumn II:\n' + '\n'.join(f'({"pqrst"[i]}) {x}' for i, x in enumerate(Rr))
            raw = split_options(u['opts'], '1234')
            def conv(o):
                pr = re.findall(r'([a-d])\s*(?:\\\(\\rightarrow\\\)|\u2192|->)\s*([p-t])', o)
                return ', '.join(f'({"abcd".index(a) + 1}) - ({b})' for a, b in pr)
            opts = [conv(o) for o in raw]
            mm = re.match(r'^\(([1-4])\)\s*', sol)
            if not mm or not all(opts): report.append(f'{id_}: MATCH OPTIONS/ANSWER NOT READ'); continue
            ans = 'ABCD'[int(mm.group(1)) - 1]; sol = f'Hence the correct matching is {opts[int(mm.group(1)) - 1]}, which is option **({ans})**.'
        elif typ == 'Matching':
            tb = u.get('table')
            if not tb or len(tb) < 3: report.append(f'{id_}: MATCH TABLE NOT READ'); continue
            rows = tb[1:] if re.match(r'(?i)list|column', tb[0][0]) else tb
            L = [re.sub(r'^[a-d]\.\s*', '', r[0]) for r in rows]; Rr = [re.sub(r'^[p-t]\.\s*', '', r[1]) for r in rows]
            q = q + '\nColumn I:\n' + '\n'.join(f'({"ABCD"[i]}) {x}' for i, x in enumerate(L)) + '\nColumn II:\n' + '\n'.join(f'({"pqrst"[i]}) {x}' for i, x in enumerate(Rr))
            pairs = re.findall(r'(?:^|[;\s])([a-d])\s*(?:\\\(\\rightarrow\\\)|\u2192|->)\s*([p-t](?:\s*,\s*[p-t])*)', sol)
            if len(pairs) != len(L): report.append(f'{id_}: MATCH ANSWER NOT READ: {sol!r}'); continue
            ans = '; '.join(f'{a.upper()}: {b.replace(" ", "")}' for a, b in pairs)
            sol = re.sub(r'(?:^|(?<=[;\s]))([a-d])(\s*(?:\\\(\\rightarrow\\\)|\u2192))\s*([p-t])', lambda m: f'({"abcd".index(m.group(1)) + 1}) \\(\\rightarrow\\) ({m.group(3)})', sol)
        else:
            ans = final_result(sol, q)
        if u['kind'] == 'ex' and typ == 'Comprehension':
            if not u.get('passage'): report.append(f'{id_}: NO PASSAGE'); continue
            q = 'Para: ' + tidy('\n'.join(u['passage'])) + '\n' + q
        sol = sol.strip()
        rec = {'id': id_, 'source': 'Non-PYQ', 'book': book, 'section': section, 'exam': 'JEE Advanced', 'session': '', 'paper': f'{book} \u00b7 {CHN} \u00b7 {section}', 'qno': qno, 'type': typ, 'class': CLS,
               'chapter_code': CH, 'chapter': CHN, 'question': q, 'options': opts, 'answer': ans, 'sort_date': sd, 'topic_status': 'mapped', 'original_level': section, 'publisher': book}
        tc = topic_of(q, sol); rec['topic_code'] = f'JM-{CH}.{tc}'; rec['topic'] = TOPICS[tc]
        rec['difficulty'], sc = level_of(q, sol, typ); rec['_score'] = round(sc, 2)
        recs.append(rec); sols[id_] = sol
        if '{{IMG}}' in q or '{{IMG}}' in sol:
            pth = os.path.join(media, 'media', 'image1.png'); figs[id_ if '{{IMG}}' in q else id_ + '#sol'] = fig_of(pth)
            rec['question'] = q.replace('{{IMG}}', '{{figure}}'); sols[id_] = sol.replace('{{IMG}}', '{{solfig}}')
    return recs, sols, figs


# ---------------------------------------------------------------- DPP file
QH = re.compile(r'^Q(\d+)\.\s*\[Chapter 8: Binomial Theorem \| DPP 8\.(\d) \| ([^\]]+)\]$')
SH = re.compile(r'^Sol (\d+)((?:\s*(?:,|&)\s*\d+)*)\.\s*\[DPP 8\.(\d) \| Ans: (.*)\]$')
DH = re.compile(r'^DPP 8\.(\d): (.*)$')
EDITORIAL_T = re.compile(r'\s*\((?:Note|Audit Note|Editor)\b.*\)\s*$', re.S | re.I)   # an editorial remark about the source file ((Note: ...)): removed, nothing of it is stored


def drop_notes(parts):
    out = [EDITORIAL_T.sub('', x) for x in parts]
    return [x for x in out if x.strip()]


def nonmath_apply(t, fn):
    parts = re.split(r'(\\\(.*?\\\)|\\\[.*?\\\])', t, flags=re.S)
    return ''.join(p if (i % 2) else fn(p) for i, p in enumerate(parts))


def own_part(sol, n, nums):
    """a solution written for several questions ("Sol 7 & 8", "Sol 13, 14 & 15") ends each part with ", giving Q7: (c)" (or "This gives Q14: (c)"): question n gets the text up to its own marker (the parts before it stay, they are its working) and the marker reads "so the correct option is (C)"; the markers of the other questions are removed"""
    rx = lambda q: re.compile(r',?\s*(?:giving|This gives|which gives)\s*Q%d:\s*\(([a-e])\)\.?' % q)
    mk = {q: rx(q).search(sol) for q in nums}
    if mk.get(n): sol = sol[:mk[n].end()]
    for q in nums:
        if q != n: sol = rx(q).sub('.', sol)
    sol = rx(n).sub(lambda m: ', so the correct option is (' + m.group(1).upper() + ').', sol).replace('..', '.').strip()
    return re.sub(r'(\\\])\s*, so the correct option', r'\1\nSo the correct option', sol)


def parse_dpp(blocks):
    qs = {}; sols = {}; dtitle = {}; dpp = None; stage = 'q'; cur = None; passage = None; passrange = set(); solkey = None
    for b in blocks:
        t = b['t']
        if t == 'Table':
            if stage == 'q' and cur is not None and len(table_rows(b)) > 1 and re.match(r'(?i)list', table_rows(b)[0][0]): cur['table'] = table_rows(b)
            continue
        txt = btext(b).strip()
        if not txt: continue
        if t == 'Header' and not DH.match(txt) and not txt.startswith('Answer Key'): continue   # a section heading (Single Correct Answer Type ...) is not part of the question before it
        m = DH.match(txt)
        if m and t in ('Header', 'Para'): dpp = int(m.group(1)); dtitle[dpp] = m.group(2).strip(); stage = 'q'; cur = None; passage = None; solkey = None; continue
        if re.match(r'^Answer Key', txt): stage = 'key'; cur = None; continue
        m = SH.match(txt)
        if m:
            stage = 'sol'; a, more, d, ans = int(m.group(1)), m.group(2), int(m.group(3)), m.group(4)
            solkey = (d, [a] + [int(x) for x in re.findall(r'\d+', more or '')], ans); sols[solkey[:2][0], tuple(solkey[1])] = {'ans': ans, 'parts': []}; continue
        if stage == 'sol':
            if solkey is None: continue
            if txt in ('Single Correct Answer Type', 'Multiple Correct Answers Type', 'Linked Comprehension Type', 'Numerical Value Type'): continue
            sols[(solkey[0], tuple(solkey[1]))]['parts'].append(txt); continue
        if stage == 'key': continue
        m = re.match(r'^Passage \(For Questions? ([\d\u2013\-\u2014 &and,]+)\):?$', txt)
        if m:
            nums = [int(x) for x in re.findall(r'\d+', m.group(1))]
            passrange = set(range(nums[0], nums[-1] + 1)); passage = []; cur = None; continue
        m = QH.match(txt)
        if m:
            n, d, ty = int(m.group(1)), int(m.group(2)), m.group(3).strip()
            cur = {'dpp': d, 'n': n, 'type': ty, 'q': [], 'opts': None, 'passage': passage if (ty.startswith('Linked') and n in passrange) else None}
            qs[(d, n)] = cur; continue
        if cur is None:
            if passage is not None: passage.append(txt)
            continue
        if t == 'BlockQuote': cur['opts'] = txt; continue
        cur['q'].append(txt)
    return qs, sols, dtitle


def make_dpp(qs, sols, dtitle, report):
    recs, sl = [], {}
    tmap = {'Single Correct Answer Type': 'MCQ', 'Multiple Correct Answers Type': 'MSQ', 'Linked Comprehension Type': 'Comprehension', 'Numerical Value Type': 'Numerical'}
    bysol = {}
    for (d, nums), v in sols.items():
        for n in nums: bysol[(d, n)] = (nums, v)
    OVERRIDE = {(2, 13): '39'}   # owner (29 Nov 2026): the printed key (51) is wrong, the sum of the divisors of 18 is 39
    for (d, n), u in sorted(qs.items()):
        if u['type'] not in tmap: report.append(f'DPP 8.{d} Q{n}: unknown type {u["type"]}'); continue
        typ = tmap[u['type']]; id_ = f'CG-{CH}-DPP{d}-{n:02d}'; section = f'DPP 8.{d} \u00b7 {dtitle[d]}'
        if (d, n) not in bysol: report.append(f'{id_}: NO SOLUTION'); continue
        nums, sv = bysol[(d, n)]
        sol = tidy('\n'.join(drop_notes(sv['parts'])))
        sol = sol.replace('\u2022 \u2022 ', '\u2022 ')
        if len(nums) > 1: sol = own_part(sol, n, nums)
        ans = sv['ans'].strip()
        if len(nums) > 1:
            mm = re.search(r'Q%d\s*\(([a-d, ]+)\)' % n, ans); ans = mm.group(1) if mm else ans
        if typ in ('MCQ', 'MSQ', 'Comprehension'):
            opts = split_options(u['opts'] or '', 'abcde')
            if not opts: report.append(f'{id_}: OPTIONS NOT READ: {u["opts"]!r}'); continue
            ans = ', '.join(x.upper() for x in re.findall(r'[a-e]', re.sub(r'[()]', '', ans)))
            if typ == 'MCQ' and ', ' in ans: typ = 'MSQ'
            if typ == 'MSQ' and ', ' not in ans: report.append(f'{id_}: MSQ with a single answer {ans}')
        else:
            opts = []; ans = ans.replace('\u2212', '-')
        if (d, n) in OVERRIDE: ans = OVERRIDE[(d, n)]
        q = tidy('\n'.join(u['q']))
        if u.get('table'):   # "match List I with List II" (owner's rule: List I rows (1) to (4), List II (I) to (IV), options "(1) - (III), (2) - (I) ...")
            typ = 'Matching'; tb = u['table'][1:]
            L = [re.sub(r'^\(\d\)\s*', '', r[0]) for r in tb]; Rr = [re.sub(r'^\((?:iv|iii|ii|i)\)\s*', '', r[1]) for r in tb]
            q = q + '\nList I:\n' + '\n'.join(f'({i + 1}) {x}' for i, x in enumerate(L)) + '\nList II:\n' + '\n'.join(f'({"I II III IV".split()[i]}) {x}' for i, x in enumerate(Rr))
            up = lambda t: re.sub(r'\((iv|iii|ii|i)\)', lambda m: '(' + m.group(1).upper() + ')', t)
            opts = [re.sub(r'\s*-\s*', ' - ', up(o)) for o in opts]; sol = re.sub(r'\\text\{\((iv|iii|ii|i)\)\}', lambda m: '\\text{(' + m.group(1).upper() + ')}', nonmath_apply(sol, up))
        if typ == 'Comprehension':
            if not u['passage']: report.append(f'{id_}: NO PASSAGE'); continue
            q = 'Para: ' + tidy('\n'.join(u['passage'])) + '\n' + q
        rec = {'id': id_, 'source': 'Non-PYQ', 'book': 'Cg DPPs', 'section': section, 'exam': 'JEE Advanced', 'session': '', 'paper': f'Cg DPPs \u00b7 {CHN} \u00b7 DPP 8.{d}', 'qno': str(n), 'type': typ, 'class': CLS,
               'chapter_code': CH, 'chapter': CHN, 'question': q, 'options': opts, 'answer': ans, 'sort_date': f'X4-{d}-{n:04d}', 'topic_status': 'mapped', 'original_level': f'DPP 8.{d}', 'publisher': 'Cg DPPs'}
        tc = topic_of(q, sol); rec['topic_code'] = f'JM-{CH}.{tc}'; rec['topic'] = TOPICS[tc]
        rec['difficulty'], sc = level_of(q, sol, typ); rec['_score'] = round(sc, 2)
        recs.append(rec); sl[id_] = sol
    return recs, sl


if __name__ == '__main__':
    main_docx, dpp_docx, out = sys.argv[1], sys.argv[2], os.path.abspath(sys.argv[3])
    os.makedirs(out, exist_ok=True); media = os.path.join(out, 'media_main'); report = []
    units, fig_unit = parse_main(load(main_docx, media), media)
    r1, s1, f1 = make_main(units, fig_unit, media, report)
    qs, sols, dt = parse_dpp(load(dpp_docx))
    r2, s2 = make_dpp(qs, sols, dt, report)
    recs = r1 + r2; sl = {**s1, **s2}
    # row-matching questions -> one-correct-option questions
    n = 0
    for k, r in enumerate(recs):
        if r['type'] == 'Matching' and not r['options']:
            recs[k], sl[r['id']] = mro.build(r, sl[r['id']]); n += 1
    ids = [r['id'] for r in recs]; assert len(ids) == len(set(ids)), 'duplicate ids'
    scores = {r['id']: r.pop('_score', None) for r in recs}
    json.dump(recs, open(os.path.join(out, 'records.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(sl, open(os.path.join(out, 'sol.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(scores, open(os.path.join(out, 'scores.json'), 'w'))
    json.dump(f1, open(os.path.join(out, 'figs.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    c = collections.Counter((r['book'], r['type']) for r in recs); lv = collections.Counter(r['difficulty'] for r in recs)
    lines = [f'{len(recs)} records ({len(r1)} main file, {len(r2)} DPP), {n} matching questions turned into options', json.dumps(dict((f'{a} / {b}', v) for (a, b), v in sorted(c.items())), indent=1),
             'levels: ' + json.dumps(dict(lv)), 'topics: ' + json.dumps(dict(collections.Counter(r['topic_code'] for r in recs).most_common())), 'PROBLEMS:'] + (report or ['none'])
    open(os.path.join(out, 'report.txt'), 'w', encoding='utf-8').write('\n'.join(lines)); print('\n'.join(lines))
