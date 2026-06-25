#!/bin/bash
# DROP EVENTS - Auto-Sync Backup Script
# Syncs the live site to GitHub Pages backup
# Runs automatically via Zo automation

set -e
echo "🔄 Syncing DROP EVENTS to GitHub Pages backup..."

cd /home/workspace/drop-events-cloudflare

# Download latest assets from live site
echo "📥 Downloading latest images..."
curl -s -o images/drop-events-logo.png https://legacy96.zo.space/images/drop-events-logo.png
curl -s -o images/china-event-poster.jpg https://legacy96.zo.space/images/china-event-poster.jpg

for i in $(seq 1 7); do
  curl -s -o images/events/event-$i.jpg https://legacy96.zo.space/images/events/event-$i.jpg
  echo "  ✓ Event image $i"
done

# Check if there are changes
if git diff --quiet && git diff --cached --quiet; then
  echo "✅ No changes detected - backup is up to date"
else
  echo "📦 Changes detected - pushing to GitHub..."
  git add -A
  git commit -m "Auto-sync: $(date '+%Y-%m-%d %H:%M')"
  git push origin master
  echo "✅ Backup updated on GitHub Pages"
fi

echo "🔗 Backup URL: https://legacyninetysix.github.io/drop-events-backup/"
echo "✅ Sync complete!"
