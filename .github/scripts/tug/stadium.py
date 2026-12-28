"""The stadium behind the track of the Relay Race: a strip that repeats sideways. usage: stadium.py <0|1 = the crowd's pose> <px per metre> <samples> <out>"""
import sys; sys.path.insert(0,'.')
from toon import *
from stage import *
W=36.; FR=int(sys.argv[1]); PXM=float(sys.argv[2]); r=np.random.default_rng(5); look(); toonlights(False,2.8)
M=lambda n,c,ro=.6,**k: mat(n,srgb(c),ro,**k)[0]
def box(n,x0,x1,y0,y1,z0,z1,m,bev=.03):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]; f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); me.materials.append(m); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    return o
def obj(n,vf,m,smooth=True):
    me=bpy.data.meshes.new(n); me.from_pydata(np.asarray(vf[0]).tolist(),[],vf[1]); me.materials.append(m); me.polygons.foreach_set('use_smooth',[smooth]*len(vf[1])); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); return o
def inst(o,x,y,z,s=1,rz=0): q=o.copy(); q.location=(x,y,z); q.scale=(s,)*3; q.rotation_euler=(0,0,rz); sc.collection.objects.link(q); return q
E=6.   # extra on both sides, so that the strip repeats without a seam
# ---- the crowd: toon people baked to single meshes
from concurrent.futures import ThreadPoolExecutor
people_=[]; SH=['#ffb27a','#b79cf5','#f4f4f6','#ffa9cf','#a9e3ea','#ffe9c7','#ffffff','#d9c2ff']
for i,nm in enumerate(['b0','g0','b1','g1','b2','g2','b3','g3']):
    p=Toon(dict(CAST[nm],h=1.5,pants=['#3b4a7a','#6b4a8a','#2f3542','#8a5a3a'][i%4])); k=p.c['h']/1.72; fz=p.head['foot_l'][2]
    p.jm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*srgb(SH[i]),1)
    H=[[(.42,-.05,1.86),(-.42,-.05,1.80),'joy'],[(.44,-.02,1.62),(-.20,-.32,1.20),'joy'],[(.07,-.34,1.28),(-.07,-.34,1.28),'joy'],[(.24,-.12,.82),(-.42,-.05,1.88),'calm']]
    a=H[(i+2*FR+i//4)%4]; q=dict(hip=[0,.02,(.86+.05*((i+FR)%2))*k],slean=.02,plean=0,yaw=.25*(-1)**i,hyaw=.15*(-1)**(i//2),nod=.12,mood=a[2],foot_l=dict(p=[.12,0,fz],out=.2),foot_r=dict(p=[-.12,0,fz],out=.2),hand_l=dict(p=[a[0][0],a[0][1],a[0][2]*k],curl=.4,elbow=[1,.1,-.5]),hand_r=dict(p=[a[1][0],a[1][1],a[1][2]*k],curl=.4,elbow=[-1,.1,-.5])); q['global']=(rot(UP,-math.pi/2),np.zeros(3),np.zeros(3)); p.pose(q)
    dg=bpy.context.evaluated_depsgraph_get(); V=[];Fc=[];mi=[];ms=[];b=0
    for o,*_ in p.objs:
        if o.hide_render or o.name.startswith(('lace','mark','sole','shoe','sock')): continue
        m=o.evaluated_get(dg).to_mesh(); n=len(m.vertices); c=np.empty(n*3); m.vertices.foreach_get('co',c); V.append(c.reshape(-1,3)); Fc+=[[x+b for x in f.vertices] for f in m.polygons]
        if o.data.materials[0] not in ms: ms.append(o.data.materials[0])
        mi+=[ms.index(o.data.materials[0])]*len(m.polygons); b+=n
    me=bpy.data.meshes.new('fan'); me.from_pydata(np.concatenate(V).tolist(),[],Fc); [me.materials.append(m) for m in ms]; me.polygons.foreach_set('material_index',mi); me.polygons.foreach_set('use_smooth',[True]*len(Fc)); f=bpy.data.objects.new('fan',me)
    for o,*_ in p.objs: bpy.data.objects.remove(o)
    people_.append(f)
# ---- the stand: 4 bays of 9 m, each with 5 rows, stairs between them
conc=M('conc','#e9edf5',.7); seatc=[M('s%d'%i,c,.45) for i,c in enumerate(['#3f7ff0','#ff6a5a','#ffc93c','#39c08a'])]; steel=M('steel','#ffffff',.4); roof=M('roof','#ff7a3d',.45); roof2=M('roof2','#ffffff',.45); wallm=M('wall','#5468c8',.6)
Y0=2.4; RH=.80; RD=1.10; NR=4; Z0=1.25
box('base',-W/2-E,W/2+E,Y0-.05,Y0+NR*RD+.6,-.2,Z0,conc,.02)
for j in range(NR): box('step',-W/2-E,W/2+E,Y0+j*RD,Y0+NR*RD+.6,Z0+j*RH-.1,Z0+(j+1)*RH-RH+.02,conc,.03)
seat=box('seat',-.24,.24,.62,.94,.02,.42,seatc[0],.06); sc.collection.objects.unlink(seat)
seatm=[]; 
for m in seatc: s=seat.copy(); s.data=seat.data.copy(); s.data.materials[0]=m; seatm.append(s)
cell=0
for b in range(-1,6):
    x0=-W/2+b*9.; bb=b%4; rr=np.random.default_rng(100+bb)
    for j in range(NR):
        for i in range(10):
            x=x0+1.02+i*.775; pick=rr.integers(8); jx,js,dz=rr.normal(0,.05),rr.uniform(.92,1.08),rr.random(); 
            if x<-W/2-E or x>W/2+E: continue
            inst(seatm[bb],x,Y0+j*RD,Z0+j*RH); 
            if dz<.93: inst(people_[(pick+0)%8],x+jx,Y0+j*RD+.42,Z0+j*RH+.02-.30*0,js*1.22)
    for j in range(NR*2): box('stair',x0-.42,x0+.42,Y0+j*RD/2,Y0+NR*RD,Z0+j*RH/2-.2,Z0+(j+1)*RH/2,M('st','#ffe08a',.7) if j==0 else bpy.data.materials['st'],.02)
    # posts and roof
    box('post',x0-.09,x0+.09,Y0+NR*RD+.1,Y0+NR*RD+.28,0,7.0,steel,.03)
    v,f=ell((x0,Y0+NR*RD+.2,7.1),(.2,.2,.2)); obj('knob',(v,f),M('gold','#ffc93c',.3))
# ---- fence with boards in front
box('wall',-W/2-E,W/2+E,Y0-.35,Y0-.12,-.2,1.42,wallm,.05); box('rail',-W/2-E,W/2+E,Y0-.42,Y0-.05,1.42,1.54,steel,.05)
# ---- bunting under the roof
fl=[M('f%d'%i,c,.6) for i,c in enumerate(['#ff4d5e','#ffc21a','#2fbf71','#3f7ff0','#ff7ac0'])]
for i in range(int((W+2*E)/.45)):
    x=-W/2-E+i*.45; u=((x+W/2)%9)/9; z=6.85-4*u*(1-u)*.55; me=bpy.data.meshes.new('fl'); me.from_pydata([(x+.03,Y0+NR*RD+.15,z),(x+.42,Y0+NR*RD+.15,z-.0),(x+.225,Y0+NR*RD+.15,z-.42)],[],[(0,1,2)]); me.materials.append(fl[int(round((x+W/2)/.45))%5]); sc.collection.objects.link(bpy.data.objects.new('fl',me))
# ---- trees behind and between, soft hills
gr=[M('g%d'%i,c,.8) for i,c in enumerate(['#5fc04a','#46a93f','#7bd05a'])]; tr=M('trunk','#9a6236',.8)
tre=[]
for q in range(3):
    rr=np.random.default_rng(q); v,f=bake([ell((0,0,0),(1.5,1.3,1.45))]+[ell(n_(rr.normal(0,1,3))*np.array([1.25,1.0,1.15]),(.72,)*3) for _ in range(16)],.07,3); o=obj('tree',(v,f),gr[q]); sc.collection.objects.unlink(o); tre.append(o)
for i in range(16):
    x=-W/2+i*W/16+r.normal(0,.35); s=r.uniform(.95,1.3); 
    for d in(-W,0,W):
        if -W/2-E-3<x+d<W/2+E+3: inst(tre[i%3],x+d,11.5+(i%2)*2.6,4.6+(i%3)*.5+(i%2)*.7,s,i)
c=cam(W,10.2,(0,0,0),int(10.2*PXM)); sc.render.resolution_x=int(W*PXM); c.data.ortho_scale=W; pt=math.radians(5); c.rotation_euler=(math.pi/2-pt,0,0); c.location=(0,-20,4.95+20*math.tan(pt)); sc.render.threads_mode='FIXED'; sc.render.threads=int(sys.argv[5]) if len(sys.argv)>5 else 2
render(sys.argv[4],int(sys.argv[3]))
