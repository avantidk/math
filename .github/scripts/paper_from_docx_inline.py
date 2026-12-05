#!/usr/bin/env python3
"""Like paper_from_docx.py, for the owner's NEWER paper documents where every question carries its own answer and solution
(there is no "VERIFIED ANSWER KEY" table and no "SECTION n (Maximum Marks: m)" heading). Layouts understood:
  * "1." / "Q1." + stem + options (a table, a quote, a list or plain "(A)" lines) + "Answer: (X)" / "Ans: (X)" + "Sol: ..."
  * "Question n [..]" + stem + a quote holding the options and "Sol: Correct Answer: Option (X)" + steps (IAT)
  * the questions first, then "Q1. Answer: (X)" + "Sol: ..." blocks (JEE Main)
The numbering in the document may be SHUFFLED (AIEEE files have an "Orig" column): every document question is matched to the
existing record by its TEXT (never by its number), so the bank keeps the paper's real order. Read report.txt: low matches are listed.

    python3 -I .github/scripts/paper_from_docx_inline.py <paper.docx> <existing papers/<slug>.json> <ABSOLUTE out folder>

Output (same as paper_from_docx.py): records.json, sol.json, figs.json, scheme.json, report.txt. The marking scheme is read from the
document when it states one ("+4 ... -1", "+1 ... No negative marking"); otherwise scheme.json has "scheme": null and the report says so."""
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
            parts.append('\\[' + mbody(c[0]['c'][1]) + '\\]'); continue
        if len(c) == 1 and c[0]['t'] == 'Math':   # an equation typed alone on its line
            parts.append('\\[' + mbody(c[0]['c'][1]) + '\\]'); continue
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



QUOTED = set()   # id() of the paragraphs that sit inside a block quote (the indented solution steps of some files)


def flat(blocks, out=None, quoted=False):
    """top-level blocks -> a flat list of units: ('p', para) | ('cell', [units]) | ('li', [units]) | ('t', table)"""
    out = [] if out is None else out
    for b in blocks:
        t = b['t']
        if t in ('Para', 'Plain', 'Header'):
            out.append(('p', b))
            if quoted: QUOTED.add(id(b))
        elif t in ('BlockQuote',): flat(b['c'], out, True)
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


QS_RE = re.compile(r'^(?:Q\.?\s*)?(\d+)\.(?:\s+\S|\s*$)')   # also a number alone on its line ("6." then a display formula)
QS2_RE = re.compile(r'^Question\s+(\d+)\b')
SOLHDR_RE = re.compile(r'^Q(\d+)\.\s*Answer:\s*(.+)$')
SOLHDR2_RE = re.compile(r'^(\d+)\.\s*\(([A-E])\)\s*Sol\s*:', re.S)   # "1. (D) Sol: ...": the answer and the solution of question 1, in a section after the questions
ANS_RE = re.compile(r'^(?:Correct\s+)?(?:Answer|Ans)\s*[:.]\s*(.*)$', re.I | re.S)
SOLSTART_RE = re.compile(r'^Sol\s*[:.]', re.I)
SOLHDR3_RE = re.compile(r'^Q\.?\s*(\d+)\s*\[\s*Answer\s*:\s*([^\]]+)\]', re.I)   # "Q.2 [Answer: (D)]" + "Sol: ..." lines, in a section after the questions (JEE Main 2026)
SOLHDR4_RE = re.compile(r'^(\d+)\.\s*(?:Answer\s*[:.]\s*(\(?[A-E]\)?|-?\d+(?:\.\d+)?)\s*[.,|]?\s*)?Sol\s*[:.]', re.I)   # "1. Answer: (D) Sol: ..." / "1. Sol: ..." in a section after the answer key
KEYQ_RE = re.compile(r'^Q\.?\s*No', re.I)


def parse_answer(s):
    s = s.strip()
    s = re.sub(r'\*', '', s)
    if re.search(r'Grace Mark', s, re.I) and not re.search(r'Mathematical Answer', s, re.I): return 'BONUS', False   # KEA: every candidate gets the mark
    if re.search(r'\bDrop(?:ped)?\b|\bBonus\b', s, re.I) and not re.search(r'Grace Mark', s, re.I): return 'BONUS', False   # NTA dropped the question ("Drop (+4 Bonus) [Intended: (A)]"): full marks to everyone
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



units0 = flat(BLOCKS)
DIR_RE = re.compile(r'^Directions? for Questions?\s+(.+?)\s*(?:\(|:|$)', re.I)


def split_lines(u):
    """a paragraph that starts with "Ans: (C)" or "Directions for Questions 1 and 2:" and goes on after a line break: two paragraphs"""
    t = plain(u).strip()
    if not (re.match(r'^(?:Answer|Ans)\s*[:.]', t, re.I) or DIR_RE.match(t)): return [u]
    c = u['c']; k = next((i for i, x in enumerate(c) if x['t'] == 'LineBreak'), None)
    if k is None and re.match(r'^(?:Answer|Ans)\s*[:.]', t, re.I):   # "Ans: (B) Sol: ..." in one paragraph: the solution starts at the bold "Sol:"
        k = next((i for i, x in enumerate(c) if i > 0 and ((x['t'] == 'Strong' and re.match(r'^Sol\s*[:.]', plain(x['c']).strip(), re.I)) or (x['t'] == 'Str' and re.match(r'^Sol\s*:?$', x['c'])))), None)
        if k is not None: return [{'t': u['t'], 'c': c[:k]}, {'t': u['t'], 'c': c[k:]}]
        if c and c[0]['t'] == 'Strong' and re.search(r'\bSol\s*:\s*$', plain(c[0]['c']).strip()):   # one bold run "Ans: (A, D) Sol:" and then the plain text of the solution
            at = re.sub(r'\s*\bSol\s*:\s*$', '', plain(c[0]['c']).strip())
            return [{'t': u['t'], 'c': [{'t': 'Strong', 'c': [{'t': 'Str', 'c': at}]}]}, {'t': u['t'], 'c': [{'t': 'Strong', 'c': [{'t': 'Str', 'c': 'Sol:'}]}] + c[1:]}]
    if k is None: return [u]
    rest = c[k + 1:]
    while rest and rest[0]['t'] in ('Space', 'SoftBreak', 'LineBreak'): rest = rest[1:]
    return [{'t': u['t'], 'c': c[:k]}] + ([{'t': u['t'], 'c': rest}] if rest else [])


def _box_unwrap(units0):
    out, k = [], 0
    while k < len(units0):
        kind, u = units0[k]
        if kind == 'table' and len(u) == 1 and len(u[0]) == 1 and k + 1 < len(units0) and units0[k + 1][0] == 'cell':
            inner = units0[k + 1][1]
            first = next((plain(x).strip() for kk, x in inner if kk == 'p' and plain(x).strip()), '')
            if re.match(r'^(?:Answer|Ans|Sol)\s*[:.]', first, re.I):   # a box with the answer and the solution: read it as plain paragraphs
                out += inner; k += 2; continue
        out.append((kind, u)); k += 1
    return out


units = []
for kind, u in _box_unwrap(units0):
    if kind == 'p': units += [('p', x) for x in split_lines(u)]
    else: units.append((kind, u))

# the "Verified Answer Key" table: Q. No. | (Orig. No.) | (Section | Type) | Answer, often in 2 or 3 groups side by side. The FILE's numbers.
KEY = {}
for kind, u in units:
    if kind != 'table' or not u: continue
    rows = [[' '.join(plain(b) for b in c).strip() for c in r] for r in u]
    hi = next((i for i, r in enumerate(rows[:2]) if r and KEYQ_RE.match(r[0]) and any(re.search(r'Answer', c, re.I) for c in r)), None)
    if hi is None: continue
    head = rows[hi]; starts = [i for i, c in enumerate(head) if KEYQ_RE.match(c)]
    g = starts[1] - starts[0] if len(starts) > 1 else len(head)
    ac = next(i for i, c in enumerate(head[:g]) if re.search(r'Answer', c, re.I))
    for r in rows[hi + 1:]:
        for s0 in range(0, len(r) - g + 1, g):
            qn = re.match(r'^Q?\.?\s*(\d+)', r[s0].strip())
            if not qn: continue
            a = re.sub(r'\(\s*Sec(?:tion)?\.?\s*[A-Z]\s*\)', '', r[s0 + ac]).strip()
            if a and a not in ('\u2014', '-'): KEY[int(qn.group(1))] = a


def dir_numbers(spec):
    m = re.match(r'^(\d+)\s*(?:to|-|\u2013)\s*(\d+)', spec)
    if m: return list(range(int(m.group(1)), int(m.group(2)) + 1))
    return [int(x) for x in re.findall(r'\d+', spec)]


stems, stem_cur = {}, None   # question number -> shared stem text ("Directions for Questions n and m")
_first = next((int((QS_RE.match(plain(u).strip()) or QS2_RE.match(plain(u).strip())).group(1)) for k, u in units if k == 'p' and (QS_RE.match(plain(u).strip()) or QS2_RE.match(plain(u).strip())) and not DIR_RE.match(plain(u).strip())), 1)
expected, cur, mode, cur_sol = _first, None, 'pre', None
_fq = next((u for k, u in units if k == 'p' and (QS_RE.match(plain(u).strip()) or QS2_RE.match(plain(u).strip())) and not DIR_RE.match(plain(u).strip())), None)
TOP_Q = _fq is not None and id(_fq) not in QUOTED   # the questions are top-level paragraphs: a numbered line inside a quote is a solution step
skip_cells = 0
SEC_RE = re.compile(r'^\**\s*SECTION\s+[A-D1-4]\b', re.I)
END_RE = re.compile(r'^(?:Verified(?: Final)? Answer Key|Answer Key|Step-by-Step Solutions|Detailed Step-by-Step|STEP-BY-STEP|FINAL ANSWER KEY)', re.I)
skip_box = 0
for kind, u in units:
    txt = plain(u).strip() if kind == 'p' else ''
    if kind == 'table' and u:   # a heading box ("Verified Answer Key ...", "Step-by-Step Solutions ...") or the key table itself: the questions are over
        t0 = ' '.join(plain(b) for b in u[0][0]).strip() if u[0] else ''
        if END_RE.match(t0) or (KEYQ_RE.match(t0) and any(re.search(r'Answer', ' '.join(plain(b) for b in c), re.I) for c in u[0])):
            mode = 'skip'; skip_box = sum(len(r) for r in u); continue
    if kind == 'cell' and skip_box > 0: skip_box -= 1; continue
    # a section heading ("Section B — Numerical Value Questions (+4 / -1)", alone or in a box) ends the question before it: never part of its last option
    if kind == 'p' and SEC_RE.match(txt) and len(txt) < 260 and mode in ('q', 'opts', 'sol', 'between', 'pre'):
        if mode != 'pre': mode = 'between'
        continue
    if kind == 'table' and u and len(u) == 1 and len(u[0]) == 1:
        t0 = ' '.join(plain(b) for b in u[0][0]).strip()
        if SEC_RE.match(t0) or re.match(r'^Marking Scheme', t0, re.I):
            if mode != 'pre' and mode != 'sol-section' and mode != 'skip': mode = 'between'
            skip_box = 1; continue
    if kind == 'p' and DIR_RE.match(txt):
        stem_cur = {'nums': dir_numbers(DIR_RE.match(txt).group(1)), 'blocks': []}; mode = 'stem'; continue
    if mode == 'stem':
        if kind == 'p' and (QS_RE.match(txt) or QS2_RE.match(txt)) and int((QS_RE.match(txt) or QS2_RE.match(txt)).group(1)) == expected:
            sx = blocks_text(stem_cur['blocks'])
            for nn in stem_cur['nums']: stems[nn] = sx
            mode = 'q-pending'
        else:
            if kind == 'p':
                if has_image(u): stem_cur['blocks'].append(strip_images(u))
                else: stem_cur['blocks'].append(u)
            continue
    if kind == 'p':
        mh = SOLHDR_RE.match(txt)
        m2 = SOLHDR2_RE.match(txt)
        if m2 and int(m2.group(1)) in qs and qs[int(m2.group(1))].get('ans') is None and qs[int(m2.group(1))].get('sol') == []:
            cur_sol = int(m2.group(1)); mode = 'sol-section'; qs[cur_sol]['ans'], qs[cur_sol]['dual'] = m2.group(2), False; sols[cur_sol] = []; solimgs[cur_sol] = []
            rest = strip_label(u, re.compile(r'^\d+\.\s*\([A-E]\)\s*Sol\s*:\s*', re.I))
            if has_image(rest): solimgs[cur_sol] += images_of(rest); sols[cur_sol].append('{{solfig}}'); rest = strip_images(rest)
            t0 = blocks_text([rest]) if plain(rest).strip() else ''
            if t0: sols[cur_sol].append(t0)
            continue
        m3 = SOLHDR3_RE.match(txt)
        if m3 and int(m3.group(1)) in qs and int(m3.group(1)) not in sols and not qs[int(m3.group(1))]['sol']:
            cur_sol = int(m3.group(1)); mode = 'sol-section'
            qs[cur_sol]['ans'], qs[cur_sol]['dual'] = parse_answer(m3.group(2)); sols[cur_sol] = []; solimgs[cur_sol] = []; continue
        m4 = SOLHDR4_RE.match(txt)
        if m4 and int(m4.group(1)) in qs and int(m4.group(1)) not in sols and not qs[int(m4.group(1))]['sol'] and (mode in ('skip', 'sol-section') or int(m4.group(1)) < expected - 1):
            cur_sol = int(m4.group(1)); mode = 'sol-section'; sols[cur_sol] = []; solimgs[cur_sol] = []
            if m4.group(2): qs[cur_sol]['ans'], qs[cur_sol]['dual'] = parse_answer(m4.group(2))
            rest = strip_label(u, re.compile(r'^\d+\.\s*(?:Answer\s*[:.]\s*(?:\(?[A-E]\)?|-?\d+(?:\.\d+)?)\s*[.,|]?\s*)?Sol\s*[:.]\s*', re.I))
            if has_image(rest): solimgs[cur_sol] += images_of(rest); sols[cur_sol].append('{{solfig}}'); rest = strip_images(rest)
            t0 = blocks_text([rest]) if plain(rest).strip() else ''
            if t0: sols[cur_sol].append(t0)
            continue
        if mh and int(mh.group(1)) in qs and qs[int(mh.group(1))].get('ans') is None:
            cur_sol = int(mh.group(1)); mode = 'sol-section'
            qs[cur_sol]['ans'], qs[cur_sol]['dual'] = parse_answer(mh.group(2)); sols[cur_sol] = []; solimgs[cur_sol] = []; continue
        ms = QS_RE.match(txt) or QS2_RE.match(txt)
        if ms and TOP_Q and mode == 'sol' and id(u) in QUOTED: ms = None   # a numbered step of a solution ("2. 4 - x^2 != 0"), not the next question
        if ms and int(ms.group(1)) == expected and mode != 'sol-section' and (kind == 'p') and not ANS_RE.match(txt):
            n = expected; expected += 1
            first = u if QS2_RE.match(txt) else strip_label(u, re.compile(r'^(?:Q\.?\s*)?\d+\.\s*'))
            first, qnote = (first, '') if QS2_RE.match(txt) else take_note(first)
            first = strip_label(first, re.compile(r'^\[Official Q\.?\s*\d+\]\s*')) if not QS2_RE.match(txt) else first
            kea = re.search(r'\[KEA:\s*([^\]]*)\]', txt[:240]) if not QS2_RE.match(txt) else None   # read from the whole first line: the tag may sit inside the bold question label
            if kea: first = strip_label(first, re.compile(r'^\[KEA:[^\]]*\]\s*'))   # the tag with the official paper number is not part of the question
            cur = {'n': n, 'kea': kea.group(1) if kea else '', 'qnote': qnote, 'cells': [], 'q': [] if QS2_RE.match(txt) else [first], 'opts': [], 'qimgs': [], 'ans': None, 'dual': False, 'sol': [], 'solimgs': [], 'meta': txt if QS2_RE.match(txt) else ''}
            qs[n] = cur; mode = 'q'; continue
    if cur is None: continue
    if kind == 'p' and re.match(r'^(Answer Key|Detailed Step-by-Step|STEP-BY-STEP|VERIFIED(?: FINAL)? ANSWER|FINAL ANSWER KEY|Cross-?checked against)', txt, re.I): mode = 'skip'; continue
    if mode == 'skip': continue
    if mode == 'sol-section':
        if kind == 'p':
            if SOLSTART_RE.match(txt): u = strip_label(u, re.compile(r'^Sol\s*[:.]\s*', re.I)); txt = plain(u).strip()
            if has_image(u): solimgs[cur_sol] += images_of(u); sols[cur_sol].append('{{solfig}}'); u = strip_images(u)
            sols[cur_sol] += [x for x in [blocks_text([u])] if x]
        continue
    # ---- inside a question
    if kind == 'p':
        am = ANS_RE.match(txt)
        if am and mode in ('q', 'opts'):
            cur['ans'], cur['dual'] = parse_answer(am.group(1)); mode = 'sol'; continue
        if SOLSTART_RE.match(txt) and mode in ('q', 'opts', 'sol'):
            rest = strip_label(u, re.compile(r'^Sol\s*[:.]\s*', re.I)); rt = plain(rest).strip()
            mode = 'sol'
            ca = re.match(r'^Sol\s*[:.]\s*[\u2014\u2013-]?\s*Correct Answer\s*[:.]\s*(.*)$', txt, re.I | re.S) or re.match(r'^Correct Answer\s*[:.]\s*(.*)$', rt, re.I)
            cb = re.match(r'^Sol\s*[:.]\s*\(([A-E])\)', txt)   # "Sol: (D) ...": the answer is in the bold label
            if cb and cur['ans'] is None: cur['ans'] = cb.group(1)
            if ca: cur['ans'], cur['dual'] = parse_answer(ca.group(1)); continue
            if rt or has_image(rest): u = rest; txt = rt
            else: continue
        if mode == 'q' or mode == 'opts':
            om = OPT_RE.match(txt)
            if om and (mode == 'opts' or True) and (len(cur['opts']) == ord(om.group(1)) - 65):
                cur['opts'].append([strip_label(u, OPT_RE)]); mode = 'opts'; continue
            if mode == 'opts' and cur['opts']:   # continuation of the last option (or the end of the options)
                cur['opts'][-1].append(u); continue
            if has_image(u): cur['qimgs'] += images_of(u); u = strip_images(u)
            if plain(u).strip(): cur['q'].append(u)
            continue
        if mode == 'sol':
            if has_image(u): cur['solimgs'] += images_of(u); cur['sol'].append('{{solfig}}'); u = strip_images(u)
            t2 = blocks_text([u]) if plain(u).strip() else ''
            if t2: cur['sol'].append(t2)
            continue
    elif kind == 'table':   # a data table of the question (not List-I / List-II, not the options): a LaTeX array in the question text
        txt0 = ' '.join(plain(b) for c in u[0] for b in c) if u else ''
        is_opts = any(OPT_RE.match(plain(b).strip()) for r in u for c in r for b in c[:1])
        if mode in ('q', 'opts') and not is_opts and not re.search(r'List-I', txt0): cur['q'].append(array_block(u)); skip_cells = sum(len(r) for r in u)
        continue
    elif kind == 'cell':
        if skip_cells > 0: skip_cells -= 1; continue
        ub = units_blocks(u); t0 = plain(ub[0]).strip() if ub else ''
        om = OPT_RE.match(t0)
        if om and mode in ('q', 'opts') and len(cur['opts']) == ord(om.group(1)) - 65:
            cur['opts'].append([strip_label(ub[0], OPT_RE)] + ub[1:]); mode = 'opts'
        elif mode == 'q' and not om and ub:
            cur['cells'].append(ub)
        continue
    elif kind == 'li':
        ub = units_blocks(u)
        if mode == 'sol':   # a bulleted step of the solution: kept as a line starting with a bullet
            for b_ in ub:
                if b_['t'] in ('Para', 'Plain') and plain(b_).strip():
                    t_ = blocks_text([strip_images(b_)]) if has_image(b_) else blocks_text([b_])
                    if t_: cur['sol'].append('\u2022 ' + t_)
            continue
        if mode in ('q', 'opts') and len(cur['opts']) < 5:
            cur['opts'].append([x for x in ub]); mode = 'opts'
        continue

print(f'parsed {len(qs)} questions', file=sys.stderr, flush=True)
if not qs: raise SystemExit('No question was read from the document. Nothing was written.')

# ---- normalise text for matching
def norm(s):
    s = re.sub(r'\\text\{([^{}]*)\}', r'\1', s)
    s = re.sub(r'\\(left|right|displaystyle|quad|,|;|!)', '', s)
    return re.sub(r'[^0-9a-zA-Z]+', '', s).lower()


def qtext_of(q):
    t = blocks_text(q['q'])
    if q['cells']:   # a List-I / List-II table: the bank's matching format
        L = {0: [], 1: []}
        for k, cb in enumerate(q['cells']):
            tx = ' '.join(x for x in (site(md([strip_images(p)])).strip() for p in cb if p['t'] in ('Para', 'Plain')) if x)
            if re.fullmatch(r'\*{0,2}List-I{1,2}\*{0,2}', tx): continue
            L[len(L[0]) > len(L[1])].append(tx) if False else None
        cols = {0: [], 1: []}
        rows = [q['cells'][k:k + 2] for k in range(0, len(q['cells']), 2)]
        for r in rows:
            for ci, cb in enumerate(r):
                tx = ' '.join(x for x in (site(md([strip_images(p)])).strip() for p in cb if p['t'] in ('Para', 'Plain')) if x)
                if re.fullmatch(r'\*{0,2}List-I{1,2}\*{0,2}', tx): continue
                cols[ci].append(tx)
        t = t.rstrip(':').rstrip() + '\nList-I:\n' + '\n'.join(cols[0]) + '\nList-II:\n' + '\n'.join(cols[1])
    if q['qimgs']: t += '\n{{figure}}'
    return clean_math(strip_notes(t))


old = {r['id']: r for r in json.load(open(OLD, encoding='utf-8'))}
newt = {n: norm(qtext_of(q) + ' ' + ' '.join(opt_text(o) for o in q['opts'])) for n, q in qs.items()}
oldt = {i: norm(r['question'] + ' ' + ' '.join(r.get('options') or [])) for i, r in old.items()}
def grams(t, k=4): return {t[i:i + k] for i in range(max(1, len(t) - k + 1))}
oldg = {i: grams(t) for i, t in oldt.items()}
pairs = []
for n in qs:   # a quick n-gram overlap picks the best few candidates; only those are compared precisely (120 x 120 full comparisons are too slow)
    g = grams(newt[n]); cand = sorted(old, key=lambda i: -len(g & oldg[i]) / (len(g | oldg[i]) or 1))[:4]
    if any(str(qs[n]['n']) == str(old[i]['qno']) for i in old) and not any(str(qs[n]['n']) == str(old[i]['qno']) for i in cand):
        cand += [i for i in old if str(qs[n]['n']) == str(old[i]['qno'])][:1]
    for i in cand: pairs.append((SequenceMatcher(None, newt[n], oldt[i], autojunk=False).ratio() + (0.02 if str(qs[n]['n']) == str(old[i]['qno']) else 0), n, i))
pairs.sort(reverse=True)
match, used = {}, set()
for sc, n, i in pairs:
    if n in match or i in used: continue
    match[n] = (i, sc); used.add(i)
for n in qs:
    if n not in match:
        free = [i for i in old if i not in used]
        if not free: raise SystemExit(f'document Q{n}: no free record left to match')
        i = max(free, key=lambda i: SequenceMatcher(None, newt[n], oldt[i], autojunk=False).ratio())
        match[n] = (i, SequenceMatcher(None, newt[n], oldt[i], autojunk=False).ratio()); used.add(i)

if os.environ.get('MATCH_BY') == 'number':   # the file and the bank use the same numbers (NDA, KCET...): match by number; the text similarity is only reported as a check
    byq = {str(r['qno']): i for i, r in old.items()}; match, used = {}, set()
    for n in qs:
        i = byq.get(str(n))
        if i: match[n] = (i, SequenceMatcher(None, newt[n], oldt[i], autojunk=False).ratio()); used.add(i)
    if len(match) != len(qs): raise SystemExit('MATCH_BY=number: some document numbers have no record with that number')
print(f'matched {len(match)} questions', file=sys.stderr, flush=True)
report = []
recs, solout, figs = [], {}, {}
TYPEOF = lambda q, o: 'Numerical' if not q['opts'] and re.fullmatch(r'-?\d+(\.\d+)?( to -?\d+(\.\d+)?)?', str(q['ans'] or '')) else ('MSQ' if ',' in str(q['ans'] or '') and q['opts'] else 'MCQ')
for n in sorted(qs):
    q = qs[n]; i, sc = match[n]; o = old[i]; r = dict(o)
    solraw = '\n'.join(sols.get(n, q['sol']))
    mco = re.search(r'(?mi)^[ \t]*Correct Option\s*[:.]\s*\**\(?([A-E])\)?\**[ \t]*$', solraw)
    if mco and q['ans'] is None: q['ans'] = mco.group(1)
    if q['ans'] is None:   # "... Correct Option: (A)." / "Hence, the correct option is (C)." / "Answer: 18." at the end of a solution
        mm = re.findall(r'(?i)correct option(?:\s+is)?\s*[:.]?\s*\**\(([A-E])\)', solraw) or re.findall(r'(?i)\banswer\s*[:.]\s*\**\(?([A-E])\)(?![a-z])', solraw)
        mn = re.findall(r'(?i)\b(?:answer|correct answer)\s*(?:is)?\s*[:.=]?\s*\**(-?\d+(?:\.\d+)?)\**\s*\.?\s*$', solraw.strip())
        if mm: q['ans'] = mm[-1]
        elif mn and not q['opts']: q['ans'] = mn[-1]
    if n in KEY:   # the document's own verified answer key
        ka, kd = parse_answer(KEY[n])
        if q['ans'] is None: q['ans'], q['dual'] = ka, kd
        elif re.sub(r'\\text\{([^{}]*)\}|\s|\|.*$', r'\1', str(ka), flags=re.S) != re.sub(r'\\text\{([^{}]*)\}|\s|\|.*$', r'\1', str(q['ans']), flags=re.S): report.append(f'KEY DIFFERS doc Q{n}: in the text {q["ans"]!r}, answer key table {ka!r} (the key table is used)'); q['ans'], q['dual'] = ka, kd
    if q['ans'] is not None:   # leftovers of a table or of formula styling around the answer: "5 |", "\\text{8}"
        q['ans'] = re.sub(r'\\text\{([^{}]*)\}', r'\1', str(q['ans'])); q['ans'] = re.sub(r'\s*\|.*$', '', q['ans'], flags=re.S).strip()
        if re.search(r'Dropped|Bonus', q['ans'], re.I): q['ans'], q['dual'] = 'BONUS', False   # dropped by NTA: full marks to everyone
    typ = 'Matching' if q['cells'] and q['opts'] else (o.get('type') or 'MCQ') if q['ans'] == 'BONUS' else TYPEOF(q, o)
    if q['dual'] and typ == 'MSQ': typ = 'MCQ'
    opts = [opt_text(x) for x in q['opts']] if typ != 'Numerical' else []
    ans = q['ans']
    if q['dual'] and ans:   # two answers in the document: keep the bank's own both-correct form (MSQ "B,C") if it has one, else the first listed
        ans = ans.split(',')[0]   # owner's order: the first option listed is the answer
    if ans is None: report.append(f'WARNING doc Q{n}: no answer found')
    q['ans_used'] = ans
    qtxt = qtext_of(q)
    if n in stems and stems[n]: qtxt = 'Para: ' + clean_math(strip_notes(stems[n])) + '\n' + qtxt
    r.update({'type': typ, 'question': qtxt, 'options': opts, 'answer': ans, 'qno': n})
    if q.get('kea') and re.search(r'Excluded|Out of Syllabus', q['kea'], re.I): r['oos'] = True   # KEA excluded it as out of the syllabus   # the question number is the document's (owner's order)
    r.pop('section_note', None)
    recs.append(r)
    sol = strip_notes(clean_math(re.sub(r'(?mi)^[ \t]*Correct Option\s*[:.][^\n]*(?:\n|$)', '', re.sub(r'(?mi)[ \t]*\**Correct Option\s*[:.]\s*\**\(?[A-E]\)?\**\.?[ \t]*$', '', '\n'.join(sols.get(n, q['sol'])))))).strip()
    if sol: solout[o['id']] = sol
    si = solimgs.get(n) or q['solimgs']
    if q['qimgs']: figs[o['id']] = fig_of(q['qimgs'][0])
    if si: figs[o['id'] + '#sol'] = fig_of(si[0])
    diffs = []
    for f in ('type', 'answer'):
        if o.get(f) != r[f]: diffs.append(f'{f}: {o.get(f)!r} -> {r[f]!r}')
    if norm(o['question']) != norm(r['question']): diffs.append('question text changed')
    if len(o.get('options') or []) != len(opts) or [norm(x) for x in o.get('options') or []] != [norm(x) for x in opts]: diffs.append('options changed')
    flag = ('  <<< LOW MATCH' if sc < 0.8 else '') + ('  <<< TWO ANSWERS in the document (first stored)' if q['dual'] else '') + ('  <<< NO ANSWER' if ans is None else '')
    if typ != 'Numerical' and len(opts) not in (4, 5): flag += f'  <<< {len(opts)} OPTIONS'
    report.append(f'doc Q{n} -> (was qno {o["qno"]}) {o["id"]} {typ} {ans} (match {sc:.2f})' + ('  | ' + '; '.join(diffs) if diffs else '  | same') + flag)
missing = sorted(set(old) - used)
if missing: report.append('WARNING: in the bank but NOT matched by any document question: ' + ', '.join(str(old[i]['qno']) for i in missing))
recs.sort(key=lambda r: int(r['qno']))
if len({r['qno'] for r in recs}) != len(recs): report.append('WARNING: two questions got the same number')

# ---- marking scheme stated in the document
alltext = ' '.join(plain(b) for b in BLOCKS if b['t'] in ('Para', 'Plain', 'Header')) + ' ' + ' '.join(plain(x[1]) for x in units if x[0] == 'p')
ms = re.search(r'(Marking Scheme[^\n]*?Maximum Marks:\s*\d+|Marking Scheme:[^\n]{0,200})', ' '.join(plain(x[1]) + '\n' for x in units if x[0] == 'p'))
note = ''
for b in BLOCKS:
    t = re.sub(r'\s+', ' ', md([b]).replace('\\', ' ')) if b['t'] in ('Table', 'Para', 'Plain', 'Header') else ''
    t = re.sub(r'[|*+\-]{3,}', ' ', t); t = re.sub(r'[|]', ' ', t)
    m = re.search(r'(Marking Scheme:?.{0,260}?(?:Maximum Marks:\s*\d+|Duration:[^|]{0,20}|$))', t)
    if m: note = re.sub(r'\s+', ' ', m.group(1).replace('*', '')).strip(); break
    if re.search(r'\(\+\d+,\s*-\d+\)', t) and not note: note = re.sub(r'\s+', ' ', re.search(r'\(\+\d+,\s*-\d+\)', t).group(0))
corr = re.search(r'\+\s*(\d+(?:\.\d+)?)', note); wr = re.search(r'(?:[-\u2212\u2013])\s*(\d+(?:\.\d+)?)', note)
rule = None
if corr:
    rule = {'c': float(corr.group(1)) if '.' in corr.group(1) else int(corr.group(1)), 'w': 0}
    if wr and not re.search(r'no negative', note, re.I): rule['w'] = float(wr.group(1)) if '.' in wr.group(1) else int(wr.group(1))
oldrecs = list(old.values())
scheme = {'paper_key': os.path.splitext(os.path.basename(OLD))[0], 'exam': oldrecs[0]['exam'], 'year': oldrecs[0].get('year'),
          'scheme': ({'types': {'MCQ': rule, **({'Numerical': rule} if any(r['type'] == 'Numerical' for r in recs) else {})}} if rule else None)}
report.append('marking note in the document: ' + (note[:240] or '(none)'))
report.append('marking scheme: ' + json.dumps(scheme['scheme']))
if note.startswith('Marking Scheme') and recs: recs[0]['paper_note'] = note[:400]
elif recs: recs[0].pop('paper_note', None)
for r in recs[1:]: r.pop('paper_note', None)
json.dump(scheme, open(os.path.join(OUT, 'scheme.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(recs, open(os.path.join(OUT, 'records.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(solout, open(os.path.join(OUT, 'sol.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(figs, open(os.path.join(OUT, 'figs.json'), 'w', encoding='utf-8'), ensure_ascii=False)
open(os.path.join(OUT, 'report.txt'), 'w', encoding='utf-8').write('\n'.join(report) + '\n')
print('\n'.join(report))
