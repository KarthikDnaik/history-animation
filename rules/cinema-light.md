# Light, lens and motion rules for every 3D Short (22 Dec 2026)
Adapted from the "master animated shorts" guide Karthik supplied (22 Dec). Code: engine/src/lib3d/cine.ts, wired in engine/src/videos/dogs/Dogs.tsx.
We keep OUR look (real 3D models, true history, our captions and header). Not taken over: its flat-paint cast, invented "what if" stories, one-word captions.

## Light
1. Plan the light first: every shot names ONE light the viewer can see (sun, fire, lamp, window, blast). It lights the character, casts the shadow
   and colours the rim. Write it in the shot list.
2. Rim: a thin edge of that light's colour on its side of the character, gone on the far side (addRim + RIM.dir/col/k). k about 0.5; more turns
   dark fur brown when the camera is behind. Point RIM.dir at the shot's real key light.
3. Shadows are blue-violet, never grey or black; shadow about 0.4 of the lit brightness. Darkest 5% of the frame around 30 of 255.
4. Glow keeps its colour: nothing burned to white. Day exteriors: median brightness 115-140, never over 150.
5. Every lamp or fire that matters casts a shadow; soft dark contact under everything that touches the ground. Side or back light for reveals.
## Lens
6. Depth of field on EVERY shot (CinePass): sharp subject, soft far layers and foreground. ap 12-18 close, 10-12 medium, 8-10 wide. Focus follows the
   nearest subject in frame, or set F.focus for a rack focus. Foreground blur never crosses a face.
7. Camera motion blur comes from the camera's previous frame, never across a cut. When the camera follows a subject, set `track` so it stays sharp.
8. The camera always moves a little; a new visual idea every 2-4 s. Lens low (0.5-1.3 m). The camera never enters a wall or the ground, and grass, posts or
   wire never cross a face.
## Motion
9. Actions: slow wind-up, short fast move, then hold. No idle wobble. The face reacts first, the body about 12 frames later. Impacts stop on one frame.
10. Thrown or blown things fall, land and STAY. Damage stays. Nothing floats, nothing passes through anything.
## Story and sound
11. First frame already shows the strange thing, moving. Hook under 20 words, done by 6 s, one oddly exact detail. Something goes wrong at 25-50%, the turn at
    50-70%. Last line under 15 words, last word within 1.2 s of the end.
12. Every spoken claim is on screen as it is said; hold the proof 0.3 s past its word. Look at 2-4 real photos of each main object before building it.
13. After every trim, transcribe the voice again and compare it word for word. Keep the clean voice and the separate sound layers.
14. Each blast or hit: cause, travel, impact, settling debris. One background sound per place. Music and effects 15-19 LU under the voice.
