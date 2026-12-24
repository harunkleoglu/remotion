"""Yıllar Neden Hızlanıyor (yılbaşı özel): müzik + efekt + seslendirme karışımı. Kredi yok, telif yok.

Özgün, kısa bir çan ezgisi (celesta, pizzicato, çıngırak) sahnelere göre açılıp kapanır:
kanca neşeli · "Dur"da susar · soru boşluğunda yalnız saat · tuhaf sahnesinde tek nota · ağaçta her süste bir çan · son bölümde tam ezgi.

Kullanım: python3 -I scripts/synth/yil_ses.py <çıktı klasörü>   →  karisim.wav (sesle), alt.wav (yalnız müzik+efekt)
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
src = open(os.path.join(ROOT, 'src/YeniYil/timing.ts')).read()
T = {k: float(v) for k, v in re.findall(r'"(\w+)": ([\d.]+)', src.split('export const T')[1].split('}')[0])}
VO_END = float(re.search(r'VO_END = ([\d.]+)', src).group(1))
LEN = round((VO_END + 0.98) * 30) / 30
N = int(LEN * SR)
rng = np.random.default_rng(26)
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


# ---------------------------------------------------------------- efektler (kare numaraları Shots.tsx ile aynı)
add(SFX, karton(0.62), 11 / 30, -21)
add(SFX, tok(140), 32 / 30, -15)
for k in (40, 45, 50):
	add(SFX, tok(420, .08), k / 30, -27)
for k in (56, 60, 64):
	add(SFX, tok(190, .1), k / 30, -23)
add(SFX, yay(), 70 / 30, -14)
add(SFX, can(1568), 71 / 30, -23)
add(SFX, hava(.3), F('test', 17), -26)
add(SFX, tok(300, .1), F('test', 25), -25)
add(SFX, hava(.35), F('test', 80), -24)
g = np.linspace(0, 1, 26)
for i, u in enumerate(g):  # takvim: hızlı başlar, yavaşlayarak 11 Mart'ta durur
	add(SFX, yaprak(), F('test', 92 + 32 * u), -24 + rng.uniform(-2, 1))
add(SFX, tok(170), F('test', 124), -17)
add(SFX, tok(330, .1), F('test', 150), -22)
for s, f0 in ((9.72, 2300), (10.34, 1900)):  # düşünme boşluğu: tik, tak
	add(SFX, tik(f0), s, -17)
add(SFX, kayma(900, 260), F('yas', 44), -22)
for i in range(6):
	add(SFX, tok(600 + 45 * i, .07), F('gunler', 8 + 9 * i), -25, (i - 2.5) / 6)
add(SFX, karton(.4), F('gunler', 132), -21)
add(SFX, tok(210, .15), F('gunler', 143), -18)
for k in range(0, 121, 30):  # saat giderek ağırlaşır
	add(SFX, tik(2100 - k * 6), F('tuhaf', k), -20)
add(SFX, hava(.9, 200, 1800), F('tuhaf', 127), -23)
add(SFX, pof(), F('tuhaf', 184), -19)
for k, nt in zip((62, 71, 80, 89, 98), ('G5', 'A5', 'B5', 'D6', 'G6')):  # her farklı gün bir çan
	add(SFX, can(440 * 2 ** ((p(nt) - 69) / 12)), F('agac', k), -20)
for i in range(5):  # boş kancalar: çansız, kuru tık
	add(SFX, tik(1500), F('agac', 133 + 6 * i), -26)
add(SFX, can(1175), F('yeni', 34), -19)
add(SFX, hava(.5), F('yeni', 90), -23)
for i in range(17):
	add(SFX, can(1000 * 2 ** (rng.choice([0, 2, 4, 7, 9, 12]) / 12), .5), F('yeni', 98 + 1.8 * i), -31, rng.uniform(-.5, .5))
for i in range(9):
	add(SFX, fisek(), F('yorum', 6 + 34 * i), -25, rng.uniform(-.3, .3))
add(SFX, karton(.6), F('yorum', 146), -25)
add(SFX, yay(), F('yorum', 200), -19)
add(SFX, can(1568, 1.8), F('yorum', 266), -21)


# ---------------------------------------------------------------- müzik (132 vuruş/dk, sol majör; ezgi özgün)
BPM = 132
B = 60 / BPM
AK = [['G2', 'B3', 'D4', 'G4'], ['E2', 'B3', 'E4', 'G4'], ['C3', 'C4', 'E4', 'G4'], ['D3', 'A3', 'D4', 'F#4']]
EZGI = [(0, 1, 'D5'), (1, .5, 'G5'), (1.5, .5, 'A5'), (2, 1, 'B5'), (3, 1, 'D6'), (4, 1.5, 'B5'), (5.5, .5, 'A5'), (6, 2, 'G5'),
        (8, 1, 'E5'), (9, .5, 'G5'), (9.5, .5, 'C6'), (10, 1, 'B5'), (11, 1, 'G5'), (12, 1.5, 'A5'), (13.5, .5, 'B5'), (14, 2, 'F#5')]


def calgi(s):
	for ch, prog, vol, pan, rev in [(0, 8, 104, 74, 70), (1, 45, 96, 50, 40), (2, 9, 58, 84, 70), (3, 48, 46, 64, 80), (4, 32, 80, 64, 20), (5, 70, 84, 56, 40), (6, 10, 96, 66, 70)]:
		s.program(ch, prog, vol, pan, rev)


def cal(bar0, bars, *, ezgi=True, pizz=True, cingirak=True, yayli=False, bas=True, parla=False):
	def yaz(s, base):
		for b in range(bars):
			ch = AK[(bar0 + b) % 4]
			for k in range(4):
				if bas and k % 2 == 0:
					s.note(4, 0, 1, p(ch[0]) + (7 if k == 2 else 0), 70, at=base + (b * 4 + k) * B)
				if pizz and k % 2 == 1:
					for nt in ch[1:]:
						s.note(1, 0, .4, p(nt), 56, at=base + (b * 4 + k) * B)
				if cingirak:
					for h in (0, .5):
						s.note(9, 0, .2, 83, 62 if h == 0 else 38, at=base + (b * 4 + k + h) * B, human=.004)
			if yayli:
				for nt in ch[1:]:
					s.note(3, 0, 4, p(nt), 46, at=base + b * 4 * B)
		if ezgi:
			for bt, d, nt in EZGI:
				o = bt - (bar0 % 4) * 4
				for tur in range(0, bars, 4):
					if 0 <= o + tur * 4 < bars * 4:
						s.note(0, 0, d, p(nt), 78, at=base + (o + tur * 4) * B)
						if parla:
							s.note(2, 0, d, p(nt) + 12, 50, at=base + (o + tur * 4) * B)
	return yaz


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


def fagot(s, base):
	for i, (dt, nt, d) in enumerate([(0, 'G3', .5), (.5, 'F#3', .5), (1, 'E3', .5), (1.5, 'D3', 1.6)]):
		s.note(5, 0, d, p(nt), 70, at=base + .1 + dt * B * 1.5)


def kutu_ezgi(s, base):
	for bt, d, nt in EZGI[:8]:
		s.note(6, 0, d, p(nt), 74, at=base + bt * B * .92)


def uzun_nota(s, base):
	for nt in ('D4', 'A4'):
		s.note(3, 0, 18, p(nt), 50, at=base)


def yil_agaci(s, base):
	for b in range(2):
		for k, nt in enumerate(AK[(0, 2)[b]][1:] + ['B4' if b == 0 else 'E5']):
			s.note(6, 0, 1, p(nt) + 12, 62, at=base + (b * 4 + k) * B)
		for nt in AK[(0, 2)[b]][1:]:
			s.note(3, 0, 4, p(nt), 42, at=base + b * 4 * B)


M = -34.0  # müziğin temel düzeyi (RMS dBFS); seslendirme yaklaşık -18
bolum('m1', 0, F('test', 0) - .02, M + 1, cal(0, 3), fo=.12)
bolum('m2', F('test', 20), F('test', 86), M, kutu_ezgi, fi=.1, fo=.2)
bolum('m3', F('yas', 0), F('yas', 44), M + 1, fagot, fo=.15)
bolum('m4', F('gunler', 4), F('gunler', 132), M - 1, cal(0, 3, ezgi=False, cingirak=False), fo=.2)
bolum('m5', F('tuhaf', 12), F('tuhaf', 184), M - 3, uzun_nota, fi=.8, fo=.1)
bolum('m6', F('agac', 6), F('agac', 131), M, yil_agaci, fi=.2, fo=.5)
bolum('m7', F('yeni', 0), F('yeni', 92), M, cal(2, 2, cingirak=False, yayli=True), fi=.1, fo=.1)
bolum('m8', F('yeni', 92), LEN, M + 1.5, cal(0, 7, yayli=True, parla=True), fi=.02, fo=.5)

# ---------------------------------------------------------------- karışım
with AudioFile(os.path.join(ROOT, 'public/yillar-hizlaniyor/voiceover.mp3')).resampled_to(SR) as f:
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
