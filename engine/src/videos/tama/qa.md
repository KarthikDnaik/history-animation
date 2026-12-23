# Tama (2D reserve): second look by the posting run, 23 Dec 2026 — FAILED, not posted

Checked: contact sheet of every 6th frame (371 frames at 270 px, all read), full-size frames of doubtful spots, every frame of one
caption pop (772-795), loudness (ebur128: -14.1 LUFS, true peak -1.3 dB: pass), voice transcribed with faster-whisper small.en and
medium.en, plus a band-pass syllable envelope.

Failures:
1. **Hook word missing (items 8/11, voice vs script).** Script and caption: "A dying railway made a stray cat its STATIONMASTER."
   Audio 2.28-2.70 s: "its station." Both models hear "station" (p=0.98), even with the script given as the prompt; the envelope
   shows one syllable burst with no "-master" (the later "super stationmaster" at 44.9-45.8 s shows both bursts and is heard
   correctly). The first 3 s are wrong. Fix: re-voice the hook (or the whole take) and re-cut; then re-check.
2. **Caption pop overlap (item 9).** captions.tsx popped each word from scale 1.28/1.08/1.02, so for 2 frames every new word overlaps
   the word before (e.g. frames 780-781 "CALICO"/"CALLED"). Fixed in code (0.82/0.93/0.98); the published file still has it.
   The same 1.28 pop is in every 2D captions.tsx (bill, nils, barb, poyais, tirpitz, ... 45 folders): those files fail item 9 too.
   Splicing method that works (tested): re-render only the first 3 frames of each word via a <Freeze> wrapper composition and paste
   the caption band (rows ~1650-2100 at 1440x2560) into the original frames; outside the band new renders match within ~2.5/255.
   Run ONE remotion process only: two parallel processes produced 285 identical frames.
Not faults: the office shot at 50-54 s looked like two merged men on the sheet, but that was two neighbouring tiles; at full size the
framing is fine. Header over the clock in the last shot still reads fine (it has an outline).
