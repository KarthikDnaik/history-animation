# usage: badframes.py chunk.mp4 offset -> comma list of absolute frame numbers whose image is the top 1/8 strip tiled down
import sys, subprocess, numpy as np
p = subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-vf","scale=90:160,format=gray","-f","rawvideo","-"],capture_output=True).stdout
a = np.frombuffer(p, np.uint8).reshape(-1,160,90).astype(float)
d1 = np.abs(a[:,0:20]-a[:,20:40]).mean((1,2)); d2 = np.abs(a[:,60:80]-a[:,80:100]).mean((1,2)); d3 = np.abs(a[:,120:140]-a[:,140:160]).mean((1,2))
bad = np.where((d1 < 8) & (d2 < 8) & (d3 < 8))[0]
print(",".join(str(int(i) + int(sys.argv[2])) for i in bad))
print(len(a), len(bad), file=sys.stderr)
