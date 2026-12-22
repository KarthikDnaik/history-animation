# One-month plan: 22 Dec 2026 to 21 Jan 2027 (Karthik's order, 22 Dec 2026)
"For one month we post ONE video per day. It should be so detailed there is no room for error: smoother animation, good
voiceover, proper lighting." **This file beats STRATEGY.md, RUNBOOK.md and any run prompt. The nightly review must not edit it.**

## Posting
- ONE video a day: one YouTube Short at ~23:30 IST and one Instagram reel at 11:00 IST. Never a second reel or a second YouTube post
  on this channel in a day. If Buffer shows two on one day, move the later one to the next empty day.
- YouTube dueAt = previous YouTube sentAt + 24 h + 5 min, and at most 2 YouTube posts per rolling 24 h over BOTH YouTube channels
  (look at, but never touch, the marble channel).
- One build a day (the 03:17 run; the 13:17 run is off). A finished build joins the END of the queue. Nothing is posted the day it is
  built unless the queue is empty, so nobody ever has to rush. If a build fails QA, it waits. The finished 2D Shorts (Bill, Nils Olav,
  Tama, MacGregor, Barb) are the reserve that keeps the day covered.

## Quality gate (every item, every video; write the results into the build's qa.md)
1. **Look at the motion, not at a few stills.** Contact sheet of EVERY 6th frame (270 px wide), read all of it; then every single frame
   of any shot with a character starting/stopping, a leap, a camera move over 2 m or an explosion. On 21 Dec a 24-frame sheet
   "passed" a video that had a plank across the lens, cone "grass" and a dog sunk in the ground.
2. No camera or character path through walls, trenches, trees, wire or terrain. Subject visible and unobstructed in every shot.
3. Feet on the ground; no hovering, sinking or sliding (run speed matches the stride).
4. No placeholder geometry: no bare cones, boxes, flat-colour walls. Everything textured (Poly Haven CC0 PBR) and lit.
5. No pose pops: cross-fade loops and clip changes (poseDog() in engine/src/videos/dogs/Dogs.tsx: LOOPS, from/fw).
6. Vehicles travel sideways with a tracking camera; they never just grow.
7. Light: image-based light (HDRI) + warm low key sun + cool fill, a clouded sky darker than the subject, no blown-out ground.
8. Every shot shows what the sentence says ("food under tanks" = the bowl is in frame).
9. Captions: a new word never overlaps the one before (pop from 0.82 up, never from above 1); readable over the picture.
10. Sound: -14 LUFS (+-0.5), true peak <= -1 dB; each blast/impact on screen has its sound on the same frame.
11. Facts checked against two sources; disputed claims hedged. Credits complete.
12. Render as an image sequence (scripts/dogs-seq.sh a-b dir) so one bad shot can be re-rendered alone. Fix, then re-check that shot.
If any item fails and cannot be fixed in the run: do not post it. Post the next finished video in the queue and say so.

## Reference build
engine/src/videos/dogs (committed with its assets). Reuse: PBR ground with snow mask, grass tufts, rocks, per-frame instance culling
(keeps ~3 s/frame), cloud sky shader, flame sprites, pose cross-fades, sandbags, plank walls.
Heavy models: simplify with `npx @gltf-transform/cli simplify`; log renderer.info triangles and keep a frame under ~4.5M.

## Voice
ElevenLabs "Declan Sage" kqVT88a5QfII1HNAEPTJ, eleven_v4, ONE take (about 640-1,000 credits). Call account_get_usage first.
- On the FREE tier: 10,000 credits a month, no commercial licence, and published audio must carry "elevenlabs.io" in the TITLE. So while the
  tier is "free": end the YouTube title with "(voice: elevenlabs.io)" and put "Voice: elevenlabs.io" first in the credits/caption.
- On a paid tier: no title credit.
- Credits too low for the script: use the Qwen narrator (voice/design/vdesign.py), one take, never a cut-down script.
