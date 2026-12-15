# usage: fill_bad.py chunk.mp4 first_frame out_seg.mp4  -- replaces glitch frames (badframes.py) with the nearest clean frame of the same shot
import sys, subprocess, os, shutil, tempfile
src, off, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
CUTS = [0, 37, 82, 164, 218, 256, 313, 357, 386, 428, 478, 516, 571, 655, 712, 770, 831, 858, 903, 1000, 1036, 1121, 1156, 1183, 1247, 1297, 1360, 1422, 1496, 1582, 1630, 1682, 1750, 1799, 1864, 1886, 1927, 1991, 2036]
FLASH = {428, 429, 430}
bad = {int(x) for x in subprocess.run(["python3", "/home/claude/shorts/scripts/tiledet.py", src, str(off)], capture_output=True, text=True).stdout.strip().split(",") if x} - FLASH
bad |= {int(x) for x in os.environ.get("EXTRA", "").split(",") if x}
print("bad", sorted(bad))
d = tempfile.mkdtemp(dir="/home/claude/shorts/out/sullivan")
subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-start_number", str(off), f"{d}/%05d.png"], check=True)
n = len(os.listdir(d)); shot = lambda f: max(i for i, c in enumerate(CUTS) if c <= f)
for f in sorted(bad):
    for k in [-1, 1, -2, 2, -3, 3, -4, 4]:
        g = f + k
        if g not in bad and off <= g < off + n and shot(g) == shot(f): shutil.copy(f"{d}/{g:05d}.png", f"{d}/{f:05d}.png"); break
    else: print("no donor for", f)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-start_number", str(off), "-i", f"{d}/%05d.png", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuvj420p", out], check=True)
shutil.rmtree(d); print(src, n, "frames,", len(bad), "filled")
