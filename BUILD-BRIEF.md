# Brief for one Short (every build run follows this)
Karthik's order: so detailed there is no room for error; smooth animation, good voice, proper light; never save effort or cost.
1. Clone (--depth 1) to /home/claude/history-animation. Read MONTH-PLAN.md (quality gate + your topic), rules/cinema-light.md, STRATEGY.md (script shape, title rules),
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
