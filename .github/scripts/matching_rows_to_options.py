#!/usr/bin/env python3
"""Row-matching questions ("Match the following": every row of Column I matches one or more items of Column II, stored answer "A: r; B: q" or "i: B; ii: D")
become ONE-correct-option questions (owner's order, 29 Nov 2026): Column I rows are numbered (1), (2), (3), (4); Column II items are (p), (q), (r), (s), (t)
(an IIT-JEE 2006 matrix match with lettered Column II becomes (p) to (s)); four options are built, e.g. "(1) - (r), (2) - (q), (3) - (p), (4) - (s)", one of them the
file's own matching; the answer is that option's letter; the solution's row letters become numbers and it ends with "Hence the correct matching is ..., which is option (X)".

    python3 -I .github/scripts/matching_rows_to_options.py <res folder made by paper_from_docx_adv2.py>     (rewrites records.json and sol.json there)

The three wrong options are made from the right one (two rows swapped, three rows rotated, one row changed); they are chosen by the question's id, so a re-run gives the same options."""
import json,glob,re,random,hashlib
ROMAN={'i':1,'ii':2,'iii':3,'iv':4}
def nonmath_apply(t,fn):
    parts=re.split(r'(\\\(.*?\\\)|\\\[.*?\\\])',t,flags=re.S)
    return ''.join(p if (i%2) else fn(p) for i,p in enumerate(parts))
def parse_answer(a):
    m={}
    for seg in a.split(';'):
        mm=re.match(r'\s*(iv|iii|ii|i|[A-D])\s*:\s*(.*)$',seg.strip())
        if not mm: continue
        k=mm.group(1); row=ROMAN.get(k) or ('ABCD'.index(k)+1)
        m[row]=[x.strip() for x in mm.group(2).split(',') if x.strip()]
    return m
def build(rec,sol):
    q=rec['question']; ans=rec['answer']; roman_rows='i: ' in ans or re.match(r'^(iv|iii|ii|i):',ans)
    lines=q.split('\n')
    # headers
    h1=next(i for i,l in enumerate(lines) if re.match(r'^(?:Column|List)[\s\-]*I\s*:',l,re.I)) if any(re.match(r'^(?:Column|List)[\s\-]*I\s*:',l,re.I) for l in lines) else None
    h2=next(i for i,l in enumerate(lines) if re.match(r'^(?:Column|List)[\s\-]*II\s*:',l,re.I))
    if h1 is None:   # the first row line starts column I
        h1=next(i for i,l in enumerate(lines) if re.match(r'^\((?:A|i)\)\s',l))-1
        lines.insert(h1+1-1+1,'') if False else None
    out=[]
    for i,l in enumerate(lines):
        if h1 < i < h2:
            m=re.match(r'^\((iv|iii|ii|i|[A-D])\)\s',l)
            if m:
                k=m.group(1); n=ROMAN.get(k) or ('ABCD'.index(k)+1); l='('+str(n)+') '+l[m.end():]
        elif i>h2 and roman_rows:
            m=re.match(r'^\(([A-D])\)\s',l)
            if m: l='('+'pqrs'['ABCD'.index(m.group(1))]+') '+l[m.end():]
        out.append(l)
    newq='\n'.join(out)
    # right labels
    right=[re.match(r'^\(([p-t])\)',l).group(1) for l in out[h2+1:] if re.match(r'^\(([p-t])\)',l)]
    M=parse_answer(ans)
    if roman_rows: M={r:['pqrs'['ABCD'.index(x)] for x in v] for r,v in M.items()}
    rows=sorted(M)
    def fmt(mp): return ', '.join('(%d) - (%s)'%(r,', '.join(sorted(mp[r]))) for r in rows)
    correct=fmt(M)
    rnd=random.Random(int(hashlib.md5(rec['id'].encode()).hexdigest(),16))
    import itertools
    def clone(): return {r:list(M[r]) for r in rows}
    swaps=[]; rots=[]; mods=[]
    for a_,b_ in itertools.combinations(rows,2):
        mp=clone(); mp[a_],mp[b_]=mp[b_],mp[a_]; swaps.append(fmt(mp))
    for a_,b_,c_ in itertools.combinations(rows,3):
        for perm in ((b_,c_,a_),(c_,a_,b_)):
            mp=clone(); mp[a_],mp[b_],mp[c_]=M[perm[0]],M[perm[1]],M[perm[2]]; rots.append(fmt(mp))
    for r_ in rows:
        cur=set(M[r_])
        for x in right:
            mp=clone()
            if x in cur and len(cur)>1: mp[r_]=sorted(cur-{x})
            elif x not in cur: mp[r_]=sorted(cur|{x}) if len(cur)>1 else [x]
            else: continue
            mods.append(fmt(mp))
    pool=[sorted(set(x for x in L if x!=correct)) for L in (swaps,rots,mods)]
    rnd.shuffle(pool[0]); rnd.shuffle(pool[1]); rnd.shuffle(pool[2])
    cands=[]
    for L in (pool[0],pool[2],pool[1],pool[0],pool[2],pool[1],pool[0],pool[2]):   # one of each kind first
        for x in L:
            if x not in cands: cands.append(x); break
        if len(cands)==3: break
    cands=set(cands)
    cands=sorted(cands); assert len(cands)==3,(rec['id'],cands)
    pos=int(hashlib.md5(('p'+rec['id']).encode()).hexdigest(),16)%4
    opts=cands[:]; rnd.shuffle(opts); opts.insert(pos,correct)
    letter='ABCD'[pos]
    # solution
    s=sol
    s=re.sub(r'^\*\*Correct Answer[^\n]*\*\*[ \t]*\n?','',s)
    s=re.sub(r'^Correct Answer[^\n]*\n?','',s)
    def rel(p):
        if roman_rows:
            p=re.sub(r'\((iv|iii|ii|i)\)',lambda m:'(%d)'%ROMAN[m.group(1)],p)
            p=re.sub(r'\(([A-D])\)',lambda m:'(%s)'%'pqrs'['ABCD'.index(m.group(1))],p)
        else:
            p=re.sub(r'\(([A-D])\)',lambda m:'(%d)'%('ABCD'.index(m.group(1))+1),p)
        return p
    s=nonmath_apply(s,rel).strip()
    s+='\nHence the correct matching is '+correct+', which is option **('+letter+')**.'
    r=dict(rec); r['question']=newq; r['options']=opts; r['answer']=letter; r['type']='Matching'
    return r,s

if __name__ == '__main__':
    import sys, os
    folder = os.path.abspath(sys.argv[1]); rp, sp = os.path.join(folder, 'records.json'), os.path.join(folder, 'sol.json')
    recs, sols = json.load(open(rp, encoding='utf-8')), json.load(open(sp, encoding='utf-8')); n = 0
    for k, r in enumerate(recs):
        if r.get('type') == 'Matching' and not r.get('options') and re.match(r'^(?:iv|iii|ii|i|[A-D]):\s', str(r.get('answer') or '')) and r['id'] in sols:
            recs[k], sols[r['id']] = build(r, sols[r['id']]); n += 1
    json.dump(recs, open(rp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); json.dump(sols, open(sp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(n, 'matching questions rewritten')
