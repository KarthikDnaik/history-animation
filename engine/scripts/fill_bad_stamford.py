# usage: fill_bad.py chunk.mp4 first_frame out_seg.mp4  -- replaces glitch frames (badframes.py) with the nearest clean frame of the same shot
import sys, subprocess, os, shutil, tempfile
src, off, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
CUTS = [0, 28, 83, 106, 128, 161, 195, 213, 231, 299, 353, 404, 443, 494, 569, 628, 671, 712, 771, 827, 876, 946, 985, 1045, 1109, 1145, 1174, 1212, 1278, 1309, 1345, 1366, 1407, 1464, 1509, 1530, 1549, 1604, 1656, 1717, 1750, 1782, 1820, 1887, 1951, 2003, 2047, 2081]
FLASH = {1109, 1110, 1111}
bad = {int(x) for x in subprocess.run(["python3", "/home/claude/shorts/scripts/tiledet.py", src, str(off)], capture_output=True, text=True).stdout.strip().split(",") if x} - FLASH
bad |= {int(x) for x in os.environ.get("EXTRA", "").split(",") if x}
print("bad", sorted(bad))
d = tempfile.mkdtemp(dir="/home/claude/shorts/out/stamford")
subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-start_number", str(off), f"{d}/%05d.png"], check=True)
n = len(os.listdir(d)); shot = lambda f: max(i for i, c in enumerate(CUTS) if c <= f)
for f in sorted(bad):
    for k in [-1, 1, -2, 2, -3, 3, -4, 4]:
        g = f + k
        if g not in bad and off <= g < off + n and shot(g) == shot(f): shutil.copy(f"{d}/{g:05d}.png", f"{d}/{f:05d}.png"); break
    else: print("no donor for", f)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-start_number", str(off), "-i", f"{d}/%05d.png", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuvj420p", out], check=True)
shutil.rmtree(d); print(src, n, "frames,", len(bad), "filled")
