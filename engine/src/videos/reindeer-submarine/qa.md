# FINAL FILE: videos/reindeer-submarine-3d-v2.mp4 (main session, 25 Dec 14:15 to 15:30). Never use reindeer-submarine-3d.mp4
Full second look: two frames per shot, five at every cut, black, frozen, loudness, words. Eight shots (444 frames) rendered again: torn white shadows inside the hatch shaft, blown-out fur (named, ranout, left), the zoo sign half in shadow, foam that looked like snow and a hard wake edge (dived, end). Sound identical, other frames unchanged.

# QA, 25 Dec 2026 (2184 frames, 72.8 s, 1080x1920, 30 fps, 45 shots). File: videos/reindeer-submarine-3d.mp4
Script, voice take and word timings unchanged. Seven sets: open sea, inside the submarine, Arctic quay, British street, under water, home dock, zoo.
## What was checked
- Before the render: low-size preview of all frames, about 60 larger stills with crops of hands and faces.
- First finished cut: every 6th frame. Second cut: two frames of every shot (looked at at 600 px wide, not at full 1080) and the frame before plus five frames from each of the 44 cuts. Third cut (published): every 6th frame, and 16 frames of the five shots rendered again.
- Script checks on every rendered frame (tools/check.py): none missing, black or frozen. blackdetect and freezedetect on the mp4: nothing. The only jumps left are the depth-charge flashes (1584, 1594, 1603), on purpose.
- Sound measured on the mp4: -14.0 LUFS, true peak -1.6 dB. Transcribed (small.en): same words as script.txt (it writes "50" for "fifty"); captions equal script.txt word for word. Nobody has listened to the mix.
## Found and fixed
- After the second cut: the reindeer walked through the ladder ("pushed to the front"); the captain's wrists were bent backwards on the periscope handles and he was not at the eyepiece; the sailor in the torpedo room looked as if his forearm was missing; blue stain-like shadows on her neck beside the captain; neck bent too far back in the cabin.
- After the first cut: "The" coloured yellow in captions; feet sliding in four walking shots; jerky start of the milk shot.
- Before: clips of the deer adding up, broken (NaN) frame in the war shot, black skies, hands missing their targets, wings badge on the cap, door wheel through a wall, pram baby that looked creepy, torn periscope scan (replaced by our own model).
## Still weak
- "Fifty men" shows nine men in a stiff line-up. Smiles are small and a little lopsided; faces are game quality, not film quality.
- Some hands hover a few centimetres off their target (admiral's hand on her back about 5 cm, captain on the curtain, men at the hatch, tie and haul shots).
- A small tuft at her shoulders and a faint seam at the neck show when she lifts her head (cabin, fresh air). Eye highlights are very bright in dark shots.
- The two red-lit shots and the cabin are dark. Foam is a flat pattern; fir trees are flat cards. The zoo sign is partly in shadow. The antlers often pass behind the header.
- Captions of some words stay 2 or 3 frames past their cut.
## Facts (pages opened: Wikipedia "HMS Trident (N52)", RBTH, Cairngorm Reindeer Centre)
- Supported: the pram talk, the gift, moss, six weeks, condensed milk, the eaten chart, too fat for the hatch, zoo, the siren story (told as a story).
- Not matched word for word: "fifty men" (sources give 59 nominal, or call her the 57th crew member); "torpedo hatch" (sources say torpedo tube or bay).
- The gift was in summer 1941. The snow at the quay and at home is our choice. post.md says so.
- Invented: faces, rooms, the painted name board, the milk label, the chart.
