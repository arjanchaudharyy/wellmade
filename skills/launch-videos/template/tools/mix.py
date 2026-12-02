"""Sound for the film. Times come from src/plan.json (tools/plan.py), so every effect lands with the picture. -> out/mix.wav

    python tools/mix.py

Rules (from the reference cut and from motion sound-design practice):
- The music carries the energy. Effects sit about 5 dB under it; everything but the impacts is high-passed at 160 Hz,
  so the low end belongs to the music.
- A sound marks where motion lands (an arrival, a click, a decision), not every small thing that moves.
- Every camera move gets a swoosh pair that starts before the camera lands, peaks as it lands, and pans with the move.
- Big moments (the drop, the last decision, the click) get an impact, and the music ducks under it.
- Repeated sounds (rows, steps) rise in pitch and alternate pan, so they never sound like a machine gun.
- Pops are tuned to the track's key (track.json "key"), on its pentatonic scale.
- While the camera flies, the music is low-passed, and it opens up as the camera lands.
- Loudness: -14 LUFS integrated, true peak under -1 dBTP.

Every effect is synthesized below. No third-party samples. If sfx/<name>.wav or .mp3 exists (for example from tools/gen_sfx.py),
it replaces the synthesized version of that sound: whoosh, riser, impact, shimmer, click, tick, pop.
"""
import json, math, os, re, subprocess, sys
import numpy as np, soundfile as sf, librosa

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); SR = 44100
J = json.load(open(os.path.join(R, "src", "plan.json"))); OUT = J["out"]; M = J["music"]; N = int(OUT * SR); T = np.arange(N) / SR
DROP = M["drop"]; SC = J["scenes"]
os.makedirs(os.path.join(R, "out"), exist_ok=True)
rng = np.random.default_rng(7)


# ---------------- synthesis: each returns a mono float32 array, peak 1 ----------------
def env_exp(n, tau, att=0.002):
    t = np.arange(n) / SR; return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / tau)
def norm(y): return (y / (np.abs(y).max() + 1e-9)).astype(np.float32)
def band_noise(dur, f0, f1, width=0.5, curve=None):
    """Noise whose pass band sweeps from f0 to f1 (log), via an STFT mask. width is the band's spread in octaves."""
    n = int(dur * SR); x = rng.normal(0, 1, n + 2048).astype(np.float32)
    S = librosa.stft(x, n_fft=1024, hop_length=256); fr = librosa.fft_frequencies(sr=SR, n_fft=1024)[:, None]
    u = np.linspace(0, 1, S.shape[1])[None, :] if curve is None else curve(np.linspace(0, 1, S.shape[1]))[None, :]
    fc = f0 * (f1 / f0) ** u
    mask = np.exp(-0.5 * (np.log2(np.maximum(fr, 20) / fc) / width) ** 2)
    return librosa.istft(S * mask, hop_length=256, length=n + 2048)[:n]

PENT = {"major": [0, 2, 4, 7, 9], "minor": [0, 3, 5, 7, 10]}
f0 = 261.63 * 2 ** (M["tonic"] / 12)
f0 = f0 * 2 if f0 < 350 else f0
SCALE = [f0 * 2 ** ((o * 12 + s) / 12) for o in range(3) for s in PENT.get(M["mode"], PENT["minor"])][:12]
TRIAD = [f0, f0 * 2 ** ((3 if M["mode"] == "minor" else 4) / 12), f0 * 2 ** (7 / 12)]

def syn_pop(f):
    n = int(0.28 * SR); t = np.arange(n) / SR; e = np.minimum(1, t / 0.003) * np.exp(-t / 0.075)
    return norm((np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.03)) * e)
def syn_tick():
    n = int(0.06 * SR); t = np.arange(n) / SR
    y = 0.6 * np.sin(2 * np.pi * 2800 * t) * np.exp(-t / 0.012) + 0.3 * np.sin(2 * np.pi * 5600 * t) * np.exp(-t / 0.006)
    y += 0.25 * band_noise(0.06, 5000, 5000, 0.6) * np.exp(-t / 0.004)
    return norm(y * np.minimum(1, t / 0.0015))
def syn_click():
    n = int(0.09 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for d, a in ((0.0, 1.0), (0.019, 0.55)):     # a mouse click: press, then release
        m = t >= d; tt = t[m] - d
        y[m] += a * (0.7 * band_noise(0.09, 3200, 3200, 0.7)[: m.sum()] * np.exp(-tt / 0.003) + 0.5 * np.sin(2 * np.pi * 1900 * tt) * np.exp(-tt / 0.007))
    return norm(y * np.minimum(1, t / 0.0015))
def syn_swoosh(dur, lo, hi, peak=0.78):
    """Air rushing past: a band sweep that peaks at `peak` of its length, then dies fast. Returns (y, peak seconds)."""
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    e = np.where(u < peak, (u / peak) ** 2.2, np.exp(-(u - peak) * dur / 0.07))
    y = band_noise(dur, lo, hi, 0.55, curve=lambda v: np.where(v < peak, (v / peak) ** 1.3, 1 + (v - peak) * 0.3)) * e
    return norm(y), peak * dur
def syn_thump():
    n = int(0.6 * SR); t = np.arange(n) / SR; f = 42 + 70 * np.exp(-t / 0.05)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.17) + 0.35 * band_noise(0.6, 900, 900, 1.0) * np.exp(-t / 0.012)
    return norm(y * np.minimum(1, t / 0.0015))
def syn_boom():
    n = int(1.4 * SR); t = np.arange(n) / SR; f = 36 + 14 * np.exp(-t / 0.2)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.55) * np.minimum(1, t / 0.004))
def syn_riser(dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    y = band_noise(dur, 350, 7000, 0.7, curve=lambda v: v ** 1.6) * u ** 2.4
    y += 0.15 * np.sin(2 * np.pi * np.cumsum(220 * 4 ** u) / SR) * u ** 2
    y[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))
    return norm(y), dur
def syn_shimmer():
    n = int(1.3 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for i, f in enumerate([SCALE[5] * 2, SCALE[7] * 2, SCALE[9] * 2]):
        y += np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * (4.5 + i) * t)) * np.minimum(1, t / (0.05 + 0.03 * i)) * np.exp(-t / 0.5) * (1 - 0.25 * i)
    return norm(y)

def load_or(name, synth):
    for ext in ("wav", "mp3"):
        p = os.path.join(R, "sfx", f"{name}.{ext}")
        if os.path.exists(p):
            y, _ = librosa.load(p, sr=SR, mono=True); y = norm(y)
            pk = np.argmax(librosa.feature.rms(y=y, hop_length=256)[0]) * 256 / SR
            return y, pk
    out = synth(); return out if isinstance(out, tuple) else (out, 0.0)

SW_AIR = load_or("whoosh", lambda: syn_swoosh(0.55, 900, 7500))
SW_BODY = load_or("whoosh_low", lambda: syn_swoosh(0.75, 260, 2400, 0.74))
SW_SMALL = syn_swoosh(0.32, 1500, 6000)
RISER = load_or("riser", syn_riser)
RISER_HI = syn_riser(0.9)
THUMP = load_or("impact", lambda: (syn_thump(), 0.0)); BOOM = syn_boom()
SHIM = load_or("shimmer", lambda: (syn_shimmer(), 0.0))
CLICK = load_or("click", lambda: (syn_click(), 0.0)); TICK = load_or("tick", lambda: (syn_tick(), 0.0))
POPS = {i: syn_pop(f) for i, f in enumerate(SCALE)}


# ---------------- placement ----------------
hi = np.zeros((N, 2), np.float32); low = np.zeros((N, 2), np.float32); duck = []
def put(buf, y, t, g=1.0):
    a = int(round(t * SR))
    if a < 0: y = y[-a:]; a = 0
    y = y[: max(0, N - a)]; buf[a:a + len(y)] += y * g
def place(snd, t, lvl, pan=0.5, p1=None, peak=False, bus=None, rate=1.0):
    y, pk = snd if isinstance(snd, tuple) else (snd, 0.0)
    if rate != 1.0: y = np.interp(np.arange(0, len(y) - 1, rate), np.arange(len(y)), y).astype(np.float32); pk /= rate
    y = y.copy(); a = int(0.0015 * SR); y[:a] *= np.linspace(0, 1, a)        # 1.5 ms attack: no instant edge for the AAC encoder to overshoot
    p = np.linspace(pan, pan if p1 is None else p1, len(y))
    put(hi if bus is None else bus, np.stack([y * np.cos(p * np.pi / 2), y * np.sin(p * np.pi / 2)], 1).astype(np.float32) * 1.41, t - pk if peak else t, lvl)
def pop(t, note, lvl=0.05, pan=None):
    note = max(0, min(len(SCALE) - 1, int(round(note))))
    place(POPS[note], t, lvl, 0.5 + 0.18 * math.sin(t * 7.1) if pan is None else pan)
def impact(t, lvl=0.32, boom=0.07):
    place(THUMP, t, lvl, bus=low); place(BOOM, t, boom, bus=low); duck.append((t, 0.35))

# camera moves: a swoosh pair that travels with the camera, peaking just before it lands (pre-lap)
BX = {k: v[0] for k, v in J["boards"].items()}; prev = J["shots"][0]["board"]
for i, s in enumerate(J["shots"][1:]):
    d = np.sign(BX[s["board"]] - BX[prev]); p0, p1 = (0.5 - 0.28 * d, 0.5 + 0.28 * d) if d else (0.44, 0.56)
    land = s["at"] + s["dur"]
    place(SW_AIR, land - 0.03, 0.30, p0, p1, peak=True)
    place(SW_BODY, land - 0.01, 0.42, p0, p1, peak=True)
    prev = s["board"]

for sc in SC:
    q, t = sc["cues"], sc["type"]
    if t in ("hook", "statement"):
        if sc["index"] == 0: place(THUMP, 0.0, 0.14, bus=low)
        pop(q["l1"] + 0.12, 3, 0.04); pop(q["l2"] + 0.2, 5, 0.045)
        if t == "hook" and sc.get("highlight"): place(TICK, q["sel"], 0.06, rate=1.1); place(CLICK, q["sel"], 0.2)
        if t == "statement": place(SHIM, q["l2"] + 0.25, 0.035)
    elif t == "list":
        for j, tr in enumerate(q["rows"]): pop(tr + 0.02, 1 + j * 1.2, 0.045, 0.35 + 0.3 * (j % 2)); place(TICK, tr + 0.02, 0.03, rate=1.0 + 0.04 * j)
        place(CLICK, q["bracket"], 0.32); pop(q["bracket"] + 0.15, 8, 0.03); place(SHIM, q["bracket"] + 0.2, 0.04); duck.append((q["bracket"], 0.12))
    elif t == "slate":
        place(RISER, q["lock"], 0.10, peak=True)
        impact(q["lock"], 0.36, 0.09)
        n = int(1.4 * SR); tt = np.arange(n) / SR; f = 34 + 36 * np.exp(-tt * 3.2)     # a deep sub drop under the slate
        sub = (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.4) * np.minimum(1, tt / 0.012)).astype(np.float32)
        put(low, np.stack([sub, sub], 1), q["lock"], 0.42)
        if sc.get("line"): pop(q["line"] + 0.1, 4, 0.03)
        if sc.get("select"): place(CLICK, q["select"], 0.32); pop(q["select"] + 0.04, 8, 0.03); place(SHIM, q["select"] + 0.2, 0.04)
    elif t == "scale":
        pop(q["bar"], 2, 0.035)
        for j, st in enumerate(q["steps"]):
            place(CLICK, st, 0.3 + 0.03 * j, 0.35 + 0.1 * j, rate=1.0 + 0.03 * j); pop(st + 0.01, 3 + j * 1.5, 0.035)
            if j: place(SW_SMALL, st - 0.02, 0.06, 0.4 + 0.07 * j, 0.5 + 0.07 * j, peak=True)
        impact(q["steps"][-1], 0.18, 0.03)
    elif t == "verdicts":
        for j, a in enumerate(q["rows"]):
            pop(a, 4 + j, 0.04, 0.4 + 0.2 * j)
            ok = sc["rows"][j].get("pass", True)
            place(CLICK, a + 0.06, 0.3 if ok else 0.34, rate=1.0 if ok else 0.9)
            if ok: pop(a + 0.07, 9, 0.035)
        impact(q["rows"][-1] + 0.06, 0.2, 0.04); duck.append((q["rows"][-1] + 0.06, 0.15))
    elif t == "end":
        land = next(s for s in J["shots"] if s["board"] == sc["id"]); land = land["at"] + land["dur"]
        impact(land, 0.24, 0.05); place(RISER_HI, land, 0.12, peak=True)
        pop(q["link"], 6, 0.05); place(TICK, q["link"] + 0.4, 0.05, rate=1.2)
        if sc.get("button"):
            place(SW_SMALL, q["cursor"][1] - 0.05, 0.06, 0.7, 0.5, peak=True)
            place(CLICK, q["click"], 0.42); impact(q["click"], 0.22, 0.05)
            place(RISER, q["click"], 0.06, peak=True); place(SHIM, q["click"] + 0.15, 0.045)
            for k, f in enumerate(TRIAD): place(syn_pop(f * 2), q["click"] + 0.01 * k, 0.03)      # a small chord: the sting
        if sc.get("note"): pop(q["note"] + 0.15, 5, 0.035)

# ---------------- the effects bus: high-pass the bright layer, add a short synthetic room, then the impacts ----------------
def ff(src, af):
    a, b = os.path.join(R, "out", "_a.wav"), os.path.join(R, "out", "_b.wav")
    sf.write(a, src, SR); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-af", af, b], check=True)
    y, _ = sf.read(b, dtype="float32"); os.remove(a); os.remove(b); return y[: len(src)]
hp = ff(hi, "highpass=f=160:poles=2,lowpass=f=14000:poles=2")
rl = int(1.1 * SR); rt = np.arange(rl) / SR
ir = np.stack([rng.normal(0, 1, rl), rng.normal(0, 1, rl)], 1) * np.exp(-rt / 0.28)[:, None]; ir[: int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
L2 = 1 << int(np.ceil(np.log2(len(hp) + rl)))
wet = np.stack([np.fft.irfft(np.fft.rfft(hp[:, ch], L2) * np.fft.rfft(ir[:, ch], L2), L2)[: len(hp)] for ch in (0, 1)], 1).astype(np.float32)
def rmsdb(y): return 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9)
hp = hp + 0.32 * wet * 10 ** ((rmsdb(hp) - rmsdb(wet)) / 20)
fx = hp + low

# ---------------- the music: one stretch of the track (two, joined bar to bar, if plan.py set a splice) ----------------
SRC = os.path.normpath(os.path.join(R, M["src"])); OFF = M["off"]
full, _ = librosa.load(SRC, sr=SR, mono=False); full = (np.stack([full, full]) if full.ndim == 1 else full).T.astype(np.float32)
def take(film0, film1, shift):
    out = np.zeros((int(round((film1 - film0) * SR)), 2), np.float32)
    s0 = int(round((film0 + OFF + shift) * SR)); a = max(0, -s0); s0 = max(0, s0)
    seg = full[s0:s0 + len(out) - a]; out[a:a + len(seg)] = seg; return out
mus = np.zeros((N, 2), np.float32)
if M["splice"] is not None:
    SPL, XF = M["splice"], 0.04
    A = take(0, SPL + XF / 2, 0); Bm = take(SPL - XF / 2, OUT, M["jump"])
    ia, nx = int(round((SPL - XF / 2) * SR)), int(XF * SR); fade = np.linspace(0, 1, nx)[:, None]
    mus[: min(N, len(A))] = A[:N]
    mus[ia: ia + nx] = A[ia: ia + nx] * np.cos(fade * np.pi / 2) + Bm[:nx] * np.sin(fade * np.pi / 2)
    mus[ia + nx:] = Bm[nx: nx + N - ia - nx]
else:
    mus[:] = take(0, OUT, 0)[:N]
post = rmsdb(mus[int(DROP * SR): int(min(OUT, DROP + 8) * SR)])

# the hook bed: many tracks open near-silent. If the stretch before the drop is far under the drop, lay the track's own groove
# under the hook, on the film's beat grid, behind a low-pass that opens as the hook builds, 9 dB under the full track.
gap = DROP - 0.36
if gap > 1.0 and M.get("groove_src") is not None and rmsdb(mus[: int(gap * SR)]) < post - 12:
    per = M["period"]; k0 = int(np.floor(-DROP / per + 1e-6)); g0 = DROP + k0 * per
    s0 = int(round((M["groove_src"] - g0) * SR)); gro = full[max(0, s0): max(0, s0) + int((gap + 0.2) * SR)]
    gro = np.pad(gro, ((0, max(0, int((gap + 0.2) * SR) - len(gro))), (0, 0)))
    bands = [ff(gro, f"lowpass=f={f}:poles=2,lowpass=f={f}:poles=2") for f in (320, 800, 2000)]
    n_ = min(len(x) for x in bands); tt = np.arange(n_) / SR; u = np.clip(tt / gap, 0, 1)
    w0, w1, w2 = np.clip(1 - 2 * u, 0, 1), 1 - abs(2 * u - 1), np.clip(2 * u - 1, 0, 1)
    intro = bands[0][:n_] * w0[:, None] + bands[1][:n_] * w1[:, None] + bands[2][:n_] * w2[:, None]
    intro *= np.interp(tt, [0, 0.04, gap - 0.12, gap], [0, 1, 1, 0])[:, None]
    intro *= 10 ** (((post - 9) - rmsdb(intro[: int(gap * SR)])) / 20)
    mus[: len(intro)] += intro[:N]

# the end: if the track stops (its final hit is on the click) or runs out, a soft pad in its key carries the end card
end_at = M["end_film"] if M["end_film"] is not None else None
src_left = len(full) / SR - (OUT + OFF + M["jump"])
if end_at is None and src_left < 0: end_at = OUT + src_left - 0.5
pad = np.zeros((N, 2), np.float32)
if end_at is not None and end_at < OUT - 0.5:
    n = N - int(end_at * SR); tt = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * (f / 4) * tt + ph) * a for f, ph, a in zip(TRIAD + [TRIAD[0] * 2, TRIAD[2] * 2], [0, 1.1, 2.3, 0.4, 1.7], [1, 0.6, 0.7, 0.35, 0.18]))
    y *= (1 + 0.15 * np.sin(2 * np.pi * 0.7 * tt)) * np.minimum(1, tt / 0.6) * np.clip((OUT - end_at - tt) / 1.4, 0, 1) ** 1.5
    y = (y / (np.abs(y).max() + 1e-9)).astype(np.float32); put(pad, np.stack([y, y * 0.97], 1), end_at + 0.1, 1.0)
    pad *= 10 ** (((post - 16) - rmsdb(pad[int((end_at + 0.5) * SR):])) / 20)

g = np.interp(T, [0, 0.03, OUT - 0.6, OUT], [0, 1, 1, 0]) ** 1.3
for t0, dpt in duck: g *= 1 - dpt * np.interp(T, [t0 - 0.02, t0 + 0.01, t0 + 0.12, t0 + 0.45], [0, 1, 1, 0])
mus *= g[:, None].astype(np.float32)
# fly-through: while the camera flies, the music is low-passed, and it opens up again as the camera lands
mlp = ff(mus, "lowpass=f=650:poles=2,lowpass=f=650:poles=2")
fly = np.zeros(N, np.float32)
for i, s in enumerate(J["shots"][1:]):
    u = (T - s["at"]) / s["dur"]; on = (u > 0) & (u < 1)
    fly[on] = np.maximum(fly[on], (0.55 if i == 0 else 0.8) * np.sin(np.pi * u[on]) ** 2)
mus = mus * (1 - fly)[:, None] + mlp * fly[:, None] * 1.25

# balance: effects about 5 dB under the music after the drop, then a soft clamp on effect transients only
w = (T > DROP) & (T < (end_at if end_at else OUT - 1))
if w.sum() < SR: w = T > 0
fx *= 10 ** (((rmsdb(mus[w]) - 5) - rmsdb(fx[w])) / 20)
fxc = 0.5 * np.abs(mus).max(); fx = (np.tanh(fx / fxc) * fxc).astype(np.float32)
fx *= 10 ** (((rmsdb(mus[w]) - 5) - rmsdb(fx[w])) / 20)
tl = int(0.4 * SR); fx[-tl:] *= np.linspace(1, 0, tl)[:, None] ** 1.5
sf.write(os.path.join(R, "out", "stem_music.wav"), mus, SR); sf.write(os.path.join(R, "out", "stem_fx.wav"), fx, SR)   # check sync on stems
mix = np.tanh((mus + fx + pad) * 1.05) / 1.05
raw = os.path.join(R, "out", "mix_raw.wav"); sf.write(raw, mix, SR)

def measure(p):
    ms = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", ms)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", ms)[-1])
I, _ = measure(raw); gain = -14.0 - I; lim = 0.80
for _ in range(4):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"volume={gain:.2f}dB,alimiter=limit={lim}:level=false", "-ar", "48000", os.path.join(R, "out", "mix.wav")], check=True)
    I2, tp = measure(os.path.join(R, "out", "mix.wav"))
    if tp <= -1.2: break
    lim *= 0.92
print(f"out/mix.wav | {I2:.1f} LUFS, true peak {tp:.1f} dBTP | effects {rmsdb(fx[w]) - rmsdb(mus[w]):+.1f} dB vs music | splice {M['splice']} | key {M['tonic']} {M['mode']}")
