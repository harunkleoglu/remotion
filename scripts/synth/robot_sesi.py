"""Ajan 3'ün robot sesi: normal konuşma kaydını robota çevirir. Süre değişmez, kelime zamanları aynı kalır.

Türler:
  asistan  temiz ve parlak: tonlama hafif basamaklı, arkada ince ikinci katman, kısa oda. Bozulma yok.
  tekduze  klasik robot: bütün konuşma tek notada.
  koro     aynı anda üç nota (kök, beşli, alt oktav): kalabalık bir makine.
  sarki    her hece bir notaya oturur, konuşma hafif şarkı gibi olur.

Kurulum: pip install pyworld
Kullanım: python3 -I scripts/synth/robot_sesi.py <girdi.mp3> <çıktı.wav> <tür>
"""
import sys

import numpy as np
import pyworld as pw
from pedalboard import Chorus, Compressor, HighpassFilter, HighShelfFilter, LowpassFilter, Pedalboard, Reverb
from pedalboard.io import AudioFile

SR = 44100
MAJOR5 = np.array([0, 2, 4, 7, 9])  # beş sesli dizi: hangi nota gelse uyumlu


def robot(x: np.ndarray, tur: str = 'asistan') -> np.ndarray:
	"""x: tek kanal, 44,1 kHz → iki kanal"""
	n = len(x)
	d = x.astype(np.float64)
	f0, t = pw.harvest(d, SR, f0_floor=90, f0_ceil=500, frame_period=5)
	sp, ap = pw.cheaptrick(d, f0, t, SR), pw.d4c(d, f0, t, SR)
	ses = f0 > 0
	orta = float(np.median(f0[ses]))
	st = 12 * np.log2(f0[ses] / orta)

	def bicim(k: float) -> np.ndarray:
		"""ses yolunu kısaltır/uzatır: k > 1 daha küçük, daha ince bir kafa"""
		b = np.arange(sp.shape[1])
		return np.array([np.interp(b / k, b, s) for s in sp])

	def sentez(yarim, s=sp, hava=1.0) -> np.ndarray:
		f = f0.copy()
		f[ses] = orta * 2 ** (np.asarray(yarim) / 12)
		y = pw.synthesize(f, np.ascontiguousarray(s), np.clip(ap * hava, 1e-3, 1), SR, 5)[:n]
		return np.pad(y, (0, n - len(y)))

	def gecik(y, ms):
		k = int(ms * SR / 1000)
		return np.concatenate([np.zeros(k), y[: n - k]])

	if tur == 'asistan':
		ana = np.round(st * 0.6)
		a, b = sentez(ana, hava=0.6), sentez(ana + 0.10, hava=0.6)
		ust = sentez(ana + 12, bicim(1.12), 0.6)
		sol = a + 0.45 * gecik(b, 13) + 0.13 * ust
		sag = a + 0.45 * gecik(sentez(ana - 0.10, hava=0.6), 19) + 0.13 * gecik(ust, 7)
		etki = [HighpassFilter(150), HighShelfFilter(6000, 3), Compressor(-22, 2.5), Reverb(room_size=0.18, wet_level=0.10, dry_level=0.92, width=1)]
	elif tur == 'tekduze':
		a = sentez(np.zeros(ses.sum()), hava=0.35)
		sol = sag = a
		etki = [HighpassFilter(180), LowpassFilter(9000), Compressor(-22, 3), Reverb(room_size=0.1, wet_level=0.06, dry_level=0.95)]
	elif tur == 'koro':
		z = np.zeros(ses.sum())
		k, b5, alt = sentez(z, hava=0.4), sentez(z + 7, hava=0.4), sentez(z - 12, hava=0.4)
		sol, sag = k + 0.55 * b5 + 0.35 * alt, k + 0.35 * gecik(b5, 9) + 0.55 * gecik(alt, 5)
		etki = [HighpassFilter(110), Compressor(-22, 3), Reverb(room_size=0.25, wet_level=0.10, dry_level=0.92, width=1)]
	elif tur == 'sarki':
		# her sesli bölüm yarım saniyeyi geçmeyen parçalara ayrılır; parça tek notada durur
		dizi = np.concatenate([MAJOR5 + 12 * o for o in (-2, -1, 0, 1)])
		tam = np.zeros(len(f0))
		tam[ses] = st * 1.5
		nota, i = np.zeros(len(f0)), 0
		while i < len(f0):
			if not ses[i]:
				i += 1
				continue
			j = i
			while j < len(f0) and ses[j] and j - i < 28:  # en çok 140 ms
				j += 1
			nota[i:j] = dizi[np.abs(dizi - np.median(tam[i:j])).argmin()]
			i = j
		k = np.hanning(7)
		yumusak = np.convolve(np.pad(nota, 3, 'edge'), k / k.sum(), 'valid')
		a = sentez(yumusak[ses], bicim(1.07), 0.5)
		sol = sag = a
		etki = [HighpassFilter(170), Chorus(rate_hz=0.7, depth=0.12, centre_delay_ms=6, mix=0.25), Compressor(-22, 2.5), Reverb(room_size=0.15, wet_level=0.08, dry_level=0.94)]
	else:
		raise SystemExit(f'Bilinmeyen tür: {tur}')

	y = Pedalboard(etki)(np.stack([sol, sag]).astype(np.float32), SR)
	y = y * (np.sqrt(np.mean(x ** 2)) + 1e-9) / (np.sqrt(np.mean(y ** 2)) + 1e-9)  # gürlük girdiyle aynı
	return y * min(1.0, 0.89 / (np.abs(y).max() + 1e-9))


if __name__ == '__main__':
	with AudioFile(sys.argv[1]).resampled_to(SR) as f:
		g = f.read(int(f.frames)).mean(0)
	o = robot(g, sys.argv[3] if len(sys.argv) > 3 else 'asistan')
	with AudioFile(sys.argv[2], 'w', SR, 2, bit_depth=24) as f:
		f.write(o.astype(np.float32))
