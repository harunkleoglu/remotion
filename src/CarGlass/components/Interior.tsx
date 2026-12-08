import React, {useId} from 'react';
import {random, useCurrentFrame} from 'remotion';
import {C} from '../constants';

// Araç içi, sürücü koltuğundan ön cama bakış. Koordinatlar: 1080 x 1920.
// Kamera `viewBox` ile çalışır (cx, cy, zoom) → her ölçekte keskin vektör.
export type Camera = {cx: number; cy: number; zoom: number; rot?: number};

// Makro (ilk ve son kare) kamera ayarı: noktaların en büyükten küçüğe geçtiği yer.
export const MACRO: Camera = {cx: 330, cy: 262, zoom: 18};
export const WIDE: Camera = {cx: 540, cy: 960, zoom: 1};

export const GLASS_TOP = 160;
export const BAND_BOTTOM = 232;
export const DOT_SPACING = 20;
export const DOT_ROWS = 8;
export const dotRadius = (row: number) => 9.4 * Math.pow(1 - row / (DOT_ROWS + 0.6), 1.15);
export const dotRowY = (row: number) => BAND_BOTTOM + 10 + row * DOT_SPACING * 0.87;

// Camın üst kenarındaki seramik baskı (siyah şerit + giderek küçülen noktalar)
export const FritPattern: React.FC<{
	reveal?: number; // 0..1: noktaların kaç satırı görünür (yukarıdan aşağı)
	shape?: (x: number, y: number) => number | null; // finalde kalp/zil için: 0..1 hedef boyut çarpanı
	morph?: number; // 0..1
	fill?: string;
	x0?: number;
	x1?: number;
}> = ({reveal = 1, shape, morph = 0, fill = 'url(#fritDot)', x0 = -40, x1 = 1120}) => {
	const dots: React.ReactNode[] = [];
	for (let row = 0; row < DOT_ROWS; row++) {
		const vis = Math.max(0, Math.min(1, reveal * DOT_ROWS - row));
		if (vis <= 0) continue;
		const y = dotRowY(row);
		const off = row % 2 ? DOT_SPACING / 2 : 0;
		for (let x = x0 + off; x < x1; x += DOT_SPACING) {
			let r = dotRadius(row) * vis;
			if (shape && morph > 0) {
				const s = shape(x, y);
				if (s !== null) r = r * (1 - morph) + 9.6 * s * morph;
			}
			if (r < 0.15) continue;
			dots.push(<circle key={`${row}-${x}`} cx={x} cy={y} r={r} fill={fill} />);
		}
	}
	return <g>{dots}</g>;
};

// Pencereden görünen güneşli dış dünya
const Outside: React.FC<{frame: number; sunX?: number}> = ({frame, sunX = 860}) => (
	<g>
		<rect x={-200} y={0} width={1480} height={1100} fill="url(#sky)" />
		<circle cx={sunX} cy={330} r={260} fill="url(#sunGlow)" />
		<circle cx={sunX} cy={330} r={46} fill="#fffbe8" />
		{/* uzak tepeler */}
		<path d="M -200 760 C 0 690, 160 720, 320 700 C 480 680, 640 650, 800 690 C 960 730, 1120 690, 1280 700 L 1280 1100 L -200 1100 Z" fill="#9bbfa4" opacity={0.85} />
		<path d="M -200 820 C 80 770, 260 800, 420 790 C 600 780, 760 760, 960 800 C 1100 820, 1200 790, 1280 800 L 1280 1100 L -200 1100 Z" fill="#6f9a77" />
		{/* ağaçlar */}
		{new Array(14).fill(0).map((_, i) => {
			const x = -120 + i * 100 + random(`tx${i}`) * 50;
			const h = 70 + random(`th${i}`) * 80;
			return <ellipse key={i} cx={x} cy={800 - h / 2} rx={34 + random(`tw${i}`) * 20} ry={h / 2} fill={i % 2 ? '#3f6e4a' : '#4c7d55'} />;
		})}
		{/* yol */}
		<path d="M 470 820 L 610 820 L 1180 1100 L -100 1100 Z" fill="#4a4f57" />
		{[0, 1, 2, 3].map((i) => {
			const p = ((frame / 40 + i / 4) % 1);
			const y = 830 + p * p * 260;
			const w = 3 + p * 14;
			return <rect key={i} x={538 - w / 2} y={y} width={w} height={8 + p * 40} fill="#f4f1e6" opacity={0.85} />;
		})}
	</g>
);

export const Interior: React.FC<{
	camera: Camera;
	frame?: number;
	children?: React.ReactNode; // kameraya bağlı ek öğeler (ör. parmak)
	fritReveal?: number;
	shape?: (x: number, y: number) => number | null;
	morph?: number;
	glint?: number; // 0..1 cam üzerindeki parlama konumu
	style?: React.CSSProperties;
}> = ({camera, frame: frameProp, children, fritReveal = 1, shape, morph = 0, glint, style}) => {
	const cur = useCurrentFrame();
	const frame = frameProp ?? cur;
	const w = 1080 / camera.zoom;
	const h = 1920 / camera.zoom;
	const id = useId().replace(/[^a-zA-Z0-9]/g, '');
	const clip = `glass-${id}`;
	const g = glint ?? (frame / 160) % 1;
	return (
		<svg viewBox={`${camera.cx - w / 2} ${camera.cy - h / 2} ${w} ${h}`} width={1080} height={1920} style={{position: 'absolute', inset: 0, ...style}} preserveAspectRatio="xMidYMid slice">
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#3f8fe0" />
					<stop offset="60%" stopColor="#9fd2ff" />
					<stop offset="100%" stopColor="#e8f4ff" />
				</linearGradient>
				<radialGradient id="sunGlow">
					<stop offset="0%" stopColor="#fff6d6" stopOpacity={1} />
					<stop offset="30%" stopColor="#ffe3a0" stopOpacity={0.6} />
					<stop offset="100%" stopColor="#ffd27a" stopOpacity={0} />
				</radialGradient>
				<radialGradient id="fritDot" cx="42%" cy="40%" r="65%">
					<stop offset="0%" stopColor="#1f1f23" />
					<stop offset="80%" stopColor="#111114" />
					<stop offset="100%" stopColor="#0a0a0c" />
				</radialGradient>
				<linearGradient id="band" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#050506" />
					<stop offset="100%" stopColor="#17171b" />
				</linearGradient>
				<linearGradient id="dash" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#2b2e35" />
					<stop offset="100%" stopColor="#0c0d10" />
				</linearGradient>
				<linearGradient id="glare" x1="0" y1="0" x2="1" y2="1">
					<stop offset={`${g * 100 - 8}%`} stopColor="#fff" stopOpacity={0} />
					<stop offset={`${g * 100}%`} stopColor="#fff" stopOpacity={0.22} />
					<stop offset={`${g * 100 + 3}%`} stopColor="#fff" stopOpacity={0} />
				</linearGradient>
				<clipPath id={clip}>
					<path d={`M 40 ${GLASS_TOP} L 1040 ${GLASS_TOP} L 1180 1060 L -100 1060 Z`} />
				</clipPath>
				<filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
					<feGaussianBlur stdDeviation="14" />
				</filter>
			</defs>

			{/* tavan döşemesi */}
			<rect x={-400} y={-400} width={1880} height={GLASS_TOP + 420} fill="#2a2b30" />
			<g clipPath={`url(#${clip})`}>
				<Outside frame={frame} />
				{/* hafif yeşil cam tonu */}
				<rect x={-200} y={0} width={1480} height={1100} fill="#5fa8a0" opacity={0.08} />
				{/* seramik baskı */}
				<rect x={-200} y={GLASS_TOP - 10} width={1480} height={BAND_BOTTOM - GLASS_TOP + 10} fill="url(#band)" />
				<FritPattern reveal={fritReveal} shape={shape} morph={morph} />
				{/* ayna arkası baskı alanı */}
				<path d={`M 450 ${BAND_BOTTOM - 2} L 630 ${BAND_BOTTOM - 2} L 615 330 L 465 330 Z`} fill="url(#band)" />
				<rect x={-200} y={0} width={1480} height={1100} fill="url(#glare)" />
			</g>

			{/* A sütunları */}
			<path d={`M -400 ${GLASS_TOP - 40} L 60 ${GLASS_TOP - 20} L -60 1100 L -400 1100 Z`} fill="#1d1e22" />
			<path d={`M 1480 ${GLASS_TOP - 40} L 1020 ${GLASS_TOP - 20} L 1140 1100 L 1480 1100 Z`} fill="#1d1e22" />

			{/* dikiz aynası */}
			<rect x={530} y={250} width={20} height={60} fill="#15161a" />
			<rect x={410} y={300} width={260} height={84} rx={30} fill="#18191d" stroke="#2f3138" strokeWidth={4} />
			<rect x={426} y={312} width={228} height={60} rx={22} fill="#7ea6c9" opacity={0.65} />

			{/* gösterge paneli */}
			<path d="M -400 1040 C 200 990, 880 990, 1480 1040 L 1480 2400 L -400 2400 Z" fill="url(#dash)" />
			<path d="M -400 1040 C 200 990, 880 990, 1480 1040" stroke="#3b3e47" strokeWidth={6} fill="none" />
			<rect x={650} y={1150} width={300} height={190} rx={22} fill="#0a0f16" stroke="#2c3442" strokeWidth={5} />
			<rect x={670} y={1170} width={260} height={150} rx={14} fill="#123049" opacity={0.9} />
			{/* direksiyon */}
			<circle cx={330} cy={1620} r={360} fill="none" stroke="#141519" strokeWidth={70} />
			<circle cx={330} cy={1620} r={360} fill="none" stroke="#2c2e35" strokeWidth={6} />
			<path d="M 330 1620 L -30 1620 M 330 1620 L 690 1620 M 330 1620 L 330 1980" stroke="#141519" strokeWidth={60} />
			<circle cx={330} cy={1620} r={110} fill="#1a1b20" stroke="#30333b" strokeWidth={5} />

			{/* güneş ışınları iç mekâna */}
			<path d="M 860 160 L 1300 2000 L 600 2000 Z" fill="#ffe7b0" opacity={0.06} filter="url(#soft)" />

			{children}
		</svg>
	);
};

// İşaret parmağı (cama dokunan). (x, y) parmak ucu.
export const Finger: React.FC<{x: number; y: number; angle?: number; scale?: number}> = ({x, y, angle = 20, scale = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
		<defs>
			<linearGradient id="fingerSkin" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0%" stopColor="#b9775a" />
				<stop offset="45%" stopColor="#e7b394" />
				<stop offset="100%" stopColor="#a96a4f" />
			</linearGradient>
		</defs>
		{/* el */}
		<path d="M -34 120 C -60 200, -50 300, -10 360 L 120 360 C 150 290, 140 200, 110 150 C 80 110, 40 120, 26 130 Z" fill="url(#fingerSkin)" />
		{/* parmak */}
		<path d="M -18 0 C -20 -8, 18 -8, 18 0 L 24 150 C 10 162, -20 162, -34 150 Z" fill="url(#fingerSkin)" transform="translate(0 0)" />
		<path d="M -11 2 C -10 -4, 10 -4, 11 2 L 12 26 C 4 30, -4 30, -12 26 Z" fill="#f3d2c2" opacity={0.85} />
		<path d="M -26 70 C -10 74, 6 74, 20 70" stroke="#8a4f38" strokeOpacity={0.45} strokeWidth={2} fill="none" />
		<path d="M -30 110 C -12 114, 6 114, 22 110" stroke="#8a4f38" strokeOpacity={0.4} strokeWidth={2} fill="none" />
	</g>
);

// Cam yüzeyinde ince parlak çizgi + toz zerreleri (makro hissi)
export const Dust: React.FC<{camera: Camera; seed?: string; count?: number}> = ({camera, seed = 'd', count = 26}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
			{new Array(count).fill(0).map((_, i) => {
				const x = (random(`${seed}x${i}`) * 1080 + frame * (0.3 + random(`${seed}v${i}`))) % 1080;
				const y = (random(`${seed}y${i}`) * 1920 - frame * 0.4 * random(`${seed}u${i}`) + 1920) % 1920;
				const r = 1.5 + random(`${seed}r${i}`) * 4 * Math.min(2, Math.max(0.6, camera.zoom / 8));
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x,
							top: y,
							width: r * 2,
							height: r * 2,
							borderRadius: '50%',
							background: C.sun,
							opacity: 0.25 + 0.35 * Math.abs(Math.sin(frame / 15 + i)),
							filter: `blur(${r > 4 ? 2 : 0.5}px)`,
						}}
					/>
				);
			})}
		</div>
	);
};
