# christmas-drop: how it is made
Picture: tools/frames.mjs <framedir> a-b (three.js, one range at a time, list from tools/shots.mjs). Stills: tools/lab.mjs tools/t-film.ts <out> 0.4 "shot:0.5,...". Low-size preview: tools/preview.mjs.
Captions: remotion render src/entry-drop.tsx ChristmasDrop <dir> --sequence --image-format=png with an empty --public-dir, files renamed c00000.png. Sound: voice/christmas-drop/drop_sound.py.
Then node tools/shots.mjs list > /tmp/shots-christmas-drop.txt, tools/check.py <frames>, tools/finish.py <frames> <captions> <mix.wav> <out.mp4>. Tin labels: tools/labels.py (run in engine/).
