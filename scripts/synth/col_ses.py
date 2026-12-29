"""Çöl kumu: müzik + efekt + seslendirme karışımı. Kredi yok, telif yok.

Fikir: çölde ut ve darbuka (re hicaz), gece neredeyse sessizlik, yeşil Sahra'da flüt (re majör), fırtınada yalnız rüzgâr.
Kullanım: python3 -I scripts/synth/col_ses.py <çıktı klasörü>   →  karisim.wav (sesle), alt.wav (yalnız müzik+efekt)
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
src = open(os.path.join(ROOT, 'src/ColKumu/timing.ts')).read()
T = {k: float(v) for k, v in re.findall(r'"(\w+)": ([\d.]+)', src.split('export const T')[1].split('}')[0])}
VO_END = float(re.search(r'VO_END = ([\d.]+)', src).group(1))
LEN = round((VO_END + 0.98) * 30) / 30
N = int(LEN * SR)
rng = np.random.default_rng(31)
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


def gum():
	t = t_(.5)
	return filt(np.sin(2 * np.pi * (52 + 50 * np.exp(-t * 28)) * t) * np.exp(-t * 11) + .3 * noise(t) * np.exp(-t * 45), 40, 1600, .2)


hz = lambda nt: 440 * 2 ** ((p(nt) - 69) / 12)  # noqa: E731


def ruzgar(d, lo=250, hi=1600, dal=.5):
	"""Dalgalanan rüzgâr; uğultu olmasın diye altı kesik"""
	t = t_(d)
	return filt(noise(t) * (.55 + .45 * np.sin(2 * np.pi * dal * t - 1)) * np.minimum(1, np.minimum(t, d - t) / (d * .25)), lo, hi)


def kum(d=.5, hi=8000):
	t = t_(d)
	return filt(noise(t) * (rng.random(len(t)) > .6) * np.sin(np.pi * t / d) ** .8, 2200, hi)


def catirti():
	t = t_(.7)
	y = noise(t) * np.exp(-t * 34)
	for q in (.05, .09, .16, .27):
		i = int(q * SR)
		y[i:] += .6 * noise(t[i:]) * np.exp(-(t[i:] - q) * 70)
	return filt(y + 1.1 * np.sin(2 * np.pi * (70 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 14), 50, 6500, .3)


def sip(f0=700, d=.14):
	"""Su damlası"""
	t = t_(d)
	return filt(np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.4 * (t / d) ** 2)) / SR) * np.exp(-t * 22), 300, 5000, .35)


def su(d, dal=1.3):
	t = t_(d)
	return filt(noise(t) * (.6 + .4 * np.sin(2 * np.pi * dal * t)) * np.minimum(1, np.minimum(t, d - t) / .25), 500, 3200)


def sirilti(d=.7):
	t = t_(d)
	return filt(noise(t) * np.minimum(1, t * 30) * np.exp(-t * 5), 300, 4500, .3)


def deve(d=.5, f0=150):
	"""Kısa, şaşkın deve homurtusu"""
	t = t_(d)
	ph = 2 * np.pi * np.cumsum(f0 * (1 + .3 * np.sin(np.pi * t / d)) * (1 + .03 * np.sin(2 * np.pi * 23 * t))) / SR
	return filt(sum(np.sin(k * ph) / k ** .7 for k in range(1, 9)) * np.sin(np.pi * t / d) ** .6, 220, 1800, .25)


def puf(d=.4):
	t = t_(d)
	return filt(noise(t) * (.6 + .4 * np.sin(2 * np.pi * 28 * t)) * np.exp(-t * 9), 250, 1800, .2)


# ---------------------------------------------------------------- efektler (kare numaraları Shots.tsx ile aynı)
# 1 · yürüyüş, ince kum
add(SFX, ruzgar(2.6, 500, 2400, .7), 0, -31)
for i in range(4):
	add(SFX, pof(), F('hook', 6 + 17.6 * i), -27, -.2)
# 2 · el kayada, kum dökülür
add(SFX, tok(260, .12), F('iddia', 8), -23, -.1)
for i in range(7):
	add(SFX, kum(.6), F('iddia', 10 + i * 12), -28, .1)
add(SFX, puf(), F('iddia', 82), -25, .4)
# 3 · gün söner, gece
add(SFX, hava(.55, 250, 2600), T['gunduz'] + 1.18, -21)
for i, nt in enumerate(('A5', 'D6', 'F#6')):
	add(SFX, can(hz(nt), 1.6), T['gunduz'] + 1.45 + .13 * i, -29, (i - 1) * .5)
for i in range(3):
	add(SFX, tik(1500), F('gunduz', 56 + 3 * i), -31, -.2)
# 4 · genleşme, büzülme, çat
add(SFX, kayma(140, 250, .45), F('catlak', 9), -23)
add(SFX, kayma(250, 130, .45), F('catlak', 27), -23)
for i in range(4):
	add(SFX, tik(700 + 150 * i), F('catlak', 54 + 3.2 * i), -23 + i, .2)
CAT = F('catlak', round((10.5 - T['catlak']) * 30))
add(SFX, catirti(), CAT, -8, .1)
add(SFX, deve(), CAT + .2, -19, -.5)
for i in range(9):
	add(SFX, tok(260 + 60 * (i % 4), .07), CAT + .3 + .06 * i, -24, rng.uniform(-.2, .5))
# 5 · bir avuç kum, sonra uçsuz bucaksız çöl
add(SFX, puf(), F('ama', 24), -25, .2)
add(SFX, hava(1.0, 180, 2600), 12.95, -21)
add(SFX, gum(), 13.75, -20)
# 6 · yeşillik açılır, su, su aygırı
add(SFX, hava(1.1, 400, 5000), F('yesil', 10), -23)
for i, nt in enumerate(('D5', 'F#5', 'A5', 'D6')):
	add(SFX, can(hz(nt), 1.6), F('yesil', 18 + 5 * i), -24, (i - 1.5) / 3)
add(SFX, su(3.4), F('yesil', 30), -31)
for i in range(4):
	add(SFX, kayma(2500 + 200 * i, 3300, .1), F('yesil', 60 + 9 * i), -31, .4 - .2 * i)
SU = 18.5
add(SFX, sirilti(.8), SU + .07, -15, .3)
for i in range(6):
	add(SFX, sip(600 + 90 * (i % 4)), SU + .35 + .11 * i, -24, .3)
add(SFX, puf(.45), SU + .85, -19, .4)
add(SFX, deve(.3, 185), SU + 1.0, -21, -.4)
# 7 · nehir taş taşır
add(SFX, su(3.7, 2.1), T['nehir'], -28)
for i in range(26):
	add(SFX, tok(420 + 90 * (i % 5), .05), T['nehir'] + .1 + .135 * i, -28, rng.uniform(-.6, .6))
for i in range(5):
	add(SFX, tok(150, .14), 21.75 + .23 * i, -21, -.4)
add(SFX, sirilti(.5), 22.05, -22, -.3)
# 8 · su çekilir, rüzgâr, tepeler
add(SFX, kayma(420, 150, .9), F('ruzgar', 14), -26)
add(SFX, su(1.2), T['ruzgar'], -30)
add(SFX, ruzgar(3.9, 280, 2100, .55), 25.5, -20)
add(SFX, kum(1.2), 26.1, -24, .3)
for i, a in enumerate((27.5, 27.9, 28.22)):
	add(SFX, gum(), a, -15 + i, (-.4, .4, 0)[i])
	add(SFX, kum(.35), a, -22)
# 9 · piramit, nehir, gömülme
add(SFX, hava(.9, 300, 3000), T['piramit'] - .1, -23)
add(SFX, su(2.6, 1.1), 30.2, -27)
add(SFX, sirilti(.7), 30.3, -21)
for i in range(3):
	add(SFX, sirilti(.25), 30.75 + .45 * i, -27, .2)
add(SFX, kum(1.1), 32.0, -19)
add(SFX, gum(), 32.75, -19)
add(SFX, can(hz('D6'), 1.4), 32.72, -24)
# 10 · beşte bir
for i in range(5):
	add(SFX, tok(300 + 40 * i, .1), 35.96 + .07 * i, -20, -.5 + .25 * i)
add(SFX, can(hz('A5'), 1.2), 36.56, -19, -.3)
# 11 · iki seçenek
add(SFX, tok(140, .2), 38.92, -14, -.4)
add(SFX, sip(520, .2), 39.68, -14, .4)
add(SFX, puf(.3), F('yorum', 104), -25, .3)

# ---------------------------------------------------------------- müzik
BPM = 104
B = 60 / BPM
CALGI = [(0, 24, 104, 60, 40), (1, 15, 60, 84, 50), (3, 48, 70, 64, 80), (4, 32, 92, 64, 20), (5, 73, 92, 54, 60), (6, 12, 74, 78, 50)]
HICAZ = [(0, .5, 'D4'), (.5, .5, 'D#4'), (1, .75, 'F#4'), (1.75, .25, 'G4'), (2, .5, 'F#4'), (2.5, .5, 'D#4'), (3, 1, 'D4'),
         (4, .5, 'A4'), (4.5, .5, 'A#4'), (5, .5, 'A4'), (5.5, .5, 'G4'), (6, .5, 'F#4'), (6.5, .5, 'G4'), (7, .5, 'F#4'), (7.5, .5, 'D#4'),
         (8, .5, 'F#4'), (8.5, .5, 'G4'), (9, 1, 'A4'), (10, .25, 'A#4'), (10.25, .25, 'A4'), (10.5, .5, 'G4'), (11, 1, 'F#4'),
         (12, .5, 'G4'), (12.5, .5, 'F#4'), (13, .5, 'D#4'), (13.5, .5, 'F#4'), (14, 2, 'D4')]
YESIL = [(0, 1, 'A4'), (1, .5, 'D5'), (1.5, .5, 'E5'), (2, 1.5, 'F#5'), (4, .5, 'E5'), (4.5, .5, 'D5'), (5, 1, 'B4'), (6, 1.5, 'A4'), (8, .5, 'B4'), (8.5, .5, 'D5'), (9, 1, 'G5'), (10, 1.5, 'F#5'), (12, .5, 'E5'), (12.5, .5, 'F#5'), (13, 2, 'D5')]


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


def darbuka(t0, t1, duzey=-27, seyrek=False):
	"""Maksum: düm tek . tek düm . tek ."""
	k = 0
	while t0 + k * B / 2 < t1 - .1:
		at, v = t0 + .02 + k * B / 2, 'DT.TD.T.'[k % 8]
		t = t_(.3)
		if v == 'D':
			add(MUS, filt(np.sin(2 * np.pi * (92 + 40 * np.exp(-t * 40)) * t) * np.exp(-t * 15), 60, 1500, .15), at, duzey + 3)
		elif v == 'T' and not seyrek:
			add(MUS, filt((np.sin(2 * np.pi * 420 * t) * .5 + noise(t) * .5) * np.exp(-t * 60), 300, 5200, .15), at, duzey - 2, .15)
		elif not seyrek:
			add(MUS, filt(noise(t) * np.exp(-t * 110), 1800, 7000), at, duzey - 11, -.2)
		k += 1


def ut(bars, bas=0, ikili=True, yasti=False):
	def yaz(s, base):
		for b in range(bars):
			s.note(4, 0, 1.4, p('D2') + 12, 72, at=base + b * 4 * B)
			s.note(4, 0, 1.0, p('A2') if b % 2 == 0 else p('G2'), 60, at=base + (b * 4 + 2) * B)
			if yasti:
				for nt in ('D3', 'A3', 'F#4') if b % 2 == 0 else ('G2', 'D3', 'A#3'):
					s.note(3, 0, 4.1, p(nt), 58, at=base + b * 4 * B)
		for bt, d, nt in HICAZ * 2:
			v = bt - bas * 4
			if 0 <= v < bars * 4:
				s.note(0, 0, d, p(nt), 84, at=base + v * B)
				if ikili and d >= .5:
					s.note(0, 0, d / 2, p(nt) - 12, 52, at=base + (v + d / 2) * B)
	return yaz


def yesil(bars, bas=0):
	AK = [('D3', 'A3', 'F#4'), ('G2', 'B3', 'D4'), ('B2', 'F#3', 'D4'), ('A2', 'E3', 'C#4')]

	def yaz(s, base):
		for b in range(bars):
			ch = AK[(b + bas) % 4]
			for nt in ch:
				s.note(3, 0, 4.1, p(nt), 54, at=base + b * 4 * B)
			for k in range(8):
				s.note(6, 0, .5, p(ch[k % 3]) + 12, 62 if k % 4 == 0 else 46, at=base + (b * 4 + k / 2) * B)
		for bt, d, nt in YESIL:
			v = bt - bas * 4
			if 0 <= v < bars * 4:
				s.note(5, 0, d, p(nt), 78, at=base + v * B)
	return yaz


def gece(s, base):
	for dt, nt, d in [(0, 'A4', 1.5), (1, 'D5', 2)]:
		s.note(1, 0, d, p(nt), 50, at=base + dt * B)


def tek_ut(s, base):
	for dt, nt, d in [(0, 'D4', 1), (1, 'D#4', .5), (1.5, 'F#4', 1.5)]:
		s.note(0, 0, d, p(nt), 72, at=base + dt * B)


def genis(s, base):
	for nt in ('D2', 'D3', 'A3', 'D4', 'F#4'):
		s.note(3, 0, 6, p(nt), 70, at=base)


def huzun(s, base):
	for dt, nt, d in [(0, 'F4', 1), (1, 'E4', 1), (2, 'D4', 1.4)]:
		s.note(5, 0, d, p(nt), 60, at=base + dt * B)


M = -33.0
GEC = T['gunduz'] + 1.3
bolum('m1', 0, GEC, M, ut(4), fi=.01, fo=.25)
darbuka(0, GEC - .1)
bolum('m2', GEC + .1, T['catlak'], M - 6, gece, fi=.05, fo=.2)
darbuka(T['catlak'], CAT - .1, -28, True)
bolum('m3', T['ama'], 12.95, M - 1, tek_ut, fi=.02, fo=.3)
bolum('m4', 13.0, 14.75, M + 1, genis, fi=.4, fo=.4)
bolum('m5', T['yesil'] + .5, T['ruzgar'], M, yesil(4), fi=.4, fo=.12)
bolum('m6', T['ruzgar'], 25.7, M - 2, huzun, fi=.03, fo=.4)
bolum('m7', T['piramit'] + .1, T['beste'], M + 1, ut(3, 0, True, True), fi=.15, fo=.1)
darbuka(T['piramit'] + .1, T['beste'], -26)
bolum('m8', T['beste'], T['yorum'], M, ut(2, 2), fi=.02, fo=.1)
darbuka(T['beste'], T['yorum'], -28)
bolum('m9', T['yorum'], LEN, M, ut(3, 0), fi=.02, fo=.1)
darbuka(T['yorum'], LEN, -27)

# ---------------------------------------------------------------- karışım
with AudioFile(os.path.join(ROOT, 'public/col-kumu/voiceover.mp3')).resampled_to(SR) as f:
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
	print(f'{k:9s} ses {r(VO[:, i:j]):6.1f}  müzik {r((MUS * duck)[:, i:j]):6.1f}  efekt {r((SFX * duck)[:, i:j]):6.1f}')
