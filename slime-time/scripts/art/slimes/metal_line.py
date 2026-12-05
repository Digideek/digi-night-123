"""The Metal slime line (Dec 3, Isaac): six stages, drawn on the same sheet pixels as the game's slimes (make_slimes.py).
   Chrome Drop -> Plated Drop -> Steel Slime -> Iron Hauler -> Rust Engine -> Quad Exhaust.
   Each frame is the ordinary slime body (make_slimes.render, so it idles and hops like every slime) repainted as
   metal, then plated, screwed, rusted and fitted with its visor, stacks or cogs. Anything speckled is placed by a
   hash of where it sits on the body, not by chance, so it holds still from frame to frame.
     python3 metal_line.py concepts.png         a sheet of the six, for a look
     python3 metal_line.py --game <game_dir>    the game's sheets (assets/sprites/atlases-slimes) and their index"""
import sys, os, math, random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import make_slimes as M, looks as L
M.GEL["on"]=False
SENT=["101010","202020","303030","404040","505050","606060","707070","fafafa"]   # placeholder tones, repainted below
M.PAL["metal"]=SENT
SH,BA,LI,GL=[M.hx(c) for c in SENT[1:5]]
OUTL=(22,26,34)
FR={"anim":"idle","f":0,"n":16}          # the frame being drawn
def PH(): return FR["f"]/float(FR["n"])   # 0..1 round its loop
def hsh(a,b,c=0):
    x=math.sin(a*127.1+b*311.7+c*74.7)*43758.5453; return x-math.floor(x)

# chrome: sky reflected on top, a hard horizon, warm dark ground below, a bright streak
CHROME=[(26,30,40),(52,58,72),(84,92,110),(122,132,150),(168,178,196),(212,220,232),(246,250,255)]
STEEL=[(30,32,38),(58,62,70),(88,94,104),(118,124,134),(150,156,166),(186,192,200),(228,232,238)]
GUN=[(22,24,30),(42,46,54),(64,70,80),(90,96,108),(118,124,136),(152,158,170),(200,206,216)]
RUST=[(70,30,14),(112,50,20),(156,74,28),(194,104,40),(222,142,64)]
def body_mask(img):
    rgb=img[...,:3].astype(int); code=rgb[...,0]*65536+rgb[...,1]*256+rgb[...,2]
    m=np.zeros(img.shape[:2],bool)
    for tone in (SH,BA,LI,GL): m|=(code==tone[0]*65536+tone[1]*256+tone[2])&(img[...,3]>0)
    return m
def geo(img):
    a=img[...,3]>0; ys,xs=np.where(a); top,bot=ys.min(),ys.max(); l,r=xs.min(),xs.max()
    cx=(l+r)/2; hw=(r-l)/2; H,W=a.shape; yy,xx=np.mgrid[0:H,0:W]
    # half width row by row, so the shading follows the body's own outline
    rowl=np.full(H,cx); rowr=np.full(H,cx)
    for y in range(top,bot+1):
        c=np.where(a[y])[0]; rowl[y]=c.min(); rowr[y]=c.max()
    rc=(rowl+rowr)/2; rh=np.maximum((rowr-rowl)/2,1)
    u=(xx-rc[yy])/rh[yy]; v=(yy-top)/max(bot-top,1)
    return u,v,dict(top=top,bot=bot,l=l,r=r,cx=cx,hw=hw)
def paint(img,ramp,kind="chrome",horizon=.56,streak=True):
    global u_glob
    m=body_mask(img); u,v,g=geo(img); u_glob=u
    n=len(ramp)
    if kind=="chrome":
        h=horizon+0.10*u**2                                # the horizon bends round the body
        sky=np.clip(1-(v/h)*0.9-0.25*u,0,1)                 # bright top-left, dimmer toward the horizon
        val=np.where(v<h, 2+sky*3.6, np.where(v<h+.05,0, 1+0.9*np.clip((v-h)/(1-h),0,1)+0.4*(1-np.abs(u))))
        val=val-0.9*np.clip(np.abs(u)-0.78,0,1)/0.22        # dark rim at the sides
    elif kind=="round":                                      # one smooth round body: lit like a ball, no horizon line across it
        ny=(v-0.52)/0.52; nz=np.sqrt(np.clip(1-u**2*0.9-ny**2*0.8,0,1))
        d=(-0.50*u)+(-0.62*ny)+(0.62*nz)
        val=1.0+4.2*np.clip(d,0,1)+0.7*np.clip(ny-0.55,0,1)/0.45*(1-np.abs(u))      # a little ground light bounced up underneath
        val=val-0.8*np.clip(np.abs(u)-0.84,0,1)/0.16
        h=horizon
    else:                                                    # brushed / plate metal: softer bands, still a hard horizon
        h=horizon+0.06*u**2
        val=np.where(v<h, 2.2+2.6*np.clip(1-(v/h)-0.35*u,0,1), 1.0+1.2*np.clip(1-(v-h)/(1-h),0,1)*0.6+0.5*(1-np.abs(u)))
        val=val-1.0*np.clip(np.abs(u)-0.80,0,1)/0.2
        val=np.where((v>h-.02)&(v<h+.03),val-1.2,val)
    val=np.nan_to_num(val,nan=1.0,posinf=1.0,neginf=0.0)
    q=np.clip(np.round(val),0,n-2).astype(int)
    col=np.array(ramp,np.uint8)[q]
    img[...,:3]=np.where(m[...,None],col,img[...,:3])
    if streak:
        s=m&(u>-.70)&(u<-.38)&(v>.10)&(v<h-.06)&(np.abs((u+.54)-(v-.30)*.35)<.07)
        img[...,:3]=np.where(s[...,None],np.array(ramp[-1],np.uint8),img[...,:3])
    return m,u,v,g
def px(img,x,y,c,k=1,m=None):
    for dy in range(k):
        for dx in range(k):
            X,Y=int(x)+dx,int(y)+dy
            if 0<=X<img.shape[1] and 0<=Y<img.shape[0] and (m is None or m[Y,X]):
                img[Y,X,:3]=c; img[Y,X,3]=255
def seam_h(img,m,u,v,vv,ramp,k):
    """a plate edge going round the body: dark groove with a lit lip under it"""
    H,W=m.shape
    for x in range(W):
        col=np.where(m[:,x])[0]
        if not len(col): continue
        ys=[y for y in col if abs(v[y,x]-vv-0.05*u[y,x]**2)<0.5/(H)*k*1.2]
        if not ys: continue
        y=min(ys,key=lambda y:abs(v[y,x]-vv-0.05*u[y,x]**2))
        for j in range(k): px(img,x,y+j,ramp[0],1,m)
        for j in range(k): px(img,x,y+k+j,ramp[-2],1,m)
def seam_v(img,m,u,v,uu,v0,v1,ramp,k):
    H,W=m.shape
    for y in range(H):
        xs=np.where(m[y])[0]
        if not len(xs): continue
        if not (v0<=v[y,xs[0]]<=v1): continue
        x=min(xs,key=lambda x:abs(u[y,x]-uu))
        if abs(u[y,x]-uu)>0.12: continue
        for j in range(k): px(img,x+j,y,ramp[0],1,m)
        for j in range(k): px(img,x+k+j,y,ramp[-3],1,m)
def at(m,u,v,uu,vv):
    d=(u-uu)**2+((v-vv)*2)**2; d=np.where(m,d,9); y,x=np.unravel_index(np.argmin(d),d.shape); return x,y
def screw(img,m,x,y,k,ramp,cross=True):
    """a screw head: round, lit top-left, slot or cross"""
    if k==1:                                       # small slimes: a plain 2x2 rivet, lit corner and shadow
        for dx,dy,c in((0,0,ramp[-1]),(1,0,ramp[4]),(0,1,ramp[3]),(1,1,ramp[0])): px(img,x+dx,y+dy,c,1,m)
        return
    r=2*k
    for dy in range(-r,r+1):
        for dx in range(-r,r+1):
            d=dx*dx+dy*dy
            if d<=r*r+r:
                c=ramp[-1] if dx+dy<-k else ramp[4] if dx+dy<k else ramp[2]
                if d>(r-1)*(r-1)+r: c=ramp[0]
                px(img,x+dx,y+dy,c,1,m)
    for j in range(-k,k+1):
        px(img,x+j,y,ramp[0],1,m)
        if cross: px(img,x,y+j,ramp[0],1,m)
def rust_streak(img,m,x,y,ln,k,rng,heavy=False):
    """rust running down from a screw or seam, wider at the top, broken drips at the end"""
    w=k*(2 if heavy else 1)
    for j in range(ln):
        c=RUST[2] if j<ln*.3 else RUST[1] if j<ln*.75 else RUST[0]
        ww=max(1,int(round(w*(1.4 if j<ln*.25 else 1))))
        off=int(round(math.sin(j*.35+x)*0.6))
        for i in range(ww): px(img,x+i+off-ww//2+k//2,y+j,c,1,m)
        if j<ln*.25: px(img,x-ww//2-1+off+k//2,y+j,RUST[3],1,m)
    if heavy: px(img,x,y+ln+k,RUST[0],k,m)
def rust_patch(img,m,x,y,r,k,rng):
    for _ in range(int(r*r*0.7)):
        a=rng.random()*6.283; d=rng.random()**.6*r
        X=int(x+math.cos(a)*d); Y=int(y+math.sin(a)*d*.7)
        c=RUST[rng.choice([0,0,1,1,2])]
        px(img,X//k*k,Y//k*k,c,k,m)
u_glob=None
def rust_band(img,m,v,v0,rng,k=2):
    """rust creeping up from the ground, ragged at its top edge"""
    H,W=m.shape
    for x in range(0,W,k):
        for y in range(0,H,k):
            if not m[y,x]: continue
            uq=int((u_glob[y,x]+1)*22); top=v0+hsh(uq,7)*0.11-0.05+0.04*math.sin(uq*.9)
            if v[y,x]>top:
                vq=int(v[y,x]*60); d=v[y,x]-top; c=RUST[1] if d<.025 else RUST[0] if hsh(uq,vq,1)<.55 else RUST[1]
                if hsh(uq,vq,2)<.12: c=RUST[2]
                px(img,x,y,c,k,m)
def vent(img,m,x,y,n,k,ramp):
    for i in range(n):
        for j in range(4*k): px(img,x+j,y+i*2*k,ramp[0],k,m); px(img,x+j,y+i*2*k+k,ramp[-2],1,m)
def pipe(img,x,y,ln,r,ang,k,hot=False,smoke=0,rng=None,dim=1.0):
    """an exhaust: a chrome tube going back and up, a dark mouth, heat at the lip"""
    ca,sa=math.cos(ang),math.sin(ang)
    H,W=img.shape[:2]
    for s in range(ln):
        cx,cy=x+ca*s,y+sa*s
        for t in range(-r,r+1):
            X=int(round(cx-sa*t)); Y=int(round(cy+ca*t))
            if not(0<=X<W and 0<=Y<H): continue
            q=(t+r)/(2*r)
            c=CHROME[6] if q<.22 else CHROME[5] if q<.4 else CHROME[4] if q<.6 else CHROME[2] if q<.85 else CHROME[1]
            if abs(t)==r: c=OUTL
            if s%(6*k)<k and s>2*k: c=CHROME[1] if abs(t)<r else OUTL       # a band round the tube
            if s>ln*.55 and c!=OUTL: c=tuple(int(a_*(1-.45*(s-ln*.55)/(ln*.45))+b_*.45*(s-ln*.55)/(ln*.45)) for a_,b_ in zip(c,(40,30,26)))   # burnt toward the tip
            c=tuple(int(a_*dim) for a_ in c)
            img[Y,X,:3]=c; img[Y,X,3]=255
    # the mouth: an ellipse at the end, dark inside, lit rim
    ex,ey=x+ca*ln,y+sa*ln
    for t in range(-r-k,r+k+1):
        for d in range(-k-1,k+2):
            X=int(round(ex-sa*t+ca*d)); Y=int(round(ey+ca*t+sa*d))
            if not(0<=X<W and 0<=Y<H): continue
            e=(t/(r+k))**2+(d/(k+1.5))**2
            if e>1: continue
            c=OUTL if e>.75 else CHROME[4] if e>.5 else ((255,150,60) if hot and e<.25 else (60,24,16) if hot else (14,14,18))
            if dim<1 and c not in((255,150,60),): c=tuple(int(a_*dim) for a_ in c)
            img[Y,X,:3]=c; img[Y,X,3]=255
    if smoke and moving(): smoke+=2
    if smoke and rng:
        for p in range(smoke):
            q=p+PH(); dd=(q+1)*r*1.4; X=ex+ca*dd+rng.uniform(-2,2)*k; Y=ey+sa*dd-q*k*1.5
            rr=int(r*(.5+q*.28)*(1.25 if moving() else 0.85))
            for a in range(-rr,rr+1):
                for b in range(-rr,rr+1):
                    if a*a+b*b<=rr*rr:
                        XX,YY=int(X+a),int(Y+b)
                        if 0<=XX<W and 0<=YY<H and img[YY,XX,3]==0:
                            sh=(58,58,64) if a+b>rr*.3 else (96,96,104)
                            img[YY,XX,:3]=sh; img[YY,XX,3]=max(0,int(200-q*30-(60 if q>smoke-0.5 else 0)*(q-smoke+0.5)*2))
def outline_new(img,before):
    """dark outline round anything added outside the body"""
    a=img[...,3]>0; new=a&~before
    d=np.zeros_like(a); d[1:]|=new[:-1]; d[:-1]|=new[1:]; d[:,1:]|=new[:,:-1]; d[:,:-1]|=new[:,1:]
    o=d&~a; img[o,:3]=OUTL; img[o,3]=255

def base(size,rar,body,eyes,mouth,stage_id,pad=0,geom=None,padtop=None,shapes=None):
    lk=L.LOOKS[body]; ov={k:v for k,v in lk[4].items() if k!="EYES"}
    L.setlook({'glass':0,'debris':False,'eyes':eyes,'mouth':mouth,'swirl':None,**lk[3]},ov)
    if size=="tiny":
        M.GEOM["tiny"]=dict(M.GEOM["tiny"]); M.FACE["tiny"]=dict(M.FACE["tiny"])
        M.GEOM["tiny"]["a"]=min(11.0,M.GEOM["tiny"]["a"]*1.25); M.GEOM["tiny"]["h"]*=1.3; M.FACE["tiny"]["mt"]=.70
    if geom:
        M.GEOM[size]=dict(M.GEOM[size]); M.GEOM[size].update(geom)
    if shapes: M.SHAPES[size]=shapes
    img=M.render("metal",size,rar,FR["anim"],FR["f"],[])
    if pad:
        pt=pad//2 if padtop is None else padtop
        H,W=img.shape[:2]; o=np.zeros((H+pt,W+2*pad,4),np.uint8); o[pt:,pad:pad+W]=img; img=o
    return img

def stage(i):
    rng=random.Random("metal%d"%i)
    if i==0:   # Seedling I: a drop of liquid chrome, nothing else
        img=base("tiny","common",1,"solid","none",i); K=2
        paint(img,CHROME,"chrome",.52)
        return img,"Seedling I","Chrome Drop","all metal, mirror shine"
    if i==1:   # Seedling II: the first plate line and two screws
        img=base("tiny","uncommon",0,"solid","flat",i); K=2
        m,u,v,g=paint(img,CHROME,"chrome",.50)
        seam_h(img,m,u,v,.62,CHROME,1)
        for uu in(-.55,.55):
            x,y=at(m,u,v,uu,.74); screw(img,m,x,y,1,CHROME,False)
        return img,"Seedling II","Plated Drop","first seam, two screws"
    # stages 3-6: low, sleek, dark and gritty. A visor for a face, stacks with their twin peeking from behind
    SLEEK_S=[(0,.40,1,.44,3.0),(0,.74,.70,.30,2.4)]
    SLEEK_G=[(0,.30,1,.32,3.4),(0,.62,.82,.40,2.6),(0,.86,.46,.18,2.2)]
    if i==2:   # Knight
        img=base("standard","common",4,"narrow","none",i,pad=16,padtop=20,shapes=SLEEK_S,geom=dict(a=12.0,h=16.0)); K=2
        before=img[...,3]>0
        m,u,v,g=paint(img,DARK,"plate",.50)
        visor(img,m,u,v,K,DARK)
        seam_h(img,m,u,v,.62,DARK,1); seam_v(img,m,u,v,.15,.64,1.0,DARK,1)
        for uu,vv in((-.7,.70),(-.1,.70),(.4,.70),(.75,.70)): x,y=at(m,u,v,uu,vv); screw(img,m,x,y,1,DARK)
        grit(img,m,u,v,K,rng,.10)
        stacks(img,m,u,v,before,[(-.74,.40)],244,16,4,K,False,1,rng,twin=False)
        return img,"Knight","Steel Slime","visor, one stack"
    ROUND_B=[(0,.47,1,.50,2.15)]                 # a ball, a touch wider than tall
    ROUND_K=[(0,.44,1,.46,2.5),(0,.62,.92,.40,2.1)]   # rounder still, heavier and broader at its middle, no step
    if i==3:   # Baron: a round steel ball in segments like an orange, light steel, one stack and its twin
        img=base("giant","common",0,"narrow","none",i,pad=40,padtop=56,shapes=ROUND_B,geom=dict(a=17.0,h=27.0)); K=4
        before=img[...,3]>0
        m,u,v,g=paint(img,STEEL,"round",.5)
        for uu in(-.62,-.22,.2,.6): seam_v(img,m,u,v,uu,.08,.98,STEEL,2)        # curved seams running top to bottom
        for uu,vv in((-.62,.62),(-.22,.70),(.2,.70),(.6,.62),(-.62,.86),(.6,.86)):
            x,y=at(m,u,v,uu+.06,vv); screw(img,m,x,y,2,STEEL)
        x,y=at(m,u,v,.66,.62); rust_streak(img,m,x,y+5,12,2,rng)
        grit(img,m,u,v,K,rng,.07)
        visor(img,m,u,v,K,STEEL)
        stacks(img,m,u,v,before,[(-.84,.34)],240,38,8,K,False,2,rng)
        return img,"Baron","Iron Hauler","round, segmented steel, 1 stack + twin"
    if i==4:   # King: rounder and broader, dark gunmetal, a riveted ring round its face, a glowing engine vent, heavy rust
        img=base("giant","rare",1,"narrow","none",i,pad=46,padtop=80,shapes=ROUND_K,geom=dict(a=21.0,h=29.0)); K=4
        before=img[...,3]>0
        m,u,v,g=paint(img,DARK,"round",.5)
        # a diagonal armour plate across its middle, bolted down
        H,W=m.shape
        sel=m&((v-0.62-0.35*u)>-0.10)&((v-0.62-0.35*u)<0.10)
        img[...,:3]=np.where(sel[...,None],(img[...,:3].astype(int)*0.78).astype(np.uint8),img[...,:3])
        edge=m&(np.abs(v-0.62-0.35*u+0.10)<0.012)
        img[...,:3]=np.where(edge[...,None],np.array(DARK[5],np.uint8),img[...,:3])
        edge=m&(np.abs(v-0.62-0.35*u-0.10)<0.012)
        img[...,:3]=np.where(edge[...,None],np.array(DARK[0],np.uint8),img[...,:3])
        for uu in(-.7,-.35,0,.35,.7):
            x,y=at(m,u,v,uu,0.62+0.35*uu); screw(img,m,x,y,2,DARK)
        # the engine vent low on its side: slots glowing orange
        x0,y0=at(m,u,v,.48,.84)
        for j in range(4):
            for xx in range(x0-14,x0+14):
                for yy in range(y0+j*7,y0+j*7+3):
                    if 0<=yy<H and 0<=xx<W and m[yy,xx]: img[yy,xx,:3]=(255,150,50) if yy==y0+j*7+1 else (140,50,14)
        for uu,vv,ln in((-.7,.37,22),(0,.62,26),(.7,.87,14),(-.35,.5,18)):
            x,y=at(m,u,v,uu,vv); rust_streak(img,m,x,y+5,ln,2,rng,heavy=uu==0)
        rust_band(img,m,v,.95,rng)
        grit(img,m,u,v,K,rng,.14)
        visor(img,m,u,v,K,DARK)
        bx,cx_=eye_boxes(img,m)
        for (ex0,ex1,ey0,ey1) in bx: pass
        cogs(img,m,u,v,before,[(-.80,.46,34)],rng)
        return img,"King","Rust Engine","round, armour plate, two cogs on its back"
    if i==5:   # Emperor: quad exhausts as two pairs, each a front stack with its twin behind
        # Dec 3 (Isaac): rounder, one even body, with only a small lip left at its foot (no "tire belly")
        ROUND_E=[(0,.46,.97,.50,2.35),(0,.10,1,.12,2.8)]
        img=base("giant","rare",4,"narrow","none",i,pad=70,padtop=78,shapes=ROUND_E,geom=dict(W=56,H=56,a=24.5,h=33.0)); K=4
        before=img[...,3]>0
        m,u,v,g=paint(img,DARK,"round",.5)
        rows=[.50,.68,.84,.98]
        for vv in rows[:3]: seam_h(img,m,u,v,vv,DARK,2)
        cols={0:[-.3,.35],1:[-.5,.1],2:[0]}
        for r_,cs in cols.items():
            for uu in cs: seam_v(img,m,u,v,uu,rows[r_]+.01,rows[r_+1],DARK,2)
        for r_,cs in cols.items():
            edges=[-1.1]+cs+[1.1]
            for j,(a_,b_) in enumerate(zip(edges,edges[1:])):
                if (r_+j)%2: continue
                sel=m&(u>a_+.04)&(u<b_-.02)&(v>rows[r_]+.03)&(v<rows[r_+1]-.01)
                img[...,:3]=np.where(sel[...,None],(img[...,:3].astype(int)*0.80).astype(np.uint8),img[...,:3])
        scr=[]
        for r_,cs in cols.items():
            edges=[-.86]+cs+[.86]
            for a_,b_ in zip(edges,edges[1:]):
                for uu in(a_+.08,b_-.08): scr.append((uu,rows[r_]+.05))
        for uu,vv in scr: x,y=at(m,u,v,uu,vv); screw(img,m,x,y,2,DARK)
        for uu,vv in scr:
            if rng.random()<.42:
                x,y=at(m,u,v,uu,vv); rust_streak(img,m,x,y+5,rng.randint(16,34),2,rng,heavy=rng.random()<.3)
        rust_band(img,m,v,.92,rng)
        grit(img,m,u,v,K,rng,.20); soot(img,m,u,v,-.84,.42,K); soot(img,m,u,v,-.56,.22,K)
        visor(img,m,u,v,K,DARK,wide=True)
        stacks(img,m,u,v,before,[(-.88,.46),(-.60,.24)],238,56,10,K,True,3,rng)
        return img,"Emperor","Quad Exhaust","visor, 2 + 2 hot stacks, rusted panels"

DARK=[(14,15,18),(26,28,33),(40,43,50),(56,60,69),(76,81,92),(104,110,122),(150,156,168)]
def moving(): return FR["anim"]=="walk"
def visor(img,m,u,v,K,ramp,wide=False):
    global EYE
    # Dec 3 (Isaac): resting, the eyes smoulder low; moving, they burn bright like stirred embers (a flicker in it)
    if moving(): EYE=((255,250,215),(255,150,40),(150,52,12)) if FR["f"]%4!=3 else ((255,232,170),(255,132,34),(130,44,10))
    else: EYE=((236,128,48),(170,62,20),(46,18,8))
    """a visor slit across the face in place of eyes: black glass, a lit rim, two hot slits glowing in it"""
    bx,cx=eye_boxes(img,m)
    x0=min(b[0] for b in bx); x1=max(b[1] for b in bx); y0=min(b[2] for b in bx); y1=max(b[3] for b in bx)
    w=x1-x0; x0-=int(w*(.30 if wide else .22)); x1+=int(w*(.30 if wide else .22))
    hh=max(3*K//2+2,(y1-y0)//2+K); yc=(y0+y1)//2; ya=yc-hh//2; yb=ya+hh
    for x in range(x0,x1):
        s=(x-x0)/max(x1-x0-1,1); dip=int(round(K*.8*(1-abs(2*s-1))))        # bends down a little in the middle
        for y in range(ya-K//2,yb+K//2+dip):
            if not m[y,x] and not (img[y,x,3]>0): continue
            if y<ya+dip-K//2+1 or y>=yb+dip: c=ramp[5] if y<ya+dip else ramp[0]     # lit brow edge above, dark lip below
            else: c=(8,8,10)
            img[y,x,:3]=c; img[y,x,3]=255
    # two slits, angled down toward the middle
    sw=max(3,int(w*.30)); sh=max(2,K//2+1)
    for k_,(ex0,ex1,_,_) in enumerate(bx):
        ecx=(ex0+ex1)//2; inner=1 if ecx<cx else -1
        for i in range(-sw//2,sw//2+1):
            y=yc+int(round(i*inner*.22))-sh//2+K//4
            for j in range(sh):
                X=ecx+i; c=EYE[0] if j==sh//2 and abs(i)<sw//2-1 else EYE[1]
                img[y+j,X,:3]=c
        for i in range(-sw//2-1,sw//2+2):                   # a faint glow on the glass round it
            for j in(-1,sh):
                y=yc+int(round(i*inner*.22))-sh//2+K//4+j; X=ecx+i
                if tuple(img[y,X,:3])==(8,8,10): img[y,X,:3]=EYE[2]
def grit(img,m,u,v,K,rng,amt):
    """grime: darker specks, scratches catching the light, more of it low down (placed by where they sit on the body)"""
    H,W=m.shape
    for y in range(0,H,2):
        for x in range(0,W,2):
            if not m[y,x]: continue
            p=amt*(0.5+0.9*v[y,x])
            if hsh(int((u[y,x]+1)*45),int(v[y,x]*45),3)<p:
                c=(img[y,x,:3].astype(int)*0.72).astype(np.uint8); img[y:y+2,x:x+2,:3]=np.where(m[y:y+2,x:x+2,None],c,img[y:y+2,x:x+2,:3])
    R=random.Random("scratch%d"%int(amt*1000))
    for _ in range(int(W*amt*0.5)):
        uu=R.uniform(-.9,.9); vv=R.uniform(.3,.95); ln=R.randint(3,4+K*2); d=R.choice((-1,1))
        x,y=at(m,u,v,uu,vv)
        for s in range(ln):
            X=x+s; Y=y+(s*d)//3
            if 0<=X<W and 0<=Y<H and m[Y,X]: img[Y,X,:3]=np.minimum(img[Y,X,:3].astype(int)+38,255)
def soot(img,m,u,v,uu,vv,K):
    """black soot round where a stack leaves the body"""
    d=np.sqrt(((u-uu)/.32)**2+((v-vv)/.22)**2)
    for r,k in((1,.80),(.7,.65)):
        s=m&(d<r)
        img[...,:3]=np.where(s[...,None],(img[...,:3].astype(int)*k).astype(np.uint8),img[...,:3])
def stacks(img,m,u,v,before,spots,ang,ln,r,K,hot,smoke,rng,twin=True):
    """seen from the side: each stack has its twin right behind it, darker, peeking up over the top"""
    img2=img.copy()
    for (uu,vv) in spots:
        bx,by=at(m,u,v,uu,vv)
        if twin:     # the far one first, a little back and higher, in shadow
            pipe(img,bx-r//2,by+r-r//2,ln+K*3,r,math.radians(ang-3),K//2,hot,smoke-1,rng,dim=0.48)
        pipe(img,bx+r//3,by+r,ln,r,math.radians(ang),K//2,hot,smoke,rng,dim=0.78)
    img[before]=img2[before]; outline_new(img,before|m)

RUSTY=[(38,20,12),(62,34,18),(86,48,26),(108,62,32),(128,76,40),(146,90,50),(162,104,60)]   # brown, matte: no bright shine
def gear(img,cx,cy,R,teeth,rot,dim=1.0,rusty=0.0,rng=None,ramp0=None):
    """a big cog seen face on: toothed rim, a dished face, spokes and a hub, lit from the top left"""
    H,W=img.shape[:2]; ramp=[tuple(int(c*dim) for c in col) for col in (ramp0 or STEEL)]
    tooth=R*0.20; ri=R-tooth
    for y in range(int(cy-R-2),int(cy+R+3)):
        for x in range(int(cx-R-2),int(cx+R+3)):
            if not(0<=x<W and 0<=y<H): continue
            dx,dy=x-cx,y-cy; d=math.hypot(dx,dy); a=math.atan2(dy,dx)-rot
            ph=(a*teeth/(2*math.pi))%1.0
            edge=ri+(tooth if 0.18<ph<0.62 else 0)                 # square teeth round the rim
            if d>edge: continue
            lit=(-dx-dy)/(R*1.4)
            if d>edge-2.2: c=OUTL
            elif d>ri-R*0.16: c=ramp[4] if lit>0.25 else ramp[3] if lit>-0.2 else ramp[2]     # the rim
            elif d>R*0.30:                                          # the dished face, cut through with spokes
                sp=(math.degrees(a)%60)
                if sp<12: c=ramp[3] if lit>0 else ramp[2]
                elif d>ri-R*0.16-2.2: c=ramp[1]
                else: c=ramp[0] if lit<0.3 else ramp[1]
            elif d>R*0.14: c=ramp[5] if lit>0.1 else ramp[3]        # the hub
            else: c=OUTL
            rq=(int((dx*math.cos(rot)+dy*math.sin(rot))/2),int((-dx*math.sin(rot)+dy*math.cos(rot))/2))
            if rusty and rng and c not in(OUTL,) and hsh(rq[0],rq[1],5)<rusty*(0.5+0.5*(dy/R+1)/2): c=tuple(int(x_*dim) for x_ in (RUST[[0,0,1,1,2][int(hsh(rq[0],rq[1],6)*5)]] if hsh(rq[0],rq[1],7)<0.7 else (30,18,12)))
            img[y,x,:3]=c; img[y,x,3]=255
def cogs(img,m,u,v,before,spots,rng):
    """two rusty cogs low on its back, side by side like the stacks: the near one, and its twin peeking out behind"""
    img2=img.copy()
    (u1,v1,R1),=spots
    x1,y1=at(m,u,v,u1,v1); y1-=int(R1*0.12)
    turn=PH()*2*math.pi/9*(2 if moving() else 1)
    gear(img,x1-int(R1*0.30),y1-int(R1*0.26),R1,9,0.17-turn,dim=0.6,rusty=0.30,rng=rng,ramp0=RUSTY)     # its twin behind, peeking out
    gear(img,x1,y1,R1,9,turn,dim=1.0,rusty=0.30,rng=rng,ramp0=RUSTY)
    img[before]=img2[before]; outline_new(img,before|m)

def eye_boxes(img,m):
    from scipy import ndimage
    rgb=img[...,:3].astype(int); a=img[...,3]>0
    ink=a&(rgb.max(-1)<=16)
    from scipy import ndimage as nd
    ink&=nd.binary_erosion(a,iterations=3)                    # not the outline, which touches the outside
    lab,n=ndimage.label(ink); ys,xs=np.where(a); cx=(xs.min()+xs.max())/2
    box=[]
    for s in ndimage.find_objects(lab):
        h=s[0].stop-s[0].start; w=s[1].stop-s[1].start
        if h*w>=4 and h<img.shape[0]*.25: box.append((s[1].start,s[1].stop,s[0].start,s[0].stop))
    box.sort(key=lambda b:b[2]); box=box[:2]                   # the two highest dark marks are the eyes
    return sorted(box),cx
def brows(img,m,u,v,K,ramp,heavy=False):
    """an angry brow plate over each eye: high at the outside, pressed down toward the middle"""
    bx,cx=eye_boxes(img,m); th=K*(2 if heavy else 1)+K//2
    for x0,x1,y0,y1 in bx:
        w=x1-x0; inner=x1 if (x0+x1)/2<cx else x0; outer=x0 if inner==x1 else x1
        xo=outer+(-1 if outer==x0 else 1)*int(w*.5); xi=inner+(1 if inner==x1 else -1)*int(w*.35)
        yo=y0-int(K*2.2)-th; yi=y0+int(K*.6)-th//2
        n=abs(xi-xo)+1
        for s in range(n):
            x=xo+(s if xi>xo else -s); y=yo+(yi-yo)*s/max(n-1,1)
            for j in range(th): px(img,x,int(y)+j,ramp[0] if j<th-1 else ramp[1],1,m)
            px(img,x,int(y)-1,ramp[-2],1,m)                       # lit top edge
def grille(img,m,u,v,K,ramp):
    """a mouth of bars: a dark slot crossed by lit teeth"""
    bx,cx=eye_boxes(img,m)
    y=max(b[3] for b in bx)+K*3; w=int(abs(bx[1][0]-bx[0][1])+K*4); x0=int(cx-w/2)
    for yy in range(y,y+K*3):
        for xx in range(x0,x0+w):
            edge=yy in(y,y+K*3-1) or xx in(x0,x0+w-1)
            c=ramp[0] if edge else (ramp[5] if (xx-x0)%(K*2)<K//2+1 else (12,10,14))
            px(img,xx,yy,c,1,m)
def exhausts(img,m,u,v,before,spots,ang,ln,r,K,hot,smoke,rng):
    """stacks rising out of the back, side by side, drawn behind the body"""
    img2=img.copy()
    for k_,(uu,vv) in enumerate(spots):
        bx,by=at(m,u,v,uu,vv)
        pair=k_//2
        pipe(img,bx,by+r,ln+(k_%2)*K*2-pair*K*2,r,math.radians(ang+(k_%2)*3+pair*10),K//2,hot,smoke if k_%2==0 else smoke-1,rng)
    img[before]=img2[before]; outline_new(img,before|m)          # behind the whole body, face included

LINE=[("chromi","tiny"),("platel","tiny"),("steelo","standard"),("ironhaul","giant"),("rustking","giant"),("quadex","giant")]
GROW={"rustking":0.9,"quadex":1.0}     # the Emperor is wide and low: drawn a little larger than its stage's height, so it reads as the biggest
def build_game(game):
    import json
    from PIL import Image as _I
    def save_sheet(atlas,path):      # as build_game.py: a palette picture when that loses nothing
        flat=atlas.reshape(-1,4); flat=np.where(flat[:,3:4]==0,0,flat).astype(np.uint8)
        cols,inv=np.unique(flat,axis=0,return_inverse=True)
        if len(cols)<=256:
            q=_I.fromarray(inv.reshape(atlas.shape[:2]).astype(np.uint8),"P"); pal=np.zeros((256,3),np.uint8); pal[:len(cols)]=cols[:,:3]; q.putpalette(pal.tobytes())
            q.save(path,optimize=True,transparency=bytes(int(v) for v in cols[:,3])); return
        _I.fromarray(atlas,"RGBA").save(path,optimize=True)
    out=os.path.join(game,"assets","sprites","atlases-slimes"); os.makedirs(out,exist_ok=True); recs={}
    for i,(sid,size) in enumerate(LINE):
        fr=[]; bh=bw=None
        for anim,n in (("idle",16),("walk",M.WALK_N)):
            for f in range(n):
                FR.update(anim=anim,f=f,n=n); img=stage(i)[0]
                if bh is None: bh,bw=M.LAST_BOX
                fr.append(img)
        H,W=fr[0].shape[:2]; rows=3 if W>200 else 2; cols=(len(fr)+rows-1)//rows
        atlas=np.zeros((rows*(H+1)-1,cols*(W+1)-1,4),np.uint8)
        for k,im in enumerate(fr): atlas[(k//cols)*(H+1):(k//cols)*(H+1)+H,(k%cols)*(W+1):(k%cols)*(W+1)+W]=im
        for suf in ("",): save_sheet(atlas,os.path.join(out,sid+suf+".png"))   # one look: metal is never see-through
        recs[sid]={"image":"assets/sprites/atlases-slimes/"+sid+".png","w":W,"h":H,"idle":16,"walk":M.WALK_N,"fps":16,"wfps":M.WALK_FPS,"cols":cols,"rows":rows,"gap":1,
                   "bh":int(round((bh+1)/GROW.get(sid,1.0))),"bw":int(bw),"sv":1,"hd":M.HD[size],"custom":"metal_line.py","slime":{"element":"metal","size":size,"rarity":"common","body":"Metal"}}
        print(sid,W,H,"bh",bh,"bw",bw,flush=True)
    p_=os.path.join(game,"js","up-atlas-index.js"); lines=open(p_).read().split("\n")
    for j,ln in enumerate(lines):
        if ln.startswith("  global.UP_ATLAS_INDEX = "):
            idx=json.loads(ln[len("  global.UP_ATLAS_INDEX = "):].rstrip().rstrip(";")); idx.update(recs)
            lines[j]="  global.UP_ATLAS_INDEX = "+json.dumps(idx,separators=(",",":"))+";"
    open(p_,"w").write("\n".join(lines))

if __name__=="__main__" and len(sys.argv)>2 and sys.argv[1]=="--game":
    build_game(sys.argv[2]); sys.exit(0)
if __name__=="__main__":
    out=sys.argv[1]
    shots=[stage(i) for i in range(6)]
    f1=ImageFont.load_default(size=24); f2=ImageFont.load_default(size=16)
    CW,CH=600,600; CH2=760; Wc=3*CW+40; Hc=CH+CH2+40+340
    can=Image.new("RGB",(Wc,Hc),(30,34,46)); dr=ImageDraw.Draw(can)
    for i,(img,st,name,note) in enumerate(shots):
        ch=CH if i<3 else CH2
        cx=20+(i%3)*CW; cy=20+(i//3)*CH
        dr.rounded_rectangle((cx+6,cy+6,cx+CW-6,cy+ch-6),12,fill=(42,48,64))
        z=5 if i<3 else 2                                  # same zoom across each row, so the growth shows
        im=Image.fromarray(img,"RGBA").resize((img.shape[1]*z,img.shape[0]*z),Image.NEAREST)
        can.paste(im,(cx+(CW-im.size[0])//2,cy+ch-100-im.size[1]),im)
        dr.text((cx+22,cy+ch-86),"%d. %s"%(i+1,st),fill=(255,236,150),font=f1)
        dr.text((cx+22,cy+ch-54),name+"  ·  "+note,fill=(220,228,240),font=f2)
        dr.text((cx+CW-60,cy+16),"x%d"%z,fill=(120,130,150),font=f2)
    # how big they really are next to each other (2 sheet pixels per screen pixel, like the game's close zoom)
    y0=CH+CH2+40; dr.rectangle((0,y0,Wc,Hc),fill=(52,96,58)); dr.text((24,y0+12),"Side by side at game size",fill=(255,255,255),font=f1)
    x=40; base_y=Hc-30
    for img,st,_,_ in shots:
        im=Image.fromarray(img,"RGBA")
        can.paste(im,(x,base_y-im.size[1]),im); x+=im.size[0]+26
    can.save(out)
