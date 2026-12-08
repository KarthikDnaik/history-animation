# Nuke In Action: live growth strategy

The daily review task rewrites this file. Both Short runs (11:00 and 19:00 IST) read it FIRST. Where it
differs from RUNBOOK.md, this file wins.

## Current levers (what the next Shorts must do)
- Topic source: a proven 1M+ view story in the niche that is not in topics-done.md (RUNBOOK 1.1c).
- 11:00 slot: military/war. 19:00 slot: animal/absurd.
- Length 65-80 s, 2-3 twists. The first sentence is the peak moment. End abruptly. No CTA.
- Persistent HEADER (<= 8 words) + word-by-word captions. Real music via voice/music/pick.py.
- Title: concrete, taken from the most-viewed videos on the topic.
- OPENING (top priority): frame 0 = peak action already moving; first caption word visible from frame 0; first spoken
  word within 0.3 s; never an establishing/wide calm shot or fade-in first. The first sentence is <= 8 words.

## What the YouTube data says (Windsor, 9 Dec, last 30 days)
- Shorts that broke past the ~1,200-view test pool had **engaged views / views >= 62%**: Nov 13 Short 2,681 views at 80%,
  Lawn chair 1,882 at 62%, Nov 10 Short 2,638 at 67%. Every Dec Short sits at 37-53% and stalls at ~1,000-1,300.
- Average % viewed is already good (60-90%). People who stay, watch. **The leak is the first 1-2 seconds** (swipe-away),
  not the story or length.
- So the #1 lever is the opening: frame 0 must already be the peak action in motion, a caption word on screen from frame 0,
  the first spoken word within 0.3 s, no establishing shot, no slow fade-in. KPI to beat: engaged/views >= 60%.

## Experiment in progress
- E1 (from 9 Dec): retention upgrade (proven topics + header/captions + real music).
  Baseline is ~1,000-1,300 views at 7 days; the best older Short (13 Nov) reached 2,681.
  Judge after 6 Shorts: a win is a median above 1,500 views at 48 h, or any single Short above 5,000, or a median
  engaged/views ratio >= 60% (Dec baseline ~49%).

## Rules for the review
- Change ONE lever at a time. Keep a change for at least 4 Shorts unless it is clearly worse (>40% below baseline).
- Data: Windsor.ai `youtube` connector (views, engaged_views, average_view_percentage, average_view_duration, likes,
  shares, subscribers_gained per video; audience retention curve via elapsed_video_time_ratio + audience_watch_ratio with
  a video filter) and Windsor `instagram`. Primary KPIs: engaged/views (stayed-to-watch proxy), then avg % viewed,
  then views @48h.
- Copy whatever the top Short did. If one Short beats the median by 2x, make the next Short in the same slot
  as close a sibling as possible (same kind of topic, hook shape and length).
- Levers to try next, in order: (1) hook wording and first-frame image, (2) length 35-50 s vs 65-80 s,
  (3) topic mix (more animal/absurd vs military), (4) post times, (5) voice, (6) title format.

## Results log (newest first)
| Date posted | Slot | Short | Views | Engaged % | Avg % viewed | Notes |
|---|---|---|---|---|---|---|
| 2026-12-07 | 11:00 | Chicken farmer fooled Hitler (Garbo) | 1,054 | 53 | 89 | pre-E1 |
| 2026-12-05 | 19:00 | Tsavo lions | 1,301 | 51 | 65 | pre-E1 |
| 2026-12-05 | 11:00 | Schwerer Gustav | 1,221 | 51 | 68 | pre-E1 |
| 2026-12-02 | 11:00 | Mozart's starling | 1,284 | 37 | 86 | pre-E1 |
| 2026-11-20 | 11:00 | Lawn chair Larry | 1,882 | 62 | 67 | breakout |
| 2026-11-13 | 11:00 | "watch what happens here" | 2,681 | 80 | 44 | best ever |
| 2026-12-08 | 19:00 | Project Pigeon | (pending) | | pre-E1 |
| 2026-12-08 | 11:00 | Castle Itter | (pending) | | pre-E1 |
| 2026-12-07 | 19:00 | RAF Cat Drop | 211 @12h | 5 | pre-E1 |

## Decisions log
- 2026-12-09: E1 started (retention upgrade). Windsor data: the swipe-away in the first seconds is the bottleneck; opening rule added.
