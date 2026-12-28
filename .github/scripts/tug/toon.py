"""The cartoon cast of the games: big heads, large eyes, chunky hair, smooth limbs. Skeleton, inverse kinematics and poses are those of people.py; the shapes
are all made here (each frame anew around the posed joints), so no human body data is drawn."""
from people import *
from mathutils import Matrix
HX,HY,HZ=.172,.165,.182
def headR(d):
    """distance of the surface of the head from its centre in direction d (n x 3, unit; front = -y)"""
    r=1/np.sqrt((d[:,0]/HX)**2+(d[:,1]/HY)**2+(d[:,2]/HZ)**2); lo=np.clip(-d[:,2],0,1); fr=np.clip(-d[:,1],0,1)
    r=r*(1-.10*lo**2*(np.abs(d[:,0])**1.0)*1.6)*(1+.055*fr*np.exp(-((d[:,2]+.38)/.28)**2)); return r*(1-.03*np.clip(d[:,1],0,1)*lo)
def surf(x,z,off=0):
    """points of the face at (x, z), lifted by off"""
    x=np.atleast_1d(np.asarray(x,float));z=np.broadcast_to(np.asarray(z,float),x.shape); a=np.zeros_like(x);b=np.full_like(x,.3)
    for _ in range(26):
        m=(a+b)/2; p=np.stack([x,-m,z],1); l=np.linalg.norm(p,axis=1); ins=l<headR(p/l[:,None]); a=np.where(ins,m,a); b=np.where(ins,b,m)
    p=np.stack([x,-(a+b)/2,z],1); n=p/np.array([HX,HY,HZ])**2; n/=np.linalg.norm(n,axis=1)[:,None]; return p+n*np.broadcast_to(np.asarray(off,float),x.shape)[:,None]
def loft(P,X,Y,ra,rb,n=20,cap=True,pw=1):
    """a closed tube: centres P, axes X and Y, half widths ra, rb"""
    P=np.asarray(P,float); m=len(P); a=np.arange(n)*2*math.pi/n; v=[];c,s=np.cos(a),np.sin(a)
    for i in range(m): v.append(P[i]+np.outer(c*ra[i],X[i])+np.outer(s*rb[i],Y[i]))
    f=[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(m-1) for j in range(n)]; v=np.concatenate(v)
    if cap: f+=[list(range(n))[::-1],[(m-1)*n+j for j in range(n)]]
    return v,f
def limb(P,r,n=16,ends=True,sub=7,sm=.35):
    """a round tube through the joints P with soft bends; r = radius along it"""
    P=[np.asarray(p,float) for p in P]; pts=[P[0]]
    for i in range(1,len(P)-1):
        a=P[i]+(P[i-1]-P[i])*sm; b=P[i]+(P[i+1]-P[i])*sm; q=np.linspace(0,1,sub); pts+=[(1-t)**2*a+2*t*(1-t)*P[i]+t*t*b for t in q]
    pts.append(P[-1]); L=[pts[0]]
    for a,b in zip(pts,pts[1:]):
        k=max(1,int(np.linalg.norm(b-a)/.03)); L+=[a+(b-a)*(j+1)/k for j in range(k)]
    C=np.array(L); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; s/=s[-1]; R=np.interp(s,np.linspace(0,1,len(r)),r)
    if ends:   # round ends
        for e in(0,1):
            c,q=(C[0],C[0]-C[1]) if e==0 else (C[-1],C[-1]-C[-2]); q=n_(q); w=R[0] if e==0 else R[-1]; A=[(c+q*w*math.sin(t),w*math.cos(t)) for t in np.linspace(.35,1.45,5)]
            if e==0: C=np.r_[[x[0] for x in A[::-1]],C]; R=np.r_[[x[1] for x in A[::-1]],R]
            else: C=np.r_[C,[x[0] for x in A]]; R=np.r_[R,[x[1] for x in A]]
    T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; x=n_(np.cross(T[0],[.31,.9,.2])); X=[]
    for t in T: x=n_(x-t*np.dot(x,t)); X.append(x)
    X=np.array(X); return loft(C,X,np.cross(T,X),R,R,n)
def ell(c,R,A=None,n=28,m=18,pw=2.):
    v=[];
    for i in range(m+1):
        for j in range(n): a=math.pi*i/m;q=2*math.pi*j/n; d=np.array([math.sin(a)*math.cos(q),math.sin(a)*math.sin(q),math.cos(a)]); r=(np.abs(d)**pw).sum()**(-1/pw); v.append(d*r)
    v=np.array(v)*np.array(R); v=v if A is None else v@np.asarray(A).T
    return v+np.asarray(c),[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(m) for j in range(n)]
def join(L):
    v=[];f=[];b=0
    for a,q in L: v.append(np.asarray(a)); f+=[[i+b for i in x] for x in q]; b+=len(a)
    return np.concatenate(v),f
def disc(fn,nr=9,n=40):
    """a patch: fn(rho 0..1, angle) -> points"""
    r=np.repeat(np.linspace(0,1,nr+1)[1:],n); a=np.tile(np.arange(n)*2*math.pi/n,nr); v=fn(np.r_[0,r],np.r_[0,a]); f=[[0,1+j,1+(j+1)%n] for j in range(n)]+[[1+i*n+j,1+(i+1)*n+j,1+(i+1)*n+(j+1)%n,1+i*n+(j+1)%n] for i in range(nr-1) for j in range(n)]; return v,f
def fused(name,voxel=.008,smooth=6,fac=.5):
    """an object whose closed parts melt into one smooth shape"""
    me=bpy.data.meshes.new(name); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); d=o.modifiers.new('r','REMESH'); d.mode='VOXEL'; d.voxel_size=voxel; d.use_smooth_shade=True; s=o.modifiers.new('m','SMOOTH'); s.iterations=smooth; s.factor=fac; return o
def bake(parts,voxel=.008,smooth=6,fac=.5):
    o=fused('t',voxel,smooth,fac); v,f=join(parts); o.data.from_pydata(v.tolist(),[],f); ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m=ev.to_mesh(); r=np.array([x.co[:] for x in m.vertices]),[list(x.vertices) for x in m.polygons]; ev.to_mesh_clear(); bpy.data.objects.remove(o); return r
MOODS=('set','joy','pull','drag','fall','calm')
class Toon(Person):
    def build(s):
        c=s.c; H=s.head; k=s.k; s.dyn=[]; s.moodo={}; fem=c['g']=='female'; s.big=c.get('head',1.20); B=s.big
        s.hc=np.array([0,-.012,.128*B]); s.cen=H['head']+s.hc; s.eye=s.cen.copy(); s.top=s.cen[2]+HZ*B; s.yf=s.cen[1]-HY*B; s.yb=s.cen[1]+HY*B
        sk=np.array(srgb(c['skin'])); skin,_,b=mat('skin',tuple(sk),.42,.22); b.inputs['Subsurface Radius'].default_value=(.05,.02,.012); b.inputs['Coat Weight'].default_value=.12; b.inputs['Coat Roughness'].default_value=.35; s.skin=skin
        hair,_,_=mat('hair',srgb(c['hair']),.5,Coat_Weight=.15,Coat_Roughness=.4); wh,_,_=mat('ew',(.93,.93,.93),.12,Coat_Weight=1.); ir,_,_=mat('iris',srgb(c.get('iris','#5b3218')),.12,Coat_Weight=1.); bl,_,_=mat('pup',(.008,.006,.006),.08,Coat_Weight=1.); gl,_,g=mat('hi',(1,1,1),.3); g.inputs['Emission Color'].default_value=(1,1,1,1); g.inputs['Emission Strength'].default_value=1.2
        lip,_,_=mat('mouth',srgb('#6b1620'),.4); lipl,_,_=mat('lipl',tuple(sk*np.array([.45,.25,.24])),.5); te,_,_=mat('teeth',(.92,.92,.9),.25); to,_,_=mat('tongue',srgb('#e8606a'),.4); blush,_,_=mat('blush',tuple(np.minimum(1,sk*np.array([1.12,.72,.68]))),.5); trim,_,_=mat('trim',(.9,.9,.9),.6); s.trim=trim
        hb=lambda name,vf,m,mood=None,tint=0:s.rigid(name,vf,m,mood,tint)
        # head, ears, nose
        v,f=ell((0,0,0),(1,1,1),n=64,m=40); d=v/np.linalg.norm(v,axis=1)[:,None]; hv=d*headR(d)[:,None]; ears=[ell((x*HX*.985,.012,-.012),(.022,.034,.044),rot(UP,x*.5)) for x in(-1,1)]
        nose=ell(surf(0,-.030,.004)[0],(.021,.020,.0165)); hb('head',bake([(hv,f),nose,*ears],.006,5),skin)
        hb('earin',join([ell((x*HX*1.045,.004,-.012),(.010,.020,.028),rot(UP,x*.5)) for x in(-1,1)]),blush)
        ex,ez=.064,.018; ew,eh=(.0435,.053) if fem else (.041,.050)
        E=lambda sx,cx,cz,w,h,o0,dome:disc(lambda r,a:surf(sx*ex+cx+w*r*np.cos(a),ez+cz+h*r*np.sin(a),o0+dome*np.sqrt(np.clip(1-r*r,0,1))))
        gx=.006
        for m in MOODS:
            wide={'joy':1.0,'drag':1.10,'pull':.80,'fall':1.05,'set':.96,'calm':.97}[m]; shut=False; h=eh*wide
            for sx in(-1,1):
                hb('eyew',E(sx,0,0,ew,h,.0005,.0130),wh,m); q=-gx*sx*.8
                hb('iris',E(sx,q,-.002,.0275,.0315*min(1,wide),.0118,.0035),ir,m); hb('pup',E(sx,q,-.002,.0160,.0195*min(1,wide),.0140,.0030),bl,m); hb('hi',join([E(sx,q+.0085,.0105,.0072,.0080,.0165,.002),E(sx,q-.009,-.012,.0036,.0040,.0165,.001)]),gl,m)
                # upper lid and lash line
                lid={'set':.52,'joy':.70,'pull':.30,'drag':.95,'fall':.95,'calm':.62}[m]; sl={'set':-.22,'pull':-.35,'drag':.25,'fall':.25}.get(m,0.)*sx
                def cut(r,a,lo=lid,sl=sl):
                    x=r*np.cos(a)*1.10; z=r*np.sin(a)*1.10; zz=lo+sl*-x; z=np.maximum(z,zz); z=np.where(x*x+zz*zz>1.21,np.sqrt(np.clip(1.21-x*x,0,1.21)),z); return x,z
                hb('lid',disc(lambda r,a:(lambda x,z:surf(sx*ex+ew*x,ez+h*z,.0008+.0165*np.sqrt(np.clip(1.21-x*x-z*z,0,1.21)/1.21)))(*cut(r,a)),12,56),skin,m)
                t=np.linspace(-1.02,1.02,22); zz=lid+sl*-t; ze=np.minimum(zz,np.sqrt(np.clip(1.04-t*t,0,9))); p=surf(sx*ex+ew*t,ez+h*ze,.0035+.0135*np.sqrt(np.clip(1.06-t*t-ze*ze,0,1))); hb('lash',limb(p,[.0022,.0050 if fem else .0036,.0050 if fem else .0036,.0022] ,8,sm=.5,sub=2),bl,m)
                if fem:
                    o=np.array([sx*ex+sx*ew*.96,0,ez+h*min(lid,.25)]); L=[]
                    for q_,l in((.15,.016),(.6,.017)): a=surf(o[0]-sx*.002*q_*3,o[2]+q_*.017,.004)[0]; L.append(limb([a,a+np.array([sx*l*math.cos(q_),-.004,l*math.sin(q_)+.003])],[.0030,.0008],8))
                    hb('lashes',join(L),bl,m)
                bz,tl,arc={'set':(.078,-.30,.010),'joy':(.096,.10,.016),'pull':(.068,-.48,.008),'drag':(.096,.42,.008),'fall':(.100,.50,.010),'calm':(.084,.0,.013)}[m]; t=np.linspace(-1,1,9); w=.034; hb('brow',limb(surf(sx*ex+w*t,ez+bz+w*t*sx*tl*-1*-1*1.0*(1)+arc*(1-t*t)*(1),.004),[.0035,.0078,.0082,.0040] if fem else [.0050,.0105,.0110,.0055],10,sm=.5,sub=2),hair,m)
            mz=-.082
            def curve(w,up,n=17): t=np.linspace(-1,1,n); return w*t,mz+up*(t*t-.4)
            if m in('set','calm'):
                x,z=curve(.036 if m=='set' else .044,.012 if m=='set' else .020); hb('mouth',limb(surf(x+(.004 if m=='set' else 0),z,.0012),[.0022,.0044,.0044,.0022],8,sm=.5,sub=2),lipl,m)
            else:
                W_,U_,D_={'joy':(.060,.013,.058),'pull':(.046,.004,.026),'drag':(.026,-.012,.032),'fall':(.030,-.014,.040)}[m]
                def mouth(r,a,sh=1.,o=.0018):
                    x=np.cos(a)*r; zt=U_*(x*x-.4)+.010; s_=np.sin(a)*r; zb=-D_*np.sqrt(np.clip(1-x*x,0,1))**.8; z=np.where(s_>=0,zt*np.clip(s_/np.sqrt(np.clip(1-x*x,1e-4,1)),0,1)+0*x,zb*np.clip(-s_/np.sqrt(np.clip(1-x*x,1e-4,1)),0,1)+0*x); return surf(W_*x*sh,mz+z*sh+(0),o)
                hb('mouthrim',disc(lambda r,a:mouth(r,a,1.10,.0012)),lipl,m); hb('mouth',disc(lambda r,a:mouth(r,a)),lip,m)
                if m in('joy','pull'):
                    q=.36 if m=='joy' else .98; hb('teeth',disc(lambda r,a:(lambda x,s_:surf(W_*.90*x,mz+np.where(s_>=0,(U_*(x*x-.4)+.008)*s_/np.sqrt(np.clip(1-x*x,1e-3,1)),D_*q*s_*(1-.25*x*x)),.0030))(np.cos(a)*r,np.sin(a)*r)),te,m)
                    if m=='pull': hb('gap',limb(surf(np.linspace(-.038,.038,9),mz-.006,.0036),[.0012,.0012],6,sm=.5,sub=2),lipl,m)
                if m=='joy': hb('tongue',disc(lambda r,a:surf(.030*r*np.cos(a),mz-D_*.72+.014*r*np.sin(a),.0030+.003*np.sqrt(1-np.clip(r,0,1)**2))),to,m)
        hb('blush',join([disc(lambda r,a:surf(x*.108+.024*r*np.cos(a),-.052+.015*r*np.sin(a),.0010*(1-r)+.0002)) for x in(-1,1)]),blush)
        s.hairdo(hair,trim)
        # hands: rest shape around the joints, moved with the finger bones
        # moving parts
        s.jm,nt,b=mat('jersey',(.62,.62,.62),.62); b.inputs['Sheen Weight'].default_value=.3
        s.shirt=s.live('jersey',s.jm,.0115,9); s.shirt.pass_index=1; s.jersey=s.shirt
        s.pants=s.live('pants',mat('pants',srgb(c.get('pants','#f3f4f7')),.65)[0],.0115,7); s.pants.pass_index=2
        s.arms=s.live('arms',skin,.009,5); s.legs=s.live('legs',skin if c.get('shorts') else s.pants.data.materials[0],.010,4); s.cuffs=s.live('cuffs',trim,.006,3); s.socks=s.live('socks',mat('sock',(.9,.9,.9),.8)[0],.008,3)
        # shoes
        up,_,_=mat('shoe',srgb(c.get('shoe','#e8e8ea')),.4,Coat_Weight=.3); so,_,_=mat('sole',(.93,.93,.92),.5); s2,_,_=mat('sh2',srgb(c.get('shoe2','#30343c')),.45)
        for sd,sg in(('l',1),('r',-1)):
            a=H['foot_'+sd]; bx,by=H['ball_'+sd][:2]; cx=(a[0]+bx)/2; q=lambda x,y,z:np.array([cx+x,y,z]); he=a[1]+.045; to_=by-.080; my=(he+to_)/2; ln=(he-to_)/2
            def put(nm,v,f,m): W_=np.zeros((len(v),len(ORDER))); bl=np.clip((by+.03-v[:,1])/.05,0,1); W_[:,ORDER.index('ball_'+sd)]=bl; W_[:,ORDER.index('foot_'+sd)]=1-bl; s.add(nm,v,f,W_,[m])
            v,f=bake([ell(q(0,to_+.062,.050),(.058,.070,.044)),ell(q(0,my+.005,.050),(.050,ln*.95,.040)),ell(q(0,he-.045,.066),(.047,.052,.056)),ell(q(0,he-.048,.105),(.043,.046,.040))],.007,6); v[:,2]=np.maximum(v[:,2],.014); put('shoe',v,f,up)
            v,f=bake([ell(q(0,to_+.060,.018),(.063,.076,.017),pw=3),ell(q(0,my,.018),(.054,ln*1.0,.017),pw=3),ell(q(0,he-.045,.018),(.054,.058,.017),pw=3)],.006,3); put('sole',v,f,so)
            L=[]; 
            for y,z in((to_+.105,.090),(to_+.128,.101),(to_+.151,.112)): t=np.linspace(-.9,.9,7); L.append(limb([q(.040*x,y,z-.016*x*x) for x in t],[.0055,.0055],8))
            v,f=join(L); put('lace',v,f,trim)
            v,f=join([limb([q(x*.050,he-.090,.034),q(x*.052,he-.115,.072)],[.007,.007],8) for x in(-1,1)]+[limb([q(x*.050,he-.120,.034),q(x*.052,he-.140,.066)],[.007,.007],8) for x in(-1,1)]); put('mark',v,f,s2)
        s.hv=np.zeros((1,3))
    def rigid(s,name,vf,m,mood=None,tint=0,bone='head'):
        v=np.asarray(vf[0])*s.big+s.cen; W_=np.zeros((len(v),len(ORDER))); W_[:,ORDER.index(bone)]=1; o=s.add(name,v,vf[1],W_,[m]); o.pass_index=tint
        if mood: s.moodo.setdefault(mood,[]).append(o)
        return o
    def live(s,name,m,voxel,smooth):
        o=fused(name,voxel,smooth); o.data.materials.append(m); s.objs.append((o,None,None,None)); return o
    def hairdo(s,hm,trim):
        st=s.c['style']; r=np.random.default_rng(s.c.get('seed',1)); hb=s.rigid
        def cap(line,th,vol=1.):   # a thick shell over the skull above the hair line
            v,f=ell((0,0,0),(1,1,1),n=72,m=48); d=v/np.linalg.norm(v,axis=1)[:,None]; fr=(1-(-d[:,1]))/2; z0=line(fr,d); up=np.clip((d[:,2]-z0)/.10,0,1); rr=headR(d)*vol; o=np.where(up>0,rr+th*np.sqrt(up)*(1+.25*np.clip(d[:,2],0,1)),rr*.90); return d*o[:,None],f
        def lock(a,b,c_,w,flat=.55,tip=.12):   # one chunky lock a -> b -> c
            P=[(1-t)**2*np.array(a)+2*t*(1-t)*np.array(b)+t*t*np.array(c_) for t in np.linspace(0,1,9)]; P=np.array(P); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=P/np.linalg.norm(P,axis=1)[:,None]; X=np.cross(T,N); X/=np.linalg.norm(X,axis=1)[:,None]+1e-9; Y=np.cross(X,T); t=np.linspace(0,1,9); R=w*np.interp(t,[0,.35,1],[.75,1,tip]); return loft(P,X,Y,R,R*flat,12)
        on=lambda az,el,o=0.:(lambda d:d*(headR(d[None])[0]+o))(np.array([math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)]))
        boy=lambda fr,d:np.interp(fr,[0,.18,.36,.46,.54,.62,.8,1],[.62,.58,.40,.12,-.02,-.30,-.52,-.55]); girl=lambda fr,d:np.interp(fr,[0,.12,.30,.44,.52,.62,.8,1],[.70,.66,.46,.20,.02,-.32,-.55,-.58]); L=[]
        if st=='short':
            L=[cap(boy,.020)]; 
            for a in np.linspace(-1.1,1.1,7): L.append(lock(on(a*.8,1.05,.012),on(a*.95,.86,.060),on(a*1.0+.18,.66,.040+.012*r.random()),.042))
            for i in range(16): a=r.uniform(1.0,5.3);e=r.uniform(.45,1.3); L.append(lock(on(a,e,.008),on(a,e-.10,.045),on(a+r.normal(0,.1),e-.32,.034),.040))
        elif st=='side':
            L=[cap(boy,.022)]; 
            for i,a in enumerate(np.linspace(-.85,1.05,7)): L.append(lock(on(-.55,1.02,.014),on(a*.55-.05,1.05,.085),on(a+.25,.66-.03*abs(a),.034),.050))
            for i in range(12): a=r.uniform(1.3,5.0);e=r.uniform(.5,1.25); L.append(lock(on(a,e,.008),on(a+.1,e-.1,.045),on(a+.15,e-.34,.028),.042))
        elif st=='crop':
            L=[cap(boy,.018)]
            for i in range(26): a=r.uniform(0,6.28);e=math.asin(r.uniform(.62,1)); p=on(a,e,.004); L.append(lock(p,p*1.10,on(a,e-.02,.050)+np.array([0,-.012,.01]),.030,.9,.3))
            for a in np.linspace(-.8,.8,7): p=on(a,.72,.006); L.append(lock(p,p*1.10+np.array([0,-.005,.012]),on(a,.80,.056),.026,.9,.25))
        elif st=='curly':
            L=[cap(boy,.022)]
            for i in range(75):
                a=r.uniform(0,6.28);e=math.asin(r.uniform(.28,1)); 
                if e<np.interp(abs((a+math.pi)%(2*math.pi)-math.pi),[0,1,1.5,2.2,3.2],[.66,.45,.2,.0,-.1]): continue
                L.append(ell(on(a,e,.030),(r.uniform(.026,.038),)*3,n=14,m=9))
        else:
            L=[cap(girl,.018)]
            for sg,A in((1,(.15,.45,.8,1.15)),(-1,(.05,.35,.7,1.05))):    # fringe swept to both sides from a parting
                for q in A: L.append(lock(on(.08,1.12,.012),on(sg*q*.62,.98,.060),on(sg*(q+.42),.60-.30*q,.020),.040))
            if st=='bob':
                for a in np.linspace(1.0,2*math.pi-1.0,17): q=on(a,.45,.012); e=on(a,-.62,.040+.012*math.sin(a*7)); L.append(lock(q,on(a,-.05,.072),e,.052,.6,.45))
            else:
                for sg in(-1,1): L.append(lock(on(sg*1.0,.45,.010),on(sg*1.18,.12,.022),on(sg*1.25,-.22,.012),.020,.6,.15))
            if st in('pony','bun'): 
                t0=on(math.pi,.55,.020)
                if st=='bun': L.append(ell(on(math.pi,.80,.060),(.072,.066,.068))); s.tie=join([limb([on(math.pi,.80,.022)+rot(on(math.pi,.80),a)@(n_(np.cross(on(math.pi,.80),LEFT))*.050) for a in np.linspace(0,6.283,17)],[.011,.011],8,sm=.5,sub=2)])
        hv=bake(L,.0065,5,.5)
        if s.c.get('flat'): w=np.clip((hv[0][:,2]-.0)/.07,0,1)[:,None]; hv=(hv[0]*(1-.17*s.c['flat']*w),hv[1])   # under a helmet or a hat
        hb('hair',hv,hm); s.tails=[]
        def tail(root,pts,w,name):   # hangs down whatever the head does; pts relative to the root
            P=np.array([root+np.array(p) for p in pts]); v,f=bake([limb(P,w,16,sm=.5)],.007,3); o=s.rigid(name,(v,f),hm); s.tails.append((o,(np.asarray(root)*s.big+s.cen)))
        ring=lambda c,ax,R,w:limb([np.asarray(c)+rot(ax,a)@(n_(np.cross(ax,[1,.2,.1]))*R) for a in np.linspace(0,6.283,17)],[w,w],8,sm=.5,sub=2)
        if st=='pony': rt=on(math.pi,.60,.016); tail(rt,[(0,0,0),(0,.075,.030),(0,.120,-.045),(0,.118,-.150),(0,.085,-.260)],[.026,.055,.066,.054,.012],'hairtail'); hb('tie',ring(rt+np.array([0,.022,.010]),n_(np.array([0,1,.35])),.030,.012),trim,None,1)
        if st=='bun': hb('tie',s.tie,trim,None,1)
        if st=='braid':
            for sg in(-1,1):
                rt=on(sg*1.95,-.20,.010); P=[(0,0,0),(sg*.028,.010,-.05),(sg*.034,.004,-.11),(sg*.030,-.004,-.17),(sg*.026,-.008,-.225)]; q=[ell(rt+np.array([sg*.012+sg*.018*min(1,i/2)+sg*.010*(-1)**i,.004,-.012-.034*i]),(.034-.0022*i,.032-.002*i,.027),n=18,m=12) for i in range(6)]; v,f=bake(q,.006,3); o=s.rigid('hairtail',(v,f),hm); s.tails.append((o,rt*s.big+s.cen))
                bow=rt+np.array([sg*.032,.004,-.012-.034*5.9]); o=s.rigid('bow',join([ell(bow,(.020,.020,.012)),limb([bow,bow+np.array([sg*.012,-.012,-.040])],[.010,.018],10)]),trim,None,1); s.tails.append((o,rt*s.big+s.cen))
        if s.c.get('band'):
            t=np.linspace(0,2*math.pi,60); f_=lambda a,o:on(a,.47+.0*math.cos(a),o); v=np.concatenate([[f_(a,.026)*1+np.array([0,0,z]) for a in t[:-1]] for z in(-.018,.018)]+[[f_(a,.034)+np.array([0,0,z]) for a in t[:-1]] for z in(.012,-.012)]); n=59; f=[[i*n+j,i*n+(j+1)%n,((i+1)%4)*n+(j+1)%n,((i+1)%4)*n+j] for i in range(4) for j in range(n)]; hb('band',(v,f),trim,None,1)
    # ---- each frame
    def pose(s,p):
        p=dict(p)
        for sd,sg in(('l',1),('r',-1)):   # raised hands pass beside the big head, not through it
            a=dict(p['hand_'+sd]); q=list(a['p']); hz=s.head['head'][2]
            if q[2]>hz-.02 and 'grip' not in a and p['slean']>-.5: q[0]=p['hip'][0]+sg*max(sg*(q[0]-p['hip'][0]),.40); a['p']=q; a['elbow']=[sg*1.,.1,-.5]; p['hand_'+sd]=a
        full=s.objs; s.objs=[x for x in full if x[1] is not None]; tl={id(o) for o,_ in s.tails}; Person.pose(s,p); s.objs=full; P,Gm=s.P,s.Gm; H=s.head; c=s.c; k=s.k; gr=p.get('global'); lift=p.get('lift',0)
        def world(x):
            x=np.asarray(x,float)
            if gr is not None: x=(x-gr[1])@gr[0].T+gr[2]
            return np.stack([-x[:,1],x[:,0],x[:,2]+lift],1)+np.array(p.get('at',[0,0,0]))
        def put(o,parts):
            v,f=join(parts); me=o.data; ms=list(me.materials); me.clear_geometry(); me.from_pydata(world(v).tolist(),[],f); me.update()
        # tails: hang, swing
        y=rot(UP,p.get('yaw',0)); hr=y@rot(UP,p.get('hyaw',0)); 
        for o,b in s.tails:
            a=o.data.attributes['rest'].data; r=np.empty(len(a)*3,np.float32); a.foreach_get('vector',r); r=r.reshape(-1,3); bb=P['head']+Gm['head']@(b-H['head']); q=np.clip((b[2]+.02-r[:,2])/.05,0,1)[:,None] if 1 else 1; X=(r-H['head'])@Gm['head'].T+P['head']; Y=(r-b)@(hr@rot(LEFT,p.get('swing',0)-p.get('slean',0)*.35)).T+bb; o.data.vertices.foreach_set('co',world(X*(1-q)+Y*q).astype(np.float32).ravel()); o.data.update()
        mo=p.get('mood','set')
        for m,l in s.moodo.items():
            for o in l: o.hide_render=o.hide_viewport=m!=mo
        g=1.0+.10*(c.get('wei',.5)-.5)*4; fem=c['g']=='female'
        # shirt
        pt=[];X=[];Y=[];A=[];B=[]; Gp=Gm['pelvis']
        def ring(b,off,a,b_,q=None): R=Gm[b] if q is None else q; pt.append(P[b]+R@np.array(off)*k); X.append(R@LEFT);Y.append(R@np.array([0,1.,0]));A.append(a*g);B.append(b_*g)
        w=.94 if fem else 1.
        ring('pelvis',(0,.0,-.085),.162,.136); ring('pelvis',(0,.0,-.02),.155,.128); ring('spine_01',(0,0,.03),.142*w,.114); ring('spine_02',(0,-.004,.04),.140*w,.110); ring('spine_03',(0,-.004,.05),.146*w,.110); ring('spine_03',(0,.002,.13),.128*w,.094); ring('neck_01',(0,.004,-.012),.078,.072)
        sh=[loft(pt,X,Y,A,B,24)]; cu=[]; ar=[]
        for sd in 'lr':
            a,e,h=P['upperarm_'+sd],P['lowerarm_'+sd],P['hand_'+sd]; u=n_(e-a); ins=a+(P['spine_03']+Gm['spine_03']@np.array([0,0,.08])-a)*.35; l=np.linalg.norm(e-a); se=a+u*l*.60; sh.append(limb([ins,a,se],[.066,.064,.066],16,ends=False,sm=.25)); cu.append(limb([se-u*.012,se+u*.010],[.0705,.0705],20,ends=False))
            ar.append(limb([a+u*l*.25,e,h+n_(h-e)*.012],[.048,.046,.046,.045,.040],14))
            Gh=Gm['hand_'+sd]; m1=P['middle_01_'+sd]; d=n_(m1-h); x=n_(P['pinky_01_'+sd]-P['index_01_'+sd]); x=n_(x-d*np.dot(x,d)); S=1.22; q=lambda n,h=h:h+(P[n]-h)*S; ar.append(ell(h+(m1-h)*.66*S,(.043,.047,.024),np.stack([x,d,np.cross(x,d)],1)))
            for fi in('index','middle','ring','pinky'): j=[q(f'{fi}_0{i}_{sd}') for i in(1,2,3)]; j.append(j[2]+n_(j[2]-j[1])*.016); ar.append(limb(j,[.0165,.0160,.0145] if fi!='pinky' else [.0145,.0140,.0130],10))
            j=[q(f'thumb_0{i}_{sd}') for i in(1,2,3)]; j.append(j[2]+n_(j[2]-j[1])*.018); ar.append(limb(j,[.019,.0175,.0155],10))
        N=P['neck_01'],P['head']; ar.append(limb([N[0]-UP*.02,N[1]+Gm['head']@np.array([0,0,.045])],[.050,.050],16)); put(s.arms,ar); put(s.shirt,sh)
        R=Gm['neck_01']; col=limb([P['neck_01']+R@(np.array([math.cos(a)*.066,math.sin(a)*.062+.002,.004-.010*(math.sin(a)<0)*abs(math.sin(a))])) for a in np.linspace(0,2*math.pi,25)],[.0105,.0105],8,sm=.5,sub=2); put(s.cuffs,cu+[col])
        # shorts or trousers, legs, socks
        hipc=[P['pelvis']+Gp@np.array([0,0,z])*k for z in(.0,-.05,-.10)]; pa=[loft(hipc,[Gp@LEFT]*3,[Gp@np.array([0,1.,0])]*3,[.118*g,.130*g,.126*g],[.092*g,.106*g,.104*g],24)]; lg=[]; so=[]
        for sd in 'lr':
            a,e,h=P['thigh_'+sd],P['calf_'+sd],P['foot_'+sd]; u=n_(e-a); l=np.linalg.norm(e-a); u2=n_(h-e); a0=a+UP*.0
            if c.get('shorts'):
                t=a+u*l*.62; pa.append(limb([a0,t],[.086*g,.088*g,.096*g],20,ends=False)); lg.append(limb([a+u*l*.3,e,h+u2*.01],[.066*g,.062*g,.056,.052,.037],16)); so.append(limb([h-u2*.085,h+u2*.012],[.0450,.0430],16,ends=False)); so.append(limb([h-u2*.092,h-u2*.074],[.049,.049],16,ends=False))
            else: pa.append(limb([a0,e,h-u2*.028],[.086*g,.080*g,.070,.066,.062],20,ends=False)); so.append(limb([h-u2*.05,h+u2*.012],[.040,.040],16)); lg.append(limb([a,e],[.04,.04],10))
        put(s.pants,pa); put(s.legs,lg); put(s.socks,so)
CAST={
'b0':dict(g='male',h=1.55,skin='#c98a5e',hair='#1a100c',style='short',seed=1,shoe='#ff7a1a',shoe2='#ffffff'),
'b1':dict(g='male',h=1.58,skin='#8d5a3b',hair='#120c0a',style='curly',seed=3,shoe='#22b8d8',shoe2='#ffffff',wei=.42),
'b2':dict(g='male',h=1.52,skin='#e0a97c',hair='#2a1710',style='crop',seed=4,shoe='#b6e02a',shoe2='#2b2f38',wei=.75),
'b3':dict(g='male',h=1.60,skin='#a86f49',hair='#1a100c',style='side',seed=6,shoe='#f4f4f6',shoe2='#e2323c',band=1),
'g0':dict(g='female',h=1.52,skin='#d59a6e',hair='#20120c',style='pony',seed=2,shoe='#ff5fa2',shoe2='#ffffff',band=1),
'g1':dict(g='female',h=1.50,skin='#dda478',hair='#2a1710',style='braid',seed=5,shoe='#8a63f0',shoe2='#ffffff'),
'g2':dict(g='female',h=1.54,skin='#9a6542',hair='#150d0a',style='bob',seed=7,shoe='#ffc21a',shoe2='#2b2f38',wei=.62),
'g3':dict(g='female',h=1.56,skin='#bd8056',hair='#1a100c',style='bun',seed=8,shoe='#28c98b',shoe2='#ffffff'),
}
def look():
    """bright daylight for cartoon pictures"""
    sc=bpy.context.scene; sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.view_settings.exposure=0
def toonlights(catch=True,sun=3.0):
    sc=bpy.context.scene
    for nm,e,col,el,az,an in(('key',sun,(1,.955,.87),52,-28,.12),('rim',1.3,(.80,.90,1),38,155,.2)):
        l=bpy.data.lights.new(nm,'SUN'); l.energy=e; l.color=col; l.angle=an; o=bpy.data.objects.new(nm,l); sc.collection.objects.link(o); o.rotation_euler=(math.radians(90-el),0,math.radians(az)); l.use_shadow=nm=='key'
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; bg.inputs[1].default_value=.62; tc=nt.nodes.new('ShaderNodeTexCoord'); se=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'],se.inputs[0]); r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=0; e[0].color=(.62,.50,.40,1); e[1].position=1; e[1].color=(.62,.80,1,1); x=e.new(.5); x.color=(.95,.93,.90,1)
    m=nt.nodes.new('ShaderNodeMapRange'); m.inputs[1].default_value=-1; nt.links.new(se.outputs[2],m.inputs[0]); nt.links.new(m.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],bg.inputs[0])
    if catch: bpy.ops.mesh.primitive_plane_add(size=30); g=bpy.context.object; g.is_shadow_catcher=True; return g
