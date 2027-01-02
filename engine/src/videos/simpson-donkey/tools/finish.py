# captions layer on top of the picture, small lift of the darkest shots, sky of the brightest ones pulled down, encode with the mix. usage: finish.py <framedir> <capsdir> <mix.wav> <out.mp4>
import sys,subprocess,os,numpy as np
from PIL import Image
from multiprocessing import Pool
D,K,A,O=sys.argv[1:5];G=D.rstrip('/')+'_out';os.makedirs(G,exist_ok=True)
GM=dict(sniper=1.20,rider=1.22,keep=1.15,empty=1.12,case=1.12,landed=-1.95,cross=-1.72,days=-1.35,donkey=-1.28)  # above 1: lift; negative: pull the bright sky down with this power, shadows left alone
R=[]
for l in open('/tmp/shots-simpson-donkey.txt'):
    _,n,r,_2=l.split();a,b=map(int,r.split('-'));R+=[(i,GM.get(n,1.0)) for i in range(a,b+1)]
def f(q):
    i,g=q;o=f'{G}/f{i:05d}.jpg';im=Image.open(f'{D}/f{i:05d}.jpg').convert('RGB')
    if g!=1.0:
        x=np.arange(256)/255;w=np.clip(x/.74,0,1);w=1-w*w*(3-2*w);y=np.where(x>.012,x**(1/abs(g)),x) if g>0 else x**-g*(1-w)+x*w;im=im.point(list((y*255+.5).astype('uint8'))*3)
    c=Image.open(f'{K}/c{i:05d}.png').convert('RGBA');im.paste(c,(0,0),c);im.save(o,quality=97,subsampling=0)
if __name__=='__main__':
    only=[int(x) for x in sys.argv[5].split('-')] if len(sys.argv)>5 else None
    with Pool(2) as p: p.map(f,[q for q in R if not only or only[0]<=q[0]<=only[1]],chunksize=20)
    subprocess.check_call(['ffmpeg','-v','error','-y','-framerate','30','-i',f'{G}/f%05d.jpg','-i',A,'-c:v','libx264','-preset','slow','-crf','16','-maxrate','8800k','-bufsize','17600k','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','-shortest',O])
