# Hipnik sarsılma videosu: müzik + efektler (tamamen sentetik, telifsiz).
import numpy as np, wave, sys, os
from scipy.signal import lfilter, butter
SR = 44100
out = sys.argv[1]
rng = np.random.default_rng(9)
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

DUR = 38.9; N = int(DUR*SR); tt = np.arange(N)/SR
L = np.zeros(N); R = np.zeros(N)
def add(sig, start, pan=0.0, gain=1.0):
    s = int(start*SR); e = min(N, s+len(sig)); sig = sig[:e-s]*gain
    L[s:e] += sig*(1-pan); R[s:e] += sig*(1+pan)
def ramp(points):
    ts, vs = zip(*points); return np.interp(tt, ts, vs)
# ninni gibi müzik kutusu + pad (Fmaj7 - Em7 - Dm9 - Cmaj7), 72 bpm
def bell(f, d=2.0):
    x = t(d)
    s = np.sin(2*np.pi*f*x)*np.exp(-x*2.2) + 0.35*np.sin(2*np.pi*f*2.76*x)*np.exp(-x*5) + 0.2*np.sin(2*np.pi*f*5.4*x)*np.exp(-x*8)
    return s*env(len(x), 0.002, 0.2)
chords = [(174.61, [0, 4, 7, 11]), (164.81, [0, 3, 7, 10]), (146.83, [0, 3, 7, 14]), (130.81, [0, 4, 7, 11])]
beat = 60/72; bar = beat*4
pad = np.zeros(N)
for b in range(int(DUR/bar)+1):
    st = b*bar; root, iv = chords[b % 4]
    x = t(bar+0.8); s = np.zeros(len(x))
    for v in iv:
        f = root*2**(v/12)
        s += np.sin(2*np.pi*f*x) + 0.4*np.sin(2*np.pi*f*1.004*x)
    s = lp(s*env(len(x), 0.6, 0.8), 900)
    a = int(st*SR); e = min(N, a+len(s)); pad[a:e] += s[:e-a]
    pat = [0, 2, 1, 3, 2, 1, 0, 2]
    for k in range(8):
        tk = st + k*beat/2
        if tk > DUR-0.5: break
        f = root*2**(iv[pat[k]]/12)*4
        add(bell(f, 1.6), tk, 0.3*(-1)**k, 0.05)
pad *= 0.06
L += pad; R += pad
# alarm bölümünde gerilim: düşük nabız
def kick():
    x = t(0.35); return np.sin(2*np.pi*(45+60*np.exp(-x*30))*x)*np.exp(-x*10)
s = 15.4
while s < 21.5:
    add(kick(), s, 0, 0.1 + 0.08*(s-15.4)/6); s += beat/1.5
master = ramp([(0, 1), (3.0, 1), (3.05, .3), (3.7, .35), (4.2, 1), (21.45, 1), (21.5, .25), (22.4, .4), (23.0, 1), (DUR-1, 1), (DUR, .6)])
L *= master; R *= master
def reverb(x):
    y = x.copy()
    for dl, g in [(0.083, .3), (0.131, .24), (0.197, .17), (0.29, .1), (0.41, .06)]:
        n = int(dl*SR); y[n:] += x[:-n]*g
    return y
L = reverb(L); R = reverb(R)
save('music.wav', np.stack([L, R], 1), 0.8)
# irkilme: tok darbe + yatak gıcırtısı
x = t(0.8)
thud = np.sin(2*np.pi*(55+90*np.exp(-x*25))*x)*np.exp(-x*9) + lp(noise(0.8), 600)*np.exp(-x*14)*0.6
creak = np.sin(2*np.pi*(420+80*np.sin(2*np.pi*7*x))*x)*np.exp(-((x-0.18)/0.08)**2)*0.15
save('jolt.wav', thud + creak, 0.85)
# düşüş: yükselen rüzgâr
x = t(1.6)
fall = bp(noise(1.6), 300, 3000)*np.sin(np.pi*x/1.6)**1.5 + np.sin(2*np.pi*(300-180*x/1.6)*x)*np.sin(np.pi*x/1.6)*0.15
save('fall.wav', fall, 0.6)
# alarm: yumuşak iki ton
x = t(1.2)
al = (np.sin(2*np.pi*880*x)*(x < 0.25) + np.sin(2*np.pi*660*x)*((x >= 0.35) & (x < 0.6)))*np.exp(-x*1.5)
save('alarm.wav', lp(al, 3000), 0.4)
# simge belirme
x = t(0.25)
save('pop.wav', np.sin(2*np.pi*(500+400*np.exp(-x*30))*x)*np.exp(-x*20), 0.45)
# yakalama: sıcak çan
x = t(2.5)
save('catch.wav', sum(np.sin(2*np.pi*f*x)*np.exp(-x*1.6) for f in [523.3, 659.3, 784.0, 1046.5])*env(len(x), 0.03, 0.5), 0.4)
# isim kartı vuruşu
x = t(1.2)
save('hit.wav', np.sin(2*np.pi*(40+50*np.exp(-x*8))*x)*np.exp(-x*3) + hp(noise(1.2), 4000)*np.exp(-x*10)*0.2, 0.7)
print('ok')
