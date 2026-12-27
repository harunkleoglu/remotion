# Karakterler — referans ve kullanım

Kanalın kalıcı karakterleri **yarı gerçekçi stilde** (kontursuz, yumuşak ışık-gölge, ışık sol üstten) koddan çizilir.
Karakterler düz çizim değil, **2.5B rig**: 3B iskelet + kesitler ortografik olarak izdüşürülür. Bu yüzden aynı karakter
her açıdan (ön, 3/4, profil, arka), her pozda ve kare kare animasyonda tutarlı kalır.

| Karakter | Kod | Yaş | Rol |
|---|---|---|---|
| Ece | `ECE` | 27 | Ana karakter · meraklı gözlemci (izleyicinin "sen"i) |
| Kerem | `KEREM` | 31 | Ana karakter · dalgın gündelik adam (Hayalet Titreşim) |
| Nermin Teyze | `NERMIN` | 64 | Yan karakter · bilge komşu |
| Arda | `ARDA` | 9 | Yan karakter · "ama neden?" çocuğu |
| Can | `CAN` (`src/Cast/memory.ts`) | 32 | Kuru mizahlı, itirazcı oğul |

## Aile (27 Aralık 2026'da onaylandı, videolar arasında değişmez)

Nermin Teyze anne; **Can (32) ve Ece (27) çocukları**, **Arda (9) torunu**. Köpekleri **Boncuk** (krem tüylü, nazar boncuklu tasma), kedileri **Duman** (gri tekir, küskün); ikisi de `src/YanlisIsim/parts.tsx`. Sesler: Nermin Teyze **Ayla** `5Sv4oz4UmgctrUXTqWne`, Can **Cem** `XGmF8ef40uAmGiSNFK6y`. Nermin Teyze isimleri karıştırır: önce başkasını, sonra Boncuk'u, en son doğru kişiyi söyler.

## Referans sayfaları (`docs/karakterler/`)

- `Karakter<Ad>.jpg` — tam boy önden, 4 ifade, kişilik, kullanım, renk paleti
- `Karakter<Ad>Donus.jpg` — dönüş: 0°, 45°, 90°, 135°, 180°
- `Karakter<Ad>Poz.jpg` — 8 temel poz
- `KarakterEller.jpg` — 5 el şekli × 4 ten rengi
- `KarakterKadro.jpg` — boy karşılaştırması
- `hareket-testi.mp4` — animasyon örneği (dönme, el sallama, konuşma, göz kırpma, yürüme, düşünme)

Yeniden üretmek: `npx remotion still Karakter<Ad>[Donus|Poz] out/x.jpg` (Remotion Studio'da "Karakter…" kompozisyonları).

## Şeffaf PNG'ler (`public/karakterler/<id>/`)

Her karakter için 13 PNG (675×1050, zemin çizgisi alttan %5 yukarıda, tüm karakterler aynı ölçekte):
`aci-000/045/090/135/180.png` ve `poz-ayakta/yurume/selam/isaret/dusunme/telefon/oturma/omuz.png`.
Kod dışı araçlarda (kapak, CapCut vb.) kullanmak içindir. Yeniden üretmek: `scripts/kit/karakter_png.sh`.

## Videoda kullanım

```tsx
import {Character, KEREM, POSES, EXPRESSIONS, lerpPose, walkCycle, resetIds} from '../Cast';

// SVG içinde; birim: baş = 100, ayakta başın tepesi y=0, zemin y=H (c.body.H), x=0 gövde ekseni.
resetIds(); // her karede, SVG'yi çizmeden önce bir kez
<svg width={1080} height={1920}>
  <g transform={`translate(540 ${1500 - KEREM.body.H * 2}) scale(2)`}>
    <Character c={KEREM} pose={POSES.telefon} view={35} expr={EXPRESSIONS[1]} blink={0} talk={0} />
  </g>
</svg>
```

Props:
- `pose` — `POSES.ayakta | yurume | selam | isaret | dusunme | telefon | oturma | omuz` ya da kendi `Pose` nesnen
- `view` — derece: 0 ön, 45 3/4, 90 sağa profil, 180 arka, −90 sola profil (verilmezse pozun önerdiği açı)
- `expr` — `EXPRESSIONS[0..3]` (Nötr, Gülümseme, Şaşkın, Düşünceli) veya `LOOK_DOWN`, `SHRUG_FACE`
- `blink` — 0 açık … 1 kapalı (göz kırpma için birkaç karelik tepe)
- `talk` — 0 … 1 ağız açıklığı (seslendirmeye göre dudak hareketi)
- `cam` — kameranın yukarıdan bakış açısı (varsayılan 6°), `shadow` — zemin gölgesi

### Animasyon

- İki poz arası: `lerpPose(a, b, t)` — sayısal her şey yumuşak geçer, el şekli/ifade yarıda değişir.
- Yürüme: `walkCycle(phase)` — phase 0…1 bir adım çifti (yerinde yürür; sahneyi/karakteri `translate` ile kaydır).
- Ayna: `mirrorPose(p)` — sağ/sol yer değiştirir (ör. sol elle selam).
- Örnek: `src/Cast/Demo.tsx` (`KarakterHareketTesti` kompozisyonu).

### Kendi pozunu yazmak

```ts
const elKaldir: Pose = {
  id: 'soru', name: 'Soru sorma', view: 20,
  head: {roll: 6},
  r: {h: [0.3, -0.45, 0.2], pole: [1, 0.6, -0.3], hand: 'point', dir: [0, -1, 0]}, // h: omza göre, kol boyu biriminde
  l: REST,
  expr: EXPRESSIONS[2],
};
```

- Kol hedefi `h` (bilek): `at: 'shoulder'` (varsayılan, kol boyu birimi, x dışa doğru +), `at: 'chin'` (çeneye göre, baş birimi),
  `at: 'knee'` (aynı taraftaki dize göre). `pole` dirseğin baktığı yön, `dir` elin yönü, `hand` el şekli.
- Bacak: `legR/legL: {fwd, out, lift}` bacak boyu biriminde, ayak bileği yere göre. Oturmak için `root: [0, 0.58, 0]` + `prop: 'tabure'`.
- Gövde: `lean` (öne eğilme), `twist`, `bend`, `shrug`; baş: `head: {yaw, pitch, roll}`.

## Kurallar

- `characters.ts` içindeki karakter tanımlarını video için değiştirme; farklı kıyafet gerekiyorsa yeni bir varyant (`{...ECE, colors: {...}}`) oluştur.
- Renkler ve oranlar referans sayfalarındaki gibidir; bir videoda karakterin rengi/saçı değişmez.
- Kod dosyaları: `src/Cast/` — `Character.tsx` (rig), `characters.ts` (tanımlar), `poses.ts`, `hands.tsx`, `face.tsx`, `geom.ts`, `paint.tsx`, `Sheet.tsx` (sayfalar).
