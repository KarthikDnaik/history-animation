# usage: fill_bad.py chunk.mp4 first_frame out_seg.mp4  -- replaces glitch frames (badframes.py) with the nearest clean frame of the same shot
import sys, subprocess, os, shutil, tempfile
src, off, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
CUTS = [0, 46, 110, 177, 214, 241, 325, 353, 409, 481, 532, 597, 682, 760, 800, 877, 937, 1008, 1038, 1113, 1172, 1189, 1245, 1296, 1360, 1447, 1491, 1547, 1619, 1690, 1770, 1859, 1937, 1970, 1997, 2047]
FLASH = {241, 242, 243}
bad = {int(x) for x in subprocess.run(["python3", "/home/claude/shorts/scripts/tiledet.py", src, str(off)], capture_output=True, text=True).stdout.strip().split(",") if x} - FLASH
bad |= {int(x) for x in os.environ.get("EXTRA", "").split(",") if x}
print("bad", sorted(bad))
d = tempfile.mkdtemp(dir="/home/claude/shorts/out/christmas-truce")
subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-start_number", str(off), f"{d}/%05d.png"], check=True)
n = len(os.listdir(d)); shot = lambda f: max(i for i, c in enumerate(CUTS) if c <= f)
for f in sorted(bad):
    for k in [-1, 1, -2, 2, -3, 3, -4, 4]:
        g = f + k
        if g not in bad and off <= g < off + n and shot(g) == shot(f): shutil.copy(f"{d}/{g:05d}.png", f"{d}/{f:05d}.png"); break
    else: print("no donor for", f)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-start_number", str(off), "-i", f"{d}/%05d.png", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuvj420p", out], check=True)
shutil.rmtree(d); print(src, n, "frames,", len(bad), "filled")
