// Bölüm 4 kadrosu: Tayfun Abi ve hayaldeki takım elbiseli Emre.
import {CharacterSpec, KEREM} from '../Cast/characters';
import {V3} from '../Cast/geom';
import {BABA, KEREM_SIK} from '../Cast/evgenci';
import {EMRE} from './b3cast';

/** dağınık saç: kafatası üstüne dağılmış dik tutamlar; alın açık, enseye doğru kısa ve aşağı yatık */
const tutamlar = () => {
	const out: NonNullable<CharacterSpec['spikes']> = [];
	const N = 110;
	const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
	for (let i = 0; i < N; i++) {
		const yv = 1 - (2 * (i + 0.5)) / N;
		const r = Math.sqrt(1 - yv * yv);
		const a = i * 2.39996;
		const n: V3 = [Math.cos(a) * r, -yv, Math.sin(a) * r];
		const b: V3 = [n[0] * 37, 42 + n[1] * 45, -5 + n[2] * 43];
		const limit = b[2] > 16 ? 5 : b[2] > -12 ? 30 : 70;
		if (b[1] > limit) continue;
		const low = Math.max(0, (b[1] - 30) / 40); // ense: aşağı yatar
		const L = (15 + 11 * rnd(i, 1)) * (1 - 0.45 * low) * (b[2] > 16 ? 0.7 : 1);
		const d: V3 = [n[0] + 0.32 * (rnd(i, 2) - 0.35), n[1] - 0.35 * (1 - low) + 0.9 * low, n[2] + 0.3 * (rnd(i, 3) - 0.6)];
		const m = Math.hypot(...d);
		out.push({b, t: [b[0] + (d[0] / m) * L, b[1] + (d[1] / m) * L, b[2] + (d[2] / m) * L], w: 7.5 + 2.5 * rnd(i, 4), k: rnd(i, 5) > 0.35 ? 0.55 : -0.5});
	}
	return out;
};

/** ~45, günlerdir uyumamış: kapüşonlu üstüne ceket, dağınık saç (tutamlar 3B: başla birlikte döner) */
export const TAYFUN: CharacterSpec = {
	...BABA, id: 'tayfun', name: 'Tayfun Abi', age: '45', mustache: undefined, glasses: undefined, glassesLow: undefined, wrinkles: true, stubble: 0.42, jaw: 0.36, browW: 5, inner: '#d8743c',
	body: {...BABA.body, shW: 92, waistW: 62, hipW: 70, neckW: 13, headW: 72, eyeW: 11},
	role: '"Tayfun Global"in tek çalışanı',
	about: ['Uykusuz, yalnız, hep heyecanlı.', 'Üç yapay zekâ ajanıyla çalışır.', 'Kötü biri değil.'],
	use: ['Ev Gencinin Günlüğü (dizi)', 'İş hanı, eksi ikinci kat', 'Yapay zekâ ve iş hayatı'],
	outfit: 'Füme ceket, içinde turuncu üst, gri pantolon, bej ayakkabı, boynunda el yazması kart',
	hair: KEREM.hair, hairLines: undefined, spikes: tutamlar(), bags: '#6d4660',
	colors: {...BABA.colors, skin: '#dcb394', skinSh: '#a9816a', blush: '#b98078', lip: '#9a6660', iris: '#4a5a4a', brow: '#3b302a',
		hair: '#4b403a', hairSh: '#2c2420', hairHi: '#857a72',
		top: '#4c4a5c', topSh: '#312f40', sleeve: '#4c4a5c', sleeveSh: '#312f40', innerSh: '#a4522a', bottom: '#6d6a72', bottomSh: '#4c4a52', shoe: '#b7a48c', shoeSh: '#8d7b66', sole: '#6e5f4e'},
};
export const EMRE_SIK: CharacterSpec = {
	...EMRE, id: 'emre-sik', inner: '#f7f5f0',
	colors: {...EMRE.colors, top: '#4a4f5c', topSh: '#30343f', innerSh: '#d2cec4', bottom: '#4a4f5c', bottomSh: '#30343f', shoe: '#5b3823', shoeSh: '#3c2415', sole: '#241710'},
};
export const KEREM_TAKIM: CharacterSpec = {
	...KEREM_SIK, id: 'kerem-takim', sneakers: false, inner: '#f7f5f0',
	colors: {...KEREM_SIK.colors, bottom: '#2c3a58', bottomSh: '#1b2540', shoe: '#5b3823', shoeSh: '#3c2415', sole: '#241710'},
};
