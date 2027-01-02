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
- YouTube order (2 Jan review): **2 Jan eggnog-riot v2** (Windsor) -> **3 Jan red-ghost-camel v2** (Windsor; FIRST delete the Buffer
  YouTube post 6b2cd8eff3f624c49fcba128 due 09:00 UTC, or it fails or double-posts; IG post 6b2cd8f0b187c1e57cab5ee5 08:30 UTC stays) ->
  **4 Jan stubbs-3d** (videos/stubbs-3d.mp4, only if its second look passes) -> **5 Jan hippo (trend, see calendar)** -> donkey, Chips 3D.
  Christmas is over: christmas-drop / boston-tree never get a YouTube slot.
- **Start the hippo build NOW (before the donkey voice):** "Bella: The Last Hippo" is confirmed on US digital/VOD Tue 5 Jan (movieinsider).
  Posting 5-6 Jan = on the moment; after 8 Jan = drop it. If it cannot pass the gate by 6 Jan, post the next animal and say so.
- Only a finished 3D build that passed the gate and a second look. None ready = post nothing. Commit full source of every build.
- **Distribution check:** santa-robbery ended at **16 YouTube views** (every other Short of the month >= 250). After each YouTube upload the
  next run checks Windsor views at ~24-48 h (Windsor cache lags ~2 days; use Buffer includeMetrics for same-day); under 50 = open YouTube
  Studio for that video (age restriction, claim, ads-suitability, Shorts eligibility) and report it. First to check: papago wu5a3z4WBeE.
  Until cleared: no on-screen gunfire at people, no bodies, no "dead/killed" in lines 1-5, no reward-for-a-dead-man lines.

### B. Topic: ANIMAL-LED from 3 Jan (E2 resumes; strongest signal in the data)
- 3D animal Shorts on YouTube: Dogs 1,437, Winnipeg 2,181, Reindeer 2,242 (median 2,181). 3D non-animal: NORAD 1,047, Santa bones 877,
  Jingle Bells 1,031 (median 1,031). Animal-led = **2.1x** non-animal on the same 3D look.
- **2x rule (Reindeer 1.99x the new 1,128 median) stays in force:** the next unbuilt Short = a close sibling: one animal living WITH a
  military unit or a town, an absurd care problem that escalates (food, space, rank), 65-75 s, title "The <animal> That <did X> in <war>".
  Build queue after the hippo: donkey (script fixes below), Chips 3D, then Sergeant Stubby 3D, Wojtek 3D, Unsinkable Sam, Bamse.
- **simpson-donkey script fixes BEFORE the voice take** (it breaks C): cut "The track ran down a valley the soldiers called Shrapnel
  Gully." (place line at ~7-10 s); line 3 must be a visible event (a sniper round kicks dust beside the donkey, it keeps walking).
  Move "they say" and "Historians doubt it" out of the voice (hedge in the first 30 s / last 20 s) into the description. "Shot dead"
  stays after 30 s only.
- Proven topics only (1.1c). The main character DOES something with consequences in the title, HEADER and frame 0.
- SEO (MONTH-PLAN): main search phrase first in title and first description sentence. Deadpan jokes about the human system.

### C. Script shape = the Farnborough template (2,919 views, 2.59x median, 91% avg viewed)
- **Line 1 = a deliberate, insane CHOICE or a quote with stakes, <= 9 words, <= 3 s, NO YEAR, NO "In <place>".** Frame 0 = that action
  already moving, subject big and close; first caption word from frame 0; first spoken word within 0.3 s.
- **Line 2 (3-8 s) = the first consequence, VISIBLE on screen. No name, no year, no place, no backstory in 3-10 s.** Proof, now FOUR
  curves: Santa bones bottoms at **0.54 at 6-8 s** over "Three ships slipped into a harbor in what is now Turkey"; Jingle Bells 0.565 at
  5-7 s over the astronauts' names; Reindeer 0.608 at 8 s over "In 1941..."; Winnipeg 0.58 at 7.5 s over "Twenty dollars, from a trapper".
  Model to copy: **stubbs-3d** lines 2-5 (margarita glass 3 s, fryer 6 s, garbage truck 11 s, BB gun 13.5 s: four visible events, no names).
- **HARD BLOCK 3-30 s:** no place/date/name/backstory/equipment description. Lines 2-4 (3-13 s) = three new VISIBLE events; line 5 = head fake.
- **Middle = a ticking stake**, then the payoff. **End = outcome, then ONE line that reopens the story.** Never settle the result before the last 20 s.
  Endings work: Bones 0.95 relative at 100%, Reindeer 0.95, Jingle 0.83 of starters at 100%.
- **No hedge or "nobody knows / historians argue / the story goes" in the first 30 s or the last 20 s.** Hedges go in the description.
  Known breach on air: red-ghost-camel v2 says "Or so the story goes" at 6.2 s and "In 1883" at 8.3 s. It passed the gate, so it
  posts as is (no rebuild); the 3 Jan curve is the test of this rule: expect its low point at 6-10 s.
- Pre-render check (mandatory): print lines 1-8 with times from words.json; rewrite any line with "was a", "this was", "it was the",
  "her/his name was", "named", "came from", "in <place>", "Not a", "had a problem", "wanted", "it started", "back in", "they say",
  "the story goes", a bare year, a first+last name before 10 s, or a description. Paste it in the commit message.
- Length 60-80 s. STORY LOOP labels (S/Q/H/R) per sentence in story.ts.

### D. Title shape (copy, do not invent)
- Concrete "who did what impossible thing", copied in shape from the most-viewed Short on the topic. Best titles this month:
  "The Captain Who LET a Torpedo Hit His Own Ship", "The Reindeer That Lived on a Submarine in WW2", "The True Story of the Real Winnie
  the Pooh". Hippo: "The Hippo That Survived the Siege of Leningrad". HEADER (<= 8 words) + word-by-word captions. Real music. No CTA.

## What the data says (2 Jan 2027, 01:50 IST; Windsor YouTube cache to 30 Dec, IG + Buffer to 1 Jan night)
- **No new YouTube Short is measurable tonight:** papago (YouTube 1 Jan 14:00, wu5a3z4WBeE) has no Windsor rows yet; the Windsor plan
  cannot force a refresh. Numbers below are final-ish for 2-29 Dec.
- 30-day median (24 Shorts 3-29 Dec, compilation excluded): **1,128 views**; 2x = 2,256. Engaged % sits at 44-58% for every Short
  (robbery 25%): it does not separate winners. Avg % viewed does not either (Jingle 102% -> 1,031 views).
- **Topic, not retention, is the bottleneck.** Top 3: Farnborough 2,919 (55.0% eng, 91% viewed), Reindeer 2,242 (54.6%, 84%), Winnipeg
  2,181 (49.5%, 88%): one character, one deliberate absurd act in line 1, 59-73 s, "The X That/Who" title, 2 of 3 animals living with
  soldiers/sailors, IST 14:00. Bottom 3: Robbery 16 (not distributed), Pigeon 108, Cat Drop 253: premise/explainer openings, "How/Why"
  or weapon-first titles, 2D, 19:00 slot.
- Santa bones curve (79 s): ratio@15% 0.85, relative low 0.54 at 6-8 s (place line), then climbs to 0.95 by the end: the story holds,
  the 3-10 s window leaks. Reindeer: 0.61 low at 8-12 s, 0.95 at the end.
- Traffic (Nuke only, last 7 d): Shorts feed 4,670 of 4,964 (94.1%), search 175 (**3.5%**), other pages 107, channel 10.
- **Instagram (30 d):** bimodal, ~130-350 or ~1.3-2.1K, and skip rate does not decide which. New: **eggnog-riot 1,999 views in 11 h**
  (24.0% skip, 37.7 s avg, 6 saves; 2nd-best IG of the month, non-animal), papago 327 (25% / 33 s). Best IG: Reindeer 2,065, Eggnog 1,999,
  Bill 1,866, Farnborough 1,858. IG reach is not a predictor of YouTube (Winnipeg IG 169 vs YouTube 2,181).

## Competitor scan (vidIQ 0 credits until 6 Jan 13:56 UTC: no new scan tonight; last scan 27 Dec)
- **"Why Did Enemies Stop Shooting on Christmas Eve?" (6.9K subs) 6.4M, 176x** = the Christmas Truce we did for 694 views. Title/hook, not topic.
- **"He Sold China's First Emperor a Cure for Death" 2M, 340x**; "He Walked 1,600 Miles for a Haircut" 5.2M; "They Ran Away and Left the
  Army Their Honey" 663K; "The Queen Who Read Her Own Arrest Warrant" 1.2M; "This stray dog caught a German spy..." (Stubby) 7.7M.
- Pattern: tiny channels (1-10K subs) hit 0.5-6M with **He/They/This <animal> + one absurd act + its consequence**, 45-97 s.
- Next review with credits (6/7 Jan): re-run outliers "animated history", "ww2 story", "weird history animals" (short, thisMonth, 300K+).

## Trend calendar (Karthik, 27 Dec: "be aware of trend and what people are searching most now"). This beats the topic queue below
  Rule: a TRUE story, not news. It must share its subject with something Americans are searching that week. Post on the day or the day
  before, never two weeks later. Trend first, then proof of demand, then two sources. One-off posts, never a multi-day block (E4 lost).
  | Post | True story | Why that week | Facts so far |
  |---|---|---|---|
  | 5-6 Jan | **The hippo who lived through the Siege of Leningrad** (keeper Yevdokia Dashina hauled river water for her on a sled) | "Bella: The Last Hippo" on US digital/VOD Tue 5 Jan **(confirmed 2 Jan, movieinsider)** | two-ton hippo "Beauty"; about 400 l of water a day (russianlife.com, gw2ru.com); she survived (historytoday.com). Hedge: 40 kg food, death year. No propaganda, no graphic hunger. ANIMAL: fits B |
  | 7-8 Jan | **The Soviet officer who said no** (Vasili Arkhipov, submarine B-59, 27 Oct 1962) | Cuba in US news (re-check 5 Jan; drop if gone) | NOT checked; accounts differ on how close it came: hedge in description. Nothing on today's politics |
  | 14-15 Jan | **He tried to jump a mile-wide river in a rocket Lincoln** (Kenny Powers for Ken Carter, 5 Oct 1979) | "The Stunt Driver" US 15 Jan (re-confirmed 2 Jan, movieinsider) | flew 506 ft of about a mile, broke 8 vertebrae and 3 ribs, survived (imdb, jalopnik, hagerty) |
  | 21-22 Jan | **J.P. Morgan locked the bankers in his library until they saved Wall Street** (Panic of 1907, Nov 1907) | film "The Panic" US 22 Jan (movieinsider list, re-check 19 Jan) | NOT checked yet: two sources needed (locked library doors, the all-night meeting). Human topic: only if no animal build is ready |
  Check each release date again 3 days before. If a date moves, move the video. Voice until about 23 Jan: the free Qwen narrator (MONTH-PLAN.md, Voice).

## Topic queue (after the built/queued animals: camel, Stubbs, hippo, donkey, Chips; fact-check against two sources first)
  1. **Sergeant Stubby 3D remake** ("This stray dog caught a German spy by the seat of his pants." 7.7M). Closest Reindeer sibling.
     The old 2D words.json opens "In 1917, a stray puppy wandered onto..." = the banned shape: write line 1 from the spy, not the year.
  2. **Wojtek, the bear who carried shells** (3D remake of the dead 7 Nov 2D post; the Winnipeg/Reindeer sibling).
  3. **Mad honey vs Pompey's army** ("They ran away and left the army their honey." 663K + 382K, two proofs; bees as the "animal").
  4. **Xu Fu and the elixir of life** ("He sold China's first emperor a cure for death." 2M, 340x; hedge the Japan legend mid-story).
  5. **Catherine Parr reads her own arrest warrant** ("The queen found her own arrest warrant on the floor." 1.2M).
  Then Unsinkable Sam, Bamse, Reckless 3D (quote first), the spite house. Blocked (no rigged chimp): Santino, Ham.

## Experiment in progress
- **E2 (animal-led) RESUMES 3 Jan, 3 of 10 counted** (Dogs 1,437; Winnipeg 2,181; Reindeer 2,242 = median 2,181, engaged 49.5-54.6%).
  Next: camel (3 Jan), Stubbs (4 Jan), hippo (5 Jan, also a trend test), donkey, Chips. WIN after 10 = median views > 1,500 OR median
  engaged > 62%. Early stop after 6 = median < 900 AND engaged < 50%. Tracking to WIN; nothing new to count tonight.
- **Lever-1 step (line-2 rule: no name/year/place/backstory in 3-10 s)** is in force. Judge on the next 4 YouTube Shorts with a curve:
  relative_retention_performance minimum in the first 15% >= 0.65 (the four curves so far: 0.54-0.61) = keep. Camel (breach) is the
  control; Stubbs (clean) the first real test.
- E3 (3D style, Karthik's order): never revert. YouTube 3D median 1,242 (6 Shorts excl. robbery) vs 2D median 1,110: not below.
- Next after E2: one unbroken shot for the first 6 s; question titles for holiday topics (Christmas 2027).

## Rules for the review
- **Trend check every night (Karthik, 27 Dec):** search the web for the top US Google searches today, films, series and games out in the next 3 weeks, anniversaries in the next 3 weeks and the weather or news event everybody is on. Keep only what a true, animatable story fits; no victims of recent crimes, no party politics. Keep the Trend calendar above at 3 to 5 dated rows, drop rows whose moment is gone, and say in the report which one is next.
- Change ONE lever at a time; keep a change for at least 4 Shorts unless it is clearly worse (>40% below baseline).
- Data: Windsor `youtube` with accounts ["171547"] (= Nuke In Action; without it traffic_source mixes in ball_simulator), views,
  engaged views, avg % viewed, curve (~48 h lag; force_refresh not in the plan). Buffer list_posts includeMetrics = same-day views.
  Windsor `instagram`: timestamp, media_views, media_reel_skip_rate, media_reel_avg_watch_time (ms), media_saved, media_shares.
- If one Short beats the median by 2x, make the next Short in that slot a close sibling (topic type, hook shape, length).
- Levers in order: (1) hook wording + first frame, (2) topic mix, (3) length, (4) post times, (5) voice, (6) title.
- Never: fake history, 2D, a "send this to" CTA, > 2 YouTube posts/day, > 2 reels/day (one a day this month), the marble channel.

## Results log (newest first; YouTube = Windsor; IG = views / 3-s skip / avg watch s)
| Posted | Short | Views | Eng % | Avg % | IG | Notes |
|---|---|---|---|---|---|---|
| 01-02 14:00 | Christmas Drop (3D v2, 82 s), IG only | | | | due | Christmas is over for YouTube: no YouTube slot |
| 01-02 (YT not posted) | Eggnog riot (3D v2, 81 s) | not on YouTube: Windsor limit taken by the marble channel at 08:00:18 UTC | | | 1,999 / 24% / 38 (IG 1 Jan 13:59) | 2nd-best IG of the month in 11 h. Opening 5-10 s = backstory ("man in charge had banned alcohol") |
| 01-01 14:00 | Papago escape (3D) wu5a3z4WBeE | no data yet | | | 327 / 25% / 33 (IG 31 Dec) | First Windsor upload. Distribution check on 3 Jan |
| 12-29 14:22 | Santa Claus bank robbery (3D v2) | **16** | 25 | 55 | 171 / 28% / 31 | NOT DISTRIBUTED on YouTube: Studio check still owed |
| 12-28 14:16 | Jingle Bells in space (3D v2, ~68 s) | 1,031 | 56.5 | 102 | 1,434 / 25% / 20 | Ratio@15% 1.18 (best); rel. low 0.565 @5-7 s (names line) |
| 12-27 14:12 | Santa's bones stolen (3D v2, 79 s) | 877 | 51.0 | 78 | 1,732 / 24% / 34 | Ratio@15% 0.85; rel. low 0.54 @6-8 s (harbor/Turkey line); 0.95 at end |
| 12-26 14:08 | Reindeer on a submarine (3D v2, 72 s) | **2,242** | 54.6 | 84 | 2,065 / 25% / 42 | E2 #3. **1.99x median**. rel. low 0.608 @8 s ("In 1941") |
| 12-25 14:04 | NORAD tracks Santa (3D v2, 74.6 s) | 1,047 | 51.5 | 88 | 1,663 / 36% / 37 | Year opener |
| 12-24 14:00 | Winnipeg, the real Winnie the Pooh (3D, 58.8 s) | 2,181 | 49.5 | 88 | 169 / 34% / 24 | E2 #2. 1.93x. 10 shares (most) |
| 12-22 23:31 | Soviet anti-tank dogs v6 (3D, 47 s) | 1,437 | 50.4 | 72 | 1,816 / 28% / 23 | E2 #1. Leak 0-9 s (description line 2) |
| 12-21 23:25 | Axeman of Stamford Bridge | 1,107 | 58.6 | 65 | 1,837 / 25% / 34 | Farnborough sibling, 71.5 s |
| 12-17 | HMS Farnborough, let a torpedo hit his own ship | **2,919** | 55.0 | 91 | 1,858 / 24% / 52 | 2.59x median. Best of the month |
| 12-14 to 12-16 | Koepenick 1,194 (58%); Roy Sullivan 1,237 (53%); 300 Champions 1,634 (56%); Christmas Truce 694 (49%) | | | | | E1 |
| 12-03 to 12-09 | Capybara 1,228; Itter 1,146 / Pigeon 108; Garbo 1,110 / Cat Drop 253; Gustav 1,240 / Tsavo 1,328; Ghost Army 1,187 / Pickles 514; RAF gunner 530 / Rabbits 489 | | 43-59 | | | 2D |
| earlier | Kentucky meat shower 2,681 (80%), Lal Bihari 2,638 (67%), Lawn chair 1,883 (62%) | | | | | all-time best three |

## Decisions log
- 2027-01-02 (night review): **no lever changed** (no new YouTube data: cache ends 30 Dec; papago too new). Sharpened lever 1 with a
  4th curve: Santa bones bottoms at 0.54 at 6-8 s over a place line, so the 3-10 s block now bans places too, and "they say"/"the story
  goes" joined the pre-render word list. Ordered: delete the Buffer YouTube camel post before the 3 Jan Windsor upload; Stubbs 3D on
  4 Jan; **hippo build starts now for 5 Jan** (Bella on US digital 5 Jan, confirmed); donkey script fixes before its voice (place line at
  7-10 s + two hedges). Camel keeps its 6.2 s hedge (passed the gate) and serves as the control. Trend row added: The Panic (22 Jan).
  Median updated to 1,128 (24 Shorts). vidIQ at 0 credits until 6 Jan: no scan. No trigger changes.
- 2027-01-01: **E4 (Christmas/SEO block) = LOSS, closed** (median 1,023 vs 1,500; search 3.2% vs > 10%). E2 resumes 3 Jan (3D animal
  median 2,178 vs non-animal 1,023). 2x rule fired on Reindeer. Line-2 rule (no name/year in 3-8 s). Distribution check after robbery.
- 2026-12-17 to 12-27: pre-render cuts on the Christmas builds; hook hard block 3-30 s, no year/"In <place>" in line 1, KPI ratio@15%
  >= 0.95; 10-30 s backstory block; no hedge in last 20 s; one-a-day 14:00; proven topics only; 3D standard; STORY LOOP; E1 KEPT
  (median 1,199 / 55% vs 1,082 / 50%); E2 started; ending rule; "Not a X. Not a Y." banned. 12-09: E1 (hook <= 9 words / 3 s).

## 3D build notes (condensed 2 Jan; reference build engine/src/videos/dogs, stubbs/world.ts for pose())
- Karthik 21 Dec: "zero mistakes", "don't make lame videos to cut cost". Remotion + three.js (Blender where possible, MONTH-PLAN), real
  CC-BY/CC0 models, lively world (fog, snow, fire, lights), smooth moving cameras. Word timings via faster-whisper -> words.json.
- Tanks drive laterally with a tracking camera; soldiers need looping idle clips, frustumCulled=false; cameras out of geometry; per-shot fog.
- pose() bug: a new clip shows only on its SECOND mixer update -> reset + update twice (fixed in stubbs/world.ts; chips/world.ts still has it).
  Bone twists accumulate unless bones reset to rest every frame. Portrait half-FOV = atan(tan(fov/2)*9/16): keep subjects central.
- Render: 2 CPUs / 7 GB, CONC=1, chunks of ~650 frames SEQUENTIALLY (~30 min each; parallel = OOM). Re-encode at -b:v 7M (< 100 MB GitHub).
  Check a contact sheet before posting.
- Credits in every description (music Kevin MacLeod CC BY + model creators) and credits.md. SKETCHFAB_TOKEN only via env, never committed.
- Model sources (Karthik 21 Dec: any free source, pick the best rigged model): shell-reachable quaternius.com, polyhaven.com (needs a
  User-Agent), opengameart.org, github.com; shell-blocked (find via WebSearch): poly.pizza, kenney.nl, 3d.si.edu, Sketchfab (API token).
  Also itch.io, Mixamo, NASA 3D, Blendswap, Free3D. Quaternius packs via the Google Drive connector download_file_content.
  Licence: CC0, CC-BY or explicit free-commercial only; never NC/ND/personal-use. Convert to .glb, check scale/clips in a still first.
- Known clips: KingKush99 dog2.glb one 57.8 s clip (run 52.3-52.9, rear-up 54.3-55.0, leap 55.6-56.9, sit 10.9-13.3, lie 14.7-17.0,
  growl 7.0-9.8, bark 5.0-6.6). DreamNoms cat.glb forward -z: Idle, WalkClean, SitDown (1.49 s = upright), SittingIdle (= loaf), StandUp;
  eyes can't close (lid caps in stubbs/world.ts). CC0 cat sounds: opengameart cat-purr-meow (Kerzoven), meow (IgnasD).
