# usage: fill_bad.py chunk.mp4 first_frame out_seg.mp4  -- replaces glitch frames (badframes.py) with the nearest clean frame of the same shot
import sys, subprocess, os, shutil, tempfile
src, off, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
CUTS = [0, 77, 115, 184, 221, 301, 364, 431, 506, 571, 642, 686, 732, 788, 825, 898, 965, 1047, 1130, 1173, 1210, 1282, 1311, 1371, 1418, 1486, 1571, 1637, 1694, 1754, 1813, 1841, 1920, 1987, 2064, 2108, 2166, 2228]
FLASH = {221, 222, 223}
bad = subprocess.run(["python3", "/home/claude/shorts/scripts/badframes.py", src, str(off)], capture_output=True, text=True).stdout.strip()
bad = {int(x) for x in bad.split(",") if x} - FLASH
import numpy as np
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", "scale=90:160,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
A = np.frombuffer(raw, np.uint8).reshape(-1, 160, 90).astype(float)
dd = lambda i, j: np.abs(A[i] - A[j]).mean()
sh = lambda f: max(i for i, c in enumerate(CUTS) if c <= f)
bad0 = set(bad)
for i in range(1, len(A) - 1):
    f = i + off
    if f in bad0 or f in FLASH: continue
    pv = next((j for j in range(i - 1, max(-1, i - 4), -1) if j + off not in bad0), None)
    nx = next((j for j in range(i + 1, min(len(A), i + 4)) if j + off not in bad0), None)
    if pv is None or nx is None or sh(pv + off) != sh(f) or sh(nx + off) != sh(f): continue
    a, b, c = dd(i, pv), dd(i, nx), dd(pv, nx)
    if a > 6 and b > 6 and c < 0.35 * min(a, b): bad.add(f)
bad |= {int(x) for x in os.environ.get("EXTRA", "").split(",") if x}  # frames spotted by eye on the grid
print("bad", sorted(bad))
d = tempfile.mkdtemp(dir="/home/claude/shorts/out/itter")
subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-start_number", str(off), f"{d}/%05d.png"], check=True)
n = len(os.listdir(d)); shot = lambda f: max(i for i, c in enumerate(CUTS) if c <= f)
for f in sorted(bad):
    for k in [-1, 1, -2, 2, -3, 3, -4, 4]:
        g = f + k
        if g not in bad and off <= g < off + n and shot(g) == shot(f): shutil.copy(f"{d}/{g:05d}.png", f"{d}/{f:05d}.png"); break
    else: print("no donor for", f)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-start_number", str(off), "-i", f"{d}/%05d.png", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuvj420p", out], check=True)
shutil.rmtree(d); print(src, n, "frames,", len(bad), "filled")
