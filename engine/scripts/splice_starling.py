# usage: splice_starling.py seg.mp4 seg_first_frame patch.mp4 patch_first_frame out.mp4 -- overwrite frames of seg with a re-rendered patch
import sys, subprocess, tempfile, os, shutil
seg, so, pat, po, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], int(sys.argv[4]), sys.argv[5]
d = tempfile.mkdtemp(dir="/home/claude/shorts/out/starling"); e = tempfile.mkdtemp(dir="/home/claude/shorts/out/starling")
subprocess.run(["ffmpeg", "-v", "error", "-i", seg, "-start_number", str(so), f"{d}/%05d.png"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-i", pat, "-start_number", str(po), f"{e}/%05d.png"], check=True)
for f in os.listdir(e):
    if os.path.exists(f"{d}/{f}"): shutil.copy(f"{e}/{f}", f"{d}/{f}")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-start_number", str(so), "-i", f"{d}/%05d.png", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuvj420p", out], check=True)
shutil.rmtree(d); shutil.rmtree(e); print("spliced", len(os.listdir) if False else "", out)
