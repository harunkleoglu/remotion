// OTOMATİK ÜRETİLDİ: scripts/kit/timing.py build prompts/yanlis-isim.md public/yanlis-isim/words.json
// Elle düzenleme; senaryodaki {sahne} işaretlerini değiştirip yeniden üret. Ses: yanlis-isim/words.json
import type {Chunk} from '../Kit/types';

/** Sahne başlangıçları (sn): senaryodaki {isim} işaretinden sonraki kelimenin başladığı an. */
export const T = {
 "hook": 0.08,
 "soru": 3.991,
 "kirgin": 6.912,
 "gelir": 9.542,
 "topuz": 11.482,
 "yumak": 13.642,
 "dolan": 16.122,
 "arastirma": 20.202,
 "kopek": 25.562,
 "kedi": 27.882,
 "duman": 29.352,
 "neden": 31.752,
 "duyuyor": 36.152,
 "yorum": 38.712,
 "son": 42.434
} as const;

/** Seslendirmenin bittiği an (sn). */
export const VO_END = 43.52;

export const CHUNKS: Chunk[] = [{"start": 0.08, "end": 0.72, "words": [{"w": "Ece!", "hi": false}]}, {"start": 0.88, "end": 1.52, "words": [{"w": "Arda!", "hi": false}]}, {"start": 1.68, "end": 2.427, "words": [{"w": "Boncuk!", "hi": true}]}, {"start": 2.72, "end": 3.72, "words": [{"w": "Hah,", "hi": false}, {"w": "Can!", "hi": false}]}, {"start": 3.991, "end": 5.001, "words": [{"w": "Annen", "hi": false}, {"w": "seni", "hi": false}, {"w": "neden", "hi": false}]}, {"start": 5.031, "end": 6.391, "words": [{"w": "köpeğin", "hi": true}, {"w": "adıyla", "hi": false}, {"w": "çağırıyor?", "hi": false}]}, {"start": 6.912, "end": 7.552, "words": [{"w": "Anne,", "hi": false}]}, {"start": 7.632, "end": 9.232, "words": [{"w": "beni", "hi": false}, {"w": "köpekle", "hi": false}, {"w": "mi", "hi": false}, {"w": "karıştırdın?", "hi": true}]}, {"start": 9.542, "end": 11.102, "words": [{"w": "O,", "hi": false}, {"w": "çağırınca", "hi": false}, {"w": "geliyor.", "hi": true}]}, {"start": 11.482, "end": 13.442, "words": [{"w": "Gel,", "hi": false}, {"w": "kafasının", "hi": false}, {"w": "içine", "hi": true}, {"w": "girelim.", "hi": false}]}, {"start": 13.642, "end": 14.442, "words": [{"w": "Aileyi", "hi": false}, {"w": "tek", "hi": false}]}, {"start": 14.522, "end": 16.042, "words": [{"w": "bir", "hi": false}, {"w": "yumak", "hi": true}, {"w": "gibi", "hi": false}, {"w": "düşün.", "hi": false}]}, {"start": 16.122, "end": 17.482, "words": [{"w": "Senin", "hi": false}, {"w": "adını", "hi": false}, {"w": "çekiyor…", "hi": false}]}, {"start": 17.602, "end": 18.762, "words": [{"w": "kardeşin", "hi": true}, {"w": "geliyor,", "hi": false}]}, {"start": 18.842, "end": 19.962, "words": [{"w": "yeğenin", "hi": true}, {"w": "geliyor.", "hi": false}]}, {"start": 20.202, "end": 20.922, "words": [{"w": "Bin", "hi": false}, {"w": "yedi", "hi": false}, {"w": "yüzden", "hi": false}]}, {"start": 21.002, "end": 22.602, "words": [{"w": "fazla", "hi": false}, {"w": "kişiye", "hi": false}, {"w": "sormuşlar.", "hi": false}]}, {"start": 22.762, "end": 23.642, "words": [{"w": "İsimler", "hi": false}, {"w": "en", "hi": false}]}, {"start": 23.722, "end": 25.402, "words": [{"w": "çok", "hi": false}, {"w": "aile", "hi": true}, {"w": "içinde", "hi": true}, {"w": "karışıyor.", "hi": false}]}, {"start": 25.562, "end": 26.242, "words": [{"w": "Köpeğin", "hi": false}, {"w": "adı", "hi": false}]}, {"start": 26.282, "end": 27.082, "words": [{"w": "da", "hi": false}, {"w": "o", "hi": false}, {"w": "yumakta.", "hi": true}]}, {"start": 27.882, "end": 28.682, "words": [{"w": "Peki", "hi": false}, {"w": "ya", "hi": false}, {"w": "kedi?", "hi": true}]}, {"start": 29.352, "end": 31.552, "words": [{"w": "Onunki", "hi": false}, {"w": "neredeyse", "hi": false}, {"w": "hiç", "hi": true}, {"w": "karışmıyor.", "hi": false}]}, {"start": 31.752, "end": 33.832, "words": [{"w": "Araştırmacının", "hi": false}, {"w": "tahmini", "hi": false}, {"w": "şu:", "hi": false}]}, {"start": 33.872, "end": 35.832, "words": [{"w": "Köpek,", "hi": false}, {"w": "adını", "hi": false}, {"w": "duyunca", "hi": false}, {"w": "geliyor.", "hi": true}]}, {"start": 36.152, "end": 36.792, "words": [{"w": "Kedi…", "hi": false}]}, {"start": 37.032, "end": 38.432, "words": [{"w": "sadece", "hi": false}, {"w": "duyuyor.", "hi": true}]}, {"start": 38.712, "end": 39.752, "words": [{"w": "Seni", "hi": false}, {"w": "önce", "hi": false}, {"w": "kimin", "hi": true}]}, {"start": 39.792, "end": 40.952, "words": [{"w": "adıyla", "hi": false}, {"w": "çağırıyorlar?", "hi": false}]}, {"start": 41.112, "end": 42.072, "words": [{"w": "Yorumlara", "hi": false}, {"w": "yaz.", "hi": false}]}, {"start": 42.434, "end": 43.52, "words": [{"w": "Bırak", "hi": false}, {"w": "o", "hi": false}, {"w": "köfteyi!", "hi": true}]}];
