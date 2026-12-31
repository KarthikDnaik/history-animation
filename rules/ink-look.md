# The ink look and its camera (31 Dec 2026)
Karthik asked for it on 31 Dec: "take a look all the zelva youtube shorts ... transition, camera movements, lighting angles, camera angles. And give me a sample video". **Use it only after his yes** (the "no 2D" order of 23 Dec still stands; this is our 3D film drawn with ink, engine/src/lib3d/ink.ts).
What was watched: one Short complete, all 2,404 frames ("How He Became California's First Millionaire", 100 s, 24 fps, file from Karthik); one more as a shot list (vidIQ); 10 covers; one public measurement of 13 Shorts. Not every video.
Learn the grammar. Never copy their characters, drawings, stories or sentences.
## What the frames show
1. **The camera tells the joke.** Frame 0 is a face that fills the picture. It holds 1 to 1.7 s, then in about half a second the camera races out through the shop door into the street and shows the point of the sentence. Moves last 10 to 20 frames, start and stop soft, and between them the camera rests 1 to 2.5 s with a slow creep.
2. **Most scene changes are hidden** (this corrects the public skill, which says hard cuts): whip pans with 4 to 6 smeared frames; zooms through a thing into another thing of the same colour (coin -> gold -> bottle; gold pile -> a nugget in a river; face -> face; pan -> pan). Only 4 plain cuts in the first 55 s.
3. **Two colours for a place, one for the hero.** Lit things are pink, shadows are one flat blue with a hard straight edge across the wall; the hero's coat is green and nothing else is. Black only for ink and hair.
4. **Light:** one low sun from the side, hard shadows, no soft gradients on people; sparkle only on the one precious thing.
5. **Acting is big:** cheeks fill before the shout, hair stands up, a tiny man next to a giant one. Every face has its own nose, eyelids and stubble.
6. **One object runs through the whole story** (the bottle) and is in almost every scene.
7. **Captions:** yellow, dark edge, low, two or three words, soft in and out. A white serif card once for place and year.
8. **Sizes:** close face, then very wide, then close hand; hardly any middle shots in a row.
## How we do it
- Render: tools/frames-ink.mjs. Faces: drawnFace() in the film file (nose size, eyelids, stubble, beard per person). Camera: MOVES table (pull or push on a named face, t0 on the word). Transitions, grade, captions, sound: tools/ink_finish.py (T table).
- About 21 to 25 frames a minute in the cloud: 74 s of film is about 1 h 45.

## Shaking (Karthik, 31 Dec 15:10: "Every character is shaking for no reason")
- Cause 1: outlines, hatching and the mask were drawn at picture size without smoothing, so they boiled. Now drawn at double size and scaled down, mask decided once, no moving grain, then tools/steady.py on the frames before captions. ~14 frames a minute.
- Cause 2: poses averaged from a few far-apart moments made zigzags. Average every frame from -9 to +9, hips included.
- Before any render: tools/bones.mjs + bones.py (joint jumps, zigzags). After it: compare shimmer with the 3D version of the same shot.
