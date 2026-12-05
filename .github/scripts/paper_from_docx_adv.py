#!/usr/bin/env python3
"""JEE Advanced papers in the owner's "Official Order ... Solved" layout (2024 and 2025 files):
  * sections "SECTION n (Maximum Marks: m) - Title" + a "Marking:" line (2024) or "SECTION n | Title (Qa-Qb) . +3 / -1 . Max. Marks: m" (2025);
  * questions "Q.n" alone on a line (2024) or "n. text" (2025), options in a table / lines, List-I / List-II tables, "PARAGRAPH" boxes;
  * a "Verified Answer Key" table (Q.n | section | type | answer) and then "Q.n ... Sol:" solutions with figures.
Every question is matched to the existing record by its TEXT; the question number becomes the FILE's number (owner's order).

    python3 -I .github/scripts/paper_from_docx_adv.py <paper.docx> <existing papers/<slug>.json> <ABSOLUTE out folder>

Output: records.json, sol.json, figs.json, scheme.json, report.txt (as paper_from_docx.py). Read report.txt (LOW MATCH lines) first."""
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


def ctext(blocks): return re.sub(r'\s+', ' ', ' '.join(plain(b) for b in blocks if b['t'] in ('Para', 'Plain'))).strip()


TOPS = tops_of(BLOCKS)
SEC_RE = re.compile(r'^SECTION\s+(\d+)\b')
QDOT_RE = re.compile(r'^Q\.\s*(\d+)\s*$')
QNUM_RE = re.compile(r'^(\d+)\.\s+\S')
LBL_RE = re.compile(r'^\(([A-E])\)\s')
PARA_RE = re.compile(r'^PARAGRAPH\b.*?Questions?\s+(.*?)\)', re.I)
STOP_RE = re.compile(r'^(Part II\b|VERIFIED ANSWER KEY|Part III\b|STEP-BY-STEP)')
SOL_START = re.compile(r'^(Part III\b|STEP-BY-STEP SOLUTIONS)')

sections, qs, stems = {}, {}, {}
cur_sec, cur, last_n = None, None, 0
stem_cur = None
i = 0
while i < len(TOPS):
    b = TOPS[i]; i += 1
    t = plain(b).strip() if b['t'] in ('Para', 'Plain') else ''
    if STOP_RE.match(t): break
    ms = SEC_RE.match(t)
    if ms:
        cur_sec = ms.group(1); cur = None
        mm = re.search(r'Max(?:imum)?\.?\s*Marks:?\s*(\d+)', t)
        note = ''
        lines_ = [x.strip() for x in t.split('\n') if x.strip()]
        if len(lines_) > 1:   # the heading and its "N questions. Marking: ..." line are one paragraph (line break)
            t = lines_[0]; note = re.sub(r'\s+', ' ', ' '.join(lines_[1:])).strip()
        if not note and i < len(TOPS) and TOPS[i]['t'] in ('Para', 'Plain') and re.match(r'^\d+ questions?\b', plain(TOPS[i]).strip()):
            note = re.sub(r'\s+', ' ', site(md([TOPS[i]]))).strip(); i += 1
        sections[cur_sec] = {'head': t, 'marks': int(mm.group(1)) if mm else None, 'note': note}
        stem_cur = None; continue
    if b['t'] == 'Table':
        rows = rows_of(b)
        if len(rows) == 1 and len(rows[0]) == 1 and PARA_RE.match(ctext(rows[0][0])):   # a PARAGRAPH box shared by two questions
            nums = [int(x) for x in re.findall(r'Q\.?\s*(\d+)', PARA_RE.match(ctext(rows[0][0])).group(0))]
            body = [p for p in rows[0][0] if p['t'] in ('Para', 'Plain')][1:]
            for n_ in nums: stems[n_] = blocks_text(body)
            continue
    mq = None
    if b['t'] in ('Para', 'Plain'):
        m1 = QDOT_RE.match(t)
        m2 = QNUM_RE.match(t) if cur_sec else None
        if m1: mq = int(m1.group(1))
        elif m2 and int(m2.group(1)) == last_n + 1: mq = int(m2.group(1))
    if mq is not None and cur_sec:
        last_n = mq
        cur = {'n': mq, 'sec': cur_sec, 'q': [], 'qimgs': [], 'opts': [], 'lists': None, 'data': []}
        qs[mq] = cur
        if QNUM_RE.match(t):   # the first paragraph carries the number
            first = strip_label(b, re.compile(r'^\d+\.\s*'))
            if has_image(first): cur['qimgs'] += images_of(first)
            if plain(first).strip() or has_image(first): cur['q'].append(('p', strip_images(first)))
        continue
    if cur is None: continue
    if b['t'] in ('Para', 'Plain'):
        if has_image(b):
            cur['qimgs'] += images_of(b)
            b = strip_images(b)
            if not plain(b).strip(): continue
        tx = plain(b).strip()
        if not tx: continue
        if re.match(r'^The correct option is\s*:?\s*$', tx, re.I): continue
        if LBL_RE.match(tx + ' '): cur['opts'].append([strip_label(b, OPT_RE)]); continue
        cur['q'].append(('p', b))
    elif b['t'] == 'Table':
        rows = rows_of(b)
        flat_cells = [c for r in rows for c in r]
        first_txt = ctext(flat_cells[0]) if flat_cells else ''
        if re.match(r'^List-I\b', first_txt):
            cols = {0: [], 1: []}
            for r in rows:
                for ci, cb in enumerate(r[:2]):
                    tx = ' '.join(x for x in (re.sub(r'^\*\*\(([A-Za-z0-9]+)\)\*\*\s*', r'(\1) ', site(md([strip_images(p)])).strip()) for p in cb if p['t'] in ('Para', 'Plain')) if x)
                    if tx and not re.fullmatch(r'\*{0,2}List-I{1,2}\*{0,2}', tx): cols[ci].append(tx)
            cur['lists'] = cols; cur['q'].append(('lists', None))
        elif flat_cells and all(re.match(r'^\([A-E]\)\s', ctext(c) + ' ') for c in flat_cells if ctext(c)):
            for c in flat_cells:
                if not ctext(c): continue
                ps = [p for p in c if p['t'] in ('Para', 'Plain')]
                cur['opts'].append([strip_label(ps[0], OPT_RE)] + ps[1:])
        else:
            cur['q'].append(('block', array_block(rows)))   # a data table inside the question
    elif b['t'] in ('BulletList', 'OrderedList'):
        for u in flat([b]):
            for p in units_blocks(u[1]): cur['q'].append(('p', p))

print(f'parsed {len(qs)} questions', file=sys.stderr, flush=True)
if not qs: raise SystemExit('No question was read from the document. Nothing was written.')


def qtext_of(q, with_stem=True):
    parts = []
    for kind, v in q['q']:
        if kind == 'p': parts.append(blocks_text([v]))
        elif kind == 'block': parts.append(blocks_text([v]))
        elif kind == 'lists':
            L = v if False else q['lists']
            parts.append('List-I:\n' + '\n'.join(L[0]) + '\nList-II:\n' + '\n'.join(L[1]))
    t = '\n'.join(x for x in parts if x)
    if q['qimgs']: t += '\n{{figure}}'
    return clean_math(strip_notes(t))


# ---- the answer key
keyrows = {}
sol_at = next((k for k, b in enumerate(TOPS) if b['t'] in ('Para', 'Plain') and SOL_START.match(plain(b).strip())), len(TOPS))
for b in TOPS[:sol_at]:
    if b['t'] != 'Table': continue
    for r in rows_of(b):
        cells = [ctext(c) for c in r]
        m = re.fullmatch(r'Q\.?\s*(\d+)', cells[0]) if cells else None
        if m and len(cells) >= 3: keyrows[int(m.group(1))] = {'type_txt': ' '.join(cells[1:-1]), 'ans_txt': cells[-1]}
if not keyrows: raise SystemExit('answer key table not found')
TYPE = lambda s: 'MSQ' if 'One or More' in s else 'Matching' if 'Matching' in s else 'Numerical' if re.search(r'Numerical|Integer', s) else 'MCQ'


def answer_of(row):
    a = row['ans_txt']
    if re.search(r'\bbonus\b', a, re.I): return 'BONUS'
    rng = re.search(r'(-?[0-9.]+)\s*to\s*(-?[0-9.]+)', a)
    if rng: return rng.group(1) + ' to ' + rng.group(2)
    a = re.sub(r'\[.*?\]|\*', '', a).strip()
    if re.fullmatch(r'\(?[A-E]\)?(\s*,\s*\(?[A-E]\)?)*', a): return ','.join(re.findall(r'[A-E]', a))
    return a.replace('\u2212', '-').replace('\u2013', '-')


# ---- the solutions
sols, solimgs = {}, {}
SOLH = re.compile(r'^Q\.?\s*(\d+)\.?\s*(?:\([^)]*\))?\s*Sol\s*:')
n = None
for b in TOPS[sol_at:]:
    t = plain(b).strip() if b['t'] in ('Para', 'Plain') else ''
    mh = SOLH.match(t)
    if mh: n = int(mh.group(1)); sols[n] = []; solimgs[n] = []; continue
    if n is None: continue
    if b['t'] in ('Para', 'Plain'):
        if has_image(b):
            solimgs[n] += images_of(b); sols[n].append('{{solfig}}'); b = strip_images(b)
            if not plain(b).strip(): continue
        x = blocks_text([b])
        if x: sols[n].append(x)
    elif b['t'] == 'Table':
        sols[n].append(blocks_text([array_block(rows_of(b))]))
    elif b['t'] in ('BulletList', 'OrderedList'):
        k_ = 0
        for u in flat([b]):
            for p in units_blocks(u[1]):
                x = blocks_text([strip_images(p)]) if has_image(p) else blocks_text([p])
                if x: k_ += 1; sols[n].append(('\u2022 ' if b['t'] == 'BulletList' else f'{k_}. ') + x)


_clean_math0 = clean_math


def clean_math(t):
    t = re.sub(r'\\hat\{\}\s*([A-Za-z0-9])', r'{}^{\1}', t)   # Word's "^mC_6" (a superscript before the letter) comes out of pandoc as \hat{}m
    return _clean_math0(t)


def stack_images(paths, name):
    """a solution with several pictures: the site holds ONE picture per question (id#sol), so they are stacked top to bottom into one PNG"""
    from PIL import Image
    ims = [Image.open(x if os.path.isabs(x) else os.path.join(OUT, x)).convert('RGB') for x in paths]
    w = max(im.width for im in ims); h = sum(im.height for im in ims) + 12 * (len(ims) - 1)
    canvas = Image.new('RGB', (w, h), 'white'); y = 0
    for im in ims:
        canvas.paste(im, ((w - im.width) // 2, y)); y += im.height + 12
    out = os.path.join(OUT, 'media', name); canvas.save(out); return out


def solution(n):
    lines = []
    for ln in sols.get(n, []):
        if re.match(r'^\s*\**\s*(?:Correct Options?|Answer)\s*[:.]', ln, re.I): continue   # the answer is stored in its own field
        lines.append(re.sub(r'\s*\*{0,2}(?:Correct Options?|Answer)\s*:[^\n]*$', '', ln))
    return strip_notes(clean_math('\n'.join(x for x in lines if x.strip()))).strip()


# ---- match with the bank's records (by text)
def norm(s):
    s = re.sub(r'\\text\{([^{}]*)\}', r'\1', s)
    s = re.sub(r'\\(left|right|displaystyle|quad|,|;|!)', '', s)
    return re.sub(r'[^0-9a-zA-Z]+', '', s).lower()


old = {r['id']: r for r in json.load(open(OLD, encoding='utf-8'))}
newt = {n: norm(stems.get(n, '') + ' ' + qtext_of(q) + ' ' + ' '.join(opt_text(o) for o in q['opts'])) for n, q in qs.items()}
oldt = {i: norm(r['question'] + ' ' + ' '.join(r.get('options') or [])) for i, r in old.items()}
pairs = []
for n in qs:
    for i in old: pairs.append((SequenceMatcher(None, newt[n], oldt[i], autojunk=False).ratio(), n, i))
pairs.sort(reverse=True)
match, used = {}, set()
for sc, n, i in pairs:
    if n in match or i in used: continue
    match[n] = (i, sc); used.add(i)
missing_old = sorted(set(old) - used)

# ---- marking scheme per section
def num(s): return float(s) if '.' in s else int(s)


def rule_of(sec):
    s = sections[sec]; head = s['head']; note = s['note']
    if note:   # 2024: "Marking: +3 for ..., 0 if unanswered, -1 in all other cases."
        m = note.split('Marking:')[-1]; t = re.sub(r'\\\(|\\\)|\$', ' ', m)
        c = re.search(r'\+\s*(\d+(?:\.\d+)?)', t); w = re.search(r'(?:^|[\s(:;,])(?:-|\u2212|\u2013)\s*(\d+(?:\.\d+)?)', t)
        rule = {'c': num(c.group(1))} if c else {}
        rule['w'] = 0 if re.search(r'no negative marking', m, re.I) or not w else num(w.group(1))
        if re.search(r'partial', m, re.I): rule['p'] = True
        return rule
    mk = re.findall(r'([+\u2212\u2013-])\s*(\d+(?:\.\d+)?)', head.split('\u00b7', 1)[-1])   # 2025: "... \u00b7 +3 / \u22121 \u00b7 Max. Marks: 12"
    rule = {}
    for sg, v in mk:
        if sg == '+' and 'c' not in rule: rule['c'] = num(v)
        elif sg != '+' and 'w' not in rule: rule['w'] = num(v)
    rule.setdefault('w', 0)
    if re.search(r'Partial', head): rule['p'] = True
    return rule


def note_of(sec):
    s = sections[sec]
    if s['note']: return s['note']
    r = rule_of(sec); h = s['head']; c, w = r.get('c'), r.get('w', 0)
    neg = f'\u2212{w} in all other cases' if w else '0 in all other cases (no negative marking)'
    if r.get('p'): return f'Marking: +{c} if all the correct options are chosen; partial marks if only correct options are chosen but not all of them; 0 if unanswered; {neg}.'
    if re.search(r'Numerical', h): return f'Marking: +{c} for the correct numerical value; {neg}.' if w else f'Marking: +{c} for the correct numerical value; 0 in all other cases (no negative marking).'
    return f'Marking: +{c} if only the correct option is chosen; 0 if unanswered; {neg}.'


sec_rules = {k: rule_of(k) for k in sections}
report, recs, solout, figs = [], [], {}, {}
firsts = {}
for n_ in sorted(qs): firsts.setdefault(qs[n_]['sec'], n_)
for n in sorted(qs):
    q = qs[n]; i, sc = match[n]; o = old[i]; r = dict(o)
    if n not in keyrows: report.append(f'WARNING doc Q{n}: not in the answer key'); continue
    k = keyrows[n]; typ = TYPE(k['type_txt'] + ' ' + sections[q['sec']]['head']) if not re.search(r'Single|One or More|Matching|Numerical|Integer|MCQ', k['type_txt']) else TYPE(k['type_txt'])
    ans = answer_of(k)
    opts = [opt_text(x) for x in q['opts']] if typ in ('MCQ', 'MSQ', 'Matching') else []
    qtxt = qtext_of(q)
    if stems.get(n): qtxt = 'Para: ' + clean_math(strip_notes(stems[n])) + '\n' + qtxt
    r.update({'type': typ, 'question': qtxt, 'options': opts, 'answer': ans, 'qno': n, 'section': q['sec']})
    if firsts.get(q['sec']) == n: r['section_note'] = note_of(q['sec'])
    else: r.pop('section_note', None)
    r.pop('paper_note', None)
    recs.append(r)
    sl = solution(n)
    if len(solimgs.get(n) or []) > 1:   # one picture per solution: keep the first marker, drop the others
        k_ = sl.find('{{solfig}}'); sl = sl[:k_ + 10] + sl[k_ + 10:].replace('{{solfig}}', '')
        sl = re.sub(r'\n{2,}', '\n', sl)
    if sl: solout[o['id']] = sl
    qi = q['qimgs'] if len(q['qimgs']) < 2 else [stack_images(q['qimgs'], f'q{n}_stack.png')]
    if qi: figs[o['id']] = fig_of(qi[0] if os.path.isabs(qi[0]) else os.path.join(OUT, qi[0]))
    si = solimgs.get(n) or []
    if len(si) > 1: si = [stack_images(si, f's{n}_stack.png')]
    if si: figs[o['id'] + '#sol'] = fig_of(si[0] if os.path.isabs(si[0]) else os.path.join(OUT, si[0]))
    diffs = []
    for f in ('type', 'answer'):
        if o.get(f) != r[f]: diffs.append(f'{f}: {o.get(f)!r} -> {r[f]!r}')
    if norm(o['question']) != norm(r['question']): diffs.append('question text changed')
    if [norm(x) for x in o.get('options') or []] != [norm(x) for x in opts]: diffs.append('options changed')
    flag = ('  <<< LOW MATCH' if sc < 0.8 else '') + (f'  <<< {len(opts)} OPTIONS' if typ in ('MCQ', 'MSQ', 'Matching') and len(opts) != 4 else '') + ('  <<< NO SOLUTION' if not sl else '')
    report.append(f'doc Q{n} -> (was qno {o["qno"]}) {o["id"]} {typ} {ans} (match {sc:.2f})' + ('  | ' + '; '.join(diffs) if diffs else '  | same') + flag)
if missing_old: report.append('WARNING: in the bank but NOT matched by any document question: ' + ', '.join(str(old[i]['qno']) for i in missing_old))
extra = sorted(set(keyrows) - set(qs))
if extra: report.append(f'WARNING: answer key rows without a question: {extra}')
recs.sort(key=lambda r: int(r['qno']))

types_rules = {}
for n in sorted(qs):
    t = next((r['type'] for r in recs if r['qno'] == n), None)
    if t and t not in types_rules: types_rules[t] = sec_rules[qs[n]['sec']]
oldrecs = list(old.values())
scheme = {'paper_key': os.path.splitext(os.path.basename(OLD))[0], 'exam': oldrecs[0]['exam'], 'year': oldrecs[0].get('year'),
          'scheme': {'types': types_rules, 'sections': sec_rules}}
report.append('sections: ' + json.dumps({k: {'marks': v['marks'], 'rule': sec_rules[k]} for k, v in sections.items()}))
report.append('marking scheme: ' + json.dumps(scheme['scheme']))
json.dump(scheme, open(os.path.join(OUT, 'scheme.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(recs, open(os.path.join(OUT, 'records.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(solout, open(os.path.join(OUT, 'sol.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(figs, open(os.path.join(OUT, 'figs.json'), 'w', encoding='utf-8'), ensure_ascii=False)
open(os.path.join(OUT, 'report.txt'), 'w', encoding='utf-8').write('\n'.join(report) + '\n')
print('\n'.join(report))
