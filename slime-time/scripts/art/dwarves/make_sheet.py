import math
from PIL import Image, ImageDraw
exec(open('dwarfgen.py').read())
src=open('make_final.py').read(); exec(src[src.index("SET=["):src.index("]\nS=6")+1])
FW,FH,OX,OY=84,68,14,10            # frame size; where the 56x54 art sits in it
PIV={'axe':(34,38),'hammer':(34,38),'xbow':(24,36)}
def finish(im):
    # same light + tinted outline pass as C.img, on any RGBA image
    w,h=im.size; P=im.load()
    def has(x,y): return 0<=x<w and 0<=y<h and P[x,y][3]>0
    def tone(c,k): return tuple(max(0,min(255,int(v*k))) for v in c[:3])+(255,)
    O=im.copy(); Q=O.load()
    for y in range(h):
        for x in range(w):
            if has(x,y):
                c=P[x,y]
                if not has(x,y-1) or not has(x-1,y): Q[x,y]=tone(c,1.18)
                elif not has(x,y+1) or not has(x+1,y): Q[x,y]=tone(c,0.78)
    R=O.copy(); T=R.load()
    for y in range(h):
        for x in range(w):
            if not has(x,y):
                nb=[P[x+dx,y+dy] for dx,dy in((1,0),(-1,0),(0,1),(0,-1)) if has(x+dx,y+dy)]
                if nb: c=nb[0]; T[x,y]=(max(10,int(c[0]*0.22)),max(8,int(c[1]*0.2)),max(16,int(c[2]*0.26)),255)
    return R
def legs(body,lift):
    # lift one leg a pixel (walk): lift=-1 left, +1 right, 0 none
    if not lift: return body
    out={}
    for (x,y),c in body.p.items():
        if y>=41 and ((lift<0 and x<=22) or (lift>0 and x>=23)): out[(x,y-1)]=c
        else: out.setdefault((x,y),c)
    # fill the gap under the lifted leg's top with what's above (keeps the body whole)
    b=C(); b.p=out; return b
def frame(d,pose):
    body,wep=dwarf(d)
    lift={'walk1':-1,'walk2':1}.get(pose,0)
    body=legs(body,lift)
    F=Image.new('RGBA',(FW,FH),(0,0,0,0))
    F.alpha_composite(body.raw(),(OX,OY))
    wl=Image.new('RGBA',(FW,FH),(0,0,0,0)); wl.alpha_composite(wep.raw(),(OX,OY))
    k=d['wep']; px,py=PIV[k]; px+=OX; py+=OY
    if k in('axe','hammer'):
        ang={'windup':38,'strike':-62}.get(pose,0)
        if ang: wl=wl.rotate(ang,resample=Image.NEAREST,center=(px,py))
    else:
        dx={'windup':-1,'strike':-3}.get(pose,0)
        if dx: wl=wl.transform(wl.size,Image.AFFINE,(1,0,-dx,0,1,0),resample=Image.NEAREST)
    F.alpha_composite(wl)
    if k=='xbow' and pose=='strike':
        dr=ImageDraw.Draw(F)
        for (x,y,c) in [(64,41,'#fff4c0'),(65,40,'#ffe070'),(65,42,'#ffe070'),(66,41,'#ffb040'),(63,40,'#fff4c0'),(63,42,'#fff4c0')]: dr.point((x,y),fill=c)
    return finish(F)
POSES=['walk0','walk1','walk2','windup','strike']
PICK=[SET[0][1],SET[1][1],SET[2][1]]     # Ironbeard, Bolter, Guard
sheet=Image.new('RGBA',(FW*len(POSES),FH*3),(0,0,0,0))
for r,d in enumerate(PICK):
    for c,pz in enumerate(POSES): sheet.alpha_composite(frame(d,pz),(c*FW,r*FH))
sheet.save('dwarves.png'); print(sheet.size)
prev=Image.new('RGBA',(sheet.width*3+40,sheet.height*3+40),(40,44,56,255)); prev.alpha_composite(sheet.resize((sheet.width*3,sheet.height*3),Image.NEAREST),(20,20)); prev.save('/tmp/dsheet.png')
