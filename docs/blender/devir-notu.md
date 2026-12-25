# Blender denemesi: devir notu

Bu dal (`claude/blender-test`) yalnız Blender ile video üretimini denemek içindir. Asıl üretim hattı (Remotion + SVG) `claude/festive-hawking-nvbbd5` dalında sürer; oraya push yapılmaz, oradaki videolar bu denemeden etkilenmez.

## Amaç

Tek soruya cevap: **Blender, "Nasıl Yani?" kısa videolarını şimdiki yönteme göre gözle görülür biçimde daha iyi yapıyor mu ve süresi buna değer mi?**

## Neler hazır

| Konu | Nerede |
|---|---|
| Kanal kuralları, kanca, metin, kapılar | `docs/kanal-ilkeleri.md`, `.claude/skills/nasil-yani/SKILL.md` |
| Görsel hatalar ve dersler | `.claude/skills/nasil-yani/gorsel-dersler.md` |
| Karakterler (Mert, Can) | `docs/karakterler.md`, `src/Cast/` |
| Karşılaştırma videosu: çiğ tavuk | `prompts/cig-tavuk.md`, `src/RawChicken/`, `docs/cig-tavuk/storyboard.jpg`, `docs/cig-tavuk/kapak.jpg` |
| Onaylı ses ve hazır karışım | `public/cig-tavuk/voiceover.mp3`, `karisim.mp3`, `words.json` |

## Test sahnesi (yaklaşık 5 sn, 1080×1920, 30 kare/sn)

Çiğ tavuk videosunun açılışının 3B hâli; böylece iki yöntem aynı sahnede yan yana görülür.

1. Sıcak ışıklı, tertemiz görünen mutfak tezgâhı: kesme tahtasında çiğ tavuk, yanında salata kâsesi, tuzluk, arkada buzdolabı.
2. Işık söner, mor (UV) ışık yanar.
3. Yeşil el izleri tek tek parlar: tavuk, tuzluk, dolap kulpu, salata. Kamera yavaşça yaklaşır, son iz salatada yanar.

İlk denemede karakter yok: 3B insan modellemek ayrı ve büyük bir iştir, önce ışık, malzeme ve kamera kazancı ölçülür. Ses olarak `karisim.mp3` dosyasının ilk 5 saniyesi kullanılabilir (0–5,04 sn: "Çiğ tavuğa dokundun. Mikrobu görebilseydin, mutfağın şimdi böyle parlardı."). Yeni seslendirme üretilmez, kredi harcanmaz.

## Teknik bilgi (25 Aralık 2026'da bakıldı)

- `bpy` PyPI'de var: 5.3.1, `cp313` Linux tekeri, ~427 MB. Ortamda Python 3.13 var. Repo dışında ayrı bir sanal ortama kurulur. Kurulum ve render **henüz denenmedi**.
- `download.blender.org` ağ izninde yok; `bpy` için gerekmiyor.
- Makine: 4 çekirdek, ~15 GB bellek; ekran kartı varsayma. Önce tek kare ile süreyi ölç, sonra örnek sayısını ve çözünürlüğü seç.
- Modeller kodla kurulur; dışarıdan model ya da yapay zekâ görüntüsü alınmaz. Betikler `blender/`, onaylı çıktı `docs/blender/` altına; ara kareler ve sanal ortam git'e girmez.

## Sıra

1. `bpy` kur, basit bir kareyle çalıştığını ve kare başına süreyi doğrula.
2. Sahneyi kur, üç anın (temiz, ışık değişimi, izler) deneme karelerini çıkar, gözle kontrol edip düzelt.
3. Kareleri kullanıcıya gönder ve **onay bekle**; 5 saniyelik render onaydan sonra.
4. Sonunda tablo: görüntü kalitesi, kare başına süre, 45 sn'lik videonun tahmini süresi, karakter sorunu, öneri (Blender'a geç / yalnız bazı sahnelerde kullan / vazgeç). Blender sahnesi MP4 olarak Remotion'a konabilir; üçüncü seçenek olarak değerlendir.

## Sınırlar

- Kullanıcıyla Türkçe, kısa ve sade konuş. Kalite hızdan önce gelir.
- Her değişiklikten sonra commit ve push, yalnız `claude/blender-test` dalına. PR açma.
- Kullanıcı istemeden kredi harcama, kanalda hiçbir şeyi yayınlama ya da değiştirme. Repo herkese açık: kişisel bilgi, anahtar yazma.
