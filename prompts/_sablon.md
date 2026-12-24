# {{BASLIK}}: Video Planı (kanal ilkeleri v2)

İlkeler: `docs/kanal-ilkeleri.md` · Referans: `prompts/kapi-esigi-v2.md`
**Kompozisyon:** {{COMP}} · **Ses klasörü:** public/{{SLUG}}/ · **Süre:** 40–55 sn (etkileşim kapanışı dahil)

## Kapı 1: Ana fikir
- **Tek cümle:** (İzleyici bu videodan ne hissederek ve ne bilerek çıkacak?)
- **Görsel metafor:** (Hikâyeyi taşıyan tek görsel fikir.)
- **Karakter:** (Kim, nerede, hangi an?)
- **Duygusal yay:** (Başta ne hissediyor, sonda ne hissediyor?)

## Kapı 2: Kanca atölyesi

| # | Tür | İlk cümle (≤ 2 sn) | Ekran yazısı (≤ 6 kelime) | İlk kare | Kendini görme | Merak | Sessiz test | Hız | Vaat | Toplam |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | An | | | | | | | | | |
| 2 | An | | | | | | | | | |
| 3 | Ters köşe | | | | | | | | | |
| 4 | Ters köşe | | | | | | | | | |
| 5 | Soru | | | | | | | | | |
| 6 | Soru | | | | | | | | | |
| 7 | Görsel sürpriz | | | | | | | | | |
| 8 | Görsel sürpriz | | | | | | | | | |

**Seçilen:** # · **İlk 3 saniye (kare kare):** 0. kare … / 0,5 sn hareket … / ilk kelimede ses vurgusu …
**Başlık (kancayla aynı soru):** … #shorts
**İlk 5 sn:** bağlam … / bedel ya da ödül … / açık soru …

## Bilgi sınırları (uydurma yok)
- Kesin bilinen:
- Teori / tahmin (konuşma diliyle temkinli):
- Söylenmeyecek:

## Kapı 3: Çekim listesi

| İşaret | Seslendirme | Ölçek / açı | Kamera | Işık | Ses |
|---|---|---|---|---|---|
| {hook} | | | | | |
| … | | | | | |
| {yorum} | "… Yorumlara yaz…" | | | | |
| {begen} | "… bir beğeni bırak…" | | | | |
| {takip} | "… takip et." | | | | Döngüye geçiş |

## Tutma haritası (ilkeler §5c)

| Saniye | Görev | Bu videoda |
|---|---|---|
| 0–2 | Başlık = ilk cümle = 0. kare | |
| 2–5 | Bağlam + bedel + merak | |
| 5–13 | Aksiyon (açıklama değil olay) | |
| 13–30 | Hızlı → sakin → daha büyük | |
| 30–38 | Büyük ödül: en iyi kare | |
| 38–45 | Çağrı, olayın üstünde; son vuruş; döngü | |

Aynı mekân ve ölçekte art arda sahne var mı? · 4 sn'yi aşan kadraj var mı? · Silinse fark edilmeyecek cümle var mı?

## Seslendirme metni

İçtenlik kontrolü: önce his sonra bilgi · somut duyu ayrıntısı · "biz/ben de" · ders kitabı cümlesi yok · liste yerine hikâye · duygusal çözülme.
`{sahne}` = sahne başlangıcı, `*kelime*` = altyazı vurgusu (ikisi de sese gitmez).
1. Temiz metin + karakter sayısı: `npm run zamanlama -- text prompts/{{SLUG}}.md`
2. ElevenLabs (Mustafa Silici, eleven_v4): önce `estimate_only`, sonra tek çekim. Kelime hizalaması → `public/{{SLUG}}/words.json`.
3. Zamanlama: `npm run zamanlama -- build prompts/{{SLUG}}.md public/{{SLUG}}/words.json src/{{DIR}}/timing.ts`
4. Etkileşim: `ShortReel engage={[T.yorum, T.begen, T.takip]}`

```seslendirme
{hook} [softly] …

{yorum} [warmly] Sende en son ne zaman oldu? Yorumlara yaz, gerçekten merak ediyorum. {begen} Sen de yaşadıysan bir beğeni bırak. {takip} Böyle küçük ama tuhaf anları seviyorsan, takip et.
```
