#!/usr/bin/env python3
"""Güvenli alan taraması: platform arayüzünün (Shorts/Reels/TikTok) kapladığı bölgelerde metin var mı?

Metin = parlak (beyaz/sarı) piksel. Altyazı ve başlıklar beyaz/sarı + koyu kontur olduğundan bu yeterli bir işaret;
koyu sahne öğeleri sayılmaz. Bölgeler src/Kit/safe.ts ile aynı.

  python3 scripts/kit/safezone.py video.mp4
"""
import subprocess
import sys

import numpy as np

# (x0, y0, x1, y1) tam çözünürlükte (1080×1920)
ZONES = {
    "alt (başlık/açıklama)": (0, 1540, 1080, 1920),
    "sağ (düğmeler)": (940, 700, 1080, 1700),
    "üst (durum çubuğu)": (0, 0, 1080, 160),
}
S = 2  # küçültme
BRIGHT, DARK = 140, 70  # harf (beyaz/sarı, soluk kelimeler dahil) ve kontur eşikleri
MIN_EDGES = 60  # bölgede metin sayılacak harf-kontur kenarı (küçültülmüş karede). Ay vb. düz şekiller ≤ 35 verir.


def edge_counts(path, step=3):
    """Her `step` karede bir, her bölge için harf kenarı sayısı. Metin = parlak piksel + hemen yanında koyu kontur;
    düz parlak şekiller (ay, lamba) satır başına yalnızca 2 kenar verdiği için metinden ayrışır."""
    w, h = 1080 // S, 1920 // S
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"select='not(mod(n\\,{step}))',scale={w}:{h},format=gray", "-vsync", "vfr", "-f", "rawvideo", "-"], capture_output=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, h, w)
    br, dk = f >= BRIGHT, f < DARK
    edge = np.zeros_like(br)
    edge[:, :, 1:] |= br[:, :, 1:] & dk[:, :, :-1]
    edge[:, :, :-1] |= br[:, :, :-1] & dk[:, :, 1:]
    return {name: edge[:, y0 // S : y1 // S, x0 // S : x1 // S].sum(axis=(1, 2)) for name, (x0, y0, x1, y1) in ZONES.items()}


def scan(path, step=3):
    """{bölge: [(başlangıç sn, bitiş sn), ...]}: metnin arayüz bölgesine girdiği aralıklar."""
    out = {}
    for name, cnt in edge_counts(path, step).items():
        bad = cnt >= MIN_EDGES
        ranges, start = [], None
        for i, b in enumerate(bad):
            t = i * step / 30
            if b and start is None:
                start = t
            if not b and start is not None:
                ranges.append((start, t))
                start = None
        if start is not None:
            ranges.append((start, len(bad) * step / 30))
        if ranges:
            out[name] = ranges
    return out


if __name__ == "__main__":
    r = scan(sys.argv[1])
    if not r:
        print("Güvenli alan: sorun yok")
    for z, rng in r.items():
        print(z, ", ".join(f"{a:.1f}–{b:.1f} sn" for a, b in rng))
