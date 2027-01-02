#!/usr/bin/env python3
"""New CSIR-NET, GATE or CUET-PG paper -> work folder of the bank (bank.py pull <folder> first).
    python3 .github/scripts/paper_pg_merge.py <folder> <net|gate|cuetpg> <raw.json> <tags.txt> <media folder or -> <id prefix> "<paper label>" <year> "<paper note>" ["June 2026"]
raw.json: [{n, q, o, a, s}] (CSIR-NET: paper_net_from_docx.py, options 1 to 4 become A to D; GATE: also `t` MCQ / MSQ / Numerical and `sec`). Pictures: {{IMG:<file>}} in the media folder, or `fig` / `figs` = SVG text.
tags.txt: for every question its subtopic of pg_syllabus.py (4.6 = PG4.6, A.1 = PGA.1) and its level 1 to 3, judged by reading it.
CSIR-NET papers typed for paper_txt.py (raw.json has `t`) keep their answer letters. CUET-PG: no sections, subtopics written in full (JAM7.5, CPG3.1).
After it: split_content.py <folder> --from <folder>, bank.py publish <folder>, the paper_marking row, build_papers.py, build_questions.py --all, build_papers.py, build_seo.py."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pg_syllabus as PGS
W, KIND, RAW, TAGS, MEDIA, PFX, PAPER, YEAR, NOTE = sys.argv[1:10]; SESSION = (sys.argv[10:] + [YEAR])[0]   # CSIR-NET: the cycle, "June 2026"
NET, CPG = KIND == 'net', KIND == 'cuetpg'; J = lambda p: json.load(open(f'{W}/{p}', encoding='utf-8'))
raw = json.load(open(RAW, encoding='utf-8')); t = open(TAGS).read().split(); tags = list(zip(t[::2], t[1::2])); assert len(tags) == len(raw), (len(tags), len(raw))
SEC = {'A': ('General Aptitude', 'Q.1 to Q.20, each with ONE correct option. Answer any 15: +2 for a correct answer, −0.5 for a wrong one (30 marks).'),
       'B': ('Mathematics, one correct option', 'Q.21 to Q.60, each with ONE correct option. Answer any 25: +3 for a correct answer, −0.75 for a wrong one (75 marks).'),
       'C': ('Mathematics, one or more correct options', 'Q.61 to Q.120, each with ONE OR MORE correct options. Answer any 20: +4.75 only when all correct options and no wrong option are marked; no negative marking (95 marks).')} if NET else {
       'GA1': ('General Aptitude, 1 mark each', ''), 'GA2': ('General Aptitude, 2 marks each', ''), 'MA1': ('Mathematics, 1 mark each', ''), 'MA2': ('Mathematics, 2 marks each', '')}
if CPG: SEC = {}
elif not NET:
    g = 'Multiple choice (MCQ): wrong answer −1/3 in 1-mark and −2/3 in 2-mark questions. Questions with one or more correct options (MSQ) and numerical answers (NAT): no negative marking, no partial marks.'
    SEC = {k: (n, g if k == 'GA1' else '') for k, (n, _) in SEC.items()}
def letters(s):   # "Option (2)" -> "Option (B)", only outside formulas
    parts = re.split(r'(\\\(.*?\\\)|\\\[.*?\\\])', s, flags=re.S)
    return ''.join(p if i % 2 else re.sub(r'\b([Oo]ptions?) ([1-4])\b', lambda m: f'{m[1]} ({"ABCD"[int(m[2]) - 1]})', re.sub(r'\(([1-4])\)', lambda m: f'({"ABCD"[int(m[1]) - 1]})', p)) for i, p in enumerate(parts))
if MEDIA != '-':
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'paper_new_nda.py'), encoding='utf-8').read(); ns = {}
    exec('import base64, io, re, struct, os\n' + '\n'.join(re.search(rf'^def {f}\(.*?(?=^\S|\Z)', src, re.S | re.M)[0] for f in ('img_info', 'fig_of')), ns)
TN = {k: n for k, (n, _) in PGS.TOPICS.items()}; TN.update({t['topic_code']: t['topic'] for t in json.load(open(os.path.join(PGS._meta, 'jam-topics.json'), encoding='utf-8'))})
pyq, figs, sols = J('qb/data/pyq.json'), J('qb/data/figures.json'), {}
drop = lambda i: i.startswith(PFX + '-'); old = {r['chapter_code'] for r in pyq if drop(r['id'])}; pyq = [r for r in pyq if not drop(r['id'])]
for k in [k for k in figs if drop(k)]: del figs[k]
seen = set(); new = []
for x, (tc, lv) in zip(raw, tags):
    n = x['n']; i = f'{PFX}-{n:03d}'; tc = tc if CPG else 'PGA.' + tc[2:] if tc[0] == 'A' else 'PG' + tc; cc = tc.split('.')[0]; sec = ('A' if n <= 20 else 'B' if n <= 60 else 'C') if NET else '' if CPG else x['sec']
    q, s = x['q'], letters(x['s']) if NET and not x.get('t') else x['s']
    for m in re.findall(r'\{\{IMG:([^}]+)\}\}', q): figs[i] = ns['fig_of'](os.path.join(MEDIA, m)); q = q.replace('{{IMG:' + m + '}}', '{{figure}}')
    for m in re.findall(r'\{\{IMG:([^}]+)\}\}', s): figs[i + '#sol'] = ns['fig_of'](os.path.join(MEDIA, m)); s = s.replace('{{IMG:' + m + '}}', '{{solfig}}')
    if x.get('fig'): figs[i] = {'svg': x['fig']}
    if x.get('figs'): figs[i + '#sol'] = {'svg': x['figs']}
    a = x['a'] if x.get('t') else ','.join('ABCD'[int(c) - 1] for c in (re.findall(r'\(([1-4])\)', str(x['a'])) or re.findall(r'[1-4]', str(x['a'])))[:1 if sec != 'C' else 4]) if NET else x['a']   # "(3) 2022": the option is 3, never the digits of its text
    ty = ('MSQ' if sec == 'C' else 'MCQ') if NET else x['t']; assert a == 'BONUS' or re.fullmatch({'MCQ': '[A-D]', 'MSQ': '[A-D](,[A-D])*', 'Numerical': r'-?[\d.]+( to -?[\d.]+)?'}[ty], a) and len(set(a.split(','))) == len(a.split(',')), (n, a)
    if NET: s = re.sub(r'\b(True|False)\.\s*\(([A-D])\)', r'\1.**\n**(\2)', s)
    r = {'id': i, 'source': 'PYQ', 'exam': 'CSIR-NET' if NET else 'CUET-PG' if CPG else 'GATE', 'year': int(YEAR), 'session': SESSION, 'paper': PAPER, 'qno': n, 'type': ('MSQ' if sec == 'C' else 'MCQ') if NET else x['t'], 'section': sec, 'section_name': SEC.get(sec, ' ')[0],
         'class': 'PG', 'chapter_code': cc, 'chapter': PGS.CH[cc]['name'], 'difficulty': 'L' + lv, 'question': q, 'options': x['o'] or [], 'answer': a, 'topic_code': tc, 'topic': TN[tc], 'topic_status': 'mapped', 'sort_date': f'{YEAR}-' + (('12-' if SESSION.startswith('Dec') else '06-') if NET else '') + f'{n:03d}'}
    if CPG: del r['section'], r['section_name']
    if sec and sec not in seen:
        seen.add(sec)
        if SEC[sec][1]: r['section_note'] = SEC[sec][1]
    if n == raw[0]['n']: r['paper_note'] = NOTE
    new.append(r); sols.setdefault(cc, {})[i] = s
json.dump(pyq + new, open(f'{W}/qb/data/pyq.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); json.dump(figs, open(f'{W}/qb/data/figures.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
for cc in old | set(sols):
    p = f'{W}/sol/{cc}.json'; d = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}
    d = {k: v for k, v in d.items() if not drop(k)}; d.update(sols.get(cc, {})); json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(new), 'questions', {k: sum(r['chapter_code'] == k for r in new) for k in sols}, sum(k.startswith(PFX) for k in figs), 'figures')
