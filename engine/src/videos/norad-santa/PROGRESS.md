# norad-santa build (24 Dec evening run)
Done: people (tools/ext.mjs, uvmask.mjs, paint.py, people.mjs -> public/santa/people), extra clips (public/santa/clips.*), Poly Haven props (tools/fetch_ph.py, assets.mjs).
Done too: all five sets, 37 shots, first full render (frames in /home/claude/work/fr, not in git), sound (voice/norad-santa/santa_sound.py; music files frost.mp3 and angels.mp3 from incompetech into /home/claude/work/snd).
Re-render: frame ranges in /tmp/queue.txt, tools/render.sh <framedir>; shot list: node tools/shots.mjs list > /tmp/shots.txt; then tools/check.py, tools/finish.py. Stills: tools/lab.mjs with tools/t-film.ts ("shot:0.5").
Next: review of every 6th frame, fixes, checks, publish.
