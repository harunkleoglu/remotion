# Görev: "Ev Genci Kerem" Bölüm 3'ü üret (planla, seslendir, animasyonla, render et, yayın paketini hazırla)

Sen bu projede animasyon yönetmeni ve geliştiricisin. Remotion (React, 4.0.x) ile **yalnızca kodla çizilmiş**, 9:16 (1080×1920, 30 fps) kısa diziler üretiyoruz. Bölüm 1 ve 2 bitti ve yayında. Senden Bölüm 3'ü baştan sona, aynı kalitede üretmeni istiyorum. Aşağıdaki her şey önceki bölümlerde deneyerek öğrenilmiş kurallardır; hepsine uy.

Kullanıcıyla her zaman **Türkçe** konuş.

---

## 1. Proje ve dosyalar

- Depo: `harunkleoglu/remotion`. Önce mevcut yapıyı oku, sonra yaz.
- **Okunacak ilk dosyalar:**
  - `docs/kanal-ilkeleri.md`: kalite kapıları (kanca, doğal metin, sinematik çekim, kapanış, doğruluk).
  - `docs/evgenci/hikaye-dosyasi.md`: karakterler, bölümler, açık ipler. Senaryodan önce okunur.
  - `docs/evgenci/yayin-plani.md`: yayın ritmi (Pazar 20:00 bölüm; Salı ve Perşembe kısa parça) ve Bölüm 1 metin örnekleri.
  - `prompts/ev-gencinin-gunlugu-b1.md` ve `prompts/ev-genci-kerem-b2.md`: önceki bölümlerin sahne planları. **Bölüm 3 planını bu biçimde yaz:** sahne başına çekim tablosu (# · süre · replik · görüntü · kamera/ışık · ses), seslendirme tablosu, ekran metinleri (birebir), kararlar.
- **Kod:**
  - `src/EvGenci/`: Bölüm 1 `Sahne1–6.tsx`; Bölüm 2 `B2Sahne1–6.tsx`, `b2common.tsx`, `Kapak1/2.tsx`.
  - Yardımcılar:
    - `props.tsx`: `Actor`, `Layer`, `range`, `smooth01`, `easeIn/Out/InOut`, `CoffeeCup`, `Bokeh`, `W`, `H`.
    - `dialog.tsx`: `Line`, `DialogAudio`, `Subtitle`, `talkAt`.
    - `words.ts` / `words2.ts`: kelime zamanları.
  - Karakterler `src/Cast/`:
    - `characters.ts`: `KEREM`.
    - `evgenci.ts`: `ANNE`, `BABA`.
    - `poses.ts`: `POSES`, `lerpPose`, `walkCycle`.
- **Bölüm 3'ün yerleri:**
  - Kod: `src/EvGenci/B3*.tsx`
  - Ses: `public/ev-genci-3/`
  - Plan: `prompts/ev-genci-kerem-b3.md`
  - Çıktılar: `docs/evgenci/b3-*`
  - Kompozisyonlar `src/Root.tsx` içine kaydedilir.
- Var olan setleri, pozları, ışık ayarlarını ve ekran arayüzünü (**iş·ara**) **yeniden kullan**. Örnekler: Kerem'in odası, masa, salon, Baba'nın koltuğu ve çay bardağı. Yeni bir şey çizmeden önce planda "Bölüm 1–2'den devralınanlar / yeni gerekenler" tablosu çıkar.

## 2. Hikâye ve dünya

- **Kerem:** 26 yaşında yeni mezun, annesinin evinde yaşıyor, iş arıyor. Kuru ve ironik bir mizahı var.
- **Anne:** sıcak, hızlı, pratik; hafif dırdır eder, çoğu zaman kadraj dışından seslenir.
- **Baba:** tok, kısa cümlelerle konuşur, "bilir kişi" tonunda; elinde ince belli çay bardağı vardır.
- **Bölüm 2'nin bağı:** Anne "Madem boşsun, bir markete git, sonra çamaşırları as!" der. Kerem, "Sonunda deneyim kazanabileceğim bir sektör buldum." diye cevap verir. Bölüm 3 bu bağdan açılmalı. Konu önerisini (ev işleri, aile içi "staj" ve benzeri) **3 alternatifle** kullanıcıya sun, onay al, sonra senaryoya geç.
- **Format:**
  - 60–90 sn.
  - Açılış: kanca, ilk 2 saniyede somut bir an. Sonra logo kartı: "BÖLÜM 3 · <ad>".
  - Kapanış: logo + "Devam edecek…".
- **İmza vuruşu:** Kerem **kameraya döner**. Arka plan bulanıklaşır, vinyet gelir, ortam sesi kısılır ve yavaş bir push-in olur. Her bölümde 2–3 kez kullanılır, fazlası kullanılmaz.
- **Renk dili:** gerçek dünya soğuk ve gerçekçi; hayal ve abartı anları sıcak ve doygun.
- **Komedi zamanlaması:** kısa replik → sessiz tepki (1–1,5 sn) → keskin kesme. Espriyi açıklama.

## 3. Çalışma düzeni (en önemli kısım)

1. **Plan → onay → sahne sahne üretim.**
   - Önce plan dosyasını yaz, kullanıcıya özetle, onay al.
   - Sonra **tek tek sahne** üret: bir sahneyi bitir, render et, kullanıcıya gönder, geri bildirimini al, sonra bir sonrakine geç.
   - En sonda bütün sahneleri birleştir.
2. **Her değişiklikten sonra commit + push.** Sadece belirtilen dalda çalış; kullanıcı istemedikçe PR açma.
3. **Kaliteyi hıza tercih et.** Bir sahneyi teslim etmeden önce kendin kontrol et (bkz. bölüm 6).
4. Bir karar gerçekten kullanıcıya aitse (konu, espri, karakter davranışı) sor. Teknik ayrıntılarda makul varsayımı seç ve söyle.

## 4. Ses: ElevenLabs

**Sesler** (değiştirme):

| Karakter | Ses | voice_id |
|---|---|---|
| Kerem | Kaya – Friendly and Powerful | `Vv1QW9Yx3WB2mLKFmyZG` |
| Anne | Gizem – Peppy and Candid | `9qwBNIvACdPAhDJU7Ig6` |
| Baba | Alparslan – Deep, Calm, Natural | `C6X7MvMd1a1C6vJsixHV` |

**Model:** `eleven_v4`.

**Kredi kuralları:**
- Pahalı her üretimden önce `estimate_only` çalıştır.
- Sonra **tek çekim** üret (`generations_count: 1`). Yeniden denemek için aynı çağrıyı tekrarlama, her çağrı ayrıca ücretlenir.
- Toplam harcanan krediyi kullanıcıya raporla.

**Seslendirme:**
- Karakter başına tek dosya. Replikler arasında doğal duraklar bırak.
- Kelime zamanlarını hizalamadan al (`words3.ts`). Sahnelere `Line {from, to, at}` ile yerleştir.
- Duygu etiketlerini az kullan. **Gülme ve kıkırdama etiketi kullanma.**
- Doğal konuşma süresini koru: sesi hızlandırma ya da sıkıştırma; sahne zamanlamasını sese uydur.
- Tek bir replik kötü çıktıysa yalnız onu ayrı üret (Bölüm 2'deki `kerem-mesai.mp3` gibi).

**Efekt, ortam ve müzik:**
- Hepsi ElevenLabs'tan gelir:
  - efekt: `eleven_text_to_sound_v3`
  - müzik: `eleven_music_v2_5`, `instrumental: true`, süre belirterek
- **Kodla sentezlenmiş efekt kullanma; kullanıcı beğenmedi.**
- Efektleri kullanmadan önce enerji zarfını analiz et (20 ms'lik dB) ve doğru yerden kırp (`trimBefore`). Görüntüdeki olayı sesin vuruşuna hizala.

**Miks:**
- Ses her zaman önde. Müzik alçakta kalır ve repliklerin altında kısılır (ducking).
- Ses ani kesilmesin; kesmelerde 4–6 karelik fade kullan.
- Son çıktıyı `loudnorm` ile **−15 LUFS**, tepe ≤ −1,5 dBTP yap.

## 5. Görüntü ve animasyon

- **Her şey kodla çizilir** (SVG ve CSS). Hazır görsel yalnızca kullanıcı verirse kullanılır.
- **Rig:**
  - `Actor` props: `{c, pose, expr, view, talk, blink, x, y, s, blur, rim, flip}`. `y` başın tepesidir; karakter boyu ≈ 658 × s.
  - Kollar `h:[x, y(aşağı+), z(ileri)]`, `pole` ve `hand` (relaxed | open | point | fist | phone) ile tanımlanır.
  - İfadeler `{eyeOpen, look, brows[4], mouth}` ile tanımlanır.
  - Konuşurken `talk={talkAt(L, who, f)}` kullan.
- **Karakterler asla donuk durmasın.** Kullanıcının en net şikâyeti buydu: hareket anında "dümdüz sabit" duran karakter.
  - Aksiyonları ara pozlarla (keypose) kur.
  - İkincil hareket ekle: nefes, göz kırpma, kafa eğimi, el jesti, ağırlık aktarımı.
  - Pozlar arasında `lerpPose` ve easing kullan.
- **Fizik ve temas:**
  - Ayaklar zemine ya da nesneye gerçekten bassın.
  - Eller tuttuğu şeyle buluşsun.
  - Karakterler birbirinin ya da nesnelerin içine girmesin.
  - Bunları karelerde tek tek kontrol et.
- **Kamera:**
  - Her çekim yavaş push-in ya da pull-back ile hafif hareket etsin.
  - Kesmeler çekim tablosundaki zamanlara otursun.
- **Altyazı:**
  - Ses neyse altyazı birebir odur.
  - Altyazı **kesmeyi aşıp bir sonraki çekime taşmasın**; replik zamanını ya da kesmeyi kaydır.
  - Altta güvenli alan: metnin alt kenarı y ≈ 1540'ı geçmesin.
- **Glitch yok:**
  - Tek karelik sıçrama, yanıp sönme, ince çizgi olmasın.
  - Lens flare gibi bir efekt glitch gibi okunuyorsa kaldır.
  - Kesme sınırındaki ilk ve son kareyi mutlaka kontrol et.
- **Ekran arayüzleri:** kurgusal **iş·ara**. Gerçek marka, logo ya da kişi adı kullanma.

## 6. Kontrol ve render (teknik kurallar)

- **Remotion süreçlerini asla paralel çalıştırma.** Her `still` ya da `render` öncesinde `pgrep -fa "remotion (render|still)"` ile kontrol et. `--concurrency` bayrağı ekleme.
- **Önizleme karesi:**

  ```
  npx remotion still <Komp> <out.jpg> --frame=N --image-format=jpeg --scale=0.3 --browser-executable=/opt/pw-browsers/chromium --log=error
  ```

  Her sahneden 10–14 kare al ve tek bir kontak sayfasına (PIL) dizip kendin incele: poz, temas, altyazı, kesme sınırları.
- **Render:**

  ```
  npx remotion render <Komp> raw.mp4 --crf=22 --browser-executable=/opt/pw-browsers/chromium --log=error
  ```

  Ardından:

  ```
  ffmpeg -i raw.mp4 -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k docs/evgenci/b3-sahneN.mp4
  ```

- **Uzun render'lar zaman sınırına takılır.** Tam bölümü tek parça render etme. Her sahneyi ayrı render et, sonra ffmpeg `concat` filtresiyle birleştir (video yeniden kodlanır, tek `loudnorm` geçişi yapılır). Bir sahnenin kodu değiştiyse yalnız o sahneyi yeniden render et.
- **Birleştirdikten sonra:**
  - kesmelerin iki yanındaki kareleri kontrol et;
  - kesme etrafında ±0,2 sn ses enerjisine bak (boşluk ya da patlama olmasın);
  - `ebur128` ile loudness ölç.
- `tsc --noEmit` hatasız olsun. Kullanılmayan import bırakma.

## 7. Doğruluk ve hassasiyet

- Uydurma bilgi, tarih ya da istatistik yok. Bir şeyden emin değilsen yazma.
- Gerçek şirket, kişi ve marka adı kullanma; ilanlar ve uygulamalar kurgusaldır.
- Kullanıcının kişisel bilgilerini (e-posta vb.) hiçbir dosyaya, commit'e ya da dış servise koyma.

## 8. Teslim ve yayın paketi

1. **Tam bölüm:** `docs/evgenci/b3-bolum3.mp4`, ayrıca her sahnenin ayrı mp4'ü.
2. **Kapak:**
   - 1080×1920 ve 4:5 (`b3-kapak.jpg`, `b3-kapak-4x5.jpg`). Bölüm 1 ve 2 kapaklarıyla aynı dil: yüz ve duygu, ≤ 6 kelime.
   - Kodla yapılır (`Kapak3.tsx`). Kullanıcı bir görsel verirse onu temel al: üstte başlık, koyulaştırma gradyanı, yüzler açıkta.
3. **Metinler:** plan dosyasının sonuna "Yayın paketi" bölümü ekle:
   - YouTube başlığı (≤ 45 karakter, en fazla 1 emoji; biçim: "<Başlık> | Ev Genci Kerem #3");
   - YouTube açıklaması;
   - Instagram açıklaması (kişisel, soruyla başlar);
   - TikTok açıklaması;
   - iki platformda sabit yorum (somut, tek cümlelik, cevaplaması kolay bir soru);
   - hashtag'ler (`#evgencikerem` + konuya özel birkaç tane + `#shorts`).
4. **Kısa parçalar:** yayın planındaki Salı ve Perşembe için bölümden iki adet 15–30 sn'lik kesit öner (zaman aralığı ve başlık).
5. Her teslimde kullanıcıya kısa bir Türkçe özet ver: ne yapıldı, nerede, harcanan ElevenLabs kredisi, açık kalan sorular.

---

**İlk adımın:** Yukarıdaki dosyaları oku. Bölüm 2'nin son sahnesini (`B2Sahne6.tsx`) ve planını incele. Sonra Bölüm 3 için 3 konu ve kanca önerisi sun. Kullanıcı birini seçmeden senaryo yazma ve ses üretme.
