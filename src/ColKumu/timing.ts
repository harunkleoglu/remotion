// OTOMATİK ÜRETİLDİ: scripts/kit/timing.py build prompts/col-kumu.md public/col-kumu/words.json
// Elle düzenleme; senaryodaki {sahne} işaretlerini değiştirip yeniden üret. Ses: col-kumu/words.json
import type {Chunk} from '../Kit/types';

/** Sahne başlangıçları (sn): senaryodaki {isim} işaretinden sonraki kelimenin başladığı an. */
export const T = {
 "hook": 0.08,
 "iddia": 2.24,
 "gunduz": 5.6,
 "catlak": 8.24,
 "ama": 11.4,
 "yesil": 14.8,
 "nehir": 20.12,
 "ruzgar": 23.76,
 "piramit": 28.92,
 "beste": 34.24,
 "yorum": 37.4
} as const;

/** Seslendirmenin bittiği an (sn). */
export const VO_END = 41.44;

export const CHUNKS: Chunk[] = [{"start": 0.08, "end": 2.0, "words": [{"w": "Çöller", "hi": false}, {"w": "neden", "hi": false}, {"w": "kumla", "hi": true}, {"w": "kaplı?", "hi": false}]}, {"start": 2.24, "end": 4.0, "words": [{"w": "Kayalar", "hi": false}, {"w": "ufalanıp", "hi": false}, {"w": "kuma", "hi": false}, {"w": "dönüşüyor", "hi": false}]}, {"start": 4.08, "end": 5.52, "words": [{"w": "diye", "hi": false}, {"w": "duymuş", "hi": true}, {"w": "olabilirsin.", "hi": false}]}, {"start": 5.6, "end": 6.88, "words": [{"w": "Gündüz", "hi": false}, {"w": "kavuruyor,", "hi": false}]}, {"start": 6.96, "end": 8.16, "words": [{"w": "gece", "hi": false}, {"w": "üşütüyor.", "hi": true}]}, {"start": 8.24, "end": 9.92, "words": [{"w": "Kaya", "hi": false}, {"w": "genleşip", "hi": false}, {"w": "büzülüyor,", "hi": false}]}, {"start": 10.0, "end": 11.36, "words": [{"w": "sonunda", "hi": false}, {"w": "çatlıyor.", "hi": true}]}, {"start": 11.4, "end": 12.96, "words": [{"w": "Ama", "hi": false}, {"w": "bu", "hi": false}, {"w": "çok", "hi": false}, {"w": "yavaş.", "hi": false}]}, {"start": 13.08, "end": 14.48, "words": [{"w": "Onca", "hi": false}, {"w": "kuma", "hi": false}, {"w": "yetmiyor.", "hi": true}]}, {"start": 14.8, "end": 16.88, "words": [{"w": "Sahra", "hi": false}, {"w": "bir", "hi": false}, {"w": "zamanlar", "hi": false}, {"w": "yeşildi.", "hi": true}]}, {"start": 16.92, "end": 18.56, "words": [{"w": "Gölleri,", "hi": false}, {"w": "nehirleri,", "hi": false}]}, {"start": 18.64, "end": 20.08, "words": [{"w": "su", "hi": true}, {"w": "aygırları", "hi": true}, {"w": "vardı.", "hi": false}]}, {"start": 20.12, "end": 21.68, "words": [{"w": "Kumun", "hi": false}, {"w": "çoğunu", "hi": false}, {"w": "nehirler,", "hi": true}]}, {"start": 21.76, "end": 23.68, "words": [{"w": "uzaktaki", "hi": false}, {"w": "kayalardan", "hi": false}, {"w": "taşıdı.", "hi": false}]}, {"start": 23.76, "end": 25.52, "words": [{"w": "Sonra", "hi": false}, {"w": "nehirler", "hi": false}, {"w": "kurudu.", "hi": false}]}, {"start": 25.6, "end": 27.12, "words": [{"w": "Rüzgâr", "hi": false}, {"w": "tozu", "hi": false}, {"w": "uçurdu,", "hi": false}]}, {"start": 27.16, "end": 28.88, "words": [{"w": "kumu", "hi": false}, {"w": "tepe", "hi": true}, {"w": "tepe", "hi": true}, {"w": "yığdı.", "hi": false}]}, {"start": 28.92, "end": 30.32, "words": [{"w": "Piramitlerin", "hi": true}, {"w": "yanından", "hi": false}, {"w": "bile", "hi": false}]}, {"start": 30.4, "end": 31.6, "words": [{"w": "nehir", "hi": false}, {"w": "geçiyordu.", "hi": false}]}, {"start": 31.68, "end": 32.8, "words": [{"w": "Şimdi", "hi": false}, {"w": "toprağın", "hi": false}]}, {"start": 32.88, "end": 34.16, "words": [{"w": "ve", "hi": false}, {"w": "kumun", "hi": false}, {"w": "altında.", "hi": false}]}, {"start": 34.24, "end": 35.92, "words": [{"w": "Üstelik", "hi": false}, {"w": "çöllerin", "hi": false}, {"w": "yalnızca", "hi": false}]}, {"start": 35.96, "end": 37.28, "words": [{"w": "beşte", "hi": true}, {"w": "biri", "hi": true}, {"w": "kum.", "hi": false}]}, {"start": 37.4, "end": 38.88, "words": [{"w": "Sen", "hi": false}, {"w": "hangisini", "hi": false}, {"w": "duymuştun:", "hi": false}]}, {"start": 38.92, "end": 39.6, "words": [{"w": "kaya", "hi": true}, {"w": "mı,", "hi": false}]}, {"start": 39.68, "end": 40.48, "words": [{"w": "nehir", "hi": true}, {"w": "mi?", "hi": false}]}, {"start": 40.52, "end": 41.44, "words": [{"w": "Yorumlara", "hi": false}, {"w": "yaz.", "hi": false}]}];
