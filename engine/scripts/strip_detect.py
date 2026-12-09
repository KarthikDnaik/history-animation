# usage: strip_detect.py chunk.mp4 first_frame -> comma list of glitch frames (the top strip tiled down/across the frame)
import sys, subprocess, numpy as np
src, off = sys.argv[1], int(sys.argv[2])
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", "scale=180:320,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
A = np.frombuffer(raw, np.uint8).reshape(-1, 320, 180).astype(float)
bad, sc = [], []
for i, a in enumerate(A):
    top = a[4:28, 0:60]
    best = min(np.abs(a[y:y + 24, 0:60] - top).mean() for y in range(60, 296, 2))
    sc.append(best)
    if best < 7: bad.append(i + off)
if len(sys.argv) > 3: print(" ".join(f"{i+off}:{s:.0f}" for i, s in enumerate(sc)))
print(",".join(map(str, bad)))
