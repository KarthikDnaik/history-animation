# Nuke In Action: live growth strategy

> **ONE VIDEO A DAY, 22 Dec 2026 to 21 Jan 2027 (Karthik, 22 Dec): read MONTH-PLAN.md first; it beats everything below (posting at 14:00 IST on both platforms, the five builds, the quality gate). The review keeps this line and does not edit MONTH-PLAN.md. The 13:17 run is off: do not switch it back on.**

> **OVERRIDE (21 Dec 2026, Karthik): every new Short is made in the 3D Sketchfab style (section "3D Sketchfab Shorts are the standard" at the bottom) — NOT the flat 2D cartoon house style. Zero mistakes; never cut quality or cost. Reference build: engine/src/videos/dogs (v6, committed). Voice: ElevenLabs MCP (Declan Sage). If you cannot reach that quality in this run, do not post a lesser video: post nothing and say so.**

The daily review rewrites this file. Every Short run reads it FIRST (after MONTH-PLAN.md). Where it differs from RUNBOOK.md or
the run's own prompt, this file wins (MONTH-PLAN.md beats both).

> **NO 2D, EVER (Karthik, 23 Dec 2026).** Ignore every line below that uses a 2D Short as a reserve, a placeholder, an E2 slot or half of an alternation. Keep this line in every review.

## Current levers (what the next Shorts must do)
### A. Shipping (details in MONTH-PLAN.md)
- One video a day at 14:00 IST on YouTube AND Instagram. YouTube dueAt = previous sentAt + 24 h + 3 min; never later than 14:30.
- Buffer YouTube now: **24 Dec 14:00 = Sergeant Bill (6b2a2d2663db521ce1324a93), 25 Dec 14:03 = Nils Olav (6b2a3dc683d86b2a4aef5d58)**:
  placeholders; replace with a finished 3D build only if it passed the gate. Drafts that must never go out: 6b2953c64dfb42af070a5d60,
  6b2a677c567320170e74b5e4, and the old Chips (6b29d7b48ce2727aa1119795) and Stubbs (6b2a5eb2706b0a7980895a2d) drafts.
- 2D reserve for an empty day (text in topics-done / Buffer): Tama ("A Dying Railway Hired a Stray Cat (Then Made Her an Executive)"),
  MacGregor ("The Scammer Who Sold a Fake Country (and 250 People Moved There)"), Barb (Buffer 6b209af848a3319c550e3d6a).
- Commit the full engine source of every 3D build (engine/src/videos/<slug>/*, credits.md, qa.md; never a token).

### B. Topic: animals (E2, the lever under test)
- The ANIMAL is the main character in the title, HEADER and frame 0, and it must DO something with consequences.
- **Pick PROVEN topics only** (1.1c): the story must already have a 300K+ Short somewhere. This beats the old "animal with a job vs
  animal as a tool" rule: anti-tank dogs (animal as weapon) has a 1.5M outlier this month ("A MILITARY DOG WAS FORCED TO BLOW UP A
  TANK") and our v6 got 616 YouTube views in its first 90 min (fastest start we have). Reckless got 283 for us but 1.7M for
  "'Sell Her for Glue.' Marines Smuggled Her Home": the topic was fine, our framing (context first) was not.
- Deadpan jokes about the human system ("technically, he outranked the guy who smuggled him in").

### C. Script shape = the Farnborough template (2,907 views, 2.66x median, 91% avg viewed; best curve we have)
- **Line 1 = a deliberate, insane CHOICE or a quote with stakes, <= 9 words, <= 3 s** ("This captain let a torpedo hit his own ship.").
  Frame 0 = that action already moving; first caption word from frame 0; first spoken word within 0.3 s.
- **Lines 2-4 (3-13 s) = three new visible events, no explanation.** **Line 5 (~13-15 s) = the reveal / first head fake.** Name,
  place and year only after it, inside a line that answers "why", never a line of its own (bio lines cost 14-30% every time).
- **Middle = a ticking stake**, then the payoff. **End = outcome, then ONE line that reopens the story.** Never settle who won before the last 20 s.
- STORY LOOP labels (S/Q/H/R) per sentence in story.ts. **Pre-render check (mandatory):** print lines 1-6 with times from words.json;
  rewrite any line with "was a", "her/his name was", "in <place>", "Not a", "had a problem", "wanted", "it started", "back in", a bare
  year, or a description. Paste it in the commit message.
- **Length: 65-80 s.** dogs v6 is 47 s (14 lines): fine as a test of tonight's data, but the 5 builds keep 65-80 s (Farnborough 73 s,
  WarTable's 500K+ 3D WW2 Shorts are 79-80 s, the animal outliers 2:10-2:59). Never cut a script to save render time.

### D. Title shape (copy, do not invent)
- Concrete "who did what impossible thing", copied in shape from the most-viewed Short on the topic. Proven shapes this month:
  "A Homeless Stray Dog Snuck Into An Army Camp And Became A Real War Hero" (humble animal + human institution),
  "His General Ordered Retreat, So This Tank Cut Its Radio" (order + defiance), "'Sell Her for Glue.' Marines Smuggled Her Home" (quote + rescue).
- HEADER (<= 8 words) + word-by-word captions. Real music (Kevin MacLeod CC BY via voice/music/pick.py). No CTA.

## What the data says (23 Dec, 02:00 IST; Windsor YouTube to ~20 Dec, Buffer views 22 Dec 19:32 UTC, IG to 22 Dec)
- **Windsor has no analytics yet for Stamford (21 Dec) or dogs v6 (22 Dec)** (YouTube Analytics lag ~48 h; our plan can't force a
  refresh). So no new engaged % or retention curve tonight. Buffer views: **Stamford 1,078 at ~17 h** (on track for the ~1,100-1,200
  median, i.e. the Farnborough sibling did NOT repeat the 2x), **dogs v6 616 views + 42 likes + 5 comments at ~90 min** (unprecedented
  start; Farnborough took a day to pass 1,000). Read dogs at 48 h before drawing anything.
- Farnborough 2,907 (+5 in a day: dead). Curve (1/5/10/20/30/50/80/end): 1.67/1.28/1.16/1.06/0.96/0.87/0.82/0.67; dips only at line 5
  (name+date) and the closing lines. Koepenick 1,190 / 58% / 79%: loses at 5-8 s (outcome too early) and 12-22 s (bio line + "Germany, 1906").
- 30-day median (27 Shorts with a feed test): **1,094 views, 51% engaged**; 2x = 2,188. Long-form "6 Animals": 76 views, dead.
- Top 3 (30 d): Farnborough 2,907 (55%), Champions 1,632 (56%), Smoky 1,583 (59%): conflict, 73-75 s, line 1 = an impossible choice
  or result. Bottom 3: Pigeon 106, Cat Drop 251, Cher Ami 293 (44-57%): opened on context/a premise, no visible action in frame 0.
- Traffic, last 7 days: Shorts feed 93.9% (4,014 of 4,275), search 2.1%, other pages 1.7%, related 1.6%. Views = feed tests = shipping days.
- **Instagram (all 11:00 reels):** Bill 1,866 / 21.7% skip / 30 s; Farnborough 1,858 / 24% / 52 s; Stamford 1,836 / 25% / 34 s;
  **dogs (3D, 47 s) 1,814 / 28.3% skip / 23 s**; Nils 1,543 / 23.4% / 28 s (4 shares). The 3D reel reached as many people but had the
  highest skip rate of the last 10 reels: the first 3 s of the 3D build lose more people than the 2D ones. First frame must show the
  animal big, close and already moving (v6 opens on a dog running at a distant camera).

## Competitor scan (23 Dec: vidIQ outliers, Shorts this month, 300K+; vidIQ now 0 credits until 6 Jan)
- Animal war heroes dominate: Stubby 7.7M (2:59) and 1.9M (2:31), "A Stray Dog Outranked His Own Owner" 5.9M, war dog + gas attack
  3.2M, anti-tank dog 1.5M (2:41), Reckless 1.7M (2:10), Wojtek 517K-519K, Santino 3M (0:52), headless chicken 1.6M.
- **WarTable · Daily 3D WW2 (3.8K subs) gets 510-590K per Short with 3D WW2 stories at ~80 s**: proof that a small 3D channel can break
  out; their titles = an order/obstacle + the defiant act ("300 Panzers Couldn't Get Past This Train").
- New proven human/animal-adjacent topic: "They Ran Away and Left the Army Their Honey" 382K (mad honey vs Pompey's army, 65 BC).

## Topic queue (after the five builds in MONTH-PLAN.md; fact-check again before scripting)
1. **Mad honey trap** (Heptakometai left toxic rhododendron honey for Pompey's soldiers, 65 BC, Strabo; 382K outlier this month). Bees as the weapon.
2. **Santino, the chimp who stockpiled rocks for visitors** (Furuvik Zoo; Osvath 2009/2012; 3M outlier). BLOCKED until a free rigged chimp model is found.
3. **Unsinkable Sam** (ship's cat, Bismarck/Cossack/Ark Royal, 1941). Disputed: say "the story goes". Cast: cast/orangecat.glb reusable.
4. **Bamse, the navy dog who took the bus to fetch his sailors** (Norwegian ship in Montrose, WW2; PDSA Gold Medal 2006). Hedge the bus stories.
5. **Ham the chimp, the astronaut before the astronauts** (NASA, 31 Jan 1961). Same chimp-model block as Santino.
Remake candidate (topic proven 1.7M, ours flopped at 283): Reckless, retold quote-first ("Sell her for glue"). Human reserve after E2:
Pope and "Satan's drink" coffee (3.9M), Cap Trafalgar (560K), Jules Brunet (739K), Yamaguchi, Great Molasses Flood.

## Experiment in progress
- **E2 (animal-led stories), counted on YouTube uploads.** #1 = dogs v6 (22 Dec, 3D). #2 Bill (24 Dec, 2D), #3 Nils (25 Dec, 2D), then
  the 3D builds. Baseline 1,094 views / 51% engaged. WIN after 10 = median views > 1,500 OR median engaged > 62%.
  **Early stop after 4:** median views < 900 AND median engaged < 50%. Otherwise back to E1 topics (Farnborough siblings first).
  Confounds: post time moved to 14:00 IST from 24 Dec (Karthik), style (3D vs 2D), length (dogs 47 s).
- **E3 (3D style, Karthik's order, measured not tested):** compare 3D vs 2D Shorts posted the same week. If 3D is >40% below 2D after
  4 each, flag it to Karthik (do not revert: his override). So far: IG 3D dogs 1,814 vs 2D 11:00 reels 1,543-1,866 (equal reach, worse skip).
- Next, one at a time after E2: one unbroken shot for the first 6 s; open-question titles; 45-55 s length.

## Rules for the review
- Change ONE lever at a time; keep a change for at least 4 Shorts unless it is clearly worse (>40% below baseline).
- Data: Windsor `youtube` (views, engaged views, avg % viewed, curve; ~48 h lag), Buffer list_posts includeMetrics = same-day views.
  Windsor `instagram`: media_views, media_reel_skip_rate, media_reel_avg_watch_time (ms). KPIs: engaged/views, IG skip, avg % viewed, views @48h.
- If one Short beats the median by 2x, make the next Short in that slot a close sibling (topic type, hook shape, length).
- Levers in order: (1) hook wording + first frame, (2) topic mix [E2], (3) length, (4) post times, (5) voice, (6) title.
- Never: fake history, a style other than the current house style (3D since 21 Dec), a "send this to" CTA, > 2 YouTube posts/day,
  > 2 reels/day (one a day this month), touching the marble channel.

## Results log (newest first; YouTube = Windsor unless marked B = Buffer views; IG = views / 3-s skip / avg watch s)
| Posted | Short | Views | Eng % | Avg % | IG | Notes |
|---|---|---|---|---|---|---|
| YT 12-25 (draft, not sched.) | Nils Olav, penguin knighted + general (2D) | | | | 1,543 / 23% / 28 | E2 #3. 78.6 s |
| YT 12-24 (draft, not sched.) | Sergeant Bill, goat on trial (2D) | | | | 1,866 / 22% / 30 | E2 #2. 70.7 s. Best reel of the month |
| 12-23 | (nothing posted) | | | | | Tama failed the second look (hook says "its station.", caption pop overlap); reel moved to drafts. Bill/Nils YT placeholders moved to drafts (same caption fault) |
| 12-22 23:31 | Soviet anti-tank dogs v6 (3D) | B 616 @1.5 h | (lag) | (lag) | 1,814 / 28% / 23 | E2 #1, first 3D. 47 s. 42 likes, 5 comments in 90 min |
| 12-21 23:25 | Axeman of Stamford Bridge (2D) | B 1,078 @17 h | (lag) | (lag) | 1,836 / 25% / 34 | Farnborough sibling, 71.5 s: not a 2x |
| 12-20 23:17 | long-form "6 Animals That Secretly Changed History" | 76 | 71 | 15 | - | 5:32. Not repeated |
| 12-17 | HMS Farnborough, let a torpedo hit his own ship | **2,907** | 55 | 91 | 1,858 / 24% / 52 | E1 #6, 73 s. 2.66x median |
| 12-16 | Captain of Koepenick | 1,190 | 58 | 79 | 146 / 22% / 28 | E1 #5. Bio line -19% |
| 12-15 | Roy Sullivan, 7 lightning strikes | 1,234 | 53 | 66 | 132 / 25% / 20 | E1 #4. Bio line -14% |
| 12-14 | 300 Champions / Christmas Truce | 1,632 / 690 | 56 / 49 | 65 / 57 | 353 / 1,456 | E1 #3 / #2 |
| 12-09 | Capybara declared a fish | 1,224 | 59 | 78 | 1,640 / 20% | E1 #1, 63 s |
| 12-01 to 12-08 | Itter 1,141 / Pigeon 106; Garbo 1,108 / Cat Drop 251; Gustav 1,238 / Tsavo 1,325; Ghost Army 1,185 / Pickles 512; Alkemade 1,094 / Rabbits 487; Starling 1,285 / Hanno 1,087; Byron 1,055 / Caligula 897 | | 37-61 | | | |
| 11-24 to 11-30 | Smoky 1,583 (59%), Simon 1,332 (37%), Bat bomb 1,082 (62%), Baboon 1,051 (55%), Pig 943 (61%), Cher Ami 293, Reckless 283 | | | | | |
| earlier | Kentucky meat shower 2,681 (80%), Lal Bihari 2,638 (67%), Lawn chair 1,883 (62%) | | | | | all-time best three |

## Decisions log
- 2026-12-23 (night review): **No lever change; E2 continues** (only 1 of 4 E2 Shorts posted, and Windsor has no analytics for
  Stamford or dogs yet). Changes: (1) Section A rewritten to MONTH-PLAN.md's one-a-day 14:00 schedule (old 23:30 chain removed).
  (2) Dropped the "animal-as-tool = bottom 3" warning: anti-tank dogs has a 1.5M outlier and v6 got 616 views in 90 min (vs median
  1,094 lifetime); Reckless flopped for us (283) but hit 1.7M elsewhere quote-first, so the cause was framing, not topic. Topic rule
  is now "proven topic only". (3) IG: the first 3D reel had the worst skip of the last 10 reels (28.3% vs 21.7-25%): first frame must
  show the animal big and moving. (4) Stamford (Farnborough sibling) at 1,078 @17 h: the 2x did not repeat; no sibling order.
  (5) Topic queue: Winnipeg removed (being built); mad honey (382K) added; Reckless listed as a remake candidate. (6) Title section
  added from this month's outliers (no new experiment). No trigger changes (posting time is MONTH-PLAN's, set by Karthik).
- 2026-12-22: no lever change (no new data). Alternate 2D backlog / 3D for E3; every 3D build commits its source.
- 2026-12-21: Stamford (Farnborough sibling) ahead of Bill; script section = the Farnborough template. Karthik: 3D standard.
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
