# Alarmdan önce uyanmak: müzik ve efekt izi (tamamen sentetik, telifsiz).
# Kullanım: python3 scripts/synth/synth_alarm.py public/alarm-oncesi
# Zamanlar src/Wake/timing.ts ve Shots.tsx ile aynı olmalı.
import numpy as np, wave, sys, os, re, json
from scipy.signal import lfilter
SR = 44100
out = sys.argv[1]
rng = np.random.default_rng(7)

# --- zamanlar (timing.ts'ten okunur) ---
ts = open(os.path.join(os.path.dirname(__file__), '../../src/Wake/timing.ts'), encoding='utf-8').read()
T = json.loads(re.search(r'export const T = (\{.*?\}) as const', ts, re.S).group(1))
VO_END = float(re.search(r'VO_END = ([\d.]+)', ts).group(1))
DUR = round((VO_END + 0.98) * 30) / 30

N = int(DUR * SR); tt = np.arange(N) / SR
def t(d): return np.arange(int(SR * d)) / SR
def env(n, a, r):
    e = np.ones(n); A = int(a * SR); R = int(r * SR)
    if A: e[:A] = np.linspace(0, 1, A)
    if R: e[-R:] *= np.linspace(1, 0, R)
    return e
def lp(x, c):
    a = np.exp(-2 * np.pi * c / SR); return lfilter([1 - a], [1, -a], x)
def hp(x, c): return x - lp(x, c)
def noise(d): return rng.uniform(-1, 1, int(SR * d))
def ramp(points):
    a, b = zip(*points); return np.interp(tt, a, b)
def save(name, L, R, peak):
    x = np.stack([L, R], 1); m = np.abs(x).max() or 1
    x = (x / m * peak * 32767).astype(np.int16)
    with wave.open(os.path.join(out, name), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
def reverb(x):
    y = x.copy()
    for dl, g in [(0.067, .3), (0.109, .24), (0.171, .18), (0.243, .13), (0.331, .09), (0.457, .06)]:
        n = int(dl * SR); y[n:] += x[:-n] * g
    return y
def piano(f, dur=2.6, bright=1.0):
    x = t(dur); s = np.zeros(len(x))
    for k, g in [(1, 1), (2, .4 * bright), (3, .16 * bright), (4, .07 * bright)]:
        s += g * np.sin(2 * np.pi * f * k * x * (1 + 0.0004 * k)) * np.exp(-x * (0.9 + k * 0.7))
    return s * env(len(x), 0.004, 0.3)


# ================= MÜZİK =================
L = np.zeros(N); R = np.zeros(N)
def add(bl, br, sig, start, pan=0.0, gain=1.0):
    s = int(start * SR)
    if s >= N or s < 0: return
    e = min(N, s + len(sig)); sig = sig[:e - s] * gain
    bl[s:e] += sig * (1 - pan); br[s:e] += sig * (1 + pan)

# Akorlar: gece (soğuk, askıda) → şafak (sıcak, açık) → itiraf (sade) → kapanış (en sıcak) → başa dönüş
chords = [
    (0, 110.0, [0, 7, 14, 15]),            # Am(add9) gece
    (T['tesaduf'], 98.0, [0, 7, 10, 14]),
    (T['ben'], 87.31, [0, 7, 11, 14]),     # Fmaj9
    (T['deney'], 110.0, [0, 7, 14, 15]),
    (T['hormon'], 130.81, [0, 7, 11, 14]), # Cmaj9: şafak
    (T['iceride'], 87.31, [0, 4, 7, 14]),  # F(add9)
    (T['sessiz'], 130.81, [0, 4, 7, 11]),
    (T['saat'], 98.0, [0, 4, 7, 14]),      # G(add9)
    (T['durust'], 110.0, [0, 3, 7, 10]),   # Am7 itiraf
    (T['akilda'], 87.31, [0, 4, 7, 11]),
    (T['kapanis'], 130.81, [0, 4, 7, 14]), # C(add9) en sıcak
    (T['yorum'], 87.31, [0, 4, 7, 14]),
    (T['takip'], 110.0, [0, 7, 14, 15]),   # başa (Am): döngü
]
pad = np.zeros(N)
for i, (st, root, iv) in enumerate(chords):
    en = chords[i + 1][0] if i + 1 < len(chords) else DUR
    x = t(en - st + 1.4); s = np.zeros(len(x))
    for j, v in enumerate(iv):
        f = root * 2 ** (v / 12) * 2
        s += np.sin(2 * np.pi * f * x + 0.15 * np.sin(2 * np.pi * (0.3 + 0.1 * j) * x)) + 0.22 * np.sin(2 * np.pi * f * 2.003 * x)
    s = lp(lp(s, 1300), 1700) * env(len(x), 1.0, 1.3)
    a = int(st * SR); b = min(N, a + len(s)); pad[a:b] += s[:b - a]
padlvl = ramp([(0, .05), (T['tesaduf'], .06), (T['hormon'], .06), (T['iceride'], .09), (T['saat'], .08),
               (T['durust'], .05), (T['akilda'], .03), (T['kapanis'], .1), (T['yorum'], .07), (DUR, .05)])
L += pad * padlvl; R += pad * padlvl
# Piyano: seyrek; şafakta yükselen arpej
notes = [(0.3, 659.25), (2.05, 523.25), (3.3, 493.88), (5.4, 440.0), (6.6, 523.25), (9.15, 698.46), (10.6, 659.25)]
for st, f in notes: add(L, R, piano(f, 3.2, 0.8), st, 0.25 * np.sin(st), 0.14)
k = 0
st = T['hormon'] + 0.1
while st < T['durust'] - 0.4:
    sec = [c for c in chords if c[0] <= st][-1]
    f = sec[1] * 4 * 2 ** (sec[2][k % 4] / 12) / (2 if k % 3 == 2 else 1)
    add(L, R, piano(f, 2.2, 0.85), st, 0.3 * (-1) ** k, 0.07 + 0.03 * min(1, (st - T['hormon']) / 8))
    st += 0.48; k += 1
st = T['kapanis'] + 0.1; k = 0
while st < DUR - 1.0:
    sec = [c for c in chords if c[0] <= st][-1]
    f = sec[1] * 4 * 2 ** (sec[2][k % 4] / 12)
    add(L, R, piano(f, 2.4, 0.9), st, 0.3 * (-1) ** k, 0.1 if st < T['yorum'] else 0.065)
    st += 0.5; k += 1
L = reverb(L); R = reverb(R)
fade = ramp([(0, .55), (0.8, 1), (DUR - 1.0, 1), (DUR, .55)])
L *= fade; R *= fade
save('music.wav', L, R, 0.75)

# ================= EFEKTLER =================
FL = np.zeros(N); FR = np.zeros(N)
# oda: alçak uğultu + uzak şehir; hafıza duvarında azalır
room = lp(noise(DUR), 260) * 0.6 + lp(hp(noise(DUR), 400), 900) * 0.15
FL += room * 0.06; FR += room * 0.06
# saatin iki noktası: çok hafif elektrik tıkırtısı (saat çekimlerinde)
for a, b in [(T['alarm'], T['uyanik']), (T['saat'], T['durust'])]:
    s0 = a
    while s0 < b:
        x = t(0.03); add(FL, FR, hp(noise(0.03), 4000) * np.exp(-x * 160), s0, 0.4, 0.05); s0 += 0.5
# göz kırpma: yumuşak nefes
x = t(0.9); add(FL, FR, lp(hp(noise(0.9), 300), 1500) * np.sin(np.pi * x / 0.9) ** 2, 4.2, 0, 0.12)
# "sanki": kalp atışı gibi iki vuruş
for st, g in [(7.55, 0.5), (8.05, 0.35)]:
    x = t(0.4); add(FL, FR, np.sin(2 * np.pi * (48 + 25 * np.exp(-x * 20)) * x) * np.exp(-x * 9), st, 0, g)
# araştırma: zamanın geri sarılması (ters vınlama) + ileri akan hafif tikler
x = t(1.0); rw = lp(hp(noise(1.0), 500), 4000) * (x / 1.0) ** 2 * np.sin(np.pi * x / 1.0)
add(FL, FR, rw, T['deney'], -0.2, 0.25)
s0 = T['deney'] + 1.0
while s0 < T['hormon'] - 0.1:
    x = t(0.04); add(FL, FR, np.sin(2 * np.pi * 2400 * x) * np.exp(-x * 120), s0, 0.3 * np.sin(s0 * 5), 0.06); s0 += 0.25
# şafak: yumuşak yükselen nefes
x = t(3.0); add(FL, FR, lp(noise(3.0), 1200) * np.sin(np.pi * x / 3.0) ** 2, T['hormon'] + 0.2, 0, 0.12)
# her gün aynı nota
for d in range(7):
    x = t(1.0); add(FL, FR, np.sin(2 * np.pi * 1046.5 * x) * np.exp(-x * 4) + 0.3 * np.sin(2 * np.pi * 2093 * x) * np.exp(-x * 7), T['saat'] + 0.3 + d * 0.6, 0.25 * np.sin(d), 0.14)
# hafıza duvarı: boğuk, üst üste alarmlar (alçak), sönerken azalır
beep = np.zeros(N)
for i in range(9):
    f = 1800 + rng.uniform(-300, 400); ph = rng.uniform(0, 0.25); s0 = T['durust'] + ph
    while s0 < T['akilda'] - 0.3:
        x = t(0.09); b = np.sign(np.sin(2 * np.pi * f * x)) * env(len(x), 0.005, 0.02)
        a = int(s0 * SR); e = min(N, a + len(b)); beep[a:e] += b[:e - a] * 0.3
        s0 += 0.24 if (int((s0 - T['durust']) / 0.24) % 4) != 3 else 0.5
beep = lp(lp(beep, 1600), 2200) * ramp([(T['durust'], 0), (T['durust'] + 0.4, 1), (T['unutma'] + 0.5, 1), (T['akilda'] - 0.3, 0), (DUR, 0)])
FL += beep * 0.5; FR += beep * 0.5
# tek sıcak nota
x = t(3.0); add(FL, FR, piano(783.99, 3.0, 0.6), T['akilda'] + 0.1, 0, 0.3)
# kapanışta göz açılırken parıltı
for j in range(6):
    x = t(1.4); add(FL, FR, np.sin(2 * np.pi * 1318.5 * 2 ** (j / 6) * x) * np.exp(-x * 4), T['kapanis'] + 3.0 + j * 0.08, 0.3 * np.sin(j), 0.06)
FL = reverb(FL); FR = reverb(FR)
save('fx.wav', FL, FR, 0.7)
print(f'müzik + efekt: {DUR:.2f} sn')
