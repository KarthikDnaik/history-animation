# Nuke In Action: live growth strategy

The daily review task rewrites this file. Both Short runs (11:00 and 19:00 IST) read it FIRST. Where it
differs from RUNBOOK.md, this file wins.

## Current levers (what the next Shorts must do)
- **SHIP EVERY SLOT. This is now the #1 growth lever.** 9-13 Dec: 8 of 10 YouTube slots were missed (no commits at all
  from 9 Dec 21:48 to 13 Dec 16:14 UTC); only 3 Shorts went out in 6 days. Each Short is ~1,100 views, so every missed
  slot costs ~1,100 views, which is more than any hook tweak can win. Rules for the Short runs:
  - Reuse an existing set (engine/src/videos/*: christmas-truce front/HQ, champions battlefield, itter castle, tsavo
    camp, ghost field, gustav rail, capy monastery...) whenever the story can be told there; build a new set only when
    nothing fits. Re-skinning (light, props, flags) is fine and stays in the house style.
  - Commit the claim + script within the first 45 min, start the render by T-4 h, and post late rather than not at all
    (addToQueue/shareNow if past the slot).
- **Instagram catch-up:** the Christmas Truce reel FAILED on 14 Dec (Buffer post 6b1f487d409ff95798a46cf0, "Meta
  outage, please retry"). The first run that finds a day with fewer than 2 reels scheduled re-schedules THAT post into
  the free slot (updatePostSchedule / addToQueue). It must go out before 24 Dec. Never a 3rd reel in a day.
- Topic source: Topic queue below first (proven stories, not in topics-done.md).
- Slots: 11:00 = military/war, 19:00 = absurd/weird true story about ordinary people or institutions.
- **No animal-hero / cute-animal / animal-in-war stories** (guardrail since 10 Dec, reconfirmed 15 Dec: the bottom 3 of
  the month are all animal-in-war: Project Pigeon 106, Cat Drop 251, Reckless 283; IG 146-172). An animal is OK only
  when the hook is an absurd human decision (capybara declared a fish) or mortal danger (Tsavo).
- Length 65-80 s, 2-3 twists. End abruptly on the last twist. No CTA of any kind.
- Persistent HEADER (<= 8 words) + word-by-word captions. Real music via voice/music/pick.py.
- Title: concrete, taken from the most-viewed videos on the topic.
- OPENING (top priority, the lever under test in E1):
  - Frame 0 = the peak action already moving; first caption word visible from frame 0; first spoken word within 0.3 s.
  - **Sentence 1 = ONE complete absurd claim, <= 9 words, said in <= 3.0 s.** (Capybara "The Church declared a giant
    rodent a fish." -> 59% engaged, best IG skip 19.6%.)
  - Sentence 2 (by 5 s) = the second hook that raises the stakes ("Not a whale. Not a seal. A capybara.").
  - **NEW 15 Dec - Sentence 3 and 4 (5-15 s) = PROOF or the NEXT EVENT, never cause/backstory/description.** Capybara
    lost 29% of its viewers in exactly this window (watch ratio 1.30 at 8% -> 0.93 at 18%) on "Sixty kilos of fur, buck
    teeth, and no gills." + "In Venezuela, Catholic monks had a problem." Its strongest proof line ("In 1800, Humboldt
    found monks eating capybara ham all through Lent") was buried at 37 s. Both 14 Dec Shorts repeat the mistake:
    Truce 8.1 s "On Christmas Eve, nineteen fourteen, German soldiers lit candles..." (a date line, breaks the rule);
    Champions 6.9 s "Sparta and Argos wanted the same strip of farmland, so they made a deal." (backstory).
    Good shapes for 5-15 s: a witness/number that proves the claim ("A Prussian scientist saw them eat it, every Lent."),
    or the next escalation ("Then both armies came back to collect."). Backstory goes AFTER ~20 s, in <= 1 clause.
  - **Pre-render check (mandatory):** print script lines 1-4 with their times from words.json. If any of them contains
    a year, "in <place>", "had a problem", "wanted", "it started", "back in", or describes what something looks like,
    rewrite it before rendering. Paste the check result into the commit message.
  - No mid-video re-setups either (Cat Drop "Bario sat high in the mountains" at 38 s: 0.55 -> 0.47).

## What the data says (Windsor 15 Dec, 02:00 IST; Windsor YouTube lags ~2 days; vidIQ out of credits again)
- YouTube: 93% of last-7-day views come from the Shorts feed (1,433 of 1,568); search 6%. Feed distribution is everything.
- 30-day median (24 Shorts since 16 Nov): 1,088 views, 51% engaged. Pre-E1 (28 Nov-8 Dec): 1,082 / 50%.
  None beat 2x median (2,177). Lawn chair 1,883 (62%) is the month's best.
- Top 3 (views): Lawn chair 1,883 (absurd ordinary person, 67% viewed), Smoky 1,583 (59%), Simon 1,332 (37%). Smoky
  and Simon are animal-war but from 24-28 Nov; every animal Short since 3 Dec died (487, 512, 251, 106). Bottom 3:
  Pigeon 106, Cat Drop 251, Reckless 283 = all animal-in-war, all opened on context. Shared trait of winners: a
  one-line absurd claim about a human decision in sentence 1, engaged >= 59%.
- Slot: last 2 weeks 11:00 median 1,163 vs 19:00 median 512, but 19:00 carried the animal topics (Tsavo at 19:00 =
  1,317). Topic, not time. Post times unchanged.
- Retention: capybara (E1 #1) 1.58 at 1% -> 0.90 at 20% -> flat 0.71 from 35-70% -> 0.59 at 98%. Relative retention
  0.53 in the 5-20% window (worse than similar Shorts) but 0.80 at 65% (better). Lawn chair: 1.20 -> 0.82 at 20%
  -> 0.58 flat. Same story as every curve: the body holds, seconds 5-15 bleed. Capybara's 79% avg viewed is our best
  non-animal number.
- Instagram (donuts.empty): bimodal, 1,100-1,800 or 17-230 views. Capybara 1,640 / skip 19.6% (best). Itter 1,282 /
  21%. Truce reel never posted (Meta outage). Champions reel due 15 Dec 14:00 IST.

## Topic queue (vidIQ had no credits on 10 and 15 Dec: #2-#5 are classic, widely retold stories, not re-verified)
1. [war] Gen. Terry Allen radioed the Germans "What are you waiting for? We've been ready since 4 pm" (El Guettar,
   1943), storythm 464K, 56x. Fact-check the exact wording. Hook: "He trolled Rommel's army over their own radio."
4. [war/absurd] Tsutomu Yamaguchi survived BOTH atomic bombs. Hook: "He survived the atomic bomb. Then he went home."
5. [absurd] The Great Molasses Flood, Boston 1919: a 15-m wave of molasses moving ~50 km/h killed 21 people.
   Hook: "A wave of molasses killed 21 people in Boston." (Not in topics-done.md.)
(Used: capybara 9 Dec, Christmas Truce + 300 Champions 14 Dec, USS Barb + Roy Sullivan 15 Dec. Skip "wooden bombs on wooden planes": legend.)

## Experiment in progress
- E1 (from 9 Dec): retention upgrade (proven topics + header/captions + real music + the opening rules above).
  Baseline: median 1,082 views at 7 days (28 Nov-7 Dec), median engaged/views 50-51%.
  Only 3 of the planned 6 E1 Shorts have shipped (capybara, Truce, Champions), and only capybara has YouTube data.
  Judge after E1 #6 (target 17 Dec, review of 19 Dec): WIN = median engaged/views >= 60% OR median views @48h > 1,500
  OR any Short > 5,000. LOSS = median engaged/views <= 50% and views <= baseline -> revert header/captions first, keep
  the opening rules. Early read: capybara 1,220 views (+13%), 59% engaged (+8 pts), 79% avg viewed, IG skip 19.6%
  = leaning WIN on retention, not yet on views.
- Guardrail (not an experiment): animal-hero topics off since 10 Dec.
- Next in line (after E1 is judged): length 45-55 s vs 65-80 s, keeping the E1 opening. It also cuts render time
  ~30%, which helps the shipping problem.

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
| 12-15 | 19:00 (posted 19:12, Buffer limit) | Roy Sullivan, 7 lightning strikes | (pending) | | | IG due 16 Dec 14:00 | E1 #5, 70.4 s. S1 7 words/2.2 s; 5-12 s = next events (strike two through the truck window, truck rolls to a cliff edge); name at 14.4 s, year at 19 s. New park/yard/station sets |
| 12-15 | 11:00 (YT NOT POSTED: Buffer daily-limit error, post 6b209af848a3319c550e3d6a) | USS Barb sank a train | (pending) | | | (pending) | E1 #4, 76.8 s. S1 6 words/2.8 s; 5-15 s = next events (8 sailors + 55 lb charge; 'walk to Siberia'), year line at 17.8 s. New coast/sub set |
| 12-14 | 19:00 | 300 Champions (Sparta vs Argos) | (pending, Windsor lag) | | | IG due 15 Dec 14:00 | E1 #3: S1 9 words/3.1 s; S3 at 6.9 s is backstory ("wanted the same farmland") -> watch 9-16% |
| 12-14 | 11:00 | Christmas Truce (WW1 football) | (pending, Windsor lag) | | | FAILED (Meta outage), repost | E1 #2: S1 9 words; S3 at 8.1 s is a date line ("Christmas Eve, nineteen fourteen") -> watch 11-20% |
| 12-10 to 12-13 | both | (nothing posted) | 0 | | | 0 | 8 slots missed: runs produced no commits 9 Dec 21:48 -> 13 Dec 16:14 UTC |
| 12-09 | 11:00 (posted 14:44) | Capybara declared a fish | 1,220 | 59 | 79 | 1,640 / 20% | E1 #1, 63 s. Sag 5-12 s on description + "In Venezuela... had a problem" |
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
