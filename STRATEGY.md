# Nuke In Action: live growth strategy

> **ONE VIDEO A DAY, 22 Dec 2026 to 21 Jan 2027 (Karthik, 22 Dec): read MONTH-PLAN.md first; it beats everything below (posting at 14:00 IST on both platforms, the builds, the quality gate, Blender, sound rules). The review keeps this line and does not edit MONTH-PLAN.md. The 13:17 run is off: do not switch it back on.**

> **OVERRIDE (21 Dec 2026, Karthik): every new Short is made in 3D (now Blender where possible, see MONTH-PLAN.md) — NOT the flat 2D cartoon house style. Zero mistakes; never cut quality or cost. If you cannot reach that quality in this run, do not post a lesser video: post nothing and say so.**

The daily review rewrites this file. Every Short run reads it FIRST (after MONTH-PLAN.md). Where it differs from RUNBOOK.md or
the run's own prompt, this file wins (MONTH-PLAN.md beats both).

> **NO 2D, EVER (Karthik, 23 Dec 2026).** The old 2D Shorts (Bill, Nils Olav, Tama, MacGregor, Barb, Chips/Stubbs 2D drafts) are never scheduled, proposed or drafted. Keep this line in every review.

## Current levers (what the next Shorts must do)
### A. Shipping (details in MONTH-PLAN.md)
- One video a day at 14:00 IST on YouTube AND Instagram. YouTube dueAt = previous sentAt + 24 h + 3 min; never later than 14:30.
- Buffer YouTube now: **24 Dec 08:30 UTC (14:00 IST) = Winnipeg v3, 3D (6b2c0b45bec2c2a8542e7f93, scheduled)**. Every other YouTube
  post in Buffer is a DRAFT that must never go out: Bill 6b2a2d2663db521ce1324a93, Nils 6b2a3dc683d86b2a4aef5d58, 6b2bc17db7d50c6fa2b5e870
  (Winnipeg duplicate), 6b2953c64dfb42af070a5d60, 6b2a677c567320170e74b5e4, Chips 6b29d7b48ce2727aa1119795, Stubbs 6b2a5eb2706b0a7980895a2d.
- 25 Dec onward: only a finished 3D build that passed the gate and a second look. None ready = post nothing.
- Commit the full source of every build (engine/src/videos/<slug>/*, credits.md, qa.md; never a token).

### B. Topic: animals (E2, the lever under test)
- The ANIMAL is the main character in the title, HEADER and frame 0, and it must DO something with consequences.
- **Proven topics only** (1.1c): the story must already have a 300K+ Short somewhere. Our framing, not the topic, decides the rest
  (Reckless: 283 for us, 1.7M quote-first elsewhere).
- Deadpan jokes about the human system ("technically, he outranked the guy who smuggled him in").

### C. Script shape = the Farnborough template (2,908 views, 2.66x median, 91% avg viewed; best curve we have)
- **Line 1 = a deliberate, insane CHOICE or a quote with stakes, <= 9 words, <= 3 s.** Frame 0 = that action already moving, the
  subject big and close (IG skip is worst on 3D openings: 28% vs 22-25%); first caption word from frame 0; first spoken word within 0.3 s.
- **Lines 2-4 (3-13 s) = three new visible events, no explanation.** **Line 5 (~13-15 s) = the reveal / first head fake.**
- **HARD BLOCK: no line between 10 s and 30 s may be a place/date/name/backstory line.** Name, place and year go INSIDE a line that
  moves the story ("Harold had marched 200 miles in four days to catch them" — not "This was Stamford Bridge, England, 1066").
  Proof, 24 Dec: Stamford's curve fell 0.88 -> 0.70 between 15% and 30% (its standalone "This was Stamford Bridge, England, in
  September, 1066" line at 15 s + two backstory lines), relative retention bottomed at 0.40 there; Koepenick (-19%), Sullivan (-14%)
  and Farnborough's only dip were the same kind of line. A build whose lines 1-8 break this is not rendered.
- **Middle = a ticking stake**, then the payoff. **End = outcome, then ONE line that reopens the story.** Never settle who won before the last 20 s.
- **NEW: no hedge or "nobody knows" line in the last 20 s.** Stamford lost 10% of the remaining viewers in 1 s at 91% (65 s), right
  after "Nobody wrote down his name. Some historians doubt he was real." — viewers took it as the ending and swiped before the
  real last line. Put hedges ("the story goes", "historians doubt") in the description and in a short clause mid-story.
- STORY LOOP labels (S/Q/H/R) per sentence in story.ts. **Pre-render check (mandatory):** print lines 1-8 with times from words.json;
  rewrite any line with "was a", "this was", "her/his name was", "named", "came from", "in <place>", "Not a", "had a problem",
  "wanted", "it started", "back in", a bare year, or a description. Paste it in the commit message.
- **Length: 65-80 s** (Farnborough 73 s, WarTable 79-80 s, animal outliers 2:10-2:59). Dogs v6 (47 s) and Winnipeg (59 s) are short
  tests; do not cut a script to save render time.

### D. Title shape (copy, do not invent)
- Concrete "who did what impossible thing", copied in shape from the most-viewed Short on the topic: "A Homeless Stray Dog Snuck
  Into An Army Camp And Became A Real War Hero", "His General Ordered Retreat, So This Tank Cut Its Radio", "'Sell Her for Glue.'
  Marines Smuggled Her Home". HEADER (<= 8 words) + word-by-word captions. Real music, restrained sound (MONTH-PLAN). No CTA.

## What the data says (24 Dec, 02:00 IST; Windsor YouTube to ~22 Dec, Buffer 23 Dec, IG to 22 Dec)
- **Nothing was posted on 23 Dec** (no finished 3D build passed the gate). Winnipeg v3 goes out today 14:00.
- **Dogs v6 (3D, 47 s): Buffer 1,347 views + 45 likes + 5 comments at ~26 h** (616 @1.5 h, then slowed). 1.23x the median after a day;
  not a 2x. Windsor has no engaged % or curve for it yet (~48 h lag): read it tomorrow.
- **Stamford (Farnborough sibling): final 1,074 / 59% engaged / 65% viewed.** Engaged is above baseline (51%), views just under the
  median. Curve (1/5/10/20/30/50/80/92/end): 1.33/1.13/0.98/0.82/0.70/0.61/0.53/0.43/0.36. Two leaks: 10-30% (place/date +
  backstory lines) and 91% (hedge line taken as the end). Fixes are in section C.
- 30-day median (27 Shorts with a feed test): **1,094 views, 51% engaged**; 2x = 2,188. Farnborough is the only 2x this month.
- Top 3 (30 d): Farnborough 2,908 (55%), Champions 1,632 (56%), Smoky 1,321 (59%) [Simon 1,332 at 37%]: a deliberate insane choice
  or impossible result in line 1, conflict, 63-75 s. Bottom 3: Pigeon 106, Cat Drop 251, Cher Ami 293: opened on a premise or
  context, no visible action in frame 0, explainer titles ("Why the RAF...", "B.F. Skinner Trained...").
- Traffic (Windsor, last 7 d rows): Shorts feed ~94% (5,040 of ~5,380), search 2%, other pages 2%. Views = feed tests = shipping days.
- **Instagram (no reels since 22 Dec):** Bill 1,866 / 21.7% skip / 30 s; Farnborough 1,858 / 24% / 52 s; Stamford 1,836 / 25% / 34 s;
  dogs (3D) 1,814 / 28.3% / 23 s; Nils 1,544 / 23.4% / 28 s. Reels with a 30 s+ average watch reach the same ~1.8K: IG reach is flat,
  the lever there is the 3-s skip.

## Competitor scan (vidIQ has 0 credits until 6 Jan: no new scan since 23 Dec)
- Animal war heroes dominate: Stubby 7.7M (2:59) and 1.9M (2:31), "A Stray Dog Outranked His Own Owner" 5.9M, war dog + gas attack
  3.2M, anti-tank dog 1.5M (2:41), Reckless 1.7M (2:10), Wojtek 517K, Santino 3M (0:52), headless chicken 1.6M.
- WarTable · Daily 3D WW2 (3.8K subs) gets 510-590K per Short at ~80 s; titles = an order/obstacle + the defiant act.
- Mad honey vs Pompey's army ("They Ran Away and Left the Army Their Honey") 382K.

## Topic queue (after the builds in MONTH-PLAN.md; fact-check again before scripting)
1. **Sergeant Stubby, 3D remake** (proven 7.7M + 1.9M + 5.9M this month; our Nov 2D version got 14 views before the channel had feed
   tests). Reuse the dogs/chips 3D dog. Open on the act: "This stray dog caught a German spy by the seat of his pants."
2. **Reckless, 3D remake, quote first** ("'Sell her for glue,' the Marines were told. They smuggled her home instead.") 1.7M proven.
3. **Mad honey trap** (Heptakometai left toxic rhododendron honey for Pompey's soldiers, 65 BC, Strabo; 382K). Bees as the weapon.
4. **Unsinkable Sam** (ship's cat, Bismarck/Cossack/Ark Royal, 1941). Disputed: hedge mid-story, not at the end. cast/orangecat.glb.
5. **Bamse, the navy dog who took the bus to fetch his sailors** (Montrose, WW2; PDSA Gold Medal 2006). Hedge the bus stories.
Blocked until a free rigged chimp: Santino (3M), Ham the astrochimp. Human reserve after E2: Pope and coffee (3.9M), Cap Trafalgar
(560K), Jules Brunet (739K), Yamaguchi, Great Molasses Flood.

## Experiment in progress
- **E2 (animal-led stories), counted on YouTube uploads.** #1 dogs v6 (22 Dec, B 1,347 @26 h), #2 Winnipeg (24 Dec), then the next
  3D builds (Bill/Nils 2D no longer count). Baseline 1,094 views / 51% engaged. **WIN after 10** = median views > 1,500 OR median
  engaged > 62%. **Early stop after 4:** median views < 900 AND median engaged < 50%. Otherwise back to E1 topics (Farnborough siblings).
  Confounds: 14:00 IST post time (from 24 Dec), 3D style, lengths 47-59 s.
- **E3 (3D style, Karthik's order, measured not tested):** flag to Karthik if 3D is >40% below 2D after 4 each; never revert.
  So far YouTube 3D dogs 1,347 @26 h vs 2D median 1,094 lifetime; IG 3D 1,814 vs 2D 1,544-1,866. Not below.
- Next, one at a time after E2: one unbroken shot for the first 6 s; open-question titles; 45-55 s length.

## Rules for the review
- Change ONE lever at a time; keep a change for at least 4 Shorts unless it is clearly worse (>40% below baseline).
- Data: Windsor `youtube` (views, engaged views, avg % viewed, curve; ~48 h lag; traffic_source works without channel_id),
  Buffer list_posts includeMetrics = same-day views. Windsor `instagram`: media_views, media_reel_skip_rate, media_reel_avg_watch_time (ms),
  media_like_count. KPIs: engaged/views, IG skip, avg % viewed, views @48h.
- If one Short beats the median by 2x, make the next Short in that slot a close sibling (topic type, hook shape, length).
- Levers in order: (1) hook wording + first frame, (2) topic mix [E2], (3) length, (4) post times, (5) voice, (6) title.
- Never: fake history, 2D, a "send this to" CTA, > 2 YouTube posts/day, > 2 reels/day (one a day this month), the marble channel.

## Results log (newest first; YouTube = Windsor unless marked B = Buffer views; IG = views / 3-s skip / avg watch s)
| Posted | Short | Views | Eng % | Avg % | IG | Notes |
|---|---|---|---|---|---|---|
| 12-24 14:00 (sched.) | Winnipeg, the real Winnie the Pooh (3D, v5) | | | | | E2 #2. 58.8 s. Line 6 is a name line at 17 s (built before this rule). Posting run re-checked 24 Dec: passed |
| 12-23 | (nothing posted) | | | | | no 3D build passed the gate |
| 12-22 23:31 | Soviet anti-tank dogs v6 (3D) | B 1,347 @26 h | (lag) | (lag) | 1,814 / 28% / 23 | E2 #1, first 3D. 47 s. 45 likes, 5 comments |
| 12-21 23:25 | Axeman of Stamford Bridge | 1,074 | 59 | 65 | 1,836 / 25% / 34 | Farnborough sibling, 71.5 s: not a 2x. Leaks at 15-30% and 91% |
| 12-20 | long-form "6 Animals That Secretly Changed History" | 95 | 75 | 16 | - | 5:32. Not repeated |
| 12-17 | HMS Farnborough, let a torpedo hit his own ship | **2,908** | 55 | 91 | 1,858 / 24% / 52 | E1 #6, 73 s. 2.66x median |
| 12-16 | Captain of Koepenick | 1,190 | 58 | 79 | 146 / 22% / 28 | E1 #5. Bio line -19% |
| 12-15 | Roy Sullivan, 7 lightning strikes | 1,234 | 53 | 66 | 132 / 25% / 20 | E1 #4. Bio line -14% |
| 12-14 | 300 Champions / Christmas Truce | 1,632 / 690 | 56 / 49 | 65 / 57 | 353 / 1,456 | E1 #3 / #2 |
| 12-09 | Capybara declared a fish | 1,225 | 59 | 78 | 1,640 / 20% | E1 #1, 63 s |
| 12-01 to 12-08 | Itter 1,141 / Pigeon 106; Garbo 1,108 / Cat Drop 251; Gustav 1,238 / Tsavo 1,326; Ghost Army 1,185 / Pickles 512; Alkemade 1,094 / Rabbits 487; Starling 1,285 / Hanno 1,087; Byron 1,055 / Caligula 897 | | 37-61 | | | |
| 11-24 to 11-30 | Smoky 1,321 (59%), Simon 1,332 (37%), Bat bomb 1,082 (62%), Baboon 1,052 (55%), Pig 943 (61%), Cher Ami 293, Reckless 283 | | | | | |
| earlier | Kentucky meat shower 2,681 (80%), Lal Bihari 2,638 (67%), Lawn chair 1,883 (62%) | | | | | all-time best three |

## Decisions log
- 2026-12-24 (night review): **No lever change; E2 continues** (1 of 4 E2 Shorts has data; Winnipeg is #2 today). Changes inside
  the script template (section C, lever 1, already the standing rule, now enforced): (1) the 10-30 s "no place/date/name/backstory line"
  rule is a HARD BLOCK on rendering: Stamford's curve fell 0.88 -> 0.70 over exactly those lines (relative retention 0.40), the 4th
  Short with the same leak. (2) New: no hedge/"nobody knows" line in the last 20 s: Stamford lost 10% of remaining viewers in 1 s at
  91% right after one. (3) Topic queue: Stubby 3D remake (7.7M proven) and Reckless quote-first moved to the top; Santino/Ham parked
  (no chimp model). (4) Section A: Bill/Nils 2D placeholders are drafts that never go out (NO 2D); Winnipeg v3 is the only scheduled post.
  (5) E2 recounted without the 2D Shorts. Stamford sibling: 1,074, no 2x repeat, no sibling order. vidIQ 0 credits: no competitor scan.
  No trigger changes (14:00 is MONTH-PLAN's).
- 2026-12-23: no lever change. Section A = MONTH-PLAN's one-a-day 14:00. Topic rule = "proven topic only". IG 3D skip 28%: animal big
  and moving in frame 0. Mad honey added.
- 2026-12-22: no lever change (no new data). 2026-12-21: Stamford (Farnborough sibling); script = Farnborough template. Karthik: 3D standard.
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
