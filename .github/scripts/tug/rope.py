import sys; sys.path.insert(0,'.')
from people import *
from stage import *
rope(-3,3); lights(catch=False); c=cam(74*U,8*U,(0,0,ROPEZ),32); c.data.ortho_scale=74*U; sc.render.resolution_x=296; sc.render.resolution_y=32; c.location=(-8*U,c.location[1],c.location[2]); render('out/rope.png',64)
