#!/bin/bash
# Kanal kiti: hızlı önizleme. Seçilen kareleri verilen sırayla (satırda en çok 6) tek görsele dizer.
# Kullanım: npm run -s kareler -- <Kompozisyon> <çıktı.jpg> <kare1> <kare2> ...
# Ortam: SC=0.33 (ölçek) · 3D sahneler: GL=swangle · ekran dokuları kararırsa SEQ=1
# Kilit: Remotion süreçleri aynı anda çalışmaz; render sürüyorsa bitmesini bekler.
set -e
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
COMP=$1; OUT=$(realpath -m "$2"); shift 2
D=$(mktemp -d "${TMPDIR:-/tmp}/kareler.XXXX"); trap 'rm -rf "$D"' EXIT
mkdir -p "$(dirname "$OUT")" "$ROOT/out"
flock "$ROOT/out/remotion.lock" node "$ROOT/scripts/kit/kareler.cjs" "$COMP" "$D" "${SC:-0.33}" "$@" 2> >(grep -vE "memory|Memory|docker|THREE\." >&2)
N=$#; W=$(( N > 6 ? 6 : N ))
ffmpeg -v error -y -i "$D/%03d.jpeg" -vf "tile=${W}x$(( (N + W - 1) / W ))" -frames:v 1 "$OUT"
echo "$OUT"
