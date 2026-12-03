#!/bin/sh
# Pull the latest design prototype from the project's shared folder and rebuild /prototype and /live.
set -e
SRC=${1:-/mnt/project-files/portal}
cd "$(dirname "$0")/.."
# The shared folder is written by other threads at any time. 2026-12-03 a copy taken mid-write
# shipped a page cut off inside its main script and every page went blank: wait until the
# files stop changing, then check the result before anything is committed.
FILES="portal.html template2.html i18n.js net.js chrono.js build.py"
sum() { (cd "$SRC" && cat $FILES | md5sum); }
a=$(sum); n=0
while :; do sleep 5; b=$(sum); [ "$a" = "$b" ] && break; a=$b; n=$((n+1)); [ $n -ge 12 ] && { echo "sync-design: $SRC keeps changing, try again later" >&2; exit 1; }; done
cp "$SRC/portal.html" public/prototype/index.html
cp "$SRC"/img/* public/prototype/img/ 2>/dev/null || true
for f in template2.html i18n.js net.js chrono.js build.py; do cp "$SRC/$f" design/prototype/; done
node scripts/build-live.mjs
node scripts/check-pages-syntax.mjs public/live/index.html public/prototype/index.html design/prototype/i18n.js design/prototype/net.js design/prototype/chrono.js
