"""Gummy Slime, board B (Dec 3, Isaac: "make them all translucent... make some look like jello cakes and others look
different... a few have fruit chunks in them or other little slices floating around in them"). No mouths."""
import sys, os, math, random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import styles as S
ML=S.ML
def put(img,x,y,c,a=255,m=None):
    if 0<=y<img.shape[0] and 0<=x<img.shape[1] and (m is None or m[y,x]): img[y,x,:3]=c; img[y,x,3]=a
def tint(c,body,k=0.25): return tuple(int(c[i]*(1-k)+body[i]*k) for i in range(3))
# ---- fruit, drawn small and floating inside: each a few pixels of art, tinted a little by the gummy round it
def slice_round(img,m,x,y,r,rind,pith,flesh,seg,body,squash=1.0):
    for dy in range(-r,r+1):
        for dx in range(-r,r+1):
            d=math.hypot(dx,dy/squash) if squash else 0
            if d>r: continue
            if d>r-1.6: c=rind
            elif d>r-2.6: c=pith
            else:
                a=math.degrees(math.atan2(dy/squash,dx))%45
                c=seg if (a<5 or d<1.5) else flesh
            put(img,x+dx,int(y+dy*squash),tint(c,body),240,m)
def kiwi(img,m,x,y,r,body,squash=1.0):
    for dy in range(-r,r+1):
        for dx in range(-r,r+1):
            d=math.hypot(dx,dy)
            if d>r: continue
            c=(110,80,40) if d>r-1.4 else (240,250,200) if d<r*0.3 else (20,20,10) if abs(d-r*0.48)<0.7 and int(math.degrees(math.atan2(dy,dx)))%30<10 else (120,200,40)
            put(img,x+dx,int(y+dy*squash),tint(c,body),240,m)
def berry(img,m,x,y,r,col,body):
    for dy in range(-r,r+1):
        for dx in range(-r,r+1):
            d=math.hypot(dx,dy)
            if d>r: continue
            c=tuple(min(255,int(v*1.5)) for v in col) if (dx<0 and dy<0 and d<r*0.5) else col if d<r-1 else tuple(int(v*0.55) for v in col)
            put(img,x+dx,y+dy,tint(c,body,0.2),245,m)
def strawberry(img,m,x,y,r,body):
    for dy in range(-r,r+2):
        for dx in range(-r,r+1):
            w=r*(1-max(0,dy)/(r+2))*1.0 if dy>0 else math.sqrt(max(0,r*r-dy*dy))
            if abs(dx)>w: continue
            edge=abs(dx)>w-1.2
            c=(170,10,30) if edge else (255,190,200) if abs(dx)<w*0.35 and dy<r*0.6 else (230,40,60)
            if not edge and (dx*7+dy*13)%9==0: c=(255,230,120)
            put(img,x+dx,y+dy,tint(c,body,0.2),242,m)
def cherry(img,m,x,y,r,body):
    berry(img,m,x,y,r,(210,10,40),body)
    for k in range(r+3): put(img,x+k//3,y-r-k,(60,110,30),255,m)
def chunk(img,m,x,y,r,col,body):
    for dy in range(-r,r+1):
        for dx in range(-r,r+1):
            if abs(dx)+abs(dy)*0.8>r: continue
            c=col if (dx+dy)>-r//2 else tuple(min(255,v+60) for v in col)
            if abs(dx)+abs(dy)*0.8>r-1.2: c=tuple(int(v*0.6) for v in col)
            put(img,x+dx,y+dy,tint(c,body,0.2),242,m)
def scatter(img,m,u,v,items,seed,body,vmin=.3,vmax=.92):
    R=random.Random(seed)
    for fn in items:
        x,y=ML.at(m,u,v,R.uniform(-.72,.72),R.uniform(vmin,vmax)); fn(img,m,x,y,R,body)
ORANGE=lambda img,m,x,y,R,b: slice_round(img,m,x,y,R.randint(13,17),(230,110,10),(255,240,210),(255,170,40),(255,220,150),b,R.choice([1,0.55]))
LEMON=lambda img,m,x,y,R,b: slice_round(img,m,x,y,R.randint(12,15),(230,200,10),(255,250,220),(255,236,90),(255,250,190),b,R.choice([1,0.6]))
LIME=lambda img,m,x,y,R,b: slice_round(img,m,x,y,R.randint(11,14),(60,140,20),(230,250,200),(140,220,60),(210,250,170),b,R.choice([1,0.6]))
KIWI=lambda img,m,x,y,R,b: kiwi(img,m,x,y,R.randint(13,16),b,R.choice([1,0.6]))
BLUE=lambda img,m,x,y,R,b: berry(img,m,x,y,R.randint(5,7),(40,50,150),b)
GRAPE=lambda img,m,x,y,R,b: berry(img,m,x,y,R.randint(6,8),(110,40,140),b)
CHERRY=lambda img,m,x,y,R,b: cherry(img,m,x,y,R.randint(6,8),b)
STRAW=lambda img,m,x,y,R,b: strawberry(img,m,x,y,R.randint(10,13),b)
PINE=lambda img,m,x,y,R,b: chunk(img,m,x,y,R.randint(8,10),(255,210,60),b)
PEACH=lambda img,m,x,y,R,b: chunk(img,m,x,y,R.randint(8,11),(255,160,90),b)
def body_col(c): return tuple(int(c[i:i+2],16) for i in (1,3,5))
def jelly(img,m,u,v,col,shine=True):
    E=S.shade(img,m,u,v,S.flat(col),alpha=150); S.inner_wall(img,m,u,v,0)
    if shine: S.glint(img,m,u,v,-.6,.15,.14,.06); S.glint(img,m,u,v,-.73,.28,.04,.03)
    return E
# ---- molded gelatin cakes: tiers, fluted sides, whipped cream, a cherry on top
def fluted(img,m,u,v,n,k=0.82):
    g=m&(np.abs(np.sin((u*0.95)*math.pi*n/2))<0.22)
    img[...,:3]=np.where(g[...,None],np.clip(img[...,:3].astype(int)*k,0,255).astype(np.uint8),img[...,:3])
    h=m&(np.abs(np.sin((u*0.95)*math.pi*n/2-0.5))<0.12)&(v<0.8)
    img[...,:3]=np.where(h[...,None],np.clip(img[...,:3].astype(int)+45,0,255).astype(np.uint8),img[...,:3])
def cream(img,cx,cy,w,n=3,cherry_on=True):
    """a swirl of whipped cream: stacked soft white lumps, and a cherry on top"""
    H,W=img.shape[:2]; R=random.Random(cx)
    for k in range(n):
        ww=w*(1-k*0.26); yy=cy-k*w*0.22
        for y in range(int(yy-ww*0.3),int(yy+ww*0.3)+1):
            for x in range(int(cx-ww/2),int(cx+ww/2)+1):
                d=((x-cx)/(ww/2))**2+((y-yy)/(ww*0.3))**2
                if d>1 or not(0<=x<W and 0<=y<H): continue
                c=(150,140,150) if d>0.8 else (255,255,255) if (x-cx)<-ww*0.1 and y<yy else (236,232,240)
                img[y,x,:3]=c; img[y,x,3]=255
    if cherry_on:
        r=int(w*0.13); y0=int(cy-n*w*0.22-r*0.6)
        for y in range(y0-r,y0+r+1):
            for x in range(cx-r,cx+r+1):
                d=math.hypot(x-cx,y-y0)
                if d<=r and 0<=x<W and 0<=y<H: img[y,x,:3]=(255,200,200) if (x-cx<-r*0.3 and y-y0<-r*0.3) else (220,10,40) if d<r-1 else (110,0,20); img[y,x,3]=255
        for k in range(int(r*1.6)):
            x=cx+k//2; y=y0-r-k
            if 0<=x<W and 0<=y<H: img[y,x,:3]=(60,110,30); img[y,x,3]=255
TIER2=[(0,.26,1,.26,4.5),(0,.66,.74,.2,4.5),(0,.5,.9,.05,4)]
TIER3=[(0,.18,1,.18,4.5),(0,.5,.82,.16,4.5),(0,.8,.6,.14,4.5),(0,.35,.92,.03,4),(0,.66,.72,.03,4)]
DOMEM=[(0,.4,1,.42,3.0),(0,.78,.62,.22,2.4)]
B=[]
def card(name,says):
    def d(fn): B.append((name,says,fn)); return fn
    return d
@card("Fruit Cocktail","clear peach gummy, a whole fruit cup floating in it")
def b1():
    img,m,u,v=S.mk(); b=body_col("#ffb08a"); E=jelly(img,m,u,v,"ffb08a"); scatter(img,m,u,v,[ORANGE,CHERRY,PINE,GRAPE,PEACH,CHERRY,PINE],3,b); S.outline(img,E,(120,50,20)); return img
@card("Citrus Splash","lemon gummy full of lemon, lime and orange slices")
def b2():
    img,m,u,v=S.mk(); b=body_col("#ffe24a"); E=jelly(img,m,u,v,"ffe24a"); scatter(img,m,u,v,[LEMON,LIME,ORANGE,LEMON,LIME],5,b); S.outline(img,E,(120,90,0)); return img
@card("Berry Patch","red gummy, strawberry slices and blueberries")
def b3():
    img,m,u,v=S.mk(); b=body_col("#ff3a5a"); E=jelly(img,m,u,v,"ff3a5a"); scatter(img,m,u,v,[STRAW,BLUE,STRAW,BLUE,BLUE,STRAW],7,b); S.outline(img,E,(110,0,20)); return img
@card("Kiwi Lime","green gummy with kiwi slices drifting through it")
def b4():
    img,m,u,v=S.mk(); b=body_col("#6ad43a"); E=jelly(img,m,u,v,"6ad43a"); scatter(img,m,u,v,[KIWI,KIWI,KIWI,LIME],9,b); S.outline(img,E,(20,80,10)); return img
@card("Gelatin Ring Cake","a fluted two-tier mold, ruby red, cream and a cherry")
def b5():
    img,m,u,v=S.mk(TIER2,a=21,h=32); b=body_col("#e8243c"); E=jelly(img,m,u,v,"e8243c"); fluted(img,m,u,v,9); S.outline(img,E,(90,0,20))
    top=int(np.where(m.any(1))[0][0]); cx=int(np.where(m.any(0))[0].mean()); cream(img,cx,top,46); return img
@card("Layer Cake Jelly","three tiers, three flavours, cream between")
def b6():
    img,m,u,v=S.mk(TIER3,a=21,h=34); E=S.shade(img,m,u,v,S.bands(["6ad43a","ff8a1a","9a3ae8"],w=1.0),alpha=150); fluted(img,m,u,v,8); S.inner_wall(img,m,u,v,0)
    for vv in (.34,.66):
        g=m&(np.abs(v-vv-0.02*u**2)<0.025); img[...,:3]=np.where(g[...,None],np.array([250,246,240],np.uint8),img[...,:3]); img[...,3]=np.where(g,255,img[...,3])
    S.glint(img,m,u,v,-.6,.15,.12,.05); S.outline(img,E,(40,20,40)); top=int(np.where(m.any(1))[0][0]); cx=int(np.where(m.any(0))[0].mean()); cream(img,cx,top,34,2); return img
@card("Fruit-Set Mold","a tall jelly dome with fruit set inside, cream on top")
def b7():
    img,m,u,v=S.mk(DOMEM,a=19,h=33); b=body_col("#ff6a8a"); E=jelly(img,m,u,v,"ff6a8a"); fluted(img,m,u,v,7,0.88)
    scatter(img,m,u,v,[STRAW,ORANGE,BLUE,PEACH,KIWI,CHERRY],11,b,.25,.9); S.outline(img,E,(110,10,40)); top=int(np.where(m.any(1))[0][0]); cx=int(np.where(m.any(0))[0].mean()); cream(img,cx,top+4,38,2); return img
@card("Rainbow Mold","six thin flavours stacked in a fluted mold")
def b8():
    img,m,u,v=S.mk(TIER2,a=21,h=31); E=S.shade(img,m,u,v,S.bands(["e8243c","ff8a1a","ffd21a","4ac82a","3a6aff","9a3ae8"],w=1.0),alpha=150); fluted(img,m,u,v,10); S.inner_wall(img,m,u,v,0)
    S.glint(img,m,u,v,-.6,.15,.12,.05); S.outline(img,E,(40,20,40)); return img
@card("Bubble Tea","milky tea gummy, chewy pearls sunk to the bottom")
def b9():
    img,m,u,v=S.mk(); b=body_col("#d8a878"); E=jelly(img,m,u,v,"d8a878"); R=random.Random(4)
    for k in range(16): x,y=ML.at(m,u,v,R.uniform(-.75,.75),R.uniform(.78,.95)); S.ML  ;berry(img,m,x,y,R.randint(4,5),(40,24,20),b)
    S.outline(img,E,(90,60,30)); return img
@card("Lava Lamp","clear blue, with slow blobs of pink floating up through it")
def b10():
    img,m,u,v=S.mk(); b=body_col("#3a9aff"); E=jelly(img,m,u,v,"3a9aff")
    for (uu,vv,rx,ry) in ((-.3,.75,.28,.12),(.35,.55,.18,.1),(-.05,.32,.14,.08),(.45,.85,.12,.06)):
        s=m&((((u-uu)/rx)**2+((v-vv)/ry)**2)<1); img[...,:3]=np.where(s[...,None],np.array([255,90,180],np.uint8),img[...,:3]); img[...,3]=np.where(s,235,img[...,3])
        s2=m&((((u-uu+rx*0.35)/(rx*0.3))**2+((v-vv+ry*0.35)/(ry*0.3))**2)<1); img[...,:3]=np.where(s2[...,None],np.array([255,200,230],np.uint8),img[...,:3])
    S.outline(img,E,(10,40,110)); return img
@card("Galaxy Gummy","deep night-blue, stars and a swirl of gas inside")
def b11():
    img,m,u,v=S.mk(); E=S.shade(img,m,u,v,S.flat("2a1a6a"),alpha=175,bias=-0.1)
    sw=m&(np.abs(np.sin(np.arctan2(v-0.6,u)*2+np.hypot(u,v-0.6)*7))<0.3)&(np.hypot(u,(v-0.6)*1.6)<0.75)
    img[...,:3]=np.where(sw[...,None],np.clip(img[...,:3].astype(int)+np.array([90,30,110]),0,255).astype(np.uint8),img[...,:3])
    H,W=m.shape
    for y in range(0,H,3):
        for x in range(0,W,3):
            if m[y,x] and S.H_(x,y,4)<0.05: img[y,x,:3]=(255,255,255); img[y,x,3]=255
            if m[y,x] and S.H_(x,y,5)<0.006 and 1<y<H-2 and 1<x<W-2:
                for d in (-1,1): img[y+d,x,:3]=(255,240,180); img[y,x+d,:3]=(255,240,180)
    S.glint(img,m,u,v,-.6,.15,.12,.05); S.outline(img,E,(10,6,40)); return img
@card("Snow Globe","crystal clear, glitter and snowflakes swirling inside")
def b12():
    img,m,u,v=S.mk(); E=jelly(img,m,u,v,"bfe8ff"); H,W=m.shape
    for y in range(0,H,2):
        for x in range(0,W,2):
            if m[y,x] and S.H_(x//2,y//2,8)<0.035: img[y:y+2,x:x+2,:3]=[(255,255,255),(255,210,240),(200,230,255),(255,240,160)][int(S.H_(x,y,9)*4)]; img[y:y+2,x:x+2,3]=255
    R=random.Random(2)
    for k in range(6):
        x,y=ML.at(m,u,v,R.uniform(-.6,.6),R.uniform(.3,.85))
        for d in range(-3,4): put(img,x+d,y,(255,255,255)); put(img,x,y+d,(255,255,255)); put(img,x+d,y+d,(230,245,255)); put(img,x+d,y-d,(230,245,255))
    S.outline(img,E,(80,120,160)); return img
if __name__=="__main__":
    out=sys.argv[1]; f1=ImageFont.load_default(size=26); f2=ImageFont.load_default(size=16)
    CW,CH=460,420; COLS=4; rows=(len(B)+COLS-1)//COLS
    can=Image.new("RGB",(COLS*CW+30,rows*CH+30),(30,34,46)); dr=ImageDraw.Draw(can)
    for i,(name,says,fn) in enumerate(B):
        img=fn(); cx=15+(i%COLS)*CW; cy=15+(i//COLS)*CH
        dr.rounded_rectangle((cx+6,cy+6,cx+CW-6,cy+CH-6),12,fill=(52,96,58)); S.ground(dr,cx,cy,CW,CH)
        im=Image.fromarray(img,"RGBA"); z=min(2,(CW-40)/im.size[0],(CH-110)/im.size[1]); im=im.resize((int(im.size[0]*z),int(im.size[1]*z)),Image.NEAREST)
        can.paste(im,(cx+(CW-im.size[0])//2,cy+CH-96-im.size[1]),im)
        dr.text((cx+20,cy+CH-86),"%d. %s"%(i+13,name),fill=(255,236,150),font=f1); dr.text((cx+20,cy+CH-50),says,fill=(230,240,230),font=f2)
    can.save(out)
