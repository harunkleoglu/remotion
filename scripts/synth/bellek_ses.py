"""Rekonstrüktif Bellek: efekt ve ortam sesleri (kodla sentez).
Kullanım: python3 scripts/synth/bellek_ses.py <cikti_klasoru> [hook ...]
Çıktı: bellek-<parça>-sfx.wav
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np  # noqa: E402
from pedalboard import HighpassFilter, LowpassFilter, Pedalboard, Reverb  # noqa: E402

import sfx_evgenci as fx  # noqa: E402

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
fx.OUT = OUT
SR = fx.SR
rng = np.random.default_rng(41)


def st(y: np.ndarray) -> np.ndarray:
	return np.vstack([y, y]).astype(np.float32)


def norm(y: np.ndarray, d=-1.0) -> np.ndarray:
	return (y / (np.abs(y).max() + 1e-9) * fx.db(d)).astype(np.float32)


def boom(seconds=2.2) -> np.ndarray:
	"""Sinematik açılış vuruşu: 70→32 Hz inen sinüs + kısa gürültü darbesi + uzun kuyruk."""
	n = int(seconds * SR)
	t = np.arange(n) / SR
	f = 32 + 38 * np.exp(-t * 3)
	y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
	y += rng.standard_normal(n) * np.exp(-t * 30) * 0.5
	y = Pedalboard([LowpassFilter(900)])(st(y), SR)
	return norm(y)


def growl(seconds=1.6) -> np.ndarray:
	"""Ağır çekim hırıltı: 28 Hz titreşimli alçak gürültü + boğaz formantı (yavaşlatılmış hissi)."""
	n = int(seconds * SR)
	t = np.arange(n) / SR
	w = rng.standard_normal(n)
	am = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 28 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * t))
	y = w * am + 0.6 * np.sin(2 * np.pi * 62 * t) * am
	y = Pedalboard([HighpassFilter(45), LowpassFilter(520)])(st(y), SR)
	y *= np.minimum(1, t / 0.25) * np.minimum(1, (seconds - t) / 0.4)
	return norm(y)


def whoosh_up(seconds=0.6) -> np.ndarray:
	"""Parlamaya giden yükselen nefes: gürültü, kesim frekansı yukarı kayar."""
	n = int(seconds * SR)
	t = np.arange(n) / SR
	w = rng.standard_normal(n)
	out = np.zeros(n)
	blk = 512
	for i in range(0, n, blk):
		k = i / n
		seg = Pedalboard([HighpassFilter(200 + 1800 * k), LowpassFilter(900 + 9000 * k)])(st(w[i:i + blk]), SR)[0]
		out[i:i + blk] = seg[: len(out[i:i + blk])]
	out *= (t / seconds) ** 1.6
	return norm(Pedalboard([Reverb(room_size=0.6, wet_level=0.3, dry_level=0.8)])(st(out), SR))


def shimmer(seconds=1.2) -> np.ndarray:
	"""Işıkla geçişte yumuşak parıltı: yüksek, yavaş sönen akor."""
	t = np.arange(int(seconds * SR)) / SR
	y = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(1318.5, 1), (1975.5, 0.6), (2637, 0.35)]) * np.exp(-t * 2.4)
	return norm(Pedalboard([Reverb(room_size=0.8, wet_level=0.5, dry_level=0.6)])(st(y * np.minimum(1, t / 0.08)), SR))


def cup_clink() -> np.ndarray:
	n = int(0.5 * SR)
	t = np.arange(n) / SR
	y = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) * a for f, d, a in [(2380, 12, 1), (3710, 18, 0.5), (5120, 26, 0.25)])
	y += rng.standard_normal(n) * np.exp(-t * 500) * 0.3
	return norm(st(y))


def cafe_bed(seconds: float) -> np.ndarray:
	"""Kafe ortamı: sıcak oda tonu + uzakta espresso makinesi buharı (hafif, ara ara)."""
	n = int(seconds * SR)
	t = np.arange(n) / SR
	room = fx.room_tone(seconds)[0] * 0.8
	steam = Pedalboard([HighpassFilter(2500), LowpassFilter(7000)])(st(rng.standard_normal(n)), SR)[0]
	steam *= np.clip(np.sin(2 * np.pi * 0.11 * t - 1.2), 0, None) ** 3 * 0.12
	return norm(st(room + steam))


HOOK_CUT = 51 / 30
HOOK_DUR = 138 / 30


def hook():
	s = fx.Stem(HOOK_DUR)
	s.put(boom(), 0.0, -6, fade_in=0.0005)
	s.put(growl(), 0.05, -12)
	s.put(whoosh_up(), HOOK_CUT - 0.55, -14)
	s.put(shimmer(), HOOK_CUT - 0.1, -24)
	s.bed(cafe_bed(6), HOOK_CUT - 0.1, HOOK_DUR, -30, xfade=0.4)
	s.put(cup_clink(), HOOK_CUT + 0.55, -26, fade_in=0.0005, pan=0.3)
	s.put(cup_clink(), HOOK_CUT + 2.1, -32, fade_in=0.0005, pan=-0.4)
	s.save('bellek-hook-sfx')


PARTS = {'hook': hook}
for name in sys.argv[2:] or PARTS:
	PARTS[name]()
	print('ok', name)
