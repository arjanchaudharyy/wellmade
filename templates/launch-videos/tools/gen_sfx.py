"""Optional: make the effects with the ElevenLabs sound-generation API instead of synthesizing them. -> sfx/<name>.mp3

    ELEVENLABS_API_KEY=... python tools/gen_sfx.py [name ...]

mix.py uses sfx/<name>.(wav|mp3) when the file exists, and synthesizes the sound when it does not. So you can replace one sound
(for example only the whoosh) and keep the rest. Listen to each file: generated effects vary, and a bad one is worse than the
synthesized default. The key is read from the environment and never printed.
"""
import json, os, sys, urllib.error, urllib.request

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
PROMPTS = {
    "whoosh": ("fast clean air whoosh passing left to right, modern UI motion, no tail, no music", 0.8),
    "whoosh_low": ("soft deep swoosh, smooth camera fly-by, short, clean, no music", 1.0),
    "riser": ("short bright noise riser building into a hit, 1.5 seconds, clean, ends abruptly, no music", 1.6),
    "impact": ("tight deep cinematic impact thump, punchy, short tail, clean, no music", 1.2),
    "shimmer": ("soft glassy shimmer sparkle, gentle, high, short, clean, no music", 1.2),
    "click": ("crisp modern mouse click, close, dry, single click", 0.5),
    "tick": ("tiny high clean UI tick, very short, dry", 0.5),
}
KEY = os.environ.get("ELEVENLABS_API_KEY")
if not KEY: sys.exit("set ELEVENLABS_API_KEY in the environment (it is never printed)")
os.makedirs(os.path.join(R, "sfx"), exist_ok=True)
for name in (sys.argv[1:] or PROMPTS):
    text, dur = PROMPTS[name]
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation",
                                 data=json.dumps({"text": text, "duration_seconds": dur, "prompt_influence": 0.6}).encode(),
                                 headers={"xi-api-key": KEY, "content-type": "application/json"})
    try:
        open(os.path.join(R, "sfx", f"{name}.mp3"), "wb").write(urllib.request.urlopen(req, timeout=120).read()); print("wrote sfx/" + name + ".mp3")
    except urllib.error.HTTPError as e:
        print(f"{name}: ElevenLabs error {e.code}: {e.read()[:300]!r}")
