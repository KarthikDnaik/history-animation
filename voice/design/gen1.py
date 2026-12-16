# slim VoiceDesign generation: only the TTS model in memory (whisper/SQUIM scoring runs separately: score.py)
import sys, os, glob, re, numpy as np, soundfile as sf, torch, librosa
torch.set_num_threads(2)
from qwen_tts import Qwen3TTSModel
exec(open("vdesign.py").read().split("def toks")[0].split("from qwen_tts import Qwen3TTSModel")[1])  # TEXT, INS
_loc = glob.glob(os.path.expanduser("~/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/*/model.safetensors"))
m = Qwen3TTSModel.from_pretrained(os.path.dirname(_loc[0]), device_map="cpu", dtype=torch.bfloat16)
seed = int(sys.argv[1]); torch.manual_seed(seed)
with torch.inference_mode():
    w, sr = m.generate_voice_design(text=TEXT, instruct=INS, language="English", max_new_tokens=1400)
a = w[0].astype(np.float32); a, _ = librosa.effects.trim(a, top_db=40)
os.makedirs("vd", exist_ok=True); sf.write(f"vd/take{seed}.wav", a, sr); print("done", seed, len(a) / sr, flush=True)
