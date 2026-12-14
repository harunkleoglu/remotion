# Ev Genci Kerem · Bölüm 2 "Tecrübesiz Ama Tecrübeli": Sahne Planı

**Format:** 9:16, 1080×1920, 30 fps · **Süre:** ~90 sn · **Ses klasörü:** public/ev-genci-2/ · **Kod:** src/EvGenci/B2*
**Tema:** Yeni mezundan beklenen tecrübe, mantıksız ilanlar, yorucu başvuru süreci.
**Yayın:** 28 Aralık Pazar (bkz. `docs/evgenci/yayin-plani.md`). Seslendirme en geç 22 Aralık.

Görsel dil Bölüm 1 ile aynı: gerçek dünya soğuk-gerçekçi, hayal anları sıcak ve doygun; kameraya dönüşte arka plan bulanıklaşır, ortam kısılır, yavaş push-in. Ekran arayüzü yine kurgusal **iş·ara**.

## 0. Bölüm 1'den devralınanlar (yeniden kullanım)

| Var olan | Nerede | Bu bölümde |
|---|---|---|
| Kerem'in odası (`Room`, `Desk`, `eve` ışık ayarı) | Sahne4.tsx | S1, S2, S3, S5, S6 |
| Ekran yakın arayüzü (iş·ara) | Sahne4 `ShotScreen` | İlanlar, form, hata, onay ekranları |
| Yüz yakın (monitör ışığı, `TYPE_FRONT`) | Sahne4/6 `ShotFace` | Okuma, kameraya bakış |
| Sandalyede yarı dönük (`ShotChair`) | Sahne4 | S5 arkasına yaslanma |
| Baba, çay bardağı (`prop: 'glass'`) | Sahne3 | S4 salonda |
| Anne sesi (kadraj dışı) | Sahne4 | S6 |
| Logo kartı, "Devam edecek…" | Sahne2/6 | S1 sonu, S6 sonu |

**Yeni gerekenler:** salon seti (koltuk, sehpa, TV ışığı), Baba oturma pozu (koltukta, bacak bacak üstüne), telefon (el nesnesi), hızlandırma (time-lapse) düzeni: güneş/ay yörüngesi, kahve/çay seviyesi, saç dağınıklığı.

## 1. Çekim listesi

Kesin zamanlar seslendirmenin kelime hizalamasından gelecek.

### Sahne 1: Yeni mezun aranıyor! (0–15 sn) · gece, Bölüm 1'in son karesinden
| # | Süre | Ses / replik | Görüntü | Kamera / ışık | Ses |
|---|---|---|---|---|---|
| 1.1 | 0–2,5 | — | **Kanca:** Bölüm 1'in donmuş son karesi, yüzü düşmüş Kerem yakın planda; renk yavaşça geri gelir, tek göz kırpma | Çok yavaş push-in | Sessizlik → oda tonu, bildirim "ding" yankısı |
| 1.2 | 1–4,5 | K: "Yeni mezun, öğrenmeye açık, dinamik ekip arkadaşı arıyoruz… İşte bu benim!" | Ekran: ilan başlığı, Kerem okudukça satırlar vurgulanır → "İşte bu benim!"de Kerem'in yüzü (gülümseme) | Ekran ↔ yüz kesme | Umut notası |
| 1.3 | 4,5–8,5 | K: "En az üç yıl sektör deneyimi, ileri düzey İngilizce, tercihen ikinci yabancı dil…" | Ekran kayar; maddeler tek tek belirir, her madde öncekinden büyük | Hafif zoom, her maddede mini sarsıntı | Kaydırma tıkırtısı, her maddede kalın "tık" |
| 1.4 | 8,5–9,5 | — | Kerem yakın: gülümseme yavaşça söner | Push-in | Müzik çekilir |
| 1.5 | 9,5–12,5 | K: "Ben üniversitedeyken gizlice başka bir hayat mı yaşamam gerekiyordu?" | **Kameraya döner** | İmza vuruşu: bulanık arka plan, vinyet | Ortam kısılır |
| 1.6 | 12,5–14 | K: "Keşke anaokulunda staja başlasaydım." | Aynı kadraj, mini sessizlikten sonra | Statik | — |
| 1.7 | 14–15,5 | — | **Logo animasyonu** (çıkartma gibi yapışır) + "BÖLÜM 2 · Tecrübesiz Ama Tecrübeli" | Kâğıt kayar | Tema imzası (Bölüm 1 kartıyla aynı) |

### Sahne 2: Alternatif iş ilanları (15–30 sn) · ertesi sabah
| # | Süre | Ses / replik | Görüntü | Kamera / ışık | Ses |
|---|---|---|---|---|---|
| 2.1 | 15,5–17 | K: "Neyse, bunu geçelim." | Geniş: sabah, aynı oda (pencere aydınlık), Kerem masada | Hafif dolly | Oda sabahı, klavye |
| 2.2 | 17–22 | — (ekranda yazı) | Ekran: 4 ilan kartı sırayla kayarak gelir: "Deneyim şartı yoktur. *Deneyimli adaylar tercih sebebidir.*" · "Rekabetçi maaş." · "Esnek çalışma saatleri." · "Yoğun çalışma temposuna uyum sağlayabilmek." | Her kart ~1,2 sn, ilkinde ikinci cümle küçük puntoyla gecikmeli belirir | Kart başına "tık" |
| 2.3 | 22–23,5 | K: "Esnek çalışma saatleri güzelmiş." | Kerem yakın, umutlu | Mini push-in | — |
| 2.4 | 23,5–27 | — | **Hayal:** Kerem masada, pencerenin dışında güneş ve ay hızla döner; sabah/öğle/akşam/gece ışığı çarkı. Her turda Kerem biraz daha çöker | Sabit kadraj, sıcak-doygun renk, hızlanan ritim | Hızlanan saat, müzik ritmi hızlanır |
| 2.5 | 27–30 | K: "Yani esnek derken… mesai hiç bitmiyor." (yeniden kaydedildi: `kerem-mesai.mp3`; "Esnek çalışma saatleri" kartında gecikmeli not: "*Mesai bitişi: iş bitince.") | Gerçeğe dönüş: Kerem kameraya yan bakış | İmza vuruşu (kısa) | Müzik kesilir |

### Sahne 3: Bitmeyen başvuru formu (30–50 sn)
| # | Süre | Ses / replik | Görüntü | Kamera / ışık | Ses |
|---|---|---|---|---|---|
| 3.1 | 30–32 | K: "Hah! Bu gerçekten deneyim istemiyor." | Kerem öne eğilir | Hızlı push-in | — |
| 3.2 | 32–34 | — | Ekran: CV sürükle-bırak → yükleme çubuğu → **yeşil onay** "CV'niz başarıyla yüklendi." | | Yükleme sesi, onay "ding" |
| 3.3 | 34–38 | K: "Eğitim bilgileri… İş deneyimi… Yetenekler… Sertifikalar…" | Ekran: form başlıkları tek tek; kaydırma çubuğu küçüldükçe küçülür | Kaydırma | Kaydırma tıkırtıları |
| 3.4 | 38–40 | K: "Bunların hepsi zaten CV'de yazıyor!" | Kerem yakın, sitem | | |
| 3.5 | 40–43 | K: "CV'yi niye yükledim peki? Hatıra olsun diye mi?" | **Kameraya döner** | İmza vuruşu | Ortam kısılır |
| 3.6 | 43–47 | — | **Hızlandırma:** sabit kadraj; çay biter, güneş pencerede ilerler, saç dağılır, masaya kâğıtlar birikir, ışık akşama döner | Time-lapse | Hızlandırılmış klavye, müzik |
| 3.7 | 47–48 | — | Ekran: imleç "Başvur"a gider… **"Oturum süreniz dolmuştur."** | Ani duruş | Hata "bonk"u, müzik kesilir |
| 3.8 | 48–50 | — (sessiz) | Kerem hiçbir şey söylemeden kameraya bakar | Statik, uzun tutulur | Tik-tak |

### Sahne 4: Babadan kariyer tavsiyesi (50–68 sn) · salon, akşam
| # | Süre | Ses / replik | Görüntü | Kamera / ışık | Ses |
|---|---|---|---|---|---|
| 4.1 | 50–52 | B: "Ne yaptın oğlum, iş buldun mu?" | Geniş: salon, Baba koltukta çay; Kerem kapıdan girer | TV'nin mavi titreşimi + abajur | TV uğultusu |
| 4.2 | 52–53,5 | K: "Baba, herkes tecrübe istiyor." | Kerem orta plan | | |
| 4.3 | 53,5–55 | B: "E çalışıp tecrübe kazan o zaman." | Baba yakın, çok emin | | |
| 4.4 | 55–57 | K: "Çalışabilmek için tecrübe istiyorlar zaten." | Kerem | Karşılıklı kesmeler hızlanır | |
| 4.5 | 57–58,5 | B: "E tecrübe kazanacağın bir iş bul." | Baba | | |
| 4.6 | 58,5–60 | K: "Onlar da tecrübe istiyor!" | Kerem, sesi yükselir | | |
| 4.7 | 60–63 | — | Baba düşünür, çaydan yudum (Bölüm 1'deki bardak) | Uzun tutulur | Çay höpürtüsü |
| 4.8 | 63–65 | B: "Senin bu bölümde hiç mi tanıdığın yok?" | Baba, ciddi | Mini push-in | |
| 4.9 | 65–68 | — | Kerem sessizce kalkar, odasına döner (sırtı kameraya) | Statik geniş | Ayak sesleri, kapı |

### Sahne 5: Beklenen e-posta (68–84 sn) · oda, akşam
| # | Süre | Ses / replik | Görüntü | Kamera / ışık | Ses |
|---|---|---|---|---|---|
| 5.1 | 68–70 | — | Ekran: **"Başvurunuz başarıyla alındı."** | | Onay "ding" |
| 5.2 | 70–71 | K: "Sonunda!" | Kerem sandalyede arkasına yaslanır, çayına uzanır | | Rahat nefes |
| 5.3 | 71–73 | — | Masada telefon titrer, bildirim: "iş·ara · Başvurunuz hakkında" | Yakın | Telefon titreşimi |
| 5.4 | 73–74,5 | K: "Bu kadar hızlı mı döndüler?" | Kerem telefonu kapar, heyecan | | |
| 5.5 | 74,5–79 | K: "Başvurunuz için teşekkür ederiz. Ancak değerlendirmelerimiz sonucunda…" | Telefon ekranı (metin birebir) ↔ Kerem'in yüzü | | Müzik yok |
| 5.6 | 79–80 | — | Okumayı bırakır, telefon iner | | |
| 5.7 | 80–84 | K: "İnsan bir düşünür ya… Çayımdan bir yudum bile alamadım." | **Kameraya döner**; elinde hâlâ dolu çay bardağı | İmza vuruşu | Ortam kısılır |

### Sahne 6: Sonraki bölüme bağlantı (84–90 sn)
| # | Süre | Ses / replik | Görüntü | Kamera / ışık | Ses |
|---|---|---|---|---|---|
| 6.1 | 84–87 | A (kadraj dışı): "Kerem! Madem boşsun, bir markete git, sonra çamaşırları as!" | Kerem yakın, kapıya bakar | | Koridor yankısı |
| 6.2 | 87–88 | — | Laptop kapağı kapanır (yakın) | | Kapak "tak" |
| 6.3 | 88–90 | K: "Sonunda deneyim kazanabileceğim bir sektör buldum." | Kerem, kameraya, hafif gülümseme | Görüntü kararır | — |
| 6.4 | 90–92 | — | Logo + "Devam edecek…" (Bölüm 1 ile aynı kapanış) | | Sessizlik |

## 2. Seslendirme

| Karakter | Ses | Replik | Karakter sayısı |
|---|---|---|---|
| Kerem | Kaya (`Vv1QW9Yx3WB2mLKFmyZG`) | 19 | ~836 |
| Baba | Alparslan (`C6X7MvMd1a1C6vJsixHV`) | 4 | ~133 |
| Anne | Gizem (`9qwBNIvACdPAhDJU7Ig6`) | 1 | ~59 |

Toplam ~1.030 karakter, 3 üretim (karakter başına tek çekim, replikler arası duraklarla), önce `estimate_only`. Konuşma ~60 sn; kalan süre sessiz vuruşlar, ekran metinleri ve hızlandırmalar.

## 3. Ekran metinleri (birebir)

- İlan 1: "Yeni mezun, öğrenmeye açık, dinamik ekip arkadaşı arıyoruz." · Aranan nitelikler: "En az 3 yıl sektör deneyimi" · "İleri düzey İngilizce" · "Tercihen ikinci yabancı dil"
- İlan kartları: "Deneyim şartı yoktur. Deneyimli adaylar tercih sebebidir." · "Rekabetçi maaş." · "Esnek çalışma saatleri." · "Yoğun çalışma temposuna uyum sağlayabilmek."
- "CV'niz başarıyla yüklendi." · Form başlıkları: "Eğitim bilgileri" · "İş deneyimi" · "Yetenekler" · "Sertifikalar"
- "Oturum süreniz dolmuştur." · "Başvurunuz başarıyla alındı."
- E-posta: "Başvurunuz için teşekkür ederiz. Ancak değerlendirmelerimiz sonucunda…"

## 4. Kararlar ✅

1. **Çay:** Masada baştan ince belli çay bardağı (kupa yok). S3'te çay biter, S5'te yeniden doldurulmuş çaya uzanır. Replikler aynen kalır.
2. **Devamlılık:** S1 gece, Bölüm 1'in kaldığı an. Logodan sonra S2 ertesi sabah başlar; S3 gün boyunca ilerler, S4–S6 akşam.
3. **Kapanış:** Logo + "Devam edecek…" (Bölüm 1 ile aynı).
4. **Açılış:** Bölüm 1'in donmuş son karesi (yüzü düşmüş Kerem, renksiz) yakın planda **2,5 sn** izlenir: renk yavaşça geri gelir, çok yavaş push-in, tek göz kırpma. Sonra 1.2'ye (ilanı okuma) geçilir. Sonraki bütün zamanlar ~1,5 sn kayar; toplam ~92 sn.
