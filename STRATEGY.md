# Nuke In Action: live growth strategy

> **ONE VIDEO A DAY, 22 Dec 2026 to 21 Jan 2027 (Karthik, 22 Dec): read MONTH-PLAN.md first; it beats everything below (posting at 14:00 IST on both platforms, the builds, the quality gate, Blender, sound rules). The review keeps this line and does not edit MONTH-PLAN.md. The 13:17 run is off: do not switch it back on.**

> **OVERRIDE (21 Dec 2026, Karthik): every new Short is made in 3D (now Blender where possible, see MONTH-PLAN.md) — NOT the flat 2D cartoon house style. Zero mistakes; never cut quality or cost. If you cannot reach that quality in this run, do not post a lesser video: post nothing and say so.**

The daily review rewrites this file. Every Short run reads it FIRST (after MONTH-PLAN.md). Where it differs from RUNBOOK.md or
the run's own prompt, this file wins (MONTH-PLAN.md beats both).

> **NO 2D, EVER (Karthik, 23 Dec 2026).** The old 2D Shorts (Bill, Nils Olav, Tama, MacGregor, Barb, Chips/Stubbs 2D drafts) are never scheduled, proposed or drafted. Keep this line in every review.

## Current levers (what the next Shorts must do)
### A. Shipping (details in MONTH-PLAN.md)
- One video a day at 14:00 IST on YouTube AND Instagram. YouTube goes through Windsor upload_video (Buffer refuses YouTube on the free
  plan since 31 Dec; 1 Windsor upload a day for the whole team, shared with ball_simulator, reset 13:30 IST). Never > 2 YouTube posts/day.
- Plan as of 1 Jan: YouTube 1 Jan papago-escape, 2 Jan eggnog-riot, 3 Jan red-ghost-camel (its Buffer YouTube post at 09:00 UTC will
  likely fail on the free plan: the 3 Jan run must upload through Windsor instead). christmas-drop and boston-tree have NO YouTube date:
  after 2 Jan they are off-season; do NOT spend YouTube slots on them before animal builds (see B). Instagram may use them.
- Only a finished 3D build that passed the gate and a second look. None ready = post nothing. Commit full source of every build.
- **Distribution check (new, 1 Jan):** santa-robbery got 11 YouTube views in 2.5 days (every other Short of the month >= 250). After each
  YouTube upload, the next run checks Windsor views at ~24 h; under 50 = open YouTube Studio for that video (age restriction, claim,
  "not suitable for most advertisers", Shorts eligibility) and report it. Until cleared: no on-screen gunfire at people, no bodies, no
  "dead/killed" in line 1-5, no reward-for-a-dead-man lines (santa-robbery had all four).

### B. Topic: ANIMAL-LED from 3 Jan (E2 resumes; strongest signal in the data)
- 3D animal Shorts on YouTube: Dogs 1,437, Winnipeg 2,178, Reindeer 2,242 (median 2,178). 3D non-animal: NORAD 1,047, Santa bones 876,
  Jingle Bells 1,023 (median 1,023). Animal-led = **2.1x** non-animal on the same 3D look.
- **2x rule fired (Reindeer 2.02x median):** the next unbuilt Short is a close sibling: one animal living WITH a military unit, an absurd
  care problem that escalates (food, space, rank), war as the backdrop, 65-75 s, title "The <animal> That <did X> in <war>".
  Order after the camel (3 Jan): **Simpson's donkey** (Gallipoli) or **Chips** (army dog) first, then Stubbs; build next from the topic queue
  (Wojtek 3D, Sergeant Stubby 3D, Unsinkable Sam, Bamse) before any non-animal topic.
- Proven topics only (1.1c). The main character DOES something with consequences in the title, HEADER and frame 0.
- SEO (MONTH-PLAN): main search phrase first in title and first description sentence. Deadpan jokes about the human system.

### C. Script shape = the Farnborough template (2,919 views, 2.63x median, 91% avg viewed)
- **Line 1 = a deliberate, insane CHOICE or a quote with stakes, <= 9 words, <= 3 s, NO YEAR, NO "In <place>".** Frame 0 = that action
  already moving, subject big and close; first caption word from frame 0; first spoken word within 0.3 s.
- **Line 2 (3-8 s) = the first consequence, VISIBLE on screen. No person's name, no year, no backstory in line 2 (new, 1 Jan).**
  Proof: Jingle Bells' relative retention bottoms at 0.565 at 5-7 s exactly over "Wally Schirra and Tom Stafford were about to fall
  back to Earth." Reindeer bottoms at 0.608 at 8 s over "She was a gift. In 1941, a British captain told...". Winnipeg 0.58 at 7.5 s
  over "Twenty dollars, from a trapper...". Same leak in all three 3D curves. Names go in line 4+ inside a line that moves the story.
- **HARD BLOCK 3-30 s:** no line from 3 s to 30 s may be a place/date/name/backstory/equipment description. Lines 2-4 (3-13 s) = three new
  VISIBLE events; line 5 (~13-15 s) = the first head fake.
- **Middle = a ticking stake**, then the payoff. **End = outcome, then ONE line that reopens the story.** Never settle the result before the last 20 s.
  Endings work: Jingle 0.83 of starters still there at 100%, Reindeer 0.73, Winnipeg 0.71.
- **No hedge or "nobody knows / historians argue / the story goes" line in the first 30 s or the last 20 s.** Hedges go in the description.
  (red-ghost-camel's IG caption opens "Or so the story goes": keep that out of the voice's first 30 s.)
- Pre-render check (mandatory): print lines 1-8 with times from words.json; rewrite any line with "was a", "this was", "it was the",
  "her/his name was", "named", "came from", "in <place>", "Not a", "had a problem", "wanted", "it started", "back in", a bare year,
  a first+last name in line 2, or a description. Paste it in the commit message.
- Length 60-80 s. STORY LOOP labels (S/Q/H/R) per sentence in story.ts.

### D. Title shape (copy, do not invent)
- Concrete "who did what impossible thing", copied in shape from the most-viewed Short on the topic. Best titles this month:
  "The Captain Who LET a Torpedo Hit His Own Ship", "The Reindeer That Lived on a Submarine in WW2", "The True Story of the Real Winnie
  the Pooh". HEADER (<= 8 words) + word-by-word captions. Real music, restrained sound (MONTH-PLAN). No CTA.

## What the data says (1 Jan 2027, 02:00 IST; Windsor YouTube to ~30 Dec, IG to 31 Dec night)
- **Retention is no longer the bottleneck; topic is.** Jingle Bells (28 Dec): ratio at 15% = **1.18** (best of the month, Farnborough 1.10),
  101% avg viewed, 56.7% engaged, yet only 1,023 views. Reindeer (26 Dec): 0.96 at 15%, 54.6% engaged, 84% viewed -> 2,242 views.
  Same hook quality, 2.2x the views: the animal topic is what the feed pushes.
- **Santa-robbery (29 Dec): 11 YouTube views / 4 engaged** = not distributed at all (see A, distribution check). IG 171 / 27.5% skip.
- 30-day median (25 Shorts, 2 Dec-28 Dec): **1,110 views**; 2x = 2,220. Engaged % 44-57% for every Short: it does not separate winners.
- Top 3: Farnborough 2,919 (55.0%), Reindeer 2,242 (54.6%), Winnipeg 2,178 (49.5%): one character, one deliberate absurd act in line 1,
  59-73 s, "The X That/Who did Y" title, 2 of 3 are animals with soldiers/sailors. Bottom 3 (excl. robbery): Pigeon 108, Cat Drop 253,
  Rabbits 489: premise/explainer openings, "How/Why" titles, 2D.
- Traffic (Nuke only, last 7 d): Shorts feed 5,084 of 5,480 (92.8%), search 174 (**3.2%**), other pages 113, channel 105. The Christmas
  SEO block did not move search (was 3.0-3.9%).
- **Instagram (30 d):** bimodal, ~150-200 or ~1.3-2.1K, and skip rate does not decide which (Koepenick 146 @ 22% skip, robbery 171 @ 27.5%,
  papago 207 @ 22.4% vs jingle 1,434 @ 25.4%). Best IG: Reindeer 2,064 / 25.1% / 42 s, Tsavo 1,802, Bill 1,866, Farnborough 1,858.
  IG Christmas: NORAD 1,663, Reindeer 2,064, Bones 1,731 (8 saves, most of the month), Jingle 1,434, Robbery 171, Papago 207.
- Cross-channel note: ball_simulator's "JINGLE BELLS Marble Music" got 522K views (5,313 shares) in the same week our Christmas Shorts
  got ~1K. A famous song as the hook carried it; our audience is not the bottleneck, the feed's first test pool is.

## Competitor scan (vidIQ has 0 credits until 6 Jan: no new scan tonight; last scan 27 Dec)
- **"Why Did Enemies Stop Shooting on Christmas Eve?" (6.9K subs) 6.4M, 176x** = the Christmas Truce we did for 693 views. Title/hook, not topic.
- **"He Sold China's First Emperor a Cure for Death" 2M, 340x**; "He Walked 1,600 Miles for a Haircut" 5.2M; "They Ran Away and Left the
  Army Their Honey" 663K; "The Queen Who Read Her Own Arrest Warrant" 1.2M; "This stray dog caught a German spy..." (Stubby) 7.7M.
- Pattern: tiny channels (1-10K subs) hit 0.5-6M with **He/They/This <animal> + one absurd act + its consequence**, 45-97 s.

## Trend calendar (Karthik, 27 Dec: "be aware of trend and what people are searching most now"). This beats the topic queue below
  Rule: a TRUE story, not news. It must share its subject with something Americans are searching that week. Post on the day or the day
  before, never two weeks later. Trend first, then proof of demand, then two sources. One-off posts, never a multi-day block (E4 lost).
  | Post | True story | Why that week | Facts so far |
  |---|---|---|---|
  | 5 Jan | **The hippo who lived through the Siege of Leningrad** (keeper Yevdokia Dashina hauled river water for her on a sled) | Film "Bella: The Last Hippo" due on US digital 5 Jan (re-check the date on 2 Jan) | two-ton hippo "Beauty"; about 400 l of water a day (russianlife.com, gw2ru.com); she survived (historytoday.com). Hedge: 40 kg food, death year. No propaganda, no graphic hunger. ANIMAL: fits B |
  | 7-8 Jan | **The Soviet officer who said no** (Vasili Arkhipov, submarine B-59, 27 Oct 1962) | Cuba leads US news | NOT checked yet; accounts differ on how close it came: hedge. Nothing on today's politics |
  | 14-15 Jan | **He tried to jump a mile-wide river in a rocket Lincoln** (Kenny Powers for Ken Carter, 5 Oct 1979) | Film "The Stunt Driver" listed for the US on 15 Jan | flew 506 ft of about a mile, broke 8 vertebrae and 3 ribs, survived (imdb, jalopnik, hagerty) |
  Check each release date again 3 days before. If a date moves, move the video. Voice until about 23 Jan: the free Qwen narrator (MONTH-PLAN.md, Voice).

## Topic queue (after the E2 animals already built: camel, donkey, Chips, Stubbs; fact-check against two sources first)
  1. **Sergeant Stubby 3D remake** ("This stray dog caught a German spy by the seat of his pants." 7.7M). Closest Reindeer sibling.
  2. **Wojtek, the bear who carried shells** (3D remake of the dead 7 Nov 2D post; the Winnipeg/Reindeer sibling).
  3. **Mad honey vs Pompey's army** ("They ran away and left the army their honey." 663K + 382K, two proofs; bees as the "animal").
  4. **Xu Fu and the elixir of life** ("He sold China's first emperor a cure for death." 2M, 340x; hedge the Japan legend mid-story).
  5. **Catherine Parr reads her own arrest warrant** ("The queen found her own arrest warrant on the floor." 1.2M).
  Then Unsinkable Sam, Bamse, Reckless 3D (quote first), the spite house. Blocked (no rigged chimp): Santino, Ham.

## Experiment in progress
- **E2 (animal-led) RESUMED, 3 of 10 counted** (Dogs 1,437; Winnipeg 2,178; Reindeer 2,242 = median 2,178, engaged 49.5-54.6%).
  Next: camel (3 Jan), donkey/Chips, Stubbs, then queue 1-2, hippo (5 Jan trend). WIN after 10 = median views > 1,500 OR median
  engaged > 62%. Early stop after 6 = median < 900 AND engaged < 50%. Tracking to WIN.
- **Hook rule (lever 1) stays in force, judged WIN on 28-29 Dec:** Jingle ratio@15% 1.18 + IG skip 25.4%; robbery IG skip 27.5%
  (YouTube curve empty: not distributed). Next step on lever 1 = the line-2 rule in C (no name/year in 3-8 s). Judge it on the next 4
  animal Shorts: relative_retention_performance minimum in the first 15% >= 0.65 (now 0.565-0.61) = keep.
- E3 (3D style, Karthik's order): never revert. YouTube 3D median 1,242 (6 Shorts excl. robbery) vs 2D median 1,110: not below.
- Next after E2: one unbroken shot for the first 6 s; question titles for holiday topics (Christmas 2027).

## Rules for the review
- **Trend check every night (Karthik, 27 Dec):** search the web for the top US Google searches today, films, series and games out in the next 3 weeks, anniversaries in the next 3 weeks and the weather or news event everybody is on. Keep only what a true, animatable story fits; no victims of recent crimes, no party politics. Keep the Trend calendar above at 3 to 5 dated rows, drop rows whose moment is gone, and say in the report which one is next.
- Change ONE lever at a time; keep a change for at least 4 Shorts unless it is clearly worse (>40% below baseline).
- Data: Windsor `youtube` with accounts ["171547"] (= Nuke In Action; without it traffic_source mixes in ball_simulator), views,
  engaged views, avg % viewed, curve (~24-48 h lag). Buffer list_posts includeMetrics = same-day views. Windsor `instagram`: timestamp,
  media_views, media_reel_skip_rate, media_reel_avg_watch_time (ms).
- If one Short beats the median by 2x, make the next Short in that slot a close sibling (topic type, hook shape, length).
- Levers in order: (1) hook wording + first frame, (2) topic mix, (3) length, (4) post times, (5) voice, (6) title.
- Never: fake history, 2D, a "send this to" CTA, > 2 YouTube posts/day, > 2 reels/day (one a day this month), the marble channel.

## Results log (newest first; YouTube = Windsor; IG = views / 3-s skip / avg watch s)
| Posted | Short | Views | Eng % | Avg % | IG | Notes |
|---|---|---|---|---|---|---|
| 01-01 (IG 13:59) | Eggnog riot (3D v2, 81 s) | YT 2 Jan | | | | IG only today; v1 failed the second look (bare-foot close-up), fixed shot |
| 12-31 (IG 16:47) | Papago escape (3D) | YT 1 Jan 14:00 | | | 207 / 22% / 33 | IG only so far. E4 #6 |
| 12-30 | (nothing posted) | | | | | christmas-drop built 31 Dec, no slot |
| 12-29 14:22 | Santa Claus bank robbery (3D v2) | **11** | 36 | 55 | 171 / 28% / 31 | E4 #5. NOT DISTRIBUTED on YouTube: check Studio |
| 12-28 14:16 | Jingle Bells in space (3D v2, ~68 s) | 1,023 | 56.7 | 101 | 1,434 / 25% / 20 | E4 #4. Ratio@15% 1.18 (best); rel. low 0.565 @5-7 s (names line) |
| 12-27 14:12 | Santa's bones stolen (3D v2, 79 s) | 876 | 51.0 | 78 | 1,731 / 24% / 34 | E4 #3. 8 IG saves (most) |
| 12-26 14:08 | Reindeer on a submarine (3D v2, 72 s) | **2,242** | 54.6 | 84 | 2,064 / 25% / 42 | E4 #2 / E2 #3. **2.02x median**. 0.96 @15%; rel. low 0.608 @8 s ("In 1941") |
| 12-25 14:04 | NORAD tracks Santa (3D v2, 74.6 s) | 1,047 | 51.5 | 88 | 1,663 / 36% / 37 | E4 #1. Year opener |
| 12-24 14:00 | Winnipeg, the real Winnie the Pooh (3D, 58.8 s) | 2,178 | 49.5 | 88 | 169 / 34% / 24 | E2 #2. 1.96x. Ratio@15% 1.03; leak 0-8 s (line 2) |
| 12-22 23:31 | Soviet anti-tank dogs v6 (3D, 47 s) | 1,437 | 50.4 | 72 | 1,816 / 28% / 23 | E2 #1. Leak 0-9 s (description line 2) |
| 12-21 23:25 | Axeman of Stamford Bridge | 1,107 | 58.6 | 65 | 1,837 / 25% / 34 | Farnborough sibling, 71.5 s |
| 12-17 | HMS Farnborough, let a torpedo hit his own ship | **2,919** | 55.0 | 91 | 1,858 / 24% / 52 | 2.63x median. Best of the month |
| 12-14 to 12-16 | Koepenick 1,194 (58%); Roy Sullivan 1,237 (53%); 300 Champions 1,634 (56%); Christmas Truce 693 (49%) | | | | | E1 |
| 12-01 to 12-09 | Capybara 1,228; Itter 1,146 / Pigeon 108; Garbo 1,110 / Cat Drop 253; Gustav 1,240 / Tsavo 1,328; Ghost Army 1,187 / Pickles 514; Alkemade 1,097 / Rabbits 489; Starling 904 / Hanno 1,090 | | 44-59 | | | |
| earlier | Kentucky meat shower 2,681 (80%), Lal Bihari 2,638 (67%), Lawn chair 1,883 (62%) | | | | | all-time best three |

## Decisions log
- 2027-01-01 (night review): **E4 (Christmas/SEO block) = LOSS, closed.** YouTube median of the 5 counted = 1,023 (NORAD 1,047, Reindeer
  2,242, Bones 876, Jingle 1,023, Robbery 11) vs the 1,500 target, and it cannot pass with 2 posts left; search share 3.2% vs > 10%.
  No more multi-day calendar blocks; christmas-drop/boston-tree get no YouTube slot. **E2 (animal-led) resumes from 3 Jan** (3D animal
  median 2,178 vs 3D non-animal 1,023). **2x rule fired on Reindeer (2.02x):** next unbuilt Short = animal-with-soldiers sibling (donkey/
  Chips, then Stubby/Wojtek 3D). Hook rule kept (Jingle 1.18 @15%, IG 25-28% skip). Lever-1 refinement: no name/year in line 2 (3-8 s),
  from three curves bottoming at 5-8 s. New distribution check after santa-robbery's 11 views. vidIQ out of credits: no scan. No trigger changes.
- 2026-12-27: no new lever; pre-render cuts applied to christmas-drop, papago, eggnog, boston-tree. Xu Fu added to the queue.
- 2026-12-26: hook rule consequence fired (IG skip 33.1% / 35.4%): pre-render cuts for jingle-bells-space and santa-robbery.
- 2026-12-25: hook hard block moved to 3-30 s; no year or "In <place>" in line 1; E2 paused 2/10; E4 Christmas/SEO measured; KPI ratio@15% >= 0.95.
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
