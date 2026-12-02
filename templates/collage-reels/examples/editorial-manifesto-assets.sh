#!/bin/sh
# The files examples/editorial-manifesto.reel.json needs: the product-motion files, plus three public-domain engravings from the repo.
#   sh examples/editorial-manifesto-assets.sh /path/to/wellmade
#   cp examples/editorial-manifesto.reel.json reel.json
set -e
cd "$(dirname "$0")/.."
REPO=${1:?give the path to the wellmade repo}
sh examples/product-motion-assets.sh "$REPO"
cp "$REPO"/assets/engravings/*.png public/media/
