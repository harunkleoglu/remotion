# Dikey dizi: Three.js + Remotion

`Bolum01`: 1080×1920, 24 fps, 67 sn. "Yarının Gazetesi"nin ilk bölümü (hikâye: `HIKAYE.md`).

```bash
npm install
npm run studio      # canlı önizleme
npm run render      # out/bolum01.mp4
npm run render -- --gl=swangle   # ekran kartı olmayan makinede
```

## Kurgu
Render alınmış sahnelerden konuşmalı bölümü kurar, 3D render gerekmez:
```
python3 tools/gazete_yakin.py <yakın> kesik|bardak|araba|foto [sn]
python3 tools/kurgu.py <sahneler> <yakın> <iş> ses
python3 tools/kurgu.py <sahneler> <yakın> <iş> goruntu
```
Konuşma, efekt ve müzik `public/ses/kurgu/` içindedir; kaynakları `KAYNAKLAR.md` dosyasında.

2. bölüm (`SENARYO-02.md`, sahneler `src/dunya/bolum2.ts`):
```
tools/render2.sh out/b2                              # planları render alır, biten planı atlar
python3 tools/gazete_yakin.py <yakın> bogusma
python3 tools/kurgu2.py out/b2 <yakın> <iş> ses      # sonra: goruntu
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
| `src/dunya/hareket.ts` | Yürüyüş (basacağı yer belli adımlar, ağırlık aktarma, kol sarkacı), nefes ve küçük salınımlar |
| `src/dunya/kafa.ts` | Keller'in başı: tarama geometrisi, göz küreleri, kapaklar; bakış ve kırpma `Poz.goz` / `Poz.kirp` ile |
| `src/Karakter.tsx` | Karakteri stüdyo ışığında döndüren denetim sahnesi (`Karakter`); `Yuruyus` yürüyüşü yandan gösterir |
| `src/Film.tsx`, `Yazilar.tsx` | Remotion bileşeni, ses kurgusu, ekran yazıları |
| `tools/doku_uret.py` | Dokuları üretir (`public/textures`; numpy, scipy, pillow gerekir) |
| `tools/yuz_uret.py` | Önden ve yandan referanstan (`tools/yuz`, kurmaca kişi) kafa geometrisi ve ten dokusu çıkarır |
| `tools/ses_uret.py` | Otel içi sesleri kurguya oturtur; yürüyüş zamanı değişirse yeniden çalıştırılır |

Hareketlerin hepsi yalnızca zamana bağlıdır (`Math.random` yok); her render aynı sonucu verir.
Ses efektleri (`public/ses`) ve gazetedeki kurmaca kişinin görselleri (`tools/portre.png`, `tools/yuz`) ElevenLabs ile üretildi.
