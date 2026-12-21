# Nuke In Action: live growth strategy

> **OVERRIDE (21 Dec 2026, Karthik): every new Short is made in the 3D Sketchfab style (section "3D Sketchfab Shorts are the standard" at the bottom) — NOT the flat 2D cartoon house style. Zero mistakes; never cut quality or cost. Reference build: engine/src/videos/dogs. Voice: ElevenLabs MCP (Declan Sage). If you cannot reach that quality in this run, do not post a lesser video: post nothing and say so.**

The daily review task rewrites this file. Both Short runs (11:00 and 19:00 IST) read it FIRST. Where it
differs from RUNBOOK.md or the run's own prompt, this file wins.

## Current levers (what the next Shorts must do)
### A. Ship first. YouTube = ONE post a day at ~23:25 IST, from the finished backlog.
- **18, 19 and 20 Dec had NO Short on YouTube** although 4 finished Shorts were waiting (both runs died on usage limits 19-20 Dec).
  So: **whichever run starts first each day schedules THAT NIGHT's YouTube post in its first 5 minutes, before any research or
  building.** The other run checks Buffer and skips it if it is already scheduled.
- Why 23:25: Buffer refuses a third YouTube post in any rolling 24 h, counted over BOTH YouTube channels. The long-form went out
  20 Dec 23:17 IST, and the marble channel (6b0942f78541f09ecbbecb42, never touch it) posts ~14:20 IST and creeps +5 min a day.
  dueAt = our previous YouTube sentAt + 24 h + 5 min (21 Dec: **23:25 IST**; 22 Dec: ~23:30). Before scheduling, list_posts for both
  channels: if 2 posts would sit inside the 24 h before dueAt, move dueAt later. Check the post after its due time.
- **YouTube order:** 21 Dec = **Stamford Bridge** (2x rule: closest sibling of Farnborough). 22 Dec = **Sergeant Bill** (E2 #1).
  From 23 Dec = the newest finished ANIMAL Short (E2). Reserve if none is ready: MacGregor, then Barb (Buffer 6b209af848a3319c550e3d6a).
- **Stamford text:** file videos/stamford-bridge-axeman.mp4, title "How One Viking Held a Bridge Against an Entire Army (1066)".
  Description: "In September 1066 a lone Viking with an axe is said to have held Stamford Bridge against King Harold's army until three in the
  afternoon. The story comes from medieval chroniclers, and some historians doubt it. #history #vikings #1066 #stamfordbridge #medieval
  #militaryhistory #shorts Music: "Death and Axes" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- **Sergeant Bill text:** file videos/sergeant-bill-goat-trial.mp4, title "The Army Put This Goat on Trial for Eating Its Paperwork".
  Description: "In WW1 the 5th Canadian Battalion's goat mascot, Sergeant Bill, ate the battalion's list of soldiers and was court-martialled. He was
  smuggled to France in an orange crate, reportedly butted three men into a trench seconds before a shell landed, was gassed and wounded, guarded a German
  prisoner in a shell crater, and came home to Broadview, Saskatchewan with three medals. #history #ww1 #sergeantbill #goat #animalsinwar #canadianhistory
  #weirdhistory #shorts Music: "Fig Leaf Times Two" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- **MacGregor text (reserve):** file videos/macgregor-fake-country.mp4, title "The Scammer Who Sold a Fake Country (and 250 People Moved There)".
  Description: "In 1822 Gregor MacGregor sold land, banknotes and government jobs in Poyais, a Central American country that did not exist.
  About 250 settlers sailed there and found jungle; more than half of them died. He tried it again in France and was never convicted. #history
  #gregormacgregor #poyais #scam #truestory #weirdhistory #shorts Music: "Theme for Harold (var. 1)" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- **Nils Olav text (E2, finished 21 Dec, reel 21 Dec 11:00):** file videos/nils-olav-penguin-general.mp4, title "Norway's Army Knighted a Penguin (Then Made Him a General)".
  Description: "Since 1972 the Norwegian King's Guard has kept a king penguin at Edinburgh Zoo as its mascot, and promoted him every few visits. When the first Nils Olav died
  in 1987, a lookalike took his name and rank. He was knighted in 2008, and the third Nils Olav became a major general in 2023. #history #penguin #nilsolav #norway
  #edinburghzoo #animalsinwar #weirdhistory #shorts Music: "March of the Spoons" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- **Tama text (E2, finished 21 Dec, reel 22 Dec 14:00):** file videos/tama-stationmaster-cat.mp4, title "A Dying Railway Hired a Stray Cat (Then Made Her an Executive)".
  Description: "In 2007 Japan's struggling Kishigawa line made Tama, a stray calico, stationmaster of Kishi Station, paid in cat food. Passengers came back, tourists
  followed, a governor knighted her, the railway made her an executive, and one study credited her with 1.1 billion yen. After a Shinto funeral in 2015 she was
  enshrined as a goddess, and a cat still holds the job. #history #cat #tama #japan #stationmaster #animals #weirdhistory #shorts Music: "Two Finger Johnny" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- **Instagram:** 2 reels a day, 11:00 and 14:00 IST. Every finished Short is ALREADY on Instagram (last reel 19 Dec), so reels need NEW builds.
  If only one Short gets built in a day, it takes the 11:00 reel (11:00 reels: 1,836-1,866 views; 14:00 reels mostly 130-353).
- **Each run builds ONE new animal Short** (reel: 11:00 run -> tomorrow 11:00, 19:00 run -> tomorrow 14:00) and writes its ready YouTube text
  (file, title, description, music credit) into this section. Reuse sets (engine/src/videos/*). Commit claim + script in the first 45 min.

### B. Topic: animals only (E2, the lever under test)
- Every NEW Short is an "unbelievable animal history" story (Karthik's decision, 10 YouTube uploads). The ANIMAL is the main character in the
  title, HEADER and frame 0, and it must DO something. Prefer an animal with a human JOB, RANK or TRIAL (Stubby 7,312, Wojtek 3,805, Acoustic
  Kitty 2,001). Avoid animal-as-cargo/tool stories where humans decide (Pigeon 106, Cat Drop 251, Reckless 283 = this month's bottom 3).
- Deadpan jokes about the human system ("technically, he outranked the guy who smuggled him in").

### C. Script shape = the Farnborough template (2.6x the median; 91% avg viewed, best curve we have)
- **Line 1 = a deliberate, insane CHOICE, <= 9 words, <= 3 s** ("This captain let a torpedo hit his own ship."). A choice beats a fact:
  the viewer needs the WHY. Frame 0 = that action already moving; first caption word from frame 0; first spoken word within 0.3 s.
- **Lines 2-4 (3-13 s) = three new visible events, no explanation** (crew rows off in fake panic -> U-boat creeps in -> men hidden by guns).
- **Line 5 (~13-15 s) = the reveal / first head fake** ("This rusty old cargo ship was a trap."). Only AFTER it may name, place and year
  appear, inside a line that answers "why" - never a line of its own. Name/biography lines cost every time: Koepenick lost 19% on
  "Wilhelm Voigt was fifty seven, broke..." (12-22 s), Smoky -30%, Champions -22%, Sullivan -14%.
- **Middle = a ticking stake** ("For twenty minutes, nobody fired a shot.") then the payoff.
- **End = outcome, then ONE line that reopens the story** ("Four months later, in another ship, he did it again."). Never settle who won
  before the last 20 s (Champions -19% after "Sparta won.").
- Keep the STORY LOOP labels (S/Q/H/R per sentence, see Experiment). **Pre-render check (mandatory):** print lines 1-6 with times from
  words.json; rewrite any line with "was a", "her/his name was", "in <place>", "Not a", "had a problem", "wanted", "it started", "back in",
  a bare year, or a description. Paste it in the commit message.

### D. Unchanged
- 65-80 s, 2-3 twists, no CTA. HEADER (<= 8 words) + word-by-word captions. Real music via voice/music/pick.py. Title concrete, copied in
  shape from the most-viewed video on the topic (Farnborough's title is Squire Explains' 664K title almost word for word).

## What the data says (21 Dec, 02:00 IST; Windsor to 20 Dec)
- **Farnborough broke out: 2,880 views (2.6x the median), 55% engaged, 91% avg viewed, 69 s avg watch** - best Short since 13 Nov.
  Its curve (1/5/10/20/30/50/80/end): 1.67 / 1.28 / 1.16 / 1.06 / 0.96 / 0.87 / 0.82 / 0.67, relative to similar videos 0.69-0.90.
  Only real dips: 25-33% (line 5, the name+date line) and the last 10% (the closing lines). Engaged % was only 55%: what it won on
  is holding people past 20 s (0.96 at 30% vs 0.68-0.81 for the others).
- **Koepenick: 1,189 views, 58% engaged, 79% avg viewed.** Curve 1.56 / 1.31 / 1.13 / 0.95 / 0.81 / 0.73 / 0.67 / 0.59. Loses at 5-8 s
  ("took the city's cash, and signed a receipt" is an outcome given too early) and 12-22 s (the biography line + "Germany, 1906").
  Relative retention 0.59 at 13 s, 0.95 at the end: the ending order works, the 2nd-4th lines are the leak.
- 30-day median (27 Shorts with a real feed test, 22 Nov-17 Dec): **1,094 views, 51.4% engaged**; 2x = 2,188. The 5 E1-rule Shorts since
  14 Dec: median 1,233 views (+13%), 55-58% engaged except Truce (49%).
- Top 3: Farnborough 2,880, Champions 1,631, Smoky 1,583: war/conflict, 73-75 s, evening slot, line 1 = an impossible choice or result.
  Bottom 3: Pigeon 106, Cat Drop 251, Reckless 283 (44-49%): animal as a military tool, opened on context.
- Traffic, last 7 days: Shorts feed 95%, search 3%. Views still come on day 1-2: shipping days = views.
- **Instagram:** Sergeant Bill reel 1,866 views, 21.7% skip, 30 s avg watch = best reel of the month (E2's first signal is positive);
  Stamford 1,836 / 25%; Farnborough 1,858 with 52 s avg watch. MacGregor at 14:00 got 1,334, the first 14:00 reel over 400 since Tsavo.
- **Lost output:** 0 YouTube Shorts 18-20 Dec, 0 reels 20-21 Dec. That costs more views than any lever.

## Competitor scan (vidIQ has 0 credits until 6 Jan 2027; last scan 15 Dec from vidIQ's public page)
- Squire Explains (45 Shorts since 4 Nov, median 66K): "How One Man Held a Bridge Against an Entire Army" 1.35M, "Who Really Won the Battle of
  the 300 Champions?" 881K, "The REAL Last Samurai Was French" 739K, "The Captain Who LET a Torpedo Hit His Ship" 664K, "How a Warship
  Disguised Itself as the Enemy" 560K. Our copies of its stories: Champions 1,631 and Farnborough 2,880, our two best of the month.
  No animal titles there. Its own remake of the bridge story got 55K vs 1.35M: never remake one of our stories.
- Hook study of 46 animated Shorts with 60M+ views: 43 move in the first second; 16 of 18 explainers hold ONE shot for the first 6 s (E3 candidate).

## Topic queue (fact-check again before scripting; vidIQ empty, so no view counts)
1. ~~Nils Olav~~ DONE 21 Dec (11:00 run). Next: **Tama** below. (was: Nils Olav, the penguin who is a major general (Norwegian King's Guard, Edinburgh Zoo). Line 1 as a choice: "Norway's army promoted
   a penguin to general." Checked: lance corporal 1972, sergeant 1987, knighted 2008 with ~130 guardsmen on parade, brigadier 2016, major general
   21 Aug 2023. Skip "third-highest rank", "named after King Olav" and that man's 1961 rank. Check how many penguins have held the name.
2. ~~Tama~~ DONE 21 Dec (19:00 run, reel 22 Dec 14:00). (was: **Tama, the cat who became a railway executive** (Japan). Stationmaster 5 Jan 2007, executive officer 2011, paid in cat food, passengers
   1.92M -> 2.27M, Shinto funeral, made a goddess Aug 2015. Say "credited with" saving the line.
3. **Bamse, the navy dog who took the bus to fetch his sailors** (Norwegian ship in Scotland, WW2). Crew member 9 Feb 1940, own bus pass,
   military funeral 1944, PDSA Gold Medal 2006. The bus, knife and rescue stories rest on one book: say "the story goes".
4. **Ham the chimp, the astronaut before the astronauts** (NASA, 1961). Not fact-checked yet.
5. **Winnipeg, the army bear who became Winnie-the-Pooh** (Canadian Army mascot, WW1, London Zoo). Not fact-checked yet.
Reserve animals: Pelorus Jack, Paul the octopus. Soviet anti-tank dogs LAST (dogs die; wrong tone).
After E2 / Farnborough siblings (deception and traps, all Squire-proven): Cap Trafalgar disguised as the enemy (560K), Jules Brunet (739K),
Yamaguchi, Great Molasses Flood. None fact-checked.

## Experiment in progress
- **E2 (from 18 Dec): animal-led stories.** Counts YouTube uploads only; #1 = Sergeant Bill, 22 Dec. Baseline: 1,094 views, 51.4% engaged.
  WIN after 10 = median views > 1,500 OR median engaged > 62%. Otherwise back to E1 topics (war/absurd, Farnborough siblings first).
  **Early stop after 4:** median views < 900 AND median engaged < 50%.
  Confound: E2 posts at ~23:25 IST, the baseline at ~19:15. Stamford (21 Dec, 23:25) is the same-time control for a human story.
- **STORY LOOP (every script, from 18 Dec; Karthik's reference reel).** 2-3 cascading loops of 4 beats: STAKES (a character to root for + something
  at risk) -> BIG QUESTION (never answered in the same sentence) -> HEAD FAKE (expect A, snap to B) -> REHOOK (the next question within one
  sentence; the final loop ends on its head fake). Label every sentence S/Q/H/R in a story.ts comment; a loop with no H, or more than one sentence
  between H and the next R, is rewritten. Farnborough is the model: S/Q lines 1-4, H line 5 ("was a trap"), R line 6-7, H line 13, end H line 18.
- Next, one at a time after E2: one unbroken shot for the first 6 s; open-question titles; 45-55 s length; post time (19:15 vs 23:25).

## Rules for the review
- Change ONE lever at a time; keep a change for at least 4 Shorts unless it is clearly worse (>40% below baseline).
- Data: Buffer list_posts with includeMetrics = YouTube views (refreshed ~daily). Windsor `youtube` = engaged views, avg % viewed and the curve
  (TRIAL, last 30 days only: log every Short here in time). Windsor `instagram`: media_views, media_reel_skip_rate, media_reel_avg_watch_time.
  KPIs: engaged/views, then IG skip, then avg % viewed, then views @48h.
- If one Short beats the median by 2x, make the next Short in that slot a close sibling (topic type, hook shape, length).
- Levers in order: (1) hook wording + first frame, (2) topic mix [E2], (3) length, (4) post times, (5) voice, (6) title.
- Never: fake history, a different art style, a "send this to" CTA, > 2 YouTube posts/day, > 2 reels/day, touching the marble channel.

## Results log (newest first; YouTube = Windsor 20 Dec; IG = views / 3-s skip / avg watch s)
| Posted | Slot | Short | Views | Eng % | Avg % | IG | Notes |
|---|---|---|---|---|---|---|---|
| (YT: backlog, E2) | reel 12-22 14:00 | Tama, the stray cat made stationmaster, executive, goddess | (pending) | | | (pending) | E2 (animal with a JOB + RANK), 74.2 s, Farnborough template: S1 2.7 s (choice), reveal "last hope" 13 s, name/year at 22 s, ends "It still goes to a cat." Music Two Finger Johnny |
| (YT: backlog, E2) | reel 12-21 11:00 | Nils Olav, the penguin knighted + made major general | (pending) | | | (pending) | E2 #2-4 (animal with a RANK), 78.6 s, Farnborough template: S1 2.5 s, reveal at 14.7 s, end on 'still ranks above'. Music March of the Spoons |
| (YT: 22 Dec ~23:30) | reel 12-19 11:00 | Sergeant Bill, the goat put on trial (WW1) | (pending) | | | 1,866 / 22% / 30 | E2 #1, 70.7 s. S1 1.6 s; outcome at 65 s, list joke last; comedy music. Best reel of the month |
| (YT: 21 Dec 23:25) | reel 12-18 11:00 | The axeman of Stamford Bridge (1066) | (pending) | | | 1,836 / 25% / 34 | 2x sibling of Farnborough, 71.5 s. Model 1.35M. Same-time control for E2 |
| (YT: reserve) | reel 12-18 14:00 | Gregor MacGregor sold a fake country | (pending) | | | 1,334 / 25% / 30 | 77.4 s. Best 14:00 reel since Tsavo |
| 12-20 23:17 | long-form | "6 Animals That Secretly Changed History" | (pending) | | | - | 5:32, Karthik-approved. Used the 24 h slot, so no Short until 21 Dec 23:18 |
| 12-18 to 12-20 | | (no YouTube Short; no reels 20-21 Dec) | 0 | | | | Backlog not posted 18 Dec; runs failed on usage limits 19-20 Dec |
| 12-17 | 19:18 | HMS Farnborough, let a torpedo hit his own ship | **2,880** | 55 | 91 | 1,858 / 24% / 52 | E1 #6, 73 s. 2.6x median. Small dips only at line 5 (name+date) and the end |
| 12-16 | 19:15 | Captain of Koepenick | 1,189 | 58 | 79 | 146 / 22% / 28 | E1 #5, 73 s. -12% at 5-8 s, -19% at 12-22 s (bio line); ending held (rel. 0.95) |
| 12-15 | 19:12 | Roy Sullivan, 7 lightning strikes | 1,233 | 53 | 66 | 132 / 25% / 20 | E1 #4, 70 s. -14% on the "park ranger" bio line |
| (not on YT) | reel 12-15 11:00 | USS Barb sank a train | (reserve) | | | 130 / 38% / 15 | 76.8 s |
| 12-14 | 19:00 | 300 Champions (Sparta vs Argos) | 1,631 | 57 | 65 | 353 / 29% / 32 | E1 #3, 75 s. -22% on the farmland line, -19% at "Sparta won." |
| 12-14 | 11:00 | Christmas Truce (WW1 football) | 689 | 49 | 57 | 1,456 / 29% / 27 | E1 #2, 70 s. -24% on "Not a...", -26% on the date line |
| 12-10 to 12-13 | both | (nothing posted) | 0 | | | 0 | 8 slots missed |
| 12-09 | 11:00 | Capybara declared a fish | 1,223 | 59 | 78 | 1,640 / 20% | E1 #1, 63 s |
| 12-08 | both | Castle Itter / Project Pigeon | 1,141 / 106 | 51 / 49 | 45 / 48 | 1,282 / 172 | Pigeon = worst of the month |
| 12-07 | both | Garbo / RAF Cat Drop | 1,108 / 251 | 53 / 44 | 88 / 55 | 182 / 146 | |
| 12-05 | both | Gustav / Tsavo | 1,236 / 1,324 | 51 / 51 | 68 / 64 | 1,691 / 1,802 | |
| 12-04 | both | Ghost Army / Pickles | 1,185 / 512 | 45 / 61 | 76 / 42 | 1,685 / 62 | |
| 12-03 | both | Alkemade / Napoleon rabbits | 1,094 / 487 | 51 / 48 | 72 / 92 | 155 / 18 | |
| 12-02 | both | Mozart starling / Hanno | 1,285 / 1,086 | 37 / 45 | 86 / 68 | 17 / 206 | |
| 12-01 | both | Byron bear / Caligula | 1,055 / 897 | 45 / 46 | 118 / 54 | 227 / 181 | |
| 11-24 to 11-30 | | Smoky 1,583 (59%), Simon 1,332 (37%), Bat bomb 1,082 (62%), Baboon 1,051 (55%), Pig 943 (61%), Cher Ami 293, Reckless 283 | | | | | |
| earlier | 11:00 | Kentucky meat shower 2,681 (80%), Lal Bihari 2,638 (67%), Lawn chair 1,883 (62%) | | | | | all-time best three |

## Decisions log
- 2026-12-21 (night review): **Shipping + 2x rule; E2 unchanged.** (1) Farnborough = 2,880 views, 2.6x the 1,094 median, so the next YouTube
  Short is its closest finished sibling, Stamford Bridge (one man vs an army, Squire 1.35M model), tonight 23:25; Sergeant Bill (E2 #1) moves
  to 22 Dec. (2) Script section rewritten as the Farnborough template (deliberate choice in line 1, three unexplained events, the reveal at
  ~14 s, name/date only after it), because its curve held 0.96 at 30% vs 0.68-0.81 for every other Short. (3) Whichever run starts first
  schedules that night's YouTube post before building: 3 YouTube days were lost 18-20 Dec with 4 finished Shorts waiting (runs died on usage
  limits 19-20 Dec). (4) YouTube time moves 19:20 -> ~23:25 IST, forced by the long-form's 20 Dec 23:17 post and Buffer's rolling 24 h limit;
  no trigger change needed (the 19:00 run fires 13:17). Logged as a confound for E2. Topic lever, length, voice and titles unchanged.
- 2026-12-20 23:17 IST: long-form "6 Animals That Secretly Changed History" posted (Karthik approved; Buffer 6b2814a71ade8fa540b0b80b).
- 2026-12-18: STORY LOOP rule added for every script (Karthik's reference reel). E1 closed, KEPT (4 Shorts: median 1,199 views, 55% engaged
  vs 1,082 / 50%). E2 (animals, Karthik's choice) started, with an early stop after 4. The name/biography line banned as a line of its own.
- 2026-12-17: E2 decided from YouTube Studio (top 4 of 90 days all animal, 2-7K views, 70-79% stayed). YouTube = one post a day (shared Buffer limit).
  Ending rule: the outcome goes last.
- 2026-12-16: "Not a X. Not a Y." lines banned (Truce). The 11:00 run works a day ahead.
- 2026-12-15: "Ship every slot" made lever #1 after 8 of 10 slots were missed 10-13 Dec.
- 2026-12-10: animal-hero topics dropped (5 Shorts at 219-512 views); REVERSED 17 Dec by E2.
- 2026-12-09: E1 started: the swipe-away in the first seconds is the bottleneck. Sentence 1 <= 9 words / <= 3 s.

## 21 Dec 2026 — 3D Sketchfab Shorts are the standard (E3)
- Karthik: "zero mistakes", "don't make lame videos to cut cost". New Shorts are full 3D (Remotion + three.js): real CC-BY/CC0 Sketchfab models, lively world (fog, snow, fire, lights), smooth moving cameras, no cost-cutting. Engine: engine/src/videos/dogs (reference build).
- Voice: ElevenLabs MCP, "Declan Sage" voice_id kqVT88a5QfII1HNAEPTJ, model eleven_v4, 1 take. Word timings via faster-whisper -> words.json drives cuts/captions.
- Lessons: tanks must drive laterally with a tracking camera (creeping toward a fixed camera reads as "enlarging"); soldiers need looping/ping-pong idle clips, frustumCulled=false; keep cameras out of geometry; per-shot fog override.
- Render CONC=1, ~1h40 for 1433 frames @1080x1920. Check contact sheet before posting.
- Credits in every description: music (Kevin MacLeod CC BY) + model creators. Sketchfab token only via env SKETCHFAB_TOKEN, never committed.
- Posted: Soviet anti-tank dogs -> YouTube 22 Dec 23:30 IST, Instagram 22 Dec 11:00 IST.

### 3D model sources (not only Sketchfab) — Karthik 21 Dec 2026
Use ANY free source, including individual creators who give models away. Order: look at several sources and pick the best-looking, rigged/animated model, not the first hit.
- Reachable from the shell (checked 21 Dec): quaternius.com (CC0 packs), polyhaven.com (CC0 models + HDRIs + textures), opengameart.org (per-item licence), github.com (free model repos, glTF sample models).
- Blocked from the shell (403, use WebSearch/WebFetch to find, ask nothing, fall back to others): poly.pizza, kenney.nl, 3d.si.edu (Smithsonian, CC0), Sketchfab only via API token.
- Also search: itch.io free asset packs, Mixamo (free rigs/animations), NASA 3D resources, Blendswap, Free3D, creators' own GitHub/portfolio pages.
- Licence rule: only CC0, CC-BY, or an explicit "free for commercial use" grant. NEVER NonCommercial/NoDerivatives or "personal use only". Record the licence URL, creator and source in the video description credits and in credits.md next to the build.
- Convert to .glb (Blender/gltf-transform if needed), check scale/orientation/animations in a still before building shots.
