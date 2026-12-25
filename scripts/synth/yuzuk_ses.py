"""Kalkmayan yüzük parmağı: müzik + efekt + seslendirme karışımı. Kredi yok, telif yok.

Fikir: her kalkan parmak bir nota (sol, si, re). Dördüncüsü yüzük parmağında GELMEZ; parmak fırlayınca nihayet duyulur (tiz sol).

Kullanım: python3 -I scripts/synth/yuzuk_ses.py <çıktı klasörü>   →  karisim.wav (sesle), alt.wav (yalnız müzik+efekt)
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
src = open(os.path.join(ROOT, 'src/RingFinger/timing.ts')).read()
T = {k: float(v) for k, v in re.findall(r'"(\w+)": ([\d.]+)', src.split('export const T')[1].split('}')[0])}
VO_END = float(re.search(r'VO_END = ([\d.]+)', src).group(1))
LEN = round((VO_END + 0.98) * 30) / 30
N = int(LEN * SR)
rng = np.random.default_rng(4)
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


def karton(d=0.45):
	t = t_(d)
	return filt(noise(t) * np.sin(np.pi * t / d) ** 1.2 * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 17 * t))), 250, 2600)


def tok(f=150, d=0.22):
	t = t_(d)
	return filt(np.sin(2 * np.pi * f * t * (1 + 0.5 * np.exp(-t * 60))) * np.exp(-t * 26) + 0.35 * noise(t) * np.exp(-t * 70), 60, 2400, 0.15)


def yay(d=0.75):
	"""Ağacın kutudan fırlaması: yukarı kayan, titreyen yay."""
	t = t_(d)
	f = 210 + 190 * (1 - np.exp(-t * 9)) + 38 * np.sin(2 * np.pi * 15 * t) * np.exp(-t * 3)
	ph = 2 * np.pi * np.cumsum(f) / SR
	return filt((np.sin(ph) + 0.4 * np.sin(2 * ph)) * np.exp(-t * 4.2), 120, 3200, 0.2)


def can(f, d=1.3):
	t = t_(d)
	y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in [(1, 1, 4), (2.76, .45, 7), (5.4, .2, 12)])
	return filt(y, 300, 9000, 0.4)


def tik(f=2300):
	t = t_(0.07)
	return filt((np.sin(2 * np.pi * f * t) * .6 + noise(t) * .3) * np.exp(-t * 130), 500, 7000, 0.2)


def yaprak():
	t = t_(0.09)
	return filt(noise(t) * np.exp(-t * 45), 900, 6000)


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


def fisek(d=1.5):
	"""Uzakta, cam arkasında: boğuk pat + hafif çıtırtı."""
	t = t_(d)
	return filt(np.sin(2 * np.pi * 62 * t) * np.exp(-t * 9) + .5 * noise(t) * np.exp(-t * 7) + .12 * noise(t) * (rng.random(len(t)) > .996) * np.exp(-t * 2) * 18, 50, 900, 0.6)


def gicirti(d=0.34, f0=95):
	"""Gerilen halat: tutup bırakan sürtünme."""
	t = t_(d)
	ph = np.cumsum(f0 * (1 + .5 * t / d) * (1 + .12 * np.sin(2 * np.pi * 7 * t))) / SR
	y = (2 * (ph % 1) - 1) * np.sin(np.pi * t / d) ** .8 + .25 * noise(t) * np.sin(np.pi * t / d)
	return filt(y, 350, 2600, .1)


def tel(f=196, d=.9):
	t = t_(d)
	return filt(sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (3 + 2 * k)) for k in range(1, 7)), 120, 5000, .25)


def hopurtu(d=.42):
	t = t_(d)
	return filt(noise(t) * np.sin(np.pi * t / d) * (.5 + .5 * np.sin(2 * np.pi * (24 + 30 * t) * t)), 900, 4200)


def cizirti(d=.3):
	t = t_(d)
	return filt(np.sign(np.sin(2 * np.pi * (240 + 60 * np.sin(2 * np.pi * 5 * t)) * t)) * np.sin(np.pi * t / d) ** .5, 600, 2600)


def makas():
	t = t_(.24)
	y = noise(t) * np.exp(-((t - .05) / .035) ** 2) * .5
	y += (np.sin(2 * np.pi * 3100 * t) + .6 * np.sin(2 * np.pi * 4700 * t)) * np.exp(-np.maximum(0, t - .11) * 60) * (t > .11)
	return filt(y, 900, 9000, .2)


def gum():
	t = t_(.5)
	return filt(np.sin(2 * np.pi * (52 + 50 * np.exp(-t * 28)) * t) * np.exp(-t * 11) + .3 * noise(t) * np.exp(-t * 45), 40, 1600, .2)


hz = lambda nt: 440 * 2 ** ((p(nt) - 69) / 12)  # noqa: E731

# ---------------------------------------------------------------- efektler (kare numaraları Shots.tsx ile aynı)
HAMLE = 17


def hamle(t0, a, b, faz=6, peak=-24):
	"""Mert'in her asılışında halat gıcırdar (Shots.tsx: cek)."""
	for f in range(a, b):
		if (f + faz) % HAMLE == 0:
			add(SFX, gicirti(.34, 95 + rng.uniform(-10, 14)), t0 + f / 30, peak)


add(SFX, gicirti(), 0.02, -23)
hamle(0, 3, 52)
add(SFX, hava(.25), 20 / 30, -26)
add(SFX, hava(.4), F('dene', 0), -25)
add(SFX, pof(), F('dene', 33), -15)
add(SFX, tok(110), F('dene', 33), -17)
for k in (54, 110):
	add(SFX, tok(520, .08), F('dene', k), -25)
add(SFX, kayma(620, 300, .7), F('dene', 62), -27)
for i in range(4):
	add(SFX, tok(640 + 60 * i, .07), F('dene', 112 + 8 * i), -23, (i - 1.5) / 4)
for k, kol, nt in ((12, 44, 'G4'), (74, 112, 'B4'), (143, 167, 'D5')):  # üç parmak, üç nota
	add(SFX, kayma(300, 620, .22), F('say', k), -25)
	add(SFX, can(hz(nt)), F('say', kol), -16)
	add(SFX, can(hz(nt) * 2, .8), F('say', kol), -26)
add(SFX, hava(.5, 150, 1200), F('yuzuk', 32), -24)
for i, k in enumerate(range(62, 126, 15)):  # geri sayım
	add(SFX, tik(2300 if i % 2 == 0 else 1900), F('yuzuk', k), -17)
hamle(T['yuzuk'], 88, 126, 6, -21)
add(SFX, kayma(330, 170, .4), F('yuzuk', 118), -23)  # gelmeyen nota
for k in (1, 14, 26):
	add(SFX, cizirti(), F('takildi', k), -25)
add(SFX, hava(.8, 200, 2200), F('ip', 6), -24)
for i, nt in enumerate(('G4', 'D5', 'B4', 'E5')):
	add(SFX, tel(hz(nt) / 2, .7), F('ip', 70 + 6 * i), -21, (i - 1.5) / 4)
add(SFX, tok(300, .12), F('ip', 92), -22)
hamle(T['ip'], 98, 143, 6, -26)
add(SFX, tok(260, .15), F('ip', 149), -19)
add(SFX, hopurtu(), F('ip', 164), -22)
add(SFX, gum(), F('ip', 174), -15)
add(SFX, gicirti(.6, 70), F('ip', 196), -21)
add(SFX, tok(150), F('ip', 216), -18)
add(SFX, hopurtu(), F('ip', 238), -21)
add(SFX, hava(.3), F('piyano', 47), -25)
add(SFX, makas(), F('piyano', 80), -14)
add(SFX, tel(300, .6), F('piyano', 84), -19)
add(SFX, hopurtu(), F('ac', 34), -22)
add(SFX, tok(300, .12), F('ac', 50), -22)
add(SFX, tok(260, .12), F('ac', 62), -22)
add(SFX, can(hz('D5'), .8), F('ac', 74), -22)
hamle(T['ac'], 86, 99, 6, -21)
# parmak fırlıyor: beklenen dördüncü nota
add(SFX, yay(), F('ac', 100), -15)
add(SFX, can(hz('G5'), 2.2), F('ac', 101), -13)
add(SFX, can(hz('G6'), 1.6), F('ac', 101), -22)
add(SFX, kayma(900, 260, .75), F('ac', 103), -23)
add(SFX, gum(), F('ac', 124), -13)
add(SFX, pof(), F('ac', 124), -18)
for i in range(4):
	add(SFX, can(1800 + 240 * i, .4), F('yorum', 4 + 13 * i), -31)
for k in range(8, 62, 13):  # Can'ın adımları
	add(SFX, tok(230, .09), F('yorum', k), -27, -.4 + k / 100)
add(SFX, hopurtu(), F('yorum', 82), -24)
add(SFX, kayma(320, 520, .35), F('yorum', 101), -25)
add(SFX, gum(), F('yorum', 113), -15)
add(SFX, tik(1500), F('yorum', 116), -14)  # kilit
add(SFX, tok(190, .12), F('yorum', 118), -16)
hamle(T['yorum'], 118, 200, -3, -24)

# ---------------------------------------------------------------- müzik (120 vuruş/dk, sol majör; ezgi özgün)
BPM = 120
B = 60 / BPM
AK = [['G2', 'B3', 'D4'], ['E2', 'G3', 'B3'], ['C3', 'E4', 'G4'], ['D3', 'F#3', 'A3']]
EZGI = [(0, .5, 'G4'), (.5, .5, 'B4'), (1, .5, 'D5'), (1.5, 1.5, 'G5'), (3, 1, 'D5'), (4, .5, 'E5'), (4.5, .5, 'D5'), (5, 1, 'B4'), (6, 2, 'G4'),
        (8, .5, 'C5'), (8.5, .5, 'E5'), (9, 1, 'G5'), (10, .5, 'E5'), (10.5, 1.5, 'C5'), (12, .5, 'D5'), (12.5, .5, 'F#5'), (13, 1, 'A5'), (14, 2, 'D5')]


def calgi(s):
	for ch, prog, vol, pan, rev in [(0, 13, 100, 72, 50), (1, 45, 100, 50, 40), (2, 0, 100, 60, 70), (3, 48, 50, 64, 80), (4, 32, 90, 64, 20), (5, 70, 88, 56, 40), (6, 9, 60, 80, 70)]:
		s.program(ch, prog, vol, pan, rev)


def bolum(ad, t0, t1, tepe, yaz, fi=.02, fo=.25, oda=.4):
	s = tm.Song(BPM)
	calgi(s)
	yaz(s, 0.02)
	x = tm.master(tm.render(s, ad), oda)
	n = int((t1 - t0) * SR)
	y = np.zeros((2, n), np.float32)
	m = min(n, x.shape[1])
	y[:, :m] = x[:, :m]
	a, b = int(fi * SR), int(fo * SR)
	y[:, :a] *= np.linspace(0, 1, a)
	y[:, -b:] *= np.linspace(1, 0, b) ** 1.5
	r = np.sqrt((y ** 2).mean()) + 1e-9  # ortalama düzeye göre
	i = int(t0 * SR)
	m = min(n, N - i)
	MUS[:, i:i + m] += (y * db(tepe) / r)[:, :m]



def gizlice(bars, ezgi=False):
	"""Parmak ucunda yürüyen pizzicato; ezgi True ise marimba da girer."""
	def yaz(s, base):
		for b in range(bars):
			ch = AK[b % 4]
			for k in range(4):
				s.note(4, 0, .6, p(ch[0]) + (7 if k % 2 else 0), 72, at=base + (b * 4 + k) * B)
				for nt in ch[1:]:
					s.note(1, 0, .3, p(nt), 58, at=base + (b * 4 + k + .5) * B)
		if ezgi:
			for bt, d, nt in EZGI:
				for tur in range(0, bars, 4):
					if bt + tur * 4 < bars * 4:
						s.note(0, 0, d, p(nt), 84, at=base + (bt + tur * 4) * B)
						s.note(6, 0, d, p(nt) + 12, 46, at=base + (bt + tur * 4) * B)
	return yaz


def gergin(notalar, sure):
	def yaz(s, base):
		for nt in notalar:
			s.note(3, 0, sure / B, p(nt), 52, at=base)
	return yaz


def kulaklik(s, base):
	for i, nt in enumerate(('G5', 'B5', 'D6', 'B5', 'E6', 'D6', 'B5', 'G5')):
		s.note(0, 0, .4, p(nt), 80, at=base + i * B * .5)


def fagot(s, base):
	for dt, nt, d in [(0, 'G3', .4), (.5, 'F#3', .4), (1, 'F3', 1.2)]:
		s.note(5, 0, d, p(nt), 72, at=base + .05 + dt * B)


def merak(s, base):
	for b in range(5):
		for k, nt in enumerate((['E4', 'B4', 'G4', 'B4'], ['C4', 'G4', 'E4', 'G4'])[b % 2]):
			s.note(1, 0, .5, p(nt), 60, at=base + (b * 4 + k) * B)
			s.note(6, 0, .5, p(nt) + 12, 40, at=base + (b * 4 + k) * B)
		for nt in (['E3', 'B3'], ['C3', 'G3'])[b % 2]:
			s.note(3, 0, 4, p(nt), 44, at=base + b * 4 * B)


def vals(s, base):
	"""Piyanistin ezgisi: takılarak çalar, bağ kesilince akar."""
	v = .27
	for b, (bas, ak) in enumerate([('E3', ['G3', 'B3']), ('A2', ['A3', 'C4']), ('B2', ['F#3', 'A3']), ('E3', ['G3', 'B3'])]):
		s.note(2, 0, 1, p(bas), 58, at=base + b * 3 * v)
		for k in (1, 2):
			for nt in ak:
				s.note(2, 0, .5, p(nt), 46, at=base + (b * 3 + k) * v)
	for bt, nt in [(0, 'B4'), (2, 'E5'), (3, 'C5'), (5, 'A4'), (6, 'D#5'), (8, 'F#5'), (9, 'G5')]:
		s.note(2, 0, 1, p(nt), 80, at=base + bt * v)
	for i, nt in enumerate(('E5', 'F#5', 'G5', 'A5', 'B5', 'E6')):
		s.note(2, 0, .5, p(nt), 78, at=base + 87 / 30 + i * .11)


M = -34.0  # müziğin temel düzeyi (RMS dBFS); seslendirme yaklaşık -18
bolum('m1', 0, F('dene', 0), M + 1, gizlice(1), fo=.1)
bolum('m2', F('dene', 34), F('say', 0), M - 1, gizlice(3), fi=.05, fo=.1)
bolum('m3', F('say', 0), F('yuzuk', 0), M, gizlice(4), fo=.12)
bolum('m4', F('yuzuk', 4), F('yuzuk', 124), M - 3, gergin(('D3', 'A3', 'D#4'), 4.2), fi=.8, fo=.08)
bolum('m5', F('takildi', 0), F('takildi', 37), M - 1, kulaklik, fo=.05, oda=.1)
bolum('m6', F('takildi', 38), F('ip', 0), M + 1, fagot, fo=.1)
bolum('m7', F('ip', 8), F('ip', 256), M, merak, fi=.3, fo=.3)
bolum('m8', F('piyano', 0), F('ac', 0), M + 3, vals, fi=.01, fo=.25)
bolum('m9', F('ac', 4), F('ac', 98), M - 2, gergin(('D3', 'A3', 'C4', 'F#4'), 3.4), fi=.8, fo=.04)
bolum('m10', F('ac', 101), F('yorum', 112), M + 2.5, gizlice(4, True), fi=.01, fo=.05)
bolum('m11', F('yorum', 121), LEN, M + 1, gizlice(2), fi=.02, fo=.1)

# ---------------------------------------------------------------- karışım
with AudioFile(os.path.join(ROOT, 'public/yuzuk-parmagi/voiceover.mp3')).resampled_to(SR) as f:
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
		f.write(x.astype(np.float32))
r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)  # noqa: E731
print(f'süre {LEN:.2f} sn · tepe {20 * np.log10(np.abs(VO + alt).max()):.1f} dB')
for k, a, b in [(k, T[k], e) for k, e in zip(T, list(T.values())[1:] + [LEN])]:
	i, j = int(a * SR), int(b * SR)
	print(f'{k:8s} ses {r(VO[:, i:j]):6.1f}  müzik {r((MUS * duck)[:, i:j]):6.1f}  efekt {r((SFX * duck)[:, i:j]):6.1f}')
