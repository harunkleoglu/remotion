"""Ev Genci Kerem · Bölüm 2: sahne başına müzik ve efekt katmanları (stereo wav).

Bölüm 1'in araçlarını kullanır (tema_evgenci: FluidSynth teması; sfx_evgenci: örnekler ve kodla üretilen sesler).
Kullanım: python3 -I scripts/synth/b2_ses.py <çıktı klasörü> [sahne...]   (ör. s1)
Çıktı: b2-<sahne>-muzik.wav, b2-<sahne>-sfx.wav
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np  # noqa: E402
from pedalboard import HighpassFilter, LowpassFilter, Pedalboard, Reverb  # noqa: E402

import sfx_evgenci as fx  # noqa: E402
import tema_evgenci as tm  # noqa: E402

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
tm.OUT = OUT
SR = fx.SR
rng = np.random.default_rng(23)


def rewind_squeal(seconds: float = 0.5) -> np.ndarray:
	"""Bant geri sarma: hızla inip çıkan cıvıltılar + hışırtı."""
	n = int(seconds * SR)
	t = np.arange(n) / SR
	f0 = 900 + 700 * np.sin(2 * np.pi * 9 * t) + 1800 * t / seconds
	ph = 2 * np.pi * np.cumsum(f0) / SR
	y = 0.5 * np.sin(ph) + 0.25 * np.sin(2.01 * ph)
	w = rng.standard_normal(n)
	y = y + 0.35 * w * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
	y *= np.sin(np.pi * np.clip(t / seconds, 0, 1)) ** 0.5
	y = np.vstack([y, y]).astype(np.float32)
	y = Pedalboard([HighpassFilter(300), LowpassFilter(6000)])(y, SR)
	return y / np.abs(y).max() * fx.db(-1)


def thunk() -> np.ndarray:
	"""Madde belirince kalın 'tık': alçak gövde + kısa vuruş."""
	n = int(0.25 * SR)
	t = np.arange(n) / SR
	y = np.sin(2 * np.pi * 140 * t) * np.exp(-t * 28) + rng.standard_normal(n) * np.exp(-t * 300) * 0.4
	y = np.vstack([y, y]).astype(np.float32)
	return y / np.abs(y).max() * fx.db(-1)


def sag(x: np.ndarray, at: float, dur: float) -> np.ndarray:
	"""Müzik 'söner': at'tan sonra hız 1 → 0,75'e iner, ses kısılır (bant durması değil, yorgun düşüş)."""
	i0, n = int(at * SR), int(dur * SR)
	y = x.copy()
	speed = np.linspace(1, 0.75, n)
	pos = i0 + np.cumsum(speed)
	for c in range(x.shape[0]):
		seg = np.interp(pos, np.arange(x.shape[1]), x[c]) * np.linspace(1, 0, n) ** 1.5
		y[c, i0:i0 + n] = seg
		y[c, i0 + n:] = 0
	return y


def sting(s: tm.Song, t0: float, ch=(5, 6, 7)):
	"""Dizi imzası: celesta + piyano E5 G5 A5 C6, ardından Do akoru (Bölüm 1 kartıyla aynı)."""
	s.program(ch[0], 8, 95, 76, 70)
	s.program(ch[1], 0, 85, 52, 55)
	s.program(ch[2], 24, 90, 60, 45)
	for i, (dt, nt, d) in enumerate([(0, 'E5', .2), (.2, 'G5', .2), (.4, 'A5', .25), (.65, 'C6', 1.4)]):
		s.note(ch[0], 0, d * s.bpm / 60, tm.p(nt), 70 if i < 3 else 78, at=t0 + dt)
		s.note(ch[1], 0, d * s.bpm / 60, tm.p(nt) - 12, 56, at=t0 + dt)
	for k, nt in enumerate(['C3', 'G3', 'C4', 'E4', 'G4']):
		s.note(ch[2], 0, 1.6 * s.bpm / 60, tm.p(nt), 60, at=t0 + 0.65 + k * 0.03, human=0)


# ---------- Sahne 1: Yeni mezun aranıyor! (23,83 sn) ----------
S1_O = 1.3  # başta Bölüm 1'in bildirim çekimi
S1_DUR = 754 / 30
S1_REQ = [S1_O + t for t in (8.35, 10.35, 11.87)]  # nitelik maddelerinin belirdiği anlar
S1_TITLE = S1_O + 21.64


def s1():
	# müzik: ilanla umut teması (celesta + arpej + piyano), yüz sönünce yorgun düşüş; logo kartında imza
	s = tm.Song(96)
	s.program(0, 8, 90, 70, 70)
	s.program(1, 25, 85, 54, 40)
	s.program(2, 0, 80, 70, 50)
	s.program(3, 48, 48, 64, 70)
	s.note(0, 0, 3, tm.p('E6'), 76, at=S1_O + 3.05, human=0)
	s.note(0, 0, 3, tm.p('G5'), 58, at=S1_O + 3.05, human=0)
	t0 = S1_O + 3.2
	for b, chd in enumerate(tm.CHORDS[:4]):
		for k in range(8):
			s.note(1, 0, .5, tm.p(chd[tm.ARP[k]]), 52 if k % 2 else 62, at=t0 + (b * 4 + k * .5) * 60 / 96)
		for nt in chd[1:4]:
			s.note(3, 0, 4, tm.p(nt), 32, at=t0 + b * 4 * 60 / 96)
	for beat, dur, nt in tm.MELODY[:10]:
		s.note(2, 0, dur, tm.p(nt), 62, at=t0 + beat * 60 / 96)
	sting(s, S1_TITLE)
	x = tm.render(s, 'b2-s1-muzik')
	x = tm.master(x, 0.5)
	x = tm.fit(x, S1_DUR, fade_out=0.4)
	# ilan okunurken hafif, nitelikler sıralanırken alçalır; logo kartında imza tam seste
	x *= tm.gain_curve(x.shape[1], [(0, 0.0), (S1_O + 2.9, 0.0), (S1_O + 3.0, 0.9), (S1_O + 8.2, 0.75), (S1_O + 12.5, 0.6), (S1_O + 13.6, 0.6), (S1_TITLE - 0.1, 0.0), (S1_TITLE, 1.0)])
	head = sag(x[:, : int((S1_TITLE - 0.1) * SR)], S1_O + 13.7, 1.1)
	x[:, : head.shape[1]] = head
	tm.save(x, 'b2-s1-muzik', -3)

	st = fx.Stem(S1_DUR)
	st.bed(fx.room_tone(6), 0.0, S1_TITLE, -54)
	st.bed(fx.lamp_hum(4), 0.0, S1_TITLE, -56)
	st.bed(fx.distant_tv(8), 0.0, S1_O, -46, xfade=1.0)
	# bildirim: Bölüm 1'deki gibi; donmuş kare sessiz; geri sarmadan sonra oda geri gelir; kameraya dönüşte kısılır
	st.env([(0, 0), (S1_O - 0.05, 0), (S1_O, -30), (S1_O + 1.0, -30), (S1_O + 2.4, 0), (S1_O + 14.4, 0), (S1_O + 14.8, -10), (S1_TITLE - 0.1, -10), (S1_TITLE, -60)])
	st.put(fx.ding(), 0.17, -12, fade_in=0.0005)
	st.put(rewind_squeal(0.5), S1_O + 2.5, -22, fade_in=0.01, fade_out=0.08)
	for k, t in enumerate(np.arange(S1_O + 8.2, S1_O + 8.7, 0.09)):
		st.put(fx.scroll_tick(), float(t), -24, fade_in=0.0005, fade_out=0.01)
	for i, t in enumerate(S1_REQ):
		st.put(thunk(), t + 0.05, -12 + i * 2, fade_in=0.0005)
	st.put(fx.paper_slide(), S1_TITLE, -17, pan=0.1)
	st.save('b2-s1-sfx')


# ---------- Sahne 2: alternatif ilanlar, sabah (19,17 sn) ----------
S2_DUR = 575 / 30
S2_CARDS = [2.15, 3.55, 4.55, 5.55]
S2_FINE, S2_PICK, S2_NOTE = 2.95, 6.3, 6.75
S2_DREAM, S2_BACK = 317 / 30, 432 / 30


def s2():
	# müzik: ilanlarda hafif, "esnek saatler"de umut; hayalde hızlanan arpej; gerçeğe dönüşte bant durur
	s = tm.Song(100)
	s.program(0, 9, 70, 80, 60)     # glockenspiel
	s.program(1, 45, 80, 50, 40)    # pizzicato
	s.program(2, 8, 85, 70, 70)     # celesta
	s.program(3, 48, 50, 64, 70)    # yaylılar
	for i, t in enumerate(S2_CARDS):  # her kartta kısa pizz motifi
		for j, nt in enumerate(tm.CHORDS[i % 4][:3]):
			s.note(1, 0, .5, tm.p(nt), 58, at=t + j * 0.12)
	s.note(2, 0, 2, tm.p('E6'), 66, at=S2_PICK, human=0)
	s.note(2, 0, 2, tm.p('G5'), 52, at=S2_PICK + 0.05, human=0)
	for nt in tm.CHORDS[0][1:4]:
		s.note(3, 0, 6, tm.p(nt), 40, at=S2_PICK)
	# hayal: aralıklar 0,26 sn'den 0,055 sn'ye daralır, akorlar her turda değişir
	t, k = S2_DREAM, 0
	while t < S2_BACK:
		u = (t - S2_DREAM) / (S2_BACK - S2_DREAM)
		chd = tm.CHORDS[int(u * 12) % len(tm.CHORDS)]
		s.note(0, 0, .3, tm.p(chd[tm.ARP[k % 8]]) + 12, 60 + int(20 * u), at=t, human=0.003)
		if k % 4 == 0:
			s.note(1, 0, .4, tm.p(chd[0]) - 12, 70, at=t)
		t += 0.26 - 0.205 * u ** 0.8
		k += 1
	for nt in tm.CHORDS[2][1:4]:
		s.note(3, 0, 8, tm.p(nt), 52, at=S2_DREAM)
	x = tm.render(s, 'b2-s2-muzik')
	x = tm.master(x, 0.45)
	x = tm.fit(x, S2_DUR, fade_in=0.02, fade_out=0.05)
	x *= tm.gain_curve(x.shape[1], [(0, 0.0), (1.9, 0.0), (2.0, 0.6), (S2_PICK - 0.05, 0.6), (S2_PICK + 0.15, 0.85), (S2_NOTE, 0.85), (S2_NOTE + 0.3, 0.55), (8.4, 0.6), (8.8, 0.85), (S2_DREAM - 0.3, 0.7), (S2_DREAM, 0.8), (S2_BACK - 0.3, 1.0)])
	x = tm.tape_stop(x, S2_BACK - 0.08, 0.3)
	tm.save(x, 'b2-s2-muzik', -3)

	st = fx.Stem(S2_DUR)
	st.bed(fx.load('oda-sabah'), 0.0, S2_DUR, -32)
	st.bed(fx.room_tone(6), 0.0, S2_DUR, -54)
	st.env([(0, 0), (S2_DREAM - 0.1, 0), (S2_DREAM, -14), (S2_BACK - 0.02, -14), (S2_BACK, -6), (S2_DUR, -6)])  # hayalde ortam geri çekilir; dönüşte kısık
	st.put(fx.load('klavye'), 0.0, -17, 0.3, 2.2, fade_in=0.3, fade_out=0.3)
	for t in S2_CARDS:
		st.put(fx.mouse_click(), t - 0.05, -15, fade_in=0.0005)
		st.put(fx.paper_slide(), t, -26, pan=0.3)
	st.put(fx.scroll_tick(), S2_FINE, -18, fade_in=0.0005, fade_out=0.01)
	st.put(thunk(), S2_NOTE, -16, fade_in=0.0005)  # "Mesai bitişi: iş bitince." belirir
	# hayal: hızlanan saat tikleri
	t, k = S2_DREAM + 0.05, 0
	while t < S2_BACK - 0.05:
		u = (t - S2_DREAM) / (S2_BACK - S2_DREAM)
		st.put(fx.tick(bool(k % 2)), t, -22 + 6 * u, fade_in=0.0005)
		t += 0.5 - 0.44 * u ** 0.7
		k += 1
	st.put(fx.load('klavye'), S2_DREAM, -22, 0.5, 3.6, fade_in=0.4, fade_out=0.2)
	st.put(thunk(), S2_BACK, -14, fade_in=0.0005)  # gerçeğe dönüş vuruşu
	st.save('b2-s2-sfx')


fx.OUT = OUT
fx.ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SCENES = {'s1': s1, 's2': s2}
for name in sys.argv[2:] or SCENES:
	SCENES[name]()
	print('ok', name)
