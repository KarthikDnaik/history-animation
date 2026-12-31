# boston-tree: how it is made
Picture: tools/frames.mjs <framedir> a-b (three.js, one range at a time, list from tools/shots.mjs). Stills: tools/lab.mjs tools/t-film.ts <out> 0.4 "shot:0.5,...". Low-size preview: tools/preview.mjs.
Captions: remotion render src/entry-boston.tsx BostonTree <dir> --sequence --image-format=png with an empty --public-dir, files renamed c00000.png. Sound: voice/boston-tree/boston_sound.py.
Then node tools/shots.mjs list > /tmp/shots-boston-tree.txt, tools/check.py <frames>, tools/finish.py <frames> <captions> <mix.wav> <out.mp4>.
