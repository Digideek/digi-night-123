"""Gummy Slime: the two lines (Dec 3, Isaac: mix 21-24 and 25-32, "make two lines, one for the sour and one for the
sweet"). Three stages shared, then the split: Sweet (bubble tea, lava lamp, strawberry milk) or Sour (fizz, galaxy,
snow globe, sour sugar). Every one a see-through gel with its core inside; no mouths."""
import sys, os, math, random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import binary_fill_holes
import styles as S, board2 as B2, board3 as B3
ML=S.ML
def shell(size,shape,a,h,col,alpha=140,pad=10,padtop=8):
    img=ML.base(size,"common",1,"solid","none",0,pad=pad,padtop=padtop,shapes=shape,geom=dict(a=a,h=h))
    m=binary_fill_holes(ML.body_mask(img)); u,v,g=ML.geo(img)
    E=S.shade(img,m,u,v,S.flat(col[1:]),alpha=alpha,bias=0.1)
    tf=m&(v<0.2+0.04*u**2); img[...,:3]=np.where(tf[...,None],np.clip(img[...,:3].astype(int)+35,0,255).astype(np.uint8),img[...,:3])
    edge=m&(np.abs(v-(0.2+0.04*u**2))<0.012)&(np.abs(u)<0.9); img[...,:3]=np.where(edge[...,None],np.array([255,255,255],np.uint8),img[...,:3]); img[...,3]=np.where(edge,230,img[...,3])
    return img,m,u,v,E
def pearls(img,m,u,v,n,seed,b,r=(4,5)):
    R=random.Random(seed)
    for k in range(n): x,y=ML.at(m,u,v,R.uniform(-.8,.8),R.uniform(.8,.96)); B2.berry(img,m,x,y,R.randint(*r),(44,26,22),b)
def blobs(img,m,u,v,col,spots):
    c=np.array(col,np.uint8); hi=np.clip(c.astype(int)+90,0,255).astype(np.uint8)
    for (uu,vv,rx,ry) in spots:
        s=m&((((u-uu)/rx)**2+((v-vv)/ry)**2)<1); img[...,:3]=np.where(s[...,None],c,img[...,:3]); img[...,3]=np.where(s,232,img[...,3])
        s2=m&((((u-uu+rx*0.35)/(rx*0.3))**2+((v-vv+ry*0.35)/(ry*0.3))**2)<1); img[...,:3]=np.where(s2[...,None],hi,img[...,:3])
def stars(img,m,dens,seed,big=0.006):
    H,W=m.shape
    for y in range(0,H,3):
        for x in range(0,W,3):
            if m[y,x] and S.H_(x,y,seed)<dens: img[y,x,:3]=(255,255,255); img[y,x,3]=255
            if m[y,x] and S.H_(x,y,seed+1)<big and 1<y<H-2 and 1<x<W-2:
                for d in (-1,1): img[y+d,x,:3]=(255,240,180); img[y,x+d,:3]=(255,240,180); img[y+d,x,3]=255; img[y,x+d,3]=255
def swirl(img,m,u,v,add,k=7):
    sw=m&(np.abs(np.sin(np.arctan2(v-0.6,u)*2+np.hypot(u,v-0.6)*k))<0.3)&(np.hypot(u,(v-0.6)*1.6)<0.8)
    img[...,:3]=np.where(sw[...,None],np.clip(img[...,:3].astype(int)+np.array(add),0,255).astype(np.uint8),img[...,:3])
def glitter(img,m,dens,seed,cols=((255,255,255),(255,210,240),(200,230,255),(255,240,160))):
    H,W=m.shape
    for y in range(0,H,2):
        for x in range(0,W,2):
            if m[y,x] and S.H_(x//2,y//2,seed)<dens: img[y:y+2,x:x+2,:3]=cols[int(S.H_(x,y,seed+1)*len(cols))]; img[y:y+2,x:x+2,3]=255
def flakes(img,m,u,v,n,seed,s=3):
    R=random.Random(seed)
    for k in range(n):
        x,y=ML.at(m,u,v,R.uniform(-.7,.7),R.uniform(.3,.9))
        for d in range(-s,s+1): B2.put(img,x+d,y,(255,255,255),255,m); B2.put(img,x,y+d,(255,255,255),255,m); B2.put(img,x+d,y+d,(230,245,255),255,m); B2.put(img,x+d,y-d,(230,245,255),255,m)
def sour_top(img,m,u,v,seed,dens=0.3):
    S.sugar(img,m&(v<0.4),u,v,dens,2,((255,255,255),(240,250,220)),shadow=(150,170,140),seed=seed)
def nubs(n,h=.22,w=.16,spiky=False):
    if spiky: return [(x,.98,w,h,1.15) for x in ([0] if n==1 else list(np.linspace(-0.62,0.62,n)))]
    xs=[0] if n==1 else list(np.linspace(-0.62,0.62,n))
    return [(x,.98,w*(0.7 if spiky else 1),h*(1.3 if spiky else 1),1.4 if spiky else 2.0) for x in xs]
CUBE=lambda p=4.2:[(0,.48,1,.47,p)]
L=[]   # (group, stage, name, says, fn)
def st(group,stage,name,says):
    def d(fn): L.append((group,stage,name,says,fn)); return fn
    return d
@st("both","Seedling I","Gel Drop","a tiny drop of pink gel, its little core just showing")
def s1():
    img,m,u,v,E=shell("standard",[(0,.45,1,.5,2.3)],7.5,9,"#ff9ab8",pad=4,padtop=2)
    B3.core(img,m,u,v,"#6a4030",r=0.55,cv=0.62,gel="#ff9ab8"); S.outline(img,E,(130,40,60)); return img
@st("both","Seedling II","Gel Bud","going square, two little points, a bubble and a berry inside")
def s2():
    img,m,u,v,E=shell("standard",CUBE(3.2)+nubs(2,.26,.18),9,11,"#ffb08a",pad=6,padtop=6)
    B3.rings(img,m,u,v,2,3); B2.scatter(img,m,u,v,[B2.BLUE],4,(255,176,138),.6,.9)
    B3.core(img,m,u,v,"#6a4030",r=0.5,cv=0.6,gel="#ffb08a"); S.outline(img,E,(130,60,30)); return img
@st("both","Knight","Gel Cube","a mint gel cube: cocoa core, a strawberry and bubbles caught inside")
def s3():
    img,m,u,v,E=shell("standard",CUBE()+nubs(2,.22,.16),12,16,"#8af0c8",pad=10,padtop=10)
    B3.rings(img,m,u,v,5,5); B2.scatter(img,m,u,v,[B2.STRAW,B3.LEAF],6,(138,240,200),.3,.95)
    B3.core(img,m,u,v,"#6a4030",r=0.48,gel="#8af0c8"); S.outline(img,E,(20,100,70)); return img
# ---- the big stages, drawn like the small ones (Dec 3, Isaac: "the three small ones look great, the others still
#      look off"): the same chunky pixels (two to a unit), the same short points, a few things inside, not a crowd
def big(shape,a,h,W,H,col,alpha=150,pad=10,padtop=10):
    return shell("standard",shape,a,h,col,alpha=alpha,pad=pad,padtop=padtop) if False else _big(shape,a,h,W,H,col,alpha,pad,padtop)
def _big(shape,a,h,W,H,col,alpha,pad,padtop):
    img=ML.base("standard","common",1,"solid","none",0,pad=pad,padtop=padtop,shapes=shape,geom=dict(a=a,h=h,W=W,H=H))
    m=binary_fill_holes(ML.body_mask(img)); u,v,g=ML.geo(img)
    E=S.shade(img,m,u,v,S.flat(col[1:]),alpha=alpha,bias=0.1,dither=False)       # flat bands: at this size a checker reads as noise
    tf=m&(v<0.2+0.04*u**2); img[...,:3]=np.where(tf[...,None],np.clip(img[...,:3].astype(int)+35,0,255).astype(np.uint8),img[...,:3])
    edge=m&(np.abs(v-(0.2+0.04*u**2))<0.02)&(np.abs(u)<0.9); img[...,:3]=np.where(edge[...,None],np.array([255,255,255],np.uint8),img[...,:3]); img[...,3]=np.where(edge,230,img[...,3])
    return img,m,u,v,E
EARS=lambda n=2: nubs(n,.24,.17)
SPIKES=lambda n=2: nubs(n,.2,.15,True)        # short, broad sugar-crusted points, not antennae
@st("sweet","Baron","Boba Cube","milk-tea gel, a caramel core, a few chewy pearls sunk to the bottom")
def w1():
    img,m,u,v,E=big(CUBE(3.4)+EARS(),13.5,16.5,36,34,"#e8bc90",pad=8,padtop=6)
    pearls(img,m,u,v,5,4,(232,188,144),(3,4)); B3.rings(img,m,u,v,2,6)
    B3.core(img,m,u,v,"#b06a28",Rabs=12.5,cv=0.6,gel="#e8bc90"); S.outline(img,E,(110,70,30)); return img
@st("sweet","King","Lava Jelly","strawberry-milk gel, two pink lava blobs drifting up, a cherry core")
def w2():
    img,m,u,v,E=big(CUBE(3.6)+EARS(),15,18,40,37,"#ffc0d8",alpha=165,pad=10,padtop=6)
    blobs(img,m,u,v,(255,80,150),((-.62,.72,.16,.12),(.62,.48,.13,.09)))
    pearls(img,m,u,v,3,8,(255,192,216),(3,4))
    B3.core(img,m,u,v,"#d8203a",Rabs=13.5,cv=0.6,gel="#ffc0d8"); S.outline(img,E,(140,60,90)); return img
@st("sweet","Emperor","Melon Medley","the grandest gel: a honey core, honeydew, cantaloupe and watermelon balls, lime slices")
def w3():
    img,m,u,v,E=big(CUBE(3.8)+EARS(),16.5,19.5,44,42,"#ffd0dc",alpha=155,pad=12,padtop=10)
    b=(255,208,220); R=random.Random(5)
    def melon(col,seeds=False):
        def f(img,m,x,y,R_,b_):
            B2.berry(img,m,x,y,R_.randint(5,6),col,b_)
            if seeds: B2.put(img,x+1,y+1,(30,20,20),255,m); B2.put(img,x-2,y,(30,20,20),255,m)
        return f
    HONEY=melon((170,230,110)); CANT=melon((255,160,80)); WATER=melon((240,70,90),True)
    LIMEs=lambda img,m,x,y,R_,b_: B2.slice_round(img,m,x,y,R_.randint(5,6),(60,140,20),(230,250,200),(140,220,60),(210,250,170),b_,R_.choice([1,0.6]))
    # round the core, where they show: down each side and along the bottom
    spots=[(-.78,.3,HONEY),(-.8,.55,CANT),(-.74,.8,WATER),(-.45,.92,HONEY),(.45,.92,CANT),(.76,.8,HONEY),(.8,.55,WATER),(.78,.3,CANT),(0,.97,WATER),(-.55,.18,WATER),(.55,.2,HONEY)]
    R_=random.Random(17)
    for (uu,vv,fn) in spots: x,y=ML.at(m,u,v,uu,vv); fn(img,m,x,y,R_,b)
    for (uu,vv) in ((-.62,.66),(.63,.4),(.25,.88)): x,y=ML.at(m,u,v,uu,vv); LIMEs(img,m,x,y,R_,b)
    B3.core(img,m,u,v,"#ffb030",Rabs=13.5,cv=0.6,gel="#ffd0dc"); S.outline(img,E,(150,70,90)); return img
@st("sour","Baron","Lime Fizz","lime gel, sour sugar on top, fizz rings rising, a peach core")
def r1():
    img,m,u,v,E=big(CUBE(3.4)+SPIKES(),13.5,16.5,36,34,"#7ae04a",alpha=150,pad=8,padtop=8)
    B3.rings(img,m,u,v,4,21); sour_top(img,m,u,v,23,0.3)
    B3.core(img,m,u,v,"#ffb070",Rabs=12.5,cv=0.6,gel="#7ae04a",eye=(40,24,16)); S.outline(img,E,(30,90,20)); return img
@st("sour","King","Sour Galaxy","blueberry gel, a few stars, a navy core, sugar-crusted points")
def r2():
    img,m,u,v,E=big(CUBE(3.6)+SPIKES(),15,18,40,37,"#4a4ac0",alpha=175,pad=10,padtop=8)
    stars(img,m,0.03,31,0.02); sour_top(img,m,u,v,33,0.25)
    B3.core(img,m,u,v,"#101a4a",Rabs=13.5,cv=0.6,gel="#4a4ac0"); S.outline(img,E,(16,16,70)); return img
@st("sour","Emperor","Sour Snowstorm","icy clear gel, snowflakes drifting, a grape core, three crusted spikes")
def r3():
    img,m,u,v,E=big(CUBE(3.8)+SPIKES(3),16.5,19.5,44,42,"#bfe8ff",alpha=140,pad=12,padtop=10)
    flakes(img,m,u,v,4,43,2); glitter(img,m,0.015,42); sour_top(img,m,u,v,44,0.3)
    B3.core(img,m,u,v,"#6a2aa8",Rabs=14.5,cv=0.62,gel="#bfe8ff"); S.outline(img,E,(70,110,150)); return img
if __name__=="__main__":
    out=sys.argv[1]; f1=ImageFont.load_default(size=26); f2=ImageFont.load_default(size=15); f0=ImageFont.load_default(size=30)
    CW=600; rows=[("Both lines start here",[x for x in L if x[0]=="both"],330),("Sweet: soft and warm, things drift and settle",[x for x in L if x[0]=="sweet"],520),("Sour: sharp and fizzing, crusted in sour sugar",[x for x in L if x[0]=="sour"],520)]
    Hc=sum(r[2]+56 for r in rows)+20; can=Image.new("RGB",(3*CW+40,Hc),(30,34,46)); dr=ImageDraw.Draw(can); y=10
    for title,items,ch in rows:
        dr.text((24,y+10),title,fill=(255,255,255),font=f0); y+=56
        for i,(g,stage,name,says,fn) in enumerate(items):
            img=fn(); cx=20+i*CW
            dr.rounded_rectangle((cx+6,y,cx+CW-6,y+ch-6),12,fill=(52,96,58)); S.ground(dr,cx,y-6,CW,ch)
            im=Image.fromarray(img,"RGBA"); z=min(5,(CW-40)//im.size[0],(ch-110)//im.size[1]); im=im.resize((int(im.size[0]*z),int(im.size[1]*z)),Image.NEAREST)
            can.paste(im,(cx+(CW-im.size[0])//2,y+ch-100-im.size[1]),im)
            dr.text((cx+22,y+ch-92),"%s · %s"%(stage,name),fill=(255,236,150),font=f1); dr.text((cx+22,y+ch-56),says,fill=(230,240,230),font=f2)
        y+=ch+4
    strip=Image.new("RGB",(can.size[0],300),(52,96,58)); sd=ImageDraw.Draw(strip); sd.text((24,10),"Side by side, same scale (Sweet above, Sour below)",fill=(255,255,255),font=f1)
    for row,grp in ((0,"sweet"),(1,"sour")):
        x=40
        for it in [x_ for x_ in L if x_[0]=="both"]+[x_ for x_ in L if x_[0]==grp]:
            im=Image.fromarray(it[4](),"RGBA"); im=im.resize((im.size[0]*2,im.size[1]*2),Image.NEAREST)
            strip.paste(im,(x,(150 if row else 30)+130-im.size[1]),im); x+=im.size[0]+30
    full=Image.new("RGB",(can.size[0],can.size[1]+300)); full.paste(can,(0,0)); full.paste(strip,(0,can.size[1])); full.save(out)
