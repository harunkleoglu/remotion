# Kapı eşiği videosu için müzik ve efektler (tamamen sentetik, telifsiz).
import numpy as np, wave, sys, os
from scipy.signal import lfilter
SR = 44100
out = sys.argv[1]
rng = np.random.default_rng(21)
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

DUR = 55.2; N = int(DUR*SR); tt = np.arange(N)/SR
L = np.zeros(N); R = np.zeros(N)
def add(sig, start, pan=0.0, gain=1.0):
    s = int(start*SR); e = min(N, s+len(sig)); sig = sig[:e-s]*gain
    L[s:e] += sig*(1-pan); R[s:e] += sig*(1+pan)
def ramp(points):
    ts, vs = zip(*points); return np.interp(tt, ts, vs)
NAME, EXPL, SOLVE, FINAL = 8.92, 13.41, 32.79, 40.64
REMEMBER = 36.12

def piano(f, dur=2.2, bright=1.0):
    x = t(dur); s = np.zeros(len(x))
    for k, g in [(1, 1), (2, .45*bright), (3, .2*bright), (4, .1*bright), (5, .05)]:
        s += g*np.sin(2*np.pi*f*k*x*(1+0.0005*k))*np.exp(-x*(1.2+k*0.8))
    return s*env(len(x), 0.003, 0.25)

# tempo 84; 8'lik kalıp
bpm = 84; e8 = 60/bpm/2
def section(s):
    if s < SOLVE: return 'myst'
    return 'bright'
# akorlar: gizem: Am(add9) - Fmaj7 - Dm9 - E7sus ; çözüm: C - G/B - Am - F
myst = [(220.0, [0, 3, 7, 14]), (174.61, [0, 4, 7, 11]), (146.83, [0, 3, 7, 14]), (164.81, [0, 5, 7, 10])]
bright = [(261.63, [0, 4, 7, 14]), (246.94, [0, 3, 8, 15]), (220.0, [0, 3, 7, 14]), (174.61, [0, 4, 7, 11])]
bar = e8*8
nb = int(DUR/bar)+1
for b in range(nb):
    st = b*bar
    prog = myst if st < SOLVE - 0.01 else bright
    root, iv = prog[b % 4]
    # pad
    x = t(bar+0.6); s = np.zeros(len(x))
    for v in iv:
        f = root*2**(v/12)
        s += np.sin(2*np.pi*f*x+0.2*np.sin(2*np.pi*0.4*x)) + 0.3*np.sin(2*np.pi*f*1.006*x)
    s = lp(s*env(len(x), 0.5, 0.6), 1400)
    g = 0.05 if st < NAME else 0.07
    add(s, st, 0, g)
    # arpej piyano (giriş: seyrek)
    pat = [0, 2, 1, 3, 2, 1, 3, 2]
    for k in range(8):
        tt0 = st + k*e8
        if st < NAME and k % 2: continue
        if tt0 > DUR-0.3: break
        f = root*2**(iv[pat[k] % len(iv)]/12)*2
        add(piano(f, 1.8, 0.7 if prog is myst else 1.0), tt0, 0.3*(-1)**k, 0.09)
    # bas
    if st >= NAME:
        add(lp(np.sin(2*np.pi*root/2*t(bar))*env(int(SR*bar), 0.02, 0.3), 400), st, 0, 0.18)
# hafif ritim (açıklamada): yumuşak tık ve shaker
for i in range(int((DUR-EXPL)/e8)):
    st = EXPL + i*e8
    if st > DUR-0.3: break
    x = t(0.06); sh = hp(noise(0.06), 5000)*np.exp(-x*60)
    add(sh, st, 0.5 if i % 2 else -0.5, 0.04 if st < SOLVE else 0.05)
    if i % 4 == 0:
        x = t(0.25); k = np.sin(2*np.pi*(50+60*np.exp(-x*30))*x)*np.exp(-x*12); add(k, st, 0, 0.18)
# "kapı eşiği etkisi" anında yumuşak yükseliş + çan
x = tt[int((11.0)*SR):int(11.81*SR)] - 11.0
sw = lp(noise(len(x)/SR), 2500)*(x/0.81)**2*0.15
L[int(11.0*SR):int(11.0*SR)+len(sw)] += sw; R[int(11.0*SR):int(11.0*SR)+len(sw)] += sw
for j, f in enumerate([880, 1318.5, 1760]): add(piano(f, 3.0), 11.81+j*0.05, 0.2*(j-1), 0.12)
# hatırlama anı: parlak çan
for j, f in enumerate([1046.5, 1318.5, 1568, 2093]): add(piano(f, 2.5), REMEMBER+j*0.06, 0.25*(j-1.5), 0.12)
# yaylılar (testere, alçak geçiren, detune)
strings = np.zeros(N)
for b in range(nb):
    st = b*bar
    prog = myst if st < SOLVE - 0.01 else bright
    root, iv = prog[b % 4]
    x = t(bar+0.8); sg = np.zeros(len(x))
    for v in iv[:3]:
        f = root*2**(v/12)/2
        for dt in (-0.004, 0.0, 0.005):
            ph = 2*np.pi*f*(1+dt)*x
            sg += ((ph/(2*np.pi)) % 1.0)*2-1
    sg = lp(lp(sg, 900), 900)*env(len(x), 0.9, 0.8)
    a = int(st*SR); bb = min(N, a+len(sg)); strings[a:bb] += sg[:bb-a]
strings *= ramp([(0, 0.0), (2, .05), (NAME, .07), (11.8, .12), (SOLVE, .09), (36.1, .14), (FINAL, .1), (DUR, .08)])
L += strings; R += strings
# başlıkta derin, yumuşak vuruş
x = t(3.0); boom = np.sin(2*np.pi*(32+40*np.exp(-x*5))*x)*np.exp(-x*1.6)
add(boom, 11.81, 0, 0.5)
master = ramp([(0, .6), (1, 1), (7.95, 1), (8.1, .25), (8.85, .3), (9.2, 1), (DUR-1.2, 1), (DUR, .6)])
L *= master; R *= master
def reverb(x):
    y = x.copy()
    for dl, g in [(0.071, .28), (0.113, .22), (0.173, .16), (0.251, .11), (0.337, .07)]:
        n = int(dl*SR); y[n:] += x[:-n]*g
    return y
L = reverb(L); R = reverb(R)
save('music.wav', np.stack([L, R], 1), 0.8)

# ---------- efektler ----------
# ayak sesleri (yumuşak, ahşap/parke)
def step():
    x = t(0.18); return lp(noise(0.18), 900)*np.exp(-x*35) + np.sin(2*np.pi*90*x)*np.exp(-x*40)*0.6
fs = np.zeros(int(SR*2.2))
for i in range(5):
    s = step(); a = int(i*0.42*SR); fs[a:a+len(s)] += s*(0.7 + 0.3*(i % 2))
save('steps.wav', fs, 0.6)
# eşik geçişi: yumuşak hava + düşük ton
x = t(1.4)
th = lp(hp(noise(1.4), 200), 1800)*np.sin(np.pi*x/1.4)**2 + np.sin(2*np.pi*(160 - 60*x)*x)*np.sin(np.pi*x/1.4)**2*0.4
save('threshold.wav', th, 0.6)
# düşünce balonu: pop
x = t(0.3)
save('pop.wav', np.sin(2*np.pi*(600+500*np.exp(-x*30))*x)*np.exp(-x*22), 0.5)
# düşüncenin dağılması: tersine parıltı + düşen ton
x = t(1.3)
ds = np.zeros(len(x))
for f in [1568, 1318.5, 1046.5, 784]:
    ds += np.sin(2*np.pi*f*x*(1 - 0.15*x))*np.exp(-x*2.2)*rng.uniform(.5, 1)
ds += hp(noise(1.3), 5000)*np.exp(-x*5)*0.3
save('dissolve.wav', ds*env(len(x), 0.02, 0.4), 0.45)
# yumuşak geçiş
x = t(0.9)
save('whoosh.wav', lp(hp(noise(0.9), 300), 2000)*np.sin(np.pi*x/0.9)**2, 0.5)
# hafif hatırlatma "ding"
x = t(1.8)
save('ding.wav', np.sin(2*np.pi*1318.5*x)*np.exp(-x*3) + 0.5*np.sin(2*np.pi*2637*x)*np.exp(-x*5), 0.45)
# bardak/su
x = t(0.8)
gl = np.sin(2*np.pi*2350*x)*np.exp(-x*9)*0.6 + np.sin(2*np.pi*3820*x)*np.exp(-x*12)*0.3
pour = lp(hp(noise(0.8), 800), 4000)*np.exp(-((x-0.45)/0.2)**2)*0.4
save('glass.wav', gl + pour, 0.45)
# dokunma/tık (UI)
x = t(0.2)
save('click.wav', np.sin(2*np.pi*1600*x)*np.exp(-x*50) + 0.3*np.sin(2*np.pi*3200*x)*np.exp(-x*80), 0.35)
# oda ortam sesi (çok hafif)
x = t(10)
amb = lp(noise(10), 500)*0.5 + 0.1*np.sin(2*np.pi*120*x)
save('room.wav', amb*env(len(x), 1, 1), 0.3)
# niyet ışığı: yanma (yükselen yumuşak çan) ve sönme
x = t(1.6)
on = sum(np.sin(2*np.pi*f*x*(1+0.04*x))*np.exp(-x*2.4) for f in [784, 1175, 1568])*env(len(x), 0.05, 0.4)
save('orb_on.wav', on, 0.4)
off = sum(np.sin(2*np.pi*f*x*(1-0.12*x))*np.exp(-x*2.8) for f in [1568, 1175, 784])*env(len(x), 0.02, 0.5)
save('orb_off.wav', off, 0.4)
# deklanşör
x = t(0.25)
sh = hp(noise(0.25), 2000)*np.exp(-x*40) + np.sin(2*np.pi*180*x)*np.exp(-x*30)*0.5
save('shutter.wav', sh, 0.5)
print('ok')
