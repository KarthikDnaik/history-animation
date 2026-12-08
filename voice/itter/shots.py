import json, re
W = json.load(open("/home/claude/shorts/src/videos/itter/words.json")); D = W["duration"]; W = W["words"]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
def at(l, w, n=0): return [o for o in W if o["line"] >= l and norm(o["w"]) == norm(w)][n]["s"]
ls = lambda i: next(o["s"] for o in W if o["line"] == i)
T0 = [0, at(0,"and"), at(0,"german"), ls(1), at(1,"hitler"), at(1,"war"), ls(2), at(2,"prison"), ls(3), at(3,"famous"), at(3,"tennis"), at(3,"they"), ls(4), at(4,"the",1), ls(5), at(5,"major"), ls(6), at(6,"one"), at(6,"fourteen"), ls(7), ls(8), at(8,"about"), ls(9), at(9,"they"), ls(10), at(10,"then"), ls(11), at(11,"pulling"), at(11,"line"), ls(12), at(12,"tennis"), at(12,"sprints"), ls(13), at(13,"hear"), ls(14), at(14,"and")]
TOTAL = round(D * 30)
S = [0] + [round((t - 0.12) * 30) for t in T0[1:]] + [TOTAL]
if __name__ == "__main__":
    print("TOTAL", TOTAL)
    for i in range(36): print(i + 1, S[i], S[i + 1], round((S[i + 1] - S[i]) / 30, 2))
