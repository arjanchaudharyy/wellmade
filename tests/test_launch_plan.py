"""templates/launch-videos/tools/plan.py: the timing plan for picture and sound. Pure standard library, so it runs in CI."""
import importlib.util
import json
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "templates" / "launch-videos"
FIXTURES = Path(__file__).resolve().parent / "fixtures" / "launch-videos"


def load_plan_module():
    spec = importlib.util.spec_from_file_location("launch_plan", TEMPLATE / "tools" / "plan.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


plan = load_plan_module()


def make_project(tmp_path, film=None, track=None):
    """A copy of the template layout in a temp folder, so the run never writes into the repo."""
    (tmp_path / "tools").mkdir()
    (tmp_path / "src").mkdir()
    shutil.copy(TEMPLATE / "tools" / "plan.py", tmp_path / "tools" / "plan.py")
    shutil.copy(FIXTURES / "brand.json", tmp_path / "brand.json")
    film = film or json.loads((TEMPLATE / "examples" / "film.example.json").read_text())
    track = track or json.loads((FIXTURES / "track.json").read_text())
    (tmp_path / "film.json").write_text(json.dumps(film))
    (tmp_path / "track.json").write_text(json.dumps(track))
    return tmp_path


def run(project, *args):
    return subprocess.run([sys.executable, "tools/plan.py", *args], cwd=project, capture_output=True, text=True)


# ---- colour helpers

def test_hex_round_trip():
    assert plan.hexrgb("#2747d8") == [0x27, 0x47, 0xD8]
    assert plan.rgbhex([0x27, 0x47, 0xD8]) == "#2747d8"


def test_rgbhex_clamps_out_of_range_channels():
    assert plan.rgbhex([-20, 300, 127.6]) == "#00ff80"


def test_mix_interpolates_between_two_colours():
    assert plan.mix("#000000", "#ffffff", 0) == "#000000"
    assert plan.mix("#000000", "#ffffff", 1) == "#ffffff"
    assert plan.mix("#000000", "#ffffff", 0.5) == "#808080"


def test_relative_luminance_matches_wcag():
    assert plan.lum("#ffffff") == pytest.approx(1.0)
    assert plan.lum("#000000") == pytest.approx(0.0)
    assert plan.lum("#808080") == pytest.approx(0.2159, abs=1e-4)


# ---- scene lengths

@pytest.mark.parametrize("scene,expected", [
    ({"type": "hook"}, (6, 4)),
    ({"type": "slate"}, (8, 6)),
    ({"type": "list", "rows": [1, 2, 3]}, (8, 6)),        # max(6, 7) -> 7 -> rounded up to an even 8; min 5 -> 6
    ({"type": "scale", "steps": [1, 2, 3, 4]}, (14, 12)),
    ({"type": "verdicts", "rows": [1, 2]}, (6, 6)),      # min (5) is raised to the even 6, then capped at the default
    ({"type": "hook", "beats": 3}, (4, 4)),               # an odd custom length rounds up, and the minimum never exceeds it
])
def test_beats_for_is_even_with_a_minimum(scene, expected):
    d, m = plan.beats_for(scene)
    assert (d, m) == expected
    assert d % 2 == 0 and m % 2 == 0 and m <= d


# ---- the copy check

def test_check_words_flags_words_not_on_the_site(capsys):
    brand = {"name": "Acme", "domain": "acme.example", "words": {"h1": "Ship faster today"}}
    film = {"scenes": [{"type": "hook", "line1": "Ship faster", "line2": "with magic 2x", "icon": "zap"}]}
    plan.check_words(film, brand)
    out = capsys.readouterr().out
    assert "magic" in out and "with" in out
    assert "ship" not in out.split(":", 1)[1].split("\n")[0]
    assert "zap" not in out       # icon names are not copy


def test_check_words_is_silent_when_every_word_is_on_the_site(capsys):
    brand = {"name": "Acme", "domain": "acme.example", "words": {"h1": "Ship faster today"}}
    plan.check_words({"scenes": [{"type": "hook", "line1": "Ship", "line2": "faster today 2026"}]}, brand)
    assert capsys.readouterr().out == ""


# ---- the whole plan, end to end on the example film

def test_example_film_plans_on_the_beat_grid(tmp_path):
    project = make_project(tmp_path)
    r = run(project)
    assert r.returncode == 0, r.stderr
    p = json.loads((project / "src" / "plan.json").read_text())
    track = json.loads((FIXTURES / "track.json").read_text())
    period, drop = track["period"], p["music"]["drop"]

    assert p["out"] <= 25.0
    assert [s["type"] for s in p["scenes"]][-1] == "end"
    # the drop lands as the camera arrives on the slate
    slate = next(s for s in p["shots"] if s["board"].startswith("slate"))
    assert slate["at"] + slate["dur"] == pytest.approx(drop)
    # every camera arrival lands on a half bar: an even number of beats from the drop
    for shot in p["shots"][1:]:
        beats = (shot["at"] + shot["dur"] - drop) / period
        assert beats == pytest.approx(round(beats)) and round(beats) % 2 == 0, shot
    # the music offset puts the track's drop under the film's drop
    assert p["music"]["off"] + drop == pytest.approx(track["drop_src"])
    # the final hit lands on the click on the end card, after the splice
    end = p["scenes"][-1]["cues"]
    assert p["music"]["end_film"] == pytest.approx(end["click"])
    assert end["click"] + p["music"]["off"] + p["music"]["jump"] == pytest.approx(track["end_src"])
    assert p["music"]["jump"] / (4 * period) == pytest.approx(round(p["music"]["jump"] / (4 * period)))  # whole bars


def test_boards_snake_so_each_move_goes_to_a_neighbour(tmp_path):
    project = make_project(tmp_path)
    assert run(project).returncode == 0
    p = json.loads((project / "src" / "plan.json").read_text())
    order = [p["boards"][s["id"]] for s in p["scenes"]]
    for (x0, y0), (x1, y1) in zip(order, order[1:]):
        assert abs(x1 - x0) + abs(y1 - y0) in (plan.DX, plan.DY)


def arrivals(p):
    return [s["at"] + s["dur"] for s in p["shots"]]


def test_max_length_trims_holds_but_never_below_the_minimum(tmp_path):
    long_run, short_run = tmp_path / "long", tmp_path / "short"
    long_run.mkdir(); short_run.mkdir()
    assert run(make_project(long_run), "--max", "60").returncode == 0
    assert run(make_project(short_run), "--max", "25").returncode == 0
    long_p = json.loads((long_run / "src" / "plan.json").read_text())
    short_p = json.loads((short_run / "src" / "plan.json").read_text())
    period = json.loads((FIXTURES / "track.json").read_text())["period"]

    assert short_p["out"] <= 25.0 < long_p["out"]
    film = json.loads((TEMPLATE / "examples" / "film.example.json").read_text())
    for p, pick in ((long_p, 0), (short_p, 1)):
        arr = arrivals(p)
        held = [round((b - a) / period) for a, b in zip(arr, arr[1:])]
        limits = [plan.beats_for(sc)[pick] for sc in film["scenes"][:-1]]
        if pick == 0:
            assert held == limits      # with room to spare, every scene keeps its default hold
        else:
            mins = [plan.beats_for(sc)[1] for sc in film["scenes"][:-1]]
            assert all(h >= m for h, m in zip(held, mins)), (held, mins)


def test_impossible_max_length_fails_with_a_reason(tmp_path):
    project = make_project(tmp_path)
    r = run(project, "--max", "5")
    assert r.returncode != 0
    assert "minimum holds" in r.stderr


def test_film_must_end_on_an_end_card(tmp_path):
    film = {"scenes": [{"type": "hook", "line1": "a", "line2": "b"}]}
    r = run(make_project(tmp_path, film=film))
    assert r.returncode != 0 and "last scene must be type 'end'" in r.stderr


def test_unknown_scene_type_is_rejected(tmp_path):
    film = {"scenes": [{"type": "carousel"}, {"type": "end"}]}
    r = run(make_project(tmp_path, film=film))
    assert r.returncode != 0 and "unknown scene type 'carousel'" in r.stderr


def test_list_scene_row_count_is_checked(tmp_path):
    film = {"scenes": [{"type": "list", "title": "t", "rows": [{"label": "only one"}]}, {"type": "end"}]}
    r = run(make_project(tmp_path, film=film))
    assert r.returncode != 0 and "2 to 5 rows" in r.stderr
