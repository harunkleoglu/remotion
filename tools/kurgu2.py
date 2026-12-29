"""2. bölümün kurgusu (Misafir). Önce tools/render2.sh planları, gazete_yakin.py "bogusma" karelerini üretir.
Kullanım: kurgu2.py <planlar> <yakın planlar> <iş klasörü> ses|goruntu"""
import subprocess
import numpy as np
from kurgu import ADIM, FPS, IS, KOK, SAHNE, SES, SR, YAKIN, duzey, mekan, oku, suz, yanki, yazi, zarf

# plan: (ad, plandan atlanan kare, kare sayısı); "bogusma" yakın plan, "baslik"/"son" siyah
PLAN = [("bavul", 0, 91), ("kapi", 0, 156), ("baslik", 0, 46), ("giris", 0, 168), ("karanfil", 0, 120), ("masa", 0, 132), ("kose", 0, 84), ("yuz", 0, 168),
        ("omuz", 0, 168), ("kirik", 0, 72), ("esik", 0, 216), ("kaldir", 0, 128), ("bogusma", 0, 77), ("son", 0, 96)]
BAS, n = {}, 0
for ad, _, k in PLAN: BAS[ad] = n / FPS; n += k
KARE, SURE = n, n / FPS
B = lambda ad, s=0.: BAS[ad] + s
SOZ = [
    ("k2_keller", .02, 1.4, B("kapi", .75), "ic", -15.5, "Kapıyı kilitlemiştim."),
    ("k2_albay", .02, 1.72, B("kapi", 4.45), "oda", -18.5, "– İyi akşamlar, Bay Keller."),
    ("k2_albay", 2.62, 5.55, B("giris", 3.3), "oda", -18.5, "– Telefonunuzu ben kestirdim.\nDinleniyordunuz."),
    ("k2_keller", 2.38, 5.86, B("karanfil", .7), "ic", -15.5, "Yakasında karanfil.\nBelgeyi vereceğim adam buydu."),
    ("k2_albay", 6.05, 7.3, B("masa", 1.5), "oda", -18.5, "– Belgeyi alabilir miyim?"),
    ("k2_keller", 6.38, 9.08, B("yuz", 3.2), "ic", -15.5, "On yedi yılda\nbir teslimatı bile geciktirmedim."),
    ("k2_keller", 9.52, 12.06, B("omuz", .8), "oda", -18.5, "– Belge yolda.\nSaat dörtte burada olur."),
    ("k2_albay", 8.05, 8.72, B("omuz", 4.4), "oda", -18.5, "– Dörtte…"),
    ("k2_albay", 9.2, 9.8, B("omuz", 5.75), "oda", -18.5, "– Beklerim."),
    ("k2_albay", 10.4, 12.08, B("esik", 3.1), "oda", -18, "– Boğuşma izine rastlanmadı."),
    ("k2_albay", 12.96, 13.6, B("esik", 6.1), "oda", -18, "– Güzel."),
    ("k2_keller", 12.62, 14.45, B("kaldir", 3.1), "ic", -15.5, "Gazeteyi ona göstermemiştim."),
]
tepe = lambda x, db: x / np.abs(x).max() * 10 ** (db / 20)


def adim_ani(a, b, D):
    """hareket.ts'teki yuru() ile aynı: ayakların yere bastığı anlar"""
    N = round(D / .57 + 1.5); r = .12; q = np.linspace(0, 1, 4001)
    y = np.where(q < r, q * q / (2 * r), np.where(q > 1 - r, 1 - r - (1 - q) ** 2 / (2 * r), q - r / 2)) / (1 - r)
    return [a + (b - a) * float(np.interp((k - .1) / N, y, q)) for k in range(1, N + 1)]


def miks():
    N = int((SURE + .01) * SR); yatak, efekt, soz, muzik = (np.zeros((N + SR * 4, 2)) for _ in range(4))
    def koy(iz, x, t, db=0.):
        i = int(t * SR); x = x[:len(iz) - i]; iz[i:i + len(x)] += x * 10 ** (db / 20)
    T = np.arange(N) / SR
    yag = duzey(oku(SES + "yagmur_ic.mp3", 1, 41), -31)                # oda sesi: sürekli yağmur, dikişi yumuşak
    koy(yatak, zarf(yag, 1.5, 2), 0); koy(yatak, zarf(yag, 2, 2), 39)
    st = tepe(oku(SES + "saat.mp3", 0, 12), -25)
    for t in np.arange(0, SURE, 12): koy(yatak, zarf(st), t)
    yatak[:N] *= np.interp(T, (0, B("son", .3), B("son", 3), SURE), (1, 1, .25, .1))[:, None]
    yakin = lambda x, m=.5, o=.2, tp=4000: yanki(x, m, o, tp)
    vurus = lambda: zarf(oku(SES + "kurgu/vurus.mp3", 2.28, 1.52), .004, .2)
    koy(efekt, yanki(tepe(vurus(), -8), .8, .25, 3000), B("bavul", .1))
    koy(efekt, yakin(tepe(suz(oku(SES + "kapi_kapa.mp3"), [120, 900], "band")[:int(.4 * SR)], -28)), B("bavul", 1.38))     # bavul masaya iner
    koy(efekt, yanki(tepe(zarf(oku(SES + "kurgu/anahtar.mp3", .7, 1.6), .01, .2), -13), .7, .25, 4000), B("kapi", -.2))
    koy(efekt, yanki(tepe(zarf(oku(SES + "gicirti.mp3", .1, 2.6), .05, .3), -15), .8, .25, 4500), B("kapi", 1.75))
    adim = oku(KOK + "/tools/ses/adim.mp3"); kes = [3.3, 5.06, 6.75, 5.87, 4.18]
    def yuru(anlar, db, bas=0):
        for q, t in enumerate(anlar):
            p = kes[(q + bas) % 5]; koy(efekt, yakin(tepe(zarf(adim[int((p - .05) * SR):int((p + .42) * SR)], .01, .2), db - 1.5 * (q % 2)), .6, .25), t - .05)
    yuru([B("giris", a - 13) for a in adim_ani(14.2, 17.6, 1.75)], -15)
    kapan = lambda t, db: koy(efekt, yanki(tepe(suz(oku(SES + "kapi_kapa.mp3"), 1400, "low"), db), .8, .3, 2500), t - .04)
    kapan(B("giris", 2.1), -15)
    an = [t for t in (B("kirik", a - 56) for a in adim_ani(56.6, 60.2, 1.7)) if t < B("esik")]
    yuru(an, -14, 2)
    kir, dok = (oku(SES + f"kurgu/cam_{a}.ogg") for a in ("kirilma", "dokulme"))
    basan = min(an, key=lambda t: abs(t - B("kirik", 1.45)))            # kırıklar ayakkabının altında ezilir
    koy(efekt, yakin(tepe(zarf(kir[int(.22 * SR):], .004, .1), -13), .5, .15, 9000), basan); koy(efekt, yakin(tepe(zarf(dok, .02, .2), -19), .5, .15, 9000), basan + .1)
    kapan(B("esik", 8.55), -8)
    koy(efekt, yakin(tepe(zarf(suz(oku(SES + "gicirti.mp3", .8, 1.2), 2500, "low"), .1, .3), -24)), B("esik", 7.35))
    sur = suz(np.random.default_rng(4).normal(0, 1, (int(1.5 * SR), 2)), [300, 2200], "band") * (np.sin(np.linspace(0, np.pi, int(1.5 * SR))) ** 2)[:, None]
    koy(efekt, yakin(tepe(sur, -27)), B("kaldir", 1.35))               # bavul kâğıdın üstünden kayar
    for ad, a, b, yer, m, db, _ in SOZ:
        koy(soz, duzey(mekan(duzey(zarf(oku(SES + f"kurgu/{ad}.mp3", a, b - a), .015, .05), db), m), db), yer)
    cek, duck = np.ones(N), np.ones(N)
    for _, a, b, yer, m, _, _ in SOZ:
        w = np.interp(T, (yer - .45, yer - .05, yer + b - a + .1, yer + b - a + .8), (0, 1, 1, 0)); cek = np.minimum(cek, 1 - (.7 if m == "ic" else .5) * w); duck = np.minimum(duck, 1 - .45 * w)
    yatak[:N] *= cek[:, None]
    # müzik 1. bölümle aynı parça; açıkta kalan köşede ve Albay'ın son sözünde susar
    mz = oku(SES + "kurgu/muzik.mp3", 14); mz = np.concatenate([mz, np.zeros((max(0, N - len(mz)), 2))])[:N]
    k = SR // 100; kare = (mz[:len(mz) // k * k] ** 2).mean(1).reshape(-1, k).mean(1); zr = np.sqrt(np.convolve(kare, np.hanning(500) / 250, "same")) + 1e-4
    mz = mz * np.interp(T, np.arange(len(zr)) * k / SR + .005, np.clip((.07 / zr) ** .6, .4, 5))[:, None]
    egri = np.interp(T, *zip((0, 0), (B("kapi"), .5), (B("kapi", 3.8), 1.1), (B("baslik", 1.6), 1.1), (B("giris", 1), .7), (B("masa", 1.2), .9), (B("masa", 4.5), .8), (B("kose", .15), 0), (B("yuz", .8), 0), (B("yuz", 3), .8),
                             (B("omuz", 4), .9), (B("kirik"), .9), (B("kirik", 1.2), .3), (B("esik", 2.8), .8), (B("esik", 3.05), 0), (B("esik", 8.6), 0), (B("kaldir", 2.6), .5), (B("bogusma", .2), 1.2), (B("bogusma", 3.1), 1.3), (B("son"), 0), (SURE, 0)))
    muzik[:N] = suz(mz, 45, "high") * (egri * duck)[:, None] * 10 ** (-9 / 20)
    x = zarf(duzey(suz(mz[int(60 * SR):int(63 * SR)], 900, "low"), -27), .02, 1.6); koy(muzik, x, B("son", .9))
    y = (yatak[:N] + efekt[:N] + soz[:N] + muzik[:N]) * .96
    y = np.where(np.abs(y) > .65, np.sign(y) * (.65 + .2 * np.tanh((np.abs(y) - .65) / .2)), y); y[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR))[:, None]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", IS + "/ses2.wav"], input=y.astype(np.float32).tobytes(), check=True)
    lu = lambda x, a, b: 20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
    bant = lambda x: suz(x, [300, 4000], "band"); A, C = bant(soz[:N]), bant(yatak[:N] + efekt[:N] + muzik[:N])
    for _, a, b, yer, *_, m in SOZ: print(f"  konuşma/ortam farkı {lu(A, yer, yer + b - a) - lu(C, yer, yer + b - a):5.1f} dB  {m[:40]!r}")
    print(f"süre {SURE:.2f} sn, {KARE} kare, tepe {20 * np.log10(np.abs(y).max()):.1f} dB")
    for ad, _, k in PLAN: a, b = BAS[ad], BAS[ad] + k / FPS; print(f"{ad:9s} {a:6.2f}  yatak {lu(yatak, a, b):6.1f}  müzik {lu(muzik, a, b):6.1f}  efekt {lu(efekt, a, b):6.1f}  söz {lu(soz, a, b):6.1f}")


def goruntu():
    RENK = "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1"
    gir, fl = [], []
    def ekle(*k): gir.extend(k); return sum(q == "-i" for q in gir) - 1
    for q, (ad, atla, k) in enumerate(PLAN):
        if ad in ("baslik", "son"): i, r = ekle("-f", "lavfi", "-i", f"color=black:s=1080x1920:r={FPS}:d={k / FPS + 1}"), "format=yuv420p,setsar=1"
        elif ad == "bogusma": i, r = ekle("-framerate", str(FPS), "-i", f"{YAKIN}/{ad}/%04d.jpg"), RENK
        else: i, r = ekle("-i", f"{SAHNE}/{ad}.mp4"), RENK
        if ad == "bavul": r += ",fade=in:st=0:d=0.5"
        fl.append(f"[{i}:v]trim=start_frame={atla}:end_frame={atla + k},setpts=N/{FPS}/TB,{r}[v{q}]")
    fl.append("".join(f"[v{q}]" for q in range(len(PLAN))) + f"concat=n={len(PLAN)}:v=1:a=0[k0]")
    KREM = (238, 230, 210, 255); ust = []
    for q, (_, a, b, yer, _, _, m) in enumerate(SOZ):
        yazi(f"y2_{q}", [(s, "Bold", 50, KREM) for s in m.split("\n")], 1430); ust.append((f"y2_{q}", yer - .05, yer + max(b - a, 1.1) + .35, .12))
    yazi("dizi2", [("YARININ", "Bold", 118, KREM), ("GAZETESİ", "Bold", 118, KREM)], 830, False); ust.append(("dizi2", B("baslik", .1), B("baslik", 1.88), .3))
    yazi("bolum2", [("2. BÖLÜM: MİSAFİR", "Regular", 42, KREM)], 1165, False); ust.append(("bolum2", B("baslik", .3), B("baslik", 1.88), .3))
    yazi("sonraki2", [("DEVAM EDECEK", "Bold", 84, KREM), ("Gelecek bölüm: Altı Sayfa", "Regular", 46, (190, 182, 164, 255))], 860, False); ust.append(("sonraki2", B("son", .9), SURE - .05, .35))
    for q, (ad, a, b, g) in enumerate(ust):
        i = ekle("-loop", "1", "-framerate", str(FPS), "-t", f"{b - a:.3f}", "-i", f"{IS}/{ad}.png")
        fl.append(f"[{i}:v]format=rgba,fade=in:st=0:d={g}:alpha=1,fade=out:st={b - a - g:.3f}:d={g}:alpha=1,setpts=PTS+{a:.3f}/TB[u{q}]")
        fl.append(f"[k{q}][u{q}]overlay=eof_action=pass:format=auto[k{q + 1}]")
    fl.append(f"[k{len(ust)}]format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,split[a][b]")
    ses = ekle("-i", IS + "/ses2.wav")
    ort = ["-map", f"{ses}:a", "-c:v", "libx264", "-preset", "fast", "-r", str(FPS), "-frames:v", str(KARE), "-c:a", "aac", "-movflags", "+faststart"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", *gir, "-filter_complex", ";".join(fl), "-map", "[a]", *ort, "-crf", "18", "-b:a", "256k", IS + "/bolum02.mp4",
                    "-map", "[b]", *ort, "-crf", "24", "-b:a", "192k", IS + "/bolum02-paylasim.mp4"], check=True)


if __name__ == "__main__": {"ses": miks, "goruntu": goruntu}[ADIM]()
