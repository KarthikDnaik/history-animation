# QA, 1 Jan 2027 (2499 frames, 83.3 s, 1080x1920, 30 fps, 35 shots). File: videos/boston-tree-3d.mp4
Script, voice take and word timings unchanged. Sets: Boston Common, Halifax harbour, a house window, the ship's hold, the dispatcher's office, the railway, a coach, Boston station, the ruined street.
## What was checked
- Before the full render: a low-size preview, frames 0 to 2191, every 8th frame looked at; the last shots (tree lights, desk) from stills.
- Full-size render: every 6th to 8th frame looked at up to frame 2015 (120 to 130 px), then one to three larger frames per shot; two frames of every shot with captions; about 45 frames at 390 to 490 px; shots rendered again were looked at again.
- Frame before and five frames after each of the 34 cuts: no wrong frame, no jump of clothes or props.
- tools/check.py on every picture frame: none missing, black or frozen. The jumps it lists are meant: the taps on the key, the white flash, a gust of steam, the trees changing year by year. blackdetect, freezedetect and silencedetect on the mp4: nothing.
- Sound measured on the mp4: -14.1 LUFS, true peak -1.5 dB. Transcribed (small.en): same words as script.txt ("a fire", "goodbye" and digits are spelling only); captions equal script.txt word for word. Nobody has listened to the mix by ear.
## Found and fixed
- At the desk his left hand was folded back inside the sleeve and the table: turned round, lies flat now.
- He turned from the window and at the door in two or three frames: now almost a second, head first.
- His hat showed a strip of forehead above the brim and a gap at the back; his throat showed below the knot of the tie.
- The tree lights ran together into a white cone at the top: bulbs get weaker where they stand close, and keep their size at every picture size.
- A black corner above the sky behind the office window; a red glow on the girl's sweater at the window; stretched texture on the snow drift; shovels out of the hands' reach.
- The darkest shots are lifted a little.
## Still weak
- Faces are game quality. People in 1917 wear sweaters and coats without scarves in the snow.
- Hands are up to about 12 cm off the lower grip of the shovels ("dig", dark, partly hidden) and 7 cm at the hammer's nail ("rebuild").
- "rebuild" (3.6 s) and "crane" are rather still.
- The locomotive is a later American type (S160, 1942) in the role of a 1917 engine; the buildings behind the Common are not a map of Boston.
- The white flash fills the picture for almost a second.
## Facts (museum, Province of Nova Scotia, Massachusetts Historical Society, Wikipedia)
- Supported: he started to leave and turned back, the key message in its accepted wording, train No. 10 due 8:55 with about 300 people, blast 9:04, close to 2,000 killed, relief train from Boston about 10 pm the same night, blizzard, arrival 8 December, tree in 1918, again from 1971, about 20,000 at the lighting.
- Disputed: whether his message or a late train saved No. 10. post.md says so.
- The clock on screen: collision about 8:45, blast 9:04:35. The minutes between are ours.
- No dead or injured people are shown; the explosion is seen from across the harbour.
