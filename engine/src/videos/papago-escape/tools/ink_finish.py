# Puts the inked film together: picture frames, one colour grade, hidden transitions (whips and zooms with true motion blur), captions, sound.
# python3 ink_finish.py <frames dir> <captions dir> <wav> <out.mp4> [first last]
import cv2,numpy as np,subprocess,sys
R,C,WAV,OUT=sys.argv[1:5];A0,B0=(int(sys.argv[5]),int(sys.argv[6])) if len(sys.argv)>6 else (0,None);W,H=1080,1920
SH=[]
for l in open('/tmp/shots.txt'):
    _,n,r,p=l.split();a,b=map(int,r.split('-'));SH.append((n,a,b))
if B0 is None:B0=SH[-1][2]
# how one shot hands over to the next. R/L = whip, U/D = camera shoots up / down, Z = zoom through (centre), nothing = a plain cut
T={'desert':('Z',.5,.52),'guards':('U',),'asked':('R',),'dig':('D',),'spread':('U',),'nobody':('R',),'section':('D',),'feet':('Z',.62,.60),'party':('Z',.5,.46),'loud':('L',),'under':('D',),'out':('U',),'plan':('L',),'map':('Z',.5,.60),'raft':('R',),'drag':('D',),'carry':('U',),'river':('R',),'gaveup':('L',),'wash':('Z',.45,.60),'cowboys':('U',),'cave':('R',),'asks':('Z',.72,.36),'bread':('D',)}
K=5;GRADE=0  # ink look 2 carries its own colour
def warp(a,dx,dy,s,cx,cy):
    M=np.float32([[s,0,(1-s)*cx*W+dx],[0,s,(1-s)*cy*H+dy]]);return cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
def move(a,kind,u0,u1,out):
    # u runs 0..1 over the leaving (out) or arriving frames; the shutter stays open for most of the step
    n=40;acc=np.zeros((H,W,3),np.float32)
    for q in range(n):
        u=u0+(u1-u0)*(q+.5)/n;e=u**3 if out else (1-u)**3
        if kind[0]=='Z': s=1+(1.9 if out else .95)*e;f=warp(a,0,0,s,*( (kind[1],kind[2]) if out else (.5,.45)))
        else:
            d=e if out else -e;x={'R':-1,'L':1}.get(kind[0],0)*d*W*.95;y={'D':-1,'U':1}.get(kind[0],0)*d*H*.62;f=warp(a,x,y,1.0,.5,.5)
        acc+=f
    return (acc/n).astype(np.uint8)
def grade(a,k=.55):
    x=(a.astype(np.float32)/255)**(1/1.13);L=(x@np.array([.114,.587,.299],np.float32))[...,None];sh=np.array([.66,.26,.18],np.float32);hi=np.array([.74,.82,1.],np.float32);ink=np.clip((L-.06)/.08,0,1);s=np.clip((.46-L)/.30,0,1)*ink
    y=x*(1-.5*k*s)+sh*(L*1.6+.05)*(.5*k*s);h=np.clip((L-.5)/.35,0,1);y=y*(1-.2*k*h)+hi*np.minimum(1,L*1.12)*(.2*k*h);m=y.mean(2,keepdims=True);y=m+(y-m)*1.10;return (np.clip(y,0,1)*255).astype(np.uint8)
IN={};EX={}
for j,(n,a,b) in enumerate(SH):
    if n in T and j:
        for k in range(K):IN[a+k]=(T[n],k/K,(k+1)/K);EX[SH[j-1][2]-K+1+k]=(T[n],k/K,(k+1)/K)
q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-i',WAV,'-map','0:v','-map','1:a','-c:a','aac','-b:a','192k','-shortest','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','medium','-crf','17','-maxrate','11000k','-bufsize','22000k','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',OUT],stdin=subprocess.PIPE)
for i in range(A0,B0+1):
    a=cv2.imread(f'{R}/f{i:05d}.jpg');assert a is not None and a.mean()>4,i
    if GRADE:a=grade(a)
    if i in EX:a=move(a,*EX[i],True)
    elif i in IN:a=move(a,*IN[i],False)
    c=cv2.imread(f'{C}/c{i:05d}.png',-1);al=cv2.merge([c[:,:,3]]*3);a=cv2.add(cv2.multiply(c[:,:,:3],al,scale=1/255),cv2.multiply(a,255-al,scale=1/255));q.stdin.write(a.tobytes())
q.stdin.close();q.wait()
