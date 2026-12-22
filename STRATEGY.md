# Nuke In Action: live growth strategy

> **ONE VIDEO A DAY, 22 Dec 2026 to 21 Jan 2027 (Karthik, 22 Dec): read MONTH-PLAN.md first; it beats everything below (two-a-day slots, "2 reels a day", "both Short runs"). The review keeps this line and does not edit MONTH-PLAN.md. The 13:17 run is off: do not switch it back on.**

> **OVERRIDE (21 Dec 2026, Karthik): every new Short is made in the 3D Sketchfab style (section "3D Sketchfab Shorts are the standard" at the bottom) — NOT the flat 2D cartoon house style. Zero mistakes; never cut quality or cost. Reference build: engine/src/videos/dogs. Voice: ElevenLabs MCP (Declan Sage). If you cannot reach that quality in this run, do not post a lesser video: post nothing and say so.**

The daily review task rewrites this file. Both Short runs (11:00 and 19:00 IST) read it FIRST. Where it
differs from RUNBOOK.md or the run's own prompt, this file wins.

## Current levers (what the next Shorts must do)
### A. Ship first. YouTube = ONE post a day at ~23:30 IST. The 2D backlog guarantees the slot until 26 Dec.
- **Whichever run starts first schedules THAT NIGHT's YouTube post in its first 5 minutes**, before any research or building.
  The other run checks Buffer and skips it if it is already scheduled. dueAt = our previous YouTube sentAt + 24 h + 5 min
  (Buffer refuses a 3rd YouTube post in a rolling 24 h; list_posts for both YouTube channels first; never touch the marble
  channel 6b0942f78541f09ecbbecb42). Check the post after its due time.
- **YouTube order (alternate 2D backlog / new 3D, so E3 gets a same-week comparison):**
  22 Dec = Soviet anti-tank dogs (3D, scheduled 18:00 UTC, Buffer 6b2953c64dfb42af070a5d60). **23 Dec ~23:35 = Sergeant Bill** (2D,
  best reel of the month). 24 Dec = **Chips the war dog (3D), ALREADY SCHEDULED 23:45 IST (Buffer 6b29d7b48ce2727aa1119795)**; **23 Dec Bill SCHEDULED 23:35 IST (Buffer 6b2a2d2663db521ce1324a93); 25 Dec = Nils Olav SCHEDULED 23:50 IST (Buffer 6b2a3dc683d86b2a4aef5d58); 26 Dec = Stubbs the cat mayor (3D) SCHEDULED 27 Dec 00:05 IST (Buffer 6b2a5eb2706b0a7980895a2d; Buffer refused 23:55, only +5 min after Nils).** 27 Dec = Tama (2D): use +15 min, not +5 (>= 28 Dec 00:20 IST), or reset the chain to ~23:30. Then keep alternating.
  Reserve: MacGregor, Barb (Buffer 6b209af848a3319c550e3d6a). Because the backlog covers YouTube, a 3D build that is not perfect waits a day.
- **Backlog texts (file / title / description):**
  - Chips (3D, scheduled 24 Dec): videos/chips-war-dog-medals.mp4 / "A Family Pet Stormed a Machine Gun Nest (Then the Army Took Back His Medals)" / text in Buffer post 6b29d7b48ce2727aa1119795.
  - Stubbs (3D, scheduled 27 Dec 00:05): videos/stubbs-cat-mayor-talkeetna.mp4 / "A Cat Was Mayor of This Alaska Town for 20 Years (It Has No Mayor)" / text in its Buffer post.
  - Bill: videos/sergeant-bill-goat-trial.mp4 / "The Army Put This Goat on Trial for Eating Its Paperwork" / "In WW1 the 5th Canadian
    Battalion's goat mascot, Sergeant Bill, ate the battalion's list of soldiers and was court-martialled. He was smuggled to France in an
    orange crate, reportedly butted three men into a trench seconds before a shell landed, was gassed and wounded, guarded a German prisoner
    in a shell crater, and came home to Broadview, Saskatchewan with three medals. #history #ww1 #sergeantbill #goat #animalsinwar
    #canadianhistory #weirdhistory #shorts Music: "Fig Leaf Times Two" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0"
  - Nils Olav: videos/nils-olav-penguin-general.mp4 / "Norway's Army Knighted a Penguin (Then Made Him a General)" / "Since 1972 the Norwegian
    King's Guard has kept a king penguin at Edinburgh Zoo as its mascot, and promoted him every few visits. When the first Nils Olav died in
    1987, a lookalike took his name and rank. He was knighted in 2008, and the third Nils Olav became a major general in 2023. #history
    #penguin #nilsolav #norway #edinburghzoo #animalsinwar #weirdhistory #shorts Music: "March of the Spoons" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0"
  - Tama: videos/tama-stationmaster-cat.mp4 / "A Dying Railway Hired a Stray Cat (Then Made Her an Executive)" / "In 2007 Japan's struggling
    Kishigawa line made Tama, a stray calico, stationmaster of Kishi Station, paid in cat food. Passengers came back, tourists followed, a
    governor knighted her, the railway made her an executive, and one study credited her with 1.1 billion yen. After a Shinto funeral in 2015
    she was enshrined as a goddess, and a cat still holds the job. #history #cat #tama #japan #stationmaster #animals #weirdhistory #shorts
    Music: "Two Finger Johnny" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0"
  - MacGregor: videos/macgregor-fake-country.mp4 / "The Scammer Who Sold a Fake Country (and 250 People Moved There)" / "In 1822 Gregor
    MacGregor sold land, banknotes and government jobs in Poyais, a Central American country that did not exist. About 250 settlers sailed
    there and found jungle; more than half of them died. He tried it again in France and was never convicted. #history #gregormacgregor
    #poyais #scam #truestory #weirdhistory #shorts Music: "Theme for Harold (var. 1)" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0"
- **Instagram:** 2 reels a day, 11:00 and 14:00 IST; every finished Short is already on Instagram, so reels need NEW 3D builds.
  **23 Dec 11:00 = Chips (Buffer 6b29d7abb3fbd43a63a57d6a); 23 Dec 14:00 = Stubbs the cat mayor (3D, Buffer 6b2a5ea4450091ed1502d56b).** If only one Short is finished in a day it takes 11:00 (11:00 reels 1,406-1,866; 14:00 mostly 130-1,334).
- **Each run builds ONE new 3D animal Short** (11:00 run -> tomorrow 11:00 reel; 19:00 run -> tomorrow 14:00 reel) and writes its ready
  YouTube text into the list above. Commit the claim + script in the first 45 min.
- **Commit the full engine source of every 3D build** (engine/src/videos/<slug>/*, models list, credits.md; never the Sketchfab token).
  **engine/src/videos/dogs is NOT in the repo** (only the mp4 was pushed 21 Dec), so the "reference build" can't be reused: the next
  run rebuilds its scaffolding from engine/scripts/sketchfab.py + the 3D lessons at the bottom and commits it as the new reference.

### B. Topic: animals only (E2, the lever under test)
- The ANIMAL is the main character in the title, HEADER and frame 0, and it must DO something. Prefer an animal with a human JOB, RANK or
  TRIAL (Stubby 7,312, Wojtek 3,805, Acoustic Kitty 2,001; Bill reel 1,866, Nils reel 1,540). Avoid animal-as-cargo/tool stories where
  humans decide (Pigeon 106, Cat Drop 251, Reckless 283 = this month's bottom 3). **Warning: tonight's anti-tank dogs is exactly that shape**
  (animal as a weapon, dogs die). If it lands under ~700 views, that is the topic shape, not E2: do not count it against animals-with-jobs.
- Deadpan jokes about the human system ("technically, he outranked the guy who smuggled him in").

### C. Script shape = the Farnborough template (2,902 views, 2.65x the median; 91% avg viewed; best curve we have)
- **Line 1 = a deliberate, insane CHOICE, <= 9 words, <= 3 s** ("This captain let a torpedo hit his own ship."). Frame 0 = that action
  already moving; first caption word from frame 0; first spoken word within 0.3 s.
- **Lines 2-4 (3-13 s) = three new visible events, no explanation.** **Line 5 (~13-15 s) = the reveal / first head fake.** Only after it
  may name, place and year appear, inside a line that answers "why", never a line of its own (bio lines cost 14-30% every time:
  Koepenick -19%, Smoky -30%, Champions -22%, Sullivan -14%).
- **Middle = a ticking stake**, then the payoff. **End = outcome, then ONE line that reopens the story.** Never settle who won before the last 20 s.
- STORY LOOP labels (S/Q/H/R) per sentence in story.ts. **Pre-render check (mandatory):** print lines 1-6 with times from words.json;
  rewrite any line with "was a", "her/his name was", "in <place>", "Not a", "had a problem", "wanted", "it started", "back in", a bare
  year, or a description. Paste it in the commit message.

### D. Unchanged
- 65-80 s, 2-3 twists, no CTA. HEADER (<= 8 words) + word-by-word captions. Real music (Kevin MacLeod CC BY via voice/music/pick.py).
  Title concrete, copied in shape from the most-viewed video on the topic.

## What the data says (22 Dec, 02:00 IST; Windsor YouTube to 21 Dec, IG to 22 Dec)
- **No new YouTube Short has 24 h of data:** nothing posted 18-20 Dec; Stamford went out 21 Dec 23:25 IST. Curves unchanged since the
  21 Dec review. Long-form "6 Animals" (20 Dec): 74 views in a day: long-form is not a growth lever, don't repeat it unasked.
- Farnborough 2,880 -> 2,902 (+22 in a day): Shorts get ~95% of their views in 48-72 h, so a missed day is never made up later.
  Its curve (1/5/10/20/30/50/80/end): 1.67/1.28/1.16/1.06/0.96/0.87/0.82/0.67; dips only at line 5 (name+date) and the closing lines.
- Koepenick 1,190, 58% engaged, 79% avg viewed: loses at 5-8 s (an outcome given too early) and 12-22 s (bio line + "Germany, 1906").
- 30-day median (27 Shorts with a feed test): **1,094 views, 51.4% engaged**; 2x = 2,188. E1-rule Shorts since 14 Dec: median 1,234.
- Top 3: Farnborough 2,902 (55%), Champions 1,632 (56%), Smoky 1,583 (59%): conflict, 73-75 s, evening slot, line 1 = an impossible
  choice or result. Bottom 3: Pigeon 106, Cat Drop 251, Reckless 283 (44-49%): animal as a military tool, opened on context.
- Traffic, last 7 days: Shorts feed 95.5% (5,242 of 5,491), search 2.5%, browse 1.6%. Views = feed tests = shipping days.
- **Instagram (11:00 reels):** Bill 1,866 / 21.7% skip / 30 s; Farnborough 1,858 / 24% / 52 s; Stamford 1,836 / 25% / 34 s;
  **Nils Olav 1,540 / 23.4% / 28 s, 4 shares in a day (most shares since Farnborough)**. E2 reels so far match the human-story reels.

## Competitor scan (22 Dec: vidIQ outliers, Shorts this month, "animated animal history", 300K+; vidIQ now 0 credits until 6 Jan)
- Animal-history outliers this month: Sergeant Stubby "An American Hero — A True Story" 7.2M (2:59!) and "A Homeless Stray Dog Snuck
  Into An Army Camp And Became A Real War Hero" 1.9M (Stubby again, 2:31): both titles name the animal's lowly start + a human rank.
  "THE STONE-THROWING CHIMP" 3M (Santino, 52 s); "This Chicken Lived 18 Months Without a Head" 1.6M (Mike, 39 s; ours exists);
  "Priests Told The Pope Satan Invented Coffee" 3.9M (34 s, human). Most other 300K+ hits are AI-meme cartoons, not history.
- Lesson: the winning animal titles = humble animal + human institution ("stray dog ... army camp ... war hero"). Our Nils/Tama titles
  already have that shape; keep it. Squire Explains (war Shorts, median 66K) still the model for E1 topics.

## Topic queue (fact-check again before scripting)
1. **Bamse, the navy dog who took the bus to fetch his sailors** (Norwegian ship in Scotland, WW2). Crew member 9 Feb 1940, own bus
   pass, military funeral 1944, PDSA Gold Medal 2006. Bus/knife/rescue stories rest on one book: say "the story goes".
2. **Santino** (fact-checked 22 Dec: Osvath 2009 Current Biology + Osvath & Karvonen 2012 PLoS ONE: hay heaps he carried out himself, 35 of 46 stones hidden, no display before hidden throws; castrated; shot after escaping Dec 2022). **BLOCKED: needs a rigged chimp model; none free outside Sketchfab, and the runs have no SKETCHFAB_TOKEN.** **Santino, the zoo chimp who stockpiled rocks to throw at visitors** (Furuvik Zoo, Sweden; studied 1997-2010, published 2009/2012):
   3M-view outlier this month. Line 1 as a choice: "This chimp planned an attack for hours before the zoo opened." Not fact-checked.
3. **Ham the chimp, the astronaut before the astronauts** (NASA, 31 Jan 1961). Not fact-checked.
4. **Winnipeg, the army bear who became Winnie-the-Pooh** (Canadian Army mascot, WW1, London Zoo). Not fact-checked.
5. **Unsinkable Sam, the ship's cat who survived three sinkings** (Bismarck, HMS Cossack, HMS Ark Royal, 1941). Disputed: say "the story goes".
Reserve: Pelorus Jack. After E2 (human topics, Squire/outlier-proven): Pope and "Satan's drink" coffee (3.9M), Cap Trafalgar disguised as
the enemy (560K), Jules Brunet (739K), Yamaguchi, Great Molasses Flood.

## Experiment in progress
- **E2 (animal-led stories), counted on YouTube uploads.** #1 = Soviet anti-tank dogs, 22 Dec (3D). Baseline 1,094 views / 51.4% engaged.
  WIN after 10 = median views > 1,500 OR median engaged > 62%. Otherwise back to E1 topics (Farnborough siblings first).
  **Early stop after 4:** median views < 900 AND median engaged < 50%.
  Confounds: post time (~23:30 vs baseline ~19:15; Stamford 21 Dec is the same-time human control) and style (3D, Karthik's E3 override).
- **E3 (3D style, Karthik's order, not under test but measured):** compare 3D vs 2D backlog Shorts posted in the same week at the same time.
  If 3D is >40% below the 2D Shorts after 4 each, flag it to Karthik in the report (do not revert on our own: his override).
- **STORY LOOP (every script):** 2-3 loops of STAKES -> BIG QUESTION -> HEAD FAKE -> REHOOK; label every sentence S/Q/H/R.
- Next, one at a time after E2: one unbroken shot for the first 6 s; open-question titles; 45-55 s length; post time (19:15 vs 23:30).

## Rules for the review
- Change ONE lever at a time; keep a change for at least 4 Shorts unless it is clearly worse (>40% below baseline).
- Data: Windsor `youtube` = views, engaged views, avg % viewed, curve (30-day trial window: log every Short here). Buffer list_posts with
  includeMetrics = backup views. Windsor `instagram`: media_views, media_reel_skip_rate, media_reel_avg_watch_time (ms).
  KPIs: engaged/views, then IG skip, then avg % viewed, then views @48h.
- If one Short beats the median by 2x, make the next Short in that slot a close sibling (topic type, hook shape, length).
- Levers in order: (1) hook wording + first frame, (2) topic mix [E2], (3) length, (4) post times, (5) voice, (6) title.
- Never: fake history, a style other than the current house style (3D since 21 Dec), a "send this to" CTA, > 2 YouTube posts/day,
  > 2 reels/day, touching the marble channel.

## Results log (newest first; YouTube = Windsor 21 Dec; IG = views / 3-s skip / avg watch s)
| Posted | Slot | Short | Views | Eng % | Avg % | IG | Notes |
|---|---|---|---|---|---|---|---|
| 12-27 00:05 (sched.) | reel 12-23 14:00 | Stubbs, the cat 'mayor' of Talkeetna (town has no mayor) (3D) | (pending) | | | (pending) | E2 (animal with a human JOB) + E3 (3D). 65.0 s. S1 'A cat ran this town for twenty years.' 8 words/2.5 s; reveal 'Talkeetna doesn't have a mayor' 26 s. Ends on 'Where's the mayor?' |
| 12-24 23:45 (sched.) | reel 12-23 11:00 | Chips, war dog: machine-gun nest, medals revoked, bit Eisenhower (3D) | (pending) | | | (pending) | E2 (animal with rank/medals shape) + E3 (3D). 67.2 s. S1 2.3 s, reveal 'One dog. Four prisoners.' 19 s |
| 12-22 23:30 (sched.) | reel 12-22 11:00 | Soviet anti-tank dogs (3D) | (pending) | | | (pending) | E2 #1, first 3D Short. Animal-as-weapon shape (risk) |
| (YT backlog) | reel 12-22 14:00 | Tama, stray cat -> stationmaster -> goddess | (pending) | | | (pending) | E2, 2D, 74.2 s. S1 2.7 s, reveal 13 s |
| (YT backlog) | reel 12-21 11:00 | Nils Olav, penguin knighted + made general | (pending) | | | 1,540 / 23% / 28 | E2, 2D, 78.6 s. 4 shares day 1 |
| (YT 12-23) | reel 12-19 11:00 | Sergeant Bill, goat put on trial (WW1) | (pending) | | | 1,866 / 22% / 30 | E2, 2D, 70.7 s. Best reel of the month |
| 12-21 23:25 | reel 12-18 11:00 | The axeman of Stamford Bridge (1066) | (<24 h) | | | 1,836 / 25% / 34 | Farnborough sibling (2x rule), 71.5 s. Same-time control for E2 |
| (YT reserve) | reel 12-18 14:00 | Gregor MacGregor sold a fake country | | | | 1,334 / 25% / 30 | 77.4 s |
| 12-20 23:17 | long-form | "6 Animals That Secretly Changed History" | 74 | | | - | 5:32. Used the 24 h slot |
| 12-18 to 12-20 | | (no YouTube Short) | 0 | | | | Runs failed on usage limits 19-20 Dec |
| 12-17 | 19:18 | HMS Farnborough, let a torpedo hit his own ship | **2,902** | 55 | 91 | 1,858 / 24% / 52 | E1 #6, 73 s. 2.65x median |
| 12-16 | 19:15 | Captain of Koepenick | 1,190 | 58 | 79 | 146 / 22% / 28 | E1 #5. Bio line -19% |
| 12-15 | 19:12 | Roy Sullivan, 7 lightning strikes | 1,234 | 53 | 66 | 132 / 25% / 20 | E1 #4. Bio line -14% |
| 12-14 | 19:00 | 300 Champions (Sparta vs Argos) | 1,632 | 56 | 65 | 353 / 29% / 32 | E1 #3. "Sparta won." -19% |
| 12-14 | 11:00 | Christmas Truce | 690 | 49 | 57 | 1,456 / 29% / 27 | E1 #2. "Not a..." -24% |
| 12-09 | 11:00 | Capybara declared a fish | 1,223 | 59 | 78 | 1,640 / 20% | E1 #1, 63 s |
| 12-01 to 12-08 | both | Itter 1,141 / Pigeon 106; Garbo 1,108 / Cat Drop 251; Gustav 1,236 / Tsavo 1,325; Ghost Army 1,185 / Pickles 512; Alkemade 1,094 / Rabbits 487; Starling 1,285 / Hanno 1,087; Byron 1,055 / Caligula 897 | | 37-61 | | | engaged: Pigeon 49, Cat Drop 44, Pickles 61, Starling 37 |
| 11-24 to 11-30 | | Smoky 1,583 (59%), Simon 1,332 (37%), Bat bomb 1,082 (62%), Baboon 1,051 (55%), Pig 943 (61%), Cher Ami 293, Reckless 283 | | | | | |
| earlier | 11:00 | Kentucky meat shower 2,681 (80%), Lal Bihari 2,638 (67%), Lawn chair 1,883 (62%) | | | | | all-time best three |

## Decisions log
- 2026-12-22 (night review): **No lever change: no new YouTube data** (0 Shorts with 24 h of data since Farnborough; Stamford posted
  23:25 last night). (1) YouTube order fixed to alternate the 2D backlog with new 3D builds (23 Dec Bill, 24 Dec newest 3D) so the 3D
  override can be measured in the same week, and the 4-Short backlog keeps YouTube shipping through 26 Dec while 3D builds take their
  time (shipping lost 3 days 18-20 Dec; Farnborough added only +22 views on day 5, so lost days are never recovered). (2) Flagged that
  engine/src/videos/dogs was never committed; every 3D build must commit its source. (3) Flagged tonight's anti-tank dogs as the
  animal-as-weapon shape that made this month's bottom 3, so its result is not read as a verdict on E2. (4) Topic queue: Nils/Tama done;
  added Santino (3M outlier this month) and Unsinkable Sam; Pope/coffee (3.9M) queued for after E2. (5) Long-form at 74 views in a day:
  not repeated. No trigger changes.
- 2026-12-21: Shipping + 2x rule: Stamford (Farnborough sibling) moved ahead of Bill; script section = the Farnborough template; first run
  of the day schedules that night's YouTube post; YouTube time ~23:25 forced by the long-form + Buffer's rolling 24 h limit.
- 2026-12-21 (Karthik): 3D Sketchfab style becomes the standard for every new Short (override at top).
- 2026-12-18: STORY LOOP rule added. E1 closed, KEPT (median 1,199 views, 55% engaged vs 1,082 / 50%). E2 (animals, Karthik's choice)
  started, early stop after 4. Name/biography line banned as a line of its own.
- 2026-12-17: E2 decided from YouTube Studio (top 4 of 90 days all animal). YouTube = one post a day. Ending rule: outcome goes last.
- 2026-12-16: "Not a X. Not a Y." lines banned. 12-15: "Ship every slot" = lever #1. 12-10: animal heroes dropped (reversed 17 Dec).
- 2026-12-09: E1 started: the swipe-away in the first seconds is the bottleneck. Sentence 1 <= 9 words / <= 3 s.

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
