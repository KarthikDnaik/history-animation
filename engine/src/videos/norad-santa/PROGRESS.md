# norad-santa: finished 24 Dec 2026. File: videos/norad-santa-3d.mp4. See qa.md (faults left) and post.md. Awaiting the main session's second look, not scheduled.
Stills: tools/lab.mjs with tools/t-film.ts ("shot:0.5" or frame numbers; not while a render runs, memory is too small). Shot list: node tools/shots.mjs list > /tmp/shots.txt.
Re-render: frame ranges in /tmp/queue.txt (never across a change of set), tools/render.sh <framedir>, then tools/black.py, tools/check.py, tools/finish.py <frames> <graded> <mix.wav> <out.mp4>.
Sound: voice/norad-santa/santa_sound.py (needs frost.mp3 = "Frost Waltz" and angels.mp3 = "Angels We Have Heard" from incompetech.com, r3302.mp3 and v0032.mp3 from voice/norad-santa/snd, all in /home/claude/work/snd).
Assets: tools/ext.mjs, uvmask.mjs, paint.py, people.mjs (people and clips), fetch_ph.py + assets.mjs (Poly Haven), map.mjs + world.mjs (outlines), t-ink.ts + ink.py (sleigh drawing).
