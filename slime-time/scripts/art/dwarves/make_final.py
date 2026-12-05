from PIL import Image, ImageDraw, ImageFont
W,H=56,54
OUT=(26,22,34,255)
def hx(h,a=255): h=h.lstrip('#'); return (int(h[0:2],16),int(h[2:4],16),int(h[4:6],16),a)
class C:
    def __init__(s): s.p={}
    def px(s,x,y,c):
        if 0<=x<W and 0<=y<H: s.p[(x,y)]=hx(c) if isinstance(c,str) else c
    def rect(s,x0,y0,x1,y1,c):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1): s.px(x,y,c)
    def ell(s,cx,cy,rx,ry,c):
        for y in range(int(cy-ry)-1,int(cy+ry)+2):
            for x in range(int(cx-rx)-1,int(cx+rx)+2):
                if ((x-cx)/rx)**2+((y-cy)/ry)**2<=1.0: s.px(x,y,c)
    def line(s,x0,y0,x1,y1,c,w=1):
        n=max(abs(x1-x0),abs(y1-y0),1)
        for i in range(n+1):
            x=round(x0+(x1-x0)*i/n); y=round(y0+(y1-y0)*i/n)
            for dx in range(w):
                s.px(x+dx,y,c)
    def img(s):
        im=Image.new('RGBA',(W,H),(0,0,0,0)); P=im.load()
        for (x,y),c in s.p.items(): P[x,y]=c
        def has(x,y): return 0<=x<W and 0<=y<H and P[x,y][3]>0
        def tone(c,k): return tuple(max(0,min(255,int(v*k))) for v in c[:3])+(255,)
        O=im.copy(); Q=O.load()
        for y in range(H):
            for x in range(W):
                if has(x,y):
                    c=P[x,y]
                    if not has(x,y-1) or not has(x-1,y): Q[x,y]=tone(c,1.18)          # rim light, top-left
                    elif not has(x,y+1) or not has(x+1,y): Q[x,y]=tone(c,0.78)      # shadow side
        R=O.copy(); T=R.load()
        for y in range(H):
            for x in range(W):
                if not has(x,y):
                    nb=[P[x+dx,y+dy] for dx,dy in((1,0),(-1,0),(0,1),(0,-1)) if has(x+dx,y+dy)]
                    if nb:
                        c=nb[0]; T[x,y]=(max(10,int(c[0]*0.22)),max(8,int(c[1]*0.2)),max(16,int(c[2]*0.26)),255)
        return R
SKIN=[('#f2c49a','#d89a6e','#fbdcbc'),('#c98a5a','#a06a40','#e0a878'),('#8a5a3a','#6a4028','#a8724c')]
def dwarf(d):
    c=C(); sk,skd,skl=d['skin']; a0,a1,a2=d['armor']; b0,b1,b2=d['beard']; h0,h1,h2=d['helm']
    # back weapon / bow behind
    if d['wep']=='bow':
        # bow held left (viewer left), quiver on back
        c.rect(30,20,33,32,'#7a4a24'); c.rect(31,17,32,20,'#e8e0c8'); c.px(30,17,'#c84a3a'); c.px(33,17,'#c84a3a'); c.px(32,16,'#c84a3a')
    # legs & boots
    c.rect(16,40,20,44,a1); c.rect(25,40,29,44,a1)
    c.rect(15,45,21,48,d['boot'][0]); c.rect(24,45,30,48,d['boot'][0]); c.rect(15,48,21,48,d['boot'][1]); c.rect(24,48,30,48,d['boot'][1]); c.rect(16,45,18,45,d['boot'][2]); c.rect(25,45,27,45,d['boot'][2])
    # body
    c.ell(22.5,33,10.5,9,a0); c.rect(13,32,32,40,a0)
    c.rect(13,36,32,40,a1)            # lower shade
    c.rect(15,28,19,30,a2)            # highlight
    if d.get('plate'): c.rect(18,29,27,35,a2); c.rect(19,30,26,34,'#d8dce4'); c.rect(19,34,26,34,'#9aa2b0')
    # belt
    c.rect(13,37,32,38,'#4a2e1a'); c.rect(21,36,24,39,'#e8c050'); c.rect(22,37,23,38,'#a8802a')
    # arms
    c.ell(11.5,33,3,5,a0); c.ell(33.5,33,3,5,a0); c.rect(9,36,13,37,a1); c.rect(32,36,36,37,a1)
    c.ell(11,38.5,2.6,2.4,sk); c.ell(34,38.5,2.6,2.4,sk)   # hands
    # head
    c.ell(22.5,20,8.5,8,sk); c.rect(15,21,30,24,skd); c.ell(22.5,19,8,7,sk)
    c.rect(17,14,20,15,skl)
    c.ell(13.8,21,1.6,2.2,skd); c.ell(31.2,21,1.6,2.2,skd)   # ears
    # beard
    st=d['bstyle']
    if st=='long':
        c.ell(22.5,27,9.5,6.5,b0); c.ell(22.5,32,7,6,b0); c.ell(22.5,36,4.5,4,b0); c.rect(18,26,21,33,b2); c.rect(24,30,27,37,b1)
    elif st=='braid':
        c.ell(22.5,26.5,9,5.5,b0); c.ell(19,33,2.6,5,b0); c.ell(26,33,2.6,5,b0); c.px(19,38,'#e8c050'); c.px(26,38,'#e8c050'); c.rect(18,38,20,38,'#e8c050'); c.rect(25,38,27,38,'#e8c050'); c.ell(19,40.5,1.8,2,b0); c.ell(26,40.5,1.8,2,b0); c.rect(17,25,20,28,b2)
    elif st=='fork':
        c.ell(22.5,27,9.5,6,b0); c.ell(18.5,33,3.5,5.5,b0); c.ell(26.5,33,3.5,5.5,b0); c.px(22,33,(0,0,0,0)); c.rect(17,25,20,29,b2); c.rect(26,31,28,36,b1)
    elif st=='bushy':
        for (x,y,r) in [(16,27,4),(22.5,28,6),(29,27,4),(19,32,4),(26,32,4),(22.5,34,4)]: c.ell(x,y,r,r*0.9,b0)
        c.rect(17,25,20,27,b2); c.rect(25,32,27,35,b1)
    # moustache + mouth line
    c.ell(19.5,23.5,3.6,1.8,b1); c.ell(25.5,23.5,3.6,1.8,b1); c.rect(19,22,26,22,b2)
    # nose
    c.ell(22.5,20.5,2.2,2,skd); c.rect(22,19,22,19,skl)
    # eyes: brows + eyes (angry, plain-jane determined)
    c.rect(17,16,20,16,b1); c.rect(25,16,28,16,b1); c.px(20,17,b1); c.px(25,17,b1)
    c.rect(17,18,19,19,'#ffffff'); c.rect(25,18,27,19,'#ffffff'); c.rect(18,18,19,19,'#1a1622'); c.rect(26,18,27,19,'#1a1622'); c.px(18,18,'#5a5a6a'); c.px(26,18,'#5a5a6a')
    # helmet
    ht=d['htype']
    if ht=='horned':
        c.ell(22.5,14,9.5,6.5,h0); c.rect(13,14,32,16,h1); c.rect(13,14,32,14,h2); c.rect(21,7,23,16,h2); c.ell(18,11,2,1.5,h2)
        for i in range(6): c.px(12-i//2,13-i,'#f0e6d0'); c.px(13-i//2,13-i,'#f0e6d0'); c.px(33+i//2,13-i,'#f0e6d0'); c.px(32+i//2,13-i,'#f0e6d0')
        c.px(10,8,'#d8ccb0'); c.px(35,8,'#d8ccb0')
        for x in range(14,32,3): c.px(x,15,'#e8e8f0')
    elif ht=='cap':
        c.ell(22.5,14,9,6,h0); c.rect(13,15,32,16,h1); c.ell(19,11,2.5,1.8,h2); c.rect(22,8,23,8,h2); c.rect(21,7,24,7,h1)
        c.rect(20,15,25,18,h1)   # nose guard
        c.rect(21,15,24,17,h2)
    elif ht=='hood':
        c.ell(22.5,15,10.5,8,h0); c.rect(12,15,14,26,h0); c.rect(31,15,33,26,h0); c.ell(22.5,19.5,7.5,6,sk); c.ell(19,10,2.5,1.8,h2); c.rect(12,22,14,26,h1); c.rect(31,22,33,26,h1)
        c.rect(17,16,20,16,b1); c.rect(25,16,28,16,b1); c.rect(17,18,19,19,'#ffffff'); c.rect(25,18,27,19,'#ffffff'); c.rect(18,18,19,19,'#1a1622'); c.rect(26,18,27,19,'#1a1622'); c.px(18,18,'#5a5a6a'); c.px(26,18,'#5a5a6a')
        c.ell(22.5,20.5,2.2,2,skd)
        c.ell(19.5,23.5,3.6,1.8,b1); c.ell(25.5,23.5,3.6,1.8,b1)
        c.ell(22.5,27,8,5,b0) if st!='braid' else None
    elif ht=='band':
        c.ell(22.5,14.5,8.5,5.5,b0); c.rect(14,14,31,16,h0); c.rect(14,14,31,14,h2); c.rect(14,16,31,16,h1); c.px(31,17,h0); c.px(32,18,h0); c.px(32,19,h1)
    elif ht=='pot':
        c.rect(13,9,32,15,h0); c.rect(12,15,33,16,h1); c.rect(14,9,17,14,h2); c.rect(13,9,32,9,h2)
        for x in (15,20,25,30): c.px(x,12,'#e8c050')
    if ht in ('band','cap'):
        if ht=='band': c.ell(22.5,18,7,3,sk)
        else: c.rect(15,17,30,20,sk); c.rect(21,17,24,18,h1)
        c.rect(17,17,20,17,b1); c.rect(25,17,28,17,b1)
        c.rect(17,18,19,19,'#ffffff'); c.rect(25,18,27,19,'#ffffff'); c.rect(18,18,19,19,'#1a1622'); c.rect(26,18,27,19,'#1a1622'); c.px(18,18,'#5a5a6a'); c.px(26,18,'#5a5a6a')
        c.ell(22.5,20.5,2.2,2,skd)
    X=d.get('extra',())
    if 'pauldron' in X:
        pc=d['pc']
        c.ell(11.5,29,4.5,3.2,pc[0]); c.ell(33.5,29,4.5,3.2,pc[0]); c.rect(8,30,15,31,pc[1]); c.rect(30,30,37,31,pc[1])
        c.ell(10.5,28,1.8,1,pc[2]); c.ell(32.5,28,1.8,1,pc[2])
        for x in (9,12,15): c.px(x,30,'#e8c050')
        for x in (31,34,37): c.px(x,30,'#e8c050')
    if 'strands' in X:
        for x,y0,y1 in ((19,27,33),(22,29,37),(25,27,34)): c.line(x,y0,x,y1,b1)
        c.px(21,36,'#e8c050'); c.px(22,37,'#e8c050'); c.px(23,36,'#e8c050')
    if 'mail' in X:
        for x in range(14,32):
            c.px(x,39+(x%2),'#9aa2b0'); c.px(x,40-(x%2),'#6a7282')
    if 'pouch' in X:
        c.rect(27,37,30,41,'#6a4222'); c.rect(27,37,30,37,'#8a5a32'); c.px(28,39,'#e8c050')
    if 'emblem' in X:
        c.ell(22.5,31.5,2.6,2.6,'#e8c050'); c.ell(22.5,31.5,1.4,1.4,d['armor'][1]); c.px(22,30,'#fff4c0')
    if 'quiver' in X:
        c.rect(9,34,12,42,'#5a3a22'); c.rect(9,34,12,34,'#7a5432'); c.px(9,33,'#c8ccd8'); c.px(11,32,'#c8ccd8'); c.px(10,33,'#e8c050')
    # weapon in front
    w=d['wep']; wc=d['wepc']
    if w=='axe':
        c.line(35,44,38,14,'#7a4a24',2); c.rect(36,24,38,25,'#4a2e1a')
        if d.get('axe')=='grand':
            c.line(35,46,38,10,'#6a3e1e',2); 
            for yy in (28,31,34): c.rect(36,yy,38,yy,'#c8a878')
            c.ell(43,15,6,8,wc[0]); c.rect(38,11,40,20,wc[1]); c.ell(41,15,3,5,wc[1])
            c.line(48,8,49,22,wc[2]); c.line(47,8,48,22,wc[2]); c.px(48,7,wc[2]); c.px(48,23,wc[2])
            c.rect(37,8,39,9,wc[2]); c.px(38,7,wc[2]); c.px(43,12,'#ffffff')
        elif d.get('axe')=='double':
            c.ell(38,15,6,5.5,wc[0]); c.rect(37,10,39,20,wc[1]); c.ell(33,15,1.5,4,wc[2]); c.ell(43,15,1.5,4,wc[2])
        elif d.get('axe')=='beard':
            c.rect(39,12,44,15,wc[0]); c.ell(43,17,3,5,wc[0]); c.rect(45,13,45,21,wc[2]); c.rect(39,12,44,12,wc[2])
        else:
            c.ell(42,16,4.5,6,wc[0]); c.rect(38,13,40,19,wc[1]); c.rect(46,12,46,20,wc[2]); c.rect(45,11,45,21,wc[2])
        c.ell(34,38.5,2.6,2.4,sk)
    elif w=='bow':
        # bow in viewer-left hand
        col=wc[0]
        pts=[(8,22),(6,25),(5,29),(5,33),(5,37),(6,41),(8,44)]
        for i in range(len(pts)-1): c.line(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],col,2)
        c.line(9,22,9,44,'#e8e0c8')
        c.rect(5,31,7,34,wc[1])
        if d.get('arrow'): c.line(9,33,20,33,'#a8742c'); c.px(21,33,'#c8ccd8'); c.px(22,33,'#c8ccd8'); c.px(9,32,'#c84a3a'); c.px(9,34,'#c84a3a')
        c.ell(11,38.5,2.6,2.4,sk); c.ell(8,33,2.3,2.2,sk)
    elif w=='xbow':
        wood,metal,acc=wc
        if d.get('xb')=='arbalest':
            # a big steel arbalest held at the hip, aimed right: thick stock, curved steel prod, stirrup, crank, a loaded bolt
            c.rect(14,32,41,36,wood); c.rect(14,32,41,32,'#a8784a'); c.rect(12,33,16,39,wood); c.rect(12,38,16,39,'#4a2a14')
            for xx in (20,28,36): c.rect(xx,32,xx+1,36,metal)
            c.rect(23,36,25,40,metal); c.px(24,41,metal)                                  # trigger
            c.rect(15,30,18,31,metal); c.rect(14,29,16,29,acc); c.ell(15,28,1.6,1.6,acc)   # crank
            pts=[(40,21),(42,23),(44,26),(45,30),(45,34),(45,38),(44,42),(42,45),(40,47)]
            for i in range(len(pts)-1): c.line(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],metal,3)
            for i in range(len(pts)-1): c.line(pts[i][0]+1,pts[i][1],pts[i+1][0]+1,pts[i+1][1],'#c8ccd8',1)
            c.rect(39,20,41,22,acc); c.rect(39,46,41,48,acc)
            c.line(39,22,31,34,'#f4ecd4'); c.line(39,46,31,34,'#f4ecd4')
            c.rect(46,32,48,36,metal); c.rect(48,33,50,35,metal); c.px(50,32,metal); c.px(50,36,metal)   # stirrup
            c.line(26,31,50,31,'#7a4a24'); c.rect(51,30,52,32,'#d8dce4'); c.px(53,31,'#d8dce4'); c.px(26,30,acc); c.px(26,32,acc); c.px(27,30,acc); c.px(27,32,acc)
            c.ell(17,36,2.8,2.6,sk); c.ell(31,37,2.8,2.6,sk)
            return c.img()
        if d.get('xb')=='heavy':
            c.rect(16,33,40,35,wood); c.rect(16,35,20,37,wood); c.rect(16,33,40,33,acc)
            c.line(39,24,42,29,metal,2); c.line(42,29,42,39,metal,2); c.line(42,39,39,44,metal,2)
            c.line(39,24,35,34,'#e8e0c8'); c.line(39,44,35,34,'#e8e0c8')
            c.rect(36,30,38,38,metal); c.px(26,36,acc); c.rect(25,36,27,38,metal)
        elif d.get('xb')=='repeater':
            c.rect(17,33,39,35,wood); c.rect(17,35,20,37,wood); c.rect(24,27,33,32,wood); c.rect(24,27,33,27,acc); c.rect(25,28,32,28,metal)
            c.line(38,26,41,30,metal); c.line(41,30,41,38,metal); c.line(41,38,38,42,metal)
            c.line(38,26,34,34,'#e8e0c8'); c.line(38,42,34,34,'#e8e0c8')
        else:
            c.rect(17,33,39,34,wood); c.rect(17,34,20,36,wood); c.px(28,35,metal); c.rect(27,35,29,37,metal)
            c.line(38,27,40,31,metal); c.line(40,31,40,36,metal); c.line(40,36,38,40,metal)
            c.line(38,27,34,33,'#e8e0c8'); c.line(38,40,34,34,'#e8e0c8')
        c.line(28,32,44,32,'#a8742c'); c.px(45,32,'#c8ccd8'); c.px(46,32,'#c8ccd8'); c.px(28,31,acc); c.px(28,33,acc)
        c.ell(18,35.5,2.6,2.4,sk); c.ell(30,35.5,2.6,2.4,sk)
    elif w=='hammer':
        c.line(36,44,38,(10 if d.get('ham')=='maul' else 16),'#7a4a24',2); c.rect(36,30,38,31,'#4a2e1a')
        if d.get('ham')=='warspike':
            c.line(36,46,38,12,'#6a3e1e',2)
            for yy in (26,29,32): c.rect(36,yy,38,yy,'#c8a878')
            c.rect(33,8,44,17,wc[0]); c.rect(33,8,44,9,wc[2]); c.rect(33,16,44,17,wc[1]); c.rect(33,11,44,11,'#e8c050'); c.rect(33,14,44,14,'#e8c050')
            c.rect(30,10,32,15,wc[1]); c.rect(28,11,29,14,wc[1])           # flat face
            c.rect(45,10,47,15,wc[0]); c.rect(48,11,49,14,wc[0]); c.rect(50,12,51,13,wc[2])   # spike
            c.rect(37,5,40,7,wc[0]); c.rect(38,3,39,4,wc[2])                # top spike
            c.px(35,9,'#ffffff')
        elif d.get('ham')=='maul':
            c.rect(34,3,46,10,wc[0]); c.rect(34,3,46,4,wc[2]); c.rect(34,9,46,10,wc[1]); c.rect(38,5,42,8,wc[3])
        elif d.get('ham')=='spike':
            c.rect(34,10,42,17,wc[0]); c.rect(34,10,42,11,wc[2]); c.rect(43,12,45,15,wc[1]); c.px(46,13,wc[1]); c.px(46,14,wc[1]); c.rect(34,16,42,17,wc[1]); c.px(38,8,wc[2]); c.rect(37,9,39,9,wc[2])
        else:
            c.ell(38.5,13,6,4.5,wc[0]); c.rect(33,12,44,14,wc[1]); c.ell(36,11,2,1.2,wc[2])
            for x in (34,38,42): c.px(x,13,'#e8c050')
        c.ell(34,38.5,2.6,2.4,sk)
    return c.img()

STEEL=('#9aa2b0','#6a7282','#d8dce4','#c8a040')
IRON=('#5a5f6a','#3a3e48','#8a90a0','#a8802a')
GOLDISH=('#c8a050','#9a7430','#ecd080','#7a4a24')
SET=[
 ("Axe · Ironbeard", dict(skin=SKIN[0],armor=('#b04a3a','#7e3026','#d8705a'),beard=('#c8622a','#9a4618','#e8884a'),bstyle='long',htype='horned',helm=('#9aa2b0','#6a7282','#d8dce4'),boot=('#5a3a22','#3a2414','#7a5432'),wep='axe',wepc=STEEL,axe='grand',extra=('pauldron','strands','mail','pouch'),pc=('#9aa2b0','#6a7282','#d8dce4'))),
 ("Crossbow · Bolter", dict(skin=SKIN[2],armor=('#2e6a5a','#1e4a3e','#4a8a76'),plate=1,beard=('#3a3a46','#22222a','#5e5e6e'),bstyle='long',htype='cap',helm=('#9aa2b0','#6a7282','#d8dce4'),boot=('#3a2a1e','#241a12','#5a4232'),wep='xbow',wepc=('#a86e3a','#6a7282','#e8c050'),xb='arbalest',extra=('pauldron','strands','quiver'),pc=('#5a5f6a','#3a3e48','#8a90a0'))),
 ("Hammer · Guard", dict(skin=SKIN[0],armor=('#3a5a9a','#26406e','#5a7abe'),beard=('#e88a3a','#b8621e','#ffaa5a'),bstyle='fork',htype='cap',helm=('#9aa2b0','#6a7282','#d8dce4'),boot=('#3a3e48','#24262e','#5a5f6a'),wep='hammer',wepc=STEEL,ham='warspike',extra=('pauldron','emblem','mail'),pc=('#9aa2b0','#6a7282','#d8dce4'))),
]
S=6; cw,ch=W*S+40,H*S+70
sheet=Image.new('RGBA',(cw*3+40,ch*1+110),(22,20,34,255)); dr=ImageDraw.Draw(sheet)
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26); F2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',36)
except: F=F2=ImageFont.load_default()
dr.text((24,24),"Night Siege dwarves: polished",font=F2,fill=(255,224,112))
rows=["Axe","Bow","Hammer"]
for i,(name,d) in enumerate(SET):
    r,k=divmod(i,3); x=20+k*cw; y=90+r*ch
    dr.rounded_rectangle((x+6,y+6,x+cw-6,y+ch-6),18,fill=(46,52,62,255) if (r+k)%2 else (52,46,66,255))
    im=dwarf(d); big=im.resize((W*S,H*S),Image.NEAREST)
    sh=Image.new('RGBA',big.size,(0,0,0,0)); ImageDraw.Draw(sh).ellipse((70,H*S-34,W*S-50,H*S-4),fill=(0,0,0,90))
    sheet.alpha_composite(sh,(x+20,y+8)); sheet.alpha_composite(big,(x+20,y+8))
    small=im.resize((W*2,H*2),Image.NEAREST); sheet.alpha_composite(small,(x+cw-W*2-14,y+ch-H*2-50))
    dr.text((x+20,y+ch-50),name,font=F,fill=(240,240,250))
    im.save('/home/claude/work/dwarves/final%d.png'%(i+1))
sheet.save('/home/claude/work/dwarves/dwarves-final.png'); print(sheet.size)
