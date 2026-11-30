import { SHOTS, TOTAL, FPS } from "/home/claude/shorts/src/videos/jack/story";
import { EDIT_CUES } from "/home/claude/shorts/src/videos/jack/edit";
import W from "/home/claude/shorts/src/videos/jack/words.json";
import * as fs from "fs";
fs.writeFileSync("/home/claude/jack/audio/cues.json", JSON.stringify({ FPS, TOTAL, SHOTS, words: (W as any).words, edit: EDIT_CUES }));
console.log(TOTAL, EDIT_CUES.TRANS.length, JSON.stringify(EDIT_CUES.TRANS.map(t => t.kind[0] + t.f)));
