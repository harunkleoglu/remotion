"""Ev Gencinin Günlüğü B1: sahne başına efekt + ortam katmanı (stereo wav).

Kaynaklar: public/ev-genci-1/sfx/*.mp3 (ElevenLabs ses efektleri, tek çekim) + kodla üretilen
oda tonu, buzdolabı uğultusu, saat tıkırtısı ve kâğıt hışırtısı.
Her örnek önce tepe -1 dBFS'e normalleştirilir, sonra işaretteki dB ile yerleştirilir.

Kullanım: python3 -I scripts/synth/sfx_evgenci.py <proje kökü> <çıktı klasörü>
"""
import os
import sys

import numpy as np
from pedalboard import HighpassFilter, LowpassFilter, Pedalboard, Reverb
from pedalboard.io import AudioFile

ROOT, OUT = sys.argv[1], sys.argv[2]
SR = 44100
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(11)


def load(name: str) -> np.ndarray:
	with AudioFile(os.path.join(ROOT, 'public/ev-genci-1/sfx', name + '.mp3')).resampled_to(SR) as f:
		x = f.read(f.frames)
	if x.shape[0] == 1:
		x = np.vstack([x, x])
	return x / (np.abs(x).max() + 1e-9) * 10 ** (-1 / 20)


def db(g: float) -> float:
	return 10 ** (g / 20)


class Stem:
	def __init__(self, seconds: float):
		self.x = np.zeros((2, int(seconds * SR)), np.float32)

	def put(self, s: np.ndarray, at: float, gain_db: float, src_from: float = 0, src_to: float | None = None, fade_in=0.01, fade_out=0.05, pan=0.0):
		a, b = int(src_from * SR), int((src_to if src_to is not None else s.shape[1] / SR) * SR)
		seg = s[:, a:b].copy() * db(gain_db)
		fi, fo = max(1, int(fade_in * SR)), max(1, int(fade_out * SR))
		seg[:, :fi] *= np.linspace(0, 1, fi)
		seg[:, -fo:] *= np.linspace(1, 0, fo)
		seg[0] *= np.sqrt(0.5 * (1 - pan)) * np.sqrt(2)
		seg[1] *= np.sqrt(0.5 * (1 + pan)) * np.sqrt(2)
		i = int(at * SR)
		n = min(seg.shape[1], self.x.shape[1] - i)
		self.x[:, i:i + n] += seg[:, :n]

	def bed(self, s: np.ndarray, t0: float, t1: float, gain_db: float, xfade=0.6):
		"""Örneği döngüyle [t0, t1] aralığına yayar (çapraz geçişli)."""
		t, L = t0, s.shape[1] / SR
		while t < t1:
			dur = min(L, t1 - t + xfade)
			self.put(s, t, gain_db, 0, dur, fade_in=xfade if t > t0 else 0.3, fade_out=xfade)
			t += L - xfade

	def env(self, pts: list[tuple[float, float]]):
		"""dB zarfı uygular (ör. ortam kısılır)."""
		t = np.arange(self.x.shape[1]) / SR
		xs, ys = zip(*pts)
		self.x *= (10 ** (np.interp(t, xs, ys) / 20)).astype(np.float32)

	def save(self, name: str):
		with AudioFile(os.path.join(OUT, name + '.wav'), 'w', SR, 2) as f:
			f.write(self.x)


# ---------- kodla üretilen sesler ----------
def room_tone(seconds: float, warm=True) -> np.ndarray:
	"""Pembe gürültüye yakın yumuşak oda tonu."""
	n = int(seconds * SR)
	w = rng.standard_normal((2, n)).astype(np.float32)
	b = Pedalboard([LowpassFilter(900 if warm else 1600), HighpassFilter(60)])
	y = b(w, SR)
	return y / (np.abs(y).max() + 1e-9) * db(-1)


def fridge(seconds: float) -> np.ndarray:
	"""Buzdolabı kompresörü: 50 Hz ve harmonikleri + çok hafif gürültü, yavaş dalgalanma."""
	t = np.arange(int(seconds * SR)) / SR
	y = sum(a * np.sin(2 * np.pi * f * t + p) for f, a, p in [(50, 1, 0), (100, 0.5, 1), (150, 0.25, 2), (200, 0.12, 0.5)])
	y = y * (1 + 0.08 * np.sin(2 * np.pi * 0.3 * t))
	y = y / np.abs(y).max() * 0.6 + room_tone(seconds)[0] * 0.4
	y = np.vstack([y, y]).astype(np.float32)
	return y / np.abs(y).max() * db(-1)


def tick(tock=False) -> np.ndarray:
	"""Duvar saati tıkırtısı: kısa ahşap tık."""
	n = int(0.06 * SR)
	t = np.arange(n) / SR
	f = 2600 if not tock else 2100
	y = (np.sin(2 * np.pi * f * t) * 0.6 + rng.standard_normal(n) * 0.4) * np.exp(-t * 140)
	y = np.vstack([y, y]).astype(np.float32)
	y = Pedalboard([Reverb(room_size=0.25, wet_level=0.12, dry_level=1)])(y, SR)
	return y / np.abs(y).max() * db(-1)


def paper_slide() -> np.ndarray:
	"""Kâğıt sayfa kayışı: filtreli gürültü, kabarıp söner."""
	n = int(0.55 * SR)
	t = np.arange(n) / SR
	w = rng.standard_normal((2, n)).astype(np.float32)
	w = Pedalboard([HighpassFilter(1200), LowpassFilter(7000)])(w, SR)
	e = np.sin(np.pi * np.clip(t / 0.55, 0, 1)) ** 1.5
	y = w * e
	return (y / np.abs(y).max() * db(-1)).astype(np.float32)


def mouse_click() -> np.ndarray:
	"""Fare tıkı: iki çok kısa plastik vuruş (basma + bırakma)."""
	n = int(0.09 * SR)
	t = np.arange(n) / SR
	y = np.zeros(n)
	for t0, f in [(0, 3800), (0.055, 3200)]:
		m = t >= t0
		tt = t[m] - t0
		y[m] += (np.sin(2 * np.pi * f * tt) * 0.5 + rng.standard_normal(m.sum()) * 0.5) * np.exp(-tt * 420)
	y = np.vstack([y, y]).astype(np.float32)
	return y / np.abs(y).max() * db(-1)


def pen_scratch(seconds: float) -> np.ndarray:
	"""Kalemin defterde gezinmesi: bant geçiren gürültü, harf vuruşlarıyla dalgalanır."""
	n = int(seconds * SR)
	t = np.arange(n) / SR
	w = rng.standard_normal((2, n)).astype(np.float32)
	w = Pedalboard([HighpassFilter(2500), LowpassFilter(9000)])(w, SR)
	strokes = np.clip(np.sin(2 * np.pi * 5.3 * t) + 0.6 * np.sin(2 * np.pi * 2.1 * t + 1), 0, None) ** 1.5
	gaps = (np.sin(2 * np.pi * 0.9 * t) > -0.6).astype(np.float32)  # kelime araları
	y = w * strokes * gaps
	return (y / (np.abs(y).max() + 1e-9) * db(-1)).astype(np.float32)


def bag_rustle(seconds: float) -> np.ndarray:
	"""Market poşeti hışırtısı: rastgele çıtırtı patlamaları + yumuşak sürtünme."""
	n = int(seconds * SR)
	y = rng.standard_normal((2, n)).astype(np.float32) * 0.15
	for _ in range(int(seconds * 38)):
		i = int(rng.uniform(0, n - 4000))
		L = int(rng.uniform(300, 3500))
		e = np.exp(-np.arange(L) / (L / 4))
		y[:, i:i + L] += rng.standard_normal((2, L)).astype(np.float32) * e * rng.uniform(0.3, 1)
	y = Pedalboard([HighpassFilter(1800), LowpassFilter(11000)])(y, SR)
	t = np.arange(n) / SR
	y *= np.clip(np.sin(np.pi * t / seconds), 0, 1) ** 0.6
	return (y / np.abs(y).max() * db(-1)).astype(np.float32)


def timer_click() -> np.ndarray:
	"""Merdiven otomatiği: duvardaki rölenin kuru 'tık'ı, kısa koridor yankısı."""
	n = int(0.35 * SR)
	t = np.arange(n) / SR
	y = (np.sin(2 * np.pi * 1400 * t) * 0.4 + rng.standard_normal(n) * 0.6) * np.exp(-t * 260)
	y += np.sin(2 * np.pi * 90 * t) * np.exp(-t * 60) * 0.5  # röle gövdesi
	y = np.vstack([y, y]).astype(np.float32)
	y = Pedalboard([Reverb(room_size=0.55, wet_level=0.25, dry_level=1, damping=0.4)])(y, SR)
	return y / np.abs(y).max() * db(-1)


# ---------- Sahne 1: hayal (15 sn) ----------
s1 = Stem(15.0)
s1.put(load('mezuniyet-alkis'), 0.0, -15, 0, 3.8, fade_in=0.05, fade_out=1.4)
s1.put(load('anahtar'), 6.32, -9, 0, 0.6)
s1.put(load('klavye'), 10.9, -15, 0, 2.6, fade_in=0.2, fade_out=0.8)
s1.save('s1-sfx')

# ---------- Sahne 2: gerçek, oda (17,24 sn) ----------
s2 = Stem(17.24)
s2.bed(load('oda-sabah'), 0.0, 15.2, -28)
s2.bed(room_tone(6), 0.0, 15.2, -52)
s2.env([(0, 0), (11.6, 0), (12.1, -9), (14.6, -9), (15.2, -40)])  # kameraya bakış: ortam kısılır
s2.put(load('yorgan'), 0.25, -11, 0.1, 1.05)
s2.put(load('kapi-acilis'), 1.0, -7, 0, 0.85)
for k, t in enumerate(np.arange(10.55, 11.8, 0.5)):  # sessiz an: tik-tak
	s2.put(tick(bool(k % 2)), float(t), -24)
s2.put(paper_slide(), 15.13, -17, pan=0.1)
s2.save('s2-sfx')

# ---------- Sahne 3: kahvaltı, mutfak (21,08 sn) ----------
s3 = Stem(21.08)
s3.bed(fridge(5), 0.0, 21.08, -46)
s3.bed(load('oda-sabah'), 0.0, 21.08, -36)
s3.env([(0, 0), (16.7, 0), (17.0, -10), (18.2, -10), (19.0, -4), (21.08, -4)])  # ekmek bırakılınca ortam düşer
s3.put(load('kasik-masa'), 0.0, -10, 0, 2.9, fade_out=0.6)
s3.put(load('bicak-surme'), 3.4, -9, 0.45, 2.3)
s3.put(load('bicak-surme'), 5.15, -11, 0.55, 1.4, fade_out=0.3)
s3.put(load('cay-dokme'), 14.85, -7, 0, 1.75, fade_out=0.35, pan=0.25)
s3.put(load('ekmek-tabak'), 17.66, -3, 0, 0.5)
s3.save('s3-sfx')
# ---------- Sahne 4: kariyer mesaisi, oda (17,03 sn) ----------
s4 = Stem(17.03)
s4.bed(load('oda-sabah'), 0.0, 14.63, -38)
s4.bed(room_tone(6), 0.0, 14.63, -54)
s4.env([(0, 0), (7.6, 0), (8.0, -6), (14.63, -6)])
s4.put(load('klavye'), 0.0, -18, 0.3, 3.3, fade_in=0.4, fade_out=0.3)    # geniş: sırtı dönük yazıyor
s4.put(load('klavye'), 3.35, -13, 0.6, 4.4, fade_out=0.2)                  # ekran yakın: beceriler yazılıyor
s4.put(mouse_click(), 4.87, -11, fade_in=0.0005)                                           # "Başvur"
s4.put(pen_scratch(0.95), 5.2, -22, fade_in=0.05, fade_out=0.15, pan=-0.2)  # defter notu
s4.put(load('klavye'), 6.2, -21, 1.0, 2.4, fade_in=0.15, fade_out=0.35)    # yüz: yazmaya devam, anne seslenince durur
# kapı önü: koridor sessizliği, poşet hışırtısı, otomatik söner
hall = room_tone(3, warm=False)
s4.put(hall, 14.63, -50, 0, 2.4, fade_in=0.02, fade_out=0.05)
s4.put(bag_rustle(0.9), 14.66, -20, fade_in=0.01, fade_out=0.3)
s4.put(bag_rustle(0.5), 15.7, -27, fade_in=0.05, fade_out=0.2, pan=0.15)
s4.put(timer_click(), 16.5, -12, fade_in=0.0005)
s4.save('s4-sfx')
print('ok')
