# usage: fill_capy.py chunk.mp4 first_frame out_seg.mp4 -- finds glitch frames (top strip tiled) and swaps in the nearest clean frame of the same shot
import sys, subprocess, os, shutil, tempfile, numpy as np
src, off, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
CUTS = [0, 52, 104, 176, 222, 267, 292, 341, 380, 452, 484, 529, 557, 593, 621, 655, 691, 734, 777, 815, 863, 893, 949, 1015, 1043, 1097, 1157, 1212, 1290, 1337, 1408, 1484, 1586, 1714, 1756, 1814, 1846]
FLASH = {104, 105, 106}
shot = lambda f: max(i for i, c in enumerate(CUTS) if c <= f)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", "scale=180:320,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
A = np.frombuffer(raw, np.uint8).reshape(-1, 320, 180).astype(float)
sc = []
for a in A:
    top = a[4:28, 0:60]
    sc.append(min(np.abs(a[y:y + 24, 0:60] - top).mean() for y in range(60, 296, 2)))
sc = np.array(sc); n = len(sc)
bad = set()
for i in range(n):
    f = i + off
    if f in FLASH: continue
    same = [j for j in range(n) if shot(j + off) == shot(f)]
    med = np.median(sc[same])
    if sc[i] < 0.6 or sc[i] < 0.2 * med: bad.add(f)
print("bad", len(bad), "of", n)
d = tempfile.mkdtemp(dir="/home/claude/shorts/out/capy")
subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-start_number", str(off), f"{d}/%05d.png"], check=True)
miss = []
for f in sorted(bad):
    for k in [-1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6, 6, -8, 8, -10, 10]:
        g = f + k
        if g not in bad and off <= g < off + n and shot(g) == shot(f): shutil.copy(f"{d}/{g:05d}.png", f"{d}/{f:05d}.png"); break
    else: miss.append(f)
print("no donor:", miss)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-start_number", str(off), "-i", f"{d}/%05d.png", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuvj420p", out], check=True)
shutil.rmtree(d); print(src, n, "frames,", len(bad), "filled")
