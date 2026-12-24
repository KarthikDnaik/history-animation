# QA, 23 Dec 2026 (1764 frames, 58.8 s, 1080x1920)
## What was checked
- Before rendering: start, middle and end of the shots as stills in several rounds, then every 4th frame of the whole film at low resolution (once, before the final asset fixes).
- After the final render: every 6th frame of the film on contact sheets (150 px wide tiles, smaller than the 270 px in MONTH-PLAN item 1), about 15 single frames at larger size, and a frame-difference pass over all 1764 frames.
  I did NOT look at every single frame of the shots where a character starts, stops or stands up; those rest on the difference pass and the sheets.
- Sound file: -14.0 LUFS, true peak -1.5 dB. Final mp4 transcribed with small.en and medium.en: both match script.txt word for word (153 of 153).
- No frozen or missing frames. Jumps left: cuts, the 3-frame flash at each change of place, gun flashes (702, 720), snow melting/falling in "years" (1028, 1049-1050, 1058-1059).
## Found and fixed
- Fur shells 100x too long; hats turned inside out; leash in the wrong hand; captions hanging over a cut; captions over the teddy's face and over lettering.
- Bear ducked under the ground when rising (source clip): now blends straight into the rise with planted feet. Orange, angry eyes repainted dark brown; hard diamond patch on her forehead removed.
- Pilot's wings on Harry's chest and cap (from the source model) removed; leftover camouflage on the soldiers smoothed to plain khaki; hands turned the wrong way on the name board.
- "Four years" flashed 7 times in 1.3 s (strobe risk): slowed to two season cycles with a blended sky. Exposure trimmed in 16 shots.
- Two whole-half renders ran out of memory: render in 13 short ranges, two processes, never a third browser at the same time (scripts/winnie-seq.sh).
## Still weak
- Uniforms are repainted modern models, not true 1914 patterns: soft patrol caps, cargo pockets, lounge collar and cuff rings on Harry, no cap badge. Women's blouses are modern in cut.
- Harry sleeps in his cap (it is part of the head model). In "robin" the boy's right hand does not quite touch the teddy. Riding boy's hands hover above the bear's shoulders.
- Fingers are stiff in several shots. The zoo, station and camp are reconstructions, not copies of photographs; no reference photos were studied (brief, step 4).
- Two season cycles stand for four years. White snow shots are near the top of the brightness range.
- 58.8 s: shorter than the 65-80 s in STRATEGY.md, because the paid voice take is 58 s.
## Facts (two or more sources unless noted)
$20, White River, 24 Aug 1914; named for Winnipeg; slept under his cot; London Zoo 9 Dec 1914; hoped to take her home; children rode her; stayed in London after the war; Christopher Robin renamed his teddy: History.com,
Canadian Encyclopedia, Manitoba Historical Society, CBC Kids, Wikipedia (Colebourn).
Weaker: "climbed the tent poles" and "followed him like a puppy" are only in History.com and Nature World News, whose wording is so close that they are probably one source.
Units differ (Fort Garry Horse / 2nd Canadian Infantry Brigade), so the film names none. "Trapper" is History.com and the Canadian Encyclopedia; others say hunter.
No storybook or film bear is shown: the last shot is a plain period teddy and a real bear's shadow.

## Second look, 23 Dec evening (main session): PASSED after 3 fixes. File to post: videos/winnipeg-bear-3d-v2.mp4
Every 6th frame of the whole film at 270 px, difference pass, loudness (-14.0 LUFS, -1.5 dB), final audio transcribed: matches script.txt and the captions.
- hook: the opening frame cut off the officer's face behind the header. Camera moved back and up: face visible from frame 0.
- pole: she hung in the air beside the pole with no paws in sight. Now in profile, all four paws on the pole, moving in turn.
- promise: his fingers were in her nose. The hand now strokes the top of her head.
The three shots were re-rendered and spliced into the first file (one extra encode at crf 16).

## v4 (24 Dec, rigging pass)
Hands closed by a measured finger curl, elbows bent, contacts aimed at the bear bones, rider astride, suitcase handle in the fist, collar skinned (off at the zoo), uniform texture smudges removed, no leaf shadow on the uniform in home/stay. Every shot looked at in the finished file; no black or frozen frames; -14.0 LUFS, -1.4 dB; sound identical to v3.
Lesson: a long render ran out of memory and wrote BLACK frames without an error. Render at most 150 frames per run, two runs at once, and test every frame for brightness before joining.

## v5 (final, 24 Dec)
v4 had 2-4 stale frames after four scene changes (232, 667, 752, 808): the new set loaded late. Re-rendered; every frame compared with v3, no outliers. Never post v4.

## Posting run check, 24 Dec ~10:00 IST (videos/winnipeg-bear-3d-v5.mp4): PASSED
- Every 6th frame of the whole film at 270 px (17 sheets, 294 frames); every frame of 229-237, 346-354, 413-421, 664-672, 749-757, 805-813, 1077-1085, 1489-1497 (scene changes, walk, season blend).
- Frame-difference pass over all 1764 frames: jumps only at cuts, the 3-frame flash at each change of place, gun flashes and the season blend. No black frames (darkest frame mean 61), no frozen pairs.
- Loudness -14.0 LUFS, true peak -1.4 dB. faster-whisper small.en on the final mp4 = script.txt word for word ("$20" = "twenty dollars"). Captions match the voice on every sheet; no overlapping words seen.
- Note: full-frame median brightness 151-161 in the hook (sky), the camp walk (354-378), the snow shot (969-1023) and the nursery (interior, 1571-1763). Ground not blown out; judged within item 7, not a fail. Future builds: keep sky-heavy day shots at or under 150.
- Buffer: YouTube 6b2c0b45bec2c2a8542e7f93 and Instagram 6b2c0b4566616fbece8d08cd, both scheduled 24 Dec 08:30 UTC, no error. YouTube credits still name the Oculus pack, which v5 no longer uses (over-credit, harmless).
