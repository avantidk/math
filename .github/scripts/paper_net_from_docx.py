#!/usr/bin/env python3
"""CSIR-NET Mathematical Sciences (704) solved .docx -> raw questions (owner's "CSIR NET <month> <year> ... Solved" files).
    pandoc -t json <paper.docx> -o paper.json ; python3 -I .github/scripts/paper_net_from_docx.py paper.json <out>/raw.json
Layout: **Q.n [Topic | MCQ | ID: ...]**, the question, options as quoted lines "(1) ...", **Answer: (3) ...**, **Sol:** ..., Master Answer Key table at the end.
Options become A to D, statements keep their own marks. Tables become LaTeX arrays; pictures stay as {{IMG:name}}. Topics, levels and the merge into the bank: paper_net_merge.py."""
import json, re, sys
d = json.load(open(sys.argv[1]))
def one(m): return re.sub(r'\\\s*$', '', re.sub(r'\s*\n\s*', ' ', m).strip()).strip()
def inl(xs):
    o = []
    for x in xs:
        t, c = x['t'], x.get('c')
        if t == 'Str': o.append(c)
        elif t in ('Space', 'SoftBreak'): o.append(' ')
        elif t == 'LineBreak': o.append('\n')
        elif t == 'Math': o.append(f'\\({one(c[1])}\\)' if c[0]['t'] == 'InlineMath' else f'\n\\[{one(c[1])}\\]\n')
        elif t == 'Strong': o.append('**' + inl(c) + '**')
        elif t == 'Quoted': o.append('"' + inl(c[1]) + '"')
        elif t == 'Image': o.append('\n{{IMG:' + c[2][0].split('/')[-1] + '}}\n')
        elif t == 'Code': o.append(c[1])
        elif t == 'Span': o.append(inl(c[1]))
        elif t == 'Link': o.append(inl(c[1]))
        else: o.append(inl(c))
    return ''.join(o)
def cell(s):   # one cell of a table as LaTeX
    return ''.join(p[2:-2] if p.startswith('\\(') else '\\text{' + p.replace('**', '').replace('%', '\\%').replace('&', '\\&') + '}' if p.strip() else '' for p in re.split(r'(\\\(.*?\\\))', s.strip()))
def rows(b): tb = b['c']; return [[' '.join(block(x) for x in c[4]).strip() for c in r[1]] for r in list(tb[3][1]) + [r for y in tb[4] for r in y[3]]]
def block(b):
    t, c = b['t'], b.get('c')
    if t in ('Para', 'Plain'): return inl(c)
    if t == 'Header': return '**' + inl(c[2]).replace('**', '') + '**'
    if t == 'BulletList': return '\n'.join('\u2022 ' + '\n'.join(block(x) for x in i) for i in c)
    if t == 'OrderedList': return '\n'.join(f'({n}) ' + '\n'.join(block(x) for x in i) for n, i in enumerate(c[1], c[0][0]))
    if t == 'BlockQuote': return '\n'.join(block(x) for x in c)
    if t == 'Div': return '\n'.join(block(x) for x in c[1])
    if t == 'Table': r = rows(b); return '\n\\[\\begin{array}{|' + 'c|' * len(r[0]) + '}\\hline ' + ' \\\\ \\hline '.join(' & '.join(map(cell, x)) for x in r) + ' \\\\ \\hline\\end{array}\\]\n'
    return ''
def tidy(s):
    s = re.sub(r'\*\*\s*\*\*(?=(Options?|Statement|S\d)\b)', '**\n**', s); return re.sub(r'\n{2,}', '\n', re.sub(r'[ \t]*\n[ \t]*', '\n', re.sub(r'\*\*\s*\*\*', '', s))).strip()
qs, key, cur = [], {}, None
for b in d['blocks']:
    if b['t'] == 'Table' and re.search(r'^\**Q', rows(b)[0][0]) and len(rows(b)[0]) >= 4:
        for r in rows(b)[1:]:
            for k in range(0, len(r) - 1, 2):
                if m := re.search(r'\d+', r[k]): key[int(m[0])] = r[k + 1].replace('**', '')
        cur = None; continue
    for s in block(b).split('\n') if b['t'] != 'Table' else [block(b)]:
        s = s.strip()
        if m := re.match(r'\*\*Q\.\s?(\d+)\s*\[(.*)\]\*\*$', s): cur = {'n': int(m[1]), 'tag': m[2], 'q': [], 'o': [], 'a': '', 's': [], 'at': 'q'}; qs.append(cur); continue
        if re.match(r'\*\*(PART [ABC]|MASTER|Master)', s): cur = None
        if cur is None or not s: continue
        if m := re.match(r'\*\*\((\d)\)\*\*\s*(.*)', s):
            if cur['at'] in 'qo' and int(m[1]) == len(cur['o']) + 1: cur['o'].append(m[2]); cur['at'] = 'o'; continue
        if m := re.match(r'\*\*Answer:?\**:?\s*(.*)', s): cur['a'] = m[1].replace('**', ''); cur['at'] = 'a'; continue
        if m := re.match(r'\*\*Sol:?\**:?\s*(.*)', s): cur['at'] = 's'; s = m[1]; s = ('**' if s.count('**') % 2 else '') + s
        if cur['at'] == 'o': cur['o'][-1] += '\n' + s
        elif cur['at'] == 'a': cur['a'] += ' ' + s
        else: cur[{'q': 'q', 's': 's'}[cur['at']]].append(s)
for q in qs: q['q'] = tidy('\n'.join(q['q'])); q['s'] = tidy('\n'.join(q['s'])); q['o'] = [tidy(x) for x in q['o']]; q['key'] = key.get(q['n'], ''); del q['at']
json.dump(qs, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
for q in qs:
    l = lambda s: ''.join(sorted(set(re.findall(r'\((\d)\)', s)))) or ''.join(re.findall(r'\d', s))
    if len(q['o']) != 4 or l(q['a']) != l(q['key']) or not q['s']: print('CHECK', q['n'], len(q['o']), q['a'][:60], '| key', q['key'], '|', len(q['s']))
print(len(qs), 'questions', len(key), 'keys')
