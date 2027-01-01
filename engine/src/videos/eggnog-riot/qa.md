# Second look, posting run 1 Jan 2027 ~10:00 IST. File: videos/eggnog-riot-3d-v2.mp4 (v1 = videos/eggnog-riot-3d.mp4)
- Every 6th frame of all 2439 looked at; "shoes" (1648-1703) and "drunk" (1700-1760) frame by frame at 360-720 px.
- FAILED point 4 in v1: "shoes" was a close-up of a home-made bare foot with flat orange skin, bead toes and a slab sole: it read as a plastic toy foot for 1.9 s.
  Fixed: camera pulled back and higher (yard.ts shots.shoes: cam 1.55/0.62/z0+1.55, look -0.15/0.30/z0-0.35, fov 38, ap 5), cold paler skin with sheen (cast.ts bareFeet).
  Bare feet now small in frame under the torn trousers, planted in the snow. Only 1648-1703 re-rendered (frames.mjs), captions rendered for that range and overlaid, spliced into v1 (other frames unchanged, mean diff < 0.5/255).
  A stocking-foot version was tried and dropped: it read as white slippers, against "no shoes".
- Sound on v2: -14.0 LUFS, true peak -1.4 dB; blackdetect, freezedetect, silencedetect clean. faster-whisper small.en = script.txt word for word (numbers as digits).
- 12 points: pass on v2. Weak, not failing: the shako slides over the drunk cadet's eyes in "drunk" (reads as a slipped hat, close to a gag); Davis in 1861 has a full white beard (reconstruction); bare feet are still simple up close.

# QA, 31 Dec 2026 (2439 frames, 81.3 s, 1080x1920, 30 fps, 37 shots). File: videos/eggnog-riot-3d.mp4
Script, voice take and word timings unchanged. Six sets: a barracks room, the hall, the yard with the North Barracks, the Hudson at night, the superintendent's office, a field in 1861.
## What was checked
- Before the render: a low-size preview of all 2439 frames, every 6th frame looked at.
- Full-size render: every 6th frame looked at (about 150 px wide); two frames of every shot with captions (210 px); 29 frames at about 480 px; shots rendered again were looked at again.
- Frame before and five frames after each of the 36 cuts (84 px wide): no wrong frame, no jump of clothes or props.
- tools/check.py on every picture frame: none missing, black or frozen; the jumps it lists are the breaking window, the blow, the door, the pistol flash and the candle going out. blackdetect, freezedetect and silencedetect on the mp4: nothing.
- Sound measured on the mp4: -14.1 LUFS, true peak -1.4 dB. Transcribed (small.en): same words as script.txt (numbers as digits); captions equal script.txt word for word. Nobody has listened to the mix by ear.
## Found and fixed
- "sober": the shadow of the ceiling garland ran over the first cadet's face for six frames: rendered again without that shadow.
- "empty": a lost shako looked like a black ball in the snow: taken out. "trial": the bald back of an officer's head filled the corner and the papers were blank: he sits further off, the papers have writing.
- From the preview: cadets now stand in the broken window, the drumsticks follow the real cadence, the pan in "defend" lands on two windows, the spilled eggnog drops are smaller.
- The darkest shots (officer, sent, clock, flew, pistol, hole) are lifted a little.
## Still weak
- Faces are game quality; several cadets share a build. The rows on the parade ground stand still.
- Hands miss their target by up to 10 cm in "nog" and "ban" (hidden by cup and paper). The captain and the boy on the bed are a little stiff.
- In "guns" the soldiers walk out at the edges of the picture. "defend" shows an empty wall for about six frames in the middle of the fast pan.
- The header and the clock cross the first cadet's chest and chin in "torn".
- One bright flash (four frames) when the pistol fires.
## Facts (pages opened: Wikipedia "Eggnog riot", American Battlefield Trust)
- Supported: alcohol banned by Thayer, three cadets across the river by boat, whiskey, Hitchcock going from room to room, Lt. Thornton knocked down, a pistol fired at the captain's door, broken windows and furniture, the rumour about the artillery men, more than a third of about 260 cadets, Davis sent to his room, under arrest, never charged.
- Differ between sources: 19 cadets tried (Battlefield Trust), 20 cadets and one soldier (Wikipedia); who fired the pistol; what was bought and where. post.md says so.
- The clock on screen: the party from about 10 p.m., Hitchcock in the rooms from about 4, reveille soon after 6. The minutes between are ours.
- "Even sober cadets" and "some with no shoes, some still drunk" follow the accounts; the single faces are ours. The film shows whiskey going into the bowl, no brand, no staggering jokes at the parade.
