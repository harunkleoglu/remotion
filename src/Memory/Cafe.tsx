// Kafe seti: öğleden sonra, sağdan büyük pencere ışığı. Arka plan (duvar, raflar, sarkıt lambalar, bitkiler,
// pencere dışı yeşillik) alan derinliği için bulanık çizilir; masa ve fincanlar ayrı katmanda, keskin.
import React from 'react';
import {Layer, W} from '../EvGenci/props';

export const CAFE_LIGHT = {rim: 'rgba(255,214,160,0.55)', warm: '#ffd9a8'};

const Cup: React.FC<{x: number; y: number; s: number; latte?: boolean}> = ({x, y, s, latte = true}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<ellipse cx={0} cy={36} rx={62} ry={14} fill="#000" opacity={0.25} />
		<ellipse cx={0} cy={30} rx={58} ry={13} fill="#efe9df" />
		<ellipse cx={0} cy={27} rx={50} ry={10} fill="#d9d1c4" />
		<path d="M-34 -24 C-34 10 -26 26 0 26 C26 26 34 10 34 -24 Z" fill="#f4efe7" />
		<path d="M10 -20 C30 -18 34 26 0 26 C20 20 26 0 10 -20 Z" fill="#d6cdbf" opacity={0.8} />
		<path d="M33 -12 C52 -12 52 12 30 10" fill="none" stroke="#e8e1d6" strokeWidth={7} />
		<ellipse cx={0} cy={-24} rx={34} ry={8} fill={latte ? '#b98a5e' : '#3a2418'} />
		{latte ? <path d="M-10 -24 C-6 -30 6 -30 10 -24 C6 -20 -6 -20 -10 -24 Z" fill="#f2e6d6" /> : null}
	</g>
);

const Background: React.FC<{f: number}> = ({f}) => (
	<g>
		{/* duvar: sıcak bej, sağa doğru pencere ışığıyla açılır */}
		<defs>
			<linearGradient id="cf-wall" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stopColor="#5b4233" />
				<stop offset="0.6" stopColor="#8a6a50" />
				<stop offset="1" stopColor="#c9a27a" />
			</linearGradient>
			<linearGradient id="cf-win" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#fff4dc" />
				<stop offset="1" stopColor="#ffd9a0" />
			</linearGradient>
		</defs>
		<rect x={0} y={0} width={W} height={1920} fill="url(#cf-wall)" />
		{/* pencere (sağ): dışarıda bulanık yeşillik */}
		<rect x={760} y={120} width={420} height={1000} fill="url(#cf-win)" />
		{[0, 1, 2, 3, 4, 5].map((i) => (
			<circle key={i} cx={820 + (i % 3) * 120} cy={360 + Math.floor(i / 3) * 260 + Math.sin(f / 40 + i) * 4} r={90 + (i % 2) * 40} fill={['#9fbf7a', '#c7d98f', '#86a868'][i % 3]} opacity={0.5} />
		))}
		<rect x={752} y={120} width={16} height={1000} fill="#3b2a20" />
		<rect x={952} y={120} width={12} height={1000} fill="#3b2a20" />
		<rect x={752} y={600} width={420} height={12} fill="#3b2a20" />
		{/* raflar: fincanlar ve kavanozlar */}
		{[420, 600].map((y, r) => (
			<g key={y}>
				<rect x={60} y={y} width={560} height={14} fill="#3a281e" />
				{Array.from({length: 7}, (_, i) => (
					<rect key={i} x={90 + i * 76} y={y - 60 + ((i + r) % 3) * 8} width={44} height={60 - ((i + r) % 3) * 8} rx={6} fill={['#e9dfd0', '#b5764e', '#6f8f7e', '#d9a441'][(i + r) % 4]} opacity={0.85} />
				))}
			</g>
		))}
		{/* sarkıt lambalar */}
		{[200, 520].map((x, i) => (
			<g key={x}>
				<rect x={x - 2} y={0} width={4} height={220 + i * 60} fill="#2a1d16" />
				<path d={`M${x - 60} ${260 + i * 60} L${x - 30} ${210 + i * 60} L${x + 30} ${210 + i * 60} L${x + 60} ${260 + i * 60} Z`} fill="#2f3a3a" />
				<circle cx={x} cy={270 + i * 60} r={70} fill="#ffcf86" opacity={0.35} />
				<ellipse cx={x} cy={262 + i * 60} rx={40} ry={10} fill="#fff0c8" />
			</g>
		))}
		{/* bitki (sol) */}
		{Array.from({length: 9}, (_, i) => (
			<ellipse key={i} cx={70 + Math.cos(i) * 60} cy={760 + Math.sin(i * 1.3) * 80} rx={46} ry={20} transform={`rotate(${i * 40} ${70 + Math.cos(i) * 60} ${760 + Math.sin(i * 1.3) * 80})`} fill={i % 2 ? '#4f7a4a' : '#3d6239'} />
		))}
		{/* arka masalar ve insan siluetleri */}
		<rect x={80} y={1000} width={300} height={24} rx={8} fill="#4a3024" />
		<ellipse cx={170} cy={900} rx={50} ry={60} fill="#3a2c2a" opacity={0.7} />
		<rect x={120} y={940} width={110} height={80} rx={40} fill="#4d3c3e" opacity={0.7} />
		{/* zemin */}
		<rect x={0} y={1080} width={W} height={840} fill="#3a2a22" />
		{/* pencereden zemine düşen ışık */}
		<path d="M760 1100 L1180 1100 L1180 1500 L520 1500 Z" fill="#ffd9a0" opacity={0.18} />
	</g>
);

const Table: React.FC = () => (
	<g>
		<defs>
			<linearGradient id="cf-top" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stopColor="#5e3f2c" />
				<stop offset="0.7" stopColor="#8a5f42" />
				<stop offset="1" stopColor="#b48660" />
			</linearGradient>
		</defs>
		{/* masa üstü: kameraya doğru genişleyen yamuk */}
		<path d="M120 1330 L1080 1310 L1180 1660 L-120 1680 Z" fill="url(#cf-top)" />
		<path d="M-120 1680 L1180 1660 L1180 1720 L-120 1740 Z" fill="#3e2a1d" />
		{[0, 1, 2, 3].map((i) => (
			<path key={i} d={`M${160 + i * 10} ${1350 + i * 80} C500 ${1340 + i * 80} 800 ${1330 + i * 80} 1120 ${1325 + i * 82}`} stroke="#4f3424" strokeWidth={2} fill="none" opacity={0.5} />
		))}
		{/* pencere ışığı masada */}
		<path d="M700 1320 L1080 1310 L1180 1660 L760 1670 Z" fill="#ffe2b6" opacity={0.18} />
		<Cup x={800} y={1370} s={1.15} />
		<Cup x={250} y={1560} s={1.7} latte={false} />
	</g>
);

export const Cafe: React.FC<{f: number; blur?: number; part?: 'bg' | 'table'}> = ({f, blur = 0, part = 'bg'}) =>
	part === 'table' ? (
		<Layer>
			<Table />
		</Layer>
	) : (
		<Layer blur={blur}>
			<Background f={f} />
		</Layer>
	);
