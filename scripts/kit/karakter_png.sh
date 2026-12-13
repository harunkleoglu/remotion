#!/bin/bash
# Karakter kesitlerini şeffaf PNG olarak public/karakterler/ altına yazar.
# Sıra src/Cast/Sheet.tsx içindeki CUTOUTS ile aynıdır: karakter × (5 açı + 8 poz).
set -e
cd "$(dirname "$0")/../.."
TMP=out/karakter_png_tmp
rm -rf "$TMP"
npx remotion render KarakterKesitSeri "$TMP" --sequence --image-format=png --scale=${SCALE:-0.75} \
  --browser-executable=${BROWSER:-/opt/pw-browsers/chromium} --log=error
python3 - "$TMP" <<'P'
import os, sys, glob, shutil
tmp = sys.argv[1]
ids = ['ece', 'kerem', 'nermin', 'arda']
views = [0, 45, 90, 135, 180]
poses = ['ayakta', 'yurume', 'selam', 'isaret', 'dusunme', 'telefon', 'oturma', 'omuz']
names = []
for i in ids:
    names += [f'{i}/aci-{v:03d}.png' for v in views]
    names += [f'{i}/poz-{p}.png' for p in poses]
frames = sorted(glob.glob(os.path.join(tmp, '*.png')))
assert len(frames) == len(names), (len(frames), len(names))
for src, name in zip(frames, names):
    dst = os.path.join('public/karakterler', name)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.move(src, dst)
print('yazıldı:', len(names), 'PNG → public/karakterler/')
P
rm -rf "$TMP"
