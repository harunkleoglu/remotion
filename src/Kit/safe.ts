/**
 * 1080×1920 dikey videoda platform arayüzünün (başlık, kanal adı, beğeni/yorum düğmeleri) kapladığı bölgeler.
 * YouTube Shorts, Instagram Reels ve TikTok'un en kısıtlayıcı ortak değerleri. scripts/kit/safezone.py aynı değerleri kullanır.
 */
export const SAFE = {
	/** Üstte durum çubuğu / sekmeler: önemli içerik bunun altında başlasın. */
	top: 160,
	/** Altta başlık, açıklama, ses adı: metin bu çizginin üstünde bitsin. */
	bottom: 1540,
	/** Sağda düğme sütunu (y: rightFrom–rightTo arası): metin bu x'i geçmesin. */
	right: 940,
	rightFrom: 700,
	rightTo: 1700,
	/** Altyazının alt kenarı (alttan hizalı). */
	captionBottom: 1500,
	/** Ortalanmış metin için güvenli genişlik. */
	textWidth: 860,
} as const;
