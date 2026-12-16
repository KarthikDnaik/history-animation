# Nuke In Action: live growth strategy

The daily review task rewrites this file. Both Short runs (11:00 and 19:00 IST) read it FIRST. Where it
differs from RUNBOOK.md or the run's own prompt, this file wins.

## Current levers (what the next Shorts must do)
### A. Ship every slot: work one day ahead (lever #1)
10-13 Dec missed 8 slots, and on 15 Dec Barb never reached YouTube (Buffer limit). Two finished videos are sitting unposted.
- **16 Dec, 11:00 run, FIRST ACTION (before any new video):**
  1. YouTube: re-schedule the failed USS Barb post (Buffer 6b209af848a3319c550e3d6a) to today 11:03 IST with edit_post
     (customScheduled). If it errors again, make a new post with the same video, title and text. Check it at ~11:06.
  2. Instagram: re-schedule the failed Christmas Truce reel (Buffer 6b1f487d409ff95798a46cf0) to today 11:00 IST. With
     Sullivan at 14:00 that makes 2 reels today: no third.
  3. THEN make the new 11:00 Short and schedule it (YouTube + reel) for **17 Dec 11:00**, not today.
- **From 17 Dec the 11:00 run always builds TOMORROW's 11:00 Short.** If today's 11:00 slot is empty, today's comes first.
- 19:00 run: same day as now; its reel goes to tomorrow 14:00. Never more than 2 YouTube posts or 2 reels a day.
- Buffer's YouTube limit is a rolling 24 h window: schedule 2-3 min after yesterday's sentAt in that slot (16 Dec evening:
  19:15 IST, Sullivan went out at 19:12). Check the post AFTER its due time; retry a failed one the same day.
- Reuse existing sets (engine/src/videos/*) when the story fits. Commit claim + script in the first 45 min; start the
  render by T-4 h. Late beats never.

### B. Topic
- Take the next item in the Topic queue. 11:00 = military/war, 19:00 = absurd true story about people or institutions.
- Favour ONE named person making ONE outrageous decision: that is the shape of the competitor hits below.
- **No animal-hero / cute-animal / animal-in-war stories** (since 10 Dec; the 3 worst of the month are all animal-in-war).
  An animal is OK only for an absurd human decision (capybara = fish) or mortal danger (Tsavo).

### C. Opening (the lever under test in E1)
- Frame 0 = the peak action already moving; first caption word visible from frame 0; first spoken word within 0.3 s.
- **Sentence 1 = one complete absurd claim, <= 9 words, <= 3.0 s.** ("The Church declared a giant rodent a fish.")
- **NEW 16 Dec: sentence 2 (3-8 s) must add a NEW FACT or EVENT. The "Not a X. Not a Y. A Z." line is banned.**
  Truce lost 22% of its audience (1.17 -> 0.91) during "Not a ceasefire. Not a treaty. A kickabout." It only repeats S1.
  Good: Sullivan "And it kept setting his hair on fire."
- **Sentences 3-4 (5-15 s) = proof or the next event.** No date, place, cause, backstory or description. Truce lost
  another 21% (0.91 -> 0.72, 7.7-12 s) on "On Christmas Eve, nineteen fourteen, German soldiers lit candles..."; capybara
  lost 29% on a description + "In Venezuela, Catholic monks had a problem." Backstory after ~17 s, in <= 1 clause.
- **Pre-render check (mandatory):** print script lines 1-4 with their times from words.json. Rewrite any line with a year,
  "in <place>", "Not a", "had a problem", "wanted", "it started", "back in", or a description. Paste it in the commit message.
- No mid-video re-setups (Cat Drop, 38 s: 0.55 -> 0.47).

### D. Unchanged
- 65-80 s, 2-3 twists, end abruptly on the last twist, no CTA. HEADER (<= 8 words) + word-by-word captions.
  Real music via voice/music/pick.py. Title concrete, modelled on the most-viewed videos on the topic.

## What the data says (16 Dec, 02:00 IST)
- Windsor YouTube has data only up to ~13:30 IST on 14 Dec (its days are US Pacific). So Truce shows its first ~2.5 h only:
  359 views, 48% engaged, 56% viewed. Champions has no rows yet; Sullivan is hours old. Do not judge these yet.
- **A Short's life is one day:** capybara got 1,210 of its 1,221 views on its first (Pacific) day, then 8, 2, 0, 1. The feed
  test ends in hours and old Shorts earn nothing, so views = slots shipped x how well the first hours hold.
- 94% of last-7-day views come from the Shorts feed (1,665 of 1,780); search 4%.
- 30-day median (24 Shorts, 16 Nov-9 Dec): 1,088 views, 51% engaged. E1 baseline (28 Nov-8 Dec, 18 Shorts): 1,082 / 50%.
  No Short beat 2x median (2,177), so there is no sibling order.
- Top 3: Lawn chair 1,883 (62%), Smoky 1,583 (59%), Simon 1,332 (37%). Bottom 3: Pigeon 106, Cat Drop 251, Reckless 283
  (44-49%), all animal-in-war opened on context. Engaged % alone does not buy views: Pickles had 61% and 512 views.
- Where viewers drop: always seconds 4-15, then flat. Truce 1.39 (1%) -> 1.15 (6%) -> 0.76 (15%) -> 0.69 (20%) -> 0.48 (50%)
  -> 0.40 (end). Capybara 1.58 -> 0.90 at 20% -> 0.59 at the end. Lawn chair 1.20 -> 0.82 at 20% -> 0.56 at 92%.
- Instagram (donuts.empty): reels land at either 1,100-1,800 or under 230 views, and skip rate does not explain which (Garbo
  23% skip = 181 views; Reckless 33% = 1,332). 15 Dec reels, under 18 h old: Champions 212 / 28.5%, Barb 130 / 37.5%.

## Competitor scan (16 Dec; vidIQ has 0 credits until 6 Jan 2027, so this is from public vidIQ pages + web search)
Squire Explains, history Shorts, its 48 uploads of 4 Nov-14 Dec: "How One Man Held a Bridge Against an Entire Army" 1.35M,
"Who Really Won the Battle of the 300 Champions?" 881K, "The REAL Last Samurai Was French" 739K, "The Captain Who LET a
Torpedo Hit His Ship" 664K, "How a Warship Disguised Itself as the Enemy" 560K, "The Fake Captain Who Took a Town" 317K.
Shape: one person, one impossible decision, and a title that leaves the outcome open. Our 300 Champions is the same story,
so it is a direct test of our packaging against theirs.

## Topic queue (views are the competitor's; story identity is inferred from the title, so fact-check before scripting)
1. [war, DONE, posts 17 Dec 11:00] **HMS Farnborough**, Gordon Campbell, 17 Feb 1917 (664K): he let a U-boat torpedo his ship on purpose,
   a fake "panic party" rowed off, U-83 came in close, and he sank it. Won the VC. Reuse the barb sea + submarine sets.
   Hook: "This captain let a torpedo hit his own ship."
2. [absurd, 19:00, DONE, posted 16 Dec 19:15] **Captain of Koepenick**, Wilhelm Voigt, 1906 (317K): a broke shoemaker bought a second-hand
   uniform, commandeered soldiers, arrested the mayor and took about 4,000 marks. Hook: "A shoemaker arrested the mayor
   with a second-hand uniform." The Kaiser laughing is only "reported".
3. [war, 11:00, NEXT] **The lone axeman of Stamford Bridge**, 1066 (1.35M): one Norwegian blocked the whole English army until he was
   speared from under the bridge. Recorded in the Anglo-Saxon Chronicle; "killed 40" is unsourced, so say "reportedly" or
   skip it. Reuse champions battlefield. Hook: "One man stopped an entire army on a bridge."
4. [war] **Jules Brunet**, the French officer who fought for the shogun's side, 1868-69 (739K). Not fact-checked yet.
5. [war] **Cap Trafalgar vs Carmania**, Sept 1914 (560K): a German liner disguised as a British one met a British liner.
   Not fact-checked; the claim that each was disguised as the other is a known embellishment.
Reserve: [absurd] Great Molasses Flood, Boston 1919; [war/absurd] Tsutomu Yamaguchi, survived both atomic bombs; [war] Terry
Allen's taunt at El Guettar, ONLY without a quote: one source says his men dared the Germans to attack, but the "ready since
4 pm" wording could not be confirmed. Skip "wooden bombs on wooden planes" (legend).

## Experiment in progress
- E1 (from 9 Dec): retention upgrade (proven topics + header/captions + real music + the opening rules in C).
  Baseline: median 1,082 views, 50% engaged. Shipped: capybara, Truce, Champions, Barb (YouTube due 16 Dec), Sullivan.
  E1 #6 = the 16 Dec 19:00 Short. Judge in the review of 19 Dec: WIN = median engaged >= 60% OR median views > 1,500 OR
  any Short > 5,000. LOSS = median engaged <= 50% and views <= baseline -> revert header/captions first, keep the opening.
  Early read: capybara 1,221 views (+13%), 59% engaged, 79% viewed. Truce 48% engaged in its first hours. Undecided.
- Next in line (after E1 is judged): length 45-55 s vs 65-80 s, keeping the E1 opening (also cuts render time ~30%).

## Rules for the review
- Change ONE lever at a time. Keep a change for at least 4 Shorts unless it is clearly worse (>40% below baseline).
- Data: Windsor `youtube` (views, engaged_views, average_view_percentage, retention curve via elapsed_video_time_ratio +
  audience_watch_ratio + relative_retention_performance with a video filter; traffic_source) and Windsor `instagram`
  (field `timestamp`, media_views, media_reel_skip_rate, media_reel_avg_watch_time). Windsor YouTube lags ~2 days.
  KPIs: engaged/views, then IG skip rate, then avg % viewed, then views @48h.
- If one Short beats the median by 2x, make the next Short in that slot a close sibling (topic type, hook shape, length).
- Levers in order: (1) hook wording + first frame [E1], (2) topic mix, (3) length, (4) post times, (5) voice, (6) title.
- Never: fake history, a different art style, a "send this to" CTA, > 2 YouTube posts/day, > 2 reels/day.

## Results log (newest first; views/engaged%/avg% from Windsor 30-day window, IG = views / 3-s skip)
| Posted | Slot | Short | Views | Eng % | Avg % | IG | Notes |
|---|---|---|---|---|---|---|---|
| 12-16 | 19:00 (YT 19:15) | Captain of Koepenick, shoemaker arrests the mayor | (pending) | | | due 17 Dec 14:00 | E1 #6, 74.3 s. S1 9 words/3.1 s; S2 3.6 s = takes the cash, signs a receipt; S3 7.0 s = warrant? bayonets; S4 11.3 s = the soldiers were real; name 14.9 s, year 18.5 s. Model: Squire Explains 317K. New town hall/Berlin street/range/station/shop/prison/stage/cemetery sets |
| 12-17 | 11:00 (scheduled 16 Dec, YT 11:06) | HMS Farnborough, let a torpedo hit his own ship | (pending) | | | due 17 Dec 11:00 | E1 #7 (first one made a day ahead), 74 s. S1 9 words/2.4 s; S2 2.9 s = the fake panic; S3 5.8 s = U-boat 10 yards away; S4 10.3 s = men hiding by the guns; name + year at 16-21 s. Model: Squire Explains 664K. New sea/Q-ship/engine-room/cabin sets |
| 12-15 | 19:00 (posted 19:12, Buffer limit) | Roy Sullivan, 7 lightning strikes | (pending) | | | IG due 16 Dec 14:00 | E1 #5, 70.4 s. S1 7 words/2.2 s; 5-12 s = next events (strike two through the truck window, truck rolls to a cliff edge); name at 14.4 s, year at 19 s. New park/yard/station sets |
| 12-15 | 11:00 (YT failed on Buffer limit; re-post 16 Dec 11:03) | USS Barb sank a train | (pending) | | | 130 / 37.5% (<18 h) | E1 #4, 76.8 s. S1 6 words/2.8 s; 5-15 s = next events (8 sailors + 55 lb charge; 'walk to Siberia'), year line at 17.8 s. New coast/sub set |
| 12-14 | 19:00 | 300 Champions (Sparta vs Argos) | (pending, Windsor lag) | | | 212 / 28.5% (<18 h) | E1 #3: S1 9 words/3.1 s; S3 at 6.9 s is backstory ("wanted the same farmland") -> watch 9-16% |
| 12-14 | 11:00 | Christmas Truce (WW1 football) | 359 (first ~2.5 h only) | 48 | 56 | FAILED (Meta outage), re-post 16 Dec 11:00 | E1 #2: S1 9 words; S3 at 8.1 s is a date line ("Christmas Eve, nineteen fourteen") -> watch 11-20% |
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
- 2026-12-16 (night review): E1 kept, judged 19 Dec. Opening refined (same lever): "Not a X. Not a Y." second lines banned,
  because Truce fell 1.17 -> 0.91 during that line, then 0.91 -> 0.72 on its date line. Operations: the 11:00 run now works a
  day ahead, started by posting the two finished but unposted videos (Barb on YouTube, Truce on Instagram) on 16 Dec. Reason:
  9 slots lost since 10 Dec, and a Short earns ~99% of its views on day one. Topic queue rebuilt from a competitor's
  317K-1.35M Shorts; El Guettar moved to reserve (quote unconfirmed). Post times and triggers unchanged. No 2x Short.
- 2026-12-15 (night review): E1 kept, judgement moved to E1 #6 (~17 Dec): only 3 of 6 shipped. Capybara, the first
  E1 Short with data: 1,220 views (+13% vs 1,082 baseline), 59% engaged (+8 pts), 79% viewed, IG skip 19.6% (best).
  Biggest problem is volume, not quality: 8 of 10 slots missed 10-13 Dec -> "ship every slot" is now lever #1, with
  set reuse and a T-4 h render start. Opening rule refined (same lever): 5-15 s must be proof/next event, with a
  mandatory pre-render check, because capybara lost 29% of viewers at 8-18% on a description + context line, and
  both 14 Dec Shorts put a date/backstory line at 7-8 s. Truce IG reel failed (Meta outage): next free slot takes it,
  before 24 Dec. Topic queue: Truce removed, Molasses Flood added. No 2x Short; post times and triggers unchanged.
  vidIQ out of credits (no competitor scan); Windsor has no YT rows yet for the 14 Dec Shorts.
- 2026-12-10 (night review): E1 kept (1 of 6 Shorts shipped; capybara IG skip 19.4% = best of 22 reels, YT pending).
  Dropped animal-hero topics as a guardrail: Cat Drop 219 views (80% below the 1,082 baseline) makes 5 animal-hero
  Shorts at 219-512 on YT and 6 reels at 17-206 on IG. Widened the opening rule: no date/place sentence anywhere;
  curves for Itter (1.17 -> 0.54 at 5.5-12 s) and Cat Drop (1.05 -> 0.65 at 8-17 s) drop exactly on those lines.
  9 Dec 19:00 Short was never made (usage limit) -> 10 Dec 19:00 run takes over 300 Champions. No 2x Short; post
  times unchanged. vidIQ had no credits: queue topped up with 2 unverified classics (Sullivan, Yamaguchi).
- 2026-12-09 (night review): E1 kept. Opening rule: sentence 1 <= 9 words / <= 3 s, no context sentence at 5-12 s.
  2x-sibling order (Meat shower, Lal Bihari) -> 9 Dec 11:00 absurd non-war Short (capybara). Topic queue from vidIQ.
- 2026-12-09: E1 started (retention upgrade). Windsor data: the swipe-away in the first seconds is the bottleneck.
