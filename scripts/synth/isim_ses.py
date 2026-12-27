"""Yanlış isim: müzik + efekt + seslendirme karışımı. Kredi yok, telif yok.

Fikir: her ismin bir notası var (Ece re, Arda fa diyez, Boncuk la, Can re). Birlikte aile akorunu kurarlar.
Duman'ın notası (si bemol) akorun dışında kalır; "Peki ya kedi?"de müzik susar, yalnız o nota duyulur.

Kullanım: python3 -I scripts/synth/isim_ses.py <çıktı klasörü>   →  karisim.wav (sesle), alt.wav (yalnız müzik+efekt)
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
src = open(os.path.join(ROOT, 'src/YanlisIsim/timing.ts')).read()
T = {k: float(v) for k, v in re.findall(r'"(\w+)": ([\d.]+)', src.split('export const T')[1].split('}')[0])}
VO_END = float(re.search(r'VO_END = ([\d.]+)', src).group(1))
LEN = round((VO_END + 0.98) * 30) / 30
N = int(LEN * SR)
rng = np.random.default_rng(12)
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


def iz(nt, d=.9):
	"""Yanan el izi: yumuşak şap + cam gibi nota. Bütün izler aynı dört notadan seçilir."""
	t = t_(d)
	y = sum(g * np.sin(2 * np.pi * hz(nt) * r * t + .8 * np.sin(2 * np.pi * 5.5 * t)) * np.exp(-t * k) for r, g, k in [(1, 1, 5), (2, .35, 8), (3.01, .15, 12)])
	return filt(y + .5 * noise(t) * np.exp(-t * 60), 200, 6000, .4)


def hav(f0=430, d=.17):
	"""Köpek havlaması: hızla düşen gırtlak sesi + soluk"""
	t = t_(d)
	f = f0 * (1 + .5 * np.sin(np.pi * np.minimum(1, t / d * 1.6))) * (1 - .35 * t / d)
	ph = 2 * np.pi * np.cumsum(f) / SR
	y = sum(np.sin(k * ph) / k ** .8 for k in range(1, 9)) + .5 * noise(t)
	return filt(y * np.sin(np.pi * np.minimum(1, t / d)) ** .5 * np.exp(-t * 9), 350, 2600, .25)


def miyav(f0=520, d=.55):
	t = t_(d)
	f = f0 * (1 + .45 * np.sin(np.pi * t / d) ** 1.3 - .15 * t / d) * (1 + .012 * np.sin(2 * np.pi * 7 * t))
	ph = 2 * np.pi * np.cumsum(f) / SR
	y = sum(np.sin(k * ph) / k ** 1.1 for k in range(1, 8))
	return filt(y * np.sin(np.pi * t / d) ** .7, 500, 3000, .3)


def sis():
	"""Örgü şişi tıkırtısı"""
	return filt(np.sin(2 * np.pi * 1250 * t_(.06)) * np.exp(-t_(.06) * 90), 500, 5000, .15)


def ip_ger(d=.35):
	t = t_(d)
	return filt(noise(t) * (.5 + .5 * np.sin(2 * np.pi * (38 + 40 * t / d) * t)) * np.sin(np.pi * t / d), 250, 1500)


# ---------------------------------------------------------------- efektler (kare numaraları Shots.tsx ile aynı)
AD = {'ECE': 'D5', 'ARDA': 'F#5', 'BONCUK': 'A5', 'CAN': 'D6'}
DUMAN = 'A#4'


def isim(ad, at, duz=-18, pan=0.0):
	add(SFX, hava(.22, 500, 3500), at, duz - 8, pan)
	add(SFX, can(hz(AD[ad]), 1.1), at + .2, duz, pan)
	add(SFX, tok(190, .12), at + .2, duz - 3, pan)


# 1 · isimler
isim('ECE', F('hook', 1), pan=.35)
isim('ARDA', F('hook', 25), pan=-.35)
isim('BONCUK', F('hook', 49), -16, -.2)
add(SFX, hav(), F('hook', 64), -20, -.3)
isim('CAN', F('hook', 94), -15, .2)
# 2 · ikisi aynı anda eğilir
add(SFX, kayma(330, 440, .28), F('soru', 31), -25)
add(SFX, kayma(440, 330, .3), F('soru', 55), -25)
# 3 · yama düşer, kap kalkar, taneler dökülür
add(SFX, kayma(520, 200, .35), F('kirgin', 4), -25)
for i in range(14):
	add(SFX, tok(520 + 60 * (i % 4), .06), F('kirgin', 30 + i * 2.6), -26, rng.uniform(-.4, .4))
# 4 · pati
add(SFX, pof(), F('gelir', 19), -17, .1)
add(SFX, can(hz('A5'), 1), F('gelir', 20), -21, .1)
add(SFX, kayma(330, 170, .5), F('gelir', 31), -26, .2)
# 5 · topuz → dalış
add(SFX, kayma(260, 620, .55), F('topuz', 4), -22)
add(SFX, ip_ger(.5), F('topuz', 6), -24)
add(SFX, hava(.9, 200, 3200), F('topuz', 22), -17)
for i in range(8):
	add(SFX, tok(240 + 30 * i, .1), F('topuz', 41 + 3 * i), -23, (-1) ** i * .4)
add(SFX, hava(.6, 400, 4000), F('topuz', 52), -20)
# 6 · dünya açılır: dört nota sırayla
for i, nt in enumerate(AD.values()):
	add(SFX, can(hz(nt), 1.6), F('yumak', 4 + 5 * i), -22, (i - 1.5) / 3)
# 7 · çekiş
for i in range(2):
	add(SFX, ip_ger(.45), F('dolan', 5 + 26 * i), -21, .1)
add(SFX, hava(.3), F('dolan', 44), -21, .2)
add(SFX, pof(), F('dolan', 52), -15, -.2)
add(SFX, can(hz('D5'), 1.1), F('dolan', 52), -17, -.2)
add(SFX, hava(.3), F('dolan', 81), -21, .2)
add(SFX, pof(), F('dolan', 90), -15, -.2)
add(SFX, can(hz('F#5'), 1.1), F('dolan', 90), -17, -.2)
add(SFX, ip_ger(.6), F('dolan', 101), -24, -.2)
# 8 · yumaklar yanar, isimler evin içinde döner
for i in range(16):
	add(SFX, tok(520 + 45 * (i % 6), .06), F('arastirma', 3 + 2.1 * i), -26, rng.uniform(-.6, .6))
add(SFX, can(hz('A5'), 1.2), F('arastirma', 37), -20)
EVB = F('arastirma', 77)
add(SFX, pof(), EVB, -17)
for i in range(4):
	add(SFX, hava(.35), EVB + (i * 21) / 30, -26, (-1) ** i * .3)
	add(SFX, can(hz(('D5', 'D6', 'F#5', 'D5')[i]), .8), EVB + (i * 21 + 12) / 30, -23, (-1) ** i * .3)
# 9 · Boncuk çıkar
add(SFX, ip_ger(.35), F('kopek', 0), -21)
add(SFX, pof(), F('kopek', 11), -13)
add(SFX, can(hz('A5'), 1.4), F('kopek', 13), -16)
add(SFX, hav(), F('kopek', 20), -18)
add(SFX, hav(470), F('kopek', 26), -19)
# 10–11 · kedi: müzik yok, yalnız Duman'ın notası
KB = T['kedi'] - .35
add(SFX, hava(.8, 150, 1200), KB, -24)
add(SFX, can(hz(DUMAN), 2), F('kedi', 26), -19, .3)
add(SFX, miyav(430, .42), F('duman', 52), -26, .4)
# 12 · aynı çağrı, iki hayvan; koşu ve fren
add(SFX, pof(), F('neden', 5), -20)
for i in range(3):
	add(SFX, tok(300, .1), F('neden', 32 + 8 * i), -25, -.3)
add(SFX, can(hz('A5'), 1), F('neden', 31), -21, -.2)
add(SFX, can(hz(DUMAN), 1), F('neden', 37), -24, .2)
add(SFX, hav(), F('neden', 48), -20, .2)
for i in range(7):
	add(SFX, tok(150 + 25 * (i % 2), .09), F('neden', 66 + 5.2 * i), -19, -.5 + .14 * i)
add(SFX, hava(.38, 500, 2600), F('neden', 98), -20, .3)
add(SFX, hav(450), F('neden', 112), -20, .3)
# 13 · yalnız kulak döner, sonra sırtını döner
add(SFX, can(hz(DUMAN), 1), F('duyuyor', 5), -24, -.3)
add(SFX, tik(1500), F('duyuyor', 27), -17, .2)
add(SFX, kayma(300, 180, .35), F('duyuyor', 44), -22, .1)
add(SFX, tok(130, .2), F('duyuyor', 53), -19, .1)
# 14 · yama örülür
for i in range(11):
	add(SFX, sis(), F('yorum', 2 + 3.5 * i), -24, (-1) ** i * .35)
add(SFX, can(hz('D6'), 1.2), F('yorum', 40), -19)
# 15 · köfte hırsızı
add(SFX, tok(700, .12), F('son', 7), -16, -.4)
for i in range(6):
	add(SFX, tok(170 + 25 * (i % 2), .07), F('son', 9 + 3.6 * i), -20, -.4 + .16 * i)
add(SFX, hava(.4, 500, 3000), F('son', 14), -21, .3)

# ---------------------------------------------------------------- müzik (re majör, sıcak ev; ezgi özgün)
BPM = 112
B = 60 / BPM
EV = [['D2', 'F#3', 'A3'], ['B1', 'F#3', 'B3'], ['G2', 'G3', 'B3'], ['A1', 'E3', 'C#4']]
RUYA = [['D3', 'A3', 'F#4', 'A4'], ['G2', 'B3', 'D4', 'F#4'], ['B2', 'A3', 'D4', 'F#4'], ['A2', 'G3', 'C#4', 'E4']]
# ezgi isimlerin notalarından doğar: re, fa diyez, la, re
EZGI = [(0, .5, 'D5'), (.5, .5, 'F#5'), (1, 1, 'A5'), (2.5, .5, 'B5'), (3, 1, 'A5'), (4, .5, 'F#5'), (4.5, .5, 'D5'), (5, 1.5, 'E5'), (7, .5, 'F#5'),
        (8, .5, 'G5'), (8.5, .5, 'B5'), (9, 1, 'D6'), (10.5, .5, 'B5'), (11, 1, 'G5'), (12, .5, 'E5'), (12.5, .5, 'G5'), (13, 1, 'C#5'), (14.5, .5, 'E5'), (15, .8, 'C#5')]
CALGI = [(0, 45, 100, 72, 50), (1, 24, 84, 50, 40), (3, 48, 56, 64, 80), (4, 32, 88, 64, 20), (5, 71, 84, 56, 40), (6, 10, 78, 80, 80)]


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


def ev(bars, cal=5, bas=0):
	"""Sıcak ev: kontrbas + naylon gitar, ezgi klarnet (5) ya da pizzicato (0)"""
	def yaz(s, base):
		for b in range(bars):
			ch = EV[(b + bas) % 4]
			for k in (0, 2):
				s.note(4, 0, .8, p(ch[0]) + 12 + (7 if k else 0), 74, at=base + (b * 4 + k) * B)
			for k in range(4):
				for nt in ch[1:]:
					s.note(1, 0, .35, p(nt), 54 if k % 2 else 40, at=base + (b * 4 + k + .5) * B)
		for tur in range(-1, bars // 4 + 1):
			for bt, d, nt in EZGI:
				v = bt + tur * 16 - bas * 4
				if 0 <= v < bars * 4:
					s.note(cal, 0, d, p(nt), 76, at=base + v * B)
	return yaz


def ruya(bars, bas=0):
	"""Örgü dünyası: yaylı yastık + müzik kutusu arpej"""
	def yaz(s, base):
		for b in range(bars):
			ch = RUYA[(b + bas) % 4]
			for nt in ch[:3]:
				s.note(3, 0, 4.2, p(nt), 50, at=base + b * 4 * B)
			for k in range(8):
				s.note(6, 0, 1, p(ch[1 + k % 3]) + 12, 62 if k % 4 == 0 else 48, at=base + (b * 4 + k / 2) * B)
	return yaz


def yalniz(s, base):
	for dt, nt, d in [(0, 'D4', 1), (1, 'F4', 1), (2, 'A#3', 2.4)]:
		s.note(5, 0, d, p(nt), 62, at=base + dt * B)


M = -34.0  # müziğin temel düzeyi (RMS dBFS); seslendirme yaklaşık -18
bolum('m1', 0, F('soru', 0), M, ev(3, 0), fi=.01, fo=.1)
bolum('m2', F('soru', 0), F('kirgin', 0), M, ev(2, 5, 2), fi=.02, fo=.1)
bolum('m3', F('kirgin', 0), F('gelir', 0), M - 1, yalniz, fi=.02, fo=.15)
bolum('m4', F('gelir', 0), F('topuz', 24), M, ev(3, 5), fi=.02, fo=.25)
bolum('m5', F('topuz', 40), F('dolan', 0), M + 1, ruya(3), fi=.5, fo=.1)
bolum('m6', F('dolan', 0), F('arastirma', 0), M, ev(3, 0, 1), fi=.02, fo=.1)
bolum('m7', F('arastirma', 0), F('kopek', 0), M, ruya(4, 1), fi=.1, fo=.15)
bolum('m8', F('kopek', 0), KB, M + 1, ev(2, 5), fi=.02, fo=.08)
bolum('m9', F('duman', 0), F('neden', 0), M, yalniz, fi=.1, fo=.3)
bolum('m10', F('neden', 0), F('duyuyor', 0), M, ev(3, 0), fi=.02, fo=.06)
bolum('m11', F('yorum', 0), F('son', 0), M, ruya(3), fi=.1, fo=.1)
bolum('m12', F('son', 0), LEN, M + 1, ev(2, 0, 2), fi=.01, fo=.1)

# ---------------------------------------------------------------- karışım
with AudioFile(os.path.join(ROOT, 'public/yanlis-isim/voiceover.mp3')).resampled_to(SR) as f:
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
