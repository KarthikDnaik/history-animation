import json, re, sys
W = json.load(open("/home/claude/shorts/src/videos/sullivan/words.json")); D = W.get("duration"); W = W["words"]
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
at = lambda l, w: next(o["s"] for o in W if o["line"] >= l and n(o["w"]) == n(w))
ls = lambda i: next(o["s"] for o in W if o["line"] == i)
le = lambda i: [o for o in W if o["line"] == i][-1]["e"]
T = [0, at(0,"seven"), ls(1), ls(2), at(2,"knocked"), ls(3), at(3,"edge"), ls(4), at(4,"own"), ls(5), at(5,"holds"), ls(6), at(6,"hole"), ls(7), ls(8), at(8,"head"), ls(9), at(9,"for"),
     ls(10), at(10,"stepped"), at(10,"and"), ls(11), at(11,"laces"), ls(12), at(12,"one"), at(12,"said"), ls(13), at(13,"it"), ls(14), at(14,"right"), ls(15), ls(16), at(16,"bear"), at(16,"steal"), ls(17), ls(18), at(18,"time")]
TOTAL = round(D * 30)
A = [0] + [round((t - 0.12) * 30) for t in T[1:]]; B = A[1:] + [TOTAL]
if __name__ == "__main__":
    print("TOTAL", TOTAL)
    for i, (a, b) in enumerate(zip(A, B)): print(i + 1, a, b, b - a)
    print("MID", ",".join(str((a + b) // 2) for a, b in zip(A, B)))
