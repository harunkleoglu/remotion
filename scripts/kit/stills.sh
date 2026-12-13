#!/bin/bash
# Kanal kiti: hızlı önizleme. Seçilen kareleri 1/3 boyutta yan yana tek görsele dizer.
# Kullanım: npm run kareler -- <Kompozisyon> <çıktı.jpg> <kare1> <kare2> ...  (3D sahneler: GL=swangle npm run kareler …; ekran dokuları paralelde kararırsa SEQ=1)
set -e
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
COMP=$1; OUT=$(realpath -m "$2"); shift 2
D=$(mktemp -d "${TMPDIR:-/tmp}/kareler.XXXX")
cd "$ROOT"
npx remotion bundle --out-dir="$D/b" >/dev/null 2>&1
for f in "$@"; do npx remotion still "$D/b" "$COMP" "$D/f$f.jpg" --frame="$f" --scale=0.33 --browser-executable=/opt/pw-browsers/chromium --log=error ${GL:+--gl=$GL} & [ -n "$SEQ" ] && wait; done; wait
ARGS=""; for f in "$@"; do ARGS="$ARGS -i $D/f$f.jpg"; done
ffmpeg -v error -y $ARGS -filter_complex "hstack=inputs=$#" "$OUT"
rm -rf "$D"
echo "$OUT"
