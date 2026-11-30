#!/bin/sh
# Pull the latest design prototype from the project's shared folder and rebuild /prototype and /live.
set -e
SRC=${1:-/mnt/project-files/portal}
cd "$(dirname "$0")/.."
cp "$SRC/portal.html" public/prototype/index.html
cp "$SRC"/img/* public/prototype/img/ 2>/dev/null || true
for f in template2.html i18n.js net.js chrono.js build.py; do cp "$SRC/$f" design/prototype/; done
node scripts/build-live.mjs
