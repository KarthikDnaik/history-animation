# QA, 25 Dec 2026 (2382 frames, 79.4 s, 1080x1920, 30 fps, 45 shots). File: videos/santa-bones-3d.mp4
Script, voice take and word timings unchanged. Nine sets: church, harbour, map, poor house and lane, Dutch street, New York street, Bari, Venice, laboratory.
## What was checked
- Before the render: two low-size previews of all frames, looked at every 6th frame; about 200 single stills.
- Full-size render: two frames of every shot (looked at about 500 px wide, not at full 1080). Every shot rendered again after that was looked at again: every 6th frame, or as stills.
- Frame before and five frames after each of the 44 cuts plus the cut inside "wept" (small, about 110 px wide).
- tools/check.py on every rendered frame: none missing, black or frozen. The jumps it still lists are one real cut (924) and the thrown bags of gold (1385, 1521, 1522). blackdetect and freezedetect on the mp4: nothing.
- Sound measured on the mp4: -14.0 LUFS, true peak -1.5 dB. Transcribed (small.en): same words as script.txt (numbers written as digits, "Sinterklaus"); captions equal script.txt word for word. Nobody has listened to the mix.
## Found and fixed
- 22 black frames from a graphics crash during the render: removed and rendered again.
- Light jumping from lamp to lamp in the Sinterklaas shot; colour jump in the painted saint.
- Shoulder strap standing off the chest, then kinked; white shards along cloaks; hammer handle through the hand; the rope hand hidden and the back of a monk's head looking like a mask; a jug that looked like a skirt; loose tufts of fur on Santa's coat; forearm through the tomb wall and a torn sleeve in the Venice shot; bones hovering over their shadows; a brand name on the caliper.
## Still weak
- Faces are game quality: small, stiff smiles; the woman who weeps has no tears. Beards look wiry in close-up ("with a broken nose").
- The hook shows six men, "forty-seven armed men" about a dozen, and few weapons are seen.
- Dark shots: tied, father, threw, dark. Candle flames and torch glow are strong in the church.
- The ship is a later northern type (cog) with a changed sail. The church is a different real Byzantine building. Bari and its church front are simplified; the Venice background is a photograph.
- The header crosses the hat of the big sailor (smell) and Nicholas's forehead near the end (nose).
- Some caption words stay 2 or 3 frames past their cut.
- Some hands are a few centimetres off their target (throwing arm about 8 cm behind the bag, scientist's left hand on the table).
## Facts (pages opened: Mental Floss, Fordham Medieval Sourcebook, St. Nicholas Center, National Geographic)
- Supported: three ships, 47 armed men (another account: 62 sailors in all), monks asking and tied up, tomb smashed, bones in liquid, scent like Paradise, people weeping, about 740 years dead, pieces taken by Venetians (1099, or 1100 in one note), comparison in 1992, seventies, broken nose.
- Softened in post.md, because the script says it flatly: "Same man" is the examiner's view; National Geographic says "could have come from the same skeleton". The gold story is a legend.
- The broken nose comes from the 2014 face reconstruction, not from the 1992 comparison.
- The two halves of a thigh bone fitting together is a picture of "same man", not a recorded event.

## Second look, 26 Dec: videos/santa-bones-3d-v2.mp4 is the final file (never use santa-bones-3d.mp4)
472 frames in eight shots rendered again: father and nothing (pale rim round the hair and a glowing beard: wool cap, brown beard), back (white-hot beard), secret (face was out of focus), lab, compare, same (bones floated above the table: they now lie at their lowest, fingers touch), both (white blob instead of a face).
Checked: sound identical (MD5), 2382 frames, nothing black or frozen, untouched frames unchanged, new cuts clean. Still weak: tunic stretches at the shoulders in the hammer swing (19 frames).
