# lift the darkest shots a little (gamma), then encode and mux. usage: finish.py <frames> <graded> <mix.wav> <out.mp4>
import sys,subprocess,os
from PIL import Image
from multiprocessing import Pool
D,G,A,O=map(os.path.abspath,sys.argv[1:5]);os.makedirs(G,exist_ok=True)
GM=dict(bar=1.12,tv=1.18,hated=1.08,ask=1.12,told=1.10,through=1.10,back=1.10,counter=1.05,nooffice=1.10)
R=[]
for l in open('/tmp/stubbs-shots.txt'):
    _,n,r,_2=l.split();a,b=map(int,r.split('-'));R+=[(i,GM.get(n,1.0)) for i in range(a,b+1)]
def f(q):
    i,g=q;s=os.path.realpath(f'{D}/f{i:05d}.jpg');o=f'{G}/f{i:05d}.jpg'
    if g==1.0: os.symlink(s,o+'.new');os.replace(o+'.new',o)
    else:
        x=[k/255 for k in range(256)];t=[int(255*(v**(1/g) if v>0.012 else v)+.5) for v in x];Image.open(s).convert('RGB').point(t*3).save(o+'.tmp.jpg',quality=97,subsampling=0);os.replace(o+'.tmp.jpg',o)
if __name__=='__main__':
    with Pool(2) as p: p.map(f,R,chunksize=20)
    subprocess.check_call(['ffmpeg','-v','error','-y','-framerate','30','-i',f'{G}/f%05d.jpg','-i',A,'-c:v','libx264','-preset','slow','-crf','15','-maxrate','9500k','-bufsize','19000k','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','-shortest',O])
