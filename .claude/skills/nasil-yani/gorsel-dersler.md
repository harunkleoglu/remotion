# Görsel dersler

Kullanıcının düzelttiği ya da kontrolde yakalanan hatalar. Sahne çizerken ve önizlemeye bakarken bu listeyi kullan.

## Hareket

- Karakter eylem anında donuk durmaz: atlarken, koşarken, düşerken gövde, kol, bacak ve saç ayrı ayrı hareket eder.
- Durağan sahnede de nefes, göz kırpma, ışık ya da kamera sürer. 2–3 saniyeden uzun hareketsiz an yok.
- Havadaki nesne kendi ağırlığıyla davranır. Büyük bir cisim gibi süzülüp dönmez.
- Tek karelik sıçrama olmaz. Şüphede geçişin komşu karelerine tek tek bak.

## Temas

- El tuttuğu nesneye gerçekten değer; ayak yere basar ve kaymaz.
- Omuz silkme gibi pozlarda eller kadraj içinde ve doğal kalır. Hazır poz pençe gibi durursa özel kol açısı ver.
- Kol ya da nesne başka bir karakterin yüzünü kapatmaz.
- Yandan bakışta uzak kaş ve göz nokta gibi kalıyorsa dönüş açısını azalt.

## Devamlılık

- Saç, kıyafet, eşya ve mekân (kapı, bank) çekimler arasında aynı kalır.
- Örnek görsel verildiyse kamera açısı ve yerleşim ona uyar.

## Okunurluk

- Etiketler koyu örtünün üstüne çizilir; altında kalırsa sönük görünür.
- Etkileşim simgeleri kalabalık görüntüde kaybolur: `engageTop` ile sade bir alana taşı, `engageHide` ile döngüden önce kaldır.
- İzleyicinin yaklaşık üçte biri tablet ve TV'den geliyor (Aralık 2026); kare büyük ekranda da temiz olmalı.
- Alt 380 px ve sağ düğme sütunu platform arayüzüne ayrılır (`src/Kit/safe.ts`).

## Telefon ve yaka

- **Elde telefon:** ekran her zaman tutanın yüzüne bakar; izleyici önden bakınca telefonun arkasını görür. `hand: 'phone'` bunu kendisi hesaplar (`phoneFrame`, `src/Cast/hand3d.tsx`), `dir` ve `palm` vermek gerekmez. Parmaklar arkadan sarar, başparmak yakın kenarda durur. Ekran izleyiciye gösterilecekse `tel: {goster: true}` verilir; telefonu ayrı çizip elin üstüne koyma. Kontrol: `TelefonReferans`.
- **Yaka:** tişört yakası ile önü tek parça görünür, aralarından ceket rengi görünmez. Kıyafet ya da gövde değişince bütün kadroyu `YakaReferans` ile dört açıdan kontrol et.
