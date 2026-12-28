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


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    with Pool(4) as p:
        for j in [p.apply_async(f) for f in (asphalt, plaster, brick, paving, droplets, misc, signs)]:
            j.get()
