# The look ladder and the moving number (27 Dec 2026)
From the snow-rally reel Karthik sent ("Learn from this and apply for going forward, don't make it lame"). It took one toy scene to film quality in 12 named steps. Every new 3D Short goes through this list on its first stills, and qa.md says which steps each set has.

## Look: 12 steps, in this order
1. Surface noise: no plain-colour surface larger than a hand.  2. Normal maps on ground, walls, cloth, wood.  3. Roughness maps: wet, worn and dusty parts shine differently.
4. **Contact shade (AO)**: engine/src/lib3d/look2.ts `ShadePass`, straight after the RenderPass and before CinePass. r 0.45 outdoors, 0.32 indoors, k 0.95.
5. **A sky with colour.** Outdoors the header sits on sky, so a pale grey sky makes the whole film grey. Deep zenith, warm horizon, cover 0.24-0.34, sun 17-35 degrees high, long shadows. Copy LANDR in santa-robbery/road.ts.
6. Soft long shadows.  7. Real reflections: headlamps, chrome, wet ground, ice, polished floors take the HDR sky (metalness 0.9, roughness 0.12), never flat white discs.
8. Light through skin, snow, beard and cloth edges: rim light on people. **No rim light on cars or other broad flat panels**: seen at a slant they turn cream all over.
9. Something small always in the air: dust, snow, breath, smoke.  10. Light beams where the sun or a lamp is in shot (`ShadePass.shot({ sun, shaft })`).
11. Speed: camera blur with `track` on every running or driving shot.
12. **Film colour**: `GRADE` from look2.ts in the last pass, 0.7-0.85. After it, check faces in shade: add the bounce fill (film.ts in santa-robbery: last point light at the camera, decay 0, 0.62, warm) so a face is never a dark hole.
Compare the old and new still side by side at 540 px before the full render.

## Story: what kept us watching
- Frame 0 is the best picture of the film.
- **One moving number** under the header while the story runs (santa-robbery/Robbery.tsx `Loot`: STOLEN $0 -> $12,000 -> $0 in red). It must be true, taken from the script, and it must end somewhere surprising. Ideas: planes left, days alive, miles to go, litres of water, prisoners free. Leave it out when the story has no honest number, or it covers a face.
- Something visibly new every 2 to 3 seconds; two turns ("but", "that's when") in the middle.
- The last picture should lead back into the first.
