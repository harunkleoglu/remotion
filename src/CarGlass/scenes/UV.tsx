import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Dust, Interior} from '../components/Interior';
import {Label} from '../components/Text';
import {C, SANS} from '../constants';
import {MacroBokeh} from './Opening';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// 35.37–40.28 sn
export const UV_SHOTS = {sun: 0, section: 66};

// 5a: Güneş ışınları camın kenarına düşer (sinematik makro)
const SunShot: React.FC = () => {
	const frame = useCurrentFrame();
	const cam = {cx: 760 - frame * 0.8, cy: 250, zoom: 3.2 + frame / 70};
	const ray = interpolate(frame, [0, 30], [0, 1], clamp);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Interior camera={cam} glint={0.6 - frame / 200} />
			<MacroBokeh />
			{/* güneş ve ışın huzmeleri */}
			<AbsoluteFill style={{background: 'radial-gradient(28% 18% at 88% 6%, rgba(255,252,235,1), rgba(255,226,150,0.6) 40%, rgba(255,210,120,0) 75%)', mixBlendMode: 'screen'}} />
			{[0, 1, 2, 3, 4].map((i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: 650 - i * 120,
						top: -200,
						width: 70 + i * 16,
						height: 1100,
						background: 'linear-gradient(180deg, rgba(255,240,200,0.55), rgba(255,240,200,0))',
						transform: `rotate(${32 + i * 2}deg)`,
						transformOrigin: '50% 0',
						opacity: ray * (0.35 + 0.15 * Math.sin(frame / 9 + i)),
						filter: 'blur(8px)',
						mixBlendMode: 'screen',
					}}
				/>
			))}
			<Dust camera={cam} seed="uv" count={36} />
		</AbsoluteFill>
	);
};

// 5b: Kesit: cam + siyah seramik şerit + yapıştırıcı + kaporta. UV ışınları şeritte durur.
const SectionShot: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const appear = spring({frame, fps, config: {damping: 18}});
	const shield = spring({frame: frame - 34, fps, config: {damping: 10}});
	const rays = [0, 1, 2, 3, 4, 5];
	return (
		<AbsoluteFill style={{background: 'radial-gradient(90% 60% at 30% 20%, #1c2433 0%, #07090d 70%)'}}>
			<svg width={1080} height={1920} style={{position: 'absolute', transform: `scale(${0.92 + appear * 0.08 + frame / 1200})`, transformOrigin: '50% 50%', opacity: appear}}>
				<defs>
					<linearGradient id="glassSec" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="#bfe9ef" stopOpacity={0.75} />
						<stop offset="100%" stopColor="#7cc6d3" stopOpacity={0.55} />
					</linearGradient>
					<linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="#c9333a" />
						<stop offset="100%" stopColor="#5c1215" />
					</linearGradient>
					<filter id="uvGlow" x="-50%" y="-50%" width="200%" height="200%">
						<feGaussianBlur stdDeviation="6" />
					</filter>
				</defs>
				{/* cam (iki katman + ara film) */}
				<rect x={60} y={760} width={960} height={56} rx={6} fill="url(#glassSec)" />
				<rect x={60} y={816} width={960} height={10} fill="#e6f6ff" opacity={0.5} />
				<rect x={60} y={826} width={960} height={56} rx={6} fill="url(#glassSec)" />
				{/* iç yüzeydeki siyah seramik şerit (kenarda) */}
				<rect x={60} y={882} width={440} height={16} fill={C.frit} />
				{[0, 1, 2, 3, 4, 5].map((i) => (
					<rect key={i} x={510 + i * 28} y={882} width={18 - i * 3} height={16} fill={C.frit} />
				))}
				{/* yapıştırıcı (üretan) şeridi */}
				<path d="M 200 898 C 200 960, 220 990, 280 990 L 360 990 C 420 990, 440 960, 440 898 Z" fill="#e9d38a" />
				<path d="M 200 898 C 200 960, 220 990, 280 990 L 360 990 C 420 990, 440 960, 440 898 Z" fill={C.ok} opacity={0.25 * shield} filter="url(#uvGlow)" />
				{/* kaporta flanşı */}
				<path d="M 0 990 L 520 990 L 560 1060 L 1080 1060 L 1080 1110 L 530 1110 L 490 1040 L 0 1040 Z" fill="url(#metal)" />
				{/* UV ışınları (mor): şeridin üstünde durur */}
				{rays.map((i) => {
					const x0 = 40 + i * 80;
					const p = interpolate((frame - i * 3) % 40, [0, 40], [0, 1]);
					const len = interpolate(frame - i * 3, [0, 20], [0, 1], clamp);
					const yEnd = 882;
					const yStart = 380;
					const xEnd = x0 + 230;
					return (
						<g key={i} opacity={len}>
							<line x1={x0} y1={yStart} x2={x0 + (xEnd - x0) * len} y2={yStart + (yEnd - yStart) * len} stroke={C.uv} strokeWidth={6} strokeDasharray="20 14" strokeDashoffset={-p * 68} />
							<circle cx={xEnd} cy={yEnd} r={14 + 6 * Math.sin(frame / 3 + i)} fill={C.uv} opacity={0.7 * len} filter="url(#uvGlow)" />
						</g>
					);
				})}
				{/* etiketler */}
				<text x={720} y={740} fill="#bfe9ef" fontFamily={SANS} fontWeight={800} fontSize={40}>CAM</text>
				<text x={60} y={350} fill={C.uv} fontFamily={SANS} fontWeight={800} fontSize={40}>UV IŞINLARI</text>
				<text x={560} y={940} fill="#fff" fontFamily={SANS} fontWeight={700} fontSize={34}>← siyah şerit</text>
				<text x={200} y={1170} fill="#e9d38a" fontFamily={SANS} fontWeight={800} fontSize={40}>YAPIŞTIRICI</text>
				<line x1={320} y1={1130} x2={320} y2={1000} stroke="#e9d38a" strokeWidth={4} />
				<text x={720} y={1150} fill="#ff9aa0" fontFamily={SANS} fontWeight={700} fontSize={34}>kaporta</text>
			</svg>
			<div style={{position: 'absolute', top: 1220, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${shield})`}}>
				<Label text="🛡  UV KALKANI" color={C.ok} style={{fontSize: 44}} />
			</div>
		</AbsoluteFill>
	);
};

export const UV: React.FC = () => (
	<AbsoluteFill>
		<Sequence durationInFrames={UV_SHOTS.section}>
			<SunShot />
		</Sequence>
		<Sequence from={UV_SHOTS.section}>
			<SectionShot />
		</Sequence>
	</AbsoluteFill>
);

