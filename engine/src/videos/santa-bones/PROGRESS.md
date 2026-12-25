# santa-bones: finished 25 Dec 2026. File videos/santa-bones-3d.mp4. See qa.md for what is weak
Again: `node tools/shots.mjs list > /tmp/shots.txt`; frame ranges (150 or fewer, one set each) one per line in /tmp/queue.txt; from engine/: `bash src/videos/santa-bones/tools/render.sh <frames>` (skips frames that exist; delete the ones to redo). Do not run other renders at the same time: memory runs out and frames turn black.
Captions: remotion bundle of src/entry-bones.tsx with an empty --public-dir, render as png, name c00000.png. Sound: voice/santa-bones/bones_sound.py. Then tools/finish.py <frames> <captions> <mix.wav> <out.mp4>, tools/check.py <frames>.
Stills: tools/lab.mjs with tools/t-film.ts ("shot:0.5").
