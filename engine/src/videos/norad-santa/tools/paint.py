# repaint the Rocketbox clothes to 1955: air force blue coat, light blue shirts with tie, striped pyjamas, a nightgown, a housewife's blouse
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
P='/tmp/px/'; 
def L(n): return np.asarray(Image.open(P+n+'.png').convert('RGB'),float)/255
def S(a,n): Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).save(P+'out_'+n+'.png')
def hx(s): return np.array([int(s[i:i+2],16)/255 for i in (1,3,5)])
def lum(a): return a@np.array([.3,.59,.11])
def blur(m,r): return np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),float)/255
def tint(a,mask,col,gain=1.0,g=.8):
    l=lum(a); med=np.median(l[mask>.5]); k=np.clip((l+.015)/(med+.015),.25,2.2)**g; return a*(1-mask[...,None])+(k[...,None]*hx(col)*gain)*mask[...,None]
H=2048; yy,xx=np.mgrid[0:H,0:H]/H
sk=lambda a:((a[...,0]>a[...,2]*1.22)&(lum(a)>.30)&(a[...,0]>.45)).astype(float)   # skin
wv=(.5+.5*np.sin((xx+yy)*H*1.05))*.05  # twill
import json
def uvm(n,k,r=2):
    im=Image.new('L',(H,H));d=ImageDraw.Draw(im)
    for t in json.load(open(P+n+'.json'))[k]: d.polygon([(u*H,v*H) for u,v in t],fill=255)
    return blur(np.asarray(im.filter(ImageFilter.MaxFilter(5)),float)/255,r)
# --- colonel: pilot coat -> air force blue
a=L('pilot-male-01_body'); l=lum(a); sat=a.max(-1)-a.min(-1)
skin=((yy>.86)&((xx<.26)|(xx>.755))).astype(float)*sk(a); skin=blur(skin,3)
gold=((sat>.22)&(yy<.86)&(l>.2)).astype(float); gold=blur(np.asarray(Image.fromarray((gold*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)),float)/255,1)
shirt=((l>.33)&(sat<.12)&(yy<.70)).astype(float); shirt=blur(shirt,1.2)
shoe=uvm('pilot-male-01','shoe')*(1-(l>.45)); shoe=shoe*((yy>.70)&(xx>.22)&(xx<.78))
cloth=np.clip(1-skin-gold-shirt-shoe,0,1)
badge=((yy>.90)&(xx>.38)&(xx<.53)).astype(float); cloth*=(1-badge)
o=tint(a,cloth,'#2f3c54',1.0,.75); o*=1+(wv-.025)[...,None]*2*cloth[...,None]
o=tint(o,np.clip(shirt,0,1),'#a9bfdb',1.0,.55)
g=l*1.15; o=o*(1-gold[...,None])+np.stack([g*.92,g*.95,g],-1)*gold[...,None]
o=np.where(badge[...,None]>.5,np.stack([lum(a)*1.05]*3,-1)*np.array([.95,.97,1.02]),o)
# the plate under the wings becomes three rows of plain ribbon bars
bx=(xx>.395)&(xx<.505)&(yy>.948)&(yy<1); cols=['#7d2f2f','#d8c070','#2f5a8c','#e4e0d4','#4a7a4a','#c87a3a','#6a4a86','#d8d2c0','#28507a']
ii=np.clip(((xx-.395)/.11*18).astype(int),0,17); jj=np.clip(((yy-.948)/.052*3).astype(int),0,2); pal=np.array([hx(c) for c in cols]); rb=pal[(ii*5+jj*7+(ii//3)*2)%9]*(.75+.25*np.abs(np.sin((yy-.948)/.052*3*np.pi)))[...,None]; o=np.where(bx[...,None],rb,o)
# no airline sleeve rings: one narrow dark braid
for x0,x1 in((.095,.245),(.755,.905)):
    r=(xx>x0)&(xx<x1)&(yy>.745)&(yy<.79); src=(xx>x0)&(xx<x1)&(yy>.69)&(yy<.735); o[r]=np.resize(o[src],o[r].shape) if src.sum()==r.sum() else hx('#2f3c54'); q=(xx>x0)&(xx<x1)&(yy>.752)&(yy<.764); o[q]=hx('#1c2740')
S(o,'colonel_body')
# --- airman: shirt light blue, trousers dark blue, black tie painted on
a=L('business-male-06_body'); l=lum(a); skin=blur(((yy>.83)&((xx<.26)|(xx>.755))).astype(float)*sk(a),3); shirt=blur(((l>.30)&(skin<.5)).astype(float),1.5); shoe=0
tr=((yy<.46)&((xx<.32)|(xx>.68))&(l<.33)).astype(float)
shirt2=np.clip(shirt+((xx>.32)&(xx<.68)).astype(float)*(l>.15),0,1)*(1-tr)*(1-skin)
o=tint(a,shirt2,'#93acd0',1.0,.8); o=tint(o,tr,'#2c3850',1.0,.7)
# dark blue tie painted down the placket, tucked in between the buttons
im=Image.new('L',(H,H));d=ImageDraw.Draw(im); X=.4985*H
d.polygon([(X-20,.432*H),(X+20,.432*H),(X+13,.462*H),(X-13,.462*H)],fill=255); d.polygon([(X-12,.462*H),(X+12,.462*H),(X+34,.625*H),(X+30,.66*H),(X-30,.66*H),(X-34,.625*H)],fill=255)
m=np.asarray(im,float)/255; sh=blur(np.roll(np.roll(m,6,0),7,1),7); o=o*(1-.45*(sh*(1-m))[...,None]); k=.8+.25*np.cos((xx-.4985)*H/34*1.4)+.05*np.sin((xx+yy)*H*.8); k=np.where(np.abs(yy-.462)<.0022,.45,k); m=blur(m,.8); o=o*(1-m[...,None])+(hx('#1d2740')*k[...,None])*m[...,None]
S(o,'airman_body')
# --- mother: blouse
a=L('female-adult-02_body'); l=lum(a); sk1=blur(sk(a),2); bl=blur((((xx>.33)&(xx<.67)&(yy<.80))|((yy>.29)&(yy<.52))).astype(float)*(1-(sk1>.5)),2)*(l>.1)
o=tint(a,bl,'#d8b98a',1.0,.8); o=tint(o,(((yy>.50)&(yy<.76))&((xx<.30)|(xx>.68))&(l<.5)&(sk1<.4)).astype(float),'#4a3428',1.1,.7)
S(o,'mother_body')
# --- boy: striped flannel pyjamas over the clean sweater map
a=np.asarray(Image.open(P+'male-child-01_body.png').convert('RGB'),float)/255; l=lum(a)
body=((xx>.32)&(xx<.68)&(yy<.86)).astype(float); arm=((yy>.42)&(yy<.84)&((xx<.30)|(xx>.70))).astype(float); leg=((yy<.46)&((xx<.31)|(xx>.69))).astype(float); skin=blur(((yy>.82)&((xx<.26)|(xx>.755))).astype(float)*sk(a),3); shoes=uvm('male-child-01','shoe')*(1-body)*(1-uvm('male-child-01','hand'))
al=((yy>.70)&(yy<.84)&((xx<.20)|(xx>.80))).astype(float)
# fold shading only, picture on the chest taken out
im=Image.fromarray((np.clip(a[...,2],0,1)*255).astype('uint8')); fold=np.asarray(im,float)/255; soft=np.asarray(im.filter(ImageFilter.GaussianBlur(40)),float)/255
pic=blur(((xx>.42)&(xx<.58)&(yy>.53)&(yy<.72)).astype(float),12); fold=fold*(1-pic)+np.median(fold[(xx>.36)&(xx<.42)&(yy>.55)&(yy<.7)])*pic
def pj(m,per,med):
    k=np.clip(fold/med,.45,1.35)**.9; st=.5+.5*np.sin(xx*2*np.pi/per); st=np.clip((st-.72)*9,0,1); st2=np.clip((.5+.5*np.sin(xx*2*np.pi/per+np.pi)-.93)*14,0,1)
    c=hx('#ded6c2')*(1-st[...,None])+hx('#5d7fa8')*st[...,None]; c=c*(1-st2[...,None])+hx('#8fa6bf')*st2[...,None]; return c*k[...,None]
o=a.copy(); cl=np.clip(body+arm+leg+al,0,1)*(1-skin)*(1-shoes)
for m in(body,arm+al,leg):
    mm=np.clip(m,0,1)*(1-skin)*(1-shoes); med=np.median(fold[(mm>.5)&(l>.05)]); c=pj(m,.0135,med); o=o*(1-mm[...,None])+c*mm[...,None]
o=tint(o,shoes,'#6a4a34',1.0,.5); S(o,'boy_body')
# --- girl: pale green nightgown
a=L('female-child-01_body'); l=lum(a); skin=blur(((yy<.33)&((xx<.22)|(xx>.79))).astype(float)*sk(a),2); v=a.max(-1)
top=((xx>.33)&(xx<.67)).astype(float); arm=((yy>.25)&(yy<.56)&((xx<=.33)|(xx>=.67))).astype(float)*(1-(skin>.4)); 
o=a.copy(); per=.02; dots=((((xx/per)%1-.5)**2+((yy/per)%1-.5)**2)<.022).astype(float)
for m in(top,arm):
    med=np.median(v[(m>.5)&(v>.2)]); k=np.clip(v/med,.4,1.3)[...,None]; c=(hx('#b9cdb4')*(1-dots[...,None])+hx('#f0ead8')*dots[...,None])*k; o=o*(1-m[...,None])+c*m[...,None]
sh=uvm('female-child-01','shoe'); o=o*(1-sh[...,None])+(hx('#8a6a58')*np.clip(l*1.1,.4,1.1)[...,None])*sh[...,None]; jn=((yy>.56)&((xx<.33)|(xx>.67))).astype(float); o=tint(o,jn,'#c9d6c2',1,.7)
S(o,'girl_body')

# --- the colonel's hair: silver all the way round (the source is brown-grey at the back)
a=L('male-adult-03_head'); l=lum(a); sat=(a.max(-1)-a.min(-1))/(a.max(-1)+1e-3)
hair=((yy<.55)&(sat<.42)&~((xx>.34)&(xx<.66)&(yy>.11))).astype(float); hair=blur(hair,9)
g=np.clip(l*1.42+.05,0,.92); o=a*(1-hair[...,None])+(g[...,None]*np.array([.98,.985,1.0]))*hair[...,None]; S(o,'colonel_head')
o=Image.open(P+'male-adult-03_opacity.png').convert('RGBA'); q=np.asarray(o,float)/255; g=np.clip(lum(q[...,:3])*1.45+.06,0,.95); q=np.dstack([g*.98,g*.985,g,q[...,3]]); Image.fromarray((q*255).astype('uint8')).save(P+'out_colonel_opacity.png')
