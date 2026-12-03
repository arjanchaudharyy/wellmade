"""Checks the rules in CONTRIBUTING.md against the real skills, plugin files, and links."""
import json
import os
import re
import subprocess
from pathlib import Path

import pytest
import yaml

ROOT = Path(__file__).resolve().parent.parent
SKILLS = ROOT / "plugin" / "skills"
SKILL_DIRS = sorted(p for p in SKILLS.iterdir() if p.is_dir())
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"}
TEXT_EXT = {".md", ".txt", ".json", ".yaml", ".yml"}
KIB, MIB = 1024, 1024 * 1024
REPO_URL = "https://github.com/arjanchaudharyy/wellmade/"


def front_matter(path):
    text = path.read_text(encoding="utf-8")
    m = re.match(r"---\n(.*?)\n---\n", text, re.S)
    assert m, f"{path} has no front matter block"
    data = yaml.safe_load(m.group(1))
    assert isinstance(data, dict), f"{path} front matter is not a mapping"
    return data


def tracked_files():
    """Files git tracks, so build output and node_modules do not count."""
    try:
        out = subprocess.run(["git", "ls-files", "-z"], cwd=ROOT, capture_output=True, check=True).stdout
        return [ROOT / f for f in out.decode().split("\0") if f and (ROOT / f).is_file()]
    except (subprocess.CalledProcessError, FileNotFoundError):
        return [p for p in ROOT.rglob("*") if p.is_file() and ".git" not in p.parts and "node_modules" not in p.parts]


def skill_texts(skill):
    return [skill / "SKILL.md"] + sorted((skill / "references").glob("*.md"))


def test_there_are_skills():
    assert len(SKILL_DIRS) >= 1


@pytest.mark.parametrize("skill", SKILL_DIRS, ids=lambda p: p.name)
def test_skill_front_matter(skill):
    path = skill / "SKILL.md"
    assert path.is_file(), f"{skill.name} has no SKILL.md"
    fm = front_matter(path)
    assert fm.get("name") == skill.name, f"front matter name {fm.get('name')!r} does not match folder {skill.name!r}"
    assert re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", skill.name), "skill names are lowercase words joined by hyphens"
    desc = fm.get("description")
    assert isinstance(desc, str) and desc.strip(), "description must be a non-empty string"
    assert len(desc) <= 1024, f"description is {len(desc)} characters; agents cut it at 1024"
    assert "load" in desc.lower(), "description must say when to load the skill"


@pytest.mark.parametrize("skill", SKILL_DIRS, ids=lambda p: p.name)
def test_skill_body_is_not_empty(skill):
    body = (skill / "SKILL.md").read_text(encoding="utf-8").split("---", 2)[2]
    assert re.search(r"^# \S", body, re.M), "SKILL.md needs a '# Title' heading after the front matter"


@pytest.mark.parametrize("skill", SKILL_DIRS, ids=lambda p: p.name)
def test_reference_files_exist(skill):
    """Every `references/<file>` a skill names exists, in its own folder or in the skill it names."""
    missing = []
    for f in skill_texts(skill):
        for owner, ref in re.findall(r"(?:([a-z0-9-]+)/)?references/([A-Za-z0-9_.-]+)", f.read_text(encoding="utf-8")):
            ref = ref.rstrip(".")
            home = SKILLS / owner if owner and (SKILLS / owner).is_dir() else skill   # "other-skill/references/x.md" points across
            if not (home / "references" / ref).is_file():
                missing.append(f"{f.relative_to(ROOT)} -> {home.name}/references/{ref}")
    assert not missing, "missing reference files:\n" + "\n".join(missing)


@pytest.mark.parametrize("skill", SKILL_DIRS, ids=lambda p: p.name)
def test_template_paths_exist(skill):
    """Every templates/... path a skill names is in the repo."""
    missing = []
    for f in skill_texts(skill):
        text = f.read_text(encoding="utf-8")
        for ref in re.findall(r"(?<![\w/])templates/[A-Za-z0-9_./-]+", text):
            ref = ref.rstrip(".")
            if not (ROOT / ref).exists():
                missing.append(f"{f.relative_to(ROOT)} -> {ref}")
        for ref in re.findall(re.escape(REPO_URL) + r"(?:blob|tree)/main/([^)\s>\"'`]+)", text):
            ref = ref.rstrip(".,")
            if not (ROOT / ref).exists():
                missing.append(f"{f.relative_to(ROOT)} -> {ref}")
    assert not missing, "paths that do not exist:\n" + "\n".join(missing)


def test_plugin_holds_only_allowed_file_types():
    bad = []
    for f in tracked_files():
        rel = f.relative_to(ROOT)
        if rel.parts[0] != "plugin":
            continue
        ext = f.suffix.lower()
        if ext in IMAGE_EXT or ext in TEXT_EXT or (ext == "" and f.name in {"LICENSE"}):
            continue
        bad.append(str(rel))
    assert not bad, "plugin/ takes only Markdown, text, JSON, YAML, and images:\n" + "\n".join(bad)


def test_plugin_text_budget():
    total = sum(f.stat().st_size for f in tracked_files()
                if f.relative_to(ROOT).parts[0] == "plugin" and f.suffix.lower() not in IMAGE_EXT)
    assert total <= 500 * KIB, f"non-image files in plugin/ total {total / KIB:.0f} KiB; the limit is 500 KiB"


def test_no_file_over_5_mib():
    big = [f"{f.relative_to(ROOT)} ({f.stat().st_size / MIB:.1f} MiB)" for f in tracked_files() if f.is_file() and f.stat().st_size > 5 * MIB]
    assert not big, "files over 5 MiB:\n" + "\n".join(big)


def test_marketplace_points_at_the_plugin():
    market = json.loads((ROOT / ".claude-plugin" / "marketplace.json").read_text())
    assert market["plugins"], "marketplace lists no plugins"
    for p in market["plugins"]:
        src = (ROOT / p["source"]).resolve()
        manifest = src / ".claude-plugin" / "plugin.json"
        assert manifest.is_file(), f"{p['source']} has no .claude-plugin/plugin.json"
        plugin = json.loads(manifest.read_text())
        assert plugin["name"] == p["name"]
        assert re.fullmatch(r"\d+\.\d+\.\d+", plugin["version"]), f"version {plugin['version']!r} is not x.y.z"
        assert (src / "skills").is_dir()


def test_readme_lists_every_skill():
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    listed = set(re.findall(r"\(plugin/skills/([a-z0-9-]+)/SKILL\.md\)", readme))
    on_disk = {p.name for p in SKILL_DIRS}
    assert listed == on_disk, f"not in README: {sorted(on_disk - listed)}; in README but gone: {sorted(listed - on_disk)}"


def test_plugin_readme_skill_count():
    m = re.search(r"(\d+) skills", (ROOT / "plugin" / "README.md").read_text(encoding="utf-8"))
    assert m and int(m.group(1)) == len(SKILL_DIRS), f"plugin/README.md says {m and m.group(1)} skills, the folder has {len(SKILL_DIRS)}"


def test_readme_local_links_resolve():
    missing = []
    for md in [ROOT / "README.md", ROOT / "CONTRIBUTING.md", ROOT / "plugin" / "README.md"]:
        for link in re.findall(r"\]\(([^)\s]+)\)", md.read_text(encoding="utf-8")):
            if re.match(r"[a-z]+:", link) or link.startswith("#"):
                continue
            target = (md.parent / link.split("#")[0]).resolve()
            if not target.exists():
                missing.append(f"{md.relative_to(ROOT)} -> {link}")
    assert not missing, "broken local links:\n" + "\n".join(missing)


def test_site_links_resolve():
    """Root paths in the static site ship in site/, and links to this repo point at real files."""
    site = ROOT / "site"
    html = (site / "index.html").read_text(encoding="utf-8")
    missing = []
    for ref in re.findall(r"""(?:src|href|poster)=["'](/[^/"'][^"']*)["']""", html):
        if not (site / ref.split("?")[0].split("#")[0].lstrip("/")).is_file():
            missing.append(ref)
    for ref in re.findall(re.escape(REPO_URL) + r"(?:blob|tree)/main/([^\"'#?]+)", html):
        if not (ROOT / ref).exists():
            missing.append(REPO_URL + ref)
    assert not missing, "site links to missing files:\n" + "\n".join(sorted(set(missing)))
