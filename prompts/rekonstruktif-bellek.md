# Rekonstrüktif Bellek: "Öyle Olmamıştı!" — Video Planı (kanal ilkeleri v2)

İlkeler: `docs/kanal-ilkeleri.md` · Kanal: Nasıl Yani? – Günlük Farkındalıklar
**Kompozisyon:** `RekonstruktifBellek` · **Kod:** `src/Memory/` · **Ses klasörü:** `public/rekonstruktif-bellek/`
**Format:** 9:16, 1080×1920, 30 fps · **Tarz:** sinematik hikâye + absürt komedi + psikoloji
**Süre:** senaryo 60 sn hedefliyor; metin olduğu gibi okunursa ~62–66 sn (bkz. §6).

## Onaylanan kararlar (15 Aralık)
- Açılış: **B** (köpekli ağır çekim ön gösterim → kafe).
- Anlatıcı metni: §6'daki kısaltılmış hâl (+ "Peki o video?" köprüsü).
- Ayrı deney cümlesi **yok**: bilgi senaryo içinden verilir. "Sonradan duyulan bilgi" etkisini hikâyenin kendisi gösterir (Can'ın "Kazdı o!" demesiyle Mert'in anısındaki parçanın değişmesi).
- Süre serbest; geçişler akıcı olsun. Hedef: Ev Genci Kerem düzeyinde sinematik anlatım (perspektifli setler, 3B eller, kamera hareketi, motive ışık).
- Karakterler: `src/Cast/memory.ts` (MERT, CAN, MERT_LISE, CAN_LISE) · referanslar `docs/karakterler/bellek/`.

## Kapı 1: Ana fikir

- **Tek cümle:** Bir anıdan ne kadar emin olursan ol, beynin onu her hatırlayışta parçalardan yeniden kurar; o yüzden iki arkadaş aynı günü bambaşka hatırlar.
- **Görsel metafor:** *Aynı sahne, üç kurgu.* Aynı okul duvarı, aynı kadraj, aynı an; yalnız "kurgu" değişir:
  1. Mert'in aksiyon filmi (devasa köpek),
  2. Can'ın komedisi (sinirli kaz),
  3. Eski telefon videosu (küçük tavuk).

  Sahne 4'te bu kareler kırılıp parçalardan yeniden birleşir ve bazı detaylar yer değiştirir. Bellek bir kamera değil, bir kurgu masasıdır.
- **Karakterler:** Mert ve Can, otuzlu yaşlarda, liseden beri arkadaş. Geri dönüşlerde ikisinin lise hâli görünür.
- **Duygusal yay:** Nostaljik keyif → çatışma ("Kaz mı?!") → kahramanlık / rezillik → bilimsel "aaa" → itiraf ve gülme → izleyicinin kendi anısı.

## Kapı 2: Kanca (ilk 3 sn)

Senaryonun açılışı bir *An* kancası: kafe, sohbet. Sorun şu: sessiz izlendiğinde ilk kare iki kişinin kafede oturmasından ibaret, merak uyandırmıyor. Üç aday:

| # | Tür | İlk 3 sn | Ekran yazısı | Not |
|---|---|---|---|---|
| A | An (senaryodaki) | Kafede iki arkadaş, Mert hevesle anlatmaya başlar: "Oğlum, hatırlıyor musun?…" | — | En sadık seçenek; sessiz testte zayıf |
| **B** | Görsel sürpriz (öneri) | **0. kare:** ağır çekimde devasa köpek duvara atılıyor, aksiyon filmi rengi. Mert'in sesi bunun üstünde başlıyor: "Oğlum, hatırlıyor musun?… köpek kovalamıştı." "Kovalamıştı"da kafeye sert kesme. | "Aynı anı. İki farklı hatıra." | Senaryo değişmez, sadece Sahne 2'den 1 sn'lik bir ön gösterim öne alınır. Kapak karesi olarak da güçlü. |
| C | Ters köşe | Can'ın "Ne köpeği? Kazdı o!" repliğiyle açılır, Mert'in cümlesi geri dönüşte duyulur | — | Komik ama bağlamsız başlıyor |

**Önerim: B.** Ses: ilk karede alçak bir "boom" ve köpeğin hırıltısı. Kafeye kesmede kahve fincanı tıkırtısı.
**Başlık önerisi:** "Arkadaşınla Aynı Anıyı Neden Farklı Hatırlarsın?" #shorts

## Bilgi sınırları (uydurma yok)

**Kesin bilinen:**
- Bellek bir kayıt değil, hatırlama sırasında yeniden kurulur (Bartlett, 1932, "Hayaletlerin Savaşı" çalışması).
- Sonradan duyulan bilgi anıyı değiştirebilir (yanlış bilgi etkisi). Loftus ve Palmer (1974) aynı kaza videosunu izletti. Soruyu "çarptığında" yerine "**ezip geçtiğinde**" diye soranlar hızı daha yüksek tahmin etti. Bir hafta sonra, videoda hiç olmayan kırık camı görmüş olduklarını söyleme oranları da daha yüksekti (%32'ye karşı %14).
- Emin olmak doğruluğu garanti etmez. Challenger kazası anıları 2,5 yıl sonra yeniden sorulduğunda, kişiler çok emin oldukları hâlde anıların önemli bir kısmı ilk anlatılarla çelişiyordu (Neisser ve Harsch, 1992).

**Temkinli söylenecek:** Duygular ve beklentiler anının "nasıl" kurulduğunu etkileyebiliyor ("-ebiliyor").

**Söylenmeyecek:**
- "Anılarımızın %X'i yanlış" gibi bir sayı.
- "Beyin her hatırlayışta anıyı siler."
- "Bütün anılar uydurmadır."

**Not:** "Somut deney tutar" dersine göre Loftus deneyi tek cümleyle Sahne 4'e eklenebilir (+4 sn). İsteğe bağlı, bkz. §6.

## Kapı 3: Çekim listesi

Kesin zamanlar seslendirmeden gelecek; parantezdeki süreler tahmindir.

### Sahne 1: Unutulmaz anı (0–8 sn) · kafe, öğleden sonra
| # | Ses / replik | Görüntü | Kamera / ışık | Ses |
|---|---|---|---|---|
| 1.0 | M: "Oğlum, hatırlıyor musun?" | **Kanca B:** devasa köpek, ağır çekim, turuncu-mavi aksiyon rengi, sinema şeridi (letterbox) | Yavaş push-in | Boom, hırıltı |
| 1.1 | M: "…Lisede okuldan kaçarken bizi köpek kovalamıştı." | Kafe, pencere kenarı, iki fincan. Mert keyifli, eliyle anlatıyor | Omuz üstü (Can'ın omzu önde) | Kafe uğultusu, fincan tıkırtısı |
| 1.2 | C: "Ne köpeği? Kazdı o!" | Can yakın plan, kahvesini yudumlarken düz | Ters açı | — |
| 1.3 | M: "Kaz mı?!" | Mert yakın, kaşlar havada | Hızlı push-in | Müzik iğnesi |
| 1.4 | — | **Mert'in gözüne aşırı yakın**; göz bebeğinde köpeğin silueti belirir | Hızlı zoom + beyaz flaş geçişi | Yükselen "whoosh" |

### Sahne 2: Mert'in versiyonu (8–18 sn) · okul arkası, gün batımı (aksiyon filmi)
| # | Ses | Görüntü | Kamera / ışık | Ses |
|---|---|---|---|---|
| 2.1 | Müzik | Okul duvarı. Lise hâlleriyle Mert ve Can koşuyor; arkada kocaman, gözleri parlayan köpek (gölgesi duvarı kaplıyor) | Alçak açı, takip | Davul + bakır üflemeliler (aksiyon) |
| 2.2 | M (dış ses): "Hayvan neredeyse benim boyum kadardı." | Köpeğin ağzı, toz, ağır çekim | Aşırı yakın, sarsıntı | Hırıltı |
| 2.3 | M (dış ses): "Seni de ben kurtarmıştım zaten." | **Ağır çekim:** Mert duvardan atlar, havada Can'ı kolundan çeker; arkadan gün batımı, ışık parlaması (lens flare) | Etrafında yarım dönüş, %25 hız | Müzik doruk, "whoosh" |
| 2.4 | — | İkisi duvarın öbür yanına iner; Mert'in saçı rüzgârda | Kahraman pozu, yavaş push-in | Vuruş |

### Sahne 3: Can'ın versiyonu (18–28 sn) · aynı duvar, düz öğle ışığı (komedi)
| # | Ses | Görüntü | Kamera / ışık | Ses |
|---|---|---|---|---|
| 3.0 | — | **Geri sarma:** 2.4'ten 2.1'e hızla geri (Ev Genci'deki geri sarma efekti); renkler düzleşiyor | Aynı kadraj | Bant geri sarma |
| 3.1 | — | Aynı duvar, aynı kadraj; köpeğin yerinde küçük, kızgın bir **kaz** (kanatlar açık, tıslıyor) | Statik, gündelik | Kaz sesi (tıslama, "honk") |
| 3.2 | C (dış ses): "Oğlum, sen korkudan çöp kutusunun üstüne çıkmıştın!" | Mert çığlık atarak çöp kutusunun üstüne tırmanıyor, Can'ın arkasına saklanmaya çalışıyor; kaz Mert'e bakıyor | Geniş, sabit (komedi kadrajı) | Çığlık (sentez), teneke kutu |
| 3.3 | M: "İftira." | Kafe, Mert ciddi yüzle | Yakın | Kafe ortamı geri |
| 3.4 | C: "Videosu vardı hatta." | Can, sakin, telefonu masaya koyar | Yakın, fincan önde | Telefonun masaya "tık"ı |
| 3.5 | — | Mert'in özgüveni söner: gülümseme düşer, bir damla ter | Push-in | Müzik kesilir |

### Sahne 4: Bilimsel açıklama (28–45 sn) · soyut "kurgu masası"
| # | Anlatıcı | Görüntü | Kamera / ışık | Ses |
|---|---|---|---|---|
| 4.1 | "Peki, aynı olayı yaşayan iki insan nasıl bu kadar farklı şeyler hatırlayabiliyor?" | Karanlık zemin; iki kare yan yana süzülüyor: Mert'in köpekli karesi ve Can'ın kazlı karesi, fotoğraf gibi | Yavaş geri çekilme | Sıcak pad, kafe sesi uzaklaşır |
| 4.2 | "Çünkü beynimiz bir kamera gibi çalışmaz." | Kareler cam gibi kırılıp parçalara ayrılıyor (Voronoi parçalar) | Durağan, parçalar havada | Kırılma, sonra sessizlik |
| 4.3 | "Bir anıyı hatırlarken geçmişten kalan parçaları birleştirerek onu yeniden oluşturur." | Parçalar dönerek yeniden birleşiyor, ama **bazı parçalar yer değiştiriyor**: köpeğin kafası kaz kafasına, gün batımı öğle ışığına dönüyor | Parçalara yakın takip | Parçaların yerine oturduğu "tık"lar |
| 4.4 | "Duygularımız, beklentilerimiz ve sonradan duyduğumuz bilgiler de bu süreci etkileyebilir." | Her kelimede bir parça "boyanıyor": duygu = turuncu parıltı (korku köpeği büyütüyor), beklenti = kahraman pozu, sonradan duyulan = Can'ın sesi bir parçayı değiştiriyor | Yavaş push-in | — |
| 4.5 | "Psikolojide buna rekonstrüktif bellek denir." | **REKONSTRÜKTİF BELLEK** ince, geniş aralıklı yazıyla belirir (1,5 sn) | — | Tek vuruş |
| (4.6) | *(öneri)* "Peki o video?" | Can'ın telefonu karanlıkta yanar | — | Bildirim "ding"i |

### Sahne 5: Gerçek ortaya çıkıyor (45–54 sn) · kafe
| # | Ses | Görüntü | Kamera / ışık | Ses |
|---|---|---|---|---|
| 5.1 | — | Can telefonda kaydırıyor (galeri, tarihler geriye akıyor: 2012…) | Telefon ekranı yakın | Kaydırma tıkırtısı |
| 5.2 | — | İkisi başlarını ekrana eğiyor; yüzlerinde ekran ışığı | Omuz üstü, ikisi kadrajda | Kafe uğultusu kısılır |
| 5.3 | — | **Eski video:** 240p, kare kare donan, tarih damgalı, titrek el kamerası. İki lise öğrencisi küçücük bir tavuktan kaçıyor; tavuk bir adım atınca ikisi birden sıçrıyor | Ekran kadrajı dolduruyor | Sıkıştırılmış ses, tavuk gıdaklaması, iki çığlık |
| 5.4 | — (sessizlik ~1,5 sn) | İkisi ekrana bakıyor, hiç kıpırdamadan | Statik | Sadece kafe ortamı |
| 5.5 | M: "Ama saldırgan bir tavuktu." | Mert, ciddi | Yakın | — |
| 5.6 | — | Can hiçbir şey söylemeden **kameraya bakar** (Ev Genci'deki kameraya dönüş imzası) | Arka plan bulanıklaşır, vinyet | Ortam kısılır |

> ✅ **Uygulandı:** `src/Memory/Sahne5.tsx` (`BellekSahne5`, 12,8 sn). Galeri → 240p video (`VID_0347.3GP`, tarih damgası yok: uydurma tarih vermemek için) → sessiz iki çekim → Mert yakın → Can kameraya. Sesler: `kaydirma.mp3`, `tavuk-video.mp3`, `kafe.mp3`.

### Sahne 6: Kapanış (54–60+ sn)
| # | Anlatıcı | Görüntü | Kamera / ışık | Ses |
|---|---|---|---|---|
| 6.1 | "Bir anıdan çok emin olman, onun tamamen doğru olduğu anlamına gelmez." | Kafe geniş planı, ikisi gülerek tartışmaya devam ediyor (sessiz); pencereden akşam ışığı | Yavaş geri çekilme | Sıcak müzik |
| 6.2 | "Peki senin arkadaşlarınla farklı hatırladığın bir anın var mı?" | `Engage`: yorum simgesi | — | — |
| 6.3 | "Yorumlara yaz. Daha fazlası için Nasıl Yani?'yi takip et." | Kanal logosu, takip simgesi | — | İlk kareye (köpek) döngü |

> ✅ **Uygulandı:** `src/Memory/Sahne6.tsx` (`BellekSahne6`, ~14 sn). Anlatıcı dosyasının 21,6–33,36 sn'si; Mert önce sessizce savunuyor, sonra o da gülüyor; `Engage` + "Nasıl Yani?" başlığı; `kapanis-muzik.mp3` alçakta. Tam video: `src/Memory/RekonstruktifBellek.tsx` (`RekonstruktifBellek`) → `docs/bellek/rekonstruktif-bellek.mp4`.

## Seslendirme ve diyalog planı

| Ses | Kim | Nasıl |
|---|---|---|
| Anlatıcı | ✅ **Mustafa Silici – Voice Actor** (`voice_id: fg8pljYEn5ahwjyOQaro`), `eleven_v4` (kanalın sesi) | Sahne 4 + kapanış tek çekim · `public/rekonstruktif-bellek/anlatici.mp3` (33,3 sn) |
| Mert | ✅ **Emir Berat – Dynamic Podcast Host** (`voice_id: cPlDLyczZI3DeWQCtdoq`), `eleven_v4` | Enerjik, abartmaya meyilli · `public/rekonstruktif-bellek/mert.mp3` (tüm replikler tek dosya) |
| Can | ✅ **Cem – Relaxed and Personable** (`voice_id: XGmF8ef40uAmGiSNFK6y`), `eleven_v4` | Sakin, kuru mizah · `public/rekonstruktif-bellek/can.mp3` |

- Mert ve Can'ın replikleri tek diyalog dosyası olarak üretilir (Ev Genci'deki gibi kişi başına bir dosya ve kelime zamanları).
- Dış sesler (2.2, 2.3, 3.2) aynı seslerle, efektle hafif "anı" filtresi uygulanır.
- Köpek, kafe ortamı ve sinematik darbe ElevenLabs ses efektiyle üretildi (`kopek.mp3`, `kafe.mp3`, `darbe.mp3`); sentez efektler kullanıcı tarafından beğenilmedi. Kaz ve tavuk da aynı yolla üretilecek.
- Kelime zamanları: `src/Memory/words.ts`.

## Üretim listesi (yeni gerekenler)

| Öğe | İş |
|---|---|
| **Mert ve Can** (yetişkin) | Yeni karakter: referans sayfası, dönüş, 8 poz, ifadeler (Ev Genci'de Kerem ve Baba'da yaptığımız gibi). Mert: uzun boylu, dalgalı saç, renkli gömlek. Can: gözlüklü, kısa sakal, sade kazak. |
| **Lise Mert ve Can** | Aynı yüzler, daha genç oranlar; okul forması (beyaz gömlek, lacivert süveter). |
| **Hayvanlar** | Devasa köpek (aksiyon), kızgın kaz, küçük tavuk: kodla çizilen basit 2.5B, koşma ve kanat çırpma döngüleri. |
| **Setler** | Kafe (pencere, masa, fincanlar, perspektifli), okul arka duvarı ve çöp kutusu (üç ayrı ışık ve renk düzeniyle), soyut kurgu masası. |
| **Efektler** | Aksiyon renk düzeni ve ağır çekim, geri sarma (var), cam kırılması ve yeniden birleşme, 240p video bozulması, `Engage` (var). |
| **Müzik** | Aksiyon teması (davul, bakır), komedi teması (pizzicato, tuba), bilim pad'i, kapanış. Hepsi koddan sentez. |

## §6 Süre

Senaryo olduğu gibi okunursa tahmini süreler:

| Bölüm | Süre |
|---|---|
| Diyalog sahneleri (1–3, 5) | ~31 sn |
| Sahne 4 anlatıcı | ~19 sn |
| Kapanış | ~12 sn |
| **Toplam** | **~62–66 sn** |

Kanal ilkeleri 40–55 sn diyor ve kanal verisi kısa videoların daha iyi tuttuğunu gösteriyor. 60 sn'ye inmek için anlatıcı metnini anlamı değiştirmeden sıkılaştırma önerisi:

> **4.1–4.5:** "Peki aynı anı nasıl bu kadar farklı hatırlıyorlar? Çünkü beyin kamera gibi kaydetmez. Bir anıyı her hatırladığında, kalan parçalardan yeniden kurar. Duyguların, beklentilerin, sonradan duyduğun şeyler… hepsi araya karışır. Psikolojide buna rekonstrüktif bellek deniyor. Peki o video?"
>
> **6.x:** "Bir anıdan çok emin olman, doğru olduğu anlamına gelmez. Senin de arkadaşınla farklı hatırladığın bir an var mı? Yorumlara yaz; böyle şeyleri seviyorsan Nasıl Yani?'yi takip et."

Bu hâliyle ~57–60 sn.

## Yayın paketi

Seri: **Zihnin Oyunları** · Kapak: `docs/bellek/kapak.jpg` · Video: `docs/bellek/rekonstruktif-bellek.mp4`

**YouTube Shorts başlık:** Aynı anıyı neden farklı hatırlıyoruz?
(Alternatif: Köpek mi kovaladı, kaz mı? 🪿)

**YouTube açıklama:**
> Mert'e göre iki dev köpekten kaçtılar. Can'a göre bir kazdan. Telefondaki video ise bambaşka bir şey gösteriyor.
> Beyin anıları kamera gibi kaydetmez; her hatırlayışta yeniden kurar. Sonradan duyduklarımız bile anıya karışabilir.
> Zihnin Oyunları · Nasıl Yani? Her gün yaşadığın ama hiç düşünmediğin anların arkasındaki "nasıl yani?"
> #shorts #bellek #psikoloji

**Instagram Reels açıklama:**
> Arkadaşınla aynı anıyı bambaşka hatırladığın oldu mu? 😅
> Mert'e göre dev köpekler, Can'a göre bir kaz… Video ise ikisini de yalanlıyor.
> Beyin bir anıyı her hatırladığında onu yeniden kurar; duygular, beklentiler ve sonradan duyulanlar araya karışır. Psikolojide buna rekonstrüktif bellek deniyor.
> Kim haklıydı sence? 👇
> #nasılyani #zihninoyunları #bellek #hafıza #psikoloji #animasyon #komedi #arkadaşlık

**TikTok açıklama:**
> Aynı anı, iki farklı hikâye… ve bir video 🐔 Arkadaşınla farklı hatırladığın bir an var mı? #nasılyani #bellek #psikoloji #animasyon #fyp

**Sabit yorum (üç platformda):**
> Arkadaşınla farklı hatırladığın bir an var mı? Sonunda kim haklı çıktı? 👇
