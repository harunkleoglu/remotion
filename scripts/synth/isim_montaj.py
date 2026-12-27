"""Yanlış isim: üç sesi (anlatıcı, Nermin Teyze, Can) sıraya dizer → voiceover.mp3 + words.json.
Kesimler yalnız sessizliklerde; hız değişmez. Çalıştır: python3 scripts/synth/isim_montaj.py"""
import json, re, subprocess
import numpy as np
D, SR, HEDEF = 'public/yanlis-isim/', 44100, -16.0
W = {  # ElevenLabs kelime hizalaması (sn), kısaltılmış: "kelime başlangıç bitiş"
 'nermin': "Ece! .08 .72|Arda! .88 1.52|Boncuk! 1.68 2.427|Hah, 2.72 3.08|Can! 3.2 3.72|O, 4 4.28|çağırınca 4.4 4.88|geliyor. 4.96 5.56|Bırak 5.874 6.08|o 6.12 6.16|köfteyi! 6.24 7.0",
 'can': "Anne, .08 .72|beni .8 .96|köpekle 1.04 1.44|mi 1.48 1.52|karıştırdın? 1.6 2.4",
 'anlatici': "Annen 0 .347|seni .4 .64|neden .72 1.01|köpeğin 1.04 1.44|adıyla 1.52 1.76|çağırıyor? 1.84 2.4|Gel, 2.8 3.28|kafasının 3.32 3.84|içine 3.88 4.16|girelim. 4.2 4.76|Aileyi 4.96 5.44|tek 5.52 5.76|bir 5.84 5.92|yumak 6 6.32|gibi 6.36 6.48|düşün. 6.56 7.36|Senin 7.44 7.68|adını 7.72 7.92|çekiyor… 8 8.8|kardeşin 8.92 9.28|geliyor, 9.36 10.08|yeğenin 10.16 10.56|geliyor. 10.64 11.28|Bin 11.52 11.68|yedi 11.76 11.92|yüzden 11.96 12.24|fazla 12.32 12.64|kişiye 12.72 13.04|sormuşlar. 13.12 13.92|İsimler 14.08 14.64|en 14.8 14.96|çok 15.04 15.2|aile 15.28 15.6|içinde 15.64 15.92|karışıyor. 16 16.72|Köpeğin 16.88 17.36|adı 17.44 17.56|da 17.6 17.68|o 17.76 17.84|yumakta. 17.92 18.4|Peki 18.8 19.04|ya 19.12 19.2|kedi? 19.24 19.6|Onunki 19.92 20.32|neredeyse 20.4 20.96|hiç 21.04 21.2|karışmıyor. 21.28 22.12|Araştırmacının 22.32 23.12|tahmini 23.2 23.68|şu: 23.76 24.4|Köpek, 24.44 24.88|adını 25.04 25.36|duyunca 25.44 25.84|geliyor. 25.92 26.4|Kedi… 26.72 27.36|sadece 27.6 28.08|duyuyor. 28.16 29|Seni 29.28 29.52|önce 29.68 30|kimin 30.08 30.32|adıyla 30.36 30.64|çağırıyorlar? 30.72 31.52|Yorumlara 31.68 32.16|yaz. 32.2 32.72",
}
# (ses, ilk kelime, son kelime, sonrasındaki ek boşluk sn)
SIRA = [('nermin', 0, 4, .10), ('anlatici', 0, 5, .10), ('can', 0, 4, .12), ('nermin', 5, 7, .22),
        ('anlatici', 6, 39, .40), ('anlatici', 40, 42, .35), ('anlatici', 43, 63, .15), ('nermin', 8, 10, .35)]

def oku(ad):
    f = D + ad + '.mp3'
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    lufs = float(re.search(r'"input_i" : "(-?[\d.]+)"', e)[1])
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    print(f'{ad}: {lufs} LUFS, {len(x)/SR:.2f} sn')
    return x * 10 ** ((HEDEF - lufs) / 20)

def sessiz(x, a, b):
    """a–b arasındaki en sessiz 20 ms'nin ortası"""
    n = int(.02 * SR); i = np.arange(int(a * SR), max(int(a * SR) + 1, int(b * SR) - n), 64)
    return (i[np.argmin([np.square(x[k:k + n]).mean() for k in i])] + n // 2) / SR

S = {k: oku(k) for k in W}
K = {k: [(p.rsplit(' ', 2)[0], float(p.rsplit(' ', 2)[1]), float(p.rsplit(' ', 2)[2])) for p in v.split('|')] for k, v in W.items()}
out, words, t = [], [], 0.0
for ad, i, j, bos in SIRA:
    x, k = S[ad], K[ad]
    a = sessiz(x, k[i - 1][2] - .15, k[i][1] + .02) if i else 0
    b = sessiz(x, k[j][2] - .15, k[j + 1][1] + .02) if j + 1 < len(k) else len(x) / SR
    p = x[int(a * SR):int(b * SR)].copy(); n = int(.008 * SR)
    p[:n] *= np.linspace(0, 1, n); p[-n:] *= np.linspace(1, 0, n)
    print(f'{ad:9s} {k[i][0]} … {k[j][0]:14s} {a:6.2f}–{b:6.2f} → {t:6.2f}  uç rms {np.sqrt((p[n:3*n]**2).mean()):.4f}/{np.sqrt((p[-3*n:-n]**2).mean()):.4f}')
    words += [{'text': w, 'type': 'word', 'start': round(max(0, s - a) + t, 3), 'end': round(min(e, b) - a + t, 3), 'who': ad} for w, s, e in k[i:j + 1]]
    out += [p, np.zeros(int(bos * SR), np.float32)]; t = sum(map(len, out)) / SR
y = np.concatenate(out)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'alimiter=limit=0.8:level=false', '-b:a', '192k', D + 'voiceover.mp3'], input=y.astype(np.float32).tobytes(), check=True)
json.dump(words, open(D + 'words.json', 'w'), ensure_ascii=False)
print(f'toplam {len(y)/SR:.2f} sn, {len(words)} kelime')
