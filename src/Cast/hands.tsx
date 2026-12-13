// El şekilleri. Yerel koordinat: bilek (0,0), parmaklar +y yönünde, başparmak -x tarafında.
// Ölçüler el boyuna (handL) göre normalize; her parça ayrı gölgelendiği için parmaklar okunur.
import React from 'react';
import {CharacterSpec} from './characters';
import {circlePts, hullPath, V2} from './geom';
import {nextId, rr, S} from './paint';

export type HandShape = 'relaxed' | 'open' | 'point' | 'fist' | 'phone';
/** Elde tutulan eşya. glass/teapot/bag dünyada dik durur (propTilt ile eğilir); bread/knife elle döner. */
export type HeldProp = 'glass' | 'teapot' | 'bread' | 'knife' | 'bag';
export const HAND_SHAPES: {id: HandShape; name: string}[] = [
	{id: 'relaxed', name: 'Gevşek'},
	{id: 'open', name: 'Açık avuç'},
	{id: 'point', name: 'İşaret'},
	{id: 'fist', name: 'Yumruk'},
	{id: 'phone', name: 'Telefon tutma'},
];

/** [x, y, r] düğümleri: ardışık düğümler kapsülle birleşir */
type Chain = [number, number, number][];
type Spec = {palm: Chain; fingers: Chain[]; thumb: Chain; lines?: string[]; phone?: boolean; thumbOver?: boolean};

const PALM: Chain = [
	[-0.11, 0.07, 0.15],
	[0.11, 0.07, 0.15],
	[-0.13, 0.4, 0.15],
	[0.13, 0.38, 0.14],
];

const SPECS: Record<HandShape, Spec> = {
	relaxed: {
		palm: PALM,
		fingers: [
			[[0.12, 0.43, 0.06], [0.14, 0.66, 0.055], [0.15, 0.8, 0.05]],
			[[0.04, 0.46, 0.071], [0.05, 0.76, 0.065], [0.07, 0.93, 0.058]],
			[[-0.05, 0.47, 0.074], [-0.06, 0.79, 0.068], [-0.03, 0.99, 0.062]],
			[[-0.14, 0.45, 0.072], [-0.16, 0.74, 0.066], [-0.13, 0.93, 0.06]],
		],
		thumb: [[-0.15, 0.14, 0.085], [-0.25, 0.36, 0.075], [-0.25, 0.55, 0.064]],
	},
	open: {
		palm: [
			[-0.15, 0.08, 0.16],
			[0.13, 0.08, 0.15],
			[-0.17, 0.44, 0.15],
			[0.16, 0.42, 0.14],
		],
		fingers: [
			[[0.16, 0.46, 0.064], [0.27, 0.84, 0.052]],
			[[0.07, 0.51, 0.074], [0.13, 1.0, 0.062]],
			[[-0.04, 0.53, 0.078], [-0.05, 1.06, 0.066]],
			[[-0.15, 0.5, 0.075], [-0.24, 0.98, 0.064]],
		],
		thumb: [[-0.2, 0.18, 0.09], [-0.38, 0.36, 0.078], [-0.48, 0.52, 0.066]],
		lines: ['M-0.15 0.33 Q0 0.27 0.17 0.31', 'M-0.07 0.14 Q-0.13 0.3 -0.04 0.43'],
	},
	point: {
		palm: PALM,
		fingers: [
			[[0.14, 0.42, 0.065], [0.15, 0.54, 0.06]],
			[[0.06, 0.44, 0.078], [0.07, 0.58, 0.072]],
			[[-0.03, 0.45, 0.08], [-0.02, 0.6, 0.075]],
			[[-0.13, 0.45, 0.075], [-0.15, 1.02, 0.064]],
		],
		thumb: [[-0.16, 0.16, 0.085], [-0.12, 0.42, 0.075], [-0.02, 0.52, 0.065]],
		thumbOver: true,
	},
	fist: {
		palm: PALM,
		fingers: [
			[[0.13, 0.42, 0.066], [0.14, 0.54, 0.06]],
			[[0.05, 0.45, 0.078], [0.06, 0.58, 0.073]],
			[[-0.04, 0.46, 0.08], [-0.04, 0.6, 0.076]],
			[[-0.13, 0.44, 0.08], [-0.13, 0.58, 0.075]],
		],
		thumb: [[-0.17, 0.16, 0.085], [-0.14, 0.4, 0.075], [-0.04, 0.5, 0.066]],
		thumbOver: true,
	},
	phone: {
		palm: PALM,
		fingers: [
			[[-0.06, 0.88, 0.056], [0.15, 0.93, 0.05]],
			[[-0.08, 0.76, 0.066], [0.19, 0.82, 0.06]],
			[[-0.1, 0.62, 0.07], [0.21, 0.7, 0.064]],
			[[-0.12, 0.48, 0.07], [0.2, 0.56, 0.064]],
		],
		thumb: [[-0.16, 0.14, 0.085], [-0.26, 0.4, 0.075], [-0.25, 0.62, 0.064]],
		phone: true,
	},
};

const chainPath = (ch: Chain, L: number) =>
	ch
		.slice(0, -1)
		.map((a, i) => {
			const b = ch[i + 1];
			return hullPath([...circlePts([a[0] * L, a[1] * L], a[2] * L, 14), ...circlePts([b[0] * L, b[1] * L], b[2] * L, 14)]);
		})
		.join(' ');

const scalePath = (d: string, L: number) => d.replace(/-?\d*\.?\d+/g, (m) => String(Math.round(parseFloat(m) * L * 10) / 10));

/** Telefon (arkası izleyiciye dönük). Yerel el koordinatında. */
export const PhoneBack: React.FC<{L: number}> = ({L}) => (
	<g>
		<path d={rr(-0.2 * L, 0.2 * L, 0.44 * L, 0.92 * L, 0.07 * L)} fill="#1d2029" />
		<path d={rr(-0.2 * L, 0.2 * L, 0.44 * L, 0.92 * L, 0.07 * L)} fill="none" stroke="#4a5060" strokeWidth={1.4} />
		<path d={rr(-0.13 * L, 0.27 * L, 0.13 * L, 0.16 * L, 0.04 * L)} fill="#2b2f3a" />
		<circle cx={-0.075 * L} cy={0.32 * L} r={0.03 * L} fill="#0b0c10" />
	</g>
);

/** İnce belli çay bardağı (dolu). Yerel: (0,0) tutma noktası, +y aşağı. */
const TeaGlass: React.FC<{L: number}> = ({L}) => {
	const h = 0.72 * L, w = 0.22 * L, n = 0.115 * L;
	const d = `M${-w} ${-h * 0.55} C${-w} ${-h * 0.2} ${-n} ${-h * 0.1} ${-n} 0 C${-n} ${h * 0.12} ${-w * 0.95} ${h * 0.25} ${-w * 0.9} ${h * 0.42} L${w * 0.9} ${h * 0.42} C${w * 0.95} ${h * 0.25} ${n} ${h * 0.12} ${n} 0 C${n} ${-h * 0.1} ${w} ${-h * 0.2} ${w} ${-h * 0.55} Z`;
	const id = nextId('tg');
	return (
		<g>
			<clipPath id={id}>
				<path d={d} />
			</clipPath>
			<path d={d} fill="#f4efe8" opacity={0.35} />
			<g clipPath={`url(#${id})`}>
				<rect x={-w} y={-h * 0.4} width={2 * w} height={h} fill="#9e3a17" opacity={0.9} />
				<rect x={-w} y={-h * 0.4} width={2 * w} height={h * 0.06} fill="#d8752e" opacity={0.85} />
				<rect x={w * 0.2} y={-h * 0.4} width={w * 0.5} height={h} fill="#c85a24" opacity={0.35} />
			</g>
			<path d={d} fill="none" stroke="#ece6dc" strokeWidth={1.4} opacity={0.9} />
			<path d={`M${-w * 0.6} ${-h * 0.45} C${-w * 0.6} ${-h * 0.2} ${-n * 0.6} ${-h * 0.08} ${-n * 0.6} 0`} fill="none" stroke="#fff" strokeWidth={2.2} opacity={0.5} />
		</g>
	);
};
/** Çaydanlığın demliği (porselen), sapından tutulur; ağız sağda (+x). */
const Teapot: React.FC<{L: number}> = ({L}) => (
	<g>
		<path d={`M${0.15 * L} ${-0.25 * L} C${0.9 * L} ${-0.45 * L} ${1.25 * L} ${0.05 * L} ${1.15 * L} ${0.55 * L} L${0.25 * L} ${0.6 * L} C${0.12 * L} ${0.2 * L} ${0.1 * L} ${0} ${0.15 * L} ${-0.25 * L} Z`} fill="#f4f1ea" />
		<path d={`M${1.1 * L} ${0.2 * L} C${1.45 * L} ${0.15 * L} ${1.55 * L} ${-0.05 * L} ${1.75 * L} ${-0.22 * L}`} fill="none" stroke="#e8e3d8" strokeWidth={0.13 * L} strokeLinecap="round" />
		<ellipse cx={0.65 * L} cy={-0.36 * L} rx={0.32 * L} ry={0.08 * L} fill="#e2dccf" />
		<circle cx={0.65 * L} cy={-0.47 * L} r={0.07 * L} fill="#d8d0c0" />
		<path d={`M${0.4 * L} ${0.2 * L} q${0.25 * L} ${-0.12 * L} ${0.5 * L} 0`} fill="none" stroke="#c0503c" strokeWidth={0.06 * L} />
		<path d={`M${0.2 * L} ${-0.1 * L} C${-0.15 * L} ${-0.1 * L} ${-0.15 * L} ${0.45 * L} ${0.25 * L} ${0.42 * L}`} fill="none" stroke="#e8e3d8" strokeWidth={0.1 * L} />
		<path d={`M${0.32 * L} ${-0.15 * L} C${0.3 * L} ${0.15 * L} ${0.35 * L} ${0.4 * L} ${0.4 * L} ${0.52 * L}`} fill="none" stroke="#000" strokeWidth={0.12 * L} opacity={0.06} />
	</g>
);
/** Ekmek dilimi: parmak uçlarında */
const Bread: React.FC<{L: number}> = ({L}) => (
	<g transform={`translate(0 ${0.75 * L})`}>
		<path d={`M${-0.5 * L} ${-0.25 * L} Q${-0.55 * L} ${-0.62 * L} ${-0.15 * L} ${-0.6 * L} Q${0.05 * L} ${-0.78 * L} ${0.3 * L} ${-0.6 * L} Q${0.62 * L} ${-0.55 * L} ${0.5 * L} ${-0.2 * L} L${0.45 * L} ${0.35 * L} L${-0.45 * L} ${0.35 * L} Z`} fill="#c58a45" />
		<path d={`M${-0.42 * L} ${-0.22 * L} Q${-0.45 * L} ${-0.52 * L} ${-0.13 * L} ${-0.5 * L} Q${0.05 * L} ${-0.66 * L} ${0.27 * L} ${-0.5 * L} Q${0.52 * L} ${-0.46 * L} ${0.42 * L} ${-0.18 * L} L${0.38 * L} ${0.28 * L} L${-0.38 * L} ${0.28 * L} Z`} fill="#f2dfb8" />
		<path d={`M${-0.3 * L} ${-0.1 * L} L${0.3 * L} ${-0.12 * L} L${0.28 * L} ${0.12 * L} L${-0.3 * L} ${0.15 * L} Z`} fill="#fbfaf4" opacity={0.85} />
	</g>
);
/** Tereyağı bıçağı: sap yumruğun içinden geçer, ağız başparmak tarafından çıkar */
const Knife: React.FC<{L: number}> = ({L}) => (
	<g transform={`translate(0 ${0.45 * L})`}>
		<rect x={-0.1 * L} y={-0.07 * L} width={0.55 * L} height={0.14 * L} rx={0.06 * L} fill="#5b4334" />
		<path d={`M${-0.1 * L} ${-0.05 * L} L${-1.1 * L} ${-0.07 * L} Q${-1.25 * L} 0 ${-1.1 * L} ${0.06 * L} L${-0.1 * L} ${0.05 * L} Z`} fill="#cfd3d8" />
		<path d={`M${-0.15 * L} ${-0.04 * L} L${-1.05 * L} ${-0.05 * L}`} stroke="#fff" strokeWidth={1.2} opacity={0.7} />
	</g>
);
/** Market poşeti (beyaz, dolu) — sapından asılı */
const Bag: React.FC<{L: number}> = ({L}) => (
	<g>
		<path d={`M${-0.15 * L} ${0.2 * L} Q${-0.5 * L} ${0.5 * L} ${-0.7 * L} ${1.0 * L} Q${-0.8 * L} ${1.9 * L} ${-0.2 * L} ${2.05 * L} L${0.3 * L} ${2.05 * L} Q${0.85 * L} ${1.9 * L} ${0.75 * L} ${1.0 * L} Q${0.55 * L} ${0.5 * L} ${0.2 * L} ${0.2 * L} Z`} fill="#eeeeea" />
		<path d={`M${-0.4 * L} ${0.9 * L} Q${0.05 * L} ${1.15 * L} ${0.5 * L} ${0.9 * L}`} fill="none" stroke="#c9c9c2" strokeWidth={2} />
		<path d={`M${-0.55 * L} ${1.5 * L} Q${0.05 * L} ${1.75 * L} ${0.62 * L} ${1.5 * L}`} fill="none" stroke="#c9c9c2" strokeWidth={2} />
		<path d={`M${0.1 * L} ${1.05 * L} Q${0.3 * L} ${0.75 * L} ${0.55 * L} ${0.95 * L}`} fill="#f2a84a" opacity={0.0} />
	</g>
);

export const Hand: React.FC<{c: CharacterSpec; shape: HandShape; at: V2; angle: number; mirror: number; fore?: number; prop?: HeldProp; propTilt?: number}> = ({c, shape, at, angle, mirror, fore = 1, prop, propTilt = 0}) => {
	const L = c.body.handL;
	const col = c.colors;
	const sp = SPECS[shape];
	const palm = hullPath(sp.palm.flatMap((n) => circlePts([n[0] * L, n[1] * L], n[2] * L, 14)));
	const thumb = <S d={chainPath(sp.thumb, L)} fill={col.skin} sh={col.skinSh} off={[-2, -3]} blur={2} />;
	return (
		<g transform={`translate(${at[0]} ${at[1]}) rotate(${angle}) scale(${mirror} ${fore}) translate(0 ${-0.05 * L})`}>
			{sp.thumbOver ? null : thumb}
			<S d={palm} fill={col.skin} sh={col.skinSh} off={[-4, -4]} blur={3} />
			{sp.phone ? <PhoneBack L={L} /> : null}
			{prop === 'teapot' || prop === 'bag' ? (
				<g transform={`translate(0 ${0.45 * L}) scale(${mirror} ${1 / fore}) rotate(${-angle + propTilt})`}>
					{prop === 'teapot' ? <Teapot L={L} /> : <Bag L={L * 0.72} />}
				</g>
			) : null}
			{prop === 'knife' ? <Knife L={L} /> : null}
			{sp.fingers.map((f, i) => (
				<S key={i} d={chainPath(f, L)} fill={col.skin} sh={col.skinSh} off={[-2.5, -2.5]} blur={1.8} />
			))}
			{sp.lines?.map((d, i) => <path key={i} d={scalePath(d, L)} fill="none" stroke={col.skinSh} strokeWidth={1.1} opacity={0.8} />)}
			{sp.thumbOver ? thumb : null}
			{prop === 'bread' ? <Bread L={L} /> : null}
			{prop === 'glass' ? (
				// bardak elin önünde: el bardağı arkadan kavrar, parmak uçları bardağın yanından görünür
				<g transform={`translate(0 ${0.42 * L}) scale(${mirror} ${1 / fore}) rotate(${-angle + propTilt})`}>
					<TeaGlass L={L * 1.05} />
				</g>
			) : null}
		</g>
	);
};
