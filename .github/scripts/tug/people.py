"""Realistic people for Tug of War: MakeHuman base body (CC0, from the 'anny' package) + own clothes, hair, poses."""
import bpy, json, gzip, os, math, numpy as np
from mathutils import Vector
D=os.environ['ANNY']+'/'; M=D+'mpfb2/'
V=[];VT=[];F=[];G=[];FT=[];g=None
for l in open(M+'3dobjs/base.obj'):
    if l[:2]=='v ': V.append([float(x) for x in l.split()[1:4]])
    elif l[:3]=='vt ': VT.append([float(x) for x in l.split()[1:3]])
    elif l[:2]=='g ': g=l.split()[1]
    elif l[:2]=='f ':
        p=[q.split('/') for q in l.split()[1:]]; F.append([int(q[0])-1 for q in p]); FT.append([int(q[1])-1 for q in p]); G.append(g)
V=np.array(V);VT=np.array(VT);G=np.array(G); NV=len(V)
RIG=json.load(open(M+'rigs/standard/rig.game_engine.json')); RIG=RIG.get('bones',RIG)
VG=json.load(open(M+'mesh_metadata/basemesh_vertex_groups.json'))
W0=json.load(open(M+'rigs/standard/weights.game_engine.json'))['weights']
ORDER=[]
def _o(b):
    if b in ORDER: return
    p=RIG[b]['parent']
    if p: _o(p)
    ORDER.append(b)
for b in RIG:_o(b)
W=np.zeros((NV,len(ORDER)))
for b,l in W0.items():
    if b in ORDER:
        for i,w in l: W[i,ORDER.index(b)]=w
_s=W.sum(1); W[_s>0]/=_s[_s>0][:,None]; W[_s==0,ORDER.index('head')]=1
_c={}
def target(path):
    if path not in _c:
        p=path if os.path.exists(path) else path+'.gz'
        if not os.path.exists(p): _c[path]=None; print('missing',path)
        else:
            f=gzip.open(p,'rt') if p.endswith('.gz') else open(p); d=np.zeros((NV,3))
            for l in f:
                q=l.split()
                if len(q)==4 and q[0][0]!='#': d[int(q[0])]=[float(x) for x in q[1:]]
            _c[path]=d
    return _c[path]
MD=M+'targets/macrodetails/'
def lin(v,names,at):
    for (a,b),(x,y) in zip(zip(names,names[1:]),zip(at,at[1:])):
        if v<=y: t=(v-x)/(y-x); return [(a,1-t),(b,t)]
    return [(names[-1],1)]
def shape(c):
    v=V.copy(); gn=c['g']; A=lin(c.get('age',.42),['baby','child','young','old'],[0,.1875,.5,1]); mu=lin(c.get('mus',.55),['minmuscle','averagemuscle','maxmuscle'],[0,.5,1]); we=lin(c.get('wei',.45),['minweight','averageweight','maxweight'],[0,.5,1])
    R=c.get('race',{'caucasian':.55,'asian':.2,'african':.25})
    for a,wa in A:
        if wa<=0: continue
        for r,wr in R.items(): v+=target(f'{MD}{r}-{gn}-{a}.target')*wa*wr
        for m,wm in mu:
            for w,ww in we:
                k=wa*wm*ww
                if k<=1e-4: continue
                v+=target(f'{MD}universal-{gn}-{a}-{m}-{w}.target')*k
                h=c.get('hei',.5)
                if h!=.5: v+=target(f"{MD}height/{gn}-{a}-{m}-{w}-{'maxheight' if h>.5 else 'minheight'}.target")*k*abs(h-.5)*2
                t=target(f'{MD}proportions/{gn}-{a}-{m}-{w}-idealproportions.target')
                if t is not None: v+=t*k*c.get('prop',.5)
    return v
FU=D+'faceunits01/targets/faceunits/'
MOOD={'set':dict(browDownLeft=.5,browDownRight=.5,mouthPressLeft=.6,mouthPressRight=.6),
 'pull':dict(browDownLeft=1,browDownRight=1,eyeSquintLeft=.9,eyeSquintRight=.9,noseSneerLeft=.7,noseSneerRight=.7,mouthStretchLeft=.8,mouthStretchRight=.8,mouthUpperUpLeft=.6,mouthUpperUpRight=.6,mouthLowerDownLeft=.8,mouthLowerDownRight=.8,cheekSquintLeft=.6,cheekSquintRight=.6),
 'drag':dict(browInnerUp=1,eyeWideLeft=.7,eyeWideRight=.7,jawOpen=.45,mouthStretchLeft=.4,mouthStretchRight=.4),
 'joy':dict(mouthSmileLeft=1,mouthSmileRight=1,jawOpen=.55,cheekSquintLeft=.7,cheekSquintRight=.7,browOuterUpLeft=.5,browOuterUpRight=.5),'fall':dict(browInnerUp=1,eyeBlinkLeft=.8,eyeBlinkRight=.8,jawOpen=.5),
 'calm':dict(mouthSmileLeft=.5,mouthSmileRight=.5)}
conv=lambda v: np.stack([v[:,0],-v[:,2],v[:,1]],1)*.1      # metres, z up, facing -y, left = +x
n_=lambda a: a/(np.linalg.norm(a)+1e-12)
def frame(d,h):          # orthonormal frame from a direction and a hint
    d=n_(d); s=n_(h-d*np.dot(h,d)); return np.stack([d,s,np.cross(d,s)],1)
def rot(ax,a):
    ax=n_(np.asarray(ax,float)); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
FWD=np.array([0,-1.,0]);UP=np.array([0,0,1.]);LEFT=np.array([1.,0,0])

def mat(name,col,rough=.6,sss=0,bump=None,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.012,.005,.003); b.inputs['Subsurface Scale'].default_value=1
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m,nt,b
srgb=lambda h: tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5)))

class Person:
    def __init__(s,c):
        s.c=c; v=conv(shape(c)); s.gz=v[13380:].min() if 0 else v[:13380,2].min(); v[:,2]-=s.gz; k=c['h']/ (v[:13380,2].max()); v*=k; s.v=v; s.k=k
        cube=lambda n:v[VG[n][0][0]:VG[n][0][1]+1].mean(0)
        s.head={b:cube(RIG[b]['head']['cube_name']) if 'cube_name' in RIG[b]['head'] else np.array(RIG[b]['head']['default_position'])*k for b in ORDER}; s.tail={b:cube(RIG[b]['tail']['cube_name']) if 'cube_name' in RIG[b]['tail'] else np.array(RIG[b]['tail']['default_position'])*k for b in ORDER}
        s.moods={m:conv(sum(target(FU+u+'.target')*w for u,w in d.items()))*k for m,d in MOOD.items()}
        s.objs=[]; s.build()
    # ---- meshes: each keeps rest vertices, weights and an optional face-expression map
    def add(s,name,rest,faces,W_,mats,uv=None,face=None,mi=None,attrs=None,sub=0,smooth=True):
        me=bpy.data.meshes.new(name); me.from_pydata(rest.tolist(),[],faces); 
        for m in mats: me.materials.append(m)
        if mi is not None: me.polygons.foreach_set('material_index',np.asarray(mi,dtype=np.int32))
        me.polygons.foreach_set('use_smooth',np.ones(len(faces),dtype=bool) if smooth else np.zeros(len(faces),dtype=bool))
        a=me.attributes.new('rest','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',rest.astype(np.float32).ravel())
        for n,val in (attrs or {}).items(): a=me.attributes.new(n,'FLOAT','POINT'); a.data.foreach_set('value',np.asarray(val,dtype=np.float32))
        if uv is not None:
            u=me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv',np.asarray(uv,dtype=np.float32).ravel())
        o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
        if sub: d=o.modifiers.new('s','SUBSURF'); d.levels=d.render_levels=sub
        s.objs.append((o,rest,W_,face)); return o
    def part(s,names,vmask=None):
        idx=[i for i in range(len(F)) if G[i] in names and (vmask is None or vmask[F[i]].all())]; used=np.unique(np.concatenate([F[i] for i in idx])); mp=-np.ones(NV,int); mp[used]=range(len(used))
        return used,[[int(mp[j]) for j in F[i]] for i in idx],np.concatenate([VT[FT[i]] for i in idx])
    def normals(s,v,groups):
        n=np.zeros((NV,3))
        for i in range(len(F)):
            if G[i] in groups:
                f=F[i]; a=np.cross(v[f[2]]-v[f[0]],v[f[3]]-v[f[1]]); n[f]+=a
        l=np.linalg.norm(n,axis=1); n[l>0]/=l[l>0][:,None]; return n
    def build(s):
        c=s.c; v=s.v; k=s.k; H=s.head; bot=c.get('bot')
        # clothing limits measured in the rest pose
        ua=H['lowerarm_l']-H['upperarm_l']; s.sl=[]
        side=np.where(v[:,0]>=0,1,-1); av=np.abs(v[:,0]); vv=np.stack([av,v[:,1],v[:,2]],1); t=(vv-H['upperarm_l'])@ua/(ua@ua)       # along the upper arm: 0 shoulder, 1 elbow
        fa=H['hand_l']-H['lowerarm_l']
        waist=H['thigh_l'][2]-.02; ank=H['foot_l'][2]+.02; collar=H['neck_01'][2]-.005
        armish=W[:,[ORDER.index(b) for b in ORDER if 'arm' in b or 'hand' in b or b[:-5] in('thumb','index','middle','ring','pinky')]].sum(1)
        sleeve=c.get('sleeve',.78)
        # body
        nb=s.normals(v,['body']); hide=(v[:,2]<collar-.012)&(v[:,2]>ank+.04)&~((armish>.5)&(t>sleeve-.12))&~((armish>.5)&(v[:,2]<.0))
        hide&=~((armish>.5)&(t>sleeve-.12)); hide|=v[:,2]<ank+.02
        neckfront=(v[:,2]>collar-.012); hide&=~neckfront
        if bot: hide|=v[:,2]>H['head'][2]+.035
        used,fc,uv=s.part(['body'],~hide)
        # scalp
        hd=H['head']; top=v[:13380,2].max(); eye=v[14598:14742].mean(0); s.eye=eye; s.top=top; hh=top-eye[2]; yb=v[:13380,1][v[:13380,2]>eye[2]].max(); yf=v[:13380,1][v[:13380,2]>eye[2]].min(); s.yb=yb;s.yf=yf
        X=v; fr=(X[:,1]-yf)/(yb-yf); line=eye[2]+hh*np.interp(fr,[0,.12,.3,.42,.55,.75,1],[.75,.6,.42,.05,-.05,-.55,-.75]); scalp=np.clip((X[:,2]-line)/.012,0,1); ear=(np.abs(X[:,0])>.066*k*1.0)&(X[:,2]<eye[2]+.02)&(fr>.35)&(fr<.75); scalp[ear]*=0; s.scalp=scalp; s.nb=nb
        eb=np.exp(-((X[:,2]-(eye[2]+.021*k-.25*np.maximum(0,np.abs(X[:,0])-.045*k)))/(.0035*k))**2)*(np.abs(X[:,0])>.012*k)*(np.abs(X[:,0])<.055*k)*(X[:,1]<eye[1]+.012)
        lips=np.zeros(NV)
        skin,nt,b=mat('skin',srgb(c['skin']) if not bot else (.62,.66,.72),.48 if not bot else .28,.12 if not bot else 0)
        if bot: b.inputs['Metallic'].default_value=.35; b.inputs['Coat Weight'].default_value=.6
        N=nt.nodes;L=nt.links
        def attr(nm): a=N.new('ShaderNodeAttribute'); a.attribute_name=nm; return a
        def mixn(fac,a,col):
            m=N.new('ShaderNodeMix'); m.data_type='RGBA'; L.new(fac,m.inputs[0]); 
            if isinstance(a,tuple): m.inputs[6].default_value=(*a,1)
            else: L.new(a,m.inputs[6])
            m.inputs[7].default_value=(*col,1); return m.outputs[2]
        if not bot:
            sk=np.array(srgb(c['skin'])); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=9; L.new(attr('rest').outputs['Vector'],no.inputs['Vector'])
            o=mixn(no.outputs[0],tuple(sk*1.1),tuple(sk*np.array([.92,.8,.76])))
            for f_,col in (('mpfb_lips.jpg',sk*np.array([.85,.45,.45])),):
                im=N.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(M+'textures/'+f_,check_existing=True); o=mixn(im.outputs[0],o,tuple(col))
            o=mixn(attr('brow').outputs['Fac'],o,srgb(c['hair'])); o=mixn(attr('scalp').outputs['Fac'],o,tuple(np.array(srgb(c['hair']))*.8)); L.new(o,b.inputs['Base Color'])
        s.add('body',v[used],fc,W[used],[skin],uv,used,None,{'scalp':scalp[used]*(0 if bot else 1),'brow':eb[used]*.85},sub=1)
        # eyes, teeth
        ew,_,_=mat('eye',(.8,.78,.75),.12); ei,nt2,b2=mat('iris',(.05,.025,.015),.1)
        for nm in (() if bot else ('helper-l-eye','helper-r-eye')):
            u,f,_u=s.part([nm]); cc=v[u].mean(0); fr0=v[u][:,1].min(); mi=[1 if (v[u][q].mean(0)[1]<fr0+.0022*k and np.hypot(*(v[u][q].mean(0)-cc)[[0,2]])<.0062*k) else 0 for q in f]; s.add(nm,v[u],f,W[u],[ew,ei],None,u,mi,sub=1)
        tm,_,_=mat('teeth',(.75,.72,.65),.3); u,f,_u=s.part(['helper-upper-teeth','helper-lower-teeth']); bot or s.add('teeth',v[u],f,W[u],[tm],None,u)
        # clothes: from the helper suit, cut in the shader with the rest position
        nt_=s.normals(v,['helper-tights']); tv=np.zeros(NV,bool); tv[15328:18002]=True
        arm=armish>.5; fem=c['g']=='female'
        hem=waist-.075
        shirt=tv&(((~arm)&(v[:,2]>hem-.05))|(arm&(t<sleeve+.3)))
        loose=.012+.013*np.clip((collar-.12-v[:,2])/.3,0,1)+.010*np.clip(t,0,1)*arm; 
        u,f,_u=s.part(['helper-tights'],shirt); 
        cm=s.cloth('jersey',(.62,.62,.62),c.get('stripe'),lambda A:0,.8); cut=np.maximum(np.where(arm,(t-sleeve)*np.linalg.norm(ua),-1),np.where(arm,-1,hem-v[:,2]))
        cut=np.maximum(cut,np.where((~arm)&(v[:,2]>collar-.045),v[:,2]-(collar+.012-.22*np.maximum(0,.02-(v[:,1]-H['neck_01'][1])-.03)),-1))
        jo=s.add('jersey',v[u]+nt_[u]*(loose[u][:,None]),f,W[u],[cm],None,None,None,{'cut':cut[u],'arm':(arm*1.)[u],'t':t[u]*arm[u]},sub=2); s.wr(jo,.011,7); jo.pass_index=1; s.jersey=jo
        pants=tv&(v[:,2]<H['spine_01'][2]+.03)&~arm; u,f,_u=s.part(['helper-tights'],pants); leg=np.clip((waist-v[:,2])/.3,0,1)
        pm=s.cloth('pants',srgb(c.get('pants','#1c2233')),None,None,.75,side=c.get('pstripe')); po=s.add('pants',v[u]+nt_[u]*((.006+.016*leg)[u][:,None]),f,W[u],[pm],None,None,None,{'cut':(ank-.005-v[u][:,2]),'arm':np.zeros(len(u)),'t':np.zeros(len(u))},sub=2); s.wr(po,.012,6); po.pass_index=2
        # shoes: convex hull of each foot, rounded, with a sole
        import bmesh
        up,_,_=mat('shoe',srgb(c.get('shoe','#e8e8ea')),.5); so,_,_=mat('sole',srgb('#f4f4f2'),.6)
        for sd in 'lr':
            q=np.arange(13380); q=q[(v[q,2]<H['foot_l'][2]+.035)&((v[q,0]>0)==(sd=='l'))]; p=v[q].copy(); cc=p.mean(0); p[:,:2]=cc[:2]+(p[:,:2]-cc[:2])*1.06; p[:,2]=np.maximum(p[:,2],0); toe=p[:,1]<np.percentile(p[:,1],25); p[toe,2]=p[toe,2]*1.25+.004
            bm=bmesh.new(); [bm.verts.new(x) for x in p]; r=bmesh.ops.convex_hull(bm,input=bm.verts[:]); bmesh.ops.delete(bm,geom=list({e for e in r['geom_interior']+r['geom_unused'] if isinstance(e,bmesh.types.BMVert)}),context='VERTS'); me=bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free()
            o=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(o); d=o.modifiers.new('r','REMESH'); d.mode='VOXEL'; d.voxel_size=.007; d2=o.modifiers.new('m','SMOOTH'); d2.iterations=9; d2.factor=.6
            ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m2=ev.to_mesh(); pv=np.array([x.co[:] for x in m2.vertices]); pf=[list(x.vertices) for x in m2.polygons]; ev.to_mesh_clear(); bpy.data.objects.remove(o)
            pv[:,2]-=.012; yl=[(pv[x][:,1].mean()-pv[:,1].min())/np.ptp(pv[:,1]) for x in pf]; mi=[1 if pv[x][:,2].mean()<.012 else (2 if (.42<yl[q]<.5 or .56<yl[q]<.64) and pv[x][:,2].mean()<.06 else 0) for q,x in enumerate(pf)]; Wf=np.zeros((len(pv),len(ORDER))); bl=np.clip((H['ball_l'][1]+.02-pv[:,1])/.04,0,1); Wf[:,ORDER.index('ball_'+sd)]=bl; Wf[:,ORDER.index('foot_'+sd)]=1-bl; low=pv[:,2]<.012; ce=pv.mean(0); pv[low,:2]=ce[:2]+(pv[low,:2]-ce[:2])*1.035
            s.add('shoe',pv,pf,Wf,[up,so,mat('sh2',srgb(c.get('shoe2','#30343c')),.5)[0]],mi=mi)
        if bot: s.botparts()
        else: s.hairs()
    def cloth(s,name,col,stripe,_,rough,side=None):
        m,nt,b=mat(name,col,rough); N=nt.nodes;L=nt.links; b.inputs['Sheen Weight'].default_value=.25
        a=N.new('ShaderNodeAttribute'); a.attribute_name='rest'; ct=N.new('ShaderNodeAttribute'); ct.attribute_name='cut'
        mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,.45); mp.inputs['Rotation'].default_value=(.5,.3,0); L.new(a.outputs['Vector'],mp.inputs['Vector']); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=22; no.inputs['Detail'].default_value=3; no.inputs['Distortion'].default_value=1.2; L.new(mp.outputs[0],no.inputs['Vector']); bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=.02; L.new(no.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],b.inputs['Normal'])
        lt=N.new('ShaderNodeMath'); lt.operation='LESS_THAN'; lt.inputs[1].default_value=0; L.new(ct.outputs['Fac'],lt.inputs[0]); L.new(lt.outputs[0],b.inputs['Alpha'])
        if name=='jersey':   # a pale band near the hems
            r=N.new('ShaderNodeMath'); r.operation='GREATER_THAN'; r.inputs[1].default_value=-.016; L.new(ct.outputs['Fac'],r.inputs[0]); x=N.new('ShaderNodeMix'); x.data_type='RGBA'; L.new(r.outputs[0],x.inputs[0]); x.inputs[6].default_value=(*col,1); x.inputs[7].default_value=(.2,.2,.2,1); L.new(x.outputs[2],b.inputs['Base Color'])
        if side:   # stripe down the side of the trousers
            se=N.new('ShaderNodeSeparateXYZ'); L.new(a.outputs['Vector'],se.inputs[0]); nm=N.new('ShaderNodeAttribute'); nm.attribute_name='stripe'; x=N.new('ShaderNodeMix'); x.data_type='RGBA'; L.new(nm.outputs['Fac'],x.inputs[0]); x.inputs[6].default_value=(*col,1); x.inputs[7].default_value=(*srgb(side),1); L.new(x.outputs[2],b.inputs['Base Color'])
        return m
    def wr(s,o,st,sc):
        t=bpy.data.textures.new('w','CLOUDS'); t.noise_scale=1/sc; t.noise_depth=2; uv=o.data.uv_layers.new(name='R')
        r=np.array([o.data.attributes['rest'].data[l.vertex_index].vector[:] for l in o.data.loops]); uvv=np.stack([np.arctan2(r[:,0]*0+r[:,1]-.0,r[:,0])*.18+r[:,0]*.7,r[:,2]*.8],1); uv.data.foreach_set('uv',uvv.astype(np.float32).ravel())
        d=o.modifiers.new('w','DISPLACE'); d.texture=t; d.texture_coords='UV'; d.uv_layer='R'; d.strength=st*2; d.mid_level=.5
    # ---- hair: real strands
    def hairs(s):
        c=s.c; r=np.random.default_rng(c.get('seed',1)); v=s.v; k=s.k; st=c['style']; hc=srgb(c['hair']); H=s.head
        hm,nt,b=mat('hair',hc,.38); b.inputs['Specular IOR Level'].default_value=.55
        tri=[]; 
        for i in range(len(F)):
            if G[i]=='body' and s.scalp[F[i]].mean()>.4: tri+=[F[i][:3],[F[i][0],F[i][2],F[i][3]]]
        tri=np.array(tri); A=v[tri]; ar=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1); 
        n=c.get('strands',7000); ti=r.choice(len(tri),n,p=ar/ar.sum()); q=r.random((n,2)); q[q.sum(1)>1]=1-q[q.sum(1)>1]; q=np.c_[1-q.sum(1),q]; P=(A[ti]*q[:,:,None]).sum(1); Nn=(s.nb[tri][ti]*q[:,:,None]).sum(1); Nn/=np.linalg.norm(Nn,axis=1)[:,None]
        cen=np.array([0,(s.yb+s.yf)/2+.01,s.eye[2]+.03]); S=[]; rad=[]; fr=((P[:,1]-s.yf)/(s.yb-s.yf))
        def strand(pts,w): S.append(pts); rad.append(w)
        hgt=(P[:,2]-s.eye[2])/(s.top-s.eye[2])
        if st in('short','curly','crop','side'):
            ln=dict(short=.036,curly=.045,crop=.014,side=.05)[st]*np.clip(.35+.9*hgt,.3,1.15)
            for i in range(n):
                comb=np.array([.0,.35,-.15]) if st!='side' else np.array([.8,.3,-.2]); m=7 if st!='curly' else 9; p=P[i].copy()-Nn[i]*.002; pts=[p.copy()]; d=n_(Nn[i]*(.9 if st!='side' else .7)+comb*.55+r.normal(0,.16,3)); ph=r.random()*6.3
                for j in range(m-1):
                    stp=ln[i]/(m-1); d=n_(d+comb*.12-np.array([0,0,.10])+(Nn[i]*-.05)); 
                    p=p+d*stp; e=np.zeros(3)
                    if st=='curly': a=ph+j*1.5; e=np.cross(d,[0,0,1])*math.cos(a)*.007+np.array([0,0,1])*math.sin(a)*.007
                    pts.append(p+e)
                strand(np.array(pts),.0011 if st!='curly' else .0013)
        else:   # long hair drawn back to a tie, then a tail / braid / bun / loose
            tie=np.array([0,s.yb+.012,s.eye[2]+dict(pony=.05,braid=-.045,bun=.055,bob=0)[st]])
            for i in range(n):
                p=P[i]; m=10; pts=[]; 
                if st=='bob':
                    sd=np.sign(p[0]) or 1; e=np.array([sd*(.080+.012*r.random())*k,(.02+.09*fr[i]-.045)*k+cen[1]-.0,s.eye[2]-.095-.02*r.random()]); 
                    if fr[i]>.6: e=np.array([p[0]*1.15,s.yb+.018*r.random()+.004,s.eye[2]-.10-.02*r.random()])
                    c1=cen+n_(p-cen)*np.array([.098,.112,.118])*k*(1+.05*r.random()); c1[2]=max(c1[2],s.eye[2]+.03); c1[0]=sd*max(abs(c1[0]),.045)
                    for j in range(m): t=j/(m-1); pts.append((1-t)**2*p+2*t*(1-t)*np.array([sd*.092*k,(p[1]+e[1])/2,s.eye[2]+.06])+t*t*e if fr[i]<=.6 else (1-t)**2*p+2*t*(1-t)*np.array([p[0]*1.1,s.yb+.03,s.eye[2]+.04])+t*t*e)
                else:
                    for j in range(m):
                        t=j/(m-1); x=(1-t)*p+t*tie; d=x-cen; R=np.array([.079,.102,.1])*k; q0=n_(d/R); sph=cen+q0*R*(1.0+.02*math.sin(i)); w=min(1,4*t*(1-t)); y=x*(1-w)+w*(sph if np.linalg.norm(d/R)<1 else x); pts.append(y+n_(d)*(.004+.006*min(1,6*t*(1-t))))
                strand(np.array(pts),.0011)
            if st in('pony','braid'):
                L_=dict(pony=.24,braid=.30)[st]; s.tail0=len(S)
                for i in range(1300):
                    a=r.random()*6.283; rr=math.sqrt(r.random()); pts=[]; ll=L_*(.75+.25*r.random())
                    for j in range(14):
                        t=j/13; prof=(.016+.02*math.sin(min(1,t*1.6)*math.pi*.6)*(1-t*.75)) if st=='pony' else (.015*(1-.45*t)*(1+.28*abs(math.sin(t*math.pi*7)))); a2=a+(t*3 if st=='braid' else 0)
                        cx=tie+np.array([0,.035*math.sin(min(1,t*2)*1.57)+(.02*t if st=='pony' else .0),-ll*t**1.25+(.018*math.sin(min(1,t*3)*math.pi) if st=='pony' else 0)]); pts.append(cx+np.array([math.cos(a2)*prof*rr*1.1,math.sin(a2)*prof*rr*.8,0]))
                    strand(np.array(pts),.0011)
            if st=='bun':
                for i in range(1500):
                    a=r.random()*6.283; n1=n_(r.normal(0,1,3)); u_=n_(np.cross(n1,[.3,1,.2])); w_=np.cross(n1,u_); R=.030*(.85+.2*r.random()); cc=tie+np.array([0,.018,0]); strand(np.array([cc+(u_*math.cos(a+x*.35)+w_*math.sin(a+x*.35))*R for x in range(10)]),.0012)
        s.strands(S,rad,hm,'hair')
        if c.get('band'):
            bm_,_,_=mat('band',(.62,.62,.62),.8); a=np.linspace(0,6.283,49)[:-1]; zc=s.eye[2]+.055*k; pv=[];pf=[]
            sc=v[:13380]; 
            for q in a:
                d=np.array([math.sin(q),-math.cos(q)]); z=zc-.018*((1+math.cos(q))/2-.5)*-1; ring=sc[np.abs(sc[:,2]-z)<.012]; ex=((ring[:,:2]-cen[:2])@d).max()+.0055
                for dz in(-.011,.011): pv.append([cen[0]+d[0]*ex,cen[1]+d[1]*ex,z+dz])
            for i in range(48): j=(i+1)%48; pf.append([2*i,2*j,2*j+1,2*i+1])
            pv=np.array(pv); Wb=np.zeros((96,len(ORDER))); Wb[:,ORDER.index('head')]=1; o=s.add('band',pv,pf,Wb,[bm_]); d=o.modifiers.new('t','SOLIDIFY'); d.thickness=.004; o.pass_index=1
    def strands(s,S,rad,m,name):       # thin 3-sided tubes, rigid with the head (tails swing with an extra weight)
        ver=[];fac=[];sw=[]; b=0
        for p,w in zip(S,rad):
            n=len(p); d=np.gradient(p,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]+1e-9; x=np.cross(d,[.31,.2,.93]); x/=np.linalg.norm(x,axis=1)[:,None]+1e-9; y=np.cross(d,x); ww=w*np.linspace(1,.35,n)[:,None]
            for a in(0,2.094,4.189): ver.append(p+x*ww*math.cos(a)+y*ww*math.sin(a))
            for j in range(n-1):
                for a in range(3): e=(a+1)%3; fac.append([b+a*n+j,b+e*n+j,b+e*n+j+1,b+a*n+j+1])
            b+=3*n
        ver=np.concatenate(ver); Wb=np.zeros((len(ver),len(ORDER))); Wb[:,ORDER.index('head')]=1; s.add(name,ver,fac,Wb,[m]); s.hairo=len(s.objs)-1; s.hv=ver
    def botparts(s):
        k=s.k; cen=np.array([0,(s.yb+s.yf)/2,(s.top+s.eye[2])/2-.018]); wh,_,_=mat('shell',(.8,.82,.86),.18,Coat_Weight=1.); vi,nt,b=mat('visor',(.01,.012,.02),.05,Coat_Weight=1.); le,_,b3=mat('led',(0,0,0),.3); b3.inputs['Emission Color'].default_value=(.1,.9,1,1); b3.inputs['Emission Strength'].default_value=6
        def ell(R,off,m,cut=None,pw=2.4):
            pv=[];pf=[];n=48;mm=28
            for i in range(mm+1):
                for j in range(n):
                    a=math.pi*i/mm;q=2*math.pi*j/n; d=np.array([math.sin(a)*math.sin(q),-math.sin(a)*math.cos(q),math.cos(a)]); r=(np.abs(d)**pw).sum()**(-1/pw); pv.append(cen+off+d*r*np.array(R))
            pv=np.array(pv)
            for i in range(mm):
                for j in range(n):
                    f=[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j]
                    if cut is None or cut((pv[f].mean(0)-cen-off)/np.array(R)): pf.append(f)
            Wb=np.zeros((len(pv),len(ORDER)));Wb[:,ORDER.index('head')]=1; return s.add('bot',pv,pf,Wb,[m])
        ell((.105,.122,.142),np.zeros(3),wh); ell((.094,.119,.082),np.array([0,-.0125,.012]),vi,lambda d:d[1]<-.05,3)
        for x in(-1,1):
            ell((.012,.012,.02),np.array([x*.036,-.120,.016]),le)
            ell((.022,.04,.04),np.array([x*.106,.0,.0]),mat('ear',(.62,.62,.62),.4)[0]); s.objs[-1][0].pass_index=1
    # ---- posing: linear blend skinning with own inverse kinematics
    def pose(s,p):
        H=s.head; T=s.tail; Gm={}; P={}; loc=p.get('loc',{})
        def put(b,Gg=None):
            pa=RIG[b]['parent']
            if pa: P[b]=P[pa]+Gm[pa]@(H[b]-H[pa]); Gm[b]=(Gm[pa]@loc[b] if b in loc else Gm[pa]) if Gg is None else Gg
        P['Root']=H['Root'].copy(); Gm['Root']=np.eye(3); yaw=rot(UP,p.get('yaw',0))
        pel=yaw@rot(LEFT,-p['plean']); P['pelvis']=np.array(p['hip'],float); Gm['pelvis']=pel
        dl=(p['slean']-p['plean'])/3
        for i in(1,2,3): Gm_=Gm['pelvis' if i==1 else f'spine_0{i-1}']; put(f'spine_0{i}',yaw@rot(UP,p.get('twist',0)*i/3)@rot(LEFT,-(p['plean']+dl*i))@rot(FWD,p.get('roll',0)*i/3))
        put('neck_01',yaw@rot(UP,p.get('hyaw',0)*.5)@rot(LEFT,-(p['slean']*.55+p.get('nod',0)*.4))); put('head',yaw@rot(UP,p.get('hyaw',0))@rot(LEFT,-(p['slean']*.15+p.get('nod',0)))@rot(FWD,p.get('tilt',0)))
        def ik(a,b,e,tgt,hint,hinge,gs):
            put(a[0]) if 0 else None
            A=P[b]; l1=np.linalg.norm(H[e]-H[b]); l2=np.linalg.norm(H[gs]-H[e]); d=np.array(tgt)-A; D_=min(np.linalg.norm(d),(l1+l2)*.997); u=n_(d); q=(l1*l1+D_*D_-l2*l2)/(2*l1*D_); h_=n_(hint-u*np.dot(hint,u)); el=A+u*l1*q+h_*l1*math.sqrt(max(0,1-q*q)); en=A+u*D_
            ax=n_(np.cross(el-A,en-el)) if q<.9999 else n_(np.cross(u,h_)); ax=n_(np.cross(h_,u))*-1
            r1=frame(H[e]-H[b],hinge); r2=frame(H[gs]-H[e],hinge); Gm[b]=frame(el-A,ax)@r1.T; P[e]=el; Gm[e]=frame(en-el,ax)@r2.T; P[gs]=en
        for sd,sg in(('l',1),('r',-1)):
            put('thigh_'+sd); f=p['foot_'+sd]; kn=np.array(f.get('knee',[sg*.18,-1,.15]),float)
            ik(('x',),'thigh_'+sd,'calf_'+sd,np.array(f['p'],float),kn,LEFT*-1,'foot_'+sd); Gm['foot_'+sd]=rot(UP,sg*f.get('out',.25)+p.get('yaw',0))@rot(LEFT,f.get('pitch',0)); put('ball_'+sd,Gm['foot_'+sd]@rot(LEFT,f.get('toe',0)))
            sh=p.get('shrug',0); put('clavicle_'+sd,Gm['spine_03']@rot(FWD,-sg*sh)@rot(UP,-sg*p.get('reach',0)))
            put('upperarm_'+sd); a=p['hand_'+sd]; hr=H['hand_'+sd]-H['lowerarm_'+sd]; ur=H['lowerarm_'+sd]-H['upperarm_'+sd]; hinge=n_(np.cross(ur,hr))
            eh=np.array(a.get('elbow',[sg*.5,.4,-1]),float); kn_=n_(H['pinky_01_'+sd]-H['index_01_'+sd]); hd=n_(H['middle_01_'+sd]-H['hand_'+sd]); tgt=np.array(a['p'],float); f1=n_(H['middle_02_'+sd]-H['middle_01_'+sd]); f2=n_(H['middle_03_'+sd]-H['middle_02_'+sd]); cax=n_(np.cross(f1,f2)); cax=n_(kn_*np.sign(np.dot(cax,kn_))); flex=n_(np.cross(cax,hd))
            if 'grip' in a:     # grip = direction of the rope towards the other team; palm centre on the rope
                g_=n_(np.array(a['grip'],float)); fd=n_(tgt-P['upperarm_'+sd]); d2=n_(fd-g_*np.dot(fd,g_)*.72); 
                Gh=frame(d2,-g_)@frame(hd,kn_).T; pn=Gh@flex; tgt=tgt-d2*.080-pn*.030
            ik(('x',),'upperarm_'+sd,'lowerarm_'+sd,tgt,eh,hinge*-1 if 0 else hinge,'hand_'+sd)
            if 'grip' in a: Gm['hand_'+sd]=Gh
            else: Gm['hand_'+sd]=Gm['lowerarm_'+sd]@a.get('rot',np.eye(3))
            cu=a.get('curl',.3); ax=cax
            for fi in('index','middle','ring','pinky'):
                for j in(1,2,3): put(f'{fi}_0{j}_{sd}',(Gm['hand_'+sd] if j==1 else Gm[f'{fi}_0{j-1}_{sd}'])@rot(ax,cu*(.8 if j==1 else 1.)))
            td=n_(H['thumb_03_'+sd]-H['thumb_01_'+sd]); tx=n_(np.cross(td,flex))
            for j in(1,2,3): put(f'thumb_0{j}_{sd}',(Gm['hand_'+sd] if j==1 else Gm[f'thumb_0{j-1}_{sd}'])@(rot(np.cross(td,hd),.75*min(1,cu)) if j==1 else rot(tx,cu*.3)))
        s.P=P; s.Gm=Gm
        R=np.stack([Gm[b] for b in ORDER]); t=np.stack([P[b]-Gm[b]@H[b] for b in ORDER]); fc=s.moods[p.get('mood','set')]*p.get('mk',1)
        lift=p.get('lift',0); gr=p.get('global')
        for i,(o,rest,Wt,face) in enumerate(s.objs):
            r=rest+(fc[face] if face is not None else 0)
            if o.name.startswith('hair') and s.c['style'] in('pony','braid'):   # the tail hangs down whatever the head does
                nb=np.clip((r[:,1]-s.yb-.012)/.03,0,1)*np.clip((s.eye[2]+.06-r[:,2])/.05,0,1); base=np.array([0,s.yb+.02,s.eye[2]+dict(pony=.05,braid=-.045)[s.c['style']]]); w=R[ORDER.index('head')]; q=r@w.T+t[ORDER.index('head')]; bb=w@base+t[ORDER.index('head')]; h2=yaw@rot(LEFT,-p['slean']*.5+p.get('swing',0)); q2=(r-base)@h2.T+bb; x=q*(1-nb[:,None])+q2*nb[:,None]
            else:
                x=np.einsum('vb,bij,vj->vi',Wt,R,r,optimize=True)+Wt@t
            if gr is not None: x=(x-gr[1])@gr[0].T+gr[2]
            x[:,2]+=lift; w=np.stack([-x[:,1],x[:,0],x[:,2]],1)+np.array(p.get('at',[0,0,0]))   # scene: facing +x, camera at -y
            o.data.vertices.foreach_set('co',w.astype(np.float32).ravel()); o.data.update()
