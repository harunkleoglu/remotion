# Kelimenin anlamsızlaşması: müzik ve efekt izi (tamamen sentetik, telifsiz).
# Kullanım: python3 scripts/synth/synth_kelime.py public/kelime
# Zamanlar src/Semantic/timing.ts ve Shots.tsx ile aynı olmalı.
import numpy as np, wave, sys, os, re, json
from scipy.signal import lfilter
SR = 44100
out = sys.argv[1]
rng = np.random.default_rng(7)

# --- zamanlar (timing.ts'ten okunur) ---
ts = open(os.path.join(os.path.dirname(__file__), '../../src/Semantic/timing.ts'), encoding='utf-8').read()
T = json.loads(re.search(r'export const T = (\{.*?\}) as const', ts, re.S).group(1))
VO_END = float(re.search(r'VO_END = ([\d.]+)', ts).group(1))
DUR = round((VO_END + 0.98) * 30) / 30
REPS = [2.88, 3.84, 4.8, 5.84]
SNAP = 11.75
BEAD_START, BEAD_GAP = T['neden'] + 0.5, 0.62
BEAD_N = int((T['deney'] - 0.6 - BEAD_START) // BEAD_GAP)
WEAVE_A = T['geri'] + 0.1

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
def add(buf_l, buf_r, sig, start, pan=0.0, gain=1.0):
    s = int(start * SR)
    if s >= N: return
    e = min(N, s + len(sig)); sig = sig[:e - s] * gain
    buf_l[s:e] += sig * (1 - pan); buf_r[s:e] += sig * (1 + pan)

# Pad: baştan sona tek, nefes gibi; "tuhaf"ta akortsuzlaşır, sessizlikte susar.
detune = ramp([(0, 0), (T['tuhaf'], 0), (SNAP, 1), (T['ben'], 0.4), (T['adi'], 0), (DUR, 0)])
chords = [  # (başlangıç, kök Hz, aralıklar)
    (0, 146.83, [0, 7, 10, 14]),            # Dm(add9) — merak
    (T['tuhaf'], 146.83, [0, 6, 10, 13]),   # gerilim
    (T['ben'], 130.81, [0, 7, 11, 14]),      # Cmaj9
    (T['isim'], 116.54, [0, 7, 11, 16]),     # Bbmaj
    (T['neden'], 146.83, [0, 7, 10, 14]),
    (T['deney'], 110.0, [0, 7, 10, 15]),
    (T['geri'], 130.81, [0, 4, 7, 14]),      # C(add9) — rahatlama
    (T['bozuk'], 174.61, [0, 4, 7, 11]),     # Fmaj7
    (T['kapat'], 130.81, [0, 4, 7, 14]),
    (T['yorum'], 116.54, [0, 4, 7, 14]),
    (T['takip'], 146.83, [0, 7, 10, 14]),    # başa (Dm) döner: döngü
]
pad = np.zeros(N)
for i, (st, root, iv) in enumerate(chords):
    en = chords[i + 1][0] if i + 1 < len(chords) else DUR
    x = t(en - st + 1.2); s = np.zeros(len(x))
    dd = detune[int(st * SR):int(st * SR) + len(x)]
    if len(dd) < len(x): dd = np.pad(dd, (0, len(x) - len(dd)), 'edge')
    for j, v in enumerate(iv):
        f = root * 2 ** (v / 12)
        wob = 1 + dd * 0.012 * np.sin(2 * np.pi * (0.7 + 0.31 * j) * x)
        ph = 2 * np.pi * np.cumsum(f * wob) / SR
        s += np.sin(ph) + 0.25 * np.sin(ph * 2.002)
    s = lp(lp(s, 1100), 1600) * env(len(x), 0.9, 1.2)
    a = int(st * SR); b = min(N, a + len(s)); pad[a:b] += s[:b - a]
padlvl = ramp([(0, .05), (1.5, .07), (T['tuhaf'], .08), (SNAP, .1), (T['ben'], .07), (T['sessizlik'] - 0.2, .07),
               (T['sessizlik'] + 0.9, 0.0), (T['geri'] - 0.1, 0.0), (T['geri'] + 1.2, .09), (T['yorum'], .07), (DUR, .05)])
L += pad * padlvl; R += pad * padlvl

# Piyano: seyrek notalar; sessizlikte yok; dönüşte sıcak arpej
mel_a = [(0.6, 587.33), (2.4, 440.0), (4.3, 523.25), (6.0, 466.16)]          # giriş
mel_b = [(T['ben'] + 0.2, 392.0), (T['ben'] + 1.3, 493.88), (T['isim'], 587.33), (T['isim'] + 0.08, 880.0)]
mel_c = [(T['neden'] + 0.1, 440.0), (T['degismeyen'] + 0.1, 349.23)]
mel_d = []
for k in range(14):
    st = T['deney'] + 0.25 + k * 0.58
    if st > T['sessizlik'] - 0.6: break
    mel_d.append((st, [220.0, 329.63, 261.63, 392.0][k % 4] * (1 if k % 8 < 4 else 1.122)))
mel_e = []
arp = [523.25, 659.25, 783.99, 987.77]
for k in range(40):
    st = T['geri'] + 0.05 + k * 0.42
    if st > DUR - 1.0: break
    sec = [c for c in chords if c[0] <= st][-1]
    f = sec[1] * 4 * 2 ** (sec[2][k % 4] / 12) / (2 if k % 2 else 1)
    mel_e.append((st, f))
for st, f in mel_a + mel_b + mel_c:
    add(L, R, piano(f, 3.2, 0.8), st, 0.2 * np.sin(st), 0.16)
for st, f in mel_d:
    add(L, R, piano(f, 1.6, 0.6), st, 0.3 * np.sin(st * 3), 0.09)
for k, (st, f) in enumerate(mel_e):
    g = 0.11 if st < T['yorum'] else 0.075
    add(L, R, piano(f, 2.2, 0.9), st, 0.3 * (-1) ** k, g)
# isimde yumuşak, derin vuruş
x = t(2.5); add(L, R, np.sin(2 * np.pi * (36 + 30 * np.exp(-x * 5)) * x) * np.exp(-x * 1.8), T['isim'], 0, 0.35)

L = reverb(L); R = reverb(R)
fade = ramp([(0, .55), (0.8, 1), (DUR - 1.0, 1), (DUR, .55)])
L *= fade; R *= fade
save('music.wav', L, R, 0.75)

# ================= EFEKTLER =================
FL = np.zeros(N); FR = np.zeros(N)
# oda sesi: alçak uğultu + buzdolabı vınlaması (hep, çok alçak; sessizlikte öne çıkar)
room = lp(noise(DUR), 300) * 0.5 + 0.25 * np.sin(2 * np.pi * 50 * tt) + 0.1 * np.sin(2 * np.pi * 100 * tt)
roomlvl = ramp([(0, .05), (T['tuhaf'], .05), (T['sekil'], .09), (T['ben'], .05), (T['sessizlik'], .05), (T['sessizlik'] + 0.8, .12), (T['geri'] + 0.5, .05), (DUR, .05)])
FL += room * roomlvl; FR += room * roomlvl
# "kaşık" tekrarları: her seferinde aynı, gittikçe donuklaşan tık
for i, r in enumerate(REPS):
    x = t(0.5)
    c = 1800 - i * 380
    s = (np.sin(2 * np.pi * c * x) * 0.6 + np.sin(2 * np.pi * c * 1.5 * x) * 0.3) * np.exp(-x * (14 + i * 6))
    add(FL, FR, s, r - 0.02, 0, 0.35 * (1 - i * 0.2))
# ipliğin kopması: ince "tin" + çok kısa hışırtı
x = t(2.2)
tin = (np.sin(2 * np.pi * 2637 * x) + 0.5 * np.sin(2 * np.pi * 3951 * x) * np.exp(-x * 3)) * np.exp(-x * 2.6)
tin += hp(noise(2.2), 6000) * np.exp(-x * 40) * 0.4
add(FL, FR, tin, SNAP, 0.15, 0.4)
# harflerin ayrılması: alçak, yumuşak kayma
x = t(1.6)
add(FL, FR, lp(hp(noise(1.6), 200), 1200) * np.sin(np.pi * x / 1.6) ** 2, T['sekil'] + 0.1, -0.2, 0.25)
# ürperti: arkadan geçen soğuk hava
x = t(1.8)
add(FL, FR, lp(hp(noise(1.8), 900), 3500) * np.sin(np.pi * x / 1.8) ** 2, 15.4, 0.3, 0.18)
# sinyal boncukları: aynı ton, her seferinde daha sessiz
for k in range(BEAD_N):
    x = t(0.9)
    s = np.sin(2 * np.pi * 880 * x) * np.exp(-x * 7) + 0.3 * np.sin(2 * np.pi * 1760 * x) * np.exp(-x * 11)
    add(FL, FR, s, BEAD_START + k * BEAD_GAP, 0.25 * np.sin(k), 0.3 * np.exp(-k * 0.3))
# kalem hışırtısı (deney)
st = T['deney'] + 0.2
while st < T['sessizlik'] - 0.8:
    d = 0.18 + rng.uniform(0, 0.25); x = t(d)
    s = lp(hp(noise(d), 2500), 7000) * np.sin(np.pi * x / d) ** 1.5
    add(FL, FR, s, st, 0.2, 0.12 * (1.0 if st < T['cogu'] else 0.7))
    st += d + rng.uniform(0.05, 0.25)
# yeniden örülme: yükselen parıltılar
for j in range(10):
    f = 1046.5 * 2 ** (j / 7)
    x = t(1.6)
    add(FL, FR, np.sin(2 * np.pi * f * x) * np.exp(-x * 3.5), WEAVE_A + j * 0.16, 0.3 * np.sin(j), 0.09)
FL = reverb(FL); FR = reverb(FR)
save('fx.wav', FL, FR, 0.7)
print(f'müzik + efekt: {DUR:.2f} sn, {BEAD_N} boncuk')
