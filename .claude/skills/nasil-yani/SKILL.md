---
name: nasil-yani
description: >-
  "Nasıl Yani? – Günlük Farkındalıklar" kanalı için dikey kısa video üretimi. Yeni konu önerme, kanca, senaryo, seslendirme, sahne ve animasyon, müzik, kapak, yayın metni, render, kalite kontrolü ya da kanal analizi istendiğinde kullan. Bu işlerde genel Remotion skill'lerinden önce gelir. "Ev Genci Kerem" bölümleri için yalnız Üretim ve Teknik bölümleri geçerlidir.
---

# Nasıl Yani? video üretimi

Kullanıcıyla Türkçe, kısa ve sade konuş. Kanala günde 1 video girer; yetişmezse kalite kuralı esnetilmez, stoktaki video yayınlanır.

## Önce oku

| İş | Dosya |
|---|---|
| Her video | `docs/kanal-ilkeleri.md` (v3: konu, geri gelme nedeni, kanca, tutma, kapanış, onaylar) ve `docs/kanal-kiti.md` (komutlar, bileşenler) |
| Konu önerme | `docs/video-takip.csv` ve `prompts/` (yapılmış konuyu yeniden önerme), en yeni `docs/analiz-*.md`, `docs/buyume-plani.md` |
| Sahne ve karakter | [gorsel-dersler.md](gorsel-dersler.md), `docs/karakterler.md` |
| Yayın günü | `docs/yayin-takvimi.md` |
| Ev Genci Kerem | `docs/evgenci/hikaye-dosyasi.md` |

En iyi örnek: `prompts/yillar-hizlaniyor.md` + `src/YeniYil/` + `scripts/synth/yil_ses.py`.
Bu dosya ile `docs/` çelişirse ve hangisinin yeni olduğu belli değilse kullanıcıya sor.

## Kapılar

Onay gelmeden sonraki kapıya geçme: **1** fikir ve metafor → **2** kanca (8 aday, en iyi 3'ünün ilk kare taslağı) → **3** senaryo ve çekim listesi → **4** seslendirme → **5** storyboard → **6** render ve kontrol.
Günlük tempoda 1. ve 2. kapı haftada bir, 7 konu için toplu onaylanır.
Kullanıcı "tamamla" derse 5 ve 6'yı durmadan bitir. Kredi harcayan 4. kapı için metin onayı şarttır.

## Metin

- **Süre 35–45 sn, en çok ~95 kelime.** Kısaltma seslendirmeden önce yapılır; sonradan hızlandırma ya da kesme yok.
- **4–6. saniyede somut bir tırmanış gelir.** Vaat cümlesi ("sandığından ilginç") yok.
- **Cevap ortadan önce verilmez.** Olgunun adı söylenirken aynı cümlede yeni bir merak açılır.
- **Tutma haritası:** her senaryoda `docs/kanal-ilkeleri.md` §4 tablosu doldurulur. En riskli bölüm 5–13. saniye.
- **Karakter ve mizah:** §2 uygulanır: tanıdık karakter, en az bir gerçek espri, sessiz bakış yerine söz ya da hareket.
- **Kapanış:** seslendirmede tek istek (varsayılan: iki kelimelik yorum sorusu); diğerleri yalnız simge. Çözümden sonra en çok 5–6 sn. Son kare ilk kareye döner.
- **Uygulamalı deneyde koşulu söyle:** mesafe, ekran, "olmadıysa şunu dene". Kör nokta videosunda söylenmediği için izleyicide çalışmadı.
- **Uydurma bilgi yok.** Kesin / tahmin / söylenmeyecek listesi ve kaynak bağlantısı senaryo dosyasına yazılır. Okunamayan kaynak için "yalnız özet okundu" notu düşülür.

## Seslendirme (ElevenLabs)

- Ses: Mustafa Silici, `fg8pljYEn5ahwjyOQaro`, model `eleven_v4`.
- Önce `estimate_only`, sonra `generations_count: 1`. Hata ya da beklemede **çağrıyı tekrarlama**; `creative_get_flow_run_status` ile sorgula. Her tekrar yeniden ücretlenir.
- Kelime zamanları aynı durum sorgusunda ücretsiz gelir → `public/<slug>/words.json`.
- Harcanan krediyi kullanıcıya bildir. Gülme/kıkırdama etiketi kullanma.
- Müzik ve efektler kodla üretilir (`scripts/synth/`), kredi harcanmaz.

## Üretim

1. `npm run yeni -- <slug> <Klasor> <Komp> "<Konu>"`
2. `npm run -s zamanlama -- text prompts/<slug>.md` → ses → `npm run -s zamanlama -- build prompts/<slug>.md public/<slug>/words.json src/<Klasor>/timing.ts`
3. Sahneler: `src/<Klasor>/Shots.tsx`, sıralama `Reel.tsx`. Zamanları elle yazma, `T.<sahne>` kullan. Altyazı sesle birebir aynıdır.
4. Önizleme: `npm run -s kareler -- <Komp> out/<ad>.jpg <kareler>`. Görseli aç ve gerçekten bak; her sahneden en az başlangıç, orta ve son kare.
5. Ses karışımı: ses önde, müzik ve uğultu düşük. Hedef yaklaşık −16 LUFS, tepe −1,5…−2 dBFS.
6. Render (arka planda): `flock out/remotion.lock npx remotion render <Komp> out/<slug>.mp4 --crf=20 --browser-executable=/opt/pw-browsers/chromium --log=error`
7. `npm run -s qc -- <Komp> out/<slug>.mp4 --no-render`. ❌ varken teslim etme; ⚠️ varsa görsele bakıp nedenini söyle.
   Ardından `python3 -I scripts/kit/tempo.py out/<slug>.mp4`: 4 sn'yi aşan aynı kadraj varsa düzelt ya da nedenini söyle (bakış deneyi istisna). Aynı ölçümü storyboard'da çekim listesinden de yap; renderı bekleme.
8. Kapak: metin ve yüz 3:4 ve 4:5 kırpmanın içinde kalır. 0. kare de kapak kadar güçlü olmalı.
9. Yayından önce kullanıcıya 3 kişilik sıkılma testini hatırlat (konuyu bilmeyen 3 kişi: nerede sıkıldın, ne anlattı, sonuna kadar izler miydin).
10. Teslim: video, kapak, başlık, YouTube açıklaması, Instagram/TikTok metni, sabit yorum. Onaylı dosyalar `docs/<slug>/` altına.
11. `docs/video-takip.csv`'ye satır ekle (seri, kanca türü ve metni elle). Sayılar: `python3 scripts/kit/takip.py`.
12. **Drive yedeği** (kullanıcı isteği): biten video, kapak ve metinler kullanıcının Drive'ındaki "Nasıl Yani" ya da "Ev Genci Kerem" klasörüne yüklenir. Drive bağlayıcısı çağrı başına ~7,5 MB dosya alır; sığmayanı bölme, kullanıcıya söyle.

Sesi kulakla dinleyemezsin. Ölçüm sonuçlarını söyle, dinlemeyi kullanıcıdan iste.

## Teknik

- **Remotion süreçleri aynı anda çalışmaz.** Hepsi `out/remotion.lock` kilidini kullanır (`mkdir -p out`). `--concurrency` verme.
- Görseller yalnızca kodla çizilir; dışarıdan ya da yapay zekâyla üretilmiş görüntü yok.
- Her değişiklikten sonra commit ve push.
- Genel Remotion skill'leri API bilgisi içindir. Şu önerileri burada **geçerli değildir**: Studio'yu açmak, yeni proje kurmak, altyazıyı `Caption` biçimine çevirmek, render için ayrıca izin beklemek. Paket ekleme ya da sürüm yükseltme kullanıcıya sorulur.

## Ölçüm

- `python3 scripts/kit/yt_acik.py`: kanalın herkese açık sayıları. `python3 scripts/kit/yt_rakip.py`: Türkçe rakip taraması; "kat", videonun kendi kanal ortancasını kaç kez aştığıdır.
- Elde tutma, izlenme süresi ve video başına abone yalnız OAuth ile gelir (`yt_analiz.py`). Veri yoksa tahmini veri gibi sunma.
- 1.000–1.500 izlenme, küçük Türkçe kanallarda olağan banttır (24 Aralık 2026 taraması: 34 kanalın 17'si); başarı sayma. Az videodan kesin kural çıkarma.

## Sınırlar

- Kanalda hiçbir şeyi (video, başlık, kapak, yorum) kullanıcının açık isteği olmadan yayınlama, değiştirme, silme.
- Anahtar ve parolayı sohbette isteme, dosyaya yazma. Kişisel bilgileri dosyalara ve dış isteklere koyma.

## Ev Genci Kerem'de farklı olanlar

Etkileşim kapanışı yok: logo ve "Devam edecek…" ile biter. Gerçek marka adı geçmez; iş ağı sitesinin adı hiç kullanılmaz.

## Öğrendikçe güncelle

Kullanıcı bir hatayı düzeltirse ya da ölçüm yeni bir şey gösterirse kuralı ilgili dosyaya tek cümleyle ekle; eskisiyle çelişiyorsa eskisini değiştir.
