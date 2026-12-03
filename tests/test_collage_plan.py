"""templates/collage-reels/tools/plan.py: puts every scene, item, caption, and sound cue on a spoken word.

The script runs at import and changes directory, so each test runs it as a subprocess on a copy in a temp folder.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "templates" / "collage-reels"
FIXTURES = Path(__file__).resolve().parent / "fixtures" / "collage-reels"


def plan_reel(tmp_path, reel=None, words=None):
    (tmp_path / "tools").mkdir()
    (tmp_path / "src").mkdir()
    (tmp_path / "voice").mkdir()
    (tmp_path / "public").mkdir()
    shutil.copy(TEMPLATE / "tools" / "plan.py", tmp_path / "tools" / "plan.py")
    reel = reel if reel is not None else json.loads((FIXTURES / "reel.json").read_text())
    words = words if words is not None else json.loads((FIXTURES / "words.json").read_text())
    (tmp_path / "reel.json").write_text(json.dumps(reel))
    (tmp_path / "voice" / "words.json").write_text(json.dumps(words))
    r = subprocess.run([sys.executable, "tools/plan.py"], cwd=tmp_path, capture_output=True, text=True)
    out = tmp_path / "src" / "plan.json"
    return r, (json.loads(out.read_text()) if out.exists() else None)


@pytest.fixture
def planned(tmp_path):
    r, p = plan_reel(tmp_path)
    assert r.returncode == 0, r.stdout + r.stderr
    return p


def test_scenes_start_on_their_phrase(planned):
    s0, s1 = planned["scenes"]
    assert s0["start"] == 0.0
    assert s1["start"] == pytest.approx(3.00 - 0.06)   # "ship it" is said at 3.00 s; a scene cuts in 0.06 s early
    assert s0["end"] == s1["start"]
    assert s1["end"] == planned["out"]


def test_length_is_the_voice_plus_the_tail(planned):
    # the voice ends at 3.90 s and the reel sets tail 1.0, but the last scene gets at least 2 s
    assert planned["out"] == pytest.approx(max(3.90 + 1.0, 2.94 + 2.0))


def test_items_land_on_their_words(planned):
    display, phrase = planned["scenes"][0]["items"]
    stamp, pill = planned["scenes"][1]["items"]
    assert display["t"] == pytest.approx(0.70)       # "made," (punctuation is ignored when matching)
    assert stamp["t"] == pytest.approx(3.40)         # "today"
    assert pill["t"] == pytest.approx(2.94 + 0.5)    # a number is seconds after the scene starts
    assert phrase["t"] == pytest.approx(1.20 - 0.07) # a phrase leads its first word by 2 frames


def test_phrase_markup_becomes_timed_tokens(planned):
    tokens = planned["scenes"][0]["items"][1]["tokens"]
    assert [t["w"] for t in tokens] == ["not", "generated", "by", "default", "Publish"]
    assert tokens[1]["bar"] == tokens[2]["bar"] == 1
    assert tokens[3]["accent"] is True
    assert tokens[4]["chip"] is True
    # each spoken word lands on its own time, relative to the item
    assert [t["t"] for t in tokens[:4]] == pytest.approx([0.0, 0.20, 0.70, 0.80])
    assert tokens[4]["t"] == pytest.approx(0.80 + 0.12)   # a chip is not spoken; it lands just after the word before it


def test_sound_cues_follow_items_and_cuts(planned):
    cues = [(c["t"], c["kind"]) for c in planned["sfx"]]
    assert cues == sorted(cues, key=lambda c: c[0])
    assert (0.70, "pop") in cues                     # a display item pops
    assert (3.40, "thump") in cues                   # a stamp thumps
    assert (2.94, "whoosh") in cues                  # a whip cut whooshes on the cut
    assert (pytest.approx(1.13 + 0.92), "pop") in cues  # the chip inside the phrase pops
    assert (pytest.approx(1.13 + 0.20), "tick") in cues  # the [bar] group ticks when it starts


def test_stamp_shake_is_added_to_its_scene(planned):
    assert planned["scenes"][1]["shake"] == [[pytest.approx(3.40 - 2.94), 12, 4]]


def test_captions_hold_until_the_next_one(planned):
    c0, c1 = planned["captions"]
    assert c0["t"] == pytest.approx(0.10) and c1["t"] == pytest.approx(3.00)
    assert c0["out"] == pytest.approx(3.00 - 0.10)


def test_second_occurrence_marker(tmp_path):
    words = [{"w": w, "s": i * 0.5, "e": i * 0.5 + 0.4} for i, w in enumerate("go go go now".split())]
    reel = {"scenes": [{"items": [{"kind": "display", "text": "x", "at": "go#3"}]}]}
    r, p = plan_reel(tmp_path, reel, words)
    assert r.returncode == 0, r.stdout
    assert p["scenes"][0]["items"][0]["t"] == pytest.approx(1.0)


def test_a_phrase_that_is_not_spoken_stops_the_plan(tmp_path):
    reel = {"scenes": [{"items": []}, {"from": "never said", "items": []}]}
    r, p = plan_reel(tmp_path, reel)
    assert r.returncode == 1
    assert '"never said" is not in the voice' in r.stdout
    assert p is None


def test_a_missing_image_stops_the_plan(tmp_path):
    reel = {"scenes": [{"items": [{"kind": "sticker", "src": "cutouts/me.png", "at": "made"}]}]}
    r, p = plan_reel(tmp_path, reel)
    assert r.returncode == 1
    assert "public/cutouts/me.png is missing" in r.stdout
