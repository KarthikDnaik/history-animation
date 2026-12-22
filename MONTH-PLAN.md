# One-month plan: 22 Dec 2026 to 21 Jan 2027 (Karthik's order, 22 Dec 2026)
"For one month we post ONE video per day. It should be so detailed there is no room for error: smoother animation, good
voiceover, proper lighting." **This file beats STRATEGY.md, RUNBOOK.md and any run prompt. The nightly review must not edit it.**

## Posting
- ONE video a day: one YouTube Short at ~23:30 IST and one Instagram reel at 11:00 IST. Never a second reel or a second YouTube post
  on this channel in a day. If Buffer shows two on one day, move the later one to the next empty day.
- YouTube dueAt = previous YouTube sentAt + 24 h + 5 min, and at most 2 YouTube posts per rolling 24 h over BOTH YouTube channels
  (look at, but never touch, the marble channel).
- Buffer refuses a second YouTube post within 24 h of the last one (seen 22 Dec), so a post cannot be pulled earlier than previous sentAt + 24 h.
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
**Read rules/cinema-light.md first: its light, lens and motion rules are part of the quality gate (item 7).** Use engine/src/lib3d/cine.ts in every build.
engine/src/videos/dogs (committed with its assets). Reuse: PBR ground with snow mask, grass tufts, rocks, per-frame instance culling
(keeps ~3 s/frame), cloud sky shader, flame sprites, pose cross-fades, sandbags, plank walls.
Heavy models: simplify with `npx @gltf-transform/cli simplify`; log renderer.info triangles and keep a frame under ~4.5M.

## Voice
ElevenLabs "Declan Sage" kqVT88a5QfII1HNAEPTJ, eleven_v4, ONE take (about 640-1,000 credits). Call account_get_usage first.
- On the FREE tier: 10,000 credits a month, no commercial licence, and published audio must carry "elevenlabs.io" in the TITLE. So while the
  tier is "free": end the YouTube title with "(voice: elevenlabs.io)" and put "Voice: elevenlabs.io" first in the credits/caption.
- On a paid tier: no title credit.
- Credits too low for the script: use the Qwen narrator (voice/design/vdesign.py), one take, never a cut-down script.

## Build queue (work from the top; set by the 22 Dec check)
1. **Chips the war dog: REBUILD the picture** (script, ElevenLabs take, word timings and sound exist, so no voice credits). Failed: blown-out
   white skies, sandbags floating beside the soldier, soldiers with stuck-out arms, low-poly bushes, medals cut off by the frame, an empty
   beige letter shot, captions popping over each other, true peak -0.5 dB. Both posts are Buffer DRAFTS (reel 6b29d7abb3fbd43a63a57d6a,
   YouTube 6b29d7b48ce2727aa1119795): after a pass, publish under a NEW file name, attach it, add the voice credit, schedule.
2. **Stubbs the cat mayor: REBUILD the picture** (voice and sound exist). Failed: paws detached from the cat in shot 1, glowing orange fur,
   plain coloured boxes as bottles, near-empty floor/window shots, cat tiny or cropped, town sign cut off, black sets, captions popping over
   each other. Drafts: reel 6b2a5ea4450091ed1502d56b, YouTube 6b2a5eb2706b0a7980895a2d.
3. Then the topic queue in STRATEGY.md. Never schedule a video straight from an old build without the 12-point check.

## Calendar on 22 Dec, 17:00 IST
- YouTube ~23:30: 22 Dec anti-tank dogs v6 (scheduled; v5 is a Buffer draft, do not post it too), 23 Dec Sergeant Bill (scheduled 23:35), 24 Dec Nils Olav (scheduled 23:40),
  then Tama, MacGregor, Barb alternating with new builds that passed. The Buffer draft of the OLD dogs video (6b2953c64dfb42af070a5d60) must never go out.
- Instagram 11:00: 23 Dec Tama (scheduled), 24 Dec on = the newest build that passed.
