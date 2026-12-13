// Kanalın referans karakterleri. Ölçüler baş yüksekliği = 100 birimdir (bkz. Figure.tsx).
// Bir videoda karakter kullanırken buradaki tanımı değiştirme; yeni kıyafet/poz gerekiyorsa yeni bir varyant ekle.

export type Body = {
	H: number; sh: number; arm: number; waist: number; hip: number; hem: number; crotch: number; knee: number; ankle: number;
	shW: number; waistW: number; hipW: number; neckW: number; headW: number; eyeW: number;
	ankleX: number; kneeW: number; ankleW: number; armW: number; armOut: number; handL: number; shoeW: number;
};
export type Colors = {
	skin: string; skinSh: string; blush: string; lip: string; iris: string; lash: string; brow: string;
	hair: string; hairSh: string; hairHi: string;
	top: string; topSh: string; innerSh?: string; bottom: string; bottomSh: string; legs?: string; legsSh?: string;
	shoe: string; shoeSh: string; sole: string;
};
export type CharacterSpec = {
	id: string; name: string; age: string; role: string;
	about: string[]; use: string[]; outfit: string;
	body: Body; colors: Colors;
	hairFront: string[]; hairBack?: string; hairLines?: string;
	jaw?: number; browW: number; lashes?: boolean; stubble?: boolean; wrinkles?: boolean; freckles?: boolean;
	glasses?: string; earrings?: string; skirt?: number; inner?: string; hood?: boolean; rib?: boolean; sneakers?: boolean; seams?: string;
};
export type Expression = {
	name: string;
	eyeOpen: number;
	look: [number, number];
	/** kaş: [sol dy, sağ dy, kemer, iç uç dy] */
	brows: [number, number, number, number];
	mouth: 'neutral' | 'smile' | 'o' | 'side';
};

export const EXPRESSIONS: Expression[] = [
	{name: 'Nötr', eyeOpen: 1, look: [0, 0], brows: [0, 0, 0, 0], mouth: 'neutral'},
	{name: 'Gülümseme', eyeOpen: 0.78, look: [0, 0.3], brows: [-1, -1, 0.5, 0], mouth: 'smile'},
	{name: 'Şaşkın', eyeOpen: 1.32, look: [0, 0], brows: [-7, -7, 2.5, -1], mouth: 'o'},
	{name: 'Düşünceli', eyeOpen: 0.95, look: [2.4, -1.8], brows: [-5, 1.5, 1, 1.5], mouth: 'side'},
];

const adult = (o: Partial<Body>): Body => ({
	H: 740, sh: 128, arm: 176, waist: 270, hip: 332, hem: 352, crotch: 376, knee: 556, ankle: 708,
	shW: 94, waistW: 62, hipW: 74, neckW: 14, headW: 72, eyeW: 9.5,
	ankleX: 33, kneeW: 44, ankleW: 33, armW: 34, armOut: 14, handL: 70, shoeW: 50,
	...o,
});

export const ECE: CharacterSpec = {
	id: 'ece', name: 'Ece', age: '27', role: 'Ana karakter · meraklı gözlemci',
	about: ['Meraklı ve sorgulayıcı.', 'Gündelik tuhaflıkları ilk fark eden.', '"Bir dakika… neden böyle?"'],
	use: ['Zihin ve algı konuları', 'Şaşkınlık / keşif anları', 'Kanalın "sen"i (izleyicinin yerine)'],
	outfit: 'Hardal örgü kazak, açık mavi kot, beyaz spor ayakkabı, küçük altın küpe',
	body: adult({H: 728, shW: 82, waistW: 54, hipW: 76, neckW: 12, headW: 68, armW: 30, handL: 64, shoeW: 46, ankleX: 30, kneeW: 40, ankleW: 30, hem: 344}),
	colors: {
		skin: '#ebbd9b', skinSh: '#c98d6c', blush: '#e88a7c', lip: '#c4646a', iris: '#5a3a22', lash: '#2a1a14', brow: '#3a2418',
		hair: '#4a2c1c', hairSh: '#2c190f', hairHi: '#7a5038',
		top: '#d9a441', topSh: '#b07e26', bottom: '#7d9fcf', bottomSh: '#5a7cae', shoe: '#f6f3ec', shoeSh: '#d6d0c2', sole: '#e3ddd0',
	},
	hairBack: 'M-40 40 C-48 -4 -20 -12 0 -12 C22 -12 48 -4 42 40 C46 84 54 122 46 152 C40 160 30 154 28 142 C30 120 34 100 32 82 L-32 82 C-34 102 -30 126 -30 144 C-34 158 -48 158 -52 148 C-56 120 -46 82 -40 40 Z',
	hairFront: [
		'M-38 52 C-42 12 -18 -7 4 -7 C28 -7 42 10 40 46 C36 30 26 18 10 13 C0 20 -16 27 -30 31 C-34 38 -36 45 -38 52 Z',
		'M-37 40 C-42 70 -38 100 -31 122 C-29 102 -31 72 -29 46 Z',
		'M37 36 C41 70 38 100 31 118 C31 98 33 68 31 42 Z',
	],
	hairLines: 'M-20 6 C-6 0 10 0 24 8 M-30 22 C-18 12 -2 10 8 14 M30 30 C34 60 34 90 30 112',
	jaw: 0.22, browW: 3.2, lashes: true, earrings: '#e3b04b', rib: true, sneakers: true, seams: '#c9a86a',
};

export const KEREM: CharacterSpec = {
	id: 'kerem', name: 'Kerem', age: '31', role: 'Ana karakter · dalgın gündelik adam',
	about: ['Sakin, biraz dalgın.', 'Telefonundan başını zor kaldırır.', 'Kendi alışkanlıklarına şaşıran tip.'],
	use: ['Teknoloji ve alışkanlık konuları', 'Beden tuhaflıkları', 'Hayalet Titreşim\'deki kişi'],
	outfit: 'Kiremit rengi kazak, koyu lacivert kot, krem spor ayakkabı, hafif sakal',
	body: adult({H: 752, shW: 98, waistW: 66, hipW: 72, neckW: 15, headW: 74, armW: 36, handL: 72, shoeW: 52, ankleX: 34, kneeW: 46, ankleW: 34}),
	colors: {
		skin: '#d39a74', skinSh: '#a86e4f', blush: '#d47a64', lip: '#a95c55', iris: '#3b2a1e', lash: '#1f1612', brow: '#1f1612',
		hair: '#231a15', hairSh: '#120d0a', hairHi: '#4a3a30',
		top: '#c95f4a', topSh: '#9b4434', bottom: '#38435a', bottomSh: '#252e40', shoe: '#f3efe6', shoeSh: '#cfc8b8', sole: '#8a7b68',
	},
	hairFront: [
		'M-39 50 C-44 8 -20 -9 2 -9 C27 -9 45 8 40 48 C37 34 35 26 30 21 C22 26 8 24 -4 19 C-14 26 -26 26 -33 30 C-36 36 -38 43 -39 50 Z',
		'M-38 44 L-35 44 L-34 60 L-38 58 Z',
		'M38 44 L35 44 L34 60 L38 58 Z',
	],
	hairLines: 'M-24 4 C-12 -2 6 -2 20 4 M-30 18 C-20 10 -8 8 0 12 M8 8 C16 6 26 10 32 18',
	jaw: 0.42, browW: 4.2, stubble: true, rib: true, sneakers: true, seams: '#5a6a88',
};

export const NERMIN: CharacterSpec = {
	id: 'nermin', name: 'Nermin Teyze', age: '64', role: 'Yan karakter · bilge komşu',
	about: ['Sıcak, pratik, güler yüzlü.', '"Bizim zamanımızda…" diye başlar.', 'Ev ve mutfak bilgilerinin ustası.'],
	use: ['Mutfak ve ev konuları', 'Hafıza, eski alışkanlıklar', 'Nesiller arası karşılaştırma'],
	outfit: 'Lavanta hırka, krem bluz, adaçayı yeşili etek, kahverengi babet, gözlük',
	body: adult({H: 700, sh: 124, arm: 170, waist: 262, hip: 322, hem: 350, crotch: 362, knee: 532, ankle: 672, shW: 84, waistW: 66, hipW: 80, neckW: 13, headW: 72, armW: 33, handL: 64, shoeW: 44, ankleX: 28, armOut: 16}),
	colors: {
		skin: '#f0c9ad', skinSh: '#cf9c80', blush: '#e89488', lip: '#b8706c', iris: '#5f7a6a', lash: '#5a4a40', brow: '#9a948c',
		hair: '#d4d5d8', hairSh: '#a7a9ae', hairHi: '#f4f4f6',
		top: '#9a86b8', topSh: '#76659a', innerSh: '#d9cdb4', bottom: '#6f8f7e', bottomSh: '#4f6f5f', legs: '#d9b49a', legsSh: '#b98f76',
		shoe: '#6b4a3a', shoeSh: '#4a3226', sole: '#4a3226',
	},
	hairBack: 'M-24 -6 A24 22 0 1 1 24 -6 A24 22 0 1 1 -24 -6 Z',
	hairFront: ['M-37 54 C-42 14 -20 -5 0 -5 C22 -5 42 14 37 54 C34 34 28 22 18 15 C8 19 -8 19 -18 15 C-28 22 -34 34 -37 54 Z'],
	hairLines: 'M-28 26 C-20 10 -8 4 0 4 M28 26 C20 10 8 4 0 4 M-14 -14 C-6 -22 6 -22 14 -14 M-18 -6 C-8 -14 8 -14 18 -6',
	jaw: 0.3, browW: 3, wrinkles: true, glasses: '#8a6a52', skirt: 600, inner: '#f3ead8',
};

export const ARDA: CharacterSpec = {
	id: 'arda', name: 'Arda', age: '9', role: 'Yan karakter · "ama neden?" çocuğu',
	about: ['Enerjik, sabırsız, bol soru.', 'Her cevaba bir "ama neden?" ekler.', 'Deneyleri kendi üstünde dener.'],
	use: ['Basit merak soruları', 'Çocukluk anıları', 'Evde yapılabilen deneyler'],
	outfit: 'Yeşil kapüşonlu, kot, kırmızı spor ayakkabı, çiller',
	body: {
		H: 560, sh: 122, arm: 158, waist: 232, hip: 266, hem: 282, crotch: 296, knee: 420, ankle: 532,
		shW: 70, waistW: 54, hipW: 56, neckW: 12, headW: 80, eyeW: 10.5,
		ankleX: 26, kneeW: 36, ankleW: 28, armW: 28, armOut: 12, handL: 52, shoeW: 42,
	},
	colors: {
		skin: '#e2a982', skinSh: '#bd8160', blush: '#ef8a74', lip: '#c86a66', iris: '#6a4a2c', lash: '#2a1a12', brow: '#5a3420',
		hair: '#6b3f24', hairSh: '#462612', hairHi: '#9a6440',
		top: '#4f9c6a', topSh: '#377a50', bottom: '#5a6f9a', bottomSh: '#3f5279', shoe: '#e0533f', shoeSh: '#b43a2a', sole: '#f6f3ec',
	},
	hairFront: [
		...[200, 216, 232, 248, 264, 280, 296, 312, 328, 344].map((deg) => {
			const a = (deg * Math.PI) / 180;
			const x = Math.cos(a) * 38;
			const y = 34 + Math.sin(a) * 40;
			return `M${x - 13} ${y} A13 13 0 1 1 ${x + 13} ${y} A13 13 0 1 1 ${x - 13} ${y} Z`;
		}),
		...[[-22, 18], [-8, 14], [8, 15], [22, 19]].map(([x, y]) => `M${x - 10} ${y} A10 10 0 1 1 ${x + 10} ${y} A10 10 0 1 1 ${x - 10} ${y} Z`),
	],
	hairLines: 'M-30 4 q4 -6 10 -4 M-6 -6 q5 -5 11 -2 M18 -2 q5 -4 10 0 M-36 26 q3 -5 8 -4 M30 24 q4 -4 8 -1',
	jaw: 0.15, browW: 3.4, freckles: true, hood: true, sneakers: true,
};

export const CAST = [ECE, KEREM, NERMIN, ARDA];
