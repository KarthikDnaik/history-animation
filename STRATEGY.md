# Nuke In Action: live growth strategy

The daily review task rewrites this file. Both Short runs (11:00 and 19:00 IST) read it FIRST. Where it
differs from RUNBOOK.md, this file wins.

## Current levers (what the next Shorts must do)
- **Ship every slot.** On 9 Dec the 19:00 run hit the usage limit and nothing was posted; the 11:00 Short went out 3 h 44 m
  late. A late post beats no post: if past the slot time, post with addToQueue/shareNow anyway.
- **10 Dec 19:00: take over "Battle of the 300 Champions"** (claimed "in progress" on 9 Dec, never rendered or posted).
  Do not pick a new topic; finish this one. 10 Dec 11:00 = war: Christmas Truce (queue #1) or Terry Allen (#2).
- Topic source: a proven story (1M+ view Shorts in the niche, or our own 2x winners) not in topics-done.md (RUNBOOK 1.1c).
  Pick from the Topic queue below first.
- Slots: 11:00 = military/war, 19:00 = absurd/weird true story about ordinary people or institutions.
- **NO animal-hero / cute-animal / animal-in-war stories in either slot (new 10 Dec).** They are the bottom 6 of the month
  on YouTube (Cat Drop 219, Reckless 283, Cher Ami 293, Napoleon rabbits 487, Pickles 512) and on Instagram
  (17-206 views: Mozart 17, Napoleon 18, Pickles 61, Cat Drop 146, Pigeon 162, Hanno 206). An animal is OK only when
  the hook is an absurd human decision (capybara declared a fish) or mortal danger (Tsavo).
- Length 65-80 s, 2-3 twists. End abruptly on the last twist. No CTA of any kind.
- Persistent HEADER (<= 8 words) + word-by-word captions. Real music via voice/music/pick.py.
- Title: concrete, taken from the most-viewed videos on the topic.
- OPENING (top priority, the lever under test in E1):
  - Frame 0 = the peak action already moving; first caption word visible from frame 0; first spoken word within 0.3 s;
    never an establishing/wide calm shot or a fade-in first.
  - **Sentence 1 is ONE complete absurd claim, <= 9 words, said in <= 3.0 s.** Winners: "In 1876, it rained meat in
    Kentucky." / "The Indian government declared a man dead." / "The Church declared a giant rodent a fish." (capybara:
    best-ever IG skip rate 19%). Count the words before rendering; if over 9, cut.
  - Sentence 2 (by 5 s) is the second hook that raises the stakes ("Not a whale. Not a seal. A capybara."), NOT context.
  - **No date / place / "it started with" sentence ANYWHERE, above all in seconds 5-15.** Every Short loses 35-55% of
    viewers between 5% and 20% of its length, exactly where these sit: Castle Itter "It's May fifth, 1945. Hitler is
    dead. The war has three days left." (5.5-12 s: 1.17 -> 0.54); Cat Drop "Nineteen sixty, Sarawak. It started with
    mosquitoes." (8-17 s: 1.05 -> 0.65); Tsavo "This was Kenya, 1898." Fold years/places into an action clause
    ("...in 1945, with three days of war left, the SS attacked"). Mid-video re-setups cost too (Cat Drop "Bario sat high
    in the mountains, with no road in" at 38 s: 0.55 -> 0.47).
  - Seconds 3-15: every 2-s cut shows a NEW event that escalates the claim; no portrait/introduction shots.

## What the data says (Windsor, 10 Dec; Windsor YouTube lags ~2 days; vidIQ out of credits tonight)
- YouTube: ~94% of views come from the Shorts feed (9 Dec check; 7-day traffic_source returned no rows tonight).
- Every Short since 28 Nov lands at 900-1,300 views (median 1,082) unless it is an animal-hero story (200-500).
  Only 3 broke out, all with engaged/views >= 62% and a short absurd one-line opening: Meat shower 2,681 (80%),
  Lal Bihari 2,638 (67%), Lawn chair 1,883 (62%). All three: absurd non-war stories about ordinary people.
- Retention curves: the loss is ALWAYS seconds ~4-15, even on the best Short (Meat shower 1.16 at 6% -> 0.52 at 20%).
  After that the curves are flat; Castle Itter's back half beats similar Shorts (relative retention 0.95 at the end).
  Our stories hold; the bridge from hook to story loses half the room.
- Instagram (donuts.empty): skip rate tracks the opening; capybara (E1 #1) 19.4% = best ever, 1,632 views in 16 h.
  Itter 21%, Garbo 23%, Pigeon 24% vs Cat Drop 60%, Mozart 71%. Animal-hero reels die regardless of slot (see levers).
- Average % viewed is fine (45-90%). Length is NOT the problem.

## Topic queue (take the top one that fits the slot; vidIQ had no credits on 10 Dec, so #3-#5 are not re-verified)
1. [war] The Christmas Truce, 1914: enemies played football in no-man's-land (Movie Insights 1.4M, 53x). Use before 24 Dec.
2. [war] Gen. Terry Allen radioed the Germans "What are you waiting for? We've been ready since 4 pm" (El Guettar, 1943),
   storythm 464K, 56x. Hook: "He trolled Rommel's army over their own radio."
3. [war] USS Barb, the submarine that sank a train (1945; crew landed and planted a charge), PolySoldier 369K.
4. [absurd] Roy Sullivan, the park ranger struck by lightning seven times (all documented). Hook: "Lightning hit the
   same man seven times."
5. [absurd/war] Tsutomu Yamaguchi survived BOTH atomic bombs (Hiroshima business trip, went home to Nagasaki).
   Hook: "He survived the atomic bomb. Then he went home."
(Used: capybara 9 Dec; 300 Champions claimed for 10 Dec 19:00. Skip "wooden bombs on wooden planes": legend.)

## Experiment in progress
- E1 (from 9 Dec): retention upgrade (proven topics + header/captions + real music + the opening rules above).
  Baseline: median 1,082 views at 7 days (28 Nov-7 Dec), median engaged/views 51%.
  Judge after 6 E1 Shorts (now ~13 Dec; only 1 shipped so far): WIN = median engaged/views >= 60% OR median views @48h
  > 1,500 OR any Short > 5,000. LOSS = median engaged/views <= 50% and views <= baseline -> revert header/captions first,
  keep the opening rules. Early signal: capybara IG skip 19.4% (best of 22 reels), YT pending.
- Guardrail (not an experiment, >40%-below-baseline rule): animal-hero topics dropped 10 Dec.
- Next in line (after E1 is judged): length 45-55 s vs 65-80 s, keeping the E1 opening.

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
| 12-14 | 19:00 | 300 Champions (Sparta vs Argos) | (pending) | | | (pending, IG 15 Dec 14:00) | E1 #3: opener 9 words/3.1 s "Three men survived a battle, and both sides won.", no date line, 75 s, 3 twists (Spartan stays + trophy, both claim victory, full battle; hair oath); music "Chee Zee Jungle" |
| 12-14 | 11:00 | Christmas Truce (WW1 football) | (pending) | | | (pending) | E1 #2: opener 9 words/3.2 s, 70 s, 3 twists (barbershop, generals' order, MERRY CHRISTMAS / THANK YOU then war resumes); music "Our Story Begins" |
| 12-09 | 19:00 | 300 Champions | — | | | — | NOT MADE: run hit usage limit. Carried to 10 Dec 19:00 |
| 12-09 | 11:00 (posted 14:44) | Capybara declared a fish | (pending) | | | 1,632 / 19% | E1 #1: opener 8 words, 63 s; best IG skip ever |
| 12-08 | 19:00 | Project Pigeon | (pending) | | | 162 / 24% | pre-E1, animal-war, 82 s |
| 12-08 | 11:00 | Castle Itter | 969* | 51 | 45 | 1,282 / 21% | *39 h. Lost 54% at 5.5-12 s ("May 5th 1945. Hitler is dead.") |
| 12-07 | 19:00 | RAF Cat Drop | 219 | 44 | 57 | 146 / 60% | bottom of month; sag 8-17 s ("Nineteen sixty, Sarawak") |
| 12-07 | 11:00 | Garbo chicken farmer | 1,111 | 53 | 88 | 181 / 23% | flat curve, 72% at end |
| 12-05 | 19:00 | Tsavo lions | 1,306 | 52 | 65 | 1,799 / 25% | sag at 7-12 s (year line) |
| 12-05 | 11:00 | Schwerer Gustav | 1,229 | 51 | 68 | 1,688 / 29% | |
| 12-04 | 19:00 | Pickles World Cup dog | 512 | 61 | 42 | 61 / 32% | animal-hero |
| 12-04 | 11:00 | Ghost Army tank | 1,185 | 45 | 76 | 1,685 / 29% | |
| 12-03 | both | Alkemade / Napoleon rabbits | 1,093 / 487 | 51 / 48 | 72 / 92 | 155 / 18 | rabbits = animal |
| 12-02 | both | Mozart starling / Hanno | 1,284 / 1,083 | 37 / 45 | 86 / 68 | 17 / 206 | |
| 12-01 | both | Byron bear / Caligula | 1,051 / 897 | 45 / 46 | 118 / 54 | ~200 | 3 reels that day |
| 11-24 to 11-30 | | Smoky 1,583 (59%), Simon 1,332 (37%), Bat bomb 1,082 (62%), Baboon 1,049 (55%), Tirpitz 943 (61%), Cher Ami 293, Reckless 283 | | | | | |
| 11-20 | 11:00 | Lawn chair Larry | 1,883 | 62 | 67 | — | breakout |
| 11-13 | 11:00 | Kentucky meat shower | 2,681 | 80 | 44 | — | best ever; hook "In 1876, it rained meat in Kentucky." |
| 11-10 | 11:00 | Lal Bihari, declared dead | 2,638 | 67 | 70 | — | hook "The Indian government declared a man dead." |

## Decisions log
- 2026-12-10 (night review): E1 kept (1 of 6 Shorts shipped; capybara IG skip 19.4% = best of 22 reels, YT pending).
  Dropped animal-hero topics as a guardrail: Cat Drop 219 views (80% below the 1,082 baseline) makes 5 animal-hero
  Shorts at 219-512 on YT and 6 reels at 17-206 on IG. Widened the opening rule: no date/place sentence anywhere;
  curves for Itter (1.17 -> 0.54 at 5.5-12 s) and Cat Drop (1.05 -> 0.65 at 8-17 s) drop exactly on those lines.
  9 Dec 19:00 Short was never made (usage limit) -> 10 Dec 19:00 run takes over 300 Champions. No 2x Short; post
  times unchanged. vidIQ had no credits: queue topped up with 2 unverified classics (Sullivan, Yamaguchi).
- 2026-12-09 (night review): E1 kept. Opening rule: sentence 1 <= 9 words / <= 3 s, no context sentence at 5-12 s.
  2x-sibling order (Meat shower, Lal Bihari) -> 9 Dec 11:00 absurd non-war Short (capybara). Topic queue from vidIQ.
- 2026-12-09: E1 started (retention upgrade). Windsor data: the swipe-away in the first seconds is the bottleneck.
