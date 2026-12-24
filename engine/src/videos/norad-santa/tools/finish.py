# lift the darkest shots a little (gamma), then encode and mux. usage: finish.py <frames> <graded> <mix.wav> <out.mp4>
import sys,subprocess,os,numpy as np
from PIL import Image
from multiprocessing import Pool
D,G,A,O=sys.argv[1:5];os.makedirs(G,exist_ok=True)
GM=dict(hair=1.30,window=1.28,rifle=1.22,shot=1.30,gone=1.16,straps=1.2,hide=1.12,skull=1.12,prints=1.12,ship=1.08)
R=[]
for l in open('/tmp/shots.txt'):
    _,n,r,_2=l.split();a,b=map(int,r.split('-'));R+=[(i,GM.get(n,1.0)) for i in range(a,b+1)]
def f(q):
    i,g=q;s=f'{D}/f{i:05d}.jpg';o=f'{G}/f{i:05d}.jpg'
    if g==1.0:
        if os.path.lexists(o): os.remove(o)
        os.symlink(s,o)
    else:
        x=np.arange(256)/255;y=x**(1/g);y=y*(x>0.012)+x*(x<=0.012);t=(y*255+.5).astype('uint8');im=Image.open(s).convert('RGB');im.point(list(t)*3).save(o,quality=97,subsampling=0)
if __name__=='__main__':
    with Pool(2) as p: p.map(f,R,chunksize=20)
    subprocess.check_call(['ffmpeg','-v','error','-y','-framerate','30','-i',f'{G}/f%05d.jpg','-i',A,'-c:v','libx264','-preset','slow','-crf','15','-maxrate','9500k','-bufsize','19000k','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','-shortest',O])
