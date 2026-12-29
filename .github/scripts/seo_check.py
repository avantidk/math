#!/usr/bin/env python3
"""SEO check of every public page (owner, 29 Dec 2026): run it in the root of the repository. It only reads."""
import os,re,json,glob,collections,html
from multiprocessing import Pool
SITE='https://unkganit.com'
def one(f):
    t=open(f,encoding='utf-8',errors='replace').read(); h=t[:t.find('</head>')]
    g=lambda p,s=h:(re.search(p,s,re.S) or [None,None])[1]
    body=t[t.find('<body'):]; main=body
    m=re.search(r'<main.*?</main>',body,re.S); txt=re.sub(r'<script.*?</script>|<[^>]+>',' ',m[0] if m else body,flags=re.S)
    ld=[];bad=0
    for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>',t,re.S):
        try: ld.append(json.loads(x))
        except Exception: bad+=1
    types=re.findall(r'"@type":\s*"(\w+)"',json.dumps(ld))
    imgs=re.findall(r'<img\b[^>]*>',body); hs=[int(x) for x in re.findall(r'<h([1-6])\b',body)]
    return dict(f=f,refresh='http-equiv="refresh"' in h,title=html.unescape(g(r'<title>(.*?)</title>') or ''),desc=html.unescape(g(r'<meta name="description" content="([^"]*)"') or ''),canon=g(r'<link rel="canonical" href="([^"]*)"'),robots=g(r'<meta name="robots" content="([^"]*)"') or '',lang='<html lang=' in t[:300],vp='name="viewport"' in h,og={k:bool(re.search(f'property="og:{k}"',h)) for k in('title','description','image','url','type')},tw='twitter:card' in h,h1=hs.count(1),skip=any(b-a>1 for a,b in zip(hs,hs[1:])),words=len(txt.split()),ldbad=bad,types=types,noalt=sum('alt=' not in i for i in imgs),nodim=sum('width=' not in i for i in imgs),links=set(re.findall(r'<a\b[^>]*href="([^"]*)"',body)),size=len(t),ldurls=set(re.findall(SITE+r'[^"\\ ]*',json.dumps(ld))))
if __name__=='__main__':
    fs=[f for f in glob.glob('**/*.html',recursive=True) if not f.startswith(('node_modules','qb/','vendor','.git'))]
    R=Pool(4).map(one,fs,chunksize=100); addr=lambda f:'/' if f=='index.html' else '/'+f[:-5]
    P={addr(r['f']):r for r in R}
    live={u:r for u,r in P.items() if not r['refresh']}; idx={u:r for u,r in live.items() if 'noindex' not in r['robots']}
    print('files',len(R),'redirects',len(R)-len(live),'indexable',len(idx),'noindex live',len(live)-len(idx))
    grp=lambda u:u.split('/')[1] or 'home'
    def rep(n,L,k=6):
        L=list(L)
        if L: print(f'\n## {n}: {len(L)}',dict(collections.Counter(grp(x if isinstance(x,str) else x[0]) for x in L).most_common(8))); [print('   ',x) for x in L[:k]]
    rep('noindex live',[u for u in live if u not in idx])
    rep('no title',[u for u,r in idx.items() if not r['title']]); rep('no desc',[u for u,r in idx.items() if not r['desc']])
    rep('title>70',[(u,len(r['title']),r['title']) for u,r in idx.items() if len(r['title'])>65 and grp(u)!='q']); rep('q title>80',[(u,len(r['title'])) for u,r in idx.items() if len(r['title'])>80 and grp(u)=='q'])
    rep('desc length',[(u,len(r['desc']),r['desc']) for u,r in idx.items() if not 70<=len(r['desc'])<=165])
    self_={u for u,r in idx.items() if r['canon']==SITE+(u if u!='/' else '/')}
    rep('canonical not itself',[(u,r['canon']) for u,r in idx.items() if u not in self_])
    rep('canonical target missing',[(u,r['canon']) for u,r in idx.items() if u not in self_ and (r['canon'] or '').replace(SITE,'') not in self_])
    for key in('title','desc'):
        c=collections.defaultdict(list)
        for u in self_: c[idx[u][key]].append(u)
        rep('dup '+key,[(v[0],len(v),k[:80],v[1]) for k,v in c.items() if len(v)>1])
    rep('h1!=1',[(u,r['h1']) for u,r in idx.items() if r['h1']!=1]); rep('heading skip',[u for u,r in idx.items() if r['skip']])
    rep('no lang/viewport',[u for u,r in idx.items() if not(r['lang'] and r['vp'])]); rep('og missing',[(u,[k for k,v in r['og'].items() if not v]) for u,r in idx.items() if not all(r['og'].values())]); rep('no twitter',[u for u,r in idx.items() if not r['tw']])
    rep('bad ld',[u for u,r in idx.items() if r['ldbad']]); rep('no ld',[u for u,r in idx.items() if not r['types']]); rep('no breadcrumb',[u for u,r in idx.items() if 'BreadcrumbList' not in r['types'] and u!='/'])
    rep('no alt',[(u,r['noalt']) for u,r in idx.items() if r['noalt']]); rep('img no size',[(u,r['nodim']) for u,r in idx.items() if r['nodim']])
    rep('thin <120 words',[(u,r['words']) for u,r in idx.items() if r['words']<120 and grp(u)!='q']); rep('thin q <40',[(u,r['words']) for u,r in idx.items() if r['words']<40 and grp(u)=='q']); rep('big >300KB',[(u,r['size']//1024) for u,r in idx.items() if r['size']>300000])
    inl=collections.Counter(); red=collections.Counter(); miss=collections.Counter(); slash=collections.Counter()
    for u,r in live.items():
        for l in r['links']:
            l=html.unescape(l); 
            if l.startswith(SITE): l=l[len(SITE):] or '/'
            if not l.startswith('/') or l.startswith('//'): continue
            p=re.split('[?#]',l)[0]; 
            if p!='/' and p.endswith('/'): slash[(p,u)]+=1; p=p.rstrip('/')
            if p in P:
                if P[p]['refresh']: red[(p,u)]+=1
                elif p!=u: inl[p]+=1
            elif not os.path.exists('.'+p): miss[(p,u)]+=1
    rep('links to redirects',[k for k in red]); rep('missing links',list(miss)); rep('slash links',list(slash))
    rep('orphans (no plain link)',[u for u in self_ if not inl[u]])
    sm=collections.Counter(); 
    for f in glob.glob('sitemap*.xml'):
        for l in re.findall(r'<loc>(.*?)</loc>',open(f).read()):
            if not l.endswith('.xml'): sm[l.replace(SITE,'') or '/']+=1
    print('\nsitemap urls',sum(sm.values()),'distinct',len(sm)); rep('in sitemap, not self-canonical page',[u for u in sm if u not in self_]); rep('listed twice',[u for u,n in sm.items() if n>1]); rep('indexable non-q not in sitemap',[u for u in self_ if u not in sm and grp(u)!='q'])
    bl=collections.Counter()
    for u,r in idx.items():
        for l in r['ldurls']:
            p=re.split('[?#]',l[len(SITE):])[0]
            if p!='/' and p and (p.endswith('/') or (p in P and P[p]['refresh']) or (p not in P and not os.path.exists('.'+p))): bl[(p,)]+=1
    rep('ld urls wrong',[(k[0],n) for k,n in bl.most_common()])
    print(collections.Counter(t for r in idx.values() for t in set(r['types'])).most_common(20))
