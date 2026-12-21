# usage: sf.py search "<q>" [animated] | sf.py get <uid> <outdir>
import sys, json, urllib.request, urllib.parse, os, zipfile, io
T = os.environ["SKETCHFAB_TOKEN"]  # never commit the token
import time
def api(path, auth=False):
    for k in range(8):
        try:
            r = urllib.request.Request("https://api.sketchfab.com/v3" + path, headers={"Authorization": f"Token {T}"} if auth else {})
            return json.load(urllib.request.urlopen(r, timeout=30))
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            w = int(e.headers.get("Retry-After") or 20 * (k + 1)); print("429, waiting", w, file=sys.stderr); time.sleep(w)
    raise SystemExit("rate limited")
if sys.argv[1] == "search":
    res = []
    for lic in ("by", "cc0"):
        q = {"type": "models", "q": sys.argv[2], "downloadable": "true", "count": 12, "sort_by": "-likeCount", "license": lic}
        if len(sys.argv) > 3: q["animated"] = "true"
        res += api("/search?" + urllib.parse.urlencode(q))["results"]
    for m in sorted(res, key=lambda m: -m["likeCount"])[:12]:
        print(m["uid"], m["likeCount"], m["license"]["label"][:16], m["faceCount"], "anim%d" % m["animationCount"], m["name"][:45], "|", m["user"]["username"])
else:
    uid, out = sys.argv[2], sys.argv[3]; os.makedirs(out, exist_ok=True)
    m = api(f"/models/{uid}"); d = api(f"/models/{uid}/download", True)
    data = urllib.request.urlopen(d["glb"]["url"], timeout=120).read()
    open(f"{out}/model.glb", "wb").write(data)
    json.dump({"uid": uid, "name": m["name"], "author": m["user"]["displayName"], "user": m["user"]["username"], "license": m["license"]["label"], "url": m["viewerUrl"]}, open(f"{out}/credit.json", "w"), indent=1)
    print(out, len(data), m["license"]["label"], m["user"]["displayName"])
