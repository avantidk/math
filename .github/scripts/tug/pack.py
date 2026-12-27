"""frames -> sheets + games/tug-art.js. usage: pack.py [repo]"""
import sys,os,json,glob
from PIL import Image
import numpy as np
R=sys.argv[1]+'/games/'; PX=2.2; ox,oy=95*PX,162*PX
def comp(p):
    a=Image.open(p).convert('RGBA'); return a
men={}; files=['/games/tug/field.webp','/games/tug/rope.webp','/games/tug/crowd.webp','/games/tug/crowdm.webp']
for d in sorted(os.listdir('fr')):
    fr=sorted(glob.glob(f'fr/{d}/??.png'))
    if len(fr)<55: print('unfinished',d,len(fr)); continue
    it=[]
    for i,f in enumerate(fr):
        im=Image.open(f).convert('RGBA'); m=Image.open(f[:-4]+'m.png').convert('RGBA').split()[3]; a=np.array(im); a[a[...,3]<6]=0; im=Image.fromarray(a); al=im.split()[3]; b=al.point(lambda v:255 if v>8 else 0).getbbox(); it.append((i,im.crop(b),m.crop(b),b))
    W=2000; x=y=h=0; pos={}
    for i,im,m,b in sorted(it,key=lambda t:-t[1].height):
        if x+im.width>W: x=0;y+=h+2;h=0
        pos[i]=(x,y); x+=im.width+2; h=max(h,im.height)
    S=Image.new('RGBA',(W,y+h)); K=Image.new('L',(W,y+h))
    for i,im,m,b in it: S.paste(im,pos[i]); K.paste(m,pos[i])
    S.save(R+f'tug/{d}.webp',quality=74,alpha_quality=80,method=6); M=Image.new('RGBA',K.size,(255,255,255,0)); M.putalpha(K); M.save(R+f'tug/{d}m.webp',quality=50,alpha_quality=60,method=6)
    men[d]=[[pos[i][0],pos[i][1],im.width,im.height,round(b[0]-ox,1),round(b[1]-oy,1)] for i,im,m,b in it]; files+=[f'/games/tug/{d}.webp',f'/games/tug/{d}m.webp']; print(d,S.size,os.path.getsize(R+f'tug/{d}.webp')//1024,os.path.getsize(R+f'tug/{d}m.webp')//1024)
n=len(glob.glob('cr/???.png'))
if n==72:
    S=Image.new('RGBA',(480,12*132)); K=Image.new('L',S.size)
    for p in range(12):
        for f in range(6): S.paste(Image.open(f'cr/{p:02d}{f}.png').convert('RGBA'),(f*80,p*132)); K.paste(Image.open(f'cr/{p:02d}{f}m.png').convert('RGBA').split()[3],(f*80,p*132))
    S.save(R+'tug/crowd.webp',quality=80,method=6); M=Image.new('RGBA',K.size,(255,255,255,0)); M.putalpha(K); M.save(R+'tug/crowdm.webp',quality=50,method=6)
f=Image.open(sys.argv[2] if len(sys.argv)>2 else 'out/fieldL.png').convert('RGB'); f.save(R+'tug/field.webp',quality=80,method=6); a=np.array(f); hx=lambda c:'#%02x%02x%02x'%tuple(int(v) for v in c)
top=a[:3].reshape(-1,3).mean(0); im=Image.open('out/rope.png'); im.save(R+'tug/rope.webp',quality=90)
U=1.72/112
art=dict(files=files,px=PX,at=dict(p=0,j=40,f=48,s=54),men=men,crowd=dict(w=80,ph=132,h=115,z0=35),rows=[dict(y=15.8+r*.95,z=.35+.45*r) for r in range(3)],board=[75.6,42.5],
 view=dict(w=1600,top=300,low=110,eye=85,D=14,u=round(U,6),sky=[hx(top*[.72,.82,.93]),hx(top)],grass=hx(a[-3:].reshape(-1,3).mean(0))))
open(R+'tug-art.js','w').write('/* Tug of War: places of the frames in the pictures of games/tug/ (made by pack.py, see .github/scripts/tug/README.md) */\nwindow.TUG_ART = '+json.dumps(art,separators=(',',':'))+';\n')
print('total KB',sum(os.path.getsize(x) for x in glob.glob(R+'tug/*.webp'))//1024)
