// "Rekonstrüktif Bellek" kadrosu: liseden beri arkadaş Mert ve Can (32) + lise hâlleri (16).
// Mert: uzun, geniş omuzlu, kabarık dalgalı saç, kendinden emin; anlatırken eller havada.
// Can: daha ince, gözlüklü, kısa sakallı, kuru mizah; az konuşur, tek kaşı yeter.
import {Body, CharacterSpec} from './characters';

const body = (o: Partial<Body>): Body => ({
	H: 740, sh: 128, arm: 176, waist: 270, hip: 332, hem: 352, crotch: 376, knee: 556, ankle: 708,
	shW: 94, waistW: 62, hipW: 74, neckW: 14, headW: 72, eyeW: 9.5,
	ankleX: 33, kneeW: 44, ankleW: 33, armW: 34, armOut: 14, handL: 70, shoeW: 50,
	...o,
});

/** Lise: aynı yüz, daha dar omuz, biraz daha büyük baş oranı, kısa boy */
const teen = (b: Body, k = 0.93): Body => ({
	...b,
	H: Math.round(b.H * k), sh: Math.round(b.sh * 0.98), arm: Math.round(b.arm * k), waist: Math.round(b.waist * k), hip: Math.round(b.hip * k),
	hem: Math.round(b.hem * k), crotch: Math.round(b.crotch * k), knee: Math.round(b.knee * k), ankle: Math.round(b.ankle * k),
	shW: Math.round(b.shW * 0.86), waistW: Math.round(b.waistW * 0.9), hipW: Math.round(b.hipW * 0.9), neckW: Math.round(b.neckW * 0.86),
	armW: Math.round(b.armW * 0.86), handL: Math.round(b.handL * 0.94),
});

const MERT_BODY = body({H: 770, sh: 128, shW: 104, waistW: 70, hipW: 76, neckW: 16, headW: 74, armW: 38, handL: 74, shoeW: 54, ankleX: 35, kneeW: 48, ankleW: 35, arm: 182, knee: 576, ankle: 736, crotch: 392, hem: 366, hip: 344, waist: 280});
const CAN_BODY = body({H: 748, shW: 90, waistW: 60, hipW: 70, neckW: 14, headW: 71, armW: 32, handL: 70, shoeW: 50, ankleX: 32, kneeW: 43, ankleW: 32});

const MERT_HAIR: CharacterSpec['hair'] = [
	// tepe + arka
	{c: [0, 42, -5], r: [41, 48, 46], keep: (p) => p[1] < 18},
	{c: [0, 44, -6], r: [40.5, 46, 45], keep: (p) => p[2] < -10 && p[1] < 46},
	{c: [0, 44, -8], r: [39, 40, 44], keep: (p) => p[2] < -21 && p[1] < 76},
	{c: [-34, 28, -6], r: [4.5, 13, 13]},
	{c: [34, 28, -6], r: [4.5, 13, 13]},
	// kabarık, geriye ve yana taranmış dalgalı ön (Mert'in imzası)
	{c: [2, 9, 8], r: [35, 11, 34], rot: [-12, 0, 0]},
	{c: [-8, 12, 26], r: [22, 8, 12], rot: [0, 0, 8]},
];
const CAN_HAIR: CharacterSpec['hair'] = [
	// kısa, düzgün, yandan ayrık
	{c: [0, 42, -5], r: [40, 47.5, 45.5], keep: (p) => p[1] < 20},
	{c: [0, 44, -6], r: [39.5, 45.5, 44.5], keep: (p) => p[2] < -10 && p[1] < 46},
	{c: [0, 44, -8], r: [38.2, 40, 43.5], keep: (p) => p[2] < -21 && p[1] < 78},
	{c: [-33, 30, -6], r: [4, 13, 12]},
	{c: [33, 30, -6], r: [4, 13, 12]},
	{c: [-6, 12, 25], r: [28, 7, 11], rot: [0, 0, 5]},
];

const MERT_SKIN = {skin: '#d9a27c', skinSh: '#ad7353', blush: '#d6806a', lip: '#a95c55', iris: '#3a2618', lash: '#1f1410', brow: '#2a1c14'};
const CAN_SKIN = {skin: '#e2b08c', skinSh: '#b97f60', blush: '#da8a76', lip: '#ad6560', iris: '#4a3a2a', lash: '#221812', brow: '#2c211a'};

export const MERT: CharacterSpec = {
	id: 'mert',
	name: 'Mert',
	age: '32',
	role: 'Hikâyeyi anlatan · her anıda kahraman',
	about: ['Coşkulu, elleriyle anlatır.', 'Anılarını büyüterek hatırlar.', '"Oğlum, hatırlıyor musun?"un sahibi.'],
	use: ['Rekonstrüktif Bellek', 'Arkadaş sohbetleri', 'Abartılı hatırlama anları'],
	outfit: 'Petrol yeşili gömlek-ceket, beyaz tişört, bej keten pantolon, beyaz spor ayakkabı',
	body: MERT_BODY,
	colors: {
		...MERT_SKIN,
		hair: '#2b1c13', hairSh: '#170e09', hairHi: '#5a3d2b',
		top: '#2f6f6a', topSh: '#1f4f4b', innerSh: '#d8d4cc', bottom: '#cbb894', bottomSh: '#a6936f',
		shoe: '#f4f1ea', shoeSh: '#d0cabd', sole: '#e3ddd0',
	},
	hair: MERT_HAIR,
	hairLines: 'M-26 8 C-12 -2 8 -4 26 4 M-22 16 C-10 8 4 6 16 10',
	jaw: 0.5, browW: 4.6, stubble: 0.12, inner: '#f2efe8', sneakers: true, seams: '#7fa8a2',
};

export const CAN: CharacterSpec = {
	id: 'can',
	name: 'Can',
	age: '32',
	role: 'Kayıtları tutan · tek cümleyle yıkar',
	about: ['Sakin, kuru mizahlı.', 'Az konuşur; tek kaşı yeter.', 'Her şeyin bir videosu onda vardır.'],
	use: ['Rekonstrüktif Bellek', 'Arkadaş sohbetleri', 'Gerçeği hatırlatan taraf'],
	outfit: 'Şarap rengi örgü kazak, koyu gri kot, kahverengi bot, ince çerçeveli gözlük, kısa sakal',
	body: CAN_BODY,
	colors: {
		...CAN_SKIN,
		hair: '#3a2a20', hairSh: '#21170f', hairHi: '#6a5040',
		top: '#7a3b48', topSh: '#592731', bottom: '#4a4d55', bottomSh: '#32353c',
		shoe: '#6a4a34', shoeSh: '#4a3222', sole: '#3a2a1e',
	},
	hair: CAN_HAIR,
	hairLines: 'M-28 14 C-18 4 -6 2 4 6 M-6 10 C6 4 20 6 30 14',
	jaw: 0.38, browW: 3.8, stubble: 0.55, glasses: '#2a2420', rib: true, sneakers: false,
};

/** Lise (16): okul forması — beyaz gömlek, lacivert süveter, gri pantolon, siyah ayakkabı */
const UNIFORM = {top: '#2c3554', topSh: '#1c2338', innerSh: '#d6d4cf', bottom: '#5b5e66', bottomSh: '#3e4047', shoe: '#1f1c1b', shoeSh: '#0f0d0c', sole: '#0f0d0c'};

export const MERT_LISE: CharacterSpec = {
	...MERT,
	id: 'mert-lise',
	age: '16',
	role: 'Lise hâli · anılardaki Mert',
	outfit: 'Okul forması: beyaz gömlek, lacivert süveter, gri pantolon, siyah ayakkabı',
	body: teen(MERT_BODY, 0.92),
	colors: {...MERT.colors, ...UNIFORM},
	stubble: false, jaw: 0.32, inner: '#f4f2ee', sneakers: false, seams: undefined, rib: true,
};

export const CAN_LISE: CharacterSpec = {
	...CAN,
	id: 'can-lise',
	age: '16',
	role: 'Lise hâli · anılardaki Can',
	outfit: 'Okul forması: beyaz gömlek, lacivert süveter, gri pantolon, siyah ayakkabı, gözlük',
	body: teen(CAN_BODY, 0.91),
	colors: {...CAN.colors, ...UNIFORM},
	stubble: false, jaw: 0.24, inner: '#f4f2ee', sneakers: false, rib: true,
};

export const MEMORY_CAST = [MERT, CAN, MERT_LISE, CAN_LISE];
