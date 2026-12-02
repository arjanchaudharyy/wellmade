"""The voice and its word times: public/voice.wav + voice/words.json ([{"w", "s", "e"}], seconds).

    python3 tools/voice.py file <audio-or-video>        # your own recording, or the audio of a clip you are editing
    python3 tools/voice.py elevenlabs script.txt [--voice <voice_id>]   # needs ELEVENLABS_API_KEY
    python3 tools/voice.py say script.txt [--voice Samantha]            # macOS draft voice, for timing only
    add --pad 0.35 to put silence before the first word (the default for say and elevenlabs; 0 for file)

`file` and `say` get word times from whisper.cpp (`whisper-cli`, model in WHISPER_MODEL or ~/.cache/whisper/).
`elevenlabs` gets them from the API's character alignment, so no transcription is needed.
Read the printed words. A wrong word here moves every cue that is tied to it.
"""
import base64, glob, json, os, re, subprocess, sys, tempfile, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
os.makedirs("public", exist_ok=True); os.makedirs("voice", exist_ok=True)
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d

def to_wav(src, dst="public/voice.wav"):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vn", "-ac", "1", "-ar", "48000", dst], check=True)

def whisper_words(wav):
    model = os.environ.get("WHISPER_MODEL") or next(iter(sorted(glob.glob(os.path.expanduser("~/.cache/whisper*/ggml-*.bin")))), None)
    if not model: sys.exit("no whisper model: set WHISPER_MODEL to a ggml-*.bin file (whisper.cpp)")
    tmp = tempfile.mkdtemp(); w16 = os.path.join(tmp, "a.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-ac", "1", "-ar", "16000", w16], check=True)
    subprocess.run(["whisper-cli", "-m", model, "-f", w16, "-l", arg("--lang", "en"), "-ml", "1", "-sow", "-oj", "-of", os.path.join(tmp, "o")], check=True, capture_output=True)
    segs = json.load(open(os.path.join(tmp, "o.json")))["transcription"]
    out = []
    for s in segs:
        txt = s["text"]; a, b = s["offsets"]["from"] / 1000, s["offsets"]["to"] / 1000
        if not txt.strip(): continue
        if out and not txt.startswith(" ") and not re.match(r"^[A-Za-z0-9]", txt.strip()[:1] or "x"):
            out[-1]["w"] += txt.strip(); out[-1]["e"] = b; continue   # punctuation joins the word before it
        if out and not txt.startswith(" "):
            out[-1]["w"] += txt; out[-1]["e"] = b; continue           # a word split in two tokens
        out.append({"w": txt.strip(), "s": round(a, 3), "e": round(b, 3)})
    return out

def chars_to_words(chars, starts, ends):
    out, cur = [], None
    for c, s, e in zip(chars, starts, ends):
        if c.isspace():
            if cur: out.append(cur); cur = None
            continue
        if cur is None: cur = {"w": c, "s": round(s, 3), "e": round(e, 3)}
        else: cur["w"] += c; cur["e"] = round(e, 3)
    if cur: out.append(cur)
    return out

mode = sys.argv[1] if len(sys.argv) > 1 else ""
if mode == "file":
    to_wav(sys.argv[2]); words = whisper_words("public/voice.wav")
elif mode == "say":
    text = open(sys.argv[2]).read().strip()
    aiff = os.path.join(tempfile.mkdtemp(), "v.aiff")
    subprocess.run(["say", "-v", arg("--voice", "Samantha"), "-r", arg("--rate", "178"), "-o", aiff, text], check=True)
    to_wav(aiff); words = whisper_words("public/voice.wav")
elif mode == "elevenlabs":
    key = os.environ.get("ELEVENLABS_API_KEY") or sys.exit("set ELEVENLABS_API_KEY")
    text = open(sys.argv[2]).read().strip()
    vid = arg("--voice", "21m00Tcm4TlvDq8ikWAM")
    body = json.dumps({"text": text, "model_id": arg("--model", "eleven_multilingual_v2"),
                       "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35}}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps", data=body,
                                 headers={"xi-api-key": key, "Content-Type": "application/json"})
    r = json.load(urllib.request.urlopen(req, timeout=180))
    mp3 = os.path.join(tempfile.mkdtemp(), "v.mp3"); open(mp3, "wb").write(base64.b64decode(r["audio_base64"]))
    to_wav(mp3)
    al = r["alignment"]; words = chars_to_words(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"])
else:
    sys.exit(__doc__)

# a short silence before the first word, so frame 1 can already show the scene (a generated voice starts at 0.0 s)
pad = float(arg("--pad", "0" if mode == "file" else "0.35"))
if pad > 0:
    tmp = os.path.join(tempfile.mkdtemp(), "p.wav"); os.replace("public/voice.wav", tmp)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"adelay={int(pad * 1000)}", "-ac", "1", "-ar", "48000", "public/voice.wav"], check=True)
    words = [{**w, "s": round(w["s"] + pad, 3), "e": round(w["e"] + pad, 3)} for w in words]
json.dump(words, open("voice/words.json", "w"), indent=0)
print(f"{len(words)} words, {words[-1]['e']:.2f} s -> public/voice.wav, voice/words.json")
print(" ".join(f"{w['w']}@{w['s']:.2f}" for w in words))
