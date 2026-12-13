// OTOMATİK ÜRETİLDİ: scripts/kit/timing.py build prompts/hayalet-titresim.md public/hayalet-titresim/words.json
// Elle düzenleme; senaryodaki {sahne} işaretlerini değiştirip yeniden üret. Ses: hayalet-titresim/words.json
import type {Chunk} from '../Kit/types';

/** Sahne başlangıçları (sn): senaryodaki {isim} işaretinden sonraki kelimenin başladığı an. */
export const T = {
 "hook": 0.16,
 "beyin": 1.84,
 "gece": 3.6,
 "masa": 6.44,
 "bzz": 8.96,
 "bos": 11.28,
 "yalniz": 12.48,
 "arastirma": 13.627,
 "ogrendin": 17.92,
 "sen": 21.92,
 "aciklama": 24.88,
 "kacirma": 29.28,
 "bekle": 32.72,
 "donus": 37.04,
 "gulumse": 40.2,
 "yorum": 43.84,
 "begen": 47.72,
 "takip": 49.787
} as const;

/** Seslendirmenin bittiği an (sn). */
export const VO_END = 51.76;

export const CHUNKS: Chunk[] = [{"start": 0.16, "end": 1.6, "words": [{"w": "Telefonun", "hi": false}, {"w": "titremedi.", "hi": false}]}, {"start": 1.84, "end": 3.28, "words": [{"w": "Titreyen", "hi": false}, {"w": "beynindi.", "hi": true}]}, {"start": 3.6, "end": 4.52, "words": [{"w": "Gece", "hi": false}, {"w": "yarısı.", "hi": false}]}, {"start": 4.72, "end": 6.4, "words": [{"w": "Ondan", "hi": false}, {"w": "bir", "hi": false}, {"w": "cevap", "hi": true}, {"w": "bekliyorsun.", "hi": false}]}, {"start": 6.44, "end": 7.68, "words": [{"w": "Bakmamak", "hi": false}, {"w": "için", "hi": false}, {"w": "telefonu", "hi": false}]}, {"start": 7.8, "end": 8.88, "words": [{"w": "masaya", "hi": false}, {"w": "bıraktın.", "hi": false}]}, {"start": 8.96, "end": 9.88, "words": [{"w": "Ve", "hi": false}, {"w": "cebinde…", "hi": false}]}, {"start": 10.08, "end": 10.88, "words": [{"w": "bir", "hi": false}, {"w": "titreşim.", "hi": true}]}, {"start": 11.28, "end": 12.0, "words": [{"w": "Cebin", "hi": false}, {"w": "boş.", "hi": true}]}, {"start": 12.48, "end": 13.6, "words": [{"w": "Yalnız", "hi": false}, {"w": "değilsin.", "hi": false}]}, {"start": 13.627, "end": 14.64, "words": [{"w": "Bir", "hi": false}, {"w": "hastanede", "hi": false}, {"w": "sağlık", "hi": false}]}, {"start": 14.72, "end": 16.32, "words": [{"w": "çalışanlarının", "hi": false}, {"w": "üçte", "hi": true}, {"w": "ikisi", "hi": true}]}, {"start": 16.36, "end": 17.76, "words": [{"w": "bunu", "hi": false}, {"w": "yaşadığını", "hi": false}, {"w": "söylemiş.", "hi": false}]}, {"start": 17.92, "end": 19.44, "words": [{"w": "Çoğunda", "hi": false}, {"w": "da", "hi": false}, {"w": "telefonu", "hi": false}, {"w": "taşımaya", "hi": false}]}, {"start": 19.48, "end": 21.6, "words": [{"w": "başladıktan", "hi": false}, {"w": "aylar", "hi": true}, {"w": "sonra", "hi": false}, {"w": "başlamış.", "hi": false}]}, {"start": 21.92, "end": 23.32, "words": [{"w": "Yani", "hi": false}, {"w": "bu", "hi": false}, {"w": "hayaleti…", "hi": false}]}, {"start": 23.52, "end": 24.6, "words": [{"w": "sen", "hi": true}, {"w": "yetiştirdin.", "hi": false}]}, {"start": 24.88, "end": 26.44, "words": [{"w": "Bir", "hi": false}, {"w": "açıklamaya", "hi": false}, {"w": "göre", "hi": false}, {"w": "beynin,", "hi": false}]}, {"start": 26.56, "end": 27.96, "words": [{"w": "cebindeki", "hi": false}, {"w": "her", "hi": false}, {"w": "kıpırtıyı", "hi": false}]}, {"start": 28.0, "end": 29.12, "words": [{"w": "dinlemeyi", "hi": false}, {"w": "öğreniyor.", "hi": false}]}, {"start": 29.28, "end": 30.84, "words": [{"w": "Bir", "hi": false}, {"w": "mesajı", "hi": false}, {"w": "kaçırmaktansa,", "hi": false}]}, {"start": 30.96, "end": 32.56, "words": [{"w": "yanlış", "hi": true}, {"w": "alarm", "hi": false}, {"w": "vermeyi", "hi": false}, {"w": "seçiyor.", "hi": false}]}, {"start": 32.72, "end": 33.84, "words": [{"w": "Sanki", "hi": false}, {"w": "beklediğin", "hi": false}, {"w": "şey", "hi": false}]}, {"start": 33.92, "end": 35.08, "words": [{"w": "ne", "hi": false}, {"w": "kadar", "hi": false}, {"w": "önemliyse,", "hi": true}]}, {"start": 35.2, "end": 36.76, "words": [{"w": "o", "hi": false}, {"w": "kadar", "hi": false}, {"w": "dikkatli", "hi": false}, {"w": "dinliyor.", "hi": false}]}, {"start": 37.04, "end": 38.0, "words": [{"w": "O", "hi": false}, {"w": "gece", "hi": false}, {"w": "telefon", "hi": false}]}, {"start": 38.16, "end": 40.16, "words": [{"w": "sonunda", "hi": false}, {"w": "gerçekten", "hi": true}, {"w": "titriyor.", "hi": false}]}, {"start": 40.2, "end": 41.36, "words": [{"w": "Beynin", "hi": false}, {"w": "bozuk", "hi": false}, {"w": "değil.", "hi": false}]}, {"start": 41.44, "end": 43.76, "words": [{"w": "Sadece", "hi": false}, {"w": "seninle", "hi": false}, {"w": "birlikte", "hi": false}, {"w": "bekliyor.", "hi": true}]}, {"start": 43.84, "end": 44.88, "words": [{"w": "Sen", "hi": false}, {"w": "en", "hi": false}, {"w": "son", "hi": false}, {"w": "kimden", "hi": false}]}, {"start": 44.96, "end": 46.64, "words": [{"w": "bir", "hi": false}, {"w": "mesaj", "hi": false}, {"w": "beklerken", "hi": false}, {"w": "hissettin?", "hi": false}]}, {"start": 46.68, "end": 47.68, "words": [{"w": "Yorumlara", "hi": true}, {"w": "yaz.", "hi": false}]}, {"start": 47.72, "end": 48.56, "words": [{"w": "Sende", "hi": false}, {"w": "de", "hi": false}, {"w": "oluyorsa", "hi": false}]}, {"start": 48.72, "end": 49.68, "words": [{"w": "bir", "hi": false}, {"w": "beğeni", "hi": true}, {"w": "bırak.", "hi": false}]}, {"start": 49.787, "end": 50.56, "words": [{"w": "Böyle", "hi": false}, {"w": "küçük", "hi": false}, {"w": "sırlar", "hi": false}]}, {"start": 50.64, "end": 51.76, "words": [{"w": "için", "hi": false}, {"w": "takip", "hi": true}, {"w": "et.", "hi": false}]}];
