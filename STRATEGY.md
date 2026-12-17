# Nuke In Action: live growth strategy

The daily review task rewrites this file. Both Short runs (11:00 and 19:00 IST) read it FIRST. Where it
differs from RUNBOOK.md or the run's own prompt, this file wins.

## Current levers (what the next Shorts must do)
### A. YouTube has ONE slot a day for us right now: 19:00. Spend it on the best finished video.
Buffer refuses a third YouTube post in any rolling 24 h, counted over ALL YouTube channels in the account. Every success and
failure since 15 Dec fits this (14 Dec does not; Buffer has not confirmed it). The marble channel uses one at ~14:10: never move,
delete or displace it. So our 11:00 YouTube post fails and 19:00 works. Instagram is unaffected: still 2 reels a day.
- **Test running today:** Farnborough is scheduled on YouTube 17 Dec 11:06 (Buffer 6b21fcbe5737ad86445ff892). Expected: error.
  If it went OUT, the shared-limit theory is wrong: go back to 2 YouTube posts a day (11:0x and 19:1x) and write it here.
  **RESULT (17 Dec 11:11 IST): it FAILED with the daily-limit error, as expected, so the shared limit holds.** The same post is now scheduled for tonight 19:18
  (DONE: it went OUT at 19:18:03 IST on 17 Dec, youtube.com/shorts/4b3DEoTTZLE, so one of ours + the marble post fit the limit; next = MacGregor 18 Dec, not before 19:20). The Farnborough reel went out at 11:01.
- **YouTube order for the 19:00 slot, one a day:** 17 Dec = Farnborough (if 11:06 failed; edit_post the same post to 19:18) ->
  18 Dec = the Short the 19:00 run makes on 17 Dec -> 19 Dec = Stamford Bridge -> then Barb (6b209af848a3319c550e3d6a) ->
  then alternate absurd / war, newest first. Schedule 2-3 min after the previous day's sentAt in that slot.
- **Ready YouTube text for Stamford Bridge (19 Dec slot; not scheduled yet; reel = Buffer 6b234c05df101201b0c9d2ab):** file videos/stamford-bridge-axeman.mp4, title
  "How One Viking Held a Bridge Against an Entire Army (1066)". Description: "In September 1066 a lone Viking with an axe is said to have held Stamford Bridge against King Harold's
  army until three in the afternoon. The story comes from medieval chroniclers, and some historians doubt it. #history #vikings #1066 #stamfordbridge #medieval #militaryhistory #shorts
  Music: "Death and Axes" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- **Ready YouTube text for MacGregor (18 Dec slot, ~19:20, 2-3 min after tonight's sentAt; NOT scheduled yet, the 18 Dec 19:00 run does it):** file videos/macgregor-fake-country.mp4, title
  "The Scammer Who Sold a Fake Country (and 250 People Moved There)". Description: "In 1822 Gregor MacGregor sold land, banknotes and government jobs in Poyais, a Central American country that did not exist.
  About 250 settlers sailed there and found jungle; more than half of them died. He tried it again in France and was never convicted. #history #gregormacgregor #poyais #scam #truestory #weirdhistory #shorts
  Music: "Theme for Harold (var. 1)" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- **Before any YouTube post:** list_posts for BOTH YouTube channels (6b056f098541f09ecb880bf8, 6b0942f78541f09ecbbecb42), last
  24 h. Already 2 sent = it will fail, so do not schedule. Only 0-1 sent, and the next marble post and 19:00 slot both still
  fit = post the next video in the order above. Never more than 2 of ours a day. Check the post AFTER its due time.
- **11:00 run:** builds TOMORROW's 11:00 reel (Instagram 11:00). Do NOT schedule it on YouTube: put it in the order above.
- **19:00 run:** first make sure tonight's YouTube post (order above) is scheduled. Then build its new Short: reel tomorrow
  14:00, YouTube tomorrow ~19:20 (the next run schedules it once tonight's post is out).
- Reuse sets (engine/src/videos/*). Commit claim + script in the first 45 min; start the render by T-4 h.

### B. Topic
- **E2 (from 18 Dec, YouTube Studio "Ask Studio" analysis, 90 days): every NEW Short is an "unbelievable animal history" story, both slots,
  for the next 10 Shorts.** Studio: the channel's top 4 of 90 days are ALL animal-led (Stray dog sergeant 7,312 views / 78.8% stayed;
  headless chicken 3,995 / 70.9%; bear joins the army 3,805 / 72.0%; CIA spy cat 2,001 / 70.5%), and new-viewer reach FELL 44.5% when we
  switched to human-only history/war in December. This overrides the 10 Dec "no animal-hero stories" rule (that rule used 30-day
  Windsor data only; the lifetime numbers say the opposite).
  - The ANIMAL is the main character in the title, the HEADER and frame 0 (not a human name: "Pigeons steered missiles", not
    "B.F. Skinner trained pigeons"). The animal must DO something absurd or heroic; keep all E1 opening rules (<= 9-word claim).
  - Topic queue (animal; fact-check each): Soviet anti-tank dogs that ran back under their OWN tanks; Winnipeg the soldier's bear
    who became Winnie-the-Pooh; Tama the cat who became a railway stationmaster and saved the line; Bamse the Norwegian navy dog
    who took drunk sailors back to the ship by bus; Pelorus Jack, the dolphin protected by law for guiding ships; Paul the
    octopus who predicted the World Cup; Ham the chimp, America's first astronaut; Sergeant Bill the goat who headbutted his
    way to medals (WW1).
  - Success test after 10: median views > 1,500 OR median engaged > 62%. Else revert to E1 topics.
- Favour ONE named person making ONE outrageous decision, or a result that sounds impossible (Champions).
- **No animal-hero / cute-animal / animal-in-war stories.** An animal is OK only for an absurd human decision (capybara = fish)
  or mortal danger (Tsavo).

### C. Opening (the lever under test in E1; unchanged tonight)
- Frame 0 = the peak action already moving; first caption word visible from frame 0; first spoken word within 0.3 s.
- **Sentence 1 = one complete absurd claim, <= 9 words, <= 3.0 s.**
- **Sentence 2 (3-8 s) = a NEW EVENT.** Proof: Champions "Then they fought the whole war anyway." lost 14% of its viewers;
  Truce "Not a ceasefire. Not a treaty. A kickabout." lost 24% over the same stretch. "Not a X" lines stay banned.
- **Sentences 3-4 (5-15 s) = proof or the next event.** No date, place, cause, backstory or description before ~17 s. Cost:
  Champions 22% on "Sparta and Argos wanted the same strip of farmland, so they made a deal"; Truce 26% on "On Christmas Eve,
  nineteen fourteen..."; capybara 29%.
- **Pre-render check (mandatory):** print script lines 1-4 with times from words.json. Rewrite any line with a year, "in <place>",
  "Not a", "had a problem", "wanted", "it started", "back in", "made a deal", or a description. Paste it in the commit message.
- No mid-video re-setups (Cat Drop, 38 s: 0.55 -> 0.47).

### D. Ending (clarifies the old "end on the last twist" rule; not a new experiment)
- **Never say who won, who was caught or how it was settled until the LAST line.** Champions held 0.63 -> 0.55 from 37 s to 61 s,
  then lost 19% at 62-65 s, right after "Sparta won." (59-62 s), with two more twists still to come. Those twists played to 0.44.
- Order the last 20 s as: twist -> bigger twist -> outcome as the final words. If an extra fact is good, put it BEFORE the outcome.
- Pre-render check: find the first line that settles the story. If anything follows it, reorder or cut.

### E. Unchanged
- 65-80 s, 2-3 twists, no CTA. HEADER (<= 8 words) + word-by-word captions. Real music via voice/music/pick.py. Title concrete,
  modelled on the most-viewed videos on the topic.

## What the data says (17 Dec, 02:00 IST)
- **300 Champions is our best Short since 20 Nov: 1,624 views, 57% engaged, 65% viewed** (+50% on the 1,082 baseline).
  Sullivan 1,173 at ~29 h. Koepenick 1,127 in its first ~5 h, so it is still open. Truce is the weak one: 688, 49%, 57%.
- E1 so far (5 on YouTube): median 1,173 views (+8%); median engaged 57% on the 3 with data (59, 49, 57) vs 50% baseline.
- Curves: Champions 1.39 (1%) -> 1.15 (5%) -> 0.78 (15%) -> 0.74 (20%) -> 0.63 (50%) -> 0.55 (83%) -> 0.45 (86%) -> 0.41 (end).
  Truce 1.41 -> 1.19 -> 0.76 -> 0.67 -> 0.50 -> 0.45 -> 0.45 -> 0.42. Lawn chair 1.20 -> 1.10 -> 0.91 -> 0.82 -> 0.61 -> 0.58.
  The main loss is always seconds 4-15; Champions adds a second cliff at its outcome line.
- 30-day median (25 Shorts with a real feed test, 17 Nov-14 Dec): 1,083 views, 51% engaged. 2x = 2,166: no Short reached it.
- Top 3: Lawn chair 1,883 (62%), Champions 1,624 (57%), Smoky 1,583 (59%): the first line is a finished, impossible-sounding fact.
  Bottom 3: Pigeon 106, Cat Drop 251, Reckless 283 (44-49%): animal-in-war, opened on context.
- A Short's life is about one day, so views = slots shipped x how the first hours hold. Traffic sources came back empty from Windsor
  tonight (last good reading: 94% Shorts feed, 4% search).
- Instagram: Truce 1,452 / 29% skip (<21 h), Champions 351 / 28%, Barb 130 / 38%, Sullivan 132 / 25% (<18 h). Since 4 Dec no
  day has had two reels above 400 views: on each two-reel day at least one stayed under 200. Skip rate does not explain it. Hypothesis
  only (one good reel a day gets distributed): candidate test after E1, not a change now.

## Competitor scan (from 16 Dec; NOT refreshed 17 Dec: vidIQ has 0 credits until 6 Jan 2027 and the public pages were refused)
Squire Explains, history Shorts, 4 Nov-14 Dec: "How One Man Held a Bridge Against an Entire Army" 1.35M, "Who Really Won the
Battle of the 300 Champions?" 881K, "The REAL Last Samurai Was French" 739K, "The Captain Who LET a Torpedo Hit His Ship" 664K,
"How a Warship Disguised Itself as the Enemy" 560K, "The Fake Captain Who Took a Town" 317K. Shape: one person, one impossible
decision, and a title that leaves the outcome OPEN. Same 300 Champions story: 881K for "Who Really Won...?", 1,624 for our
title, which gives the answer away. (Channel size explains much of that gap, so treat it as a hint.)

## Topic queue (views are the competitor's; fact-check before scripting)
1. [DONE 17 Dec, reel 18 Dec; next war item = Jules Brunet] **The lone axeman of Stamford Bridge**, 1066 (1.35M). SOURCE CORRECTED 17 Dec: the story
   is on a page added to Chronicle manuscript C in the late 12th century, and historians doubt it. It must be told as "the chronicle
   says" at least once. Supported: he stood alone, an arrow failed, a man went under the bridge and stabbed him from below.
   NOT supported: any number of kills (never say 40). Hook: "One man stopped an entire army on a bridge." Outcome last.
2. [DONE 17 Dec, reel 18 Dec 14:00; next absurd item = Great Molasses Flood, or a better checked one] **Gregor MacGregor, the man who invented a country** (Poyais, 1822-23). Sibling of Koepenick (one
   impostor, one outrageous lie). No view count found, so it is a bet, not a proven topic. Checked (history.com, History Today): he
   sold land, printed Poyais banknotes, floated a 200,000-pound loan; about 250 settlers sailed and found jungle; about two thirds
   died; he tried it again in France; never convicted. Sources DISAGREE on the first ship's port, the land price and the trials:
   leave those out. Hook: "This man sold a country that didn't exist." Deaths are told straight, no jokes there.
3. [war] **Jules Brunet**, the French officer who fought on the shogun's side, 1868-69 (739K). Not fact-checked yet.
4. [war] **Cap Trafalgar vs Carmania**, Sept 1914 (560K): a German liner disguised as a British one met a British liner. Not
   fact-checked; that each was disguised as the other is a known embellishment.
5. [absurd] **Great Molasses Flood**, Boston 1919. Unproven, not fact-checked.
Reserve: Tsutomu Yamaguchi, survived both atomic bombs; Terry Allen at El Guettar, ONLY without a quote. Skip "wooden bombs on
wooden planes" (legend).

## Experiment in progress
- E1 (from 9 Dec): retention upgrade (proven topics + header/captions + real music + the opening rules in C).
  Baseline: median 1,082 views, 50% engaged. On YouTube: capybara, Truce, Champions, Sullivan, Koepenick; #6 = tonight's 19:00 post.
  Judge on 19 Dec: WIN = median engaged >= 60% OR median views > 1,500 OR any Short > 5,000. LOSS = median engaged <= 50% and
  views <= baseline -> revert header/captions first, keep the opening. In between = keep it and start E2.
  Reading tonight: 1,173 views / 57% engaged = better than baseline, not yet a win.
- E2 (next): open-question titles ("Who Really Won...?") vs titles that give the answer, OR length 45-55 s vs 65-80 s. Pick one on 19 Dec.

## Rules for the review
- Change ONE lever at a time. Keep a change for at least 4 Shorts unless it is clearly worse (>40% below baseline).
- Data: Buffer list_posts with includeMetrics gives FRESH YouTube views (matches Windsor within a few views on settled Shorts). Windsor
  `youtube` lags ~2 days but is the only source for engaged_views, avg % viewed and the curve. Windsor `instagram`: timestamp,
  media_views, media_reel_skip_rate, media_reel_avg_watch_time. KPIs: engaged/views, then IG skip, then avg % viewed, then views @48h.
- If one Short beats the median by 2x, make the next Short in that slot a close sibling (topic type, hook shape, length).
- Levers in order: (1) hook wording + first frame [E1], (2) topic mix, (3) length, (4) post times, (5) voice, (6) title.
- Never: fake history, a different art style, a "send this to" CTA, > 2 YouTube posts/day, > 2 reels/day, touching the marble channel.

## Results log (newest first; views = Buffer 17 Dec or Windsor; engaged % / avg % = Windsor; IG = views / 3-s skip)
| Posted | Slot | Short | Views | Eng % | Avg % | IG | Notes |
|---|---|---|---|---|---|---|---|
| (YT: order in A, 18 Dec ~19:20) | reel 12-18 14:00 | Gregor MacGregor sold a fake country (Poyais) | (pending) | | | due 18 Dec 14:00 | E1, 77.4 s. S1 2.4 s; S2 250 people sail (2.9 s); S3 savings swapped for its banknotes; S4 a job at its bank; name at 11 s, place + year at 15-16 s; deaths at 48-50 s told straight, music out; "never convicted" + real cathedral is the last line. Sibling of Koepenick, unproven topic |
| (YT: order in A, 19 Dec) | reel 12-18 11:00 | The axeman of Stamford Bridge (1066) | (pending) | | | due 18 Dec 11:00 | E1, 71.5 s. S1 2.4 s; S2 arrow does nothing (2.9 s); S3 they rush him; place + year at 15-18 s; ship count (300 came, 24 went home) is the last line. Model 1.35M. 'Historians doubt he was real' said at 63 s |
| 12-17 | 19:18 (reel 12-17 11:00) | HMS Farnborough, let a torpedo hit his own ship | (pending) | | | due 17 Dec 11:00 | E1 #6, 74 s. S1 2.4 s; S2 fake panic; S3 U-boat 10 yards away; year at 16-21 s. Model 664K |
| 12-16 | 19:15 | Captain of Koepenick | 1,127 (~5 h) | | | due 17 Dec 14:00 | E1 #5, 74.3 s. WATCH 54-59 s: "turned him in. He got four years." settles the story with 3 lines left |
| 12-15 | 19:12 | Roy Sullivan, 7 lightning strikes | 1,173 (~29 h) | | | 132 / 25% (<18 h) | E1 #4, 70.4 s. S2 "it kept setting his hair on fire"; episodic, bear twist last |
| (not on YT) | reel 12-15 11:00 | USS Barb sank a train | (YT limit, failed twice) | | | 130 / 38% | 76.8 s. In the YouTube order, see A |
| 12-14 | 19:00 | 300 Champions (Sparta vs Argos) | 1,624 | 57 | 65 | 351 / 28% | E1 #3, 74.8 s. Best since 20 Nov. -22% on the farmland line, -19% at "Sparta won." |
| 12-14 | 11:00 | Christmas Truce (WW1 football) | 688 | 49 | 57 | 1,452 / 29% (<21 h) | E1 #2, 70.3 s. -24% on "Not a...", -26% on the date line; ending held |
| 12-10 to 12-13 | both | (nothing posted) | 0 | | | 0 | 8 slots missed: runs produced no commits 9 Dec 21:48 -> 13 Dec 16:14 UTC |
| 12-09 | 11:00 (posted 14:44) | Capybara declared a fish | 1,221 | 59 | 79 | 1,640 / 20% | E1 #1, 63 s. Sag 5-12 s on description + "In Venezuela... had a problem" |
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
- 2026-12-17 (Karthik shared YouTube Studio analysis): E2 starts: animal-led Shorts in both slots for 10 Shorts (Studio: top 4 of
  90 days all animal, 2-7K views, 70-79% stayed; new-viewer reach -44.5% after the human-only switch). Studio also says one strong
  Short a day beats two; our YouTube capacity is already one a day (shared Buffer limit). Long-form "6 Animals That Secretly
  Changed History" built (videos/longform-6-animals.mp4, 5:32, 16:9) and waiting for Karthik's go-ahead (long-form was paused).
- 2026-12-17 (night review): E1 kept, judged 19 Dec (5 on YouTube: median 1,173 views vs 1,082; 57% engaged vs 50%). Opening lever
  unchanged: Champions confirms it (event line -14%, backstory line -22%). Ending rule made explicit: outcome goes last, because
  Champions lost 19% right after "Sparta won." (62-65 s). YouTube: plan for ONE post a day at 19:00, since Buffer's limit looks shared with
  the marble channel (Barb failed again 16 Dec); order set to Farnborough, MacGregor, Stamford, Barb. Queue: Stamford Bridge sourcing
  corrected, MacGregor added as Koepenick's sibling. Post times and triggers unchanged. No 2x Short. No new competitor data.
- 2026-12-16: E1 kept. "Not a X. Not a Y." second lines banned (Truce). 11:00 run works a day ahead, because 9 slots were lost since
  10 Dec. Topic queue rebuilt from a competitor's 317K-1.35M Shorts; El Guettar to reserve (quote unconfirmed).
- 2026-12-15: E1 kept. "Ship every slot" became lever #1 (8 of 10 slots missed 10-13 Dec). 5-15 s must be proof/next event, with a
  pre-render check (capybara lost 29% at 8-18% on description + context).
- 2026-12-10: Animal-hero topics dropped (5 Shorts at 219-512 views, 6 reels at 17-206). No date/place sentence in the opening.
- 2026-12-09: E1 started: the swipe-away in the first seconds is the bottleneck. Sentence 1 <= 9 words / <= 3 s.
