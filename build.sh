#!/bin/sh
# Rebuild the pages after editing the .jemdoc files:  ./build.sh
cd "$(dirname "$0")" || exit 1
for p in index papersYear aboutme talks; do
  python3 -W ignore jemdoc.py -c mysite.conf "$p.jemdoc" || echo "failed: $p"
done
cp jemdoc.css site.js cs278-fall-2025/
cd cs278-fall-2025 || exit 1
for p in cs278-complexity cs278-projects; do
  python3 -W ignore ../jemdoc.py -c ../mysite.conf "$p.jemdoc" || echo "failed: $p"
done
