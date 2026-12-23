import numpy as np
from PIL import Image,ImageFilter,ImageDraw
rng=np.random.default_rng(3)
def L(p): return np.asarray(Image.open(f'tx/{p}').convert('RGB')).astype(np.float32)
def blur(a,r): 
    return np.asarray(Image.fromarray(np.clip(a,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
def lum(a): return a@np.array([.3,.59,.11],np.float32)
def hexc(h): return np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)
def poly(n,ps): 
    im=Image.new('L',(n,n));d=ImageDraw.Draw(im)
    for p in ps:d.polygon([(x*n,y*n) for x,y in p],fill=255)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(1))).astype(np.float32)/255
def rect(n,*rs): return poly(n,[[(a,b),(c,b),(c,d),(a,d)] for a,b,c,d in rs])
N=2048;yy,xx=np.mgrid[0:N,0:N]
def weave(k=.06,twill=True):
    n=rng.normal(0,1,(N,N)).astype(np.float32)
    n2=np.asarray(Image.fromarray(rng.integers(0,255,(512,512)).astype(np.uint8)).resize((N,N),Image.BICUBIC)).astype(np.float32)/255-.5
    t=np.sin((xx+yy)*2*np.pi/7) if twill else np.sin(xx*2*np.pi/6)*.6+np.sin(yy*2*np.pi/8)*.6
    return 1+k*(.5*n+.6*t+1.6*n2)
def cloth(a,mask,col,gain=1.0,floor=.45,k=.06,twill=True,big=90,clean=0):
    """repaint: keep folds (local luminance / its wide average), new colour, woven detail"""
    l=lum(a); 
    if clean: l=blur(l,clean)
    v=(l>7).astype(np.float32); den=blur(v*255,big)/255; m=np.where(den>.02,blur(l*v,big)/np.maximum(den,.02),l+1); m=np.maximum(m,4); r=np.clip(1+gain*(l/m-1),floor,1.35)*.92
    out=hexc(col)[None,None]*(r*weave(k,twill))[...,None]
    return a*(1-mask[...,None])+out*mask[...,None]
def save(a,n): Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(f'px/{n}.jpg',quality=92)
def skin(a): R,G,B=a[...,0],a[...,1],a[...,2]; return ((R>120)&(R>B+28)&(R>G+12)).astype(np.float32)
def sm(m,r=1.5): return blur(m*255,r)/255
# ---- officer (Harry): khaki service dress
def officer(src,out,khaki='#7d6c48',shirt='#a39468',tie='#4c4028',boot='#4a2c1a',cap=None,stripes=True):
    a=L(src+'_1.jpg'); hands=rect(N,(0,.83,.246,1),(.752,.83,1,1))
    shoes=poly(N,[[(.24,.70),(.32,.70),(.32,.86),(.40,1),(.21,1),(.24,.86)],[(.68,.70),(.76,.70),(.76,.86),(.79,1),(.60,1),(.68,.86)]])
    shirtm=(lum(a)>150).astype(np.float32)*(1-hands)*rect(N,(.27,.12,.73,.63))
    R,G,B=a[...,0],a[...,1],a[...,2]; gold=((R>90)&(R>B+45)).astype(np.float32)*(1-hands)*(1-shirtm)
    if not stripes: gold*=1-rect(N,(0,.7,.26,.82),(.74,.7,1,.82))
    gold*=1-rect(N,(.625,.44,.67,.48)); gold*=1-rect(N,(.42,.85,.445,.91))
    badge=rect(N,(.38,.93,.52,1))
    body=1-np.clip(hands+shoes+shirtm,0,1)
    b=cloth(a,np.ones((N,N),np.float32),khaki,gain=.85,floor=.55)
    s=cloth(a,np.ones((N,N),np.float32),shirt,gain=.8,k=.03)
    bt=cloth(a,np.ones((N,N),np.float32),boot,gain=1.1,k=.02,big=60)
    o=a.copy()
    for m,x in((body,b),(shirtm,s),(shoes,bt)): m=sm(m)[...,None];o=o*(1-m)+x*m
    g=sm(gold)[...,None]; o=o*(1-g)+(a*np.array([.80,.66,.42]))*g   # dull brass
    bm=badge[...,None]; o=o*(1-bm)+b*bm                              # wings and name badge -> plain cloth
    # Sam Browne belt: a leather band across the tunic front/back at the waist, brass buckle
    y0,y1=.655,.683
    bl=rect(N,(.31,y0,.68,y1)); bk=cloth(a,np.ones((N,N),np.float32),'#5a3318',gain=.4,k=.03); mb=sm(bl)[...,None]; o=o*(1-mb)+bk*mb
    br=rect(N,(.487,y0-.004,.523,y1+.004))-rect(N,(.494,y0+.004,.516,y1-.004)); br=np.clip(br,0,1)[...,None]; o=o*(1-br)+hexc('#b08d4a')*br
    # patch pockets on the breast
    save(o,out+'_body')
    h=L(src+'_3.jpg'); capm=rect(N,(.45,.70,1,1)); c=cloth(h,np.ones((N,N),np.float32),khaki,gain=.8,floor=.6)
    R,G,B=h[...,0],h[...,1],h[...,2]; gold=((R>90)&(R>B+45)).astype(np.float32)*capm
    peak=rect(N,(.86,.70,1,.86)); lea=cloth(h,np.ones((N,N),np.float32),'#4b2d1a',gain=.8,k=.015)
    o=h*(1-capm[...,None])+c*capm[...,None]; p=peak[...,None]; o=o*(1-p)+lea*p
    band=rect(N,(.60,.915,.90,.955)); bb=band[...,None]; o=o*(1-bb)+cloth(h,np.ones((N,N),np.float32),'#4b2d1a',gain=.3,k=.02)*bb
    g=sm(gold*(1-band))[...,None]; o=o*(1-g)+h*np.array([.78,.62,.38])*g
    if cap: pass
    save(o,out+'_head')
officer('pilot-male-01','harry',stripes=False); officer('pilot-male-02','sgt',khaki='#786544',stripes=False)
# ---- other ranks: camouflage -> plain khaki serge
def ranks(src,out,khaki):
    a=L(src+'_1.jpg'); l=blur(np.repeat(blur(lum(a),6)[...,None],3,2),7)
    hands=rect(N,(0,.845,.235,1),(.765,.845,1,1)); hs=skin(blur(a,3))*hands
    bootm=poly(N,[[(.235,.70),(.31,.70),(.31,.86),(.42,1),(.20,1),(.235,.86)],[(.69,.70),(.765,.70),(.765,.86),(.80,1),(.58,1),(.69,.86)]])
    o=cloth(l,np.ones((N,N),np.float32),khaki,gain=.16,floor=.8)
    # puttees: wound cloth bands on the lower leg
    leg=rect(N,(0,.21,.29,.43),(.71,.21,1,.43)); bands=.86+.2*((yy/N*46+xx/N*3)%1)**1.5; pt=hexc('#6d5e40')*(bands*weave(.07))[...,None]; o=o*(1-leg[...,None])+pt*leg[...,None]
    # seven brass buttons, belt
    m=sm(bootm)[...,None]; o=o*(1-m)+cloth(a,np.ones((N,N),np.float32),'#46291a',gain=1.2,k=.02,big=60)*m
    m=sm(hs)[...,None]; o=o*(1-m)+a*m
    im=Image.fromarray(np.clip(o,0,255).astype(np.uint8)); d=ImageDraw.Draw(im); cx=int(.497*N)
    for i in range(6): y=int((.50+.055*i)*N); d.ellipse([cx-9,y-9,cx+9,y+9],fill=(168,132,66),outline=(80,60,30)); d.ellipse([cx-5,y-6,cx+1,y],fill=(222,190,120))
    y=int(.735*N); d.rectangle([int(.31*N),y,int(.69*N),y+52],fill=(86,54,30)); d.rectangle([cx-34,y-6,cx+34,y+58],outline=(180,146,80),width=9)
    im.save(f'px/{out}_body.jpg',quality=92)
    h=L(src+'_3.jpg'); hm=blur(np.repeat((( np.abs(h[...,0]-h[...,2])<34)&(lum(h)>45)).astype(np.float32)[...,None]*255,3,2),4)[...,0]/255
    reg=poly(N,[[(0,.44),(.12,.50),(.2,.60),(.35,.66),(.5,.675),(.65,.66),(.8,.60),(.9,.52),(1,.44),(1,1),(.30,1),(.30,.80),(.12,.72),(0,.56)]])
    l=blur(np.repeat(blur(lum(h),6)[...,None],3,2),7); c=cloth(l,np.ones((N,N),np.float32),khaki,gain=.16,floor=.8); r=reg[...,None]; save(h*(1-r)+c*r,out+'_head')
ranks('military-male-05','priv1','#776746'); ranks('military-male-02','priv2','#81704b')
# ---- trapper: keep plaid (toned down), brown wool trousers
a=L('delivery-male-01_1.jpg'); leg=rect(N,(0,0,.31,.42),(.69,0,1,.42)); a=cloth(a,leg,'#5b4a36',gain=1.0); pl=1-leg; a=a*(1-(pl*skin(a)*0)[...,None]); red=((a[...,0]>a[...,1]*1.8)&(a[...,1]<90)).astype(np.float32)*rect(N,(0,.40,.31,.84),(.69,.40,1,.84),(.31,0,.69,.8)); r=sm(red)[...,None]; a=a*(1-r)+a*np.array([.78,.95,.9])*r; save(a,'trapper_body'); save(L('delivery-male-01_3.jpg'),'trapper_head')
# ---- children
def boy(out,src,top,trous,shoe,socks=None,stripe=None):
    a=L(src+'_1.jpg'); tp=rect(N,(.325,0,.675,.86),(0,.43,.31,.845),(.69,.43,1,.845)); hands=rect(N,(0,.875,.22,1),(.78,.875,1,1)); 
    logo=rect(N,(.44,.53,.56,.69)); la=a.copy(); bl=blur(a,60); lm=sm(logo,6)[...,None]; la=la*(1-lm)+np.array([28,96,152],np.float32)*lm; 
    leg=rect(N,(0,0,.305,.46),(.695,0,1,.46)); sh=poly(N,[[(.27,.70),(.325,.72),(.325,.86),(.42,.98),(.42,1),(.21,1),(.22,.90),(.235,.84),(.24,.73)],[(.73,.70),(.675,.72),(.675,.86),(.58,.98),(.58,1),(.79,1),(.78,.90),(.765,.84),(.76,.73)]])
    t=cloth(la,np.ones((N,N),np.float32),top,gain=1.0,k=.07,twill=False)
    if stripe is not None: 
        s=((yy//(N//44))%2)[...,None]; t=np.where(s,t,t*hexc(stripe)/hexc(top))
    q=cloth(blur(a,1.2),np.ones((N,N),np.float32),trous,gain=.8); k=cloth(a,np.ones((N,N),np.float32),shoe,gain=.5,k=.02)
    o=a.copy()
    for m,x in((tp,t),(leg,q),(sh,k)): m=sm(m)[...,None]; o=o*(1-m)+x*m
    if socks: m=rect(N,(0,.27,.305,.46),(.695,.27,1,.46))[...,None]; rib=.88+.14*np.sin(xx*2*np.pi/14); o=o*(1-m)+(hexc(socks)*(rib*weave(.05))[...,None])*m
    save(o,out+'_body'); save(L(src+'_3.jpg'),out+'_head')
boy('robin','male-child-01','#dcd2b8','#5c5346','#4a2c1c',socks='#cfc6b0'); boy('boy2','male-child-01','#54616b','#4b4238','#33221a',socks='#4d4a44')
def girl(out,top,sleeve,leg):
    a=L('female-child-01_1.jpg'); t=rect(N,(.32,0,.69,.90)); s=rect(N,(0,.26,.345,.53),(.655,.26,1,.53)); g=rect(N,(0,.53,.34,1),(.66,.53,1,1)); sh=rect(N,(.10,0,.335,.29),(.665,0,.90,.29)); 
    sh=sh*(1-(skin(blur(a,2))))
    o=a.copy(); la=a.copy(); lm=sm(rect(N,(.56,.70,.63,.735)),4)[...,None]; la=la*(1-lm)+np.array([190,0,170],np.float32)*lm
    for m,c,k in((t,top,.05),(s,sleeve,.05),(g,leg,.05),(sh,'#3a241a',.02)): x=cloth(la,np.ones((N,N),np.float32),c,gain=.9,k=k,twill=False); m=sm(m)[...,None]; o=o*(1-m)+x*m
    save(o,out+'_body'); save(L('female-child-01_3.jpg'),out+'_head')
girl('girl1','#e2dccb','#e2dccb','#2e2a2a'); girl('girl2','#8e3b34','#d9d0bd','#e0d8c8')
# ---- women: warm coat colours, dark skirt; men suits keep their own cloth, warmed
a=L('female-adult-15_1.jpg'); m=((a[...,2]>a[...,0]+4)&(lum(a)>14)).astype(np.float32); o=cloth(a,sm(m),'#6b2f33',gain=1.0); save(o,'lady1_body'); o=cloth(a,sm(m),'#41573f',gain=1.0); save(o,'lady2_body'); save(L('female-adult-15_3.jpg'),'lady1_head')
for s,o in(('business-male-04','gent1'),('business-male-02','gent2'),('male-adult-03','gent3')): save(L(s+'_1.jpg'),o+'_body'); save(L(s+'_3.jpg'),o+'_head')
# ---- Winnie: American black bear. near-black fur with warm lights, brown muzzle
def bear(src,out,muz):
    a=L(src); n=a.shape[0]; a=np.asarray(Image.fromarray(a.astype(np.uint8)).resize((N,N),Image.LANCZOS)).astype(np.float32); l=lum(a); v=(l>9).astype(np.float32); r=np.clip(l/np.maximum(blur(l*v,40)/np.maximum(blur(v*255,40)/255,.05),10),.35,1.7)
    f=np.array([44,37,34],np.float32)*(r**1.2)[...,None]
    pink=((a[...,0]>a[...,1]*1.35)&(a[...,0]>95)&(l<190)).astype(np.float32); pk=sm(pink,3)[...,None]
    o=f*(1-pk)+a*.75*pk
    if muz:
        m=poly(N,[[(.08,.26),(.33,.27),(.34,.40),(.33,.50),(.25,.545),(.14,.55),(.05,.47)]]); m=blur(np.repeat((m*255)[...,None],3,2),34)[...,0]/255
        nose=poly(N,[[(.05,.30),(.16,.30),(.19,.44),(.19,.50),(.10,.52),(.05,.46)]]); nose=blur(np.repeat((nose*255)[...,None],3,2),10)[...,0]/255
        tan=np.array([92,68,50],np.float32)*np.clip(r,.5,1.6)[...,None]; o=o*(1-m[...,None])+tan*m[...,None]; o=o*(1-nose[...,None])+a*.8*nose[...,None]
        e=poly(N,[[(.375,.51),(.43,.51),(.43,.59),(.375,.59)]]); e=blur(np.repeat((e*255)[...,None],3,2),8)[...,0]/255; dk=(lum(a)*.16)[...,None]*np.array([1.1,.9,.8],np.float32)+3; o=o*(1-e[...,None])+dk*e[...,None]
    save(o,out)
bear('bear_0.jpg','bear_body',False); bear('bear_2.jpg','bear_head',True)
