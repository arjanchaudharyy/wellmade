"""Make an original music track with the ElevenLabs Music API. -> music/track.mp3

    ELEVENLABS_API_KEY=... python tools/gen_music.py [--bpm 146] [--seconds 34] [--mood "confident, modern"] [--out music/track.mp3]

The plan below is the shape the film needs: a short quiet build with one hit, a hard drop near 6 s (the slate lands there),
a steady driving middle with no breakdown, and one final hit that stops the track (the click on the end card lands there).
Generate two or three takes, run tools/measure_track.py on each, and keep the one whose drop and final hit are clearest.
Listen before you pick. The key is read from the environment and never printed.
"""
import json, os, sys, urllib.error, urllib.request

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
a = sys.argv[1:]
arg = lambda k, d: a[a.index(k) + 1] if k in a else d
BPM = int(arg("--bpm", 146)); SECS = float(arg("--seconds", 34)); MOOD = arg("--mood", "confident, modern, bright")
OUT = arg("--out", os.path.join(R, "music", "track.mp3"))
KEY = os.environ.get("ELEVENLABS_API_KEY")
if not KEY: sys.exit("set ELEVENLABS_API_KEY in the environment (it is never printed)")

beat = 60 / BPM; bar = 4 * beat
ms = lambda bars: int(round(bars * bar * 1000))
S = lambda n, bars, pos, neg: {"section_name": n, "duration_ms": ms(bars), "positive_local_styles": pos, "negative_local_styles": neg, "lines": []}
body_bars = max(8, round((SECS - 4 * bar - 2 * bar) / bar) - 2)
plan = {
    "positive_global_styles": ["modern electronic brand film score", "tight punchy drums", "analog synth bass", "crisp hi-hats", f"{BPM} BPM", "4/4",
                               "instrumental", "clean professional mix", "steady tempo", MOOD],
    "negative_global_styles": ["vocals", "singing", "lyrics", "lo-fi", "muddy", "cheesy corporate ukulele", "tempo changes", "swing", "orchestral film trailer"],
    "sections": [
        S("Build", 4, ["starts immediately", "filtered drums and a pulsing synth", "one sharp hit on the first beat of the last bar", "rising tension", "short riser at the end"], ["full drums", "silence"]),
        S("Drop", 4, ["hard drop on the first beat: kick, bass and a bright hit together", "full energy", "driving"], ["soft intro", "breakdown"]),
        S("Drive", body_bars, ["same groove at full energy", "small variations every 4 bars", "steady and confident"], ["breakdown", "quiet section", "new tempo"]),
        S("Final hit", 2, ["one big final hit on the first beat, then the track stops", "short natural tail"], ["fade out", "new melody", "drums after the hit"]),
    ],
}
req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192",
                             data=json.dumps({"composition_plan": plan, "model_id": "music_v1"}).encode(),
                             headers={"xi-api-key": KEY, "content-type": "application/json"})
os.makedirs(os.path.dirname(OUT), exist_ok=True)
try:
    open(OUT, "wb").write(urllib.request.urlopen(req, timeout=600).read()); print("wrote", OUT)
except urllib.error.HTTPError as e:
    sys.exit(f"ElevenLabs error {e.code}: {e.read()[:400]!r}")
