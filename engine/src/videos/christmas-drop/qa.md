# Second look, posting run 2 Jan 2027 (~09:50-10:30 IST): v1 FAILED, v2 PASSED -> videos/christmas-drop-3d-v2.mp4
- Looked at: every 6th frame of all 2460 (13 sheets at 270 px); full size 120, 1040, 1740; every 3rd frame of the landing 1640-1715; every frame of 1708-1777 in v2.
- **Fail (v1), rigging rule 7 / no T-pose:** shot "person" (1715-1769, "and never on a person"): the man in front held both arms straight out at shoulder height (beach.ts grab at +-0.66 m, 1.15 m), read as a T-pose/scarecrow.
  Fix: grab removed, he stands with the idleA clip's own arms. Re-rendered 1715-1769 (tools/frames.mjs), captions for the same range (remotion --frames), spliced into the v1 picture, re-encoded (crf 16, audio copied).
- v2 checks: 2460 frames, 82.0 s; splice aligned (same-frame difference 2/255 = encode noise, +-1 frame 3-11); no black or freeze; -14.0 LUFS, true peak -1.4 dB;
  faster-whisper small.en = script.txt word for word (schoolbooks / 300 / 60 are spelling only). Captions continuous across the splice.
- Weak, not failing: after the splash (1660-1715) the box sits high on the water and the canopy stays open; the crewman's right arm in "by accident" (96-140) is a long, nearly straight reach to the window; faces game quality; beach day shots have mean brightness ~150.

# QA, 31 Dec 2026 (2460 frames, 82.0 s, 1080x1920, 30 fps, 38 shots). File: videos/christmas-drop-3d.mp4
Script, voice take and word timings unchanged. Sets: the beach (1952 and today), the atoll from the air, the bomber's cabin, a hangar on Guam, a flight deck, a cargo hold, a chart.
## What was checked
- Before the render: a low-size preview of all 2460 frames, every 6th frame looked at.
- Full-size render: every 6th to 9th frame looked at (150 to 200 px); two frames of every shot with captions; about 40 frames at 400 to 540 px; shots rendered again were looked at again.
- Frame before and five frames after each of the 37 cuts: no wrong frame, no jump of clothes or props.
- tools/check.py on every picture frame: none missing, black or frozen, no jump outside the cuts. blackdetect, freezedetect and silencedetect on the mp4: nothing.
- Sound measured on the mp4: -14.0 LUFS, true peak -1.4 dB. Transcribed (small.en): same words as script.txt ("schoolbooks" and numbers as digits are spelling only); captions equal script.txt word for word. Nobody has listened to the mix by ear.
## Found and fixed
- Tins in the bomber had Russian labels: new plain English ones (tools/labels.py).
- Hands stopped up to 15 cm short of the tin, the blankets, the knot, the pushed box, the box carried ashore and the yoke: people stand closer and the shoulder now moves with a long reach.
- The beach seen from the plane was a flat green blur: palms, bushes, grass and shadows added.
- The lamp was glaring and turned the face red: softer light, hands on the knees.
- A woman packing rice had no hair (her model is made for a cap): she wears a Santa hat.
- Names on the chart lay over each other: placed again, none overlap.
- The crewman turned round in five frames: now about twenty. The year chip covered the face in "never on a person": framed again; the pilot too.
- The darkest cabin shots are lifted a little.
## Still weak
- Faces are game quality. Some hands are still 2 to 5 cm off (pilots, rice, year), a loadmaster's hand about 13 cm off the wall ("land"), too small to see at that distance.
- "airport" and "give" are rather still. The Santa hats are large.
- The white patches of surf on the reef look a bit like cloud from high up.
- The transport is a C-130 of an older mark, not the J with six-bladed propellers. The aircraft of 1952 is shown as a B-29; sources differ (B-29, WB-29, WB-50).
- The atoll is not a map of Kapingamarangi; faces, clothes and houses are reconstructions.
## Facts
- See post.md for sources: the wave from the island, the improvised parachute drop, about 60 islands, about 300 bundles, four nations in 2026. The start year is usually given as 1952, by some as 1951. "Every December since" follows the usual account of an unbroken tradition.
