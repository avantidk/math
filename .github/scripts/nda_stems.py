#!/usr/bin/env python3
"""Shared stems ("Directions: consider the following for the next two (02) items") of an NDA .docx -> "Para: <stem>" in front of each of its questions.

The converters (paper_new_nda.py, paper_from_docx_inline.py) can lose these stems: in some files the stem sits at the END of the previous question's solution block
(NDA 2020, 2021, 2023, 2025, 2026), in others in a one-cell table (NDA 2024), and data tables inside a stem were dropped. Always run this after a converter and look at the count.

    python3 -I .github/scripts/nda_stems.py <paper.docx> <pyq.json> <id prefix, e.g. NDA20230416> [--write]

Without --write it only lists what would change. A question that already starts with "Para:" is left alone. A stem with a picture is listed (IMG): add the figure by hand.
Display rules: only JEE Advanced and practice questions show a PARA box; in NDA the stem is just written above the question (paraGroups() in teacher.b870.js)."""
import sys, re, glob, json, base64
import json,subprocess,re
def load(path):
    return json.loads(subprocess.run(['pandoc',path,'-t','json'],capture_output=True,text=True).stdout)['blocks']
def inl(x):
    if isinstance(x,list): return ''.join(inl(i) for i in x)
    if not isinstance(x,dict): return ''
    t=x['t'];c=x.get('c')
    if t=='Str':return c
    if t in('Space','SoftBreak'):return ' '
    if t=='LineBreak':return '\n'
    if t=='Math':
        m=c[1].strip(); return ('\\['+m+'\\]') if c[0]['t']=='DisplayMath' else '\\('+m+'\\)'
    if t=='Image':return '[IMG]'
    if t in('Para','Plain'):return inl(c)
    if t in('Strong','Emph','Underline','Span','Superscript','Subscript','SmallCaps'):
        return inl(c if t!='Span' else c[1])
    if t=='BlockQuote':return inl(c)
    return inl(c) if isinstance(c,list) else ''
def cell_text(cell):
    return ' '.join(inl(b) for b in cell[4]).strip()
def table_rows(t):
    c=t['c']; head=c[3]; bodies=c[4]; foot=c[5]
    rows=[]
    for r in head[1]: rows.append([cell_text(x) for x in r[1]])
    for b in bodies:
        for r in b[3]: rows.append([cell_text(x) for x in r[1]])
    return rows

def cellx(s):
    s=str(s).strip().replace('**','').replace('\xa0',' ')
    s=re.sub(r'\\\[(.*?)\\\]',r'\\(\1\\)',s,flags=re.S)
    if not s: return ''
    m=re.fullmatch(r'\\\((.*)\\\)',s,re.S)
    if m and '\\(' not in m.group(1): return re.sub(r'\s+-\s+-\s+','-',m.group(1)).replace('–','-').replace('−','-').strip()
    if '\\(' in s:   # text with math pieces
        out=[];pos=0
        for mm in re.finditer(r'\\\((.*?)\\\)',s):
            if s[pos:mm.start()].strip(): out.append('\\text{'+tx(s[pos:mm.start()].strip())+'}')
            out.append(mm.group(1)); pos=mm.end()
        if s[pos:].strip(): out.append('\\text{'+tx(s[pos:].strip())+'}')
        return ' \\, '.join(out)
    if re.fullmatch(r'[\d.\s\-–−/+]+',s): return s.replace('–','\\text{-}').replace('--','\\text{-}').replace('−','-')
    return '\\text{'+tx(s)+'}'
def tx(s): return s.replace('--','-').replace('–','-').replace('%','\\%').replace('&','\\&').replace('_','\\_')
def arr(rows):
    n=max(len(r) for r in rows); rows=[r+['']*(n-len(r)) for r in rows]
    return '\\[\\begin{array}{|'+'c|'*n+'}\\hline '+' \\\\ \\hline '.join(' & '.join(cellx(c) for c in r) for r in rows)+' \\\\ \\hline\\end{array}\\]'

WORDS={'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7}
QS=re.compile(r'^\s*(?:Question\s+|Q\.?\s*)?(\d{1,3})[.)]\s')
def btext(b):
    t=b['t']
    if t in('Para','Plain'): return inl(b['c'])
    if t=='Table':
        return None
    if t in('BulletList','OrderedList'):
        items=b['c'] if t=='BulletList' else b['c'][1]
        return '\n'.join('• '+' '.join(btext(x) or '' for x in it) for it in items)
    if t=='BlockQuote': return '\n'.join(btext(x) or '' for x in b['c'])
    if t in('Div',): return '\n'.join(btext(x) or '' for x in b['c'][1])
    return ''
def qnum(b):
    if b['t']=='OrderedList': return b['c'][0][0]
    if b['t'] in('Para','Plain'):
        m=QS.match(inl(b['c'])); 
        if m: return int(m.group(1))
    return None
def flat(bl):
    out=[]
    for b in bl:
        if b['t']=='BlockQuote': out+=flat(b['c'])
        elif b['t']=='Div': out+=flat(b['c'][1])
        else: out.append(b)
    return out
HDR=re.compile(r'(?is)\s*(Directions?|Consider the following for|Read the following|For the following)\b[^\n]{0,160}?\bitems?\b[^\n]{0,20}?[:.]\s*')
def extract(path,arr):
    bl=flat(load(path)); out=[]; i=0; n=len(bl)
    lastq=0
    while i<n:
        b=bl[i]; q=qnum(b)
        if q is not None: lastq=q
        txt=btext(b) if b['t']!='Table' else None
        if txt and q is None and (re.match(r'\s*Directions?\b',txt) or re.match(r'(?i)\s*Consider the following for the (next )?\w+ \(\d\d\) items',txt)):
            # header + body blocks until the next question start
            parts=[txt]; imgs='Image' in json.dumps(b); j=i+1
            while j<n and qnum(bl[j]) is None:
                bj=bl[j]
                if bj['t']=='Table':
                    rows=table_rows(bj); parts.append(arr(rows) if len(rows)>1 or len(rows[0])>1 else rows[0][0])
                else:
                    t2=btext(bj)
                    if t2 and re.match(r'\s*(Ans|Sol|Answer|VERIFIED)\b',t2): break
                    if t2: parts.append(t2)
                imgs=imgs or 'Image' in json.dumps(bj); j+=1
            nxt=qnum(bl[j]) if j<n else None
            full='\n'.join(parts)
            head=full.split('\n')[0]
            m=re.search(r'\((\d\d)\)\s*items?',head) or re.search(r'(?i)\b(\w+)\s+\(\d\d\)',head)
            cnt=None
            m1=re.search(r'\((\d\d)\)',head)
            if m1: cnt=int(m1.group(1))
            else:
                m2=re.search(r'(?i)questions?\s*(\d+)\s*(?:to|and|[–\-—]+)\s*(\d+)',head)
                if m2: cnt=int(m2.group(2))-int(m2.group(1))+1
                else:
                    m3=re.search(r'(?i)next\s+(\w+)\s+items',head); cnt=WORDS.get((m3.group(1).lower() if m3 else ''),None)
            m4=re.search(r'(?i)questions?\s*\(?(\d+)\s*(?:to|and|[–\-—]+)\s*(\d+)',head) or re.search(r'Q\.\s*(\d+)\s*[–\-—]+\s*(\d+)',head)
            a=int(m4.group(1)) if m4 else nxt
            z=int(m4.group(2)) if m4 else (a+cnt-1 if a and cnt else None)
            # body: drop the header sentence(s)
            body=full
            for _ in range(3):
                nb=HDR.sub('',body,count=1)
                if nb==body: break
                body=nb
            body=re.sub(r'(?is)^\s*Directions?\s*\([^)]*\)\s*:?\s*','',body).strip()
            out.append(dict(a=a,z=z,cnt=cnt,body=body,img=imgs,head=head[:90]))
            i=j; continue
        i+=1
    return out


def run(docx, pyq_path, prefix, write):
    P = json.load(open(pyq_path, encoding='utf-8')); byid = {r['id']: r for r in P}; n = 0
    for g in extract(docx, arr):
        if g['cnt'] is None or g['a'] is None or not g['body'].strip(): continue
        print(prefix, g['a'], g['z'], 'IMG' if g['img'] else '', repr(g['body'][:80]))
        for q in range(g['a'], g['z'] + 1):
            r = byid.get(prefix + '%03d' % q)
            if r and not r['question'].startswith('Para:'):
                n += 1
                if write: r['question'] = 'Para: ' + g['body'] + '\n' + r['question']
    print(n, 'questions get a stem' + ('' if write else ' (dry run: add --write)'))
    if write: json.dump(P, open(pyq_path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    run(sys.argv[1], sys.argv[2], sys.argv[3], '--write' in sys.argv)
