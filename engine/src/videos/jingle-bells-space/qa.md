# QA, 26 Dec 2026 (1938 frames, 64.6 s, 1080x1920, 30 fps, 35 shots). File: videos/jingle-bells-space-3d.mp4
Script, voice take and word timings unchanged. No new voice take was made.
## What was checked
- Before the render: a low-size preview of all frames, looked at every 6th frame; about 14 full-size stills and many smaller ones.
- Full-size render: every 6th frame looked at. Then two frames of every shot at 900 px wide (last shot included). That look found the second list below; 1142 frames in 20 shots were rendered again and looked at again at every 6th frame, with 12 of them at 900 px.
- Frame before and five or more frames after every cut, on the final file: clean. tools/check.py: no frame missing or frozen. It flags 795 to 814 as black: that is the dark space shot, meant so. blackdetect and freezedetect on the mp4: nothing.
- Sound measured on the final mp4: -14.0 LUFS, true peak -1.5 dB. Transcript = script.txt except the last line, heard as "It's still played". Captions = script.txt word for word. Nobody has listened to the mix.
## Found and fixed
- Shards at suit gloves and shirt cuffs; a doubled shirt on Elliot See; mirrored lettering on the hull.
- Earth missing from the cabin windows; parachute out of frame; consoles hiding the men in Mission Control.
- Head snapping in one frame ("weeks", 1230); radar scope flicker; frost too white; harmonica washed out.
- Captions covering the bells, a mouth and the museum label; a single "BY." left alone on a line.
- Second look: gap between helmet ring and suit; eyes not quite closing at the harmonica; curator's glasses without a lower rim; the radio man's tie was only painted on (now a real one); flotation collar sinking under the water and the diver's feet in it; a hard edge in the sky above the re-entry; hoses ending in mid-air; white-hot table and papers; harmonica black against the mouth; Stafford's face too bright ("see something"); empty black hall behind the museum case (now the spacecraft hangs there).
## Still weak
- Hands are low in detail and look large in the close-ups ("bells", "sleigh bells", "finger"). Faces are game quality with small, stiff smiles. No likeness of Schirra, Stafford or See is claimed.
- Schirra looks too young in the museum scenes. The museum hall is still dark, and the boy's striped top looks like pajamas.
- The carrier is a USS Midway model standing in for USS Wasp. The parachute is smaller and closer than in life. Mission Control is simplified.
- Some caption words stay 2 or 3 frames past their cut.
- The harmonica and bells are made from sampled notes and may sound a little clean.
## Facts (pages opened: Smithsonian Magazine, National Air and Space Museum, Smithsonian object record, NASA, Guinness)
- Supported: the report (north to south, very low), the signal, "You're too much" (Elliot See), harmonica and bells, planned and kept from the ground, first musical instruments in space, both given to the Smithsonian, harmonica retested by Schirra.
- "Planned it for weeks": Stafford's words are "two or three times before we took off"; post.md uses his words.
- The number of bells differs: the museum record says six, the magazine five.
- The sleigh with Santa pictures the joke. The agency badge and the harmonica maker's name are left out on purpose.

## Second look, 27 Dec: videos/jingle-bells-space-3d-v2.mp4 is the final file (never use jingle-bells-space-3d.mp4)
260 frames rendered again. hook: was a dim cabin with a red smudge in the window; now Santa's sleigh sweeps past the spacecraft in full sun from frame 0. see: helmet no longer glows pink. float, finger, still: harmonica was white-hot or looked mouldy; the engraving is readable now.
Checked: sound identical (MD5), 1938 frames, nothing black or frozen, other frames unchanged, new cuts clean, script = captions = voice.
Narration says "planned it for weeks"; Stafford said they practised two or three times before the flight (the description gives his words).
