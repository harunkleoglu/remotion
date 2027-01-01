// OTOMATİK ÜRETİLDİ: scripts/kit/timing.py build prompts/burusuk-parmak.md public/burusuk-parmak/words.json
// Elle düzenleme; senaryodaki {sahne} işaretlerini değiştirip yeniden üret. Ses: burusuk-parmak/words.json
import type {Chunk} from '../Kit/types';

/** Sahne başlangıçları (sn): senaryodaki {isim} işaretinden sonraki kelimenin başladığı an. */
export const T = {
 "hook": 0.0,
 "sis": 2.64,
 "test": 4.96,
 "doktor": 8.48,
 "emir": 11.68,
 "damar": 14.96,
 "balon": 20.48,
 "neden": 22.56,
 "bilye": 27.44,
 "fark": 31.84,
 "yorum": 34.56
} as const;

/** Seslendirmenin bittiği an (sn). */
export const VO_END = 38.4;

export const CHUNKS: Chunk[] = [{"start": 0.0, "end": 2.36, "words": [{"w": "Parmakların", "hi": false}, {"w": "suda", "hi": true}, {"w": "neden", "hi": false}, {"w": "buruşur?", "hi": false}]}, {"start": 2.64, "end": 4.12, "words": [{"w": "Su", "hi": false}, {"w": "çekip", "hi": false}, {"w": "şişiyor", "hi": true}, {"w": "sanıyorsun,", "hi": false}]}, {"start": 4.16, "end": 4.88, "words": [{"w": "değil", "hi": false}, {"w": "mi?", "hi": false}]}, {"start": 4.96, "end": 6.32, "words": [{"w": "Ama", "hi": false}, {"w": "siniri", "hi": true}, {"w": "çalışmayan", "hi": false}]}, {"start": 6.4, "end": 7.12, "words": [{"w": "bir", "hi": false}, {"w": "parmak,", "hi": false}]}, {"start": 7.16, "end": 8.28, "words": [{"w": "suda", "hi": false}, {"w": "buruşmuyor.", "hi": false}]}, {"start": 8.48, "end": 10.16, "words": [{"w": "Doktorlar", "hi": false}, {"w": "bunu", "hi": false}, {"w": "sinir", "hi": true}, {"w": "testi", "hi": true}]}, {"start": 10.24, "end": 11.52, "words": [{"w": "olarak", "hi": false}, {"w": "bile", "hi": false}, {"w": "kullanıyor.", "hi": false}]}, {"start": 11.68, "end": 13.28, "words": [{"w": "Yani", "hi": false}, {"w": "emri", "hi": false}, {"w": "su", "hi": false}, {"w": "değil,", "hi": false}]}, {"start": 13.44, "end": 14.72, "words": [{"w": "sinirlerin", "hi": true}, {"w": "veriyor.", "hi": false}]}, {"start": 14.96, "end": 17.2, "words": [{"w": "Parmak", "hi": false}, {"w": "ucundaki", "hi": false}, {"w": "damarlar", "hi": false}, {"w": "daralıyor,", "hi": true}]}, {"start": 17.28, "end": 19.04, "words": [{"w": "içerisi", "hi": false}, {"w": "biraz", "hi": false}, {"w": "küçülüyor.", "hi": false}]}, {"start": 19.12, "end": 20.36, "words": [{"w": "Deri", "hi": false}, {"w": "de", "hi": false}, {"w": "bol", "hi": false}, {"w": "geliyor.", "hi": false}]}, {"start": 20.48, "end": 21.2, "words": [{"w": "Havası", "hi": false}, {"w": "inen", "hi": false}]}, {"start": 21.28, "end": 22.32, "words": [{"w": "bir", "hi": false}, {"w": "balon", "hi": true}, {"w": "gibi.", "hi": false}]}, {"start": 22.56, "end": 23.64, "words": [{"w": "Peki", "hi": false}, {"w": "neden?", "hi": false}]}, {"start": 23.92, "end": 25.56, "words": [{"w": "Belki", "hi": false}, {"w": "lastik", "hi": true}, {"w": "izi", "hi": false}, {"w": "gibi,", "hi": false}]}, {"start": 25.68, "end": 27.2, "words": [{"w": "suyu", "hi": false}, {"w": "kenara", "hi": false}, {"w": "atsın", "hi": false}, {"w": "diye.", "hi": false}]}, {"start": 27.44, "end": 29.44, "words": [{"w": "Bir", "hi": false}, {"w": "deneyde", "hi": false}, {"w": "buruşuk", "hi": false}, {"w": "parmaklar,", "hi": false}]}, {"start": 29.48, "end": 30.4, "words": [{"w": "ıslak", "hi": false}, {"w": "bilyeleri", "hi": true}]}, {"start": 30.44, "end": 31.76, "words": [{"w": "daha", "hi": false}, {"w": "hızlı", "hi": false}, {"w": "taşıdı.", "hi": false}]}, {"start": 31.84, "end": 32.96, "words": [{"w": "Başka", "hi": false}, {"w": "bir", "hi": false}, {"w": "deneyde", "hi": false}, {"w": "ise", "hi": false}]}, {"start": 33.12, "end": 34.48, "words": [{"w": "hiç", "hi": false}, {"w": "fark", "hi": true}, {"w": "çıkmadı.", "hi": false}]}, {"start": 34.56, "end": 36.64, "words": [{"w": "Seninki", "hi": false}, {"w": "kaç", "hi": true}, {"w": "dakikada", "hi": false}, {"w": "buruşuyor?", "hi": false}]}, {"start": 36.68, "end": 38.4, "words": [{"w": "Dene,", "hi": false}, {"w": "yorumlara", "hi": false}, {"w": "yaz.", "hi": false}]}];
