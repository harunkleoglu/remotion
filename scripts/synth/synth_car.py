# Araba camı videosu için müzik ve ses efektleri (tamamen sentetik, telifsiz).
import numpy as np, wave, sys, os
SR = 44100
out = sys.argv[1]
rng = np.random.default_rng(7)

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
def lp(x, k):  # basit tek kutuplu alçak geçiren
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def lp_fast(x, cutoff):
    a = np.exp(-2*np.pi*cutoff/SR)
    from scipy.signal import lfilter
    return lfilter([1-a], [1, -a], x)
def noise(d): return rng.uniform(-1, 1, int(SR*d))

# ---------------- MÜZİK ----------------
DUR = 56.2
BPM = 96; beat = 60 / BPM
N = int(DUR * SR); tt = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
def add(sig, start, pan=0.0, gain=1.0):
    s = int(start * SR); e = min(N, s + len(sig)); sig = sig[:e-s] * gain
    L[s:e] += sig * (1 - pan) ; R[s:e] += sig * (1 + pan)

def ramp(points):  # [(t, v)...] → zarf
    ts, vs = zip(*points); return np.interp(tt, ts, vs)

# Kök akorlar (Dm - Bb - F - C) gizemli, sonra parlak
prog = [(146.83, [0, 3, 7]), (116.54, [0, 4, 7]), (174.61, [0, 4, 7]), (130.81, [0, 4, 7])]
bar = beat * 4
# 1) Pad: baştan sona, gizemli
pad = np.zeros(N)
for i in range(int(DUR / bar) + 1):
    root, iv = prog[i % 4]
    st = i * bar; d = bar + 0.4
    x = t(d); s = np.zeros(len(x))
    for k in iv:
        f = root * 2 ** (k / 12) * 2
        s += np.sin(2*np.pi*f*x + 0.3*np.sin(2*np.pi*0.3*x)) + 0.4*np.sin(2*np.pi*f*1.003*x)
    s *= env(len(x), 0.6, 0.6)
    a = int(st*SR); b = min(N, a+len(s)); pad[a:b] += s[:b-a]
pad = lp_fast(pad, 1800)
pad *= ramp([(0, .35), (12.8, .45), (30.6, .7), (46, .6), (54, .4), (56.2, .3)])
L += pad; R += pad

# 2) Nabız (kick) 12.8'den itibaren; açıklama anında yoğunlaşır
for i in range(int(DUR / beat)):
    st = i * beat
    if st < 12.8 or (29.9 < st < 30.6) or st > 55.2: continue
    x = t(0.35); k = np.sin(2*np.pi*(110*np.exp(-18*x) + 45)*x) * np.exp(-9*x)
    g = 0.55 if st < 30.6 else 0.8
    add(k, st, 0, g)
# 3) Hi-hat 16.7'den
for i in range(int(DUR / (beat/2))):
    st = i * beat / 2
    if st < 16.7 or (29.9 < st < 30.6) or st > 55.2: continue
    h = lp_fast(noise(0.06), 9000) - lp_fast(noise(0.06), 3000)
    h *= np.exp(-60*t(0.06))
    add(h, st, 0.3 if i % 2 else -0.3, 0.22 if st < 30.6 else 0.3)
# 4) Arpej 16.7'den (merak), açıklamadan sonra bir oktav yukarı
step = beat / 4
for i in range(int(DUR / step)):
    st = i * step
    if st < 16.7 or st > 55.0 or (29.9 < st < 30.6): continue
    root, iv = prog[int(st / bar) % 4]
    k = iv[i % 3] + (12 if (i // 3) % 2 else 0)
    f = root * 2 ** (k / 12) * (4 if st > 30.6 else 2)
    x = t(0.22); n = (np.sin(2*np.pi*f*x) + 0.3*np.sin(2*np.pi*2*f*x)) * np.exp(-12*x)
    add(n, st, 0.4*np.sin(i), 0.18 if st < 30.6 else 0.22)
# 5) Bas 23.8'den
for i in range(int(DUR / (beat*2))):
    st = i * beat * 2
    if st < 23.8 or st > 55.2 or (29.9 < st < 30.6): continue
    root, _ = prog[int(st / bar) % 4]
    x = t(beat*2); b = np.tanh(2*np.sin(2*np.pi*root/2*x)) * env(len(x), 0.01, 0.3)
    add(lp_fast(b, 500), st, 0, 0.35)
m = np.stack([L, R], 1)
m[-int(0.8*SR):] *= np.linspace(1, 0.3, int(0.8*SR))[:, None]
save('music.wav', m, 0.8)

# ---------------- SES EFEKTLERİ ----------------
# merak "sting": ters reverb benzeri yükselip kesilen ton
x = t(1.2); s = np.sin(2*np.pi*(440+600*x)*x)*0.4 + lp_fast(noise(1.2), 3000)*0.5
s *= (x/1.2)**3; s[-200:] *= np.linspace(1, 0, 200); save('sting.wav', s)
# whoosh
x = t(0.8); s = lp_fast(noise(0.8), 2500) * np.sin(np.pi*x/0.8)**2; save('whoosh.wav', s, 0.7)
# parmak gıcırtısı (cam üzerinde sürtme)
x = t(0.9); f = 900 + 250*np.sin(2*np.pi*3*x); ph = 2*np.pi*np.cumsum(f)/SR
s = (np.sin(ph) + 0.5*np.sin(2*ph) + 0.25*np.sin(3*ph)) * (0.5+0.5*np.sin(2*np.pi*3*x))**2 * env(len(x), .05, .2)
save('squeak.wav', s, 0.5)
# kapı kapanma "thunk"
x = t(0.6); s = np.sin(2*np.pi*(70*np.exp(-6*x)+40)*x)*np.exp(-10*x) + lp_fast(noise(0.6), 800)*np.exp(-25*x)
save('door.wav', s)
# fırın uğultusu
x = t(7.5); s = lp_fast(noise(7.5), 400) + 0.4*lp_fast(noise(7.5), 1500)*(0.6+0.4*np.sin(2*np.pi*1.3*x))
s *= env(len(x), 0.6, 1.0); save('furnace.wav', s, 0.7)
# metal makine darbesi
x = t(1.0); s = sum(np.sin(2*np.pi*f*x)*np.exp(-d*x) for f, d in [(220, 6), (587, 9), (1033, 12), (1690, 16)]) + lp_fast(noise(1.0), 4000)*np.exp(-40*x)
save('clank.wav', s, 0.7)
# yükselen gerilim
x = t(2.8); s = (0.5*np.sin(2*np.pi*(120*x+90*x*x)) + 0.5*lp_fast(noise(2.8), 5000)) * (x/2.8)**2.5
save('riser.wav', s)
# açıklama vuruşu (impact + parıltı)
x = t(2.5); s = np.sin(2*np.pi*(60*np.exp(-3*x)+35)*x)*np.exp(-2.2*x) + 0.35*sum(np.sin(2*np.pi*f*x) for f in (1174.7, 1568, 2349.3))*np.exp(-1.8*x)
save('reveal.wav', s)
# pop / tık
x = t(0.15); save('pop.wav', np.sin(2*np.pi*1200*x)*np.exp(-40*x), 0.6)
# parıltı
x = t(1.6); s = sum(np.sin(2*np.pi*f*x)*np.exp(-2.5*x)*(0.6+0.4*np.sin(2*np.pi*10*x)) for f in (1760, 2637, 3520))
save('shimmer.wav', s, 0.5)
# güneş "hum" (UV)
x = t(4.5); s = (np.sin(2*np.pi*220*x)+0.5*np.sin(2*np.pi*331*x)+0.3*np.sin(2*np.pi*441*x))*(0.7+0.3*np.sin(2*np.pi*0.8*x))*env(len(x), 1.0, 1.0)
save('sunhum.wav', s, 0.5)
# tıslama (sıcak cam)
x = t(1.5); s = (lp_fast(noise(1.5), 9000) - lp_fast(noise(1.5), 2500)) * env(len(x), .2, .8); save('sizzle.wav', s, 0.5)
print('ok')
