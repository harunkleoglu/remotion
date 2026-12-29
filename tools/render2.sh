#!/bin/bash
# 2. bölümün planlarını tek tek render alır: render2.sh <çıktı klasörü> [remotion seçenekleri]. Biten plan atlanır.
O=$1; shift; mkdir -p "$O"; cd "$(dirname "$0")/.."
npx remotion bundle src/index.tsx --out-dir "$O/paket" --log=error >/dev/null
for p in bavul:220-311 kapi:60-215 giris:312-503 karanfil:504-623 yuz:936-1103 omuz:1104-1343 kirik:1344-1415 esik:1464-1679 kaldir:1680-1823 masa:624-815 kose:840-935; do
	ad=${p%%:*}; [ -s "$O/$ad.mp4" ] && continue
	npx remotion render "$O/paket" Bolum02 "$O/yarim.mp4" --frames=${p#*:} --muted --crf=12 --jpeg-quality=95 --log=error "$@" && mv "$O/yarim.mp4" "$O/$ad.mp4" && echo "$(date +%T) $ad"
done
