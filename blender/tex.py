from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np,math,glob
F=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True)]
def font(k,s):
    for n in k:
        for f in F:
            if n.lower() in f.lower(): return ImageFont.truetype(f,s)
    return ImageFont.load_default(s)
serifB=['LiberationSerif-Bold','DejaVuSerif-Bold'];serif=['LiberationSerif-Regular','DejaVuSerif.'];mono=['LiberationMono-Regular','DejaVuSansMono.']
# invented banknote: guilloche rosettes only, no real currency
W,H=1500,640;im=Image.new('RGB',(W,H),(206,212,188));d=ImageDraw.Draw(im)
def ros(cx,cy,R,n,k,c):
    for j in range(n):
        p=[]
        for i in range(721):
            a=i/720*2*math.pi;r=R*(0.55+0.4*math.sin(k*a+j*0.25)*(1-j/n*0.5));p.append((cx+r*math.cos(a)*1.0,cy+r*math.sin(a)))
        d.line(p,fill=c,width=1)
for y in range(40,H-40,7):
    d.line([(x,y+5*math.sin(x/37+y/19)) for x in range(40,W-40,6)],fill=(172,186,158),width=1)
g=(52,84,62);ros(W/2,H/2,250,26,12,g);ros(210,H/2,150,16,9,g);ros(W-210,H/2,150,16,9,g)
d.rectangle((24,24,W-24,H-24),outline=g,width=10);d.rectangle((44,44,W-44,H-44),outline=g,width=3)
f=font(serifB,120)
for x,y in((120,95),(W-120,95),(120,H-95),(W-120,H-95)):
    b=d.textbbox((x,y),'100',font=f,anchor='mm');d.rectangle((b[0]-12,b[1]-10,b[2]+12,b[3]+10),fill=(206,212,188),outline=g,width=4);d.text((x,y),'100',font=f,fill=g,anchor='mm')
d.text((W/2,92),'PROP NOTE',font=font(serifB,54),fill=g,anchor='mm')
im.save('note.png')
# contract
W,H=1400,1900;im=Image.new('RGB',(W,H),(238,230,212));d=ImageDraw.Draw(im);k=(38,34,34)
d.text((W/2,190),'BILL OF SALE',font=font(serifB,120),fill=k,anchor='mm');d.line((180,275,W-180,275),fill=k,width=5)
body=['For the sum of  $ 100,000,  paid in full and in cash,','the Seller hereby transfers to the Buyer all rights,','title and interest in the property described below.','','The Buyer accepts the property  as it stands  and','agrees that the terms of this sale are strictly','confidential and shall not be disclosed to any','newspaper, authority or third party.','','The Buyer further confirms that no proof of','ownership was requested.']
fb=font(serif,52)
for i,t in enumerate(body): d.text((180,360+i*82),t,font=fb,fill=k)
d.line((180,1560,640,1560),fill=k,width=3);d.line((760,1560,1220,1560),fill=k,width=3)
d.text((180,1580),'Seller',font=font(serif,40),fill=k);d.text((760,1580),'Buyer',font=font(serif,40),fill=k)
import random;random.seed(4)
def sig(x,y,w,s):
    random.seed(s);p=[]
    for i in range(260):
        u=i/259;p.append((x+u*w+22*math.sin(u*34+s),y-55*math.sin(u*21+s)*(1-u*0.6)-18*math.sin(u*47)))
    d.line(p,fill=(24,34,92),width=6,joint='curve')
sig(210,1510,360,3);sig(790,1510,360,8)
n=np.asarray(im).astype(np.int16);n+=np.random.default_rng(1).normal(0,4,n.shape[:2]+(1,)).astype(np.int16);im=Image.fromarray(np.clip(n,0,255).astype(np.uint8));im.save('contract.png')
