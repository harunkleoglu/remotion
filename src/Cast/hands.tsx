// El şekilleri. Yerel koordinat: bilek (0,0), parmaklar +y yönünde, başparmak -x tarafında.
// Ölçüler el boyuna (handL) göre normalize; her parça ayrı gölgelendiği için parmaklar okunur.
import React from 'react';
import {CharacterSpec} from './characters';
import {circlePts, hullPath, V2} from './geom';
import {rr, S} from './paint';

export type HandShape = 'relaxed' | 'open' | 'point' | 'fist' | 'phone';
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

export const Hand: React.FC<{c: CharacterSpec; shape: HandShape; at: V2; angle: number; mirror: number; fore?: number}> = ({c, shape, at, angle, mirror, fore = 1}) => {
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
			{sp.fingers.map((f, i) => (
				<S key={i} d={chainPath(f, L)} fill={col.skin} sh={col.skinSh} off={[-2.5, -2.5]} blur={1.8} />
			))}
			{sp.lines?.map((d, i) => <path key={i} d={scalePath(d, L)} fill="none" stroke={col.skinSh} strokeWidth={1.1} opacity={0.8} />)}
			{sp.thumbOver ? thumb : null}
		</g>
	);
};
