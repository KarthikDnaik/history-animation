# norad-santa: how the US military started tracking Santa (1955). FOR CHRISTMAS DAY, 25 Dec 2026, 14:00 IST
Prepared by the main session: script.txt, voice.mp3 (73.8 s, FINAL, do not buy another take), words.json (203 words = script), models in engine/public/santa/props.
Length: 74.6 s at 30 fps. Title: "The Real Story of How NORAD Began Tracking Santa (voice: elevenlabs.io)".

## Facts and hedges (checked 24 Dec in several sources)
- Military Times (24 Dec 2025), Wikipedia "NORAD Tracks Santa", NPR/StoryCorps 19 Dec 2014 (Shoup's children Terri, Rick, Pam), PBS NewsHour, Army Times 2018.
- Col. Harry Shoup, director of operations, CONAD, Colorado Springs. Red phone, crying child, "Ho, ho, ho", mother and the Sears ad, airmen answering, sleigh drawn on the glass board, call to the radio station: his children's account.
- Disputed: records put the first call on 30 Nov 1955, perhaps one misdialled digit, perhaps an ordinary phone. The script says "His children remember" and "Historians still argue". CONAD's Christmas Eve 1955 announcement is real; CONAD became NORAD in 1958.
- Put this in the YouTube description. No NORAD, Sears or US Air Force logo or seal copied; the newspaper ad is our own wording and drawing (Santa line art, "CALL SANTA", a made-up 555 number). Never show a real phone number.

## Models (engine/public/santa/props, webp textures, all CC BY 4.0 unless noted; credit each one used)
elk.glb = reindeer, 53 clips (Run, Sprint, Trot, Stand_*) "Realistic Animated Elk 3D Model" by WildMesh 3D | homephone.glb = red rotary phone on a dresser, best phone, split the phone nodes off for the colonel's desk, "Rotary Phone" by sara El-sisi |
redphone.glb "Rotary Telephone / Retro Phone - Low Poly" by wallstreetgoat (far shots, or recoloured black for the airmen and the home) | sleigh.glb "Santa Sleigh" by PatelDev | sabre.glb F-86 with USAF markings, "F86" by manilov.ap |
scope.glb radar-like scope "DuMont Lab Oscilloscope" by eastcoastinteractive (cover the maker name) | desk.glb "Antique Office Desk" by Mkky | clock.glb "1950s Wall Clock" by AleixoAlonso | house.glb "American House" by AleixoAlonso (night, snow, lit windows, far enough that it does not look modern) |
paper.glb "Folded Newspaper" by abdillaamy (replace the page texture with ours) | tree.glb "XMas Tree" by anybody (metal stem sticks out at the top: hide or cap it) | tv.glb "Neptun tv set" by Virtual Museums of Malopolska | cap.glb officer's cap, CC0, same museum (cover the eagle badge with a plain brass disc).
People: Rocketbox in public/winnie (harry/gent*/priv*/sgt/boy2/girl1/lady1). Colonel = one gent or sgt recoloured to an air force blue service uniform with tie, silver hair, cap on the desk; the same man in every shot. Airmen = priv*/sgt in light blue shirts, no WW1 kit or puttees: check the texture. No Santa model: the driver is only a dark seated shape in a hat, backlit and far away.

## Sets (four)
A. Command centre, night: dark room, two rows of desks with scopes (green glow), big edge-lit glass map of North America (real outline from Natural Earth or hand-traced, grid, grease-pencil aircraft tracks), stairs or balcony, steel ceiling, hanging lamps, cigarette-era haze without cigarettes, wall clock, teleprinter paper. Accent colour: the red phone.
B. A 1950s living room, evening: tree with warm lights, wallpaper, TV, rug, dresser with a black phone, newspaper on the floor, snow behind the window.
C. Snowy Colorado night: house and street with lit windows, pines, mountains, falling snow.
D. Sky over clouds, moonlit: two Sabres with contrails, sleigh with six to eight reindeer, aurora or big moon.

## Shots (times from words.json; change what does not work, keep 26 to 32 cuts)
0.0 child's small hand dials, tree lights blurred behind (B) | 1.7 child (girl1 or boy2) with the handset, big hopeful face | 3.9 SMASH: red phone rings in the dark command centre, light sweeps over it (A) | 5.8 wide of the command centre, glass map glowing | 7.3 Sabres bank over snowy peaks (D/C) | 9.0 colonel, seen through the glass map, tracks crossing his face | 10.8 radar sweep close-up |
12.6 slow push over his desk to the red phone | 15.4 the phone alone, everything else goes dark | 17.9 it rings, his hand reaches in and lifts the handset | 19.9 him listening, stern | 21.0 the child in warm light, asking | 22.8 the colonel frowns, turns to his men | 24.5 child's face falls, tear, lip | 26.3 his face softens, a breath, he looks round to see who is watching |
28.6 "Ho, ho, ho": low angle, chest out, airmen turn round and stare | 30.5 mother takes the phone, newspaper in her hand (B) | 32.4 newspaper ad fills the frame, finger under the number | 36.2 same number on the card of the red phone | 37.5 phones ring along the desks, one after another | 39.1 airmen on the phones, one laughing, one in a paper Santa hat |
42.3 snow over the base, Christmas Eve (C) | 44.1 crane up the giant glass map | 46.8 the drawn sleigh and reindeer in white grease pencil coming down from the North Pole | 49.1 two airmen stand to attention, one holds a cloth | 51.9 the colonel in front of the glass, sleigh reflected over his face, holds... then almost smiles | 53.8 he picks up the phone himself |
55.4 a family's radio glows in a dark living room, children lean in (use tv.glb or a radio) | 57.0 radar blip that is not a plane | 58.4 the real sleigh crosses the moon, reindeer galloping, two Sabres slide in beside it (hero shot, richest of the film) | 59.9 two newspapers with different dates fall on a desk | 62.7 an ordinary black phone, one small hand, one wrong digit |
66.4 teleprinter types the announcement | 68.5 glass map, every light on, the sleigh track moves south | 70.9 today: modern dark room of screens, phones glowing, or the child asleep at the window as the sleigh passes far off | end on the red phone; it rings once more.

## Look and sound
Warm (tungsten, tree lights) for home, cold green and blue for the base, red only for the phone and the sleigh. Light as an event (rules/magnates-style.md). Deep focus falls off, real contact shadows, no empty backgrounds, always something small moving (snow, lights twinkling, scope sweeps, tracks, steam).
Music: Kevin MacLeod, a gentle public Christmas or warm mystery piece (voice/music/incompetech_pack.json), quiet and tense until 26 s, warm from "Ho, ho, ho", full at the sleigh. One real story sound only: a real rotary phone ring (CC0) at 3.9, 17.9, 37.5 and the end. No jingle-bell effects, no whooshes, no foley, no "ho ho ho" laughter sample, no ringing under words.
