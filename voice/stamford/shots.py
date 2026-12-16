import json, re
B0="/home/claude/shorts/src/videos/stamford/"
src = open(B0+"story.ts").read(); D = json.load(open(B0+"words.json")); W = D["words"]
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
def at(l, w, end=False): return next(o["e" if end else "s"] for o in W if o["line"] >= l and n(o["w"]) == n(w))
def atN(l, w, k): return [o["s"] for o in W if o["line"] >= l and n(o["w"]) == n(w)][k]
lineStart = lambda i: next(o["s"] for o in W if o["line"] == i); true = True
T = [eval(m) for m in re.findall(r'^  \["\w+", "\w+", \(\) => (.+?)\],', src, re.M)]
TOTAL = round(D["duration"] * 30)
A = [0] + [int((t - 0.12) * 30 + 0.5) for t in T[1:]]; B = A[1:] + [TOTAL]
MID = [(a + b) // 2 for a, b in zip(A, B)]
if __name__ == "__main__":
    print("TOTAL", TOTAL, len(A)); print(" | ".join(f"{i+1} {a} {b-a}" for i, (a, b) in enumerate(zip(A, B)))); print("MID", ",".join(map(str, MID)))
