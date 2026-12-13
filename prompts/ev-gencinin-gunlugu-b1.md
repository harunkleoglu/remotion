# Ev Gencinin Günlüğü · Bölüm 1 "Ben Böyle Hayal Etmemiştim": Sahne Planı

**Tür:** Dizi (komedi-dram, dördüncü duvar kırılır) · **Format:** 9:16, 1080×1920, 30 fps
**Kompozisyon:** EvGenci1 · **Ses klasörü:** public/ev-genci-1/ · **Kod klasörü:** src/EvGenci/
**Süre:** ~90 sn senaryo + ~6 sn etkileşim kapanışı (bkz. Açık kararlar)
**Görsel yöntem:** `src/Cast` 2.5D karakter iskeleti + kodla çizilmiş katmanlı setler (paralaks, motive ışık, gren, vinyet). Hazır görsel yok.

---

## 0. Dizinin görsel kimliği

- **İki dünya, iki renk:**
  - *Hayal* (Sahne 1): sıcak altın saat, yumuşak hale, ışık parçacıkları, hafif ağır çekim, geniş açılar. Renk: bal, krem, şampanya.
  - *Gerçek* (Sahne 2–6): ev ışığı. Sabah perdeden giren soğuk gri-mavi, mutfakta floresan beyazı, akşam sarı abajur ve monitörün mavisi. Doygunluk düşük, renk ayarı gerçekçi.
- **Kameraya dönüş anları:** Kerem kameraya her baktığında arka plan hafif bulanıklaşır, ortam sesi kısılır, kamera yavaş bir push-in yapar. Dizinin imza vuruşu bu.
- **Tipografi:** ince ve açık aralıklı. Dizi adı "EV GENCİNİN GÜNLÜĞÜ" daktilo/el yazısı karışımı bir kart olur ve günlük sayfası dokusu taşır.
- **Ölü an yok:** Her çekimde kamera ya da ışık hareket eder. Diyaloglarda karşılıklı kesme, en uzun çekim ~3 sn.

## 1. Oyuncu kadrosu

| Karakter | Kaynak | Yapılacak |
|---|---|---|
| **Kerem** (23, yeni mezun) | Mevcut `KEREM` (31) | Gençleştirilmiş varyant: daha ince yüz, sakal gölgesi çok hafif ya da yok, kırışık yok, saç biraz daha dağınık. 4 kıyafet: **cübbe + kep**, **pijama** (gri-mavi çizgili), **evde** (eşofman + tişört), **dışarı** (mont + market poşetleri). Yeni ifadeler: uykulu, bıkkın, kameraya düz bakış, umutlu, "yüz düşmesi". |
| **Anne** (~50) | Yeni | Sıcak ama pratik. Kısa ve dalgalı kumral saç, hırka, ev elbisesi ya da pantolon, terlik. Kapı aralığında görünme pozu, eli belde poz, tepsi tutma pozu. |
| **Baba** (~55) | Yeni | Kır saçlar, hafif açılmış alın, bıyık, yelek ya da düğmeli gömlek, okuma gözlüğü burnunun ucunda. Masada oturma, çay bardağı, gazete veya telefon tutma pozları. |
| Mezunlar (figüran) | Mevcut Ece, Arda | Sahne 1'de arka planda, cübbeli ve odak dışı. |

Gerekli rig eklemeleri:
- Kep ve cübbe (kostüm katmanı).
- Pijama deseni (gövde yüzeyine `warpPath` ile çizgiler).
- Bıyık.
- Okuma gözlüğü (mevcut gözlük, aşağı konumlu).
- El nesneleri: ekmek dilimi, çay bardağı, market poşeti, araba anahtarı, kahve fincanı, laptop.
- Konuşma için `talk` değeri, kelime zamanlarından otomatik ağız açıklığı.

## 2. Setler

| Set | Kullanıldığı yer | Motive ışık | Katmanlar (arkadan öne) |
|---|---|---|---|
| **Mezuniyet alanı** | S1 | Batan güneş (arka ışık), kenar ışığı | Gökyüzü gradyanı → tribün/bayrak silüetleri → odak dışı mezunlar → Kerem → uçuşan konfeti ve toz |
| **Hayal vinyetleri** (4 mini set) | S1 | Her biri kendi kaynağıyla: ofis camı, ev penceresi, anahtarın parlaması, kahve buharındaki pencere ışığı | Cam cepheli ofis, modern salon, avuçta araba anahtarı, laptop ile kahve |
| **Kerem'in odası: sabah** | S2 | Perdeden sızan soğuk gün ışığı huzmesi, havada toz | Duvar (posterler, diploma çerçevesi henüz duvara asılmamış, yerde duruyor) → masa ve kapalı laptop → yatak, dağınık yorgan → kapı (sağda, açılabilir) |
| **Mutfak** | S3 | Pencereden sabah ışığı + tavan lambası | Fayans, dolap, pencere → kahvaltı masası (çay, peynir, zeytin, domates, ekmek sepeti, demlik) → karakterler |
| **Kerem'in odası: gündüz masa** | S4 | Monitörün mavisi + yan pencere | Aynı oda, kamera masaya dönük. Ekranda CV ve ilan arayüzü (kurgusal marka). |
| **Apartman kapısı / antre** | S4 sonu | Merdiven otomatiği (sarı) | Dış kapı, ayakkabılık, Kerem poşetlerle |
| **Kerem'in odası: akşam** | S5–S6 | Sarı masa lambası + monitör, pencere lacivert | Aynı oda, gece renk ayarı |

Odayı tek set olarak kuracağız ve sabah, gündüz ve akşam ışık ayarlarıyla üç kez kullanacağız. Bu tutarlılık sağlar ve işi azaltır.

## 3. Çekim listesi

Süreler senaryodaki aralıklara göre hesaplandı. Kesin zamanlar seslendirmenin kelime hizalamasından gelecek.

### Sahne 1: Gelecek hayalleri (0–15 sn)
| # | Süre | Ses / replik | Ölçek / açı | Kamera | Işık | Ses efekti / müzik |
|---|---|---|---|---|---|---|
| 1.1 | 0–2,5 | DS: "Üniversiteye başladığımda hayatımı çok güzel planlamıştım." | Alttan geniş; kep havada, gökyüzüne karşı **ilk kare** | Kep yükselirken yavaş tilt-up, ağır çekim | Batan güneşte kontra ışık | İlham veren müzik ilk vuruşla girer, kalabalık uğultusu |
| 1.2 | 2,5–5 | "22 yaşında mezun olacaktım." | Orta plan, Kerem cübbeli ve gülüyor, arkada odak dışı mezunlar | Hafif dolly-in | Altın kenar ışığı | Alkış kuyruğu |
| 1.3 | 5–8 | "24 yaşında arabamı alacaktım." | Aşırı yakın: avuçta araba anahtarı, metalde ışık parlaması | Yavaş döner kaydırma | Sıcak spekülar | Anahtar şıngırtısı |
| 1.4 | 8–11 | "26 yaşında kendi evime çıkmış…" | Geniş: modern salon, Kerem pencere önünde | Push-in | Büyük pencereden gün ışığı | — |
| 1.5 | 11–14 | "…kariyerimde ilerlemiş olacaktım." | Omuz üstü: cam ofiste laptop + kahve, buhar | Odak kaydırma: kahveden Kerem'in gülen yüzüne | Ofis camı, şehir bokeh | Klavye tıkırtısı |
| 1.6 | 14–15 | — | Kerem'in mutlu yakın planı | Donma | Işık bir anda söner | **Müzik kayıt cızırtısıyla kesilir** → 0,4 sn sessizlik |

### Sahne 2: Gerçek hayat (15–30 sn)
| # | Süre | Ses / replik | Ölçek / açı | Kamera | Işık | Ses |
|---|---|---|---|---|---|---|
| 2.1 | 15–17 | (horlama) → kapı açılır | Tepeden: Kerem pijamayla yüzükoyun, yorgan yarı yerde | Statik → hafif sallantı | Perdeden soğuk huzme, toz | Oda tonu, uzakta kuş, kapı gıcırtısı |
| 2.2 | 17–18,5 | Anne: "Kalk artık, saat on bir oldu!" | Kapı aralığında Anne, orta plan, Kerem'in POV'u | Kısa whip-pan | Koridorun sıcak ışığı | — |
| 2.3 | 18,5–21 | Kerem: "Anne, dün gece üçe kadar iş ilanlarına baktım." | Yatakta yakın, yastığa yarı gömülü yüz | Statik | Huzme yüzünde | Uykulu ses |
| 2.4 | 21–22 | Anne: "İş buldun mu?" | Anne yakın | Mini push-in | | |
| 2.5 | 22–23 | Kerem: "Hayır." | Kerem yakın | | | |
| 2.6 | 23–25 | Anne: "O zaman niye üçe kadar oturdun?" | Anne, eli kapı kolunda, kafa eğik | | | |
| 2.7 | 25–26,5 | (sessiz) | Kerem yakın: ağzını açar, durur, kapatır | Statik, ritim için uzun tutulur | | Tik-tak, kapı kapanır |
| 2.8 | 26,5–28,5 | DS: "Evet… Planımda ufak bir sapma oldu." | **Kameraya döner**, düz bakış, yüz ekranın üçte biri | Yavaş push-in, arka plan bulanıklaşır | | Ortam kısılır |
| 2.9 | 28,5–30 | — | **Dizi adı kartı** "EV GENCİNİN GÜNLÜĞÜ" | Günlük sayfası kayar, yazı mürekkeple belirir | | Kısa tema motifi (2 nota) |

### Sahne 3: Kahvaltı toplantısı (30–50 sn)
| # | Süre | Ses / replik | Ölçek / açı | Kamera | Işık | Ses |
|---|---|---|---|---|---|---|
| 3.1 | 30–32 | — | Kurulu masa, tepeden | Yavaş kayma | Pencere + tavan lambası | Çatal-bıçak, çay kaşığı şıngırtısı |
| 3.2 | 32–34 | Baba: "İş başvurularından haber var mı?" | Baba, orta yakın, gözlük burnunda | Statik | | |
| 3.3 | 34–37 | Kerem: "Yok baba, dün de on iki yere başvurdum." | Kerem, ekmeğe peynir sürerken | | | |
| 3.4 | 37–41 | Baba: "Sen böyle internetten başvurma. Git, yüz yüze konuş. Kendini göster." | Baba, işaret parmağı havada | Mini push-in | | |
| 3.5 | 41–43 | Kerem: "Baba, şirket Amerika'da." | Kerem, düz yüz | Statik | | |
| 3.6 | 43–45 | Baba: "Türkiye'de şirket kalmadı mı?" | Baba | | | |
| 3.7 | 45–47 | Anne: "Komşunun oğlu işe başlamış bu arada." | Anne çay doldururken, masanın yanında | Rack-focus: Anne → Kerem | | Çay dökülme sesi |
| 3.8 | 47–48 | (ekmek bırakılır) | **Aşırı yakın: el, ekmek yavaşça tabağa** | Ağır çekim | | Tok bir "tık", ortam düşer |
| 3.9 | 48–50 | Kerem: "Günaydın demekle yetinseydik keşke." | Kerem yakın, gözler masada | Statik | | |

### Sahne 4: Kariyer mesaisi (50–70 sn)
| # | Süre | Ses / replik | Ölçek / açı | Kamera | Işık | Ses |
|---|---|---|---|---|---|---|
| 4.1 | 50–53 | DS: "Dışarıdan bakınca hiçbir şey yapmıyormuşum gibi görünüyor." | Geniş: oda, Kerem masada sırtı dönük | Yavaş dolly-in | Monitör mavisi + yan pencere | Laptop açılış sesi |
| 4.2 | 53–56 | "Aslında her gün iş arıyorum…" | Ekran yakın: CV düzenleniyor | Ekranda imleç hareketi | | Klavye |
| 4.3 | 56–58,5 | "…eğitim alıyorum…" | Omuz üstü: online ders videosu, not defteri | | | |
| 4.4 | 58,5–61 | "…yeni şeyler öğreniyorum." | Kerem yakın, kararlı yüz, gözlerde ekran yansıması | Push-in | | **Müzik hafifçe yükselir** |
| 4.5 | 61–62,5 | Anne (koridordan, ekran dışı): "Markete gider misin?" | Kerem yakın, kafa kapıya döner | Müzik kesilir | | |
| 4.6 | 62,5–64 | Kerem: "Anne, çalışıyorum şu an!" | Kerem, sandalyede yarı dönük | | | |
| 4.7 | 64–65 | Anne: "İş mi buldun?" | Kapı aralığında Anne | | | |
| 4.8 | 65–66,5 | Kerem: "Hayır ama..." | Kerem | | | |
| 4.9 | 66,5–68 | Anne: "Tamam işte. Ekmek de al." | Anne, kapıdan çekilirken | | | |
| 4.10 | 68–70 | — | **Sert kesme:** Kerem antrede, montla, iki elinde market poşeti, yüzü ifadesiz | Statik, simetrik kadraj | Merdiven otomatiği | Poşet hışırtısı, otomatik "tık" |

### Sahne 5: Beklenmedik gelişme (70–85 sn)
| # | Süre | Ses / replik | Ölçek / açı | Kamera | Işık | Ses |
|---|---|---|---|---|---|---|
| 5.1 | 70–72 | — | Oda, akşam; pencere lacivert, Kerem masada | Zaman geçişi: ışık sarıya döner | Masa lambası + monitör | Uzakta TV sesi |
| 5.2 | 72–75 | Anne: "Akşam misafir gelecek. Odanı hazırla, onlar burada yatacak." | Anne odaya girer, elinde temiz çarşaf | | | |
| 5.3 | 75–77 | Kerem: "Peki ben nerede yatacağım?" | Kerem | | | |
| 5.4 | 77–79 | Anne: "Salonda yatarsın. Ne olacak?" | Anne çarşafı yatağa bırakıp çıkar | | | Kapı kapanır |
| 5.5 | 79–85 | Kerem (kameraya): "26 yaşında kendi evime çıkmayı planlıyordum. Şu an kendi odamdan çıkarılıyorum." | **Kameraya dönüş**, yakın | Yavaş push-in, arka plan bulanık | | Ortam kısılır; 2.8 ile aynı imza |

### Sahne 6: Sonraki bölüme bağlantı (85–90 sn)
| # | Süre | Ses / replik | Ölçek / açı | Kamera | Işık | Ses |
|---|---|---|---|---|---|---|
| 6.1 | 85–86 | (bildirim) | Ekran yakın: bildirim kartı "Yeni ilan: Yeni mezun aranıyor" | Hızlı zoom | Ekran ışığı yüze vurur | Bildirim "ding" |
| 6.2 | 86–87,5 | Kerem: "Aaa! Yeni mezun arıyorlar!" | Kerem yakın, gözler parlar | Mini push-in | | Umutlu tek nota |
| 6.3 | 87,5–89 | (kaydırma) | Ekran: ilan aşağı kayar, en altta "Aranan nitelikler: … en az 5 yıl deneyim" görünmeye başlar ama tamamı okunmaz | Kaydırma | | Kaydırma tıkırtısı |
| 6.4 | 89–90 | — | Kerem yakın: yüz düşer | Donma → karartma | | Müzik yine cızırtıyla kesilir (S1'e yankı) |
| 6.5 | 90–91 | — | "Devam edecek..." | Yazı belirir | Siyah | Sessizlik |

> 6.3 notu: Senaryoda yüzün neden değiştiği yazmıyor. "5 yıl deneyim" iması bir öneri. Bölüm 2'de başka bir şey planlıyorsan ilanın sonunu bulanık bırakırız.

### Etkileşim kapanışı (öneri, 91–97 sn)
| # | Ses | Ekran |
|---|---|---|
| E.1 | Kerem (kameraya, sıcak): "Sen mezun olunca kaç yaşında ne yapacağını planlamıştın? Yorumlara yaz." | `Engage` yorum simgesi |
| E.2 | "Sen de ev gencisiysen bir beğeni bırak, yalnız değiliz." | Beğeni simgesi |
| E.3 | "Bölüm 2 için takipte kal." | Takip simgesi → ilk kareye (havadaki kep) döngü |

## 4. Ses planı

**Seslendirme (ElevenLabs, kredi kuralları geçerli: önce tahmin, sonra tek çekim):**
- **Kerem:** ✅ **Tugay Özay Asan - Young Turkish Male** (`voice_id: 0yPH5QBdN7W2kpLjfaL4`, İstanbul aksanı, profesyonel kütüphane sesi). Doğal, hafif ironik okunacak. Dış ses ve diyalog aynı ses olur; dış ses daha alçak ve yakın tonda.
- **Anne:** ✅ **Gizem – Peppy and Candid** (`voice_id: 9qwBNIvACdPAhDJU7Ig6`). Sıcak, hızlı, pratik; hafif dırdır.
- **Baba:** ✅ **Alparslan – Deep, Calm, Natural** (`voice_id: C6X7MvMd1a1C6vJsixHV`). Tok, kısa cümleler, "bilir kişi" tonu.
- Kredi verimi: her karakterin bütün replikleri **tek üretimde** toplanır (repliklerin arasında duraklarla). Kelime hizalamasıyla parçalara bölünür. Toplam 3 üretim olur.
- Kaba karakter sayısı: Kerem ~620, Anne ~260, Baba ~150, toplam **~1.030 karakter** (kapanışla ~1.180).

**Müzik ve ses efektleri:**
- S1: ilham veren müzik → kayıt cızırtısıyla kesilir.
- S2–S3: müziksiz. Yalnızca oda tonu ve gerçek sesler (komedi sessizlikten doğar).
- 2.9: dizinin 2 notalık tema motifi.
- S4: "motivasyon" müziği hafifçe yükselir → Anne'nin sesiyle kesilir. Aynı kesilme şakası tekrarlanır.
- S5–S6: lamba vızıltısı, uzakta TV. Bildirimde umut notası, sonra kesilme.
- Müzik seslendirmenin altında kalır (−18 ile −22 LUFS arası, konuşma anında ducking).

**Altyazı:** Repliklerle birebir aynı olur. Konuşan karakterin adı yazılmaz; renk tonuyla ayrılır (Kerem beyaz, Anne sıcak krem, Baba soğuk gri). Dış ses italik yazılır.

## 5. Üretim sırası

1. **Kadro onayı:** genç Kerem (4 kıyafet), Anne ve Baba için referans sayfaları. *(kredi yok)*
2. **Set onayı:** oda (sabah, gündüz, akşam), mutfak, mezuniyet alanı ve hayal vinyetleri için birer anahtar kare. *(kredi yok)*
3. **Seslendirme:** ses seçimi → tahmin → karakter başına tek çekim → kelime hizalaması. *(kredi)*
4. **Sahne sahne animasyon:** S1 → S6. Her sahne bitince render alınıp sana gösterilir.
5. **Birleştirme**, müzik ve ses efektleri, `npm run qc`, baştan sona izleme.

## 6. Açık kararlar

1. **Kerem'in yaşı:** Referans sayfasında 31 yaşında. Senaryo 22'de mezuniyet ve 26 yaş hedefinden söz ediyor. **Öneri:** 23–24 yaşında gençleştirilmiş varyant. Mevcut 31 yaşındaki Kerem başka videolar için korunur.
2. **Süre:** Kanal kuralı 40–55 sn. Bölüm 90 sn. **Öneri:** Dizi için istisna; hikâye her saniyeyi taşıyor. Alternatif olarak iki parçaya bölmek (S1–S3 / S4–S6) mümkün ama Bölüm 1'in akışı bozulur.
3. **Etkileşim kapanışı ve döngü:** "Devam edecek…" bir kapanış. Sonuna kapanış eklemek dizi hissini zayıflatabilir. **Öneri:** E.1–E.3'teki kısa kapanışı Kerem kameraya söylesin (karakterin içinden). Son kare kep sahnesine döner.
4. **6.3'te yüzün düşme nedeni:** "5 yıl deneyim" mi, belirsiz mi?
5. **Sesler:** ✅ Kerem: Tugay Özay Asan · Anne: Gizem · Baba: Alparslan.
