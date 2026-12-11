# {{BASLIK}}: Video Planı (kanal şablonu v1)

**Başlık önerisi:** (izleyicinin kendi sorusu, jargonsuz) … #shorts
**Kompozisyon:** {{COMP}} · **Ses klasörü:** public/{{SLUG}}/

## Kanal kuralları
- Süre: 35–45 sn. Konu: izleyicinin kendi yaşadığı bir an.
- İlk kare: soru büyük metin olarak, durum görsel olarak (karartmayla açılış yok).
- İlk cümle "sen" ile başlar. Cevap 15–20. saniyede verilir.
- Kapanış: tek, somut bir soru; ardından ilk kareye loop.
- Görüntü en geç 2–3 sn'de bir değişsin; tek sahne 6 sn'yi geçmesin.
- Az etiket: en fazla 3–4 duygu etiketi, [pause] az. Gülme/kıkırdama yok.

## Bilgi sınırları (uydurma yok)
- (Kesin bilinenler)
- (Teori olanlar: metinde "bir teoriye göre", "-ebiliyor" diye temkinli)
- (Söylenmeyecekler: kesin yüzde, kaynaksız rakam…)

## Sahneler

| Sahne işareti | Ses | Görsel |
|---|---|---|
| {hook} | … | İlk kare: kanca metni + durum |
| {isim} | … | … |
| {kapanis} | … | Kapanış sorusu, ilk kareye loop |

## Seslendirme metni

`{sahne}` = sahne başlangıcı, `*kelime*` = altyazı vurgusu (ikisi de sese gitmez).
1. Temiz metin + karakter sayısı: `npm run zamanlama -- text prompts/{{SLUG}}.md`
2. ElevenLabs (Mustafa Silici, eleven_v4): önce `estimate_only`, sonra tek çekim. Kelime hizalamasını `public/{{SLUG}}/words.json` olarak kaydet.
3. Zamanlama: `npm run zamanlama -- build prompts/{{SLUG}}.md public/{{SLUG}}/words.json src/{{DIR}}/timing.ts`

```seslendirme
{hook} [curious] Sen hiç … *…* mı? {isim} Bunun bir adı var: *…*

{kapanis} [curious] Sen en son ne zaman …?
```
