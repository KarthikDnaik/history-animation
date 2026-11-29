# caption/cue text per phrase (same order as qperform.S): numbers as digits, the rest as spoken
D = [
"In 1915, a pig swam away from the German Navy, and the British gave her an Iron Cross.",
"She lived on the German cruiser Dresden, kept on board as future dinner.",
"In March 1915, two British warships cornered the Dresden off Robinson Crusoe Island.",
"Rather than surrender, the Germans blew up their own ship, and abandoned it.",
"Everyone got off. Except the pig.",
"An hour later, British sailors spotted something paddling toward them.",
"One sailor dived in to save her, and the panicking pig nearly drowned him.",
"They hauled her aboard HMS Glasgow, and named her Tirpitz, after the German admiral.",
"Then the crew awarded her the Iron Cross, for staying with her ship to the last.",
"She became the ship's mascot for a whole year.",
"Later, she was auctioned for the Red Cross, and raised £1,785.",
"And her head is still in the Imperial War Museum in London.",
"Send this to the friend who would switch sides for snacks."
]
if __name__ == "__main__":
    import json, sys
    sys.path.insert(0, ".")
    from qperform import S
    assert len(S) == len(D)
    W = []
    for (li, _, _, _), d in zip(S, D):
        for w in d.split(): W.append({"w": w, "s": 0, "e": 0, "line": li})
    # placeholder timings at ~2.8 words/s so the build can be tested before the voice lands
    t = 0.3
    for w in W: w["s"] = round(t, 3); w["e"] = round(t + 0.3, 3); t += 0.36
    json.dump({"words": W, "duration": round(t + 1.0, 3)}, open("/home/claude/shorts/src/videos/tirpitz/words.json", "w"))
    print(len(W), t)
