# QA, 22 Dec 2026 (v5, 1433 frames)
Looked at every 5th-8th frame of the whole video + automatic frame-difference check on all 1433 frames: 8 jumps, all on a muzzle flash or blast; no frozen frames.
Fixed after the first version (v4, reel of 22 Dec): path through the trench wall, cone "grass", flat walls, dog sunk in the ground (feet now on the
drawn mesh), dog stopping mid-run, no dogs in the "starved" shot, bowl hidden, soldiers missing at the trench, caption pop overlap, loudness -16.4 -> -14.2.
Lesson: after killing a render, check with ps that the node process is gone; a surviving one kept writing old frames into the QA folder.
