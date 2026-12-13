// Kanal karakterleri: yarı gerçekçi stil (gerçek oranlar, kontursuz, yumuşak ışık-gölge).
// Birim: baş yüksekliği = 100. Başın tepesi y=0, ayak tabanı y=H. Işık sol üstten.
// Tüm karakterler bu bileşenlerle çizilir; videolarda referans olarak tekrar kullanılır.
import React from 'react';
import {CharacterSpec, Expression} from './characters';

let uid = 0;
export const resetIds = () => {
	uid = 0;
};

/** Yumuşak gölgeli parça: gölge rengi tabanı, ışıklı renk sol-üste kaydırılıp bulanıklaştırılır. */
export const S: React.FC<{d: string; fill: string; sh?: string; off?: [number, number]; blur?: number; opacity?: number}> = ({d, fill, sh, off = [-9, -7], blur = 6, opacity}) => {
	const id = `cs${uid++}`;
	const fid = `cf${uid++}`;
	if (!sh) return <path d={d} fill={fill} opacity={opacity} />;
	return (
		<g opacity={opacity}>
			<clipPath id={id}>
				<path d={d} />
			</clipPath>
			<filter id={fid} x="-30%" y="-30%" width="160%" height="160%">
				<feGaussianBlur stdDeviation={blur} />
			</filter>
			<path d={d} fill={sh} />
			<g clipPath={`url(#${id})`}>
				<path d={d} fill={fill} transform={`translate(${off[0]} ${off[1]})`} filter={`url(#${fid})`} />
			</g>
		</g>
	);
};

const rr = (x: number, y: number, w: number, h: number, r: number) =>
	`M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;

/** a→b arasında, uçları farklı genişlikte konik parça (kol, bacak) */
const taper = (a: [number, number], b: [number, number], wa: number, wb: number, bulge = 0) => {
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	const L = Math.hypot(dx, dy);
	const nx = -dy / L;
	const ny = dx / L;
	const m: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
	const wm = (wa + wb) / 2 + bulge;
	const p = (q: [number, number], w: number, s: number) => `${q[0] + nx * w * s} ${q[1] + ny * w * s}`;
	return `M${p(a, wa / 2, 1)} Q${p(m, wm / 2, 1)} ${p(b, wb / 2, 1)} A${wb / 2} ${wb / 2} 0 0 0 ${p(b, wb / 2, -1)} Q${p(m, wm / 2, -1)} ${p(a, wa / 2, -1)} Z`;
};

// ---------- yüz ----------
const Eye: React.FC<{x: number; c: CharacterSpec; e: Expression; side: 1 | -1}> = ({x, c, e, side}) => {
	const y = 50;
	const w = c.body.eyeW;
	const open = e.eyeOpen;
	const h = 5.4 * open;
	const id = `ce${uid++}`;
	const almond = `M${x - w} ${y} Q${x - w * 0.2} ${y - h * 1.45} ${x + w} ${y - 0.6} Q${x + w * 0.1} ${y + h * 1.05} ${x - w} ${y} Z`;
	const ix = x + e.look[0];
	const iy = y + e.look[1] + 0.4;
	return (
		<g transform={side === -1 ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
			<clipPath id={id}>
				<path d={almond} />
			</clipPath>
			<path d={almond} fill="#f8f4ef" />
			<g clipPath={`url(#${id})`}>
				<circle cx={side === -1 ? 2 * x - ix : ix} cy={iy} r={4.7} fill={c.colors.iris} />
				<circle cx={side === -1 ? 2 * x - ix : ix} cy={iy} r={4.7} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={0.8} />
				<circle cx={side === -1 ? 2 * x - ix : ix} cy={iy} r={2.2} fill="#120c0a" />
				<circle cx={(side === -1 ? 2 * x - ix : ix) - 1.4} cy={iy - 1.6} r={1.25} fill="#fff" />
				{/* üst kapağın gölgesi */}
				<path d={`M${x - w - 2} ${y - h * 2} H${x + w + 2} V${y - h * 0.35} Q${x} ${y - h * 1.05} ${x - w - 2} ${y - h * 0.3} Z`} fill={c.colors.skinSh} opacity={0.45} />
			</g>
			<path d={`M${x - w - 0.6} ${y + 0.3} Q${x - w * 0.2} ${y - h * 1.5} ${x + w + 0.4} ${y - 0.8}`} fill="none" stroke={c.colors.lash} strokeWidth={c.lashes ? 2.3 : 1.7} strokeLinecap="round" />
			{c.lashes ? <path d={`M${x + w} ${y - 1} l3.2 -2.4 M${x + w - 2.4} ${y - 2.8} l2.6 -2.8`} stroke={c.colors.lash} strokeWidth={1.4} strokeLinecap="round" /> : null}
			<path d={`M${x - w * 0.7} ${y + 3.6 * open} Q${x} ${y + 5.6 * open} ${x + w * 0.8} ${y + 2.4}`} fill="none" stroke={c.colors.skinSh} strokeWidth={1} opacity={0.6} />
			{/* göz kapağı çizgisi (kıvrım) */}
			<path d={`M${x - w * 0.8} ${y - h * 1.25 - 2.2} Q${x} ${y - h * 1.7 - 2.6} ${x + w * 0.9} ${y - h * 1.05 - 2}`} fill="none" stroke={c.colors.skinSh} strokeWidth={1.1} opacity={0.7} />
		</g>
	);
};

const Mouth: React.FC<{c: CharacterSpec; e: Expression}> = ({c, e}) => {
	const lip = c.colors.lip;
	const dark = '#4a1c22';
	switch (e.mouth) {
		case 'smile':
			return (
				<g>
					<path d="M-14 80 Q0 95 14 80 Q0 84.5 -14 80 Z" fill={dark} />
					<path d="M-11.5 81.6 Q0 85.4 11.5 81.6 L10.5 84 Q0 87 -10.5 84 Z" fill="#fbf7f0" />
					<path d="M-14.5 80 Q0 96.5 14.5 80" fill="none" stroke={lip} strokeWidth={2.4} strokeLinecap="round" />
					<path d="M-15.5 79 q-2 -1.5 -3 -3.5 M15.5 79 q2 -1.5 3 -3.5" stroke={c.colors.skinSh} strokeWidth={1.3} strokeLinecap="round" fill="none" />
				</g>
			);
		case 'o':
			return (
				<g>
					<ellipse cx={0} cy={84.5} rx={6} ry={7.5} fill={dark} />
					<ellipse cx={0} cy={84.5} rx={6.6} ry={8.1} fill="none" stroke={lip} strokeWidth={2.6} />
				</g>
			);
		case 'side':
			return (
				<g>
					<path d="M-9 83.5 Q1 83.8 11 79.5 Q2 86.5 -9 83.5 Z" fill={lip} />
					<path d="M-9.5 83.5 Q1 83.2 11.5 79.2" fill="none" stroke="#6a2c32" strokeWidth={1.3} strokeLinecap="round" />
				</g>
			);
		default:
			return (
				<g>
					<path d="M-11 82 Q-5 78.6 0 80.4 Q5 78.6 11 82 Q0 83.6 -11 82 Z" fill={lip} />
					<path d="M-9 82.4 Q0 89.4 9 82.4 Q0 84.2 -9 82.4 Z" fill={lip} opacity={0.82} />
					<path d="M-11.5 82 Q0 84 11.5 82" fill="none" stroke="#6a2c32" strokeWidth={1.2} strokeLinecap="round" />
				</g>
			);
	}
};

export const Head: React.FC<{c: CharacterSpec; e: Expression}> = ({c, e}) => {
	const b = c.body;
	const W = b.headW / 2;
	const col = c.colors;
	const jaw = c.jaw ?? 0.3;
	const face = `M${-W} 46 C${-W} 8 ${-W * 0.42} -3 0 -3 C${W * 0.42} -3 ${W} 8 ${W} 46 C${W} ${70 + jaw * 10} ${W * (0.3 + jaw)} 96 0 100 C${-W * (0.3 + jaw)} 96 ${-W} ${70 + jaw * 10} ${-W} 46 Z`;
	const bl = e.brows;
	return (
		<g>
			{c.hairBack ? <S d={c.hairBack} fill={col.hair} sh={col.hairSh} off={[-6, -8]} /> : null}
			{/* boyun */}
			<S d={`M${-b.neckW} 80 L${-b.neckW - 1} ${b.sh + 4} L${b.neckW + 1} ${b.sh + 4} L${b.neckW} 80 Z`} fill={col.skin} sh={col.skinSh} off={[8, -10]} />
			<path d={`M${-b.neckW} 96 Q0 112 ${b.neckW} 96 V104 Q0 118 ${-b.neckW} 104 Z`} fill={col.skinSh} opacity={0.55} />
			{/* kulaklar */}
			{[-1, 1].map((s) => (
				<g key={s}>
					<S d={ell(s * (W + 1), 54, 6.5, 12)} fill={col.skin} sh={col.skinSh} off={[-3, -2]} blur={3} />
					<path d={`M${s * (W + 1.5)} 47 q${s * 3} 7 0 14`} fill="none" stroke={col.skinSh} strokeWidth={1.3} />
				</g>
			))}
			<S d={face} fill={col.skin} sh={col.skinSh} off={[-8, -6]} blur={7} />
			{/* elmacık ve yanak */}
			<ellipse cx={-21} cy={70} rx={9} ry={5.5} fill={col.blush} opacity={e.mouth === 'smile' ? 0.4 : 0.22} />
			<ellipse cx={21} cy={70} rx={9} ry={5.5} fill={col.blush} opacity={e.mouth === 'smile' ? 0.4 : 0.22} />
			{c.freckles
				? [[-24, 64], [-19, 67], [-15, 63], [-22, 70], [15, 63], [20, 66], [24, 63], [18, 70], [-3, 62], [3, 63]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1} fill={col.skinSh} opacity={0.9} />)
				: null}
			{c.stubble ? (
				<g fill={col.hair} opacity={0.17}>
					<path d={`M${-W + 2} 62 C${-W + 4} 88 -16 101 0 101 C16 101 ${W - 4} 88 ${W - 2} 62 C${W - 8} 82 16 93 0 93 C-16 93 ${-W + 8} 82 ${-W + 2} 62 Z`} />
					<path d="M-13 77.5 Q0 73.5 13 77.5 Q0 79.5 -13 77.5 Z" />
				</g>
			) : null}
			{c.wrinkles ? (
				<g fill="none" stroke={col.skinSh} strokeWidth={1.1} opacity={0.8} strokeLinecap="round">
					<path d="M-14 73 Q-19 79 -16 88 M14 73 Q19 79 16 88" />
					<path d="M-26 54 q-3 2 -4 5 M26 54 q3 2 4 5" />
					<path d="M-12 24 q12 -3 24 0" opacity={0.5} />
				</g>
			) : null}
			{/* burun */}
			<path d="M-5 68 C-9 72 -4 76 0 75 C4 76 9 72 5 68" fill={col.skinSh} opacity={0.35} />
			<path d="M-2.5 55 C-3.5 63 -6.5 67 -5.5 71 C-4 74 -1 73.5 0 72.5" fill="none" stroke={col.skinSh} strokeWidth={1.8} strokeLinecap="round" />
			<path d="M-5.5 71.5 q-2.5 0.5 -3 -1.5 M5.5 71.5 q2.5 0.5 3 -1.5" fill="none" stroke={col.skinSh} strokeWidth={1.4} strokeLinecap="round" />
			<Eye x={-17} c={c} e={e} side={-1} />
			<Eye x={17} c={c} e={e} side={1} />
			{/* kaşlar */}
			<path d={`M-27 ${41 + bl[0]} Q-18 ${35 + bl[0] - bl[2]} -8 ${39 + bl[0] + bl[3]}`} fill="none" stroke={col.brow} strokeWidth={c.browW} strokeLinecap="round" />
			<path d={`M8 ${39 + bl[1] + bl[3]} Q18 ${35 + bl[1] - bl[2]} 27 ${41 + bl[1]}`} fill="none" stroke={col.brow} strokeWidth={c.browW} strokeLinecap="round" />
			<Mouth c={c} e={e} />
			{c.hairFront.map((d, i) => (
				<S key={i} d={d} fill={col.hair} sh={col.hairSh} off={[-6, -7]} blur={5} />
			))}
			{c.hairLines ? <path d={c.hairLines} fill="none" stroke={col.hairHi} strokeWidth={1.6} strokeLinecap="round" opacity={0.75} /> : null}
			{c.glasses ? (
				<g fill="none" stroke={c.glasses} strokeWidth={2.2}>
					<circle cx={-17} cy={51} r={12.5} fill="#ffffff" fillOpacity={0.08} />
					<circle cx={17} cy={51} r={12.5} fill="#ffffff" fillOpacity={0.08} />
					<path d={`M-4.5 50 Q0 47 4.5 50 M-29.5 49 L${-W} 47 M29.5 49 L${W} 47`} />
				</g>
			) : null}
			{c.earrings ? [-1, 1].map((s) => <circle key={s} cx={s * (W + 1)} cy={68} r={2.4} fill={c.earrings} />) : null}
		</g>
	);
};

// ---------- beden ----------
const Hand: React.FC<{x: number; y: number; s: 1 | -1; c: CharacterSpec}> = ({x, y, s, c}) => {
	const L = c.body.handL;
	const col = c.colors;
	const w = L * 0.36;
	const d = `M${-w / 2} 0 C${-w / 2 - 2} ${L * 0.4} ${-w / 2 + 1} ${L * 0.85} ${-w * 0.1} ${L} C${w * 0.2} ${L + 2} ${w / 2} ${L * 0.85} ${w / 2 + 1} ${L * 0.45} C${w / 2 + 2} ${L * 0.2} ${w / 2} 0 ${w / 2} 0 Z`;
	const thumb = `M${-w * 0.45} ${L * 0.18} C${-w * 0.95} ${L * 0.35} ${-w * 0.85} ${L * 0.62} ${-w * 0.55} ${L * 0.66} C${-w * 0.4} ${L * 0.58} ${-w * 0.35} ${L * 0.4} ${-w * 0.3} ${L * 0.3} Z`;
	return (
		<g transform={`translate(${x} ${y}) scale(${s} 1) rotate(${-4})`}>
			<S d={d} fill={col.skin} sh={col.skinSh} off={[-4, -4]} blur={3} />
			<S d={thumb} fill={col.skin} sh={col.skinSh} off={[2, -3]} blur={2} />
			<path d={`M${-w * 0.05} ${L * 0.55} V${L * 0.92} M${w * 0.22} ${L * 0.52} V${L * 0.86}`} stroke={col.skinSh} strokeWidth={1.1} opacity={0.8} />
		</g>
	);
};

export const Figure: React.FC<{c: CharacterSpec; e: Expression}> = ({c, e}) => {
	const b = c.body;
	const col = c.colors;
	const ax = b.ankleX;
	// alt giysi
	const pants = `M${-b.waistW} ${b.waist} L${b.waistW} ${b.waist} Q${b.hipW + 2} ${b.hip - 30} ${b.hipW} ${b.hip} Q${ax + b.kneeW / 2 + 6} ${(b.hip + b.knee) / 2} ${ax + b.kneeW / 2} ${b.knee} L${ax + b.ankleW / 2} ${b.ankle} L${ax - b.ankleW / 2} ${b.ankle} L${ax - b.kneeW / 2} ${b.knee} Q${4} ${(b.crotch + b.knee) / 2} ${2} ${b.crotch} L${-2} ${b.crotch} Q${-4} ${(b.crotch + b.knee) / 2} ${-ax + b.kneeW / 2} ${b.knee} L${-ax + b.ankleW / 2} ${b.ankle} L${-ax - b.ankleW / 2} ${b.ankle} L${-ax - b.kneeW / 2} ${b.knee} Q${-ax - b.kneeW / 2 - 6} ${(b.hip + b.knee) / 2} ${-b.hipW} ${b.hip} Q${-b.hipW - 2} ${b.hip - 30} ${-b.waistW} ${b.waist} Z`;
	const skirtHem = c.skirt ?? 0;
	const skirt = `M${-b.waistW} ${b.waist} L${b.waistW} ${b.waist} Q${b.hipW + 8} ${b.hip} ${b.hipW + 26} ${skirtHem} Q0 ${skirtHem + 12} ${-b.hipW - 26} ${skirtHem} Q${-b.hipW - 8} ${b.hip} ${-b.waistW} ${b.waist} Z`;
	// üst giysi
	const nk = b.neckW + 5;
	const hemW = b.hipW + 4;
	const torso = `M${-nk} ${b.sh - 6} Q${-b.shW * 0.62} ${b.sh - 5} ${-b.shW} ${b.sh + 16} Q${-b.shW - 4} ${b.sh + 34} ${-b.shW + 10} ${b.arm} Q${-b.waistW - 8} ${(b.arm + b.waist) / 2} ${-b.waistW - 2} ${b.waist} Q${-hemW - 2} ${(b.waist + b.hem) / 2} ${-hemW} ${b.hem} Q0 ${b.hem + 7} ${hemW} ${b.hem} Q${hemW + 2} ${(b.waist + b.hem) / 2} ${b.waistW + 2} ${b.waist} Q${b.waistW + 8} ${(b.arm + b.waist) / 2} ${b.shW - 10} ${b.arm} Q${b.shW + 4} ${b.sh + 34} ${b.shW} ${b.sh + 16} Q${b.shW * 0.62} ${b.sh - 5} ${nk} ${b.sh - 6} Q0 ${b.sh + 10} ${-nk} ${b.sh - 6} Z`;
	const shJ: [number, number] = [b.shW - 16, b.sh + 22];
	const wrist: [number, number] = [b.hipW + b.armOut, b.crotch - 8];
	const elbow: [number, number] = [b.shW - 4 + b.armOut * 0.4, b.waist - 6];
	const legsBelow = c.skirt ? (
		<>
			<S d={taper([-ax, skirtHem - 10], [-ax, b.ankle], 30, 22)} fill={col.legs ?? col.skin} sh={col.legsSh ?? col.skinSh} />
			<S d={taper([ax, skirtHem - 10], [ax, b.ankle], 30, 22)} fill={col.legs ?? col.skin} sh={col.legsSh ?? col.skinSh} />
		</>
	) : null;
	return (
		<g>
			{c.hood ? <S d={`M${-b.shW * 0.62} ${b.sh - 2} Q0 ${b.sh - 34} ${b.shW * 0.62} ${b.sh - 2} Q0 ${b.sh + 18} ${-b.shW * 0.62} ${b.sh - 2} Z`} fill={col.topSh} /> : null}
			{legsBelow}
			{c.skirt ? null : <S d={pants} fill={col.bottom} sh={col.bottomSh} off={[-12, -8]} blur={8} />}
			{c.skirt ? null : (
				<g fill="none" stroke={col.bottomSh} strokeWidth={1.6} opacity={0.9}>
					<path d={`M${ax * 0.4} ${b.knee - 40} q8 6 14 2 M${-ax * 0.4} ${b.knee - 40} q-8 6 -14 2`} />
					{c.seams ? <path d={`M${-b.waistW + 10} ${b.waist + 10} Q${-b.waistW + 30} ${b.waist + 34} ${-b.waistW + 34} ${b.waist + 8} M${b.waistW - 10} ${b.waist + 10} Q${b.waistW - 30} ${b.waist + 34} ${b.waistW - 34} ${b.waist + 8}`} stroke={c.seams} strokeDasharray="3 3" /> : null}
				</g>
			)}
			{c.skirt ? <S d={skirt} fill={col.bottom} sh={col.bottomSh} off={[-14, -8]} blur={9} /> : null}
			{c.skirt ? <path d={`M${-b.hipW * 0.5} ${b.hip + 20} Q${-b.hipW * 0.55} ${skirtHem - 60} ${-b.hipW * 0.6} ${skirtHem} M${b.hipW * 0.4} ${b.hip + 30} Q${b.hipW * 0.45} ${skirtHem - 60} ${b.hipW * 0.5} ${skirtHem + 2}`} fill="none" stroke={col.bottomSh} strokeWidth={1.8} /> : null}
			{/* ayakkabılar */}
			{[-1, 1].map((s) => (
				<g key={s}>
					<S d={rr(s * ax - b.shoeW / 2 + s * 4, b.H - 34, b.shoeW, 34, 15)} fill={col.shoe} sh={col.shoeSh} off={[-5, -5]} blur={3} />
					{c.sneakers ? <path d={rr(s * ax - b.shoeW / 2 + s * 4, b.H - 7, b.shoeW, 7, 3.5)} fill={col.sole} /> : null}
				</g>
			))}
			{/* gövde */}
			<S d={torso} fill={col.top} sh={col.topSh} off={[-14, -9]} blur={9} />
			{c.inner ? <S d={`M${-nk + 4} ${b.sh - 4} Q0 ${b.sh + 14} ${nk - 4} ${b.sh - 4} L${b.waistW * 0.32} ${b.hem} Q0 ${b.hem + 6} ${-b.waistW * 0.32} ${b.hem} Z`} fill={c.inner} sh={col.innerSh} off={[-4, -4]} /> : null}
			{c.inner ? [0, 1, 2, 3].map((k) => <circle key={k} cx={b.waistW * 0.34 + 2} cy={b.sh + 50 + k * 46} r={2.6} fill={col.topSh} />) : null}
			{c.hood ? (
				<g>
					<path d={rr(-b.waistW * 0.72, b.waist - 22, b.waistW * 1.44, 56, 12)} fill={col.topSh} opacity={0.55} />
					<path d={`M-8 ${b.sh + 6} v46 M8 ${b.sh + 6} v40`} stroke={col.sole} strokeWidth={2.2} strokeLinecap="round" />
				</g>
			) : null}
			{c.rib ? <path d={`M${-hemW} ${b.hem - 12} Q0 ${b.hem - 5} ${hemW} ${b.hem - 12} L${hemW} ${b.hem} Q0 ${b.hem + 7} ${-hemW} ${b.hem} Z`} fill={col.topSh} opacity={0.7} /> : null}
			<path d={`M${-b.waistW + 8} ${b.arm + 30} Q${-b.waistW + 18} ${b.waist - 20} ${-b.waistW + 10} ${b.waist + 16} M${b.waistW - 12} ${b.arm + 50} Q${b.waistW - 22} ${b.waist - 10} ${b.waistW - 14} ${b.waist + 20}`} fill="none" stroke={col.topSh} strokeWidth={1.6} opacity={0.8} />
			{/* kollar ve eller */}
			{[-1, 1].map((s) => {
				const sj: [number, number] = [s * shJ[0], shJ[1]];
				const el: [number, number] = [s * elbow[0], elbow[1]];
				const wr: [number, number] = [s * wrist[0], wrist[1]];
				return (
					<g key={s}>
						<Hand x={wr[0]} y={wr[1] - 2} s={s as 1 | -1} c={c} />
						<S d={taper(sj, el, b.armW, b.armW * 0.84, 2)} fill={col.top} sh={col.topSh} off={[-6 * s, -6]} blur={5} />
						<S d={taper(el, wr, b.armW * 0.84, b.armW * 0.7, 1)} fill={col.top} sh={col.topSh} off={[-6 * s, -6]} blur={5} />
						{c.rib ? <path d={taper([wr[0] - (wr[0] - el[0]) * 0.12, wr[1] - (wr[1] - el[1]) * 0.12], wr, b.armW * 0.72, b.armW * 0.7)} fill={col.topSh} opacity={0.65} /> : null}
					</g>
				);
			})}
			<Head c={c} e={e} />
		</g>
	);
};
