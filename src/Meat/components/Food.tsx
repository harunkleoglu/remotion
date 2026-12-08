import React, {useId} from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';

const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, '');
const mix = (a: string, b: string, t: number) => {
	const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
	const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
	return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};

// ---------------- Yemek reklamı arka planı ----------------
export const Studio: React.FC<{warm?: number}> = ({warm = 1}) => (
	<AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 45%, #2b2421 0%, #141110 55%, #070606 100%)'}}>
		<AbsoluteFill style={{background: `radial-gradient(50% 30% at 20% 10%, rgba(255,190,120,${0.25 * warm}), rgba(0,0,0,0) 70%)`}} />
		{/* arduvaz servis tahtası dokusu */}
		<AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(100deg, rgba(255,255,255,0.018) 0 3px, transparent 3px 9px)'}} />
	</AbsoluteFill>
);

// Buhar: yükselen, bulanık beyaz kıvrımlar
export const Steam: React.FC<{x: number; y: number; w?: number; count?: number; seed?: string; opacity?: number}> = ({x, y, w = 300, count = 7, seed = 's', opacity = 0.35}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: x - w / 2, top: y - 500, width: w, height: 500, pointerEvents: 'none'}}>
			{new Array(count).fill(0).map((_, i) => {
				const life = 70 + random(`${seed}l${i}`) * 40;
				const p = ((frame + random(`${seed}o${i}`) * life) % life) / life;
				const sx = random(`${seed}x${i}`) * w;
				const sway = Math.sin(p * 4 + i) * 30;
				const size = 60 + p * 140;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: sx + sway - size / 2,
							top: 480 - p * 480 - size / 2,
							width: size,
							height: size * 1.4,
							borderRadius: '50%',
							background: 'radial-gradient(circle, rgba(255,255,255,0.9), rgba(255,255,255,0) 70%)',
							opacity: Math.sin(p * Math.PI) * opacity,
							filter: 'blur(14px)',
						}}
					/>
				);
			})}
		</div>
	);
};

// ---------------- Kesitler ----------------
const STEAK_PATH = 'M 30 130 C 30 80, 120 62, 300 64 C 480 66, 575 90, 572 150 L 568 230 C 565 275, 480 292, 300 290 C 120 288, 34 270, 32 222 Z';

// Bifteğin kesiti: kızarmış dış kabuk, pişmiş gri bant, pembe iç kısım, mermerleşme.
export const SteakSlice: React.FC<{width: number; pink?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({width, pink = 1, style, children}) => {
	const id = useUid();
	const core = mix('#a8705a', '#d4535e', pink);
	const core2 = mix('#8d5a47', '#b23c48', pink);
	return (
		<svg viewBox="0 0 600 330" width={width} style={{overflow: 'visible', ...style}}>
			<defs>
				<radialGradient id={`${id}core`} cx="50%" cy="52%" r="55%">
					<stop offset="0%" stopColor={core} />
					<stop offset="70%" stopColor={core2} />
					<stop offset="100%" stopColor="#7a4a3a" />
				</radialGradient>
				<linearGradient id={`${id}crust`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#5a2e17" />
					<stop offset="50%" stopColor="#3a1c0e" />
					<stop offset="100%" stopColor="#24110a" />
				</linearGradient>
				<linearGradient id={`${id}top`} x1="0" y1="0" x2="1" y2="0">
					<stop offset="0%" stopColor="#6b3519" />
					<stop offset="50%" stopColor="#8a4a22" />
					<stop offset="100%" stopColor="#4d2410" />
				</linearGradient>
				<clipPath id={`${id}clip`}>
					<path d={STEAK_PATH} />
				</clipPath>
				<filter id={`${id}soft`}>
					<feGaussianBlur stdDeviation="3" />
				</filter>
			</defs>
			{/* üst yüzey (perspektif) + ızgara izleri */}
			<path d="M 40 120 C 60 40, 200 20, 320 22 C 470 24, 560 50, 566 120 C 480 80, 140 80, 40 120 Z" fill={`url(#${id}top)`} />
			{[0, 1, 2, 3, 4].map((i) => (
				<path key={i} d={`M ${110 + i * 90} 42 L ${70 + i * 90} 96`} stroke="#1c0c05" strokeWidth={12} strokeLinecap="round" opacity={0.75} />
			))}
			<path d="M 120 46 C 240 30, 420 34, 520 60" stroke="#fff" strokeOpacity={0.25} strokeWidth={4} fill="none" />
			{/* kesit */}
			<path d={STEAK_PATH} fill={`url(#${id}crust)`} />
			<g clipPath={`url(#${id}clip)`}>
				<path d={STEAK_PATH} fill="#8e5d4a" transform="translate(300 177) scale(0.95 0.86) translate(-300 -177)" />
				<path d={STEAK_PATH} fill={`url(#${id}core)`} transform="translate(300 177) scale(0.89 0.72) translate(-300 -177)" filter={`url(#${id}soft)`} />
				{/* lif dokusu */}
				{new Array(26).fill(0).map((_, i) => (
					<path key={i} d={`M ${40 + i * 21} 80 C ${50 + i * 21} 150, ${30 + i * 21} 210, ${44 + i * 21} 290`} stroke="#000" strokeOpacity={0.07} strokeWidth={2} fill="none" />
				))}
				{/* mermerleşme */}
				<path d="M 120 150 C 180 140, 210 175, 260 165 C 300 158, 330 190, 380 182" stroke="#f3dccb" strokeOpacity={0.55} strokeWidth={4} fill="none" />
				<path d="M 300 230 C 340 220, 390 245, 450 232" stroke="#f3dccb" strokeOpacity={0.45} strokeWidth={3} fill="none" />
				{/* yağ kenarı */}
				<path d="M 36 160 C 30 210, 40 250, 70 270" stroke="#e9cfa8" strokeWidth={16} fill="none" opacity={0.8} />
				{/* ıslak parlaklık */}
				<ellipse cx={240} cy={150} rx={120} ry={22} fill="#fff" opacity={0.16} filter={`url(#${id}soft)`} />
				<ellipse cx={360} cy={210} rx={60} ry={10} fill="#fff" opacity={0.12} filter={`url(#${id}soft)`} />
			</g>
			<path d={STEAK_PATH} fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={3} />
			{children}
		</svg>
	);
};

// Köfte kesiti: kıyma dokusu (rastgele parçacıklar) ve kabuk
export const PATTY_PATH = 'M 40 118 C 40 70, 140 60, 300 60 C 460 60, 560 70, 560 118 L 560 176 C 560 222, 460 232, 300 232 C 140 232, 40 222, 40 176 Z';
export const PattySlice: React.FC<{width: number; pink?: number; style?: React.CSSProperties; children?: React.ReactNode; texture?: boolean}> = ({
	width,
	pink = 1,
	style,
	children,
	texture = true,
}) => {
	const id = useUid();
	const pinks = ['#c4505c', '#b0404d', '#cc6670', '#a3394a', '#bd5a62'];
	const browns = ['#8a5a45', '#7a4b39', '#9b6a52', '#6e4232', '#a27258'];
	const blobs: React.ReactNode[] = [];
	if (texture)
		for (let i = 0; i < 420; i++) {
			const x = 50 + random(`px${i}`) * 500;
			const y = 70 + random(`py${i}`) * 155;
			const r = 4 + random(`pr${i}`) * 9;
			const k = Math.floor(random(`pc${i}`) * 5);
			// kenarlara yakın parçalar daha pişmiş
			const edge = Math.min(1, Math.min(y - 64, 230 - y) / 40, Math.min(x - 44, 556 - x) / 40);
			const c = mix(browns[k], pinks[k], Math.max(0, Math.min(1, pink * edge)));
			const isFat = random(`pf${i}`) > 0.975;
			blobs.push(<ellipse key={i} cx={x} cy={y} rx={r} ry={r * (0.6 + random(`pe${i}`) * 0.5)} fill={isFat ? '#e9cfc2' : c} opacity={0.85} transform={`rotate(${random(`pt${i}`) * 180} ${x} ${y})`} />);
		}
	return (
		<svg viewBox="0 0 600 300" width={width} style={{overflow: 'visible', ...style}}>
			<defs>
				<clipPath id={`${id}clip`}>
					<path d={PATTY_PATH} />
				</clipPath>
				<linearGradient id={`${id}top`} x1="0" y1="0" x2="1" y2="0">
					<stop offset="0%" stopColor="#4a2412" />
					<stop offset="50%" stopColor="#6e3819" />
					<stop offset="100%" stopColor="#3a1b0c" />
				</linearGradient>
				<radialGradient id={`${id}base`} cx="50%" cy="50%" r="60%">
					<stop offset="0%" stopColor={mix('#8a5a45', '#c9505d', pink)} />
					<stop offset="100%" stopColor="#6b4030" />
				</radialGradient>
			</defs>
			{/* üst yüzey (kabuk dokulu) */}
			<path d="M 46 112 C 70 40, 200 26, 300 26 C 420 26, 540 40, 556 112 C 460 80, 140 80, 46 112 Z" fill={`url(#${id}top)`} />
			{new Array(40).fill(0).map((_, i) => (
				<circle key={i} cx={80 + random(`tc${i}`) * 440} cy={40 + random(`td${i}`) * 50} r={2 + random(`te${i}`) * 4} fill="#1f0d05" opacity={0.6} />
			))}
			<path d={PATTY_PATH} fill="#2c140a" />
			<g clipPath={`url(#${id}clip)`}>
				<path d={PATTY_PATH} fill={`url(#${id}base)`} transform="translate(300 146) scale(0.96 0.88) translate(-300 -146)" />
				{blobs}
				{/* hava boşlukları */}
				{new Array(30).fill(0).map((_, i) => (
					<ellipse key={i} cx={70 + random(`hx${i}`) * 460} cy={85 + random(`hy${i}`) * 125} rx={2 + random(`hr${i}`) * 4} ry={1.5 + random(`hs${i}`) * 2} fill="#2a120a" opacity={0.7} />
				))}
				<ellipse cx={260} cy={120} rx={160} ry={16} fill="#fff" opacity={0.1} />
			</g>
			{children}
		</svg>
	);
};

// ---------------- Üstten görünüm: biftek / köfte ----------------
const STEAK_TOP = 'M 40 170 C 30 80, 140 30, 260 40 C 380 50, 470 90, 465 180 C 460 270, 360 320, 240 312 C 120 304, 48 260, 40 170 Z';
export const SteakTop: React.FC<{width: number; sear?: number; style?: React.CSSProperties}> = ({width, sear = 0, style}) => {
	const id = useUid();
	return (
		<svg viewBox="0 0 500 340" width={width} style={{overflow: 'visible', ...style}}>
			<defs>
				<radialGradient id={`${id}raw`} cx="45%" cy="45%" r="60%">
					<stop offset="0%" stopColor="#c5303c" />
					<stop offset="70%" stopColor="#9a1f2b" />
					<stop offset="100%" stopColor="#6e141d" />
				</radialGradient>
				<radialGradient id={`${id}sear`} cx="45%" cy="45%" r="60%">
					<stop offset="0%" stopColor="#8a4a22" />
					<stop offset="100%" stopColor="#4a220e" />
				</radialGradient>
				<clipPath id={`${id}c`}>
					<path d={STEAK_TOP} />
				</clipPath>
			</defs>
			<path d={STEAK_TOP} fill={`url(#${id}raw)`} />
			<g clipPath={`url(#${id}c)`}>
				{/* yağ kapağı */}
				<path d="M 30 150 C 40 70, 130 26, 250 32" stroke="#f1e0c8" strokeWidth={34} fill="none" />
				{/* mermerleşme */}
				{['M 110 160 C 160 140, 200 190, 260 170 C 310 152, 340 200, 400 190', 'M 150 240 C 200 225, 250 260, 320 245', 'M 200 100 C 240 95, 270 120, 330 110'].map((d) => (
					<path key={d} d={d} stroke="#f4dfd0" strokeOpacity={0.6} strokeWidth={4} fill="none" />
				))}
				<path d={STEAK_TOP} fill={`url(#${id}sear)`} opacity={sear * 0.95} />
				{[0, 1, 2, 3].map((i) => (
					<path key={i} d={`M ${90 + i * 100} 30 L ${20 + i * 100} 320`} stroke="#1a0b04" strokeWidth={16} opacity={Math.max(0, sear - 0.4) * 1.4} strokeLinecap="round" />
				))}
				<ellipse cx={210} cy={130} rx={140} ry={40} fill="#fff" opacity={0.14} />
			</g>
		</svg>
	);
};

export const PattyTop: React.FC<{width: number; sear?: number; style?: React.CSSProperties}> = ({width, sear = 0, style}) => {
	const id = useUid();
	const blobs: React.ReactNode[] = [];
	for (let i = 0; i < 320; i++) {
		const a = random(`ta${i}`) * Math.PI * 2;
		const rr = Math.sqrt(random(`tr${i}`)) * 170;
		const x = 200 + Math.cos(a) * rr;
		const y = 200 + Math.sin(a) * rr;
		const fat = random(`tf${i}`) > 0.96;
		const col = fat ? '#ead0c4' : ['#b8404f', '#a3323f', '#c75866', '#952a37'][Math.floor(random(`tk${i}`) * 4)];
		blobs.push(<ellipse key={i} cx={x} cy={y} rx={5 + random(`ts${i}`) * 7} ry={4 + random(`tq${i}`) * 5} fill={col} transform={`rotate(${random(`tz${i}`) * 180} ${x} ${y})`} />);
	}
	return (
		<svg viewBox="0 0 400 400" width={width} style={{overflow: 'visible', ...style}}>
			<defs>
				<clipPath id={`${id}c`}>
					<circle cx={200} cy={200} r={180} />
				</clipPath>
				<radialGradient id={`${id}sear`} cx="45%" cy="45%" r="60%">
					<stop offset="0%" stopColor="#7a3f1c" />
					<stop offset="100%" stopColor="#3f1c0b" />
				</radialGradient>
			</defs>
			<circle cx={200} cy={200} r={180} fill="#b23847" />
			<g clipPath={`url(#${id}c)`}>
				{blobs}
				<circle cx={200} cy={200} r={180} fill={`url(#${id}sear)`} opacity={sear * 0.92} />
				{new Array(60).fill(0).map((_, i) => (
					<circle key={i} cx={30 + random(`cc${i}`) * 340} cy={30 + random(`cd${i}`) * 340} r={2 + random(`ce${i}`) * 5} fill="#1a0b04" opacity={sear * 0.7} />
				))}
				<ellipse cx={160} cy={140} rx={110} ry={40} fill="#fff" opacity={0.13} />
			</g>
			<circle cx={200} cy={200} r={180} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={6} />
		</svg>
	);
};

// Büyük çiğ et parçası (kasap tezgâhı); `split` 0..1 iki parçaya ayrılma
export const BeefChunk: React.FC<{width: number; split?: number; style?: React.CSSProperties}> = ({width, split = 0, style}) => {
	const id = useUid();
	const half = (side: 'l' | 'r') => (
		<g transform={`translate(${(side === 'l' ? -1 : 1) * split * 70} 0) rotate(${(side === 'l' ? -1 : 1) * split * 4} 350 220)`} clipPath={`url(#${id}${side})`}>
			<path d="M 40 200 C 30 110, 160 50, 350 50 C 540 50, 670 110, 660 210 C 650 320, 520 380, 350 380 C 180 380, 50 300, 40 200 Z" fill={`url(#${id}raw)`} />
			<path d="M 50 170 C 80 80, 220 46, 360 50 C 500 54, 620 90, 655 170" stroke="#f1e0c8" strokeWidth={46} fill="none" />
			{['M 140 210 C 210 190, 260 240, 340 220 C 400 205, 450 250, 540 235', 'M 180 300 C 250 285, 310 320, 400 300', 'M 230 150 C 300 140, 340 170, 430 160'].map((d) => (
				<path key={d} d={d} stroke="#f4dfd0" strokeOpacity={0.55} strokeWidth={5} fill="none" />
			))}
			<ellipse cx={300} cy={170} rx={200} ry={50} fill="#fff" opacity={0.12} />
		</g>
	);
	return (
		<svg viewBox="0 0 700 420" width={width} style={{overflow: 'visible', ...style}}>
			<defs>
				<radialGradient id={`${id}raw`} cx="45%" cy="45%" r="60%">
					<stop offset="0%" stopColor="#c5303c" />
					<stop offset="70%" stopColor="#9a1f2b" />
					<stop offset="100%" stopColor="#6e141d" />
				</radialGradient>
				<clipPath id={`${id}l`}>
					<rect x={-100} y={-100} width={450} height={700} />
				</clipPath>
				<clipPath id={`${id}r`}>
					<rect x={350} y={-100} width={500} height={700} />
				</clipPath>
			</defs>
			{half('l')}
			{half('r')}
			{split > 0 ? (
				<>
					<rect x={350 - split * 70 - 6} y={50} width={12} height={330} fill="#8e1d28" opacity={Math.min(1, split * 3)} />
					<rect x={350 + split * 70 - 6} y={50} width={12} height={330} fill="#8e1d28" opacity={Math.min(1, split * 3)} />
				</>
			) : null}
		</svg>
	);
};

// ---------------- Bakteri (temsili) ----------------
// E. coli gibi çubuk biçimli; `alive` 0 → ölü (gri, büzüşmüş)
export const Bacterium: React.FC<{x: number; y: number; size?: number; angle?: number; alive?: number; seed?: number; glow?: boolean}> = ({
	x,
	y,
	size = 1,
	angle = 0,
	alive = 1,
	seed = 0,
	glow = true,
}) => {
	const frame = useCurrentFrame();
	const wig = alive * Math.sin(frame / 5 + seed) * 6;
	const col = alive > 0.5 ? '#6fe3c1' : '#9a9a9a';
	const dark = alive > 0.5 ? '#1f8f74' : '#555';
	return (
		<g transform={`translate(${x} ${y}) rotate(${angle + wig}) scale(${size * (0.75 + 0.25 * alive)})`} opacity={0.35 + 0.65 * alive}>
			{[0, 1, 2].map((i) => (
				<path key={i} d={`M -22 ${-4 + i * 4} C -34 ${-10 + i * 6 + wig}, -42 ${4 + i * 4 - wig}, -54 ${-2 + i * 6}`} stroke={col} strokeOpacity={0.6} strokeWidth={1.4} fill="none" />
			))}
			{glow ? <rect x={-26} y={-12} width={52} height={24} rx={12} fill={col} opacity={0.25 * alive} style={{filter: 'blur(5px)'}} /> : null}
			<rect x={-22} y={-9} width={44} height={18} rx={9} fill={col} stroke={dark} strokeWidth={2} />
			<rect x={-16} y={-5} width={20} height={5} rx={2.5} fill="#fff" opacity={0.45} />
		</g>
	);
};

// ---------------- Kıyma makinesi ----------------
export const Grinder: React.FC<{extrude?: number; shake?: number; feed?: number}> = ({extrude = 0, shake = 0, feed = 0}) => {
	const frame = useCurrentFrame();
	const id = useUid();
	const j = shake * Math.sin(frame * 2.3) * 2;
	return (
		<svg viewBox="0 0 900 760" width={1000} style={{overflow: 'visible'}}>
			<defs>
				<linearGradient id={`${id}steel`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#f2f5f8" />
					<stop offset="35%" stopColor="#a9b2bd" />
					<stop offset="60%" stopColor="#e3e8ee" />
					<stop offset="100%" stopColor="#6c7581" />
				</linearGradient>
				<linearGradient id={`${id}body`} x1="0" y1="0" x2="1" y2="0">
					<stop offset="0%" stopColor="#3a3f47" />
					<stop offset="50%" stopColor="#6a727e" />
					<stop offset="100%" stopColor="#2a2e34" />
				</linearGradient>
			</defs>
			<g transform={`translate(${j} ${j * 0.5})`}>
				{/* motor gövdesi */}
				<rect x={40} y={300} width={360} height={300} rx={40} fill={`url(#${id}body)`} />
				<rect x={60} y={600} width={460} height={40} rx={12} fill="#22262c" />
				{/* hazne */}
				<path d="M 380 120 L 640 120 L 580 260 L 440 260 Z" fill={`url(#${id}steel)`} />
				<rect x={470} y={250} width={80} height={60} fill={`url(#${id}steel)`} />
				{/* hazneye giren et */}
				<g transform={`translate(0 ${feed * 120})`} clipPath="none">
					<path d="M 430 40 C 470 0, 560 0, 600 40 C 620 80, 600 120, 560 130 L 460 130 C 420 120, 410 80, 430 40 Z" fill="#b8303c" opacity={1 - feed * 0.8} />
					<path d="M 440 50 C 480 30, 540 30, 590 50" stroke="#f1e0c8" strokeWidth={14} fill="none" opacity={1 - feed * 0.8} />
				</g>
				{/* helezon borusu */}
				<rect x={380} y={300} width={380} height={130} rx={20} fill={`url(#${id}steel)`} />
				{/* halka somun + delikli ayna */}
				<rect x={740} y={280} width={60} height={170} rx={14} fill="#c9d0d8" stroke="#7f8893" strokeWidth={4} />
				{/* çıkan kıyma şeritleri */}
				{new Array(9).fill(0).map((_, i) => {
					const yy = 300 + i * 17;
					const len = extrude * (120 + (i % 3) * 30);
					const droop = extrude * (40 + i * 6);
					return <path key={i} d={`M 800 ${yy} C ${800 + len * 0.5} ${yy + 4}, ${800 + len * 0.8} ${yy + droop * 0.5}, ${800 + len} ${yy + droop}`} stroke={i % 2 ? '#d0566a' : '#b8404f'} strokeWidth={14} strokeLinecap="round" fill="none" />;
				})}
				{/* kase */}
				<path d="M 700 600 C 720 690, 880 690, 900 600 Z" fill="#dfe5ea" opacity={0.9} />
				<ellipse cx={800} cy={600} rx={100} ry={16} fill="#b8404f" opacity={Math.min(1, extrude * 1.5)} />
				<path d="M 120 380 L 340 380" stroke="#ff4d5e" strokeWidth={6} opacity={0.6 + 0.4 * Math.sin(frame / 3)} />
			</g>
		</svg>
	);
};

// Kıyma makinesinin delikli aynası (önden makro), şeritler kameraya doğru çıkar
export const GrinderPlate: React.FC<{extrude: number}> = ({extrude}) => {
	const frame = useCurrentFrame();
	const holes: React.ReactNode[] = [];
	const strands: React.ReactNode[] = [];
	let k = 0;
	for (let row = -5; row <= 5; row++) {
		for (let col = -5; col <= 5; col++) {
			const x = 540 + col * 74 + (row % 2 ? 37 : 0);
			const y = 960 + row * 64;
			if (Math.hypot(x - 540, y - 960) > 380 || Math.hypot(x - 540, y - 960) < 70) continue;
			k++;
			holes.push(<circle key={`h${k}`} cx={x} cy={y} r={24} fill="#0a0b0d" />);
			const e = Math.max(0, extrude - (k % 7) * 0.02);
			const grow = 1 + e * 0.9 + 0.05 * Math.sin(frame / 3 + k);
			const drop = e * (60 + (k % 5) * 20);
			strands.push(
				<g key={`s${k}`}>
					<path d={`M ${x} ${y} C ${x} ${y + drop * 0.4}, ${x + 6} ${y + drop * 0.8}, ${x + 10} ${y + drop}`} stroke={k % 2 ? '#c04857' : '#a8384a'} strokeWidth={46 * grow} strokeLinecap="round" fill="none" opacity={Math.min(1, e * 4)} />
					<circle cx={x + 10} cy={y + drop} r={23 * grow} fill={k % 3 ? '#d4606f' : '#e8b7b0'} opacity={Math.min(1, e * 4)} />
				</g>,
			);
		}
	}
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<defs>
				<radialGradient id="plateG" cx="40%" cy="35%" r="70%">
					<stop offset="0%" stopColor="#f2f5f8" />
					<stop offset="60%" stopColor="#9aa4b0" />
					<stop offset="100%" stopColor="#4e5662" />
				</radialGradient>
			</defs>
			<circle cx={540} cy={960} r={470} fill="#7f8893" />
			<circle cx={540} cy={960} r={420} fill="url(#plateG)" />
			{holes}
			{strands}
			<circle cx={540} cy={960} r={60} fill="#5c6470" stroke="#c9d0d8" strokeWidth={10} />
		</svg>
	);
};

// ---------------- Tava ----------------
export const Pan: React.FC<{size: number; children?: React.ReactNode}> = ({size, children}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{position: 'relative', width: size, height: size}}>
			<div style={{position: 'absolute', left: size * 0.85, top: size * 0.43, width: size * 0.7, height: size * 0.14, borderRadius: size * 0.07, background: 'linear-gradient(180deg, #2b2b2e, #0b0b0c)'}} />
			<div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #3b3b3f, #151517 60%, #050505)', boxShadow: '0 40px 100px rgba(0,0,0,0.8)'}} />
			<div style={{position: 'absolute', inset: size * 0.06, borderRadius: '50%', background: 'radial-gradient(circle at 45% 45%, #222225, #0c0c0d 75%)', overflow: 'hidden'}}>
				{/* yağ parlaması */}
				<div style={{position: 'absolute', left: '15%', top: '12%', width: '45%', height: '20%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,214,150,0.35), rgba(255,214,150,0) 70%)', transform: `rotate(-20deg) translateX(${Math.sin(frame / 20) * 10}px)`}} />
				{children}
				{/* sıçrayan yağ damlaları */}
				{new Array(16).fill(0).map((_, i) => {
					const life = 14 + random(`sp${i}`) * 10;
					const p = ((frame + random(`so${i}`) * life) % life) / life;
					const x = 15 + random(`sx${i}`) * 70;
					const y = 20 + random(`sy${i}`) * 60;
					return <div key={i} style={{position: 'absolute', left: `${x}%`, top: `calc(${y}% - ${Math.sin(p * Math.PI) * 30}px)`, width: 6, height: 6, borderRadius: 3, background: '#ffe7b0', boxShadow: '0 0 8px #ffcf70', opacity: Math.sin(p * Math.PI)}} />;
				})}
			</div>
		</div>
	);
};

// ---------------- Gıda termometresi ----------------
export const Thermometer: React.FC<{value: number; color?: string; probeLen?: number; style?: React.CSSProperties}> = ({value, color = '#9dffb8', probeLen = 420, style}) => (
	<div style={{position: 'relative', width: 230, ...style}}>
		<div style={{position: 'relative', width: 230, height: 330, borderRadius: 46, background: 'linear-gradient(145deg, #f2f2f2, #b9bec6)', boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}}>
			<div style={{position: 'absolute', left: 24, top: 34, width: 182, height: 120, borderRadius: 16, background: '#0f1a14', boxShadow: 'inset 0 0 20px rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4}}>
				<span style={{fontFamily: '"JetBrains Mono", monospace', fontWeight: 800, fontSize: 78, color, textShadow: `0 0 16px ${color}`}}>{Math.round(value)}</span>
				<span style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 30, color, marginTop: 18}}>°C</span>
			</div>
			<div style={{position: 'absolute', left: 80, top: 200, width: 70, height: 70, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #ff7a7a, #c0242f)', boxShadow: '0 4px 10px rgba(0,0,0,0.4)'}} />
		</div>
		<div style={{position: 'absolute', left: 107, top: 320, width: 16, height: probeLen, borderRadius: '0 0 8px 8px', background: 'linear-gradient(90deg, #6f7781, #f2f5f8 45%, #8e97a2)'}} />
	</div>
);
