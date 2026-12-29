"""1. bölümün kurgusu: render alınmış sahneler + gazete yakın planları + konuşma, efekt ve müzik. 3D render gerekmez.
Kullanım: kurgu.py <sahneler> <yakın planlar> <iş klasörü> ses|goruntu"""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import signal as sg

SAHNE, YAKIN, IS, ADIM = sys.argv[1:5]
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SES = KOK + "/public/ses/"
SR, FPS = 48000, 24
os.makedirs(IS, exist_ok=True)

# (ad, kaynak, ilk kare, kare sayısı); "b" = bölümün ilk kurgusundaki kare numarası, "s" = siyah
PLAN = [
    ("saat0", "b", 1322, 44), ("gazete0", "b", 1056, 90), ("baslik", "b", 1561, 46),
    ("sokak", "b", 0, 144), ("taksi", "b", 168, 86), ("inis", "b", 254, 144), ("otel", "b", 398, 118),
    ("koridor", "b", 538, 206), ("kapi", "b", 744, 84), ("oda", "b", 872, 160),
    ("gazete", "b", 1056, 180), ("yuz", "b", 1236, 84), ("saat", "b", 1320, 84),
    ("foto", "foto", 0, 196), ("kesik", "kesik", 0, 54), ("bardak", "bardak", 0, 54),
    ("pencere", "b", 1404, 134), ("araba", "araba", 0, 58), ("yuz2", "b", 1284, 36), ("son", "s", 0, 190),
]
BAS, n = {}, 0
for ad, _, _, k in PLAN: BAS[ad] = n / FPS; n += k
KARE, SURE = n, n / FPS
B = lambda ad, s=0.: BAS[ad] + s

# konuşmalar: dosya, kaynakta baş–son, kurguda yer, mekân, düzey (dB), altyazı
SOZ = [
    ("k_ic", 0, 3.85, B("saat0", .75), "ic", -15.5, "Kendi ölüm haberimi okuduğumda\nsaat sekizi on geçiyordu."),
    ("k_ic", 4.92, 9.4, B("sokak", 5.75), "ic", -15.5, "Bavulumda bir zarf vardı.\nKuralım basitti: Ne taşıdığını sorma."),
    ("k_ic", 10.22, 12.4, B("otel", 2.1), "ic", -15.5, "Aynı otel, on yedi yıl sonra."),
    ("ihsan_bay", 0, 2.1, B("koridor", .55), "lobi", -19, "– Üç yüz yedi, Bay Keller."),
    ("k_diyalog", 0, 1.15, B("koridor", 2.95), "lobi", -19, "– Adımı söylemedim."),
    ("ihsan", 3.1, 5.05, B("koridor", 4.6), "lobi", -19, "– Öğleden sonra aramıştınız efendim."),
    ("k_diyalog", 2.62, 4.02, B("koridor", 6.95), "lobi", -19, "– Ben kimseyi aramadım."),
    ("k_ic", 13.15, 14.52, B("gazete", 1.1), "ic", -15.5, "Yarının gazetesi."),
    ("nejat", 0, 1.36, B("foto", 1.0), "hat", -23, "– Gazeteyi okudunuz mu?"),
    ("k_diyalog", 5.15, 6.11, B("foto", 2.85), "oda", -20, "– Kimsiniz?"),
    ("nejat", 2.58, 5.48, B("foto", 4.35), "hat", -23, "– Belgeyi kimseye vermeyin.\nSekiz saatiniz var."),
    ("ihsan_bay", 3.2, 5.76, B("son", 1.35), "kapi", -21, "– Bay Keller… Misafiriniz geldi."),
]


def oku(yol, bas=0., sure=None):
    k = ["ffmpeg", "-v", "error", "-ss", str(bas)] + (["-t", str(sure)] if sure else []) + ["-i", yol, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]
    return np.frombuffer(subprocess.run(k, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)


def zarf(x, g=.02, c=.02):
    a, b = int(g * SR), int(c * SR); x = x.copy()
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x


def duzey(x, db):                       # konuşulan kısmın gücüne göre
    p = np.convolve((x ** 2).mean(1), np.ones(2400) / 2400, "same"); r = np.sqrt(p[p > p.max() * .03].mean())
    return x * 10 ** (db / 20) / r


suz = lambda x, f, tip: sg.sosfilt(sg.butter(2, f, tip, fs=SR, output="sos"), x, axis=0)


def yanki(x, sn, oran, tepe):
    r = np.random.default_rng(3); m = int(sn * SR); t = np.arange(m) / SR
    h = suz(r.normal(0, 1, (m, 2)) * np.exp(-6.9 * t / sn)[:, None], tepe, "low"); h /= np.sqrt((h ** 2).sum(0))
    x = np.concatenate([x, np.zeros((m, 2))])
    return x + oran * np.stack([sg.fftconvolve(x[:, i], h[:, i])[:len(x)] for i in (0, 1)], 1)


def mekan(x, m):
    if m == "ic": return yanki(suz(x, 70, "high"), .25, .1, 3500)
    if m == "lobi": return yanki(suz(x, [110, 7500], "band"), 1.5, .34, 3200)
    if m == "oda": return yanki(suz(x, 90, "high"), .5, .22, 4000)
    if m == "kapi": return yanki(suz(x, [120, 1500], "band"), .7, .3, 1500)
    x = suz(suz(x, [380, 2900], "band"), [380, 2900], "band"); x = np.tanh(x / np.abs(x).max() * 3.2)   # telefon hattı
    return x + suz(np.random.default_rng(5).normal(0, .02, x.shape), [500, 2600], "band") * np.abs(x).max()


def miks():
    N = int((SURE + .01) * SR); yatak, efekt, soz, muzik = (np.zeros((N + SR * 4, 2)) for _ in range(4))
    def koy(iz, x, t, db=0.):
        i = int(t * SR); x = x[:len(iz) - i]; iz[i:i + len(x)] += x * 10 ** (db / 20)
    ses = oku(SAHNE + "/ses.mp3")
    # sahnelerin kendi sesi, kurguyla birlikte kesilir; ardışık kareler bölünmez
    i = 0
    while i < len(PLAN):
        j = i
        while j + 1 < len(PLAN) and PLAN[i][1] == PLAN[j + 1][1] == "b" and PLAN[j + 1][2] == PLAN[j][2] + PLAN[j][3]: j += 1
        if PLAN[i][1] == "b" and PLAN[i][0] not in ("baslik",):
            a, k = PLAN[i][2] / FPS, sum(p[3] for p in PLAN[i:j + 1]) / FPS
            x = ses[int(a * SR):int((a + k + .12) * SR)]
            koy(yatak, zarf(x, .06, .12), BAS[PLAN[i][0]], 3 if PLAN[i][0] != "yuz2" else -3)
        i = j + 1
    ic = oku(SES + "yagmur_ic.mp3")                                    # yakın planlarda oda sesi sürer
    oran = np.sqrt((ses[int(57 * SR):int(58 * SR)] ** 2).mean()) / np.sqrt((ic ** 2).mean())
    for a, b in ((B("foto"), B("pencere") + .1), (B("araba"), B("yuz2") + .1), (B("son"), B("son", 5.6))):
        m = int((b - a) * SR); koy(yatak, zarf(ic[SR:SR + m], .08, .1 if b < B("son") else 1.6) * min(oran, 1.2), a, 1)
    al = lambda ad, a, b: oku(SES + f"kurgu/{ad}.mp3", a, b - a)
    tepe = lambda x, db: x / np.abs(x).max() * 10 ** (db / 20)
    anahtar = al("anahtar", .5, 2.1); koy(efekt, yanki(tepe(zarf(anahtar, .01, .2), -17), 1.4, .3, 3500), B("koridor", -.95))
    zil = tepe(zarf(al("telefon", 0, 1.75), .005, .1), -11)
    koy(efekt, yanki(zil, .8, .25, 5000), B("saat", .7)); koy(efekt, yanki(zil, .8, .25, 5000), B("saat", 2.45))
    ahize = al("telefon", 4.75, 5.25); koy(efekt, tepe(zarf(ahize), -13), B("foto", .22))
    t = np.arange(int(3.1 * SR)) / SR; kes = B("foto", 7.3)
    tik = np.random.default_rng(1).normal(0, 1, int(.012 * SR)) * np.exp(-np.linspace(0, 6, int(.012 * SR))); koy(efekt, np.stack([tik] * 2, 1) * .09, kes)
    ton = suz(np.stack([np.sign(np.sin(2 * np.pi * 425 * t)) * .5 + np.sin(2 * np.pi * 425 * t)] * 2, 1), [380, 2400], "band") * ((t % .5) < .25)[:, None]
    koy(efekt, zarf(ton, .01, .05)[:int((B("bardak") - kes - .3) * SR)] * .014, kes + .22)       # kesik hat
    kir, dok = (oku(SES + f"kurgu/cam_{ad}.ogg") for ad in ("kirilma", "dokulme"))      # gerçek kayıt (CC0): kırılma, ardından yere saçılan parçalar
    koy(efekt, yanki(tepe(zarf(kir, .001, .08), -5), .55, .14, 9000), B("bardak") - .02); koy(efekt, yanki(tepe(zarf(dok, .02, .15), -15), .55, .14, 9000), B("bardak", .5))
    motor = suz(oku(SES + "taksi_gelis.mp3"), 420, "low"); m = motor[-int(5 * SR):]
    koy(efekt, tepe(zarf(m, 1.6, .5), -17), B("pencere", 1.6)); koy(efekt, tepe(zarf(suz(oku(SES + "kapi_kapa.mp3"), 700, "low"), .005, .2), -17), B("araba", 1.35))
    koy(efekt, yanki(zarf(tepe(al("vurus", 2.28, 3.8), -6), .004, .2), .8, .25, 3000), B("yuz2", .28))   # dosyada üçer vuruşluk üç grup var; yalnız biri
    tok = al("tokmak", 1.0, 5.0); koy(efekt, yanki(tepe(zarf(tok, .01, .2), -13), .6, .25, 5000), B("son", 4.15))
    for ad, a, b, yer, m, db, _ in SOZ: x = mekan(duzey(zarf(al(ad, a, b), .015, .05), db), m); koy(soz, duzey(x, db) if m == "hat" else x, yer)
    # müzik: sessizliğin altında; zil, kopan hat ve kapı vuruşunda tamamen susar
    mz = oku(SES + "kurgu/muzik.mp3", 1.4); mz = np.concatenate([mz, np.zeros((max(0, N - len(mz)), 2))])[:N]
    T = np.arange(N) / SR
    k = SR // 100; kare = (mz[:len(mz) // k * k] ** 2).mean(1).reshape(-1, k).mean(1); zr = np.sqrt(np.convolve(kare, np.hanning(500) / 250, "same")) + 1e-4   # çok sessiz ve çok gür yerleri yaklaştır
    mz = mz * np.interp(T, np.arange(len(zr)) * k / SR + .005, np.clip((.07 / zr) ** .6, .4, 5))[:, None]
    egri = np.interp(T, *zip((0, 0), (1.2, .8), (B("sokak"), 1), (B("koridor", -.5), 1), (B("koridor", .5), .7), (B("kapi"), .9), (B("gazete"), 1), (B("saat", .5), 1), (B("saat", 1.), .25), (B("foto"), .25), (B("foto", 2), .75),
                          (kes - .05, .95), (kes + .1, 0), (B("bardak", .6), 0), (B("pencere", .8), .9), (B("araba"), 1.15), (B("yuz2", .1), 1.15), (B("yuz2", .3), 0), (B("son", 5.9), 0), (B("son", 6.0), .0), (SURE, 0)))
    cek, duck = np.ones(N), np.ones(N)                                 # yağmur, motor ve müzik cümleden önce çekilir, bitince döner
    for _, a, b, yer, m, _, _ in SOZ:
        w = np.interp(T, (yer - .45, yer - .05, yer + b - a + .1, yer + b - a + .8), (0, 1, 1, 0)); cek = np.minimum(cek, 1 - (.84 if m == "ic" else .65) * w); duck = np.minimum(duck, 1 - .45 * w)
    muzik[:N] = suz(mz, 45, "high") * (egri * duck)[:, None] * 10 ** (-9 / 20)
    yatak[:N] *= cek[:, None]
    son = np.zeros((N, 2)); x = duzey(suz(mz[int(80 * SR):int(83.5 * SR)], 900, "low"), -27); i = int(B("son", 5.85) * SR); x = zarf(x, .02, 1.6)[:N - i]; son[i:i + len(x)] = x
    y = yatak[:N] + efekt[:N] + soz[:N] + muzik[:N] + son
    y = np.where(np.abs(y) > .75, np.sign(y) * (.75 + .2 * np.tanh((np.abs(y) - .75) / .2)), y)
    y[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))[:, None]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", IS + "/ses.wav"], input=y.astype(np.float32).tobytes(), check=True)
    lu = lambda x, a, b: 20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
    bant = lambda x: suz(x, [300, 4000], "band")
    A, C = bant(soz[:N]), bant(yatak[:N] + efekt[:N] + muzik[:N])
    for ad, a, b, yer, *_, m in SOZ: print(f"  konuşma/ortam farkı {lu(A, yer, yer + b - a) - lu(C, yer, yer + b - a):5.1f} dB  {m[:40]!r}")
    print(f"süre {SURE:.2f} sn, {KARE} kare, tepe {20 * np.log10(np.abs(y).max()):.1f} dB")
    for ad, _, _, k in PLAN: a, b = BAS[ad], BAS[ad] + k / FPS; print(f"{ad:9s} {a:6.2f}  yatak {lu(yatak, a, b):6.1f}  müzik {lu(muzik, a, b):6.1f}  efekt {lu(efekt, a, b):6.1f}  söz {lu(soz, a, b):6.1f}")


SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-"


def yazi(ad, satirlar, y, golge=True):
    im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if golge:                           # açık zeminde de okunsun
        z = Image.new("L", im.size, 0); dz = ImageDraw.Draw(z)
        for i, (m, f, b, _) in enumerate(satirlar):
            w = ImageFont.truetype(SERIF + f + ".ttf", b).getlength(m) / 2 + 34; dz.rounded_rectangle((540 - w, y + i * b * 1.28 - 12, 540 + w, y + (i + 1) * b * 1.28 + 8), 30, fill=165)
        im.putalpha(z.filter(ImageFilter.GaussianBlur(20)))
        d = ImageDraw.Draw(im)
    for m, f, b, renk in satirlar:
        ft = ImageFont.truetype(SERIF + f + ".ttf", b)
        d.text((540, y), m, fill=renk, font=ft, anchor="ma", stroke_width=3 if golge else 0, stroke_fill=(0, 0, 0, 170)); y += int(b * 1.28)
    im.save(f"{IS}/{ad}.png")


def goruntu():
    parca = [0, 144, 254, 398, 538, 709, 744, 828, 1032, 1236, 1320, 1404, 1608]
    yol = lambda a: SAHNE + ("/v2" if a in (709, 744) else "") + f"/p_{a:04d}.mp4"
    RENK = "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1"
    gir, fl, et = [], [], []
    def ekle(*k): gir.extend(k); return sum(q == "-i" for q in gir) - 1
    for ad, tur, ilk, k in PLAN:
        if tur == "b":
            a, kalan = ilk, k
            while kalan:
                p = max(q for q in parca if q <= a); s = parca[parca.index(p) + 1]; m = min(kalan, s - a)
                i = ekle("-i", yol(p)); e = f"v{len(et)}"
                ek = ",fade=out:st=1.55:d=0.35" if ad == "baslik" else ""
                fl.append(f"[{i}:v]trim=start_frame={a - p}:end_frame={a - p + m},setpts=N/{FPS}/TB,{RENK}{ek}[{e}]"); et.append(e); a += m; kalan -= m
        elif tur == "s":
            i = ekle("-f", "lavfi", "-i", f"color=black:s=1080x1920:r={FPS}:d={k / FPS + 1}"); e = f"v{len(et)}"
            fl.append(f"[{i}:v]trim=end_frame={k},setpts=N/{FPS}/TB,format=yuv420p,setsar=1[{e}]"); et.append(e)
        else:
            i = ekle("-framerate", str(FPS), "-i", f"{YAKIN}/{tur}/%04d.jpg"); e = f"v{len(et)}"
            fl.append(f"[{i}:v]trim=end_frame={k},setpts=N/{FPS}/TB,{RENK}[{e}]"); et.append(e)
    fl.append("".join(f"[{e}]" for e in et) + f"concat=n={len(et)}:v=1:a=0[k0]")
    KREM = (238, 230, 210, 255); ust = []
    for q, (_, a, b, yer, _, _, m) in enumerate(SOZ):
        yazi(f"y{q}", [(s, "Bold", 50, KREM) for s in m.split("\n")], 1430); ust.append((f"y{q}", yer - .05, yer + max(b - a, 1.3) + .35, .12))
    yazi("bolum", [("1. BÖLÜM: GAZETE", "Regular", 42, KREM)], 1165, False); ust.append(("bolum", B("baslik", .45), B("baslik", 1.9), .35))
    yazi("sonraki", [("DEVAM EDECEK", "Bold", 84, KREM), ("Gelecek bölüm: Misafir", "Regular", 46, (190, 182, 164, 255))], 860, False); ust.append(("sonraki", B("son", 5.85), SURE - .05, .35))
    for q, (ad, a, b, g) in enumerate(ust):
        i = ekle("-loop", "1", "-framerate", str(FPS), "-t", f"{b - a:.3f}", "-i", f"{IS}/{ad}.png")
        fl.append(f"[{i}:v]format=rgba,fade=in:st=0:d={g}:alpha=1,fade=out:st={b - a - g:.3f}:d={g}:alpha=1,setpts=PTS+{a:.3f}/TB[u{q}]")
        fl.append(f"[k{q}][u{q}]overlay=eof_action=pass:format=auto[k{q + 1}]")
    fl.append(f"[k{len(ust)}]format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,split[a][b]")
    ses = ekle("-i", IS + "/ses.wav")
    ort = ["-map", f"{ses}:a", "-c:v", "libx264", "-preset", "fast", "-r", str(FPS), "-frames:v", str(KARE), "-c:a", "aac", "-movflags", "+faststart"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", *gir, "-filter_complex", ";".join(fl), "-map", "[a]", *ort, "-crf", "19", "-b:a", "256k", IS + "/bolum01-kurgu.mp4",
                    "-map", "[b]", *ort, "-crf", "25", "-b:a", "192k", IS + "/bolum01-kurgu-paylasim.mp4"], check=True)


if __name__ == "__main__": {"ses": miks, "goruntu": goruntu}[ADIM]()
