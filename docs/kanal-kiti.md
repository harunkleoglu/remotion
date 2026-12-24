# Kanal kiti: "Nasıl Yani? – Günlük Farkındalıklar"

Her Shorts videosu aynı iskeletle üretilir: senaryo → tek çekim seslendirme → otomatik zamanlama → sahneler → tek komutla kalite kontrolü.

Claude bu akışı `.claude/skills/nasil-yani/` skill'inden okur (`/nasil-yani`). Remotion'un resmi skill'leri `.agents/skills/` altındadır; güncelleme: `npx remotion skills update`.

**Önce `docs/kanal-ilkeleri.md`:** kanca atölyesi, içten metin, sinematik çekim listesi, etkileşim kapanışı ve onay kapıları. Kit hız için değil, bu kaliteyi her videoda tekrarlanabilir kılmak için var.

## Akış

| # | Adım | Komut / yer |
|---|---|---|
| 1 | Yeni video iskeleti | `npm run yeni -- <slug> <Klasor> <KompozisyonId> "<Konu>"` |
| 2 | Senaryoyu yaz (`{sahne}` işaretleri, `*vurgu*`) | `prompts/<slug>.md` → ```` ```seslendirme ```` bloğu |
| 3 | ElevenLabs'e gidecek temiz metin + karakter sayısı | `npm run zamanlama -- text prompts/<slug>.md` |
| 4 | Seslendirme: Mustafa Silici, `eleven_v4`, önce `estimate_only`, sonra **tek çekim** | `public/<slug>/voiceover.mp3` + kelime hizalaması `public/<slug>/words.json` |
| 5 | Sahne zamanları + altyazılar | `npm run zamanlama -- build prompts/<slug>.md public/<slug>/words.json src/<Klasor>/timing.ts` |
| 6 | Sahneleri yerleştir | `src/<Klasor>/Reel.tsx` (`T.<sahne>` zamanlarıyla), özel sahneler `Shots.tsx` |
| 7 | Önizleme | `npm run -s kareler -- <Komp> out/onizleme.jpg 0 120 400 900` |
| 8 | Render + kalite kontrolü | `npm run qc -- <Komp> out/<slug>.mp4` |
| 8b | Görsel tempo (4 sn'yi aşan aynı kadraj) | `python3 -I scripts/kit/tempo.py out/<slug>.mp4` |
| 9 | Kapak | `npx remotion still <Komp> out/<slug>-kapak.jpg --frame=0 --browser-executable=/opt/pw-browsers/chromium` |

Not: ElevenLabs kelime hizalaması akış sonucunda ücretsiz gelir; ayrı transkripsiyon gerekmez. Seslendirme değişmeden yalnızca görüntü değişiyorsa 4. adım tekrarlanmaz.

## Senaryo işaretleri

```seslendirme
{hook} [curious] Tam uykuya dalarken… birden düşüyormuş gibi {sicrama} *sıçradın* mı? {isim} Bunun bir adı var: *hipnik* *sarsılma.*
```

- `{isim}`: sahne, ardından gelen kelimenin başladığı an açılır → `T.isim` (sn). Aynı ad iki kez kullanılamaz.
- `*kelime*`: altyazıda sarı vurgulanır.
- `[curious]` vb.: ElevenLabs duygu etiketi, sese aynen gider. Az kullan; gülme/kıkırdama yok.
- Altyazı grupları otomatik: cümle sonu, 0,35 sn'den uzun boşluk ve virgülde bölünür; en fazla 4 kelime; tek kelime ve "bir, ve, bu…" ile biten satır bırakılmaz.

## Bileşenler (`src/Kit`)

| Dosya | İçerik |
|---|---|
| `ShortReel.tsx` | Video iskeleti: sahne listesi (`{at, node, fade}`), çapraz geçiş, renk düzeltme, vinyet, gren, altyazı, ses/müzik/efektler, ilk kareye döngü. `reelFrames(VO_END)` süreyi verir. |
| `Scenes.tsx` | `HookCard` (ilk kare sorusu), `NameCard` (adı var kartı), `Engage` (yorum · beğen · takip et kapanışı; `ShortReel engage={[...]}`), `ListCard`, `Brain`, hareket yardımcıları `impulse`, `shake`, `sec`. Not: `ListCard`/simgeler infografik dilidir; ilkeler v2'ye göre ana anlatımda kullanılmaz. |
| `Icons.tsx` | `CoffeeIcon`, `StressIcon`, `TiredEyeIcon` (220×220) |
| `Look.tsx` | Renkler, yazı tipleri, `Person` silüeti, `Grade`, `Embers`, `Title`, `Label`, `Captions` |
| `safe.ts` | Platform arayüzü bölgeleri. Altyazı alttan hizalı; alt kenarı 1500 px'i geçmez. |

Örnek: `src/Hypnic/Reel.tsx` (kitle kurulmuş tam video).

## Kalite kontrolü (`npm run qc`)

| Adım | Ölçüt | Sonuç |
|---|---|---|
| Tip kontrolü | `tsc` hatasız | ❌ değilse durur |
| Biçim / süre | 1080×1920, 30 fps · 35–45 sn | süre dışıysa ⚠️ |
| Bozuk kare | komşularından sıçrayan kare; komşusundan çok parlaksa "kasıtlı flaş" sayılır | ⚠️ |
| Ses | tepe ≤ −1 dB, ortalama −28…−14 dB | ⚠️/❌ |
| Döngü | ilk ve son kare farkı < 2,5 | ❌ |
| Güvenli alan | alt (y > 1540) bölgede metin → ❌; sağ düğme sütunu / üst bölgede → ⚠️ (parlak desenler de tetikleyebilir, `-alan.jpg`'e bak) | |
| Özet | 12 karelik özet görsel | |

Çıktılar: `out/qc/<Komp>.md` (rapor), `out/qc/<Komp>-ozet.jpg`, gerekirse `out/qc/<Komp>-alan.jpg` (kırmızı kutular = arayüz bölgeleri). Herhangi bir ❌ varsa komut 1 ile çıkar.
