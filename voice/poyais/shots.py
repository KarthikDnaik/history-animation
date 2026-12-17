import json, re, sys
src = open("/home/claude/shorts/src/videos/poyais/story.ts").read()
D = json.load(open("/home/claude/shorts/src/videos/poyais/words.json")); W = D["words"]
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
at = lambda l, w: next(o["s"] for o in W if o["line"] >= l and n(o["w"]) == n(w))
lineStart = lambda i: next(o["s"] for o in W if o["line"] == i)
T = [eval(m.replace("lineStart", "lineStart")) for m in re.findall(r'\["(?:day|night)", "\w+", \(\) => (.+?)\],', src)]
TOTAL = round(D["duration"] * 30)
A = [0] + [int((t - 0.12) * 30 + 0.5) for t in T[1:]]; B = A[1:] + [TOTAL]
if __name__ == "__main__":
    print("TOTAL", TOTAL)
    for i, (a, b) in enumerate(zip(A, B)): print(i + 1, a, b, b - a, end=" | ")
    print("\nMID", ",".join(str((a + b) // 2) for a, b in zip(A, B)))
