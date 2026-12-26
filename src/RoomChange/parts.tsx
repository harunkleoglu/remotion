// "Odada ne değişti?" · değişebilen oda, masa, bardaklar ve bilye.
// Odadaki her eşya 0…1 arası bir değerle eski hâlinden yenisine YAVAŞÇA geçer (kesme ya da parlama yok).
import React from 'react';
import {interpolateColors} from 'remotion';
import {CharacterSpec} from '../Cast/characters';
import {MERT} from '../Cast/memory';
import {Layer} from '../EvGenci/props';

export type Degisim = {perde?: number; tablo?: number; lamba?: number; bitki?: number; ceket?: number; duvar?: number};
const renk = (k: number, a: string, b: string) => interpolateColors(k, [0, 1], [a, b]);

/** Ceketi yeşilden turuncuya dönen Mert */
export const mertCeket = (k = 0): CharacterSpec => ({...MERT, id: 'mert-ceket', colors: {...MERT.colors, top: renk(k, MERT.colors.top, '#cf6a2c'), topSh: renk(k, MERT.colors.topSh, '#974616')}});

export const Bitki: React.FC<{k: number}> = ({k}) => (
	<g>
		<g opacity={1 - k}>{[-52, -26, 0, 26, 52].map((a, i) => <path key={a} transform={`rotate(${a})`} d={`M0 0 Q${-26} -70 0 ${-150 + Math.abs(i - 2) * 16} Q26 -70 0 0 Z`} fill={i % 2 ? '#3f8a5a' : '#56a56f'} />)}</g>
		<g opacity={k}><path d="M-30 6 V-92 Q-30 -130 0 -130 Q30 -130 30 -92 V6 Z" fill="#4d9a63" /><path d="M-30 -34 H-54 Q-64 -34 -64 -46 V-74 M30 -52 H52 Q62 -52 62 -64 V-88" stroke="#4d9a63" strokeWidth={24} strokeLinecap="round" fill="none" />{[-14, 4, 20].map((x) => <path key={x} d={`M${x} -112 V0`} stroke="#37774a" strokeWidth={4} />)}<circle cy={-134} r={13} fill="#f07a9a" /></g>
		<path d="M-52 0 H52 L40 82 H-40 Z" fill="#c9673f" /><rect x={-58} y={-8} width={116} height={24} rx={6} fill="#dd7a50" />
	</g>
);

/** Oda: solda perdeli pencere ve saksı, sağda tablo ve raf üstü lamba. x 0…1080, zemin y≈1500 */
export const Oda: React.FC<{d?: Degisim; blur?: number}> = ({d = {}, blur = 0}) => {
	const {perde = 0, tablo = 0, lamba = 0, bitki = 0, duvar = 0} = d;
	const p1 = renk(perde, '#e0a53a', '#3f7fb5');
	const p2 = renk(perde, '#b87f22', '#2b5c8a');
	const l1 = renk(lamba, '#f2e2bd', '#e2604f');
	return (
		<Layer blur={blur}>
			<defs>
				<linearGradient id="od-duvar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={renk(duvar, '#24404f', '#7a2f55')} /><stop offset="0.35" stopColor={renk(duvar, '#4b7f8c', '#d8668f')} /><stop offset="1" stopColor={renk(duvar, '#6fa3a6', '#f2a6b8')} /></linearGradient>
				<linearGradient id="od-gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd0ee" /><stop offset="1" stopColor="#e6f4ee" /></linearGradient>
				<radialGradient id="od-isik" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe1a0" stopOpacity={0.6} /><stop offset="1" stopColor="#ffe1a0" stopOpacity={0} /></radialGradient>
			</defs>
			<rect x={-60} y={-60} width={1200} height={2040} fill="url(#od-duvar)" />
			<rect x={-60} y={1490} width={1200} height={500} fill="#7a5238" /><rect x={-60} y={1464} width={1200} height={30} fill="#eee6d8" />
			{/* pencere, perde, saksı */}
			<rect x={28} y={560} width={300} height={500} fill="#f3ece0" /><rect x={46} y={578} width={264} height={464} fill="url(#od-gok)" />
			<path d="M46 960 q60 -60 130 -20 q70 -50 134 0 V1042 H46 Z" fill="#8fbf8a" /><path d="M178 578 V1042 M46 800 H310" stroke="#f3ece0" strokeWidth={14} />
			<rect x={4} y={1056} width={348} height={28} rx={5} fill="#e4d9c6" />
			<path d="M-10 540 H366" stroke="#5a3b27" strokeWidth={16} strokeLinecap="round" />
			<path d="M-20 546 H112 Q124 800 66 1100 H-20 Z" fill={p1} /><path d="M20 550 Q30 820 8 1100 M66 550 Q74 820 40 1100" stroke={p2} strokeWidth={11} fill="none" />
			<path d="M262 546 H360 V1100 H318 Q250 800 262 546 Z" fill={p1} /><path d="M296 550 Q290 820 332 1100 M334 550 V1100" stroke={p2} strokeWidth={11} fill="none" />
			<g transform="translate(196 974)"><Bitki k={bitki} /></g>
			{/* tablo: yelkenli → dağ */}
			<g transform="translate(884 690)">
				<path d="M-60 -140 L0 -190 L60 -140" stroke="#33292a" strokeWidth={4} fill="none" /><rect x={-150} y={-140} width={300} height={250} fill="#5a3b27" /><rect x={-130} y={-120} width={260} height={210} fill="#f6efe0" />
				<g opacity={1 - tablo}><rect x={-114} y={-104} width={228} height={178} fill="#ffd9a0" /><circle cx={60} cy={-56} r={24} fill="#ef7d4a" /><rect x={-114} y={18} width={228} height={56} fill="#3b86a8" /><path d="M-56 22 H36 L18 48 H-38 Z" fill="#7a3b26" /><path d="M-10 14 V-84 L-66 14 Z" fill="#fff" /><path d="M0 14 V-66 L40 14 Z" fill="#e8534a" /></g>
				<g opacity={tablo}><rect x={-114} y={-104} width={228} height={178} fill="#bfd9f2" /><path d="M-114 74 L-40 -66 L10 20 L48 -30 L114 74 Z" fill="#5a6f9a" /><path d="M-40 -66 L-66 -16 L-44 -28 L-28 -12 L-12 -20 Z M48 -30 L30 -6 L48 -12 L62 -8 Z" fill="#fff" /><rect x={-114} y={56} width={228} height={18} fill="#3f7a55" /></g>
			</g>
			{/* raf ve lamba */}
			<circle cx={900} cy={1010} r={270} fill="url(#od-isik)" />
			<rect x={742} y={1140} width={330} height={24} rx={5} fill="#5a3b27" /><path d="M780 1164 V1206 M1036 1164 V1206" stroke="#452b1b" strokeWidth={12} />
			<path d="M900 1010 V1122" stroke="#5b4636" strokeWidth={14} /><ellipse cx={900} cy={1130} rx={48} ry={13} fill="#5b4636" /><path d="M850 924 H950 L986 1032 H814 Z" fill={l1} /><path d="M814 1032 H986 L982 1018 H818 Z" fill="#000" opacity={0.14} />
			{[['#c8553d', 96], ['#e8c25a', 82], ['#3d6d8a', 104]].map(([c, h], i) => <rect key={i} x={1000 + i * 24} y={1140 - (h as number)} width={21} height={h as number} rx={3} fill={c as string} />)}
		</Layer>
	);
};

/** Ön masa: üst kenar y */
export const OnMasa: React.FC<{y: number}> = ({y}) => (
	<g>
		<defs><linearGradient id="od-masa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2f7a55" /><stop offset="1" stopColor="#174430" /></linearGradient></defs>
		<rect x={-60} y={y} width={1200} height={2300 - y} fill="#6d3f22" /><rect x={-60} y={y} width={1200} height={16} fill="#b87a4b" /><path d={`M30 ${y + 34} H1050 L1190 2300 H-110 Z`} fill="url(#od-masa)" />
	</g>
);
/** Ters duran bardak: (x, y) ağzın masaya değdiği orta nokta */
export const Bardak: React.FC<{x: number; y: number; s?: number; rot?: number; c?: string; sh?: string}> = ({x, y, s = 1, rot = 0, c = '#e8483f', sh = '#a92a2b'}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<path d="M-62 -196 Q0 -216 62 -196 L96 -8 Q0 26 -96 -8 Z" fill={c} /><path d="M30 -207 Q50 -204 62 -196 L96 -8 Q74 6 44 11 Z" fill={sh} opacity={0.75} /><path d="M-94 -22 Q0 14 94 -22" stroke="#fff" strokeWidth={9} fill="none" opacity={0.85} /><path d="M-48 -176 L-66 -60" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.35} /><ellipse cy={-198} rx={61} ry={11} fill={sh} />
	</g>
);
export const Bilye: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 40}) => (
	<g><ellipse cx={x + 6} cy={y + r * 0.92} rx={r} ry={r * 0.24} fill="#06170f" opacity={0.5} /><circle cx={x} cy={y} r={r} fill="#ffce3a" /><path d={`M${x - r * 0.7} ${y + r * 0.4} Q${x} ${y - r * 0.9} ${x + r * 0.75} ${y + r * 0.2} Q${x + r * 0.2} ${y - r * 0.1} ${x - r * 0.7} ${y + r * 0.4} Z`} fill="#f0672c" /><circle cx={x - r * 0.34} cy={y - r * 0.42} r={r * 0.2} fill="#fff" /></g>
);
/** Yelkenli tablo, elde taşınırken. (0,0) merkez */
export const EskiTablo: React.FC = () => (
	<g><rect x={-112} y={-95} width={224} height={190} fill="#5a3b27" /><rect x={-96} y={-79} width={192} height={158} fill="#ffd9a0" /><circle cx={50} cy={-43} r={18} fill="#ef7d4a" /><rect x={-96} y={33} width={192} height={46} fill="#3b86a8" /><path d="M-46 37 H30 L14 59 H-32 Z" fill="#7a3b26" /><path d="M-8 29 V-59 L-54 29 Z" fill="#fff" /><path d="M0 29 V-43 L34 29 Z" fill="#e8534a" /></g>
);
/** Askıda Mert'in yeşil ceketi. (0,0) askının kancası */
export const AskidaCeket: React.FC = () => (
	<g strokeLinejoin="round">
		<path d="M0 0 V-14 Q0 -34 16 -34 Q32 -34 30 -18" stroke="#b9c0c4" strokeWidth={7} fill="none" strokeLinecap="round" /><path d="M0 0 L-104 48 H104 Z" fill="none" stroke="#8a6240" strokeWidth={12} />
		<path d="M-34 14 L-112 48 L-150 300 L-104 308 L-92 170 V360 H92 V170 L104 308 L150 300 L112 48 L34 14 Q0 40 -34 14 Z" fill="#2f6f6a" /><path d="M-34 14 Q0 40 34 14 L10 360 H-10 Z" fill="#1f4f4b" /><path d="M-92 170 L-86 96 M92 170 L86 96" stroke="#1f4f4b" strokeWidth={6} />
		{[110, 180, 250, 320].map((y) => <circle key={y} cx={26} cy={y} r={6} fill="#1f4f4b" />)}
	</g>
);
/** Omza atılmış eski perde */
export const EskiPerde: React.FC = () => (
	<g><path d="M-120 -30 Q0 -64 120 -30 L132 250 Q100 270 70 250 Q36 272 0 252 Q-36 272 -70 250 Q-100 270 -132 250 Z" fill="#e0a53a" /><path d="M-80 -34 Q-90 110 -70 250 M0 -46 V252 M80 -34 Q90 110 70 250" stroke="#b87f22" strokeWidth={9} fill="none" /></g>
);
