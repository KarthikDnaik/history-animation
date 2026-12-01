import subprocess, json, numpy as np, os, sys
from PIL import Image
W,H=1440,2560; N=1006; D='/home/claude/shorts/out/byron'
bad=set(json.load(open(sys.argv[1]))) if len(sys.argv)>1 else set()
fix={int(f[1:-4]) for f in os.listdir(D+'/fix') if f.endswith('.png')}
dec=subprocess.Popen(['ffmpeg','-v','error','-f','concat','-safe','0','-i',D+'/final/list.txt','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,cwd=D+'/final')
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-i','/home/claude/byron/audio/mix.wav',
  '-c:v','libx264','-preset','slow','-crf','20','-pix_fmt','yuv420p','-color_range','tv','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',D+'/byron_final.mp4'],stdin=subprocess.PIPE)
used=0
for i in range(N):
    buf=dec.stdout.read(W*H*3)
    if i in fix:
        im=Image.open(f'{D}/fix/f{i}.png').convert('RGB')
        if im.size!=(W,H): im=im.resize((W,H),Image.LANCZOS)
        buf=im.tobytes(); used+=1
    enc.stdin.write(buf)
enc.stdin.close(); enc.wait(); print('replaced',used,'missing',sorted(bad-fix)[:20])
