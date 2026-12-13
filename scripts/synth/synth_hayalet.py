# Hayalet titreşim: müzik ve efekt izi (tamamen sentetik, telifsiz).
# Kullanım: python3 scripts/synth/synth_hayalet.py public/hayalet-titresim
# Zamanlar src/Phantom/timing.ts ve Film.tsx ile aynı olmalı.
import numpy as np, wave, sys, os, re, json
from scipy.signal import lfilter
SR = 44100
out = sys.argv[1]
rng = np.random.default_rng(11)

ts = open(os.path.join(os.path.dirname(__file__), '../../src/Phantom/timing.ts'), encoding='utf-8').read()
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
def reverb(x, wet=1.0):
    y = x.copy()
    for dl, g in [(0.067, .3), (0.109, .24), (0.171, .18), (0.243, .13), (0.331, .09), (0.457, .06), (0.61, .04)]:
        n = int(dl * SR); y[n:] += x[:-n] * g * wet
    return y
def add(bl, br, sig, start, pan=0.0, gain=1.0):
    s = int(round(start * SR))
    if s < 0: sig = sig[-s:]; s = 0
    if s >= N or len(sig) == 0: return
    e = min(N, s + len(sig)); sig = sig[:e - s] * gain
    bl[s:e] += sig * (1 - pan); br[s:e] += sig * (1 + pan)
def piano(f, dur=2.6, bright=1.0):
    x = t(dur); s = np.zeros(len(x))
    for k, g in [(1, 1), (2, .4 * bright), (3, .16 * bright), (4, .07 * bright)]:
        s += g * np.sin(2 * np.pi * f * k * x * (1 + 0.0004 * k)) * np.exp(-x * (0.9 + k * 0.7))
    return s * env(len(x), 0.004, 0.3)

# --- titreşim motoru: bzz (iki kısa darbe) ---
def motor(d, f=165.0):
    x = t(d)
    w = np.sin(2 * np.pi * f * x + 0.6 * np.sin(2 * np.pi * 31 * x))
    w += 0.5 * np.sign(np.sin(2 * np.pi * f * x)) * 0.4
    return w * env(len(x), 0.012, 0.03)
def bzz(muffled=True, d=0.32, gap=0.12, n=2):
    one = motor(d); s = np.zeros(int(SR * (n * d + (n - 1) * gap)) + 10)
    for i in range(n):
        a = int(i * (d + gap) * SR); s[a:a + len(one)] += one
    if muffled:  # kumaşın içinden: boğuk, gövdeye yakın
        return lp(lp(s, 260), 380) * 1.6
    # ahşap masada: tıkırtı + rezonans
    rattle = hp(noise(len(s) / SR), 1800) * (np.abs(s) > 0.5) * 0.35
    return lp(s, 2600) * 0.8 + lp(rattle, 5000)
def thump(g=1.0, f0=52):
    x = t(0.5)
    return np.sin(2 * np.pi * (f0 + 30 * np.exp(-x * 22)) * x) * np.exp(-x * 8) * g

# ================= MÜZİK =================
L = np.zeros(N); R = np.zeros(N)
# Gece: askıda, soğuk (Dm9/Bb) → bilim: merak → açıklama: gerilim → dönüş: sıcak çözülme (F/Bb maj) → başa (Dm)
chords = [
    (0, 73.42, [0, 7, 14, 15, 22]),          # Dm(add9)
    (T['masa'], 58.27, [0, 7, 14, 16]),      # Bb(add9)
    (T['bzz'], 73.42, [0, 7, 14, 15]),
    (T['yalniz'], 65.41, [0, 7, 14, 16]),    # C(add9): yalnız değilsin
    (T['ogrendin'], 58.27, [0, 7, 11, 14]),  # Bbmaj9
    (T['sen'], 73.42, [0, 7, 10, 15]),       # Dm7
    (T['aciklama'], 55.0, [0, 7, 13, 15]),   # A(b9) gerilim
    (T['kacirma'], 58.27, [0, 6, 10, 14]),
    (T['bekle'], 73.42, [0, 7, 14, 15]),
    (T['donus'], 58.27, [0, 7, 11, 16]),     # Bbmaj9: umut
    (T['gulumse'], 87.31, [0, 7, 11, 14, 16]),  # Fmaj9: en sıcak
    (T['yorum'], 58.27, [0, 7, 11, 14]),
    (T['takip'], 73.42, [0, 7, 14, 15, 22]), # başa (Dm): döngü
]
pad = np.zeros(N)
for i, (st, root, iv) in enumerate(chords):
    en = chords[i + 1][0] if i + 1 < len(chords) else DUR
    x = t(en - st + 1.6); s = np.zeros(len(x))
    for j, v in enumerate(iv):
        f = root * 2 ** (v / 12) * 2
        s += np.sin(2 * np.pi * f * x + 0.18 * np.sin(2 * np.pi * (0.23 + 0.07 * j) * x)) + 0.18 * np.sin(2 * np.pi * f * 2.004 * x)
    s = lp(lp(s, 900), 1300) * env(len(x), 1.2, 1.5)
    a = int(st * SR); b = min(N, a + len(s)); pad[a:b] += s[:b - a]
padlvl = ramp([(0, .06), (T['masa'], .06), (T['bzz'], .03), (T['bos'], .02), (T['yalniz'], .06), (T['ogrendin'], .07),
               (T['sen'], .08), (T['aciklama'], .06), (T['kacirma'], .07), (T['bekle'], .05), (T['donus'], .06),
               (T['gulumse'], .11), (T['yorum'], .07), (DUR, .06)])
L += pad * padlvl; R += pad * padlvl
# alt drone (gece)
drone = np.sin(2 * np.pi * 36.71 * tt) * ramp([(0, .05), (T['gulumse'], .05), (T['gulumse'] + 1, .02), (T['takip'], .02), (DUR, .05)])
L += drone; R += drone
# piyano: seyrek, gece notaları
notes = [(0.25, 587.33), (1.85, 440.0), (3.65, 523.25), (5.2, 466.16), (6.5, 440.0),
         (12.5, 392.0), (13.3, 523.25), (15.6, 659.25), (17.95, 587.33), (19.6, 466.16),
         (21.95, 440.0), (23.5, 349.23), (32.75, 587.33), (34.8, 523.25)]
for st, f in notes: add(L, R, piano(f, 3.2, 0.7), st, 0.25 * np.sin(st * 1.7), 0.11)
# gülümse: yükselen sıcak arpej, CTA boyunca sönümlenir
st = T['gulumse'] + 0.05; k = 0
while st < DUR - 1.2:
    sec = [c for c in chords if c[0] <= st][-1]
    f = sec[1] * 8 * 2 ** (sec[2][k % len(sec[2])] / 12) / (2 if k % 4 == 3 else 1)
    add(L, R, piano(f, 2.4, 0.85), st, 0.3 * (-1) ** k, 0.085 if st < T['yorum'] else 0.05)
    st += 0.52; k += 1
L = reverb(L); R = reverb(R)
fade = ramp([(0, .6), (0.8, 1), (DUR - 1.0, 1), (DUR, .6)])
L *= fade; R *= fade
save('music.wav', L, R, 0.75)

# ================= EFEKTLER =================
FL = np.zeros(N); FR = np.zeros(N)
# oda tonu: gece sessizliği (alçak uğultu + buzdolabı hissi); takımyıldızda kaybolur
room = lp(noise(DUR), 220) * 0.7 + lp(hp(noise(DUR), 300), 800) * 0.12 + 0.08 * np.sin(2 * np.pi * 50 * tt)
roomlvl = ramp([(0, .05), (T['yalniz'] - 0.1, .05), (T['yalniz'] + 0.2, .015), (T['ogrendin'] - 0.2, .015),
                (T['ogrendin'] + 0.2, .05), (DUR, .05)])
FL += room * roomlvl; FR += room * roomlvl

# hayalet titreşimler (cepte, boğuk)
ghost = [(T['beyin'] + 0.55, 1.0), (10.42, 1.3), (22.55, 0.6), (23.55, 1.0), (26.62, 0.45), (27.5, 0.45), (28.62, 0.45),
         (31.0, 1.4)] + [(x, 0.35) for x in (44.6, 46.7, 48.8, 50.9, DUR - 0.6)]
for st, g in ghost:
    add(FL, FR, bzz(True), st, -0.15, 0.32 * g)
    add(FL, FR, thump(1.0), st, 0, 0.18 * g)
# döngü: başlangıçtaki halka (t=-0.6) sesini sondan taşır; ilk karede kuyruğu
add(FL, FR, bzz(True), -0.6, -0.15, 0.32 * 0.35)
# "titreşim" (10.42) ve "yanlış alarm" (31.0): derin vuruş + tiz parıltı
for st, g in [(10.42, 1.0), (31.0, 1.2)]:
    add(FL, FR, thump(1.0, 40), st, 0, 0.45 * g)
    x = t(1.2); add(FL, FR, np.sin(2 * np.pi * 1760 * x) * np.exp(-x * 5) * 0.4, st + 0.02, 0.2, 0.08 * g)
# "Cebin boş.": nefes
x = t(0.8); add(FL, FR, lp(hp(noise(0.8), 300), 1400) * np.sin(np.pi * x / 0.8) ** 2, T['bos'] - 0.1, 0, 0.1)

# telefon masaya iniyor: ahşapta yumuşak "tok"
x = t(0.25); tok = (np.sin(2 * np.pi * 210 * x) * 0.7 + lp(noise(0.25), 1500) * 0.5) * np.exp(-x * 30)
add(FL, FR, tok, 7.93, 0.2, 0.35)
# ekran kapanıyor: küçük tık
x = t(0.03); add(FL, FR, hp(noise(0.03), 3000) * np.exp(-x * 200), 8.35, 0.2, 0.12)

# takımyıldız: her hayalet yandığında cam gibi minik nota
lit = [14.2 + k * 0.1 + (0.2 if k > 13 else 0) for k in range(20)]
scale = [587.33, 659.25, 698.46, 880.0, 1046.5, 1174.66]
for k, st in enumerate(lit):
    f = scale[k % len(scale)] * (2 if k % 5 == 4 else 1)
    x = t(1.2); s = (np.sin(2 * np.pi * f * x) + 0.25 * np.sin(2 * np.pi * f * 3.01 * x)) * np.exp(-x * 4.5)
    add(FL, FR, s, st, 0.6 * np.sin(k * 2.3), 0.035)
# yalnız: geçişte süzülen hava
x = t(1.6); add(FL, FR, lp(hp(noise(1.6), 400), 2500) * np.sin(np.pi * x / 1.6) ** 2, T['yalniz'] - 0.6, 0, 0.08)

# hızlandırılmış zaman: saat tikleri + gerçek titreşimler (kısa, boğuk)
s0 = T['ogrendin'] + 0.05
while s0 < T['sen'] - 0.2:
    x = t(0.03); add(FL, FR, hp(noise(0.03), 3500) * np.exp(-x * 180), s0, 0.35 * np.sin(s0 * 7), 0.05); s0 += 0.2
REAL = [18.3, 18.9, 19.4, 19.8, 20.15, 20.45, 20.7, 20.92, 21.12, 21.3, 21.46, 21.6]
for st in REAL: add(FL, FR, bzz(True, 0.12, 0.05, 1), st, 0.1, 0.25)

# cevapsız arama hayali: uzak, boğuk zil hayali
for st in (29.55, 30.2):
    x = t(0.45); s = (np.sin(2 * np.pi * 988 * x) + np.sin(2 * np.pi * 1319 * x)) * env(len(x), 0.01, 0.2) * np.exp(-x * 3)
    add(FL, FR, lp(s, 1200), st, 0.3, 0.05)

# bekle: kalp atışı (her 1.05 sn, çift vuruş)
x0 = 33.0
while x0 < 36.9:
    add(FL, FR, thump(1.0, 46), x0, 0, 0.28); add(FL, FR, thump(0.7, 46), x0 + 0.26, 0, 0.2); x0 += 1.05

# dönüş: GERÇEK titreşim, ahşap masada (net, tıkırtılı)
for a, b in [(37.62, 38.35), (38.75, 39.5)]:
    add(FL, FR, bzz(False, (b - a - 0.1) / 2, 0.1, 2), a, 0.2, 0.42)
# bildirim ışığı: yumuşak tek nota
add(FL, FR, piano(1174.66, 2.6, 0.5), 37.6, 0.2, 0.1)
# gülümse: sıcak nefes
x = t(2.4); add(FL, FR, lp(noise(2.4), 1000) * np.sin(np.pi * x / 2.4) ** 2, T['gulumse'], 0, 0.06)

FL = reverb(FL, 0.6); FR = reverb(FR, 0.6)
save('fx.wav', FL, FR, 0.7)
print(f'müzik + efekt: {DUR:.2f} sn')
