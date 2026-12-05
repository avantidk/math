#!/usr/bin/env python3
"""Build the records of a NEW paper (there is nothing in the bank to update) from the owner's .docx, for the files whose every question starts
with a header line: "Qn. [Subjective | Multi-Select | Chapter | 2M]" (CBSE multi-select edition) or "Qn. [Section A | Mandatory | Chapter | Easy]"
(CUET UG). Also: "Qn (A)." for the two halves of an OR question.

    python3 -I .github/scripts/paper_new_from_docx.py <paper.docx> <meta.json> <ABSOLUTE out folder>

meta.json: { "kind": "cbse" | "cuet", "exam", "year", "session", "paper", "id_prefix", "sort_prefix", "class", "chapter_map": {label: chapter code},
             "chapters": path to chapters.json, "topics": path to topics.json }
Output (same as the other converters): records.json (chapter/topic left as the chapter code + "topic_code": null for the topic step), sol.json,
figs.json, scheme.json, report.txt. Questions, options, answers (a multi-select answer is "A,B,D"), solutions, figures, difficulty, numbers
and sections all come from the document; "(Note: ...)" remarks are dropped."""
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


OPT_RE = re.compile(r'^\(?([A-E])\)\s*')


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
ANS_RE = re.compile(r'^(?:Answer|Ans)\s*[:.]\s*(.*)$', re.I)
SOLSTART_RE = re.compile(r'^Sol\s*[:.]', re.I)


def parse_answer(s):
    s = s.strip()
    s = re.sub(r'\*', '', s)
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



META = json.load(open(OLD, encoding='utf-8'))
KIND = META['kind']
HDR_CBSE = re.compile(r'^Q(\d+)(?:\s*\(([AB])\))?\.\s*\[([^\]]*)\]\s*$')
HDR_CUET = re.compile(r'^Q(\d+)\.\s*\[Section (\w+)\s*\|\s*(\w+)\s*\|\s*(.+?)\s*\|\s*(Easy|Medium|Hard)\s*\]\s*$')
NUMOPT = re.compile(r'^\(?([A-E1-5])\)\s*')
LET = {'1': 'A', '2': 'B', '3': 'C', '4': 'D', '5': 'E'}
SEL_RE = re.compile(r'^Select all correct', re.I)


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


def labelled(letter, blocks):
    """a lettered line "(A) text" as paragraphs of the stem"""
    out = []
    for k, b in enumerate(blocks):
        if k == 0 and b['t'] in ('Para', 'Plain'): out.append({'t': 'Para', 'c': [{'t': 'Str', 'c': '(' + letter + ')'}, {'t': 'Space'}] + b['c']})
        else: out.append(b)
    return out


def restart_options(cur, label):
    """statements (A) to (D) came first and the real choices are (1) to (4): the lettered lines go back into the stem and the numbered ones become the options A to D"""
    if label == '1' and cur.get('letter') and len(cur['opts']) >= 2:
        for k, ob in enumerate(cur['opts']): cur['stem'] += labelled(str(k + 1), ob)   # owner's order: the statements are numbered (1) to (4)
        cur['opts'] = []; cur['letter'] = False; cur['relabel'] = True


def relabel_text(t):
    """(A) -> (1), (B) -> (2) ... in plain text (never inside a formula): the choices and the solution refer to the numbered statements"""
    parts = re.split(r'(\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])', t)
    return ''.join(p if i % 2 else re.sub(r'\(([A-D])\)', lambda m: '(' + str(ord(m.group(1)) - 64) + ')', p) for i, p in enumerate(parts))

qs, order = {}, []
skip_cells = 0
list_cells = 0
cur, mode = None, 'pre'
units0 = flat(BLOCKS)


def split_at_breaks(u):
    """an option line that goes on after a line break ("(D) text", line break, "Choose the correct answer...", line break, "(1) ...") is several lines"""
    t = plain(u).strip()
    if not (NUMOPT.match(t) or t.startswith('Choose the correct')) or not any(x['t'] == 'LineBreak' for x in u['c']): return [u]
    parts, curp = [], []
    for x in u['c']:
        if x['t'] == 'LineBreak':
            if curp: parts.append(curp)
            curp = []
        else: curp.append(x)
    if curp: parts.append(curp)
    return [{'t': u['t'], 'c': c} for c in parts]


units = []
for kind, u in units0:
    if kind == 'p': units += [('p', x) for x in split_at_breaks(u)]
    else: units.append((kind, u))
for kind, u in units:
    txt = plain(u).strip() if kind == 'p' else ''
    if kind == 'p':
        m = (HDR_CBSE if KIND == 'cbse' else HDR_CUET).match(txt)
        if m:
            if KIND == 'cbse':
                n, half, tags = int(m.group(1)), m.group(2) or '', [x.strip() for x in m.group(3).split('|')]
                key = f'{n}{half}'
                cur = {'key': key, 'n': n, 'half': half, 'tags': tags, 'stem': [], 'opts': [], 'ans': None, 'sol': [], 'qimgs': [], 'solimgs': [], 'items': []}
            else:
                n = int(m.group(1)); key = str(n)
                cur = {'key': key, 'n': n, 'half': '', 'sec': m.group(2), 'tags': [m.group(3), m.group(4), m.group(5)], 'stem': [], 'opts': [], 'ans': None, 'sol': [], 'qimgs': [], 'solimgs': [], 'items': []}
            qs[key] = cur; order.append(key); mode = 'q'; continue
        if re.match(r'^(VERIFIED ANSWER KEY|\d+\.\s+Section-Wise|\d+\.\s+Chapter-Wise)', txt) or re.match(r'^Section [AB]\d?\s*[\u2014-]', txt) and KIND == 'cuet' and cur is None: 
            if re.match(r'^VERIFIED ANSWER KEY', txt): mode = 'skip'
            continue
    if cur is None or mode == 'skip': continue
    if kind == 'p':
        if re.match(r'^Section [AB]\d? \u2014', txt) and mode in ('sol',): continue   # a section heading between questions
        am = re.match(r'^(?:Answer|Ans)\s*[:.]\s*(.*)$', txt, re.I | re.S)
        if am and mode in ('q', 'opts'):
            cur['ans'] = am.group(1); mode = 'sol'; continue
        if SOLSTART_RE.match(txt) and mode in ('q', 'opts', 'sol'):
            u = strip_label(u, re.compile(r'^Sol\s*[:.]\s*', re.I)); txt = plain(u).strip(); mode = 'sol'
            if not txt and not has_image(u): continue
        if mode in ('q', 'opts'):
            if SEL_RE.match(txt): continue
            om = NUMOPT.match(txt)
            if om: restart_options(cur, om.group(1))
            want = len(cur['opts'])
            if om and (LET.get(om.group(1), om.group(1)) == chr(65 + want)):
                if want == 0: cur['letter'] = not om.group(1).isdigit()
                cur['opts'].append([strip_label(u, NUMOPT)]); mode = 'opts'; continue
            if mode == 'opts' and cur['opts']:
                cur['opts'][-1].append(u); continue
            if has_image(u):
                cur['qimgs'] += images_of(u); cur['stem'].append({'t': 'Para', 'c': [{'t': 'Str', 'c': '{{figure}}'}]}); u = strip_images(u)
            if plain(u).strip(): cur['stem'].append(u)
            continue
        if mode == 'sol':
            if has_image(u): cur['solimgs'] += images_of(u); cur['sol'].append('{{solfig}}'); u = strip_images(u)
            t2 = blocks_text([u]) if plain(u).strip() else ''
            if t2: cur['sol'].append(t2)
            continue
    elif kind == 'table':
        txt0 = ' '.join(plain(b) for c in u[0] for b in c) if u else ''
        is_opts = any(NUMOPT.match(plain(b).strip()) for r in u for c in r for b in c[:1])
        if mode in ('q', 'opts') and re.search(r'List-I', txt0): list_cells = sum(len(r) for r in u)   # a List-I / List-II table: its cells are the two lists, never the options
        elif mode in ('q', 'opts') and not is_opts: cur['stem'].append(array_block(u)); skip_cells = sum(len(r) for r in u)
        continue
    elif kind == 'cell':
        if skip_cells > 0: skip_cells -= 1; continue
        ub = units_blocks(u); t0 = plain(ub[0]).strip() if ub else ''
        if list_cells > 0: list_cells -= 1; cur['items'].append(ub); continue
        om = NUMOPT.match(t0)
        if om and mode in ('q', 'opts'): restart_options(cur, om.group(1))
        if om and mode in ('q', 'opts') and LET.get(om.group(1), om.group(1)) == chr(65 + len(cur['opts'])):
            if not cur['opts']: cur['letter'] = not om.group(1).isdigit()
            cur['opts'].append([strip_label(ub[0], NUMOPT)] + ub[1:]); mode = 'opts'
        elif mode == 'q' and not om and ub: cur['items'].append(ub)
        continue
    elif kind == 'li':
        ub = units_blocks(u)
        if mode in ('q', 'opts') and len(cur['opts']) < 5: cur['opts'].append(ub); mode = 'opts'
        continue

if not qs: raise SystemExit('No question was read from the document. Nothing was written.')
CHMAP = META['chapter_map']; CH = {c['chapter_code']: c for c in json.load(open(META['chapters'], encoding='utf-8'))}
SECOF = {'1M': 'A', '2M': 'B', '3M': 'C', '5M': 'D', '4M': 'E'}
DIFF = {'Easy': 'L1', 'Medium': 'L2', 'Hard': 'L3'}
recs, solout, figs, report, draft = [], {}, {}, [], {}
for key in order:
    q = qs[key]; n = q['n']
    stem = blocks_text(q['stem'])
    if q['items']:   # a List-I / List-II table: the bank's matching format ("List-I:" lines, then "List-II:" lines)
        cols, heads = {0: [], 1: []}, {0: 'List-I', 1: 'List-II'}
        rows = [q['items'][k:k + 2] for k in range(0, len(q['items']), 2)]
        for r in rows:
            for ci, cb in enumerate(r):
                tx = ' '.join(x for x in (site(md([strip_images(p)])).strip() for p in cb if p['t'] in ('Para', 'Plain')) if x)
                if re.match(r'^\*{0,2}List-I{1,2}\b', tx): heads[ci] = re.sub(r'\*', '', tx).strip().rstrip(':'); continue
                cols[ci].append(tx)
        lines = stem.split('\n'); tail = [l for l in lines if l.startswith('Choose the correct')]; stem = '\n'.join(l for l in lines if not l.startswith('Choose the correct'))
        if any(re.match(r'^\(([A-D])\)', x) for x in cols[0]):   # owner's order: the lettered rows of List-I are numbered (1) to (4); only the four options use A to D
            cols[0] = [re.sub(r'^\(([A-D])\)', lambda m: '(' + str(ord(m.group(1)) - 64) + ')', x) for x in cols[0]]; q['relabel'] = True
        stem = stem.rstrip(':').rstrip() + '\n' + heads[0] + ':\n' + '\n'.join(cols[0]) + '\n' + heads[1] + ':\n' + '\n'.join(cols[1]) + ('\n' + '\n'.join(tail) if tail else '')
    opts = [opt_text(x) for x in q['opts']]
    if q.get('relabel'): opts = [relabel_text(o) for o in opts]
    a = (q['ans'] or '').replace('*', '')
    letters = re.findall(r'\(([A-E1-5])\)', a.split('|')[0] if KIND == 'cbse' else a)
    letters = [LET.get(x, x) for x in letters]
    if KIND == 'cbse':
        tags = q['tags']; typ0 = tags[0]
        chlabel = tags[-2]; marks = tags[-1]
        sec = 'A' if typ0 == 'MCQ' else SECOF.get(marks, '?')
        typ = 'MCQ' if typ0 == 'MCQ' else ('Comprehension' if typ0.lower() == 'para' else 'Subjective')
        ans = letters[0] if typ == 'MCQ' else ','.join(letters)
        diff = None
        question = stem
        if typ == 'Comprehension': question = 'Para: ' + stem
    else:
        chlabel = q['tags'][1] if False else None
        sec = q['sec']; typ = 'MCQ'; ans = letters[0] if letters else ''
        diff = DIFF[q['tags'][2]]
        chlabel = q['tags'][1]
        question = stem
    if re.fullmatch(r'-?\d+(\.\d+)?', ans or '') and not opts: typ = 'Numerical'
    qno = f"{n}{q['half']}"
    rid = META['id_prefix'] + (f"{n:02d}" if KIND == 'cbse' else f"{n:03d}") + q['half']
    if not ans: report.append(f'WARNING {qno}: no answer found')
    if typ in ('MCQ', 'Comprehension', 'Subjective') and len(opts) not in (4, 5): report.append(f'WARNING {qno}: {len(opts)} options')
    ccode = CHMAP.get(chlabel)
    if not ccode: report.append(f'WARNING {qno}: chapter label {chlabel!r} is not in chapter_map')
    r = {'id': rid, 'source': 'PYQ', 'exam': META['exam'], 'year': META['year'], 'session': META['session'], 'paper': META['paper'], 'qno': qno if q['half'] else n,
         'type': typ, 'section': sec, 'class': META['class'], 'chapter_code': ccode, 'chapter': CH[ccode]['chapter'] if ccode in CH else chlabel,
         'difficulty': diff, 'question': clean_math(strip_notes(question)) if False else strip_notes(clean_math(question)), 'options': opts, 'answer': ans,
         'topic_code': None, 'topic': None, 'topic_status': 'unmapped', 'sort_date': f"{META['sort_prefix']}-{n:03d}{q['half']}"}
    if KIND == 'cbse' and q['half']: r['qno'] = n   # the bank keeps the number; the half is in the id and sort_date, like Set 1
    if q['qimgs']: pass
    recs.append(r)
    sol = strip_notes(clean_math('\n'.join(q['sol']))).strip()
    if q.get('relabel'): sol = relabel_text(sol)
    if sol: solout[rid] = sol
    if q['qimgs']: figs[rid] = fig_of(q['qimgs'][0])
    if q['solimgs']: figs[rid + '#sol'] = fig_of(q['solimgs'][0])
    draft[rid] = {'chapter_label': chlabel, 'qno': qno, 'chapter_code': ccode, 'first': question[:90].replace('\n', ' ')}
    report.append(f'{rid} Q{qno} sec {sec} {typ} {ans}  {chlabel} -> {ccode}' + ('  | has question figure' if q['qimgs'] else '') + ('  | has solution figure' if q['solimgs'] else ''))
report.append(f'{len(recs)} records; sections ' + json.dumps({s: sum(1 for r in recs if r["section"] == s) for s in sorted({r["section"] for r in recs})}))
json.dump(recs, open(os.path.join(OUT, 'records.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(solout, open(os.path.join(OUT, 'sol.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(figs, open(os.path.join(OUT, 'figs.json'), 'w', encoding='utf-8'), ensure_ascii=False)
json.dump(draft, open(os.path.join(OUT, 'draft.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(OUT, 'report.txt'), 'w', encoding='utf-8').write('\n'.join(report) + '\n')
print('\n'.join(report))
