// Ekmek videosu parçaları: somun, dilim ve ekmeğin içindeki "nişasta kalabalığı".
import React from 'react';

export const rnd = (i: number, k = 1) => Math.abs((Math.sin(i * 127.1 * k + k * 311.7) * 43758.5453) % 1);

/** Somun ekmek, yandan. Merkez (0,0), genişlik ~420 */
export const Loaf: React.FC<{x: number; y: number; s?: number; rot?: number; cold?: number}> = ({x, y, s = 1, rot = 0, cold = 0}) => {
	const id = `lf${Math.round(x)}-${Math.round(y)}`;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			<defs>
				<linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#f0b562" />
					<stop offset="0.5" stopColor="#cf8238" />
					<stop offset="1" stopColor="#8a4a1e" />
				</linearGradient>
				<clipPath id={`${id}c`}>
					<path d="M-212 14 C-214 -52 -120 -96 0 -96 C120 -96 214 -52 212 14 C210 58 120 72 0 72 C-120 72 -210 58 -212 14 Z" />
				</clipPath>
			</defs>
			<path d="M-212 14 C-214 -52 -120 -96 0 -96 C120 -96 214 -52 212 14 C210 58 120 72 0 72 C-120 72 -210 58 -212 14 Z" fill={`url(#${id})`} />
			<g clipPath={`url(#${id}c)`}>
				{/* boydan çizik: kabuk açılmış, içi görünüyor */}
				<path d="M-170 -30 C-90 -84 80 -88 172 -34 C90 -46 -80 -42 -170 -30 Z" fill="#fae0ac" />
				<path d="M-170 -30 C-80 -44 90 -48 172 -34 C90 -30 -80 -26 -170 -30 Z" fill="#9c5a26" opacity={0.7} />
				{Array.from({length: 26}, (_, i) => (
					<ellipse key={i} cx={-190 + rnd(i + 1) * 380} cy={-10 + rnd(i + 1, 2) * 70} rx={3 + rnd(i, 3) * 6} ry={2.4} fill={i % 2 ? '#f6cf8e' : '#7a3f18'} opacity={0.35} />
				))}
				<rect x={-220} y={-100} width={440} height={180} fill="#a9d4ff" opacity={0.3 * cold} />
			</g>
		</g>
	);
};

export type Mood = 'parti' | 'sira' | 'don';
/** Nişasta tanesi: krem gövdeli küçük karakter. Merkez gövde ortası, boy ~150. */
export const Starch: React.FC<{x: number; y: number; s?: number; mood: Mood; k?: number; f?: number; drop?: boolean; look?: number; shades?: boolean; rot?: number}> = ({x, y, s = 1, mood, k = 0, f = 0, drop, look = 0, shades, rot = 0}) => {
	const p = f * 0.32 + k * 1.7;
	const party = mood === 'parti';
	const moving = party || mood === 'don' ? 1 : 0;
	const hop = Math.abs(Math.sin(p)) * 16 * moving;
	const tilt = moving ? Math.sin(p) * 13 : 0;
	const body = party ? '#ffe9bd' : mood === 'sira' ? '#dbe6ee' : '#bfe0f5';
	const sh = party ? '#e9b878' : mood === 'sira' ? '#9db2c4' : '#84b6da';
	const ink = party ? '#5a3018' : '#2d4258';
	const armUp = moving ? [-52 - 20 * Math.sin(p * 1.3), -46 + 24 * Math.sin(p + 1)] : [34, 34];
	const leg = moving ? Math.sin(p) * 12 : 0;
	return (
		<g transform={`translate(${x} ${y - hop * s}) scale(${s}) rotate(${tilt + rot})`}>
			<g stroke={sh} strokeWidth={11} strokeLinecap="round" fill="none">
				<path d={`M-16 50 L${-18 - leg} 82`} />
				<path d={`M16 50 L${18 + leg} 82`} />
				<path d={`M-36 4 Q${mood === 'sira' ? -46 : -62} ${mood === 'sira' ? 20 : -6} ${mood === 'sira' ? -40 : -66} ${armUp[0]}`} />
				<path d={`M36 4 Q${mood === 'sira' ? 46 : 62} ${mood === 'sira' ? 20 : -6} ${mood === 'sira' ? 40 : 66} ${armUp[1]}`} />
			</g>
			<rect x={-40} y={-58} width={80} height={116} rx={38} fill={body} />
			<path d="M14 -56 C48 -44 48 44 12 57 C30 30 30 -30 14 -56 Z" fill={sh} opacity={0.55} />
			{party ? (
				<>
					<path d="M-24 -18 Q-16 -30 -8 -18 M8 -18 Q16 -30 24 -18" stroke={ink} strokeWidth={5.5} fill="none" strokeLinecap="round" />
					<path d="M-17 -4 Q0 26 17 -4 Z" fill={ink} />
					<circle cx={-26} cy={-3} r={6} fill="#f49a78" opacity={0.7} />
					<circle cx={26} cy={-3} r={6} fill="#f49a78" opacity={0.7} />
				</>
			) : mood === 'sira' ? (
				<>
					<circle cx={-14 + look * 5} cy={-17} r={5} fill={ink} />
					<circle cx={14 + look * 5} cy={-17} r={5} fill={ink} />
					<path d="M-24 -30 L-6 -28 M24 -30 L6 -28" stroke={ink} strokeWidth={5} strokeLinecap="round" />
					<path d="M-11 4 L11 4" stroke={ink} strokeWidth={5} strokeLinecap="round" />
				</>
			) : (
				<>
					<circle cx={-15} cy={-16} r={10} fill="#fff" />
					<circle cx={15} cy={-16} r={10} fill="#fff" />
					<circle cx={-15 + look * 5} cy={-16} r={4.5} fill={ink} />
					<circle cx={15 + look * 5} cy={-16} r={4.5} fill={ink} />
					<ellipse cx={0} cy={8} rx={7} ry={9} fill={ink} />
				</>
			)}
			{shades ? <path transform={mood === 'don' ? 'translate(0 -22) rotate(-9)' : undefined} d="M-33 -27 L33 -27 L31 -12 Q18 -3 6 -13 L4 -18 L-4 -18 L-6 -13 Q-18 -3 -31 -12 Z" fill="#1b1420" /> : null}
			{drop ? <path d={`M66 ${armUp[1] - 42} C84 ${armUp[1] - 14} 78 ${armUp[1]} 66 ${armUp[1]} C54 ${armUp[1]} 48 ${armUp[1] - 14} 66 ${armUp[1] - 42} Z`} fill="#6fc3f2" /> : null}
		</g>
	);
};

const CUTS = [-212, -127, -42, 42, 127, 212];
/** Dilimlenen somun: `open[i]` i. kesiğin açıklığı (0…1). Dilimler sağa doğru ayrılır. */
export const SlicedLoaf: React.FC<{x: number; y: number; s?: number; rot?: number; open: number[]; gap?: number; uid: string}> = ({x, y, s = 1, rot = 0, open, gap = 26, uid}) => {
	let off = -(open.reduce((a, b) => a + b, 0) * gap) / 2;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			{[0, 1, 2, 3, 4].map((i) => {
				if (i > 0) off += open[i - 1] * gap;
				const o = i > 0 ? open[i - 1] : 0;
				const x0 = CUTS[i];
				const hgt = 84 * Math.sqrt(1 - (x0 / 240) ** 2);
				return (
					<g key={i} transform={`translate(${off} 0)`}>
						<clipPath id={`${uid}${i}`}><rect x={x0} y={-120} width={CUTS[i + 1] - x0 + (i < 4 && open[i] < 0.02 ? 6 : 0)} height={220} /></clipPath>
						<g clipPath={`url(#${uid}${i})`}><Loaf x={0} y={0} /></g>
						{o > 0.02 ? <ellipse cx={x0} cy={-12} rx={16 * o} ry={hgt} fill="#fbe7bf" stroke="#c07a38" strokeWidth={4} /> : null}
					</g>
				);
			})}
		</g>
	);
};

/** Önden ekmek dilimi; ~200 geniş. toast: kızarma 0…1, bite: ısırık sayısı */
export const Slice: React.FC<{x: number; y: number; s?: number; rot?: number; toast?: number; bite?: number; uid: string}> = ({x, y, s = 1, rot = 0, toast = 0, bite = 0, uid}) => {
	const d = 'M-92 -20 C-120 -80 -70 -104 0 -104 C70 -104 120 -80 92 -20 L88 82 Q86 98 68 98 L-68 98 Q-86 98 -88 82 Z';
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			<mask id={`${uid}m`}>
				<rect x={-140} y={-130} width={280} height={260} fill="#fff" />
				{bite > 0 ? <><circle cx={-34} cy={-104} r={32} /><circle cx={8} cy={-108} r={34} /><circle cx={48} cy={-98} r={30} /></> : null}
			</mask>
			<g mask={`url(#${uid}m)`}>
				<path d={d} fill="#a8622a" />
				<path d={d} transform="translate(0 -2) scale(0.87)" fill="#fbe6bb" />
				<path d={d} transform="translate(0 -2) scale(0.8)" fill="#c97b32" opacity={0.75 * toast} />
				{Array.from({length: 16}, (_, i) => <ellipse key={i} cx={-66 + rnd(i + 2) * 132} cy={-72 + rnd(i + 2, 2) * 146} rx={3 + rnd(i, 3) * 6} ry={3 + rnd(i, 4) * 3} fill={toast > 0.5 ? '#8f4d1c' : '#e2bd7f'} opacity={0.6} />)}
			</g>
		</g>
	);
};

/** Koparılmış yarım somun; side -1 sol yarı, 1 sağ yarı. (0,0) = kopma yüzünün ortası */
export const HalfLoaf: React.FC<{x: number; y: number; s?: number; rot?: number; side: -1 | 1; open: number; uid: string}> = ({x, y, s = 1, rot = 0, side, open, uid}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<clipPath id={`${uid}h`}><rect x={side < 0 ? -230 : open < 0.02 ? -4 : 0} y={-120} width={234} height={220} /></clipPath>
		<g clipPath={`url(#${uid}h)`}><Loaf x={0} y={0} /></g>
		<g transform={`scale(${open * 1.15} 1)`}>
			<path d="M0 -94 C22 -96 30 -70 46 -58 C38 -38 56 -22 48 0 C56 20 40 34 40 50 C24 58 18 72 0 70 C-20 74 -26 54 -42 50 C-38 28 -54 16 -48 -4 C-56 -24 -40 -40 -46 -58 C-30 -68 -22 -96 0 -94 Z" fill="#fff0cd" stroke="#b56f30" strokeWidth={6} />
			{Array.from({length: 20}, (_, i) => <ellipse key={i} cx={(rnd(i + 5) - 0.5) * 70} cy={-72 + rnd(i + 5, 2) * 124} rx={3 + rnd(i, 3) * 6} ry={3 + rnd(i, 4) * 6} fill="#e8c386" opacity={0.75} />)}
		</g>
	</g>
);
