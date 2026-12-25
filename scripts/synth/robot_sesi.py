"""Ajan 3'ün robot sesi: normal konuşma kaydını robota çevirir. Süre değişmez, kelime zamanları aynı kalır.

1. Ses perdesi basamaklara oturur (pyworld): insan gibi kaymaz, nota gibi atlar.
2. Metalik yankı (kısa tarak süzgeci) ve hafif halka modülasyonu.
3. Bilgisayar hoparlörü bandı + hafif sayısal bozulma. Temiz ses alttan karışır, sözler anlaşılır kalır.

Kurulum: pip install pyworld
Kullanım: python3 -I scripts/synth/robot_sesi.py <girdi.mp3> <çıktı.wav> [güç 0…1, varsayılan 0.6]
"""
import sys

import numpy as np
import pyworld as pw
from pedalboard import Bitcrush, Compressor, HighpassFilter, LowpassFilter, Pedalboard
from pedalboard.io import AudioFile

SR = 44100


def robot(x: np.ndarray, guc: float = 0.6) -> np.ndarray:
	"""x: tek kanal, 44,1 kHz"""
	n = len(x)
	d = x.astype(np.float64)
	f0, t = pw.harvest(d, SR, f0_floor=90, f0_ceil=500, frame_period=5)
	sp, ap = pw.cheaptrick(d, f0, t, SR), pw.d4c(d, f0, t, SR)
	ses = f0 > 0
	if ses.any():
		orta = np.median(f0[ses])
		yarim = 12 * np.log2(f0[ses] / orta) * (1 - 0.75 * guc)  # tonlama daralır
		adim = 2.0
		f0[ses] = orta * 2 ** (np.round(yarim / adim) * adim / 12)
	y = pw.synthesize(f0, sp, ap * (1 - 0.35 * guc), SR, 5)[:n]
	y = np.pad(y, (0, n - len(y)))
	# metalik yankı
	tarak = y.copy()
	for ms, g in ((5.8, 0.55), (11.6, 0.3), (17.4, 0.16)):
		k = int(ms * SR / 1000)
		tarak[k:] += g * guc * y[:-k]
	halka = tarak * np.sin(2 * np.pi * 62 * np.arange(n) / SR)
	y = tarak + 0.35 * guc * halka
	etki = Pedalboard([HighpassFilter(220), LowpassFilter(7200), Bitcrush(bit_depth=16 - 6 * guc), Compressor(threshold_db=-22, ratio=3)])
	y = etki(y.astype(np.float32)[None], SR)[0]
	rms = lambda v: np.sqrt(np.mean(v ** 2)) + 1e-9  # noqa: E731
	y = y * rms(x) / rms(y)  # gürlük girdiyle aynı
	return y * min(1.0, 0.89 / (np.abs(y).max() + 1e-9))


if __name__ == '__main__':
	with AudioFile(sys.argv[1]).resampled_to(SR) as f:
		g = f.read(int(f.frames)).mean(0)
	o = robot(g, float(sys.argv[3]) if len(sys.argv) > 3 else 0.6)
	with AudioFile(sys.argv[2], 'w', SR, 1, bit_depth=24) as f:
		f.write(o.astype(np.float32)[None])
