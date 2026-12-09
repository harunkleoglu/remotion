import React from 'react';

// Tam boy, stilize karakter (yan veya arkadan). viewBox 400x1000; ayaklar y≈980.
// phase: yürüme döngüsü (radyan), stride: adım genliği (0 = duruyor)
const COL = {hair: '#241710', skin: '#c98a68', skinShade: '#a8694d', shirt: '#2b3a52', shirtShade: '#1b2536', pants: '#3a3f45', shoe: '#e6e2da'};

const Limb: React.FC<{x: number; y: number; a1: number; a2: number; l1: number; l2: number; w: number; color: string; foot?: string; hand?: string; dir?: number}> = ({x, y, a1, a2, l1, l2, w, color, foot, hand, dir = 1}) => {
	const kx = x + Math.sin(a1) * l1;
	const ky = y + Math.cos(a1) * l1;
	const ex = kx + Math.sin(a2) * l2;
	const ey = ky + Math.cos(a2) * l2;
	return (
		<g>
			<line x1={x} y1={y} x2={kx} y2={ky} stroke={color} strokeWidth={w} strokeLinecap="round" />
			<line x1={kx} y1={ky} x2={ex} y2={ey} stroke={color} strokeWidth={w * 0.88} strokeLinecap="round" />
			{foot ? <path d={`M ${ex - 18 * dir} ${ey - 4} L ${ex + 46 * dir} ${ey - 4} Q ${ex + 58 * dir} ${ey + 18} ${ex + 40 * dir} ${ey + 20} L ${ex - 20 * dir} ${ey + 20} Z`} fill={foot} /> : null}
			{hand ? <circle cx={ex} cy={ey} r={w * 0.55} fill={hand} /> : null}
		</g>
	);
};

export const Walker: React.FC<{view?: 'side' | 'back'; dir?: number; phase?: number; stride?: number; height?: number; x?: number; y?: number; rim?: string; style?: React.CSSProperties; headTurn?: number}> = ({
	view = 'side',
	dir = 1,
	phase = 0,
	stride = 1,
	height = 1000,
	x = 0,
	y = 0,
	rim,
	style,
	headTurn = 0,
}) => {
	const s = Math.sin(phase);
	const bob = Math.abs(Math.cos(phase)) * 10 * stride;
	const k = height / 1000;
	if (view === 'back') {
		const lift = (p: number) => Math.max(0, Math.sin(p)) * 26 * stride;
		return (
			<svg viewBox="0 0 400 1000" width={400 * k} height={1000 * k} style={{position: 'absolute', left: x - 200 * k, top: y - 1000 * k, overflow: 'visible', ...style}}>
				<ellipse cx={200} cy={990} rx={130} ry={16} fill="#000" opacity={0.25} />
				<g transform={`translate(0 ${-bob}) rotate(${s * 1.5 * stride} 200 520)`}>
					{/* bacaklar */}
					<rect x={142} y={500} width={58} height={470 - lift(phase)} rx={26} fill={COL.pants} />
					<rect x={200} y={500} width={58} height={470 - lift(phase + Math.PI)} rx={26} fill={COL.pants} />
					<rect x={136} y={950 - lift(phase)} width={68} height={34} rx={14} fill={COL.shoe} />
					<rect x={196} y={950 - lift(phase + Math.PI)} width={68} height={34} rx={14} fill={COL.shoe} />
					{/* kollar */}
					<rect x={92} y={200 + s * 10 * stride} width={50} height={300} rx={24} fill={COL.shirtShade} />
					<rect x={258} y={200 - s * 10 * stride} width={50} height={300} rx={24} fill={COL.shirtShade} />
					<circle cx={117} cy={505 + s * 10 * stride} r={24} fill={COL.skinShade} />
					<circle cx={283} cy={505 - s * 10 * stride} r={24} fill={COL.skinShade} />
					{/* gövde */}
					<path d="M 120 200 C 120 170, 280 170, 280 200 L 270 540 L 130 540 Z" fill={COL.shirt} />
					<rect x={176} y={150} width={48} height={50} fill={COL.skinShade} />
					{/* baş (arkadan saç) */}
					<g transform={`rotate(${headTurn * 14} 200 150)`}>
						<path d="M 132 100 C 130 20, 270 20, 268 100 C 270 140, 262 168, 248 178 L 152 178 C 138 168, 130 140, 132 100 Z" fill={COL.hair} />
						<ellipse cx={200 + headTurn * 50} cy={110} rx={14} ry={22} fill={COL.skin} opacity={Math.abs(headTurn)} />
					</g>
					{rim ? <path d="M 280 200 L 270 540 M 266 100 C 270 140, 260 170, 250 180" stroke={rim} strokeWidth={5} strokeOpacity={0.6} fill="none" /> : null}
				</g>
			</svg>
		);
	}
	const legA = s * 0.42 * stride;
	const kneeBend = (p: number) => Math.max(0, Math.sin(p - 0.8)) * 0.55 * stride;
	return (
		<svg viewBox="0 0 400 1000" width={400 * k} height={1000 * k} style={{position: 'absolute', left: x - 200 * k, top: y - 1000 * k, overflow: 'visible', ...style}}>
			<ellipse cx={200} cy={990} rx={120} ry={14} fill="#000" opacity={0.25} />
			<g transform={`translate(200 ${-bob}) scale(${dir} 1) translate(-200 0)`}>
				{/* arka bacak ve kol */}
				<Limb x={200} y={520} a1={-legA} a2={-legA - kneeBend(phase + Math.PI)} l1={230} l2={230} w={56} color="#30353a" foot={COL.shoe} />
				<Limb x={200} y={215} a1={legA * 0.8} a2={legA * 0.8 - 0.35} l1={150} l2={140} w={40} color={COL.shirtShade} hand={COL.skinShade} />
				{/* gövde */}
				<path d="M 150 200 C 150 170, 250 170, 252 200 L 250 540 L 150 540 Z" fill={COL.shirt} />
				<rect x={180} y={150} width={42} height={56} fill={COL.skinShade} />
				{/* baş */}
				<g transform={`rotate(${headTurn * 10} 200 150)`}>
					<ellipse cx={210} cy={100} rx={58} ry={70} fill={COL.skin} />
					<path d="M 146 104 C 136 30, 232 6, 270 62 C 272 80, 262 84, 250 78 C 232 70, 218 92, 214 122 C 210 154, 204 172, 188 180 C 160 182, 142 156, 146 104 Z" fill={COL.hair} />
					<circle cx={248} cy={96} r={5} fill="#2b1a10" />
					<path d="M 266 100 L 274 128 L 262 132" stroke={COL.skinShade} strokeWidth={4} fill="none" />
				</g>
				{/* ön bacak ve kol */}
				<Limb x={200} y={520} a1={legA} a2={legA - kneeBend(phase)} l1={230} l2={230} w={58} color={COL.pants} foot={COL.shoe} />
				<Limb x={200} y={215} a1={-legA * 0.8} a2={-legA * 0.8 - 0.35} l1={150} l2={140} w={42} color={COL.shirt} hand={COL.skin} />
				{rim ? <path d="M 252 200 L 250 540 M 262 70 C 272 100, 270 140, 256 160" stroke={rim} strokeWidth={5} strokeOpacity={0.55} fill="none" /> : null}
			</g>
		</svg>
	);
};
