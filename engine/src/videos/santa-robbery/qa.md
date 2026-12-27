# QA, 27 Dec 2026 (2097 frames, 69.9 s, 1080x1920, 30 fps, 35 shots). File: videos/santa-robbery-3d.mp4
Script, voice take and word timings unchanged. Seven sets: bank, main street, alley, dirt road and pasture, dashboard, evening search, police station at night.
## What was checked
- Before the render: a low-size preview of all frames and several hundred stills.
- Full-size render: every 6th frame looked at; two frames of every shot with captions (small, about 280 px wide); about 25 frames or crops at larger size. The shots rendered again were looked at again.
- Frame before and five frames after each of the 34 cuts (small).
- tools/check.py on every picture frame: none missing, black or frozen; the jumps it lists are fast moves inside a shot (beard, doors, hands up, falling sack). blackdetect and freezedetect on the mp4: nothing.
- Sound measured on the mp4: -14.0 LUFS, true peak -1.6 dB. Transcribed (small.en): same words as script.txt (numbers as digits); captions equal script.txt word for word. Nobody has listened to the mix by ear.
## Found and fixed
- 100 black frames from a graphics crash during the render: rendered again; the renderer now stops at a black frame.
- The Oldsmobile's tyres were see-through hoops: solid now. Cars had no contact with the ground: a contact shadow under every tyre.
- Skirts: a gap round the girl's waist, legs cutting through the mother's skirt. Mother and girl did not touch hands while running: now they hold hands.
- The aeroplane flew without a pilot: two men in it now.
- "Gasoline" on the gauge was smeared: sharp now. Sack of money: a note cut through the burlap.
- Station window showed a black bar and a box: now a street with a lamp and lit windows.
- Santa's surrender: sitting, his coat made a strange bridge over his knees: he stands now.
- Captions covered the keys and the badges: moved. Header broke badly over two lines: balanced.
## Still weak
- Faces are game quality. All boys share one face (different caps and jumpers); the girl looks calm while running.
- The cars are stand-ins: a repainted Volvo of the same years for the Oldsmobile, a Ford Model A for the gang (one source says a Buick). The film shows no brand.
- In "rifles" the gun lands on the seat without a visible hand. "own" is almost still for its last second.
- The mother's right hand is about 17 cm short of the girl's shoulder in "grab" (hidden behind the girl).
- Winter in Texas is shown dry and sunny; nobody recorded the weather for us. The rifles are an older model (1866), the caps are later in style.
- The header crosses Santa's hat in a few close shots.
- Real shots are heard only while the gang fires in the alley.
## Facts (pages opened: Wikipedia, Texas Co-op Power, Mental Floss, Texas Highways, Atlas Obscura)
- Supported: Santa suit, children following him, three armed men, mother and girl leaving and raising the alarm, $5,000 for dead robbers, nearly empty tank, Oldsmobile, wounded man, Woody Harris aged 14 and the keys, money left behind, more than 100 men, aeroplane, caught on 30 December, two officers dead.
- Differ between sources: cash $12,000 to $12,400; one source says the children were sent away before the bank door; Carmichael died 7 or 8 January 1928; whose Santa suit it was. post.md says "about $12,000" and "some details differ".
- "Half of Cisco" is a figure of speech. The reward poster is a prop; the wording "not one cent for live ones" follows the bankers' offer as quoted by Mental Floss.
- Left out on purpose: the two girls taken as shields, the shot officers, the mob that killed Ratliff (the last is one line in the description).

# Second look, 27 Dec night: videos/santa-robbery-3d-v2.mp4 (all 2097 frames rendered again)
Changed: contact shade, sunset sky and low sun on the road, winter-low sun in street and alley, film colour, bounce light on faces, reflective headlamps, no edge light on cars (bonnets had gone cream), nearer frame in "noticed", bigger hook, STOLEN counter ($0 -> $12,000 -> $0).
Checked: about 150 frames from all shots on contact sheets, two captioned frames of 8 shots at 510 px, frame before and five after 20 of the 34 cuts, sound MD5 same as v1 (-14.0 LUFS, -1.6 dBTP), 2097 frames, no black or frozen stretch, biggest jumps are the car passing the lens and the door.
Weak: game-quality faces; the counter and header cross the first robber's face for the last half second of "three"; "wounded" is the darkest day shot (lifted).
