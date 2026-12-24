"""Ev Genci Kerem · Bölüm 4: bütün bölümün sesi tek karışımda (stereo wav).

Replikler B4Sahne*.tsx listelerinden okunur; her replik kayıttaki gerçek sessizlikte kesilir.
Öncelik sırası: konuşma > efekt > müzik > ortam. Ortam ve müzik konuşma sırasında kendiliğinden alçalır.
Müzik kodla çalar (tema_evgenci: FluidSynth), kredi yok.
Kullanım: python3 -I scripts/synth/b4_ses.py <çıktı klasörü>
Videoya ekleme: -af "volume=9dB,alimiter=limit=0.8:level=false:attack=2"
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
rng = np.random.default_rng(41)
FRAMES = [744, 762, 423, 1647, 696, 540]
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
RAW = {w: load(f'docs/evgenci/ses/b4-ham/{w}.mp3') for w in ('kerem', 'emre', 'tayfun', 'anne')}
EDGE = {('emre', 20.6): (None, 20.57), ('emre', 20.66): (20.57, None)}  # iki sözcük arası tam susmuyor: elle
OFFSET = {'fısıltı': -3}


def quiet(w: str, t: float) -> bool:
	x = RAW[w].mean(0)[int(t * SR): int((t + 0.02) * SR)]
	return len(x) == 0 or rms(x) < -72


def edges(w: str, a: float, b: float, stop: float) -> tuple[float, float]:
	s, e = a + 0.04, b - 0.15
	while s > max(0, a - 0.14) and not quiet(w, s - 0.02):
		s -= 0.02
	while e < min(stop, b + 0.45) and not quiet(w, e):
		e += 0.02
	ea, eb = EDGE.get((w, a), (None, None))[0], EDGE.get((w, b), (None, None))[1]
	return (ea or max(0, s - 0.02)), (eb or e + 0.02)


LINES = []
for n in (1, 2, 3, 4, 5):
	src = open(os.path.join(ROOT, f'src/EvGenci/B4Sahne{n}.tsx'), encoding='utf-8').read()
	for m in re.finditer(r"who: '(\w+)', ep: 4, from: ([\d.]+), to: ([\d.]+), at: ([\d.]+), text: '([^']*)'(, ds)?", src):
		LINES.append((OFF[n - 1], m[1], float(m[2]), float(m[3]), float(m[4]), m[5], bool(m[6])))
	for m in re.finditer(r"\bT\(([\d.]+), ([\d.]+), ([\d.]+), '([^']*)'", src):
		LINES.append((OFF[n - 1], 'tayfun', float(m[1]), float(m[2]), float(m[3]), m[4], False))
vb = Pedalboard([HighpassFilter(85), Compressor(threshold_db=-20, ratio=2, attack_ms=8, release_ms=140)])
for o, w, a, b, at, text, ds in LINES:
	nxt = min([x[2] for x in LINES if x[1] == w and x[2] > b - 0.01] + [99])
	s, e = edges(w, a, b, nxt + 0.05)
	x = vb(RAW[w][:, int(s * SR): int(e * SR)], SR)
	target = -23 if 'Yemek kartı' in text else -20.5 if ds else -20
	x = fade(x * db(target - active(x)), 0.012, 0.03)
	# dudak hareketiyle aynı eşleme (dialog.tsx: DialogAudio)
	t0 = round(at * 30) / 30 + s - (round(a * 30) - 1) / 30
	put(VOICE, x, o + t0)
	print(f'{o + t0:7.2f}-{o + t0 + e - s:7.2f}  kayıt {a:.2f}→{s:.2f}  {b:.2f}→{e:.2f}  {w}: {text}')


# ---------- ortam: süzülmüş, alçak ----------
def bed(path: str, t0: float, t1: float, level: float, fi=0.4, fo=0.4, lo=130, hi=2600, xf=1.0):
	s = load(path)
	s = Pedalboard([HighpassFilter(lo), HighpassFilter(lo), LowpassFilter(hi)])(s, SR)[:, int(0.25 * SR): -int(0.25 * SR)]
	s = s * db(level - rms(s))
	n, k = int((t1 - t0) * SR), int(xf * SR)
	y = np.zeros((2, n + s.shape[1]), np.float32)
	pos = 0
	while pos < n:
		seg = s.copy()
		if pos:
			seg[:, :k] *= np.sqrt(np.linspace(0, 1, k))
		seg[:, -k:] *= np.sqrt(np.linspace(1, 0, k))
		y[:, pos: pos + s.shape[1]] += seg
		pos += s.shape[1] - k
	put(AMB, fade(y[:, :n], fi, fo), t0)


S1, S2, S3, S4, S5, S6 = OFF[:6]
BALKON, KENDI = 'public/ev-genci-3/sfx/balkon.mp3', 'public/ev-genci-4/sfx/'
bed(BALKON, 0, 14.35, -50, 0.3, 0.12)
bed(KENDI + 'park.mp3', 14.3, 16.4, -48, 0.1, 0.12)
bed(BALKON, 16.35, 22.8, -50, 0.12, 0.5)
bed(BALKON, S2, S2 + 9.8, -50, 0.4, 0.6)
bed(BALKON, S2 + 20.6, S2 + 25.4, -50, 0.1, 0.15)
bed(KENDI + 'han.mp3', S3, S3 + 14.1, -53, 0.3, 0.4, lo=160, hi=1800)
bed(KENDI + 'pervane.mp3', S3 + 11.5, S5, -54, 1.6, 0.12, lo=180, hi=1500)
bed(KENDI + 'sokak.mp3', S5, S6 + 15.9, -51, 0.5, 1.2, lo=140, hi=2200)


# ---------- efektler ----------
def fx(path: str, at: float, peak: float, a=0.0, b=None, fi=0.004, fo=0.08, pan=0.0, hi=None):
	s = load('public/' + path)[:, int(a * SR): None if b is None else int(b * SR)]
	if hi:
		s = Pedalboard([LowpassFilter(hi)])(s, SR)
	put(SFX, fade(s * db(peak) / np.abs(s).max(), fi, fo), at, pan)


for i, p in enumerate((0.4, 1.0, 1.65)):
	fx('ev-genci-4/sfx/seker.mp3', p - 0.03, -21 + i, 0, 0.6)
fx('ev-genci-1/sfx/mezuniyet-alkis.mp3', S2 + 9.6, -33, 0, 3.1, 0.4, 0.6)
fx('ev-genci-1/sfx/cay-dokme.mp3', S2 + 13.15, -30, 0, 2.5, 0.1, 0.3)
fx('ev-genci-3/sfx/plak.mp3', S2 + 20.53, -20, 0.25, 0.95, 0.004, 0.2, hi=5000)
fx('ev-genci-4/sfx/gicirti.mp3', S3 + 10.8, -23, 0, 3.0, 0.03, 0.4, hi=4500)
fx('ev-genci-4/sfx/koltuk.mp3', S4 + 4.85, -25, 0, 1.45, 0.01, 0.3, hi=4500)
for i, p in enumerate((12.3, 13.0, 13.7, 30.0, 42.0, 52.9)):
	fx('ev-genci-4/sfx/ping.mp3', S4 + p - 0.03, -26, 0, 0.9, 0.002, 0.4, hi=5000)
fx('ev-genci-1/sfx/klavye.mp3', S4, -33, 0, 0.8, 0.01, 0.2)
fx('ev-genci-1/sfx/klavye.mp3', S4 + 39.55, -29, 0, 1.95, 0.02, 0.15)
fx('ev-genci-1/sfx/kapi-acilis.mp3', S4 + 48.4, -23, 0, 1.45, 0.01, 0.3)
fx('ev-genci-3/sfx/s5-titresim.mp3', S6 + 0.75, -27, 0, 1.4, 0.02, 0.2, hi=1200)
fx('ev-genci-4/sfx/ping.mp3', S6 + 2.6, -26, 0, 0.9, 0.002, 0.4, hi=5000)
fx('ev-genci-4/sfx/ping.mp3', S6 + 4.22, -33, 0, 0.6, 0.002, 0.3, hi=5000)
fx('ev-genci-1/sfx/anahtar.mp3', S6 + 6.8, -27, 0, 0.7, 0.002, 0.3)

# adımlar: iki ayrı yürüyüşçü; her adımın perdesi, tınısı, gücü ve zamanı biraz farklı
STEP = load('public/ev-genci-4/sfx/adim.mp3')
STEP = STEP[:, : int(0.32 * SR)]


def step(at: float, peak: float, who: int, foot: int):
	rate = (0.92, 1.07)[who] * (1.0, 0.965)[foot] * rng.uniform(0.95, 1.05)
	m = int(STEP.shape[1] / rate)
	x = np.vstack([np.interp(np.arange(m) * rate, np.arange(STEP.shape[1]), c) for c in STEP]).astype(np.float32)
	x = Pedalboard([HighpassFilter(rng.uniform(90, 150)), LowpassFilter(rng.uniform(1100, 2300))])(x, SR)
	# taban sürtünmesi: adımdan hemen önce, belli belirsiz
	n = int(rng.uniform(0.07, 0.13) * SR)
	sc = Pedalboard([HighpassFilter(900), LowpassFilter(3800)])(rng.standard_normal((1, n)).astype(np.float32), SR) * np.hanning(n).astype(np.float32)
	g = db(peak + rng.uniform(-3.5, 1.0))
	pan = (-0.28, 0.28)[who]
	put(SFX, fade(x / np.abs(x).max() * g, rng.uniform(0.002, 0.008), 0.1), at, pan)
	put(SFX, np.vstack([sc, sc]) / np.abs(sc).max() * g * rng.uniform(0.08, 0.2), at - n / SR * 0.6, pan)


def walk(base: float, times: list[float], peak):
	lag = 0.05
	for i, t in enumerate(times):
		lag = float(np.clip(lag + rng.normal(0, 0.012), 0.025, 0.09))
		pk = peak(t) if callable(peak) else peak
		if pk is None:
			continue
		step(base + t + abs(rng.normal(0, 0.01)), pk, 0, i % 2)
		step(base + t + lag, pk - 1.5, 1, (i + 1) % 2)


HZ = 1.72
half = [i / HZ for i in range(1, 60)]
# geniş planda duyulur, yakın planda geriye çekilir, hatıra planında susar
walk(S5, [t for t in half if t < 23.0], lambda t: None if 15.7 < t < 17.1 else -29 if t < 3.95 else -34 if t < 12 else -36)
walk(S6, [t for t in half if t < 1.25], -30)


def ph(u: float) -> float:
	return 0.8 * min(u, 1.2) + (0.8 * (u - 1.2) + 0.45 * min(1, u - 1.2) ** 2 if u > 1.2 else 0) + (1.1 * (u - 2.2) if u > 2.2 else 0)


RUN = [i / 300 for i in range(1, 1380) if int(ph(i / 300) * 2) > int(ph((i - 1) / 300) * 2)]
walk(S6 + 10.6, RUN, lambda t: -30 + 4 * min(1, max(0, t - 1.2)) - 8 * max(0, t - 3.6))


# ---------- müzik ----------
def song(bpm: float, room: float, t0: float, t1: float, level: float, build, fi=0.05, fo=0.6, curve=None):
	"""build(s, nota) yerel saniyelerle yazar; parça [t0, t1] aralığına oturur."""
	s = tm.Song(bpm)
	build(s, lambda ch, t, d, nt, v: s.note(ch, 0, d * bpm / 60, tm.p(nt) if isinstance(nt, str) else nt, v, at=t))
	x = tm.master(tm.render(s, f'b4-m{int(t0 * 10)}'), room)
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


# S1: hafif tema; Emre parkta otururken durulur; Kerem kameraya bakınca susar; kartta dizinin imzası
song(92, 0.4, 0.2, 14.4, NOR, balkon(6, False), 0.6, 0.5)


def park(s, n):
	s.program(0, 0, 80, 64, 70)
	for t, nt in [(0.1, 'A4'), (0.75, 'E4'), (1.4, 'C4')]:
		n(0, t, 1.2, nt, 46)


song(72, 0.7, 14.4, 17.0, NOR - 1, park, 0.01, 0.6)
song(92, 0.4, 17.9, 21.2, NOR, balkon(2, False), 0.2, 0.35)
song(96, 0.4, 22.45, S2, -30, imza, 0.005, 0.5)
# S2: tema klarnetle umutlanır → hayal: marş yalnız fonda → plak → tek pizzikato
song(92, 0.4, S2 + 0.2, S2 + 9.7, NOR, balkon(4, True), 0.4, 0.4, [(0, .7), (9.5, 1.15)])
ep = load('public/ev-genci-3/sfx/epik.mp3')
ep = Pedalboard([HighpassFilter(90), LowpassFilter(7000)])(ep[:, : int(11.33 * SR)], SR)
put(MUS, fade(ep * db(-34 - active(ep)), 0.5, 0.03), S2 + 9.25)


def tekpizz(s, n):
	s.program(0, 45, 90, 64, 45)
	for t, nt in [(0, 'C4'), (.33, 'E4'), (.66, 'G4'), (1.3, 'E4'), (1.63, 'C4')]:
		n(0, t, .3, nt, 56)


song(92, 0.4, S2 + 21.3, S2 + 23.7, NOR, tekpizz, 0.005, 0.3)


# S3: parmak ucunda: fagot + pizzikato, la minör; "Cam var." sonrası susar; kapıda yaylı kabarış
def sinsi(s, n):
	s.program(0, 45, 95, 58, 40); s.program(1, 70, 70, 70, 45)
	q = 60 / 84
	for i in range(3):
		for k, nt in enumerate((['A2', 'E3', 'C3', 'E3'], ['A2', 'E3', 'C3', 'E3'], ['F2', 'C3', 'E2', 'B2'])[i]):
			n(0, (i * 4 + k) * q, .35, nt, 58 if k % 2 == 0 else 46)
	for b, d, nt in [(4, .5, 'A3'), (4.5, .5, 'B3'), (5, 1, 'C4'), (6.5, .5, 'B3'), (7, 1, 'A3'), (8, .5, 'C4'), (8.5, .5, 'B3'), (9, 1.6, 'G#3')]:
		n(1, b * q, d * q * .8, nt, 50)


song(84, 0.5, S3 + 0.4, S3 + 9.0, NOR, sinsi, 0.02, 0.25)


def kabar(notes, d):
	def b(s, n):
		s.program(0, 44, 80, 64, 70); s.program(1, 89, 60, 64, 70)
		for nt in notes:
			n(0, 0, d, nt, 48); n(1, 0, d, nt, 44)
	return b


song(84, 0.7, S3 + 11.0, S4 + 1.2, NOR - 1, kabar(['A2', 'E3', 'F3'], 4.4), 2.2, 1.0)


# S4: Tayfun'un dünyası: elektrikli piyano + vibrafon, sakin ama hafif yamuk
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


song(76, 0.6, S4 + 5.0, S4 + 14.6, NOR - 1, ofis(3), 0.5, 0.4)
song(76, 0.6, S4 + 23.2, S4 + 29.5, NOR - 2, ofis(2), 0.4, 0.4)
song(76, 0.6, S4 + 29.6, S4 + 34.9, NOR - 1, nabiz(5.2, 1.05), 0.05, 0.3)
song(76, 0.6, S4 + 39.4, S4 + 41.9, NOR, nabiz(2.6, .7), 0.02, 0.1)
song(76, 0.4, S4 + 43.7, S4 + 49.3, NOR + 1, kacis, 0.02, 0.35)
song(66, 0.8, S4 + 50.1, S5 + 0.4, NOR, yalniz, 0.02, 0.6)


# S5: iki arkadaş: naylon gitar + yumuşak piyano; ilk sessizlik müziksiz kalır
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


song(72, 0.6, S5 + 5.3, S6 + 0.8, NOR, yol, 0.5, 0.35, [(0, .8), (10, .8), (12.6, 1.15), (18.7, 1.15)])


# S6: lamba yanınca kabarış; kaçışta notalar adımlara basar; kapanışta alçak imza
def kos(s, n):
	s.program(0, 45, 95, 58, 35); s.program(1, 70, 78, 72, 40)
	for i, t in enumerate([.02] + RUN):
		n(0, t, .2, ['A2', 'E3', 'C3', 'E3', 'G#2', 'E3', 'B2', 'E3'][i % 8], 54 + min(24, 2 * i))
		if t > 1.4 and i % 2 == 0:
			n(1, t, .18, ['A3', 'C4', 'B3', 'E4'][(i // 2) % 4], 54)


song(84, 0.7, S6 + 5.2, S6 + 8.3, NOR - 1, kabar(['A2', 'E3', 'F3'], 2.6), 1.4, 0.5)
song(84, 0.4, S6 + 10.6, S6 + 15.35, NOR + 2, kos, 0.01, 0.5)
song(96, 0.4, S6 + 15.6, TOTAL, -30, imza, 0.005, 0.5)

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
	with AudioFile(os.path.join(OUT, f'b4-{name}.wav'), 'w', SR, 2, bit_depth=24) as f:
		f.write((x * 0.5).astype(np.float32))  # 6 dB pay; birleştirirken geri alınır
	print(f'{name:8s} aktif {active(x):6.1f} dB  tepe {20 * np.log10(np.abs(x).max()):.1f}')
