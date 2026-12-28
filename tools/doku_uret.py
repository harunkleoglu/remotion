"""Sahnedeki tüm PBR dokularını prosedürel olarak üretir (telifsiz).
Kullanım: python3 tools/doku_uret.py   -> public/textures/
Gerekenler: numpy, pillow, scipy"""
import os
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as nd

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "textures")
N = 1024


def fnoise(seed, beta, n=N, lo=1, hi=1e9, ax=1.0, ay=1.0):
    """1/f^beta spektral gürültü: kusursuz döşenir. 0..1"""
    r = np.random.default_rng(seed)
    fx, fy = np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n)
    f = np.hypot(fx * ax, fy * ay)
    a = np.where((f >= lo) & (f <= hi), 1 / np.maximum(f, 1) ** beta, 0)
    z = np.fft.ifft2(np.fft.fft2(r.standard_normal((n, n))) * a).real
    z = (z - z.mean()) / z.std()
    return np.clip(z * 0.18 + 0.5, 0, 1)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mix(a, b, t):
    if np.ndim(t) == 2:
        t = t[..., None]
    return np.asarray(a) * (1 - t) + np.asarray(b) * t


def save(name, a, q=90):
    a = np.clip(a, 0, 1)
    Image.fromarray((a * 255 + 0.5).astype(np.uint8)).save(f"{OUT}/{name}.jpg", quality=q, subsampling=0)


def normal(name, h, s):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * s
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * s
    n = np.stack([-dx, dy, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    save(name, n * 0.5 + 0.5, 93)


def cells(seed, count, n=N):
    """Döşenebilir Voronoi: (F1, F2, kimlik)"""
    from scipy.spatial import cKDTree
    r = np.random.default_rng(seed)
    p = r.random((count, 2)) * n
    q = np.concatenate([p + np.array([i, j]) * n for i in (-1, 0, 1) for j in (-1, 0, 1)])
    yy, xx = np.mgrid[0:n, 0:n]
    d, i = cKDTree(q).query(np.stack([xx, yy], -1).reshape(-1, 2), k=2)
    return d[:, 0].reshape(n, n), d[:, 1].reshape(n, n), (i[:, 0] % count).reshape(n, n)


def cracks(seed, count, width, warp=26):
    f1, f2, _ = cells(seed, count)
    e = f2 - f1
    wx, wy = (fnoise(seed + 1, 1.6) - .5) * warp * 4, (fnoise(seed + 2, 1.6) - .5) * warp * 4
    yy, xx = np.mgrid[0:N, 0:N]
    e = nd.map_coordinates(e, [yy + wy, xx + wx], order=1, mode="wrap")
    m = ss(0.42, 0.6, fnoise(seed + 3, 1.8))
    return (1 - ss(0, width, e)) * m


def asphalt():
    f1, f2, i = cells(1, 26000)
    r = np.random.default_rng(2).random(26000)[i]
    stone = ss(0, 3.2, f2 - f1) * (0.35 + 0.65 * r)
    big = fnoise(3, 1.7)
    cr = cracks(5, 16, 5)
    h = stone * 0.55 + big * 1.2 - cr * 1.6
    normal("asfalt_n", nd.gaussian_filter(h, .8, mode="wrap"), 1.5)
    g = 0.10 + 0.13 * stone * r + 0.07 * (big - .5) + 0.03 * (fnoise(9, .3) - .5)
    g *= 1 - 0.65 * cr
    save("asfalt_c", g[..., None] * np.array([1.0, .99, .96]))


def plaster():
    yy, xx = np.mgrid[0:N, 0:N] / N
    big, fine, mid = fnoise(20, 1.8), fnoise(21, .7), fnoise(22, 1.2)
    streak = fnoise(23, 1.3, ax=.07, ay=1.0)  # aşağı akan kir izleri
    peel = ss(.70, .73, fnoise(24, 1.55) + (fine - .5) * .12)
    edge = np.clip(nd.gaussian_filter(peel, 3, mode="wrap") - peel, 0, 1)
    cr = cracks(26, 9, 3.2)
    # sıva altı tuğla
    row = np.floor(yy * 32)
    bx, by = (xx * 12 + .5 * (row % 2)) % 1, (yy * 32) % 1
    mort = ss(.0, .06, np.minimum(bx, 1 - bx)) * ss(0, .14, np.minimum(by, 1 - by))
    paint = mix([.60, .53, .41], [.47, .42, .34], ss(.35, .7, big))
    paint = mix(paint, [.20, .185, .16], ss(.46, .82, streak) * .75)
    paint = mix(paint, [.27, .29, .21], ss(.6, .8, mid * .6 + streak * .4) * .5)
    paint *= (0.88 + .24 * fine)[..., None]
    under = mix([.33, .31, .28], [.34, .17, .115], mort) * (0.7 + .6 * mid)[..., None]
    c = mix(paint, under, peel) * (1 - .7 * cr - .5 * np.clip(edge * 2, 0, 1))[..., None]
    save("siva_c", c)
    h = (1 - peel) * 1.6 + peel * mort * .8 + fine * .35 + mid * .5 - cr * 1.4
    normal("siva_n", nd.gaussian_filter(h, 1, mode="wrap"), 1.7)


def brick():
    yy, xx = np.mgrid[0:N, 0:N] / N
    w = (fnoise(40, 1.5) - .5) * .02
    R, C = 28, 8
    y = (yy + w * .4) * R
    row = np.floor(y) % R
    x = (xx + w * .4) * C + .5 * (row % 2)
    idc = (np.floor(x) % C + row * C).astype(int)
    bx, by = x % 1, y % 1
    m = ss(.012, .035, np.minimum(bx, 1 - bx)) * ss(.05, .13, np.minimum(by, 1 - by))
    r = np.random.default_rng(41).random(R * C + 1)[idc]
    fine, soot = fnoise(42, .8), fnoise(43, 1.6, ax=.3)
    b = mix([.27, .125, .085], [.15, .085, .07], r) * (.65 + .7 * fine)[..., None]
    c = mix(np.array([.23, .215, .19]) * (.7 + .6 * fine)[..., None], b, m)
    save("tugla_c", c * (1 - .6 * ss(.4, .8, soot))[..., None])
    normal("tugla_n", nd.gaussian_filter(m * 2.4 + fine * .8 + r * m * .5, 1, mode="wrap"), 1.5)


def paving():
    yy, xx = np.mgrid[0:N, 0:N] / N
    R, C = 5, 5
    y = yy * R; row = np.floor(y) % R
    x = xx * C + .5 * (row % 2)
    idc = (np.floor(x) % C + row * C).astype(int)
    d = np.minimum(np.minimum(x % 1, 1 - x % 1), np.minimum(y % 1, 1 - y % 1)) + (fnoise(50, 1) - .5) * .03
    m = ss(.012, .035, d)
    rnd = np.random.default_rng(51).random((R * C + 1, 3))[idc]
    fine, big = fnoise(52, .8), fnoise(53, 1.7)
    cr = cracks(55, 14, 3.5)
    g = (.21 + .07 * (rnd[..., 0] - .5)) * (.72 + .56 * fine) * (1 - .45 * ss(.4, .75, big))
    g = g * m + .05 * (1 - m)
    save("kaldirim_c", (g * (1 - .6 * cr))[..., None] * np.array([1, .97, .9]))
    tilt = (x % 1 - .5) * (rnd[..., 1] - .5) * 3 + (y % 1 - .5) * (rnd[..., 2] - .5) * 3
    normal("kaldirim_n", nd.gaussian_filter((m * 3 + tilt * m + fine * .9 - cr * 1.5), 1, mode="wrap"), 1.3)


def droplets():
    r = np.random.default_rng(60)
    h = np.zeros((N, N))
    for k in range(5200):
        rad = 1.6 + 9 * r.random() ** 5
        cx, cy = r.random(2) * N
        R = int(rad * 1.8) + 2
        gy, gx = np.mgrid[-R:R + 1, -R:R + 1]
        d = np.hypot(gx + r.normal(0, .5), gy * (.75 + .25 * r.random())) / rad
        blob = np.sqrt(np.clip(1 - d * d, 0, 1)) * rad
        iy, ix = (int(cy) + gy) % N, (int(cx) + gx) % N
        h[iy, ix] = np.maximum(h[iy, ix], blob)
    normal("damla_n", nd.gaussian_filter(h, .7, mode="wrap"), .55)


def misc():
    # R: su birikintisi, G: orta ölçek, B: ince gürültü
    save("gurultu", np.stack([fnoise(70, 1.75, lo=2), fnoise(71, 1.3), fnoise(72, .6)], -1), 94)
    yy, xx = np.mgrid[0:N, 0:N] / N
    tw = np.sin((xx + yy) * 2 * np.pi * 96) * .5 + np.sin((xx - yy) * 2 * np.pi * 96) * .3
    normal("kumas_n", nd.gaussian_filter(tw * .5 + fnoise(75, 1.2) * 5, .8, mode="wrap"), .8)
    g = fnoise(80, 1.0, ax=.03)
    w = mix([.13, .062, .032], [.055, .027, .016], ss(.3, .7, g)) * (.7 + .6 * fnoise(81, .9, ax=.1))[..., None]
    save("ahsap_c", w)
    normal("ahsap_n", g * 3, 1.2)


def signs():
    B = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
    S = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"

    def text(size, bg, fg, s, font, px, name, spacing=0, blur=.6, grime=.0):
        im = Image.new("RGB", size, bg); d = ImageDraw.Draw(im); f = ImageFont.truetype(font, px)
        w = sum(d.textlength(c, f) + spacing for c in s) - spacing
        x = (size[0] - w) / 2
        for c in s:
            d.text((x, size[1] / 2), c, fill=fg, font=f, anchor="lm"); x += d.textlength(c, f) + spacing
        a = np.asarray(im.filter(ImageFilter.GaussianBlur(blur))) / 255.
        if grime:
            n = np.asarray(Image.fromarray((fnoise(90, 1.1) * 255).astype(np.uint8)).resize(size)) / 255.
            a = a * (1 - grime * ss(.4, .75, n))[..., None]
        save(name, a, 94)

    text((512, 160), (255, 214, 120), (25, 16, 5), "TAKSİ", B, 130, "taksi", 8)
    text((512, 112), (225, 225, 218), (12, 12, 14), "34 TKS 00", B, 96, "plaka", 4, grime=.4)
    text((2048, 200), (26, 22, 18), (196, 158, 92), "KARANFİL OTELİ", S, 150, "tabela", 34, 1, .75)


def interior():
    """Otelin içi: duvar kâğıdı, halı"""
    yy, xx = np.mgrid[0:N, 0:N] / N
    u, v = (xx * 4) % 1 - .5, (yy * 4 + .5 * (np.floor(xx * 4) % 2)) % 1 - .5
    a, r = np.arctan2(v, u), np.hypot(u, v)
    petal = ss(.03, .0, np.abs(r - .2 - .09 * np.cos(4 * a)) - .012) + ss(.03, 0, np.abs(r - .09 - .035 * np.cos(8 * a)) - .01)
    vine = ss(.03, 0, np.abs(u - .1 * np.sin(v * 2 * np.pi)) - .008) * ss(.26, .32, r)
    pat = np.clip(petal + vine, 0, 1) * (.55 + .45 * fnoise(101, .8))
    fade, drip = fnoise(102, 1.7), fnoise(103, 1.3, ax=.08)
    c = mix([.115, .16, .125], [.30, .27, .15], pat * .75) * (.75 + .5 * fnoise(104, .7))[..., None]
    c = mix(c, [.12, .095, .06], np.clip(ss(.5, .85, drip) * .7 + ss(.55, .8, fade) * .5, 0, 1))
    save("kagit_c", c)
    normal("kagit_n", nd.gaussian_filter(pat * 1.5 + fnoise(105, 1.0) * 2.5, 1, mode="wrap"), .9)
    band = ss(.40, .405, np.abs(xx - .5)) * ss(.45, .445, np.abs(xx - .5))
    dia = ss(.18, .16, np.abs(u) + np.abs(v)) - ss(.1, .08, np.abs(u) + np.abs(v))
    c = mix([.20, .028, .024], [.36, .25, .10], np.clip(band + dia * (np.abs(xx - .5) < .36), 0, 1) * .8)
    c = mix(c, [.10, .06, .045], ss(.3, .75, fnoise(106, 1.4)) * ss(.35, .0, np.abs(xx - .5)) * .8)
    save("hali_c", c * (.6 + .8 * fnoise(107, .35))[..., None])


def newspaper():
    W, H = 1500, 2100
    F = "/usr/share/fonts/truetype/liberation/Liberation"
    f = lambda n, s: ImageFont.truetype(f"{F}{n}.ttf", s)
    im = Image.new("L", (W, H), 255); d = ImageDraw.Draw(im); K = 22

    def fit(t, y, font, w, x0=70):
        s = 300
        while d.textlength(t, f(font, s)) > w: s -= 2
        d.text((x0 + w / 2, y), t, fill=K, font=f(font, s), anchor="mt"); return s

    def column(x, y, w, h, text, size=23):
        ft, line, end = f("Serif-Regular", size), [], y + h
        words = text.split()
        i = 0
        while y < end:
            line = []
            while d.textlength(" ".join(line + [words[i % len(words)]]), ft) < w: line.append(words[i % len(words)]); i += 1
            gap = (w - sum(d.textlength(q, ft) for q in line)) / max(1, len(line) - 1); cx = x
            for q in line: d.text((cx, y), q, fill=K, font=ft); cx += d.textlength(q, ft) + gap
            y += size * 1.22

    d.text((W / 2, 40), "BOĞAZ POSTASI", fill=K, font=f("Serif-Bold", 158), anchor="mt")
    d.line((70, 212, W - 70, 212), K, 5); d.line((70, 268, W - 70, 268), K, 2)
    d.text((80, 222), "GÜNLÜK SİYASİ GAZETE", fill=K, font=f("Serif-Regular", 32))
    d.text((W / 2, 226), "15 KASIM 1979 PERŞEMBE", fill=K, font=f("Serif-Bold", 38), anchor="mt")
    d.text((W - 80, 222), "FİYATI 10 LİRA", fill=K, font=f("Serif-Regular", 32), anchor="ra")
    fit("YABANCI DİPLOMAT", 300, "SansNarrow-Bold" if os.path.exists(F + "SansNarrow-Bold.ttf") else "Sans-Bold", W - 140)
    fit("OTEL ODASINDA ÖLÜ BULUNDU", 478, "SansNarrow-Bold" if os.path.exists(F + "SansNarrow-Bold.ttf") else "Sans-Bold", W - 140)
    d.line((70, 600, W - 70, 600), K, 3)
    # fotoğraf: Keller'in vesikalığı (tools/portre.png, kurmaca kişi), noktalı baskı
    px, py, pw, ph = 70, 625, 640, 760
    src = os.path.join(os.path.dirname(__file__), "portre.png")
    g = np.asarray(Image.open(src).convert("L").resize((pw, ph)), float) / 255 if os.path.exists(src) else np.full((ph, pw), .5)
    Y, X = np.mgrid[0:ph, 0:pw]
    scr = (np.sin((X + Y) * np.pi / 4.2) * np.sin((X - Y) * np.pi / 4.2) + 1) / 2
    ht = np.clip((g - scr) * 3 + .5, 0, 1) * 215 + 28
    im.paste(Image.fromarray(nd.gaussian_filter(ht, .6).astype(np.uint8)), (px, py)); d.rectangle((px, py, px + pw, py + ph), outline=K, width=3)
    d.text((px, py + ph + 10), "Martin Keller (44), Karanfil Oteli'ne dün akşam gelmişti.", fill=K, font=f("Serif-Italic", 25))
    x = 745
    d.text((x, 620), "Karanfil Oteli'nin 307 numaralı", fill=K, font=f("Serif-Bold", 44)); d.text((x, 672), "odasında esrarengiz ölüm", fill=K, font=f("Serif-Bold", 44))
    d.rectangle((x, 742, W - 70, 868), outline=K, width=4)
    d.text((x + 342, 805), "ÖLÜM SAATİ: 04.10", fill=K, font=f("Serif-Bold", 66), anchor="mm")
    t = ("Dün akşam taksiyle Karanfil Oteli'ne gelen Batı Alman uyruklu diplomat Martin Keller, bu sabah 307 numaralı odada ölü bulundu. "
         "Odada boğuşma izine rastlanmadı. Yerde kırık bir bardak bulunduğu, telefon hattının ise kesik olduğu öğrenildi. "
         "Görgü tanıkları gece boyunca otelin önünde siyah bir otomobilin beklediğini söyledi. Yetkililer olayla ilgili açıklama yapmadı. "
         "Keller'in otele tek bir bavulla geldiği, bavulun ise odada bulunamadığı bildirildi. ")
    column(x, 890, 325, 480, t); column(x + 355, 890, 325, 480, t[260:] + t)
    d.line((70, 1450, W - 70, 1450), K, 3)
    d.text((70, 1468), "Yağış hafta sonuna kadar sürecek", fill=K, font=f("Serif-Bold", 46)); d.text((800, 1468), "Vapur seferleri iptal edildi", fill=K, font=f("Serif-Bold", 46))
    w = "İstanbul'da üç gündür aralıksız süren sağanak yağış nedeniyle birçok semtte sokaklar su altında kaldı. Vatandaşların zorunlu olmadıkça dışarı çıkmaması istendi. Boğaz'da görüş mesafesi düştü. "
    for i in range(4): column(70 + i * 345, 1540, 320, 520, w[i * 31:] + w)
    a = np.asarray(im, float) / 255
    n = np.asarray(Image.fromarray((fnoise(110, 1.5) * 255).astype(np.uint8)).resize((W, H)), float) / 255
    fi = np.random.default_rng(111).normal(0, .02, (H, W))
    paper = np.array([.80, .745, .62]) * (.86 + .24 * n + fi)[..., None]
    ink = np.clip(a + (n - .5) * .12, 0, 1)
    save("gazete", paper * (.09 + .91 * ink)[..., None], 93)


def dials():
    im = Image.new("RGB", (512, 512), (216, 204, 172)); d = ImageDraw.Draw(im)
    ft = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf", 62)
    for i in range(60):
        a = i * np.pi / 30; r = 205 if i % 5 else 192
        d.line((256 + r * np.sin(a), 256 - r * np.cos(a), 256 + 220 * np.sin(a), 256 - 220 * np.cos(a)), (25, 20, 15), 2 if i % 5 else 7)
    for i in range(1, 13):
        a = i * np.pi / 6; d.text((256 + 155 * np.sin(a), 256 - 155 * np.cos(a)), str(i), (25, 20, 15), ft, anchor="mm")
    save("kadran", np.asarray(im) / 255., 94)
    im = Image.new("RGB", (512, 288), (150, 112, 48)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((14, 14, 498, 274), 22, outline=(52, 34, 12), width=8)
    d.text((256, 146), "307", (30, 19, 7), ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf", 220), anchor="mm")
    k = np.asarray(Image.fromarray((fnoise(120, 1.1) * 255).astype(np.uint8)).resize((512, 288))) / 255.
    save("no307", np.asarray(im) / 255. * (.6 + .7 * k)[..., None], 94)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    with Pool(4) as p:
        for j in [p.apply_async(f) for f in (asphalt, plaster, brick, paving, droplets, misc, signs, interior, newspaper, dials)]:
            j.get()
