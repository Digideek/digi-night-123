"""Gummy Slime: jelly motion (Dec 3, Isaac: "even more moving frames than the other one... really wiggle and jiggle
as it moves... give off the vibe that it's made of gelatin"). 24 resting frames (others: 16), 40 per hop (others: 26).
On top of the ordinary hop: the core lags behind the gel, a ripple runs up through the gel (its top sways more than its
foot, which stays put), and the ears and whatever floats inside go with it."""
import sys, math, os, subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import lines as LN, board3 as B3
ML=LN.ML; M=ML.M
NI, NW = 24, 40
def geomf(size,anim,f): return M.geom_for(size,anim,f)
def frame(stage_fn,size,anim,k):
    n=NI if anim=="idle" else NW
    f=k*16.0/NI if anim=="idle" else k
    M.WALK_N=NW
    K=ML.M.HD.get(size,1)
    ML.FR.update(anim=anim,f=f,n=n); B3.JELLY[0]=True
    img=stage_fn()
    # the ripple: each row slides sideways on a wave that travels up the body; more at the top, none at the foot
    H,W=img.shape[:2]; out=np.zeros_like(img); ph=2*math.pi*k/n
    rows=np.where(img[...,3].any(1))[0]; top=rows.min() if len(rows) else 0; bot=rows.max() if len(rows) else H-1
    amp=(1.6 if anim=="idle" else 3.0)*K*0.5
    for y in range(H):
        hgt=(bot-y)/max(1,bot-top)                     # 0 at the foot, 1 at the top
        dx=amp*hgt*math.sin(ph*(2 if anim=="walk" else 1)-hgt*3.2)
        s=int(round(dx))
        if s>0: out[y,s:]=img[y,:-s]
        elif s<0: out[y,:s]=img[y,-s:]
        else: out[y]=img[y]
    return out
GEOM_H={k:v["h"] for k,v in M.GEOM.items()}
SIZES={"s1":"standard","s2":"standard","s3":"standard","w1":"standard","w2":"standard","w3":"standard","r1":"standard","r2":"standard","r3":"standard"}
if __name__=="__main__":
    order=[x for x in LN.L if x[0]=="both"]+[x for x in LN.L if x[0]=="sweet"]+[x for x in LN.L if x[0]=="sour"]
    sheets=[]
    for it in order:
        fn=it[4]; nm=fn.__name__
        GEOM_H.update({k:v["h"] for k,v in M.GEOM.items()})
        B3.CORE_REF.clear(); ML.FR.update(anim="idle",f=0,n=NI); B3.JELLY[0]=True; fn()      # its rest pose first: what the squash is measured from
        idle=[frame(fn,SIZES[nm],"idle",k) for k in range(NI)]
        walk=[frame(fn,SIZES[nm],"walk",k) for k in range(NW)]
        sheets.append((it,idle,walk)); print(nm,len(idle),len(walk),flush=True)
    os.makedirs("/tmp/gv",exist_ok=True)
    f1=ImageFont.load_default(size=22); Z=3; FPS=50
    cellW=max(s[1][0].shape[1] for s in sheets)*Z+16; Wv=3*cellW+40; Hv=3*(150+120)+60
    total=FPS*9
    for t in range(total):
        sec=t/FPS; walking=(int(sec/3)%2==1)
        can=Image.new("RGB",(Wv,Hv),(52,96,58)); dr=ImageDraw.Draw(can)
        dr.text((20,12),("MOVING: 40 frames a hop" if walking else "RESTING: 24 frames")+"   (other slimes: 26 and 16)",fill=(255,255,255),font=f1)
        for i,(it,idle,walk) in enumerate(sheets):
            fr=walk[int(sec*FPS*0.95)%NW] if walking else idle[int(sec*20)%NI]
            im=Image.fromarray(fr,"RGBA"); im=im.resize((im.size[0]*Z,im.size[1]*Z),Image.NEAREST)
            cx=20+(i%3)*cellW; cy=50+(i//3)*270
            can.paste(im,(cx+(cellW-im.size[0])//2,cy+230-im.size[1]),im)
            dr.text((cx+10,cy+236),it[2],fill=(255,236,150),font=f1)
        can.save("/tmp/gv/f%04d.png"%t)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i","/tmp/gv/f%04d.png","-c:v","libx264","-pix_fmt","yuv420p","-crf","20","/home/claude/work/gummy/gummy-jiggle.mp4"],check=True)
    print("ok")
