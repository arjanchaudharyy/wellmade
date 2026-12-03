#!/usr/bin/env bash
# Type-check one Remotion template: tests/typecheck_template.sh launch-videos|collage-reels
# The TSX imports src/plan.json, which tools/plan.py writes. This makes one from the tiny fixtures in
# tests/fixtures, runs tsc, then removes every file it added.
set -euo pipefail
name="$1"
root="$(cd "$(dirname "$0")/.." && pwd)"
dir="$root/templates/$name"
fx="$root/tests/fixtures/$name"
added=()
cleanup() { for f in "${added[@]}"; do rm -rf "$f"; done; }
trap cleanup EXIT
put() { if [ ! -e "$2" ]; then cp "$1" "$2"; added+=("$2"); fi; }

case "$name" in
  launch-videos)
    put "$fx/brand.json" "$dir/brand.json"
    put "$fx/track.json" "$dir/track.json"
    put "$dir/examples/film.example.json" "$dir/film.json" ;;
  collage-reels)
    put "$fx/reel.json" "$dir/reel.json"
    if [ ! -e "$dir/voice" ]; then mkdir "$dir/voice"; added+=("$dir/voice"); fi
    put "$fx/words.json" "$dir/voice/words.json" ;;
  *) echo "unknown template: $name" >&2; exit 2 ;;
esac

if [ ! -e "$dir/src/plan.json" ]; then added+=("$dir/src/plan.json"); fi
(cd "$dir" && python3 tools/plan.py >/dev/null)
(cd "$dir" && npx --no-install tsc --noEmit -p .)
echo "$name: tsc passed"
