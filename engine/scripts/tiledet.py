# detect "top strip tiled down the frame" glitch frames: bands of the frame look alike. usage: tiledet.py video first_frame
import sys, subprocess, numpy as np
src, off = sys.argv[1], int(sys.argv[2])
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", "scale=90:160,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
A = np.frombuffer(raw, np.uint8).reshape(-1, 160, 90).astype(float)
bad = []
for i, a in enumerate(A):
    # glitch period unknown (1/8 of 1920 = 240 px = 20 rows here); test periods 10..40 rows
    best = min(np.abs(a[p:] - a[:-p]).mean() for p in range(8, 41))
    if best < 12.0: bad.append(i + off)
print(",".join(map(str, bad)))
