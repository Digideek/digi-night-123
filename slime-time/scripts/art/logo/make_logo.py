"""Slime Time wordmark, drawn from scratch (no font): each letter is a few thick round strokes, then turned to goo."""
import sys, math, random
sys.path.insert(0,'/home/claude/digi-night-extract/slime-time/scripts/art/slimes')
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import make_slimes as M
LET={
 "S":[[(.86,.2),(.62,.06),(.32,.08),(.15,.27),(.3,.46),(.62,.55),(.84,.73),(.7,.93),(.4,.97),(.12,.82)]],
 "L":[[(.22,.05),(.22,.93),(.86,.93)]],
 "I":[[(.5,.06),(.5,.95)]],
 "M":[[(.12,.95),(.16,.08),(.5,.62),(.84,.08),(.88,.95)]],
 "E":[[(.82,.07),(.2,.07),(.2,.93),(.84,.93)],[(.2,.5),(.7,.5)]],
 "T":[[(.06,.08),(.94,.08)],[(.5,.08),(.5,.95)]],
}
WID={"S":.8,"L":.72,"I":.34,"M":1.0,"E":.74,"T":.82," ":.42}
def smooth(pts,n=10):
    if len(pts)<4: return pts
    out=[]; P=[pts[0]]+pts+[pts[-1]]
    for i in range(1,len(P)-2):
        for k in range(n):
            t=k/n; a,b,c,d=P[i-1],P[i],P[i+1],P[i+2]
            out.append(tuple(.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t**3) for j in (0,1)))
    out.append(pts[-1]); return out
def word_mask(text,h=44,stroke=13,gap=5,seed=1,stack=False,wobble=True,fat=0):
    """returns (mask, letter-index map) at pixel resolution"""
    rng=random.Random(seed); lines=text.split("|") if stack else [text]; stroke+=fat; gap+=fat*2+(1 if fat else 0)
    rows=[]
    for li,line in enumerate(lines):
        w=int(sum(WID[c]*h+gap for c in line))+stroke*2; im=Image.new("L",(w,h+stroke*2+30),0); ix=Image.new("L",im.size,0); d=ImageDraw.Draw(im); dx=ImageDraw.Draw(ix)
        x=stroke; k=0; before=sum(len(l.replace(" ","")) for l in lines[:li])      # letters on the lines above: colours carry on
        for c in line:
            if c==" ": x+=WID[c]*h; continue
            k+=1; lw=WID[c]*h; oy=stroke+(rng.uniform(-3,3) if wobble else 0); rot=rng.uniform(-.07,.07) if wobble else 0
            for st in LET[c]:
                pts=[]
                for (u,v) in smooth(st):
                    px,py=(u-.5)*lw,(v-.5)*h; px,py=px*math.cos(rot)-py*math.sin(rot),px*math.sin(rot)+py*math.cos(rot)
                    pts.append((x+lw/2+px,oy+h/2+py))
                for dr,val in ((d,255),(dx,k+before)):
                    dr.line(pts,fill=val,width=stroke,joint="curve")
                    for p in (pts[0],pts[-1]): dr.ellipse((p[0]-stroke/2,p[1]-stroke/2,p[0]+stroke/2,p[1]+stroke/2),fill=val)
            x+=lw+gap
        rows.append((np.array(im)>127,np.array(ix)))
    W=max(r[0].shape[1] for r in rows); LAP=34 if len(rows)>1 else 22; Ht=sum(r[0].shape[0]-LAP for r in rows)+LAP
    m=np.zeros((Ht,W),bool); idx=np.zeros((Ht,W),int); y=0
    for a,b in rows:
        ox=(W-a.shape[1])//2; m[y:y+a.shape[0],ox:ox+a.shape[1]]|=a; idx[y:y+a.shape[0],ox:ox+a.shape[1]]=np.maximum(idx[y:y+a.shape[0],ox:ox+a.shape[1]],b); y+=a.shape[0]-LAP
    return m,idx
def drips(m,idx,seed=2,n=9,maxlen=16):
    rng=random.Random(seed); H,W=m.shape; out=m.copy(); xs=np.where(m.any(0))[0]
    for _ in range(n):
        x=rng.choice(list(xs)); col=np.where(m[:,x])[0]
        if not len(col): continue
        y0=col[-1]; L=rng.randint(4,maxlen); w=rng.choice([2,3,3,4]); k=idx[y0,x]
        for y in range(y0,min(H-3,y0+L)): out[y,x-w//2:x-w//2+w]=True; idx[y,x-w//2:x-w//2+w]=k
        yy=min(H-4,y0+L); r=w//2+1
        Y,X=np.ogrid[:H,:W]; blob=(X-(x-w//2+w/2-.5))**2+(Y-yy)**2<=r*r+1; out|=blob; idx[blob]=k
    return out,idx
def shrink(m,n): return ndi.binary_erosion(m,iterations=n) if n else m
ORDER=["fire","water","earth","wind","lightning","poison","ice","light","dark"]
def element_fx(img,m,idx,rng):
    """Dress each letter as its element (Dec 1, Isaac): lava, clear water, rock, wind, a bolt, acid, ice, light, shadow.
    Paints inside the letters and returns (mask, colours) of the bits that stick out of them (flames, icicles, grass...)."""
    H,W=m.shape; ys,xs=np.mgrid[0:H,0:W]; ext=np.zeros((H,W),bool); ecol=np.zeros((H,W,3),np.uint8)
    C=lambda h: np.array(M.hx(h),np.uint8)
    def put(mask,col): img[...,:3]=np.where(mask[...,None],C(col) if isinstance(col,str) else col,img[...,:3])
    def out(mask,col):
        mm=mask&~m; ext[mm]=True; ecol[mm]=C(col)
    def ring(Lm,n,r,edge,glint,inside=3):
        deep=shrink(Lm,inside+r); py,px=np.where(deep)
        for _ in range(n):
            if not len(py): return
            j=rng.randrange(len(py)); d2=(ys-py[j])**2+(xs-px[j])**2
            put((d2<=r*r+1)&(d2>=(r-1)*(r-1))&Lm,edge); put((ys==py[j]-r+1)&(xs==px[j]-r+1)&Lm,glint)
    for k in sorted(set(idx[m].tolist())):
        if k<=0: continue
        el=ORDER[(k-1)%9]; Lm=m&(idx==k); inn=shrink(Lm,2); top=Lm&~np.roll(Lm,1,0); bot=Lm&~np.roll(Lm,-1,0)
        cols=np.where(Lm.any(0))[0]
        if el=="fire":            # molten: a dark crust split by glowing cracks, flames licking off the top
            crust=inn&(((xs*3+ys*5)//7+(xs//5))%3==0); put(crust,"b8300f")
            v=np.abs(np.sin(xs*.55+np.sin(ys*.42)*2.1)+np.cos(ys*.5+xs*.23))
            put(inn&(v<.34),"ff9a1a"); put(shrink(Lm,3)&(v<.15),"ffe95a")
            for x in cols[::1]:
                ty=np.where(top[:,x])[0]
                if not len(ty): continue
                hgt=int(2+3.5*(1+np.sin(x*.9)+.6*np.sin(x*2.3+1)))
                for t in range(max(0,hgt)):
                    y=ty[0]-1-t
                    if y<1: break
                    if (x+t)%2==0 or t<2: ext[y,x]|=not m[y,x]; ecol[y,x]=C("ffe95a") if t<hgt*.35 else (C("ff9a1a") if t<hgt*.75 else C("f4551a"))
        elif el=="water":         # clear: you can see into it; a pale heart, bubbles, a ripple of light
            put(shrink(Lm,4),"7fbcff"); put(shrink(Lm,6),"b4dcff")
            put(inn&(np.abs(np.sin(xs*.35)*2.2+ys%11-5)<.9),"e6f4ff")
            ring(Lm,5,2,"e6f4ff","ffffff")
        elif el=="earth":         # rock: cracks and pebbles, moss and a tuft of grass on top
            v=np.abs(np.sin(xs*.9+ys*.31)*1.6+np.cos(ys*.77-xs*.4))
            put(inn&(v<.16),"5a3d1e"); put(inn&((xs*7+ys*11)%37<2),"d2a968"); put(inn&((xs*5+ys*13)%41<2),"6b4a26")
            put(top|(np.roll(top,1,0)&Lm),"5fae2e")
            for x in cols[::2]:
                ty=np.where(top[:,x])[0]
                if len(ty) and (x*7)%5<3:
                    for t in range(1+(x*3)%3): 
                        if ty[0]-1-t>0: ext[ty[0]-1-t,x]|=not m[ty[0]-1-t,x]; ecol[ty[0]-1-t,x]=C("7fd13a") if t else C("4f9a26")
        elif el=="wind":          # air: pale curls running through it and streaming off its side
            v=np.abs(np.sin(xs*.28+np.sin(ys*.3)*1.8)*3+ (ys%9)-4)
            put(inn&(v<.8),"ffffff"); put(inn&(np.abs(v-2)<.5),"eef7b0")
            x1=cols[-1]
            for j,yy in enumerate(np.where(Lm.any(1))[0][4::9]):
                for t in range(3,9+ (j%2)*3):
                    y=int(yy+np.sin(t*.9+j)*1.6)
                    if 0<y<H and x1+t<W: ext[y,x1+t]|=not m[y,x1+t]; ecol[y,x1+t]=C("f4fbd0")
        elif el=="lightning":     # a bolt runs right through it, with sparks jumping off
            rows=np.where(Lm.any(1))[0]; x=int(cols.mean())+3
            for y in rows:
                seg=(y-rows[0])//6; x+= (-2 if seg%2 else 1)
                bolt=(ys==y)&(np.abs(xs-x)<=1)&Lm; put(bolt,"ffe94a"); put((ys==y)&(xs==x)&Lm,"ffffff")
            for _ in range(6):
                y=rng.choice(list(rows)); x=rng.choice([cols[0]-3,cols[-1]+3,cols[0]-5,cols[-1]+4])
                for dy,dx in ((0,0),(-1,0),(1,0),(0,-1),(0,1)):
                    if 0<y+dy<H and 0<x+dx<W: ext[y+dy,x+dx]|=not m[y+dy,x+dx]; ecol[y+dy,x+dx]=C("ffe94a")
        elif el=="poison":        # acid: sickly bright, bubbling, with dark toxic blotches and fumes coming off
            put(shrink(Lm,3)&(((xs//3)*5+(ys//3)*7)%11<3),"5f9a12"); put(shrink(Lm,4)&(((xs//2)*3+(ys//2)*5)%23<2),"e8ff5a")
            ring(Lm,7,2,"3f6a10","f4ffb0",2); ring(Lm,3,3,"3f6a10","f4ffb0",2)
            for j,x in enumerate(cols[3::7]):
                ty=np.where(top[:,x])[0]
                if not len(ty): continue
                y0=ty[0]-4-(j%3)*3; d2=(ys-y0)**2+(xs-x)**2; r=1+(j%2)
                out((d2<=r*r+1)&(d2>=(r-1)*(r-1)-.5),"c8f04a")
        elif el=="ice":           # frozen: hard slanted facets, frost, and icicles hanging off the bottom
            put(inn&((xs+ys)%11<3),"e8f6ff"); put(inn&((xs-ys)%17<1),"ffffff"); put(shrink(Lm,3)&((xs*2+ys)%13==0),"5aa4dc")
            deep=shrink(Lm,4); py,px=np.where(deep)
            for _ in range(5):
                if not len(py): break
                j=rng.randrange(len(py)); put(((ys==py[j])&(np.abs(xs-px[j])<=1))|((xs==px[j])&(np.abs(ys-py[j])<=1)),"ffffff")
            for j,x in enumerate(cols[2::4]):
                by=np.where(bot[:,x])[0]
                if not len(by): continue
                L_=3+(j*5)%6
                for t in range(L_):
                    w=1 if t>L_*.45 else 2
                    for dx in range(w):
                        y=by[-1]+1+t
                        if y<H-1 and x+dx<W: ext[y,x+dx]|=not m[y,x+dx]; ecol[y,x+dx]=C("e8f6ff") if dx==0 else C("9ad8fa")
        elif el=="light":         # it shines: a white-hot heart and little stars twinkling round it
            put(shrink(Lm,4),"fff6c8"); put(shrink(Lm,6),"ffffff")
            rows=np.where(Lm.any(1))[0]
            for j in range(7):
                y=rng.choice(list(rows))-2; x=rng.choice([cols[0]-4,cols[-1]+4,int(cols.mean()),cols[0]+3,cols[-1]-3]); 
                if m[min(H-1,max(0,y)),min(W-1,max(0,x))]: y=rows[0]-5-(j%3)*2
                for dy,dx in ((0,0),(-1,0),(1,0),(0,-1),(0,1),(-2,0),(2,0),(0,-2),(0,2)):
                    if 0<y+dy<H and 0<x+dx<W: ext[y+dy,x+dx]|=not m[y+dy,x+dx]; ecol[y+dy,x+dx]=C("ffffff") if abs(dy)+abs(dx)<2 else C("ffe27a")
        elif el=="dark":          # shadow: a glowing violet rim, pinpoint stars inside, wisps of dark rising off it
            put(Lm&~shrink(Lm,2)&~np.roll(np.roll(Lm,-2,0),-2,1)^False & Lm&~shrink(Lm,2),"b455ff")
            put(shrink(Lm,3),"3a2468"); put(shrink(Lm,4)&((xs*11+ys*17)%47<1),"f0c8ff"); put(shrink(Lm,4)&((xs*13+ys*7)%53<1),"ff6ad8")
            for j,x in enumerate(cols[2::6]):
                ty=np.where(top[:,x])[0]
                if not len(ty): continue
                for t in range(2,7+(j%3)*2):
                    y=ty[0]-t; xx=int(x+np.sin(t*.8+j)*1.5)
                    if y>0 and 0<xx<W and t%3!=0: ext[y,xx]|=not m[y,xx]; ecol[y,xx]=C("7a4ad0") if t<5 else C("5a3894")
    return ext&~m,ecol
def paint(m,idx,fill,outline,scale=4,white=0,juicy=False,specks=None,fx=False):
    """fill(y,x arrays, idx) -> (shadow, body, light) rgb arrays per pixel"""
    H,W=m.shape; ys,xs=np.mgrid[0:H,0:W]; sh,ba,li=fill(ys,xs,idx)
    img=np.zeros((H,W,4),np.uint8); img[...,:3]=ba; img[...,3]=np.where(m,255,0)
    inner=shrink(m,2)
    low=m&~np.roll(np.roll(m,-3,0),-3,1)           # lower-right rim: shadow
    img[...,:3]=np.where(low[...,None],sh,img[...,:3])
    hi=inner&~np.roll(np.roll(inner,3,0),2,1)       # upper-left rim inside: light
    img[...,:3]=np.where((hi&m)[...,None],li,img[...,:3])
    gl=shrink(m,3)&~np.roll(shrink(m,3),2,0)&(np.roll(m,5,0))&(xs%19<9)   # broken white shine near the tops
    img[...,:3]=np.where(gl[...,None],(255,255,255),img[...,:3])
    if juicy:
        # juicier: a fat band of light down the upper-left of every stroke, a darker belly, and round wet shines
        inner1=shrink(m,1); band=inner1&~np.roll(np.roll(inner1,5,0),4,1)
        img[...,:3]=np.where((band&m)[...,None],li,img[...,:3])
        belly=m&~np.roll(np.roll(m,-5,0),-4,1)
        img[...,:3]=np.where(belly[...,None],sh,img[...,:3])
        core=shrink(m,3); shine=core&~np.roll(np.roll(core,3,0),2,1)&((xs+ys*2)%23<12)
        img[...,:3]=np.where(shine[...,None],(255,255,255),img[...,:3])
    if specks:
        rng=random.Random(11); deep=shrink(m,4)
        for k in sorted(set(idx[m].tolist())):
            if k<=0: continue
            py,px=np.where(deep&(idx==k)); col=M.hx(specks[(k-1)%len(specks)])
            for _ in range(min(7,len(py)//40+3)):
                if not len(py): break
                j=rng.randrange(len(py)); y0,x0=py[j],px[j]
                img[y0:y0+2,x0:x0+2,:3]=col
                if rng.random()<.4: img[y0+1:y0+2,x0+2:x0+3,:3]=col
    ext=None
    if fx:
        ext,ecol=element_fx(img,m,idx,random.Random(5))
        if juicy:        # the wet shine goes back on top of the element dressing
            core=shrink(m,3); shine=core&~np.roll(np.roll(core,3,0),2,1)&((xs+ys*2)%23<12)
            img[...,:3]=np.where(shine[...,None],(255,255,255),img[...,:3])
    out=ndi.binary_dilation(m,iterations=2)&~m
    full=np.zeros((H,W,4),np.uint8); full[...]=img
    if ext is not None:
        full[ext,:3]=ecol[ext]; full[ext,3]=255; out&=~ext
    full[out]=(*outline,255)
    if white:
        ow=ndi.binary_dilation(m,iterations=2+white)&~ndi.binary_dilation(m,iterations=2)
        full[ow]=(255,255,255,255)
    im=Image.fromarray(full,"RGBA"); bb=im.getbbox(); im=im.crop(bb)
    return im.resize((im.width*scale,im.height*scale),Image.NEAREST)
def tones(hexs):
    r,g,b=M.hx(hexs); return (int(r*.7),int(g*.66),int(b*.75)),(r,g,b),tuple(int(v+(255-v)*.45) for v in (r,g,b))
# the nine slime colours turned up: brighter and more saturated than the sprites', so the name pops
# fire, water, earth, wind, lightning, poison, ice, light, dark: the sprites' own hues, kept rich
ELEM=["e8431a","2f80f0","a8773a","cfe86a","9b45ff","9be01e","9ad8fa","ffe27a","5a3894"]
# and a few specks in each letter, the way the slimes carry them: embers, bubbles, pebbles, streaks, sparks...
SPECK=["ffd23a","bfe2ff","5e4322","ffffff","ffe94a","3f6a10","ffffff","ffffff","d86bff"]
POP=["ff4b1f","1f8bff","ffb21a","7dff3a","b03cff","3ddc2e","35d8ff","ffe94a","ff3fa8"]
def flat(col):
    s,b,l=tones(col)
    def f(ys,xs,idx): z=np.zeros(ys.shape+(3,),np.uint8); return z+np.array(s,np.uint8),z+np.array(b,np.uint8),z+np.array(l,np.uint8)
    return f
def per_letter(cols):
    T=np.array([tones(c) for c in cols],np.uint8)
    def f(ys,xs,idx): k=(np.maximum(idx,1)-1)%len(cols); return T[k,0],T[k,1],T[k,2]
    return f
def swirl(name):
    sw=M.SWIRLS[name]; T=np.array([M.swirl_tones(c) for c in sw["cols"]],np.uint8)
    def f(ys,xs,idx): k=M.swirl_index(xs/60.0-2,ys/40.0,0.15,len(sw["cols"]),sw["bands"]*1.2); return T[k,0],T[k,1],T[k,2]
    return f
def split(top,bot):
    a,b=tones(top),tones(bot)
    def f(ys,xs,idx):
        cut=(ys<(ys.max()*.42+3*np.sin(xs/7.0))); z=lambda i: np.where(cut[...,None],np.array(a[i],np.uint8),np.array(b[i],np.uint8)).astype(np.uint8)
        return z(0),z(1),z(2)
    return f
ELC=["f0621c","3f8cf0","84793a","eef08e","9b45ff","93c021","b4dcf8","fff1b8","4a2f72"]
def build(kind,text="SLIME TIME",stack=False,scale=4):
    m,idx=word_mask(text,stack=stack,seed={"goo":3,"sherbet":5,"nine":7,"badge":9,"pop":7,"elements":7}[kind])
    if kind=="goo":
        m,idx=drips(m,idx,seed=4,n=11); return paint(m,idx,flat("7ed321"),(22,60,18),scale)
    if kind=="sherbet":
        m,idx=drips(m,idx,seed=6,n=7,maxlen=11); return paint(m,idx,swirl("sherbet"),(122,47,74),scale,white=2)
    if kind=="nine":
        m,idx=drips(m,idx,seed=8,n=8,maxlen=12); return paint(m,idx,per_letter(ELC),(30,24,48),scale)
    if kind=="elements":  # the pick, second pass (Dec 1): each letter is one element, in that element's own colour
        m,idx=word_mask(text,stack=stack,seed=7,fat=3)
        m,idx=drips(m,idx,seed=21,n=3,maxlen=13)
        return paint(m,idx,per_letter(ELEM),(24,18,44),scale,juicy=True,fx=True)
    if kind=="pop":       # the pick (Dec 1): nine colours turned up, fat juicy letters, only three drips
        m,idx=word_mask(text,stack=stack,seed=7,fat=3)
        m,idx=drips(m,idx,seed=21,n=3,maxlen=13); return paint(m,idx,per_letter(POP),(24,18,44),scale,juicy=True)
    if kind=="badge":
        m,idx=drips(m,idx,seed=10,n=6,maxlen=9); return paint(m,idx,split("b6f03a","2bc48a"),(14,54,58),scale,white=3)
if __name__=="__main__":
    from PIL import ImageFont
    F=ImageFont.load_default(size=26); F2=ImageFont.load_default(size=18)
    opts=[("1  GOO GREEN","one colour, heavy drips: the classic slime look","goo",False),("2  SHERBET","the rainbow sherbet swirl, white rim like a sticker","sherbet",False),
          ("3  NINE ELEMENTS","every letter a different slime colour","nine",False),("4  STACKED BADGE","two lines, lime over teal, thick white rim: fits a square icon","badge",True)]
    ims=[(a,b,build(k,"SLIME|TIME" if st else "SLIME TIME",st)) for a,b,k,st in opts]
    W=1500; H=sum(im.height+110 for _,_,im in ims)+30; sheet=Image.new("RGB",(W,H),(26,30,40)); d=ImageDraw.Draw(sheet); y=20
    for i,(a,b,im) in enumerate(ims):
        bg=[(26,30,40),(74,112,58),(244,240,230),(40,30,60)][i]
        d.rectangle((0,y+52,W,y+im.height+96),fill=bg); d.text((24,y),a,fill=(255,236,150),font=F); d.text((330,y+8),b,fill=(200,206,220),font=F2)
        sheet.paste(im,((W-im.width)//2,y+74),im); y+=im.height+110
    sheet.save('/home/claude/work/slime-time-logo-ideas.png'); print(sheet.size)
    for a,b,k,st in opts: build(k,"SLIME|TIME" if st else "SLIME TIME",st).save('/home/claude/work/logo/logo_%s.png'%k)
