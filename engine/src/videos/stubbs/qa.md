# QA, 24 Dec 2026 (1951 frames, 65.0 s, 1080x1920, 31 shots). File: videos/stubbs-3d.mp4
Full rebuild of the picture. Script, paid voice take and story unchanged. Old picture code: old/ (its old textures and skies were removed from public/stubbs; it no longer renders).
## What was checked
- Before the render: stills of every shot in several rounds, and every 6th frame of the whole film at 200 px without captions.
- Rendered frames: every 6th frame of the film with captions, at 235-270 px. Shots rendered again after that were looked at again on every 6th frame, except: "steps" and "lost" (selected frames), "town board" (every 10th frame), "ballot" (stills and the frames at its cuts only).
- Finished, encoded file: the frame before and four frames from each of the 30 cuts (125 px); every single frame of the fall into the fryer, the BB jump, the turn on the barrel, the wake-up at the vet and the jump to the counter (150 px); every 2nd frame on the porch steps.
- Every one of the 1951 frames by script (tools/check.py, tools/black.py): missing, blank, black, frozen, jumps. Remaining jumps are the 3-frame flash at a change of place, his head coming up (284), the paper flying off (1033-1035) and the sign falling (1513-1514).
- Sound: -14.0 LUFS, true peak -1.6 dB in the mp4. The mp4 was transcribed (medium.en): same words as script.txt ("twenty" written as "20"). Captions use the script's own words. Nobody has listened to the mix; it was measured and transcribed.
## The old version's faults
Paws detached, glowing fur: new model, repainted buff-ginger, shell fur, own walk and trot. Plain boxes as bottles: labelled bottles and jars. Near-empty shots, black sets: seven furnished sets. Cat tiny or cropped: larger, but see below. Cut-off town sign: whole in frame. Childish sound: no foley, only voice, music and quiet air.
## Found and fixed
- Blank or black frames after the graphics process crashed (402-427, 643-648, 1417-1425, 1451-1498): rendered again in shorter ranges. No error is reported when this happens.
- Camera jerked as he climbed each step (510, 519): it now rises evenly.
- Eyelids were flat discs (new lids drawn on the eye), the clips' jump and walk slid or popped (own gait), barman's head blown out, vet's hands floating and white, glowing blank window in the dog shot, see-through shirt and trouser edges on the children, brown floor and no trees behind the office door, campaign sign cut off, caption hanging over a cut.
- The voice was not in the repo (only inside the old mixed video). The clean paid take was fetched from the ElevenLabs account history; 0 credits used.
## Still weak
- He is a stylised, toy-like cat with a big head, not a realistic one. In close-up (margarita glass) the fur on the legs looks like layered tufts. The dog is stylised too.
- Cat small in frame in: tourists, TV crew, BB gun, first half of Senate, lost.
- Brightness: indoor shots are dark (median 46-76 before a small lift: bar, TV, told, back, ask); town board and ballot are bright (about 177-179, above the 150 limit) because pale paper and boards fill the frame.
- The vet's gloved hands are beside him and barely touch; the visitors at the counter stand stiffly and do not speak; faces do not change expression. The boy with the BB gun has a modern air rifle and is seen from behind.
- The mountain range is built from noise, not a map of the real one; the store follows one photograph of Nagley's, the rest of the street is invented.
- "Town board" with a MAYOR line and the MAYOR'S OFFICE door are jokes made for the film, not real objects.
## Facts (read: Anchorage Daily News, CBS, Smithsonian, KTNA, Wikipedia)
- Two or more sources: honorary mayor about 20 years (from 1997), catnip water in a margarita glass, fryer that was off, garbage truck, BB gun, no mayor and no election, dog attack 2013, 2014 Senate write-in, died in his sleep in July 2017 aged 20, almost no tail.
- One source: "needed surgery" (Smithsonian). "Hated the cameras" is stronger than the source (Smithsonian, his owners: "not fond of the camera and all the people").
- "Three out of four visitors" is our wording: his family said "over 75 percent" (ADN). "Ran for the Senate" was other people's write-in campaign.
