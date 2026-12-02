# usage (in /home/claude/<slug>/tts, with script.txt): python vdesign.py <takes>
# Qwen3-TTS VoiceDesign: whole script in one pass per take (one consistent voice, natural rhythm). Picks by Whisper match + SQUIM.
import sys, time, re, difflib, json, numpy as np, soundfile as sf, torch, librosa
torch.set_num_threads(2)
from qwen_tts import Qwen3TTSModel
TEXT = " ".join(l.strip() for l in open("script.txt") if l.strip())   # one script line per row; numbers spelled out
INS = ("A male narrator in his early thirties with a warm, smooth, mid-low voice and a clear American accent. "
       "Relaxed, conversational storytelling with dry, deadpan humour, like a witty history YouTuber explaining something absurd to a friend. "
       "Steady medium pace, clean articulation, short natural pauses between sentences. Smooth and effortless, no breathiness, no rasp, no gasps.")
def toks(s): return re.sub(r"[^a-z0-9 ]", " ", s.lower().replace("-"," ")).split()   # whisper digits lower the match a little; read the hyp
import os, glob
# load from the local HF cache when present: transformers 4.57 calls the HF API for repo ids and HF rate-limits (429) this box's IP
_loc = glob.glob(os.path.expanduser("~/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/*/model.safetensors"))
MID = os.path.dirname(_loc[0]) if _loc else "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"
m = Qwen3TTSModel.from_pretrained(MID, device_map="cpu", dtype=torch.bfloat16)
import os; os.makedirs("vd", exist_ok=True)
import torchaudio; from faster_whisper import WhisperModel
sq = torchaudio.pipelines.SQUIM_OBJECTIVE.get_model(); wm = WhisperModel("small.en", device="cpu", compute_type="int8")
n = int(sys.argv[1]); res = []
for k in range(n):
    t0 = time.time(); torch.manual_seed(500 + k)
    w, sr = m.generate_voice_design(text=TEXT, instruct=INS, language="English", max_new_tokens=2048)
    a = w[0].astype(np.float32); a, _ = librosa.effects.trim(a, top_db=40)
    y16 = librosa.resample(a, orig_sr=sr, target_sr=16000)
    hyp = " ".join(s.text for s in wm.transcribe(y16, language="en")[0])
    mt = difflib.SequenceMatcher(None, toks(TEXT), toks(hyp)).ratio()
    with torch.no_grad(): _, pesq, _ = sq(torch.tensor(y16[:16000*30])[None])
    f0, _, _ = librosa.pyin(y16, fmin=60, fmax=300, sr=16000, frame_length=1024); f0 = f0[~np.isnan(f0)]
    sf.write(f"vd/take{k}.wav", a, sr)
    r = dict(k=k, dur=len(a)/sr, match=mt, pesq=float(pesq), f0=float(np.median(f0)), hyp=hyp.strip())
    res.append(r); print(json.dumps(r), f"({time.time()-t0:.0f}s)", flush=True)
json.dump(res, open("vd/takes.json", "w"), indent=1)
