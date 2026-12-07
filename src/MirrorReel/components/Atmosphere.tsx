import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {COLORS} from '../constants';

// Banyo duvarı: koyu, sinematik gradyan + sıcak pratik ışık.
export const Room: React.FC<{warmth?: number; hue?: 'cool' | 'warm'}> = ({warmth = 1, hue = 'cool'}) => {
	const frame = useCurrentFrame();
	const flicker = 0.92 + 0.08 * Math.sin(frame / 9) * Math.sin(frame / 23);
	return (
		<AbsoluteFill
			style={{
				background:
					hue === 'cool'
						? `radial-gradient(120% 80% at 50% 20%, ${COLORS.wall} 0%, ${COLORS.wallDeep} 55%, ${COLORS.ink} 100%)`
						: 'radial-gradient(120% 80% at 50% 25%, #3a2416 0%, #1a0f0a 55%, #070403 100%)',
			}}
		>
			<AbsoluteFill
				style={{
					background: `radial-gradient(45% 25% at 50% 4%, ${COLORS.warm} 0%, rgba(255,179,107,0.25) 40%, rgba(0,0,0,0) 100%)`,
					opacity: 0.55 * warmth * flicker,
					mixBlendMode: 'screen',
				}}
			/>
			{/* fayans çizgileri */}
			<AbsoluteFill
				style={{
					backgroundImage:
						'linear-gradient(rgba(255,255,255,0.035) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.035) 2px, transparent 2px)',
					backgroundSize: '180px 180px',
					maskImage: 'linear-gradient(180deg, transparent 0%, black 60%, black 100%)',
				}}
			/>
		</AbsoluteFill>
	);
};

// Arka plandaki bulanık ışık topları (bokeh).
export const Bokeh: React.FC<{count?: number; seed?: string; color?: string; opacity?: number}> = ({
	count = 14,
	seed = 'b',
	color = COLORS.warmSoft,
	opacity = 0.35,
}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{new Array(count).fill(0).map((_, i) => {
				const x = random(`${seed}x${i}`) * 1080;
				const y = random(`${seed}y${i}`) * 1920;
				const r = 30 + random(`${seed}r${i}`) * 90;
				const drift = Math.sin(frame / (60 + i * 7) + i) * 30;
				const tw = 0.5 + 0.5 * Math.sin(frame / (20 + i * 3) + i * 2);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x - r,
							top: y - r + drift,
							width: r * 2,
							height: r * 2,
							borderRadius: '50%',
							background: `radial-gradient(circle, ${color} 0%, rgba(255,255,255,0) 70%)`,
							opacity: opacity * (0.4 + 0.6 * tw),
							filter: 'blur(6px)',
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

// Film greni + vinyet + hafif renk derecelendirmesi (her karede üstte).
export const FilmLook: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<AbsoluteFill
				style={{
					background: 'radial-gradient(75% 60% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)',
				}}
			/>
			<svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.09, mixBlendMode: 'overlay'}}>
				<filter id="grain">
					<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 12} />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter="url(#grain)" />
			</svg>
			<AbsoluteFill
				style={{
					background: 'linear-gradient(180deg, rgba(0,40,60,0.18) 0%, rgba(0,0,0,0) 40%, rgba(255,140,60,0.08) 100%)',
					mixBlendMode: 'soft-light',
				}}
			/>
		</AbsoluteFill>
	);
};

// Kısa beyaz parlama (fotoğraf flaşı / geçiş).
export const Flash: React.FC<{at: number; duration?: number; strength?: number; color?: string}> = ({
	at,
	duration = 10,
	strength = 1,
	color = '#fff',
}) => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [at, at + 2, at + duration], [0, strength, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	if (o <= 0) return null;
	return <AbsoluteFill style={{background: color, opacity: o, mixBlendMode: 'screen'}} />;
};

// Çapraz ışık sızıntısı.
export const LightLeak: React.FC<{from: number; duration?: number}> = ({from, duration = 30}) => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [from, from + duration], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const o = Math.sin(p * Math.PI);
	if (o <= 0.001) return null;
	return (
		<AbsoluteFill
			style={{
				background: `linear-gradient(${110 + p * 40}deg, rgba(255,120,40,0) ${10 + p * 40}%, rgba(255,150,70,0.85) ${30 + p * 40}%, rgba(255,220,160,0.6) ${40 + p * 40}%, rgba(255,120,40,0) ${60 + p * 40}%)`,
				opacity: o * 0.7,
				mixBlendMode: 'screen',
			}}
		/>
	);
};
