# Yüzük parmağı · ham sese deneme payı: üç yere sessizlik ekler (konuşma hızı değişmez), kelime zamanlarını kaydırır.
import json, subprocess, sys
import numpy as np
D = 'public/yuzuk-parmagi/'
SR = 44100
PAUSES = [(7.45, 7.75, 0.6), (16.25, 16.75, 1.7), (35.3, 35.72, 0.35)]  # arama aralığı, eklenecek sn
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', D + 'vo-ham.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
words = json.load(open(D + 'words-ham.json'))
out, last, cuts = [], 0, []
for a, b, d in PAUSES:
    n = int(.02 * SR)
    p = min(range(int(a * SR), int(b * SR), n // 4), key=lambda i: np.sqrt(np.mean(x[i:i + n] ** 2)))
    print(f'kesim {p / SR:.3f} sn, seviye {20 * np.log10(np.sqrt(np.mean(x[p:p + n] ** 2)) + 1e-9):.0f} dB, +{d} sn')
    c = p + n // 2
    f = int(.008 * SR)
    seg = x[last:c].copy(); seg[-f:] *= np.linspace(1, 0, f)
    if last: seg[:f] *= np.linspace(0, 1, f)
    out += [seg, np.zeros(int(d * SR), np.float32)]; cuts.append((c / SR, d)); last = c
seg = x[last:].copy(); seg[:f] *= np.linspace(0, 1, f); out.append(seg)
y = np.concatenate(out)
for w in words:
    m = (w['start'] + w['end']) / 2
    sh = sum(d for c, d in cuts if m > c)
    for c, d in cuts:  # kelime kesime taşıyorsa kırp
        if w['start'] < c < w['end']:
            if m < c: w['end'] = c
            else: w['start'] = c
    w['start'] = round(w['start'] + sh, 3); w['end'] = round(w['end'] + sh, 3)
json.dump(words, open(D + 'words.json', 'w'), ensure_ascii=False)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '192k', D + 'voiceover.mp3'], input=y.astype(np.float32).tobytes(), check=True)
print(f'toplam {len(y) / SR:.2f} sn')
