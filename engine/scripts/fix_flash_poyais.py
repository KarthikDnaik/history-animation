# rebuild the two white-flash frames (326, 327) from frame 328 (white alpha 0.2): usage fix_flash_truce.py seg.mp4 out.mp4
import sys, subprocess, numpy as np, tempfile, os, shutil
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
d = tempfile.mkdtemp(dir="/home/claude/shorts/out/poyais")
subprocess.run(["ffmpeg", "-v", "error", "-i", src, f"{d}/%05d.png"], check=True)   # 1-based names
f328 = np.asarray(Image.open(f"{d}/{328 + 1:05d}.png")).astype(float)
U = np.clip((f328 - 0.2 * 255) / 0.8, 0, 255)
for f, a in [(326, 0.85), (327, 0.5), (329, 0.0)]: Image.fromarray(np.clip((1 - a) * U + a * 255, 0, 255).astype(np.uint8)).save(f"{d}/{f + 1:05d}.png")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{d}/%05d.png", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuvj420p", out], check=True)
shutil.rmtree(d); print("ok")
