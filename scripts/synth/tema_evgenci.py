"""Ev Gencinin Günlüğü: ana tema (FluidSynth + FluidR3_GM). Kredi yok, telif yok.

Tek melodi, iki hâl:
  hayal  (Sahne 1): çelik gitar arpej + piyano melodi + yaylı pad + bas + çan + hafif marakas. Kesimde bant durması.
  gercek (Sahne 2): naylon gitar tek başına, yavaş ve yalın; Kerem kameraya bakınca çekilir.
  imza   (Sahne 2 sonu, dizi adı kartı): celesta + piyano ile motifin ilk cümlesi, Do majörde çözülür.

Kullanım: python3 -I scripts/synth/tema_evgenci.py <çıktı klasörü>
"""
import os
import random
import subprocess
import sys

import mido
import numpy as np
from pedalboard import Pedalboard, Reverb, HighpassFilter, LowpassFilter, Compressor
from pedalboard.io import AudioFile

SF2 = os.environ.get('SF2', '/usr/share/sounds/sf2/FluidR3_GM.sf2')
SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 and __name__ == '__main__' else '.'
if __name__ == '__main__':
	os.makedirs(OUT, exist_ok=True)
rnd = random.Random(7)

N = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}


def p(name: str) -> int:
	"""'E5' -> MIDI numarası"""
	return 12 * (int(name[-1]) + 1) + N[name[:-1]]


# Akor sırası (her biri bir ölçü, 4 vuruş): Do · Sol/Si · La minör · Fa · Do · Sol
CHORDS = [
	['C3', 'G3', 'C4', 'E4', 'G4'],
	['B2', 'G3', 'B3', 'D4', 'G4'],
	['A2', 'E3', 'A3', 'C4', 'E4'],
	['F2', 'C3', 'F3', 'A3', 'C4'],
	['C3', 'G3', 'C4', 'E4', 'G4'],
	['G2', 'D3', 'G3', 'B3', 'D4'],
]
# Melodi: (vuruş, süre, nota)
MELODY = [
	(0, 1, 'E5'), (1, .5, 'G5'), (1.5, .5, 'A5'), (2, 1.5, 'G5'), (3.5, .5, 'E5'),
	(4, 1, 'D5'), (5, .5, 'G5'), (5.5, .5, 'F5'), (6, 1, 'E5'), (7, 1, 'D5'),
	(8, 1, 'C5'), (9, .5, 'E5'), (9.5, .5, 'A5'), (10, 1.5, 'C6'), (11.5, .5, 'B5'),
	(12, 1, 'A5'), (13, .5, 'G5'), (13.5, .5, 'F5'), (14, 2, 'A5'),
	(16, 1, 'G5'), (17, .5, 'E5'), (17.5, .5, 'G5'), (18, 1.5, 'C6'), (19.5, .5, 'D6'),
	(20, 1.5, 'E6'), (21.5, .5, 'D6'), (22, 2, 'B5'),
]
ARP = [0, 2, 4, 3, 1, 3, 4, 2]  # sekizlik arpej sırası


class Song:
	def __init__(self, bpm: float):
		self.bpm = bpm
		self.ev: list[tuple[float, int, mido.Message]] = []  # (sn, sıra, mesaj)

	def sec(self, beat: float) -> float:
		return beat * 60 / self.bpm

	def program(self, ch: int, prog: int, vol: int = 100, pan: int = 64, rev: int = 40):
		for m in [mido.Message('program_change', channel=ch, program=prog), mido.Message('control_change', channel=ch, control=7, value=vol),
		          mido.Message('control_change', channel=ch, control=10, value=pan), mido.Message('control_change', channel=ch, control=91, value=rev)]:
			self.ev.append((0, 0, m))

	def note(self, ch: int, beat: float, dur: float, pitch: int, vel: int, human: float = 0.012, at: float | None = None):
		t = (self.sec(beat) if at is None else at) + rnd.uniform(-human, human)
		v = max(1, min(127, vel + rnd.randint(-6, 6)))
		self.ev.append((max(0, t), 1, mido.Message('note_on', channel=ch, note=pitch, velocity=v)))
		self.ev.append((max(0, t) + self.sec(dur) * 0.98, 0, mido.Message('note_off', channel=ch, note=pitch, velocity=0)))

	def write(self, path: str):
		mid = mido.MidiFile(ticks_per_beat=480)
		tr = mido.MidiTrack()
		mid.tracks.append(tr)
		tr.append(mido.MetaMessage('set_tempo', tempo=500000))  # 120 bpm sabit: zamanları saniyeden çeviriyoruz
		last = 0
		for t, _, m in sorted(self.ev, key=lambda e: (e[0], e[1])):
			tick = int(round(t * 960))
			tr.append(m.copy(time=tick - last))
			last = tick
		mid.save(path)


def render(song: Song, name: str) -> np.ndarray:
	mid = os.path.join(OUT, name + '.mid')
	wav = os.path.join(OUT, name + '-raw.wav')
	song.write(mid)
	subprocess.run(['fluidsynth', '-ni', '-g', '0.5', '-r', str(SR), '-F', wav, SF2, mid], check=True, capture_output=True)
	with AudioFile(wav) as f:
		return f.read(f.frames)


def master(x: np.ndarray, room: float) -> np.ndarray:
	board = Pedalboard([HighpassFilter(70), LowpassFilter(11000), Compressor(threshold_db=-18, ratio=2, attack_ms=20, release_ms=200),
	                    Reverb(room_size=room, damping=0.6, wet_level=0.16, dry_level=0.9, width=0.9)])
	return board(x, SR)


def fit(x: np.ndarray, seconds: float, fade_in=0.02, fade_out=0.3) -> np.ndarray:
	n = int(seconds * SR)
	y = np.zeros((x.shape[0], n), np.float32)
	y[:, :min(n, x.shape[1])] = x[:, :n]
	fi, fo = int(fade_in * SR), int(fade_out * SR)
	y[:, :fi] *= np.linspace(0, 1, fi)
	y[:, n - fo:] *= np.linspace(1, 0, fo)
	return y


def gain_curve(n: int, points: list[tuple[float, float]]) -> np.ndarray:
	t = np.arange(n) / SR
	xs, ys = zip(*points)
	return np.interp(t, xs, ys).astype(np.float32)


def tape_stop(x: np.ndarray, at: float, dur: float = 0.5) -> np.ndarray:
	"""Bant durması: `at` saniyeden sonra çalma hızı 1'den 0'a iner, sonra sessizlik."""
	i0, n = int(at * SR), int(dur * SR)
	y = x.copy()
	speed = np.linspace(1, 0, n) ** 1.6
	pos = i0 + np.cumsum(speed)
	for c in range(x.shape[0]):
		seg = np.interp(pos, np.arange(x.shape[1]), x[c])
		seg *= np.linspace(1, 0.2, n)
		y[c, i0:i0 + n] = seg
		y[c, i0 + n:] = 0
	return y


def save(x: np.ndarray, name: str, peak_db: float):
	x = x / (np.abs(x).max() + 1e-9) * 10 ** (peak_db / 20)
	with AudioFile(os.path.join(OUT, name + '.wav'), 'w', SR, x.shape[0]) as f:
		f.write(x.astype(np.float32))


# ---------- Sahne 1: hayal (96 bpm, 15 sn; kesim 13,9 sn) ----------
def hayal():
	s = Song(96)
	s.program(0, 0, 92, 70, 50)    # piyano: melodi
	s.program(1, 25, 100, 54, 40)  # çelik akustik gitar: arpej
	s.program(2, 48, 60, 64, 70)   # yaylılar: pad
	s.program(3, 32, 90, 64, 20)   # akustik bas
	s.program(4, 9, 70, 84, 60)    # glockenspiel
	for b, ch in enumerate(CHORDS):
		for k in range(8):
			s.note(1, b * 4 + k * .5, .5, p(ch[ARP[k]]), 58 if k % 2 else 70)
		for nt in ch[1:4]:
			s.note(2, b * 4, 4, p(nt), 38 + 6 * (b >= 4))
		s.note(3, b * 4, 1.5, p(ch[0]) - 12, 78)
		s.note(3, b * 4 + 2, 1.5, p(ch[1 if b != 1 else 0]) - 12, 68)
		for k in range(8):  # marakas, çok hafif
			s.note(9, b * 4 + k * .5, .25, 70, 34 if k % 2 else 46, human=0.006)
	for beat, dur, nt in MELODY:
		s.note(0, beat, dur, p(nt), 74 + 8 * (beat >= 16))
		if beat >= 16:
			s.note(4, beat, dur, p(nt) + 12, 52)
	x = render(s, 's1-hayal')
	x = master(x, 0.45)
	x = fit(x, 15.0)
	x *= gain_curve(x.shape[1], [(0, 0.85), (13.2, 1.0)])
	x = tape_stop(x, 13.9, 0.5)
	save(x, 's1-hayal', -3)


# ---------- Sahne 2: gerçek (72 bpm, 17,24 sn) + dizi adı imzası (15,13 sn) ----------
def gercek():
	s = Song(72)
	s.program(0, 24, 100, 60, 45)  # naylon gitar
	# yalın: her ölçünün başında akor tabanı + iki nota, melodi seyrek ve geride
	for b, ch in enumerate(CHORDS[:4]):
		s.note(0, b * 4, 3.5, p(ch[0]), 56)
		s.note(0, b * 4 + 1, 1, p(ch[2]), 40)
		s.note(0, b * 4 + 2, 1.5, p(ch[3]), 42)
	for beat, dur, nt in MELODY[:14]:
		s.note(0, beat, dur * 1.1, p(nt) - 12, 50)
	# imza: dizi adı kartı (15,13 sn) — celesta + piyano, motifin ilk cümlesi
	s.program(1, 8, 95, 76, 70)   # celesta
	s.program(2, 0, 85, 52, 55)   # piyano
	s.program(3, 24, 90, 60, 45)  # naylon gitar akor
	t0 = 15.13
	for i, (dt, nt, d) in enumerate([(0, 'E5', .2), (.2, 'G5', .2), (.4, 'A5', .25), (.65, 'C6', 1.4)]):
		s.note(1, 0, d * 72 / 60, p(nt), 70 if i < 3 else 78, at=t0 + dt)
		s.note(2, 0, d * 72 / 60, p(nt) - 12, 56, at=t0 + dt)
	for k, nt in enumerate(['C3', 'G3', 'C4', 'E4', 'G4']):
		s.note(3, 0, 1.6, p(nt), 60, at=t0 + 0.65 + k * 0.03, human=0)
	x = render(s, 's2-gercek')
	x = master(x, 0.55)
	x = fit(x, 17.24, fade_out=0.5)
	# gitar: hafif başlar, Kerem kameraya bakınca (11,75 sn) çekilir; imza tam seste
	x *= gain_curve(x.shape[1], [(0, 0.0), (0.6, 0.7), (11.4, 0.7), (12.2, 0.0), (15.0, 0.0), (15.1, 1.0)])
	save(x, 's2-gercek', -3)


# ---------- Sahne 4: kariyer mesaisi (84 bpm, 17,03 sn) ----------
def mesai():
	"""Dış ses altında temanın kararlı hâli: naylon gitar arpej + piyano melodi, yaylılar yavaşça kabarır.
	Annenin seslenişinde (8,0 sn) kesilir; geriye yalnız yankı kuyruğu kalır."""
	s = Song(84)
	s.program(0, 24, 95, 58, 45)  # naylon gitar arpej
	s.program(1, 0, 80, 72, 55)   # piyano melodi
	s.program(2, 48, 55, 64, 70)  # yaylılar
	for b, ch in enumerate(CHORDS[:3]):
		for k in range(8):
			s.note(0, b * 4 + k * .5, .5, p(ch[ARP[k]]), 54 if k % 2 else 64)
		for nt in ch[1:4]:
			s.note(2, b * 4, 4, p(nt), 30 + 10 * b)
	for beat, dur, nt in MELODY[:12]:
		s.note(1, beat, dur, p(nt) - 12, 52 + int(beat * 1.2))
	x = render(s, 's4-mesai')
	x = master(x, 0.5)
	x = fit(x, 17.03, fade_out=0.02)
	# hafif başlar, kabarır; "Markete gider misin?" ile kesilir (yankı kuyruğu 0,35 sn)
	x *= gain_curve(x.shape[1], [(0, 0.0), (0.4, 0.55), (6.5, 0.9), (7.95, 0.95), (8.0, 0.18), (8.35, 0.0)])
	save(x, 's4-mesai', -3)


# ---------- Sahne 6: umut ve kesilme (96 bpm, 8 sn) ----------
def umut():
	"""Bildirimde tek umut notası (celesta), sonra 1. sahnedeki hayal temasının ilk cümlesi geri gelir.
	Yüz düşünce (4,3 sn) aynı bant durmasıyla kesilir: 1. sahneye yankı."""
	s = Song(96)
	s.program(0, 8, 95, 70, 70)    # celesta: umut notası
	s.program(1, 25, 90, 54, 40)   # çelik gitar arpej
	s.program(2, 0, 85, 70, 50)    # piyano melodi
	s.program(3, 48, 50, 64, 70)   # yaylılar
	s.note(0, 0, 3, p('E6'), 80, at=0.3, human=0)
	s.note(0, 0, 3, p('G5'), 60, at=0.3, human=0)
	t0 = 1.25
	for b, ch in enumerate(CHORDS[:3]):
		for k in range(8):
			s.note(1, 0, .5, p(ch[ARP[k]]), 54 if k % 2 else 64, at=t0 + (b * 4 + k * .5) * 60 / 96)
		for nt in ch[1:4]:
			s.note(3, 0, 4, p(nt), 34, at=t0 + b * 4 * 60 / 96)
	for beat, dur, nt in MELODY[:9]:
		s.note(2, 0, dur, p(nt), 68, at=t0 + beat * 60 / 96)
	x = render(s, 's6-umut')
	x = master(x, 0.5)
	x = fit(x, 8.0, fade_out=0.02)
	x *= gain_curve(x.shape[1], [(0, 1.0), (1.2, 0.55), (2.9, 0.7), (4.2, 0.8)])
	x = tape_stop(x, 4.35, 0.5)
	save(x, 's6-umut', -3)


if __name__ == '__main__':
	hayal()
	gercek()
	mesai()
	umut()
	print('ok', OUT)
