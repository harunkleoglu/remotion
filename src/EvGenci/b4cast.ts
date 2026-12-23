// Bölüm 4 kadrosu: Tayfun Abi ve hayaldeki takım elbiseli Emre.
import {CharacterSpec, KEREM} from '../Cast/characters';
import {BABA, KEREM_SIK} from '../Cast/evgenci';
import {EMRE} from './b3cast';

/** ~45, günlerdir uyumamış: kapüşonlu üstüne ceket, dağınık saç (saç tutamları b4common'da) */
export const TAYFUN: CharacterSpec = {
	...BABA, id: 'tayfun', name: 'Tayfun Abi', age: '45', mustache: undefined, glasses: undefined, glassesLow: undefined, wrinkles: true, stubble: 0.42, jaw: 0.36, browW: 5, inner: '#d8743c',
	body: {...BABA.body, shW: 92, waistW: 62, hipW: 70, neckW: 13, headW: 72, eyeW: 11},
	hair: KEREM.hair, hairLines: undefined,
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
