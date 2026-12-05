"""Gummy Slime: twelve candy textures on one board (Dec 3, Isaac: "they look a little too much like they're drawn in
paint... give them some sort of gumdrop texture... a bunch of different concepts")."""
import sys, os, math
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),".."))
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import metal_line as ML
def hx(s): s=s.lstrip("#"); return np.array([int(s[i:i+2],16) for i in (0,2,4)],float)
def ramp(c,n=5):
    """dark rim .. lit top: flat tones, the way pixel art is shaded"""
    c=hx(c) if isinstance(c,str) else np.array(c,float)
    out=[]
    for k in np.linspace(0,1,n):
        if k<0.5: out.append(c*(0.45+1.1*k))
        else: out.append(c+(255-c)*(k-0.5)*1.1)
    return [np.clip(x,0,255) for x in out]
H_=ML.hsh
def light(u,v):
    ny=(v-0.5)/0.5; nz=np.sqrt(np.clip(1-u**2*0.92-ny**2*0.85,0,1))
    return np.clip(-0.5*u-0.6*ny+0.62*nz,0,1)
def cel(img,m,u,v,cols,dither=True,bias=0.0):
    """banded light, 5 flat tones per colour, a checker of the two tones where bands meet"""
    H,W=m.shape; d=np.clip(light(u,v)+bias,0,1)*4
    yy,xx=np.mgrid[0:H,0:W]
    if dither: d=d+np.where(((xx//2+yy//2)%2==0)&(np.abs(d-np.round(d))>0.32),0.5,0)
    q=np.clip(np.round(d),0,4).astype(int)
    out=np.zeros((H,W,3))
    for ci,R in enumerate(cols):
        R=np.array(R)
        out=np.where((ci==ci)[...,None] if False else np.zeros((H,W,1),bool),out,out)
    return q
def paint(img,m,tone):    img[...,:3]=np.where(m[...,None],np.clip(tone,0,255).astype(np.uint8),img[...,:3])
def setpx(img,x,y,c,a=255):
    if 0<=y<img.shape[0] and 0<=x<img.shape[1]: img[y,x,:3]=c; img[y,x,3]=a
def body(u,v,m,colfn,dither=True,bias=0.0):
    """colfn(u,v)-> index into a list of ramps; returns the RGB of every pixel"""
    H,W=m.shape; d=np.clip(light(u,v)+bias,0,1)*4; yy,xx=np.mgrid[0:H,0:W]
    if dither: d=d+np.where(((xx//2+yy//2)%2==0)&(np.abs(d-np.floor(d)-0.5)<0.18),0.5,0)
    return np.clip(np.floor(d+0.5),0,4).astype(int)
def shade(img,m,u,v,rampfor,dither=True,bias=0.0,alpha=165):
    q=body(u,v,m,None,dither,bias); H,W=m.shape; out=np.zeros((H,W,3))
    R=rampfor(u,v)   # (H,W,5,3)
    out=np.take_along_axis(R,q[...,None,None].repeat(3,-1),axis=2)[:,:,0,:]
    paint(img,m,out); img[...,3]=np.where(m,alpha,img[...,3])
    E=m&~np.roll(m,1,0)|m&~np.roll(m,-1,0)|m&~np.roll(m,1,1)|m&~np.roll(m,-1,1)
    return E
def flat(c): R=np.array(ramp(c)); return lambda u,v: np.broadcast_to(R,u.shape+R.shape)
def bands(cs,axis="v",w=1.0):
    Rs=np.array([ramp(c) for c in cs])
    def f(u,v):
        t=v if axis=="v" else (u+1)/2 if axis=="u" else (v*0.8+(u+1)*0.35)
        i=np.clip((t*len(cs)*w).astype(int)%len(cs),0,len(cs)-1); return Rs[i]
    return f
def outline(img,E,c):
    img[...,:3]=np.where(E[...,None],np.array(c,np.uint8),img[...,:3]); img[...,3]=np.where(E,255,img[...,3])
def glint(img,m,u,v,uu,vv,ru,rv,c=(255,255,255),a=250):
    s=m&((((u-uu)/ru)**2+((v-vv)/rv)**2)<1); img[...,:3]=np.where(s[...,None],np.array(c,np.uint8),img[...,:3]); img[...,3]=np.where(s,255,img[...,3])
def sugar(img,m,u,v,dens,size=2,cols=((255,255,255),(236,236,244)),shadow=None,seed=1,low=0.0):
    """sugar crystals: each one a little lit cube (bright top-left, tint, a shadow under its bottom-right), spaced out"""
    H,W=m.shape; step=size+1
    for y in range(0,H-step,step):
        for x in range(0,W-step,step):
            if not m[y,x]: continue
            if H_(x//step,y//step,seed)<dens*(1-low+low*v[y,x]*1.6):
                ox=int(H_(x,y,seed+3)*2); oy=int(H_(y,x,seed+4)*2); X=x+ox; Y=y+oy
                if Y+size>=H or X+size>=W or not m[Y+size-1,X+size-1]: continue
                c=cols[int(H_(x,y,seed+1)*len(cols))%len(cols)]
                img[Y:Y+size,X:X+size,:3]=c; img[Y:Y+size,X:X+size,3]=255
                img[Y,X,:3]=(255,255,255)
                if shadow is not None and m[Y+size,X+size]: img[Y+size,X+1:X+size+1,:3]=shadow; img[Y+1:Y+size+1,X+size,:3]=shadow
def bubbles(img,m,u,v,n,seed,c=(255,255,255),r0=2,r1=5):
    H,W=m.shape; R=np.random.RandomState(seed); k=0
    while k<n:
        uu=R.uniform(-.7,.7); vv=R.uniform(.25,.9); x,y=ML.at(m,u,v,uu,vv); r=R.randint(r0,r1+1); k+=1
        for a in range(0,360,8):
            X=int(x+math.cos(math.radians(a))*r); Y=int(y+math.sin(math.radians(a))*r)
            if 0<=Y<H and 0<=X<W and m[Y,X]: img[Y,X,:3]=c; img[Y,X,3]=255
        setpx(img,x-r//2,y-r//2,(255,255,255))
def chunks(img,m,u,v,n,seed,cols,s0=3,s1=6):
    H,W=m.shape; R=np.random.RandomState(seed)
    for k in range(n):
        x,y=ML.at(m,u,v,R.uniform(-.7,.7),R.uniform(.3,.92)); s=R.randint(s0,s1+1); c=cols[k%len(cols)]
        for dy in range(-s,s+1):
            for dx in range(-s,s+1):
                if abs(dx)+abs(dy)*1.3<=s and 0<=y+dy<H and 0<=x+dx<W and m[y+dy,x+dx]:
                    img[y+dy,x+dx,:3]=c if (dx+dy)>-s//2 else np.clip(np.array(c)*0.6+100,0,255); img[y+dy,x+dx,3]=255
def specks(img,m,u,v,dens,cols,seed):
    H,W=m.shape
    for y in range(0,H-2,2):
        for x in range(0,W-2,2):
            if m[y,x] and H_(x//2,y//2,seed)<dens: img[y:y+2,x:x+2,:3]=cols[int(H_(x,y,seed)*len(cols))%len(cols)]
def inner_wall(img,m,u,v,c,k=0.72):
    """see-through: the far side of the body shows as a darker shape inside it"""
    s=m&(((u/k)**2+((v-0.58)/(0.42*k))**2)<1)&~(((u/(k-0.07))**2+((v-0.58)/(0.42*(k-0.07)))**2)<1)&(v>0.5)
    img[...,:3]=np.where(s[...,None],np.clip(img[...,:3].astype(int)*0.78,0,255).astype(np.uint8),img[...,:3]); img[...,3]=np.where(s,200,img[...,3])
def ridges(img,m,u,v,n):
    """the fluted sides of a gumdrop: soft vertical grooves"""
    g=m&(np.abs(np.sin((u*0.9)*math.pi*n/2))<0.18)&(v>0.15)
    img[...,:3]=np.where(g[...,None],np.clip(img[...,:3].astype(int)*0.82,0,255).astype(np.uint8),img[...,:3])
def mk(shape=None,a=20,h=29,eyes="solid"):
    img=ML.base("giant","common",1,eyes,"none",0,pad=8,padtop=6,shapes=shape or [(0,.47,1,.5,2.3)],geom=dict(a=a,h=h))
    m=ML.body_mask(img); u,v,g=ML.geo(img); return img,m,u,v
DOME=[(0,.36,1,.5,2.6),(0,.62,.6,.4,2.0)]     # a gumdrop: wide flat foot, rounded top
STYLES=[]
def style(name,says):
    def deco(fn): STYLES.append((name,says,fn)); return fn
    return deco
@style("Sugared Gumdrop","a gumdrop dome, fluted sides, rolled in sugar")
def s1():
    img,m,u,v=mk(DOME,a=20,h=30); E=shade(img,m,u,v,flat("e0283c")); ridges(img,m,u,v,7)
    sugar(img,m,u,v,0.34,2,((255,236,240),(255,214,222),(250,240,244)),shadow=(140,16,36),seed=3); outline(img,E,(70,8,20)); return img
@style("Clear Gummy","see-through: its far side shows inside it, a hard bright shine")
def s2():
    img,m,u,v=mk(); E=shade(img,m,u,v,flat("4ac82a"),alpha=150); inner_wall(img,m,u,v,0)
    glint(img,m,u,v,-.55,.18,.16,.07); glint(img,m,u,v,-.7,.3,.04,.03); glint(img,m,u,v,.5,.82,.18,.04,(200,255,170),230); outline(img,E,(20,70,10)); return img
@style("Sour Belt","rainbow stripes, sour sugar only on its top")
def s3():
    img,m,u,v=mk(a=22,h=26); E=shade(img,m,u,v,bands(["e8243c","ff8a1a","ffd21a","4ac82a","3a6aff"],w=0.999))
    sugar(img,m&(v<0.42),u,v,0.32,2,seed=5,shadow=(150,140,160)); outline(img,E,(40,20,40)); return img
@style("Peach Ring","peach below, orange ring on top, sugared all over")
def s4():
    img,m,u,v=mk(a=21,h=27); E=shade(img,m,u,v,bands(["ff8a1a","ffb08a","ffb08a"]))
    sugar(img,m,u,v,0.2,2,((255,250,240),(255,232,214)),shadow=(190,100,60),seed=7); outline(img,E,(110,40,10)); return img
@style("Fizzy Cola","cola-brown and see-through, bubbles rising inside")
def s5():
    img,m,u,v=mk(); E=shade(img,m,u,v,flat("8a4a1a"),alpha=150); bubbles(img,m,u,v,14,5,(255,226,180))
    sugar(img,m&(v<0.3),u,v,0.18,2,seed=9,shadow=(60,30,10)); glint(img,m,u,v,-.55,.2,.14,.06); outline(img,E,(50,22,8)); return img
@style("Speckled Bean","a hard shiny jelly-bean shell, speckled")
def s6():
    img,m,u,v=mk([(0,.48,1,.5,2.0)],a=22,h=25); E=shade(img,m,u,v,flat("4a8aff"),dither=False)
    specks(img,m,u,v,0.05,((30,40,120),(255,255,255),(240,90,170)),11); glint(img,m,u,v,-.45,.18,.3,.06); glint(img,m,u,v,.2,.15,.06,.04); outline(img,E,(12,24,80)); return img
@style("Fruit Chunk","see-through strawberry, bits of fruit set inside")
def s7():
    img,m,u,v=mk(); E=shade(img,m,u,v,flat("ff4a6a"),alpha=150)
    chunks(img,m,u,v,8,3,[(255,210,90),(180,20,40),(255,140,170),(120,200,60)],6,10); glint(img,m,u,v,-.55,.18,.15,.06); outline(img,E,(110,10,30)); return img
@style("Layered Parfait","three see-through layers: berry, cream, lime")
def s8():
    img,m,u,v=mk(a=20,h=31); E=shade(img,m,u,v,bands(["6a3ae8","fff0d8","4ac82a"],w=1.0),alpha=150)
    g=m&(np.abs(((v+0.05*u**2)*3)%1)<0.06); img[...,:3]=np.where(g[...,None],np.clip(img[...,:3].astype(int)+60,0,255).astype(np.uint8),img[...,:3])
    glint(img,m,u,v,-.55,.16,.14,.05); outline(img,E,(40,20,60)); return img
@style("Two-Tone Worm","split down the middle in neon, a light sour dusting")
def s9():
    img,m,u,v=mk(); E=shade(img,m,u,v,bands(["ff2a6a","2ad0ff"],axis="d",w=0.8))
    sugar(img,m,u,v,0.1,2,seed=13,shadow=(40,30,80)); glint(img,m,u,v,-.55,.18,.14,.05); outline(img,E,(30,20,60)); return img
@style("Gelatin Cube","a wobbly cube, hard facets catching the light")
def s10():
    img,m,u,v=mk([(0,.48,1,.5,4.5)],a=19,h=30)
    E=shade(img,m,u,v,flat("ff9a2a"),dither=False,alpha=150)
    f=m&(u<-0.45)&(v<0.55); img[...,:3]=np.where(f[...,None],np.clip(img[...,:3].astype(int)+40,0,255).astype(np.uint8),img[...,:3])
    f=m&(u>0.5); img[...,:3]=np.where(f[...,None],np.clip(img[...,:3].astype(int)*0.8,0,255).astype(np.uint8),img[...,:3])
    glint(img,m,u,v,-.62,.12,.12,.05); bubbles(img,m,u,v,5,21,(255,230,180),1,3); outline(img,E,(120,50,0)); return img
@style("Rock Candy","pink, crusted in big glassy sugar crystals")
def s11():
    img,m,u,v=mk(); E=shade(img,m,u,v,flat("ff6ab4"))
    sugar(img,m,u,v,0.3,4,((248,236,255),(255,214,236),(226,236,255)),shadow=(150,30,96),seed=17); outline(img,E,(110,20,70)); return img
@style("Gummy Glow","a deep grape gummy, light blazing through its middle")
def s12():
    img,m,u,v=mk(); E=shade(img,m,u,v,flat("7a2ae8"),alpha=215,bias=-0.15)
    core=m&(((u/0.42)**2+((v-0.66)/0.22)**2)<1); img[...,:3]=np.where(core[...,None],np.clip(img[...,:3].astype(int)+90,0,255).astype(np.uint8),img[...,:3])
    core=m&(((u/0.22)**2+((v-0.7)/0.11)**2)<1); img[...,:3]=np.where(core[...,None],np.clip(img[...,:3].astype(int)+70,0,255).astype(np.uint8),img[...,:3])
    glint(img,m,u,v,-.55,.16,.14,.05); glint(img,m,u,v,-.7,.28,.04,.03); outline(img,E,(40,10,80)); return img
def ground(dr,cx,cy,CW,CH):
    """grass, a dirt path running across behind the slime, pebbles and flowers, so you can see through it"""
    import random as _r
    R=_r.Random(cx*7+cy)
    for k in range(260):
        x=cx+12+R.random()*(CW-24); y=cy+12+R.random()*(CH-110); dr.rectangle((x,y,x+3,y+5),fill=(72,128,70) if k%2 else (40,82,46))
    py=cy+CH-200; dr.polygon([(cx+8,py),(cx+CW-8,py-40),(cx+CW-8,py+20),(cx+8,py+70)],fill=(150,112,70))
    for k in range(40):
        x=cx+14+R.random()*(CW-30); y=py-30+R.random()*90; dr.ellipse((x,y,x+8,y+6),fill=(120,88,54))
    for k in range(10):
        x=cx+14+R.random()*(CW-40); y=cy+20+R.random()*(CH-140); dr.ellipse((x,y,x+16,y+12),fill=(150,150,160),outline=(80,80,90),width=2)
        dr.rectangle((x+3,y+2,x+7,y+4),fill=(210,210,220))
    for k in range(18):
        x=cx+14+R.random()*(CW-30); y=cy+20+R.random()*(CH-140); c=[(255,230,90),(255,150,190),(250,250,250)][k%3]
        dr.rectangle((x,y,x+5,y+5),fill=c); dr.rectangle((x+2,y+2,x+3,y+3),fill=(255,180,40))
if __name__=="__main__":
    out=sys.argv[1]; f1=ImageFont.load_default(size=26); f2=ImageFont.load_default(size=16)
    CW,CH=460,420; COLS=4; rows=(len(STYLES)+COLS-1)//COLS
    can=Image.new("RGB",(COLS*CW+30,rows*CH+30),(30,34,46)); dr=ImageDraw.Draw(can)
    for i,(name,says,fn) in enumerate(STYLES):
        img=fn(); cx=15+(i%COLS)*CW; cy=15+(i//COLS)*CH
        dr.rounded_rectangle((cx+6,cy+6,cx+CW-6,cy+CH-6),12,fill=(52,96,58)); ground(dr,cx,cy,CW,CH)
        im=Image.fromarray(img,"RGBA"); z=min(2,(CW-40)/im.size[0],(CH-110)/im.size[1]); im=im.resize((int(im.size[0]*z),int(im.size[1]*z)),Image.NEAREST)
        can.paste(im,(cx+(CW-im.size[0])//2,cy+CH-96-im.size[1]),im)
        dr.text((cx+20,cy+CH-86),"%d. %s"%(i+1,name),fill=(255,236,150),font=f1); dr.text((cx+20,cy+CH-50),says,fill=(230,240,230),font=f2)
    can.save(out)
