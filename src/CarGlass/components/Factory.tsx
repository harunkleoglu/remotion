import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {C} from '../constants';

// ---------- Ön cam levhası (fabrikada) ----------
// Koordinatlar: 1000 x 560. Kenar boyunca seramik şerit + üst/alt kenarda noktalar.
const SHEET_PATH = 'M 70 40 Q 500 4 930 40 L 1000 520 Q 500 566 0 520 Z';
const SHEET_BAND = 34;

export const sheetDots = (opts: {reveal?: number; spacing?: number; rows?: number}) => {
	const {reveal = 1, spacing = 15, rows = 6} = opts;
	const out: {x: number; y: number; r: number}[] = [];
	for (let row = 0; row < rows; row++) {
		const vis = Math.max(0, Math.min(1, reveal * rows - row));
		if (vis <= 0) continue;
		const r = 6.8 * Math.pow(1 - row / (rows + 0.6), 1.15) * vis;
		const off = row % 2 ? spacing / 2 : 0;
		for (let x = 40 + off; x < 980; x += spacing) {
			// üst kenar (eğri) ve alt kenar
			const tTop = (x - 500) / 500;
			const yTop = 22 + 18 * tTop * tTop + SHEET_BAND + 8 + row * spacing * 0.87;
			out.push({x, y: yTop, r});
			const yBot = 543 - 23 * (1 - tTop * tTop) - SHEET_BAND - 8 - row * spacing * 0.87;
			out.push({x, y: yBot, r});
		}
	}
	return out;
};

export const Windshield: React.FC<{
	width: number;
	printed?: number; // 0..1 baskı (soldan sağa)
	glow?: number; // 0..1 fırın kızıllığı
	sag?: number; // 0..1 bükülme
	style?: React.CSSProperties;
	dots?: boolean;
}> = ({width, printed = 1, glow = 0, sag = 0, style, dots = true}) => {
	const id = `ws${Math.round(width)}${dots ? 'd' : 'n'}`;
	const printX = printed * 1000;
	return (
		<svg viewBox="0 -20 1000 620" width={width} style={{overflow: 'visible', ...style}}>
			<defs>
				<clipPath id={`${id}clip`}>
					<path d={SHEET_PATH} />
				</clipPath>
				<clipPath id={`${id}print`}>
					<rect x={-10} y={-40} width={printX + 10} height={700} />
				</clipPath>
				<linearGradient id={`${id}glass`} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0%" stopColor="#bfe9ef" stopOpacity={0.55} />
					<stop offset="50%" stopColor="#8fd0da" stopOpacity={0.3} />
					<stop offset="100%" stopColor="#d9f6fa" stopOpacity={0.55} />
				</linearGradient>
				<radialGradient id={`${id}hot`} cx="50%" cy="50%" r="70%">
					<stop offset="0%" stopColor="#ffd27a" stopOpacity={0.9} />
					<stop offset="100%" stopColor="#ff5a12" stopOpacity={0.6} />
				</radialGradient>
			</defs>
			<g transform={`translate(0 ${sag * 30}) scale(1 ${1 - sag * 0.08})`}>
				<path d={SHEET_PATH} fill={`url(#${id}glass)`} stroke="#e8fbff" strokeOpacity={0.7} strokeWidth={3} />
				<g clipPath={`url(#${id}clip)`}>
					<g clipPath={`url(#${id}print)`}>
						<path d={SHEET_PATH} fill="none" stroke={C.frit} strokeWidth={SHEET_BAND * 2} />
						{dots ? sheetDots({}).map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={C.frit} />) : null}
					</g>
					<path d="M 120 60 L 300 60 L 120 500 L 40 500 Z" fill="#fff" opacity={0.12} />
					{glow > 0 ? <path d={SHEET_PATH} fill={`url(#${id}hot)`} opacity={glow * 0.75} style={{mixBlendMode: 'screen'}} /> : null}
				</g>
			</g>
		</svg>
	);
};

// ---------- Fabrika arka planı ----------
export const FactoryHall: React.FC<{glow?: number; seed?: string; sparks?: boolean}> = ({glow = 1, seed = 'f', sparks = true}) => {
	const frame = useCurrentFrame();
	const flicker = 0.85 + 0.15 * Math.sin(frame / 3.3) * Math.sin(frame / 7.1);
	return (
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #0b0e13 0%, #141a22 55%, #0a0b0d 100%)', overflow: 'hidden'}}>
			{/* fırın ışığı */}
			<AbsoluteFill style={{background: `radial-gradient(60% 40% at 80% 70%, rgba(255,110,30,${0.55 * glow * flicker}) 0%, rgba(255,80,10,0) 70%)`}} />
			{/* çelik kirişler */}
			{[90, 380, 690, 980].map((x, i) => (
				<div key={i} style={{position: 'absolute', left: x - 34, top: 0, width: 68, height: 1920, background: 'linear-gradient(90deg, #07090c, #2a313b 40%, #0d1014)', opacity: 0.9}} />
			))}
			<div style={{position: 'absolute', left: 0, top: 250, width: 1080, height: 70, background: 'linear-gradient(180deg, #2e3640, #0b0d10)'}} />
			<div style={{position: 'absolute', left: 0, top: 620, width: 1080, height: 40, background: 'linear-gradient(180deg, #252c35, #0b0d10)', opacity: 0.8}} />
			{/* tavan lambaları ve ışık konileri */}
			{[230, 540, 850].map((x, i) => (
				<React.Fragment key={i}>
					<div style={{position: 'absolute', left: x - 40, top: 320, width: 80, height: 22, borderRadius: '0 0 40px 40px', background: '#fff3d0', boxShadow: '0 0 40px #ffe2a0'}} />
					<div style={{position: 'absolute', left: x - 260, top: 340, width: 520, height: 1300, background: 'linear-gradient(180deg, rgba(255,230,180,0.16), rgba(255,230,180,0))', clipPath: 'polygon(45% 0, 55% 0, 100% 100%, 0 100%)'}} />
				</React.Fragment>
			))}
			{/* zemin */}
			<div style={{position: 'absolute', left: 0, top: 1500, width: 1080, height: 420, background: 'linear-gradient(180deg, #1a1d22, #060708)'}} />
			{/* sis */}
			<AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(120,130,140,0.12), rgba(0,0,0,0) 40%)'}} />
			{/* kıvılcımlar */}
			{sparks
				? new Array(30).fill(0).map((_, i) => {
						const life = 40 + random(`${seed}l${i}`) * 30;
						const t0 = random(`${seed}t${i}`) * life;
						const p = ((frame + t0) % life) / life;
						const x0 = 780 + random(`${seed}x${i}`) * 200;
						const vx = (random(`${seed}vx${i}`) - 0.6) * 500;
						const vy = -300 - random(`${seed}vy${i}`) * 500;
						const x = x0 + vx * p;
						const y = 1350 + vy * p + 900 * p * p;
						return <div key={i} style={{position: 'absolute', left: x, top: y, width: 5, height: 5, borderRadius: 3, background: '#ffd27a', boxShadow: '0 0 10px #ff8a2a', opacity: (1 - p) * glow}} />;
					})
				: null}
		</AbsoluteFill>
	);
};

// Silindirli konveyör (perspektifsiz, yandan)
export const Rollers: React.FC<{y: number; speed?: number; color?: string}> = ({y, speed = 6, color = '#5b6573'}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: 0, top: y, width: 1080, height: 60}}>
			<div style={{position: 'absolute', left: 0, top: 26, width: 1080, height: 14, background: '#20252c'}} />
			{new Array(16).fill(0).map((_, i) => {
				const x = ((i * 80 - frame * speed * 0) % 1280) - 40;
				return (
					<div key={i} style={{position: 'absolute', left: x, top: 0, width: 46, height: 46, borderRadius: '50%', background: `radial-gradient(circle at 35% 35%, #c9d2dc, ${color} 50%, #1b1f25)`, transform: `rotate(${frame * speed * 4}deg)`}}>
						<div style={{position: 'absolute', left: 21, top: 2, width: 4, height: 42, background: 'rgba(0,0,0,0.35)'}} />
					</div>
				);
			})}
		</div>
	);
};

// Endüstriyel robot kol (yandan), ucunda vakum tutucu
export const RobotArm: React.FC<{a1: number; a2: number; x: number; y: number; scale?: number; children?: React.ReactNode}> = ({a1, a2, x, y, scale = 1, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `scale(${scale})`, transformOrigin: '0 0'}}>
		<div style={{position: 'absolute', left: -90, top: -40, width: 180, height: 80, borderRadius: 16, background: 'linear-gradient(180deg, #ffb21a, #c97a00)', boxShadow: '0 10px 30px rgba(0,0,0,0.6)'}} />
		<div style={{position: 'absolute', left: 0, top: 0, transform: `rotate(${a1}deg)`, transformOrigin: '0 0'}}>
			<div style={{position: 'absolute', left: -32, top: -32, width: 64, height: 64, borderRadius: '50%', background: '#2b2f36', border: '6px solid #ffb21a'}} />
			<div style={{position: 'absolute', left: 0, top: -26, width: 420, height: 52, borderRadius: 26, background: 'linear-gradient(180deg, #ffc23d, #d98a00)'}} />
			<div style={{position: 'absolute', left: 420, top: 0, transform: `rotate(${a2}deg)`, transformOrigin: '0 0'}}>
				<div style={{position: 'absolute', left: -28, top: -28, width: 56, height: 56, borderRadius: '50%', background: '#2b2f36', border: '6px solid #ffb21a'}} />
				<div style={{position: 'absolute', left: 0, top: -20, width: 320, height: 40, borderRadius: 20, background: 'linear-gradient(180deg, #ffc23d, #d98a00)'}} />
				<div style={{position: 'absolute', left: 320, top: 0, transform: `rotate(${-a1 - a2}deg)`, transformOrigin: '0 0'}}>
					<div style={{position: 'absolute', left: -12, top: -10, width: 24, height: 60, background: '#3b414a'}} />
					<div style={{position: 'absolute', left: 0, top: 50}}>{children}</div>
				</div>
			</div>
		</div>
	</div>
);

// ---------- Termal görüntü ----------
// Isı kaynağı (siyah boya) gri tonlu çizilir, bulanıklaştırılarak (ısı yayılımı)
// termal renk paletine dönüştürülür. Böylece "noktalı geçiş" doğrudan hesaptan çıkar.
export const Thermal: React.FC<{
	width: number;
	height: number;
	mode: 'edge' | 'dots';
	reveal?: number; // 0..1 termal görüntünün açılması (soldan)
	diffusion?: number; // bulanıklık
	id: string;
}> = ({width, height, mode, reveal = 1, diffusion = 7, id}) => {
	const W = 300;
	const H = (300 * height) / width;
	const band = 70;
	const sp = 14;
	const rows = 8;
	const dots: React.ReactNode[] = [];
	if (mode === 'dots') {
		for (let row = 0; row < rows; row++) {
			const r = 6.6 * Math.pow(1 - row / (rows + 0.6), 1.15);
			const y = band + 8 + row * sp * 0.87;
			for (let x = (row % 2 ? sp / 2 : 0) - 10; x < W + 10; x += sp) dots.push(<circle key={`${row}-${x}`} cx={x} cy={y} r={r} fill="#fff" />);
		}
	}
	// gri → termal palet (siyah-mor-kırmızı-turuncu-sarı-beyaz)
	const R = '0.05 0.35 0.85 1 1 1';
	const G = '0.05 0.05 0.15 0.5 0.85 1';
	const B = '0.25 0.55 0.35 0.05 0.2 0.9';
	return (
		<svg viewBox={`0 0 ${W} ${H}`} width={width} height={height} style={{display: 'block'}}>
			<defs>
				<filter id={`${id}f`} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
					<feGaussianBlur stdDeviation={diffusion} />
					<feComponentTransfer>
						<feFuncR type="table" tableValues={R} />
						<feFuncG type="table" tableValues={G} />
						<feFuncB type="table" tableValues={B} />
					</feComponentTransfer>
				</filter>
				<clipPath id={`${id}c`}>
					<rect x={0} y={0} width={W * reveal} height={H} />
				</clipPath>
			</defs>
			<g clipPath={`url(#${id}c)`}>
				<g filter={`url(#${id}f)`}>
					<rect x={-20} y={-20} width={W + 40} height={H + 40} fill="#262626" />
					<rect x={-20} y={-20} width={W + 40} height={band + 20} fill="#fff" />
					{dots}
				</g>
			</g>
		</svg>
	);
};

// Termal ekranın sıcaklık skalası (sayı içermez, yalnızca soğuk → sıcak)
export const ThermalScale: React.FC<{style?: React.CSSProperties}> = ({style}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 14, ...style}}>
		<span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 28, color: '#9fb8ff'}}>Soğuk</span>
		<div style={{width: 360, height: 18, borderRadius: 9, background: 'linear-gradient(90deg, #0d0d40, #591a8c, #d9264d, #ff8a0d, #ffd933, #ffffe6)'}} />
		<span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 28, color: '#ffd27a'}}>Sıcak</span>
	</div>
);

// Fırın ağzı
export const Furnace: React.FC<{open?: number}> = ({open = 1}) => {
	const frame = useCurrentFrame();
	const fl = 0.85 + 0.15 * Math.sin(frame / 2.7) * Math.sin(frame / 5.3);
	return (
		<div style={{position: 'absolute', left: 520, top: 760, width: 620, height: 640}}>
			<div style={{position: 'absolute', inset: 0, borderRadius: 30, background: 'linear-gradient(180deg, #3a3f47, #15181c)', boxShadow: '0 30px 80px rgba(0,0,0,0.7)'}} />
			<div
				style={{
					position: 'absolute',
					left: 60,
					top: 120,
					width: 520,
					height: 400 * open,
					borderRadius: 18,
					background: `radial-gradient(70% 70% at 40% 55%, #fff4c2 0%, #ffb02e ${30 * fl}%, #ff5a0f 60%, #8a1a00 100%)`,
					boxShadow: `0 0 ${120 * fl}px #ff6a1a, inset 0 0 60px #ffcf6b`,
				}}
			/>
			<div style={{position: 'absolute', left: 60, top: 40, width: 520, height: 60, borderRadius: 10, background: 'repeating-linear-gradient(90deg, #2a2e35 0 30px, #1a1d22 30px 60px)'}} />
		</div>
	);
};

// Isı dalgalanması (heat haze) için kullanılacak SVG filtre tanımı
export const HazeFilter: React.FC<{id: string; scale: number; seed?: number}> = ({id, scale, seed = 2}) => {
	const frame = useCurrentFrame();
	return (
		<svg width={0} height={0} style={{position: 'absolute'}}>
			<filter id={id} x="-5%" y="-5%" width="110%" height="110%">
				<feTurbulence type="fractalNoise" baseFrequency={`0.012 ${0.03 + 0.004 * Math.sin(frame / 6)}`} numOctaves={2} seed={seed + (frame % 4)} />
				<feDisplacementMap in="SourceGraphic" scale={scale} xChannelSelector="R" yChannelSelector="G" />
			</filter>
		</svg>
	);
};

export const fade = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
