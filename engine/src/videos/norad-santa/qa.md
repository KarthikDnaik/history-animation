# FINAL FILE: videos/norad-santa-3d-v2.mp4 (main session, 25 Dec 05:15 to 06:00). Never use norad-santa-3d.mp4
Full check of the first file: two frames per shot, five frames at every cut, black, frozen, loudness (-14.0 LUFS), words = script = captions. Fixed and re-rendered 10 shots (496 frames): the receiver's hard shadow under his lip, the pale hair patches when he bends (hair cards off), the mother now holds the newspaper by its edge with the cord behind her arm. Sound identical, all other frames unchanged.

# QA, 24 Dec 2026 (2238 frames, 74.6 s, 1080x1920, 37 shots). File: videos/norad-santa-3d.mp4
Script, voice take and word timings unchanged. Five sets: command centre, living room, snowy town, night sky, modern control room.
## What was checked
- Before the render: two or more stills of every shot at 60 % size in several rounds; ten full-size frames cropped to hands, receivers, dial, cloth and reins. NOT two full-size frames of every shot. A reach that misses its target by over 1.2 cm is reported by the code (MISS in stage.ts).
- The whole film was rendered twice. After that three shots (breath, "Ho, ho, ho", ad) were rendered again.
- Finished, encoded file: every 6th frame of the whole film; the frame before and five frames from each of the 38 cuts (36 shot changes, 2 cuts inside "airmen").
- Every rendered frame by script (tools/check.py, tools/black.py): none missing, black or frozen; ffmpeg blackdetect and freezedetect on the mp4: nothing. Remaining jumps are the 3-frame flash at a change of place, the receiver leaving the phone (155), the two inner cuts (1200, 1229) and the falling newspapers.
- Sound: -14.0 LUFS, true peak -1.6 dB, measured on the mp4. Transcribed (small.en): the same words as script.txt and the captions (it writes "US", "Shoop", "71"). Nobody has listened to the mix; it was measured and transcribed.
## Found and fixed
- Haze cones gave broken (NaN) pixels that spread over the whole picture; radar clutter looked like tiles.
- Header covered his face (he answers; he calls the radio station) and the words CALL SANTA: reframed. Caption covered the telephone number: moved.
- His body blocked the lens when the phone first rings; phone cord ran through his sleeve; receiver cut off at the edge in "Ho, ho, ho"; he did not laugh: new push-in, open laughing mouth.
- Modern dial with * and # on the phone model: replaced by a ten-hole 1955 dial. Maker's name on the scope and eagle on the cap removed. Landing gear and doors hidden on the flying Sabres.
- Hat through the hair, a grimace instead of a smile, an empty dark table on the first frame of the newspaper shot, flashes too strong, "The U.S." split from "military" in the captions.
- One range came out 34 frames short when memory ran out during the first render: found by the missing-frame check, rendered again.
## Still weak
- Smiles are small and a little lopsided (limit of the face shapes); the airman in the hat hardly smiles. The two airmen at attention hardly change expression. Faces are game-character quality, not film quality.
- Many command centre shots are dark on purpose (median 12-40 before a small lift: ring, desk, calls, drawn map, modern room).
- The sleigh drawing on the map overlaps the coast of Canada and is hard to read at first glance. Clouds in the sky shots look a little like snow dunes; the mountains are noise, not Pikes Peak.
- In the radio shot the children are seen from behind. The captions of "cry" and "misdialed" stay 2 frames past their cut.
- The driver of the sleigh is small and dark on purpose.
## Facts
- Checked by the main session on 24 Dec (story.md). This run did not open the source pages again: the one page fetch needed an approval nobody was there to give. The two links in post.md came up in a web search.
- Invented for the film: 555-0142 (reserved for fiction), both newspapers and their headlines, the wording of the ad and of the teleprinter message, rooms and faces. The Sabres carry the model's U.S. Air Force lettering and star; no NORAD, Sears or Air Force seal or logo is shown. The bell is a French two-gong telephone, not an American one.
