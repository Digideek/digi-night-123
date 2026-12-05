"""Gummy Slime, board C: Isaac's archetype (Dec 3): a see-through gelatin shell, a separate core inside with the eyes,
little things floating in the gel, a visible top face, a thick outline. Our own core and details, no mouths."""
import sys, os, math, random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import styles as S, board2 as B2
ML=S.ML
def hx(c): return tuple(int(c[i:i+2],16) for i in (1,3,5))
def shell(shape,a,h,col,outc,alpha=140):
    img,m,u,v=S.mk(shape,a=a,h=h)
    from scipy.ndimage import binary_fill_holes
    m=binary_fill_holes(m)                       # no eyes on the gel: the core inside has them
    E=S.shade(img,m,u,v,S.flat(col[1:]),alpha=alpha,bias=0.1)
    # the top face: a lighter band and its front edge, as if looking a little down on a block of gel
    tf=m&(v<0.2+0.04*u**2); img[...,:3]=np.where(tf[...,None],np.clip(img[...,:3].astype(int)+35,0,255).astype(np.uint8),img[...,:3])
    edge=m&(np.abs(v-(0.2+0.04*u**2))<0.012)&(np.abs(u)<0.9); img[...,:3]=np.where(edge[...,None],np.array([255,255,255],np.uint8),img[...,:3]); img[...,3]=np.where(edge,230,img[...,3])
    return img,m,u,v,E
LAG=[0.0,0.0]
CORE_REF={}      # per core: its gel's height at rest, and the gel's lift last frame (for the squash and the lag)
JELLY=[False]
def core(img,m,u,v,col,r=0.5,cv=0.6,eye=(255,255,255),pupil=None,gel=None,shine=True,Rabs=None):
    """the slime itself, inside its gel: a ball with its own shine, seen a little tinted through the gel; white eyes.
    Moving (JELLY on): it squashes and stretches with the gel, a little less than the gel does, and lags behind it,
    sinking as the gel springs up and riding high as it lands, but never out of the gel."""
    H,W=m.shape; ys,xs=np.where(m); cx=(xs.min()+xs.max())/2; top=ys.min(); bot=ys.max(); R=Rabs if Rabs else (xs.max()-xs.min())/2*r; cy=top+(bot-top)*cv
    sx=sy=1.0
    if JELLY[0]:
        key=(col,Rabs,r); ref=CORE_REF.setdefault(key,{"h":bot-top,"lift":H-1-bot})
        q=(bot-top)/max(1,ref["h"]); sy=1+(q-1)*0.6; sx=1/math.sqrt(max(0.5,sy))
        lift=H-1-bot; dy=(lift-ref["lift"])*1.4; ref["lift"]=lift
        lim=max(1,(bot-top)*0.5-R*sy-2); cy+=max(-lim,min(lim,dy))
        cy=min(cy,bot-R*sy-2)
    C=np.array(hx(col),float); G=np.array(hx(gel),float) if gel else C
    Rx,Ry=R*sx,R*sy
    for y in range(int(cy-Ry-2),int(cy+Ry+3)):
        for x in range(int(cx-Rx-2),int(cx+Rx+3)):
            if not(0<=x<W and 0<=y<H): continue
            d=math.hypot((x-cx)/Rx,(y-cy)/Ry)
            if d>1: continue
            l=((cx-x)/sx+(cy-y)/sy)/(R*1.6)
            c=C*(0.55+0.35*l+0.3*(1-d)) if d<1-1.4/R else C*0.35
            c=c*0.8+G*0.2
            img[y,x,:3]=np.clip(c,0,255); img[y,x,3]=238
    if shine:
        for y in range(int(cy-Ry*0.62),int(cy-Ry*0.38)+1):
            for x in range(int(cx-Rx*0.55),int(cx-Rx*0.12)):
                if ((x-(cx-Rx*0.33))/(Rx*0.22))**2+((y-(cy-Ry*0.5))/(max(1,Ry*0.11)))**2<1: img[y,x,:3]=np.clip(C+120,0,255); img[y,x,3]=245
    er=max(3,int(R*0.17)); ery=max(2,int(round(er*sy)))
    for ex in (-1,1):
        X=cx+ex*Rx*0.42; Y=cy+Ry*0.02
        for y in range(int(Y-ery),int(Y+ery)+1):
            for x in range(int(X-er),int(X+er)+1):
                d=math.hypot((x-X)/er,(y-Y)/ery)
                if d<=1: img[y,x,:3]=(20,14,20) if d>1-1.2/er else eye; img[y,x,3]=255
        if pupil:
            for y in range(int(Y-ery*0.45),int(Y+ery*0.45)+1):
                for x in range(int(X-er*0.45+ex),int(X+er*0.45+ex)+1): img[y,x,:3]=pupil
        img[int(Y-ery*0.4),int(X-er*0.4),:3]=(255,255,255)
    return cx,cy,R
def rings(img,m,u,v,n,seed,c=(255,255,255)):
    R=random.Random(seed)
    for k in range(n):
        x,y=ML.at(m,u,v,R.uniform(-.85,.85),R.uniform(.25,.95)); r=R.randint(3,5)
        for a in range(0,360,10):
            X=int(round(x+math.cos(math.radians(a))*r)); Y=int(round(y+math.sin(math.radians(a))*r))
            if 0<=Y<m.shape[0] and 0<=X<m.shape[1] and m[Y,X]: img[Y,X,:3]=c; img[Y,X,3]=255
def leaf(img,m,x,y,R,b):
    for k in range(3):
        a=math.radians(90+k*120); cx=x+math.cos(a)*5; cy=y-math.sin(a)*5
        for yy in range(int(cy-5),int(cy+6)):
            for xx in range(int(cx-5),int(cx+6)):
                d=math.hypot(xx-cx,yy-cy)
                if d<=5: B2.put(img,xx,yy,(40,110,30) if d>4 else (110,200,70),240,m)
    for k in range(8): B2.put(img,x+k//3,y+k,(60,130,40),240,m)
LEAF=lambda img,m,x,y,R,b: leaf(img,m,x,y,R,b)
def corner_nubs(n,h=.22,w=.16):
    """soft points on its top: n of them, spread across"""
    xs=[0] if n==1 else list(np.linspace(-0.62,0.62,n))
    return [(x,.98,w,h,2.0) for x in xs]
CUBE=[(0,.48,1,.47,4.2)]
C=[]
def card(name,says):
    def d(fn): C.append((name,says,fn)); return fn
    return d
@card("Gel Cube","pink gelatin cube, two soft points, a cocoa core, fruit and bubbles in the gel")
def c1():
    img,m,u,v,E=shell(CUBE+corner_nubs(2),21,28,"#ff8aa6","#8a2a3a")
    B2.scatter(img,m,u,v,[B2.CHERRY,B2.GRAPE,LEAF,B2.STRAW],3,(255,138,166),.25,.95); rings(img,m,u,v,8,4)
    core(img,m,u,v,"#6a4030",gel="#ff8aa6"); S.outline(img,E,(120,30,50)); return img
@card("Lime Block","lime gel, a glowing peach core, kiwi and lime slices drifting")
def c2():
    img,m,u,v,E=shell(CUBE,21,27,"#7ae04a","#2a6a10")
    B2.scatter(img,m,u,v,[B2.KIWI,B2.LIME,LEAF],5,(122,224,74),.25,.95); rings(img,m,u,v,6,6)
    core(img,m,u,v,"#ffb070",gel="#7ae04a",eye=(40,24,16)); S.outline(img,E,(30,90,20)); return img
@card("Blueberry Jelly","blue gel, three nubs, a deep navy core, blueberries and glitter")
def c3():
    img,m,u,v,E=shell(CUBE+corner_nubs(3,.18,.12),21,27,"#6ab4ff","#1a4a8a")
    B2.scatter(img,m,u,v,[B2.BLUE,B2.BLUE,B2.BLUE,B2.BLUE,B2.BLUE],7,(106,180,255),.25,.95); rings(img,m,u,v,10,8,(230,245,255))
    core(img,m,u,v,"#1a2a6a",gel="#6ab4ff"); S.outline(img,E,(20,50,110)); return img
@card("Orange Dome","rounder orange gel, a curl on top, a cream core, orange slices")
def c4():
    img,m,u,v,E=shell([(0,.47,1,.5,2.4),(0,.98,.1,.2,2)],20,29,"#ffaa3a","#8a4a00")
    B2.scatter(img,m,u,v,[B2.ORANGE,B2.ORANGE,B2.PEACH],9,(255,170,58),.25,.95); rings(img,m,u,v,6,10)
    core(img,m,u,v,"#fff0d8",gel="#ffaa3a",eye=(40,24,16)); S.outline(img,E,(120,60,0)); return img
@card("Grape Soda","purple gel, fizz rings everywhere, a dark plum core, grapes")
def c5():
    img,m,u,v,E=shell(CUBE+corner_nubs(2,.26,.12),21,28,"#b46aff","#4a1a8a")
    B2.scatter(img,m,u,v,[B2.GRAPE]*6,11,(180,106,255),.25,.95); rings(img,m,u,v,18,12)
    core(img,m,u,v,"#3a1a4a",gel="#b46aff"); S.outline(img,E,(70,20,110)); return img
@card("Clear Cube","crystal-clear gel, a cherry-red core, a whole fruit salad round it")
def c6():
    img,m,u,v,E=shell(CUBE+corner_nubs(2),21,28,"#dff2ff","#6a8aa0",alpha=110)
    B2.scatter(img,m,u,v,[B2.ORANGE,B2.KIWI,B2.CHERRY,B2.STRAW,B2.BLUE,LEAF,B2.PINE],13,(223,242,255),.22,.97); rings(img,m,u,v,6,14)
    core(img,m,u,v,"#d8203a",gel="#dff2ff"); S.outline(img,E,(70,100,120)); return img
@card("Mint Jelly","mint gel, a chocolate core, chocolate chips and leaves floating")
def c7():
    img,m,u,v,E=shell(CUBE+corner_nubs(1,.2,.18),21,27,"#8af0c8","#1a7a5a")
    CHIP=lambda img,m,x,y,R,b: B2.chunk(img,m,x,y,R.randint(4,6),(70,40,24),b)
    B2.scatter(img,m,u,v,[CHIP]*7+[LEAF,LEAF],15,(138,240,200),.25,.95); rings(img,m,u,v,6,16)
    core(img,m,u,v,"#5a3420",gel="#8af0c8"); S.outline(img,E,(20,100,70)); return img
@card("Strawberry Milk","milky pink gel you half see through, a strawberry core, sprinkles")
def c8():
    img,m,u,v,E=shell([(0,.47,1,.5,3.0)]+corner_nubs(2,.2,.15),21,28,"#ffc0d8","#a04a6a",alpha=185)
    H,W=m.shape
    for y in range(0,H,3):
        for x in range(0,W,3):
            if m[y,x] and S.H_(x,y,21)<0.05:
                c=[(255,90,120),(255,230,90),(120,200,255),(140,230,120)][int(S.H_(x,y,22)*4)]
                img[y:y+1,x:x+4,:3]=c; img[y:y+1,x:x+4,3]=255
    core(img,m,u,v,"#ff3a5a",gel="#ffc0d8"); S.outline(img,E,(140,60,90)); return img
if __name__=="__main__":
    out=sys.argv[1]; f1=ImageFont.load_default(size=26); f2=ImageFont.load_default(size=15)
    CW,CH=460,440; COLS=4; rows=(len(C)+COLS-1)//COLS
    can=Image.new("RGB",(COLS*CW+30,rows*CH+30),(30,34,46)); dr=ImageDraw.Draw(can)
    for i,(name,says,fn) in enumerate(C):
        img=fn(); cx=15+(i%COLS)*CW; cy=15+(i//COLS)*CH
        dr.rounded_rectangle((cx+6,cy+6,cx+CW-6,cy+CH-6),12,fill=(52,96,58)); S.ground(dr,cx,cy,CW,CH)
        im=Image.fromarray(img,"RGBA"); z=min(2,(CW-40)/im.size[0],(CH-110)/im.size[1]); im=im.resize((int(im.size[0]*z),int(im.size[1]*z)),Image.NEAREST)
        can.paste(im,(cx+(CW-im.size[0])//2,cy+CH-96-im.size[1]),im)
        dr.text((cx+20,cy+CH-86),"%d. %s"%(i+25,name),fill=(255,236,150),font=f1); dr.text((cx+20,cy+CH-50),says,fill=(230,240,230),font=f2)
    can.save(out)
