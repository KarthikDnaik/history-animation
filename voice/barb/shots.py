import json, re, sys
W = json.load(open("/home/claude/shorts/src/videos/barb/words.json")); D = W.get("duration"); W = W["words"]
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
at = lambda l, w: next(o["s"] for o in W if o["line"] >= l and n(o["w"]) == n(w))
ls = lambda i: next(o["s"] for o in W if o["line"] == i)
le = lambda i: [o for o in W if o["line"] == i][-1]["e"]
T = [0, at(0,"train"), ls(1), at(1,"train"), ls(2), at(2,"pounds"), ls(3), le(3)-0.05, ls(4), at(4,"july"), at(4,"ships"), ls(5), at(5,"towns"), at(5,"first"),
     ls(6), at(6,"torpedo"), ls(7), at(7,"switch"), at(7,"itself"), ls(8), at(8,"digging"), ls(9), ls(10), at(10,"charge"), ls(11), at(11,"set"), at(11,"ran"),
     ls(12), at(12,"hit"), ls(13), at(13,"two"), ls(14), at(14,"mail"), ls(15), ls(16)]
TOTAL = round(D * 30)
A = [0] + [round((t - 0.12) * 30) for t in T[1:]]; B = A[1:] + [TOTAL]
if __name__ == "__main__":
    print("TOTAL", TOTAL)
    for i, (a, b) in enumerate(zip(A, B)): print(i + 1, a, b, b - a)
    print("MID", ",".join(str((a + b) // 2) for a, b in zip(A, B)))
