# Dikey dizi: Three.js + Remotion

`Bolum01-Otel`: 1080×1920, 24 fps, 23 sn. Yağmurlu bir akşam, ıssız sokaktaki eski otele bir taksi yanaşır ve yolcusunu indirir.

```bash
npm install
npm run studio      # canlı önizleme
npm run render      # out/bolum01-otel.mp4
npm run render -- --gl=swangle   # ekran kartı olmayan makinede
```

## Nerede ne var?

| Dosya | İçerik |
| --- | --- |
| `src/dunya/kurgu.ts` | **Zaman çizelgesi**: kesimler, taksi hareketi, yolcu pozları, kamera planları, ışık titremeleri |
| `src/dunya/dunya.ts` | Işıklar, sis, kamera ve son işlem (alan derinliği, bloom, renk, gren) |
| `src/dunya/otel.ts`, `sokak.ts`, `taksi.ts`, `yolcu.ts` | Modeller (tamamı kodla üretilir) |
| `src/dunya/zemin.ts`, `yagmur.ts` | Islak zemin yansımaları, su birikintileri, yağmur, sıçramalar |
| `src/Film.tsx` | Remotion bileşeni ve ses kurgusu |
| `tools/doku_uret.py` | Dokuları üretir (`public/textures`; numpy, scipy, pillow gerekir) |

Hareketlerin hepsi yalnızca zamana bağlıdır (`Math.random` yok); her render aynı sonucu verir.
Ses efektleri (`public/ses`) ElevenLabs ile üretildi.
