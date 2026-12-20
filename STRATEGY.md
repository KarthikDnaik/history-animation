# Nuke In Action: live growth strategy

The daily review task rewrites this file. Both Short runs (11:00 and 19:00 IST) read it FIRST. Where it
differs from RUNBOOK.md or the run's own prompt, this file wins.

## Current levers (what the next Shorts must do)
### A. YouTube has ONE slot a day for us: 19:20. Spend it on the best finished video.
Buffer refuses a third YouTube post in any rolling 24 h, counted over ALL YouTube channels in the account (fits every post since 15 Dec;
tested 17 Dec: our 11:06 post failed, the same post went out at 19:18). The marble channel uses one at ~14:10: never move, delete or
displace it. Instagram is unaffected: 2 reels a day.
- **YouTube order, one a day, 2-3 min after the previous day's sentAt (17 Dec = 19:18):**
  - **18 Dec ~19:20 = Stamford Bridge** (text below). The 18 Dec 19:00 run schedules it at the START of its run.
  - **From 19 Dec = the newest finished ANIMAL Short (E2).** 19 Dec = the one the 11:00 run builds tonight; after that, each day the
    unposted animal Short with the strongest first line.
  - **Reserve, only if no animal Short is ready:** MacGregor (text below), then Barb (Buffer 6b209af848a3319c550e3d6a).
- **Stamford Bridge text:** file videos/stamford-bridge-axeman.mp4, title "How One Viking Held a Bridge Against an Entire Army (1066)".
  Description: "In September 1066 a lone Viking with an axe is said to have held Stamford Bridge against King Harold's army until three in the
  afternoon. The story comes from medieval chroniclers, and some historians doubt it. #history #vikings #1066 #stamfordbridge #medieval
  #militaryhistory #shorts Music: "Death and Axes" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- **Sergeant Bill text (YouTube 19 Dec ~19:20, the first E2 Short):** file videos/sergeant-bill-goat-trial.mp4, title "The Army Put This Goat on Trial for Eating Its Paperwork".
  Description: "In WW1 the 5th Canadian Battalion's goat mascot, Sergeant Bill, ate the battalion's list of soldiers and was court-martialled. He was
  smuggled to France in an orange crate, reportedly butted three men into a trench seconds before a shell landed, was gassed and wounded, guarded a German
  prisoner in a shell crater, and came home to Broadview, Saskatchewan with three medals. #history #ww1 #sergeantbill #goat #animalsinwar #canadianhistory
  #weirdhistory #shorts Music: "Fig Leaf Times Two" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0". Reel already scheduled 19 Dec 11:00 (Buffer 6b248e784487d8c9691414ad).
- **MacGregor text (reserve):** file videos/macgregor-fake-country.mp4, title "The Scammer Who Sold a Fake Country (and 250 People Moved There)".
  Description: "In 1822 Gregor MacGregor sold land, banknotes and government jobs in Poyais, a Central American country that did not exist.
  About 250 settlers sailed there and found jungle; more than half of them died. He tried it again in France and was never convicted. #history
  #gregormacgregor #poyais #scam #truestory #weirdhistory #shorts Music: "Theme for Harold (var. 1)" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- **Before any YouTube post:** list_posts for BOTH YouTube channels (6b056f098541f09ecb880bf8, 6b0942f78541f09ecbbecb42), last 24 h.
  Already 2 sent = it will fail, do not schedule. Never more than 2 of ours a day. Check the post AFTER its due time.
- **11:00 run:** builds TOMORROW's 11:00 reel (Instagram). Do NOT schedule it on YouTube: write its ready YouTube text (file, title,
  description, music credit) into this section, so the next 19:00 run can schedule it.
- **19:00 run:** first schedule tonight's YouTube post (order above). Then build its new Short: reel tomorrow 14:00, and write its ready
  YouTube text here too.
- Reuse sets (engine/src/videos/*). Commit claim + script in the first 45 min; start the render by T-4 h.

### B. Topic: animals only (E2, the lever under test)
- **Every NEW Short, both slots, is an "unbelievable animal history" story** (10 Shorts, from 18 Dec; Karthik's decision from YouTube Studio).
- The ANIMAL is the main character in the title, the HEADER and frame 0, and it must DO something. Not a human name in the title.
- **Prefer an animal that gets a human JOB, RANK or TRIAL** (sergeant, spy, stationmaster, general). Three of the channel's top 4 are this
  (Stubby the sergeant 7,312, Wojtek the soldier bear 3,805, Acoustic Kitty the spy 2,001). Avoid stories where the animal is cargo or a
  tool and humans do the deciding: Cat Drop 251, Pigeon 106. A hint, not proof: Reckless was a sergeant too (283).
- Deadpan jokes about the human system ("technically, he outranked the guy who smuggled him in"), like Stubby.

### C. Opening (rules from E1, kept)
- Frame 0 = the peak action already moving; first caption word visible from frame 0; first spoken word within 0.3 s.
- **Sentence 1 = one complete absurd claim, <= 9 words, <= 3.0 s.** Sentence 2 (3-8 s) = a NEW EVENT. Sentences 3-4 (5-15 s) = proof or
  the next event. No date, place, cause, backstory or description before ~17 s.
- **Never give the name or biography a line of its own, at any time.** Put name, place and year INSIDE a line where something happens
  ("In 1916 they put Bill on trial for it"). Cost of such lines: Smoky -30% ("Her name was Smoky. A soldier found her..."), Champions
  -22% ("Sparta and Argos wanted..."), Sullivan -14% ("Roy Sullivan was a Virginia park ranger, and he still holds the world record").
- **Pre-render check (mandatory):** print script lines 1-6 with times from words.json. Rewrite any line with "was a", "her/his name was",
  "in <place>", "Not a", "had a problem", "wanted", "it started", "back in", "made a deal", a bare year, or a description. Paste it in
  the commit message. No mid-video re-setups.

### D. Ending
- **Never settle the story (who won, who was caught, how it ended) until the LAST line.** Order the last 20 s: twist -> bigger twist ->
  outcome. Champions lost 19% right after "Sparta won."; Sullivan, whose bear and joke come last, kept 0.49 to the end (Champions 0.41).

### E. Unchanged
- 65-80 s, 2-3 twists, no CTA. HEADER (<= 8 words) + word-by-word captions. Real music via voice/music/pick.py. Title concrete,
  modelled on the most-viewed videos on the topic.

## What the data says (18 Dec, 02:00 IST; Windsor runs to 15 Dec)
- **The bottleneck is still the first 20 s.** Sullivan's retention relative to similar videos is only ~0.40-0.45 at 14-25% of the video, then
  0.75+ from 70% on. Smoky has the same shape (0.46 -> 0.92). People who pass ~20 s stay; we lose them before that.
- Curves (1% / 5% / 10% / 20% / 30% / 50% / 80% / end): Sullivan 1.47 / 1.17 / 0.97 / 0.82 / 0.68 / 0.60 / 0.54 / 0.49. Smoky 1.28 /
  1.20 / 1.06 / 0.74 / 0.65 / 0.56 / 0.50 / 0.35. Champions 1.39 / 1.15 / - / 0.74 / - / 0.63 / 0.55 (83%) / 0.41.
- 30-day median (26 Shorts with a real feed test, 20 Nov-15 Dec): 1,089 views, 51% engaged. 2x = 2,177: no Short reached it.
- **Animals vs humans, same 26:** 17 animal Shorts = median 1,051 views, 49% engaged, 6 of them under 600. 9 human Shorts = 1,176, 51%,
  none under 600. The Studio animal hits (2,001-7,312 views) were all uploaded before 20 Nov, so E2 must prove itself on NEW uploads.
- Top 3: Lawn chair 1,885 (62%), Champions 1,624 (57%), Smoky 1,583 (59%): line 1 is a finished, impossible-sounding fact.
  Bottom 3: Pigeon 106, Cat Drop 251, Reckless 283 (44-49%): all animal + military, opened on context.
- Views come in one day: Sullivan got all 1,176 on day 1, Champions 87 on day 2. So views = slots shipped x how the first hours hold.
- Traffic sources: empty from Windsor again (last good reading: 94% Shorts feed, 4% search).
- **Instagram pushes about one reel a day.** On all 6 two-reel days since 5 Dec, at most one passed 400 views. The 11:00 reel passed 1,200 on
  5 of 7 days (Farnborough 1,856, best since 24 Nov); the 14:00 reel on 1 of 7 (Tsavo; the others 62-353). Skip rate does not explain it. So the 11:00
  reel matters most; nothing to change now.

## Competitor scan (vidIQ has 0 credits until 6 Jan 2027; source = vidIQ's public page, as of 15 Dec)
- Squire Explains, 45 Shorts since 4 Nov, page median 66K: "How One Man Held a Bridge Against an Entire Army" 1.35M, "Who Really Won the Battle of
  the 300 Champions?" 881K, "The REAL Last Samurai Was French" 739K, "The Captain Who LET a Torpedo Hit His Ship" 664K, "How a Warship
  Disguised Itself as the Enemy" 560K. **No title is about an animal**, so E2 has no competitor proof from this channel.
- Its remake of the bridge story 5 days later ("How Did One Viking Hold a Bridge Against an Army?") got 55K vs 1.35M: never remake a story.
- Hook study of 46 animated Shorts with 60M+ views (cleancapture.co.uk; winners only, and 12 of its 18 explainers are one channel): 43 of 46
  already move in the first second, and 16 of 18 explainers hold ONE unbroken shot for the first 6 s. We cut about every 2 s. Candidate E3.

## Topic queue (no view counts found for these, vidIQ being empty: bets chosen for fit. Fact-check each again before scripting)
1. [DONE 18 Dec, reel 19 Dec 11:00] **Sergeant Bill, the goat court-martialled for eating the paperwork** (Canada, WW1). Closest sibling of Stubby. Hook: "The
   army put a goat on trial." Checked (Wikipedia, CBC): mascot of the 5th Battalion, smuggled to England against orders, rank of sergeant, ate
   the battalion's personnel roll, court-martialled twice, wounded, 1914 Star + two more medals, went home to his owner; stuffed, now in
   Broadview museum. Say "reportedly" for: hearing shells early, butting men into a trench, cornering three enemy guardsmen. Skip his death year.
2. [19:00 run, 18 Dec] **Nils Olav, the penguin who is a major general** (Norwegian King's Guard, Edinburgh Zoo). Hook: "Norway promoted a
   penguin to major general." Checked (Wikipedia, Guinness): lance corporal 1972, sergeant 1987, knighted 2008 with ~130 guardsmen on
   parade, brigadier 2016, major general 21 Aug 2023. Last line: he outranks the man he was named after. Skip: "third-highest rank", "named
   after King Olav" and that man's 1961 rank (sources disagree). Check how many penguins have held the name before using it as a twist.
3. **Tama, the cat who became a railway executive** (Japan). Hook: "A cat became an executive at a railway." Checked (Wikipedia, NPR):
   stationmaster 5 Jan 2007, executive officer 2011, bonus = a toy and a slice of crab fed to her by the president, passengers 1.92M -> 2.27M,
   Shinto funeral, made a goddess Aug 2015. Say "credited with" saving the line.
4. **Bamse, the navy dog who took the bus to fetch his sailors** (Norwegian ship in Scotland, WW2). Official crew member 9 Feb 1940, own bus
   pass, military funeral 1944, PDSA Gold Medal 2006. The bus, knife and rescue stories rest on one book: say "the story goes".
5. **Ham the chimp, the astronaut before the astronauts** (NASA, 1961). Not fact-checked yet.
Reserve animals: Winnipeg the bear, Pelorus Jack, Paul the octopus. Soviet anti-tank dogs LAST: dogs die, which does not fit the deadpan tone.
If E2 stops: Jules Brunet (739K), Cap Trafalgar vs Carmania (560K), Great Molasses Flood, Yamaguchi. None fact-checked.

## Experiment in progress
- **STORY LOOP (every script, from 18 Dec; Karthik's reference reel "the dopamine addiction loop").** Dopamine peaks when the outcome is
  UNCERTAIN, so build each script as 2-3 cascading loops, each one 4 beats, and start the next loop the instant one pays off:
  1. STAKES = a character to root for (the ANIMAL in E2) + something at risk + urgency. Not life-or-death necessarily, just personal.
  2. BIG QUESTION = give just enough context that one question pops up ("will the dogs stop the tanks?"). Never answer it in the
     same sentence.
  3. HEAD FAKE = lead the viewer to expect A, then snap to B (contrast). This is the twist, the line that really hooks.
  4. REHOOK = within one sentence of the head fake, open the next question (no "so", no recap, no breathing line). Final loop: end
     abruptly on its head fake, no rehook (that is our abrupt ending).
  Before rendering, label every sentence S/Q/H/R in a comment in story.ts. A script with a loop that has no H, or a gap of more
  than one sentence between H and the next R, is rewritten. Example (Soviet anti-tank dogs): S "The Soviets strapped bombs to
  dogs to stop German tanks." Q "Trained to run under a tank... would they?" H "They ran under SOVIET tanks." R "Because of how
  they were trained." -> loop 2: S/Q the diesel smell, H "the German tanks ran on petrol", R "and the gunfire scared them" ->
  loop 3: H "so they ran back to their own trenches, bombs still on." END.
- **E2 (from 18 Dec): animal-led stories.** Counts YouTube uploads only; #1 = 19 Dec. Baseline: 30-day median 1,089 views, 51% engaged.
  WIN after 10 = median views > 1,500 OR median engaged > 62%. Otherwise back to E1 topics.
  **Early stop after 4:** median views < 900 AND median engaged < 50% -> stop and go back to E1 topics.
  2x rule: any animal Short > 2,177 views -> the next one is a close sibling.
- E1 (9-17 Dec, retention upgrade): closed, kept. See the decisions log.
- E3 candidates, one at a time after E2: one unbroken shot for the first 6 s; open-question titles; 45-55 s length.

## Rules for the review
- Change ONE lever at a time. Keep a change for at least 4 Shorts unless it is clearly worse (>40% below baseline).
- Data: Buffer list_posts with includeMetrics = YouTube views (refreshed about once a day). Windsor `youtube` lags ~2 days but is the only
  source for engaged_views, avg % viewed and the curve; it is a TRIAL that only serves the last 30 days, so log every Short here in time.
  Windsor `instagram`: timestamp, media_views, media_reel_skip_rate, media_reel_avg_watch_time. KPIs: engaged/views, then IG skip, then
  avg % viewed, then views @48h.
- If one Short beats the median by 2x, make the next Short in that slot a close sibling (topic type, hook shape, length).
- Levers in order: (1) hook wording + first frame, (2) topic mix [E2], (3) length, (4) post times, (5) voice, (6) title.
- Never: fake history, a different art style, a "send this to" CTA, > 2 YouTube posts/day, > 2 reels/day, touching the marble channel.

## Results log (newest first; views = Windsor 18 Dec, or Buffer (16 Dec reading) where marked B; engaged % / avg % = Windsor; IG = views / 3-s skip)
| Posted | Slot | Short | Views | Eng % | Avg % | IG | Notes |
|---|---|---|---|---|---|---|---|
| (YT: 19 Dec ~19:20, see A) | reel 12-19 11:00 | Sergeant Bill, the goat put on trial (WW1) | (pending) | | | due 19 Dec 11:00 | E2 #1, 70.7 s. S1 1.6 s (7 words); S2 he ate the list (2.4 s); S3 the search; S4 arrested again for charging an officer; year at 24 s; name only inside "leave Sergeant Bill in England"; outcome (Daisy) at 65 s, the list joke last; music "Fig Leaf Times Two" (comedy) |
| (YT: reserve, see A) | reel 12-18 14:00 | Gregor MacGregor sold a fake country (Poyais) | (pending) | | | due 18 Dec 14:00 | E1, 77.4 s. S1 2.4 s; S2 250 people sail (2.9 s); S3 savings swapped for its banknotes; S4 a job at its bank; name at 11 s, place + year at 15-16 s; deaths at 48-50 s told straight, music out; "never convicted" + real cathedral is the last line. Sibling of Koepenick, unproven topic |
| (YT: 18 Dec ~19:20, see A) | reel 12-18 11:00 | The axeman of Stamford Bridge (1066) | (pending) | | | due 18 Dec 11:00 | E1, 71.5 s. S1 2.4 s; S2 arrow does nothing (2.9 s); S3 they rush him; place + year at 15-18 s; ship count (300 came, 24 went home) is the last line. Model 1.35M. 'Historians doubt he was real' said at 63 s |
| 12-17 | 19:18 (reel 12-17 11:00) | HMS Farnborough, let a torpedo hit his own ship | (pending) | | | 1,856 / 24% (<15 h) | E1 #6, 74 s. S1 2.4 s; S2 fake panic; S3 U-boat 10 yards away; year at 16-21 s. Model 664K |
| 12-16 | 19:15 | Captain of Koepenick | 1,127 B (~5 h) | (no Windsor data yet) | | 146 / 22% (<12 h) | E1 #5, 74.3 s. WATCH 54-59 s: "turned him in. He got four years." settles the story with 3 lines left |
| 12-15 | 19:12 | Roy Sullivan, 7 lightning strikes | 1,176 | 53 | 66 | 132 / 25% | E1 #4, 70.4 s. -17% at 6-10.5 s, -14% on the "park ranger ... world record" line (14-19 s); then flat, best ending of the three curves (0.49) |
| (not on YT) | reel 12-15 11:00 | USS Barb sank a train | (YT limit, failed twice) | | | 130 / 38% | 76.8 s. YouTube reserve, see A |
| 12-14 | 19:00 | 300 Champions (Sparta vs Argos) | 1,624 | 57 | 65 | 353 / 29% | E1 #3, 74.8 s. Best since 20 Nov. -22% on the farmland line, -19% at "Sparta won." |
| 12-14 | 11:00 | Christmas Truce (WW1 football) | 689 | 50 | 56 | 1,453 / 29% | E1 #2, 70.3 s. -24% on "Not a...", -26% on the date line; ending held |
| 12-10 to 12-13 | both | (nothing posted) | 0 | | | 0 | 8 slots missed: runs produced no commits 9 Dec 21:48 -> 13 Dec 16:14 UTC |
| 12-09 | 11:00 (posted 14:44) | Capybara declared a fish | 1,222 | 59 | 78 | 1,640 / 20% | E1 #1, 63 s. Sag 5-12 s on description + "In Venezuela... had a problem" |
| 12-08 | 19:00 | Project Pigeon | 106 | 49 | 48 | 172 / 26% | animal-war, worst of month |
| 12-08 | 11:00 | Castle Itter | 1,141 | 51 | 45 | 1,282 / 21% | lost 54% at 5.5-12 s ("May 5th 1945. Hitler is dead.") |
| 12-07 | both | Garbo / RAF Cat Drop | 1,108 / 251 | 53 / 44 | 88 / 55 | 181 / 146 | Cat Drop sag 8-17 s on "Nineteen sixty, Sarawak" |
| 12-05 | both | Gustav / Tsavo | 1,233 / 1,317 | 51 / 51 | 68 / 65 | 1,690 / 1,800 | Tsavo sag at 7-12 s (year line) |
| 12-04 | both | Ghost Army / Pickles | 1,185 / 512 | 45 / 61 | 76 / 42 | 1,685 / 61 | Pickles = animal |
| 12-03 | both | Alkemade / Napoleon rabbits | 1,094 / 487 | 51 / 48 | 72 / 92 | 155 / 18 | rabbits = animal |
| 12-02 | both | Mozart starling / Hanno | 1,285 / 1,083 | 37 / 45 | 86 / 68 | 17 / 206 | |
| 12-01 | both | Byron bear / Caligula | 1,052 / 897 | 45 / 46 | 118 / 54 | 227 / 181 | 3 reels that day |
| 11-24 to 11-30 | | Smoky 1,583 (59%), Simon 1,332 (37%), Bat bomb 1,082 (62%), Baboon 1,050 (55%), Tirpitz 943 (61%), Cher Ami 293, Reckless 283 | | | | | |
| 11-20 | 11:00 | Lawn chair Larry | 1,883 | 62 | 67 | — | month's best |
| 11-13 | 11:00 | Kentucky meat shower | 2,681 | 80 | 44 | — | best ever; "In 1876, it rained meat in Kentucky." |
| 11-10 | 11:00 | Lal Bihari, declared dead | 2,638 | 67 | 70 | — | "The Indian government declared a man dead." |

## Decisions log
- 2026-12-20 23:17 IST: long-form "6 Animals That Secretly Changed History" posted on YouTube (Karthik approved; Buffer 6b2814a71ade8fa540b0b80b,
  shareNow). It uses one YouTube post in the rolling 24 h: do not schedule a Nuke Short on YouTube before 21 Dec 23:20 IST.
  YouTube backlog (finished, not yet on YouTube): MacGregor, Stamford Bridge, Sergeant Bill, USS Barb. All runs 19-20 Dec failed on usage limits.
- 2026-12-18: STORY LOOP rule added for every script (stakes -> big question -> head fake -> rehook, 2-3 cascading loops), from
  Karthik's reference reel. Judge with E2: look at the retention curve right after each head fake.
- 2026-12-18 (night review): **E1 closed, KEPT** (neither win nor loss): 4 Shorts with data = median 1,199 views (+11% on 1,082) and 55%
  engaged (baseline 50%); targets were 60% / 1,500 / 5,000. Closed a day early because E2 starts today and Farnborough + Koepenick can no
  longer lift either median to its target. **E2 (animals, Karthik's choice) is now the only experiment.** Changes: (1) the old "no animal-hero"
  bullet, which contradicted E2, is removed; (2) animals jump the YouTube queue from 19 Dec, otherwise E2's first Short would have waited
  behind three human/war leftovers until 21 Dec; (3) Stamford (1.35M model) takes tonight's slot, MacGregor (unproven topic) moves to reserve;
  (4) E2 gets an early stop after 4, because in the last 30 days animals had a LOWER median than humans (1,051 vs 1,176);
  (5) the name/biography line is banned as a line of its own (Smoky -30%, Champions -22%, Sullivan -14% there). Post times, triggers, length,
  voice and title rules unchanged. No Short beat the 30-day median by 2x.
- 2026-12-17 (Karthik shared YouTube Studio analysis): E2 starts: animal-led Shorts in both slots for 10 Shorts (Studio: top 4 of
  90 days all animal, 2-7K views, 70-79% stayed; new-viewer reach -44.5% after the human-only switch). Studio also says one strong
  Short a day beats two; our YouTube capacity is already one a day (shared Buffer limit). Long-form "6 Animals That Secretly
  Changed History" built (videos/longform-6-animals.mp4, 5:32, 16:9) and waiting for Karthik's go-ahead (long-form was paused).
- 2026-12-17 (night review): E1 kept. Ending rule: the outcome goes last (Champions -19% after "Sparta won."). YouTube planned as ONE post
  a day at ~19:20, because Buffer's limit is shared with the marble channel.
- 2026-12-16: "Not a X. Not a Y." second lines banned (Truce). The 11:00 run works a day ahead, after 9 lost slots. War/absurd queue built
  from a competitor's 317K-1.35M Shorts; El Guettar needs a confirmed quote.
- 2026-12-15: "Ship every slot" became lever #1 (8 of 10 slots missed 10-13 Dec). 5-15 s must be proof/next event + pre-render check.
- 2026-12-10: animal-hero topics dropped (5 Shorts at 219-512 views); REVERSED 17 Dec by E2. No date/place sentence in the opening.
- 2026-12-09: E1 started: the swipe-away in the first seconds is the bottleneck. Sentence 1 <= 9 words / <= 3 s.
