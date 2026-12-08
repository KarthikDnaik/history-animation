# Pick and download a real composed track for a Short (Kevin MacLeod / incompetech.com, CC BY 4.0 — commercial use OK
# with this credit in the description: Music: "<Title>" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0).
# usage: python3 pick.py <out.mp3> <mood> [--bpm 80-130] [--seed N]
#   mood: comedy | tension | war | epic | sad   (comedy = Humorous+Bouncy/Grooving, tension = Suspenseful/Mysterious/
#   Dark+Driving, war = Action/Intense/Driving, epic = Epic/Action, sad = Somber/Calming)
# Prints the title and the credit line. Never reuses a title listed in used.txt next to this file (appends the pick).
import json, sys, random, os, urllib.request, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, "incompetech_pack.json")))["tracks"]
out, mood = sys.argv[1], sys.argv[2]
lo, hi = 0, 999
if "--bpm" in sys.argv: lo, hi = map(int, sys.argv[sys.argv.index("--bpm") + 1].split("-"))
seed = int(sys.argv[sys.argv.index("--seed") + 1]) if "--seed" in sys.argv else None
WANT = {"comedy": ({"Humorous"}, {"Bouncy", "Grooving"}), "tension": ({"Suspenseful", "Mysterious", "Unnerving"}, {"Driving", "Dark", "Intense"}),
        "war": ({"Action", "Intense", "Aggressive"}, {"Driving", "Epic", "Dark"}), "epic": ({"Epic"}, {"Action", "Uplifting", "Intense"}),
        "sad": ({"Somber", "Calming"}, {"Dark", "Relaxed", "Calm"})}[mood]
used_p = os.path.join(HERE, "used.txt"); used = set(open(used_p).read().split("\n")) if os.path.exists(used_p) else set()
c = [t for t in T if WANT[0] & set(t["feel"]) and WANT[1] & set(t["feel"]) and lo <= (t["bpm"] or 0) <= hi
     and 40 <= t["duration_seconds"] and t["title"] not in used and "Farting" not in t["title"]]
random.Random(seed).shuffle(c)
t = c[0]
urllib.request.urlretrieve(t["url"], out)
open(used_p, "a").write(t["title"] + "\n")
print(t["title"], t["bpm"], t["feel"])
print(f'CREDIT: Music: "{t["title"]}" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0')
