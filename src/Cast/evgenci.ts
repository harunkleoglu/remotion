// "Ev Gencinin Günlüğü" dizisinin kadrosu: 26 yaşındaki Kerem (4 kıyafet), Anne, Baba.
// Kerem'in yüzü/saçı/vücudu referans KEREM'den gelir; yalnızca yaş izleri ve kıyafet değişir.
import {CharacterSpec, Colors, KEREM} from './characters';

const keremBase = (o: Omit<Partial<CharacterSpec>, 'colors'> & {colors: Partial<Colors>}): CharacterSpec => ({
	...KEREM,
	age: '26',
	role: 'Dizinin ana karakteri · yeni mezun, iş arıyor',
	about: ['Yeni mezun, hâlâ ailesinin yanında.', 'Her gün iş arıyor; dışarıdan öyle görünmüyor.', 'Kameraya dönüp iç geçirir.'],
	use: ['Ev Gencinin Günlüğü (dizi)', 'Kameraya konuşma anları', 'Aile sahneleri'],
	stubble: 0.09,
	rib: false,
	seams: undefined,
	...o,
	colors: {...KEREM.colors, ...o.colors},
});

export const KEREM_EV = keremBase({
	id: 'kerem-ev',
	name: 'Kerem',
	outfit: 'Evde: gri tişört, koyu eşofman altı, ev terliği',
	shortSleeve: true,
	sneakers: false,
	colors: {top: '#8d939b', topSh: '#676d76', bottom: '#3a3f4a', bottomSh: '#262a33', shoe: '#5d5249', shoeSh: '#3f362f', sole: '#3f362f'},
});

export const KEREM_PIJAMA = keremBase({
	id: 'kerem-pijama',
	name: 'Kerem',
	outfit: 'Pijama: gri-mavi çizgili takım, çıplak ayak yerine ev terliği',
	stripes: '#c9d3e0',
	sneakers: false,
	colors: {top: '#7489a6', topSh: '#56698a', bottom: '#7489a6', bottomSh: '#56698a', shoe: '#5d5249', shoeSh: '#3f362f', sole: '#3f362f'},
});

export const KEREM_CUBBE = keremBase({
	id: 'kerem-cubbe',
	name: 'Kerem',
	outfit: 'Mezuniyet: siyah cübbe, bordo şal, kep ve altın püskül, altta gömlek ve kumaş pantolon',
	skirt: 610,
	inner: '#f2f0ea',
	stole: '#8e2b3a',
	cap: ['#1c1c22', '#d9a93e'],
	sneakers: false,
	colors: {
		top: '#1f1f26',
		topSh: '#0e0e12',
		innerSh: '#cfcac0',
		bottom: '#1f1f26',
		bottomSh: '#0e0e12',
		legs: '#2c2f38',
		legsSh: '#1a1c22',
		shoe: '#1a1614',
		shoeSh: '#0b0908',
		sole: '#0b0908',
	},
});

export const KEREM_DIS = keremBase({
	id: 'kerem-dis',
	name: 'Kerem',
	outfit: 'Dışarı: haki mont, açık gri tişört, kot, krem spor ayakkabı',
	inner: '#d9d5cc',
	sneakers: true,
	colors: {top: '#5a6346', topSh: '#3e4530', innerSh: '#b5b0a5', bottom: '#3a4a66', bottomSh: '#28344a'},
});

/** Hayal sahnesi: "başarılı Kerem" — lacivert ceket, beyaz tişört, bej pantolon */
export const KEREM_SIK = keremBase({
	id: 'kerem-sik',
	name: 'Kerem',
	outfit: 'Hayal: lacivert ceket, beyaz tişört, bej pantolon, beyaz spor ayakkabı',
	inner: '#f4f2ee',
	sneakers: true,
	colors: {top: '#2c3a58', topSh: '#1b2540', innerSh: '#d3d0ca', bottom: '#c9b79a', bottomSh: '#a08e72', shoe: '#f6f4ef', shoeSh: '#d4cfc4', sole: '#e8e3d8'},
});

/** Mezuniyet, kep atıldıktan sonra */
export const KEREM_CUBBE_KEPSIZ: CharacterSpec = {...KEREM_CUBBE, id: 'kerem-cubbe-kepsiz', cap: undefined};

export const ANNE: CharacterSpec = {
	id: 'anne',
	name: 'Anne',
	age: '52',
	role: 'Kerem\'in annesi · evin düzeni ondan sorulur',
	about: ['Sıcak ama pratik, lafı dolandırmaz.', '"Komşunun oğlu…" cümlesinin sahibi.', 'Oğlunu sever; ekmeği yine de unutmaz.'],
	use: ['Ev Gencinin Günlüğü (dizi)', 'Kapı aralığı / mutfak sahneleri', 'Ev ve aile konuları'],
	outfit: 'Gül kurusu hırka, krem bluz, koyu gri kumaş pantolon, ev terliği',
	body: {
		H: 708, sh: 124, arm: 172, waist: 264, hip: 326, hem: 350, crotch: 366, knee: 538, ankle: 680,
		shW: 86, waistW: 64, hipW: 80, neckW: 13, headW: 70, eyeW: 9.5,
		ankleX: 30, kneeW: 42, ankleW: 31, armW: 33, armOut: 15, handL: 64, shoeW: 45,
	},
	colors: {
		skin: '#e6b893', skinSh: '#c08b6c', blush: '#e08a7c', lip: '#b0605e', iris: '#4a3222', lash: '#2a1c16', brow: '#4a3224',
		hair: '#5e3a26', hairSh: '#3a2216', hairHi: '#8a5e44',
		top: '#b07479', topSh: '#8a5459', innerSh: '#d5c8b2', bottom: '#4b4a50', bottomSh: '#323137',
		shoe: '#8a6f5c', shoeSh: '#5f4b3d', sole: '#5f4b3d',
	},
	hair: [
		// tepe
		{c: [0, 42, -5], r: [41, 49, 47], keep: (p) => p[1] < 24},
		// arka ve yanlar: çene hizasında kesilmiş kısa küt
		{c: [0, 50, -8], r: [43, 52, 47], keep: (p) => p[2] < -4 && p[1] < 90},
		{c: [-35, 60, -9], r: [8, 30, 14]},
		{c: [35, 60, -9], r: [8, 30, 14]},
		// yana taranmış perçem
		{c: [8, 16, 18], r: [30, 10, 9], rot: [0, -8, 10]},
	],
	hairLines: 'M-26 10 C-12 0 8 -2 26 8 M-32 26 C-24 14 -12 10 -2 12 M10 14 C20 14 28 20 32 30',
	jaw: 0.26, browW: 3.2, lashes: true, inner: '#efe4d0', wrinkles: true,
};

export const BABA: CharacterSpec = {
	id: 'baba',
	name: 'Baba',
	age: '57',
	role: 'Kerem\'in babası · her konuda bir önerisi var',
	about: ['Tok sesli, kısa cümleli.', '"Git, yüz yüze konuş" ekolü.', 'Gözlüğünün üstünden bakar.'],
	use: ['Ev Gencinin Günlüğü (dizi)', 'Kahvaltı masası', 'Nesiller arası karşılaştırma'],
	outfit: 'Füme örgü yelek, açık mavi gömlek, kahverengi kumaş pantolon, ev terliği, okuma gözlüğü, bıyık',
	body: {
		H: 760, sh: 130, arm: 180, waist: 276, hip: 336, hem: 356, crotch: 380, knee: 560, ankle: 712,
		shW: 100, waistW: 76, hipW: 78, neckW: 16, headW: 76, eyeW: 9,
		ankleX: 35, kneeW: 47, ankleW: 35, armW: 37, armOut: 15, handL: 74, shoeW: 53,
	},
	colors: {
		skin: '#d6a07e', skinSh: '#aa7457', blush: '#cf7c68', lip: '#9e5a52', iris: '#3a2a20', lash: '#2a221e', brow: '#6e6964',
		hair: '#8f8b86', hairSh: '#605c58', hairHi: '#b8b4ae',
		top: '#5d6366', topSh: '#41464a', innerSh: '#93a8bc', bottom: '#5c4a3e', bottomSh: '#3f3229',
		shoe: '#4f3b2e', shoeSh: '#33251c', sole: '#33251c',
		sleeve: '#b7cbdf', sleeveSh: '#8ea4ba',
	},
	hair: [
		// alnı açılmış tepe: önden kesik
		{c: [0, 42, -5], r: [40.5, 48, 46], keep: (p) => p[1] < 19 && p[2] < 2},
		{c: [0, 44, -6], r: [40, 46, 45], keep: (p) => p[2] < -10 && p[1] < 46},
		{c: [0, 44, -8], r: [38.5, 40, 44], keep: (p) => p[2] < -21 && p[1] < 78},
		{c: [-34, 30, -6], r: [5, 16, 15]},
		{c: [34, 30, -6], r: [5, 16, 15]},
	],
	jaw: 0.5, browW: 4.6, wrinkles: true, mustache: '#6e6964', glasses: '#4a3a30', glassesLow: true, inner: '#b7cbdf',
};

export const EV_CAST = [KEREM_EV, KEREM_PIJAMA, KEREM_CUBBE, KEREM_DIS, ANNE, BABA];
