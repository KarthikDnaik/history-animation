# eggnog-riot: how it is made
Picture: tools/frames.mjs <framedir> a-b (three.js, one range at a time, list from tools/shots.mjs). Look at stills with tools/lab.mjs tools/t-film.ts <out> 0.4 "shot:0.5,...".
Captions: remotion render src/entry-eggnog.tsx EggnogRiot <dir> --sequence --image-format=png with an empty --public-dir, files renamed c00000.png. Sound: voice/eggnog-riot/eggnog_sound.py 0.05 0 0.
Then node tools/shots.mjs list > /tmp/shots-eggnog-riot.txt, tools/check.py <frames>, tools/finish.py <frames> <captions> <mix.wav> <out.mp4>. Assets: tools/assets.mjs, tools/fetch_ph.py.
