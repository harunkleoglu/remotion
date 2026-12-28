"""Keller'in kafası: önden ve yandan referanstan (tools/yuz; kurmaca kişi, yapay zekâ üretimi) geometri ve ten dokusu.
Çıktı: src/dunya/keller.json (yarıçap ızgarası), public/textures/yuz_c|yuz_n|kulak_c|goz.jpg
Yüz noktaları MediaPipe Face Mesh ile bir kez çıkarıldı (tools/yuz/noktalar.json). Birim: referans pikseli."""
import json, os
import numpy as np
from PIL import Image
from scipy.interpolate import RBFInterpolator, PchipInterpolator
from scipy import ndimage as nd

K = os.path.join(os.path.dirname(__file__), "..")
ac = lambda a: np.asarray(Image.open(f"{K}/tools/yuz/{a}.jpg").convert("RGB")).astype(np.float32) / 255
on, yan = ac("on"), ac("yan")
L = np.array(json.load(open(f"{K}/tools/yuz/noktalar.json")))
L[:, 2] = -94 + (L[:, 2] + 94) * 1.2           # derinlik profile göre
CX, CY, CZ = 632., 340., 200.                   # ışınların çıktığı merkez
S = 1.051
yz = lambda u: -94 + S * (np.asarray(u, float) - 323)  # profil sütunu -> derinlik
yy = lambda v: 324 + S * (np.asarray(v, float) - 301)  # profil satırı -> yükseklik

# ---- kafatası hedefleri (şapka altında saç bastırılmış)
f_on = PchipInterpolator(yy([14, 25, 60, 110, 160]), yz([620, 545, 455, 415, 402]))
f_ar = PchipInterpolator(yy([14, 45, 110, 190, 280, 370, 450, 520, 560]), yz([660, 750, 832, 880, 890, 868, 830, 795, 780]))
f_en = PchipInterpolator([22, 45, 90, 150, 210, 300, 380, 460, 520, 560, 600], [20, 95, 160, 200, 212, 212, 200, 186, 170, 158, 145])
P = [np.c_[L[:, 0] - CX, L[:, 1], L[:, 2]]]
for y in np.linspace(24, 595, 24):
    z0, z1, w = float(f_on(min(y, yy(160)))), float(f_ar(y)), float(f_en(y))
    for a in np.linspace(0, 2 * np.pi, 28, endpoint=False):
        c, s = np.cos(a), np.sin(a); q = 0.88
        orta = 235 if y > 120 else (z0 + z1) / 2
        z = orta + (z1 - orta if s > 0 else orta - z0) * np.sign(s) * abs(s) ** q
        if y > 150 and z < 262: continue
        P.append([[w * np.sign(c) * abs(c) ** q, y, z]])
for u, v in ((440, 598), (468, 606), (495, 618)):   # çene altı
    for x in (-70, -35, 0, 35, 70): P.append([[x, float(yy(v)) - (x / 70) ** 2 * 26, float(yz(u)) + (x / 70) ** 2 * 22]])
P = np.concatenate(P); d = np.c_[P[:, 0], CY - P[:, 1], CZ - P[:, 2]]
r = np.linalg.norm(d, axis=1); d /= r[:, None]
rbf = RBFInterpolator(d, r, kernel="thin_plate_spline", smoothing=2e-3, neighbors=90)

NU, NV = 280, 190
E0, E1 = np.radians(-64), np.radians(90)
az = lambda u: np.pi * (0.45 * (2 * u - 1) + 0.55 * (2 * u - 1) ** 3)     # önde sık, arkada seyrek
def yon(u, v):
    a, e = az(u), E0 + (E1 - E0) * v
    return np.stack([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)], -1)  # x: görüntüde sağ, y yukarı, z öne
U, V = np.meshgrid(np.linspace(0, 1, NU + 1), np.linspace(0, 1, NV + 1))
R = rbf(yon(U, V).reshape(-1, 3)).reshape(U.shape)
R[:, -1] = R[:, 0] = (R[:, 0] + R[:, -1]) / 2; R[-1] = R[-1].mean()

# ---- dokular
W, H = 2048, 1536
tu, tv = np.meshgrid((np.arange(W) + .5) / W, 1 - (np.arange(H) + .5) / H)
Y = yon(tu, tv)
rr = nd.map_coordinates(R, [tv * NV, tu * NU], order=1)
X = Y * rr[..., None]
n = np.cross(np.gradient(X, axis=1), np.gradient(X, axis=0)); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9
n *= np.sign((n * Y).sum(-1, keepdims=True))
n = nd.gaussian_filter(n, (14, 14, 0))
px, py, pz = X[..., 0], CY - X[..., 1], CZ - X[..., 2]
al = lambda im, x, y: np.stack([nd.map_coordinates(im[..., c], [y, x], order=1, mode="nearest") for c in range(3)], -1)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
acma = 1 + 0.16 * ss(170, 210, np.abs(px)) * (1 - ss(330, 380, py))
A = al(on, CX + px * acma, py)
kr = 1 - 0.05 * ss(300, 420, pz)                 # siluet kenarındaki fona taşma
pu = 323 + (260 + (pz - 260) * kr + 94) / S; pv = np.maximum(301 + (py - 324) / S, 26)
B = al(yan, pu, pv)
yanak = lambda im, x, y, q=22: np.median(im[y - q:y + q, x - q:x + q].reshape(-1, 3), 0)
kaz = yanak(on, 470, 440, 14) / yanak(yan, 540, 410)
B = np.clip(B * (1 + (kaz - 1) * 0.8), 0, 1)
gri = lambda c: ((np.abs(c[..., 0] - c[..., 2]) < 0.055) & (c[..., 2] > c[..., 0] - 0.005) & (c.mean(-1) > 0.44)).astype(np.float32)
fon = lambda im: nd.gaussian_filter(nd.maximum_filter(nd.median_filter(gri(im), 5), 9), 3)
fA = nd.map_coordinates(fon(on), [py, CX + px * acma], order=1, mode="nearest"); fB = nd.map_coordinates(fon(yan), [pv, pu], order=1, mode="nearest")
ax = np.abs(px)
wA = np.where(n[..., 2] > 0, n[..., 2], 0) ** 3 * (1 - ss(150, 186, ax)) * (1 - ss(0.1, 0.6, fA)) + 1e-6
wB = np.abs(n[..., 0]) ** 3 * ss(95, 165, ax) * (1 - ss(0.1, 0.6, fB)) + 1e-6
wB += ss(300, 360, pz) * (1 - ss(0.1, 0.6, fB)) * 0.4
boyun = yanak(on, 632, 600, 12) * 0.93
wC = np.clip(-n[..., 1], 0, 1) ** 5 * ss(560, 610, py) * 1.5
C = (A * wA[..., None] + B * wB[..., None] + boyun * wC[..., None]) / (wA + wB + wC)[..., None]
bos = (wA + wB + wC) < 0.01                       # kaynağı olmayan yer: en yakın dolu piksel
ix = nd.distance_transform_edt(bos, return_distances=False, return_indices=True)
C = C[tuple(ix)]; yum = nd.gaussian_filter(C, (9, 9, 0)); m = nd.gaussian_filter(bos.astype(np.float32), 4)[..., None]
C = C * (1 - m) + yum * m
# gözlerin yeri: kapak çizgisinin içi delinir (maske mavi-yeşil değil, ayrı dosya)
GOZ = [[33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7], [263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249]]
from PIL import ImageDraw
im = Image.new("L", (1280 * 4, 720 * 4), 255); dr = ImageDraw.Draw(im)
for g in GOZ: dr.polygon([tuple(L[i, :2] * 4) for i in g], fill=0)
mk = np.asarray(im).astype(np.float32) / 255
mk = nd.gaussian_filter(mk, 4)
mask = nd.map_coordinates(mk, [py * 4, (CX + px) * 4], order=1, mode="nearest"); mask[(pz > 150)] = 1
g = C @ [0.3, 0.59, 0.11]
sacmi = nd.gaussian_filter((nd.gaussian_filter(g, 4) < 0.36).astype(np.float32), 5) * ss(120, 200, np.hypot(ax, np.maximum(0, 230 - py)))
h = (nd.gaussian_filter(g, 0.8) - nd.gaussian_filter(g, 9)) * (5 + 12 * sacmi)
nx, ny = -np.gradient(h, axis=1) * 1.6, np.gradient(h, axis=0) * 1.6
N = np.stack([nx, ny, np.ones_like(nx)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True)
kay = lambda ad, a, q=93: Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f"{K}/public/textures/{ad}.jpg", quality=q)
kay("yuz_c", C); kay("yuz_n", N * 0.5 + 0.5)
rg = 0.56 + 0.1 * sacmi - 0.13 * np.exp(-(((px - 2) / 62) ** 4 + ((py - 516) / 17) ** 2)) - 0.09 * np.exp(-((px / 40) ** 2 + ((py - 420) / 45) ** 2))
kay("yuz_gurultu", np.stack([mask, rg, np.zeros_like(rg)], -1), 95)

# ---- kulak: profildeki sınırı izleyen kutupsal ızgara
KP = np.array([(646, 352), (652, 326), (664, 300), (688, 283), (716, 281), (738, 295), (748, 322), (744, 358), (728, 388), (706, 412), (690, 434), (664, 442), (645, 428), (644, 396)], float)
from scipy.interpolate import CubicSpline
t = np.linspace(0, 1, len(KP) + 1); eg = CubicSpline(t, np.vstack([KP, KP[:1]]), bc_type="periodic")
kc = np.array([692., 358.]); NA, NR = 64, 22
q, k = np.meshgrid(np.linspace(0, 1, NA + 1), np.linspace(0, 1, NR + 1))
uvp = kc + (eg(q) - kc) * k[..., None]
lum = nd.gaussian_filter(yan @ [0.3, 0.59, 0.11], 2.2)
hl = nd.map_coordinates(lum, [uvp[..., 1], uvp[..., 0]], order=1); hl = (hl - 0.45) / 0.25
kz, ky = yz(uvp[..., 0]), yy(uvp[..., 1])
dis = 4 + 46 * ss(0, 1, (uvp[..., 0] - 642) / 105) + 13 * np.clip(hl, -1.6, 1) - 9 * ss(.86, 1, k)
kulak = np.stack([dis, ky, kz], -1)
kut = (636, 272, 756, 450)
ki = Image.fromarray((np.clip(yan * (1 + (kaz - 1) * .8), 0, 1) * 255).astype(np.uint8)).crop(kut).resize((480, 712), Image.LANCZOS); ki.save(f"{K}/public/textures/kulak_c.jpg", quality=93)
kuv = np.stack([(uvp[..., 0] - kut[0]) / (kut[2] - kut[0]), 1 - (uvp[..., 1] - kut[1]) / (kut[3] - kut[1])], -1)

# ---- göz küresi dokusu: merkez iris; kenara doğru küre açısı (90° = kenar)
n_ = 1024; y, x = np.mgrid[0:n_, 0:n_]; x = (x + .5) / n_ * 2 - 1; y = (y + .5) / n_ * 2 - 1
ro, th = np.hypot(x, y), np.arctan2(y, x); rng = np.random.default_rng(4)
lif = nd.gaussian_filter(rng.random((64, 1440)), (9, 1.3), mode="wrap"); lif = (lif - lif.min()) / np.ptp(lif)
I0, G0 = 0.30, 0.115                                # iris ve gözbebeği yarıçapı
f = nd.map_coordinates(lif, [np.clip((ro - G0) / (I0 - G0), 0, 1) * 63, (th + np.pi) / (2 * np.pi) * 1439], order=1)
ir = np.array([.27, .36, .38]) * (0.55 + 0.95 * f[..., None]) + np.array([.17, .11, .04]) * np.exp(-((ro - G0 - .03) / .045) ** 2)[..., None]
ir *= (1 - 0.72 * ss(.24, .305, ro))[..., None]; ir *= ss(G0 - .008, G0 + .014, ro)[..., None]
dm = nd.gaussian_filter(rng.random((n_, n_)), 5); dm = np.abs(dm - .5) / dm.std(); dm = np.exp(-(dm / .10) ** 2) * ss(.42, .9, ro)
ak = np.array([.70, .67, .63]) - np.array([.0, .16, .17]) * (ss(.45, 1, ro)[..., None] * .7 + nd.gaussian_filter(dm, 1)[..., None] * .8)
e = ss(.285, .325, ro)[..., None]
kay("goz", ir * (1 - e) + ak * e)
goz = []
for g in GOZ:
    c = L[g]; goz.append([float((c[0, 0] + c[8, 0]) / 2 - CX), float((c[4, 1] + c[12, 1]) / 2), float(c[[3, 4, 5, 11, 12, 13], 2].mean())])
json.dump(dict(nu=NU, nv=NV, e0=float(E0), e1=float(E1), cy=CY, cz=CZ, r=[int(round(a * 10)) for a in R.ravel()], goz=[[round(a, 1) for a in g] for g in goz],
     kulak=dict(na=NA, nr=NR, p=[int(round(a * 10)) for a in kulak.ravel()], uv=[round(float(a), 3) for a in kuv.ravel()])), open(f"{K}/src/dunya/keller.json", "w"), separators=(",", ":"))
print("gözler", goz, "R", R.min(), R.max())

