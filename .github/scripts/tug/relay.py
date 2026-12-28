"""The runners of the Relay Race. usage: relay.py <person> [frames]     frames: see frames()"""
import sys,os,time; sys.path.insert(0,'.')
from toon import *
from stage import *
import play, stage
stage.PITCH=PITCH=math.radians(13)
def fist(x,y,z,k,e=(0,.8,-.6),c=1.25): return dict(p=[x,y,z*k],curl=c,elbow=list(e))
def run(p,i,n,amp=1.,mood='set'):
    """one step cycle; amp 1 = sprint, .5 = easy jog"""
    k=p.c['h']/1.72; fz=p.head['foot_l'][2]; a=2*math.pi*i/n; s,c=math.sin,math.cos; f={}
    for sd,sg,q in(('l',1,a),('r',-1,a+math.pi)):
        u=(q/(2*math.pi))%1; R=.40*amp+.05
        if u<.36: t=u/.36; y=-R*.85+(2*R*.95)*t; z=.0+.05*max(0,t-.6)*2.5; pt=.15*(1-t)-1.0*max(0,t-.5)
        else: t=(u-.36)/.64; y=R*1.05-2*R*(t**1.0)*.95; z=(.13+.36*amp)*s(t*math.pi)**.8*(1.25-.6*t); pt=-1.25*(1-t)**1.2*amp+.2*t
        f[sd]=dict(p=[sg*.075,y*k,fz+z*k],pitch=pt,out=.02,knee=[sg*.04,-1,.25])
    def ar(sg,q):
        w=s(q); return fist(sg*(.235-.06*max(0,w)),-.07-.30*amp*w*k,1.12+.17*max(0,w)*amp-.05*max(0,-w),k,[sg*.35,1,-.25])
    up=abs(s(a+.35))
    return dict(hip=[0,.0,(.84+.055*amp*up)*k],slean=-.13-.15*amp,plean=-.10-.06*amp,yaw=.10*s(a+.4)*amp,twist=-.26*s(a+.4)*amp,hyaw=-.18,nod=.13+.10*amp,mood=mood,lift=.045*amp*up,swing=.55*amp+.22*s(2*a+1),foot_l=f['l'],foot_r=f['r'],hand_l=ar(1,a+math.pi+.4),hand_r=ar(-1,a+.4))
def mixp(a,b,u):
    if isinstance(a,dict): return {k:mixp(a.get(k,b.get(k)),b.get(k,a.get(k)),u) for k in {**a,**b}}
    if isinstance(a,str): return b if u>.5 else a
    if isinstance(a,(list,tuple,np.ndarray)): return (np.array(a,float)*(1-u)+np.array(b,float)*u).tolist()
    return a*(1-u)+b*u
def frames(p):
    k=p.c['h']/1.72; fz=p.head['foot_l'][2]; F=[run(p,i,12) for i in range(12)]                                  # 0-11 sprint
    F+=[run(p,i,12,.42,'calm') for i in range(12)]                                                                   # 12-23 easy jog
    for i in range(8):                                                                                               # 24-31 jogging off, hand held back for the baton, looking back
        q=run(p,i,8,.62); q['hand_r']=dict(p=[-.24,.40*k,1.02*k],curl=.12,elbow=[-1,.3,.5]); q['hyaw']=-1.0; q['twist']=-.35; q['nod']=.0; F.append(q)
    for i in range(4):                                                                                               # 32-35 waiting, bouncing, looking back
        b=[0,.5,1,.5][i]; F.append(dict(hip=[0,.02,(.83+.03*b)*k],slean=-.22,plean=-.14,yaw=0,twist=-.25,hyaw=-1.15,nod=.0,mood='calm',lift=0,foot_l=dict(p=[.10,-.20,fz],out=.05),foot_r=dict(p=[-.10,.16,fz+.02],pitch=-.35,out=.1),hand_l=fist(.22,-.26,1.10+.03*b,k,[1,.6,-.3]),hand_r=dict(p=[-.24,.36*k,(1.0+.03*b)*k],curl=.12,elbow=[-1,.3,.5])))
    for i in range(8):                                                                                               # 36-43 joy: jumps with both fists up
        q=joy(p,i/8); q['yaw']=-.25; F.append(q)
    for i in range(6): F.append(dict(run(p,i*2,12,.9,'joy'),hand_l=fist(.42,.02,1.75,k,[1,.2,-.3]),hand_r=fist(-.42,.02,1.79,k,[-1,.2,-.3]),nod=-.02))   # 44-49 over the line, arms up
    for i in range(4):                                                                                               # 50-53 out of breath, hands on the knees
        b=[0,.6,1,.6][i]; F.append(dict(hip=[0,.20,.76*k],slean=-.86+.05*b,plean=-.60,nod=-.10+.05*b,hyaw=-.2,mood='drag',foot_l=dict(p=[.14,.02,fz],out=.2),foot_r=dict(p=[-.14,.02,fz],out=.2),hand_l=dict(p=[.15,-.12,.56*k],curl=.5,elbow=[1,.3,.3]),hand_r=dict(p=[-.15,-.12,.56*k],curl=.5,elbow=[-1,.3,.3])))
    for i in range(4):                                                                                               # 54-57 claps
        b=[0,.7,1,.5][i]; x=.05+.16*b; F.append(dict(hip=[0,.02,(.885-.01*b)*k],slean=.02,plean=0,yaw=-.2,nod=.0,mood='joy',foot_l=dict(p=[.12,0,fz],out=.2),foot_r=dict(p=[-.12,0,fz],out=.2),hand_l=dict(p=[x,-.32,1.30*k],curl=.12,elbow=[1,.2,-.6]),hand_r=dict(p=[-x,-.32,1.30*k],curl=.12,elbow=[-1,.2,-.6])))
    return F
YAW=[-.55]*24+[-.35]*12+[-.80]*8+[-.60]*6+[-.45]*4+[-.95]*4; PXM=float(os.environ.get('PXM','165')); X0,X1,Z0,Z1=-1.15,1.15,-.20,2.36
class Baton:
    def __init__(s):
        m,_,b=mat('baton',srgb('#ffd21f'),.25,Coat_Weight=.6); w,_,_=mat('bw',(.95,.95,.95),.3); v,f=limb([[0,0,-.15],[0,0,.15]],[.020,.020],14); me=bpy.data.meshes.new('b'); me.from_pydata(v.tolist(),[],f); me.materials.append(m); me.materials.append(w); me.polygons.foreach_set('material_index',[1 if abs(abs(np.mean([v[j][2] for j in q]))-.10)<.022 else 0 for q in f]); me.polygons.foreach_set('use_smooth',[True]*len(f)); s.o=bpy.data.objects.new('baton',me); sc.collection.objects.link(s.o)
    def put(s,p,G):
        P=p.P; h=P['hand_r']; d=n_(P['middle_01_r']-h); x=n_(P['index_01_r']-P['pinky_01_r']); c=h+(P['middle_01_r']-h)*1.0+(P['middle_03_r']-P['middle_01_r'])*.35; M=np.eye(4); SC=lambda q:np.array([-q[1],q[0],q[2]]); z=G@x; a=n_(np.cross(z,[.3,.5,.1])); 
        for i,q in enumerate((a,np.cross(z,a),z)): M[:3,i]=SC(q)
        M[:3,3]=SC(G@(c+x*.07))+np.array([0,0,p.lift]); s.o.matrix_world=Matrix(M.tolist())
if __name__=='__main__':
    nm=sys.argv[1]; look(); g=toonlights(); c=cam(X1-X0,Z1-Z0,(0,0,(Z1+Z0)/2/math.cos(PITCH)),int((Z1-Z0)*PXM)); sc.render.resolution_x=int((X1-X0)*PXM); c.data.ortho_scale=Z1-Z0; sc.render.threads_mode='FIXED'; sc.render.threads=int(os.environ.get('TH','1')); os.makedirs('fr/'+nm,exist_ok=True)
    p=Toon(dict(CAST[nm],shorts=1)); F=frames(p); B=Baton()
    for i in ([int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else range(len(F))):
        if 12<=i<24 and i%2: continue   # the easy jog needs only 6 pictures
        if len(sys.argv)<3 and os.path.exists(f'fr/{nm}/{i:02d}m.png'): continue
        t=time.time(); G=rot(UP,YAW[i]); q=dict(F[i]); q['global']=(G,np.zeros(3),np.zeros(3)); p.pose(q); p.lift=q.get('lift',0); hb=i<24 or 44<=i<50; B.o.hide_render=not hb
        if hb: B.put(p,G)
        render(f'fr/{nm}/{i:02d}.png',int(os.environ.get('SMP','12'))); old=play.masks(p,g,[B.o]); hid=[x[0] for x in p.objs if x[0].name.startswith('pants')]; g.hide_render=True
        for o in hid: o.is_holdout=True
        sc.cycles.use_denoising=False; render(f'fr/{nm}/{i:02d}m.png',4); sc.cycles.use_denoising=True; g.hide_render=False
        for o in hid: o.is_holdout=False
        for o,s_,m in old: o.data.materials[s_]=m
        print('T',nm,i,round(time.time()-t,1),flush=True)
