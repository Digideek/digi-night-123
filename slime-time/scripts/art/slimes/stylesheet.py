import sys, random
from PIL import Image, ImageDraw, ImageFont
import make_slimes as M, looks as L, ground as Gd
def spr(el,size,rar,body=None,glass=0,debris=False):
    i=(M.ELEMENTS.index(el)+M.RARITIES.index(rar)+4*M.SIZES.index(size))%6 if body is None else body
    lk=L.LOOKS[i]; ov={k:v for k,v in lk[4].items() if k!="EYES"}
    L.setlook({'glass':glass,'debris':debris},ov)
    M.GEOM["tiny"]=dict(M.GEOM["tiny"]); M.FACE["tiny"]=dict(M.FACE["tiny"])
    M.GEOM["tiny"]["a"]=min(11.0,M.GEOM["tiny"]["a"]*1.25); M.GEOM["tiny"]["h"]*=1.3; M.FACE["tiny"]["mt"]=.70
    sid=(M.STEMS[el][M.RARITIES.index(rar)]+M.SUFFIX[size]).lower()
    dec=M.make_decor(el,size,rar,random.Random(sid))
    im=Image.fromarray(M.render(el,size,rar,"idle",0,dec),"RGBA"); im.hd=M.HD.get(size,1)
    return im, sid
BG=(30,34,44); PAN=(40,46,60); YEL=(255,236,150); TXT=(222,228,240); DIM=(160,172,196)
W=1120; img=Image.new("RGB",(W,2000),BG); d=ImageDraw.Draw(img)
F1=ImageFont.load_default(size=30); F2=ImageFont.load_default(size=20); F3=ImageFont.load_default(size=15)
y=14; d.text((20,y),"SLIME STYLE SHEET  v1",fill=YEL,font=F1); d.text((420,y+12),"reference for every slime in the game",fill=DIM,font=F3); y+=50
def head(t,sub=""):
    global y
    d.text((20,y),t,fill=YEL,font=F2); d.text((20+d.textlength(t,font=F2)+14,y+5),sub,fill=DIM,font=F3); y+=30
def paste(im,x,yb,sc,bg=None):
    k=getattr(im,"hd",1)              # a fine-detail picture already has k times the pixels: enlarge it that much less
    w,h=im.width*sc//k,im.height*sc//k
    im=im.resize((w,h),Image.NEAREST); img.paste(im,(x,yb-im.height),im); return im.width
# 1 sizes
head("1  Three sizes","size is the first thing you read. No arms, no legs.")
d.rectangle((14,y,W-14,y+150),fill=PAN); x=40
for size,lab in (("tiny","TINY  one blob + stubby eyestalks, bounces"),("standard","STANDARD  round body, head bump, bounces"),("giant","GIANT  wide, heavy, sags, oozes")):
    im,_=spr("water",size,"common",body=0); w=paste(im,x,y+140,3); d.text((x+w+6,y+60),lab.split("  ")[0],fill=TXT,font=F2)
    d.text((x+w+6,y+86),lab.split("  ")[1],fill=DIM,font=F3); x+=w+ (270 if size!="giant" else 0)
y+=164
# 2 bodies
head("2  Six body shapes","mixed through the set; all share the same eyes, outline and shading")
d.rectangle((14,y,W-14,y+150),fill=PAN); x=30
for i,lk in enumerate(L.LOOKS):
    im,_=spr("water","standard","common",body=i); paste(im,x+26,y+118,3); d.text((x+18,y+124),lk[1],fill=TXT,font=F3); x+=180
y+=164
# 3 elements
head("3  Nine elements","one element per slime; colour is the whole body. Swatches: outline, shadow, body, light, shine")
d.rectangle((14,y,W-14,y+196),fill=PAN); x=24
MARK={"fire":"ember flecks","water":"bubbles","earth":"dirt specks","wind":"swirls","lightning":"crackle veins","poison":"drips + bubbles","ice":"frost crystals","light":"sparkles","dark":"glowing eyes"}
for el in M.ELEMENTS:
    im,_=spr(el,"standard","common",body=0); paste(im,x+10,y+110,3)
    d.text((x+8,y+114),el.upper(),fill=TXT,font=F3); d.text((x+8,y+132),MARK[el],fill=DIM,font=F3)
    for k,c in enumerate(M.PAL[el][:5]): d.rectangle((x+8+k*19,y+156,x+8+k*19+17,y+176),fill=M.hx(c),outline=(0,0,0))
    x+=120
y+=210
# 4 rarity
head("4  Rarity = how much you see inside")
d.text((28,y-4),"common: plain gel   /   uncommon: grain + swirl   /   rare: lighter inner layer   /   legendary: glowing core, odd eyes",fill=DIM,font=F3); y+=22
d.rectangle((14,y,W-14,y+150),fill=PAN); x=24
for size,sc in (("tiny",3),("standard",3),("giant",2)):
    for rar in M.RARITIES:
        im,_=spr("fire" if size!="giant" else "water",size,rar,body=0); bb=im.getbbox(); im=im.crop((bb[0],0,bb[2],im.height)); w=paste(im,x,y+122,sc)
        d.text((x+w//2-d.textlength(rar,font=F3)/2,y+126),rar,fill=DIM,font=F3)
        x+=w+(19 if size!="giant" else 8)
    x+=14
y+=164
# 5 versions
head("5  Four versions of every slime","the game rolls one per spawn: ~28% see-through; debris in ~45% of those, ~30% of solid ones")
img.paste(Gd.ground(W-28,170,"grass",4),(14,y)); x=40
for lab,gl,db in (("solid",0,False),("solid + debris",0,True),("see-through",1,False),("see-through + debris",1,True)):
    im,_=spr("poison","giant","rare",body=0,glass=gl,debris=db); w=paste(im,x,y+150,3); im2,_=spr("ice","standard","uncommon",body=1,glass=gl,debris=db); paste(im2,x+w-6,y+150,3)
    d.text((x+10,y+152),lab,fill=(16,30,16),font=F3); x+=268
y+=184
# 6 rules
head("6  Drawing rules")
rules=["Canvas: 32x32 for tiny and standard, 96x96 for giant (fine detail: twice the pixels each way, with a curved shine). Feet on the bottom row. 16 resting frames + 13 moving frames.",
"Light comes from the top-left: 3 flat tones (shadow, body, light), no gradients, plus one white shine mark near the top-left.",
"Outline is the darkest shade of the body colour, a little lighter on the lit side. A thin bounce-light sits inside the lower-right edge.",
"Face: two dark eyes near the top (dark slimes: glowing eyes). Never a human face. Tiny slimes carry their eyes on two stalks, each a plain black dot. No white marks in any eye, and never a smile.",
"See-through: body fill lets the ground show; outline, face, shine, core and debris stay solid.",
"Debris fits the element (charcoal, shells, pebbles, leaves, bolts, bones, coins) and drifts inside as the slime moves.",
"Names: three syllables max, soft blobby sounds. Tiny ends in -i, giant ends in -oom (Emb, Embi, Emboom)."]
for r in rules: d.text((28,y),"-  "+r,fill=TXT,font=F3); y+=24
y+=14
img.crop((0,0,W,y)).save(sys.argv[1])
