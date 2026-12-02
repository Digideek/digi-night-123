import sys, json, random
from PIL import Image, ImageDraw, ImageFont
def ground(w,h,kind,seed=1):
    rnd=random.Random(seed)
    base={"grass":[(86,140,62),(74,126,56),(100,154,70)],"sand":[(214,190,130),(200,176,118),(226,204,146)],"stone":[(70,74,88),(60,64,78),(84,88,102)],"snow":[(226,236,246),(208,222,238),(240,246,252)]}[kind]
    im=Image.new("RGB",(w,h),base[0]); px=im.load(); s=6
    for y in range(0,h,s):
        for x in range(0,w,s):
            r=rnd.random(); c=base[1] if r<.16 else (base[2] if r>.88 else None)
            if c:
                for yy in range(y,min(h,y+s)):
                    for xx in range(x,min(w,x+s)): px[xx,yy]=c
    return im
def full(out,path,scale=2):
    R=json.load(open(out+'/slimes-manifest.json'))['slimes']
    E=[];[E.append(r['element']) for r in R if r['element'] not in E]
    S=['tiny','standard','giant']; Q=['common','uncommon','rare','legendary']
    cw,ch=48*scale+10,48*scale+18
    img=ground(12*cw+8,len(E)*ch+30,"grass"); d=ImageDraw.Draw(img)
    for ci,(s_,q) in enumerate([(s_,q) for s_ in S for q in Q]): d.text((8+ci*cw+4,4),s_[:4]+" "+q[:6],fill=(20,40,20))
    for r in R:
        im=Image.open(out+'/'+r['atlas']); W=48 if r['size']=='giant' else 32
        im=im.crop((0,0,W,im.height)).resize((W*scale,im.height*scale),Image.NEAREST)
        ri=E.index(r['element']); ci=S.index(r['size'])*4+Q.index(r['rarity'])
        img.paste(im,(8+ci*cw+(cw-im.width)//2,22+ri*ch+(48*scale-im.height)),im)
        d.text((8+ci*cw+6,22+ri*ch+48*scale+2),r['name'],fill=(16,30,16))
    img.save(path)
PICK=[]
def close(out,path):
    R={r['id']:r for r in json.load(open(out+'/slimes-manifest.json'))['slimes']}
    ids=PICK; sc=4
    kinds=['grass','sand','stone','snow']; f=ImageFont.load_default(size=18)
    cw=[(48 if R[i]['size']=='giant' else 32)*sc+14 for i in ids]
    img=Image.new("RGB",(sum(cw)+8,len(kinds)*(48*sc+10)+30),(30,34,44)); d=ImageDraw.Draw(img)
    x=4
    for i,w in zip(ids,cw): d.text((x+6,5),R[i]['name'],fill=(255,236,150),font=f); x+=w
    for k,kind in enumerate(kinds):
        y=30+k*(48*sc+10); img.paste(ground(sum(cw),48*sc+6,kind,k+3),(4,y)); x=4
        for i,w in zip(ids,cw):
            W=48 if R[i]['size']=='giant' else 32
            im=Image.open(out+'/'+R[i]['atlas']); im=im.crop((0,0,W,im.height)).resize((W*sc,im.height*sc),Image.NEAREST)
            img.paste(im,(x+(w-im.width)//2,y+(48*sc-im.height)+2),im); x+=w
    img.save(path)
if __name__=="__main__":
    J=json.load(open(sys.argv[1]+'/slimes-manifest.json'))['slimes']
    c=[r for r in J if r['debris'] and r['size']!='tiny']; s_=[r for r in c if r['size']=='standard']; g_=[r for r in c if r['size']=='giant']
    seen=set(); 
    for r in s_+g_:
        if r['element'] in seen: continue
        seen.add(r['element']); PICK.append(r['id'])
    PICK[:]=sorted(PICK[:9],key=lambda i:[r['size'] for r in J if r['id']==i][0],reverse=True)[:8]
    full(sys.argv[1],sys.argv[1]+'/slimes-on-grass.png'); close(sys.argv[1],sys.argv[1]+'/see-through-closeup.png')
