#!/usr/bin/env python3
"""Draw one slime sheet set per game creature and write the game's sprite index.
Usage: build_game.py <species.json> <game_dir>   (game_dir = .../slime-time)"""
import sys, os, json, random
import numpy as np
from PIL import Image
import make_slimes as M, looks as L, flair as FL
from multiprocessing import Pool
SP=json.load(open(sys.argv[1])); GAME=sys.argv[2]; OUT=os.path.join(GAME,"assets","sprites","atlases-slimes")
ELMAP={"fire":"fire","ice":"ice","water":"water","nature":"earth","beast":"earth","wind":"wind","machine":"lightning","slime":"poison","dark":"dark","holy":"light","clear":"clear","magma":"magma"}
ELDER="oldglop"   # the guide: an old mossy slime with white brows and a moustache
VARS=[("",0,False,None),("_d",0,True,None),("_c",1,False,None),("_cd",1,True,None),("_s",0,False,"sherbet")]     # _s: the swirled look (make_slimes.py SWIRLS)
def save_sheet(atlas,path):
    """A sheet has a few dozen colours: keep it as a palette picture (each colour with its own see-through) when
    that loses nothing. About a third the size of the same picture in full colour."""
    flat=atlas.reshape(-1,4); flat=np.where(flat[:,3:4]==0,0,flat).astype(np.uint8)
    cols,inv=np.unique(flat,axis=0,return_inverse=True)
    if len(cols)<=256:
        q=Image.fromarray(inv.reshape(atlas.shape[:2]).astype(np.uint8),"P")
        pal=np.zeros((256,3),np.uint8); pal[:len(cols)]=cols[:,:3]; q.putpalette(pal.tobytes())
        q.save(path,optimize=True,transparency=bytes(int(v) for v in cols[:,3]))
        back=np.array(Image.open(path).convert("RGBA")); back=np.where(back[...,3:4]==0,0,back)
        if (back==flat.reshape(atlas.shape)).all(): return
    Image.fromarray(atlas,"RGBA").save(path,optimize=True)
def plan(id_):
    """element, size, rarity and body of one creature. Rarity and body are fixed per creature in species.json."""
    r=SP[id_]; st=r["stage"] or "Knight"; el=ELMAP.get(r["el"],"earth")
    size="tiny" if st in("Seedling I","Seedling II") else "standard" if st in("Knight","Warden") else "giant"
    return el,size,r["rar"],r["body"]
def one(id_):
    el,size,rar,body=plan(id_)
    elder=(id_==ELDER)
    if elder: el,size,rar,body="earth","giant","rare",0
    lk=L.LOOKS[body]; ov={k:v for k,v in lk[4].items() if k!="EYES"}
    rec=None
    for suf,gl,db,sw in VARS:
        if el=="clear": gl,db,sw=1,False,None                  # the Clear Slime is always plain see-through, in all five files
        L.setlook({'glass':gl,'debris':db,'elder':elder,'eyes':SP[id_].get('eyes'),'mouth':SP[id_].get('mouth'),'swirl':sw,'sag':body==3},ov)      # sag: the Melty Ooze body droops like gel in the air (make_slimes.py)
        M.GEOM["tiny"]=dict(M.GEOM["tiny"]); M.FACE["tiny"]=dict(M.FACE["tiny"])
        M.GEOM["tiny"]["a"]=min(11.0,M.GEOM["tiny"]["a"]*1.25); M.GEOM["tiny"]["h"]*=1.3; M.FACE["tiny"]["mt"]=.70
        dec=M.make_decor(el,size,rar,random.Random("slime-"+id_))
        if sw: dec=[d_ for d_ in dec if d_["kind"] in("shard",)]      # a swirled body carries no specks of its element
        fr=[FL.apply(id_,M.render(el,size,rar,"idle",f,dec),"idle",f,16) for f in range(16)]      # flair.py: the Dec 5 Emperors' own features
        if rec is None:
            M.render(el,size,rar,"idle",0,dec); bh,bw=M.LAST_BOX
        fr+=[FL.apply(id_,M.render(el,size,rar,"walk",f,dec),"walk",f,M.WALK_N) for f in range(M.WALK_N)]
        W,H=M.frame_size(size); n=len(fr)
        cols=(n+1)//2                                   # two rows, so the widest sheet stays about 4000 across
        atlas=np.zeros((2*H+1,cols*(W+1)-1,4),np.uint8)
        for i,im in enumerate(fr): atlas[(i//cols)*(H+1):(i//cols)*(H+1)+H,(i%cols)*(W+1):(i%cols)*(W+1)+W]=im
        save_sheet(atlas,os.path.join(OUT,id_+suf+".png"))
        if rec is None:
            rec={"image":"assets/sprites/atlases-slimes/"+id_+".png","w":W,"h":H,"idle":16,"walk":M.WALK_N,"fps":16,"wfps":M.WALK_FPS,"cols":cols,"rows":2,"gap":1,"bh":bh+1,"bw":bw,"sv":1,
                 **({"hd":M.HD[size]} if M.HD.get(size,1)>1 else {}),      # hd: how many sheet pixels per unit (2 = a fine-detail sheet)
                 "slime":{"element":el,"size":size,"rarity":rar,"body":lk[1]}}
    return id_,rec
if __name__=="__main__":
    os.makedirs(OUT,exist_ok=True)
    p_=os.path.join(GAME,"js","up-atlas-index.js"); lines=open(p_).read().split("\n"); out=[]
    if len(sys.argv)>3:             # build_game.py <species.json> <game_dir> id,id : redraw only these, keep the rest of the index
        only=[k for k in sys.argv[3].split(",") if k in SP]; old={}
        for ln in lines:
            if ln.startswith("  global.UP_ATLAS_INDEX = "): old=json.loads(ln[len("  global.UP_ATLAS_INDEX = "):].rstrip().rstrip(";"))
        res=dict(old); res.update(dict(one(k) for k in only))
    else:
        with Pool(4) as p: res=dict(p.map(one,list(SP),chunksize=4))
    idx={k:res[k] for k in SP if k in res}      # the order of species.json is the order the game lists them in
    # Dec 3: sheets drawn by their own scripts (the Metal line, metal_line.py, "custom") are not in species.json: keep them
    for ln in lines:
        if ln.startswith("  global.UP_ATLAS_INDEX = "):
            for k,v in json.loads(ln[len("  global.UP_ATLAS_INDEX = "):].rstrip().rstrip(";")).items():
                if v.get("custom") and k not in idx: idx[k]=v
    for ln in lines:
        if ln.startswith("  global.UP_ATLAS_INDEX = "):
            out.append("  /* Slime Time: one original slime sheet set per creature, drawn by scripts/art/slimes/build_game.py. Five sheets each:")
            out.append("   * <id>.png solid, <id>_d.png debris, <id>_c.png see-through, <id>_cd.png see-through + debris, <id>_s.png sherbet swirl. bh / bw = body size in the frame. */")
            out.append("  global.UP_ATLAS_INDEX = "+json.dumps(idx,separators=(",",":"))+";")
            out.append("  global.SLIME_SPAWN = { clear: 0.28, debrisIfClear: 0.45, debrisIfSolid: 0.30, swirl: 0.04 };")
        elif ln.startswith("  global.SLIME_SPAWN") or "Slime Time: one original slime sheet" in ln or "<id>.png solid" in ln: continue
        else: out.append(ln)
    open(p_,"w").write("\n".join(out))
    import collections
    print(len(idx),"creatures;",collections.Counter((v["slime"]["size"],v["slime"]["rarity"]) for v in idx.values()))
    print(collections.Counter(v["slime"]["element"] for v in idx.values()))
