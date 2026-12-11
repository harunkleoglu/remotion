// OTOMATİK ÜRETİLDİ: scripts/kit/timing.py build prompts/hipnik-sarsilma.md public/hypnic/words.json
// Elle düzenleme; senaryodaki {sahne} işaretlerini değiştirip yeniden üret. Ses: hypnic/words.json
import type {Chunk} from '../Kit/types';

/** Sahne başlangıçları (sn): senaryodaki {isim} işaretinden sonraki kelimenin başladığı an. */
export const T = {
 "hook": 0.08,
 "sicrama": 3.04,
 "dusus": 4.08,
 "isim": 5.4,
 "cogu": 6.72,
 "gevseme": 9.024,
 "alarm": 15.413,
 "dusmek": 18.213,
 "kasilma": 21.52,
 "isteo": 22.64,
 "neden": 24.36,
 "kafein": 26.8,
 "stres": 27.6,
 "uykusuzluk": 28.24,
 "yakalama": 30.96,
 "isik": 33.6,
 "kapanis": 35.2
} as const;

/** Seslendirmenin bittiği an (sn). */
export const VO_END = 37.92;

export const CHUNKS: Chunk[] = [{"start": 0.08, "end": 1.44, "words": [{"w": "Tam", "hi": false}, {"w": "uykuya", "hi": false}, {"w": "dalarken…", "hi": false}]}, {"start": 1.84, "end": 2.96, "words": [{"w": "birden", "hi": false}, {"w": "düşüyormuş", "hi": false}, {"w": "gibi", "hi": false}]}, {"start": 3.04, "end": 3.88, "words": [{"w": "sıçradın", "hi": true}, {"w": "mı?", "hi": false}]}, {"start": 4.08, "end": 5.28, "words": [{"w": "Bunun", "hi": false}, {"w": "bir", "hi": false}, {"w": "adı", "hi": false}, {"w": "var:", "hi": false}]}, {"start": 5.4, "end": 6.64, "words": [{"w": "hipnik", "hi": true}, {"w": "sarsılma.", "hi": true}]}, {"start": 6.72, "end": 7.76, "words": [{"w": "Ve", "hi": false}, {"w": "insanların", "hi": false}, {"w": "çoğu", "hi": true}]}, {"start": 7.84, "end": 8.76, "words": [{"w": "bunu", "hi": false}, {"w": "yaşıyor.", "hi": false}]}, {"start": 9.024, "end": 10.64, "words": [{"w": "Uykuya", "hi": false}, {"w": "geçerken", "hi": false}, {"w": "kasların", "hi": false}]}, {"start": 10.72, "end": 12.4, "words": [{"w": "yavaş", "hi": false}, {"w": "yavaş", "hi": false}, {"w": "gevşer.", "hi": true}]}, {"start": 12.44, "end": 13.12, "words": [{"w": "Ama", "hi": false}, {"w": "beyninin", "hi": false}]}, {"start": 13.2, "end": 15.36, "words": [{"w": "bir", "hi": false}, {"w": "kısmı", "hi": false}, {"w": "hâlâ", "hi": false}, {"w": "uyanıktır.", "hi": true}]}, {"start": 15.413, "end": 16.88, "words": [{"w": "Bir", "hi": false}, {"w": "teoriye", "hi": false}, {"w": "göre", "hi": false}, {"w": "beyin,", "hi": false}]}, {"start": 17.0, "end": 18.56, "words": [{"w": "bu", "hi": false}, {"w": "ani", "hi": false}, {"w": "gevşemeyi", "hi": false}, {"w": "düşmek", "hi": true}]}, {"start": 18.64, "end": 20.0, "words": [{"w": "sanıyor", "hi": false}, {"w": "ve", "hi": false}, {"w": "seni", "hi": false}, {"w": "korumak", "hi": false}]}, {"start": 20.08, "end": 21.36, "words": [{"w": "için", "hi": false}, {"w": "bütün", "hi": false}, {"w": "kaslarını", "hi": false}]}, {"start": 21.4, "end": 22.56, "words": [{"w": "bir", "hi": false}, {"w": "anda", "hi": false}, {"w": "kasıyor.", "hi": true}]}, {"start": 22.64, "end": 24.24, "words": [{"w": "İşte", "hi": false}, {"w": "o", "hi": false}, {"w": "sıçrama", "hi": true}, {"w": "bu.", "hi": false}]}, {"start": 24.36, "end": 25.36, "words": [{"w": "Tam", "hi": false}, {"w": "nedeni", "hi": false}, {"w": "hâlâ", "hi": false}]}, {"start": 25.48, "end": 26.48, "words": [{"w": "kesin", "hi": false}, {"w": "bilinmiyor.", "hi": true}]}, {"start": 26.52, "end": 27.52, "words": [{"w": "Ama", "hi": false}, {"w": "kafein,", "hi": true}]}, {"start": 27.6, "end": 29.28, "words": [{"w": "stres", "hi": true}, {"w": "ve", "hi": false}, {"w": "uykusuzluk", "hi": true}, {"w": "bunu", "hi": false}]}, {"start": 29.333, "end": 30.88, "words": [{"w": "daha", "hi": false}, {"w": "sık", "hi": false}, {"w": "yaşatabiliyor.", "hi": false}]}, {"start": 30.96, "end": 32.88, "words": [{"w": "Yani", "hi": false}, {"w": "o", "hi": false}, {"w": "an", "hi": false}, {"w": "düşmüyorsun.", "hi": true}]}, {"start": 32.92, "end": 35.12, "words": [{"w": "Beynin", "hi": false}, {"w": "seni", "hi": false}, {"w": "yakalamaya", "hi": true}, {"w": "çalışıyor.", "hi": false}]}, {"start": 35.2, "end": 36.0, "words": [{"w": "Sen", "hi": false}, {"w": "en", "hi": false}, {"w": "son", "hi": false}, {"w": "ne", "hi": false}]}, {"start": 36.08, "end": 37.92, "words": [{"w": "zaman", "hi": false}, {"w": "böyle", "hi": false}, {"w": "sıçrayarak", "hi": false}, {"w": "uyandın?", "hi": true}]}];
