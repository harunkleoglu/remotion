"""Çiğ tavuk: müzik + efekt + seslendirme karışımı. Kredi yok, telif yok.

Fikir: her bulaşma dört notalık tedirgin motiften (re, fa, sol diyez, si) bir nota çalar. Dört dokunuş motifi tamamlar,
ağ sahnesinde hepsi birlikte tınlar; doğru sıra re majöre çözülür, Can'ın telefonunda ilk nota geri döner.

Kullanım: python3 -I scripts/synth/tavuk_ses.py <çıktı klasörü>   →  karisim.wav (sesle), alt.wav (yalnız müzik+efekt)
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
src = open(os.path.join(ROOT, 'src/RawChicken/timing.ts')).read()
T = {k: float(v) for k, v in re.findall(r'"(\w+)": ([\d.]+)', src.split('export const T')[1].split('}')[0])}
VO_END = float(re.search(r'VO_END = ([\d.]+)', src).group(1))
LEN = round((VO_END + 0.98) * 30) / 30
N = int(LEN * SR)
rng = np.random.default_rng(9)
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


def pof():
	t = t_(0.3)
	return filt(noise(t) * np.exp(-t * 22), 180, 1800, 0.2)


def kayma(a, b, d=0.55):
	t = t_(d)
	f = a * (b / a) ** (t / d)
	return filt(np.sin(2 * np.pi * np.cumsum(f) / SR + 0.5 * np.sin(2 * np.pi * 6 * t)) * np.sin(np.pi * np.minimum(1, t / d * 1.1)) ** .6, 200, 3500, 0.2)


def tel(f=196, d=.9):
	t = t_(d)
	return filt(sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (3 + 2 * k)) for k in range(1, 7)), 120, 5000, .25)


def cizirti(d=.3):
	t = t_(d)
	return filt(np.sign(np.sin(2 * np.pi * (240 + 60 * np.sin(2 * np.pi * 5 * t)) * t)) * np.sin(np.pi * t / d) ** .5, 600, 2600)


def gum():
	t = t_(.5)
	return filt(np.sin(2 * np.pi * (52 + 50 * np.exp(-t * 28)) * t) * np.exp(-t * 11) + .3 * noise(t) * np.exp(-t * 45), 40, 1600, .2)


hz = lambda nt: 440 * 2 ** ((p(nt) - 69) / 12)  # noqa: E731


def iz(nt, d=.9):
	"""Yanan el izi: yumuşak şap + cam gibi nota. Bütün izler aynı dört notadan seçilir."""
	t = t_(d)
	y = sum(g * np.sin(2 * np.pi * hz(nt) * r * t + .8 * np.sin(2 * np.pi * 5.5 * t)) * np.exp(-t * k) for r, g, k in [(1, 1, 5), (2, .35, 8), (3.01, .15, 12)])
	return filt(y + .5 * noise(t) * np.exp(-t * 60), 200, 6000, .4)


def su(d):
	t = t_(d)
	z = np.minimum(1, np.minimum(t / .06, (d - t) / .1))
	return filt(noise(t) * z * (.8 + .2 * np.sin(2 * np.pi * 9 * t)), 500, 4200)


def damla():
	t = t_(.16)
	return filt(np.sin(2 * np.pi * np.cumsum(700 + 900 * t / .16) / SR) * np.exp(-t * 28), 300, 4000, .3)


def islik(nt, d):
	t = t_(d)
	f = hz(nt) * (1 + .012 * np.sin(2 * np.pi * 6 * t))
	return filt(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** .5 + .04 * noise(t), 500, 5000, .3)


def ovma(d=.2):
	t = t_(d)
	return filt(noise(t) * np.sin(np.pi * t / d) ** 1.5, 900, 3800)


# ---------------------------------------------------------------- efektler (kare numaraları Shots.tsx ile aynı)
MOTIF = ('D5', 'F5', 'G#5', 'B5')  # bulaşma motifi: tedirgin, çözülmeyen dört nota

# 1 · açılış
add(SFX, iz('D5', 1.4), .02, -18)
add(SFX, iz('G#5', 1.2), .16, -23)
add(SFX, tik(1500), F('isik', 44), -15)
for k in (60, 75):
	add(SFX, tok(170, .14), F('isik', k), -20, -.4)
add(SFX, tik(1300), F('isik', 90), -14)
add(SFX, gum(), F('isik', 90), -17)
for i, k in enumerate((0, 5, 10, 16, 27, 32, 40, 44, 48)):
	add(SFX, iz(MOTIF[i % 4], .7), F('isik', 94 + k), -20, (i % 3 - 1) * .4)
# 2 · Can
add(SFX, tok(520, .08), F('can', 80), -20)
add(SFX, tik(1300), F('can', 115), -14)
add(SFX, gum(), F('can', 115), -17)
for i in range(4):
	add(SFX, iz(MOTIF[i], .8), F('can', 118 + 5 * i), -18, -.3 + .2 * i)
add(SFX, kayma(420, 190, .5), F('can', 166), -23)
# 3 · deney
add(SFX, hava(1.6, 200, 1800), F('deney', 44), -27)
add(SFX, tok(420, .1), F('deney', 46), -19)
add(SFX, tok(200, .14), F('deney', 101), -19)
add(SFX, hava(.5), F('deney', 120), -21)
add(SFX, tok(300, .12), F('deney', 133), -18)
for i in range(4):
	add(SFX, tok(480 + 40 * i, .08), F('deney', 155 + 3 * i), -23, (i - 1.5) / 4)
add(SFX, su(1.3), F('deney', 157), -33, .4)
add(SFX, iz('D5', 1.2), F('deney', 198), -15)
for i in range(3):
	add(SFX, tok(400 + 40 * i, .08), F('deney', 257 + 4 * i), -23, (i - 1) / 3)
add(SFX, iz('G#5', 1.3), F('deney', 324), -14)
add(SFX, gum(), F('deney', 324), -19)
# 4 · teşhis sırası
add(SFX, tik(900), F('suclu', 0), -16)
for k in (10, 19, 28, 37):
	add(SFX, damla(), F('suclu', k), -23, -.4)
for i, nt in enumerate(('A5', 'C6', 'B5')):
	add(SFX, islik(nt, .28), F('suclu', 16 + 9 * i), -26, .6)
add(SFX, tik(900), F('suclu', 50), -14)
add(SFX, gum(), F('suclu', 52), -15)
for i in range(4):  # el parmak ucunda kaçıyor
	add(SFX, tok(330 + 30 * (i % 2), .08), F('suclu', 108 + 7 * i), -20, .2 + .2 * i)
add(SFX, iz('B5', .6), F('suclu', 114), -20)
# 5 · dört dokunuş = motifin dört notası
for i, k in enumerate((0, 25, 49, 72)):
	add(SFX, pof(), F('gez', k + 4), -18)
	add(SFX, iz(MOTIF[i], 1.1), F('gez', k + 5), -14)
	add(SFX, hava(.25), F('gez', k + 14), -27)
# 6 · ağ: dört nota birlikte
for i, nt in enumerate(MOTIF):
	add(SFX, iz(nt, 1.8), F('ad', 6 + 4 * i), -21, (i - 1.5) / 3)
add(SFX, gum(), F('ad', 20), -15)
add(SFX, su(.95), F('ad', 62), -30, -.2)
add(SFX, tok(700, .1), F('ad', 88), -17, -.3)
add(SFX, damla(), F('ad', 97), -23, -.2)
add(SFX, damla(), F('ad', 105), -26, -.2)
for i in range(4):
	add(SFX, iz(MOTIF[i], .7), F('ad', 115 + 6 * i), -18, -.4 + .2 * i)
# 7 · doğru sıra: her adımda temiz, majör bir çan
for k, nt in ((1, 'D5'), (41, 'F#5'), (90, 'A5'), (136, 'D6')):
	add(SFX, can(hz(nt), 1), F('sira', k), -19)
add(SFX, can(1500, .5), F('sira', 24), -22)
add(SFX, tok(200, .14), F('sira', 24), -19)
add(SFX, tok(330, .15), F('sira', 58), -18)
add(SFX, tok(140, .25), F('sira', 74), -15)
add(SFX, su(1.5), F('sira', 90), -31)
for i in range(6):
	add(SFX, damla(), F('sira', 94 + 7 * i), -27, rng.uniform(-.5, .5))
for i in range(5):
	add(SFX, ovma(), F('sira', 137 + 5.5 * i), -21, -.4 + .2 * i)
for i in range(3):
	add(SFX, can(2100 + 260 * i, .5), F('sira', 163 + 3 * i), -27)
# 8 · ışık kapanır
add(SFX, tik(1300), F('yorum', 42), -13)
add(SFX, gum(), F('yorum', 42), -19)
for k, nt, pan in ((50, 'A5', -.4), (56, 'E5', .4), (74, 'A5', -.4), (80, 'E5', .4)):  # göz kırpmaları
	add(SFX, tok(hz(nt), .07), F('yorum', k), -21, pan)
for k in (88, 93):
	add(SFX, cizirti(.12), F('yorum', k), -25, .2)
add(SFX, iz('D5', 1.6), F('yorum', 91), -13)
add(SFX, iz('G#5', 1.4), F('yorum', 138), -18, .3)
add(SFX, kayma(300, 520, .3), F('yorum', 134), -24)

# ---------------------------------------------------------------- müzik (re minör, sinsi adımlar; çözümde re majör; ezgi özgün)
BPM = 116
B = 60 / BPM
MINOR = [['D2', 'F3', 'A3'], ['A#1', 'F3', 'A#3'], ['G2', 'A#3', 'D4'], ['A1', 'G3', 'C#4']]
MAJOR = [['D2', 'F#3', 'A3'], ['G2', 'G3', 'B3'], ['A1', 'E3', 'C#4'], ['D2', 'F#3', 'D4']]
EZGI = [(0, .5, 'A4'), (.5, .5, 'D5'), (1, .5, 'F#5'), (1.5, 1, 'A5'), (3, 1, 'F#5'), (4, .5, 'G5'), (4.5, .5, 'F#5'), (5, 1, 'D5'), (6, 1.5, 'B4'),
        (8, .5, 'C#5'), (8.5, .5, 'E5'), (9, 1, 'A5'), (10, .5, 'G5'), (10.5, 1, 'E5'), (12, .5, 'F#5'), (12.5, .5, 'A5'), (13, 2, 'D6')]
SINSI = [(0, .3, 'D4'), (1.5, .3, 'F4'), (2, .3, 'E4'), (4, .3, 'D4'), (5.5, .3, 'A#3'), (6, .3, 'D4'), (8, .3, 'G4'), (9.5, .3, 'A#4'), (10, .3, 'A4'), (12, .3, 'G4'), (13.5, .3, 'E4'), (14, .3, 'C#4')]
CALGI = [(0, 13, 100, 72, 50), (1, 45, 100, 50, 40), (3, 48, 50, 64, 80), (4, 32, 90, 64, 20), (5, 70, 88, 56, 40), (6, 9, 60, 80, 70)]


def bolum(ad, t0, t1, duzey, yaz, fi=.02, fo=.25, oda=.4):
	s = tm.Song(BPM)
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


def adim(bars, akor, ezgi, cal=0, bas=0):
	"""Kontrbas yürür, pizzicato ters vuruşta; ezgiyi marimba (0) ya da fagot (5) çalar."""
	def yaz(s, base):
		for b in range(bars):
			ch = akor[(b + bas) % 4]
			for k in range(4):
				s.note(4, 0, .6, p(ch[0]) + 12 + (7 if k % 2 else 0), 72, at=base + (b * 4 + k) * B)
				for nt in ch[1:]:
					s.note(1, 0, .3, p(nt), 56, at=base + (b * 4 + k + .5) * B)
		for tur in range(-1, bars // 4 + 1):
			for bt, d, nt in ezgi:
				v = bt + tur * 16 - bas * 4
				if 0 <= v < bars * 4:
					s.note(cal, 0, d, p(nt), 82, at=base + v * B)
	return yaz


def gergin(notalar, sure):
	def yaz(s, base):
		for nt in notalar:
			s.note(3, 0, sure / B, p(nt), 52, at=base)
	return yaz


def fagot(s, base):
	for dt, nt, d in [(0, 'A3', .4), (.5, 'G#3', .4), (1, 'G3', 1.2)]:
		s.note(5, 0, d, p(nt), 72, at=base + .05 + dt * B)


M = -34.0  # müziğin temel düzeyi (RMS dBFS); seslendirme yaklaşık -18
bolum('m1', 0, F('isik', 44), M - 1, gergin(('D3', 'A3', 'G#4'), 1.6), fi=.01, fo=.06)
bolum('m2', F('isik', 44), F('isik', 90), M, adim(1, MAJOR, EZGI), fi=.01, fo=.03)
bolum('m3', F('isik', 91), F('can', 0), M, gergin(('D3', 'F3', 'G#3', 'B3'), 2.4), fi=.05, fo=.1)
bolum('m4', F('can', 0), F('can', 115), M, adim(2, MAJOR, EZGI, 0, 0), fi=.01, fo=.03)
bolum('m5', F('can', 116), F('can', 163), M - 1, gergin(('D3', 'G#3', 'B3'), 1.6), fi=.05, fo=.1)
bolum('m6', F('can', 163), F('deney', 0), M + 1, fagot, fo=.1)
bolum('m7', F('deney', 0), F('suclu', 0), M, adim(6, MINOR, SINSI, 0), fo=.08)
bolum('m8', F('suclu', 0), F('suclu', 46), M + 1, adim(1, MINOR, SINSI, 5), fi=.01, fo=.05)
bolum('m9', F('suclu', 58), F('gez', 0), M, adim(2, MINOR, SINSI, 5, 2), fi=.02, fo=.08)
bolum('m10', F('gez', 0), F('ad', 60), M, gergin(('D3', 'F3', 'G#3', 'B3'), 5.2), fi=.4, fo=.1)
bolum('m11', F('ad', 62), F('ad', 112), M, adim(1, MAJOR, EZGI), fo=.05)
bolum('m12', F('ad', 114), F('sira', 0), M - 1, gergin(('A2', 'G3', 'C#4'), 1.8), fi=.1, fo=.05)
bolum('m13', F('sira', 0), F('yorum', 42), M + 2, adim(4, MAJOR, EZGI), fi=.01, fo=.03)
bolum('m14', F('yorum', 90), F('yorum', 134), M - 1, gergin(('D3', 'A3', 'G#4'), 1.6), fi=.05, fo=.1)
bolum('m15', F('yorum', 134), LEN, M, adim(3, MINOR, SINSI, 5), fi=.02, fo=.08)

# ---------------------------------------------------------------- karışım
with AudioFile(os.path.join(ROOT, 'public/cig-tavuk/voiceover.mp3')).resampled_to(SR) as f:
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
