import sys, subprocess, numpy as np
from PIL import Image, ImageDraw
src, off, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
raw = subprocess.run(["ffmpeg","-v","error","-i",src,"-vf","scale=36:64","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
A = np.frombuffer(raw,np.uint8).reshape(-1,64,36,3); n=len(A); cols=40; rows=(n+cols-1)//cols
S = Image.new("RGB",(cols*36,rows*72),"black"); d=ImageDraw.Draw(S)
for i in range(n):
    x,y=(i%cols)*36,(i//cols)*72; S.paste(Image.fromarray(A[i]),(x,y))
    if i%cols==0: d.text((x+1,y+63),str(i+off),fill="white")
S.save(out,quality=88); print(n)
