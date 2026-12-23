// "Otobüsteki kasap" kadrosu: Hüsnü Hoca (marketteki öğretmen) ve arka plandaki kasap.
import {CharacterSpec, KEREM} from '../Cast/characters';
import {BABA} from '../Cast/evgenci';

export const HOCA: CharacterSpec = {
	...BABA, id: 'hoca', name: 'Hüsnü Hoca', mustache: undefined, glassesLow: undefined, glasses: '#3a2c26', stubble: false,
	colors: {...BABA.colors, top: '#4a6fa5', topSh: '#33507c', sleeve: '#4a6fa5', sleeveSh: '#33507c', hair: '#c9c5bf', hairSh: '#96928c', hairHi: '#e6e3de', brow: '#8d8780', innerSh: '#d5d0c4'},
	inner: '#f4f0e6',
};
export const KASAP: CharacterSpec = {
	...KEREM, id: 'kasap', name: 'Kasap', mustache: '#1d1512', stubble: 0.3, rib: false, browW: 6, jaw: 0.55, sneakers: false,
	body: {...KEREM.body, shW: 108, waistW: 84, hipW: 86, neckW: 19, headW: 78},
	hair: BABA.hair,
	colors: {...KEREM.colors, hair: '#2a1f19', hairSh: '#130d0a', hairHi: '#4f4037', top: '#f3f0ea', topSh: '#cfc9bd', bottom: '#3c4048', bottomSh: '#262930'},
};
