"""Measure a music track once, so picture and sound can sit on its beat. -> track.json

    python tools/measure_track.py music/track.mp3 [--drop 12.27] [--hit 8.71] [--end 28.03] [--key "B major"]

Writes (all times in seconds of the source file):
  period      one beat (60 / BPM), refined by a straight-line fit over the detected beats
  grid0       a beat time; every beat is grid0 + k * period
  drop_src    the drop: the beat where the energy of the next bar jumps most above the bar before (the slate lands here)
  hit_src     the strongest single hit in the build before the drop, or null
  end_src     the final hit: the last strong onset before the track decays, or null if it fades out
  groove_src  a steady bar after the drop, used for the quiet hook bed
  key         tonic and mode (for tuning the pops), e.g. "B major"
The detection is a first guess. A riser or a soft bass entry can move the drop by a beat, and a strong fill before it can look
like the drop. Always check drop_src and end_src by ear (play the track from 2 s before each time). Pass --drop/--hit/--end (and --key, when the key guess is wrong) to
override a value, or edit track.json by hand; plan.py and mix.py only read the file."""
import json, os, re, sys
import numpy as np, librosa

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])   # Krumhansl key profiles
MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])


def main(path, force):
    y, sr = librosa.load(path, sr=22050, mono=True)
    dur = len(y) / sr
    hop = 512
    onset = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
    tempo, beats = librosa.beat.beat_track(onset_envelope=onset, sr=sr, hop_length=hop, tightness=400)
    bt = librosa.frames_to_time(beats, sr=sr, hop_length=hop)
    if len(bt) < 16: sys.exit("too few beats found; is this a track with a steady pulse?")
    k = np.arange(len(bt)); A = np.vstack([k, np.ones_like(k)]).T
    period, grid0 = np.linalg.lstsq(A, bt, rcond=None)[0]
    if period < 0.3: period *= 2           # fold very fast detections (e.g. 16th-note pulse) to a usable beat
    grid = grid0 + period * np.arange(-int(grid0 / period), int((dur - grid0) / period) + 1)
    grid = grid[(grid >= 0) & (grid < dur)]

    rms = librosa.feature.rms(y=y, hop_length=hop)[0]; rt = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=hop)
    def level(t0, t1):
        m = (rt >= t0) & (rt < t1); return 20 * np.log10(np.sqrt((rms[m] ** 2).mean()) + 1e-9) if m.any() else -120
    bar = 4 * period
    jumps = [(level(b, b + 2 * bar) - level(b - 2 * bar, b), b) for b in grid if b > 2 * bar and b < dur - 2 * bar]
    ot = librosa.frames_to_time(np.arange(len(onset)), sr=sr, hop_length=hop)
    def strongest(t0, t1):
        m = (ot >= t0) & (ot < t1)
        if not m.any(): return None, 0
        i = np.argmax(np.where(m, onset, -1)); return float(ot[i]), float(onset[i])
    drop = max(jumps)[1] if jumps else grid[len(grid) // 3]
    # a riser lifts the bar before the drop, so the energy jump can peak a beat early: settle on the beat nearby
    # (within two beats) with the hardest onset, which is the kick and hit of the drop itself
    near = [b for b in grid if abs(b - drop) <= 2.01 * period]
    drop = max(near, key=lambda b: strongest(b - 0.05, b + 0.08)[1] + 0.02 * (level(b, b + bar) - level(b - bar, b)))
    hit, hs = strongest(max(0, drop - 4 * bar), drop - 0.6 * bar)
    if hit is not None and hs < 0.45 * onset.max(): hit = None
    if hit is not None: hit = float(grid[np.argmin(abs(grid - hit))])   # hits sit on the grid

    # final hit: the last beat with a strong onset that is followed by at least 1.5 s of falling level
    end = None
    for b in grid[::-1]:
        if b > dur - 1.0 or b < drop + 4 * bar: continue
        _, s = strongest(b - 0.06, b + 0.08)
        if s > 0.5 * onset.max() and level(b + 0.2, min(dur, b + 1.7)) < level(b - 2 * bar, b) - 3:
            end = float(b); break

    # a time given by hand was checked by ear: use it exactly, do not snap it to the detected grid
    if "drop" in force: drop = force["drop"]
    if "hit" in force: hit = force["hit"]
    if "end" in force: end = force["end"]
    groove = float(drop + 8 * bar) if drop + 9 * bar < (end or dur) else float(drop + bar)
    chroma = librosa.feature.chroma_cqt(y=y, sr=sr).mean(1)
    scores = [(np.corrcoef(np.roll(MAJ, i), chroma)[0, 1], i, "major") for i in range(12)] + [(np.corrcoef(np.roll(MIN, i), chroma)[0, 1], i, "minor") for i in range(12)]
    _, tonic, mode = max(scores)
    if "key" in force:                                       # e.g. --key "B major" or --key F#m: the ear beats the chroma guess
        kk = force["key"].strip().replace("♯", "#"); mm = re.match(r"([A-Ga-g][#b]?)\s*(major|minor|maj|min|m)?$", kk, re.I)
        if not mm: sys.exit(f"--key: cannot read {kk!r}; use a form like 'B major' or 'F#m'")
        nm = mm.group(1)[0].upper() + mm.group(1)[1:]
        nm = {"Db": "C#", "Eb": "D#", "Gb": "F#", "Ab": "G#", "Bb": "A#"}.get(nm, nm)
        tonic, mode = NOTES.index(nm), ("minor" if (mm.group(2) or "").lower() in ("minor", "min", "m") else "major")
    out = {"src": os.path.relpath(os.path.abspath(path), R), "duration": round(dur, 3), "bpm": round(60 / period, 2), "period": round(float(period), 4),
           "grid0": round(float(grid0 % period), 4), "drop_src": round(float(drop), 3), "hit_src": None if hit is None else round(hit, 3),
           "end_src": None if end is None else round(end, 3), "groove_src": round(groove, 3), "key": f"{NOTES[tonic]} {mode}", "tonic": int(tonic), "mode": mode}
    json.dump(out, open(os.path.join(R, "track.json"), "w"), indent=1)
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a: sys.exit("usage: measure_track.py <track.mp3|wav> [--drop S] [--hit S] [--end S] [--key 'B major']")
    force = {}
    for i in range(1, len(a) - 1, 2):
        k = a[i][2:]
        if not a[i].startswith("--") or k not in ("drop", "hit", "end", "key"): sys.exit(f"unknown option {a[i]!r}")
        force[k] = a[i + 1] if k == "key" else float(a[i + 1])
    main(a[0], force)
