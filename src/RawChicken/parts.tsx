// Çiğ tavuk videosu · ortak parçalar. Yeşil parlayan iz = tavuktan bulaşan (temsilî).
import React from 'react';

export const IZ = '#9dff3c';

/** Mutfak tahtasında bütün çiğ tavuk. (x, y) = tahtanın üst yüzeyinin ortası */
export const RawBird: React.FC<{x: number; y: number; s?: number; board?: boolean}> = ({x, y, s = 1, board = true}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<defs>
			<radialGradient id="rb-g" cx="0.42" cy="0.28" r="0.85"><stop offset="0" stopColor="#ffe6d6" /><stop offset="0.6" stopColor="#f5bfa8" /><stop offset="1" stopColor="#d98d78" /></radialGradient>
		</defs>
		{board ? <><path d="M-225 -8 L225 -8 L262 40 L-262 40 Z" fill="#dba66b" /><path d="M-262 40 L262 40 L262 62 L-262 62 Z" fill="#a8723f" /></> : null}
		<ellipse cx={0} cy={14} rx={190} ry={16} fill="#5b2b12" opacity={0.3} />
		<path d="M-178 -30 C-190 -120 -92 -188 18 -180 C120 -174 186 -112 172 -42 C164 8 90 18 -6 18 C-104 18 -170 12 -178 -30 Z" fill="url(#rb-g)" />
		<path d="M-60 -160 C-20 -120 -10 -70 -24 -20" fill="none" stroke="#cf8a74" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
		{/* kanat */}
		<path d="M-110 -96 C-60 -112 -14 -84 -24 -46 C-40 -30 -84 -40 -112 -24 C-138 -34 -142 -82 -110 -96 Z" fill="#fbd0ba" stroke="#cf8a74" strokeWidth={5} />
		{/* but */}
		<path d="M44 -8 C20 -70 74 -124 134 -108 C176 -98 178 -62 206 -66 L250 -84 C268 -92 280 -66 262 -58 L222 -36 C190 -6 118 26 44 -8 Z" fill="#fbcfb9" stroke="#cf8a74" strokeWidth={5} />
		<ellipse cx={258} cy={-72} rx={15} ry={19} fill="#fff1e4" stroke="#cfa58e" strokeWidth={4} transform="rotate(-28 258 -72)" />
		<path d="M-120 -134 Q-70 -170 -10 -166" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" opacity={0.65} />
	</g>
);

/** Parlayan el izi. (x, y) = avuç ortası, s = 1 iken yaklaşık 150 px */
export const Print: React.FC<{x: number; y: number; s?: number; rot?: number; flip?: boolean; o?: number}> = ({x, y, s = 1, rot = 0, flip, o = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`} opacity={o}>
		{[{f: IZ, w: 13, b: 0.28}, {f: IZ, w: 0, b: 1}].map((k, i) => (
			<g key={i} fill={k.f} stroke={k.f} strokeWidth={k.w} opacity={k.b}>
				<path d="M-34 -14 C-36 -30 34 -34 36 -12 C40 16 30 46 4 48 C-22 48 -34 18 -34 -14 Z" />
				{[[-28, -56, -12, 21], [-7, -68, -3, 24], [14, -64, 5, 23], [33, -48, 15, 18]].map(([cx, cy, r, h], j) => <ellipse key={j} cx={cx} cy={cy} rx={9} ry={h} transform={`rotate(${r} ${cx} ${cy})`} />)}
				<ellipse cx={-54} cy={2} rx={9} ry={21} transform="rotate(-46 -54 2)" />
			</g>
		))}
	</g>
);

export const Blob: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => (
	<g opacity={o}><circle cx={x} cy={y} r={r * 1.7} fill={IZ} opacity={0.25} /><circle cx={x} cy={y} r={r} fill={IZ} /></g>
);

/** Salata kâsesi; front = kâsenin ön yüzü (el araya girebilsin diye iki parça) */
export const Salad: React.FC<{x: number; y: number; s?: number; part: 'back' | 'front'}> = ({x, y, s = 1, part}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{part === 'back' ? (
			<>
				<ellipse cx={0} cy={-150} rx={205} ry={44} fill="#c9d6de" />
				{Array.from({length: 15}, (_, i) => {
					const a = -165 + i * 23.5;
					const yy = -158 - Math.sin(((i + 1) / 16) * Math.PI) * 52 - (i % 3) * 14;
					return <path key={i} d="M0 26 C-46 12 -44 -30 -16 -34 C-8 -56 22 -52 26 -32 C54 -24 46 16 0 26 Z" transform={`translate(${a} ${yy}) rotate(${(i * 47) % 70 - 35})`} fill={['#5fae3b', '#84c94d', '#3f8f38'][i % 3]} />;
				})}
				{[[-104, -196], [20, -226], [112, -188]].map(([a, b], i) => <g key={i}><circle cx={a} cy={b} r={31} fill="#e0402f" /><circle cx={a - 9} cy={b - 10} r={8} fill="#ff9c86" /></g>)}
			</>
		) : (
			<><path d="M-205 -150 C-200 -30 -120 0 0 0 C120 0 200 -30 205 -150 C150 -118 -150 -118 -205 -150 Z" fill="#eef4f7" /><path d="M205 -150 C200 -30 120 0 0 0 C70 -24 128 -66 140 -128 Q180 -138 205 -150 Z" fill="#b9c8d2" /></>
		)}
	</g>
);

export const Counter: React.FC<{y: number; dark?: boolean}> = ({y, dark}) => (
	<g>
		<rect y={y} width={1080} height={1920 - y} fill={dark ? '#1b1338' : '#5f8f93'} />
		<rect y={y} width={1080} height={64} fill={dark ? '#3a2a6b' : '#efe6d8'} /><rect y={y + 64} width={1080} height={16} fill={dark ? '#120b28' : '#a99d8a'} />
		{[0, 1].map((i) => <g key={i}><rect x={24 + i * 526} y={y + 116} width={506} height={900} rx={14} fill={dark ? '#241a49' : '#70a5a8'} /><rect x={i ? 590 : 440} y={y + 170} width={50} height={14} rx={7} fill={dark ? '#5a49a0' : '#f0dba8'} /></g>)}
	</g>
);
