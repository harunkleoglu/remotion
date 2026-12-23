// OTOMATİK ÜRETİLDİ: scripts/kit/timing.py build prompts/otobusteki-kasap.md public/otobusteki-kasap/words.json
// Elle düzenleme; senaryodaki {sahne} işaretlerini değiştirip yeniden üret. Ses: otobusteki-kasap/words.json
import type {Chunk} from '../Kit/types';

/** Sahne başlangıçları (sn): senaryodaki {isim} işaretinden sonraki kelimenin başladığı an. */
export const T = {
 "market": 0.0,
 "panik": 4.08,
 "tahta": 8.64,
 "dosya": 13.44,
 "otobus": 21.44,
 "test": 25.12,
 "cevap": 31.64,
 "yorum": 34.28,
 "begen": 36.52,
 "takip": 38.08
} as const;

/** Seslendirmenin bittiği an (sn). */
export const VO_END = 40.2;

export const CHUNKS: Chunk[] = [{"start": 0.0, "end": 1.12, "words": [{"w": "Bu", "hi": false}, {"w": "adamı", "hi": false}, {"w": "tanıyorsun.", "hi": false}]}, {"start": 1.28, "end": 2.0, "words": [{"w": "Eminsin.", "hi": false}]}, {"start": 2.4, "end": 3.04, "words": [{"w": "Ama…", "hi": false}]}, {"start": 3.28, "end": 3.84, "words": [{"w": "kim?", "hi": true}]}, {"start": 4.08, "end": 5.44, "words": [{"w": "O", "hi": false}, {"w": "sana", "hi": false}, {"w": "gülümsüyor,", "hi": false}]}, {"start": 5.52, "end": 6.36, "words": [{"w": "sen", "hi": false}, {"w": "de", "hi": false}, {"w": "ona.", "hi": false}]}, {"start": 6.56, "end": 7.28, "words": [{"w": "İçinden:", "hi": false}]}, {"start": 7.44, "end": 8.16, "words": [{"w": "\"Kim", "hi": false}, {"w": "bu", "hi": false}, {"w": "ya?\"", "hi": false}]}, {"start": 8.64, "end": 9.68, "words": [{"w": "Şimdi", "hi": false}, {"w": "arkasına", "hi": false}]}, {"start": 9.76, "end": 10.8, "words": [{"w": "bir", "hi": false}, {"w": "kara", "hi": false}, {"w": "tahta", "hi": false}, {"w": "koy.", "hi": false}]}, {"start": 11.2, "end": 11.92, "words": [{"w": "Hüsnü", "hi": true}, {"w": "Hoca!", "hi": true}]}, {"start": 12.24, "end": 13.2, "words": [{"w": "Nasıl", "hi": false}, {"w": "yani?", "hi": false}]}, {"start": 13.44, "end": 14.8, "words": [{"w": "Çünkü", "hi": false}, {"w": "bir", "hi": false}, {"w": "yüzü", "hi": false}, {"w": "çoğu", "hi": false}]}, {"start": 14.84, "end": 17.04, "words": [{"w": "zaman", "hi": false}, {"w": "yeriyle", "hi": true}, {"w": "birlikte", "hi": false}, {"w": "hatırlıyorsun.", "hi": false}]}, {"start": 17.12, "end": 18.4, "words": [{"w": "Yer", "hi": false}, {"w": "değişince", "hi": false}, {"w": "yüz", "hi": false}]}, {"start": 18.48, "end": 19.68, "words": [{"w": "tanıdık", "hi": false}, {"w": "kalıyor…", "hi": false}]}, {"start": 19.76, "end": 21.2, "words": [{"w": "ama", "hi": false}, {"w": "isim", "hi": false}, {"w": "gelmiyor.", "hi": true}]}, {"start": 21.44, "end": 22.48, "words": [{"w": "Bilimde", "hi": false}, {"w": "bunun", "hi": false}, {"w": "komik", "hi": false}]}, {"start": 22.52, "end": 23.36, "words": [{"w": "bir", "hi": false}, {"w": "adı", "hi": false}, {"w": "var:", "hi": false}]}, {"start": 23.44, "end": 24.84, "words": [{"w": "otobüsteki", "hi": true}, {"w": "kasap.", "hi": true}]}, {"start": 25.12, "end": 25.8, "words": [{"w": "Bu", "hi": false}, {"w": "arada…", "hi": false}]}, {"start": 26.0, "end": 27.08, "words": [{"w": "bu", "hi": false}, {"w": "adamı", "hi": false}, {"w": "da", "hi": false}, {"w": "gördün.", "hi": true}]}, {"start": 27.2, "end": 28.4, "words": [{"w": "Hem", "hi": false}, {"w": "de", "hi": false}, {"w": "bu", "hi": false}, {"w": "videoda.", "hi": false}]}, {"start": 28.64, "end": 29.24, "words": [{"w": "Nerede?", "hi": false}]}, {"start": 31.64, "end": 32.48, "words": [{"w": "Markette.", "hi": true}]}, {"start": 32.68, "end": 33.88, "words": [{"w": "Arkada", "hi": false}, {"w": "et", "hi": false}, {"w": "kesiyordu.", "hi": false}]}, {"start": 34.28, "end": 35.32, "words": [{"w": "Sen", "hi": false}, {"w": "tanıdın", "hi": false}, {"w": "mı?", "hi": false}]}, {"start": 35.4, "end": 36.36, "words": [{"w": "Yorumlara", "hi": false}, {"w": "yaz.", "hi": false}]}, {"start": 36.52, "end": 38.04, "words": [{"w": "Başına", "hi": false}, {"w": "geldiyse", "hi": false}, {"w": "beğen,", "hi": false}]}, {"start": 38.08, "end": 39.0, "words": [{"w": "böyle", "hi": false}, {"w": "tuhaf", "hi": false}, {"w": "anlar", "hi": false}]}, {"start": 39.08, "end": 40.2, "words": [{"w": "için", "hi": false}, {"w": "takip", "hi": false}, {"w": "et.", "hi": false}]}];
