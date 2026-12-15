# rebuild the two white-flash frames (428, 429) from frame 430 (white alpha 0.2): usage fix_flash_truce.py seg.mp4 out.mp4
import sys, subprocess, numpy as np, tempfile, os, shutil
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
d = tempfile.mkdtemp(dir="/home/claude/shorts/out/sullivan")
subprocess.run(["ffmpeg", "-v", "error", "-i", src, f"{d}/%05d.png"], check=True)   # 1-based names
f430 = np.asarray(Image.open(f"{d}/{430 + 1:05d}.png")).astype(float)
U = np.clip((f430 - 0.2 * 255) / 0.8, 0, 255)
for f, a in [(428, 0.85), (429, 0.5)]: Image.fromarray(np.clip((1 - a) * U + a * 255, 0, 255).astype(np.uint8)).save(f"{d}/{f + 1:05d}.png")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{d}/%05d.png", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuvj420p", out], check=True)
shutil.rmtree(d); print("ok")
