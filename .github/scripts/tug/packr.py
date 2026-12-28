"""Relay Race: frames -> sheets + games/relay-art.js. usage: packr.py <repo> [names]"""
import sys,os,json,glob
from PIL import Image
import numpy as np
R=sys.argv[1]+'/games/'; PXM=165; Q=.86; X0,Z1=-1.15,2.36; IDX=[*range(12),*range(12,24,2),*range(24,58)]; os.makedirs(R+'relay',exist_ok=True)
men={}; files=['/games/relay/stand0.webp','/games/relay/stand1.webp']
for d in sorted(os.listdir('fr')):
    if not all(os.path.exists(f'fr/{d}/{i:02d}m.png') for i in IDX): print('unfinished',d); continue
    it=[]; ox,oy=-X0*PXM*Q,(Z1*.9744)*PXM*Q   # the ground line: cos(13 degrees) shortens the heights
    for n,i in enumerate(IDX):
        im=Image.open(f'fr/{d}/{i:02d}.png').convert('RGBA'); m=Image.open(f'fr/{d}/{i:02d}m.png').convert('RGBA').split()[3]; w,h=im.size; s=(round(w*Q),round(h*Q)); im=im.resize(s,Image.LANCZOS); m=m.resize(s,Image.LANCZOS); a=np.array(im); a[a[...,3]<6]=0; im=Image.fromarray(a); b=im.split()[3].point(lambda v:255 if v>8 else 0).getbbox(); it.append((n,im.crop(b),m.crop(b),b,h))
    oy=it[0][4]*Q/2+ ( (2.36-.20)/2 )*PXM*Q   # the camera looks at the middle of the frame, which is (Z0+Z1)/2 above the ground in the picture
    W=1800; x=y=hh=0; pos={}
    for n,im,m,b,h in sorted(it,key=lambda t:-t[1].height):
        if x+im.width>W: x=0;y+=hh+2;hh=0
        pos[n]=(x,y); x+=im.width+2; hh=max(hh,im.height)
    S=Image.new('RGBA',(W,y+hh)); K=Image.new('L',(W,y+hh))
    for n,im,m,b,h in it: S.paste(im,pos[n]); K.paste(m,pos[n])
    S.save(R+f'relay/{d}.webp',quality=82,alpha_quality=85,method=4); M=Image.new('RGBA',K.size,(255,255,255,0)); M.putalpha(K); M.save(R+f'relay/{d}m.webp',quality=50,alpha_quality=70,method=4)
    men[d]=[[pos[n][0],pos[n][1],im.width,im.height,round(b[0]-ox,1),round(b[1]-oy,1)] for n,im,m,b,h in it]; files+=[f'/games/relay/{d}.webp',f'/games/relay/{d}m.webp']; print(d,S.size,os.path.getsize(R+f'relay/{d}.webp')//1024)
for i in(0,1):
    f=f'crowd{i}.png' if os.path.exists(f'crowd{i}.png') else 'st.png'; im=Image.open(f).convert('RGBA'); im.save(R+f'relay/stand{i}.webp',quality=80,alpha_quality=85,method=4); print(f,im.size,os.path.getsize(R+f'relay/stand{i}.webp')//1024)
z=lambda h:round(1-(h+.2)/10.2,4)
art=dict(files=files,px=round(PXM*Q,2),men=men,stand=3.45,foot=.0,board=[0,0]); a=np.array(im)[...,2]
art['foot']=0; H=im.height; up=lambda h,y:(4.95-(h*np.cos(np.radians(5))-(-20-y)*np.sin(np.radians(5))*0+(y)*np.sin(np.radians(5)))+10.2/2-4.95+4.95)/10.2
art['board']=[round(float(1-(1.42*.9962+2.05*.0872+.15)/10.2),4),round(float(1-(0*.9962+2.05*.0872+.15)/10.2),4)]; art['foot']=round(1-art['board'][1],4)
open(R+'relay-art.js','w').write('/* Relay Race: places of the frames in the pictures of games/relay/ (made by packr.py, see .github/scripts/tug/README.md) */\nwindow.RELAY_ART = '+json.dumps(art,separators=(',',':'))+';\n'); print('KB',sum(os.path.getsize(x) for x in glob.glob(R+'relay/*'))//1024)
