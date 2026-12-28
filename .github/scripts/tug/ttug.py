"""Tug of War with the cartoon cast. usage: ttug.py <person> [frames]     frames: FR of stage.py"""
import sys,os,time; sys.path.insert(0,'.')
from toon import *
from stage import *
import play
PX=float(os.environ.get('PX','2.6'))
if __name__=='__main__':
    n=sys.argv[1]; pick=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else range(len(FR)); os.makedirs('fr/'+n,exist_ok=True)
    look(); B=play.B; c=cam(2*B*U,(play.Z1-play.Z0)*U,(0,0,(play.Z1+play.Z0)/2*U/math.cos(PITCH)),int((play.Z1-play.Z0)*PX)); sc.render.resolution_x=int(2*B*PX); c.data.ortho_scale=2*B*U; sc.render.threads_mode='FIXED'; sc.render.threads=int(os.environ.get('TH','1')); g=toonlights(); p=Toon(dict(CAST[n],shorts=1,wei=CAST[n].get('wei',.5)+.12)); ro=rope(-45*U,29*U); ro.visible_shadow=False
    for i in pick:
        if len(sys.argv)<3 and os.path.exists(f'fr/{n}/{i:02d}m.png'): continue
        t=time.time(); q=posed(p,FR[i]); 
        if FR[i][0]=='j': q['yaw']=-.25; q['global']=(rot(UP,-.8),np.zeros(3),np.zeros(3))
        if FR[i][0]=='s': q['global']=(rot(UP,-.5),np.zeros(3),np.zeros(3))
        p.pose(q); ro.hide_render=FR[i][0]!='p'; render(f'fr/{n}/{i:02d}.png',12)
        old=play.masks(p,g,[ro]); hid=[x[0] for x in p.objs if x[0].name.startswith('pants')]; g.hide_render=True
        for o in hid: o.is_holdout=True
        sc.cycles.use_denoising=False; render(f'fr/{n}/{i:02d}m.png',4); sc.cycles.use_denoising=True; g.hide_render=False
        for o in hid: o.is_holdout=False
        for o,k,m in old: o.data.materials[k]=m
        print('T',n,i,round(time.time()-t,1),flush=True)
