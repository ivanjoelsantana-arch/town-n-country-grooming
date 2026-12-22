#!/bin/zsh
# build.sh : full build. Photos are only re-processed when one is missing (or run ./brand/assets.sh yourself).
cd "$(dirname "$0")"
[ -f work/town-n-country/assets/hero.webp ] || ./brand/assets.sh
[ -f work/town-n-country/assets/og.jpg ] || ./brand/og.sh
node brand/lockups.mjs && node stamp.mjs && echo "BUILD DONE -> dist/town-n-country/"
