# Kanal ilkeleri (v3): "Nasıl Yani? – Günlük Farkındalıklar"

27 Aralık 2026. Eski sürüm ve uzun açıklamalar: `docs/arsiv/kanal-ilkeleri-v2.md` (çelişirse bu dosya geçerlidir).

**Vaat:** Her evde yaşanan ama kimsenin sormadığı anların "nasıl yani?"si.
**Öncelik:** açık konu ve kanca → karakter ve mizah → içtenlik → doğruluk → sinematik görüntü. Yalnız izlenen değil, **sonraki bölümü beklenen** kanal olmak istiyoruz.
**Tempo:** günde 1 video. **Süre:** 35–45 sn, en çok ~95 kelime.

## 1. Konu

Ana hat **ev ve aile halleri**: mutfak, uyku, temizlik, büyüklerin sözleri, evde çıkan tartışmalar. Beden, zihin ve tasarım konuları bu çatıya bir ev anıyla girer.

Haftalık dağılım (7 video): **4 ana hat · 2 "kendin dene" · 1 serbest deneme.** Art arda en çok iki "yapamazsın" videosu.

Konu üretime girmeden dört soruya da "evet" denir:
1. Konu tek cümlede, konuyu bilmeyen birine anlaşılıyor mu?
2. İzleyici "bizim evde de var" deyip birine gönderir mi?
3. **Bizden başkası aynen yapabilir mi?** Yapabiliyorsa karakter, mizah ya da bakış açısı eklenir.
4. Cevap kaynaklı mı ve tek fikre sığıyor mu?

Sonra konu `docs/konu-puani.md` ile puanlanır. Puan kaba bir elemedir, tahmin değildir; 50 altının kancası güçlendirilir.

## 2. Neden geri gelsin?

- **Kalıcı kadro.** Konu rastgele birinin değil, tanıdığımız birinin başına gelir. Karakterin bir isteği, bir huyu ve tekrar eden bir sözü vardır; videolar arasında değişmez.
- **Süren bir şey.** Skor, yarım kalan iddia ya da önceki videoya küçük bir gönderme. Yeni gelen yine de her şeyi anlar; önceki bölümü bilmek gerekmez.
- **İzleyicinin payı.** Uygun yorumlar yeni bölüm olur ve videoda söylenir.
- **Duygu söz ve hareketle geçer.** Animasyonda sessiz bakış yetmez: replik, iç ses, belirgin beden hareketi ya da hayal görüntüsü gerekir.
- **Her videoda en az bir gerçek espri.** Espri karakterden doğar, açıklanmaz.

## 3. Kanca (ilk 3 saniye)

- Konu ilk cümlede açıkça söylenir, nesnesi ilk karede görünür. "Tavuktan sonra" değil, "Çiğ tavuğa dokundun".
- Başlık, ilk cümle ve 0. kare aynı soruyu sorar. Ses kapalıyken de anlaşılır. Ekran yazısı en çok 6 kelime.
- İlk yarım saniyede hareket başlar. Tartışma varsa ortasından girilir.
- 8 aday yazılır (An, Ters köşe, Soru, Görsel sürpriz; ikişer). En iyi 3'ünün ilk karesi çizilir, kanal sahibi seçer.

## 4. Tutma haritası

| Saniye | Görev |
|---|---|
| 0–2 | Başlık = ilk cümle = ilk kare |
| 2–5 | Ne oluyor, bana ne, hangi soru açık |
| **5–13** | **En riskli bölüm.** Açıklama değil olay gelir: deney, itiraz, ters köşe |
| 13–28 | Hızlı an → kısa sakin an → daha büyük an |
| 28–37 | Büyük ödül: cevap ve en iyi kare |
| Son 5–6 | Tek istek, son espri, ilk kareye dönüş |

- Cevap ortadan önce verilmez. Olgunun adı söylenirken yeni bir merak açılır.
- Kadraj 2–4 saniyede bir gerçekten değişir (`scripts/kit/tempo.py`). Bakışın sabit kalması gereken deneyler istisna.
- Silinince fark edilmeyen cümle seslendirmeden önce silinir.
- **Uygulamalı deney ilk 10 saniyede koşulunu söyler** (duruş, mesafe, ekran) ve "olmadıysa şunu dene" der.

## 5. Metin

Anlatıcı sunucu değil, bunu kendi de yaşamış bir arkadaş. Önce his, sonra bilgi. Kısa cümle, somut ayrıntı, "biz" dili. Ders kitabı cümlesi, liste, jargon, vaat cümlesi ("sandığından ilginç"), özet cümlesi ve gülme etiketi yok.

**Ton konuya göre seçilir:** ev ve aile konusu skeç olabilir; doğa ve bilim konusu tek anlatıcılı, sakin belgesel olur, karakterler sahnede yaşar ama atışmaz; konuyla ilgisi olmayan karakter eklenmez.

## 6. Kapanış: tek istek

Seslendirmede **yalnız bir** istek olur. Varsayılan yorumdur: tek kelimeyle cevaplanan, taraf tutturan soru ("Sizin evde tavuk yıkanır mı?"). Yeni bölümü olan seride istek "takip et" olabilir. Diğerleri yalnız ekranda simge olarak görünür.

## 7. Görüntü ve ses

- Videoyu tek bir görsel fikir taşır. Işığın kaynağı sahnede vardır, kameranın hareketi gerekçelidir, infografik görünümü yoktur.
- Nesneler gerçekten tutulur, karakter eylemde donmaz. Ayrıntı: `.claude/skills/nasil-yani/gorsel-dersler.md`.
- Konuşma hep önde. Müzik ve uğultu düşük, efektler gerçek dünyadan. Kilit cümleden önce kısa sessizlik.

## 8. Doğruluk

Uydurma yok. Kesin bilgi, tahmin ve söylenmeyecekler senaryoda ayrı listelenir, kaynak yazılır. Yapmadığımız deney yapılmış gibi anlatılmaz. Komedi karakterin yanılmasından gelir; videonun sonunda doğru bilgi açıkça kalır.

## 9. Onaylar (günlük tempoya göre)

| Ne zaman | Ne onaylanır | Kredi |
|---|---|---|
| Haftada bir, toplu | 7 konu, görsel fikirler ve kancalar | yok |
| Her video | Senaryo metni (seslendirmeden önce **şart**) | sonra ElevenLabs |
| Her video | Storyboard: her çekimden bir kare | yok |
| Her video | Bitmiş video, kapak ve paylaşım metni | yok |

Yetişmeyen gün için kural esnetilmez, stoktaki video yayınlanır. Hedef stok 2 video.

## 10. Ölçüm

| Ölçü | Şu an | Hedef |
|---|---|---|
| **1.000 izlenmede abone** (ana ölçü) | ~0,8 | 3 |
| 13. saniyede kalan | %59–83 | %80+ |
| Ortalama izlenme | %32–66 | %60+ |
| Kaydırmadan izleyen | %28–64 | %60+ |

Tablo `python3 scripts/kit/takip.py` ile güncellenir. Tek videodan kural çıkarılmaz; en az 3 benzer video beklenir. Yayın gününde yapılan ölçüm sonuç sayılmaz.

**Verinin gösterdikleri (14 video, 24 Aralık'a kadar):**
- En büyük kayıp çoğu videoda 4–13. saniye arasında.
- Uzun videonun daha küçük bölümü izleniyor (ilişki −0,63).
- Kaydırmadan izleyen oranı izlenmeyi tek başına açıklamıyor (ilişki 0,30). "%40'ın altı 250'de kalır" kuralı yanlış çıktı.
- Çalışmayan deney izleyiciyi kaçırıyor: kör noktada 20–30. saniyede %69'dan %27'ye düştü.
- Abonelerin yarısından fazlası (15'in 8'i) iki mutfak videosundan geldi.
