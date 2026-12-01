#!/usr/bin/env bash
# Builds /api/portal/data.js from the database (?fresh=1) and stores it as the public
# Storage file the route hands to visitors (news/portal/data.js.gz), so no visitor waits
# for the whole-database read. Run by crawl.yml after new data and warm.yml after a deploy.
# Needs SITE_URL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, REVALIDATE_SECRET.
set -euo pipefail
tmp=$(mktemp -d)
for try in 1 2 3; do
  t0=$(date +%s)
  code=$(curl -s -o "$tmp/data.js" -w "%{http_code}" --max-time 290 \
    -H "Authorization: Bearer $REVALIDATE_SECRET" "$SITE_URL/api/portal/data.js?fresh=1" || echo 000)
  size=$(stat -c %s "$tmp/data.js" 2>/dev/null || echo 0)
  echo "fresh build try $try: $code, $size bytes, $(( $(date +%s) - t0 ))s"
  [ "$code" != 200 ] && head -c 300 "$tmp/data.js" && echo
  if [ "$code" = 200 ] && [ "$size" -gt 100000 ] && head -c 10 "$tmp/data.js" | grep -q '^const RAW=' && ! grep -q '^const COUNTED=' "$tmp/data.js"; then
    gzip -9 -c "$tmp/data.js" > "$tmp/data.js.gz"
    curl -fsS -X POST "$SUPABASE_URL/storage/v1/object/news/portal/data.js.gz" \
      -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
      -H "x-upsert: true" -H "cache-control: max-age=60" -H "content-type: application/gzip" \
      --data-binary @"$tmp/data.js.gz" > /dev/null
    echo "stored news/portal/data.js.gz ($(stat -c %s "$tmp/data.js.gz") bytes)"
    exit 0
  fi
  sleep 10
done
echo "snapshot not updated; the site keeps the previous file" >&2
exit 1
