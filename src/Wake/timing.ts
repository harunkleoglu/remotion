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
 "deney": 9.143,
 "hormon": 13.49,
 "iceride": 18.957,
 "sessiz": 23.53,
 "saat": 26.81,
 "durust": 31.33,
 "unutma": 32.93,
 "akilda": 36.29,
 "kapanis": 39.33,
 "yorum": 44.25,
 "begen": 45.9,
 "takip": 48.14
} as const;

/** Seslendirmenin bittiği an (sn). */
export const VO_END = 51.46;

export const CHUNKS: Chunk[] = [{"start": 0.24, "end": 1.76, "words": [{"w": "Saat", "hi": false}, {"w": "altıya", "hi": false}, {"w": "bir", "hi": false}, {"w": "var.", "hi": false}]}, {"start": 2.0, "end": 3.04, "words": [{"w": "Alarm", "hi": false}, {"w": "altıda.", "hi": true}]}, {"start": 3.28, "end": 4.12, "words": [{"w": "Ve", "hi": false}, {"w": "sen…", "hi": false}]}, {"start": 4.32, "end": 5.12, "words": [{"w": "uyanıksın.", "hi": true}]}, {"start": 5.36, "end": 6.32, "words": [{"w": "Tesadüf", "hi": true}, {"w": "mü?", "hi": false}]}, {"start": 6.56, "end": 7.44, "words": [{"w": "Sanki", "hi": false}, {"w": "içinde", "hi": false}, {"w": "biri", "hi": false}]}, {"start": 7.52, "end": 8.84, "words": [{"w": "saati", "hi": false}, {"w": "biliyormuş", "hi": true}, {"w": "gibi.", "hi": false}]}, {"start": 9.143, "end": 10.29, "words": [{"w": "Bir", "hi": false}, {"w": "araştırmada,", "hi": false}]}, {"start": 10.37, "end": 12.13, "words": [{"w": "sabah", "hi": false}, {"w": "kaçta", "hi": false}, {"w": "uyandırılacaklarını", "hi": false}]}, {"start": 12.21, "end": 13.41, "words": [{"w": "bilen", "hi": false}, {"w": "insanlarda,", "hi": false}]}, {"start": 13.49, "end": 15.33, "words": [{"w": "uyanmaya", "hi": false}, {"w": "hazırlayan", "hi": false}, {"w": "bir", "hi": false}, {"w": "hormon,", "hi": false}]}, {"start": 15.53, "end": 17.01, "words": [{"w": "alarmdan", "hi": false}, {"w": "yaklaşık", "hi": false}, {"w": "bir", "hi": true}, {"w": "saat", "hi": true}]}, {"start": 17.09, "end": 18.85, "words": [{"w": "önce", "hi": false}, {"w": "yükselmeye", "hi": false}, {"w": "başlamış.", "hi": false}]}, {"start": 18.957, "end": 21.01, "words": [{"w": "Yani", "hi": false}, {"w": "dışarısı", "hi": false}, {"w": "hâlâ", "hi": false}, {"w": "geceyken,", "hi": false}]}, {"start": 21.09, "end": 23.41, "words": [{"w": "içeride", "hi": true}, {"w": "sabah", "hi": false}, {"w": "çoktan", "hi": false}, {"w": "başlıyor.", "hi": false}]}, {"start": 23.53, "end": 24.45, "words": [{"w": "Sen", "hi": false}, {"w": "uyurken,", "hi": false}]}, {"start": 24.53, "end": 26.77, "words": [{"w": "bedenin", "hi": false}, {"w": "seni", "hi": false}, {"w": "sessizce", "hi": false}, {"w": "hazırlıyor.", "hi": true}]}, {"start": 26.81, "end": 28.69, "words": [{"w": "Hep", "hi": false}, {"w": "aynı", "hi": false}, {"w": "saatte", "hi": false}, {"w": "kalkıyorsan,", "hi": false}]}, {"start": 28.77, "end": 29.49, "words": [{"w": "bu", "hi": false}, {"w": "iç", "hi": false}, {"w": "saat", "hi": false}]}, {"start": 29.543, "end": 31.25, "words": [{"w": "daha", "hi": false}, {"w": "düzenli", "hi": true}, {"w": "işleyebiliyor.", "hi": false}]}, {"start": 31.33, "end": 32.85, "words": [{"w": "Ama", "hi": false}, {"w": "belki", "hi": false}, {"w": "de…", "hi": false}]}, {"start": 32.93, "end": 34.53, "words": [{"w": "alarmla", "hi": false}, {"w": "uyandığın", "hi": false}, {"w": "yüzlerce", "hi": false}]}, {"start": 34.61, "end": 36.21, "words": [{"w": "sabahı", "hi": false}, {"w": "hatırlamıyorsun.", "hi": true}]}, {"start": 36.29, "end": 37.17, "words": [{"w": "Akılda", "hi": false}, {"w": "kalan,", "hi": false}]}, {"start": 37.21, "end": 38.05, "words": [{"w": "hep", "hi": false}, {"w": "o", "hi": false}, {"w": "tuhaf", "hi": false}]}, {"start": 38.13, "end": 39.05, "words": [{"w": "bir", "hi": true}, {"w": "dakika.", "hi": true}]}, {"start": 39.33, "end": 39.97, "words": [{"w": "Yine", "hi": false}, {"w": "de", "hi": false}, {"w": "güzel", "hi": false}]}, {"start": 40.05, "end": 40.69, "words": [{"w": "değil", "hi": false}, {"w": "mi?", "hi": false}]}, {"start": 40.81, "end": 41.97, "words": [{"w": "Sen", "hi": false}, {"w": "uyurken", "hi": false}, {"w": "bile,", "hi": false}]}, {"start": 42.05, "end": 44.13, "words": [{"w": "içinde", "hi": false}, {"w": "biri", "hi": false}, {"w": "sabahı", "hi": true}, {"w": "bekliyor.", "hi": false}]}, {"start": 44.25, "end": 45.57, "words": [{"w": "Sen", "hi": false}, {"w": "kaçta", "hi": false}, {"w": "uyanıyorsun?", "hi": true}]}, {"start": 45.9, "end": 46.82, "words": [{"w": "Sende", "hi": false}, {"w": "de", "hi": false}, {"w": "oluyorsa", "hi": false}]}, {"start": 47.06, "end": 48.1, "words": [{"w": "bir", "hi": false}, {"w": "beğeni", "hi": true}, {"w": "bırak.", "hi": false}]}, {"start": 48.14, "end": 49.22, "words": [{"w": "Bedenin", "hi": false}, {"w": "böyle", "hi": false}, {"w": "küçük", "hi": false}]}, {"start": 49.3, "end": 50.58, "words": [{"w": "sırlarını", "hi": false}, {"w": "seviyorsan,", "hi": false}]}, {"start": 50.62, "end": 51.46, "words": [{"w": "takip", "hi": true}, {"w": "et.", "hi": false}]}];
