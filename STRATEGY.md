# Nuke In Action: live growth strategy

The daily review task rewrites this file. Both Short runs (11:00 and 19:00 IST) read it FIRST. Where it
differs from RUNBOOK.md, this file wins.

## Current levers (what the next Shorts must do)
- Topic source: a proven story (1M+ view Shorts in the niche, or our own 2x winners) not in topics-done.md (RUNBOOK 1.1c).
  Pick from the Topic queue below first.
- Slots: 11:00 = military/war, 19:00 = absurd/weird true story. **Exception (2x-sibling order, 9 Dec): the 9 Dec 11:00
  Short is an absurd "impossible-but-true" event like our two best Shorts (Kentucky meat shower 2,681; man declared
  dead, Lal Bihari 2,638)** — e.g. Capybara declared a fish (queue #4) or another non-war absurd claim. Back to war on 10 Dec.
- Length 65-80 s, 2-3 twists. End abruptly on the last twist. No CTA of any kind.
- Persistent HEADER (<= 8 words) + word-by-word captions. Real music via voice/music/pick.py.
- Title: concrete, taken from the most-viewed videos on the topic.
- OPENING (top priority, the lever under test in E1):
  - Frame 0 = the peak action already moving; first caption word visible from frame 0; first spoken word within 0.3 s;
    never an establishing/wide calm shot or a fade-in first.
  - **Sentence 1 is ONE complete absurd claim, <= 9 words, said in <= 3.0 s.** Our winners: "In 1876, it rained meat in
    Kentucky." / "The Indian government declared a man dead." Losers ran 19-22 words / 6.7-7 s (Tsavo, Castle Itter).
    Count the words before rendering; if over 9, cut.
  - Sentence 2 (by 5 s) is the second hook that raises the stakes ("Not hail. Not frogs. Meat."), NOT context.
  - **No stand-alone year/place sentence in seconds 5-12** ("This was Kenya, 1898." is where Tsavo lost 27% of
    viewers). Fold the year into an action sentence later ("...in 1898, two lions started eating the railway crew").

## What the data says (Windsor + vidIQ, 9 Dec)
- YouTube: 94% of views come from the Shorts feed (8,539 of 9,100 in 7 days; search 4%). Growth = feed tests only.
- Every Short since 28 Nov lands at 900-1,300 views (median 1,082). Only 3 Shorts ever broke out, all with
  engaged/views >= 62% AND a short absurd one-line opening: Meat shower 2,681 (80%), Lal Bihari 2,638 (67%), Lawn chair
  1,882 (62%). All three are absurd non-war stories about ordinary people.
- Bottom of the last 30 days (48 h+): Sgt Reckless 283, Cher Ami 293, Napoleon rabbits 487, Pickles 510 — all animal
  stories, 3 of 4 animal-war-hero. The 19:00 slot median is 996 views vs 1,185 for 11:00. Animal-hero is the weakest genre.
- Retention curves: our stories HOLD (Garbo: 72% still watching at the end, avg 89% viewed; after second 12 the curve
  is flat for Tsavo too). The loss is entirely the first 1-12 s: relative retention vs similar Shorts in the first 1%
  is only 0.58-0.67 even on our best Short. Tsavo fell 1.02 -> 0.75 at 10-16% of the video (7.5-12 s) = the
  "This was Kenya, 1898" context sentence.
- Instagram (donuts.empty): 3-s skip rate tracks the opening: Castle Itter 21% (best ever, 1,253 views in a day), Garbo
  23%, Bat bomb 24% vs Cat Drop 59%, Mozart 71%, Caligula 47%. Reels that are the 2nd of the day often get ~60-200 views
  (Pickles 61, Cat Drop 141, Napoleon 18) — watch, not acted on yet.
- Average % viewed is fine (60-90%). Avg view duration best on Garbo (71 s). Length is NOT the problem.

## Topic queue (proven, unused — take the top one that fits the slot)
1. [war] The Christmas Truce, 1914 — enemies played football in no-man's-land (Movie Insights 1.4M, 53x). Use before 24 Dec.
2. [war] USS Barb, the submarine that sank a train (1945; crew landed and planted a charge) — PolySoldier 369K.
3. [war] Gen. Terry Allen radioed the Germans "What are you waiting for? We've been ready since 4 pm" (El Guettar, 1943)
   — storythm 464K, 56x on a 2.8K-sub channel. Hook: "He trolled Rommel's army over their own radio."
4. [absurd] The capybara that the Church declared a fish so it could be eaten in Lent — 1.7M, 22x. Say "the story goes"
   where the Vatican letter is uncertain.
5. [absurd] The Battle of the 300 Champions (546 BC): 2 Argives survive, go home to announce victory; 1 Spartan stays,
   strips the dead, also claims victory; both armies then fight anyway — Squire Explains 876K.
(Skip the viral "wooden bombs on wooden planes" story: it is a legend, not true history.)

## Experiment in progress
- E1 (from 9 Dec): retention upgrade (proven topics + header/captions + real music + the opening rules above).
  Baseline: median 1,082 views at 7 days (28 Nov-7 Dec), median engaged/views 51%.
  Judge after 6 E1 Shorts (~12 Dec): WIN = median engaged/views >= 60% OR median views @48h > 1,500 OR any Short > 5,000.
  LOSS = median engaged/views <= 50% and views <= baseline -> revert header/captions first, keep the opening rules.
- Next in line (do not start until E1 is judged): topic mix — replace animal-hero stories in 19:00 with absurd
  ordinary-person stories (evidence above).

## Rules for the review
- Change ONE lever at a time. Keep a change for at least 4 Shorts unless it is clearly worse (>40% below baseline).
- Data: Windsor `youtube` (views, engaged_views, average_view_percentage, retention curve via elapsed_video_time_ratio +
  audience_watch_ratio + relative_retention_performance with a video filter; traffic_source) and Windsor `instagram`
  (media_views, media_reel_skip_rate, media_reel_avg_watch_time). Windsor's YouTube data lags ~2 days (no refresh on
  this plan). KPIs: engaged/views, then IG skip rate, then avg % viewed, then views @48h.
- If one Short beats the median by 2x, make the next Short in that slot a close sibling (topic type, hook shape, length).
- Levers in order: (1) hook wording + first frame [E1], (2) topic mix, (3) length 35-50 s vs 65-80 s, (4) post times,
  (5) voice, (6) title format.
- Never: fake history, a different art style, a "send this to" CTA, > 2 YouTube posts/day, > 2 reels/day.

## Results log (newest first; views/engaged%/avg% from Windsor, IG = views / 3-s skip)
| Posted | Slot | Short | Views | Eng % | Avg % | IG | Notes |
|---|---|---|---|---|---|---|---|
| 12-09 | 11:00 (posted 14:44) | Capybara declared a fish | (pending) | | | (pending) | E1 #1: opener 8 words, stamp slam frame 0, header+captions, 63 s, comedy music |
| 12-08 | 19:00 | Project Pigeon | (no data yet) | | | — | pre-E1, opening 5 s / 15 words |
| 12-08 | 11:00 | Castle Itter | (no data yet) | | | 1,253 / 21% | pre-E1, opening 6.7 s / 19 words |
| 12-07 | 19:00 | RAF Cat Drop | (no data yet) | | | 141 / 59% | pre-E1 |
| 12-07 | 11:00 | Garbo chicken farmer | 1,054 | 53 | 89 | 181 / 23% | flat curve, 72% at end |
| 12-05 | 19:00 | Tsavo lions | 1,301 | 51 | 65 | 1,799 / 25% | sag at 7-12 s (year line) |
| 12-05 | 11:00 | Schwerer Gustav | 1,221 | 51 | 68 | 1,688 / 29% | |
| 12-04 | 19:00 | Pickles World Cup dog | 510 | 61 | 43 | 61 / 32% | bottom 3 |
| 12-04 | 11:00 | Ghost Army tank | 1,185 | 45 | 76 | 1,685 / 29% | |
| 12-03 | 19:00 | Napoleon rabbits | 487 | 48 | 92 | 18 / 29% | bottom 3 |
| 12-03 | 11:00 | Alkemade 18,000 ft | 1,093 | 51 | 72 | 155 / 35% | |
| 12-02 | 19:00 | Hanno elephant | 1,083 | 45 | 68 | 206 / 32% | |
| 12-02 | 11:00 | Mozart's starling | 1,284 | 37 | 86 | 17 / 71% | |
| 12-01 | both | Byron bear / Caligula | 1,050 / 897 | 45 / 46 | 118 / 54 | ~200 / 40-47% | 3 reels that day |
| 11-24 to 11-30 | | Smoky 1,583 (59%), Simon 1,332 (37%), Bat bomb 1,082 (62%), Baboon 1,049 (55%), Tirpitz 943 (61%), Cher Ami 293, Reckless 283 | | | | | |
| 11-20 | 11:00 | Lawn chair Larry | 1,882 | 62 | 67 | — | breakout |
| 11-13 | 11:00 | Kentucky meat shower | 2,681 | 80 | 44 | — | best ever; hook "In 1876, it rained meat in Kentucky." |
| 11-10 | 11:00 | Lal Bihari, declared dead | 2,638 | 67 | 70 | — | hook "The Indian government declared a man dead." |

## Decisions log
- 2026-12-09 (night review): E1 kept (0 E1 Shorts measured yet). Sharpened its opening rule with data: sentence 1
  <= 9 words / <= 3 s (winners 8-9 words; Tsavo 22 words lost 27% at its 7-12 s year line), no stand-alone context
  sentence at 5-12 s. 2x-sibling rule applied: Meat shower (2,681 = 2.5x median) and Lal Bihari (2,638) -> the
  9 Dec 11:00 Short is an absurd non-war sibling. Added proven Topic queue from vidIQ outliers. Post times unchanged.
- 2026-12-09: E1 started (retention upgrade). Windsor data: the swipe-away in the first seconds is the bottleneck; opening rule added.
