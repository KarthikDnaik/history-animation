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
- Buffer YouTube at 25 Dec 01:50 IST: **nothing scheduled for 25 Dec**; Red Ghost camel v2 6b2cd8eff3f624c49fcba128 = 3 Jan 09:00 UTC.
  NORAD (videos/norad-santa-3d.mp4) awaits the main session's second look. Drafts that never go out: Bill 6b2a2d2663db521ce1324a93,
  Nils 6b2a3dc683d86b2a4aef5d58, 6b2bc17db7d50c6fa2b5e870, 6b2953c64dfb42af070a5d60, 6b2a677c567320170e74b5e4, Chips 6b29d7b48ce2727aa1119795, Stubbs 6b2a5eb2706b0a7980895a2d.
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
- **Pre-post cuts for builds already voiced (do these in the posting run if the cut is clean; check the frames around each cut):**
  - norad-santa: cut 0.00-0.75 s ("In 1955,": line 1 becomes "A child called Santa Claus.") and cut 59.9-66.4 s ("Historians still argue
    over the details. Some say it was just one call, from a child who misdialed."): "It looks like a sleigh. But the announcement was real."
    reads on. Put the hedge in the description. If a cut breaks a shot or the music, post uncut rather than broken.
  - reindeer-submarine (not rendered yet): cut "In 1941," (5.7-6.3 s) in the edit; line 20 "But the story goes" is the last line, keep it.
- Pre-render check (mandatory): print lines 1-8 with times from words.json; rewrite any line with "was a", "this was", "it was the",
  "her/his name was", "named", "came from", "in <place>", "Not a", "had a problem", "wanted", "it started", "back in", a bare year,
  or a description. Paste it in the commit message.
- Length 65-80 s. STORY LOOP labels (S/Q/H/R) per sentence in story.ts.

### D. Title shape (copy, do not invent)
- Concrete "who did what impossible thing", copied in shape from the most-viewed Short on the topic (Christmas titles: MONTH-PLAN table).
  HEADER (<= 8 words) + word-by-word captions. Real music, restrained sound (MONTH-PLAN). No CTA.

## What the data says (25 Dec, 02:00 IST; Windsor YouTube to ~23 Dec, Buffer 24 Dec 19:14 UTC, IG to 24 Dec)
- **Winnipeg (3D, 58.8 s, 24 Dec 14:00): Buffer 1,326 views + 74 likes at ~11 h** (5.6% like rate, our best). Dogs needed 26 h for
  1,347. On track for ~1.6-2K; 2x median (2,204) not reached yet. Windsor engaged %/curve tomorrow.
- **Dogs v6 (3D, 47 s) final: 1,340 views / 50.7% engaged / 72% viewed.** Avg % viewed is good, engaged is only baseline: the loss is in the
  first 9 s (curve 1/5/10/15/20/50/80/100%: 1.53/1.19/1.06/0.88/0.82/0.68/0.61/0.54). Fix = section C hard block 3-30 s.
- Stamford final 1,102 / 59% / 65%. 30-day median (27 Shorts with a feed test): **1,102 views, 51% engaged**; 2x = 2,204.
- Top 3 (30 d): Farnborough 2,910 (55%), Champions 1,632 (56%), Dogs 1,340 (51%) [Cat 1,332 at 37%]: an insane deliberate act in line 1
  that the next 10 s shows happening. Bottom 3: Pigeon 106, Cat Drop 251, Cher Ami 293: premise/context openings, explainer titles.
  Christmas Truce (14 Dec) got only 691 / 49%: a Christmas topic alone does not carry a Short; the hook does.
- Traffic (last 7 d): Shorts feed 2,795 of 3,088 (90.5%), search 107 (3.5%), related 101 (3.3%). Search is the SEO KPI for the Christmas block.
- **Instagram:** Winnipeg 166 / 32.8% skip / 25 s (partial, first hours), Dogs 1,816 / 28.2% / 23 s, Bill 1,866 / 21.7% / 30 s,
  Farnborough 1,858 / 24.1% / 52 s, Stamford 1,836 / 25.2% / 34 s. IG reach is flat at ~1.8K; the lever there is the 3-s skip.

## Competitor scan (vidIQ 0 credits until 6 Jan: no scan since 23 Dec; Christmas proof is in MONTH-PLAN's table)
- NORAD "One Wrong Number Changed Christmas Forever" 643K in 2 days at 26 s; Santa Claus real-story 1.8M; Christmas bank robbery 575K.
- Animal war heroes: Stubby 7.7M (2:59) and 1.9M, "A Stray Dog Outranked His Own Owner" 5.9M, Reckless 1.7M, Santino 3M (0:52).
- WarTable (3D WW2, 3.8K subs) 510-590K per Short at ~80 s: titles = an order/obstacle + the defiant act.

## Topic queue
- 25 Dec - 2 Jan: MONTH-PLAN's Christmas table, in its order (norad-santa, reindeer-submarine, santa-bones, jingle-bells-space,
  santa-robbery, christmas-drop, papago-escape, eggnog-riot, boston-tree). 3 Jan: Red Ghost camel v2 (scheduled), then Stubbs, donkey, Chips.
- After that (fact-check again): 1. Sergeant Stubby 3D remake ("This stray dog caught a German spy by the seat of his pants.") 7.7M proven.
  2. Reckless 3D, quote first ("'Sell her for glue,' the Marines were told.") 1.7M. 3. Mad honey trap vs Pompey (382K).
  4. Unsinkable Sam (hedge mid-story). 5. Bamse, the navy dog who took the bus. Blocked (no rigged chimp): Santino, Ham.

## Experiment in progress
- **E4 = the Christmas/SEO block, 25 Dec - 2 Jan (Karthik's order, measured not tested).** Success test after the 9 Christmas Shorts:
  median views > 1,500 OR YouTube search share of 7-day views > 10% (now 3.5%). If both fail, no more topic-by-calendar blocks.
- **Hook rule (lever 1) measured on every Short from today:** audience_watch_ratio at 15% of the video >= 0.95 (dogs 0.88) and IG skip
  <= 25%. Two Shorts in a row below that = the opening (frame 0 + lines 1-3) is rewritten before render, not after.
- **E2 (animal-led) PAUSED at 2 of 10** (dogs 1,340 / 51%; Winnipeg B 1,326 @11 h). Resumes 3 Jan with camel, Stubbs, donkey, Chips;
  same test: WIN after 10 = median views > 1,500 OR median engaged > 62%; early stop after 4 = median < 900 AND engaged < 50%.
- E3 (3D style, Karthik's order): flag if 3D is >40% below 2D after 4 each; never revert. YouTube 3D: 1,340 and 1,326 @11 h vs 2D
  median 1,102: not below. IG 3D skip is worse (28-33% vs 22-25%): fix through the opening, not the style.
- Next after E4: one unbroken shot for the first 6 s; open-question titles; 45-55 s length.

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
| 12-25 14:00 (scheduled) | NORAD tracks Santa (3D v2, 74.6 s) | | | | | E4 #1. B: IG 6b2db55f9150bd720a092ed6 14:00, YT 6b2db55e20526577bb21da2b 14:04. Final file still opens "In 1955" and keeps the hedge (main session's choice; review had suggested cutting both) |
| 12-24 14:00 | Winnipeg, the real Winnie the Pooh (3D) | B 1,326 @11 h | (lag) | (lag) | 166 / 33% / 25 (partial) | E2 #2. 58.8 s. 74 likes |
| 12-23 | (nothing posted) | | | | | no 3D build passed the gate |
| 12-22 23:31 | Soviet anti-tank dogs v6 (3D) | 1,340 | 51 | 72 | 1,816 / 28% / 23 | E2 #1. 47 s. Leak 0-9 s (description line 2) |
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
- 2026-12-25 (night review): **Lever 1 (hook) tightened; topic lever locked by Karthik's Christmas order.** (1) Hard block on
  place/date/backstory/description lines now starts at 3 s, not 10 s: dogs' curve lost 42% of starters by 7 s (1.53 -> 0.88) and bottomed
  at 0.33 relative retention at 9 s over its equipment-description line 2, then held (0.70 relative at the end); 3D IG skip 28-33% vs 22-25%.
  (2) Line 1 may not contain a year or "In <place>" (1.1b: year openers lost half in 3 s). (3) Pre-post cuts for NORAD ("In 1955," and the
  6.5 s "historians argue" hedge at 60-66 s, the Stamford failure) and reindeer ("In 1941,"). (4) E2 paused at 2/10 for the Christmas
  block; E4 (Christmas/SEO) measured: median > 1,500 or search > 10%. (5) New per-Short KPI: watch ratio at 15% >= 0.95. Median now
  1,102 / 51%. No 2x this week (Winnipeg 1,326 @11 h may still get there). vidIQ 0 credits. No trigger changes (14:00 is MONTH-PLAN's).
- 2026-12-24: no lever change; 10-30 s place/date/backstory hard block; no hedge in last 20 s; Stubby/Reckless top of queue.
- 2026-12-23: Section A = one-a-day 14:00. Topic rule = "proven topic only". 12-22: no change. 12-21: Stamford sibling; Karthik: 3D standard.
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
