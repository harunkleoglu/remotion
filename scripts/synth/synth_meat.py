# Et videosu için müzik ve ses efektleri (tamamen sentetik, telifsiz).
import numpy as np, wave, sys, os
from scipy.signal import lfilter
SR = 44100
out = sys.argv[1]
rng = np.random.default_rng(11)

def save(name, x, peak=0.9):
    x = np.asarray(x, np.float64)
    if x.ndim == 1: x = np.stack([x, x], 1)
    m = np.abs(x).max() or 1
    x = (x / m * peak * 32767).astype(np.int16)
    with wave.open(os.path.join(out, name), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
def t(d): return np.arange(int(SR * d)) / SR
def env(n, a, r):
    e = np.ones(n); A = int(a*SR); R = int(r*SR)
    if A: e[:A] = np.linspace(0, 1, A)
    if R: e[-R:] *= np.linspace(1, 0, R)
    return e
def lp(x, c):
    a = np.exp(-2*np.pi*c/SR); return lfilter([1-a], [1, -a], x)
def hp(x, c): return x - lp(x, c)
def noise(d): return rng.uniform(-1, 1, int(SR*d))

# ---------------- MÜZİK ----------------
DUR = 62.6; BPM = 90; beat = 60 / BPM; bar = beat * 4
N = int(DUR * SR); tt = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
def add(sig, start, pan=0.0, gain=1.0):
    s = int(start * SR); e = min(N, s + len(sig)); sig = sig[:e-s] * gain
    L[s:e] += sig * (1 - pan); R[s:e] += sig * (1 + pan)
def ramp(points):
    ts, vs = zip(*points); return np.interp(tt, ts, vs)

HIT = 24.68   # "Artık köftenin tam ortasında…" → müzikte değişim
RESOLVE = 49.39
def chord_at(s):
    # gerilim: Am - F - Dm - E ; değişimden sonra: Cm tonunda karanlık; çözülme: C - G - Am - F
    if s < HIT: prog = [(110.0, [0, 3, 7]), (87.31, [0, 4, 7]), (73.42, [0, 3, 7]), (82.41, [0, 4, 7])]
    elif s < RESOLVE: prog = [(65.41, [0, 3, 7]), (77.78, [0, 4, 7]), (87.31, [0, 3, 7]), (98.0, [0, 4, 7])]
    else: prog = [(110.0, [0, 3, 7]), (87.31, [0, 4, 7]), (130.81, [0, 4, 7]), (98.0, [0, 4, 7])]
    return prog[int(s / bar) % 4]

pad = np.zeros(N)
for i in range(int(DUR / bar) + 1):
    st = i * bar; root, iv = chord_at(st + 0.01); x = t(bar + 0.5); s = np.zeros(len(x))
    for k in iv:
        f = root * 2 ** (k / 12) * 2
        s += np.sin(2*np.pi*f*x + 0.25*np.sin(2*np.pi*0.2*x)) + 0.35*np.sin(2*np.pi*f*1.004*x) + 0.15*np.sin(2*np.pi*2*f*x)
    s *= env(len(x), 0.5, 0.6); a = int(st*SR); b = min(N, a+len(s)); pad[a:b] += s[:b-a]
pad = lp(pad, 1600) * ramp([(0, .4), (9, .35), (17.9, .45), (HIT, .7), (49.4, .5), (61.5, .4), (62.6, .38)])
L += pad; R += pad

# saat tıkırtısı gibi gerilim nabzı (0–9 sn) ve kalp atışı
for i in range(int(9.0 / (beat/2))):
    x = t(0.05); s = hp(noise(0.05), 3000) * np.exp(-70*x); add(s, i*beat/2, 0.4 if i % 2 else -0.4, 0.12)
# ritim (kick + hat): 9.2'den sonra, değişimde yarım tempo ağır vuruş
for i in range(int(DUR / beat)):
    st = i * beat
    if st < 9.2 or st > 61.6 or HIT - 0.6 < st < HIT: continue
    if HIT <= st < 27.7 and i % 2: continue
    x = t(0.4); k = np.sin(2*np.pi*(120*np.exp(-16*x) + 42)*x) * np.exp(-8*x)
    add(k, st, 0, 0.55 if st < HIT else 0.75)
for i in range(int(DUR / (beat/2))):
    st = i * beat / 2
    if st < 12.9 or st > 61.6 or HIT - 0.6 < st < 27.7: continue
    x = t(0.06); h = hp(noise(0.06), 6000) * np.exp(-60*x)
    add(h, st, 0.3 if i % 2 else -0.3, 0.2)
# arpej (merak) 12.9–HIT ve 27.7–49.4 ; çözülmede parlak
step = beat / 4
for i in range(int(DUR / step)):
    st = i * step
    if st < 12.9 or st > 61.6 or HIT - 0.6 < st < 27.7: continue
    root, iv = chord_at(st); k = iv[i % 3] + (12 if (i // 3) % 2 else 0)
    f = root * 2 ** (k / 12) * (8 if st >= RESOLVE else 4)
    x = t(0.2); n = (np.sin(2*np.pi*f*x) + 0.25*np.sin(2*np.pi*2*f*x)) * np.exp(-13*x)
    add(n, st, 0.4*np.sin(i), 0.14)
# bas: 17.9'dan sonra
for i in range(int(DUR / (beat*2))):
    st = i * beat * 2
    if st < 17.9 or st > 61.6 or HIT - 0.6 < st < HIT: continue
    root, _ = chord_at(st); x = t(beat*2)
    b = np.tanh(2.2*np.sin(2*np.pi*root*x)) * env(len(x), 0.01, 0.3)
    add(lp(b, 450), st, 0, 0.38)
# değişim anı: derin vuruş + ters zil
x = t(3.0); hit = np.sin(2*np.pi*(55*np.exp(-2*x)+30)*x)*np.exp(-1.6*x) + 0.4*lp(noise(3.0), 1500)*np.exp(-4*x)
add(hit, HIT, 0, 1.3)
x = t(0.6); rev = (np.sin(2*np.pi*880*x) + np.sin(2*np.pi*1320*x)) * (x/0.6)**3
add(rev, HIT - 0.6, 0, 0.35)
m = np.stack([L, R], 1)
m[-int(1.0*SR):] *= np.linspace(1, 0.35, int(1.0*SR))[:, None]
save('music.wav', m, 0.8)

# ---------------- SES EFEKTLERİ ----------------
# cızırtı (tava): yoğun çıtırtı + beyaz gürültü yatağı, 12 sn
d = 12.0; x = t(d); bed = hp(lp(noise(d), 9000), 1800) * 0.25
cr = np.zeros(len(x))
for _ in range(1600):
    p = rng.integers(0, len(x) - 400); n = rng.integers(40, 300)
    cr[p:p+n] += rng.uniform(-1, 1, n) * np.exp(-np.arange(n)/(n/4)) * rng.uniform(0.2, 1)
s = (bed + hp(cr, 1200)) * env(len(x), 0.3, 1.0); save('sizzle.wav', s, 0.7)
# bıçak: kesme (thunk) + sıyırma
x = t(0.9); s = np.sin(2*np.pi*(150*np.exp(-20*x)+60)*x)*np.exp(-14*x)
sc = hp(noise(0.9), 3000) * np.exp(-((x-0.35)**2)/0.01) * 0.5
save('knife.wav', s + sc)
# kıyma makinesi motoru
d = 4.5; x = t(d); f = 95 + 4*np.sin(2*np.pi*0.7*x)
ph = 2*np.pi*np.cumsum(f)/SR
s = (np.sign(np.sin(ph))*0.4 + np.sin(2*ph)*0.3 + lp(noise(d), 600)*0.6) * env(len(x), 0.3, 0.5)
save('grinder.wav', lp(s, 2500), 0.7)
# geri sarma (bant): perde düşüp yükselen ses
d = 1.3; x = t(d); f = 300 + 1800*np.abs(np.sin(np.pi*x/d))**0.5
ph = 2*np.pi*np.cumsum(f)/SR
s = (np.sin(ph) * 0.5 + hp(noise(d), 2500)*0.3) * (0.6 + 0.4*np.sin(2*np.pi*14*x)) * env(len(x), 0.05, 0.15)
save('rewind.wav', s, 0.6)
# gerilim vuruşu (hook)
x = t(2.2); s = np.sin(2*np.pi*(48*np.exp(-1.5*x)+32)*x)*np.exp(-1.8*x) + 0.3*np.sin(2*np.pi*(233*x + 30*x*x))*np.exp(-2*x)
save('tension.wav', s)
# mikroskop "zoom" (yükselen ton + hava)
x = t(1.4); s = (0.4*np.sin(2*np.pi*(200*x + 400*x*x)) + 0.4*lp(noise(1.4), 4000)) * (x/1.4)**2
save('zoom.wav', s, 0.7)
# pop / tık / termometre bip
x = t(0.15); save('pop.wav', np.sin(2*np.pi*1100*x)*np.exp(-38*x), 0.6)
x = t(0.18); save('beep.wav', np.sin(2*np.pi*2400*x)*env(len(x), 0.005, 0.03), 0.45)
# parıltı (çözülme)
x = t(1.6); s = sum(np.sin(2*np.pi*f*x)*np.exp(-2.4*x)*(0.6+0.4*np.sin(2*np.pi*9*x)) for f in (1318.5, 1975.5, 2637))
save('shimmer.wav', s, 0.5)
# whoosh
x = t(0.8); s = lp(noise(0.8), 2500) * np.sin(np.pi*x/0.8)**2; save('whoosh.wav', s, 0.7)
# yanlış (buzzer) ve doğru (ding)
x = t(0.5); s = np.sign(np.sin(2*np.pi*150*x))*0.4*env(len(x), 0.01, 0.1); save('wrong.wav', lp(s, 1800), 0.5)
x = t(1.0); s = (np.sin(2*np.pi*880*x)+0.6*np.sin(2*np.pi*1318.5*x))*np.exp(-5*x); save('ding.wav', s, 0.5)
print('ok')
