#!/usr/bin/env python3
"""Kanal kiti: tek komutla kalite kontrolü.

  npm run qc -- <Kompozisyon> [cikti.mp4] [--no-render]
  3D (Three.js) için: GL=swangle npm run qc -- ...

Adımlar: tip kontrolü → render → kare sayısı/süre → bozuk kare taraması → ses seviyesi →
döngü (ilk kare = son kare) → güvenli alan (platform arayüzü altında kalan metin) → özet kare sayfası.
Rapor: out/qc/<Kompozisyon>.md, özet görsel: out/qc/<Kompozisyon>-ozet.jpg, güvenli alan ihlalleri: out/qc/<Kompozisyon>-alan.jpg
Bir adım FAIL olursa çıkış kodu 1.
"""
import os
import re
import subprocess
import sys
import time

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CHROME = os.environ.get("BROWSER", "/opt/pw-browsers/chromium")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from safezone import ZONES, scan  # noqa: E402

PASS, WARN, FAIL = "✅", "⚠️", "❌"


def sh(cmd, **kw):
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, **kw)


def frames_gray(path, w, h, vf_extra=""):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"{vf_extra}scale={w}:{h},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        print(__doc__)
        sys.exit(1)
    comp = args[0]
    video = os.path.join(ROOT, args[1] if len(args) > 1 else f"out/{comp}.mp4")
    render = "--no-render" not in sys.argv
    qc_dir = os.path.join(ROOT, "out/qc")
    os.makedirs(qc_dir, exist_ok=True)
    rows = []

    def add(name, status, detail):
        rows.append((name, status, detail))
        print(f"{status} {name}: {detail}", flush=True)

    # 1. Tip kontrolü
    r = sh(["npx", "tsc", "--noEmit"])
    add("Tip kontrolü", PASS if r.returncode == 0 else FAIL, "hata yok" if r.returncode == 0 else (r.stdout + r.stderr).strip()[:400])
    if r.returncode != 0:
        return finish(comp, rows, qc_dir)

    # 2. Render
    if render:
        t0 = time.time()
        r = sh(["npx", "remotion", "render", comp, video, "--crf=18", "--log=error"] + ([f"--browser-executable={CHROME}"] if os.path.exists(CHROME) else []) + ([f"--gl={os.environ['GL']}"] if os.environ.get("GL") else []))
        ok = r.returncode == 0 and os.path.exists(video)
        add("Render", PASS if ok else FAIL, f"{time.time() - t0:.0f} sn → {os.path.relpath(video, ROOT)}" if ok else (r.stdout + r.stderr).strip()[-600:])
        if not ok:
            return finish(comp, rows, qc_dir)
    elif not os.path.exists(video):
        add("Video", FAIL, f"{video} yok (render'ı atlamadan çalıştır)")
        return finish(comp, rows, qc_dir)

    # 3. Kare sayısı / süre (kanal ilkeleri v2: 40–55 sn, etkileşim dahil)
    info = sh(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v", "-show_entries", "stream=nb_read_frames,width,height,r_frame_rate", "-of", "csv=p=0", video]).stdout.strip()
    w, h, fps, n = info.strip(",").split(",")[:4]
    n = int(n)
    dur = n / 30
    fmt_ok = (w, h, fps) == ("1080", "1920", "30/1")
    add("Biçim", PASS if fmt_ok else FAIL, f"{w}×{h}, {fps} fps, {n} kare")
    add("Süre", PASS if 35 <= dur <= 56 else WARN, f"{dur:.1f} sn (hedef: 40–55 sn)")

    # 4. Bozuk kare taraması
    f = frames_gray(video, 54, 96)
    sus = []
    for i in range(1, len(f) - 1):
        a = np.abs(f[i] - f[i - 1]).mean()
        b = np.abs(f[i] - f[i + 1]).mean()
        c = np.abs(f[i - 1] - f[i + 1]).mean()
        if min(a, b) > 6 and min(a, b) > 3 * c + 2:
            sus.append(i)
    # Kasıtlı beyaz flaş (irkilme, patlama): kare, iki komşusundan belirgin şekilde daha parlak. Render hatası böyle olmaz.
    flash = [i for i in sus if f[i].mean() > max(f[i - 1].mean(), f[i + 1].mean()) + 12]
    real = [i for i in sus if i not in flash]
    fl = f"; {len(flash)} kasıtlı flaş: " + ", ".join(f"{i / 30:.2f} sn" for i in flash) if flash else ""
    detail = ("yok" if not real else f"{len(real)} kare: " + ", ".join(f"{i} ({i / 30:.2f} sn)" for i in real[:12]) + " → göz at") + fl
    add("Bozuk kare", PASS if not real else WARN, detail)

    # 5. Ses
    r = sh(["ffmpeg", "-i", video, "-af", "volumedetect", "-f", "null", "-"])
    mean = float(re.search(r"mean_volume: (-?[\d.]+)", r.stderr).group(1))
    peak = float(re.search(r"max_volume: (-?[\d.]+)", r.stderr).group(1))
    a_ok = peak <= -1.0 and -28 <= mean <= -14
    add("Ses", PASS if a_ok else (FAIL if peak > -0.1 else WARN), f"ortalama {mean} dB, tepe {peak} dB (hedef: tepe ≤ −1 dB, ortalama −28…−14 dB)")

    # 6. Döngü: ilk kare = son kare
    first, last = f[0], f[-1]
    d = float(np.abs(first - last).mean())
    add("Döngü", PASS if d < 2.5 else FAIL, f"ilk/son kare farkı {d:.2f} (eşik 2.5)")

    # 7. Güvenli alan
    hits = scan(video)
    if not hits:
        add("Güvenli alan", PASS, "arayüz altında kalan metin yok")
    else:
        parts = [f"{z}: " + ", ".join(f"{a:.1f}–{b:.1f} sn" for a, b in rng[:6]) + (" …" if len(rng) > 6 else "") for z, rng in hits.items()]
        # alt bölge: altyazı/metin kesin olarak arayüz altında kalır → FAIL. Sağ/üst: parlak desenler de tetikleyebilir → göz at (WARN).
        status = FAIL if any(z.startswith("alt") for z in hits) else WARN
        add("Güvenli alan", status, "; ".join(parts) + f" → out/qc/{comp}-alan.jpg")
        times = [t for rng in hits.values() for t in [rng[0][0]]][:2] + [a for z, rng in hits.items() if z.startswith("alt") for a, _ in rng[1:]][:2]
        boxes = ",".join(f"drawbox=x={x0}:y={y0}:w={x1 - x0}:h={y1 - y0}:color=red@0.5:t=6" for (x0, y0, x1, y1) in ZONES.values())
        inputs, n_in = [], 0
        for t in times:
            p = os.path.join(qc_dir, f".z{n_in}.jpg")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t + 0.05:.2f}", "-i", video, "-frames:v", "1", "-vf", boxes + ",scale=360:-1", p])
            inputs += ["-i", p]
            n_in += 1
        out = os.path.join(qc_dir, f"{comp}-alan.jpg")
        if n_in == 1:
            subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, out])
        else:
            subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", f"hstack=inputs={n_in}", out])
        for k in range(n_in):
            os.remove(os.path.join(qc_dir, f".z{k}.jpg"))

    # 8. Özet kare sayfası (12 kare)
    step = max(1, n // 12)
    out = os.path.join(qc_dir, f"{comp}-ozet.jpg")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-vf", f"select='not(mod(n\\,{step}))',scale=240:-1,tile=6x2", "-frames:v", "1", "-vsync", "vfr", out])
    add("Özet", PASS, f"out/qc/{comp}-ozet.jpg")

    return finish(comp, rows, qc_dir, video)


def finish(comp, rows, qc_dir, video=None):
    worst = FAIL if any(s == FAIL for _, s, _ in rows) else WARN if any(s == WARN for _, s, _ in rows) else PASS
    md = [f"# Kalite kontrolü: {comp}", "", f"Sonuç: {worst}" + (f"  ·  {os.path.relpath(video, ROOT)}" if video else ""), "", "| Adım | Durum | Ayrıntı |", "|---|---|---|"]
    md += [f"| {n} | {s} | {d.replace('|', '/')} |" for n, s, d in rows]
    open(os.path.join(qc_dir, f"{comp}.md"), "w").write("\n".join(md) + "\n")
    print(f"\nSonuç: {worst}  (rapor: out/qc/{comp}.md)")
    sys.exit(1 if worst == FAIL else 0)


if __name__ == "__main__":
    main()
