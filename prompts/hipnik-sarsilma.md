# Hipnik Sarsılma: Video Planı (kanal şablonu v1)

Kanal verilerinden çıkan şablon:
- **Konu:** İzleyicinin kendi yaşadığı bir an.
- **Süre:** 35–45 sn.
- **İlk kare:** Soru büyük metin olarak ve durum görsel olarak ilk karede. Karartmayla açılış yok.
- **İlk cümle:** "sen" ile başlar.
- **Cevap:** Ortada, yaklaşık 15–20. saniyede verilir.
- **Kapanış:** Tek ve somut bir soru, ardından ilk kareye dönen döngü.

**Format:** 9:16, 30 fps.
**Ses:** ElevenLabs, Mustafa Silici. Tek çekim, az etiket ve kısa duraklamalar.
**Başlık:** Uykuya Dalarken Neden Düşüyormuş Gibi Sıçrarsın? 😳 #shorts

## Bilgi sınırları (uydurma yok)
- Adı: hipnik sarsılma (hypnic jerk). Uykuya geçişte olur ve yaygındır. Kesin yüzde verilmez; "çoğu insan" denir.
- Kesin nedeni bilinmiyor. Beynin kas gevşemesini düşme sanması bir teoridir ve metinde de "bir teoriye göre" diye anlatılır.
- Kafein, stres ve uykusuzluk sıklığı artırabilir. Bu yaygın kabul gören bir bilgidir ve metinde "-ebiliyor" diye temkinli anlatılır.

## Sahneler

| Zaman | Ses | Görsel |
|---|---|---|
| 0–4 sn | Tam uykuya dalarken… birden düşüyormuş gibi sıçradın mı? | İlk karede yatakta uyuyan kişi, gece mavisi oda ve soru metni. "Sıçradın" kelimesinde kare sarsılır ve beden irkilir. |
| 4–8 sn | Bunun bir adı var: hipnik sarsılma | Yatak kaybolur, kişi karanlıkta düşer. Ardından "HİPNİK SARSILMA" kartı gelir. |
| 8–11 sn | Çoğu insan yaşıyor | Uyuyan pek çok küçük figür, rastgele anlarda irkiliyor. |
| 11–17 sn | Kaslar gevşer, beynin bir kısmı uyanık | Yandan beden görünümü: kas göstergesi düşerken beyin kısmen ışıklı. |
| 17–24 sn | Beyin bunu düşme sanıyor, bütün kasları kasıyor | Beyinde "DÜŞÜYOR!" alarmı, kaslar bir anda kasılır ve ekranda flaş. |
| 24–30 sn | Kesin nedeni bilinmiyor; kafein, stres, uykusuzluk | Üç simge: kahve, stres, uykusuzluk. Altında "kesin nedeni bilinmiyor" notu. |
| 30–36 sn | Düşmüyorsun, beynin seni yakalamaya çalışıyor | Düşen kişiyi sıcak bir ışık yakalar. |
| 36–40 sn | Sen en son ne zaman sıçrayarak uyandın? | Yatak odası; ardından ilk kareye loop. |

## Seslendirme metni

Kanal kiti biçimi: `{sahne}` sahne başlangıcını, `*kelime*` altyazı vurgusunu işaretler; ikisi de sese gitmez.
Temiz metin: `python3 scripts/kit/timing.py text prompts/hipnik-sarsilma.md`

```seslendirme
{hook} [curious] Tam uykuya dalarken… birden düşüyormuş gibi {sicrama} *sıçradın* mı? {dusus} Bunun bir adı var: {isim} *hipnik* *sarsılma.* {cogu} Ve insanların *çoğu* bunu yaşıyor.

[serious] {gevseme} Uykuya geçerken kasların yavaş yavaş *gevşer.* Ama beyninin bir kısmı hâlâ *uyanıktır.* {alarm} Bir teoriye göre beyin, bu ani gevşemeyi {dusmek} *düşmek* sanıyor ve seni korumak için bütün kaslarını bir {kasilma} anda *kasıyor.* {isteo} İşte o *sıçrama* bu.

{neden} Tam nedeni hâlâ kesin *bilinmiyor.* Ama {kafein} *kafein,* {stres} *stres* ve {uykusuzluk} *uykusuzluk* bunu daha sık yaşatabiliyor.

[softly] {yakalama} Yani o an *düşmüyorsun.* Beynin seni {isik} *yakalamaya* çalışıyor.

[curious] {kapanis} Sen en son ne zaman böyle sıçrayarak *uyandın?*
```
