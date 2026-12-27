import sys,os,time; sys.path.insert(0,'.')
from people import *
from stage import *
from cast import CAST
B=95; Z0,Z1=-14,162; PX=2.2
def setup(px=PX):
    c=cam(2*B*U,(Z1-Z0)*U,(0,0,(Z1+Z0)/2*U/math.cos(PITCH)),int((Z1-Z0)*px)); sc.render.resolution_x=int(2*B*px); c.data.ortho_scale=2*B*U; sc.render.threads_mode='FIXED'; sc.render.threads=1
    return lights()
def masks(p,g,extra=()):
    ho=bpy.data.materials.get('holdout')
    if not ho: ho=bpy.data.materials.new('holdout'); ho.use_nodes=True; nt=ho.node_tree; nt.nodes.clear(); h=nt.nodes.new('ShaderNodeHoldout'); o=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(h.outputs[0],o.inputs[0])
    old=[]
    for o in [x[0] for x in p.objs]+list(extra):
        if o.pass_index==1: continue
        for i,m in enumerate(o.data.materials): old.append((o,i,m)); 
    for o,i,m in old:
        if o.name.startswith('pants'):   # keeps its cut
            continue
        o.data.materials[i]=ho
    return old
if __name__=='__main__':
    n=sys.argv[1]; pick=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else range(len(FR)); os.makedirs('fr/'+n,exist_ok=True)
    g=setup(); p=Person(CAST[n]); ro=rope(-45*U,29*U); ro.visible_shadow=False
    for i in pick:
        t=time.time(); p.pose(posed(p,FR[i])); ro.hide_render=FR[i][0]!='p'; render(f'fr/{n}/{i:02d}.png',20); t1=time.time()
        old=masks(p,g,[ro]); hid=[x[0] for x in p.objs if x[0].name.startswith('pants')]; 
        g.hide_render=True; ph=bpy.data.objects
        for o in hid: o.is_holdout=True
        sc.cycles.use_denoising=False; render(f'fr/{n}/{i:02d}m.png',4); sc.cycles.use_denoising=True; g.hide_render=False
        for o in hid: o.is_holdout=False
        for o,k,m in old: o.data.materials[k]=m
        print('T',n,i,round(t1-t,1),round(time.time()-t1,1),flush=True)
