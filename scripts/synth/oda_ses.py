"""Odada ne değişti?: müzik + efekt + seslendirme karışımı. Kredi yok, telif yok.

Fikir: bardak oyununun sinsi panayır ezgisi vardır; oyun hızlanınca hızlanır, "durdu"da kesilir. Geri sarma sahnesinde
aynı kayıt gerçekten tersten ve hızlı çalar. Beş değişim beş yükselen notadır; karşılaştırmada beşi birlikte duyulur.
Bardakların gizli renk değişimine hiçbir ses konmaz: ipucu verilmez.

Kullanım: python3 -I scripts/synth/oda_ses.py <çıktı klasörü>   →  karisim.wav (sesle), alt.wav (yalnız müzik+efekt)
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np  # noqa: E402
from pedalboard import HighpassFilter, LowpassFilter, Pedalboard, Reverb  # noqa: E402
from pedalboard.io import AudioFile  # noqa: E402

import tema_evgenci as tm  # noqa: E402
from tema_evgenci import p  # noqa: E402

SR = 44100
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
tm.OUT = OUT
src = open(os.path.join(ROOT, 'src/RoomChange/timing.ts')).read()
T = {k: float(v) for k, v in re.findall(r'"(\w+)": ([\d.]+)', src.split('export const T')[1].split('}')[0])}
VO_END = float(re.search(r'VO_END = ([\d.]+)', src).group(1))
LEN = round((VO_END + 0.98) * 30) / 30
N = int(LEN * SR)
rng = np.random.default_rng(21)
F = lambda sahne, kare: T[sahne] + kare / 30  # noqa: E731
db = lambda g: 10 ** (g / 20)  # noqa: E731

SFX = np.zeros((2, N), np.float32)
MUS = np.zeros((2, N), np.float32)


def add(bus, x, at, peak, pan=0.0):
	x = np.vstack([x, x]) if x.ndim == 1 else x
	x = x / (np.abs(x).max() + 1e-9) * db(peak)
	i = int(at * SR)
	n = min(x.shape[1], N - i)
	if n > 0:
		bus[0, i:i + n] += x[0, :n] * np.sqrt(1 - pan)
		bus[1, i:i + n] += x[1, :n] * np.sqrt(1 + pan)


def filt(y, lo, hi, room=0.0):
	b = [HighpassFilter(lo), LowpassFilter(hi)] + ([Reverb(room_size=room, wet_level=0.18, dry_level=0.9)] if room else [])
	return Pedalboard(b)(np.vstack([y, y]).astype(np.float32), SR)


def t_(d):
	return np.arange(int(d * SR)) / SR


noise = lambda t: rng.standard_normal(len(t))  # noqa: E731


def tok(f=150, d=0.22):
	t = t_(d)
	return filt(np.sin(2 * np.pi * f * t * (1 + 0.5 * np.exp(-t * 60))) * np.exp(-t * 26) + 0.35 * noise(t) * np.exp(-t * 70), 60, 2400, 0.15)


def can(f, d=1.3):
	t = t_(d)
	y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in [(1, 1, 4), (2.76, .45, 7), (5.4, .2, 12)])
	return filt(y, 300, 9000, 0.4)


def tik(f=2300):
	t = t_(0.07)
	return filt((np.sin(2 * np.pi * f * t) * .6 + noise(t) * .3) * np.exp(-t * 130), 500, 7000, 0.2)


def hava(d=0.4, lo=300, hi=3000):
	t = t_(d)
	return filt(noise(t) * np.sin(np.pi * t / d) ** 2, lo, hi)


def kayma(a, b, d=0.55):
	t = t_(d)
	f = a * (b / a) ** (t / d)
	return filt(np.sin(2 * np.pi * np.cumsum(f) / SR + 0.5 * np.sin(2 * np.pi * 6 * t)) * np.sin(np.pi * np.minimum(1, t / d * 1.1)) ** .6, 200, 3500, 0.2)


def tel(f=196, d=.9):
	t = t_(d)
	return filt(sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (3 + 2 * k)) for k in range(1, 7)), 120, 5000, .25)


def gum():
	t = t_(.5)
	return filt(np.sin(2 * np.pi * (52 + 50 * np.exp(-t * 28)) * t) * np.exp(-t * 11) + .3 * noise(t) * np.exp(-t * 45), 40, 1600, .2)


hz = lambda nt: 440 * 2 ** ((p(nt) - 69) / 12)  # noqa: E731


hz = lambda nt: 440 * 2 ** ((p(nt) - 69) / 12)  # noqa: E731


def nota(nt, d=1.0):
	"""Yumuşak cam nota"""
	t = t_(d)
	return filt(sum(g * np.sin(2 * np.pi * hz(nt) * r * t) * np.exp(-t * k) for r, g, k in [(1, 1, 5), (2, .3, 8), (3.01, .12, 13)]), 200, 7000, .35)


def surt(d):
	"""Bardağın çuhada kayması"""
	t = t_(d)
	return filt(noise(t) * np.sin(np.pi * t / d) ** 1.4, 350, 1900, .1)


# ---------------------------------------------------------------- efektler (kare numaraları oyun.tsx ve Shots.tsx ile aynı)
# 1 · oyun: g = videonun karesi
add(SFX, can(hz('A5'), .9), .02, -24, .4)
add(SFX, tok(165, .2), F('bilye', 44), -13, .4)
for k, pan in ((66, -.4), (85, .4)):
	add(SFX, tok(260, .12), F('bilye', k), -19, pan)
add(SFX, hava(.3), F('bilye', 87), -27, .4)
add(SFX, can(hz('A5'), .8), F('bilye', 93), -22, .4)
add(SFX, tok(165, .2), F('bilye', 119), -14, .4)
TAKAS = [(204, 230, .3, .1), (240, 268, .1, .3), (284, 312, -.3, 0), (326, 339, .3, .1), (343, 356, 0, -.3), (360, 373, .1, .3), (377, 390, -.3, 0), (394, 408, 0, -.3)]
for a, b, p0, p1 in TAKAS:
	add(SFX, surt((b - a) / 30), F('bilye', a), -21 if b - a > 15 else -19, (p0 + p1) / 2)
	add(SFX, tok(200 if b < 408 else 140, .12), F('bilye', b - 1), -20 if b < 408 else -13, p1)
# 2 · bilye solda
add(SFX, hava(.3), F('bilye', 473), -25, -.4)
add(SFX, can(hz('D6'), 1.3), F('bilye', 480), -15, -.3)
add(SFX, can(hz('A6'), 1.0), F('bilye', 483), -22, -.3)
add(SFX, tok(165, .2), F('bilye', 519), -16, -.4)
# 3 · gülümseme donar
add(SFX, gum(), F('oda', 9), -17)
add(SFX, tel(hz('G#3'), 1.2), F('oda', 9), -24)
# 4 · geri sarma (ezginin tersi müzik bölümünde)
add(SFX, tok(900, .06), F('geri', 0), -17)
for i in range(3):  # Can bir o yana bir bu yana koşar
	for j in range(4):
		add(SFX, tok(300 + 40 * (j % 2), .06), F('geri', 13 * i + 3 * j + 1), -25, (.6 - .4 * j) * (-1 if i % 2 else 1))
add(SFX, tok(700, .08), F('geri', 38), -16)
# 5 · beş değişim, beş yükselen nota
BES = ('D5', 'E5', 'G5', 'A5', 'C6')
KB = [T['bes'], 22.4, 23.36, 24.32, 25.2]
for i, (nt, at) in enumerate(zip(BES, KB)):
	ek = 4 if i == 4 else 0
	add(SFX, hava(.25), at + ek / 30 + .1, -26, (-.3, .3, -.3, .3, 0)[i])
	add(SFX, nota(nt, 1.1), at + (7 + ek) / 30, -15, (-.3, .3, -.3, .3, 0)[i])
add(SFX, kayma(420, 230, .4), 25.2 + 28 / 30, -26, .3)
for i, nt in enumerate(BES):  # halkalar
	add(SFX, nota(nt, .8), 26.96 + (1 + 3 * i) / 30, -20, (i - 2) / 4)
for k in (10, 26, 42):
	add(SFX, hava(.28, 400, 4000), 26.96 + k / 30, -23)
for nt in ('D5', 'A5', 'D6'):
	add(SFX, nota(nt, 1.0), 26.96 + 46 / 30, -23)
# 6 · adı
add(SFX, tik(900), 30.4, -14)
add(SFX, can(hz('D5'), 1.6), 30.8, -20)
add(SFX, can(hz('A5'), 1.4), 30.86, -23)
# 7 · kocaman duvar: yavaşken ses yok, fark edince var
add(SFX, gum(), 35.33, -14)
add(SFX, can(hz('F5'), 1.0), 35.36, -23)
# 8 · kapanış
add(SFX, tok(600, .08), F('yorum', 9), -19)
add(SFX, kayma(260, 420, .3), F('yorum', 42), -27, -.4)
add(SFX, tok(320, .1), F('begen', 9), -18, .3)
add(SFX, tok(420, .12), 41.12, -12, .3)
add(SFX, nota('A5', .8), 41.15, -19, .3)
add(SFX, nota('D6', .9), 41.21, -21, .3)
add(SFX, hava(.3), F('takip', 9), -26, .4)
add(SFX, can(hz('A5'), .9), F('takip', 18), -22, .4)

# ---------------------------------------------------------------- müzik (re dor, sinsi panayır yürüyüşü; ezgi özgün)
BPM = 112
AKOR = [['D2', 'F3', 'A3'], ['G2', 'G3', 'B3'], ['D2', 'F3', 'A3'], ['A1', 'E3', 'C#4']]
EZGI = [(0, .4, 'D5'), (.5, .4, 'F5'), (1, .4, 'E5'), (1.5, .4, 'D5'), (2, .8, 'A4'), (3, .4, 'C5'), (3.5, .4, 'C#5'),
        (4, .4, 'D5'), (4.5, .4, 'G5'), (5, .4, 'F5'), (5.5, .4, 'E5'), (6, 1, 'B4'),
        (8, .4, 'D5'), (8.5, .4, 'F5'), (9, .4, 'E5'), (9.5, .4, 'D5'), (10, .4, 'A5'), (10.5, .4, 'G#5'), (11, .8, 'A5'),
        (12, .4, 'G5'), (12.5, .4, 'E5'), (13, .4, 'C#5'), (13.5, .4, 'A4'), (14, .4, 'B4'), (14.5, .4, 'C#5')]
CALGI = [(0, 12, 100, 72, 50), (1, 45, 100, 50, 40), (3, 48, 50, 64, 80), (4, 32, 90, 64, 20), (5, 70, 88, 56, 40)]


def bolum(ad, t0, t1, duzey, yaz, fi=.02, fo=.25, oda=.4, bpm=BPM):
	s = tm.Song(bpm)
	for ch, prog, vol, pan, rev in CALGI:
		s.program(ch, prog, vol, pan, rev)
	yaz(s, 0.02)
	x = tm.master(tm.render(s, ad), oda)
	n = int((t1 - t0) * SR)
	y = np.zeros((2, n), np.float32)
	m = min(n, x.shape[1])
	y[:, :m] = x[:, :m]
	a, b = int(fi * SR), int(fo * SR)
	y[:, :a] *= np.linspace(0, 1, a)
	y[:, -b:] *= np.linspace(1, 0, b) ** 1.5
	r = np.sqrt((y ** 2).mean()) + 1e-9
	i = int(t0 * SR)
	m = min(n, N - i)
	MUS[:, i:i + m] += (y * db(duzey) / r)[:, :m]


def yuru(bars, bpm=BPM, cal=0, bas=0, ezgi=True):
	"""Kontrbas adımlar, pizzicato ters vuruşta, ezgi marimba (0) ya da fagotta (5)"""
	b1 = 60 / bpm

	def yaz(s, base):
		for b in range(bars):
			ch = AKOR[(b + bas) % 4]
			for k in range(4):
				s.note(4, 0, .5, p(ch[0]) + 12 + (7 if k % 2 else 0), 72, at=base + (b * 4 + k) * b1)
				for nt in ch[1:]:
					s.note(1, 0, .3, p(nt), 56, at=base + (b * 4 + k + .5) * b1)
		for tur in range(-1, bars // 4 + 1):
			for bt, d, nt in EZGI if ezgi else ():
				v = bt + tur * 16 - bas * 4
				if 0 <= v < bars * 4:
					s.note(cal, 0, d, p(nt) - (12 if cal == 5 else 0), 82, at=base + v * b1)
	return yaz


def tut(notalar, sure, bpm=BPM):
	def yaz(s, base):
		for nt in notalar:
			s.note(3, 0, sure * bpm / 60, p(nt), 52, at=base)
	return yaz


M = -34.0  # müziğin temel düzeyi (RMS dBFS); seslendirme yaklaşık -18
DUR_AN = 408 / 30
bolum('m1', 0, T['kural'], M - 2, yuru(1, ezgi=False), fi=.01, fo=.1)
bolum('m2', T['kural'], T['karis'], M, yuru(2), fo=.06)
bolum('m3', T['karis'], T['hizli'], M + 1, yuru(3, cal=5), fo=.05)
bolum('m4', T['hizli'], T['hizli'] + 1.6, M + 1.5, yuru(1, 150), fi=.01, fo=.02, bpm=150)
bolum('m5', T['hizli'] + 1.6, DUR_AN, M + 2, yuru(1, 180, bas=2), fi=.01, fo=.02, bpm=180)
bolum('m6', T['sor'] - .1, F('bilye', 478), M - 2, tut(('A2', 'G3', 'C#4'), 1.4), fi=.4, fo=.04)
bolum('m7', F('bilye', 484), F('oda', 8), M, yuru(1), fi=.02, fo=.03)
# geri sarma: oyunun kendi müziği ve kayma sesleri tersten, hızlı
i, j = int(T['karis'] * SR), int(DUR_AN * SR)
ters = (MUS * db(6) + SFX)[:, i:j][:, ::-1]
n = int(38 / 30 * SR)
x = np.linspace(0, 1, n) ** 1.15 * (ters.shape[1] - 1)
sar = np.stack([np.interp(x, np.arange(ters.shape[1]), ters[c]) for c in (0, 1)])
sar = Pedalboard([HighpassFilter(250), LowpassFilter(5200)])(sar.astype(np.float32), SR)
sar *= np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / (.02 * SR))
add(SFX, sar, T['geri'], -17)
bolum('m8', T['bes'], 26.96, M, yuru(3, ezgi=False), fi=.02, fo=.1)
bolum('m9', 26.96, T['ad'] - .1, M - 1, tut(('D3', 'A3', 'F4'), 2.2), fi=.2, fo=.15)
bolum('m10', 30.8, 35.28, M - 1.5, tut(('D3', 'A3', 'E4'), 4.4), fi=.5, fo=.08)
bolum('m11', 35.7, T['yorum'], M - .5, yuru(1, cal=5, ezgi=False), fi=.05, fo=.05)
bolum('m12', T['yorum'], 41.1, M + .5, yuru(2), fo=.04)
bolum('m13', T['takip'], LEN, M, yuru(2, bas=2), fo=.05)

# ---------------------------------------------------------------- karışım
with AudioFile(os.path.join(ROOT, 'public/oda-degisti/voiceover.mp3')).resampled_to(SR) as f:
	v = f.read(f.frames)
v = np.vstack([v, v]) if v.shape[0] == 1 else v
VO = np.zeros((2, N), np.float32)
VO[:, :min(N, v.shape[1])] = v[:, :N]
konus = np.abs(VO[0]) > db(-40)
VO *= db(-18) / np.sqrt((VO[0][konus] ** 2).mean())
# konuşurken alt katman 3 dB geri çekilir
env = np.convolve(konus.astype(np.float32)[::441], np.ones(25) / 25, 'same')
duck = np.interp(np.arange(N) / 441, np.arange(len(env)), 1 - .3 * np.clip(env * 1.6, 0, 1)).astype(np.float32)
alt = (MUS + SFX) * duck
for ad, x in (('alt', alt), ('karisim', VO + alt)):
	with AudioFile(os.path.join(OUT, ad + '.wav'), 'w', SR, 2) as f:
		f.write((x * .7).astype(np.float32))  # tepe payı; son düzeyi loudnorm verir
r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)  # noqa: E731
print(f'süre {LEN:.2f} sn · tepe {20 * np.log10(.7 * np.abs(VO + alt).max()):.1f} dB')
for k, a, b in [(k, T[k], e) for k, e in zip(T, list(T.values())[1:] + [LEN])]:
	i, j = int(a * SR), int(b * SR)
	print(f'{k:8s} ses {r(VO[:, i:j]):6.1f}  müzik {r((MUS * duck)[:, i:j]):6.1f}  efekt {r((SFX * duck)[:, i:j]):6.1f}')
