# Nuke In Action — daily pipeline runbook

This repo lets a fresh, unattended session make and post the channel's videos with no help from Karthik.
Read all of this before starting. Karthik does not supply anything manual and does not want to be asked for permission.

- **Two Shorts a day** (from 1 Dec 2026): **11:00 and 19:00 IST**, each on YouTube (slot time) and Instagram (`6b0bcb2a8541f09ecbe07cfd`, reel, slot + 5 min). On Sundays the 11:00 Short skips YouTube (the weekly long-form uses it; Buffer allows 2 YouTube posts/day). Runs overlap, so claim a topic in `topics-done.md` (push) before making it.
- **Weekly long-form (Sunday 11 am IST)** — a 5–6 minute 16:9 compilation of that week's Shorts, posted at **11:00 IST**.

Buffer: organisation `6b056e5720c50a222653dd91` ("My organization"), YouTube channel **Nuke In Action**
`6b056f098541f09ecb880bf8`. Videos reach Buffer as raw GitHub URLs from this repo (`videos/`).

---

## 0. Setup (every run, ~15–30 min the first time)

```bash
git clone --depth 1 https://github.com/KarthikDnaik/history-animation /home/claude/history-animation   # if not present
bash /home/claude/history-animation/setup.sh
```
`/home/claude/shorts` becomes a symlink to `engine/`, `/home/claude/qwenenv` is the TTS/whisper venv. The first TTS run
downloads `Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign` (~4 GB; check `df -h` first) and whisper `small.en` from Hugging Face.

## 1. Daily Short (start of the run → posted at 19:00 IST)

### 1.1 Topic
- Niche: **"History that sounds fake"**, true stories with humour + curiosity. Animal-history stories perform best
  (army dog, headless chicken, soldier bear, pigeon, ship's cat). Specific titles beat vague ones.
- **Never repeat a topic** in `topics-done.md`. Pick one, fact-check it with web search (2+ reliable sources), then add it
  to `topics-done.md` in the same commit as the video.
- Title: take it from the **most-viewed existing videos/articles on the topic** (search YouTube/web), never invent.

### 1.1c Retention upgrade (9 Dec 2026 — every Short was stuck at ~1,000-1,300 views; this overrides older rules)
- **Topics = PROVEN topics.** Competitors win by retelling stories that already went viral. Before choosing, search
  YouTube/web for Shorts in the niche with 1M+ views (outliers) and pick a story from that list that is not in
  topics-done.md; retell it better (tighter hook, better visuals). Obscure trivia is out.
- **On-screen text is back** (top channels all use it; most Shorts are watched muted):
  - `HEADER` in story.ts: a persistent title line at the top for the whole Short — the hook as a concrete claim, <= 8
    words (e.g. "THE KING WHO TRIED TO POISON TWINS WITH COFFEE").
  - word-by-word captions (captions.tsx, already wired in the coffee template): set `CAP_RED` (stakes words) and
    `CAP_YEL` (names/key nouns) in story.ts; numbers and names turn yellow automatically.
- **Real music**, never the sampled bed: `python3 voice/music/pick.py /home/claude/<slug>/audio/music.mp3 <comedy|tension|war|epic|sad>`
  then run the sound script with `MUSIC=/home/claude/<slug>/audio/music.mp3` (sits ~10 LU under the voice, ducks 4 dB
  under speech, drops out for the punchline). Put the printed CREDIT line at the end of the YouTube description AND the
  Instagram caption (CC BY 4.0 requires it).
- Loop: the last line should flow back into the first frame where possible (rewatches count).

### 1.1b Growth rules from YouTube's own analysis of the channel (2 Dec 2026 — apply to EVERY Short)
Data: Shorts stall at ~1k views; the ones opening "In 1949… / In 1784… / In 1917…" lose over half the viewers in
3 s (31-41% stayed-to-watch). Breakout history Shorts open on conflict/stakes/a visual shock.
- **Hook**: the FIRST sentence is the most bizarre or high-stakes moment of the story (conflict, danger, absurd claim),
  shown on screen in the first frame. **Never open with a year or setup.** Give the year/context in second 5-6.
  e.g. not "In 1807, Cambridge banned dogs…" but "Lord Byron walked into Cambridge with a live bear."
- **Topics — alternate the two daily slots**: 11:00 = high-stakes military/war story with wide curiosity appeal
  (unbelievable survival, bizarre weapons/engineering, wartime deception and traps, tactical blunders, daring rescues);
  19:00 = an animal or absurd-history story. Keep animal stories in the mix, but not every day in both slots.
  Military stories need outdoor/battle sets: build them in the same painted 2D-cast-in-3D style (warm light, grime,
  depth of field) — trenches, airfields, decks, deserts — reusing older sets in engine/src/videos (cherami forest,
  smoky airfield, simon deck…) where they fit.
- **Length 65-80 s** (updated 5 Dec 2026 — the breakout Shorts were 72-85 s with 68-79% stayed-to-watch and 48-62 s average
  view duration; the 35-59 s ones only got 20-39 s watched): a deep-dive with 2-3 twists that build suspense, e.g. a stray
  dog becomes a sergeant AND catches a spy. End IMMEDIATELY on the final twist: no epilogue, no "years later…", and NEVER a
  "send this to…" / call-to-action line (in the voiceover or on screen) — it tells viewers the story is over and they swipe.
  Abrupt endings make people rewatch.
- **First 2 seconds**: open on the peak moment of tension or action, e.g. not "In 1514, the Pope got a white elephant…"
  but "Workers digging beneath the Vatican uncovered the skeleton of a royal elephant…".
- **Titles**: concrete and specific (who did what impossible thing), modelled on the most-viewed videos on the topic.
  Never vague ("watch what happens"), and no #shorts/#foryou in the title (put hashtags in the description only).

### 1.2 Script + voice  (house style since 30 Nov 2026 — Karthik approved the "coffee experiment" sample: "use same from now on")
- 14–20 sentences, **65–80 s** (2-3 twists), English, dry deadpan humour like the reference "money haircut" short: the stakes/shock
  line first (see 1.1b — never a year first), short punchy sentences, the twist/punchline LAST and nothing after it. **No CTA line, no captions** (reference has none).
  Write it to `/home/claude/<slug>/tts/script.txt`, one sentence group per row (= story line numbers); spell numbers out.
  Put whisper's digit forms in `nums.json` (e.g. `{"1700s": ["seventeen","hundreds"], "83": ["eighty","three"]}`).
- Voice: **Qwen3-TTS VoiceDesign**, the whole script in ONE pass per take (one consistent, smooth voice, natural rhythm
  ≈160 wpm, 0.5–0.9 s sentence pauses — matches the reference). Instruct text is fixed in `voice/design/vdesign.py`
  (warm smooth mid-low male narrator, relaxed, dry humour, no breathiness). Pick the take with match ≈1.0, PESQ ≥ 4.
```bash
bash /home/claude/shorts/scripts/new-video.sh <slug> <Component>          # template = coffee (the house style)
cd /home/claude/<slug>/tts && cp /home/claude/history-animation/voice/design/{vdesign,words}.py . && mkdir -p ../audio
/home/claude/qwenenv/bin/python vdesign.py 3 > vd.log 2>&1                 # ~4 min per take on 2 CPUs; read vd/takes.json
/home/claude/qwenenv/bin/python words.py vd/take<K>.wav /home/claude/shorts/src/videos/<slug>/words.json
/home/claude/qwenenv/bin/python /home/claude/history-animation/voice/design/voice.py vd/take<K>.wav \
      /home/claude/shorts/src/videos/<slug>/words.json ../audio/voice48.wav   # breath gate in pauses, de-ess, 0.1 s lead
/home/claude/qwenenv/bin/python words.py ../audio/voice48.wav /home/claude/shorts/src/videos/<slug>/words.json   # final timings
```

### 1.3 Look — the reference style (see `rules/direction-rules.md`, last section; model: `engine/src/videos/coffee`)
- Flat 2D cartoon cast (`toon.ts`: bean bodies, round heads, sleepy lidded eyes, noodle arms, thick dark-plum outlines;
  hats incl. `crown`, `wig`, `tricorne`; props incl. `coffee`, `tea`, `book`, `quill`) standing in **warm, detailed,
  hand-painted 3D rooms**: painted plaster/stone/wood textures with grime (`sets.ts`: plasterTex, blockTex, boardsTex,
  grainTex, grime; `decor.ts`: room2, bookcase, table2), candles/lanterns, shallow depth of field.
- Editing: **hard cuts about every 2 s on sentence starts** (wide → closer on the same action), object close-ups between
  character shots (heavily blurred background; the dark-plum ball-on-a-stick hand for pushes/grabs), locked cameras with a
  slow drift (cams.ts `still()`), ONE 3-frame fade-from-white on a change of place (`story.ts FLASH_AT`).
  Small animated touches: steam, music notes, sweat drops, expression swaps, sips, falling/wobbling props.
- **Never add** captions, header line, CTA pill, whip/spin/glitch transitions, impact cards or name tags. No push-ins
  ending on a face. Frame for 9:16 — the frame is only ~1.3 m wide at 3 m, so centre the subject.
- Files: `story.ts` (DEF: one row per shot with its cut word), `sets.ts` (BUILD palace/cell-style rooms, POSE for moving
  3D props, STAGE for characters/2D effects per shot), `cams.ts` (one `still()` per shot), `world.ts` (INDOOR sets).

### 1.4 Sound — real recordings only, quiet
Copy `voice/design/example_sound.py` to `/home/claude/<slug>/audio/<slug>_sound.py` and rewrite its cue list.
- **Foley**: only real CC0 recordings from `/home/claude/sfxlib` (Kenney RPG + impact packs, Meta Oculus pack: ceramic,
  metal drops, coins, cloth, paper, water, doors, creaks…). Never synthesised/"robotic" effects. Each cue −12 to −24 dB
  under the voice peak, on visible actions only; no swooshes on cuts.
- **Bed**: soft plucked nylon guitar + piano from the Meta instrument samples, ~15 LU under the voice, ducked 3 dB while
  he speaks, dropped out for the punchline beat. Karthik approved this with the style (it replaces "no music").
- Voice gently compressed; mix → −14 LUFS with a −1.5 dBFS limiter (all inside the script).
```bash
cd /home/claude/<slug>/audio && /home/claude/qwenenv/bin/python <slug>_sound.py        # -> mix.wav
```

### 1.5 QA, render, assemble
```bash
cd /home/claude/shorts
scripts/<slug>-stills.sh out/<slug>/q/a "44,116,175" 0.5      # frames comma-separated; one mid-frame per shot
python3 /home/claude/sheet.py out/<slug>/q/a 44,116,175 out/<slug>/q/sheet.jpg
SCALE=1.3333333333333333 timeout 7150 scripts/<slug>-batch.sh 0-465 466-931   # ~4.7 s/frame; ≤ ~1400 frames per call
```
Look at every sheet and fix framing/occlusion until each shot reads. Render in the background and poll; a call that
hits the timeout loses its chunk, so keep each call under 2 h. Assemble: trim each chunk to `seg/sNN.mp4` (crf 12,
yuvj420p), concat + `mix.wav`, `-vf "scale=in_range=pc:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 20
-r 30 -c:a aac -b:a 256k -movflags +faststart -shortest`. Check frame count = TOTAL, the chunk seam and −14 LUFS.
**Broken frames (seen 1 Dec 2026):** with `--concurrency=2` about 1 in 4 frames came out as a stretched, tiled close-up of a
wall (single frames scattered through every chunk). Before publishing, look at a grid of EVERY frame (36×64 thumbnails), not
just one still per shot. Fix: re-render only the bad frames with `scripts/bridge-stills-png.mjs` (fresh page per frame,
always clean; two processes in parallel) and splice them in with `scripts/patch_assemble.py` (byron short), or render
with `CONC=1 scripts/<slug>-render.sh` (concurrency 1 was clean in tests). Also: the shared `still()` camera in cams.ts
no longer goes through Theatre (coffee + byron patched).
Known glitch (1 Dec 2026): at SCALE 1.333 ~20% of rendered frames can come out as the top 1/8 strip tiled down the frame.
After each chunk run `python3 scripts/badframes.py <chunk.mp4> <first frame>`; re-render those frames as stills
(`scripts/<slug>-stills-hq.sh out/<slug>/fix/f <list> 1.3333333333333333`, clean every time) and splice them in with
`scripts/patch.sh <chunk.mp4> <first frame> <list file> seg/sNN.mp4` (run in out/<slug>). The white-flash frame is a false positive.
Faster fix (1 Dec 2026, Caligula short): `python3 scripts/fill_bad.py <chunk.mp4> <first frame> seg/sNN.mp4` (edit its CUTS/FLASH
lists to the short's shot starts) swaps each glitch frame (strip detector + an outlier check for ones it misses) for the
nearest clean frame of the same shot; ~27% of frames needed it, the result was invisible on a locked camera. Render speed
that run was ~6.6 s/frame at SCALE 1.333 (1116 frames = 2 h 05 min), so one batch call over 3 chunks overruns `timeout 7150`:
split the call or run without the timeout wrapper. Also never run `tsc` (or anything big) alongside vdesign.py: OOM.
Never run TTS (vdesign.py) while Chrome renders: it gets OOM-killed on the 8 GB box.
**2 Dec 2026 (Mozart starling):** Hugging Face rate-limited this box (429) and transformers 4.57 calls the HF API even for a
cached repo id, so vdesign.py now loads the local snapshot when present. If `/home/claude/qwenenv` already exists but
`import numpy` fails, setup.sh skips the pip install: run its pip lines by hand. One take ran away (>15 min, never
finished): if a take passes ~10 min, kill it and use the takes you have. Shot glitches the detector misses (runs of 2-3
strip frames) show up on the every-frame grid: pass them by hand with `EXTRA=605,606 python3 scripts/fill_bad_starling.py ...`.
To fix one shot after the render, re-render just its frames with `CONC=1 scripts/<slug>-render.sh patch.mp4 1.333 --frames=a-b`
(clean, ~6 s/frame) and splice with `scripts/splice_starling.py`. Render speed this run: ~5.5 s/frame at SCALE 1.333, CONC 2.

### 1.6 Publish + post
```bash
url=$(bash /home/claude/shorts/scripts/publish.sh out/<slug>/<slug>_final.mp4 <slug>)
```
Add `{slug, file, title, date}` to `videos/manifest.json`, add the topic to `topics-done.md`, commit + push.
Then Buffer `create_post` on channel `6b056f098541f09ecb880bf8`, `schedulingType: "automatic"`, `mode: "customScheduled"`,
`dueAt: <today>T19:00:00+05:30` (if already past 19:00, use `addToQueue`), `assets: [{video: {url}}]`,
`metadata.youtube: {title, categoryId: "27", privacy: "public", madeForKids: false, notifySubscribers: true}`,
`text` = description + hashtags (#history #shorts …). Title ≤ 100 chars.

## 2. Weekly long-form (Sunday, posted 11:00 IST)
```bash
python3 /home/claude/shorts/scripts/compile-weekly.py /tmp/week.mp4 <last Monday YYYY-MM-DD> <today>
```
Keeps the newest Shorts that fit ~5–6 minutes, adds an intro card and "STORY n · title" cards, 1920×1080, −14 LUFS.
Publish with `publish.sh /tmp/week.mp4 week-<YYYY-MM-DD>`, then Buffer `create_post` with `dueAt: <today>T11:00:00+05:30`,
title modelled on the most-viewed compilation titles for that week's topics (e.g. "5 Animal War Heroes Nobody Talks About").

## 3. If something blocks
Usage limit: resume automatically when it resets. A missing dependency: install it. Never post a broken or unchecked
video — if QA fails and can't be fixed in time, post it the next day and say so in the run summary.
**2 Dec 2026 (Hanno, 19:00):** an elephant toon card (`fxHanno` in `src/videos/hanno/sets.ts`: kneel, trunk up/curl/droop, bow,
parade caparison, pained eye) and a 1962 cellar set (stone room, tin AC duct, dug pit) are reusable. Take 1 of vdesign ran away
again (>10 min) — take 0 alone was fine (match 0.92 only because whisper hears "Hano"; map it in nums.json). Render 6.5-7.3 s/frame
at SCALE 1.333 CONC 2 (430-frame chunks = 46-51 min each). `scripts/fill_bad_hanno.py` + EXTRA for 2-5 frame strip runs.
**3 Dec 2026 (Alkemade, 11:00 military slot):** reusable outdoor/military pieces in `src/videos/alkemade/sets.ts`: a 3D Lancaster
(camo texture, turret group that swings, prop discs), a night cloud deck, a rear-fuselage interior, a snowy pine wood with a
bomber wreck, a 1940s office, 2D fire/tracer/Ju 88/snowfall cards and an RAF leather flying helmet (`hat: "flyer"` in toon.ts).
A card's `roll` pivots on its FEET, so a big roll swings the character out of frame (keep |roll| < 0.3 near the lens).
The first vdesign run was OOM-killed while setup.sh was still cloning the sound libraries: wait for "setup ok" first.
Render 5.9-6.3 s/frame at SCALE 1.333 CONC 2; fill_bad missed two 3-4 frame strip runs (spotted on the every-frame grid, EXTRA=...).
**3 Dec 2026 (Napoleon's rabbits, 19:00):** this box's bash cgroup is capped near 6 GB: vdesign.py was OOM-killed twice (TTS +
whisper + SQUIM in one process, and a runaway take). Use `voice/design/gen1.py <seed>` (TTS model only, max 800 tokens, ~8 min
per take on 2 CPUs) and score/time with words.py afterwards; vdesign.py now caps max_new_tokens at 900. Start long jobs with
`setsid nohup ... &` — a timed-out foreground tool call killed a plain background job. `voice/design/tighten.py` shortens
sentence pauses > 0.55 s (52 s -> 50 s take, no re-generation). Reusable in `src/videos/rabbits/sets.ts`: a rabbit toon card
(`fxRab`: side/front view, stare/smug/chew) with a `herd()` swarm helper, a summer meadow with deciduous trees, rabbit crates
with swinging wire doors, a 3D carriage with spinning wheels and a window you can seat a character behind, a bay carriage horse
card, a striped campaign tent; `hat: "bicorne"` (Napoleon, French cockade) in toon.ts. Render 6.1-7.3 s/frame at SCALE 1.333
CONC 2 (376-frame chunks 38-46 min); fill_bad missed 2-6 frame strip runs in 3 of 4 chunks (every-frame grid + EXTRA).
**4 Dec 2026 (Ghost Army, 11:00 military slot):** reusable in `src/videos/ghost/sets.ts`: a 3D M4 Sherman built from boxes (olive
painted texture, white stars, optional inflation valve; do NOT use ExtrudeGeometry for hulls: one side's normals came out inverted
and that flank always rendered in shade), a GMC truck, field gun, Willys jeep, a sonic half-track with loudspeaker horns, an air
compressor, bicycles with a baguette, an easel with a painting, olive squad tents, Normandy bocage hedges (`hedge()`: earth bank
+ clumps, scales down for low hedges), a far church, `grp()` for props that squash/inflate (`inflScale`), sound-ring and
binocular cards, `beret` Frenchmen and `stahl` Germans. Camera-relative sun: SUN_SHOT az < ~60 puts the sun BEHIND the subject
(faces toward the lens go into shade); use az ~110-120 to light a close-up. The TTS model was not cached on a fresh box: gen1.py
needs `snapshot_download("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign")` first (~4.3 GB, 2 min). Render 5.2-5.7 s/frame at SCALE 1.333
CONC 2 (406-frame chunks 35-39 min); fill_bad missed glitch frames ON shot cuts and 2-5 frame runs (every-frame grid + EXTRA).
**4 Dec 2026 (Pickles, 19:00):** reusable in `src/videos/pickles/sets.ts`: a 1960s London street (brick semis `semi()`, garden wall +
privet hedge `gardenWall()`, lamp posts, a rounded 1960s saloon `car60()`), the Jules Rimet trophy `trophy()`, a newspaper parcel
tied with string `parcel()`, a 1966 World Cup poster, a stamp-show hall (stamp boards, glass case on a plinth, rope barrier), a
banquet corner with bunting and dog-food tins, a study/police corner (ransom note of cut-out letters, suitcase of scrap paper,
POLICE sign). toon.ts: `hat: "bobby"` (British police custodian helmet) and `asCollie()` (draws dogSide in black-and-white
collie colours). Render 4.7-5.5 s/frame at SCALE 1.333 CONC 2 (354-frame chunks 28-33 min). fill_bad again missed 2-5 frame strip
runs in every chunk (every-frame grid + EXTRA, global frame numbers). Rendering with `| tail -40` shows no progress until a chunk ends.
**5 Dec 2026 (Schwerer Gustav, 11:00 military slot):** reusable in `src/videos/gustav/sets.ts`: the 80 cm Krupp railway gun (`gunBase` +
`barrelParts`, barrel group pivots/recoils, name plate, 40 axles on two tracks, shunters), a Crimean steppe set with curved
railway tracks (`arcTrack`: torus rails + sleepers + ballast ring along an arc), gantry cranes, an 80 cm shell on a trolley, crates
with stencils (`crateTex`), a staff table with a painted map of France/Maginot Line, a toy tank and a newspaper; a Sevastopol bay
(chalk cliffs, fort parapet) and a cross-section cutaway (sea column, rock, concrete-shelled store, depth gauge). `blast()` =
fxBoom + rolling smoke + dust at a muzzle. Gun-blast sound = recorded Kenney heavy impacts + a metal hit played an octave down,
low-passed, with a decaying tail (`boom()` in voice/gustav/gustav_sound.py). gen1.py take 0 (42 s) was fine first time; the TTS model
needed snapshot_download on this box. Render 4.2-5.1 s/frame at SCALE 1.333 CONC 2 (440-frame chunks 31-37 min). fill_bad missed
1-2 frame strip runs in the last chunk only (every-frame grid + EXTRA).
**5 Dec 2026 (Tsavo man-eaters, 19:00):** reusable in `src/videos/tsavo/`: a maneless lion card `lionSide` in toon.ts (walk / crouch /
rear-at-the-bars / stand; eyes dot, smug, angry, shock, stare, blink; `roar` opens the mouth) drawn through `lion()` in sets.ts (shrinks
it 0.82 so it fits the 600-wide card), `fxOwl` (flying) + `owlSit`, a goat card, flat-topped `acacia()`, dry `grass()`, a thorn `boma()`
ring, a straight `track()`, a trap of sleepers + rails with a falling rail door and a blow-off bar, a rickety watching `platform()`, white
ridge tents, an 1890s steam loco + open wagons, a bungalow study with a lion-skin rug, a museum glass case + lab bench + report sheet.
Night was too violet for wood: lights.ts night `lit` warmed to [1.0, 0.88, 0.92]. gen1.py with max_new_tokens 1050 silently TRUNCATED an
84 s take (12.5 tokens/s): keep scripts at ~200 words and raise the cap to 1200 (5.3 GB, fine). words.py lost sync after ~70 s on a long
take: `voice/design/words2.py` runs whisper on ~25 s pieces cut at silences (0 missing). Render 4.8-5.1 s/frame at SCALE 1.333 CONC 2
(750-frame chunks ~61-63 min); fill_bad missed one glitch frame on a shot cut (EXTRA). No lion roar in the libraries: a slowed,
low-passed Oculus `CREAMnstr_CreatureCreepy` growl works; rifle = Kenney heavy punch + metal hit (`shot()` in voice/tsavo/tsavo_sound.py).
**7 Dec 2026 (Garbo, 11:00 military slot):** a set can now be borrowed from another short without copying it: `import { BUILD as GHOST } from
"../ghost/sets"` and map `kent: GHOST.field as any` (the engines are identical apart from toon/lights/world; the `as any` silences the
private-field Batch type clash). Reusable in `src/videos/garbo/sets.ts`: a 1940s Lisbon room with a window onto terracotta roofs (`house()`),
a Spanish farmyard with hens (`henSide` from toon.ts at scale 0.55), an MI5 office (radio set + morse key `radioSet()`, wall clock card, Union
flag, a 27-agent "?" board, a crate whose lid flies off), a German war room (Channel map table with `mapP(u, v)`, wall map of Britain, radio
desk), Iron Cross / MBE medal cards, a REJECTED rubber stamp card, Z's for a sleeping operator; Pujol = fedora outfit `PUJ`; German officers
`hat: "peaked"`. Indoor night now has its own warm-dim preset (world.ts NIGHTIN). TTS: gen1.py with max_new_tokens 1200 gave a full 79 s take
(209 words) in ~16 min; tighten.py with MAX 0.8 trimmed it to 77 s. Render 4.4-4.8 s/frame at SCALE 1.333 CONC 2 (778-frame chunks 57-62 min).
The first frames of a new outdoor shot came out as 5-9 frame strip runs (missed by fill_bad): fill them by EXTRA, and never list a whole
run longer than 8 frames or the middle frames find no donor.
**7 Dec 2026 (Operation Cat Drop, 19:00):** reusable in `src/videos/catdrop/sets.ts`: a Bornean highland village (`vil`: a Kelabit longhouse on
stilts with a thatched gable roof `thatchRoof()`, front veranda at y 1.6, notched log ladder, a rice barn whose roof group `dyn.barnRoof` caves in,
paddies with earth bunds + rice-clump cones, a white drop-zone X, broadleaf jungle `tree()` + palms, a ring of forested cone mountains), a longhouse
interior (`hut`: plank walls, rafters, rice baskets, hearth) and a colonial office (`off`: Sarawak wall map, telegram "SEND CATS", radio). 2D cards:
`paraCat` (parachute + wicker basket + cat peeking, reuses `catSide`), `paraCrate`, `landed` basket, a side-view RAF Blackburn Beverley `beverley()`
(rear doors open option), mosquito / wasp / caterpillar / lizard / DDT tank cards. Kelabit villagers `KEL(v)`/`KELW(v)`. LESSON: `hills()` with a big
h makes hills 100-180 m wide, so a ring at R 160 swallowed the whole set (frames were solid teal): use small h or the cone mountains here. Outdoor
wood read purple until SUN_SHOT az 115 was set for every outdoor shot and the plank texture was brightened. TTS: a 209-word script came out at 94.7 s
(0.45 s/word with this voice), so ~175 words for 75 s. Render 6.2-7.1 s/frame at SCALE 1.333 CONC 2 (760-frame chunks 79-89 min); fill_bad missed
2-5 frame strip runs inside the first outdoor shot after a close-up (EXTRA). Plane drone = Oculus car-engine loop pitched -10 semitones + low-pass.
**8 Dec 2026 (Castle Itter, 11:00 military slot):** reusable in `src/videos/itter/sets.ts`: a castle set `cas` (curtain wall with a walk at y 3.2 and
crenels at `CR(j)` so defenders stand IN the crenels at z -0.75, a gate tower with a dark arched gate, keep + hall wing with hip roofs `hipRoof()`,
a bell tower, cobbled courtyard, a road to +z, a pine/broadleaf tree line, Alpine chalets `chalet()`, pines `pine()`, snow-capped Alps ring, a grey
Kübelwagen with a white flag `kubel()`, an ammo box), a stone dining hall `hall` (window onto painted Alps, tapestry, wall calendar with day cells
`calP(d)` for X/O marks, HITLER DEAD newspaper, radio desk). toon.ts props `"racket"` (tennis racket) and `"wflag"` (white flag). ghost/sets.ts now
exports sherman/tree/bike/sandbags/grassTex/dirtTex. A sherman grp can carry a painted name plane (BESOTTEN JENNY). Rifle fire = `flashAt()` star
bursts in sync with `volley()` in voice/itter/itter_sound.py (same hh() hash). LESSONS: big Alp cones (r up to 1.5 h at d 170) swallowed the village
at z 40 — keep r < d - 120. "golden" light outdoors in this set read blue/violet; use "day" with SUN_SHOT az 115. A second setup inside one shot =
`seq(id, [[S(id), still(..)], [W(line, word), still(..)]])` (add the inner cut to fill_bad CUTS). TTS: 185 words -> 79.7 s (gen1 take 0), tighten MAX
0.8 -> 77.3 s. Render 4.5-5.0 s/frame at SCALE 1.333 CONC 2 (782-frame chunks 59-65 min). The container restarted mid-render and killed the last
chunk: re-run only that chunk (`itter-batch.sh 1564-2345`); chunks already on disk survive.
**8 Dec 2026 (Project Pigeon, 19:00):** reusable in `src/videos/pigeon/sets.ts`: a 1940s lab `lab` (bench with an open plywood pecking box
`peckBox()` + tilted target-screen card `screenDraw()` (ship drifts via sx, peck marks, hit ring), a tally counter card, an electronic box with
glowing valves `eBox()`, wire pigeon cages `cage()`, chalkboard PIGEON GUIDANCE, JUNE 1943 calendar, clock card `clockDraw()`, committee
table with seated officials), a missile nose interior `cone` (three stacked cubbies in a riveted olive half-tube; DoubleSide back-half
cylinder trick: CylinderGeometry(.., thetaStart PI/2, thetaLength PI).rotateZ(PI/2)), and a `sea` set (scrolling painted sea plane, grey
warship `warship()`, an olive glide missile `missile()` with three nose lenses; chase cams on `MISS(t, id)` in story.ts). A side-view pigeon
card `pigeonDraw()` (peck 0..1, eyes dot/lid/stern/wide/shut/side, canvas vest, preen, fat). LESSONS: flat cards (`flat: true`) viewed from
the -z side read rotated 180 deg: draw them with `g.translate(W, H); g.scale(-1, -1)`. gen1.py with max_new_tokens 1200 TRUNCATED a
188-word script (the take ended before the last line; whisper "missing" words at the end are the tell): 1450 gave the full 103 s take, then
tighten MAX 0.42 -> 82 s. Keep scripts ~170 words. words2.py zero-length words (e.g. a line's first word) break lineStart() cues: re-time them
from the silence gaps (librosa.effects.split). nums.json keys must be NORMALISED (digits only: "25000", "bf"). Render 4.6-5.0 s/frame at SCALE
1.333 CONC 2 (820-frame chunks 63-68 min); fill_bad missed a 2-frame strip run twice in the cone close-up (EXTRA). In the grid from
`scripts/grid_every_frame.py <seg.mp4> <first frame> <out.jpg>` the frame label sits UNDER its row.
**14 Dec 2026 (Christmas Truce, 11:00 military slot):** reusable in `src/videos/christmas-truce/sets.ts`: a WW1 Western Front set `front`
(sandbag breastworks both sides at z -8 / +8, wall top WH 1.05, men stand at z -9 / +9; barbed-wire belts at z +-5.6 — keep cameras
OUTSIDE the wire (|z| > 6) or the wire crosses the lens; frosty mud, shell craters, bare trees, ruins; small Christmas trees with
candle cards `candleDraw` (candle offsets must sit OUTSIDE the cone or they hide inside it); a 3D leather football `ballAt()`; caps as
goalposts; barber stool + tin; wooden crosses), a chateau HQ `hq` (wall map of Flanders, desk with an ORDER sheet). Cast: Tommies
`hat: "cap"`, Germans `hat: "pickel"`, officers `peaked`. Speech bubbles / held signs above y ~2.0 run into the HEADER: keep them
low or beside the head. Glitch frames: `scripts/tiledet.py` (band self-similarity, threshold 12) caught every strip frame that
badframes.py missed; `fill_bad_truce.py` now uses it alone. The two white-flash frames came out glitched under the white: rebuilt
from frame FLASH+2 with `scripts/fix_flash_truce.py`. gen1.py (max_new_tokens 1400) gave a 74 s take of 166 words first time;
tighten2.py (MAX 0.62, skips zero-length words) -> 70.3 s. Render 5.2-5.5 s/frame at SCALE 1.333 CONC 2 (703-frame chunks 61-64 min).
Buffer upload_asset needed a connector permission this run; create_post with `assets: [{video: {url}}]` worked directly.
**14 Dec 2026 (300 Champions, 19:00):** the code for this Short had been committed by an earlier run that never rendered it; gen1.py seed 0 reproduced the exact same take (74.8 s), so words.json timings matched. Fixed: WE WON / YOU RAN! speech bubbles at y ~2.0 overlapped the HEADER (lowered to y 1.7-1.9, scale 0.6). `npx tsx` hung (tried to download): compute shot frames in Python instead. Render 5.2-5.3 s/frame at SCALE 1.333 CONC 2 (748-frame chunks 65-67 min); `fill_bad_champions.py` (tiledet) filled 104-131 frames per chunk, every-frame grids clean; `fix_flash_champions.py` runs on the concatenated video (global frame numbers 908-910).
**15 Dec 2026 (USS Barb, 11:00 military slot):** reusable in `src/videos/barb/sets.ts`: a coast set `coast` (railway on an embankment along x at z 0,
rails y ~1.2, beach to the surf at z ~11, painted sea beyond, scrub + pine wood + cone mountains inland; a day-only Japanese coastal town `dyn.town`;
USS Barb `barbSub()` (hull along x, bow -x, sail with recessed bridge at y 4 so the crew stands IN it, "220" on the sail, deck gun, rocket rack,
waving US flag), rubber boats `boatK()` with seated crews `crew()`, a beached torpedo, a periscope, a 55 lb charge + rail switch, a steam loco
`locoK()` (separate group so it can be thrown) + boxcar/passenger/mail cars `carK()`, and a wreck pile), a control room `subint` (curved hull
walls, pipes, gauges, periscope, chart table), `periView()` periscope card, `blastK()` big explosion with a life param, `rocketFly()`.
toon.ts: `hat: "dixie"` (US Navy white cap). Night light warmed off violet (lights.ts night lit [1.12,1.04,1.0], shade [0.24,0.25,0.34]).
gen1.py (max_new_tokens 1400) seed 0 gave a full 79.4 s take of 192 words; tighten2 -> 76.8 s. Run words2 on tight.wav BEFORE voice.py
(voice.py crashed on stale take timings). Render 4.8-5.6 s/frame at SCALE 1.333 CONC 2 (768-frame chunks 61-71 min). The container
restarted between chunks: batch.sh skips finished chunks, just re-run it. Buffer: upload_asset needed a connector permission again;
create_post with `assets: [{video: {url}}]` (no id) still works. fill_bad_barb.py filled 87-110 frames per chunk, grids clean.
**15 Dec 2026 (Roy Sullivan, 19:00):** reusable in `src/videos/sullivan/sets.ts`: a Shenandoah set `park` (forest road along x, pull-off with a cliff edge at
x 18 over a valley with blue ridges `ridge()`, a burning fire lookout `towerK()`, a fishing pond with a rod, painted wooden signs `signPost()` + `signTex()`),
a front `yard` (clapboard house, power pole with transformer, laundry line with waving sheets), a ranger `station` (desk, radio, rain window, tiled washroom
corner with sink and tap), a 1960s park pickup `pickup()` with open cab windows (seat the driver card at y ~0.9, scale 0.8). Cards: `bolt()` lightning,
`zap()` x-ray skeleton, `hairFire()`, `cloudC()` storm cloud, `shoe()`, `can()`, `trout()`, `hatFly()`. toon.ts: `hat: "ranger"`; prop `["hammer", k]` is a
branch in this copy. The "night" light preset is retuned to a daytime THUNDERSTORM, `flashAmt()` (sets.ts -> world.ts) lights the whole world on a strike:
keep it to <= 3 flashes a second. `lean` rolls the whole card, so a bent-over pose = small `tilt` + `lean` (a big `tilt` clips the head at the card edge);
the bear is drawn at 0.78 inside its card (`bearIn`) for the same reason. Shade in lights.ts was warmed (the old one turned green trees teal).
Thunder = wood drop + bone crack + low boom (`thunder()` in voice/sullivan/sullivan_sound.py). Music tracks can start with silence: set MUSIC_OFF.
gen1.py seed 0 gave a full 72.7 s take of 203 words; tighten2 -> 69.5 s. Render 5.8 s/frame at SCALE 1.333 CONC 2. NEVER run two renders at once: OOM killed both.
Buffer's YouTube daily limit behaves like a ROLLING 24 h window per channel: a slot post at hh:00:00 fails ("daily posting limit reached") when the
same slot's post of the day before went out a few seconds after hh:00:00. Barb failed at 11:00:00 and Sullivan at 19:00:00 (15 Dec); Sullivan went
through on a retry at 19:12. A failed try may count too. So schedule YouTube 2-3 min AFTER the sentAt of yesterday's post in the same slot (16 Dec 19:00
slot: not before 19:15), and check the post a few minutes after its time, not only when it is created.
**16 Dec 2026 (HMS Farnborough, 11:00 slot of 17 Dec, made a day ahead):** reusable in `src/videos/farnborough/sets.ts`: an open ocean set `sea` with a 45 m rusty
tramp steamer `shipK(b, paint)` (two paint jobs; hull along x, bow +x, lens side +z, deck y 3, open bridge floor y 6.2, hinged gun-house walls that drop, 12-pounders
`gunK()`, red ensign, wake / foam skirt), U-boat `uboatK()`, periscope, torpedo with a foam track, lifeboats with oars, a flooding `engine` room (rising water plane)
and a wooden `cabin` (order book, wireless, desk). `SP(c, id, p)` puts a character on the tilting ship. Cards: `hit()` torpedo blast with a water column, `muzzle()`,
`shellHit()`, `holeCard()`, `thinkShip()`, `telegram()`, `vcCard()`, `paperCard()`. LESSONS: with a ship along x, a camera looking toward -x put the near hull in violet
shade: world.ts now flips the sun side by lens heading. fxSmoke turns into "petals" above t ~0.4: keep t below that. Keep the boom card 3+ m in front of a hull or it clips.
A pulled-back indoor camera can show sky over the wall: look at the TOP edge of every still. Music tracks can be shorter than the Short (Division is 66 s): check the length.
gen1.py (max_new_tokens 1400) seed 0 gave a full 78 s take of 202 words, tighten2 -> 73.3 s. Render 4.7-6.4 s/frame at SCALE 1.333 CONC 2. The container restarted twice
and killed a running chunk each time: use chunks of 150-200 frames (15-20 min), cut on shot starts, and poll in the foreground. A frame-range patch = one more
chunk (`farnborough-batch.sh 845-890`) spliced in.
**16 Dec 2026, Buffer YouTube limit (likely, not confirmed by Buffer):** Barb failed again at 11:03 and 11:13 IST although only ONE Nuke In Action video had gone
out in the previous 24 h. Every success and failure since 15 Dec fits ONE limit of 2 YouTube posts per rolling 24 h SHARED by all YouTube channels in this Buffer account: the
marble channel (6b0942f78541f09ecbbecb42) posts daily at ~14:05-14:10 and uses one. (14 Dec does not fit: 4 posts went out that day, so the limit may have changed.) With
marble + 19:00, the 11:00 YouTube post is expected to fail every day. Before scheduling, list the posts of BOTH channels for the last 24 h. Do not displace the marble post.
Instagram is not affected. Barb is still not on YouTube (Buffer 6b209af848a3319c550e3d6a, status error).
**16 Dec 2026 (Captain of Koepenick, 19:00):** reusable in `src/videos/koepenick/sets.ts`: a set `square` holding four places far apart on x: a German brick town hall with stepped
gable, clock tower, painted townhouses (`townhouse()`) at x 0; a 1906 Berlin street (haussmann fronts, awnings, lamps) at 60; a shooting range (`SCHIESSPLATZ`) at 130; a railway platform with
a train whose windows are real holes, so soldiers stand inside (`trainCar()`), at 190; an open carriage with turning wheels (`dyn.car`) + `horseK()`. `office` (mayor's office, wall telephone, cash box),
`shop` (second-hand clothes, mirror; cobbler's bench at x 20), `cell` (bars; prison gate with opening doors at x 20), `stage` (variety theatre; palace with throne at x 20), `grave` (cemetery, coffin).
Cast: `SOL(v)` Prussian soldiers (toon.ts rifle now has a bayonet), `CAPT`, `POLI`, `KAIS`, `FR(v)` French horizon-blue. Cards: `receipt()`, `photoK()`, `bagK()`, `tag()`, `purse()`, `news()`.
LESSONS: wall signs at the top of a frame collide with the HEADER (8-17% of the height): put them in a `grp()` and show them only in shots where they sit lower. Props "hose" and "crate" draw a real hose
and a bottle crate. The frame after the white flash gets a flash-tinted donor: `fix_flash_koepenick.py` rebuilds it too. gen1.py seed 0 spoke slowly (94 s for 216 words); seed 1 gave 77.5 s, tighten2
(MAX 0.55) -> 73.4 s. Stills take ~8 s each. Render 5.1-6.9 s/frame at SCALE 1.333 CONC 2, 12 chunks of 150-250 frames, 3 h 45 min in all, no restarts.
**17 Dec 2026 (The axeman of Stamford Bridge, 11:00 slot of 18 Dec, made a day ahead):** reusable in `src/videos/stamford/sets.ts`: a set `br` (river along x, timber bridge along z at x 0 with a real gap in
the planks, reeds, oaks `oak()`, striped Viking tents `campTent()`, shield stacks, a church wall with a mass dial at x 60), `ric` (river bank with beached longships and heaps of mail `mailHeap()`), `fleet` (open sea,
`longship(b, matrix, v, {sail, lo, L})`; `dyn.few` = exactly 24 ships), `scr` (stone scriptorium, desk, page texture, quill). toon.ts: `hat: "nasal"` (conical helmet), `hat: "tonsure"`, outfit `beard` and `mail`,
two-handed axe prop `["dane", k]` (0 rest, 0.5 raised, 1 swung through) + `axeman()` / `swingK()`; cards `fxRound`, `fxKite`, `fxMailShirt`, `fxRaven`, `fxDial`, `fxBoard`, `fxMile`, `fxSpearV`; a galloping `horse()`.
LESSONS: a camera looking toward +z mirrors x (screen right = -x). A gallop needs a camera that travels with the horse, otherwise it reads as a treadmill. Captions sit at 70-78% of the height: keep signs and numbers above 66%.
gen1.py (cap 1400) seed 0 gave a full 81.9 s take of 203 words; `tighten2.py in.wav w.json out.wav 0.48` (max pause is now the 4th argument) -> 70.6 s. Render 5.3-7.3 s/frame at SCALE 1.333 CONC 2, 12 chunks, no restarts.
The white-flash frames came out clean this time (no fix_flash needed). Sources: Henry of Huntingdon (axe, until the ninth hour = 3 pm, boat, spear through the planks), Chronicle C late-12th-c. addition (arrow failed),
Heimskringla (armour left behind, riders, reinforcements in mail), Chronicle D (24 ships). 185 miles = Historic England battlefield report.
**17 Dec 2026 (MacGregor / Poyais, 19:00 slot):** reusable in `src/videos/poyais/sets.ts`: `brig()` (a three-masted emigrant ship with people standing on deck, sails on or furled), `dock` (Thames quay x 0, brick London street x 60,
open sea x 400), `beach` (jungle wall `jungle()` x 0, sandy landing with sea and ship behind x 80, rainy tent camp x 160, graves x 240), `city` (opera house x 0, `cathedral()` x 40, river with gold x 80, maize field x 130), `office` (land office x 0,
Paris copy x 20, passport counter with a spinning globe x 40), `church` (nave with coffin x 0, Caracas square x 40). `wallRoom()` builds a papered room at any x. Cards: banknote, contract, guidebook, passport, parrot, maize, rain, gull, SOLD stamp.
toon.ts (this copy): `nocock: true` removes the tricolour cockade from the bicorne. LESSONS: cards drop pixels with low alpha, so rain strokes need alpha >= 0.7. A dark back wall behind a jungle reads purple: fill it with mid-green blobs. new-video.sh takes the
template as 3rd argument (koepenick is a better start than coffee). gen1.py seed 0 spoke slowly (98 s for 209 words), seed 1 gave 87.3 s, tighten2 (0.42) -> 76.5 s. Render 4.1-7.7 s/frame at SCALE 1.333 CONC 2 (streets and docks are the slow ones),
12 chunks of 155-240 frames, about 3 h 45 min, no restarts. The flash frame 327 glitched: `fix_flash_poyais.py`. Logs are `log_<first frame>.txt` without zero padding and stay empty until the chunk ends.
Sources: history.com, Wikipedia, amusingplanet, academickids (passport line), History Today. Weakest line: "running its national bank" (a banker promised a post is in several sources; that he was to head the Bank of Poyais is only in Wikipedia).
**18 Dec 2026 (Sergeant Bill, the goat, 11:00 slot of 19 Dec, made a day ahead):** reusable in `src/videos/bill/`: a goat card `goatSide()` in toon.ts (stand / walk / run (head lowered
to charge) / rear (front hooves on a rail) / lie; eyes lid, smug, shock, angry, blink, happy, woozy; chew, talk, a paper list hanging from the mouth, a torn scrap; blue blanket with
0-3 chevrons and a falling chevron, 0-3 medals, hurt 1 (blood) / 2 (bandages)) drawn through `bill()` in sets.ts. Sets: `court` (a barn courtroom with a dais bench, Union flag, prisoner's
dock x 0; orderly room with a "BATTALION ROLL" pigeonhole x 20; a stable stall x 40; immigration counter x 60), `rail` (Amesbury platform + train x 0, an orange crate with a stencil and
loose oranges; Broadview prairie platform with grain elevators and wheat x 100), `front` (a trench cut open like a doll's house x 0 (ground top GY 1.1), a camp yard x 60, a lathe shell
crater with its front cut away x 120, no-man's-land with a sandbag parapet x 180). Cards: the bitten roll `rollDraw(n)`, ORDERS, chewed scraps, an immigration form, gas as olive smoke
puffs (fxGas reads neon; fxSmoke tinted [176,172,96] is right). gen1.py seed 0 gave a 69.8 s take of 202 words, no tightening needed. The container restarted once just after the
render started (the batch re-runs cleanly). Render ~5 s/frame at SCALE 1.333 CONC 2, 12 chunks of 89-211 frames, 2 h 55 min. CRF 20 at 1440p made a 112 MB file that GitHub REFUSES (100 MB limit):
encode with `-b:v 9500k -maxrate 12M -bufsize 20M` (85 MB). Hook check: frame 0 = goat in the dock with the gavel already banging; no date or name line before 24 s.
**21 Dec 2026 (Nils Olav, the penguin general, 11:00 slot):** reusable in `src/videos/nils/`: a king penguin card `penguinSide()` in toon.ts (stand / walk; eyes lid, smug, proud, shock, happy, sad, blink;
`flip`/`flipF` raise the flippers, `head`, `talk`, `young` (0.9 size), `knight` (star on a red ribbon), `rank` 0-7 drawn as a red band on the near flipper: 1-3 chevrons, 4 crown, 5 crown + 2 stars, 6 crown + 3 stars,
7 star + crossed sword/baton) and `fxRankBand(p, rank)` for close-ups; a `zoo` set in sets.ts (paved parade lawn, stone kerb + iron railing at z -2.4, pool, boulder wall, Norwegian flags, PENGUINS ROCK sign; a rock shelf for
the colony at x ZR 40, top y 0.33); King's Guard cast `GRD(v)`, officer `EGL(old)`, a khaki general `GEN`; `column()` (marching column relative to shot start), `ranks()`, sword / letter / service record / photo / plaque /
rank-ladder cards. LESSONS: penguin cards look ~1.35x bigger in close-ups than the metre maths says: frame close-ups from ~2.8 m and look at y ~1.05. A full-height paper card in a close-up runs into the captions:
use h 0.8 at y look+0.1. gen1.py seed 0 gave 85.9 s for 221 words, tighten2 0.42 -> 77.7 s; words2 put "A hundred and thirty" and two short lines on zero length: re-timed from librosa.effects.split by hand.
Render 4.5-5.0 s/frame at SCALE 1.333 CONC 2, 11 chunks of 175-262 frames, 3 h 15 min, no restarts; fill_bad_nils.py (tiledet) filled 28-35 frames per chunk, grids clean, the flash frames were clean.
**21 Dec 2026 (Tama, the stationmaster cat, 19:00 slot):** reusable in `src/videos/tama/`: `catSide` in toon.ts now takes `calico` (white coat with orange/black patches), `cap` (1 stationmaster cap, 2 gold-trimmed super cap) and `tag` (1 gold name tag on a red collar, 2 blue "S" tag); `tama()` in sets.ts draws her. Sets: `station` (a rural Japanese halt: platform y 0 from z -3, track bed y -0.6, a modern railcar `railcar()` (+ a Tama-painted one) on z -5, Tama's ticket booth BOOTH x -1.2 with counter y 1.0, clock + timetable, a station-name board, a notice board + crate for numbers, rice paddies, farmhouses, pines, green hills; a cat-face station building at x 60 (gable with round-window eyes, ear dormers, whiskers); a shrine at x 120 (red torii, small shrine house, white funeral altar with candles)), `office` (president's office with falling / rising PASSENGERS charts and a leather chair). Cards: cap, name tag, cat-food tins, portrait (with halo), medal, brass EXECUTIVE plate, yen notes, camera flashes, purification wand. LESSONS: a person standing in front of the booth counter is huge and covers the cat: stand people BESIDE the booth at the cat's depth (x BOOTH+1.15, z -0.35) and aim the camera between them. The house-style hand (handMesh in the station set) lowering the cap made a good frame-0 peak moment. Header with a "\n" (whiteSpace pre-line in Tama.tsx) splits the two lines evenly. gen1.py seed 0 gave 73.3 s for 195 words first time, no tightening. Render 4.0-5.1 s/frame at SCALE 1.333 CONC 2, 9 chunks of 194-285 frames, ~2 h 50 min, no restarts; fill_bad_tama.py (tiledet) filled ~40 frames per chunk, every grid clean, flash clean. 9500k bitrate -> 89 MB.
