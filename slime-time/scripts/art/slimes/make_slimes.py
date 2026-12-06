#!/usr/bin/env python3
"""Slime sprite generator (original art, drawn pixel by pixel from the Slime Art Bible).
Usage: make_slimes.py <out_dir>
Writes <out_dir>/atlases-slimes/<id>.png + .json (same single-row layout as atlases-up-all:
16 idle frames then 26 walk frames (WALK_N), 1px gap), slimes-manifest.json and preview images."""
import sys, os, json, math, random
import numpy as np
from PIL import Image, ImageDraw

ELEMENTS = ["fire","water","earth","wind","lightning","poison","ice","light","dark"]
SIZES = ["tiny","standard","giant"]
RARITIES = ["common","uncommon","rare","legendary"]
STEMS = {
 "fire":["Emb","Flum","Blaz","Molb"], "water":["Plub","Blup","Mell","Marb"],
 "earth":["Mub","Lomb","Bolb","Grumb"], "wind":["Whim","Puf","Lull","Phem"],
 "lightning":["Zim","Bizz","Volm","Zumb"], "poison":["Blek","Murk","Tolb","Sklum"],
 "ice":["Brim","Nimb","Shill","Glem"], "light":["Lum","Glom","Bel","Halm"],
 "dark":["Mork","Tumb","Nok","Krel"],
}
SUFFIX = {"tiny":"i","standard":"","giant":"oom"}
def hx(s): s=s.lstrip("#"); return tuple(int(s[i:i+2],16) for i in (0,2,4))
#            outline   shadow    base      light     gloss     accent    accent2   core
PAL = {
 "fire":     ["5a1408","c2330f","f0621c","ff9a3c","ffe9a8","ffd23a","fff3b0","fff27a"],
 "water":    ["10245e","2356b8","3f8cf0","7cc0ff","eaf6ff","b8e2ff","ffffff","9ff5ff"],
 "earth":    ["2b1f0e","5b4a22","84793a","a9a455","dfe0a8","4a3116","2f1e0c","ffcf5a"],
 "wind":     ["5e6420","c2c85a","eef08e","f9fbc4","ffffff","a3aa3c","ffffff","ffffff"],
 "lightning":["2a0a5e","6a22c8","9b45ff","c98bff","f6e8ff","fff46a","ffffff","fff46a"],
 "poison":   ["1e3a0a","5d8a14","93c021","c4e04a","f2fbb0","4d7010","e9fa9a","e45af0"],
 "ice":      ["2a4a78","7fb4e6","b4dcf8","dcf1ff","ffffff","ffffff","8fd0ff","c8fbff"],
 "light":    ["8a6412","e6c45a","fff1b8","fffbe6","ffffff","ffc83a","ffffff","ffe27a"],
 "dark":     ["0a0612","1c1030","2e1c4a","4a2f72","8a6ac0","e66bff","7a2a8a","ff5ae0"],
 "magma":    ["120402","2e0c06","441208","6a1c0c","ff8a2a","ff5a10","ffb030","ffe070"],   # Dec 2: fire's heavy branch, dark crust with glowing seams
 "clear":    ["56647c","9fb2c8","cfdcea","eef4fa","ffffff","c2d0e2","ffffff","ffffff"],   # the Clear Slime (data.js CLEAR): no element, plain glass
}
GEOM = {  # canvas, half-width a, height h
 "tiny":     dict(W=32,H=32,a=8.0, h=9.0),
 "standard": dict(W=32,H=32,a=11.0,h=19.0),
 "giant":    dict(W=48,H=48,a=21.0,h=31.0),
}
SHAPES = {  # superellipses in body units: (cx, tc, rx, ry, power)
 "tiny":[(0,.42,1,.58,2.3)],
 "standard":[(0,.36,1,.46,2.5),(0,.68,.62,.32,2.0)],
 "giant":[(0,.22,1,.34,2.8),(0,.5,.8,.42,2.2),(0,.76,.5,.24,2.0),(-.93,.05,.13,.1,2),(.93,.05,.13,.1,2)],
}
def shape(nx,t,size):
    m=np.zeros(nx.shape,bool)
    for (cx,tc,rx,ry,p) in SHAPES[size]:
        m|=(np.abs((nx-cx)/rx)**p+np.abs((t-tc)/ry)**p)<=1
    return m&(t>=0)

# ---- eyes / mouths as tiny pixel maps. D ink, W white, A accent pupil, S slit (always ink), G grey
EYES = {   # no white marks: a slime's eyes are plain dark shapes
 ("standard","common"):["DD","DD","DD"], ("standard","uncommon"):["DD","DD","DD"],
 ("standard","rare"):["DDD","DDD","DDD","DDG"],
 ("giant","common"):["DDD","DDD","DDD","DDD"], ("giant","uncommon"):["DDD","DDD","DDD","DDD"],
 ("giant","rare"):["DDDD","DDDD","DDDD","DDDG","DDGG"],
}
LEG = {
 ("standard","star"):[".D.","DAD",".D."], ("standard","slit"):["DAD","DAD","DAD","DAD"],
 ("giant","star"):[".DDD.","DDADD","DAAAD","DDADD",".DDD."], ("giant","slit"):[".DDD.","DDADD","DDADD","DDADD","DDADD",".DDD."],
}
MOUTH = {   # never a smile
 ("tiny","rare"):["DDD"], ("tiny","legendary"):["DDD"],
 ("standard","rare"):["DDDD"], ("standard","legendary"):["DDDDD","W...W"],
 ("giant","rare"):["DDDDDD"], ("giant","legendary"):["DDDDDDDD",".W....W."],
}
# Faces (Dec 1, Isaac: no smiles, no human-looking eyes with white marks). A face belongs to a family line
# (species.json "line": the Sprout a creature grows from), so it keeps its eyes and mouth from start to finish. Every creature is dealt one
# kind of eyes and one kind of mouth (species.json "eyes" / "mouth"); OPT carries them into render().
# Eyes come in a small cut (common, uncommon) and a big cut (rare, legendary).
EYE_KINDS = {
 "solid":   {"standard":(["DD","DD","DD"],["DDD","DDD","DDD","DDD"]), "giant":(["DDD","DDD","DDD","DDD"],["DDDD","DDDD","DDDD","DDDD","DDDD"])},
 "narrow":  {"standard":(["D","D","D"],["DD","DD","DD","DD"]),         "giant":(["DD","DD","DD","DD"],["DD","DD","DD","DD","DD"])},
 "slanted": {"standard":(["D.","DD","DD"],["D..","DD.","DDD","DDD"]),  "giant":(["D..","DD.","DDD","DDD"],["DD..","DDD.","DDDD","DDDD",".DDD"])},
 "star":    {"giant":(["...D...","...D...","DDDDDDD",".DDDDD.","..DDD..",".DD.DD.","DD...DD"],["...D...","...D...","DDDDDDD",".DDDDD.","..DDD..",".DD.DD.","DD...DD"])},      # big slimes only: black stars
 "glow":    {"standard":(["DDD","DAD","DDD"],["DDD","DAD","DDD"]),     "giant":(["DDD","DAD","DDD"],["DDDD","DAAD","DAAD","DDDD"])},
}
MOUTH_KINDS = {
 "none":   {"tiny":[], "standard":[], "giant":[]},
 "flat":   {"tiny":["DDD"], "standard":["DDDD"], "giant":["DDDDDD"]},
 "dot":    {"tiny":["D"], "standard":["DD"], "giant":["DD","DD"]},
 "jagged": {"tiny":["D.D",".D."][:1], "standard":["D.D.D",".D.D."], "giant":["D.D.D.D.",".D.D.D.D"]},
 "fangs":  {"tiny":["DDD"], "standard":["DDDDD","W...W"], "giant":["DDDDDDDD",".W....W."]},
}
EYE_ODDS = [("solid",30),("narrow",20),("slanted",18),("glow",17),("star",15)]      # star: on the big slimes of the line; its smaller ones have solid eyes
MOUTH_ODDS = [("none",25),("flat",25),("dot",20),("jagged",15),("fangs",15)]
def deal_face(rng):
    """one kind of eyes and one kind of mouth, by the odds above"""
    def pick(odds):
        r=rng.uniform(0,sum(w for _,w in odds))
        for k,w in odds:
            r-=w
            if r<=0: return k
        return odds[-1][0]
    return pick(EYE_ODDS), pick(MOUTH_ODDS)
def eyes_for(kind,size,rar):
    e=EYE_KINDS.get(kind,{}).get(size)
    return e[1 if rar in("rare","legendary") else 0] if e else None
FACE = { # eye-top t, half gap px, mouth t
 "standard":dict(et=.76,gap=2,mt=.50), "giant":dict(et=.78,gap=4,mt=.52), "tiny":dict(et=0,gap=0,mt=.5)}

# Walking (Dec 2, Isaac: "add a bunch of frames... maybe double it"): 26 frames, twice what there was, played twice
# as fast, so one hop takes as long as before and is twice as smooth. HOP_T: where in the cycle the crouch ends, the
# slime leaves the ground, lands, and is at its flattest (sprites.js HOP carries the body through the same beats).
WALK_N=26; WALK_FPS=36; HOP_T=(0.13,0.22,0.72,0.80)
def geom_for(size, anim, f):
    g=dict(GEOM[size]); a,h=g["a"],g["h"]; lift=0.0; ar=al=a; dx=0
    lean=0.0; tap=0.0; fde=0.0; fdx=0        # lean: top carried sideways (per unit of height); tap: + narrow top, - narrow foot; fde, fdx: where the face sits
    if anim=="idle":
        s=0.055*math.sin(2*math.pi*f/16)
        ar=al=a*(1+s*0.6); h=h*(1-s)
    elif size=="giant":      # too heavy to jump: it gathers itself, heaves its top forward and lets the rest roll after
        p=f/float(WALK_N); w=2*math.pi*p
        ar=a*(1+0.10*math.sin(w)); al=a*(1+0.10*math.sin(w-2.4))
        h=h*(1-0.13*math.sin(w-1.0)); dx=round(1.5*math.sin(w-0.6))
        lean=0.10*math.sin(w-0.2); tap=0.14*math.sin(w-1.6)
        fde=0.022*math.sin(w-2.0); fdx=1 if math.sin(w-0.2)>0.35 else 0
        ar=min(ar,22.5); al=min(al,22.5)
    else:                    # a real hop (Dec 2): crouch, spring off leaning forward, hang, drop, flatten, wobble
        p=f/float(WALK_N); H=7.0 if size=="tiny" else 6.0
        H=max(3.0,min(H,g["H"]-2-h*1.16-(10.5 if size=="tiny" else 1.5)))
        A0,A1,A2,A3=HOP_T                       # crouch ends, in the air, lands, flat ends
        if p<A0:                                # gather: sink and spread, tipping back a touch
            u=p/A0; e=u*u*(3-2*u); s=0.26*e; lean=-0.06*e; tap=-0.10*e
        elif p<A1:                              # spring: shoot up tall and thin, top thrown forward
            u=(p-A0)/(A1-A0); e=u*u*(3-2*u); s=0.26-0.50*e; lean=-0.06+0.22*e; tap=-0.10+0.30*e
        elif p<A2:                              # in the air
            u=(p-A1)/(A2-A1); lift=H*math.sin(math.pi*u)
            s=-0.24*abs(math.cos(math.pi*u))**1.3+0.05*math.sin(math.pi*u)      # long going up and coming down, round at the top
            lean=0.16*math.cos(math.pi*u)*(1.0 if u<.5 else 0.45)               # forward on the way up, nearly upright coming down
            tap=0.20*math.cos(math.pi*u)                                        # tail drawn in under it going up, belly first coming down
            fde=0.05*math.cos(math.pi*u)*-1                                     # its face is left a little behind the body
        elif p<A3:                              # hits the ground and flattens
            u=(p-A2)/(A3-A2); e=math.sin(math.pi*0.5*u); s=-0.24+0.56*e; tap=-0.20+0.06*e; fde=0.05-0.11*e
        else:                                   # and wobbles back to itself
            u=(p-A3)/(1-A3); dmp=(1-u)**1.5; s=0.32*dmp*math.cos(2*math.pi*1.25*u); tap=-0.14*dmp*math.cos(2*math.pi*1.25*u)
            lean=0.05*dmp*math.sin(2*math.pi*1.25*u); fde=-0.06*dmp*math.cos(2*math.pi*1.25*u)
        fdx=1 if (A1+0.06<=p<A2-0.10 and size!="tiny") else 0
        ar=al=a*(1+s*(0.75 if s>0 else 0.5)); h=h*(1-s)
    lim=g["W"]/2-1.0-abs(dx)-abs(lean)*h*0.55; ar=min(ar,lim); al=min(al,lim)
    g.update(ar=ar,al=al,hh=h,lift=lift,dx=dx,lean=lean,tap=tap,fde=fde,fdx=fdx); return g

def stamp(img, mask, x, y, rows, cmap, need_mask=True):
    for j,row in enumerate(rows):
        for i,ch in enumerate(row):
            if ch=="." or ch not in cmap: continue
            xx,yy=x+i,y+j
            if 0<=xx<img.shape[1] and 0<=yy<img.shape[0] and (mask[yy,xx] or not need_mask):
                img[yy,xx,:3]=cmap[ch]; img[yy,xx,3]=255

def make_decor(el, size, rar, rng):
    """interior decorations anchored in body units -> list of dict(nx,t,kind,k)"""
    if el=="magma": el="fire"                      # magma carries fire's embers inside its crust
    if el=="clear": return []                      # the Clear Slime carries nothing inside it
    area={"tiny":1,"standard":3,"giant":8}[size]
    def pts(n, tmin=.08, tmax=.9, xr=.85):
        out=[]; tries=0
        while len(out)<n and tries<4000:
            tries+=1
            nx=rng.uniform(-xr,xr); t=rng.uniform(tmin,tmax)
            if not shape(np.array([nx/.8]),np.array([(t-.3)/.8+.3]),size)[0]: continue
            if size!="tiny" and abs(nx)<.62 and .40<t<.84: continue
            if size=="tiny" and abs(nx)<.4 and .25<t<.65 and rar in("rare","legendary"): continue
            if rar=="legendary" and abs(nx)<.42 and t<.52: continue
            if any(abs(nx-o[0])<.16 and abs(t-o[1])<.12 for o in out): continue
            out.append((nx,t))
        return out
    n={"fire":2+2*area,"water":1+area,"earth":2+2*area,"wind":max(1,(area+1)//2),"lightning":max(1,(area+1)//2),
       "poison":1+area//2,"ice":1+area,"light":1+area//2,"dark":area}[el]
    if rar in("rare","legendary"): n=max(1,int(n*.6))
    d=[]
    if OPT.get("debris"):
        kinds=DEBRIS_FOR[el]
        if size=="tiny": kinds=[k_ for k_ in kinds if k_ in SMALL] or ["pebble"]
        cnt={"tiny":1,"standard":rng.choice([1,2]),"giant":rng.choice([2,3,4])}[size]
        for k,(nx,t) in enumerate(pts(cnt, tmin=.16, tmax=.40 if size!="tiny" else .5, xr=.58)):
            d.append(dict(nx=nx,t=t,kind="debris",k=k,what=kinds[(k+rng.randint(0,5))%len(kinds)],flip=rng.random()<.5))
        n=max(1,n-cnt)
    if rar=="uncommon" and el!="wind":
        for k,(nx,t) in enumerate(pts(1 if size!="giant" else 2, tmin=.12, tmax=.5)): d.append(dict(nx=nx,t=t,kind="swirl",k=k))
    for k,(nx,t) in enumerate(pts(n, tmax=.6 if el=="poison" else .9)):
        item=dict(nx=nx,t=t,kind=el,k=k)
        if el=="lightning":
            path=[(0,0)]; x=y=0; dirx=rng.choice([-1,1])
            for _ in range(rng.randint(4,5+area)):
                if rng.random()<.5: x+=dirx
                else: dirx=-dirx if rng.random()<.35 else dirx
                y+=1; path.append((x,y))
                if rng.random()<.5: x+=dirx; path.append((x,y))
            item["path"]=path
        d.append(item)
    if rar=="legendary":
        for k,(nx,t) in enumerate(pts(1 if size=="tiny" else (2 if size=="standard" else 4), tmax=.45)):
            d.append(dict(nx=nx,t=t,kind="shard",k=k))
    if rar=="legendary" and LEGSTYLE[el]=="multi" and not OPT.get("eyes"):
        for k,(nx,t) in enumerate(pts(2 if size=="tiny" else (3 if size=="standard" else 6))):
            d.append(dict(nx=nx,t=t,kind="xeye",k=k))
    return d

OPT={}
LAST_BOX=(32,32)
# Swirled slimes (Dec 1, Isaac: "like rainbow sherbet", and it must move). OPT["swirl"] names one of
# these: the body is filled with soft marbled bands of the listed colours instead of one colour, and
# the bands sway as the frames go round (they come back to where they started, so the loop is clean).
SWIRLS = {
 "sherbet": dict(cols=["ff9d4a","ff6f9c","c4e65a","fff0c2"], out="7a2f4a", bands=2.6),          # orange, raspberry, lime, cream
 "rainbow": dict(cols=["ff6b6b","ffa94d","ffe066","8ce99a","74c0fc","b197fc"], out="4a3470", bands=3.4),
 "berry":   dict(cols=["7c5cff","ff6fb5","5ad1e6","f3e8ff"], out="3a2a78", bands=2.6),
 "citrus":  dict(cols=["ffd43b","ff922b","a9e34b","fff9db"], out="8a4a12", bands=2.6),
}
def swirl_tones(c):
    """shadow, body and light of one swirl colour"""
    r,g,b=hx(c); sh=(int(r*.74),int(g*.66),int(b*.78)); li=tuple(int(v+(255-v)*.42) for v in (r,g,b))
    return [sh,(r,g,b),li]
def swirl_index(nx,t,ph,n,bands):
    """which colour each pixel of the body is: a marbled field in body units, swaying with ph (0..1 round the loop)"""
    tau=2*np.pi
    u=nx*.9+.34*np.sin(tau*(t*1.15+ph))+.16*np.sin(tau*(nx*.8-t*.6-2*ph))
    w=t*1.25+.28*np.sin(tau*(nx*.7+ph+.3))+.12*np.cos(tau*(t*1.9-nx*.5+ph))
    v=u*.62+w*.8+.22*np.sin(tau*(u*.75-w*.55+ph))
    return np.floor(v*bands).astype(int)%n
# Fine detail: a size listed here is drawn with this many pixels per unit, so a slime the game shows
# big has pixels as fine on screen as a small one. The body, its shading and its outline are worked
# out at the full resolution; the small hand-placed details (face, specks, debris) are placed on the
# coarse grid as before and then enlarged with their corners rounded.
# Dec 1 (Isaac: "even more pixels and even more definition... shading"): every size is fine detail now, twice
# what it was (a giant is 4 sheet pixels per unit), and the body is lit as a ball of jelly (GEL, _gel below).
HD={"tiny":2,"standard":2,"giant":4}
# The jelly light. Instead of three flat bands, the body is lit as a rounded mass from the upper left and
# cut into eight tones of its colour (the deepest leaning to violet, the top nearly white):
#   cuts     where one tone gives way to the next (0 dark .. 1 light)
#   glow     light coming through the far side, low and to the right     rim: the lit band inside the dark edge
#   shine    the big soft window of light upper left, and its small partner
GEL=dict(on=True,cuts=[0.09,0.24,0.39,0.54,0.69,0.84],round=0.42,smooth=0.22,light=(-0.52,-0.68,0.52),ground=0.08,glow=0.20,rim=0.10,
         shine=dict(x=-0.20,y=0.27,rx=0.13,ry=0.085,turn=-0.5))
def _mix(a,b,k): return tuple(int(round(int(a[i])+(int(b[i])-int(a[i]))*k)) for i in range(3))
def gel_ramp(sh,ba,li,gl=None):
    """eight tones from a colour's shadow, body and light"""
    gl=gl or _mix(li,(255,255,255),.4)
    return [_mix(sh,(40,20,70),.38),tuple(sh),_mix(sh,ba,.5),tuple(ba),_mix(ba,li,.5),tuple(li),tuple(gl),_mix(gl,(255,255,255),.45)]
def gel_field(mask,boost=None):
    """how light each pixel of the body is, 0..7, plus what the outline and the shine need"""
    from scipy import ndimage as ndi
    Gc=GEL; H,W=mask.shape
    dist=ndi.distance_transform_edt(mask)
    ys,xs=np.nonzero(mask)
    if not len(ys): return None
    y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max(); bw=x1-x0+1; bh=y1-y0+1
    Rr=max(3.0,min(bw,bh)*Gc["round"])
    u=np.clip(dist/Rr,0,1); hgt=np.sqrt(1-(1-u)**2)*Rr
    hgt=ndi.gaussian_filter(hgt,max(1.2,Rr*Gc["smooth"]))
    gy,gx=np.gradient(hgt); nz=1.0/np.sqrt(gx*gx+gy*gy+1); nxn=-gx*nz; nyn=-gy*nz
    Lx,Ly,Lz=Gc["light"]
    I=np.clip(nxn*Lx+nyn*Ly+nz*Lz,0,1)
    Y,X=np.mgrid[0:H,0:W]
    yy=(Y-y0)/max(1.0,bh); xx=(X-(x0+x1)/2.0)/max(1.0,bw/2.0)
    I=I*(1-Gc["ground"])+Gc["ground"]*(1-yy)
    I=I+Gc["glow"]*np.exp(-(((xx-0.18)/0.55)**2+((yy-0.72)/0.22)**2))
    lvl=np.digitize(np.clip(I,0,1),Gc["cuts"])
    if boost is not None: lvl=np.where(boost,np.minimum(lvl+1,6),lvl)          # the rarer slimes' lighter heart
    rim=(dist>1.5)&(dist<=1.5+max(1.2,Rr*Gc["rim"]))&(xx>0.15)&(yy>0.35)&mask
    lvl=np.where(rim,np.clip(lvl+2,0,5),lvl)
    S=Gc["shine"]; cx=(x0+x1)/2.0+bw*S["x"]; cy=y0+bh*S["y"]; rx=max(1.0,bw*S["rx"]); ry=max(0.8,bh*S["ry"]); th=S["turn"]
    xr=(X-cx)*math.cos(th)-(Y-cy)*math.sin(th); yr=(X-cx)*math.sin(th)+(Y-cy)*math.cos(th)
    e=(xr/rx)**2+(yr/ry)**2; deep=(dist>2.5)&mask
    e2=((X-cx+rx*1.9)/(rx*0.36))**2+((Y-cy-ry*2.3)/(ry*0.42))**2
    shine=np.zeros((H,W),np.int8)
    shine[(e<1.9)&deep]=1; shine[(e<1.0)&deep]=2; shine[(e<0.32)&deep]=3; shine[(e2<1.0)&deep]=np.maximum(shine[(e2<1.0)&deep],2)
    lit=(nxn*Lx+nyn*Ly)>0.25
    return dict(lvl=np.clip(lvl,0,6),shine=shine,lit=lit)
def frame_size(size):
    k=HD.get(size,1); return GEOM[size]["W"]*k, GEOM[size]["H"]*k
def _epx2(a):
    """Enlarge a small RGBA picture 2x, rounding stair-steps (the EPX rule). Empty stays empty."""
    h,w=a.shape[:2]; v=(a[...,0].astype(np.int64)<<24)|(a[...,1].astype(np.int64)<<16)|(a[...,2].astype(np.int64)<<8)|a[...,3].astype(np.int64)
    v=np.where(a[...,3]==0,0,v)
    P=np.pad(v,1,mode="edge"); A=P[:-2,1:-1]; B=P[1:-1,2:]; C=P[1:-1,:-2]; D=P[2:,1:-1]
    o=np.zeros((h*2,w*2),np.int64)
    o[0::2,0::2]=np.where((C==A)&(C!=D)&(A!=B),A,v); o[0::2,1::2]=np.where((A==B)&(A!=C)&(B!=D),B,v)
    o[1::2,0::2]=np.where((D==C)&(D!=B)&(C!=A),C,v); o[1::2,1::2]=np.where((B==D)&(B!=A)&(D!=C),D,v)
    out=np.zeros((h*2,w*2,4),np.uint8)
    out[...,0]=(o>>24)&255; out[...,1]=(o>>16)&255; out[...,2]=(o>>8)&255; out[...,3]=o&255
    return out
def _grow(a,k):
    while k>1: a=_epx2(a); k//=2
    return a
def _coarse(m,k,every=True):
    h,w=m.shape; b=m.reshape(h//k,k,w//k,k)
    return b.all(axis=(1,3)) if every else b.any(axis=(1,3))
DEBRIS_COL={"K":(58,54,60),"k":(124,120,126),"w":(238,230,210),"o":(188,178,158),"b":(112,74,42),"g":(72,150,62),"G":(46,108,48),"y":(255,206,60),"Y":(255,250,210)}
DEBRIS={
 "pebble":[".kk","kkK","kK."], "charcoal":["KK.","KKk",".kK"], "shell":[".w.","wow","ooo"], "leaf":[".gg","gGg","gg.","b.."],
 "coin":[".y.","yYy",".y."], "bone":["w...w","wwwww","o...o"], "fishbone":["o.w.w.","wwwwww","o.w.w."], "twig":["...b","..b.","bbb.","b..."],
 "bolt":["kkk",".k.",".K.",".k."], "skull":["www","KwK","www","o.o"], "feather":["..w",".ww","wo.","b.."],
}
DEBRIS_FOR={"fire":["charcoal","pebble","charcoal"],"water":["shell","fishbone","pebble"],"earth":["pebble","twig","leaf"],"wind":["leaf","feather"],
 "lightning":["bolt","pebble"],"poison":["bone","skull"],"ice":["twig","leaf","pebble"],"light":["coin","feather","coin"],"dark":["bone","skull"]}
SMALL=("pebble","charcoal","shell","coin")
LEGSTYLE={e:["star","slit","multi"][i%3] for i,e in enumerate(ELEMENTS)}

def render(el,size,rar,anim,f,decor):
    g=geom_for(size,anim,f); K=HD.get(size,1); Wl,Hl=g["W"],g["H"]; W,H=Wl*K,Hl*K
    P=[hx(c) for c in PAL[el]]; OUT,SH,BA,LI,GL,AC,AC2,CORE=P
    INK=tuple(int(c*0.45) for c in OUT) if el!="dark" else AC
    if OPT.get('outline')=='black' and el!='dark': INK=(12,10,16)
    tones=[SH,BA,LI,GL]
    GEL_T=(SH,BA,LI,GL); gel_boost=None
    cl=Wl//2+g["dx"]; Gl=Hl-1               # the coarse grid the small details are placed on
    if K>1: g=dict(g); g.update(ar=g["ar"]*K,al=g["al"]*K,hh=g["hh"]*K,lift=g["lift"]*K,a=g["a"]*K)
    c=cl*K; G=H-1
    # Dec 5 (Isaac: the flat-bottomed slimes "stay flat no matter if they're airborne... move as if it were a liquid or a
    # gel"). OPT["sag"] (the Melty Ooze body): off the ground, the base pulls in and the bottom hangs down in a round
    # drop, by how high it is in its hop (the same beats sprites.js hopAt lifts it by); it spreads flat again on landing.
    AIR=0.0
    if OPT.get("sag") and anim=="walk":
        p_=f/float(WALK_N)
        if size=="giant": AIR=max(0.0,math.sin(2*math.pi*p_-2.2))*0.9
        elif HOP_T[1]<=p_<HOP_T[2]: AIR=math.sin(math.pi*(p_-HOP_T[1])/(HOP_T[2]-HOP_T[1]))
    # Dec 5, round 2 (Isaac: "even more... like a reverse water drop... the liquid would kind of stay to the ground, so it
    # would turn into an egg shape as it goes up, and then flatten back out as it goes down"): a deep round drop under it,
    # the base drawn in to meet it, and the top narrowed: bottom-heavy, like an egg
    SAG=0.40*AIR; PINCH=0.30*AIR; TOPN=0.30*AIR
    if SAG and size=="giant": g=dict(g); g["lift"]=g["lift"]+SAG*g["hh"]+K      # room under it for the drop
    elif SAG: g=dict(g); g["lift"]=max(g["lift"],SAG*g["hh"]+K)                 # (a small one: it is in the air anyway)
    def shape_(nx_,t_,size_):
        if not SAG: return shape(nx_,t_,size_)
        nxp=nx_*(1+PINCH*np.clip((0.32-t_)/0.32,0,1.6)+TOPN*np.clip((t_-0.25)/0.75,0,1)**1.4)   # the base pulls in, the top narrows
        up=shape(nxp,np.maximum(t_,0.0),size_)
        rb=np.abs(nx_*(1+PINCH))/0.98
        hang=(t_<0)&(t_>=-SAG*np.sqrt(np.clip(1-rb**2,0,1)))&shape(nxp,np.zeros_like(t_)+0.001,size_)   # a round, full drop
        return (up&(t_>=0))|hang
    ys,xs=np.mgrid[0:H,0:W]; py=ys+.5
    LEAN=g.get("lean",0.0); TAP=g.get("tap",0.0)
    px=xs+.5-c-LEAN*np.maximum(0,G-g["lift"]-py)
    nx=np.where(px>=0,px/g["ar"],px/g["al"]); t=(G-g["lift"]-py)/g["hh"]
    if TAP: nx=nx*(1+TAP*(np.clip(t,0,1)-0.45))
    fa=f if anim=="idle" else int(f*13/WALK_N)        # the little things inside tick at the old pace, however many walk frames there are
    body=shape_(nx,t,size)
    mask=body.copy()
    stalks=[]
    if size=="tiny":
        for side in (-1,1):
            m_=max(2,int(round(g["a"]*.5)))
            x0=c-m_-3 if side<0 else c+m_-1
            col=np.where(body[:,x0+1])[0] if side<0 else np.where(body[:,x0+2])[0]
            if len(col)==0: continue
            top=int(col[0]); st=top-6
            if st<0: continue
            mask[st:st+4,x0:x0+4]=True
            for yy_,xx_ in((st,x0),(st,x0+3),(st+3,x0),(st+3,x0+3)): mask[yy_,xx_]=False
            mask[st+4:top+1,x0+1:x0+3]=True
            stalks.append((x0,st,side))
    global LAST_BOX
    rr=np.where(mask.any(1))[0]; cc_=np.where(mask.any(0))[0]
    LAST_BOX=(int(G-rr[0]), int(cc_[-1]-cc_[0]+1)) if len(rr) else (H,W)
    img=np.zeros((H,W,4),np.uint8)
    # banded shading (no gradients)
    d=np.sqrt((nx+.35)**2+((t-.78)/.9)**2)
    lvl=np.where(d<OPT.get("lt",.40),2,np.where(d<OPT.get("st",1.05),1,0))
    if OPT.get("two"): lvl=np.where(d<1.0,1,0)
    yc=G-g["lift"]-.34*g["hh"]
    def layer(k):
        nx2=nx/k; t2=(G-g["lift"]-(yc+(py-yc)/k))/g["hh"]
        return shape_(nx2,t2,size)&body
    def edge(m):
        e=np.zeros_like(m); e[1:,:]|=m[1:,:]&~m[:-1,:]; e[:-1,:]|=m[:-1,:]&~m[1:,:]
        e[:,1:]|=m[:,1:]&~m[:,:-1]; e[:,:-1]|=m[:,:-1]&~m[:,1:]; return e
    if OPT.get("jelly") and rar not in("rare","legendary"):
        L1=layer(.70); lvl=np.where(L1,np.minimum(lvl+1,2),lvl); gel_boost=L1
    if rar=="rare":
        if size=="tiny":
            L1=layer(.60); lvl=np.where(L1,2,lvl); gel_boost=L1
        else:
            L1=layer(.74); L2=layer(.40); gel_boost=L1
            lvl=np.where(L1,np.minimum(lvl+1,2),lvl)
            lvl=np.where(edge(L1)&(nx<.25)&(t>.35),3,lvl)
    if rar=="legendary" and size!="tiny":
        L1=layer(.74); lvl=np.where(L1,np.minimum(lvl+1,2),lvl); gel_boost=L1
    if rar=="uncommon":   # slight grain: tidy checker dither where the tones meet
        chk=((xs+ys)%2==0); st_=OPT.get("st",1.05); lt_=OPT.get("lt",.40)
        lvl=np.where(chk&(lvl==1)&(d>=st_-.2),0,lvl); lvl=np.where(chk&(lvl==1)&(d<lt_+.13),2,lvl)
    col=np.array(tones,np.uint8)[lvl]
    img[...,:3]=np.where(mask[...,None],col,0); img[...,3]=np.where(mask,255,0)
    if size=="tiny":
        for (x0,st,side) in stalks: img[st:st+8,x0:x0+4,:3]=np.where(mask[st:st+8,x0:x0+4,None],BA,img[st:st+8,x0:x0+4,:3])
    E=edge(mask)
    inner=mask&~E
    refl=edge(inner)&(nx>.12)&(t<.5)&(t>.04)&body
    if size!="tiny": img[...,:3]=np.where((refl&(lvl==0))[...,None],BA,img[...,:3])
    if K>1:
        # fine detail only: the wet look. A soft band of bounced light inside the shaded edge, and a
        # curved shine following the lit shoulder, a few pixels in from the outline.
        def shrink(m,n):
            for _ in range(n):
                e=m.copy(); e[1:,:]&=m[:-1,:]; e[:-1,:]&=m[1:,:]; e[:,1:]&=m[:,:-1]; e[:,:-1]&=m[:,1:]; m=e
            return m
        in1=shrink(inner,1); in3=shrink(inner,3); in6=shrink(inner,6)
        bounce=inner&~in3&(nx>.12)&(t<.5)&(t>.04)&body&(lvl==0)
        img[...,:3]=np.where(bounce[...,None],BA,img[...,:3])
        ang=np.arctan2((t-.42)*g["hh"],nx*g["al"])            # round the body's middle, 0 = right, pi = left
        shine=in3&~in6&(ang>1.75)&(ang<2.72)&(t>.38)
        tip=in3&~shrink(inner,5)&(((ang>1.62)&(ang<=1.75))|((ang>=2.72)&(ang<2.82)))&(t>.38)
        fine_shine=shine|tip
    if K>1:
        det=np.zeros((Hl,Wl,4),np.uint8); onmask=np.zeros((Hl,Wl),bool)
        inner_hi,mask_hi,body_hi=inner,mask,body
        inner_lo=_coarse(inner,K); mask_lo=_coarse(mask,K); body_lo=_coarse(body,K,False); mask_any=_coarse(mask,K,False)
    else:
        det=img; inner_lo=inner; mask_lo=mask; body_lo=body; mask_any=mask
    def put(x,y,colr,m=None):
        on=m is not None; m=mask_lo if on else inner_lo
        if 0<=x<Wl and 0<=y<Hl and m[y,x]:
            det[y,x,:3]=colr; det[y,x,3]=255
            if on and K>1: onmask[y,x]=True
    def anchor(nxv,tv):
        return int(math.floor(cl+(nxv*(g["ar"] if nxv>=0 else g["al"])/(1+TAP*(min(1,max(0,tv))-0.45))+LEAN*tv*g["hh"])/K)), int(math.floor(Gl-(g["lift"]+tv*g["hh"])/K))
    # legendary glowing core
    if rar=="legendary":
        rc=({"tiny":1.6,"standard":2.8,"giant":5.2}[size]+0.5*math.sin(2*math.pi*f/(16 if anim=="idle" else WALK_N)))*K
        ycore=G-g["lift"]-{"tiny":.30,"standard":.25,"giant":.27}[size]*g["hh"]
        r=np.sqrt(px**2+(py-ycore)**2)
        img[...,:3]=np.where((inner&(r<rc+1.1*K))[...,None],GL if size!="tiny" else LI,img[...,:3])
        img[...,:3]=np.where((inner&(r<rc))[...,None],CORE,img[...,:3])
        img[...,:3]=np.where((inner&(r<rc*.5))[...,None],(255,255,255),img[...,:3])
    GEL_SW=None
    # swirled slimes: marbled bands in place of the one body colour (shading, outline and face as usual)
    if OPT.get("swirl") in SWIRLS:
        sw_=SWIRLS[OPT["swirl"]]; ton=np.array([swirl_tones(c_) for c_ in sw_["cols"]],np.uint8)
        idx=swirl_index(nx,t,f/(16.0 if anim=="idle" else float(WALK_N)),len(sw_["cols"]),sw_["bands"])
        rgb=img[...,:3].astype(int); code=rgb[...,0]*65536+rgb[...,1]*256+rgb[...,2]
        for k_,tone in enumerate((SH,BA,LI)):
            hit=mask&(code==tone[0]*65536+tone[1]*256+tone[2])
            img[...,:3]=np.where(hit[...,None],ton[idx,k_],img[...,:3])
        OUT=hx(sw_["out"]); SH=tuple(int(v*.8) for v in hx(sw_["cols"][0]))
        GEL_SW=(ton,idx)
    # element decorations
    for it in decor:
        x,y=anchor(it["nx"],it["t"]); k=it["k"]; kind=it["kind"]
        if kind=="fire":
            y-=((fa+k*3)//4)%3
            put(x,y,AC); 
            if k%2==0: put(x,y-1,AC2)
        elif kind=="water":
            if k%3==0 and size!="tiny":
                for dx_,dy_ in((0,-1),(1,-1),(-1,0),(2,0),(-1,1),(2,1),(0,2),(1,2)): put(x+dx_,y+dy_,AC)
                put(x,y,AC2)
            else:
                put(x,y,AC); put(x+1,y,AC); put(x,y+1,AC); put(x+1,y+1,AC); put(x,y,AC2)
        elif kind=="earth":
            put(x,y,AC); 
            if k%2: put(x+1,y,AC2)
            if k%3==0: put(x,y+1,AC2)
        elif kind=="wind":
            sw=[(1,0),(2,0),(3,1),(3,2),(2,3),(1,3),(0,2),(1,1)] if size!="tiny" else [(1,0),(2,0),(0,1),(2,1),(1,2)]
            if k%2: sw=[(3-a_,b_) for a_,b_ in sw]
            for dx_,dy_ in sw: put(x+dx_-1,y+dy_-1,AC)
        elif kind=="lightning":
            if ((fa//3)+k)%4==0: continue
            cc=AC2 if ((fa//2)+k)%3==0 else AC
            for dx_,dy_ in it["path"]: put(x+dx_,y+dy_-2,cc)
        elif kind=="poison":
            ln=2+((fa//4)+k)%3
            for j in range(ln): put(x,y+j,LI)
            put(x,y+ln,GL); put(x,y-1,AC)
        elif kind=="ice":
            put(x,y,AC); 
            if k%2==0: put(x+1,y+1,AC2); put(x-1,y+1,AC2)
        elif kind=="light":
            if ((fa//4)+k)%2==0:
                for dx_,dy_ in((0,-1),(-1,0),(1,0),(0,1)): put(x+dx_,y+dy_,AC)
            put(x,y,AC2)
        elif kind=="dark":
            put(x,y,LI if ((fa//5)+k)%2 else BA)
        elif kind=="swirl":
            sw=[(1,0),(2,0),(3,1),(3,2),(2,3),(1,3),(0,2),(1,1)] if size!="tiny" else [(1,0),(2,0),(0,1),(2,1),(1,2)]
            if k%2: sw=[(3-a_,b_) for a_,b_ in sw]
            for dx_,dy_ in sw: put(x+dx_-1,y+dy_-1,SH if el!="dark" else LI)
        elif kind=="debris":
            rows=DEBRIS[it["what"]]
            if it["flip"]: rows=[r_[::-1] for r_ in rows]
            # drift: slow bob at rest; lags behind the bounce / sloshes with the ooze when moving
            amp={"tiny":1.4,"standard":2.4,"giant":3.8}[size]
            if anim=="idle":
                ph=2*math.pi*f/16+k*2.1+it["nx"]*5
                x+=int(round(amp*.8*math.sin(ph))); y+=int(round(amp*.6*math.cos(ph*1.0+1.0)))
            elif size=="giant":
                ph=2*math.pi*f/WALK_N+k*1.7
                x+=int(round(amp*1.2*math.sin(ph-1.0))); y+=int(round(amp*.5*math.cos(ph)))
            else:
                ph=2*math.pi*f/WALK_N
                y+=int(round(amp*1.2*math.sin(ph-0.9+k*.5))); x+=int(round(amp*.7*math.sin(ph*1.0+k*2.3)))
            stamp(det,inner_lo,x-len(rows[0])//2,y-len(rows)//2,rows,DEBRIS_COL)
        elif kind=="shard":
            cm={"W":(255,255,255),"A":CORE}
            rows=[".W.","WWA","WAA",".A."] if size!="tiny" else ["W.","WA"]
            stamp(det,inner_lo,x-1,y-2,rows,cm)
        elif kind=="xeye":
            put(x,y,INK); put(x+1,y,INK); put(x,y+1,INK); put(x+1,y+1,INK); put(x,y,(255,255,255))
    # outline
    oc=OPT.get("outline","dark")
    OUTC=OUT if oc=="dark" else ((12,10,16) if oc=="black" else tuple(int(a_*.6+b_*.4) for a_,b_ in zip(SH,OUT)))
    if OPT.get("rim"):
        E2=edge(inner); rimm=E2&(nx>.05)&(t<.6)
        img[...,:3]=np.where(rimm[...,None],LI,img[...,:3])
    if OPT.get("thick"):
        E2=edge(inner); img[...,:3]=np.where((E2&(t<.5)&(nx>0))[...,None],SH,img[...,:3])
    OUTL=tuple(int(a_*.55+b_*.45) for a_,b_ in zip(OUTC,SH))
    GEL_O=(tuple(OUTC),tuple(OUTL))
    img[...,:3]=np.where(E[...,None],OUTC,img[...,:3])
    img[...,:3]=np.where((E&(d<.62))[...,None],OUTL,img[...,:3])
    # gloss highlight
    gcol=int(cl-round(.34*g["al"]/K)); colm=np.where(body_lo[:,gcol])[0] if 0<=gcol<Wl else []
    if len(colm):
        ty=int(colm[0])+ (2 if size!="giant" else 3)
        if size=="tiny": pts_=[(0,0),(1,0),(-1,1)]
        elif size=="standard": pts_=[(0,0),(1,0),(-1,1),(0,1),(-2,3)]
        else: pts_=[(0,0),(1,0),(2,0),(3,0),(-1,1),(0,1),(1,1),(2,1),(-2,2),(-1,2),(0,2),(-3,5),(-3,6)]
        if GEL.get("on"): pass                                             # the jelly light brings its own shine (_gel)
        elif K>1:
            img[...,:3]=np.where(fine_shine[...,None],GL,img[...,:3])
            for dx_,dy_ in ((-3,5),(-3,6)): put(gcol+dx_,ty+dy_,GL)          # the little second glint under it
        else:
            for dx_,dy_ in pts_: put(gcol+dx_,ty+dy_,GL)
    # face
    cm={"D":INK,"W":(255,255,255),"A":CORE if el!="dark" else (255,255,255),"S":tuple(int(v*.45) for v in OUT),"G":SH if el!="dark" else (255,255,255)}
    if el=="dark": cm["W"]=(255,255,255)
    cc=cl+g.get("fdx",0)+int(round(LEAN*FACE[size]["et"]*g["hh"]/K))        # the face rides with the lean, and looks where it is going
    if size=="tiny":
        for (x0,st,side) in stalks:
            inn = 2 if side<0 else 1; outc = 1 if side<0 else 2
            # no white in them (Dec 1, Isaac): each stalk ends in a plain black dot (dark slimes: a glowing one)
            dot = (18,14,22) if el!="dark" else AC
            for yy in (st+1,st+2): img[yy,x0+1,:3]=dot; img[yy,x0+2,:3]=dot
    else:
        fc=FACE[size]; et=fc["et"]; gap=fc["gap"]
        style=LEGSTYLE[el] if rar=="legendary" else None
        if eyes_for(OPT.get("eyes"),size,rar): style=None        # a dealt face: the top tier has the same eyes as everyone
        rows=EYES.get((size,rar)) if style in(None,"multi") else LEG[(size,style)]
        if style=="multi": rows=EYES[(size,"rare")]
        if style in(None,"multi") and eyes_for(OPT.get("eyes"),size,rar): rows=eyes_for(OPT.get("eyes"),size,rar)
        w=len(rows[0]); et=et+g.get("fde",0.0); ey=int(round(Gl-(g["lift"]+et*g["hh"])/K))
        if style in("star","slit"): gap=2 if size=="standard" else 3
        if OPT.get("eyes")=="star" and style is None: gap=3
        if w>=3 and style is None and size=="standard": gap=2
        stamp(det,inner_lo,cc-gap-w,ey,rows,cm)
        stamp(det,inner_lo,cc+gap,ey,[r[::-1] for r in rows],cm)
    if OPT.get("elder") and size!="tiny":      # Old Glop: bushy white brows and a drooping moustache
        WH=(250,250,244); GRY=(204,208,218); bw=w+3; hgt=len(rows)
        for sx,dirn in ((cc-gap-w-2,-1),(cc+gap-1,1)):
            for i in range(bw):
                put(sx+i,ey-3,WH); put(sx+i,ey-2,WH if i%3 else GRY)
            ox=sx if dirn<0 else sx+bw-1
            put(ox,ey-1,WH); put(ox+dirn,ey-2,WH); put(ox+dirn,ey-1,GRY)
        my0=ey+hgt+1
        for dirn in (-1,1):
            for i in range(1,9):
                put(cc-(1 if dirn<0 else 0)+dirn*i,my0,WH); put(cc-(1 if dirn<0 else 0)+dirn*i,my0+1,WH if i>1 else GRY)
            for j in range(2,5): put(cc-(1 if dirn<0 else 0)+dirn*8,my0+j,WH); put(cc-(1 if dirn<0 else 0)+dirn*7,my0+j-1,GRY if j==4 else WH)
    mrows=None if OPT.get("elder") else (MOUTH_KINDS[OPT["mouth"]][size] if OPT.get("mouth") in MOUTH_KINDS else MOUTH.get((size,rar)))
    if mrows:
        mw=len(mrows[0]); my=int(round(Gl-(g["lift"]+FACE[size]["mt"]*g["hh"])/K))
        if size!="tiny": my=max(my, int(round(Gl-(g["lift"]+FACE[size]["et"]*g["hh"])/K))+len(rows)+1)
        mm=dict(cm); mm["D"]=cm["S"] if el!="dark" else AC
        stamp(det,inner_lo,cc-mw//2,my,mrows,mm)
    if K>1:      # lay the enlarged details on the fine body
        up=_grow(det,K); upm=np.repeat(np.repeat(onmask,K,0),K,1)
        ok=(up[...,3]>0)&(inner|(mask&upm))
        img[...,:3]=np.where(ok[...,None],up[...,:3],img[...,:3])
    # real see-through gel on the rarer slimes: ground shows through the body, outline/face/core stay solid
    if OPT.get("glass"):
        al_=(205,172,146) if OPT["glass"]==1 else (188,150,122)
        rgb=img[...,:3].astype(int); code=rgb[...,0]*65536+rgb[...,1]*256+rgb[...,2]
        for tone,av in zip((SH,BA,LI),al_):
            hit=inner&(code==tone[0]*65536+tone[1]*256+tone[2])
            img[...,3]=np.where(hit,av,img[...,3])
        rimm=edge(inner)&inner
        img[...,3]=np.where(rimm&(img[...,3]<255),np.minimum(img[...,3].astype(int)+45,255),img[...,3]).astype(np.uint8)
    # outside decorations (drawn on transparent, then outlined)
    extra=np.zeros((H,W),bool)
    if K>1: ext=np.zeros((Hl,Wl,4),np.uint8); det=np.zeros((Hl,Wl,4),np.uint8); onmask=np.zeros((Hl,Wl),bool)
    def oput(x,y,colr):
        if K>1:
            if 0<=x<Wl and 0<=y<Hl and not mask_any[y,x]: ext[y,x,:3]=colr; ext[y,x,3]=255
        elif 0<=x<W and 0<=y<H and not mask[y,x]: img[y,x,:3]=colr; img[y,x,3]=255; extra[y,x]=True
    def top_at(x):
        colm=np.where(mask_any[:,x])[0] if 0<=x<Wl else []
        return int(colm[0]) if len(colm) else None
    if el=="ice":
        spots={"tiny":[0],"standard":[-.42,.08,.5],"giant":[-.62,-.3,.05,.36,.66]}[size]
        for k,sx in enumerate(spots):
            x=int(cc+sx*g["ar"]/K); ty=top_at(x)
            if ty is None: continue
            hgt=3+(k%2)+(1 if size=="giant" else 0)
            for j in range(1,hgt+1): oput(x,ty-j,(255,255,255))
            for j in range(1,hgt-1): oput(x-1,ty-j,AC2); oput(x+1,ty-j,(255,255,255))
            for j in range(0,2): put(x,ty+j,(255,255,255),mask); put(x-1,ty+j+1,AC2,mask); put(x+1,ty+j+1,(255,255,255),mask)
    if el=="poison":
        for k,sx in enumerate({"tiny":[.5],"standard":[-.5,.45],"giant":[-.6,.1,.6]}[size]):
            x=int(cc+sx*g["ar"]/K); ty=top_at(x)
            if ty is None: continue
            r=2+int((fa*0.45+k*2.3)%4); 
            if ty-r-1<1: continue
            oput(x,ty-r,LI); oput(x+1,ty-r,LI); oput(x,ty-r-1,GL); oput(x+1,ty-r-1,LI)
    if el=="light":
        for k,(sx,sy) in enumerate({"tiny":[(-12,-10),(11,-6)],"standard":[(-13,-17),(13,-12),(11,-22)],"giant":[(-21,-30),(21,-22),(14,-36),(-17,-40)]}[size]):
            x=cc+sx; y=Gl+sy-int(g["lift"]/K*.5)
            if ((fa//3)+k)%3!=0:
                for dx_,dy_ in((0,-1),(-1,0),(1,0),(0,1)): oput(x+dx_,y+dy_,AC)
            oput(x,y,(255,255,255))
    if K>1:
        up=_grow(det,K); ok=(up[...,3]>0)&mask                      # the bits that sit on the body's edge
        img[...,:3]=np.where(ok[...,None],up[...,:3],img[...,:3])
        up=_grow(ext,K); extra=(up[...,3]>0)&~mask
        img[...,:3]=np.where(extra[...,None],up[...,:3],img[...,:3]); img[...,3]=np.where(extra,255,img[...,3])
        for _ in range(K):                                          # no gap between a spike and the body under it
            gap=np.zeros_like(extra); gap[1:,:]=extra[:-1,:]; gap&=~mask&~extra
            below=np.zeros_like(mask); below[:-1,:]=mask[1:,:]|gap[1:,:]
            gap&=below
            if not gap.any(): break
            ys_,xs_=np.where(gap); img[ys_,xs_]=img[ys_-1,xs_]; extra|=gap
    if el in("ice","poison"):
        dil=np.zeros_like(extra); dil[1:,:]|=extra[:-1,:]; dil[:-1,:]|=extra[1:,:]; dil[:,1:]|=extra[:,:-1]; dil[:,:-1]|=extra[:,1:]
        ol=dil&~extra&~mask
        img[...,:3]=np.where(ol[...,None],OUT,img[...,:3]); img[...,3]=np.where(ol,255,img[...,3])
    if GEL.get("on"): _gel(img,mask,E,el,GEL_T,GEL_O,GEL_SW,gel_boost)
    return img

def _gel(img,mask,E,el,T,O,SW,boost):
    """Re-light the finished body as jelly. Only pixels still in one of the flat body tones (or the flat outline)
    are touched: the face, specks, debris, cores and spikes stay exactly as drawn, and so does how see-through it is."""
    F=gel_field(mask,boost)
    if F is None: return
    lvl,shine,lit=F["lvl"],F["shine"],F["lit"]
    rgb=img[...,:3].astype(np.int32); code=rgb[...,0]*65536+rgb[...,1]*256+rgb[...,2]
    def cd(c): return int(c[0])*65536+int(c[1])*256+int(c[2])
    SHc,BAc,LIc,GLc=T
    done=np.zeros(mask.shape,bool)
    def paint(hit,ramp):
        if not hit.any(): return
        r=np.array(ramp,np.uint8); col=r[lvl]
        col=np.where((shine==1)[...,None],np.maximum(col,r[6]),col)
        col=np.where((shine==2)[...,None],r[7],col)
        col=np.where((shine==3)[...,None],np.array((255,255,255),np.uint8),col)
        img[...,:3]=np.where(hit[...,None],col,img[...,:3])
        img[...,3]=np.where(hit&(shine>=2),255,img[...,3])
    inner=mask&~E
    if SW is not None:
        ton,idx=SW
        for ci in range(len(ton)):
            hit=np.zeros(mask.shape,bool)
            for k in range(3): hit|=inner&(idx==ci)&(code==cd(ton[ci][k]))
            paint(hit,gel_ramp(tuple(ton[ci][0]),tuple(ton[ci][1]),tuple(ton[ci][2])))
        ramp0=gel_ramp(tuple(ton[0][0]),tuple(ton[0][1]),tuple(ton[0][2]))
    else:
        ramp0=gel_ramp(SHc,BAc,LIc,GLc)
        hit=inner&((code==cd(SHc))|(code==cd(BAc))|(code==cd(LIc)))
        paint(hit,ramp0)
    # the outline: the body's own colour, dark; lighter where the light lands
    oc_d=_mix(_mix(O[0],ramp0[0],.5),(20,8,30),.25); oc_l=_mix(O[1],ramp0[1],.6)
    eh=E&((code==cd(O[0]))|(code==cd(O[1])))
    img[...,:3]=np.where(eh[...,None],np.where(lit[...,None],np.array(oc_l,np.uint8),np.array(oc_d,np.uint8)),img[...,:3])

def build(out,hook=None,suffix=""):
    ad=os.path.join(out,"atlases-slimes"); os.makedirs(ad,exist_ok=True)
    roster=[]; stills={}; anims={}
    for el in ELEMENTS:
        for size in SIZES:
            for ri,rar in enumerate(RARITIES):
                name=STEMS[el][ri]+SUFFIX[size]; sid=name.lower()
                body=hook(el,size,rar) if hook else 'gumdrop'
                rng=random.Random(sid); decor=make_decor(el,size,rar,rng)
                fr=[render(el,size,rar,"idle",f,decor) for f in range(16)]+[render(el,size,rar,"walk",f,decor) for f in range(WALK_N)]
                W=GEOM[size]["W"]; H=GEOM[size]["H"]; n=len(fr)
                atlas=np.zeros((H,n*(W+1)-1,4),np.uint8); rects=[]
                for i,im in enumerate(fr):
                    atlas[:,i*(W+1):i*(W+1)+W]=im; rects.append(dict(x=i*(W+1),y=0,w=W,h=H))
                fid=sid+suffix
                Image.fromarray(atlas,"RGBA").save(os.path.join(ad,fid+".png"))
                json.dump(dict(id=fid,image=fid+".png",frameWidth=W,frameHeight=H,idle=16,walk=WALK_N,fps=16,cols=n,rows=1,
                    atlasWidth=atlas.shape[1],atlasHeight=H,frames=dict(idle=rects[:16],walk=rects[16:])),open(os.path.join(ad,fid+".json"),"w"))
                roster.append(dict(id=sid,name=name,element=el,size=size,rarity=rar,body=body,atlas="atlases-slimes/"+fid+".png"))
                stills[sid]=fr[0]; anims[sid]=fr
    assert len({r["id"] for r in roster})==len(roster)
    json.dump(dict(note="Original slime sprites generated by scripts/art/make_slimes.py from the Slime Art Bible. Not derived from any third-party art.",
                   fps=16,count=len(roster),slimes=roster),open(os.path.join(out,"slimes-manifest.json"),"w"),indent=1)
    return roster,stills,anims

def sheet(roster,stills,path,els,scale=3,bg=(38,44,58)):
    cw,ch=48*scale+10,48*scale+18
    rows=[r for r in roster if r["element"] in els]
    img=Image.new("RGB",(12*cw+8,len(els)*ch+30),bg); dr=ImageDraw.Draw(img)
    for ci,(s,r) in enumerate([(s,r) for s in SIZES for r in RARITIES]):
        dr.text((8+ci*cw+4,4),(s[:4]+" "+r[:6]),fill=(170,180,200))
    for r in rows:
        ri=els.index(r["element"]); ci=SIZES.index(r["size"])*4+RARITIES.index(r["rarity"])
        im=Image.fromarray(stills[r["id"]],"RGBA"); im=im.resize((im.width*scale,im.height*scale),Image.NEAREST)
        x=8+ci*cw+(cw-im.width)//2; y=22+ri*ch+(48*scale-im.height)
        img.paste(im,(x,y),im); dr.text((8+ci*cw+6,22+ri*ch+48*scale+2),r["name"],fill=(235,235,240))
    img.save(path)

# Dec 2: magma (fire's heavy branch) takes fire's settings wherever a table is keyed by element; its colours are its own (PAL)
for _n,_v in list(globals().items()):
    if isinstance(_v,dict) and "fire" in _v and "dark" in _v and "magma" not in _v: _v["magma"]=_v["fire"]

if __name__=="__main__":
    out=sys.argv[1]; roster,stills,anims=build(out)
    sheet(roster,stills,os.path.join(out,"preview-slimes.png"),ELEMENTS)
    for i in range(0,9,3): sheet(roster,stills,os.path.join(out,"preview-slimes-%d.png"%(i//3+1)),ELEMENTS[i:i+3],scale=4)
    # animated sample: every element, standard, bounce + giant ooze
    frames=[]
    for f in range(WALK_N):
        can=Image.new("RGB",(9*70+10,2*4*48//2+150),(38,44,58))
        for i,el in enumerate(ELEMENTS):
            for j,(size,rar,yy) in enumerate([("standard","rare",0),("giant","legendary",110)]):
                sid=(STEMS[el][RARITIES.index(rar)]+SUFFIX[size]).lower()
                im=Image.fromarray(anims[sid][16+f],"RGBA"); sc=2
                im=im.resize((im.width*sc,im.height*sc),Image.NEAREST)
                can.paste(im,(8+i*70+(64-im.width)//2+3,yy+ (96-im.height)+6),im)
        frames.append(can)
    frames[0].save(os.path.join(out,"preview-slimes-walk.gif"),save_all=True,append_images=frames[1:],duration=62,loop=0)
    print(len(roster),"slimes")
