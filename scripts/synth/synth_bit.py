# Bit flip videosu için müzik ve ses efektleri (tamamen sentetik, telifsiz).
import numpy as np, wave, sys, os
from scipy.signal import lfilter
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
def lp(x, c):
    a = np.exp(-2*np.pi*c/SR); return lfilter([1-a], [1, -a], x)
def hp(x, c): return x - lp(x, c)
def noise(d): return rng.uniform(-1, 1, int(SR*d))

# ---------------- MÜZİK ----------------
DUR = 73.8
N = int(DUR * SR); tt = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
def add(sig, start, pan=0.0, gain=1.0):
    s = int(start * SR); e = min(N, s + len(sig)); sig = sig[:e-s] * gain
    L[s:e] += sig * (1 - pan); R[s:e] += sig * (1 + pan)
def ramp(points):
    ts, vs = zip(*points); return np.interp(tt, ts, vs)

INV, MACH, SPACE, CUT, BACK, REVEAL, FINAL = 7.29, 13.66, 33.42, 46.12, 50.91, 53.57, 61.74

# 1) karanlık drone (D minör), tüm video boyunca; uzayda genişler
d = np.zeros(N)
for f, g in [(36.71, 1), (73.42, .6), (110.0, .35), (146.83, .2), (174.61, .12)]:
    d += g * np.sin(2*np.pi*f*tt + 0.6*np.sin(2*np.pi*0.07*tt*f/36.71))
d = lp(d, 900) * ramp([(0, .0), (1.5, .5), (INV, .55), (MACH, .5), (SPACE, .8), (CUT-0.05, .9), (CUT, 0), (BACK, 0), (BACK+1.5, .35), (REVEAL, .3), (FINAL, .35), (DUR, .45)])
L += d; R += d

# 2) soruşturma: yavaş, seyrek piyano benzeri notalar (D minör)
def pluck(f, dur=2.5):
    x = t(dur); s = np.zeros(len(x))
    for k, g in [(1, 1), (2, .4), (3, .18), (4, .08)]:
        s += g * np.sin(2*np.pi*f*k*x) * np.exp(-x*(1.6+k*0.9))
    return s * env(len(x), 0.004, 0.3)
notes = [(INV+0.2, 293.66), (INV+1.6, 349.23), (INV+3.0, 440.0), (INV+4.4, 415.3), (INV+5.6, 349.23)]
for st, f in notes: add(pluck(f), st, -0.2, 0.22)

# 3) makinenin içi: giderek yoğunlaşan elektronik arpej (16'lık), filtre açılır
bpm = 100; s16 = 60/bpm/4
arp = [146.83, 220.0, 293.66, 349.23, 293.66, 220.0, 174.61, 220.0]
n = int((SPACE - MACH) / s16)
for i in range(n):
    st = MACH + i*s16; prog = i / n
    f = arp[i % 8] * (1 if (i//32) % 2 == 0 else 1.1225)
    x = t(s16*0.9)
    s = np.sign(np.sin(2*np.pi*f*x)) * np.exp(-x*18)
    s = lp(s, 500 + 2600*prog)
    add(s, st, 0.3 if i % 2 else -0.3, 0.05 + 0.08*prog)
# düşük frekanslı nabız (kalp atışı gibi) — ses: "düşük frekanslı elektronik sesler"
for i in range(int((SPACE - MACH) / (60/bpm))):
    st = MACH + i*60/bpm; x = t(0.35); prog = i*60/bpm/(SPACE-MACH)
    s = np.sin(2*np.pi*(55*np.exp(-x*6)+38)*x) * np.exp(-x*9)
    add(s, st, 0, 0.25 + 0.3*prog)

# 4) uzay: geniş pad + yükseliş
pad = np.zeros(N)
chords = [(SPACE, [146.83, 220.0, 293.66, 349.23]), (SPACE+3.2, [116.54, 174.61, 233.08, 293.66]), (SPACE+6.4, [130.81, 196.0, 261.63, 329.63]), (SPACE+9.6, [110.0, 164.81, 220.0, 277.18])]
for st, fs in chords:
    x = t(3.6); s = np.zeros(len(x))
    for f in fs: s += np.sin(2*np.pi*f*x + 0.3*np.sin(2*np.pi*0.3*x)) + 0.3*np.sin(2*np.pi*f*1.005*x)
    s *= env(len(x), 0.8, 0.8); a = int(st*SR); b = min(N, a+len(s)); pad[a:b] += s[:b-a]
pad = lp(pad, 2200)
pad[int(CUT*SR):] = 0
L += pad*0.35; R += pad*0.35
# uzayda yükselen gerilim (kesilmeden hemen önce zirve)
x = tt[int((CUT-4)*SR):int(CUT*SR)] - (CUT-4)
rise = lp(noise(4)[:len(x)], 3000) * (x/4)**2 * 0.5 + np.sin(2*np.pi*(80+200*(x/4)**2)*x) * (x/4)**2 * 0.25
L[int((CUT-4)*SR):int(CUT*SR)] += rise; R[int((CUT-4)*SR):int(CUT*SR)] += rise

# 5) gerçeğin ortaya çıkışı: keşif melodisi (F majör -> D minör -> Bb -> C)
prog = [(174.61, [0, 4, 7]), (146.83, [0, 3, 7]), (116.54, [0, 4, 7]), (130.81, [0, 4, 7])]
bar = 2.2
k = 0; st = REVEAL
while st < DUR:
    root, iv = prog[k % 4]; x = t(bar + 0.6); s = np.zeros(len(x))
    for v in iv:
        f = root * 2**(v/12) * 2
        s += np.sin(2*np.pi*f*x) + 0.3*np.sin(2*np.pi*f*2.002*x) + 0.25*np.sin(2*np.pi*f*0.5*x)
    s *= env(len(x), 0.4, 0.6)
    gain = 0.28 if st < FINAL else 0.18
    a = int(st*SR); b = min(N, a+len(s)); L[a:b] += lp(s, 2600)[:b-a]*gain; R[a:b] += lp(s, 2600)[:b-a]*gain
    # melodik çanlar
    if st < FINAL + 6:
        for j, m in enumerate([7, 12, 11, 7] if k % 2 == 0 else [4, 7, 9, 7]):
            add(pluck(root*2**((iv[0]+m)/12)*4, 1.6), st + j*bar/4, 0.3*(-1)**j, 0.12 if st < FINAL else 0.08)
    st += bar; k += 1

# yumuşak uzunluk sonu: son 1 sn hafif düş
L *= ramp([(0, 1), (DUR-1.0, 1), (DUR, .7)]); R *= ramp([(0, 1), (DUR-1.0, 1), (DUR, .7)])
# yankı
def reverb(x):
    y = x.copy()
    for dl, g in [(0.083, .3), (0.131, .22), (0.197, .16), (0.271, .1)]:
        n = int(dl*SR); y[n:] += x[:-n]*g
    return y
L = reverb(L); R = reverb(R)
save('music.wav', np.stack([L, R], 1), 0.8)

# ---------------- EFEKTLER ----------------
x = t(12)
hum = 0.5*np.sin(2*np.pi*50*x) + 0.25*np.sin(2*np.pi*100*x) + 0.08*np.sin(2*np.pi*15734/4*x) * 0.2 + 0.06*hp(noise(12), 6000)
save('crt_hum.wav', lp(hum, 4000) * env(len(x), 0.5, 0.5), 0.5)

# CRT/klavye tıkırtıları
k = np.zeros(int(SR*3))
for i, st in enumerate(np.cumsum(rng.uniform(0.08, 0.22, 14))):
    if st > 2.8: break
    xx = t(0.04); c = (hp(noise(0.04), 1500)*0.6 + np.sin(2*np.pi*rng.uniform(1800, 2600)*xx)*0.4) * np.exp(-xx*160)
    a = int(st*SR); k[a:a+len(c)] += c * rng.uniform(.6, 1)
save('keys.wav', k, 0.7)

# derin bas vuruşu (sinematik)
x = t(3.5)
boom = np.sin(2*np.pi*(28 + 60*np.exp(-x*5))*x) * np.exp(-x*1.4) + lp(noise(3.5), 200)*np.exp(-x*6)*0.6
save('boom.wav', boom, 0.95)

# yağmur
x = t(9)
rain = lp(hp(noise(9), 400), 5000) * 0.6
for st in rng.uniform(0, 8.9, 260):
    xx = t(0.02); dr = hp(noise(0.02), 2500) * np.exp(-xx*300); a = int(st*SR); rain[a:a+len(dr)] += dr*rng.uniform(.2, .6)
save('rain.wav', rain * env(len(x), 1, 1.5), 0.6)

# yumuşak geçiş sesi
x = t(1.1)
wh = lp(hp(noise(1.1), 300), 2200) * np.sin(np.pi*x/1.1)**2
save('whoosh.wav', wh, 0.6)

# makro dalış: yükselen elektronik
x = t(2.2)
dive = np.sin(2*np.pi*(80*x + 300*x**2)) * (x/2.2) * env(len(x), 0.05, 0.3) * 0.6 + lp(noise(2.2), 1500)*(x/2.2)**2*0.4
save('dive.wav', dive, 0.6)

# elektronik titreşim (bellek)
x = t(4)
el = np.zeros(len(x))
for st in np.arange(0, 3.8, 0.16):
    xx = t(0.06); c = np.sin(2*np.pi*rng.choice([880, 1320, 1760, 2640])*xx)*np.exp(-xx*60); a = int(st*SR); el[a:a+len(c)] += c*rng.uniform(.3, .8)
el += 0.3*np.sin(2*np.pi*60*x)*np.sin(2*np.pi*3*x)
save('elec.wav', el*env(len(x), 0.2, 0.6), 0.5)

# "ding" benzeri sayı artışı uyarısı (CRT bip)
x = t(0.5)
save('beep.wav', np.sign(np.sin(2*np.pi*1000*x))*0.3*env(len(x), 0.005, 0.05)*(x < 0.18), 0.4)

# kozmik parıltı
x = t(4)
sh = np.zeros(len(x))
for f in [1046.5, 1318.5, 1568, 2093, 2637]:
    sh += np.sin(2*np.pi*f*x + rng.uniform(0, 6))*np.exp(-x*0.8)*np.sin(2*np.pi*rng.uniform(3, 6)*x)**2
save('shimmer.wav', sh*env(len(x), 0.6, 1.5), 0.45)

# parçacık sağanağı (rüzgar + dağılan çıtırtılar)
x = t(5)
sw = lp(hp(noise(5), 200), 1500)*np.sin(np.pi*x/5)
for st in rng.uniform(0.3, 4.5, 90):
    xx = t(0.03); c = hp(noise(0.03), 3000)*np.exp(-xx*200); a = int(st*SR); sw[a:a+len(c)] += c*rng.uniform(.1, .4)
save('shower.wav', sw, 0.6)

# hızlı iniş (atmosferden yeryüzüne)
x = t(3)
dn = lp(hp(noise(3), 150), 900)*(x/3)**1.5 + np.sin(2*np.pi*(400 - 300*x/3)*x)*0.2*(x/3)
save('descent.wav', dn*env(len(x), 0.1, 0.25), 0.6)

# bit flip: tek tık + yumuşak elektrik
x = t(1.6)
fl = np.sin(2*np.pi*2400*x)*np.exp(-x*40)*0.6 + np.sin(2*np.pi*(1200 + 600*np.exp(-x*8))*x)*np.exp(-x*4)*0.4 + hp(noise(1.6), 4000)*np.exp(-x*25)*0.3
save('flip.wav', fl, 0.7)

# yumuşak düğme (minimal UI)
x = t(0.25)
save('click.wav', np.sin(2*np.pi*1500*x)*np.exp(-x*45) + 0.4*np.sin(2*np.pi*3000*x)*np.exp(-x*70), 0.4)
print('ok')
