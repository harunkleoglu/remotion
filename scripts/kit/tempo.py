#!/usr/bin/env python3
"""Kanal kiti: görsel tempo. Kadraj en son ne zaman gerçekten değişti?

Kare, son "yeni görüntü" anındaki kareyle karşılaştırılır; fark eşiği aşınca yeni görüntü sayılır (kesme, ölçek
değişimi, büyük hareket). Altyazı ve küçük hareketler eşiği aşmaz; yani uzun aralık "donuk" değil, "aynı kadraj" demektir.

Kullanım: python3 -I scripts/kit/tempo.py <video.mp4> [en_uzun_sn=4]
"""
import subprocess
import sys

import numpy as np

W, H, FPS, ESIK = 54, 96, 10, 16
video, sinir = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 4.0
ham = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps={FPS},scale={W}:{H}", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"],
    capture_output=True, check=True).stdout
k = np.frombuffer(ham, np.uint8).reshape(-1, H, W, 3).astype(float)
olay = [0]
for i in range(1, len(k)):
    if np.abs(k[i] - k[olay[-1]]).mean() > ESIK:
        olay.append(i)
sn = [o / FPS for o in olay] + [len(k) / FPS]
ara = [(b - a, a, b) for a, b in zip(sn, sn[1:])]
print(f"{video}: {len(k) / FPS:.1f} sn · {len(olay)} görüntü · ilk değişim {sn[1]:.1f} sn · en uzun {max(ara)[0]:.1f} sn")
for d, a, b in ara:
    if d > sinir:
        print(f"  ⚠️ {a:.1f}–{b:.1f} sn: {d:.1f} sn aynı kadraj")
