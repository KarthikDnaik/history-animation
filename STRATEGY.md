# Nuke In Action: live growth strategy

> **ONE VIDEO A DAY, 22 Dec 2026 to 21 Jan 2027 (Karthik, 22 Dec): read MONTH-PLAN.md first; it beats everything below (posting at 14:00 IST on both platforms, the builds, the quality gate, Blender, sound rules). The review keeps this line and does not edit MONTH-PLAN.md. The 13:17 run is off: do not switch it back on.**

> **OVERRIDE (21 Dec 2026, Karthik): every new Short is made in 3D (now Blender where possible, see MONTH-PLAN.md) — NOT the flat 2D cartoon house style. Zero mistakes; never cut quality or cost. If you cannot reach that quality in this run, do not post a lesser video: post nothing and say so.**

The daily review rewrites this file. Every Short run reads it FIRST (after MONTH-PLAN.md). Where it differs from RUNBOOK.md or
the run's own prompt, this file wins (MONTH-PLAN.md beats both).

> **NO 2D, EVER (Karthik, 23 Dec 2026).** The old 2D Shorts (Bill, Nils Olav, Tama, MacGregor, Barb, Chips/Stubbs 2D drafts) are never scheduled, proposed or drafted. Keep this line in every review.

## Current levers (what the next Shorts must do)
### A. Shipping (details in MONTH-PLAN.md; CHRISTMAS ONLY 25 Dec - 2 Jan, its table decides the topic and order)
- One video a day at 14:00 IST on YouTube AND Instagram. YouTube dueAt = previous sentAt + 24 h + 3 min (Winnipeg sent 24 Dec 08:30:26 UTC,
  so NORAD no earlier than 25 Dec 08:33 UTC = 14:03 IST); never later than 14:30.
- Buffer YouTube at 26 Dec 01:50 IST: NORAD sent 25 Dec 08:34:02 UTC; **reindeer-submarine 26 Dec 08:38 UTC (14:08 IST)**, IG 14:00;
  Red Ghost camel v2 6b2cd8eff3f624c49fcba128 = 3 Jan 09:00 UTC. So santa-bones (27 Dec) no earlier than reindeer's sentAt + 24 h 3 min.
  Old 2D drafts in Buffer (Bill, Nils, Chips, Stubbs etc.) never go out.
- Only a finished 3D build that passed the gate and a second look. None ready = post nothing. Commit full source of every build (never a token).

### B. Topic: MONTH-PLAN's Christmas table until 2 Jan (Karthik's order); then E2 animals (camel, Stubbs, donkey, Chips)
- Proven topics only (1.1c). The main character DOES something with consequences in the title, HEADER and frame 0.
- SEO (MONTH-PLAN): main search phrase first in title and first description sentence. Deadpan jokes about the human system.

### C. Script shape = the Farnborough template (2,910 views, 2.64x median, 91% avg viewed; best curve we have)
- **Line 1 = a deliberate, insane CHOICE or a quote with stakes, <= 9 words, <= 3 s, NO YEAR, NO "In <place>".** Frame 0 = that action
  already moving, subject big and close; first caption word from frame 0; first spoken word within 0.3 s.
- **NEW 25 Dec: the HARD BLOCK now covers 3-30 s (was 10-30 s).** No line from 3 s to 30 s may be a place/date/name/backstory/equipment
  description line ("It was the Cold War.", "Each dog wore twelve kilos of explosives...", "In 1941, a British captain told..."). Lines 2-4
  (3-13 s) = three new VISIBLE events; line 5 (~13-15 s) = the first head fake. Names, places and years go inside a line that moves the story.
  Proof: dogs v6 fell 1.53 -> 0.88 of starters by 15% (7 s) and its relative retention bottomed at 0.33 at 9 s, exactly over line 2, an
  equipment description (3.6-8.2 s); after line 5 the curve went flat and relative retention climbed to 0.70 at the end. Stamford: same
  leak at 15-30%. IG 3-s skip on the two 3D Shorts is the worst we have (28.2%, 32.8% vs 21.7-25.2% for the best 2D).
- **Middle = a ticking stake**, then the payoff. **End = outcome, then ONE line that reopens the story.** Never settle the result before the last 20 s.
- **No hedge or "nobody knows / historians argue / the story goes" line in the last 20 s** (Stamford lost 10% of the remaining viewers in 1 s
  at 91% right after one). Hedges go in the description and in a short clause mid-story.
- **PRE-RENDER CUTS, ORDERED 26 Dec (voiced, not rendered; cut the voice track at these words.json times before building shots):**
  - **jingle-bells-space (28 Dec): cut 5.8-22.7 s** ("Wally Schirra and Tom Stafford were about to fall back to Earth. They had just
    flown ... seventeen thousand miles an hour. Nobody had ever done that. Now came the dangerous part. Going home."). That is 17 s of
    backstory exactly where dogs lost 42% of starters. Line 3 becomes "Then Stafford called Houston." (23.1 s -> ~6 s). Video ~59 s.
    The rendezvous fact goes in the description (first lines after the SEO sentence). Re-check lines 1-8 after the cut.
  - **santa-robbery (29 Dec): cut 10.6-14.3 s** ("He used to live here, and somebody might know his face."). "Under the beard was
    Marshall Ratliff." runs straight into "Three men came in behind him with guns." The hometown fact goes in the description.
  - santa-bones (27 Dec, rendered): no cut; "in what is now Turkey" (6.9-7.8 s) is inside an action line, allowed.
  - Any later Christmas script (christmas-drop, papago-escape, eggnog-riot, boston-tree): run the pre-render check below and cut
    every 3-30 s line that is backstory before voicing. If a cut breaks a shot or the music, re-voice rather than post broken.
- Pre-render check (mandatory): print lines 1-8 with times from words.json; rewrite any line with "was a", "this was", "it was the",
  "her/his name was", "named", "came from", "in <place>", "Not a", "had a problem", "wanted", "it started", "back in", a bare year,
  or a description. Paste it in the commit message.
- Length 65-80 s. STORY LOOP labels (S/Q/H/R) per sentence in story.ts.

### D. Title shape (copy, do not invent)
- Concrete "who did what impossible thing", copied in shape from the most-viewed Short on the topic (Christmas titles: MONTH-PLAN table).
  HEADER (<= 8 words) + word-by-word captions. Real music, restrained sound (MONTH-PLAN). No CTA.

## What the data says (26 Dec, 02:00 IST; Windsor YouTube to ~23 Dec, Buffer 24 Dec 19:14 UTC, IG to 25 Dec evening)
- **NORAD (3D, 74.6 s, 25 Dec 14:04): YouTube no data yet** (Buffer metrics not refreshed, Windsor 48 h lag). **IG 1,655 views / 72 likes
  in ~12 h, best first day of any 3D reel; but 3-s skip 35.4%, the worst of the month.** It opened "In 1955, a child called Santa" (year
  first, the 1.1b failure) and the topic carried it anyway on Christmas Day. Avg watch 36.9 s of 74.6 s (49%).
- **Winnipeg (3D, 58.8 s, 24 Dec): YouTube B 1,326 @11 h (no fresher number), IG only 168 views / 33% skip after 2 days** (IG flop; reach
  never started, like the 1-8 Dec IG slump). No Windsor curve yet for Winnipeg or NORAD.
- **Dogs v6 final: 1,419 views / 50.5% engaged / 72% viewed** (curve 1/5/15/50/100%: 1.53/1.19/0.88/0.68/0.54; leak = line 2 description).
- **Farnborough curve = the target: 1.66 at 1%, 1.10 at 15%, 1.02 at 25%, 0.87 at 50%, 0.82 at 90%, 0.67 at the end.** Its first 25% never
  dips below 1.0 (rewatches/replays); dogs was 0.88 at 15%. The gap between our best and our median is the first 15%, not the ending.
- 30-day median (28 Shorts with a feed test): **1,106 views, 51% engaged**; 2x = 2,212. No 2x Short since Farnborough (17 Dec).
- Top 3 (30 d): Farnborough 2,910 (55%), Champions 1,632 (56%), Dogs 1,419 (51%): an insane deliberate act in line 1 that the next 10 s
  shows happening, 47-73 s, evening slot. Bottom 3: Pigeon 106, Cat Drop 251, Cher Ami 293: premise/context openings, explainer titles
  ("How/Why ..."). Christmas Truce 691 / 49%: a Christmas topic alone does not carry a YouTube Short; the hook does.
- Traffic (last 7 d): Shorts feed 2,412 of 2,694 (89.5%), search 105 (3.9%, was 3.5%), related 111, other pages 49. E4 needs > 10%.
- **Instagram (30 d):** reach is flat at ~1.3K per good reel; winners have skip <= 25% (Capybara 19.6%, Itter 21.4%, Bill 21.7%, Farnborough
  24.1%). 3D reels: Dogs 28.2%, Winnipeg 33.1%, NORAD 35.4%: every 3D opener so far is worse than the 2D ones on the 3-s test.

## Competitor scan (vidIQ 26 Dec, Shorts this month, >= 300K; 0 credits left until 6 Jan)
- **Christmas: "Real Story of Santa Claus!" (Rabbiit Hole, 5.2K subs) 2.3M, 719x, 1:11** = santa-bones' title shape (27 Dec): keep it.
  "One Wrong Number Changed Christmas Forever" (NORAD, 26 s) 757K, 25x. "The Candy Made To Keep Silence In Church" 944K (candy cane, a legend).
- **Animated history: "He Walked 1,600 Miles for a Haircut" (Wobble Works, 1K subs) 5.1M, 177x, 1:00**; "They Ran Away and Left the Army
  Their Honey" 603K, 13x, 1:16 (mad honey, 2nd proof); "The Queen Who Read Her Own Arrest Warrant" (Catherine Parr) 1.2M, 17x, 0:45;
  "The Soldier Who Aimed Guns At His OWN ARMY" 3M; "He Built a 5-Foot-Wide House Just to Block Their Windows" 466K (spite house).
- Pattern: tiny channels (1-10K subs) hit 0.5-5M with **He/They + one absurd act + its consequence**, 45-76 s. Same shape as Farnborough.

## Topic queue
- 26 Dec - 2 Jan: MONTH-PLAN's Christmas table, in its order (reindeer-submarine today, santa-bones, jingle-bells-space, santa-robbery,
  christmas-drop, papago-escape, eggnog-riot, boston-tree). 3 Jan: Red Ghost camel v2 (scheduled), then Stubbs, donkey, Chips.
- After that (fact-check against two sources first):
  1. **Mad honey vs Pompey's army** ("They ran away and left the army their honey." 603K + 382K, two proofs).
  2. **Catherine Parr reads her own arrest warrant** ("The queen found her own arrest warrant on the floor." 1.2M).
  3. **Sergeant Stubby 3D remake** ("This stray dog caught a German spy by the seat of his pants." 7.7M).
  4. **The Skinny House / spite house** ("He built a ten-foot-wide house just to block his brother's view." 466K).
  5. **Reckless 3D**, quote first ("'Sell her for glue,' the Marines were told." 1.7M).
  Then Unsinkable Sam (hedge mid-story), Bamse. Blocked (no rigged chimp): Santino, Ham.

## Experiment in progress
- **E4 = the Christmas/SEO block, 25 Dec - 2 Jan (Karthik's order, measured not tested).** Success test after the 9 Christmas Shorts:
  median views > 1,500 OR YouTube search share of 7-day views > 10% (now 3.9%). If both fail, no more topic-by-calendar blocks.
  So far: NORAD IG 1,655 @12 h (good), YouTube pending.
- **Hook rule (lever 1), per Short:** audience_watch_ratio at 15% >= 0.95 (Farnborough 1.10, dogs 0.88) and IG 3-s skip <= 25%.
  **TRIGGERED 26 Dec: Winnipeg 33.1% and NORAD 35.4% skip, two in a row over 25%.** Consequence (now in force): the opening of every
  unrendered build is cut/rewritten before render (section C orders for jingle-bells-space and santa-robbery). Judge the fix on
  jingle-bells-space + santa-robbery: IG skip <= 28% and YouTube ratio at 15% >= 0.95 on both = the 3-30 s block works.
- **E2 (animal-led) PAUSED at 2 of 10** (dogs 1,419 / 51%; Winnipeg B 1,326 @11 h). Resumes 3 Jan with camel, Stubbs, donkey, Chips;
  WIN after 10 = median views > 1,500 OR median engaged > 62%; early stop after 4 = median < 900 AND engaged < 50%.
- E3 (3D style, Karthik's order): flag if 3D is >40% below 2D after 4 each; never revert. YouTube 3D 1,419 / 1,326 vs 2D median 1,106:
  not below. IG 3D skip is worse (28-35% vs 20-25%): fix through the opening, not the style.
- Next after E4: one unbroken shot for the first 6 s; "He/They + absurd act" titles (competitor pattern); 45-60 s length.

## Rules for the review
- Change ONE lever at a time; keep a change for at least 4 Shorts unless it is clearly worse (>40% below baseline).
- Data: Windsor `youtube` (views, engaged views, avg % viewed, curve; ~48 h lag; traffic_source works without channel_id),
  Buffer list_posts includeMetrics = same-day views. Windsor `instagram`: media_views, media_reel_skip_rate, media_reel_avg_watch_time (ms).
- If one Short beats the median by 2x, make the next Short in that slot a close sibling (topic type, hook shape, length).
- Levers in order: (1) hook wording + first frame, (2) topic mix, (3) length, (4) post times, (5) voice, (6) title.
- Never: fake history, 2D, a "send this to" CTA, > 2 YouTube posts/day, > 2 reels/day (one a day this month), the marble channel.

## Results log (newest first; YouTube = Windsor unless B = Buffer views; IG = views / 3-s skip / avg watch s)
| Posted | Short | Views | Eng % | Avg % | IG | Notes |
|---|---|---|---|---|---|---|
| 12-26 14:08 (scheduled) | Reindeer on a submarine (3D v2) | | | | | E4 #2 Second look 26 Dec 09:50 passed. Opens "She was a gift. In 1941, a British captain told..." (backstory at 3-10 s) |
| 12-25 14:04 | NORAD tracks Santa (3D v2, 74.6 s) | B 240 @15 h, 21 likes | 8.8 | (lag) | 1,658 / 35% / 37 (reach 1,177; 72 likes, 3 shares, 5 saves) | E4 #1. Year opener + hedge kept. IG flat after 12 h |
| 12-24 14:00 | Winnipeg, the real Winnie the Pooh (3D) | B 1,326 @11 h | (lag) | (lag) | 168 / 33% / 25 | E2 #2. 58.8 s. IG never took off |
| 12-23 | (nothing posted) | | | | | no 3D build passed the gate |
| 12-22 23:31 | Soviet anti-tank dogs v6 (3D) | 1,419 | 51 | 72 | 1,816 / 28% / 23 | E2 #1. 47 s. Leak 0-9 s (description line 2) |
| 12-21 23:25 | Axeman of Stamford Bridge | 1,102 | 59 | 65 | 1,836 / 25% / 34 | Farnborough sibling, 71.5 s. Leaks 15-30%, 91% |
| 12-20 | long-form "6 Animals That Secretly Changed History" | 111 | 77 | 15 | - | 5:32. Not repeated |
| 12-17 | HMS Farnborough, let a torpedo hit his own ship | **2,910** | 55 | 91 | 1,858 / 24% / 52 | E1 #6, 73 s. 2.64x median |
| 12-16 | Captain of Koepenick | 1,190 | 58 | 79 | 146 / 22% / 28 | E1 #5. Bio line -19% |
| 12-15 | Roy Sullivan, 7 lightning strikes | 1,234 | 53 | 66 | 132 / 25% / 20 | E1 #4. Bio line -14% |
| 12-14 | 300 Champions / Christmas Truce | 1,632 / 691 | 56 / 49 | 65 / 57 | 353 / 1,456 | E1 #3 / #2 |
| 12-09 | Capybara declared a fish | 1,226 | 59 | 78 | 1,640 / 20% | E1 #1, 63 s |
| 12-01 to 12-08 | Itter 1,141 / Pigeon 106; Garbo 1,108 / Cat Drop 251; Gustav 1,238 / Tsavo 1,326; Ghost Army 1,185 / Pickles 512; Alkemade 1,094 / Rabbits 487; Starling 1,285 / Hanno 1,088; Byron 1,055 / Caligula 897 | | 37-61 | | | |
| 11-24 to 11-30 | Smoky 1,321 (59%), Simon 1,332 (37%), Bat bomb 1,082 (62%), Baboon 1,052 (55%), Pig 943 (61%), Cher Ami 293, Reckless 283 | | | | | |
| earlier | Kentucky meat shower 2,681 (80%), Lal Bihari 2,638 (67%), Lawn chair 1,883 (62%) | | | | | all-time best three |

## Decisions log
- 2026-12-26 (night review): **No new lever; the hook rule's consequence fired and is now applied to builds.** IG 3-s skip 33.1% (Winnipeg)
  and 35.4% (NORAD) = two in a row over 25%, so the openings of the unrendered builds are cut before render: jingle-bells-space loses
  5.8-22.7 s (17 s of Gemini backstory over the dogs leak zone), santa-robbery loses 10.6-14.3 s ("He used to live here..."). Farnborough's
  curve (1.10 at 15%, never < 1.0 before 25%) is now the stated target vs dogs 0.88. Median 1,106 / 51%; no 2x. Search share 3.9%
  (E4 needs 10%). Topic queue refreshed from vidIQ: mad honey (2nd proof, 603K), Catherine Parr (1.2M), spite house (466K). vidIQ now
  0 credits to 6 Jan. No trigger changes (14:00 is MONTH-PLAN's; both triggers' crons untouched).
- 2026-12-25: hook hard block moved to 3-30 s (dogs lost 42% of starters by 7 s over a description line); no year or "In <place>" in
  line 1; NORAD/reindeer pre-post cuts (not applied by the posting runs); E2 paused 2/10; E4 Christmas/SEO measured; KPI ratio@15% >= 0.95.
- 2026-12-24: 10-30 s backstory hard block; no hedge in last 20 s. 12-23: one-a-day 14:00; "proven topic only". 12-21: Stamford sibling; 3D standard.
- 2026-12-18: STORY LOOP rule. E1 closed, KEPT (median 1,199 views, 55% engaged vs 1,082 / 50%). E2 (animals) started.
- 2026-12-17: YouTube = one post a day. Ending rule: outcome goes last. 12-16: "Not a X. Not a Y." banned. 12-09: E1 (hook <= 9 words / 3 s).

## 21 Dec 2026 — 3D Sketchfab Shorts are the standard (E3)
- Karthik: "zero mistakes", "don't make lame videos to cut cost". New Shorts are full 3D (Remotion + three.js): real CC-BY/CC0 Sketchfab models, lively world (fog, snow, fire, lights), smooth moving cameras, no cost-cutting. Engine: engine/src/videos/dogs (reference build).
- Voice: ElevenLabs MCP, "Declan Sage" voice_id kqVT88a5QfII1HNAEPTJ, model eleven_v4, 1 take. Word timings via faster-whisper -> words.json drives cuts/captions.
- Lessons: tanks must drive laterally with a tracking camera (creeping toward a fixed camera reads as "enlarging"); soldiers need looping/ping-pong idle clips, frustumCulled=false; keep cameras out of geometry; per-shot fog override.
- Render CONC=1, ~1h40 for 1433 frames @1080x1920. Check contact sheet before posting.
- Credits in every description: music (Kevin MacLeod CC BY) + model creators. Sketchfab token only via env SKETCHFAB_TOKEN, never committed.
- Posted: Soviet anti-tank dogs -> YouTube 22 Dec 23:30 IST, Instagram 22 Dec 11:00 IST.

- 22 Dec (Chips build, no SKETCHFAB_TOKEN in this run): Quaternius packs download via the Google Drive connector (anonymous Drive download hits "quota exceeded"; mcp__Google_Drive__download_file_content works). Poly Haven API needs a User-Agent header. KingKush99's dog2.glb has ONE 57.8 s clip; named windows in engine/src/videos/chips/world.ts (run 52.3-52.9, rear-up 54.3-55.0, leap 55.6-56.9, sit 10.9-13.3, lie 14.7-17.0, growl 7.0-9.8, bark 5.0-6.6). Render: 2017 frames at 1080x1920 in 3 chunks took ~1h35 total (CONC=1). Portrait horizontal FOV is narrow (half-angle = atan(tan(fov/2)*9/16)): keep subjects near the centre line. Twists on bones accumulate unless bones are reset to rest every frame (pose() does it now).

### 3D model sources (not only Sketchfab) — Karthik 21 Dec 2026
Use ANY free source, including individual creators who give models away. Order: look at several sources and pick the best-looking, rigged/animated model, not the first hit.
- Reachable from the shell (checked 21 Dec): quaternius.com (CC0 packs), polyhaven.com (CC0 models + HDRIs + textures), opengameart.org (per-item licence), github.com (free model repos, glTF sample models).
- Blocked from the shell (403, use WebSearch/WebFetch to find, ask nothing, fall back to others): poly.pizza, kenney.nl, 3d.si.edu (Smithsonian, CC0), Sketchfab only via API token.
- Also search: itch.io free asset packs, Mixamo (free rigs/animations), NASA 3D resources, Blendswap, Free3D, creators' own GitHub/portfolio pages.
- Licence rule: only CC0, CC-BY, or an explicit "free for commercial use" grant. NEVER NonCommercial/NoDerivatives or "personal use only". Record the licence URL, creator and source in the video description credits and in credits.md next to the build.
- Convert to .glb (Blender/gltf-transform if needed), check scale/orientation/animations in a still before building shots.

- 22 Dec (Stubbs build, 19:00 run): DreamNoms' Somali cat (public/sf/cat.glb, CC BY) forward = -z; clips Idle, WalkClean, SitDown (end at 1.49 s = upright sit), SittingIdle (= lying loaf, use for sleep/vet), StandUp. Eyes can't close: fur-coloured lid caps over the eye meshes (Object_7-9 / 11-13) in stubbs/world.ts. **Engine bug found: pose() applied a freshly started clip only on its SECOND mixer update, so the first frame after every clip switch (most cuts + the first frame of each render chunk) showed the previous pose. Fixed in stubbs/world.ts (reset + update twice). chips/world.ts has the same bug: the Chips Short may have 1-frame pose pops at cuts.** Only 2 CPU cores / 7 GB: never render chunks in parallel (3 parallel renders got OOM-killed); sequential 3 chunks of ~650 frames take ~30 min each. A CRF render of 65 s is ~190 MB: re-encode at -b:v 7M (58 MB) before publishing (GitHub limit 100 MB). Free CC0 cat recordings: opengameart cat-purr-meow (Kerzoven), meow (IgnasD).
