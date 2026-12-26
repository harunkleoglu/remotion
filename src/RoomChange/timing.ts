// OTOMATİK ÜRETİLDİ: scripts/kit/timing.py build prompts/oda-degisti.md public/oda-degisti/words.json
// Elle düzenleme; senaryodaki {sahne} işaretlerini değiştirip yeniden üret. Ses: oda-degisti/words.json
import type {Chunk} from '../Kit/types';

/** Sahne başlangıçları (sn): senaryodaki {isim} işaretinden sonraki kelimenin başladığı an. */
export const T = {
 "bilye": 0.0,
 "kural": 1.92,
 "karis": 5.6,
 "hizli": 10.8,
 "sor": 14.64,
 "oda": 17.84,
 "geri": 20.16,
 "bes": 21.44,
 "ad": 29.28,
 "yorum": 37.2,
 "begen": 40.32,
 "takip": 41.733
} as const;

/** Seslendirmenin bittiği an (sn). */
export const VO_END = 44.0;

export const CHUNKS: Chunk[] = [{"start": 0.0, "end": 1.84, "words": [{"w": "Bilyeden", "hi": false}, {"w": "gözünü", "hi": false}, {"w": "ayırma.", "hi": true}]}, {"start": 1.92, "end": 2.72, "words": [{"w": "Üç", "hi": false}, {"w": "bardak,", "hi": false}]}, {"start": 2.96, "end": 3.84, "words": [{"w": "bir", "hi": false}, {"w": "bilye.", "hi": false}]}, {"start": 4.08, "end": 5.4, "words": [{"w": "Sonunda", "hi": false}, {"w": "bir", "hi": false}, {"w": "soru", "hi": true}, {"w": "var.", "hi": false}]}, {"start": 5.6, "end": 6.8, "words": [{"w": "Bilye", "hi": false}, {"w": "sağda…", "hi": false}]}, {"start": 7.04, "end": 8.24, "words": [{"w": "ortaya", "hi": false}, {"w": "geçti…", "hi": false}]}, {"start": 8.48, "end": 9.2, "words": [{"w": "yine", "hi": false}, {"w": "sağda.", "hi": true}]}, {"start": 9.52, "end": 10.72, "words": [{"w": "Güzel", "hi": false}, {"w": "gidiyorsun.", "hi": false}]}, {"start": 10.8, "end": 12.08, "words": [{"w": "Şimdi", "hi": false}, {"w": "hızlanıyor…", "hi": false}]}, {"start": 12.16, "end": 13.36, "words": [{"w": "sakın", "hi": false}, {"w": "kaçırma…", "hi": false}]}, {"start": 13.44, "end": 14.24, "words": [{"w": "ve", "hi": false}, {"w": "durdu.", "hi": true}]}, {"start": 14.64, "end": 15.6, "words": [{"w": "Hangisinde?", "hi": false}]}, {"start": 15.84, "end": 16.52, "words": [{"w": "…", "hi": false}]}, {"start": 15.84, "end": 16.52, "words": [{"w": "Solda.", "hi": true}]}, {"start": 16.72, "end": 17.64, "words": [{"w": "Bildin,", "hi": false}, {"w": "değil", "hi": false}, {"w": "mi?", "hi": false}]}, {"start": 17.84, "end": 18.56, "words": [{"w": "Peki…", "hi": false}]}, {"start": 18.72, "end": 19.92, "words": [{"w": "odada", "hi": false}, {"w": "ne", "hi": false}, {"w": "değişti?", "hi": true}]}, {"start": 20.16, "end": 21.12, "words": [{"w": "Hadi", "hi": false}, {"w": "geri", "hi": false}, {"w": "saralım.", "hi": false}]}, {"start": 21.44, "end": 22.2, "words": [{"w": "Perde…", "hi": false}]}, {"start": 22.4, "end": 22.96, "words": [{"w": "tablo…", "hi": false}]}, {"start": 23.36, "end": 24.12, "words": [{"w": "saksı…", "hi": false}]}, {"start": 24.32, "end": 25.0, "words": [{"w": "lamba…", "hi": false}]}, {"start": 25.2, "end": 26.76, "words": [{"w": "hatta", "hi": false}, {"w": "Mert'in", "hi": false}, {"w": "ceketi.", "hi": true}]}, {"start": 26.96, "end": 27.92, "words": [{"w": "Beşi", "hi": false}, {"w": "de", "hi": false}, {"w": "gözünün", "hi": false}]}, {"start": 28.0, "end": 29.04, "words": [{"w": "önünde", "hi": false}, {"w": "değişti.", "hi": false}]}, {"start": 29.28, "end": 30.2, "words": [{"w": "Nasıl", "hi": false}, {"w": "yani?", "hi": false}]}, {"start": 30.4, "end": 32.4, "words": [{"w": "Buna", "hi": false}, {"w": "değişim", "hi": true}, {"w": "körlüğü", "hi": true}, {"w": "deniyor.", "hi": false}]}, {"start": 32.48, "end": 34.28, "words": [{"w": "Değişim", "hi": false}, {"w": "yeterince", "hi": false}, {"w": "yavaşsa,", "hi": false}]}, {"start": 34.4, "end": 35.28, "words": [{"w": "büyük", "hi": false}, {"w": "bile", "hi": false}, {"w": "olsa", "hi": false}]}, {"start": 35.32, "end": 37.04, "words": [{"w": "dikkatini", "hi": false}, {"w": "çekmeyebiliyor.", "hi": true}]}, {"start": 37.2, "end": 38.8, "words": [{"w": "Sen", "hi": false}, {"w": "beşte", "hi": false}, {"w": "kaç", "hi": true}, {"w": "yakaladın?", "hi": false}]}, {"start": 38.88, "end": 40.24, "words": [{"w": "Dürüstçe", "hi": false}, {"w": "yoruma", "hi": false}, {"w": "yaz.", "hi": false}]}, {"start": 40.32, "end": 41.707, "words": [{"w": "Kaçırdıysan", "hi": false}, {"w": "beğen,", "hi": true}]}, {"start": 41.733, "end": 43.04, "words": [{"w": "sıradakini", "hi": false}, {"w": "kaçırmamak", "hi": false}, {"w": "için", "hi": false}]}, {"start": 43.12, "end": 44.0, "words": [{"w": "takip", "hi": true}, {"w": "et.", "hi": true}]}];
