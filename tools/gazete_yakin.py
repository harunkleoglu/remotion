"""Gazete satırlarının net yakın planları (3D render gerekmez).
Kullanım: gazete_yakin.py <çıktı klasörü>  →  kesik/ bardak/ araba/ bogusma/ foto/ altında PNG kareler (24 fps)"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage as nd

K = 5                                   # gazete.jpg'ye göre büyütme
F = "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf"
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SATIR = """Dün akşam taksiyle Karanfil
Oteli'ne gelen Batı Alman uyruklu
diplomat Martin Keller, bu sabah
307 numaralı odada ölü bulundu.
Odada boğuşma izine rastlanmadı.
Yerde kırık bir bardak bulunduğu,
telefon hattının ise kesik olduğu
öğrenildi. Görgü tanıkları gece
boyunca otelin önünde siyah bir
otomobilin beklediğini söyledi.
Yetkililer olayla ilgili açıklama
yapmadı. Keller'in otele tek bir
bavulla geldiği, bavulun ise odada
bulunamadığı bildirildi.""".split("\n")
W, H = 1080, 1920
rng = np.random.default_rng(7)


def sayfa():
    """Haber sütunu, gazetedekiyle aynı satır kırılımıyla ve K kat çözünürlükte."""
    ft = ImageFont.truetype(F, 23 * K)
    w, h = 640 * K, 1000 * K
    im = Image.new("L", (w, h), 255); d = ImageDraw.Draw(im)
    satir = [k.split() for k in SATIR]
    yer = {}
    for i, s in enumerate(satir):
        y = (290 + i * 28) * K; gap = (330 * K - sum(ft.getlength(q) for q in s)) / max(1, len(s) - 1) if i < len(satir) - 1 else 6 * K
        x = 150 * K
        for q in s:
            d.text((x, y), q, fill=0, font=ft); yer.setdefault(q, []).append((x, y, x + ft.getlength(q), y + 27 * K)); x += ft.getlength(q) + gap
    a = np.asarray(im, float) / 255
    n = nd.zoom(rng.random((h // 60 + 2, w // 60 + 2)), 60, order=3)[:h, :w]; lif = nd.gaussian_filter(rng.normal(0, 1, (h, w)), (1.2, 3)); ince = nd.gaussian_filter(rng.normal(0, 1, (h, w)), 1.5)
    kagit = np.array([.80, .725, .575]) * (.93 + .1 * n + .035 * lif + .03 * ince)[..., None]
    murekkep = np.clip(nd.gaussian_filter(a, 2.2) + ince * .16, 0, 1)
    murekkep = np.clip((murekkep - .5) * 2.6 + .5, 0, 1)
    return Image.fromarray((np.clip(kagit * (.1 + .9 * murekkep)[..., None], 0, 1) * 255).astype(np.uint8)), yer


def isik(kare, t, titreme):
    a = np.asarray(kare, float) / 255
    y, x = np.mgrid[0:H, 0:W]
    lamba = np.exp(-(((x - 700) / 720) ** 2 + ((y - 860) / 760) ** 2))
    kirmizi = np.clip(1 - x / 900, 0, 1) * (.5 + .5 * titreme)
    r = a * (lamba * .98 + .03)[..., None] * [1.0, .72, .44]
    r = r + a * kirmizi[..., None] * [.34, .035, .025]
    k = r[::8, ::8]; r = r + np.asarray(Image.fromarray((nd.gaussian_filter(k, (2.8, 2.8, 0)).clip(0, 1) * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR), float) / 255 * .14
    r = np.clip(r + np.random.default_rng(int(t * 1000)).normal(0, .012, (H, W, 1)), 0, 1)
    return Image.fromarray((r * 255).astype(np.uint8))


def plan(kaynak, ad, sn, m0, m1, g0, g1, aci=(-2.4, -1.6), odak=None):
    """m: merkez (kaynak piksel), g: görünen genişlik (kaynak piksel)."""
    kl = os.path.join(sys.argv[1], ad); os.makedirs(kl, exist_ok=True)
    N = round(sn * 24)
    for i in range(N):
        q = i / max(1, N - 1); q = q * q * (3 - 2 * q) * .35 + q * .65; t = i / 24
        g = g0 + (g1 - g0) * q; cx = m0[0] + (m1[0] - m0[0]) * q; cy = m0[1] + (m1[1] - m0[1]) * q
        cx += g * .0016 * np.sin(t * 2.1); cy += g * .002 * np.sin(t * 1.6 + 1)
        a = np.deg2rad(aci[0] + (aci[1] - aci[0]) * q); s = g / W; c, n = np.cos(a) * s, np.sin(a) * s
        kare = kaynak.transform((W, H), Image.AFFINE, (c, -n, cx - c * W / 2 + n * H / 2, n, c, cy - n * W / 2 - c * H / 2), Image.BICUBIC)
        if odak:                          # yalnız okunacak satır net
            yy, xx = np.mgrid[0:H, 0:W]; y = np.abs(yy - H / 2 + (xx - W / 2) * np.tan(a)) / H
            m = Image.fromarray((np.clip((y - odak) / .13, 0, 1) * 255).astype(np.uint8))
            kare = Image.composite(kare.filter(ImageFilter.GaussianBlur(9)), kare, m)
            koyu = 1 - .62 * np.clip((y - odak * .5) / .045, 0, 1) * min(1, t / .5)   # göz tek satıra iner
            kare = Image.fromarray((np.asarray(kare, float) * koyu[..., None]).astype(np.uint8))
        isik(kare, t, .5 + .5 * np.sign(np.sin(t * 9.1) + np.sin(t * 23.7) * .6 + 1.1)).save(f"{kl}/{i:04d}.jpg", quality=96)


if __name__ == "__main__":
    s, yer = sayfa()
    orta = lambda *k: tuple(np.mean([[(yer[q][0][0] + yer[q][0][2]) / 2, (yer[q][0][1] + yer[q][0][3]) / 2] for q in k], 0))
    is_ = sys.argv[2]
    if is_ == "kesik": m = orta("telefon", "olduğu"); plan(s, "kesik", 2.4, (m[0] - 20, m[1]), m, 1950, 1800, odak=.03)
    if is_ == "bardak": m = orta("Yerde", "bulunduğu,"); plan(s, "bardak", 2.4, (m[0] + 10, m[1]), m, 1950, 1810, odak=.03)
    if is_ == "bogusma": m = orta("Odada", "rastlanmadı."); plan(s, "bogusma", 3.3, (m[0] - 10, m[1]), m, 2020, 1890, odak=.03)
    if is_ == "araba": m = orta("boyunca", "söyledi."); plan(s, "araba", 2.6, (m[0], m[1]), (m[0] + 10, m[1] + 20), 1950, 1820, odak=.052)
    if is_ == "foto":
        g = Image.open(os.path.join(KOK, "public/textures/gazete.jpg")).convert("RGB")
        plan(g, "foto", float(sys.argv[3]), (395, 1010), (398, 930), 700, 430, aci=(-2.5, .8))
