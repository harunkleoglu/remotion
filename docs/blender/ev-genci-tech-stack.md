# Ev Genci Kerem: Blender + Remotion tech stack

Yeni bölümü **kendi bilgisayarındaki** oturumda hazırlayacak Claude için. Görüntü Blender'da, kurgu Remotion'da, ses şimdiki yöntemle yapılır.

Durum işaretleri: **[denendi]** 25 Aralık 2026'da bulut makinesinde çalıştırıldı · **[öneri]** henüz denenmedi, önce küçük bir parçada sına.

## 1. Kim ne yapıyor

| İş | Araç |
|---|---|
| Senaryo, sahne listesi | Markdown: `prompts/ev-genci-kerem-b<N>.md` |
| Konuşmalar | ElevenLabs, `eleven_v4` |
| Müzik | Kod: Python + `mido` → FluidSynth (`scripts/synth/tema_evgenci.py`) |
| Efekt ve ortam sesi | `public/ev-genci-*/sfx/` içindeki hazır dosyalar + Python; ses karışımı `scripts/synth/` |
| **Mekân, karakter, ışık, kamera, oyunculuk** | **Blender (Python betiğiyle, ekransız)** |
| **Sahneleri dizme, altyazı, telefon ve bilgisayar ekranları, yazılar, logo, "Devam edecek…", kapak yazısı** | **Remotion** |
| Son birleştirme, ses gürlüğü | ffmpeg |
| Kontrol | `npm run qc`, `scripts/kit/tempo.py`, kareleri gözle inceleme |

Kural: **Blender'da yazı ve altyazı render edilmez.** Yazı değişince sahneyi yeniden render etmek gerekmesin.

Yalnız Remotion ile çizilebilecek planlar (telefon ekranı yakın planı, iş·ağ gönderisi, bildirim, logo kartı) Blender'a hiç girmez.

## 2. Sürümler

| Araç | Sürüm |
|---|---|
| Remotion ve `@remotion/*` | 4.0.549 (yükseltme kullanıcıya sorulur) |
| React / TypeScript | 19.3.1 / 5.9.3 |
| Node | 22 |
| Python | 3.13 |
| Python paketleri | numpy 2.5.3, scipy 1.18.1, mido 1.3.3, pedalboard 0.9.26, pillow 13 |
| ffmpeg | 6.1 |
| Blender | 5.3.1 ile sınandı (`bpy`); bilgisayardaki sürüm farklıysa önce `blender --version` ile bak ve betiği ona göre yaz |

## 3. Bilgisayara kurulum

1. Repoyu çek (yaklaşık 2 GB): `git clone --branch claude/festive-hawking-nvbbd5 --single-branch https://github.com/harunkleoglu/remotion`
2. Yeni dal aç: `git switch -c blender/ev-genci-b5`. `claude/festive-hawking-nvbbd5` dalına push yapılmaz.
3. `npm ci`
4. Python paketleri, ayrı bir sanal ortamda: `pip install numpy scipy mido pedalboard pillow`
5. ffmpeg ve fluidsynth:
   - **macOS:** `brew install ffmpeg fluid-synth`
   - **Windows:** Remotion ve ses tarafını WSL2 (Ubuntu) içinde çalıştır: `sudo apt install ffmpeg fluidsynth fluid-soundfont-gm`. Betikler bash ister. Blender Windows'ta normal kurulu kalabilir; ekran kartını orada kullanır.
   - **Linux:** Windows satırındaki `apt` komutu.
6. Ses fontu `FluidR3_GM.sf2` macOS'ta ayrıca indirilir. Yeri farklıysa: `export SF2=/tam/yol/FluidR3_GM.sf2`. Başka ses fontu kullanma, dizinin müziği değişir.
7. Blender komutu: macOS'ta `/Applications/Blender.app/Contents/MacOS/Blender`, Windows'ta kurulum klasöründeki `blender.exe`.
8. ElevenLabs bağlantısı bu oturumda da olmalı (`/mcp` ile bak). Yoksa kullanıcıya söyle; anahtarı sohbette isteme.

**Bulut ile farklar**
- Belgelerde geçen `--browser-executable=/opt/pw-browsers/chromium` yalnız bulut içindir, bilgisayarda **yazma**. Remotion kendi tarayıcısını indirir. `kareler` ve `qc` bunu kendisi ayarlar.
- `flock` macOS'ta yoktur. Orada aynı anda tek Remotion işi çalıştır.

## 4. Çalışma sırası

Her ⛔ işaretinde dur, kullanıcının onayını bekle.

1. **Oku:** `docs/evgenci/hikaye-dosyasi.md` (özellikle §10), sonra bu dosya. En yeni örnek: `prompts/ev-genci-kerem-b4.md`.
2. **Senaryo** ⛔
3. **Görünüm denemesi:** Kerem odasında tek kare. Tarz burada kararlaştırılır (§6). Kare başına süreyi ölç. ⛔
4. **Seslendirme** (§5) ⛔ metin onayı şart, kredi harcanır.
5. **Zamanlama:** repliklerin yeri belli olur. Blender'daki sahne süreleri buradan çıkar, tersi değil.
6. **Taslak:** bütün sahneler düşük kalitede, sesle birlikte Remotion'da dizilir. ⛔
7. **Son render**, sahne sahne.
8. **Kurgu, ses karışımı, kontrol, teslim.**

## 5. Ses: aynı yöntem

### Konuşma (ElevenLabs)

| Karakter | Ses | `voice_id` |
|---|---|---|
| Kerem | Kaya | `Vv1QW9Yx3WB2mLKFmyZG` |
| Anne | Gizem | `9qwBNIvACdPAhDJU7Ig6` |
| Baba | Alparslan | `C6X7MvMd1a1C6vJsixHV` |
| Emre | Tugay Ozay | `0yPH5QBdN7W2kpLjfaL4` |
| Tayfun Abi | Erdo | `KYsh8S7c7ErpEjskLHAc` |
| Berk A. / Levent K. / Guru Kaan | Emir Berat / Cem / Hakan | `cPlDLyczZI3DeWQCtdoq` / `XGmF8ef40uAmGiSNFK6y` / `rsM9YxJcvXqZnv64OvWb` |

- Araç: `creative_generate_speech`, `model_id: eleven_v4`.
- **Karakter başına tek istek:** o karakterin bütün replikleri sırayla, aralarında `[long pause]`. Her repliğin başına İngilizce duygu etiketi: `[deadpan] Üç şeker mi? Maaşın mı var? [long pause]`. Gülme etiketi yok.
- Önce `estimate_only: true`, sonra `generations_count: 1`. **Çağrıyı tekrarlama**, her tekrar yeniden ücretlenir. Beklerken `creative_get_flow_run_status` ile sor.
- Kelime zamanları aynı sorguda ücretsiz gelir.
- Çıktı: `public/ev-genci-<N>/<karakter>.mp3` ve `<karakter>-words.json`:
  `[{"w": "Kerem!", "start": 0.16, "end": 0.76}, …]`
- Harcanan krediyi kullanıcıya söyle (B4 yaklaşık 979 kredi tuttu).

### Müzik ve efekt
- Müzik kodla üretilir, kredi harcamaz. Dizinin teması `tema_evgenci.py` içindedir.
- Örnek karışım: `scripts/synth/b4_ses.py`. Yeni bölüm için kopyala, sahne sürelerini ve işaretleri değiştir.
- Öncelik: **konuşma > efekt > müzik > ortam.** Konuşma -20 dB iken müzik -36 dB civarı. Konuşurken müzik 5 dB, efekt ve ortam 3 dB daha iner. Kullanıcı yüksek uğultudan şikâyet etti, ortam sesini alçak tut.
- Videoya ekleme: `-af "volume=9dB,alimiter=limit=0.8:level=false:attack=2"` (`b4_ses.py` çıktısı için).
- Sesi sen duyamazsın: ölçümü söyle, dinlemeyi kullanıcıdan iste.

## 6. Blender

### Referanslar
- Karakterler: `docs/karakterler/evgenci/` (`…Donus.jpg` dört yönden görünüş, `KeremYuzAcilari.jpg` yüz). Renkler ve ölçüler: `src/Cast/evgenci.ts`, `src/EvGenci/b3cast.ts` (Emre), `b4cast.ts` (Tayfun).
- Mekânlar: `docs/evgenci/mekanlar/` (oda, mutfak, salon, koridor, balkon, kapı önü).
- Salon görselindeki sehpada duran kırmızı kutu **demliktir**. Mutfak penceresinin yeri açıya göre değişir; 3B'de tek bir yer seç ve sabitle.

### Görünüm [öneri]
İlk aday: düz renkli, sade biçimli 3B; elle çizilmiş bölümlerin renk paletiyle. Gerçekçi insan yapma: hem çok zor, hem dizinin havasını bozar. Karar görünüm denemesinde kullanıcınındır.

### Dosya düzeni [öneri]

    blender/ortak/     karakter.py, mekan.py, malzeme.py, agiz.py
    blender/b5/        sahne1.py, sahne2.py …
    blender/cikti/     ara kareler (git'e girmez)
    public/ev-genci-5/ sesler ve Remotion'a giren sahne videoları

- Her şey betikle kurulur; `.blend` dosyası betikten yeniden üretilebilir olmalı. Karakter ve mekân bir kez kurulur, bütün sahneler aynısını kullanır.
- Çalıştırma: `blender -b --factory-startup -P blender/b5/sahne1.py -- --kareler 1,60,120`
- Dışarıdan hazır model gerekirse önce kullanıcıya sor, lisansını yaz.

### Render ayarları
- 1080×1920, **30 kare/sn**. Renk: `scene.view_settings.view_transform = 'Standard'`; yoksa palet soluklaşır.
- Çıktı **PNG karelerdir**, doğrudan video değil: render yarıda kalırsa kaldığı kareden sürer.
- Remotion 0. kareden, Blender varsayılan olarak 1. kareden başlar. Sahnede `frame_start = 0` yap.
- Motor adları [denendi, 5.3.1]: `BLENDER_EEVEE` ve `CYCLES`.
- Süre [denendi]: bulutta ekran kartı olmadan, neredeyse boş bir sahnede Cycles 32 örnek kare başına **~23 sn**. Bu hızla 60 saniyelik bölüm (1.800 kare) yaklaşık 11,5 saat sürer. EEVEE bulutta verilen sürede kare çıkaramadı. Bilgisayarda ikisini de ölç; ekran kartı varsa EEVEE ile başla.
- Uzun render'dan önce tahmini süreyi kullanıcıya söyle.

### Dudak hareketi
`src/EvGenci/dialog.tsx` içindeki `talkAt` ile aynı kural: ağız yalnız kelime söylenirken açılır, hece ritminde salınır. Kelime zamanlarını shape key'e yazmak [denendi]:

```python
import json, math
UNLU = 'aeıioöuüAEIİOÖUÜ'

def agiz(words, t):
    """t: kayıttaki saniye → 0…1 ağız açıklığı"""
    w = next((w for w in words if w['start'] - .02 <= t <= w['end'] + .02), None)
    if not w: return 0.0
    p = (t - w['start']) / max(.08, w['end'] - w['start'])
    hece = max(1, sum(c in UNLU for c in w['w']))
    return .22 + .5 * abs(math.sin(p * math.pi * hece))

# replik sahnede `at` saniyesinde başlıyor, kayıtta [bas, son] aralığında
words = json.load(open('public/ev-genci-5/kerem-words.json'))
for f in range(round(at * 30) - 1, round((at + son - bas) * 30) + 2):
    k = kafa.data.shape_keys.key_blocks['agiz']
    t = f / 30 - at + bas
    k.value = agiz(words, t) if bas - .02 <= t <= son + .04 else 0
    k.keyframe_insert('value', frame=f)
```

Replik listesi (`who`, `from`, `to`, `at`, `text`) **tek yerde** durur, örneğin `public/ev-genci-5/replikler.json`. Blender ağzı, Remotion altyazıyı, Python ses karışımını aynı dosyadan okur. [öneri] Böylece üçü birbirinden kaymaz.

## 7. Blender'dan Remotion'a

PNG kareleri sahne başına tek videoya çevrilir. İkisi de Remotion'da denendi, renkler PNG ile en çok 3 birim (255 üzerinden) farklı çıktı:

```bash
# Düz sahne
ffmpeg -framerate 30 -start_number 0 -i blender/cikti/s1/%04d.png \
  -vf "scale=out_color_matrix=bt709:out_range=tv" -c:v libx264 -crf 12 -pix_fmt yuv420p \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 public/ev-genci-5/s1.mp4

# Saydam arka plan (film_transparent = True, PNG RGBA): 3B karakter, Remotion çiziminin üstüne
ffmpeg -framerate 30 -start_number 0 -i blender/cikti/kerem/%04d.png \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuva420p" -c:v libvpx-vp9 -crf 15 -b:v 0 \
  -auto-alt-ref 0 -color_primaries bt709 -color_trc bt709 -colorspace bt709 public/ev-genci-5/kerem.webm
```

Renk etiketlerini atlama; eksik olunca renk kayıyor.

```tsx
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile} from 'remotion';

<Sequence from={0} durationInFrames={S1}>
  <OffthreadVideo src={staticFile('ev-genci-5/s1.mp4')} muted />
</Sequence>
<OffthreadVideo transparent muted src={staticFile('ev-genci-5/kerem.webm')} />
```

**Hazır Remotion parçaları**

| Parça | Dosya |
|---|---|
| Altyazı, konuşma sesi | `src/EvGenci/dialog.tsx`: `Subtitle`, `DialogAudio` |
| iş·ağ gönderisi, renkleri | `src/EvGenci/b3common.tsx`: `Post`, `POSTS`, `AG` |
| Bilgisayar ekranı | `src/EvGenci/b2common.tsx`: `Screen` |
| Logo ve "Devam edecek…" | `src/EvGenci/B4Sahne6.tsx` sonu |
| Kapak örneği | `src/EvGenci/Kapak4.tsx` |

- `dialog.tsx` içinde `ep` yalnız 1–4'ü tanır. Yeni bölümde repliklere `src` ve `words` ver ya da listeye 5'i ekle.
- Kompozisyon `src/Root.tsx` dosyasına eklenir: `EvGenci5Sahne1` … ve tam bölüm.
- 3B telefonun ekranı: ekranı Remotion'da video olarak üret, Blender'da malzemeye doku olarak bağla. [öneri] Kamera sabitse Remotion'da üstüne bindirmek daha kolaydır.

## 8. Komutlar

```bash
npm run dev                                            # Remotion Studio, canlı önizleme
SC=0.4 npm run -s kareler -- <Komp> out/bak.jpg 0 60 120
npx tsc --noEmit
npx remotion render <Komp> out/<ad>.mp4 --crf=20 --log=error
npm run -s qc -- <Komp> out/<ad>.mp4 --no-render
python3 scripts/kit/tempo.py out/<ad>.mp4              # 4 saniyeyi aşan aynı kadraj var mı
python3 scripts/synth/b4_ses.py <çıktı klasörü>        # ses karışımı örneği
```

## 9. Değişmeyen kurallar

- Kullanıcıyla Türkçe, kısa ve sade konuş. Kalite hızdan önce gelir.
- Dikey 1080×1920. Kapakta yazı ve yüz 3:4 ve 4:5 kırpmanın içinde kalır.
- Etkileşim kapanışı yok: logo ve "Devam edecek…" ile biter.
- Gerçek marka adı yok. İş ağı sitesinin gerçek adı hiç geçmez; dizide `iş·ağ` ve `iş·ara` var.
- Karakter hareket hâlindeyken donuk durmaz. Ayak yere, el nesneye gerçekten değer. Nesne düzgün tutulamıyorsa sahneden çıkar.
- Kerem'in kameraya bakışı bölümde 2–3 kez.
- Altyazı sesle birebir aynı. Sesi sonradan hızlandırma.
- Bitmiş her karenin içinden örnek al ve gerçekten bak: tek karelik bozulma, titreme, iç içe geçen el ve kumaş.
- Her değişiklikten sonra commit ve push, yalnız kendi dalına. Kullanıcı istemeden PR yok, kanalda yayın ya da değişiklik yok.
- Repo herkese açıktır: anahtar, e-posta, kişisel bilgi yazılmaz. Ara kareler ve sanal ortam git'e girmez.

## 10. Yeni oturuma yapıştırılacak ilk mesaj

> `docs/blender/ev-genci-tech-stack.md` ve `docs/evgenci/hikaye-dosyasi.md` dosyalarını oku. Ev Genci Kerem'in yeni bölümünü bu düzenle yapacağız: sahneler Blender'da, kurgu, altyazı ve ekranlar Remotion'da, sesler aynı ElevenLabs sesleriyle. Önce bilgisayarımda kurulu olanları kontrol et ve eksikleri söyle. Sonra senaryoya geçmeden, Kerem'i odasında gösteren tek karelik bir görünüm denemesi yap ve kare başına süreyi ölç. Onayımı almadan kredi harcama ve uzun render başlatma.
