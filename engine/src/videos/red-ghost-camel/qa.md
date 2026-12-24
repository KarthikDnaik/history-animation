# QA, 24 Dec 2026 (2358 frames, 78.6 s, 1080x1920, 38 shots). File: videos/red-ghost-camel-3d.mp4
## What was checked
- Before the render: stills of the shots in several rounds (most at 430 px wide, people and contacts cropped from full size), and every 6th frame of the whole film at low size.
- Finished file: every 6th frame of the encoded video at 196 px (smaller than the 270 px in MONTH-PLAN item 1), plus single frames and crops at full size. The shots re-rendered after that look are listed under "Second pass".
- Every one of the 2358 frames by script (tools/check.py): missing, black, frozen, and jumps. I did NOT look at every single frame of the shots with a start, stop or fall; those rest on the sheets and the script.
- Final sound: -14.0 LUFS, true peak -1.6 dB. The finished mp4 was transcribed (medium.en): same words as script.txt; the only differences are spellings ("70", "Mizzou"). Captions come from the script's own words.
- No new voice was bought: the paid take of 22-23 Dec was used (one take, 78 s). ElevenLabs is on the free tier and its monthly credits had just reset (0 of 10,000 used on 24 Dec).
## Found and fixed
- Five frames right after a cut showed the previous picture (new sky still loading: 953, 1232, 1513, 1567, 2282). Cause: one delayRender hold for the whole run. Now one hold per frame (Camel.tsx); the five were re-rendered and no stale or frozen frame is left.
- Chrome ran out of memory in two ranges while the sound was being mixed; those ranges were rendered again.
- Bright spot under the camel's tail (inside-out normals); hair cards eaten by the lens blur; loops of rope floating off the rider's body; hat flying out of frame; header crossing the flag; Hastings and the garden shot off centre; red hair looked like wire (rebuilt as one torn lock); a new shot for "scarred its hide".
- Second pass, after looking at the finished file: the woman's heel came through her skirt; the rider's face was glossy black and could be misread (now plainly a weathered skull under the hat); the collapsed tent was a row of cones with a burnt-out edge; the rock behind the chewing camel showed a tiled pattern. Shots 5, 9, 10, 13, 14, 17 and 21 were rendered again and every 6th frame of them looked at again in the new file.
- Jumps left in the script check: the 3-frame flash at each change of place, the gun flashes (996-1002, 1908-1910) and one fast hand move (2053). Nothing else.
## Rigging gate
People move with real clips (gunslinger's own, Rocketbox). Hands are aimed at rifle, rope, bucket and strap, with curled fingers; elbows bent. The camel's stride matches its ground speed. Run = its walk clip re-timed into a pace (both legs of a side together), as camels really run. Rider sits astride, wrists and legs lashed; straps are skinned to the hide.
## Still weak
- Brightness: many shots are darker than the 115-140 of the light rule (window, rifle, shot, straps, hair about 25-50 median, lifted a little afterwards). It suits the story, but it is dark on a phone in daylight.
- The Army men are repainted modern models in plain blue, not true 1850s uniforms; the officer's cap and tie are too modern. The woman's blouse is modern in cut.
- Saguaros and mesas are generic Arizona; Eagle Creek, the Verde and Kingman are not copied from photographs. No reference photos were studied (brief, step 4).
- The Texas post and the march use the same red desert as Arizona; the real Texas coast and Camp Verde look different.
- Faces do not speak or change expression. The man's hand in "scar" touches the strap but does not grip it. The birds are simple.
- The tent folds down in about a third of a second as one sheet; it does not tear or wrap round the camel's legs, and the canvas edge is still bright. The second prospector is only a shape under the canvas.
- The skull is already visible under the hat at "something shaped like a man", so the line "a human skull" confirms rather than surprises.
- The newspaper page is a prop: name and date are real, headline, picture and layout are ours (said in post.md).
- "Most of this comes from one newspaper" is a hedge in the last 8 s, against STRATEGY.md section C; it is in the paid take and it is true, so it stayed.
## Facts
Read: American Heritage (Froman, 1961), Arizona Highways (1935 reprint of the Mohave County Miner, 25 Feb 1893), Wikipedia, Intermountain Histories, Smithsonian, army.mil.
- Solid (several sources): Army camels to Texas 1856-57 (counts 70 to 77; "over seventy" fits Smithsonian 75, army.mil 33+41); some wandered or were turned loose; woman killed at Eagle Creek, 1883; straps scarred the hide.
- Only in the legend, and sources differ: number of prospectors (five: American Heritage, Wikipedia; two: the Miner), skull fell off or was shot off, Hastings rancher/farmer, turnips or tomatoes, tent before or after the woman's death. The film says "or so the story goes" in line 3 and names the single newspaper at the end.

## v2 (second look, 24 Dec afternoon). File: videos/red-ghost-camel-3d-v2.mp4
Every shot looked at twice, seven rendered again (47-103, 245-340, 566-643, 1046-1075, 1232-1309, 1567-1625, 1685-1774): tent shadows were drawn cut-outs (now rendered from two real seated actors, tools/t-shadow.ts); birds showed no wingspan; the coat blew out flat as the skull fell (`cape`); speckled fur on the muzzle in close-up (`furK`); Hastings' hand hovered over the sill. No black, frozen or stale frames; sound identical to v1; other frames unchanged.
