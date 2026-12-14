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

/**
 * İnce belli çay bardağı (dolu). Oranlar referans fotoğraftan (yükseklik H = 1):
 * ağız 0,60 · bel 0,46 (ağızdan 0,42 aşağıda) · alt şişkinlik 0,56 (0,75'te) · dip 0,52 · çay ağızdan 0,18 aşağıda · kalın dip 0,05.
 * Boy ~10 cm, el boyu (L) ~19 cm → H = 0,53 L. Yerel: (0,0) belin ortası, +y aşağı.
 */
const GH = 0.53;
export const GLASS = {top: -0.42 * GH, bottom: 0.58 * GH, rim: 0.3 * GH, waist: 0.23 * GH, belly: 0.28 * GH, base: 0.26 * GH, tea: 0.18 * GH, foot: 0.05 * GH};
/** bardak dış hattı (birim: L) */
export const glassPath = (L: number) => {
	const t = GLASS.top * L, bt = GLASS.bottom * L, w = GLASS.rim * L, n = GLASS.waist * L, bl = GLASS.belly * L, bs = GLASS.base * L;
	const yb = bt * 0.57; // alt şişkinliğin yeri (bardak boyunun %75'i)
	const side = (k: number) =>
		`${k * w} ${t} C${k * w} ${t * 0.55} ${k * n} ${t * 0.3} ${k * n} 0 C${k * n} ${yb * 0.45} ${k * bl} ${yb * 0.6} ${k * bl} ${yb} C${k * bl} ${bt * 0.85} ${k * bs} ${bt * 0.96} ${k * bs * 0.97} ${bt}`;
	const left = side(-1);
	return `M${left} L${bs * 0.97} ${bt} C${bs} ${bt * 0.96} ${bl} ${bt * 0.85} ${bl} ${yb} C${bl} ${yb * 0.6} ${n} ${yb * 0.45} ${n} 0 C${n} ${t * 0.3} ${w} ${t * 0.55} ${w} ${t} Z`;
};
const TeaGlass: React.FC<{L: number}> = ({L}) => {
	const t = GLASS.top * L, bt = GLASS.bottom * L, w = GLASS.rim * L;
	const d = glassPath(L);
	const id = nextId('tg');
	const lvl = t + GLASS.tea * L;
	const foot = GLASS.foot * L;
	return (
		<g>
			<clipPath id={id}>
				<path d={d} />
			</clipPath>
			<path d={d} fill="#f4efe8" opacity={0.3} />
			<g clipPath={`url(#${id})`}>
				<rect x={-w} y={lvl} width={2 * w} height={bt - foot - lvl} fill="#9a3612" opacity={0.92} />
				<rect x={-w} y={lvl} width={2 * w} height={L * 0.02} fill="#d8752e" opacity={0.85} />
				<rect x={w * 0.15} y={lvl} width={w * 0.45} height={bt - foot - lvl} fill="#c85a24" opacity={0.35} />
				<rect x={-w} y={bt - foot} width={2 * w} height={foot} fill="#f3eee6" opacity={0.55} />
			</g>
			<path d={d} fill="none" stroke="#ece6dc" strokeWidth={1.2} opacity={0.9} />
			<ellipse cx={0} cy={t} rx={w} ry={L * 0.02} fill="none" stroke="#f6f1e9" strokeWidth={1.2} opacity={0.9} />
			<path d={`M${-w * 0.7} ${t * 0.92} C${-w * 0.7} ${t * 0.5} ${-GLASS.waist * L * 0.65} ${t * 0.25} ${-GLASS.waist * L * 0.65} 0`} fill="none" stroke="#fff" strokeWidth={1.8} opacity={0.5} />
		</g>
	);
};

/**
 * Kavrama: silindir biçimli bir nesneyi saran dört parmak (önden görünen yüzleri) ve parmak boğumları.
 * Nesnenin dik (dünya) çerçevesinde çizilir: (0,0) avucun nesneye değdiği nokta, sd: bileğin olduğu taraf (+1 sağ, -1 sol).
 * r: nesnenin kavranan yerdeki yarıçapı. Yeni bir eşya eklerken yalnızca PROPS'a {grip: {r, y}} yazmak yeter.
 */
export const GripWrap: React.FC<{c: CharacterSpec; L: number; r: number; sd: number; y?: number}> = ({c, L, r, sd, y = 0}) => {
	const col = c.colors;
	const fingers = [
		{dy: -0.04, rad: 0.044, reach: 0.95},
		{dy: 0.03, rad: 0.047, reach: 1.0},
		{dy: 0.098, rad: 0.044, reach: 0.9},
		{dy: 0.16, rad: 0.037, reach: 0.7},
	];
	const x0 = sd * 0.02 * L; // boğum (avuç kenarı)
	return (
		<g transform={`translate(0 ${y})`}>
			{/* elin sırtı: nesnenin bilek tarafındaki kenarını örter */}
			<S d={hullPath([...circlePts([sd * 0.06 * L, -0.06 * L], 0.085 * L, 14), ...circlePts([sd * 0.07 * L, 0.12 * L], 0.075 * L, 14)])} fill={col.skin} sh={col.skinSh} off={[-2, -2]} blur={2} />
			{fingers.map((f, i) => {
				const yy = f.dy * L;
				const x1 = x0 - sd * (2 * r * f.reach); // parmak ucu karşı kenarda
				const bow = 0.03 * L; // silindire sarıldığı için hafif aşağı kavis
				const pts: V2[] = Array.from({length: 7}, (_, j) => {
					const u = j / 6;
					return [x0 + (x1 - x0) * u, yy + bow * Math.sin(Math.PI * u)];
				});
				const d = hullPath(pts.flatMap((p, j) => circlePts(p, f.rad * L * (1 - 0.18 * (j / 6)), 12)));
				return (
					<g key={i}>
						<S d={d} fill={col.skin} sh={col.skinSh} off={[-1.5, -2]} blur={1.5} />
						{/* boğum çizgisi ve tırnak ucu */}
						<path d={`M${pts[2][0]} ${pts[2][1] - f.rad * L * 0.7} q${-sd * 0.01 * L} ${f.rad * L * 0.7} 0 ${f.rad * L * 1.4}`} fill="none" stroke={col.skinSh} strokeWidth={1} opacity={0.7} />
					</g>
				);
			})}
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

/** Tutulan eşyanın elde nasıl durduğu: grip varsa parmaklar nesneyi sarar (GripWrap). */
const GRIP: Partial<Record<HeldProp, {r: number; y: number; draw: (L: number) => React.ReactNode}>> = {
	glass: {r: GLASS.waist + 0.01, y: 0.03, draw: (L) => <TeaGlass L={L} />},
};

export const Hand: React.FC<{c: CharacterSpec; shape: HandShape; at: V2; angle: number; mirror: number; fore?: number; prop?: HeldProp; propTilt?: number}> = ({c, shape, at, angle, mirror, fore = 1, prop, propTilt = 0}) => {
	const L = c.body.handL;
	const col = c.colors;
	const grip = prop ? GRIP[prop] : undefined;
	const sp = SPECS[grip ? 'fist' : shape];
	const palm = hullPath(sp.palm.flatMap((n) => circlePts([n[0] * L, n[1] * L], n[2] * L, 14)));
	const thumb = <S d={chainPath(sp.thumb, L)} fill={col.skin} sh={col.skinSh} off={[-2, -3]} blur={2} />;
	if (grip) {
		// bileğin dünyadaki yönü (nesnenin dik çerçevesinde): parmaklar nesnenin öbür yanına sarılır
		const a = (angle * Math.PI) / 180;
		const tt = (-propTilt * Math.PI) / 180;
		const vx = Math.sin(a);
		const vy = -Math.cos(a) * fore;
		const px = vx * Math.cos(tt) - vy * Math.sin(tt);
		const sd = Math.abs(px) > 0.15 ? Math.sign(px) : mirror;
		const r = grip.r * L;
		return (
			<g transform={`translate(${at[0]} ${at[1]}) rotate(${angle}) scale(${mirror} ${fore}) translate(0 ${-0.05 * L})`}>
				{thumb}
				<S d={palm} fill={col.skin} sh={col.skinSh} off={[-4, -4]} blur={3} />
				<g transform={`translate(0 ${0.36 * L}) scale(${mirror} ${1 / fore}) rotate(${-angle + propTilt})`}>
					<g transform={`translate(${-sd * r * 0.95} ${-grip.y * L})`}>{grip.draw(L)}</g>
					<GripWrap c={c} L={L} r={r} sd={sd} />
				</g>
			</g>
		);
	}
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
		</g>
	);
};

/** Eşya çizimleri (el çerçevesinden bağımsız). glass: belin ortası (0,0); phone: ortası (0,0), back: arkası mı görünüyor. */
export const PROP_ART: Record<HeldProp | 'phone', (L: number, back?: boolean) => React.ReactNode> = {
	glass: (L) => <TeaGlass L={L} />,
	teapot: (L) => <Teapot L={L} />,
	bag: (L) => <Bag L={L * 0.72} />,
	bread: (L) => <Bread L={L} />,
	knife: (L) => <Knife L={L} />,
	phone: (L, back) =>
		back ? (
			<g transform={`translate(${-0.02 * L} ${-0.66 * L})`}>
				<PhoneBack L={L} />
			</g>
		) : (
			<g>
				<path d={rr(-0.22 * L, -0.46 * L, 0.44 * L, 0.92 * L, 0.07 * L)} fill="#1d2029" />
				<path d={rr(-0.2 * L, -0.43 * L, 0.4 * L, 0.86 * L, 0.05 * L)} fill="#9fc3f2" />
				<path d={rr(-0.2 * L, -0.43 * L, 0.4 * L, 0.86 * L, 0.05 * L)} fill="#ffffff" opacity={0.25} />
			</g>
		),
};
