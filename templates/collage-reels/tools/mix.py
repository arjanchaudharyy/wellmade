"""src/plan.json + public/voice.wav (+ optional music) -> out/mix.wav.

    uv run --with numpy --with scipy --with soundfile python tools/mix.py [--music music/track.mp3] [--fx-db 0] [--music-db -17] [--ring 19.6] [--gain tick=+10,whoosh=+8]

--ring cuts the music at that second and rings its last chord out, for a generated track that stops dead before the end card.

The voice leads. Music sits under it and ducks while words play. Effects land on the cues plan.py wrote:
pop (a sticker, a note, a word landing), tick (a pill), paper (a card or window landing), thump (a stamp), whoosh (a whip),
flip (a date page), hit (a title), tear (a tear or a rip), and any kind you name in an item's "sfx" or in the reel's "sfx" list.

Real samples win: if sfx/index.json (from tools/sound.py) has takes for a kind, mix.py uses them. It rotates the takes so
two cues in a row never sound the same, and shifts the pitch a little on each. A whoosh or a riser lands with its peak on the
cue. Every other sample lands with its first sound on the cue. With no samples, a simple synthesized version plays instead.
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
def marker():   # a felt pen drawn across paper: grainy, a little rough, about a third of a second
    n = int(0.34 * SR); t = np.arange(n) / SR
    grain = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 37 * t + 2 * np.sin(2 * np.pi * 5 * t)))
    return bp(rng.standard_normal(n), 2200, 9000) * env(n, 0.02, 0.12) * grain * 0.5
def thump():
    n = int(0.25 * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(110 * np.exp(-t / 0.05) + 48) / SR) * env(n, 0.002, 0.08)
    return body * 0.9 + bp(rng.standard_normal(n), 800, 4000) * env(n, 0.0005, 0.01) * 0.5
def click():   # a mouse click: a hard tick and a short body
    n = int(0.05 * SR); t = np.arange(n) / SR
    return (bp(rng.standard_normal(n), 1500, 6500) * env(n, 0.0003, 0.004) + 0.4 * np.sin(2 * np.pi * 1900 * t) * env(n, 0.0005, 0.008)) * 0.8
def key():     # one key of a laptop keyboard, a little different each time
    n = int(0.035 * SR); return bp(rng.standard_normal(n), 1800, 8000) * env(n, 0.0003, 0.005) * (0.35 + 0.2 * rng.random())
def pixels(dur):   # a pixel wipe: a fast run of tiny ticks that thins out
    n = int((dur + 0.05) * SR); out = np.zeros(n); k = 0.0
    while k < dur:
        t = tick() * (0.5 + 0.5 * rng.random()); i = int(k * SR); out[i:i + len(t)] += t[: n - i]; k += 0.018 + 0.03 * (k / dur)
    return out * 0.8
def whoosh(direction):
    n = int(0.42 * SR); t = np.arange(n) / SR
    sweep = np.exp(-((t - 0.26) / 0.1) ** 2)                      # swells into the cut
    s = bp(rng.standard_normal(n), 400, 5000) * sweep * 0.5
    pan = {"whip-left": (-1, 1), "whip-right": (1, -1)}.get(direction, (0, 0))
    lr = np.linspace(pan[0], pan[1], n) * 0.6
    return np.stack([s * (1 - lr) / 2 * 2, s * (1 + lr) / 2 * 2], 1)

# real samples from tools/sound.py, if there are any
SAMPLES = json.load(open("sfx/index.json")) if os.path.exists("sfx/index.json") else {}
GAIN = {"pop": -12, "tick": -15, "paper": -10, "thump": -7, "whoosh": -9, "flip": -9, "hit": -5, "tear": -7, "riser": -11, "tape": -11, "marker": -12, "flash": -10, "scribble": -12, "click": -8, "key": -6}
# --gain key=+6,tick=+10 changes one kind's level for this mix (a film with no voice needs its UI sounds louder)
for kv in filter(None, arg("--gain", "").split(",")):
    k, v = kv.split("="); GAIN[k.strip()] = GAIN.get(k.strip(), -10) + float(v)
_cache, _turn = {}, {}
def sample(kind, step=0):
    """The next take of a kind, pitched a little differently each time, and where its sync point is."""
    takes = SAMPLES.get(kind)
    if not takes: return None, 0.0
    n = _turn.get(kind, -1) + 1; _turn[kind] = n; tk = takes[n % len(takes)]
    if tk["file"] not in _cache: _cache[tk["file"]] = load(tk["file"])
    x = _cache[tk["file"]]
    # pops climb a little through a scene; everything else varies by up to +-3 percent
    rate = 2 ** ((PENTA[step % 5] * 0.25) / 12) if kind == "pop" else 1 + 0.03 * (rng.random() * 2 - 1)
    idx = np.arange(0, len(x) - 1, rate); i0 = idx.astype(int); fr = (idx - i0)[:, None]
    y = x[i0] * (1 - fr) + x[i0 + 1] * fr
    return y * db(GAIN.get(kind, -10)), (tk["peak"] / rate if tk.get("align") == "peak" else 0.0)

fx = np.zeros((N, 2), np.float32)
def place(sig, t):
    i = int(t * SR)
    if sig.ndim == 1: sig = np.stack([sig, sig], 1)
    j = min(N, i + len(sig))
    if 0 <= i < N: fx[i:j] += sig[: j - i]
def pan(sig, direction):
    if sig.ndim == 1: sig = np.stack([sig, sig], 1)
    a, b = {"whip-left": (-0.6, 0.6), "whip-right": (0.6, -0.6)}.get(direction, (0, 0))
    lr = np.linspace(a, b, len(sig))
    return sig * np.stack([1 - lr, 1 + lr], 1)
SYNTH = {"pop": None, "tick": lambda c: tick(), "paper": lambda c: paper(), "flip": lambda c: paper(), "tear": lambda c: np.concatenate([paper(), paper()]),
         "thump": lambda c: thump(), "hit": lambda c: thump() * 1.3, "click": lambda c: click(), "key": lambda c: key(), "pixels": lambda c: pixels(c.get("dur", 0.35)), "marker": lambda c: marker(), "whoosh": lambda c: whoosh(c.get("dir", ""))}
steps, missing, used = {}, set(), 0
for c in P.get("sfx", []):
    k = c["kind"]
    if k == "pop": steps[c.get("scene", 0)] = steps.get(c.get("scene", 0), -1) + 1
    sig, sync = sample(k, steps.get(c.get("scene", 0), 0))
    if sig is not None:
        used += 1
        if c.get("align") == "end": sync = len(sig) / SR   # a riser that ends on the cue
        place(pan(sig, c.get("dir", "")) if k == "whoosh" else sig, c["t"] - sync); continue
    if k == "pop": place(pop(steps[c.get("scene", 0)]) * db(-6), c["t"]); continue
    if k in SYNTH: place(SYNTH[k](c) * db(-6), c["t"] - (0.26 if k == "whoosh" else 0)); continue
    missing.add(k)
fx *= db(arg("--fx-db", 0.0))
if missing: print(f"no samples and no synth for: {', '.join(sorted(missing))}. Make them: uv run --with numpy python tools/sound.py one <kind> \"<prompt>\"")
print(f"{used} cues used real samples" if used else "no sfx/index.json: using synthesized effects. Run tools/sound.py sfx for real ones.")

voice = fit(load("public/voice.wav")) if P.get("voice") else np.zeros((N, 2), np.float32)
mix = voice + fx
music_path = arg("--music", P.get("music") or "")
if music_path and os.path.exists(music_path):
    m = load(music_path)
    if len(m) < N: m = np.concatenate([m] * (N // len(m) + 1))
    m = fit(m) * db(arg("--music-db", -17.0))
    # duck the music while words play: 50 ms attack, 300 ms release
    lvl = np.abs(voice).mean(1); win = int(0.05 * SR)
    lvl = np.convolve(lvl, np.ones(win) / win, "same")
    duck = 1 - 0.55 * np.clip(lvl / (lvl.max() + 1e-9) * 4, 0, 1)
    duck = sosfilt(butter(1, 3, "lowpass", fs=SR, output="sos"), duck)
    fade = np.ones(N); tail = int(1.2 * SR); fade[-tail:] = np.linspace(1, 0, tail)
    ring = arg("--ring", 0.0)
    if ring > 0:
        # a generated track that stops dead: cut it at --ring seconds and let its last quarter second ring out for 2.5 s
        i = int(ring * SR); seg = m[i - int(0.25 * SR): i].copy(); t = np.arange(int(2.5 * SR)) / SR
        ir = rng.standard_normal(len(t)) * np.exp(-t / 0.6); ir = sosfilt(butter(2, 5000, "lowpass", fs=SR, output="sos"), ir)
        from scipy.signal import fftconvolve
        rg = np.stack([fftconvolve(seg[:, c], ir)[: len(t)] for c in range(2)], 1)
        rg *= np.sqrt(np.mean(seg ** 2)) / (np.sqrt(np.mean(rg[: int(0.3 * SR)] ** 2)) + 1e-9) * 0.7
        m[i:] = 0; m[i - int(0.02 * SR): i] *= np.linspace(1, 0, int(0.02 * SR))[:, None]
        j = min(N, i + len(rg)); m[i:j] += rg[: j - i]; fade[:] = 1
    mix += m * (duck * fade)[:, None]
else:
    print("no music: the voice and the effects carry it. Add a licensed or original track with --music.")

mix = np.tanh(mix * 1.1) / 1.1   # a soft limit; export.sh sets the final loudness
os.makedirs("out", exist_ok=True)
sf.write("out/mix.wav", mix[: int(P["out"] * SR)], SR, subtype="FLOAT")
print(f"out/mix.wav {P['out']:.2f} s | {len(P.get('sfx', []))} effects | music: {music_path or 'none'}")
