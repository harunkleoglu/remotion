"""Otel içi sesleri kurguya oturtur: adımlar yürüyüşle, kapı gıcırtısı ve saat tek tek duyulur düzeyde.
Çalıştırma: python3 tools/ses_uret.py (ffmpeg ve numpy gerekir)"""
import os, subprocess
import numpy as np

KOK = os.path.join(os.path.dirname(__file__), "..")
HAM, SES = os.path.join(KOK, "tools/ses"), os.path.join(KOK, "public/ses")
SR = 44100

def oku(y):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", y, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()

def yaz(ad, a, tepe):
    a = a * (10 ** (tepe / 20) / np.abs(a).max())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "192k", os.path.join(SES, ad + ".mp3")], input=a.astype(np.float32).tobytes(), check=True)

def hizli(q, r=0.12):  # hareket.ts ile aynı eğri
    q = np.clip(q, 0, 1)
    return np.where(q < r, q * q / (2 * r), np.where(q > 1 - r, 1 - r - (1 - q) ** 2 / (2 * r), q - r / 2)) / (1 - r)

def al(a, b, s):
    p = a[int(b * SR):int((b + s) * SR)].copy()
    n = int(0.008 * SR); p[:n] *= np.linspace(0, 1, n)
    n = int(0.15 * SR); p[-n:] *= np.linspace(1, 0, n) ** 2
    return p

def adimlar(ad, a, b, yol, bas):
    ham = oku(os.path.join(HAM, "adim.mp3"))
    parca = [al(ham, x, 0.48) for x in (0.54, 3.29, 4.09, 5.04, 6.79)]
    parca = [p / np.abs(p).max() for p in parca]
    N = int(yol / 0.57 + 1.5 + 0.5); t = np.linspace(a, b, 20000); s = N * hizli((t - a) / (b - a))
    o = np.zeros(int((b - bas + 1) * SR)); z = []
    for n in range(1, N + 1):
        tn = float(np.interp(n - 0.1, s, t))
        if tn < bas + 0.05: continue
        i = int((tn - bas - 0.01) * SR); p = parca[n * 2 % 5] * (0.8 + 0.2 * (n % 3) / 2) * (0.55 if n == N else 1)
        o[i:i + len(p)] += p; z.append(round(tn, 2))
    yaz(ad, o, -6); print(ad, z)

adimlar("adim_koridor", 21.8, 29.6, 5.35, 22.4)
adimlar("adim_oda", 37.0, 41.7, 3.3, 34.5)
for ad, tepe in (("gicirti", -10), ("saat", -8)):
    ham = os.path.join(HAM, ad + ".mp3")
    yaz(ad, oku(ham), tepe)

# pencerenin ardından gelen boğuk yağmur
y = oku(os.path.join(SES, "yagmur.mp3")); y = y[int(0.5 * SR):-int(0.5 * SR)]
g = 2 * SR; w = np.sqrt(np.linspace(0, 1, g)); o = y
while len(o) < 44 * SR:
    o = np.concatenate([o[:-g], o[-g:] * w[::-1] + y[:g] * w, y[g:]])
o = o[:44 * SR]; F = np.fft.rfft(o); f = np.fft.rfftfreq(len(o), 1 / SR)
yaz("yagmur_ic", np.fft.irfft(F / (1 + (f / 650) ** 2), len(o)), -12)
