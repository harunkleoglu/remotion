"""Buruşuk parmak: müzik + efekt + seslendirme karışımı. Kredi yok, telif yok.

Fikir: mutfakta marimba ve pizzicato (sol majör), su altında seyrek vibrafon, yarışta koşan marimba, beraberlikte duraklama.
Kullanım: python3 -I scripts/synth/burusuk_ses.py <çıktı klasörü>   →  karisim.wav (sesle), alt.wav (yalnız müzik+efekt)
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
src = open(os.path.join(ROOT, 'src/Burusuk/timing.ts')).read()
T = {k: float(v) for k, v in re.findall(r'"(\w+)": ([\d.]+)', src.split('export const T')[1].split('}')[0])}
VO_END = float(re.search(r'VO_END = ([\d.]+)', src).group(1))
LEN = round((VO_END + 0.98) * 30) / 30
N = int(LEN * SR)
rng = np.random.default_rng(47)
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


hz = lambda nt: 440 * 2 ** ((p(nt) - 69) / 12)  # noqa: E731


def ruzgar(d, lo=250, hi=1600, dal=.5):
	"""Dalgalanan rüzgâr; uğultu olmasın diye altı kesik"""
	t = t_(d)
	return filt(noise(t) * (.55 + .45 * np.sin(2 * np.pi * dal * t - 1)) * np.minimum(1, np.minimum(t, d - t) / (d * .25)), lo, hi)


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


def puf(d=.4):
	t = t_(d)
	return filt(noise(t) * (.6 + .4 * np.sin(2 * np.pi * 28 * t)) * np.exp(-t * 9), 250, 1800, .2)


def balon_hava(d=1.5):
	"""Balondan kaçan hava: fısıltı + incelen gıcırtı"""
	t = t_(d)
	f = 620 * (1 - .45 * t / d) * (1 + .05 * np.sin(2 * np.pi * 19 * t))
	y = .5 * noise(t) + .55 * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (.5 + .5 * np.sin(2 * np.pi * 31 * t))
	return filt(y * np.minimum(1, t * 20) * (1 - t / d) ** .7, 450, 4200, .15)


def lastik_gicir(d=.16, f0=520):
	"""Şişen parmak: lastik gıcırtısı"""
	t = t_(d)
	f = f0 * (1 + .55 * t / d)
	return filt(np.sin(2 * np.pi * np.cumsum(f) / SR + 2.2 * np.sin(2 * np.pi * 47 * t)) * np.sin(np.pi * t / d), 300, 3500, .15)


def bilye(f=2600):
	t = t_(.12)
	return filt(sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in [(1, 1, 60), (1.71, .6, 80), (2.9, .3, 120)]), 900, 11000, .2)


def nabiz():
	t = t_(.3)
	return filt(np.sin(2 * np.pi * (78 + 30 * np.exp(-t * 30)) * t) * np.exp(-t * 17), 50, 700, .1)


# ---------------------------------------------------------------- efektler (kare numaraları Shots.tsx ile aynı)
# 1 · el köpükten çıkar, damlar
add(SFX, sirilti(.6), 0.02, -17, -.3)
for i in range(6):
	add(SFX, sip(620 + 80 * (i % 4)), .45 + .3 * i, -25, -.4 + .15 * (i % 3))
add(SFX, hava(.3, 400, 3000), 1.0, -27)
# 2 · parmaklar sırayla şişer, sonra söner
add(SFX, su(1.5, 1.7), T['sis'], -30)
for i in range(5):
	add(SFX, lastik_gicir(.17, 430 + 60 * i), F('sis', 6 + i * 6), -19, .5 - .25 * i)
add(SFX, puf(.3), F('sis', 62), -19, -.2)
# 3 · kâseye giren el, sönen sinir
add(SFX, sirilti(.6), F('test', 2), -19)
for i in range(4):
	add(SFX, tik(1900 - 200 * i), F('test', 16 + 4 * i), -25, -.1)
add(SFX, kayma(420, 190, .4), F('test', 28), -24)
for i in range(4):
	add(SFX, sip(760 + 60 * i, .1), F('test', 36 + 7 * i), -29, .1 * i)
add(SFX, can(hz('B5'), .9), F('test', 72), -22)
# 4 · büyüteç gezer, doktorun gözü
add(SFX, hava(1.0, 500, 2600), F('doktor', 8), -31, .2)
for i in range(3):
	add(SFX, tik(1500 + 200 * i), F('doktor', 16 + 12 * i), -29, .3 - .25 * i)
add(SFX, kayma(260, 640, .35), F('doktor', 53), -20)
# 5 · su damlası emreder, sinirler yanar
for i in range(5):
	add(SFX, sip(300 + 30 * (i % 2), .16), F('emir', 4 + 6 * i), -19, -.5)
add(SFX, kayma(330, 170, .4), F('emir', 38), -21, -.5)
for i, nt in enumerate(('D5', 'G5', 'B5', 'D6')):
	add(SFX, can(hz(nt), 1.2), 13.4 + .13 * i, -22, (i - 1.5) / 4)
# 6 · nabız; damar daraldıkça hafifler
for i in range(6):
	add(SFX, nabiz(), T['damar'] + .2 + .86 * i, -17 - i, 0)
add(SFX, kayma(360, 210, .8), 16.35, -26)
add(SFX, kayma(300, 160, 1.3), 17.45, -27)
for i in range(6):
	add(SFX, lastik_gicir(.1, 300 + 25 * (i % 3)), 17.7 + .2 * i, -30, rng.uniform(-.5, .5))
add(SFX, can(hz('G5'), .9), 19.55, -24)
# 7 · balon
add(SFX, balon_hava(1.5), F('balon', 4), -16)
# 8 · yağmurda lastik, camda parmak
add(SFX, hava(.3, 400, 3000), 23.8, -24)
add(SFX, su(1.75, 5.2), 23.92, -19)
add(SFX, sirilti(.9), 24.05, -20, -.5)
add(SFX, sirilti(.9), 24.5, -21, .5)
add(SFX, lastik_gicir(.2, 360), 25.72, -22)
for i in range(7):
	add(SFX, sip(700 + 90 * (i % 4), .09), 25.95 + .17 * i, -27, rng.uniform(-.6, .6))
# 9 · yarış: bilyeler kavanoza düşer
for i in range(3):
	add(SFX, bilye(2500 + 150 * i), 27.62 + .31 * i, -21, -.2)
add(SFX, su(2.0, 1.4), 28.3, -31)
add(SFX, bilye(1700), 29.15, -20, -.1)
add(SFX, sip(520, .14), 29.3, -25)
for i in range(7):
	add(SFX, bilye(2300 + 140 * (i % 4)), 30.42 + .1 * i, -20, -.25 if i % 3 else .3)
for i, nt in enumerate(('G5', 'B5', 'D6')):
	add(SFX, can(hz(nt), .8), 31.02 + .08 * i, -20, -.3)
# 10 · ikinci yarış, berabere
for i in range(8):
	add(SFX, bilye(2300 + 140 * (i % 4)), 31.9 + .15 * i, -23, -.3 if i % 2 else .3)
add(SFX, can(hz('D5'), .9), 33.12, -19, -.3)
add(SFX, can(hz('D5'), .9), 33.2, -19, .3)
# 11 · mutfak sayacı, eldiven
for i in range(9):
	add(SFX, tik(2600 if i % 2 else 2100), T['yorum'] + .1 + .22 * i, -27, .2)
add(SFX, hava(.35, 400, 3000), 36.6, -25, .4)
add(SFX, can(hz('G5'), 1.0), 37.05, -23, .2)
add(SFX, lastik_gicir(.14, 300), 37.2, -25, .4)

# ---------------------------------------------------------------- müzik
BPM = 112
B = 60 / BPM
# kanal, program (marimba, vibrafon, pizzicato, yaylı, bas, klarnet), düzey, yön, yankı
CALGI = [(0, 12, 100, 54, 40), (1, 11, 74, 78, 60), (2, 45, 92, 76, 40), (3, 48, 62, 64, 80), (4, 32, 92, 64, 20), (5, 71, 84, 50, 50)]
EZGI = [(0, .5, 'D5'), (.5, .5, 'B4'), (1, .5, 'G4'), (1.5, .5, 'B4'), (2, 1, 'D5'), (3, .5, 'E5'), (3.5, .5, 'D5'),
        (4, .5, 'C5'), (4.5, .5, 'A4'), (5, .5, 'F#4'), (5.5, .5, 'A4'), (6, 1, 'C5'), (7, 1, 'B4'),
        (8, .5, 'B4'), (8.5, .5, 'E5'), (9, .5, 'G5'), (9.5, .5, 'E5'), (10, 1, 'D5'), (11, .5, 'B4'), (11.5, .5, 'A4'),
        (12, .5, 'C5'), (12.5, .5, 'B4'), (13, .5, 'A4'), (13.5, .5, 'F#4'), (14, 2, 'G4')]
AKOR = [('G2', 'D3', 'B3'), ('D2', 'A3', 'F#4'), ('E2', 'B3', 'G4'), ('C2', 'G3', 'E4')]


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


def vur(t0, t1, duzey=-31):
	"""Hafif parmak şıklatma ve fırça: 2 ve 4"""
	k = 0
	while t0 + k * B / 2 < t1 - .1:
		at = t0 + .02 + k * B / 2
		t = t_(.12)
		if k % 4 == 2:
			add(MUS, filt((np.sin(2 * np.pi * 1700 * t) * .4 + noise(t) * .6) * np.exp(-t * 70), 900, 6500, .15), at, duzey, .15)
		elif k % 2 == 0:
			add(MUS, filt(np.sin(2 * np.pi * (88 + 40 * np.exp(-t * 40)) * t) * np.exp(-t * 24), 60, 900), at, duzey + 2)
		else:
			add(MUS, filt(noise(t) * np.exp(-t * 100), 3000, 9000), at, duzey - 10, -.2)
		k += 1


def neseli(bars, bas=0, kos=False):
	def yaz(s, base):
		for b in range(bars):
			ch = AKOR[(b + bas) % 4]
			s.note(4, 0, .9, p(ch[0]) + 12, 74, at=base + b * 4 * B)
			s.note(4, 0, .9, p(ch[0]) + 19, 62, at=base + (b * 4 + 2) * B)
			for q in (1, 3):
				for nt in ch[1:]:
					s.note(2, 0, .3, p(nt), 62, at=base + (b * 4 + q) * B)
			if kos:
				for q in range(16):
					s.note(0, 0, .25, p(ch[q % 3]) + 24, 58 if q % 4 else 74, at=base + (b * 4 + q / 4) * B)
		if not kos:
			for bt, d, nt in EZGI * 2:
				v = bt - bas * 4
				if 0 <= v < bars * 4:
					s.note(0, 0, d, p(nt), 82, at=base + v * B)
	return yaz


def sualti(bars, dizi=('G4', 'D5', 'B4', 'F#5', 'E5', 'D5')):
	"""Su altı: seyrek vibrafon, çok hafif yaylı"""
	def yaz(s, base):
		for b in range(bars):
			ch = AKOR[(b + 2) % 4]
			for nt in ch[1:]:
				s.note(3, 0, 4.1, p(nt), 46, at=base + b * 4 * B)
			s.note(4, 0, 2, p(ch[0]) + 12, 54, at=base + b * 4 * B)
			for q in range(4):
				s.note(1, 0, 1.6, p(dizi[(b * 4 + q) % len(dizi)]), 62 - 8 * (q % 2), at=base + (b * 4 + q) * B)
	return yaz


def iner(s, base):
	"""Sönen balon: klarnet iner"""
	for i, nt in enumerate(('D5', 'C#5', 'C5', 'B4', 'A#4', 'A4')):
		s.note(5, 0, .5, p(nt), 74, at=base + i * .5 * B)
	s.note(4, 0, 1, p('D2') + 12, 66, at=base + 3 * B)


def soru(s, base):
	for dt, nt, d in [(0, 'D5', .5), (.5, 'F#5', 1.2)]:
		s.note(0, 0, d, p(nt), 74, at=base + dt * B)
		s.note(2, 0, d, p(nt) - 12, 60, at=base + dt * B)


M = -33.0
bolum('m1', 0, T['test'], M, neseli(3), fi=.01, fo=.25)
vur(0, T['test'] - .1)
bolum('m2', T['test'] + .05, T['doktor'], M - 2, sualti(2), fi=.05, fo=.2)
bolum('m3', T['doktor'], T['emir'], M, neseli(2, 2), fi=.02, fo=.15)
vur(T['doktor'], T['emir'] - .1)
bolum('m4', T['emir'], T['balon'], M - 1, sualti(5), fi=.05, fo=.15)
bolum('m5', T['balon'], T['neden'], M, iner, fi=.02, fo=.2)
bolum('m6', T['neden'], 23.85, M - 1, soru, fi=.02, fo=.2)
bolum('m7', 23.92, T['bilye'], M, neseli(2, 0, True), fi=.02, fo=.15)
bolum('m8', T['bilye'], 33.0, M + 1, neseli(3, 0, True), fi=.02, fo=.06)
vur(T['bilye'], 33.0, -29)
bolum('m9', T['yorum'], LEN, M, neseli(3), fi=.02, fo=.1)
vur(T['yorum'], LEN)

# ---------------------------------------------------------------- karışım
with AudioFile(os.path.join(ROOT, 'public/burusuk-parmak/voiceover.mp3')).resampled_to(SR) as f:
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
