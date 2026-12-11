# Kolektif coşku videosu: müzik + efektler (tamamen sentetik, telifsiz).
import numpy as np, wave, sys, os
from scipy.signal import lfilter, butter
SR = 44100
out = sys.argv[1]
rng = np.random.default_rng(5)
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
def bp(x, lo, hi):
    b, a = butter(2, [lo/(SR/2), hi/(SR/2)], 'band'); return lfilter(b, a, x)
def noise(d): return rng.uniform(-1, 1, int(SR*d))

DUR = 79.8; N = int(DUR*SR); tt = np.arange(N)/SR
L = np.zeros(N); R = np.zeros(N)
def add(sig, start, pan=0.0, gain=1.0):
    s = int(start*SR); e = min(N, s+len(sig)); sig = sig[:e-s]*gain
    L[s:e] += sig*(1-pan); R[s:e] += sig*(1+pan)
def ramp(points):
    ts, vs = zip(*points); return np.interp(tt, ts, vs)

# Bölümler
NAME, RITUAL, SYNC, BIG, MONT, SCI, END = 12.9, 20.0, 28.5, 34.4, 39.0, 50.6, 65.9

# akorlar (her biri 4.0 sn): D minör karanlık → F/C aydınlık → Bb-F-C-Dm duygusal
dark = [(146.83, [0, 3, 7, 10]), (116.54, [0, 4, 7, 11]), (130.81, [0, 4, 7, 10]), (146.83, [0, 3, 7, 14])]
bright = [(174.61, [0, 4, 7, 14]), (130.81, [0, 4, 7, 11]), (116.54, [0, 4, 7, 14]), (146.83, [0, 3, 7, 10])]
bar = 4.0
nb = int(DUR/bar)+1
strings = np.zeros(N); pad = np.zeros(N)
for b in range(nb):
    st = b*bar
    prog = dark if st < MONT-0.01 else bright
    root, iv = prog[b % 4]
    x = t(bar+1.0)
    sg = np.zeros(len(x)); pd = np.zeros(len(x))
    for v in iv:
        f = root*2**(v/12)
        for dt in (-0.004, 0.0, 0.005):
            ph = 2*np.pi*f*(1+dt)*x
            sg += ((ph/(2*np.pi)) % 1.0)*2-1
        pd += np.sin(2*np.pi*f/2*x + 0.3*np.sin(2*np.pi*0.3*x))
    sg = lp(lp(sg, 1100), 1100)*env(len(x), 1.2, 1.0)
    pd = lp(pd, 600)*env(len(x), 1.0, 1.0)
    a = int(st*SR); e = min(N, a+len(sg))
    strings[a:e] += sg[:e-a]; pad[a:e] += pd[:e-a]
strings *= ramp([(0, .03), (3, .05), (NAME, .06), (18, .1), (RITUAL, .07), (SYNC, .09), (BIG, .14), (38.9, .16), (MONT, .11), (SCI, .08), (END, .1), (72.6, .16), (76, .12), (DUR, .05)])
pad *= ramp([(0, .10), (NAME, .10), (RITUAL, .08), (MONT, .10), (END, .12), (DUR, .06)])
L += strings + pad; R += strings + pad

# yumuşak davul (ritüel ve senkron bölümleri): dağınık → aynı tempo
def tom(f=70, d=0.5):
    x = t(d); return np.sin(2*np.pi*(f+40*np.exp(-x*25))*x)*np.exp(-x*7)
def kick():
    x = t(0.4); return np.sin(2*np.pi*(45+70*np.exp(-x*30))*x)*np.exp(-x*9)
# ritüel: farklı tempolarda birkaç el davulu (dağınık)
for k, (rate, f, pan) in enumerate([(1.0, 90, -0.4), (1.27, 110, 0.4), (0.83, 75, 0.0)]):
    s = RITUAL + 0.3*k
    while s < SYNC:
        g = 0.10 if s < 27 else 0.12
        add(tom(f, 0.45), s + rng.uniform(-0.03, 0.03), pan, g)
        s += 1/rate
# senkron: hepsi aynı vuruşta (1.1 Hz), giderek güçlenir
s = SYNC
while s < MONT - 0.2:
    g = 0.12 + 0.12*min(1, (s-SYNC)/6)
    add(tom(90, 0.45), s, -0.4, g); add(tom(110, 0.45), s, 0.4, g); add(kick(), s, 0, g*1.4)
    s += 1/1.1
# montaj: hafif nabız
s = MONT
while s < SCI:
    add(kick(), s, 0, 0.16)
    x = t(0.06); add(hp(noise(0.06), 5000)*np.exp(-x*60), s + 0.45, 0.3, 0.05)
    s += 1/1.1
# bilim: sadece yumuşak kalp atışı
s = SCI
while s < END:
    add(kick(), s, 0, 0.08); add(kick(), s+0.22, 0, 0.05)
    s += 1/1.1
# final: geniş, seyrek vuruşlar
s = END + 3.4
while s < 76.5:
    add(kick(), s, 0, 0.12)
    s += 2/1.1

# piyano tınıları (kanca ve final)
def piano(f, dur=2.5, bright=1.0):
    x = t(dur); s = np.zeros(len(x))
    for k, g in [(1, 1), (2, .4*bright), (3, .18*bright), (4, .08)]:
        s += g*np.sin(2*np.pi*f*k*x*(1+0.0005*k))*np.exp(-x*(1.0+k*0.7))
    return s*env(len(x), 0.003, 0.3)
for i, (at, f) in enumerate([(0.08, 587.3), (1.52, 523.3), (3.52, 440.0), (5.2, 587.3), (7.44, 698.5), (9.44, 659.3), (12.0, 440.0)]):
    add(piano(f, 3.0), at, 0.2*((-1)**i), 0.07)
for i, f in enumerate([523.3, 659.3, 784.0, 1046.5]):
    add(piano(f, 4.0), 72.63 + i*0.09, 0.25*(i-1.5), 0.08)
# başlık: derin vuruş + parıltı
x = t(3.5); boom = np.sin(2*np.pi*(30+45*np.exp(-x*5))*x)*np.exp(-x*1.4)
add(boom, 18.0, 0, 0.45)
add(boom, 41.04, 0, 0.3)
for j, f in enumerate([880, 1318.5, 1760]): add(piano(f, 3.0), 18.0+j*0.05, 0.2*(j-1), 0.06)
# "Peki neden?" öncesi kısa sessizlik
master = ramp([(0, .5), (0.6, 1), (10.9, 1), (11.1, .45), (12.7, .5), (12.95, 1), (43.9, 1), (44.2, .55), (44.9, .55), (45.3, 1), (DUR-1.4, 1), (DUR, .55)])
L *= master; R *= master
def reverb(x):
    y = x.copy()
    for dl, g in [(0.071, .3), (0.113, .24), (0.173, .18), (0.251, .12), (0.337, .08), (0.45, .05)]:
        n = int(dl*SR); y[n:] += x[:-n]*g
    return y
L = reverb(L); R = reverb(R)
save('music.wav', np.stack([L, R], 1), 0.8)

# ---------- efektler ----------
# kalabalık uğultusu (tezahürat ritmiyle dalgalanan)
def crowd(d, chant=0.0):
    x = t(d)
    s = bp(noise(d), 250, 2200)*0.8 + bp(noise(d), 600, 4000)*0.3
    am = 1 + chant*(np.maximum(0, np.sin(2*np.pi*1.6*x))**2*1.5 - 0.3)
    return s*am*env(len(x), 0.6, 0.8)
save('crowd.wav', crowd(7.5, 0.0), 0.6)
save('chant.wav', crowd(4.5, 1.0), 0.7)
# gol: kükreme
x = t(3.5)
roar = bp(noise(3.5), 200, 3000)*np.minimum(1, x/0.15)*np.exp(-np.maximum(0, x-0.8)*1.2)
save('roar.wav', roar, 0.7)
# ateş çıtırtısı
d = 7.5; fire = lp(noise(d), 500)*0.25
for i in range(int(d*14)):
    p = int(rng.uniform(0, d-0.05)*SR); n = int(0.012*SR)
    fire[p:p+n] += hp(rng.uniform(-1, 1, n), 2000)*np.exp(-np.arange(n)/SR*400)*rng.uniform(0.3, 1)
save('fire.wav', fire*env(len(fire), 0.6, 0.8), 0.5)
# daktilo tuşu
x = t(0.09)
save('type.wav', hp(noise(0.09), 1500)*np.exp(-x*70) + np.sin(2*np.pi*190*x)*np.exp(-x*60)*0.5, 0.5)
# geçiş
x = t(1.0)
save('whoosh.wav', lp(hp(noise(1.0), 300), 2500)*np.sin(np.pi*x/1.0)**2, 0.5)
# ürperti: yükselen ince parıltı
x = t(1.8)
sh = sum(np.sin(2*np.pi*f*x*(1+0.08*x))*rng.uniform(.4, 1) for f in [2093, 2637, 3136, 3520])*np.sin(np.pi*x/1.8)**2
save('shiver.wav', sh + hp(noise(1.8), 6000)*np.sin(np.pi*x/1.8)**2*0.4, 0.35)
# ışıklar sönüyor
x = t(0.9)
save('lightsoff.wav', np.sin(2*np.pi*(120-60*x)*x)*np.exp(-x*5) + lp(noise(0.9), 800)*np.exp(-x*8)*0.5, 0.6)
# halay: davul-zurna değil; sadece yumuşak davul darbesi
save('davul.wav', tom(80, 0.6) + hp(noise(0.6), 3000)*np.exp(-t(0.6)*30)*0.2, 0.6)
# kürek: su şıpırtısı
x = t(0.7)
save('splash.wav', bp(noise(0.7), 800, 5000)*np.exp(-x*7)*np.minimum(1, x/0.03), 0.45)
# kuşlar / sabah: hafif rüzgâr
x = t(3.0)
save('wind.wav', lp(hp(noise(3.0), 200), 1200)*np.sin(np.pi*x/3.0)**2, 0.4)
print('ok')
