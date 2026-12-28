"""Cricket Run Chase: batters, bowlers, keeper. usage: cricket.py <name> [frames]   names: bat-b0 bat-g0 bowl-b1 bowl-g2 bowl-r0 keep-b3"""
import sys,os,time; sys.path.insert(0,'.')
from toon import *
from stage import *
from cast import CAST
import play
R0=lambda a: rot(UP,a)
SC=lambda x: np.array([-x[1],x[0],x[2]])
def mixp(a,b,u):
    if isinstance(a,dict): return {k:mixp(a.get(k,b.get(k)),b.get(k,a.get(k)),u) for k in {**a,**b}}
    if isinstance(a,str): return b if u>.5 else a
    if isinstance(a,(list,tuple,np.ndarray)): return (np.array(a,float)*(1-u)+np.array(b,float)*u).tolist()
    return a*(1-u)+b*u
def keys(K,t):
    """K = [(time, pose)...]"""
    if t<=K[0][0]: return K[0][1]
    for (a,p),(b,q) in zip(K,K[1:]):
        if t<=b: return mixp(p,q,(t-a)/(b-a))
    return K[-1][1]
# ---------- kit
def shell(p,name,bone,a,b_,r0,r1,m,front=1.9,ridges=0,n=14,mm=12,thick=.012,off=(0,0,0),tint=0):
    """a guard around the front (-y) of a limb between two rest points"""
    d=n_(b_-a); x=n_(np.cross(d,FWD)); y=np.cross(x,d); pv=[];pf=[]
    for i in range(mm+1):
        t=i/mm; c=a+(b_-a)*t+np.array(off); r=r0+(r1-r0)*t
        for j in range(n+1):
            q=(j/n-.5)*2*front/2; k=r*(1+ridges*abs(math.sin(q*4.5)))
            pv.append(c+x*math.sin(q)*k*-1+(-y if np.dot(y,FWD)<0 else y)*math.cos(q)*k)
    for i in range(mm):
        for j in range(n): q=i*(n+1)+j; pf.append([q,q+1,q+n+2,q+n+1])
    Wb=np.zeros((len(pv),len(ORDER))); Wb[:,ORDER.index(bone)]=1; o=p.add(name,np.array(pv),pf,Wb,[m]); s=o.modifiers.new('t','SOLIDIFY'); s.thickness=thick; s.offset=1; o.modifiers.new('b','SUBSURF').render_levels=1; o.pass_index=tint; return o
def ball_(p,name,bone,c,R,m,cut=None,axes=None,tint=0,n=28,mm=18):
    pv=[];pf=[]; A=np.eye(3) if axes is None else axes
    for i in range(mm+1):
        for j in range(n): a=math.pi*i/mm;q=2*math.pi*j/n; d=np.array([math.sin(a)*math.sin(q),-math.sin(a)*math.cos(q),math.cos(a)]); pv.append(d)
    pv=np.array(pv)
    for i in range(mm):
        for j in range(n):
            f=[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j]
            if cut is None or cut(pv[f].mean(0)): pf.append(f)
    v=c+(pv*np.array(R))@A.T; Wb=np.zeros((len(v),len(ORDER))); Wb[:,ORDER.index(bone)]=1; o=p.add(name,v,pf,Wb,[m]); o.pass_index=tint; return o
def tube(p,name,bone,pts,r,m):
    pv=[];pf=[];pts=np.array(pts)
    for i,c in enumerate(pts):
        d=n_(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]); x=n_(np.cross(d,[.2,.3,.9])); y=np.cross(d,x)
        for j in range(6): q=j*math.pi/3; pv.append(c+x*math.cos(q)*r+y*math.sin(q)*r)
    for i in range(len(pts)-1):
        for j in range(6): pf.append([i*6+j,i*6+(j+1)%6,i*6+6+(j+1)%6,i*6+6+j])
    Wb=np.zeros((len(pv),len(ORDER))); Wb[:,ORDER.index(bone)]=1; p.add(name,np.array(pv),pf,Wb,[m])
def kit(p,who):
    H=p.head; k=p.k; wh,_,_=mat('pad',(.80,.80,.78),.6); gl,_,_=mat('glove',(.82,.82,.80),.7); steel,_,_=mat('steel',(.35,.36,.38),.35,Metallic=.8); ht,_,_=mat('helm',(.60,.60,.60),.3); dk,_,_=mat('dark',(.05,.05,.06),.6)
    for sd in 'lr':
        kn=H['calf_'+sd]; an=H['foot_'+sd]
        shell(p,'pad',f'calf_{sd}',an+(kn-an)*.02+UP*.01,kn+UP*.10*k,.084,.098,wh,2.5,.10,off=(0,.012,0)); shell(p,'kneeroll',f'calf_{sd}',kn-UP*.04,kn+UP*.055,.110,.112,wh,2.3,.02,mm=5,off=(0,.008,0))
        for q in(.25,.6): c=an+(kn-an)*q; tube(p,'strap',f'calf_{sd}',[c+np.array([math.sin(a)*.074,-math.cos(a)*.074+.012,0]) for a in np.linspace(1.1,5.18,16)],.007,dk)
        m1=H['middle_01_'+sd]; h=H['hand_'+sd]; d=n_(m1-h); x=n_(H['pinky_01_'+sd]-H['index_01_'+sd]); ax=np.stack([x,np.cross(d,x),d],1)
        ball_(p,'glove','hand_'+sd,h+(m1-h)*.62,(.066,.046,.080),gl,axes=ax); ball_(p,'cuff','lowerarm_'+sd,h-d*.018,(.054,.054,.048),gl)
        for fi in('index','middle','ring','pinky'):
            for j in(1,2): a,b=H[f'{fi}_0{j}_{sd}'],H[f'{fi}_0{j+1}_{sd}']; ball_(p,'fing',f'{fi}_0{j}_{sd}',(a+b)/2,(.0190,.0190,np.linalg.norm(b-a)*.62),gl,axes=frame(b-a,x)[:,[1,2,0]],n=12,mm=8)
    if who!='bowl':
        cen=np.array([0,(p.yb+p.yf)/2+.006,p.eye[2]+.052]); rx=HX*p.big+.020; ry=(p.yb-p.yf)/2+.024; rz=p.top-cen[2]+.030
        ball_(p,'helmet','head',cen,(rx,ry,rz),ht,cut=lambda d: d[2]>.02 or (d[1]>-.02 and d[2]>-.62),tint=1,n=44,mm=30)
        pv=[];pf=[]
        for i,a in enumerate(np.linspace(-1.15,1.15,17)):
            for r in(.98,1.40): pv.append([cen[0]+math.sin(a)*rx*(r if r<1 else 1.06),cen[1]-math.cos(a)*ry*r,cen[2]+.004-.018*(r>1)])
            if i: pf.append([2*i-2,2*i,2*i+1,2*i-1])
        Wb=np.zeros((34,len(ORDER))); Wb[:,ORDER.index('head')]=1; o=p.add('peak',np.array(pv),pf,Wb,[ht]); o.modifiers.new('t','SOLIDIFY').thickness=.006; o.pass_index=1
        for z in(-.118,-.158,-.198,-.236): tube(p,'grill','head',[cen+np.array([math.sin(a)*(rx+.004),-math.cos(a)*(ry+.022),z]) for a in np.linspace(-1.45,1.45,20)],.0050,steel)
        for a in(-.5,.5): tube(p,'grill','head',[cen+np.array([math.sin(a)*(rx+.004),-math.cos(a)*(ry+.022),z]) for z in(-.03,-.11,-.236)],.0050,steel)
class Bat:
    def __init__(s):
        w,nt,b=mat('willow',srgb('#e6c892'),.45); N=nt.nodes; t=N.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value=9; t.inputs['Distortion'].default_value=2; tc=N.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],t.inputs[0]); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*srgb('#d9b67a'),1); r.color_ramp.elements[1].color=(*srgb('#efd7a8'),1); nt.links.new(t.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
        g,_,_=mat('griprub',srgb('#1f2a44'),.7); red,_,_=mat('sticker',srgb('#c4222f'),.35); v=[];f=[];mi=[]
        prof=[(0,.0165,.0165),(.02,.0175,.0175),(.27,.0165,.0165),(.30,.022,.02),(.345,.050,.026),(.37,.054,.028),(.55,.054,.036),(.72,.054,.040),(.80,.054,.030),(.84,.050,.020),(.852,.036,.014)]; n=20
        for z,a,b_ in prof:
            for j in range(n):
                q=2*math.pi*j/n; c,s_=math.cos(q),math.sin(q); e=1 if z<.3 else .32; X=a*np.sign(c)*abs(c)**e; Y=b_*np.sign(s_)*abs(s_)**(1 if z<.3 else .7); Y=Y if z<.3 else (Y*.30+.004 if Y>0 else Y); v.append((X,Y,z))
        for i in range(len(prof)-1):
            for j in range(n): f.append([i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j]); mi.append(1 if prof[i][0]<.27 else 0)
        f.append(list(range(n))); mi.append(1); f.append([(len(prof)-1)*n+j for j in range(n)][::-1]); mi.append(0)
        me=bpy.data.meshes.new('bat'); me.from_pydata(v,[],f); [me.materials.append(m) for m in(w,g,red)]; me.polygons.foreach_set('material_index',mi); me.polygons.foreach_set('use_smooth',np.ones(len(f),dtype=bool)); s.o=bpy.data.objects.new('bat',me); sc.collection.objects.link(s.o)
        sv=[(-.036,.0165,.40),(.036,.0165,.40),(.036,.0185,.52),(-.036,.0185,.52)]; m2=bpy.data.meshes.new('st'); m2.from_pydata(sv,[],[[0,1,2,3]]); m2.materials.append(red); s.s=bpy.data.objects.new('st',m2); sc.collection.objects.link(s.s); s.s.parent=s.o
    def put(s,T,d,face,G):
        from mathutils import Matrix
        d=n_(np.array(d,float)); y=np.array(face,float); y=n_(y-d*np.dot(y,d)); x=np.cross(y,d); M=np.eye(4)
        for i,c in enumerate((x,y,d)): M[:3,i]=SC(G@c)
        M[:3,3]=SC(G@np.array(T,float)); s.o.matrix_world=Matrix(M.tolist())
# ---------- the batter: right-handed, left shoulder (+x) towards the bowler, chest to the off side (-y)
def batter(p):
    k=p.c['h']/1.72; fz=p.head['foot_l'][2]
    def P(hip,sl,T,d,face,lf,rf,hy=1.15,mood='set',tw=0,yaw=0,nod=0,roll=0,lp=0,rp=0,pl=None,lo=.25,ro=.1):
        T=np.array(T,float)*np.array([1,1,k]); d=n_(np.array(d,float)); q=dict(hip=[hip[0],hip[1],hip[2]*k],slean=sl,plean=sl*.55 if pl is None else pl,yaw=yaw,twist=tw,roll=roll,hyaw=hy,nod=nod,mood=mood,reach=.35,shrug=.05,foot_l=dict(p=[lf[0],lf[1],fz+(lf[2] if len(lf)>2 else 0)],out=lo,pitch=lp),foot_r=dict(p=[rf[0],rf[1],fz+(rf[2] if len(rf)>2 else 0)],out=ro,pitch=rp),bat=dict(T=T.tolist(),d=d.tolist(),f=list(face)))
        return q
    S =P([0,.10,.83],-.38,[-.07,-.33,.90],[-.28,.18,-1],[.9,-.45,0],[.21,.0],[-.21,.0])
    S2=P([0,.10,.82],-.40,[-.09,-.33,.93],[-.42,.16,-.86],[.9,-.45,0],[.21,.0],[-.21,.0])
    BL=P([-.05,.08,.84],-.30,[-.27,-.24,1.18],[-.62,.12,.75],[.75,-.3,.6],[.30,.0,.05],[-.21,.0],tw=-.25,lp=-.2)
    DN=P([.13,.06,.80],-.36,[.10,-.30,1.02],[-.66,.0,-.62],[.8,-.2,-.6],[.56,-.02],[-.21,.0],tw=-.02)
    HT=P([.22,.04,.78],-.34,[.32,-.30,.96],[-.02,-.04,-1],[1,-.1,0],[.60,-.02],[-.21,.02],tw=.18,rp=-.25,nod=.2)
    TH=P([.24,.03,.80],-.20,[.52,-.24,1.22],[.72,.0,.35],[-.35,-.1,.9],[.60,-.02],[-.20,.03],tw=.35,rp=-.5,nod=-.1,mood='pull')
    FN=P([.22,.02,.86],-.02,[.34,-.08,1.62],[-.35,.62,.45],[-.3,-.6,.6],[.58,-.02],[-.17,.02],tw=.62,yaw=.18,rp=-.75,nod=-.25,hy=1.0,mood='joy',lo=.4)
    PU=P([.20,.05,.79],-.36,[.34,-.30,.98],[.10,-.08,-1],[1,-.35,.1],[.56,-.02],[-.21,.02],tw=.12,rp=-.2,nod=.1)
    MI=P([.20,.05,.77],-.45,[.30,-.34,.94],[.12,-.20,-1],[1,-.1,0],[.56,-.02],[-.21,.02],tw=.1,rp=-.2,nod=.25,mood='drag')
    LK=P([.06,.05,.84],-.10,[.10,-.32,.92],[.10,-.35,-1],[1,-.1,0],[.40,-.02],[-.20,.02],tw=-.2,hy=-.9,mood='drag',nod=.1)
    SD=P([.02,.04,.885],-.12,[.05,-.28,.84],[.30,-.35,-1],[1,-.1,0],[.16,-.02],[-.14,.02],tw=.2,yaw=.5,hy=.5,mood='fall',nod=.55)
    J =lambda z:dict(P([.0,.03,.885],.02,[.16,-.12,1.0],[0,0,-1],[1,0,0],[.17,-.02],[-.14,.02],hy=.45,yaw=.95,mood='joy',nod=-.15),one=dict(r=[-.50,-.02,(1.72+z)*k],l=[.52,.12,(1.66+z)*k]))
    return dict(S=S,S2=S2,BL=BL,DN=DN,HT=HT,TH=TH,FN=FN,PU=PU,MI=MI,LK=LK,SD=SD,J0=J(0),J1=J(.10))
BAT=([('S',0),('S2',0)],)
def batframes(p):
    A=batter(p); m=mixp; F=[A['S'],m(A['S'],A['S2'],.5),A['S2']]                                                            # 0-2 waiting, tapping the bat
    F+=[m(A['S'],A['BL'],.5),A['BL']]                                                                                          # 3-4 bat goes back
    K=[(0,A['BL']),(1,A['DN']),(2,A['HT']),(3.2,A['TH']),(5,A['FN'])]; F+=[keys(K,t) for t in(.6,1.2,2,2.7,3.6,5)]              # 5-10 the big hit (7 = contact)
    F+=[m(A['DN'],A['PU'],.5),A['PU'],m(A['PU'],A['TH'],.25)]                                                                  # 11-13 the push for one or two (12 = contact)
    F+=[m(A['DN'],A['MI'],.6),A['MI'],m(A['MI'],A['LK'],.55),A['LK'],A['SD']]                                                 # 14-18 beaten and bowled
    F+=[A['J0'],m(A['J0'],A['J1'],.5),A['J1']]                                                                                 # 19-21 joy, bat raised
    return F
def bowler(p):
    k=p.c['h']/1.72; fz=p.head['foot_l'][2]; F=[]
    fists=lambda x,y,z,e=(0,.8,-.6):dict(p=[x,y,z*k],curl=1.2,elbow=list(e))
    for i in range(8):                                                                                                        # 0-7 the run-up
        a=2*math.pi*i/8; s=math.sin; c=math.cos; f={}
        for sd,sg,q in(('l',1,a),('r',-1,a+math.pi)):
            u=(q/(2*math.pi))%1
            if u<.42: t=u/.42; y=-.34+.72*t; z=0; pt=.12-.75*max(0,t-.55)
            else: t=(u-.42)/.58; y=.38-.72*t; z=.34*s(t*math.pi)*(1.15-.4*t); pt=-.95*(1-t)+.12
            f[sd]=dict(p=[sg*.085,y,fz+z],pitch=pt,out=.03,knee=[sg*.05,-1,.35])
        ar=lambda sg,q:dict(p=[sg*(.24-.05*max(0,s(q))),-.06-.26*s(q),(1.13+.14*max(0,s(q)))*k],curl=1.2,elbow=[sg*.55,1,-.35])
        F.append(dict(hip=[0,.02,(.855+.035*abs(s(a+.6)))*k],slean=-.20,plean=-.14,yaw=.08*s(a),twist=-.22*s(a),nod=-.1,mood='set',foot_l=f['l'],foot_r=f['r'],hand_l=ar(1,a+math.pi+.5),hand_r=ar(-1,a+.5)))
    G=dict(hip=[0,-.02,1.0*k],slean=.16,plean=.05,yaw=-.75,twist=-.35,hyaw=.95,nod=0,mood='pull',foot_l=dict(p=[.12,-.34,fz+.38],pitch=-.2,knee=[.3,-1,.6]),foot_r=dict(p=[-.10,.10,fz+.14],pitch=-.5,out=0),hand_l=fists(.20,-.28,1.86,(1,0,-.4)),hand_r=fists(-.12,-.24,1.34,(-1,.2,-.6)))
    D1=dict(hip=[0,-.02,.86*k],slean=.14,plean=.02,yaw=-.85,twist=-.25,hyaw=.95,nod=0,mood='pull',foot_l=dict(p=[.02,-.62,fz+.10],pitch=.25,out=0,knee=[.1,-1,.3]),foot_r=dict(p=[-.06,.24,fz],pitch=0,out=.7),hand_l=fists(.10,-.62,1.55,(.6,-.2,-1)),hand_r=fists(-.22,.52,.98,(-.5,.6,0)))
    D2=dict(hip=[0,-.18,.88*k],slean=-.10,plean=-.05,yaw=-.35,twist=.05,hyaw=.45,nod=.05,mood='pull',foot_l=dict(p=[.02,-.56,fz],pitch=0,out=0,knee=[.1,-1,.2]),foot_r=dict(p=[-.10,.34,fz+.05],pitch=-.6,out=.4),hand_l=fists(.24,-.30,1.02,(1,.3,-.3)),hand_r=fists(-.36,.10,1.96,(-1,.4,.4)))
    D3=dict(hip=[0,-.26,.90*k],slean=-.30,plean=-.16,yaw=.0,twist=.30,hyaw=.05,nod=.0,mood='pull',foot_l=dict(p=[.02,-.52,fz],pitch=0,out=0),foot_r=dict(p=[-.12,.28,fz+.16],pitch=-.9,out=.1),hand_l=fists(.30,.16,1.02,(1,.8,-.2)),hand_r=fists(-.13,-.46,2.02,(-1,.2,.3)))
    D4=dict(hip=[0,-.36,.86*k],slean=-.75,plean=-.42,yaw=.30,twist=.45,hyaw=-.3,nod=-.35,mood='set',foot_l=dict(p=[.04,-.48,fz],pitch=-.1,out=0),foot_r=dict(p=[-.10,-.20,fz+.30],pitch=-.8,out=0,knee=[-.1,-1,.2]),hand_l=fists(.38,.34,1.18,(1,.4,.3)),hand_r=fists(.22,-.72,.72,(-.6,-.6,-.4)))
    D5=dict(hip=[0,-.30,.86*k],slean=-.42,plean=-.22,yaw=.12,twist=.1,nod=-.3,mood='set',foot_l=dict(p=[.12,-.18,fz],pitch=-.2,out=.1),foot_r=dict(p=[-.12,-.52,fz],pitch=0,out=.1),hand_l=fists(.30,-.40,.98,(1,.6,-.3)),hand_r=fists(-.26,-.52,.92,(-1,.6,-.3)))
    St=dict(hip=[0,.0,.895*k],slean=-.05,plean=-.03,yaw=0,nod=-.05,mood='set',foot_l=dict(p=[.14,-.02,fz],out=.2),foot_r=dict(p=[-.14,.02,fz],out=.2),hand_l=fists(.24,-.02,.82,(1,1,0)),hand_r=fists(-.24,-.06,.84,(-1,1,0)))
    F+=[G,D1,mixp(D1,D2,.6),D2,D3,D4,D5,St]                                                                                    # 8-15 gather, stride, arm over (12 = release), follow through, 15 stands
    j=lambda z,h:dict(hip=[0,.0,(.90+h*.4)*k],slean=.05,plean=.02,yaw=2.55,hyaw=.25,nod=.08,mood='joy',lift=h,foot_l=dict(p=[-.10+.0,.10,fz],out=.2,pitch=-h*3),foot_r=dict(p=[.13,-.10,fz],out=.2,pitch=-h*3),hand_l=fists(-.42,.10,1.84+z,(-1,.4,-.3)),hand_r=fists(.38,.28,1.90+z,(1,0,-.3)))
    F+=[j(0,0),j(.05,.10),j(.08,.20),j(.03,.08)]                                                                              # 16-19 joy, turned to the camera
    H=dict(St); H['hand_l']=dict(p=[.13,.02,1.60*k],curl=.6,elbow=[1,-.1,.2]); H['hand_r']=dict(p=[-.13,.02,1.60*k],curl=.6,elbow=[-1,-.1,.2]); H['nod']=.35; F.append(H)   # 20 hands on the head after a six
    return F
def keeper(p):
    k=p.c['h']/1.72; fz=p.head['foot_l'][2]
    op=lambda x,y,z:dict(p=[x,y,z*k],curl=.45,elbow=[np.sign(x)*1,.3,-.4])
    C=dict(hip=[0,.20,.44*k],slean=-.62,plean=-.40,nod=-.45,mood='set',foot_l=dict(p=[.25,.02,fz],out=.45,knee=[.75,-1,.4]),foot_r=dict(p=[-.25,.02,fz],out=.45,knee=[-.75,-1,.4]),hand_l=op(.07,-.42,.42),hand_r=op(-.07,-.42,.42))
    M=dict(hip=[0,.16,.66*k],slean=-.50,plean=-.34,nod=-.32,mood='set',foot_l=dict(p=[.25,.0,fz],out=.35,knee=[.6,-1,.3]),foot_r=dict(p=[-.25,.0,fz],out=.35,knee=[-.6,-1,.3]),hand_l=op(.07,-.46,.72),hand_r=op(-.07,-.46,.72))
    T=mixp(M,M,0); T['hand_l']=op(.06,-.40,.98); T['hand_r']=op(-.06,-.40,.98); T['hip']=[0,.10,.76*k]
    j=lambda h:dict(hip=[0,.02,(.89+h*.4)*k],slean=.05,plean=.02,yaw=.3,nod=.05,mood='joy',lift=h,foot_l=dict(p=[.14,0,fz],out=.2,pitch=-h*3),foot_r=dict(p=[-.14,0,fz],out=.2,pitch=-h*3),hand_l=dict(p=[.36,-.06,1.86*k],curl=.4,elbow=[1,0,-.3]),hand_r=dict(p=[-.36,-.06,1.90*k],curl=.4,elbow=[-1,0,-.3]))
    S=dict(hip=[0,.0,.89*k],slean=-.05,plean=-.02,nod=.25,mood='calm',foot_l=dict(p=[.15,0,fz],out=.25),foot_r=dict(p=[-.15,0,fz],out=.25),hand_l=op(.30,-.10,.86),hand_r=op(-.30,-.10,.86))
    return [C,mixp(C,M,.5),M,T,j(0),j(.10),j(.18),S]
def hat(p):
    k=p.k; st,_,_=mat('straw',srgb('#efe9da'),.8); cen=np.array([0,(p.yb+p.yf)/2,p.eye[2]+.075]); ry=(p.yb-p.yf)/2+.016
    ball_(p,'crown','head',cen,(HX*p.big+.012,ry,p.top-cen[2]+.018),st,cut=lambda d:d[2]>-.05,n=40); pv=[];pf=[]
    for i in range(49):
        a=2*math.pi*i/48
        for r,z in((.97,0),(1.42,-.012)): pv.append([cen[0]+math.sin(a)*(HX*p.big+.012)*r,cen[1]-math.cos(a)*ry*(r if r<1 else 1.38),cen[2]+z])
        if i: pf.append([2*i-2,2*i,2*i+1,2*i-1])
    Wb=np.zeros((98,len(ORDER))); Wb[:,ORDER.index('head')]=1; p.add('brim',np.array(pv),pf,Wb,[st]).modifiers.new('t','SOLIDIFY').thickness=.006
def umpire(p):
    k=p.c['h']/1.72; fz=p.head['foot_l'][2]; H=lambda x,y,z,c=.3,e=None:dict(p=[x,y,z*k],curl=c,elbow=e or [np.sign(x),.4,-.5])
    B=dict(hip=[0,.0,.895*k],slean=-.03,plean=-.02,nod=.03,mood='calm',foot_l=dict(p=[.12,0,fz],out=.2),foot_r=dict(p=[-.12,0,fz],out=.2))
    J=lambda l,r,**x:dict(B,hand_l=l,hand_r=r,**x)
    return [J(H(.27,-.06,.84),H(-.27,-.06,.84)),J(H(.24,-.02,2.16,.05,[1,0,-.2]),H(-.24,-.02,2.16,.05,[-1,0,-.2])),J(H(.30,-.06,.84),H(-.62,-.24,1.30,.05,[-.6,.4,-.6])),J(H(.30,-.06,.84),H(.12,-.50,1.24,.05,[-1,-.2,-.3])),J(H(.27,-.06,.84),H(-.14,-.16,1.98,1.1,[-1,0,-.3])),J(H(.27,-.06,.84),H(-.58,-.10,1.52,.05,[-1,.2,-.5]))]   # stands, six, four (two), out, one run
FACE=dict(ump=-math.pi/2,bat=math.pi,bowl=math.pi/2,keep=-math.pi/2)
PXM=int(os.environ.get('PXM','150'))
if __name__=='__main__':
    nm=sys.argv[1]; role,who=nm.split('-'); G=R0(FACE[role]); os.makedirs('fr/'+nm,exist_ok=True)
    X=1.35; Z0,Z1=-.22,2.98 if role=='bat' else 2.52
    c=cam(2*X,Z1-Z0,(0,0,(Z1+Z0)/2/math.cos(PITCH)),int((Z1-Z0)*PXM)); sc.render.resolution_x=int(2*X*PXM); c.data.ortho_scale=max(2*X,Z1-Z0); sc.render.threads_mode='FIXED'; sc.render.threads=int(os.environ.get('TH','1')); look(); g=toonlights()
    cs=dict(CAST[who])
    if role=='ump': cs['pants']='#141519'   # players wear white trousers, the umpire black ones
    if role in('bat','keep') and cs['style'] in('pony','braid','bun'): cs['style']='bob'
    cs['wei']=cs.get('wei',.5)+.1; cs['band']=0 if role in('bat','keep','ump') else cs.get('band',0)
    cs['flat']=dict(bat=1,keep=1,ump=1.6).get(role,0); p=Toon(cs)
    extra=[]
    if role in('bat','keep'): kit(p,'bowl' if cs.get('bot') else role)
    if role=='ump': hat(p)
    if role in('bat','keep'):
        for o,*_ in p.objs:
            if o.name.startswith('hair'): o.hide_render=cs['g']=='male'
    if role=='bat': B=Bat(); extra=[B.o,B.s]
    F=dict(bat=batframes,bowl=bowler,keep=keeper,ump=umpire)[role](p); print(nm,len(F),'frames',flush=True)
    for i in ([int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else range(len(F))):
        if len(sys.argv)<3 and os.path.exists(f'fr/{nm}/{i:02d}m.png'): continue
        t=time.time(); q=dict(F[i]); q['global']=(G,np.zeros(3),np.zeros(3))
        if role=='bat':
            b=q.pop('bat'); T=np.array(b['T']); d=np.array(b['d'])
            if 'one' in q: o=q.pop('one'); hr=np.array(o['r']); d=n_([-.25,.0,.97]); T=hr-d*.10; q['hand_r']=dict(p=hr.tolist(),grip=d.tolist(),curl=1.3,elbow=[-1,.1,-.3]); q['hand_l']=dict(p=o['l'],curl=1.3,elbow=[1,.1,-.3]); b['f']=[0,-1,.2]
            else: q['hand_l']=dict(p=(T+d*.065).tolist(),grip=d.tolist(),curl=1.35,elbow=[.8,-.5,-.35]); q['hand_r']=dict(p=(T+d*.165).tolist(),grip=d.tolist(),curl=1.35,elbow=[-.9,.35,-.5])
            B.put(T,d,b['f'],G)
        p.pose(q); render(f'fr/{nm}/{i:02d}.png',int(os.environ.get('SMP','12')))
        old=play.masks(p,g,extra); hid=[x[0] for x in p.objs if x[0].name.startswith('pants')]; g.hide_render=True
        for o in hid: o.is_holdout=True
        sc.cycles.use_denoising=False; render(f'fr/{nm}/{i:02d}m.png',4); sc.cycles.use_denoising=True; g.hide_render=False
        for o in hid: o.is_holdout=False
        for o,s,m in old: o.data.materials[s]=m
        print('T',nm,i,round(time.time()-t,1),flush=True)
