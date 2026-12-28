"""frames -> sheets + games/tug-art.js. usage: pack.py [repo]"""
import sys,os,json,glob
from PIL import Image
import numpy as np
R=sys.argv[1]+'/games/'; PX=2.6; STRIP=json.loads(open(R+'relay-art.js').read().split('RELAY_ART = ')[1].rstrip().rstrip(';')); ox,oy=95*PX,162*PX
def comp(p):
    a=Image.open(p).convert('RGBA'); return a
men={}; files=['/games/tug/rope.webp','/games/relay/stand0.webp','/games/relay/stand1.webp']
for d in sorted(x for x in os.listdir('fr') if '-' not in x):
    fr=sorted(glob.glob(f'fr/{d}/??.png'))
    if len(fr)<55: print('unfinished',d,len(fr)); continue
    it=[]
    for i,f in enumerate(fr):
        im=Image.open(f).convert('RGBA'); m=Image.open(f[:-4]+'m.png').convert('RGBA').split()[3]; a=np.array(im); a[a[...,3]<6]=0; im=Image.fromarray(a); al=im.split()[3]; b=al.point(lambda v:255 if v>8 else 0).getbbox(); it.append((i,im.crop(b),m.crop(b),b))
    W=2200; x=y=h=0; pos={}
    for i,im,m,b in sorted(it,key=lambda t:-t[1].height):
        if x+im.width>W: x=0;y+=h+2;h=0
        pos[i]=(x,y); x+=im.width+2; h=max(h,im.height)
    S=Image.new('RGBA',(W,y+h)); K=Image.new('L',(W,y+h))
    for i,im,m,b in it: S.paste(im,pos[i]); K.paste(m,pos[i])
    S.save(R+f'tug/{d}.webp',quality=80,alpha_quality=85,method=4); M=Image.new('RGBA',K.size,(255,255,255,0)); M.putalpha(K); M.save(R+f'tug/{d}m.webp',quality=50,alpha_quality=60,method=4)
    men[d]=[[pos[i][0],pos[i][1],im.width,im.height,round(b[0]-ox,1),round(b[1]-oy,1)] for i,im,m,b in it]; files+=[f'/games/tug/{d}.webp',f'/games/tug/{d}m.webp']; print(d,S.size,os.path.getsize(R+f'tug/{d}.webp')//1024,os.path.getsize(R+f'tug/{d}m.webp')//1024)
art=dict(files=files,px=PX,at=dict(p=0,j=40,f=48,s=54),men=men,strip=dict(foot=STRIP['foot'],board=STRIP['board']))
open(R+'tug-art.js','w').write('/* Tug of War: places of the frames in the pictures of games/tug/ (made by pack.py, see .github/scripts/tug/README.md) */\nwindow.TUG_ART = '+json.dumps(art,separators=(',',':'))+';\n')
print('total KB',sum(os.path.getsize(x) for x in glob.glob(R+'tug/*.webp'))//1024)
