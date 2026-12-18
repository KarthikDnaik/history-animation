# Direction rules for every Nuke In Action video (learned from Karthik's references)

## Story & script
- Write a direction sheet first: look, key moment per shot, motion, framing, palette (3–5 colours), avoid-list.
- Hook (first line AND first frames) must open a curiosity gap and cause an emotion in under a second.
- Every moment must feel like the best thing the viewer could be watching — no dull stretches.
- Make it to be *sent*: one fact that makes the viewer feel smart; CTA "Send this to …".
- Humour + curiosity. Specific facts and numbers. Topics never repeat (topics-done.md).
- Titles come from the most-viewed existing videos on the topic, not invented.

## Look
- Blocky brick-game characters (3D block avatars, blocky animals), detailed large-production sets with depth,
  varied cinematic angles, not flat sets.
- One key still per shot first; small props drawn bigger than instinct; one clear subject per frame.
- Numbers and big words land on objects in the scene (signs, tags, boards, screens), not floating cards.
- Text-behind-subject: the hero's name stands huge behind them, partly covered.
- A diagram that builds with the words (labels type, arrows draw, a moving-marker timeline/counter).
- A repeated/clone grid on multiplier lines ("194 men", "the rats came").
- Handwriting when a line mentions writing; picture-in-picture over a darkened grid for quoted lines.

## Motion & camera
- Camera moves only on story events: gentle push/pan/pull 0.6–1.5 s ease-in-out for transitions; fast push ~0.28 s only
  for reveals/key numbers, then pull out or pan; never the same move every shot. No push-ins that end on a face/eyes.
- Three motion layers per shot: main action + secondary + 2–4 ambient loops. Anticipation → release → settle; no linear
  motion; entrances ease-out, exits ease-in. No jitter/vibration.
- Jokes land on a cut to a reaction close-up with a beat of silence.
- A cut or beat change about every 2–3 s; transitions at sentence breaks: whip/spin, one glitch-slice on a key word.
- Anti-slideshow check before delivery (no still stretch > ~1 s except the joke beat).

## Edit
- Persistent one-line context header on top; word-by-word captions, 1–3 word chunks, the stakes word ~1.45× bigger.
- Impact card (black, big red words) on the payoff line; CTA pill under the captions at the end.
- Perfect loop: the last frame flows into the first. Never end on a branding card.

## Audio
- English narration, Qwen3-TTS speaker Aiden: smooth, warm, subtle, relaxed — no breathiness or gasps; no speed-up.
- NO background music. NO background voices/crowd chatter.
- Effects and beds quiet, well under the voice (mix: effects at voice − 17 LU, ducked under speech).

## House style since 30 Nov 2026 (Karthik approved the coffee-experiment sample: "use same from now on")
Copy the reference "money haircut" short exactly; do not mix in the earlier editing rules above where they conflict.
- Look: flat 2D cartoon cast (bean bodies, round heads, sleepy lidded eyes, noodle arms, thick dark-plum outlines) in
  warm, detailed, hand-painted 3D rooms with grime, candles and shallow depth of field.
- Editing: hard cuts ~every 2 s on sentence starts; object close-ups with blurred backgrounds; locked cameras with slow
  drift; one 3-frame fade-from-white on a change of place. NO captions, header, CTA pill, whip/spin/glitch, impact cards,
  name tags. Loop not required.
- Audio: one smooth VoiceDesign narrator in one pass (~160 wpm, 0.5–0.9 s sentence pauses, breaths gated); real recorded
  CC0 foley only (never synthetic), quiet; a soft plucked guitar/piano bed ~15 LU under the voice, dropped for the joke.

## Growth rules (2 Dec 2026, from YouTube's analysis of the channel — Shorts stuck at ~1k views)
- Open on the most bizarre/high-stakes moment, never "In 19xx…"; year/context at 5-6 s.
- Alternate: 11:00 slot = high-stakes military (survival, bizarre weapons/engineering, deception, blunders);
  19:00 slot = animal/absurd history.
- 35-50 s; end right on the punchline — no epilogue.
- Concrete titles from the most-viewed videos on the topic; no #shorts/#foryou or vague teasers in titles.
- (5 Dec 2026 update) Length is now 65-80 s with 2-3 twists building suspense (breakouts were 72-85 s, 68-79% stayed).
  End abruptly on the last twist; NEVER a "send this to…" CTA line. First 2 s = the peak moment of tension/action.

## Retention upgrade (9 Dec 2026) — overrides "no captions/no header"
- Proven topics only (stories that already have 1M+ view Shorts elsewhere), retold better.
- Persistent top title line (HEADER) + word-by-word captions with red stakes words / yellow names and numbers.
- Real composed music (Kevin MacLeod, CC BY 4.0, credit in every description) ~10 LU under the voice instead of the quiet bed.


## Story loop (18 Dec 2026, reference reel "dopamine addiction loop") - applies to EVERY script
Dopamine peaks when the outcome is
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
