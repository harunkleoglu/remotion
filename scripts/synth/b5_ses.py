"""Ev Genci Kerem · Bölüm 5: bütün bölümün sesi tek karışımda (stereo wav).

Replikler B5Sahne*.tsx listelerinden okunur; her replik kayıttaki gerçek sessizlikte kesilir.
Öncelik sırası: konuşma > efekt > müzik > ortam. Ortam ve müzik konuşma sırasında kendiliğinden alçalır.
Müzik kodla çalar (tema_evgenci: FluidSynth), kredi yok.
Kullanım: python3 -I scripts/synth/b5_ses.py <çıktı klasörü>
Videoya ekleme: -af "volume=12.3dB,alimiter=limit=0.71:level=false:attack=2"
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np  # noqa: E402
from pedalboard import Compressor, HighpassFilter, LowpassFilter, Pedalboard, Reverb  # noqa: E402
from pedalboard.io import AudioFile  # noqa: E402

import tema_evgenci as tm  # noqa: E402

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
tm.OUT = OUT
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SR = 44100
rng = np.random.default_rng(51)
FRAMES = [561, 642, 1038, 1158, 825, 513]
OFF = [sum(FRAMES[:i]) / 30 for i in range(7)]
TOTAL = OFF[6]
NS = int(round(TOTAL * SR))
db = lambda g: 10 ** (g / 20)  # noqa: E731
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)  # noqa: E731


def load(path: str) -> np.ndarray:
	with AudioFile(os.path.join(ROOT, path)).resampled_to(SR) as f:
		x = f.read(int(f.frames))
	return np.vstack([x, x]) if x.shape[0] == 1 else x[:2]


def active(x: np.ndarray) -> float:
	"""Yalnız sesin olduğu anların gürlüğü."""
	n = SR // 50
	m = x.mean(0)
	e = (m[: len(m) // n * n].reshape(-1, n) ** 2).mean(1)
	return 10 * np.log10(e[e > e.max() / 300].mean() + 1e-12)


def fade(x: np.ndarray, fi: float, fo: float) -> np.ndarray:
	x = x.copy()
	a, b = min(x.shape[1], int(fi * SR)), min(x.shape[1], int(fo * SR))
	if a:
		x[:, :a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
	if b:
		x[:, -b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
	return x


def bus() -> np.ndarray:
	return np.zeros((2, NS), np.float32)


def put(b: np.ndarray, x: np.ndarray, at: float, pan: float = 0.0):
	i = int(round(at * SR))
	j = min(NS, i + x.shape[1])
	if j > i >= 0:
		b[0, i:j] += x[0, : j - i] * min(1, 1 - pan)
		b[1, i:j] += x[1, : j - i] * min(1, 1 + pan)


VOICE, AMB, SFX, MUS = bus(), bus(), bus(), bus()

# ---------- konuşma ----------
RAW = {w: load(f'docs/evgenci/ses/b5-ham/{w}.mp3') for w in ('kerem', 'baba', 'anne')}
RAW['ajan3'] = load('public/ev-genci-5/ajan3.mp3')  # robot_sesi.py asistan efekti uygulanmış


def quiet(w: str, t: float) -> bool:
	x = RAW[w].mean(0)[int(t * SR): int((t + 0.02) * SR)]
	return len(x) == 0 or rms(x) < -64


def edges(w: str, a: float, b: float, stop: float) -> tuple[float, float]:
	s, e = a + 0.04, b - 0.12
	while s > max(0, a - 0.14) and not quiet(w, s - 0.02):
		s -= 0.02
	while e < min(stop, b + 0.4) and not quiet(w, e):
		e += 0.02
	return max(0, s - 0.02), e + 0.02


LINES = []
for n in (1, 2, 3, 4, 5):
	src = open(os.path.join(ROOT, f'src/EvGenci/B5Sahne{n}.tsx'), encoding='utf-8').read()
	for m in re.finditer(r"\b(K|A3)\(([\d.]+), ([\d.]+), ([\d.]+), '([^']*)'", src):
		LINES.append((OFF[n - 1], 'kerem' if m[1] == 'K' else 'ajan3', float(m[2]), float(m[3]), float(m[4]), m[5]))
	for m in re.finditer(r"who: '(\w+)', ep: 5, from: ([\d.]+), to: ([\d.]+), at: ([\d.]+), text: '([^']*)'", src):
		LINES.append((OFF[n - 1], m[1], float(m[2]), float(m[3]), float(m[4]), m[5]))
assert len(LINES) == 23, len(LINES)
vb = Pedalboard([HighpassFilter(85), Compressor(threshold_db=-20, ratio=2, attack_ms=8, release_ms=140)])
uzak = Pedalboard([HighpassFilter(220), LowpassFilter(2600), Reverb(room_size=0.35, wet_level=0.16, dry_level=0.8, width=0.6)])
for o, w, a, b, at, text in sorted(LINES, key=lambda x: x[0] + x[4]):
	nxt = min([x[2] for x in LINES if x[1] == w and x[2] > b - 0.01] + [99])
	s, e = edges(w, a, b, nxt + 0.03)
	x = vb(RAW[w][:, int(s * SR): int(e * SR)], SR)
	if w == 'anne':  # içeriden seslenir
		x = uzak(np.pad(x, ((0, 0), (0, int(0.4 * SR)))), SR)
	target = {'anne': -22.5, 'ajan3': -20}.get(w, -21 if 'bilmiyorum' in text or 'Buyur' in text else -20)
	x = fade(x * db(target - active(x)), 0.012, 0.03)
	t0 = round(at * 30) / 30 + s - max(0, round(a * 30) - 1) / 30
	put(VOICE, x, o + t0, 0.12 if w == 'anne' else 0)
	print(f'{o + t0:7.2f}-{o + t0 + e - s:7.2f}  {a:.2f}→{s:.2f}  {b:.2f}→{e:.2f}  {w}: {text}')

S1, S2, S3, S4, S5, S6 = OFF[:6]

# ---------- ortam: gece odası, çok alçak ----------
nz = rng.standard_normal((2, NS)).astype(np.float32)
nz = Pedalboard([HighpassFilter(150), LowpassFilter(900), LowpassFilter(1400)])(nz, SR)
AMB += fade(nz * db(-60 - rms(nz)), 0.5, 2.8)


# ---------- efektler ----------
def fx(path: str, at: float, peak: float, a=0.0, b=None, fi=0.004, fo=0.08, pan=0.0, hi=None):
	s = load('public/' + path)[:, int(a * SR): None if b is None else int(b * SR)]
	if hi:
		s = Pedalboard([LowpassFilter(hi)])(s, SR)
	put(SFX, fade(s * db(peak) / np.abs(s).max(), fi, fo), at, pan)


def tone(at: float, notes, d: float, peak: float, step=0.0, shape='sin', dec=5.0, hi=5000):
	"""Kısa ekran sesleri: notaları sırayla (step) çalar."""
	n = int((d + step * len(notes)) * SR)
	y = np.zeros(n)
	for i, fq in enumerate(notes):
		k = int(i * step * SR)
		t = np.arange(n - k) / SR
		w = np.sin(2 * np.pi * fq * t)
		if shape == 'kare':
			w = np.tanh(3 * w)
		elif shape == 'can':
			w = w + 0.35 * np.sin(2 * np.pi * 2.01 * fq * t) * np.exp(-t * 9) + 0.15 * np.sin(2 * np.pi * 3.98 * fq * t) * np.exp(-t * 14)
		y[k:] += w * np.exp(-t * dec) * np.minimum(1, t / 0.004)
	x = Pedalboard([LowpassFilter(hi), Reverb(room_size=0.15, wet_level=0.07, dry_level=0.9)])(np.vstack([y, y]).astype(np.float32), SR)
	put(SFX, fade(x * db(peak) / np.abs(x).max(), 0.002, 0.05), at)


def noise(at: float, d: float, lo: float, hi: float, peak: float, a=0.3, pan=0.0):
	"""Süzülmüş hışırtı: a, tepe noktasının yeri (0…1)."""
	n = int(d * SR)
	x = Pedalboard([HighpassFilter(lo), LowpassFilter(hi)])(rng.standard_normal((2, n)).astype(np.float32), SR)
	k = max(1, int(a * n))
	e = np.concatenate([np.linspace(0, 1, k) ** 2, np.linspace(1, 0, n - k) ** 2]).astype(np.float32)
	x = x * e
	put(SFX, x / np.abs(x).max() * db(peak), at, pan)


def tik(at: float, peak=-26):
	noise(at, 0.012, 1500, 6000, peak, 0.1)
	noise(at + 0.075, 0.01, 1800, 6500, peak - 5, 0.1)


def yanlis(at: float, peak=-24):
	tone(at, [196, 156], 0.24, peak, 0.13, 'kare', 7, 1500)


def dogru(at: float, peak=-24):
	tone(at, [659, 988], 0.5, peak, 0.1, 'can', 6)


def balon(at: float, peak=-26):
	tone(at, [587, 880, 1175], 0.3, peak, 0.05, 'sin', 12)


def cizirti(at: float, d: float, peak=-26):
	"""sızma: kesik kesik dijital parazit"""
	t = at
	while t < at + d:
		u = rng.uniform(0.02, 0.07)
		if rng.random() < 0.6:
			tone(t, [rng.choice([220, 440, 660, 1320, 90])], u, peak - rng.uniform(0, 8), 0, 'kare', 2, 3500)
		else:
			noise(t, u, 800, 4200, peak - rng.uniform(0, 6), 0.5)
		t += u + rng.uniform(0, 0.05)



# S1
fx('ev-genci-1/sfx/kapi-acilis.mp3', S1 + 0.02, -22, 0, 1.2, 0.01, 0.3)
noise(S1 + 0.5, 0.16, 60, 420, -15, 0.05)  # kapı çarpar
NEFES = [(0.75 + i * 0.75) for i in range(4)]
for i, p in enumerate(NEFES):
	noise(S1 + p, 0.32, 500, 2600, -36, 0.4)
	noise(S1 + p + 0.36, 0.34, 350, 1700, -34, 0.3)
noise(S1 + 2.8, 0.45, 200, 1500, -33, 0.6)
fx('ev-genci-4/sfx/ping.mp3', S1 + 4.12, -27, 0, 0.9, 0.002, 0.4, hi=5000)
tik(S1 + 7.98); tik(S1 + 9.15)
balon(S1 + 9.45, -29)
tik(S1 + 14.7, -23)
# S2
for p in (0.96, 5.33, 5.9, 6.38, 7.48, 7.88, 8.33):
	tik(S2 + p)
yanlis(S2 + 6.45); yanlis(S2 + 8.4, -23)
noise(S2 + 15.35, 0.3, 200, 1800, -32, 0.4); noise(S2 + 15.65, 0.7, 250, 2200, -30, 0.5)
fx('ev-genci-1/sfx/klavye.mp3', S2 + 18.95, -28, 0, 0.95, 0.01, 0.1)
tik(S2 + 20.02); yanlis(S2 + 20.2)
# S3
tik(S3 + 1.13); dogru(S3 + 1.45)
tone(S3 + 11.75, [330, 262], 0.2, -27, 0.12, 'sin', 8)
tone(S3 + 14.65, [330, 262, 196], 0.22, -26, 0.12, 'sin', 8)
C = S3 + 16.2
tone(C + 0.1, [784], 0.3, -28, 0, 'can', 8)
fx('ev-genci-4/sfx/gicirti.mp3', C + 1.55, -28, 0, 1.0, 0.03, 0.4, hi=4000)
noise(C + 1.6, 0.4, 250, 2500, -28, 0.5, 0.3)
for i in range(6):
	fx('ev-genci-4/sfx/adim.mp3', C + 1.95 + i * 0.13, -31 - i * 2.2, 0, 0.3, 0.002, 0.1, pan=0.4)
for i in range(6):
	fx('ev-genci-4/sfx/adim.mp3', C + 3.4 + i * 0.13, -42 + i * 2.2, 0, 0.3, 0.002, 0.1, pan=0.4)
noise(C + 4.2, 0.45, 200, 1700, -27, 0.5)
for i in range(9):
	tone(C + 2.15 + i * 0.24, [1400 if i % 2 else 1100], 0.03, -34, 0, 'sin', 60)
M = S3 + 22.4
for i in range(5):
	tone(M + (i + 1) / 2.4, [1500 if i < 4 else 1100], 0.05, -29, 0, 'sin', 40)
for p in (0.0, 0.95, 1.9):
	noise(M + p, 0.3, 250, 1900, -33, 0.5)
yanlis(M + 2.15, -23)
# S4
yanlis(S4 + 0.03, -22)
noise(S4 + 2.75, 0.4, 200, 1300, -33, 0.5)
cizirti(S4 + 3.55, 0.75, -27); cizirti(S4 + 4.7, 0.6, -28); cizirti(S4 + 5.6, 0.3, -26)
tone(S4 + 5.72, [90], 0.5, -24, 0, 'sin', 6, 400)
for p in (6.25, 10.8, 15.65, 34.65):
	balon(S4 + p)
fx('ev-genci-4/sfx/gicirti.mp3', S4 + 30.75, -27, 0.2, 1.25, 0.05, 0.4, hi=4000)
noise(S4 + 32.4, 0.75, 150, 1100, -27, 0.5)
# S5
tik(S5 + 0.7, -23); dogru(S5 + 0.95)
tone(S5 + 2.1, [523, 659, 784, 1047], 0.8, -25, 0.09, 'can', 4)
balon(S5 + 9.75); tone(S5 + 11.4, [880, 1175], 0.15, -28, 0.07, 'sin', 14)
tik(S5 + 18.55, -30)
for p in (20.0, 20.45, 20.9, 21.35):
	tone(S5 + p, [740], 0.05, -37, 0, 'sin', 40)
noise(S5 + 23.9, 1.6, 180, 900, -36, 0.6)
noise(S5 + 25.55, 0.07, 80, 900, -20, 0.05)  # kapak oturur
# S6
fx('ev-genci-3/sfx/s5-titresim.mp3', S6 + 1.7, -25, 0, 1.2, 0.01, 0.2, hi=1200)
fx('ev-genci-1/sfx/yorgan.mp3', S6 + 5.85, -27, 0, 1.2, 0.02, 0.4, hi=4500)
fx('ev-genci-3/sfx/s5-titresim.mp3', S6 + 7.98, -24, 0, 1.0, 0.01, 0.2, hi=1200)
tone(S6 + 9.35, [330, 262], 0.2, -29, 0.12, 'sin', 8)


# ---------- müzik ----------
def song(bpm: float, room: float, t0: float, t1: float, level: float, build, fi=0.05, fo=0.6, curve=None):
	"""build(s, nota) yerel saniyelerle yazar; parça [t0, t1] aralığına oturur."""
	s = tm.Song(bpm)
	build(s, lambda ch, t, d, nt, v: s.note(ch, 0, d * bpm / 60, tm.p(nt) if isinstance(nt, str) else nt, v, at=t))
	x = tm.master(tm.render(s, f'b5-m{int(t0 * 10)}'), room)
	x = tm.fit(x, t1 - t0, fi, fo)
	x = x * db(level - active(x))
	if curve:
		x = x * tm.gain_curve(x.shape[1], curve)
	put(MUS, x, t0)


NOR = -36  # konuşma -20 iken müziğin gürlüğü


def balkon(bars: int, melody: bool, start=0.0):
	"""Kerem'in teması, sakin: naylon gitar arpej, arada pizzikato bas ve klarnet."""
	def b(s, n):
		s.program(0, 24, 95, 56, 45); s.program(1, 45, 80, 72, 45); s.program(2, 71, 62, 76, 55)
		q = 60 / 92
		for i in range(bars):
			c = tm.CHORDS[i % 6]
			for k in range(8):
				n(0, start + (i * 4 + k * .5) * q, .5 * q, c[tm.ARP[k]], 46 if k % 2 else 58)
			n(1, start + i * 4 * q, .4, tm.p(c[0]), 60); n(1, start + (i * 4 + 2.5) * q, .4, tm.p(c[1]), 48)
		if melody:
			for beat, d, nt in tm.MELODY:
				if beat < bars * 4:
					n(2, start + beat * q, d * q * .9, tm.p(nt) - 12, 50)
	return b


def imza(s, n):
	s.program(0, 8, 90, 76, 60); s.program(1, 0, 80, 52, 55); s.program(2, 24, 85, 60, 45)
	for dt, nt, d in [(0, 'E5', .2), (.2, 'G5', .2), (.4, 'A5', .25), (.65, 'C6', 1.3)]:
		n(0, dt + .05, d, nt, 66); n(1, dt + .05, d, tm.p(nt) - 12, 52)
	for k, nt in enumerate(['C3', 'G3', 'C4', 'E4', 'G4']):
		n(2, .7 + k * .03, 1.4, nt, 54)




def sinsi(s, n):
	s.program(0, 45, 95, 58, 40); s.program(1, 70, 70, 70, 45)
	q = 60 / 84
	for i in range(3):
		for k, nt in enumerate((['A2', 'E3', 'C3', 'E3'], ['A2', 'E3', 'C3', 'E3'], ['F2', 'C3', 'E2', 'B2'])[i]):
			n(0, (i * 4 + k) * q, .35, nt, 58 if k % 2 == 0 else 46)
	for b, d, nt in [(4, .5, 'A3'), (4.5, .5, 'B3'), (5, 1, 'C4'), (6.5, .5, 'B3'), (7, 1, 'A3'), (8, .5, 'C4'), (8.5, .5, 'B3'), (9, 1.6, 'G#3')]:
		n(1, b * q, d * q * .8, nt, 50)




def kabar(notes, d):
	def b(s, n):
		s.program(0, 44, 80, 64, 70); s.program(1, 89, 60, 64, 70)
		for nt in notes:
			n(0, 0, d, nt, 48); n(1, 0, d, nt, 44)
	return b




def ofis(bars):
	def b(s, n):
		s.program(0, 4, 85, 58, 60); s.program(1, 11, 70, 76, 65); s.program(2, 89, 46, 64, 70)
		q = 60 / 76
		C = [(['A2', 'E3', 'C4', 'B3']), (['F2', 'C3', 'A3', 'B3'])]
		for i in range(bars):
			c = C[i % 2]
			for k in (0, 1, 2, 3):
				n(0, (i * 4 + k) * q, q * .9, c[k], 50 if k else 58)
			n(1, (i * 4 + 2.5) * q, 1.2, ['E5', 'D#5'][i % 2], 42)
			for nt in c[:3]:
				n(2, i * 4 * q, 4 * q, nt, 34)
	return b




def nabiz(d, gap):
	def b(s, n):
		s.program(0, 32, 90, 64, 30); s.program(1, 44, 60, 64, 70)
		t = 0.0
		while t < d - .5:
			n(0, t, .25, 'A1', 60); n(0, t + .22, .25, 'A1', 46)
			t += gap
		for nt in ('A3', 'A#3'):
			n(1, .4, d - .6, nt, 36)
	return b




def kacis(s, n):
	s.program(0, 45, 95, 58, 35); s.program(1, 70, 74, 70, 40)
	t, i = 0.0, 0
	while t < 5.0:  # adım adım hızlanır
		n(0, t, .2, ['A2', 'E3', 'C3', 'E3', 'G#2', 'E3', 'B2', 'E3'][i % 8], 54 + min(16, i))
		t += max(.17, .42 - .016 * i); i += 1
	for t, nt in [(1.9, 'A3'), (2.2, 'C4'), (2.5, 'B3'), (3.0, 'A3'), (3.3, 'E4')]:
		n(1, t, .25, nt, 48)




def yalniz(s, n):
	s.program(0, 4, 80, 64, 75)
	for t, nt in [(0, 'A3'), (.1, 'E4'), (1.0, 'C5'), (2.0, 'B4'), (3.2, 'A4'), (3.3, 'F3')]:
		n(0, t, 2.0, nt, 46)




def yol(s, n):
	s.program(0, 24, 92, 56, 50); s.program(1, 0, 74, 70, 60); s.program(2, 48, 40, 64, 70)
	q = 60 / 72
	for i, c in enumerate([tm.CHORDS[0], tm.CHORDS[1], tm.CHORDS[2], tm.CHORDS[3], tm.CHORDS[0]]):
		n(0, i * 4 * q, 3.4 * q, c[0], 52)
		for k, j in [(1, 2), (2, 3), (3, 2)]:
			n(0, (i * 4 + k) * q, 1.2 * q, c[j], 40)
		if i >= 2:
			for nt in c[1:4]:
				n(2, i * 4 * q, 4 * q, nt, 30 + 3 * i)
	for beat, d, nt in tm.MELODY[:13]:
		n(1, beat * q, d * q * 1.1, tm.p(nt) - 12, 46)




def quiz(bpm: float, bars: int, up=0):
	"""Yarışma programı gibi: pizzikato + marimba, hafif alaycı; up: yarım ses yükseltme"""
	def b(s, n):
		s.program(0, 45, 92, 58, 35); s.program(1, 12, 78, 72, 45)
		q = 60 / bpm
		for i in range(bars):
			r = [('C3', 'G3', 'E4'), ('A2', 'E3', 'C4'), ('D3', 'A3', 'F4'), ('G2', 'D3', 'B3')][i % 4]
			for k in range(4):
				n(0, (i * 4 + k) * q, .25, tm.p(r[0] if k % 2 == 0 else r[1]) + up, 58 if k == 0 else 48)
				n(0, (i * 4 + k + .5) * q, .2, tm.p(r[2]) + up, 40)
			for bt, nt in [(0, 'G4'), (.5, 'G4'), (1.5, 'A4'), (2, 'G4'), (3, 'E4')] if i % 2 == 0 else [(0, 'F4'), (.5, 'F4'), (1.5, 'G4'), (2, 'E4')]:
				n(1, (i * 4 + bt) * q, .3, tm.p(nt) + up, 52)
	return b


def misafir(s, n):
	"""Misafir odası valsi: gülümsemenin sahteliği"""
	s.program(0, 0, 78, 60, 60); s.program(1, 11, 66, 74, 60)
	q = 60 / 138
	for i in range(5):
		r = [('C3', 'E4', 'G4'), ('G2', 'F4', 'B4'), ('G2', 'D4', 'F4'), ('C3', 'E4', 'G4'), ('A2', 'E4', 'C5')][i]
		n(0, i * 3 * q, q, r[0], 52)
		for k in (1, 2):
			n(0, (i * 3 + k) * q, q * .6, r[1], 38); n(0, (i * 3 + k) * q, q * .6, r[2], 38)
	for t, nt in [(0, 'G5'), (2, 'E5'), (3, 'F5'), (6, 'D5'), (8, 'B4'), (9, 'C5')]:
		n(1, t * q, q * 1.6, nt, 44)


# S1: kaçışın kuyruğu → parmak ucunda → kart
song(76, 0.4, S1 + 0.55, S1 + 3.3, NOR - 1, kacis, 0.02, 0.5)
song(84, 0.5, S1 + 4.1, S1 + 12.9, NOR, sinsi, 0.05, 0.25)
song(96, 0.4, S1 + 15.5, S2, -30, imza, 0.005, 0.5)
# S2: yarışma müziği; her "yanlış"ta kesilir
song(104, 0.4, S2 + 0.05, S2 + 6.4, NOR, quiz(104, 3), 0.02, 0.05)
song(104, 0.4, S2 + 10.6, S2 + 13.0, NOR, quiz(104, 2), 0.02, 0.2)
song(104, 0.4, S2 + 15.2, S2 + 20.15, NOR, quiz(104, 3, 2), 0.02, 0.05)
# S3: hızlanır
song(120, 0.4, S3 + 0.02, S3 + 2.7, NOR, quiz(120, 2, 3), 0.01, 0.2)
song(120, 0.4, S3 + 4.1, S3 + 7.25, NOR, quiz(120, 2, 5), 0.01, 0.06)
song(138, 0.7, S3 + 9.4, S3 + 14.62, NOR, misafir, 0.02, 0.04)
song(76, 0.4, S3 + 17.7, S3 + 24.5, NOR + 1, lambda s, n: kacis(s, n), 0.02, 0.1)
# S4: bitkin → Tayfun'un ofisindeki müzik geri döner (Ajan 3'ün dünyası) → son soruda tek piyano, sonra susar
song(66, 0.8, S4 + 1.75, S4 + 3.55, NOR, yalniz, 0.02, 0.02)
song(76, 0.6, S4 + 6.25, S4 + 20.0, NOR - 1, ofis(5), 0.3, 0.3)


def anilar(s, n):
	s.program(0, 0, 82, 64, 75)
	for t, nt in [(0, 'C4'), (.5, 'E4'), (1.0, 'G4'), (1.6, 'B4'), (2.6, 'A4'), (3.1, 'E4'), (3.7, 'C4')]:
		n(0, t, 1.8, nt, 48)
	n(0, 0, 3.6, 'C3', 42); n(0, 2.6, 2.4, 'A2', 42)


song(72, 0.8, S4 + 20.25, S4 + 25.4, NOR, anilar, 0.02, 0.7)
song(76, 0.6, S4 + 34.7, S4 + 37.4, NOR - 1, ofis(1), 0.02, 0.6)
# S5: gerçek an: gitar + piyano; "Bunu kim çekti?" ile kesilir
song(72, 0.6, S5 + 2.0, S5 + 7.62, NOR + 1, yol, 0.3, 0.08)
song(76, 0.6, S5 + 9.7, S5 + 12.2, NOR, nabiz(2.6, .9), 0.02, 0.2)
song(76, 0.6, S5 + 18.55, S5 + 22.9, NOR, nabiz(4.5, 1.0), 0.05, 0.3)
song(66, 0.8, S5 + 23.1, S6 + 0.8, NOR, yalniz, 0.05, 1.0)
# S6: ikinci bildirimle kabarış; kapanışta alçak imza
song(84, 0.7, S6 + 8.6, S6 + 14.3, NOR, kabar(['A2', 'E3', 'F3'], 5.0), 2.2, 0.8)
song(96, 0.4, S6 + 14.7, TOTAL, -30, imza, 0.005, 0.5)

# ---------- karışım ----------
k = SR // 100
m = np.abs(VOICE).max(0)
e = m[: len(m) // k * k].reshape(-1, k).max(1)
on = (e > 0.012).astype(float)
# konuşmadan 0,15 sn önce alçalmaya başlar, bittikten 0,35 sn sonra döner
wide = np.convolve(on, np.ones(51), 'full')[15: 15 + len(on)] > 0
kern = np.hanning(33)
duck = np.convolve(np.pad(wide.astype(float), 16, 'edge'), kern / kern.sum(), 'valid')
duck = np.interp(np.arange(NS) / k, np.arange(len(duck)) + .5, duck).astype(np.float32)
MUS *= 10 ** (-5 * duck / 20)
AMB *= 10 ** (-3 * duck / 20)
SFX *= 10 ** (-3 * duck / 20)
mix = VOICE + SFX + AMB + MUS
G = db(0.5)
mix = mix * G  # tepe sınırlama ffmpeg'de: alimiter=limit=0.8:level=false
for name, x in [('konusma', VOICE * G), ('efekt', SFX * G), ('ortam', AMB * G), ('muzik', MUS * G), ('karisim', mix)]:
	with AudioFile(os.path.join(OUT, f'b5-{name}.wav'), 'w', SR, 2, bit_depth=24) as f:
		f.write((x * 0.5).astype(np.float32))  # 6 dB pay; birleştirirken geri alınır
	print(f'{name:8s} aktif {active(x):6.1f} dB  tepe {20 * np.log10(np.abs(x).max()):.1f}')
