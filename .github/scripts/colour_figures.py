#!/usr/bin/env python3
"""Colours black SVG figures (owner's order, 28 Dec 2026). python3 .github/scripts/colour_figures.py <figures.json> [ids...]   (rewrites the file; run it once, on figures still in black)"""
import json, re, sys
PAL=['#1d4ed8','#d62828','#15803d','#b45309','#7c3aed']
BL=r'(?:black|#000|#000000|#1a1a1a|#111|#111111|#222|#222222|#0f172a|currentColor)'
def num(a,k,d=0.0):
    m=re.search(rf'(?<![\w-]){k}="\s*([-\d.]+)',a);return float(m[1]) if m else d
def geo(t,a):
    """points of the element (rough)"""
    if t=='line':return [(num(a,'x1'),num(a,'y1')),(num(a,'x2'),num(a,'y2'))]
    if t in('circle','ellipse'):
        cx,cy=num(a,'cx'),num(a,'cy');rx=num(a,'r')or num(a,'rx');ry=num(a,'r')or num(a,'ry');return [(cx-rx,cy-ry),(cx+rx,cy+ry)]
    if t=='rect':x,y=num(a,'x'),num(a,'y');return[(x,y),(x+num(a,'width'),y+num(a,'height'))]
    m=re.search(r'(?<![\w-])(?:points|d)="([^"]*)"',a);d=m[1] if m else ''
    if t=='path' and re.search(r'[a-zHVAhvq]',d.replace('z','').replace('Z','')):   # relative / arc commands: walk
        out=[];x=y=0.0
        for c,r in re.findall(r'([A-Za-z])([^A-Za-z]*)',d):
            v=[float(z) for z in re.findall(r'-?(?:\d+\.?\d*|\.\d+)',r)];u=c.upper();rel=c!=u
            st={'M':2,'L':2,'T':2,'H':1,'V':1,'C':6,'S':4,'Q':4,'A':7}.get(u)
            if not st:continue
            for i in range(0,len(v)-st+1,st):
                w=v[i:i+st]
                if u=='H':x=w[0]+(x if rel else 0)
                elif u=='V':y=w[0]+(y if rel else 0)
                else:x,y=w[-2]+(x if rel else 0),w[-1]+(y if rel else 0)
                out.append((x,y))
        return out
    v=[float(z) for z in re.findall(r'-?(?:\d+\.?\d*|\.\d+)',d)];return list(zip(v[::2],v[1::2]))
def grey(m):
    r,g,b=(int(m[2][i:i+2],16) for i in(0,2,4)) if len(m[2])==6 else (int(c*2,16) for c in m[2])
    if min(r,g,b)>=244 or max(r,g,b)<60 or max(r,g,b)-min(r,g,b)>45:return m[0]
    return m[1]+'#cfe3ff'+m[3] if (r+g+b)/3>=190 else m[0]
TAG=re.compile(r'<(line|polyline|polygon|path|circle|ellipse|rect)\b([^>]*)>')
STK=re.compile(rf'(?<![\w-])stroke="{BL}"',re.I)
def recolor(s):
    s=re.sub(r'((?<![\w-])fill=")#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(")',grey,s)
    s=re.sub(r'((?<![\w-])fill=")(?:lightgr[ae]y|gainsboro|silver)"',r'\1#cfe3ff"',s)
    E=[];ms=list(TAG.finditer(s));xs=[]
    for m in ms:
        t,a=m[1],m[2]
        if not STK.search(a) or 'dasharray' in a:continue
        p=geo(t,a)
        if p:xs+=[(max(x for x,_ in p)-min(x for x,_ in p),max(y for _,y in p)-min(y for _,y in p),num(a,'stroke-width',1))]
    ws=[w for *_,w in xs]
    thin=1.25 if ws and max(ws)>=1.4 else 99
    for i,m in enumerate(ms):
        t,a=m[1],m[2]
        if not STK.search(a) or 'dasharray' in a or num(a,'stroke-width',1)<=thin:continue
        p=geo(t,a)
        if len(p)<2:continue
        X=[x for x,_ in p];Y=[y for _,y in p];bb=(min(X),min(Y),max(X),max(Y))
        if (bb[2]-bb[0])**2+(bb[3]-bb[1])**2<14**2:continue
        curved=t in('circle','ellipse') or len(p)>6 or bool(re.search('[CcQqAaSs]',re.search(r'd="([^"]*)"',a)[1] if t=='path' and 'd="' in a else ''))
        E.append([i,t,p,bb,curved,None])
    axes=any(re.search(r'>\s*(?:<tspan[^>]*>)?\s*[xyXY]\s*<',x) for x in [s])
    T=[]
    for m in re.finditer(r'<text\b([^>]*)>(.*?)</text>',s,re.S):
        w=re.sub(r'<[^>]*>|\s|[′\'’]','',m[2]);w=w.replace('&#39;','').replace('&#8242;','')
        if w in('x','y','z','X','Y','Z','Time','t'):T.append((num(m[1],'x'),num(m[1],'y')))
    A=[]
    for m in re.finditer(r'<(polygon|path)\b([^>]*)>',s):   # arrowheads
        if 'stroke' in m[2] and 'stroke="none"' not in m[2]:continue
        p=geo(m[1],m[2])
        if len(p)>=3 and max(x for x,_ in p)-min(x for x,_ in p)<13 and max(y for _,y in p)-min(y for _,y in p)<13:A.append((sum(x for x,_ in p)/len(p),sum(y for _,y in p)/len(p)))
    d=lambda P,Q:((P[0]-Q[0])**2+(P[1]-Q[1])**2)**.5
    def axis(e):
        if e[4] or len(e[2])>3:return False
        P,Q=e[2][0],e[2][-1];hv=min(abs(P[0]-Q[0]),abs(P[1]-Q[1]))<1
        lab=any(d(P,t)<26 or d(Q,t)<26 for t in T);arr=any(d(P,t)<9 or d(Q,t)<9 for t in A)
        return (hv and (lab or arr) and bool(T) and d(P,Q)>40) or (lab and arr and not hv and len(T)>=3)
    AX=[e for e in E if axis(e)]
    if AX:   # the other axis too, when only one of them carries its letter
        E=[e for e in E if e not in AX and not(not e[4] and len(e[2])<=3 and num(ms[e[0]][2],'stroke-width',1)<=num(ms[AX[0][0]][2],'stroke-width',1)<1.6 and min(abs(e[2][0][0]-e[2][-1][0]),abs(e[2][0][1]-e[2][-1][1]))<1 and any(any(d(P,t)<9 for t in A) for P in(e[2][0],e[2][-1])))]
    lines=[e for e in E if not e[4]]
    ends=lambda e,f:any(d(P,Q)<2 for P in(f[2][0],f[2][-1]) for Q in[e])
    side=[e for e in lines if e[1] in('line','path') and all(any(ends(P,f) for f in lines if f is not e) for P in(e[2][0],e[2][-1]))]
    one=(not axes and len(lines)>=3) or len(E)>9
    n=0
    def joined(e,f):
        if e[1] in('circle','ellipse') or f[1] in('circle','ellipse'):return False
        if not(e[4] and f[4]):return False
        near=lambda u,v:abs(u-v)<2.5
        a,b=e[3],f[3]
        if near(a[1],b[1]) and near(a[3],b[3]) and (a[2]<=b[0]+3 or b[2]<=a[0]+3):return True
        if near(a[0],b[0]) and near(a[2],b[2]) and (a[3]<=b[1]+3 or b[3]<=a[1]+3):return True
        for i,j in((0,0),(0,-1),(-1,0),(-1,-1)):   # one curve drawn in two pieces: ends meet with one direction
            P,Q=e[2][i],f[2][j]
            if abs(P[0]-Q[0])<2 and abs(P[1]-Q[1])<2:
                P2=e[2][1 if i==0 else -2];Q2=f[2][1 if j==0 else -2]
                u=(P[0]-P2[0],P[1]-P2[1]);v=(Q2[0]-Q[0],Q2[1]-Q[1]);l=((u[0]**2+u[1]**2)*(v[0]**2+v[1]**2))**.5
                if l and (u[0]*v[0]+u[1]*v[1])/l>.9:return True
        return False
    for k,e in enumerate(E):
        if one:e[5]=PAL[0] if not e[4] or not any(x[4] for x in E) or not lines else PAL[1];continue
        for f in E[:k]:
            if joined(e,f) or (e in side and f in side):e[5]=f[5];break
        if e[5] is None:e[5]=PAL[n%5];n+=1
    col={e[0]:e[5] for e in E};out=[];last=0
    for i,m in enumerate(ms):
        g=m[0]
        if i in col:g=STK.sub(f'stroke="{col[i]}"',g)
        elif 'dasharray' in m[2]:g=STK.sub('stroke="#64748b"',g)
        out+=[s[last:m.start()],g];last=m.end()
    return ''.join(out)+s[last:]

PAL=['#1d4ed8','#d62828','#15803d','#b45309','#7c3aed']
def slanted(s):
    """a slanted black line drawn thicker than the axes is a curve, never an axis (steep lines that end near an arrowhead)"""
    if '#1d4ed8' not in s:return s
    L=re.findall(r'<line [^>]*>',s);g=lambda t,a,d=0:float((re.search(r'\b'+a+r'="([-\d.]+)"',t) or [0,d])[1])
    st=lambda t:'dash' not in t and re.search(r'stroke="(black|#000|#000000|#111)"',t)
    thin=[g(t,'stroke-width',1) for t in L if st(t) and min(abs(g(t,'x1')-g(t,'x2')),abs(g(t,'y1')-g(t,'y2')))<.6 and abs(g(t,'x1')-g(t,'x2'))+abs(g(t,'y1')-g(t,'y2'))>60]
    if not thin:return s
    for t in L:
        dx,dy=abs(g(t,'x1')-g(t,'x2')),abs(g(t,'y1')-g(t,'y2'))
        if st(t) and min(dx,dy)>6 and dx+dy>50 and g(t,'stroke-width',1)>min(thin)+.25:
            free=[c for c in PAL if c not in s] or PAL
            s=s.replace(t,re.sub(r'stroke="[^"]+"','stroke="'+free[0]+'"',t,count=1),1)
    return s


if __name__ == '__main__':
    f = sys.argv[1]; F = json.load(open(f, encoding='utf-8')); n = 0
    for k in sys.argv[2:] or F:
        s = F[k].get('svg', '') if isinstance(F[k], dict) else ''
        if '<svg' not in s or 'data:image' in s or '#1d4ed8' in s: continue
        r = slanted(recolor(s)); n += r != s; F[k]['svg'] = r
    json.dump(F, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(n, 'figures coloured')
