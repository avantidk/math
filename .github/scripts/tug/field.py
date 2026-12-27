import sys; sys.path.insert(0,'.')
from people import *
from stage import *
from mathutils import Matrix
import random; random.seed(4); rg=np.random.default_rng(4)
PXU=float(sys.argv[1]); SMP=int(sys.argv[2]); E=85*U; D_=14.; X0,Z0,Z1=800,-110,300
sc.render.film_transparent=False; sc.cycles.max_bounces=4
c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); co.location=(0,-D_,E); co.rotation_euler=(math.pi/2,0,0); W_=2*X0*U; c.sensor_width=36; c.lens=36*D_/W_; c.shift_y=((Z1+Z0)/2-85)/(2*X0); sc.camera=co; sc.render.resolution_x=int(2*X0*PXU); sc.render.resolution_y=int((Z1-Z0)*PXU); c.dof.use_dof=True; c.dof.focus_distance=D_; c.dof.aperture_fstop=.9; c.clip_end=500
lights(catch=False,el=50)
# sky with soft clouds
nt=sc.world.node_tree; bg=nt.nodes['Background']; L=nt.links
tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.6,1.6,7); no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2.3; no.inputs['Detail'].default_value=9; no.inputs['Roughness'].default_value=.56; r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.50; r.color_ramp.elements[1].position=.68; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(tc.outputs['Generated'],mp.inputs[0]); L.new(mp.outputs[0],no.inputs[0]); L.new(no.outputs[0],r.inputs[0]); L.new(r.outputs[0],mx.inputs[0])
se=nt.nodes.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'],se.inputs[0]); g=nt.nodes.new('ShaderNodeValToRGB'); g.color_ramp.elements[0].color=(.62,.78,.95,1); g.color_ramp.elements[1].color=(.10,.27,.72,1); g.color_ramp.elements[1].position=.42; L.new(se.outputs[2],g.inputs[0]); L.new(g.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(1,1,1,1)
b2=nt.nodes.new('ShaderNodeBackground'); b2.inputs[1].default_value=1.0; L.new(mx.outputs[2],b2.inputs[0]); lp=nt.nodes.new('ShaderNodeLightPath'); ms=nt.nodes.new('ShaderNodeMixShader'); L.new(lp.outputs['Is Camera Ray'],ms.inputs[0]); L.new(bg.outputs[0],ms.inputs[1]); L.new(b2.outputs[0],ms.inputs[2]); L.new(ms.outputs[0],nt.nodes['World Output'].inputs[0])
def ob(name,v,f,m,smooth=False,link=True):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,x)) for x in v],[],f); [me.materials.append(x) for x in (m if isinstance(m,list) else [m])]
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(f),dtype=bool))
    o=bpy.data.objects.new(name,me); 
    if link: sc.collection.objects.link(o)
    return o
def box(x0,x1,y0,y1,z0,z1,m): return ob('box',[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)],[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]],m)
# ---------- ground: soil with mowing bands, chalk where the lines are
def ground_mat(name,blade):
    m,nt,b=mat(name,(.1,.2,.03),.75 if blade else .95); N=nt.nodes;L=nt.links; ge=N.new('ShaderNodeNewGeometry'); s=N.new('ShaderNodeSeparateXYZ'); L.new(ge.outputs['Position'],s.inputs[0]); X,Y,Z=s.outputs
    def M(op,a,b_=None,c_=None):
        n=N.new('ShaderNodeMath'); n.operation=op
        for i,v in enumerate((a,b_,c_)):
            if v is None: continue
            if isinstance(v,(int,float)): n.inputs[i].default_value=v
            else: L.new(v,n.inputs[i])
        return n.outputs[0]
    def mix(f,a,b_):
        n=N.new('ShaderNodeMix'); n.data_type='RGBA'; L.new(f,n.inputs[0])
        for i,v in((6,a),(7,b_)):
            if isinstance(v,tuple): n.inputs[i].default_value=(*v,1)
            else: L.new(v,n.inputs[i])
        return n.outputs[2]
    no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=.55; no.inputs['Detail'].default_value=5; L.new(ge.outputs['Position'],no.inputs[0]); n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=14; L.new(ge.outputs['Position'],n2.inputs[0])
    band=M('LESS_THAN',M('MODULO',M('ADD',X,1.14+22.8),2.28),1.14)
    if blade:
        col=mix(no.outputs[0],(.15,.30,.035),(.34,.50,.085)); col=mix(M('MULTIPLY',band,.33),col,(.50,.66,.15)); h=M('MULTIPLY',Z,14); col=mix(M('SUBTRACT',1,M('MINIMUM',h,1)),col,(.07,.14,.025)); col=mix(M('MULTIPLY',M('GREATER_THAN',n2.outputs[0],.62),.5),col,(.50,.46,.18))
    else: col=mix(n2.outputs[0],(.07,.055,.025),(.12,.11,.045))
    edge=M('MULTIPLY',M('SUBTRACT',n2.outputs[0],.5),.06); ln=None
    for i in range(-5,6):
        w=.062 if abs(i)==5 else .045 if i==0 else .018; a=M('LESS_THAN',M('ADD',M('ABSOLUTE',M('SUBTRACT',X,i*27*U)),edge),w); a=M('MULTIPLY',a,1. if i in(-5,0,5) else .75); ln=a if ln is None else M('MAXIMUM',ln,a)
    ln=M('MULTIPLY',ln,M('LESS_THAN',M('ABSOLUTE',M('SUBTRACT',Y,.15)),1.55)); col=mix(M('MULTIPLY',ln,.88),col,(.86,.86,.82)); L.new(col,b.inputs['Base Color'])
    if blade: b.inputs['Transmission Weight'].default_value=0; b.inputs['Subsurface Weight'].default_value=.0
    return m
gm=ground_mat('soil',False); ob('ground',[(-60,-12,0),(60,-12,0),(60,60,0),(-60,60,0)],[[0,1,2,3]],gm)
bm=ground_mat('blade',True)
def inmud(x,y):
    a=math.atan2(y-.05,x); return math.hypot(x/.98,(y-.05)/.95)<.93+.05*math.sin(3*a+1)+.04*math.sin(7*a)+.03*math.sin(17*a+2)
def patch(n,size,hh,at=None):
    v=[];f=[]
    for i in range(n):
        x,y=rg.random(2)*size-size/2
        if at and inmud(x+at[0],y+at[1]): continue
        if 1:pass
        a=rg.random()*6.283; h=hh*(.55+.6*rg.random()); w=.0035+.002*rg.random(); ca,sa=math.cos(a)*w,math.sin(a)*w; q=rg.random()*6.283; l=h*(.25+.6*rg.random()); dx,dy=math.cos(q)*l,math.sin(q)*l; b=len(v)
        v+=[(x-ca,y-sa,0),(x+ca,y+sa,0),(x+ca*.8+dx*.35,y+sa*.8+dy*.35,h*.6),(x-ca*.8+dx*.35,y-sa*.8+dy*.35,h*.6),(x+dx,y+dy,h)]; f+=[[b,b+1,b+2,b+3],[b+3,b+2,b+4]]
    return ob('patch',v,f,bm,True,False).data
near=[patch(3600,1.05,.05) for _ in range(5)]; far=[patch(1700,1.05,.055) for _ in range(3)]
for iy in range(-9,18):
    hw=int((iy+D_+1.5)*W_/2/D_)+2
    for ix in range(-hw,hw+1):
        mu=abs(ix)<=1 and abs(iy)<=1; o=bpy.data.objects.new('g',patch(3600,1.05,.05,(ix,iy)) if mu else random.choice(near if iy<4 else far)); o.location=(ix,iy,0); o.rotation_euler=(0,0,0 if mu else random.randrange(4)*math.pi/2); sc.collection.objects.link(o)
# ---------- mud pit
n=90; v=[];f=[]
def nz(x,y): return sum(math.sin(x*a+y*b+c)*d for a,b,c,d in((7,3,1,.3),(13,-9,2,.22),(23,17,.4,.16),(-31,27,3,.12),(47,51,1,.08)))
for i in range(n+1):
    for j in range(n+1):
        x=(i/n*2-1);y=(j/n*2-1); r_=math.hypot(x,y)*(1+.05*nz(x*1.3,y)); ed=max(0,1-r_); z=(.006 if r_<1.02 else -.02)+.03*min(1,ed*7)*(.55+.45*nz(x*2.4,y*1.6))*(1 if ed>0 else 0)-(.03 if r_>1 else 0)+.02*math.exp(-((r_-.93)/.06)**2); v.append((x*.98,y*.95+.05,z))
for i in range(n):
    for j in range(n): f.append([i*(n+1)+j,(i+1)*(n+1)+j,(i+1)*(n+1)+j+1,i*(n+1)+j+1])
mm,nt,b=mat('mud',(.17,.092,.045),.35); N=nt.nodes; no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=9; no.inputs['Detail'].default_value=6; bu=N.new('ShaderNodeBump'); bu.inputs['Distance'].default_value=.03; bu.inputs['Strength'].default_value=.8; nt.links.new(no.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal']); rr=N.new('ShaderNodeMapRange'); rr.inputs[1].default_value=.35; rr.inputs[2].default_value=.65; rr.inputs[3].default_value=.12; rr.inputs[4].default_value=.7; nt.links.new(no.outputs[0],rr.inputs[0]); nt.links.new(rr.outputs[0],b.inputs['Roughness'])
ob('mud',v,f,mm,True)
# ---------- boards
YB=13.6; navy,_,_=mat('navy',srgb('#0c1f4d'),.35); gold,_,_=mat('gold',srgb('#f0ae1c'),.4); white,_,_=mat('white',(.85,.85,.85),.5); fr,_,_=mat('fr',(.25,.26,.28),.4,Metallic=.6)
import glob
for i in range(-9,10):
    x=i*3.1; box(x-1.53,x+1.53,YB,YB+.05,.06,.98,navy if i%2 else gold); box(x-1.55,x-1.51,YB+.05,YB+.5,0,1.,fr)
    t=bpy.data.curves.new('t','FONT'); t.body='unkganit.com' if i%2 else 'TUG OF WAR'; t.align_x='CENTER'; t.align_y='CENTER'; t.size=.46; t.offset=.008; t.extrude=.002; o=bpy.data.objects.new('t',t); o.location=(x,YB-.012,.52); o.rotation_euler=(math.pi/2,0,0); t.materials.append(white if i%2 else navy); sc.collection.objects.link(o)
# ---------- stand: three steps with seats, a rail and a back wall
YS=15.2; con,nt,b=mat('concrete',(.36,.35,.33),.9); seat1,_,_=mat('seat',srgb('#2c5fa8'),.45); seat2,_,_=mat('seat2',srgb('#d7dbe2'),.45)
box(-45,45,YS-.6,YS+3.4,0,.30,con)
for r_ in range(3):
    y=YS+r_*.95; z=.35+r_*.45; box(-45,45,y,y+3,0 if r_==0 else z-.45,z,con)
    for i in range(-60,61):
        if i%15==0: continue
        x=i*.55; m=seat1 if (i//15)%2 else seat2; box(x-.21,x+.21,y+.42,y+.80,z+.40,z+.44,m); box(x-.21,x+.21,y+.78,y+.83,z+.44,z+.80,m)
box(-45,45,YS+3.3,YS+3.42,0,2.3,mat('wall',srgb('#d9cfb8'),.85)[0])
for i in range(-22,23): box(i*2-.02,i*2+.02,YS+3.3,YS+3.34,2.3,2.9,fr)
for z in(2.55,2.88): box(-45,45,YS+3.3,YS+3.33,z,z+.03,fr)
# ---------- trees and a school building far behind
leafm,nt,b=mat('leaf',(.07,.15,.03),.6); oi=nt.nodes.new('ShaderNodeObjectInfo'); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.06,.15,.025,1); mx.inputs[7].default_value=(.19,.30,.05,1); nt.links.new(oi.outputs['Random'],mx.inputs[0]); nt.links.new(mx.outputs[2],b.inputs['Base Color'])
def tree(k):
    r=np.random.default_rng(k); bl=[(r.normal(0,1,3)*np.array([1.5,1.3,1.0])+np.array([0,0,5.6]),.9+r.random()*.9) for _ in range(13)]; v=[];f=[]
    for i in range(15000):
        c_,R=bl[r.integers(13)]; d=n_(r.normal(0,1,3)); p=c_+d*R*(.75+.3*r.random()); a=n_(r.normal(0,1,3)); b_=n_(np.cross(a,d+r.normal(0,.5,3))); s=.09+.06*r.random(); q=len(v); v+=[p-a*s,p+b_*s*.5,p+a*s,p-b_*s*.5]; f.append([q,q+1,q+2,q+3])
    return ob('tree',v,f,leafm,False,False).data
T=[tree(k) for k in range(4)]; tr,_,_=mat('trunk',(.10,.07,.045),.9)
for i in range(-13,14):
    if -7<i<-1: continue
    o=bpy.data.objects.new('tr',T[i%4]); s=1.0+.5*random.random(); o.scale=(s,s,s*(.9+.3*random.random())); o.location=(i*4.1+random.random()*1.5,31+random.random()*7,-2.6); o.rotation_euler=(0,0,random.random()*6.28); sc.collection.objects.link(o)
cream,_,_=mat('cream',srgb('#ead9b6'),.8); brick,_,_=mat('brick',srgb('#a8553a'),.8); glass,_,_=mat('glass',(.04,.06,.09),.1); 
bx0,bx1=-30,-6; box(bx0,bx1,46,56,0,9.6,cream); box(bx0-.4,bx1+.4,44.8,56,9.6,10.1,brick)
for fl in range(3):
    box(bx0,bx1,44.9,46,3.2*fl+2.95,3.2*fl+3.2,brick)
    for i in range(13): x=bx0+i*2; box(x-.14,x+.14,44.95,45.25,3.2*fl,3.2*fl+3,cream)
    for i in range(12): x=bx0+1+i*2; box(x-.6,x+.6,45.95,46.02,3.2*fl+1,3.2*fl+2.5,glass)
sc.view_settings.exposure=.35; sc.render.threads_mode='AUTO'
out=sys.argv[3]; render(out,SMP)
