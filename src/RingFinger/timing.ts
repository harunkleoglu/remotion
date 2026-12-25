// OTOMATİK ÜRETİLDİ: scripts/kit/timing.py build prompts/yuzuk-parmagi.md public/yuzuk-parmagi/words.json
// Elle düzenleme; senaryodaki {sahne} işaretlerini değiştirip yeniden üret. Ses: yuzuk-parmagi/words.json
import type {Chunk} from '../Kit/types';

/** Sahne başlangıçları (sn): senaryodaki {isim} işaretinden sonraki kelimenin başladığı an. */
export const T = {
 "kilit": 0.0,
 "dene": 1.84,
 "say": 8.24,
 "yuzuk": 14.76,
 "takildi": 19.02,
 "ip": 21.42,
 "piyano": 30.06,
 "ac": 33.74,
 "yorum": 38.33,
 "begen": 40.57,
 "takip": 41.97
} as const;

/** Seslendirmenin bittiği an (sn). */
export const VO_END = 44.09;

export const CHUNKS: Chunk[] = [{"start": 0.0, "end": 1.52, "words": [{"w": "Bu", "hi": false}, {"w": "parmağını", "hi": false}, {"w": "kaldıramazsın.", "hi": true}]}, {"start": 1.84, "end": 3.2, "words": [{"w": "Boştaki", "hi": false}, {"w": "elini", "hi": false}, {"w": "masaya", "hi": false}, {"w": "koy.", "hi": false}]}, {"start": 3.6, "end": 5.36, "words": [{"w": "Orta", "hi": true}, {"w": "parmağını", "hi": false}, {"w": "içe", "hi": false}, {"w": "kıvır,", "hi": false}]}, {"start": 5.44, "end": 7.545, "words": [{"w": "diğerlerinin", "hi": false}, {"w": "ucu", "hi": false}, {"w": "masada", "hi": false}, {"w": "kalsın.", "hi": false}]}, {"start": 8.24, "end": 9.52, "words": [{"w": "Başparmağını", "hi": false}, {"w": "kaldır.", "hi": false}]}, {"start": 9.72, "end": 10.28, "words": [{"w": "Kolay.", "hi": false}]}, {"start": 10.44, "end": 11.56, "words": [{"w": "İşaret", "hi": false}, {"w": "parmağı…", "hi": false}]}, {"start": 11.96, "end": 12.64, "words": [{"w": "kolay.", "hi": false}]}, {"start": 12.84, "end": 13.4, "words": [{"w": "Serçe…", "hi": false}]}, {"start": 13.8, "end": 14.68, "words": [{"w": "o", "hi": false}, {"w": "da", "hi": false}, {"w": "tamam.", "hi": false}]}, {"start": 14.76, "end": 15.8, "words": [{"w": "Şimdi…", "hi": false}]}, {"start": 16.12, "end": 16.92, "words": [{"w": "yüzük", "hi": true}, {"w": "parmağı.", "hi": false}]}, {"start": 19.02, "end": 19.9, "words": [{"w": "Kalkmadı,", "hi": false}, {"w": "değil", "hi": false}, {"w": "mi?", "hi": false}]}, {"start": 20.3, "end": 21.18, "words": [{"w": "Nasıl", "hi": false}, {"w": "yani?", "hi": false}]}, {"start": 21.42, "end": 22.3, "words": [{"w": "Parmaklarını,", "hi": false}]}, {"start": 22.42, "end": 24.54, "words": [{"w": "elinin", "hi": false}, {"w": "sırtındaki", "hi": false}, {"w": "ipler", "hi": true}, {"w": "kaldırıyor.", "hi": false}]}, {"start": 24.62, "end": 26.06, "words": [{"w": "Yüzük", "hi": false}, {"w": "parmağının", "hi": false}, {"w": "ipi,", "hi": false}]}, {"start": 26.18, "end": 27.74, "words": [{"w": "orta", "hi": false}, {"w": "parmağınkine", "hi": false}, {"w": "bağlı.", "hi": true}]}, {"start": 27.78, "end": 28.78, "words": [{"w": "O", "hi": false}, {"w": "kıvrılınca,", "hi": false}]}, {"start": 28.86, "end": 29.82, "words": [{"w": "bu", "hi": false}, {"w": "da", "hi": false}, {"w": "kilitleniyor.", "hi": false}]}, {"start": 30.06, "end": 31.66, "words": [{"w": "Eskiden", "hi": false}, {"w": "bazı", "hi": false}, {"w": "müzisyenler", "hi": false}]}, {"start": 31.74, "end": 33.54, "words": [{"w": "bu", "hi": false}, {"w": "bağı", "hi": false}, {"w": "ameliyatla", "hi": false}, {"w": "kestirmiş.", "hi": true}]}, {"start": 33.74, "end": 35.18, "words": [{"w": "Senin", "hi": false}, {"w": "yolun", "hi": false}, {"w": "daha", "hi": false}, {"w": "kolay:", "hi": false}]}, {"start": 35.26, "end": 36.86, "words": [{"w": "orta", "hi": false}, {"w": "parmağını", "hi": false}, {"w": "aç…", "hi": true}]}, {"start": 36.94, "end": 37.74, "words": [{"w": "ve", "hi": false}, {"w": "kaldır.", "hi": false}]}, {"start": 38.33, "end": 39.45, "words": [{"w": "Sende", "hi": false}, {"w": "kalktı", "hi": false}, {"w": "mı?", "hi": false}]}, {"start": 39.49, "end": 40.41, "words": [{"w": "Yorumlara", "hi": false}, {"w": "yaz.", "hi": false}]}, {"start": 40.57, "end": 41.93, "words": [{"w": "Şaşırdıysan", "hi": false}, {"w": "beğen,", "hi": false}]}, {"start": 41.97, "end": 42.89, "words": [{"w": "böyle", "hi": false}, {"w": "tuhaf", "hi": false}, {"w": "şeyler", "hi": false}]}, {"start": 42.97, "end": 44.09, "words": [{"w": "için", "hi": false}, {"w": "takip", "hi": false}, {"w": "et.", "hi": false}]}];
