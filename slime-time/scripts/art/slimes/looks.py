import sys, copy, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import make_slimes as M
BASE=dict(SHAPES=copy.deepcopy(M.SHAPES),GEOM=copy.deepcopy(M.GEOM),EYES=copy.deepcopy(M.EYES),FACE=copy.deepcopy(M.FACE))
def G(t,s,g): return {"tiny":dict(W=32,H=32,a=t[0],h=t[1]),"standard":dict(W=32,H=32,a=s[0],h=s[1]),"giant":dict(W=48,H=48,a=g[0],h=g[1])}
LOOKS=[
 ("A","Gumdrop","flat base, head bump, dark outline",dict(),{}),
 ("B","Round Bouncer","ball body, big shiny eyes, bold",dict(thick=1,lt=.46),dict(
   SHAPES={"tiny":[(0,.46,1,.54,2.1)],"standard":[(0,.47,1,.53,2.15)],"giant":[(0,.28,1,.38,2.6),(0,.55,.88,.45,2.1)]},
   GEOM=G((6.5,11),(11.5,21),(21,34)),
   EYES={("standard","common"):["WD","DD","DD","DD"],("standard","uncommon"):["WD","DD","DD","DD"],("standard","rare"):["WWD","WDD","DDD","DDD","DDG"],
         ("giant","common"):["WDD","DDD","DDD","DDD","DDD"],("giant","uncommon"):["WDD","DDD","DDD","DDD","DDD"],("giant","rare"):["WWDD","WDDD","DDDD","DDDD","DDDG","DDGG"]},
   FACE={"standard":dict(et=.70,gap=3,mt=.36),"giant":dict(et=.74,gap=5,mt=.44),"tiny":dict(et=0,gap=0,mt=.42)})),
 ("C","Soft Jelly","no hard outline, see-through inside",dict(outline="tint",jelly=1),dict(
   SHAPES={"tiny":[(0,.44,1,.56,2.2)],"standard":[(0,.4,1,.5,2.2),(0,.7,.6,.3,2.0)],"giant":[(0,.24,1,.36,2.5),(0,.52,.82,.42,2.1),(0,.76,.52,.24,2.0)]},
   EYES={("standard","common"):["DD","DD"],("standard","uncommon"):["WD","DD"],("giant","common"):["DDD","DDD","DDD"],("giant","uncommon"):["WDD","DDD","DDD"]})),
 ("D","Melty Ooze","low and drippy, sleepy eyes",dict(),dict(
   SHAPES={"tiny":[(0,.14,1,.22,2.6),(0,.45,.68,.55,2.2)],
           "standard":[(0,.12,1,.2,2.8),(0,.42,.74,.5,2.2),(0,.72,.5,.28,2.0),(-.9,.04,.16,.12,2),(.82,.05,.2,.14,2)],
           "giant":[(0,.12,1,.2,2.8),(0,.4,.8,.46,2.2),(0,.72,.5,.28,2.0),(-.9,.04,.14,.1,2),(.85,.05,.16,.12,2)]},
   GEOM=G((8.5,9),(14,17),(23,28)),
   EYES={("standard","common"):["DDD",".D."],("standard","uncommon"):["DDD",".D."],("standard","rare"):["DDDD","DWDD",".DD."],
         ("giant","common"):["DDDD",".DD."],("giant","uncommon"):["DDDD",".DD."],("giant","rare"):["DDDDD","DWWDD","DDDDD",".DDD."]},
   FACE={"standard":dict(et=.80,gap=2,mt=.5),"giant":dict(et=.80,gap=4,mt=.5),"tiny":dict(et=0,gap=0,mt=.5)})),
 ("E","Chunky Retro","2 flat colours, black outline, 8-bit",dict(outline="black",two=1,gloss="square"),dict(
   SHAPES={"tiny":[(0,.42,1,.58,3.0)],"standard":[(0,.38,1,.48,3.2),(0,.7,.62,.3,2.8)],"giant":[(0,.24,1,.36,3.4),(0,.5,.8,.42,3.0),(0,.76,.5,.24,2.8)]},
   EYES={("standard","common"):["WD","WD","WD"],("standard","uncommon"):["WD","WD","WD"],("standard","rare"):["WWD","WDD","WDD","WWD"],
         ("giant","common"):["WWD","WDD","WDD","WWD"],("giant","uncommon"):["WWD","WDD","WDD","WWD"],("giant","rare"):["WWWD","WWDD","WWDD","WWDD","WWWD"]})),
 ("F","Glass Gel","shiny streak, rim light, white eyeballs",dict(rim=1,gloss="streak",lt=.5),dict(
   SHAPES={"tiny":[(0,.45,1,.55,2.1)],"standard":[(0,.4,1,.48,2.3),(0,.64,.74,.36,2.0)],"giant":[(0,.26,1,.36,2.6),(0,.52,.84,.44,2.1),(0,.74,.56,.26,2.0)]},
   GEOM=G((7,10),(11.5,20),(21,32)),
   EYES={("standard","common"):["WWW","WDD","WDD","WWW"],("standard","uncommon"):["WWW","WDD","WDD","WWW"],("standard","rare"):["WWWW","WWDD","WDDD","WDDD","WWWW"],
         ("giant","common"):["WWWW","WWDD","WDDD","WDDD","WWWW"],("giant","uncommon"):["WWWW","WWDD","WDDD","WDDD","WWWW"],("giant","rare"):["WWWWW","WWDDD","WDDDD","WDDDD","WDDDD","WWWWW"]},
   FACE={"standard":dict(et=.74,gap=2,mt=.42),"giant":dict(et=.78,gap=4,mt=.48),"tiny":dict(et=0,gap=0,mt=.42)})),
]
COLS=[("water","tiny","common"),("water","standard","common"),("fire","standard","rare"),("lightning","standard","legendary"),("earth","giant","uncommon"),("dark","giant","legendary")]
def setlook(opt,ov):
    for k in BASE:
        d=copy.deepcopy(BASE[k]); d.update(ov.get(k,{})); setattr(M,k,d)
    M.OPT=opt
def one(look,el,size,rar,f=0,anim="idle"):
    setlook(look[3],look[4]); sid="%s-%s-%s"%(el,size,rar)
    dec=M.make_decor(el,size,rar,random.Random(sid)); return M.render(el,size,rar,anim,f,dec)
if __name__=="__main__":
    out=sys.argv[1]; sc=4; lab=150
    widths=[32*sc+16,32*sc+16,32*sc+16,32*sc+16,48*sc+16,48*sc+16]; rowh=48*sc+14
    W=sum(widths)+16; H=len(LOOKS)*(rowh+34)+10
    img=Image.new("RGB",(W,H),(38,44,58)); dr=ImageDraw.Draw(img)
    f1=ImageFont.load_default(size=22); f2=ImageFont.load_default(size=15)
    y=8
    for lk in LOOKS:
        dr.text((12,y),"%s  %s"%(lk[0],lk[1]),fill=(255,236,150),font=f1); dr.text((250,y+6),lk[2],fill=(170,182,205),font=f2)
        x=8
        for i,(el,size,rar) in enumerate(COLS):
            im=Image.fromarray(one(lk,el,size,rar),"RGBA"); im=im.resize((im.width*sc,im.height*sc),Image.NEAREST)
            img.paste(im,(x+(widths[i]-im.width)//2,y+30+(48*sc-im.height)),im); x+=widths[i]
        y+=rowh+34
    img.save(out)
