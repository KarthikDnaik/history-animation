# Brief for one Short (every build run follows this)
Karthik's order: so detailed there is no room for error; smooth animation, good voice, proper light; never save effort or cost.
1. Clone (--depth 1) to /home/claude/history-animation. Read MONTH-PLAN.md (quality gate + your topic), rules/cinema-light.md, **rules/look-ladder.md (27 Dec, must be used in every build)**, STRATEGY.md (script shape, title rules),
   engine/public/cast/CREDITS.md, then engine/src/videos/dogs/{Dogs.tsx,story.ts,captions.tsx,qa.md} and engine/src/lib3d/cine.ts. Run setup.sh. ln -s the engine to
   /home/claude/shorts (the scripts use that path).
2. Work ONLY on your own topic. Your code: engine/src/videos/<slug>/ plus its own entry file and its own copies of the dogs-stills/dogs-seq scripts. Do not edit dogs/ or
   another run's folder. Shared-file edits (topics-done.md, manifest.json) are one line each, with git pull --rebase before every push.
3. Script (new topics): 45-60 s, facts from two sources, STRATEGY.md shape; first sentence is the strangest true thing, last line short. Every line needs a picture you can
   really build. Voice: MONTH-PLAN.md; check the ElevenLabs credits first, one take, then faster-whisper word timings.
4. Look at 2-4 reference photos of each main object and the place. Build a world as rich as dogs: PBR ground, sky with clouds, layered background, vegetation or street detail,
   props with real textures, weather, small living movement (smoke, birds, cloth, people). A different place and palette from dogs: no copied trench.
   People: only properly textured, animated models; never a T-pose, stiff arms or a faceless low-poly dummy. If no good model fits, show people from behind, in
   silhouette, as hands or far away, and say so in qa.md.
5. Pull the camera path and every character path through your own height function; feet stand on the DRAWN mesh (meshY in dogs).
6. Stills of the start, middle and end of EVERY shot before rendering. Look at them at 400 px or wider. Fix until each would be a good poster.
7. Render as image sequences with TWO processes on different ranges (one core each), about 3-6 s a frame. Keep polling in the foreground: do not end your turn while a
   render runs. After stopping a render, check with ps that it is really gone.
8. Check the finished frames: every 6th frame of the whole film, plus a frame-difference pass over all frames; every jump must be a cut, blast or flash.
   Re-render bad shots. Write qa.md: what you looked at, what failed, what you changed. Do not claim a check you did not do.
9. Sound: real CC0 foley on the exact frame, one ambience per place, Kevin MacLeod music, -14 LUFS, true peak <= -1 dB. Transcribe the final file against the script.
10. Publish with engine/scripts/publish.sh as <slug>-3d (a new file name), commit source, assets, credits.md, qa.md and post.md (YouTube title and description, Instagram
   caption, all credits, voice credit per MONTH-PLAN.md). No API token in the repo. Do NOT create or change any Buffer post: a second look comes first.
11. If you run short of time, finish fewer shots well rather than all of them badly, and say plainly what is missing.

## Restart notes (23 Dec 2026): read before step 1
All five runs of 22 Dec were stopped after about 35 minutes by the account's usage limit, and nothing they had made was pushed. So:
- **Look in engine/src/videos/<slug>/ first and continue from what is there** (also read its PROGRESS.md if present). Do not start over.
- **Push early and often**: after the script, after the voice and word timings, after the models and world, after each finished group of shots in code, and after the stills check.
  Keep PROGRESS.md in your folder: what is done, what is next, known faults. Rendered frames stay out of git; push finished shot clips (h264, crf 14) to
  engine/src/videos/<slug>/shots/ only if the total stays under 90 MB, and delete them from the last commit of a finished build.
- Runs now go ONE AT A TIME, so save usage without lowering quality: do not re-read big files, look at contact sheets instead of many single images, and wait for renders
  with long sleeps instead of short polls. More render processes than two do not help.
- Voice takes ALREADY PAID FOR: red-ghost-camel/voice.mp3 (78 s) and winnipeg-bear/voice.mp3 (58 s), with the exact script in script.txt. Use them; do not generate again.
  Check the facts in the script against two sources before building; if a line is wrong, cut it from the audio rather than buying a new take.
- simpson-donkey has a script (script.txt) but no voice yet: check it, then make the one take.

## Sound and look rules from Karthik, 23 Dec evening (all builds, including rebuilds of old sound)
- "Sound effects are childish." No foley: no footsteps, paws, sniffs, grunts, creaks, cloth, whooshes, pops. Mix = voice, music, quiet outdoor air or room tone, plus at most one real recorded event the story is about
  (a gunshot, a train). Model: voice/winnipeg-bear/winnie_sound_clean.py. If a build's old mix has foley, remake the mix.
- Read rules/magnates-style.md and use what fits: light as an event, one accent colour, one hero object per shot, air between sentences. Animated true history stays the niche.
- After the final mix, transcribe it and compare with the script AND the captions.


## Rigging rules (Karthik, 23 Dec 23:28: "everything was off like rigging was not done properly")
The first Winnipeg cut had stiff open fingers, hands beside the things they were meant to hold, dead straight arms and a floating collar. Every build must pass these before a full render:
1. People move with real animation clips (Rocketbox, `public/winnie/clips.*`). Never pose a body by hand-bending bones from the bind pose.
2. Copy the rig helpers from `engine/src/videos/winnipeg-bear/kit.ts`: `closeHands` (finger curl measured from the hand; every hand gets a relaxed 0.42 curl, a grip is 0.8-1), `ik` with ext 0.965 (elbows never lock), `swivel` (elbow down, knee forward), `palm` on a reach, `feet` for riding or sitting astride.
3. A hand that touches or holds something is aimed at the thing itself (`reach.on: (B) => bone position + offset`), not at a fixed point. The handle, rope, note or bread sits inside the fist.
4. Riders sit on the back with a leg down each side and hands on the fur. Seated people touch the seat. Feet stay on the ground.
5. Straps, collars and harness are skinned to the body under them (see the collar in `kit.ts`). If one does not sit right, leave it out.
6. Check clothing textures for dark smudges at the seams.
7. No arms spread like a scarecrow, no sleepwalker arms, no crowd member standing dead still in the foreground.
8. Gate: render two frames per shot at full size, crop to the people, look at every hand, elbow, foot, seat and contact, fix, repeat until clean. Then the full render. Then the same check again on the finished video.
9. Disk: delete `/tmp/remotion-webpack-bundle-*` after every still test (they filled the disk on 23 Dec). Never while a render is running.
10. Render at most 150 frames per run (two at once). A longer run exhausts memory and silently writes black frames. Check the brightness of every frame before joining, and run a black/freeze check on the finished file.
11. When a run crosses from one set to another, the first 2-4 frames can still show the old set. Start a new run at each change of set, and look at the 5 frames after every cut in the finished file.
12. Crude shapes the second look has caught, check for them yourself: drawn cut-out silhouettes (render them from real posed actors, see red-ghost-camel/tools/t-shadow.ts), birds seen edge-on with no wingspan, cloth blown out flat like a board, speckled fur in face close-ups (shorten the fur), hands hovering above a sill or table.

## Faults the second look keeps finding (25 Dec): check these yourself before publishing
- Key lamp too strong on pale fur, hair or white wool in close shots: a white blob. Halve it.
- Torn or half shadows across a sign, a face, a lip or a shaft wall: switch receiveShadow off on that object or castShadow off on the prop.
- Hair cards that light up as pale patches when a head bends: hide them for that person.
- A paper, sign or tool that seems to float: show fingers on its edge.
- Sea foam that reads as snow: set the foam uniform to 0.4 to 0.6.

## First frame (27 Dec, from the skip numbers: 35% left NORAD within 3 seconds, the worst of the month)
Frame 0 must already show the strange thing itself, large, bright and moving, readable at thumbnail size: Santa with a gun sack at the bank counter, not a street, a room or a face that leads up to it. No dim interior, no small spark in the distance. Look at frame 0 at 200 px wide before rendering the rest.
Polished metal close-ups: keep the key light low and bloomT at 0.95, or the engraving burns out.

## Look ladder and moving number (27 Dec, Karthik's reference reel)
Before the first full render go through rules/look-ladder.md: ShadePass and GRADE (engine/src/lib3d/look2.ts), a sky with real colour, reflective lamps, bounce light on faces, and one true moving number under the header. Newest reference build: engine/src/videos/santa-robbery (film.ts, road.ts, Robbery.tsx).
