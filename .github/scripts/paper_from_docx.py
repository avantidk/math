#!/usr/bin/env python3
"""Turn an uploaded paper (.docx in the owner's format: sections with instructions, Q1..Qn with options, a VERIFIED ANSWER KEY table,
STEP-BY-STEP SOLUTIONS) into the question-bank records, and merge it into the records that are already in the bank.

    python3 .github/scripts/paper_from_docx.py <paper.docx> <existing papers/<slug>.json> <out folder>

What it keeps from the existing records (matched by question number): id, class, chapter, topic, difficulty, session, sort_date, source_url.
What it replaces from the document: question, options, answer, type, section, section_note, and the solution and the figures.
Output (in <out folder>, never committed - it holds private content):
    records.json   the merged records of the paper (same fields as pyq.json)
    sol.json       { id: solution text }         -> goes into sol/<chapter>.json
    figs.json      { id: {svg,w,h}, "<id>#sol": {svg,w,h} }  -> goes into qb/data/figures.json
    scheme.json    the paper's MARKING SCHEME read from the section instructions: { paper_key, exam, year, scheme } -> store it in public.paper_marking
                   (upsert, key = the paper's full key, e.g. Adv-2026-Paper-1-acebf6; see CLAUDE.md). Check it against the paper before storing.
    report.txt     what changed against the existing records (read it before uploading)

Formats follow the existing bank: maths as \\( \\) and \\[ \\]; Matching = "stem\\nList-I:\\n(P) ...\\nList-II:\\n(1) ..."; a question stem shared
by several questions = "Para: <stem>\\n<question>"; a numerical answer with an accepted range = "a to b"; {{figure}} / {{solfig}} mark the pictures.
Needs pandoc."""
import base64, json, os, re, struct, subprocess, sys

DOC, OLD, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
MEDIA = os.path.join(OUT, 'media')


def pandoc(args, data=None):
    r = subprocess.run(['pandoc'] + args, input=data, capture_output=True, text=True)
    if r.returncode: raise SystemExit('pandoc: ' + r.stderr[:300])
    return r.stdout


AST = json.loads(pandoc([DOC, '-t', 'json', '--extract-media=' + MEDIA]))
BLOCKS, API = AST['blocks'], AST['pandoc-api-version']


def md(blocks):
    return pandoc(['-f', 'json', '-t', 'markdown-smart+tex_math_dollars', '--wrap=none'], json.dumps({'pandoc-api-version': API, 'meta': {}, 'blocks': blocks}))


UNESC = re.compile(r'\\([\\`*_{}\[\]()#+\-.!|<>~$&%^"\'@])')


def site(md_text):
    """pandoc markdown -> the bank's text: $..$ -> \\( \\), $$..$$ -> \\[ \\], unescaped plain text, **bold** kept, italics dropped."""
    out, i, s = [], 0, md_text
    while i < len(s):
        if s.startswith('$$', i):
            j = s.find('$$', i + 2); out.append('\\[' + s[i + 2:j].strip() + '\\]'); i = j + 2; continue
        if s[i] == '$' and (i == 0 or s[i - 1] != '\\'):
            j = i + 1
            while j < len(s) and not (s[j] == '$' and s[j - 1] != '\\'): j += 1
            out.append('\\(' + s[i + 1:j].strip() + '\\)'); i = j + 1; continue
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


Q_RE = re.compile(r'^Q(\d+)\.\s*')
sections, questions, cur_sec, stem = {}, {}, None, None
i = 0
order = []
while i < len(BLOCKS):
    b = BLOCKS[i]; i += 1
    t = plain(b) if b['t'] in ('Para', 'Plain') else ''
    m = re.match(r'^SECTION (\d+) \(Maximum Marks: (\d+)\)', t)
    if m:
        cur_sec = m.group(1); note = []
        # the instructions: paragraphs, or a bulleted / numbered list (a list never starts a question)
        while i < len(BLOCKS) and (BLOCKS[i]['t'] in ('BulletList', 'OrderedList') or BLOCKS[i]['t'] == 'Para' and not Q_RE.match(plain(BLOCKS[i])) and not plain(BLOCKS[i]).startswith('Question Stem')):
            note.append(re.sub(r'\s*\n\s*', ' ', site(md([BLOCKS[i]]))).strip()); i += 1
        sections[cur_sec] = {'title': 'Section ' + cur_sec, 'marks': int(m.group(2)), 'note': ' '.join(note)}
        stem = None; continue
    ms = re.match(r'^Question Stem for Question Nos?\. ([\d, and]+)', t)
    if ms:
        nums = [int(x) for x in re.findall(r'\d+', ms.group(1))]; paras = []
        while i < len(BLOCKS) and BLOCKS[i]['t'] == 'Para' and not Q_RE.match(plain(BLOCKS[i])):
            paras.append(BLOCKS[i]); i += 1
        stem = (nums, text_of(paras)); continue
    mq = Q_RE.match(t)
    if mq and cur_sec and not re.match(r'^Q\d+\. Ans', t):
        n = int(mq.group(1)); body = []
        first = md([b]); first = re.sub(r'^\*\*Q\d+\.\*\*\s*', '', first.strip())
        body.append({'t': 'Para', 'c': b['c'][1:] if b['c'] and b['c'][0]['t'] == 'Strong' else b['c']})
        # drop the leading space left after the bold "Qn."
        while body[0]['c'] and body[0]['c'][0]['t'] in ('Space', 'SoftBreak'): body[0]['c'] = body[0]['c'][1:]
        qimgs, matching, opts = [], '', []
        while i < len(BLOCKS):
            nb = BLOCKS[i]
            if nb['t'] == 'BlockQuote': opts = option_list(nb); i += 1; break
            if nb['t'] == 'Table': matching = table_lists(nb); i += 1; continue
            if nb['t'] == 'Para' and (Q_RE.match(plain(nb)) or re.match(r'^(SECTION|Question Stem|VERIFIED)', plain(nb))): break
            if nb['t'] == 'Para':
                if has_image(nb): qimgs += images_of(nb)
                body.append(nb)
            i += 1
        qtext = text_of(body)
        if matching: qtext = qtext + '\n' + matching
        if stem and n in stem[0]: qtext = 'Para: ' + stem[1] + '\n' + qtext
        if qimgs: qtext += '\n{{figure}}'
        questions[n] = {'qno': n, 'section': cur_sec, 'question': qtext, 'options': opts, 'qimgs': qimgs}
        order.append(n); continue

# ---- answer key table
keyrows = {}
for b in BLOCKS:
    if b['t'] != 'Table': continue
    rows = b['c'][4][0][3] if b['c'][4] else []
    for row in rows:
        cells = [plain(c[4]).strip() for c in row[1]]
        if len(cells) >= 5 and re.fullmatch(r'Q\d+', cells[0]):
            ans = site(md([row[1][3][4][0]])).strip() if row[1][3][4] else cells[3]
            keyrows[int(cells[0][1:])] = {'type_txt': cells[2], 'ans_txt': cells[3], 'marks': cells[4]}
if not keyrows: raise SystemExit('answer key table not found')

TYPE = lambda s: 'MSQ' if 'One or More' in s else 'Matching' if 'Matching' in s else 'Numerical' if 'Numerical' in s else 'MCQ'


def answer_of(row):
    a = row['ans_txt']
    if re.search(r'\bbonus\b', a, re.I): return 'BONUS'   # a bonus question: every student gets the full marks
    rng = re.search(r'Key:\s*([0-9.\-]+\s*to\s*[0-9.\-]+)', a)
    if rng: return re.sub(r'\s+', ' ', rng.group(1)).strip()
    a = re.sub(r'\*|\(Key.*', '', a).strip()
    return re.sub(r'\s*,\s*', ',', a) if re.fullmatch(r'[A-E](\s*,\s*[A-E])*', a) else a


# ---- solutions
sols, solimgs = {}, {}
j = [k for k, b in enumerate(BLOCKS) if b['t'] == 'Para' and plain(b).startswith('STEP-BY-STEP SOLUTIONS')]
j = j[0] + 1 if j else len(BLOCKS)
n = None
while j < len(BLOCKS):
    b = BLOCKS[j]; j += 1; t = plain(b) if b['t'] in ('Para', 'Plain') else ''
    mh = re.match(r'^Q(\d+)\. Ans', t)
    if mh: n = int(mh.group(1)); sols[n] = []; solimgs[n] = []; continue
    if n is None: continue
    if b['t'] == 'BlockQuote':
        parts = []
        for p in b['c']:
            if p['t'] not in ('Para', 'Plain'): continue
            c = p['c']
            if c and c[0]['t'] == 'Strong' and plain(c[0]['c']).strip().startswith('Sol'):
                c = c[1:]
                while c and c[0]['t'] in ('Space', 'SoftBreak'): c = c[1:]
                p = {'t': 'Para', 'c': c}
            if len(p['c']) == 1 and p['c'][0]['t'] == 'Math':
                parts.append('\\[' + p['c'][0]['c'][1].strip() + '\\]'); continue
            parts.append(site(md([p])).strip())
        sols[n] += [x for x in parts if x]
    elif b['t'] in ('Para', 'Plain') and has_image(b):
        solimgs[n] += images_of(b); sols[n].append('{{solfig}}')

# ---- merge with the existing records
old = {r['qno']: r for r in json.load(open(OLD, encoding='utf-8'))}
ADV = any(re.search(r'advanced|iit', str(r.get('exam', '')), re.I) for r in old.values())
if not questions: raise SystemExit('No question was read from the document: it needs "SECTION n (Maximum Marks: m)" headings and "Qn." questions. Nothing was written.')
recs, solout, figs, report = [], {}, {}, []
for n in sorted(questions):
    q, k = questions[n], keyrows[n]; o = old.get(n)
    if not o: report.append(f'Q{n}: NOT in the existing paper (new record needed, not created)'); continue
    typ = TYPE(k['type_txt']); ans = answer_of(k)
    r = dict(o)
    r.update({'type': typ, 'question': q['question'], 'options': q['options'] if typ in ('MCQ', 'MSQ', 'Matching') else [], 'answer': ans, 'section': q['section']})
    first = n == min(x for x in questions if questions[x]['section'] == q['section'])
    if ADV:   # JEE Advanced: each section's instructions under its heading
        if first and sections[q['section']]['note']: r['section_note'] = sections[q['section']]['note']
        else: r.pop('section_note', None)
        r.pop('paper_note', None)
    else:     # every other exam: all the instructions once, at the start of the paper
        r.pop('section_note', None)
        if n == min(questions): r['paper_note'] = ' '.join(f"{v['title']}: {v['note']}" if len(sections) > 1 else v['note'] for v in sections.values() if v['note'])
        else: r.pop('paper_note', None)
    recs.append(r)
    sol = '\n'.join(sols.get(n, [])).strip()
    if sol: solout[o['id']] = sol
    if q['qimgs']: figs[o['id']] = fig_of(q['qimgs'][0] if os.path.isabs(q['qimgs'][0]) else os.path.join(OUT, q['qimgs'][0]))
    if solimgs.get(n): figs[o['id'] + '#sol'] = fig_of(solimgs[n][0] if os.path.isabs(solimgs[n][0]) else os.path.join(OUT, solimgs[n][0]))
    diffs = []
    for f in ('type', 'answer'):
        if o.get(f) != r[f]: diffs.append(f'{f}: {o.get(f)!r} -> {r[f]!r}')
    if (o.get('question') or '').strip() != r['question'].strip(): diffs.append('question text changed')
    if (o.get('options') or []) != r['options']: diffs.append('options changed')
    report.append(f'Q{n} {o["id"]} {typ} {ans}' + ('  | ' + '; '.join(diffs) if diffs else '  | same type/answer/text'))
missing = sorted(set(old) - set(questions))
if missing: report.append('WARNING: in the bank but NOT in the document (NOT in records.json: do not replace the paper with it as it is): Q' + ', Q'.join(map(str, missing)))
report.append('sections: ' + json.dumps({k: {'marks': v['marks'], 'note': v['note'][:60] + '...'} for k, v in sections.items()}))
def parse_marking(note):
    """'Marking: +3 for correct answer, 0 if unanswered, -1 in all other cases.' -> {c, w[, p]}"""
    m = note.split('Marking:')[-1]
    t = re.sub(r'\\\(|\\\)|\$', ' ', m)   # the same with or without maths: "\(+4\) ONLY if", "+3 for", "-1 if wrong", "–1"
    c = re.search(r'\+\s*(\d+(?:\.\d+)?)', t)
    w = re.search(r'(?:^|[\s(:;,])(?:-|\u2212|\u2013)\s*(\d+(?:\.\d+)?)', t)
    rule = {}
    if c: rule['c'] = float(c.group(1)) if '.' in c.group(1) else int(c.group(1))
    rule['w'] = 0 if re.search(r'no negative marking', m, re.I) or not w else (float(w.group(1)) if '.' in w.group(1) else int(w.group(1)))
    if re.search(r'partial marks', m, re.I): rule['p'] = True
    return rule


sec_rules = {k: parse_marking(v['note']) for k, v in sections.items()}
for k, v in sec_rules.items():   # never store a scheme silently wrong: say what could not be read
    if 'c' not in v: report.append(f'WARNING section {k}: no "+N" marks found in its Marking line; check scheme.json by hand')
    if not v.get('w') and re.search(r'(?:-|\u2212|\u2013)\s*\d', sections[k]['note']) and not re.search(r'no negative marking', sections[k]['note'], re.I):
        report.append(f'WARNING section {k}: a minus number is in the instructions but no negative mark was read; check scheme.json by hand')
types_rules = {}
for n in sorted(questions):
    t = TYPE(keyrows[n]['type_txt']); sr = sec_rules.get(questions[n]['section'])
    if sr and t not in types_rules: types_rules[t] = sr
oldrecs = list(old.values())
scheme = {'paper_key': os.path.splitext(os.path.basename(OLD))[0], 'exam': oldrecs[0]['exam'], 'year': oldrecs[0].get('year'),
          'scheme': {'types': types_rules, 'sections': sec_rules}}
json.dump(scheme, open(os.path.join(OUT, 'scheme.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
report.append('marking scheme: ' + json.dumps(scheme['scheme']))

json.dump(recs, open(os.path.join(OUT, 'records.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(solout, open(os.path.join(OUT, 'sol.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(figs, open(os.path.join(OUT, 'figs.json'), 'w', encoding='utf-8'), ensure_ascii=False)
open(os.path.join(OUT, 'report.txt'), 'w', encoding='utf-8').write('\n'.join(report) + '\n')
print('\n'.join(report))
