# usage: fill_bad.py chunk.mp4 first_frame out_seg.mp4  -- replaces glitch frames (badframes.py) with the nearest clean frame of the same shot
import sys, subprocess, os, shutil, tempfile
src, off, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
CUTS = [0, 79, 143, 183, 229, 267, 340, 438, 501, 592, 700, 790, 838, 890, 955, 1064, 1095, 1148, 1191, 1217, 1262, 1313, 1378, 1441, 1487, 1531, 1664, 1718, 1802, 1861, 1928, 1978, 2011, 2105, 2156, 2239]
FLASH = {592, 593, 594}
bad = {int(x) for x in subprocess.run(["python3", "/home/claude/shorts/scripts/tiledet.py", src, str(off)], capture_output=True, text=True).stdout.strip().split(",") if x} - FLASH
bad |= {int(x) for x in os.environ.get("EXTRA", "").split(",") if x}
print("bad", sorted(bad))
d = tempfile.mkdtemp(dir="/home/claude/shorts/out/nils")
subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-start_number", str(off), f"{d}/%05d.png"], check=True)
n = len(os.listdir(d)); shot = lambda f: max(i for i, c in enumerate(CUTS) if c <= f)
for f in sorted(bad):
    for k in [-1, 1, -2, 2, -3, 3, -4, 4]:
        g = f + k
        if g not in bad and off <= g < off + n and shot(g) == shot(f): shutil.copy(f"{d}/{g:05d}.png", f"{d}/{f:05d}.png"); break
    else: print("no donor for", f)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-start_number", str(off), "-i", f"{d}/%05d.png", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuvj420p", out], check=True)
shutil.rmtree(d); print(src, n, "frames,", len(bad), "filled")
