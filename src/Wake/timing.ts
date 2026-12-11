// OTOMATİK ÜRETİLDİ: scripts/kit/timing.py build prompts/alarm-oncesi.md public/alarm-oncesi/words.json
// Elle düzenleme; senaryodaki {sahne} işaretlerini değiştirip yeniden üret. Ses: alarm-oncesi/words.json
import type {Chunk} from '../Kit/types';

/** Sahne başlangıçları (sn): senaryodaki {isim} işaretinden sonraki kelimenin başladığı an. */
export const T = {
 "hook": 0.24,
 "alarm": 2.0,
 "uyanik": 3.28,
 "tesaduf": 5.36,
 "sanki": 6.56,
 "ben": 9.12,
 "deney": 11.493,
 "hormon": 15.84,
 "iceride": 21.307,
 "sessiz": 25.88,
 "saat": 29.16,
 "durust": 33.68,
 "unutma": 35.28,
 "akilda": 38.64,
 "kapanis": 41.68,
 "yorum": 46.6,
 "begen": 50.68,
 "takip": 52.92
} as const;

/** Seslendirmenin bittiği an (sn). */
export const VO_END = 56.24;

export const CHUNKS: Chunk[] = [{"start": 0.24, "end": 1.76, "words": [{"w": "Saat", "hi": false}, {"w": "altıya", "hi": false}, {"w": "bir", "hi": false}, {"w": "var.", "hi": false}]}, {"start": 2.0, "end": 3.04, "words": [{"w": "Alarm", "hi": false}, {"w": "altıda.", "hi": true}]}, {"start": 3.28, "end": 4.12, "words": [{"w": "Ve", "hi": false}, {"w": "sen…", "hi": false}]}, {"start": 4.32, "end": 5.12, "words": [{"w": "uyanıksın.", "hi": true}]}, {"start": 5.36, "end": 6.32, "words": [{"w": "Tesadüf", "hi": true}, {"w": "mü?", "hi": false}]}, {"start": 6.56, "end": 7.44, "words": [{"w": "Sanki", "hi": false}, {"w": "içinde", "hi": false}, {"w": "biri", "hi": false}]}, {"start": 7.52, "end": 8.84, "words": [{"w": "saati", "hi": false}, {"w": "biliyormuş", "hi": true}, {"w": "gibi.", "hi": false}]}, {"start": 9.12, "end": 9.6, "words": [{"w": "Ben", "hi": false}, {"w": "de", "hi": false}, {"w": "bunu", "hi": false}]}, {"start": 9.68, "end": 11.44, "words": [{"w": "yaşadığımda", "hi": false}, {"w": "hep", "hi": false}, {"w": "şaşırırım.", "hi": true}]}, {"start": 11.493, "end": 12.64, "words": [{"w": "Bir", "hi": false}, {"w": "araştırmada,", "hi": false}]}, {"start": 12.72, "end": 14.48, "words": [{"w": "sabah", "hi": false}, {"w": "kaçta", "hi": false}, {"w": "uyandırılacaklarını", "hi": false}]}, {"start": 14.56, "end": 15.76, "words": [{"w": "bilen", "hi": false}, {"w": "insanlarda,", "hi": false}]}, {"start": 15.84, "end": 17.68, "words": [{"w": "uyanmaya", "hi": false}, {"w": "hazırlayan", "hi": false}, {"w": "bir", "hi": false}, {"w": "hormon,", "hi": false}]}, {"start": 17.88, "end": 19.36, "words": [{"w": "alarmdan", "hi": false}, {"w": "yaklaşık", "hi": false}, {"w": "bir", "hi": true}, {"w": "saat", "hi": true}]}, {"start": 19.44, "end": 21.2, "words": [{"w": "önce", "hi": false}, {"w": "yükselmeye", "hi": false}, {"w": "başlamış.", "hi": false}]}, {"start": 21.307, "end": 23.36, "words": [{"w": "Yani", "hi": false}, {"w": "dışarısı", "hi": false}, {"w": "hâlâ", "hi": false}, {"w": "geceyken,", "hi": false}]}, {"start": 23.44, "end": 25.76, "words": [{"w": "içeride", "hi": true}, {"w": "sabah", "hi": false}, {"w": "çoktan", "hi": false}, {"w": "başlıyor.", "hi": false}]}, {"start": 25.88, "end": 26.8, "words": [{"w": "Sen", "hi": false}, {"w": "uyurken,", "hi": false}]}, {"start": 26.88, "end": 29.12, "words": [{"w": "bedenin", "hi": false}, {"w": "seni", "hi": false}, {"w": "sessizce", "hi": false}, {"w": "hazırlıyor.", "hi": true}]}, {"start": 29.16, "end": 31.04, "words": [{"w": "Hep", "hi": false}, {"w": "aynı", "hi": false}, {"w": "saatte", "hi": false}, {"w": "kalkıyorsan,", "hi": false}]}, {"start": 31.12, "end": 31.84, "words": [{"w": "bu", "hi": false}, {"w": "iç", "hi": false}, {"w": "saat", "hi": false}]}, {"start": 31.893, "end": 33.6, "words": [{"w": "daha", "hi": false}, {"w": "düzenli", "hi": true}, {"w": "işleyebiliyor.", "hi": false}]}, {"start": 33.68, "end": 35.2, "words": [{"w": "Ama", "hi": false}, {"w": "belki", "hi": false}, {"w": "de…", "hi": false}]}, {"start": 35.28, "end": 36.88, "words": [{"w": "alarmla", "hi": false}, {"w": "uyandığın", "hi": false}, {"w": "yüzlerce", "hi": false}]}, {"start": 36.96, "end": 38.56, "words": [{"w": "sabahı", "hi": false}, {"w": "hatırlamıyorsun.", "hi": true}]}, {"start": 38.64, "end": 39.52, "words": [{"w": "Akılda", "hi": false}, {"w": "kalan,", "hi": false}]}, {"start": 39.56, "end": 40.4, "words": [{"w": "hep", "hi": false}, {"w": "o", "hi": false}, {"w": "tuhaf", "hi": false}]}, {"start": 40.48, "end": 41.4, "words": [{"w": "bir", "hi": true}, {"w": "dakika.", "hi": true}]}, {"start": 41.68, "end": 42.32, "words": [{"w": "Yine", "hi": false}, {"w": "de", "hi": false}, {"w": "güzel", "hi": false}]}, {"start": 42.4, "end": 43.04, "words": [{"w": "değil", "hi": false}, {"w": "mi?", "hi": false}]}, {"start": 43.16, "end": 44.32, "words": [{"w": "Sen", "hi": false}, {"w": "uyurken", "hi": false}, {"w": "bile,", "hi": false}]}, {"start": 44.4, "end": 46.48, "words": [{"w": "içinde", "hi": false}, {"w": "biri", "hi": false}, {"w": "sabahı", "hi": true}, {"w": "bekliyor.", "hi": false}]}, {"start": 46.6, "end": 47.92, "words": [{"w": "Sen", "hi": false}, {"w": "kaçta", "hi": false}, {"w": "uyanıyorsun?", "hi": false}]}, {"start": 48.12, "end": 49.44, "words": [{"w": "Alarmdan", "hi": false}, {"w": "önce", "hi": false}, {"w": "uyananlar,", "hi": false}]}, {"start": 49.48, "end": 50.64, "words": [{"w": "yorumlara", "hi": true}, {"w": "yazsın.", "hi": false}]}, {"start": 50.68, "end": 51.6, "words": [{"w": "Sende", "hi": false}, {"w": "de", "hi": false}, {"w": "oluyorsa", "hi": false}]}, {"start": 51.84, "end": 52.88, "words": [{"w": "bir", "hi": false}, {"w": "beğeni", "hi": true}, {"w": "bırak.", "hi": false}]}, {"start": 52.92, "end": 54.0, "words": [{"w": "Bedenin", "hi": false}, {"w": "böyle", "hi": false}, {"w": "küçük", "hi": false}]}, {"start": 54.08, "end": 55.36, "words": [{"w": "sırlarını", "hi": false}, {"w": "seviyorsan,", "hi": false}]}, {"start": 55.4, "end": 56.24, "words": [{"w": "takip", "hi": true}, {"w": "et.", "hi": false}]}];
