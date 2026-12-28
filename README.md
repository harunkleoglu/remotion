# Dikey dizi: Three.js + Remotion

`Bolum01`: 1080×1920, 24 fps, 64 sn. "Yarının Gazetesi"nin ilk bölümü (hikâye: `HIKAYE.md`).

```bash
npm install
npm run studio      # canlı önizleme
npm run render      # out/bolum01.mp4
npm run render -- --gl=swangle   # ekran kartı olmayan makinede
```

## Nerede ne var?

| Dosya | İçerik |
| --- | --- |
| `src/dunya/kurgu.ts` | **Zaman çizelgesi**: kesimler, taksi hareketi, yolcu pozları, kamera planları, ışık titremeleri |
| `src/dunya/dunya.ts` | Sokak sahnesi: ışıklar, sis, kamera |
| `src/dunya/icmekan.ts` | Otel içi: koridor, 307 numaralı oda, gazete; kendi zaman çizelgesi (`IC`) ve kameraları |
| `src/dunya/son_islem.ts` | Ortak film görünümü (alan derinliği, bloom, renk, gren) |
| `src/dunya/otel.ts`, `sokak.ts`, `taksi.ts`, `yolcu.ts` | Modeller (tamamı kodla üretilir) |
| `src/dunya/zemin.ts`, `yagmur.ts` | Islak zemin yansımaları, su birikintileri, yağmur, sıçramalar |
| `src/Film.tsx`, `Yazilar.tsx` | Remotion bileşeni, ses kurgusu, ekran yazıları |
| `tools/doku_uret.py` | Dokuları üretir (`public/textures`; numpy, scipy, pillow gerekir) |
| `tools/ses_uret.py` | Otel içi sesleri kurguya oturtur; yürüyüş zamanı değişirse yeniden çalıştırılır |

Hareketlerin hepsi yalnızca zamana bağlıdır (`Math.random` yok); her render aynı sonucu verir.
Ses efektleri (`public/ses`) ve gazetedeki kurmaca kişinin portresi (`tools/portre.png`) ElevenLabs ile üretildi.
