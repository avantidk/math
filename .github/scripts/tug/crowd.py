import sys,os; sys.path.insert(0,'.')
from people import *
from stage import *
import play
part=int(sys.argv[1]); os.makedirs('cr',exist_ok=True)
sk=['#a87a5e','#845a44','#bb8f70','#97694f','#b98a6c','#6f4836']; bs=['short','side','crop','curly']; gs=['pony','bob','braid','bun']
g=lights(catch=False); 
c=cam(70*U,115*U,(0,0,92*U),132); sc.render.resolution_x=80; c.data.ortho_scale=115*U*1.0; c.rotation_euler=(math.pi/2,0,0); c.location=(0,-12,92.5*U); sc.render.threads_mode='FIXED'; sc.render.threads=1
for n in range(part,12,2):
    r=random_=np.random.default_rng(n+20); m=n%2==0
    p=Person(dict(g='male' if m else 'female',h=(1.70 if m else 1.6)+r.normal(0,.03),age=[.42,.45,.62,.44][n//2%4],skin=sk[n%6],hair='#120d0b',style=(bs if m else gs)[n//2%4],seed=n,strands=2600,wei=.4+.25*r.random(),band=0,pants=['#23252b','#1f2a44','#4a3f36'][n%3]))
    k=p.c['h']/1.72; fz=p.head['foot_l'][2]
    def po(f):
        A=lambda x,y,z:[x,y,z*k]
        H=[(A(-.07,-.24,.98),A(.07,-.24,.95),1.0),(A(-.17,-.36,1.20),A(.17,-.36,1.20),.15),(A(-.045,-.36,1.24),A(.045,-.36,1.24),.1),(A(-.42,-.12,1.62),A(.42,-.12,1.62),.5),(A(-.30,-.08,1.98),A(.30,-.08,1.98),.6),(A(-.16,-.22,1.02),A(.27,-.12,2.02),1.35)][f]
        return dict(hip=[.02*(f%2),.03,.90*k],plean=-.05,slean=-.08 if f<3 else .04,hyaw=.12*(-1)**n*(f<3),nod=.02,shrug=-.12*(f>2),mood=['calm','calm','joy','joy','joy','joy'][f],foot_l=dict(p=[.12,0,fz]),foot_r=dict(p=[-.12,0,fz]),hand_r=dict(p=H[0],curl=H[2],elbow=[-1,.3,-.8]),hand_l=dict(p=H[1],curl=H[2],elbow=[1,.3,-.8]),**{'global':(rot(UP,-math.pi/2+.25*(-1)**(n//2)),np.zeros(3),np.zeros(3))})
    for f in range(6):
        p.pose(po(f)); render(f'cr/{n:02d}{f}.png',24); old=play.masks(p,g); hid=[x[0] for x in p.objs if x[0].name.startswith('pants')]
        for o in hid:o.is_holdout=True
        sc.cycles.use_denoising=False; render(f'cr/{n:02d}{f}m.png',4); sc.cycles.use_denoising=True
        for o in hid:o.is_holdout=False
        for o,i,m_ in old:o.data.materials[i]=m_
    for o,*_ in p.objs: bpy.data.objects.remove(o)
