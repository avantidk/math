"""Cricket: frames -> sheets + games/cricket-art.js. usage: packc.py <repo>   (the stand is the one of games/relay)"""
import sys,os,json,glob
from PIL import Image
import numpy as np
R=sys.argv[1]+'/games/'; STRIP=json.loads(open(R+'relay-art.js').read().split('RELAY_ART = ')[1].rstrip().rstrip(';')); PX=150; men={}; fine={}; files=['/games/relay/stand0.webp','/games/relay/stand1.webp']
for d in sorted(x for x in os.listdir('fr') if '-' in x):
    fr=[f for f in sorted(glob.glob(f'fr/{d}/??.png')) if os.path.exists(f[:-4]+'m.png')]; it=[]; Z1=2.98 if d.startswith('bat') else 2.52; P0=Image.open(fr[0]).width/2.7; fine[d]=round(P0,2); ox,oy=1.35*P0,Z1*P0
    for i,f in enumerate(fr):
        im=Image.open(f).convert('RGBA'); m=Image.open(f[:-4]+'m.png').convert('RGBA').split()[3]; SZ=Image.open(fr[0]).size; m=m.resize(SZ) if m.size!=SZ else m; im=im.resize(SZ) if im.size!=SZ else im; a=np.array(im); a[a[...,3]<6]=0; im=Image.fromarray(a); b=im.split()[3].point(lambda v:255 if v>8 else 0).getbbox(); it.append((i,im.crop(b),m.crop(b),b))
    W=1600 if P0<160 else 2048; x=y=h=0; pos={}
    for i,im,m,b in sorted(it,key=lambda t:-t[1].height):
        if x+im.width>W: x=0;y+=h+2;h=0
        pos[i]=(x,y); x+=im.width+2; h=max(h,im.height)
    S=Image.new('RGBA',(W,y+h)); K=Image.new('L',(W,y+h))
    for i,im,m,b in it: S.paste(im,pos[i]); K.paste(m,pos[i])
    S.save(R+f'cricket/{d}.webp',quality=78,alpha_quality=85,method=4); M=Image.new('RGBA',K.size,(255,255,255,0)); M.putalpha(K); M.save(R+f'cricket/{d}m.webp',quality=50,alpha_quality=60,method=4)
    q=np.cos(np.radians(6)); men[d]=[[pos[i][0],pos[i][1],im.width,im.height,round(b[0]-ox,1),round(b[1]-oy,1)] for i,im,m,b in it]; files+=[f'/games/cricket/{d}.webp',f'/games/cricket/{d}m.webp']; print(d,len(fr),S.size,os.path.getsize(R+f'cricket/{d}.webp')//1024)
art=dict(files=files,px=PX,fine=fine,men=men,strip=dict(foot=STRIP['foot'],board=STRIP['board']))
open(R+'cricket-art.js','w').write('/* Cricket Run Chase: places of the frames in the pictures of games/cricket/ (made by packc.py, see .github/scripts/tug/README.md) */\nwindow.CRICKET_ART = '+json.dumps(art,separators=(',',':'))+';\n'); print('KB',sum(os.path.getsize(x) for x in glob.glob(R+'cricket/*'))//1024)
