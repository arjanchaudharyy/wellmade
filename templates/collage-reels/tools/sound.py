"""Real sound effects and a music bed from ElevenLabs, made ready for tools/mix.py. Needs ELEVENLABS_API_KEY.

    uv run --with numpy python tools/sound.py sfx --style collage [--takes 3] [--force]     # the palette for a style -> sfx/<kind>-<n>.wav
    uv run --with numpy python tools/sound.py one hit "deep cinematic boom, short" --dur 1.5  # one custom kind -> sfx/hit-<n>.wav
    uv run --with numpy python tools/sound.py music "bright lo-fi pop, 112 bpm, no vocals" --len 24 [--out music/track.mp3]
    uv run --with numpy python tools/sound.py list                                           # what is in sfx/

Every take is cut to its first sound, faded at the end, and set to a peak of -1 dBFS. sfx/index.json records where each
take peaks, so mix.py can put the peak of a whoosh exactly on the cut. Existing takes are kept unless you pass --force.
Your own files work too: drop sfx/<kind>-<n>.wav in by hand and run `uv run --with numpy python tools/sound.py list` to index them.
"""
import json, os, subprocess, sys, urllib.request
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SR = 48000
arg = lambda k, d: type(d)(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d

# The palettes. Each kind is [prompt, seconds]. The kinds match the cues plan.py writes.
# Prompts name the material, the size, the attack, and the tail. "no music, no voice" keeps a clip clean.
CLEAN = ", isolated sound effect, no music, no voice, dry, no reverb tail"
PALETTES = {
    "collage": {
        "pop":    ["soft bubbly pop, a sticker slapped onto paper, short and bright", 0.5],
        "tick":   ["tiny crisp UI tick, a single click of a plastic switch", 0.3],
        "paper":  ["a photo print slapped down on a wooden desk, paper flap", 0.6],
        "thump":  ["rubber stamp pressed hard onto paper on a desk, one thud", 0.6],
        "whoosh": ["fast clean whoosh swipe, air moving past the microphone, short", 0.8],
        "tape":   ["a strip of masking tape torn off the roll", 0.6],
        "marker": ["felt tip marker squeak drawing one quick line on paper", 0.7],
        "riser":  ["short airy whoosh riser swelling up into a reveal", 1.5],
    },
    "paper": {
        "paper":  ["a sheet of thick paper placed down on a table, soft flap", 0.6],
        "thump":  ["heavy rubber stamp slammed onto paper, deep wooden thud", 0.7],
        "flip":   ["one calendar page torn off and flipped, quick paper tear and flutter", 0.7],
        "tear":   ["thick paper torn slowly in half, long rip", 1.2],
        "whoosh": ["soft paper swish, a sheet sliding fast across a desk", 0.7],
        "hit":    ["warm soft orchestral hit with a low drum, cinematic and gentle", 1.6],
        "pop":    ["small cardboard cutout popped into place, light tap", 0.4],
    },
    "hand": {
        "hit":    ["huge cinematic bass boom impact with a sub drop", 2.5],
        "riser":  ["tense rising swell building to a peak, cinematic riser", 2.5],
        "flash":  ["bright metallic shimmer flash, short", 0.8],
        "scribble": ["pencil scribbling fast on rough paper", 1.0],
        "whoosh": ["deep heavy whoosh passing close", 1.0],
    },
    "ui": {
        "click":  ["a single crisp computer mouse click, close and dry", 0.3],
        "key":    ["one soft laptop keyboard key press, single keystroke, close", 0.25],
        "tick":   ["tiny soft UI tick, a scroll wheel notch", 0.25],
        "pop":    ["soft glassy UI pop, a label appearing", 0.4],
        "whoosh": ["short airy swipe, a card flicked across a desk, quick", 0.6],
        "hit":    ["short punchy sub drop with a clean snap, modern, tight", 1.2],
    },
    "launch": {
        "tick":   ["clean modern UI click, soft and precise", 0.3],
        "whoosh": ["sleek digital whoosh transition, short", 0.7],
        "hit":    ["punchy modern trailer hit with a short sub tail", 1.4],
        "riser":  ["short modern synth riser building into a drop", 2.0],
        "pop":    ["soft glassy UI pop notification", 0.4],
    },
}
PEAK_ALIGNED = {"whoosh", "riser", "hit"}   # these are placed so their loudest moment lands on the cue, not their start

def key():
    k = os.environ.get("ELEVENLABS_API_KEY")
    if not k: sys.exit("Set ELEVENLABS_API_KEY first. Never paste the key into a file in the repo.")
    return k

def post(path, body):
    req = urllib.request.Request(f"https://api.elevenlabs.io{path}", data=json.dumps(body).encode(),
                                 headers={"xi-api-key": key(), "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r: return r.read()

def decode(data):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], input=data, check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

def clean(x):
    """Cut to the first sound, fade the end, peak at -1 dBFS. Returns the audio and its peak time in seconds."""
    mono = np.abs(x).max(1)
    if mono.max() < 1e-5: return x, 0.0
    on = int(np.argmax(mono > mono.max() * 0.03))   # the first sample above -30 dB of the peak
    x = x[max(0, on - int(0.004 * SR)):]
    fade = min(len(x), int(0.08 * SR)); x[-fade:] *= np.linspace(1, 0, fade)[:, None]
    x *= 10 ** (-1 / 20) / np.abs(x).max()
    env = np.convolve(np.abs(x).max(1), np.ones(480) / 480, "same")
    return x, float(np.argmax(env) / SR)

def write(x, path):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "pipe:0", "-c:a", "pcm_s16le", path], input=x.astype(np.float32).tobytes(), check=True)

def make(kind, prompt, dur, takes, force):
    os.makedirs("sfx", exist_ok=True)
    for n in range(1, takes + 1):
        path = f"sfx/{kind}-{n}.wav"
        if os.path.exists(path) and not force: print(f"  keep {path}"); continue
        data = post("/v1/sound-generation", {"text": prompt + CLEAN, "duration_seconds": max(0.5, min(22, dur)), "prompt_influence": 0.6})
        x, _ = clean(decode(data)); write(x, path); print(f"  made {path} ({len(x) / SR:.2f} s)")

def index():
    """sfx/index.json: {kind: [{"file", "peak"}]} for every sfx/<kind>-<n>.wav."""
    out = {}
    for f in sorted(os.listdir("sfx")) if os.path.isdir("sfx") else []:
        if not f.endswith(".wav") or "-" not in f: continue
        kind = f.rsplit("-", 1)[0]
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"sfx/{f}", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], check=True, capture_output=True).stdout
        x = np.frombuffer(raw, np.float32).reshape(-1, 2)
        env = np.convolve(np.abs(x).max(1), np.ones(480) / 480, "same")
        out.setdefault(kind, []).append({"file": f"sfx/{f}", "peak": round(float(np.argmax(env) / SR), 3), "align": "peak" if kind in PEAK_ALIGNED else "start"})
    os.makedirs("sfx", exist_ok=True); json.dump(out, open("sfx/index.json", "w"), indent=1)
    for k, v in out.items(): print(f"  {k:9s} {len(v)} take(s)  " + ", ".join(f"{os.path.basename(t['file'])} peak {t['peak']:.2f}s" for t in v))
    return out

mode = sys.argv[1] if len(sys.argv) > 1 else "list"
if mode == "sfx":
    style = arg("--style", "collage")
    if style not in PALETTES: sys.exit(f"--style is one of {', '.join(PALETTES)}")
    for kind, (prompt, dur) in PALETTES[style].items():
        print(kind); make(kind, prompt, dur, arg("--takes", 3), "--force" in sys.argv)
    index()
elif mode == "one":
    kind, prompt = sys.argv[2], sys.argv[3]
    make(kind, prompt, arg("--dur", 1.0), arg("--takes", 2), "--force" in sys.argv); index()
elif mode == "music":
    prompt, out = sys.argv[2], arg("--out", "music/track.mp3")
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    data = post("/v1/music", {"prompt": prompt, "music_length_ms": int(arg("--len", 30.0) * 1000)})
    open(out, "wb").write(data); print(f"{out} ({len(data) // 1024} KB). Listen to it before you use it.")
elif mode == "list":
    index()
else:
    sys.exit(__doc__)
