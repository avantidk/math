#!/usr/bin/env python3
"""JEE Advanced papers 2018-2023 in the owner's "Corrected / With Figures / WordReady" layouts: sections with their marking bullets (or a
box), questions "Q.n text" or "n. text", options as a table / lines / one line, "Ans: ..." + "Sol: ..." under each question (or the solutions in
a second part "Q.n [Section | Ans: ...]"), "PARAGRAPH" / "Question Stem" boxes, and an answer-key table (groups of Q / Section / Answer cells).
The answer comes from the key table, the solution from the file. Every question is matched to the bank's record by its TEXT; the question
number becomes the FILE's number (owner's order).

    python3 -I .github/scripts/paper_from_docx_adv2.py <paper.docx> <existing papers/<slug>.json> <ABSOLUTE out folder>

Output: records.json, sol.json, figs.json, scheme.json (marking by section), report.txt. Read report.txt (LOW MATCH, NO ANSWER) first."""
import base64, json, os, re, struct, subprocess, sys

DOC, OLD, OUT = sys.argv[1], sys.argv[2], os.path.abspath(sys.argv[3])
os.makedirs(OUT, exist_ok=True)
MEDIA = os.path.join(OUT, 'media')


def pandoc(args, data=None):
    r = subprocess.run(['pandoc'] + args, input=data, capture_output=True, text=True)
    if r.returncode: raise SystemExit('pandoc: ' + r.stderr[:300])
    return r.stdout


AST = json.loads(pandoc([DOC, '-t', 'json', '--extract-media=' + MEDIA]))
BLOCKS, API = AST['blocks'], AST['pandoc-api-version']

_SIMPLE = {'Str', 'Space', 'SoftBreak', 'LineBreak', 'Math', 'Strong', 'Emph'}


def _inl_md(inl):
    """inlines -> pandoc-markdown text, or None when something unusual needs pandoc itself"""
    out = []
    for x in inl:
        t = x['t']
        if t not in _SIMPLE: return None
        if t == 'Str': out.append(re.sub(r'([\\\\$*])', r'\\\1', x['c']))
        elif t in ('Space', 'SoftBreak'): out.append(' ')
        elif t == 'LineBreak': out.append('\\\n')
        elif t == 'Math':
            kind, body = x['c'][0]['t'], x['c'][1]
            if body.strip(): out.append(('$$' + body + '$$') if kind == 'DisplayMath' else ('$' + body + '$'))
        else:
            inner = _inl_md(x['c'])
            if inner is None: return None
            out.append(('**' + inner + '**') if t == 'Strong' else ('*' + inner + '*'))
    return ''.join(out)


_MD = {}


def md(blocks):
    """blocks -> markdown (the same text pandoc gives for plain paragraphs, without starting a pandoc process for each one)"""
    if all(b['t'] in ('Para', 'Plain') for b in blocks):
        parts = [_inl_md(b['c']) for b in blocks]
        if all(p is not None for p in parts): return '\n\n'.join(parts) + '\n'
    doc = json.dumps({'pandoc-api-version': API, 'meta': {}, 'blocks': blocks})
    if doc not in _MD: _MD[doc] = pandoc(['-f', 'json', '-t', 'markdown-smart+tex_math_dollars', '--wrap=none'], doc)
    return _MD[doc]


UNESC = re.compile(r'\\([\\`*_{}\[\]()#+\-.!|<>~$&%^"\'@])')


def mbody(b):
    """the text of a formula without the spaces around it; a lone backslash left at the end (a "backslash-space" typed in Word) is dropped: it would swallow the closing \\)"""
    b = b.strip()
    while b.endswith('\\') and not b.endswith('\\\\'): b = b[:-1].rstrip()
    return b


def site(md_text):
    """pandoc markdown -> the bank's text: $..$ -> \\( \\), $$..$$ -> \\[ \\], unescaped plain text, **bold** kept, italics dropped."""
    out, i, s = [], 0, md_text
    while i < len(s):
        if s.startswith('$$', i):
            j = s.find('$$', i + 2)
            if j < 0: i += 2; continue   # an empty formula ($$ with nothing in it): drop it (this used to loop forever)
            out.append('\\[' + mbody(s[i + 2:j]) + '\\]'); i = j + 2; continue
        if s[i] == '$' and (i == 0 or s[i - 1] != '\\'):
            j = i + 1
            while j < len(s) and not (s[j] == '$' and s[j - 1] != '\\'): j += 1
            out.append('\\(' + mbody(s[i + 1:j]) + '\\)'); i = j + 1; continue
        j = i
        while j < len(s) and not (s[j] == '$' and (j == 0 or s[j - 1] != '\\')): j += 1
        seg = s[i:j]
        seg = re.sub(r'\\\n', '\n', seg)
        seg = UNESC.sub(r'\1', seg)
        out.append(seg); i = j
    t = ''.join(out)
    t = re.sub(r'(?<!\*)\*(?!\*)([^*\n]+?)(?<!\*)\*(?!\*)', r'\1', t)          # italics off
    t = re.sub(r'\{width=[^}]*\}', '', t)
    return t


def plain(b): return ''.join(plain_i(x) for x in (b if isinstance(b, list) else [b]))


def plain_i(x):
    t = x.get('t'); c = x.get('c')
    if t == 'Str': return c
    if t in ('Space', 'SoftBreak'): return ' '
    if t == 'LineBreak': return '\n'
    if t == 'Math': return c[1]
    if t in ('Para', 'Plain', 'Strong', 'Emph', 'BlockQuote'): return plain(c)
    if isinstance(c, list):
        return ''.join(plain_i(y) for y in c if isinstance(y, dict))
    return ''


def has_image(b):
    return 'Image' in json.dumps(b)


def images_of(b):
    out = []
    def walk(x):
        if isinstance(x, dict):
            if x.get('t') == 'Image': out.append(x['c'][2][0])
            for v in x.values(): walk(v)
        elif isinstance(x, list):
            for v in x: walk(v)
    walk(b); return out


def png_size(path):
    with open(path, 'rb') as f: h = f.read(24)
    return struct.unpack('>II', h[16:24]) if h[:8] == b'\x89PNG\r\n\x1a\n' else (400, 300)


def img_info(path):
    """(mime, width, height) for PNG and JPEG; other formats (EMF, WMF...) are refused so they never go in as a broken 'png'."""
    b = open(path, 'rb').read()
    if b[:8] == b'\x89PNG\r\n\x1a\n': return 'image/png', *struct.unpack('>II', b[16:24])
    if b[:2] == b'\xff\xd8':
        i = 2
        while i < len(b) - 9:
            if b[i] != 0xFF: i += 1; continue
            mk = b[i + 1]
            if mk in (0xC0, 0xC1, 0xC2):
                hh, ww = struct.unpack('>HH', b[i + 5:i + 9]); return 'image/jpeg', ww, hh
            i += 2 + struct.unpack('>H', b[i + 2:i + 4])[0]
        return 'image/jpeg', 400, 300
    raise SystemExit(f'{path}: only PNG or JPEG figures can be used (convert EMF/WMF images to PNG in Word first)')


def fig_of(path):
    """a figure as an SVG that wraps the picture. The picture is stored as lossless WebP, at most 800 px wide (it is shown at most 300 px wide): qb/data/figures.json has a 50 MB limit in the bucket. The shown size comes from the ORIGINAL pixel size."""
    mime, w, h = img_info(path); raw = open(path, 'rb').read(); pw, ph = w, h
    try:
        from PIL import Image; import io
        im = Image.open(io.BytesIO(raw))
        if im.width > 800: im = im.resize((800, max(1, round(im.height * 800 / im.width))), Image.LANCZOS)
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'); buf = io.BytesIO(); im.save(buf, 'WEBP', lossless=True, quality=100, method=4)
        if len(buf.getvalue()) < len(raw): raw, mime, (pw, ph) = buf.getvalue(), 'image/webp', im.size
    except Exception: pass
    data = base64.b64encode(raw).decode()
    k = min(1.0, 300.0 / w); dw, dh = round(w * k), round(h * k)
    return {'svg': f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{dw}" height="{dh}" viewBox="0 0 {pw} {ph}"><image width="{pw}" height="{ph}" href="data:{mime};base64,{data}"/></svg>', 'w': dw, 'h': dh}


def text_of(blocks):
    """paragraphs -> text; a paragraph that is only a formula becomes a display formula on its own line."""
    parts = []
    for b in blocks:
        if b['t'] not in ('Para', 'Plain'): continue
        c = b['c']
        if len(c) == 1 and c[0]['t'] == 'Math' and c[0]['c'][0]['t'] == 'DisplayMath':
            parts.append('\\[' + re.sub(r'(?<!\\)\\\s*$', '', c[0]['c'][1].strip()).rstrip() + '\\]'); continue
        if len(c) == 1 and c[0]['t'] == 'Math':   # an equation typed alone on its line
            parts.append('\\[' + re.sub(r'(?<!\\)\\\s*$', '', c[0]['c'][1].strip()).rstrip() + '\\]'); continue
        parts.append(site(md([b])).strip())
    return '\n'.join(p for p in parts if p)


def table_lists(tb):
    """a List-I / List-II table -> 'List-I:\\n(P) ...\\nList-II:\\n(1) ...'"""
    bodies = tb['c'][4]; cells = []
    for body in bodies:
        for row in body[3]:
            cells.append([cell[4] for cell in row[1]])
    # the first row holds the headings, the next one the two cells with one paragraph per entry
    lines = {0: [], 1: []}
    for ri, row in enumerate(cells):
        for ci, cell_blocks in enumerate(row[:2]):
            for b in cell_blocks:
                t = site(md([b])).strip()
                t = re.sub(r'^\*\*\(([A-Za-z0-9]+)\)\*\*\s*', r'(\1) ', t)
                if t and not re.fullmatch(r'\*{0,2}List-I{1,2}\*{0,2}', t): lines[ci].append(t)
    head = tb['c'][3]
    for row in (head[1] if head and len(head) > 1 else []):
        pass
    return 'List-I:\n' + '\n'.join(lines[0]) + '\nList-II:\n' + '\n'.join(lines[1])


def option_list(bq):
    opts = []
    for p in bq['c']:
        if p['t'] not in ('Para', 'Plain'): continue
        c = p['c']
        # the label is the leading strong "(A)"; everything after it is the option
        if c and c[0]['t'] == 'Strong' and re.fullmatch(r'\([A-E]\)', plain(c[0]['c']).strip()):
            rest = c[1:]
            while rest and rest[0]['t'] in ('Space', 'SoftBreak'): rest = rest[1:]
            opts.append(site(md([{'t': 'Plain', 'c': rest}])).strip())
        elif opts:
            opts[-1] += '\n' + site(md([p])).strip()
    return opts



from difflib import SequenceMatcher



def flat(blocks, out=None):
    """top-level blocks -> a flat list of units: ('p', para) | ('cell', [units]) | ('li', [units]) | ('t', table)"""
    out = [] if out is None else out
    for b in blocks:
        t = b['t']
        if t in ('Para', 'Plain', 'Header'): out.append(('p', b))
        elif t in ('BlockQuote',): flat(b['c'], out)
        elif t == 'Div': flat(b['c'][1], out)
        elif t in ('OrderedList', 'BulletList'):
            items = b['c'][1] if t == 'OrderedList' else b['c']
            for it in items: out.append(('li', flat(it)))
        elif t == 'Table':
            rows = []
            tb = b['c']
            for r in (tb[3][1] if tb[3] else []): rows.append(r)
            for body in tb[4]:
                for r in body[2]: rows.append(r)
                for r in body[3]: rows.append(r)
            for r in (tb[5][1] if len(tb) > 5 and tb[5] else []): rows.append(r)
            out.append(('table', [[cell[4] for cell in r[1]] for r in rows]))   # the whole table (rows of cells), then its cells one by one
            for r in rows:
                for cell in r[1]: out.append(('cell', flat(cell[4])))
    return out


OPT_RE = re.compile(r'^[\u2022\u00b7]?\s*\(?([A-E])\)\s*')


def head_inlines(b):
    c = list(b['c'])
    while c and c[0]['t'] in ('Space', 'SoftBreak'): c = c[1:]
    return c


def strip_label(b, rx):
    """drop the leading label (Strong or plain text) that matches rx from a paragraph"""
    c = head_inlines(b)
    if c and c[0]['t'] == 'Strong' and rx.match(plain(c[0]['c']).strip() + ' '):
        c = c[1:]
    else:
        txt = plain(c); m = rx.match(txt)
        if m:   # plain-text label: remove the leading Str pieces covering it
            n = len(m.group(0)); acc = ''; k = 0
            while k < len(c) and len(acc) < n:
                acc += plain_i(c[k]); k += 1
            c = c[k:]
    while c and c[0]['t'] in ('Space', 'SoftBreak'): c = c[1:]
    return {'t': 'Para', 'c': c}


def strip_images(b):
    return {'t': b['t'], 'c': [x for x in b['c'] if x['t'] != 'Image']}


def blocks_text(blocks):
    parts = []
    for b in blocks:
        if b['t'] not in ('Para', 'Plain'): continue
        parts.append(b)
    return text_of([strip_images(p) if has_image(p) else p for p in parts])


def units_blocks(units):
    out = []
    for k, u in units:
        if k == 'p': out.append(u)
        else: out += units_blocks(u)
    return out


QS_RE = re.compile(r'^(?:Q\.?\s*)?(\d+)\.\s+\S')
QS2_RE = re.compile(r'^Question\s+(\d+)\b')
SOLHDR_RE = re.compile(r'^Q(\d+)\.\s*Answer:\s*(.+)$')
SOLHDR2_RE = re.compile(r'^(\d+)\.\s*\(([A-E])\)\s*Sol\s*:', re.S)   # "1. (D) Sol: ...": the answer and the solution of question 1, in a section after the questions
ANS_RE = re.compile(r'^(?:Correct\s+)?(?:Answer|Ans)\s*[:.]\s*(.*)$', re.I | re.S)
SOLSTART_RE = re.compile(r'^Sol\s*[:.]', re.I)


def parse_answer(s):
    s = s.strip()
    s = re.sub(r'\*', '', s)
    if re.search(r'Grace Mark', s, re.I) and not re.search(r'Mathematical Answer', s, re.I): return 'BONUS', False   # KEA: every candidate gets the mark
    md2 = re.match(r'^\(\s*([A-E])\s*,\s*[A-E]\b', s)
    if md2: return md2.group(1), True   # "(A, D)": two options accepted by the board: the first one listed is the answer (owner's rule)
    if re.fullmatch(r'\(\s*G\s*\)', s): return 'BONUS', False   # KEA: a grace mark for every candidate (no printed option fits)
    mg = re.match(r'^\(\s*([A-E])\s*\(\s*G\s*\)\s*\)', s)
    if mg: return mg.group(1), False                                # "(D (G))": the option D (a grace mark was also noted)
    mm = re.search(r'Mathematical Answer\s*:\s*(.*)$', s, re.I | re.S)
    if mm: s = mm.group(1)   # "KEA Official Key: Excluded (...) | Mathematical Answer: (B)": the mathematical answer is the answer
    m = re.search(r'Option\s*\(([A-E])\)', s)
    if m: return m.group(1), False
    letters = re.findall(r'\(([A-E])\)', s)
    if letters:
        return (letters[0] if len(set(letters)) == 1 else ','.join(letters)), len(set(letters)) > 1
    s = re.sub(r'\\\(|\\\)|\$', '', s).strip()
    return s, False



SYM = {'\u2212': '-', '\u2264': '\\le ', '\u2265': '\\ge ', '\u21d2': '\\Rightarrow ', '\u22c5': '\\cdot ', '\u00b0': '^\\circ ', '\u00b1': '\\pm ',
       '\u00d7': '\\times ', '\u2260': '\\ne ', '\u2208': '\\in ', '\u2192': '\\to ', '\u221e': '\\infty ', '\u2248': '\\approx ', '\u00f7': '\\div ',
       '\u2282': '\\subset ', '\u2286': '\\subseteq ', '\u222a': '\\cup ', '\u2229': '\\cap ', '\u2200': '\\forall ', '\u2203': '\\exists ', '\u221a': '\\sqrt '}
FUN = re.compile(r'\\text\{(sin|cos|tan|cot|sec|csc|log|ln|lim|max|min|exp|det)\}')


def clean_math(t):
    """inside \\( \\) and \\[ \\]: \\text{3} -> 3, \\text{tan} -> \\tan, unicode symbols -> LaTeX (KaTeX-safe); text outside maths is untouched"""
    def fix(m):
        body = re.sub(r'\s*\n\s*', ' ', m.group(2))   # a formula is one line (a matrix over several lines is shown raw otherwise)
        body = FUN.sub(lambda x: '\\' + x.group(1) + ' ', body)
        body = re.sub(r'\\text\{([^{}A-Za-z]*)\}', lambda x: x.group(1), body)
        body = ''.join(SYM.get(ch, ch) for ch in body)
        return m.group(1) + body + m.group(3)
    return re.sub(r'(\\\(|\\\[)(.*?)(\\\)|\\\])', fix, t, flags=re.S)




BOARD_RE = re.compile(r'KEA|official(?:/printed)?[^.\n]{0,40}?(?:key|paper)|answer key|misprint|provisional|Grace Mark|printed paper|uploaded (?:draft|file)', re.I)


def board_remarks(t):
    """sentences and bracketed asides about the board's key, a misprint or a grace mark are editorial remarks about the source paper: removed (formulas are protected while splitting)"""
    out = []
    for line in t.split('\n'):
        if not BOARD_RE.search(line): out.append(line); continue
        maths = []
        def hold(m): maths.append(m.group(0)); return '\u27e6%d\u27e7' % (len(maths) - 1)
        L = re.sub(r'\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]', hold, line)
        L = re.sub(r'\s*\((?:[^()]|\([^()]*\))*(?:KEA|official|provisional|printed)(?:[^()]|\([^()]*\))*\)', '', L)
        L = ' '.join(sn for sn in re.split(r'(?<=[.!?])\s+', L) if not BOARD_RE.search(sn))
        L = re.sub('\u27e6(\\d+)\u27e7', lambda m: maths[int(m.group(1))], L)
        out.append(L)
    return '\n'.join(x for x in out if x.strip() or x == '')


def strip_notes(t):
    """remove every editorial "(Note: ...)" (owner's order: such lines never go into the bank); formulas inside are skipped when matching the closing bracket"""
    out, i = [], 0
    while True:
        mm = re.compile(r'\((?:Audit )?Note:').search(t, i); j = mm.start() if mm else -1
        if j < 0: out.append(t[i:]); break
        out.append(t[i:j].rstrip(' \t')); k, depth = j, 0
        while k < len(t):
            if t.startswith('\\(', k) or t.startswith('\\[', k):
                close = '\\)' if t[k + 1] == '(' else '\\]'; e = t.find(close, k + 2); k = (e + 2) if e >= 0 else len(t); continue
            if t[k] == '(': depth += 1
            elif t[k] == ')':
                depth -= 1
                if depth == 0: k += 1; break
            k += 1
        while k < len(t) and t[k] in ' \t': k += 1
        if k < len(t) and t[k] != '\n' and out and out[-1] and not out[-1].endswith('\n'): out.append(' ')
        i = k
    t = ''.join(out)
    t = re.sub(r'(?m)^[ \t]*(?:\d+\.\s*)?\**Note on [^\n]*(?:\n|$)', '', t)
    t = re.sub(r'(?mi)^[ \t]*(?:\d+\.\s*)?\**Note\b[^\n]*(?:KEA|official|answer key|typo|printed|Excluded|Grace)[^\n]*(?:\n|$)', '', t)   # a "Note: ..." line about the board's key, a misprint or an exclusion   # a whole line "Note on Official KEA Key ...": a remark about the source file or its official key, never stored
    t = board_remarks(t)
    t = re.sub(r'[ \t]+\n', '\n', t); t = re.sub(r'\n{2,}', '\n', t)
    return t.strip()

def opt_text(blocks):
    parts = [site(md([strip_images(p)])).strip() for p in blocks if p['t'] in ('Para', 'Plain')]
    t = '\n'.join(x for x in parts if x).strip()
    m = re.fullmatch(r'\\\[(.*)\\\]', t, re.S)
    if m and '\\[' not in m.group(1): t = '\\(' + m.group(1).strip() + '\\)'   # an option is never a display formula
    return clean_math(strip_notes(t))


def take_note(first):
    """an editorial italic "(Note: ...)" at the start of a stem (it may be split into several italic / formula pieces):
    returns (the paragraph without it, the note text without 'Question N in the original uploaded file')"""
    c = head_inlines(first)
    if c and c[0]['t'] == 'Emph' and plain(c[0]['c']).strip().startswith('(Note:'):
        depth, k = 0, 0
        while k < len(c):
            tx = plain_i(c[k]) if c[k]['t'] != 'Math' else ''
            depth += tx.count('(') - tx.count(')'); k += 1
            if depth <= 0: break
        note = site(md([{'t': 'Para', 'c': c[:k]}])).strip()
        note = re.sub(r'^\(Note:\s*', '', note); note = re.sub(r'\)\s*$', '', note).strip()
        note = re.sub(r'^Question \d+ in the original uploaded file;?\s*', '', note).strip()
        rest = c[k:]
        while rest and rest[0]['t'] in ('Space', 'SoftBreak'): rest = rest[1:]
        return {'t': first['t'], 'c': rest}, note
    return first, ''


qs, sols, solimgs, solpart = {}, {}, {}, {}
def cell_tex(blocks):
    """a table cell -> LaTeX: words in \\text{}, formulas as they are"""
    out, txt = [], []
    def flush():
        t = ''.join(txt).strip()
        if t: out.append('\\text{' + re.sub(r'([%&#_{}~^\\$])', r'\\\1', re.sub(r'\s+', ' ', t)) + '}')
        txt.clear()
    for b in blocks:
        if b['t'] not in ('Para', 'Plain'): continue
        for x in b['c']:
            while x['t'] in ('Strong', 'Emph') and len(x['c']) == 1: x = x['c'][0]
            if x['t'] == 'Math': flush(); out.append(x['c'][1].strip())
            elif x['t'] in ('Str',): txt.append(x['c'])
            elif x['t'] in ('Space', 'SoftBreak', 'LineBreak'): txt.append(' ')
            elif x['t'] in ('Strong', 'Emph'): txt.append(plain(x['c']))
    flush(); return ' \\, '.join(out) if out else ''


def array_block(rows):
    n = max(len(r) for r in rows)
    body = ' \\\\ \\hline '.join(' & '.join(cell_tex(c) for c in r) for r in rows)
    tex = '\\begin{array}{|' + 'c|' * n + '}\\hline ' + body + ' \\\\ \\hline\\end{array}'
    return {'t': 'Para', 'c': [{'t': 'Math', 'c': [{'t': 'DisplayMath'}, tex]}]}





from difflib import SequenceMatcher


from difflib import SequenceMatcher


def tops_of(blocks, out=None):
    out = [] if out is None else out
    for b in blocks:
        if b['t'] == 'BlockQuote': tops_of(b['c'], out)
        elif b['t'] == 'Div': tops_of(b['c'][1], out)
        else: out.append(b)
    return out


def rows_of(tb):
    c = tb['c']; rows = []
    for r in (c[3][1] if c[3] else []): rows.append(r)
    for body in c[4]:
        for r in body[2]: rows.append(r)
        for r in body[3]: rows.append(r)
    return [[cell[4] for cell in r[1]] for r in rows]


def ctext(blocks): return re.sub(r'\s+', ' ', ' '.join(plain(b) for b in tops_of(blocks) if b['t'] in ('Para', 'Plain'))).strip()


_clean_math0 = clean_math


UNI = {'\u211d': '\\mathbb{R}', '\u2102': '\\mathbb{C}', '\u2115': '\\mathbb{N}', '\u2124': '\\mathbb{Z}', '\u211a': '\\mathbb{Q}', '\u00b7': '\\cdot ',
       '\u03b1': '\\alpha ', '\u03b2': '\\beta ', '\u03b3': '\\gamma ', '\u03b4': '\\delta ', '\u03b5': '\\epsilon ', '\u03b8': '\\theta ', '\u03bb': '\\lambda ',
       '\u03bc': '\\mu ', '\u03c0': '\\pi ', '\u03c1': '\\rho ', '\u03c3': '\\sigma ', '\u03c4': '\\tau ', '\u03c6': '\\varphi ', '\u03c9': '\\omega ',
       '\u0394': '\\Delta ', '\u03a3': '\\Sigma ', '\u03a9': '\\Omega ', '\u03a6': '\\Phi ', '\u03a0': '\\Pi ', '\u2211': '\\sum ', '\u222b': '\\int '}


def clean_math(t):
    t = re.sub(r'(?<![A-Za-z\\])([ijkIJK])\\hat\{\}', r'\\hat{\1}', t)   # a unit vector typed as the letter and an empty accent: i-hat
    t = re.sub(r'\\hat\{\}\s*([A-Za-z0-9])', r'{}^{\1}', t)   # Word's "^mC_6" comes out of pandoc as \hat{}m
    t = re.sub(r'\\text\{\s*(\\[A-Za-z]+(?:\{[^{}]*\})?)\s*\}', r'\1', t)   # \text{\pi } is not valid in text mode
    t = re.sub(r'(\\\(|\\\[)(.*?)(\\\)|\\\])', lambda m: m.group(1) + re.sub(r'(\\q?quad)(?=[A-Za-z])', r'\1 ', ''.join(UNI.get(c, c) for c in m.group(2))) + m.group(3), t, flags=re.S)   # \quadJ (no space after the command) is not valid TeX
    return _clean_math0(t)


def stack_images(paths, name):
    """the site holds ONE picture per question (id) and one per solution (id#sol): several pictures are stacked top to bottom into one PNG"""
    from PIL import Image
    ims = [Image.open(x if os.path.isabs(x) else os.path.join(OUT, x)).convert('RGB') for x in paths]
    w = max(im.width for im in ims); h = sum(im.height for im in ims) + 12 * (len(ims) - 1)
    canvas = Image.new('RGB', (w, h), 'white'); y = 0
    for im in ims:
        canvas.paste(im, ((w - im.width) // 2, y)); y += im.height + 12
    out = os.path.join(OUT, 'media', name); canvas.save(out); return out


# ---------- 1. the document as a stream of items
RAW = tops_of(BLOCKS)
stream = []   # ('p', para) | ('opts', [[blocks]]) | ('lists', cols) | ('data', block) | ('li', para)
keytabs = []


def lists_of(rows):
    cols = {0: [], 1: [], 'h': (ctext(rows[0][0]) or 'List-I', ctext(rows[0][1]) if len(rows[0]) > 1 and ctext(rows[0][1]) else 'List-II')}
    for r in rows:
        for ci, cb in enumerate(r[:2]):
            tx = ' '.join(x for x in (re.sub(r'^\*\*\(([A-Za-z0-9]+)\)\*\*\s*', r'(\1) ', site(md([strip_images(p)])).strip()) for p in tops_of(cb) if p['t'] in ('Para', 'Plain')) if x)
            if tx and not re.fullmatch(r'\*{0,2}(?:List|Column)[\s\-]*I{1,2}\*{0,2}', tx, re.I): cols[ci].append(tx)
    return cols


HDR0 = re.compile(r"^(?:Sec \d+ )?(?:Official\s+)?Q\.?(?:\s*No\.?)?(?:\s*\(Official\))?$", re.I)


def add_blocks(blocks, into):
    for b in tops_of(blocks):
        if b['t'] in ('Para', 'Plain', 'Header'): into.append(('p', b))
        elif b['t'] in ('BulletList', 'OrderedList'):
            for u in flat([b]):
                for p in units_blocks(u[1]): into.append(('li', p))
        elif b['t'] == 'Table': add_table(b, into)


def add_table(b, into):
    rows = rows_of(b); cells = [c for r in rows for c in r]
    texts = [ctext(c) for c in cells]
    if any(re.match(r'^(?:Q\.?\s*)?\d+(?:\s*\(Q\.\s*\d+\))?$', t) for t in texts) and any(HDR0.match(t) for t in texts):
        keytabs.append(rows); return
    if len(rows) == 1 and len(rows[0]) == 1:   # a box (section instructions, PARAGRAPH, question stem): its paragraphs are part of the flow
        add_blocks(rows[0][0], into); return
    if texts and re.match(r'^(?:List|Column)[\s\-]*I\b', texts[0], re.I):
        into.append(('lists', lists_of(rows))); return
    nonempty = [t for t in texts if t]
    if nonempty and all(re.match(r'^\([A-E]\)\s', t + ' ') for t in nonempty):
        opts = []
        for c in cells:
            ps = [p for p in tops_of(c) if p['t'] in ('Para', 'Plain')]
            if ctext(c): opts.append([strip_label(ps[0], OPT_RE)] + ps[1:])
        into.append(('opts', opts)); return
    if rows and any('Verified' in t or 'Marking' in t for t in texts[:1]) and len(rows) == 1: return
    if len(rows) == 1 and len(cells) == 3 and 'JEE Advanced' in ' '.join(texts): return   # the title banner
    into.append(('data', array_block(rows)))


for b in RAW:
    if b['t'] in ('Para', 'Plain', 'Header'): stream.append(('p', b))
    elif b['t'] in ('BulletList', 'OrderedList'):
        for u in flat([b]):
            for p in units_blocks(u[1]): stream.append(('li', p))
    elif b['t'] == 'Table': add_table(b, stream)

# ---------- 2. the answer key
def answer_of(txt):
    t = re.sub(r'\s+', ' ', txt.replace('\u2212', '-').replace('\u2013', '-').replace('\u2014', '-')).strip()
    if re.search(r'\bbonus\b', t, re.I): return 'BONUS'
    LAB = r'(?:[A-D]|iv|i{1,3})'
    SEP = r'(?:\(?[A-D]\)?\s*(?:\u2192|->|:)|(?:iv|i{1,3})\s*(?:\u2192|->|:|-))'   # "(A) -> r", "A: r", "i-B" (a "(C) -3" is an option, not a pair)
    if re.match(r'^' + SEP + r'\s*\(?[A-Za-z0-9]', t) and not re.match(r'^\(?[A-E]\)?\s*\((?:or|also)\b', t):   # a "Match the following" answer: stored "A: r; B: q" / "i: B; ii: D" (like the bank)
        segs = [x for x in re.split(r'(?=(?<![A-Za-z])' + SEP + r')', t) if x.strip()]
        pairs = []
        for sg in segs:
            mm = re.match(r'^\(?(' + LAB + r')\)?\s*(?:\u2192|->|:|-)\s*(.*)$', sg.strip(), re.S)
            if not mm: continue
            roman = mm.group(1) in ('i', 'ii', 'iii', 'iv')
            vals = re.findall(r'(?<![A-Za-z])([A-Da-dp-tP-T1-5])(?![A-Za-z])' if roman else r'(?<![A-Za-z])([pqrstPQRST1-5])(?![A-Za-z])', mm.group(2))
            pairs.append(mm.group(1) + ': ' + ', '.join(vals))
        if pairs and all(': ' in x and not x.endswith(': ') for x in pairs): return '; '.join(pairs)
    mo2 = re.match(r'^\(\s*([A-E](?:\s*,\s*[A-E])*)\s*\)(?:\s+\S.*)?$', t, re.S)   # "(D) {-1,0,1}": the letter, then the text of that option
    if mo2 and not re.match(r'^\(?[A-D]\)?\s*(?:\u2192|->|:)', t): return ','.join(re.findall(r'[A-E]', mo2.group(1)))
    mo = re.match(r'^\(?([A-E])\)?\s*\((?:or|also)\b', t)
    if mo: return mo.group(1)   # "B (or B, D)": the first option listed is the answer (owner's rule)
    if re.fullmatch(r'\(?[A-E]\)?(?:\s*(?:,|;|and)?\s*\(?[A-E]\)?)*', t):
        return ','.join(re.findall(r'[A-E]', t))
    m = re.match(r'^(-?\d+(?:\.\d+)?)\s*(?:\((.*)\))?$', t) or re.match(r'^(-?\d+(?:\.\d+)?)\b(.*)$', t)
    if m:
        first, rest = m.group(1), (m.group(2) or '')
        rg = re.search(r'(-?\d+(?:\.\d+)?)\s*(?:to|-)\s*(-?\d+(?:\.\d+)?)', rest)
        if rg and float(rg.group(1)) != float(rg.group(2)): return rg.group(1) + ' to ' + rg.group(2)
        return first
    return t


keys = {}
HDR = re.compile(r'^(?:Sec \d+ )?(?:Official\s+)?Q\.?(?:\s*No\.?)?(?:\s*\(Official\))?$', re.I)
keys_f = {}   # label ("11(a)", "7") -> the final answer as formatted text (written-answer papers)
for rows in keytabs:
    k = width = None
    for r in rows:
        cells = [ctext(c) for c in r]
        hd = [i for i, t in enumerate(cells) if HDR.match(t)]
        if hd and not any(re.match(r'^(?:Q\.?\s*)?\d', t) for t in cells):   # a header row: how many groups of cells, how wide
            k = len(hd); width = len(cells) // k; continue
        if k is None:
            qi = [i for i, t in enumerate(cells) if re.match(r'^(?:Q\.?\s*)?\d', t)]
            if not qi: continue
            k = len(qi); width = (qi[1] - qi[0]) if len(qi) > 1 else len(cells)
        for g in range(k):
            grp = cells[g * width:(g + 1) * width]
            if len(grp) >= 2 and grp[0] and re.match(r'^(?:Q\.?\s*)?\d+', grp[0]) and grp[-1]:
                keys[int(re.search(r'\d+', grp[0]).group(0))] = grp[-1]
                lab = re.sub(r'^Q\.?\s*', '', grp[0]).strip().lower().replace(' ', ''); lab = re.match(r'\d+(?:\([a-z]\))?', lab)
                if lab:
                    at = blocks_text([b for b in tops_of(r[g * width + len(grp) - 1]) if b['t'] in ('Para', 'Plain')])
                    mm_ = re.fullmatch(r'\\\[(.*)\\\]', at.strip(), re.S)
                    keys_f[lab.group(0)] = ('\\(' + mm_.group(1).strip() + '\\)') if mm_ and '\\[' not in mm_.group(1) else at
print('key rows:', len(keys), file=sys.stderr)

def drop_sol(b):
    """remove a leading "Sol:" / "Sol." label (plain or bold); a bold "Sol. (A)" keeps its "(A)" """
    c = head_inlines(b)
    if c and c[0]['t'] == 'Strong':
        tx = plain(c[0]['c']); m = re.match(r'^\s*Sol\s*[.:]\s*', tx)
        if m:
            rest = tx[m.end():].strip()
            c = ([{'t': 'Strong', 'c': [{'t': 'Str', 'c': rest}]}] if rest else []) + c[1:]
            while c and c[0]['t'] in ('Space', 'SoftBreak'): c = c[1:]
            return {'t': 'Para', 'c': c}
    return strip_label(b, re.compile(r'^Sol\s*[.:]\s*'))


# ---------- 3. questions, sections, solutions
SEC_RE = re.compile(r'^(?:PART[^\u2014\n]*\u2014\s*)?SECTION\s*[-\u2013:]?\s*(\d+|[IVX]{1,4}|[A-Z])\b(?![a-z])', re.I)   # 1, I, II, A: a section of the paper (IIT-JEE papers use I to IV)
QSTART = [re.compile(r'^Q\.?\s*(\d+)\.?\s+(?=\S)'), re.compile(r'^Q\.?\s*(\d+)\s*$'), re.compile(r'^(\d+)\.\s+(?=\S)')]
STEMHDR = re.compile(r'^(?:PARAGRAPH\b|Paragraph for Questions?|Question Stem for Question|Common stem|Answer Q\.?\s*\d+[^\n]*by appropriately matching)', re.I)
ENDQ = re.compile(r'^(?:Verified|VERIFIED|OFFICIAL)\b.*(?:Answer Key|ANSWER KEY)|^Detailed Step-by-Step|^Step-by-Step Solutions', re.I)
SOLHDR = re.compile(r'^Q\.?\s*(\d+)\s*\[')
INSTR = re.compile(r'^\((?:only|one|multiple|more|single|numerical|integer)[^)]*\)$', re.I)

sections, qs, stems = {}, {}, {}
sec = None; cur = None; last_n = 0; mode = 'none'; stem_nums = None; stem_parts = []; idx = 0; pre = []   # idx: running number of the questions (a sub-part 1(a), 1(b) shares its paper number)
SUBQ = re.compile(r'^(\d+)(?:\.\s*|\s*)\(([a-z])\)\.?\s+')   # "1. (a) ..." and "11(a). ..."
sol2 = {}; sol2imgs = {}; cur2 = None; part2 = False


def stem_numbers(t):
    m = re.search(r'Questions?\b(.*)', t, re.I)   # "PARAGRAPH 1 (For Questions 15 and 16)": the 1 is not a question number
    return nums_of(m.group(1) if m and re.search(r'\d', m.group(1)) else t)


def nums_of(s):
    r = re.search(r'(\d+)\s*(?:-|to)\s*(?:Q\.?\s*)?(\d+)', s.replace('\u2013', '-'))
    if r and int(r.group(2)) > int(r.group(1)): return list(range(int(r.group(1)), int(r.group(2)) + 1))
    return [int(x) for x in re.findall(r'\d+', s)]


def start_q(n, rest_block, sec_):
    global cur, last_n, mode, stem_nums, stem_parts, idx
    if stem_nums is not None:
        for k in stem_nums: stems[k] = list(stem_parts)
        stem_nums = None; stem_parts = []
    last_n = n
    cur = {'n': n, 'sec': sec_, 'q': [], 'qimgs': [], 'opts': [], 'ans': None, 'sol': [], 'solimgs': [], 'lists': None}
    idx += 1; qs[idx] = cur
    if rest_block is not None:
        if has_image(rest_block): cur['qimgs'] += images_of(rest_block); rest_block = strip_images(rest_block)
        if plain(rest_block).strip(): cur['q'].append(('p', rest_block))
    mode = 'q'


for kind, b in stream:
    if kind in ('p', 'li'):
        t = plain(b).strip()
        if ENDQ.match(t):
            part2 = bool(re.match(r'^(Detailed|Step)', t, re.I)) or part2
            mode = 'end'; stem_nums = None; continue
        if part2:
            mh = SOLHDR.match(t)
            if mh: cur2 = int(mh.group(1)); sol2[cur2] = []; sol2imgs[cur2] = []; continue
            if cur2 is None: continue
            if has_image(b):
                sol2imgs[cur2] += images_of(b); sol2[cur2].append('{{solfig}}'); b = strip_images(b)
                if not plain(b).strip(): continue
            t2 = plain(b).strip()
            if re.match(r'^Sol\s*[.:]', t2): b = drop_sol(b)
            x = blocks_text([b])
            if x: sol2[cur2].append(('\u2022 ' if kind == 'li' else '') + x)
            continue
        if mode == 'end': continue
        ms = SEC_RE.match(t)
        if ms:
            sec = ms.group(1); sections[sec] = {'head': t, 'lines': [], 'marks': None}
            mm = re.search(r'Maximum Marks:?\s*(\d+)', t)
            if mm: sections[sec]['marks'] = int(mm.group(1))
            mode = 'sechead'; cur = None; stem_nums = None; continue
        mq = None
        if sec or last_n == 0:
            msb = SUBQ.match(t)
            if msb and ((int(msb.group(1)) == last_n + 1 and msb.group(2) == 'a') or (int(msb.group(1)) == last_n and msb.group(2) != 'a')):   # "1. (a)", "1. (b)": the parts of one numbered question are questions of their own
                mq = (int(msb.group(1)), SUBQ, msb)
            if not mq:
                for rx in QSTART:
                    m = rx.match(t)
                    if m and int(m.group(1)) == last_n + 1: mq = (int(m.group(1)), rx, m); break
        if mq:
            n_, rx, m = mq
            if sec is None:   # a paper without a SECTION heading: its opening lines (marking scheme) become the paper's note
                sec = '_'; sections['_'] = {'head': '', 'lines': [x for x in pre if not re.match(r'^Name:', plain(x))], 'marks': None}
            rest = strip_label(b, re.compile(rx.pattern.replace('(?=\\S)', '').replace('(\\d+)', '\\d+', 1))) if m.end() < len(t) else None
            start_q(n_, rest, sec)
            if rx is SUBQ: cur['sub'] = m.group(2)
            continue
        if sec is None:
            pre.append(b); continue
        if STEMHDR.match(t) and sec:
            stem_nums = stem_numbers(t); stem_parts = []
            if mode == 'sechead' or True: mode = 'stem'
            continue
        if mode == 'sechead': sections[sec]['lines'].append(b); continue
        if mode == 'stem':
            if has_image(b): b = strip_images(b)
            if plain(b).strip(): stem_parts.append(('p', b))
            continue
        if cur is None: continue
        msl = re.match(r'^Sol\s*\(\s*([A-E](?:\s*,\s*[A-E])*)\s*\)\s*[:.]', t)   # "Sol (B): ..." the answer is in the label
        if msl and mode in ('q', 'sol') and cur['ans'] is None:
            cur['ans'] = msl.group(1).replace(' ', ''); mode = 'sol'
            b2 = strip_label(b, re.compile(r'^Sol\s*\([A-E][^)]*\)\s*[:.]\s*'))
            if plain(b2).strip(): cur['sol'].append(('p', b2))
            continue
        if mode == 'q':
            if INSTR.match(t): continue
            ma = re.match(r'^Ans(?:wer)?\s*[.:]\s*(.*)$', t, re.S)
            if ma:
                rest = ma.group(1); sp = re.search(r'\|?\s*Sol\s*[.:]\s*(.*)$', rest, re.S)
                cur['ans'] = (rest[:sp.start()] if sp else rest).strip().rstrip('|').strip()
                mode = 'sol'
                continue
            if re.match(r'^Sol\s*[.:]', t):
                mode = 'sol'; b2 = drop_sol(b)
                if plain(b2).strip(): cur['sol'].append(('p', b2))
                continue
            if has_image(b):
                cur['qimgs'] += images_of(b); b = strip_images(b)
                if not plain(b).strip(): continue
            if re.match(r'^The correct option is\s*:?\s*$', t, re.I): continue
            if re.match(r'^\(A\)\s', t) and re.search(r'\s\(B\)\s', t):   # all four options in one line
                parts = re.split(r'\s*\(([A-E])\)\s+', ' ' + site(md([strip_images(b)])).replace('**', '').strip())
                labs = parts[1::2]
                if labs != list('ABCDE'[:len(labs)]): parts = ['', 'A', site(md([strip_images(b)])).replace('**', '').strip()[3:].strip()]   # "(A) (A) -> P; (B) -> Q ...": one option that holds more labels
                # parts: ['', 'A', textA, 'B', textB ...]
                for k in range(1, len(parts) - 1, 2): cur['opts'].append([{'t': 'Para', 'c': [{'t': 'Str', 'c': parts[k + 1].strip()}]}]); cur['raw_opts'] = True
                continue
            if re.match(r'^\(([A-E])\)\s', t + ' '): cur['opts'].append([strip_label(b, OPT_RE)]); continue
            cur['q'].append(('p', b))
        elif mode == 'sol':
            if has_image(b):
                cur['solimgs'] += images_of(b); cur['sol'].append(('p', {'t': 'Para', 'c': [{'t': 'Str', 'c': '{{solfig}}'}]})); b = strip_images(b)
                if not plain(b).strip(): continue
            if re.match(r'^(?:Correct\s+)?(?:Answers?|Ans)\s*[:.]', t, re.I):
                if cur['ans'] is None: cur['ans'] = re.sub(r'^(?:Correct\s+)?(?:Answers?|Ans)\s*[:.]\s*', '', t, flags=re.I)
                continue
            if re.match(r'^Sol\s*[.:]', t): b = drop_sol(b)
            if plain(b).strip(): cur['sol'].append((kind, b))
    elif kind == 'opts':
        if cur is not None and mode == 'q': cur['opts'] += b
    elif kind == 'lists':
        if mode == 'stem': stem_parts.append(('lists', b))
        elif cur is not None and mode == 'q': cur['lists'] = b; cur['q'].append(('lists', None))
    elif kind == 'data':
        if mode == 'stem': stem_parts.append(('block', b))
        elif cur is not None and mode == 'q': cur['q'].append(('block', b))
        elif cur is not None and mode == 'sol': cur['sol'].append(('p', b))

print(f'parsed {len(qs)} questions', file=sys.stderr, flush=True)
if not qs: raise SystemExit('No question was read from the document. Nothing was written.')


def parts_text(parts, lists=None):
    out = []
    for kind, v in parts:
        if kind in ('p', 'block'): out.append(blocks_text([v]))
        elif kind == 'lists':
            L = v if v is not None else lists
            h0, h1 = L.get('h', ('List-I', 'List-II')); out.append(h0 + ':\n' + '\n'.join(L[0]) + '\n' + h1 + ':\n' + '\n'.join(L[1]))
    return '\n'.join(x for x in out if x)


def strip_tags(t):
    # editorial tags of the uploaded file in a question: [Official Q.61 . Area Under Curves], [Uploaded Q27 - Differentiability], [Sequences & Series . 5 Marks], [5 Marks | Uploaded Q10], [2 Marks] (also in bold)
    TAG = r'\*{0,2}\[[^\]\[\\$]*(?:Uploaded|Official|Marks?|\u00b7)[^\]\[\\$]*\]\*{0,2}'
    t = re.sub(r'^\s*' + TAG + r'\s*', '', t)
    t = re.sub(r'[ \t]*' + TAG + r'[ \t]*(?=\n|$)', '', t)
    return t.strip()


def qtext_of(q):
    t = parts_text(q['q'], q['lists'])
    if q['qimgs']: t += '\n{{figure}}'
    return strip_tags(drop_marked_brackets(clean_math(strip_notes(t))))


def optlist(q):
    if q.get('raw_opts'): return [clean_math(strip_notes(plain(o[0]).strip())) if False else None for o in q['opts']]
    return [opt_text(o) for o in q['opts']]


def drop_marked_brackets(t, marker='[Modified in uploaded'):
    """remove "[Modified in uploaded .docx to: ...]" (an editorial remark about the file); formulas inside are skipped when matching the bracket"""
    while True:
        i = t.find(marker)
        if i < 0: return t
        k, depth = i, 0
        while k < len(t):
            if t.startswith('\\(', k) or t.startswith('\\[', k):
                close = '\\)' if t[k + 1] == '(' else '\\]'; e = t.find(close, k + 2); k = (e + 2) if e >= 0 else len(t); continue
            if t[k] == '[': depth += 1
            elif t[k] == ']':
                depth -= 1
                if depth == 0: k += 1; break
            k += 1
        t = t[:i].rstrip() + t[k:]


def stem_of(n):
    t = clean_math(strip_notes(parts_text(stems[n]))) if n in stems and stems[n] else ''
    return re.sub(r'(?m)^Answer (?:the following|Q\.?\s*\d+[^\n]*?) by appropriately matching[^\n]*\n?', '', t).strip()


# options given as one line were stored as plain strings: turn them into the same text a table option would have
for q in qs.values():
    if q.get('raw_opts'):
        q['opts'] = [[{'t': 'Para', 'c': [{'t': 'Str', 'c': plain(o[0])}]}] for o in q['opts']]

# ---------- 4. match with the bank
def norm(s):
    s = re.sub(r'\\text\{([^{}]*)\}', r'\1', s)
    s = re.sub(r'\\(left|right|displaystyle|quad|,|;|!)', '', s)
    return re.sub(r'[^0-9a-zA-Z]+', '', s).lower()


def opts_of(q):
    return [drop_marked_brackets(opt_text(o) if not q.get('raw_opts') else clean_math(plain(o[0]).strip())) for o in q['opts']]


old = {r['id']: r for r in json.load(open(OLD, encoding='utf-8'))}
newt = {n: norm(stem_of(n) + ' ' + qtext_of(q) + ' ' + ' '.join(opts_of(q))) for n, q in qs.items()}
oldt = {i: norm(r['question'] + ('' if r.get('type') == 'Subjective' else ' ' + ' '.join(r.get('options') or []))) for i, r in old.items()}   # a written-answer question has no options in the file
pairs = sorted(((SequenceMatcher(None, newt[n], oldt[i], autojunk=False).ratio(), n, i) for n in qs for i in old), reverse=True)
match, used = {}, set()
for sc, n, i in pairs:
    if n in match or i in used: continue
    match[n] = (i, sc); used.add(i)
missing_old = sorted(set(old) - used)

# ---------- 5. marking per section
def num(s): return float(s) if '.' in s else int(s)


def sec_text(k): return re.sub(r'\s+', ' ', sections[k]['head'] + ' ' + ' '.join(plain(b) for b in sections[k]['lines'])).replace('\u2212', '-').replace('\u2013', '-')


def rule_of(k):
    t = sec_text(k); r = {}
    i0 = re.search(r'Full Marks\s*:?\s*\+\s*(\d+(?:\.\d+)?)', t) or re.search(r'\+\s*(\d+(?:\.\d+)?)', t)
    if i0: r['c'] = num(i0.group(1))
    w = re.search(r'Negative Marks?\s*:?\s*-\s*(\d+(?:\.\d+)?)', t) or re.search(r'(?<![\w)])-\s*(\d+(?:\.\d+)?)\s*(?:marks?\s*)?(?:\(all other|in all other|otherwise)', t, re.I)
    if not w and not re.search(r'no negative marking', t, re.I): w = re.search(r'(?<![\w)])-\s*(\d+(?:\.\d+)?)\s*marks?', t, re.I)
    if not w and not re.search(r'no negative marking', t, re.I): w = re.search(r'(?<![\w)])-\s*(\d+(?:\.\d+)?)\s*(?:Incorrect|wrong)', t, re.I)
    r['w'] = num(w.group(1)) if w else 0
    if 'c' not in r:   # subjective sections: "10 Questions x 2 Marks", "carries 5 marks"
        mc = re.search(r'[\u00d7x]\s*(\d+(?:\.\d+)?)\s*Marks', t) or re.search(r'carr(?:ies|ying)\s+(\d+)(?!\d)(?!\s*marks\s+in\s+aggregate)', t) or re.search(r'(\d+)\s*\(\w+\)\s*marks', t)
        if mc: r['c'] = num(mc.group(1))
    pq = re.search(r'Maximum Marks:\s*(\d+)\s*per question|maximum\s+(\d+)\s+marks?\s+per\s+question|\+(\d+)\s+per\s+question', t, re.I)
    if pq: r['c'] = int(next(g for g in pq.groups() if g)); r['w'] = 0   # marks given per matched entry: a whole question is worth its maximum (per-entry negative marks cannot be modelled)
    tl = re.sub(r'\s+', ' ', ' '.join(plain(b) for b in sections[k]['lines']))   # the instructions only (a heading such as "One or More Than One Options Correct Type" does not say partial marks are given)
    if re.search(r'partial|ONE OR MORE THAN ONE\s+(?:of these four\s+)?option', tl, re.I): r['p'] = True
    return r


def note_of(k):
    ls = [re.sub(r'\s+', ' ', blocks_text([b])).strip() for b in sections[k]['lines']]
    ls = [x for x in ls if x]
    i = next((j for j, x in enumerate(ls) if re.search(r'marking scheme|Full Marks', x, re.I)), None)
    t = ' '.join(ls[i:]) if i is not None else ' '.join(ls)
    t = re.sub(r'\\\((.*?)\\\)', lambda m: re.sub(r'\s+', '', m.group(1)), t)      # \(+ 3\) -> +3
    t = t.replace('**', '').replace('\u2022', ' ')
    t = ' '.join(x for x in re.split(r'(?<=[.!?])\s+', re.sub(r'\s+', ' ', t)) if not re.search(r'uploaded', x, re.I))   # a remark about the uploaded file's order is not stored
    return re.sub(r'\s+', ' ', t).strip()


sec_rules = {k: rule_of(k) for k in sections}
sec_type = {}
for k in sections:
    t = sec_text(k).upper()
    sec_type[k] = 'MSQ' if re.search(r'ONE OR MORE[^.]{0,80}?(?:CORRECT|OPTION)|MULTIPLE CORRECT', t) else None

recs, solout, figs, report = [], {}, {}, []
firsts = {}; rec_sec = {}
for n_ in sorted(qs): firsts.setdefault(qs[n_]['sec'], n_)
for n in sorted(qs):
    q = qs[n]; i, sc = match[n]; o = old[i]; r = dict(o)
    opts = opts_of(q)
    rec_sec[o['id']] = q['sec']
    atext = keys.get(n) or q['ans']
    ans = answer_of(atext) if atext else None
    if ans and re.match(r'^(?:[A-D]|iv|i{1,3}): ', ans): typ = 'Matching'
    elif not opts: typ = 'Numerical'
    elif q['lists']: typ = 'Matching'
    elif sec_type.get(q['sec']) == 'MSQ' or (ans and ',' in ans): typ = 'MSQ'
    else: typ = 'MCQ'
    if typ == 'Numerical' and ans and re.fullmatch(r'[A-E](,[A-E])*', ans): typ = 'MSQ' if ',' in ans else 'MCQ'
    if not opts and o.get('type') == 'Subjective':   # a written-answer question: the file has no options (owner's order: none are stored): its final answer / result is the answer, from the key
        typ = 'Subjective'; opts = []
        lab = (str(q['n']) + '(' + q['sub'] + ')') if q.get('sub') else str(q['n'])
        fa = keys_f.get(lab) or (clean_math(strip_tags(strip_notes(q['ans']))) if q.get('ans') else None)
        ans = clean_math(strip_tags(strip_notes(fa))).replace('**', '').strip() if fa else None
    qtxt = qtext_of(q); st = stem_of(n)
    if st: qtxt = 'Para: ' + st + '\n' + qtxt
    r.update({'type': typ, 'question': qtxt, 'options': opts if typ != 'Numerical' else [], 'answer': ans, 'qno': q['n'], 'section': q['sec']})
    if q['sec'] == '_':   # no sections in this paper: the marking scheme goes once at the top
        r.pop('section', None); r.pop('section_name', None); r.pop('section_note', None); r.pop('paper_note', None)
        if firsts.get('_') == n and note_of('_'): r['paper_note'] = note_of('_')
    else:
        if firsts.get(q['sec']) == n: r['section_note'] = note_of(q['sec'])
        else: r.pop('section_note', None)
        r.pop('paper_note', None)
    recs.append(r)
    solparts = '\n'.join(x for x in ([parts_text(q['sol'])] if q['sol'] else []) + [clean_math(x) for x in sol2.get(n, [])])
    solparts = re.sub(r'^\s*\*\*Ans(?:wer)?\.?\s*(?:\(?[A-E][^\n*]*?\)?|-?[\d.]+)?\*\*[ \t]*\n?', '', solparts, count=1)   # a bold "Ans. (D)" label
    solparts = re.sub(r'^\s*\*\*Ans(?:wer)?\.[ \t]*\n', '', solparts, count=1)
    solparts = re.sub(r'^\s*\*\*\(Correct (?:Options?|Answers?)(?:\(s\))?\s*:.*?\)\*\*[ \t]*', '', solparts, count=1)   # a bold "(Correct Option(s): (A), (B))" label
    solparts = re.sub(r'^\s*(?:Answer|Ans\.?)\s*[:.]?\s*\(?[A-E]\)?(?:\s*,\s*\(?[A-E]\)?)*\s*(?:\n|$)', '', solparts)
    solparts = re.sub(r'^\s*(?:Ans\.?\s*[:.]?\s*)?\(Correct Options?(?:\(s\))?\s*:\s*(?:\(?[A-E]\)?\s*,?\s*)+\)\s*', '', solparts)
    sl = strip_notes(clean_math(solparts)).strip()
    sl = '\n'.join(' '.join(x for x in re.split(r'(?<=[.!?])\s+', ln) if not re.search(r'uploaded\s+`?\.?docx|Uploaded \.docx|official JEE Advanced \d{4} paper', x, re.I)) for ln in sl.split('\n'))
    sl = re.sub(r'\n{2,}', '\n', sl).strip()
    si = list(q['solimgs']) + list(sol2imgs.get(n, []))
    if len(si) > 1:
        k_ = sl.find('{{solfig}}'); sl = sl[:k_ + 10] + sl[k_ + 10:].replace('{{solfig}}', ''); sl = re.sub(r'\n{2,}', '\n', sl)
    if sl: solout[o['id']] = sl
    qi = q['qimgs'] if len(q['qimgs']) < 2 else [stack_images(q['qimgs'], f'q{n}_stack.png')]
    if qi: figs[o['id']] = fig_of(qi[0] if os.path.isabs(qi[0]) else os.path.join(OUT, qi[0]))
    if len(si) > 1: si = [stack_images(si, f's{n}_stack.png')]
    if si: figs[o['id'] + '#sol'] = fig_of(si[0] if os.path.isabs(si[0]) else os.path.join(OUT, si[0]))
    diffs = []
    for f in ('type', 'answer'):
        if o.get(f) != r[f]: diffs.append(f'{f}: {o.get(f)!r} -> {r[f]!r}')
    if o['question'].strip() != r['question'].strip(): diffs.append('question text changed' + ('' if norm(o['question']) != norm(r['question']) else ' (formatting only)'))
    if (o.get('options') or []) != r['options']: diffs.append('options changed' + ('' if [norm(x) for x in o.get('options') or []] != [norm(x) for x in r['options']] else ' (formatting only)'))
    flag = ('  <<< LOW MATCH' if sc < 0.8 else '') + ('  <<< NO ANSWER' if not ans else '') + (f'  <<< {len(opts)} OPTIONS' if typ in ('MCQ', 'MSQ', 'Matching') and len(opts) != 4 else '') + ('  <<< NO SOLUTION' if not sl else '')
    report.append(f'doc Q{n} -> (was qno {o["qno"]}) {o["id"]} {typ} {ans} sec{q["sec"]} (match {sc:.2f})' + ('  | ' + '; '.join(diffs) if diffs else '  | same') + flag)
if missing_old: report.append('WARNING: in the bank but NOT matched by any document question: ' + ', '.join(str(old[i]['qno']) for i in missing_old))
extra = sorted(set(keys) - set(qs))
if extra: report.append(f'WARNING: key rows without a question: {extra}')
recs.sort(key=lambda r: int(r['qno']))
types_rules = {}
for r_ in recs:
    sr = sec_rules.get(rec_sec.get(r_['id']))
    if r_['type'] not in types_rules and sr and 'c' in sr: types_rules[r_['type']] = sr
oldrecs = list(old.values())
scheme = {'paper_key': os.path.splitext(os.path.basename(OLD))[0], 'exam': oldrecs[0]['exam'], 'year': oldrecs[0].get('year'),
          'scheme': ({'types': types_rules, 'sections': {k: v for k, v in sec_rules.items() if k != '_' and 'c' in v}} if types_rules else None)}
for k in sections:
    report.append(f'section {k}: marks {sections[k]["marks"]} rule {sec_rules[k]} | {note_of(k)[:150]}')
if scheme['scheme'] and not scheme['scheme']['sections']: scheme['scheme'].pop('sections')
report.append('marking scheme: ' + json.dumps(scheme['scheme']))
json.dump(scheme, open(os.path.join(OUT, 'scheme.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(recs, open(os.path.join(OUT, 'records.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(solout, open(os.path.join(OUT, 'sol.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(figs, open(os.path.join(OUT, 'figs.json'), 'w', encoding='utf-8'), ensure_ascii=False)
open(os.path.join(OUT, 'report.txt'), 'w', encoding='utf-8').write('\n'.join(report) + '\n')
print('\n'.join(report))
