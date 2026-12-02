#!/bin/sh
# The files examples/product-motion.reel.json needs, all from the wellmade repo, its site, and Google Fonts (OFL).
#   sh examples/product-motion-assets.sh /path/to/wellmade
#   cp examples/product-motion.reel.json reel.json
set -e
cd "$(dirname "$0")/.."
REPO=${1:?give the path to the wellmade repo}
mkdir -p public/media public/fonts
cp "$REPO"/site/img/same/gpu-with.jpg "$REPO"/site/img/same/gpu-without.jpg "$REPO"/site/media/poster-*.jpg public/media/
sed 's|<rect width="24" height="24" fill="#fff"/>||' "$REPO/site/favicon.svg" > public/media/mark.svg
[ -f public/fonts/FunnelSans.ttf ] || curl -fsSL -o public/fonts/FunnelSans.ttf "https://github.com/google/fonts/raw/main/ofl/funnelsans/FunnelSans%5Bwght%5D.ttf"
if [ ! -f public/media/site-hero.png ]; then
  echo "Last step: save a 1920x1080 screenshot of the site's first screen as public/media/site-hero.png"
fi
