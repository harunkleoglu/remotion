// Bölüm 3 kadrosu: iş·ağ'da paylaşım yapan dört kurgusal kişi.
import {ARDA, CharacterSpec, KEREM} from '../Cast/characters';
import {BABA} from '../Cast/evgenci';

export const GIRISIMCI: CharacterSpec = {
	...KEREM, id: 'girisimci', name: 'Girişimci', age: '36', rib: false, seams: undefined, sneakers: false, stubble: 0.06, jaw: 0.5,
	inner: '#f5f3ee',
	colors: {...KEREM.colors, skin: '#e3b08c', skinSh: '#bb8463', hair: '#6a4428', hairSh: '#432918', hairHi: '#a06f45', brow: '#54341f', iris: '#4a6a7a',
		top: '#27407a', topSh: '#182a56', innerSh: '#d2cec4', bottom: '#27407a', bottomSh: '#182a56', shoe: '#6b3f26', shoeSh: '#452616', sole: '#2a1810'},
};
export const YONETICI: CharacterSpec = {
	...BABA, id: 'yonetici', name: 'Yönetici', age: '48', mustache: undefined, glasses: undefined, glassesLow: undefined, wrinkles: false, stubble: 0.12, inner: '#dfe7ee',
	hair: KEREM.hair, hairLines: KEREM.hairLines,
	colors: {...BABA.colors, skin: '#deac88', skinSh: '#b27f60', hair: '#77767a', hairSh: '#4c4b50', hairHi: '#b5b4b8', brow: '#4e4b4b', iris: '#4b6b86',
		top: '#4a4e57', topSh: '#31343c', sleeve: '#4a4e57', sleeveSh: '#31343c', innerSh: '#b4bfca'},
};
/** buz banyosunda: çıplak gövde (üst = ten rengi), kazınmış baş, gür sakal */
export const GURU: CharacterSpec = {
	...KEREM, id: 'guru', name: 'Guru', age: '40', rib: false, seams: undefined, shortSleeve: true, stubble: 0.55, jaw: 0.55, browW: 5, hairLines: undefined,
	hair: [{c: [0, 44, -8], r: [38.6, 41, 44.4], keep: (p) => p[2] < -14 && p[1] < 66 && p[1] > 22}],
	body: {...KEREM.body, shW: 108, waistW: 78, neckW: 18, armW: 40},
	colors: {...KEREM.colors, skin: '#d9b6ae', skinSh: '#a98790', blush: '#c96a7c', lip: '#7d6e92', top: '#d9b6ae', topSh: '#a98790'},
};
export const EMRE: CharacterSpec = {
	...KEREM, id: 'emre', name: 'Emre', age: '26', rib: false, seams: undefined, stubble: 0, jaw: 0.34, inner: '#f3f1ec', glasses: '#2c2f36',
	role: 'Kerem\'in üniversiteden arkadaşı',
	about: ['Şakacı, rahat görünür.', 'Üç aydır işsiz, evdekilere söylemedi.', 'Her sabah parkta oturur.'],
	use: ['Ev Gencinin Günlüğü (dizi)', 'Çay sohbeti', 'iş·ağ gönderisi'],
	outfit: 'Deve tüyü rengi ceket, kırık beyaz tişört, koyu lacivert pantolon, krem spor ayakkabı, yuvarlak gözlük',
	hair: ARDA.hair, curls: ARDA.curls, hairLines: undefined,
	colors: {...KEREM.colors, skin: '#e0ab86', skinSh: '#b67f5f', hair: '#3a2519', hairSh: '#20130c', hairHi: '#6b4a34', brow: '#2f1e14',
		top: '#b59a72', topSh: '#8d7450', innerSh: '#d2cdc2', bottom: '#2f3645', bottomSh: '#1d2230'},
};
