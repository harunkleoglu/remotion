// OTOMATİK ÜRETİLDİ: scripts/kit/timing.py build prompts/kelime-anlamsizlasma.md public/kelime/words.json
// Elle düzenleme; senaryodaki {sahne} işaretlerini değiştirip yeniden üret. Ses: kelime/words.json
import type {Chunk} from '../Kit/types';

/** Sahne başlangıçları (sn): senaryodaki {isim} işaretinden sonraki kelimenin başladığı an. */
export const T = {
 "hook": 0.08,
 "durma": 2.0,
 "tekrar": 2.88,
 "tuhaf": 6.88,
 "bos": 9.6,
 "sekil": 12.36,
 "ben": 14.32,
 "adi": 16.64,
 "isim": 18.2,
 "neden": 19.52,
 "degismeyen": 25.44,
 "deney": 27.96,
 "cogu": 32.32,
 "sessizlik": 36.08,
 "geri": 38.44,
 "bozuk": 40.4,
 "kapat": 41.96,
 "yorum": 45.8,
 "begen": 49.24,
 "takip": 51.2
} as const;

/** Seslendirmenin bittiği an (sn). */
export const VO_END = 53.92;

export const CHUNKS: Chunk[] = [{"start": 0.08, "end": 1.76, "words": [{"w": "İçinden", "hi": false}, {"w": "\"kaşık\"", "hi": true}, {"w": "de.", "hi": false}]}, {"start": 2.0, "end": 2.64, "words": [{"w": "Durma.", "hi": true}]}, {"start": 2.88, "end": 3.6, "words": [{"w": "Kaşık.", "hi": false}]}, {"start": 3.84, "end": 4.56, "words": [{"w": "Kaşık.", "hi": false}]}, {"start": 4.8, "end": 5.6, "words": [{"w": "Kaşık.", "hi": false}]}, {"start": 5.84, "end": 6.6, "words": [{"w": "Kaşık…", "hi": false}]}, {"start": 6.88, "end": 7.8, "words": [{"w": "Bir", "hi": false}, {"w": "noktada…", "hi": false}]}, {"start": 8.0, "end": 8.92, "words": [{"w": "tuhaf", "hi": true}, {"w": "bir", "hi": false}, {"w": "şey", "hi": false}, {"w": "oluyor,", "hi": false}]}, {"start": 8.96, "end": 9.28, "words": [{"w": "değil", "hi": false}, {"w": "mi?", "hi": false}]}, {"start": 9.6, "end": 10.96, "words": [{"w": "Kelime", "hi": false}, {"w": "hâlâ", "hi": false}, {"w": "orada,", "hi": false}]}, {"start": 11.08, "end": 12.32, "words": [{"w": "ama", "hi": false}, {"w": "içi", "hi": false}, {"w": "boşalıyor.", "hi": true}]}, {"start": 12.36, "end": 13.2, "words": [{"w": "Sadece", "hi": false}, {"w": "bir", "hi": false}, {"w": "ses", "hi": true}]}, {"start": 13.28, "end": 14.24, "words": [{"w": "kalıyor", "hi": false}, {"w": "geriye.", "hi": false}]}, {"start": 14.32, "end": 15.2, "words": [{"w": "İlk", "hi": false}, {"w": "fark", "hi": false}, {"w": "ettiğimde", "hi": false}]}, {"start": 15.28, "end": 16.56, "words": [{"w": "ben", "hi": false}, {"w": "de", "hi": false}, {"w": "ürpermiştim.", "hi": true}]}, {"start": 16.64, "end": 18.08, "words": [{"w": "Meğer", "hi": false}, {"w": "bir", "hi": false}, {"w": "adı", "hi": false}, {"w": "varmış:", "hi": false}]}, {"start": 18.2, "end": 19.44, "words": [{"w": "anlamsal", "hi": true}, {"w": "doyum.", "hi": true}]}, {"start": 19.52, "end": 21.12, "words": [{"w": "Bir", "hi": false}, {"w": "açıklamaya", "hi": false}, {"w": "göre", "hi": false}, {"w": "beynin,", "hi": false}]}, {"start": 21.2, "end": 22.48, "words": [{"w": "aynı", "hi": false}, {"w": "sinyali", "hi": false}, {"w": "art", "hi": false}, {"w": "arda", "hi": false}]}, {"start": 22.52, "end": 23.92, "words": [{"w": "alınca", "hi": false}, {"w": "ona", "hi": false}, {"w": "tepkisini", "hi": false}]}, {"start": 24.0, "end": 25.36, "words": [{"w": "bir", "hi": false}, {"w": "süreliğine", "hi": false}, {"w": "kısıyor.", "hi": true}]}, {"start": 25.44, "end": 26.64, "words": [{"w": "Hiç", "hi": false}, {"w": "değişmeyeni,", "hi": false}]}, {"start": 26.72, "end": 27.92, "words": [{"w": "önemsiz", "hi": true}, {"w": "sayıyor.", "hi": false}]}, {"start": 27.96, "end": 29.6, "words": [{"w": "Aynı", "hi": false}, {"w": "kelimeyi", "hi": false}, {"w": "tekrar", "hi": false}, {"w": "tekrar", "hi": false}]}, {"start": 29.68, "end": 30.8, "words": [{"w": "yazdıran", "hi": true}, {"w": "bir", "hi": false}, {"w": "deney,", "hi": false}]}, {"start": 30.88, "end": 32.24, "words": [{"w": "İg", "hi": false}, {"w": "Nobel", "hi": false}, {"w": "bile", "hi": false}, {"w": "aldı.", "hi": false}]}, {"start": 32.32, "end": 34.08, "words": [{"w": "Katılımcıların", "hi": false}, {"w": "çoğunda", "hi": true}, {"w": "kelime,", "hi": false}]}, {"start": 34.12, "end": 36.0, "words": [{"w": "bir", "hi": false}, {"w": "süre", "hi": false}, {"w": "sonra", "hi": false}, {"w": "yabancılaştı.", "hi": true}]}, {"start": 36.08, "end": 37.12, "words": [{"w": "Ama", "hi": false}, {"w": "sonra…", "hi": false}]}, {"start": 37.2, "end": 38.32, "words": [{"w": "biraz", "hi": false}, {"w": "susunca,", "hi": false}]}, {"start": 38.44, "end": 40.32, "words": [{"w": "anlam", "hi": false}, {"w": "yavaşça", "hi": true}, {"w": "geri", "hi": false}, {"w": "geliyor.", "hi": false}]}, {"start": 40.4, "end": 41.92, "words": [{"w": "Yani", "hi": false}, {"w": "beynin", "hi": false}, {"w": "bozulmuyor.", "hi": true}]}, {"start": 41.96, "end": 43.68, "words": [{"w": "Sadece", "hi": false}, {"w": "hiç", "hi": false}, {"w": "değişmeyene,", "hi": false}]}, {"start": 43.72, "end": 45.68, "words": [{"w": "bir", "hi": false}, {"w": "süreliğine", "hi": false}, {"w": "kulağını", "hi": true}, {"w": "kapatıyor.", "hi": false}]}, {"start": 45.8, "end": 47.28, "words": [{"w": "Sen", "hi": false}, {"w": "hangi", "hi": false}, {"w": "kelimeyle", "hi": false}, {"w": "denedin?", "hi": true}]}, {"start": 47.36, "end": 48.16, "words": [{"w": "Yorumlara", "hi": false}, {"w": "yaz,", "hi": false}]}, {"start": 48.24, "end": 49.2, "words": [{"w": "merak", "hi": false}, {"w": "ediyorum.", "hi": false}]}, {"start": 49.24, "end": 50.08, "words": [{"w": "Sende", "hi": false}, {"w": "de", "hi": false}, {"w": "olduysa", "hi": false}]}, {"start": 50.16, "end": 51.12, "words": [{"w": "bir", "hi": false}, {"w": "beğeni", "hi": true}, {"w": "bırak.", "hi": false}]}, {"start": 51.2, "end": 53.12, "words": [{"w": "Böyle", "hi": false}, {"w": "küçük", "hi": false}, {"w": "tuhaflıkları", "hi": false}, {"w": "seviyorsan,", "hi": false}]}, {"start": 53.16, "end": 53.92, "words": [{"w": "takip", "hi": true}, {"w": "et.", "hi": false}]}];
