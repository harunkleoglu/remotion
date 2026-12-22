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
export const Starch: React.FC<{x: number; y: number; s?: number; mood: Mood; k?: number; f?: number; drop?: boolean}> = ({x, y, s = 1, mood, k = 0, f = 0, drop}) => {
	const p = f * 0.32 + k * 1.7;
	const party = mood === 'parti';
	const moving = party ? 1 : 0;
	const hop = Math.abs(Math.sin(p)) * 16 * moving;
	const tilt = party ? Math.sin(p) * 13 : mood === 'don' ? (rnd(k + 1) - 0.5) * 34 : 0;
	const body = party ? '#ffe9bd' : mood === 'sira' ? '#dbe6ee' : '#bfe0f5';
	const sh = party ? '#e9b878' : mood === 'sira' ? '#9db2c4' : '#84b6da';
	const ink = party ? '#5a3018' : '#2d4258';
	const armUp = party ? [-52 - 20 * Math.sin(p * 1.3), -46 + 24 * Math.sin(p + 1)] : mood === 'don' ? [-66, -30] : [34, 34];
	const leg = party ? Math.sin(p) * 12 : mood === 'don' ? 12 : 0;
	return (
		<g transform={`translate(${x} ${y - hop * s}) scale(${s}) rotate(${tilt})`}>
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
					<circle cx={-14} cy={-17} r={5} fill={ink} />
					<circle cx={14} cy={-17} r={5} fill={ink} />
					<path d="M-24 -30 L-6 -28 M24 -30 L6 -28" stroke={ink} strokeWidth={5} strokeLinecap="round" />
					<path d="M-11 4 L11 4" stroke={ink} strokeWidth={5} strokeLinecap="round" />
				</>
			) : (
				<>
					<circle cx={-15} cy={-16} r={10} fill="#fff" />
					<circle cx={15} cy={-16} r={10} fill="#fff" />
					<circle cx={-15} cy={-16} r={4.5} fill={ink} />
					<circle cx={15} cy={-16} r={4.5} fill={ink} />
					<ellipse cx={0} cy={8} rx={7} ry={9} fill={ink} />
				</>
			)}
			{drop ? <path d={`M66 ${armUp[1] - 42} C84 ${armUp[1] - 14} 78 ${armUp[1]} 66 ${armUp[1]} C54 ${armUp[1]} 48 ${armUp[1] - 14} 66 ${armUp[1] - 42} Z`} fill="#6fc3f2" /> : null}
		</g>
	);
};
