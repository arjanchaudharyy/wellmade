"""src/plan.json + public/voice.wav (+ optional music) -> out/mix.wav. Every effect is synthesized here: no samples to license.

    uv run --with numpy --with scipy --with soundfile python tools/mix.py [--music music/track.mp3] [--fx-db -6]

The voice leads. Music sits under it and ducks while words play. Effects land on the cues plan.py wrote:
pop (a sticker, a note, a word landing), tick (a pill), paper (a card or window landing), thump (a stamp), whoosh (a whip).
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SR = 48000
arg = lambda k, d: type(d)(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
P = json.load(open("src/plan.json"))
N = int(P["out"] * SR) + SR
rng = np.random.default_rng(7)

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def fit(x):
    out = np.zeros((N, 2), np.float32); out[: min(N, len(x))] = x[:N]; return out
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), x)
def hp(x, f): return sosfilt(butter(2, f, "highpass", fs=SR, output="sos"), x)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def db(v): return 10 ** (v / 20)

# --- the effects ---
PENTA = [0, 2, 4, 7, 9, 12, 14, 16]
def pop(step):
    f = 523.25 * 2 ** (PENTA[step % len(PENTA)] / 12); n = int(0.11 * SR); t = np.arange(n) / SR
    glide = f * (1 + 0.5 * np.exp(-t / 0.012))
    s = np.sin(2 * np.pi * np.cumsum(glide) / SR) * env(n, 0.002, 0.045)
    s += 0.35 * hp(rng.standard_normal(n), 3000) * env(n, 0.0005, 0.004)   # the snap at the front
    return s * 0.55
def tick():
    n = int(0.04 * SR); return bp(rng.standard_normal(n), 2500, 7000) * env(n, 0.0005, 0.006) * 0.7
def paper():
    n = int(0.28 * SR); t = np.arange(n) / SR
    flutter = 0.6 + 0.4 * np.sin(2 * np.pi * 23 * t) ** 2
    return bp(rng.standard_normal(n), 1200, 7500) * env(n, 0.01, 0.07) * flutter * 0.55
def thump():
    n = int(0.25 * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(110 * np.exp(-t / 0.05) + 48) / SR) * env(n, 0.002, 0.08)
    return body * 0.9 + bp(rng.standard_normal(n), 800, 4000) * env(n, 0.0005, 0.01) * 0.5
def whoosh(direction):
    n = int(0.42 * SR); t = np.arange(n) / SR
    sweep = np.exp(-((t - 0.26) / 0.1) ** 2)                      # swells into the cut
    s = bp(rng.standard_normal(n), 400, 5000) * sweep * 0.5
    pan = {"whip-left": (-1, 1), "whip-right": (1, -1)}.get(direction, (0, 0))
    lr = np.linspace(pan[0], pan[1], n) * 0.6
    return np.stack([s * (1 - lr) / 2 * 2, s * (1 + lr) / 2 * 2], 1)

fx = np.zeros((N, 2), np.float32)
def place(sig, t):
    i = int(t * SR)
    if sig.ndim == 1: sig = np.stack([sig, sig], 1)
    j = min(N, i + len(sig))
    if 0 <= i < N: fx[i:j] += sig[: j - i]
steps = {}
for c in P.get("sfx", []):
    k = c["kind"]
    if k == "pop": steps[c["scene"]] = steps.get(c["scene"], -1) + 1; place(pop(steps[c["scene"]]), c["t"])
    elif k == "tick": place(tick(), c["t"])
    elif k == "paper": place(paper(), c["t"])
    elif k == "thump": place(thump(), c["t"])
    elif k == "whoosh": place(whoosh(c.get("dir", "")), c["t"])
fx *= db(arg("--fx-db", -6.0))

voice = fit(load("public/voice.wav")) if P.get("voice") else np.zeros((N, 2), np.float32)
mix = voice + fx
music_path = arg("--music", P.get("music") or "")
if music_path and os.path.exists(music_path):
    m = load(music_path)
    if len(m) < N: m = np.concatenate([m] * (N // len(m) + 1))
    m = fit(m) * db(-17)
    # duck the music while words play: 50 ms attack, 300 ms release
    lvl = np.abs(voice).mean(1); win = int(0.05 * SR)
    lvl = np.convolve(lvl, np.ones(win) / win, "same")
    duck = 1 - 0.55 * np.clip(lvl / (lvl.max() + 1e-9) * 4, 0, 1)
    duck = sosfilt(butter(1, 3, "lowpass", fs=SR, output="sos"), duck)
    fade = np.ones(N); tail = int(1.2 * SR); fade[-tail:] = np.linspace(1, 0, tail)
    mix += m * (duck * fade)[:, None]
else:
    print("no music: the voice and the effects carry it. Add a licensed or original track with --music.")

mix = np.tanh(mix * 1.1) / 1.1   # a soft limit; export.sh sets the final loudness
os.makedirs("out", exist_ok=True)
sf.write("out/mix.wav", mix[: int(P["out"] * SR)], SR, subtype="FLOAT")
print(f"out/mix.wav {P['out']:.2f} s | {len(P.get('sfx', []))} effects | music: {music_path or 'none'}")
