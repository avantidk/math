import bpy, math, numpy as np
from people import *
U=1.72/112   # metres in one unit of the game
sc=bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'; sc.render.film_transparent=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=0; sc.render.threads_mode='AUTO'; sc.cycles.max_bounces=5; sc.cycles.transparent_max_bounces=12; sc.render.use_persistent_data=True
PITCH=math.radians(6)
def cam(w,h,at,px):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); c.type='ORTHO'; c.ortho_scale=max(w,h); o.rotation_euler=(math.pi/2-PITCH,0,0); a=np.array(at); o.location=tuple(a+np.array([0,-math.cos(PITCH),math.sin(PITCH)])*12); sc.camera=o; sc.render.resolution_x=int(px*w/h); sc.render.resolution_y=px; return o
def lights(sun=2.6,catch=True,el=50,az=0):
    l=bpy.data.lights.new('sun','SUN'); l.energy=sun; l.angle=.02; l.color=(1,.95,.86); o=bpy.data.objects.new('sun',l); sc.collection.objects.link(o); o.rotation_euler=(math.radians(90-el),0,math.radians(az))
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; bg.inputs[1].default_value=.55
    tc=nt.nodes.new('ShaderNodeTexCoord'); se=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'],se.inputs[0]); r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.0; e[0].color=(.10,.17,.05,1); e[1].position=1; e[1].color=(.22,.42,.85,1); x=e.new(.49); x.color=(.13,.2,.07,1); x=e.new(.52); x.color=(.75,.85,.95,1)
    m=nt.nodes.new('ShaderNodeMapRange'); m.inputs[1].default_value=-1; nt.links.new(se.outputs[2],m.inputs[0]); nt.links.new(m.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],bg.inputs[0])
    if catch:
        bpy.ops.mesh.primitive_plane_add(size=30); g=bpy.context.object; g.is_shadow_catcher=True; return g
def render(path,samples=32): sc.cycles.samples=samples; sc.render.filepath=path if path[0]=='/' else __import__('os').getcwd()+'/'+path; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; bpy.ops.render.render(write_still=True)
ROPEZ=59*U
def rope(x0=-3,x1=3,y=-.145,z=ROPEZ,r=.021,period=74*U/9):
    """three twisted strands; the twist repeats 9 times between two players"""
    V_=[];F_=[];n=10;st=int((x1-x0)/(period/14))
    for k in range(3):
        b=len(V_)
        for i in range(st+1):
            x=x0+(x1-x0)*i/st; a=2*math.pi*(x/period/3+k/3); cy,cz=math.cos(a)*r*.52,math.sin(a)*r*.52
            for j in range(n): q=2*math.pi*j/n; V_.append([x,y+cy+math.cos(q)*r*.56,z+cz+math.sin(q)*r*.56])
        for i in range(st):
            for j in range(n): F_.append([b+i*n+j,b+i*n+(j+1)%n,b+(i+1)*n+(j+1)%n,b+(i+1)*n+j])
    m,nt,bs=mat('rope',(.5,.33,.16),.9); no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=160; bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.6; bu.inputs['Distance'].default_value=.004; nt.links.new(no.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],bs.inputs['Normal'])
    me=bpy.data.meshes.new('rope'); me.from_pydata(V_,[],F_); me.materials.append(m); me.polygons.foreach_set('use_smooth',np.ones(len(F_),dtype=bool)); o=bpy.data.objects.new('rope',me); sc.collection.objects.link(o); return o
def pull(p,L,ph,mood=None,seed=0):
    """L = 0 dragged forward .. 1 leaning right back; ph = place in the step (0..1), feet stay where they are on the grass while the body moves back"""
    e=lambda a,b:a+(b-a)*L; k=p.c['h']/1.72; hipx=e(-9,-31)*U; hipz=e(47,35.5)*U*k**.5; an=e(.08,.78)
    f={}
    for sd,off,base in(('r',0,e(13,21)),('l',.5,e(-13,1))):       # right foot = near the camera, in front
        u=(ph+off)%1; st=27*U*.5
        if u<.72: x=(u/.72-.5); z=0; pt=0
        else: q=(u-.72)/.28; x=.5-q*(1); z=math.sin(q*math.pi)*.06; pt=-math.sin(q*math.pi)*.25
        dx=x*27*U*.72; f[sd]=dict(p=[(.12 if sd=='l' else -.12),-(base*U+dx),p.head['foot_l'][2]+z],pitch=pt-e(0,.10),out=.45 if sd=='l' else .1)
    rx=-.145; 
    return dict(hip=[.06,-hipx,hipz],plean=an*.8,slean=an,yaw=-.52,twist=-.16,hyaw=-.05,nod=e(.12,-.05),shrug=.12,reach=.3,mood=mood or('drag' if L<.3 else 'pull' if L>.7 else 'set'),
      foot_l=f['l'],foot_r=f['r'],hand_r=dict(p=[rx,-(e(13,1))*U,ROPEZ],grip=FWD,curl=1.25,elbow=[-.6,.2,-1]),hand_l=dict(p=[rx,-(e(21,9.5))*U,ROPEZ],grip=FWD,curl=1.25,elbow=[.7,0,-1]))

def joy(p,q):
    k=p.c['h']/1.72; a=2*math.pi*q; j=max(0,math.sin(a)); w=math.sin(a*1+.6)*.05; cr=max(0,-math.sin(a))
    ft=lambda sg:dict(p=[sg*.13,.02 if sg>0 else -.05,p.head['foot_l'][2]+j*.10*(1 if sg>0 else .5)],pitch=j*.6,out=.25)
    return dict(hip=[0,.05,.90*k-.06*cr],plean=.05,slean=.02+.12*j,yaw=-.55,hyaw=-.1,nod=.1,shrug=-.1+.0*j,mood='joy',lift=j*.24,foot_l=ft(1),foot_r=ft(-1),
      hand_r=dict(p=[-.36-w,-.05,1.93*k-.05*cr],curl=1.35,elbow=[-1,0,-.3]),hand_l=dict(p=[.36+w,.12,1.93*k-.05*cr],curl=1.35,elbow=[1,0,-.3]))
def mixp(a,b,u):
    if isinstance(a,dict): return {k:mixp(a[k],b[k],u) if k in a and k in b else (b[k] if k in b else a[k]) for k in {**a,**b} if not(k=='grip' and u>0)}
    if isinstance(a,(list,tuple,np.ndarray)): return (np.array(a,float)*(1-u)+np.array(b,float)*u).tolist()
    if isinstance(a,str): return b if u>.0 else a
    return a*(1-u)+b*u
def fall(p,u):
    a=pull(p,0,.2); fz=p.head['foot_l'][2]; k=p.c['h']/1.72
    mid=dict(hip=[.03,-.18,.72*k],plean=-.35,slean=-.75,yaw=-.35,twist=0,hyaw=-.2,nod=.3,shrug=.2,reach=.1,mood='fall',foot_l=dict(p=[.12,.28,fz+.05],pitch=-.5,out=.1),foot_r=dict(p=[-.12,-.02,fz],pitch=0,out=.1),hand_r=dict(p=[-.24,-.82,.55],curl=.3,elbow=[-1,.3,-.3]),hand_l=dict(p=[.22,-.9,.62],curl=.3,elbow=[1,.3,-.3]))
    end=dict(hip=[.03,-.20,.47*k],plean=-1.0,slean=-1.35,yaw=-.35,twist=0,hyaw=-.3,nod=.75,shrug=.1,reach=.1,mood='fall',foot_l=dict(p=[.14,.20,.075],pitch=-1.35,out=0,toe=0,knee=[.1,-1,-1.2]),foot_r=dict(p=[-.12,.26,.075],pitch=-1.35,out=0,toe=0,knee=[-.1,-1,-1.2]),hand_r=dict(p=[-.27,-.70,.06],curl=.1,elbow=[-1,.6,.2]),hand_l=dict(p=[.12,-.78,.06],curl=.1,elbow=[1,.6,.2]))
    return mixp(a,mid,u*2) if u<.5 else mixp(mid,end,u*2-1)
def stand(p):
    fz=p.head['foot_l'][2]; k=p.c['h']/1.72
    return dict(hip=[0,.03,.89*k],plean=-.12,slean=-.2,yaw=-.5,hyaw=-.1,nod=0,mood='set',foot_l=dict(p=[.13,.1,fz],out=.2),foot_r=dict(p=[-.13,-.08,fz],out=.2),hand_r=dict(p=[-.26,-.16,.80*k],curl=.5,elbow=[-1,1,0]),hand_l=dict(p=[.20,-.25,.80*k],curl=.5,elbow=[1,1,0]))
FR=[('p',l,f) for l in range(5) for f in range(8)]+[('j',i,0) for i in range(8)]+[('f',i,0) for i in range(6)]+[('s',0,0)]
def posed(p,fr):
    a,i,f=fr; return pull(p,i/4,f/8) if a=='p' else joy(p,i/8) if a=='j' else fall(p,(i+1)/6) if a=='f' else stand(p)
