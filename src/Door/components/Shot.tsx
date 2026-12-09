import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Face, FaceProps} from '../../MirrorReel/components/Face';
import {C, SANS} from '../constants';
import {Kitchen, LivingRoom} from './Rooms';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));

// Kamera: içeriği (cx, cy) çevresinde s kat büyütür
export const Cam: React.FC<{s?: number; x?: number; y?: number; ox?: number; oy?: number; children: React.ReactNode}> = ({s = 1, x = 0, y = 0, ox = 540, oy = 960, children}) => (
	<AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</AbsoluteFill>
);

// Yakın plan: bulanık arka plan (sığ alan derinliği) + yüz
export const Bust: React.FC<{room: 'kitchen' | 'living'; face?: FaceProps; push?: number; bgShift?: number; children?: React.ReactNode; frame?: number}> = ({room, face, push = 1, bgShift = 0, children, frame = 0}) => (
	<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
		<AbsoluteFill style={{filter: 'blur(9px)', transform: `scale(1.15) translateX(${bgShift}px)`}}>{room === 'kitchen' ? <Kitchen frame={frame} /> : <LivingRoom frame={frame} />}</AbsoluteFill>
		<AbsoluteFill style={{background: room === 'kitchen' ? 'radial-gradient(80% 60% at 30% 20%, rgba(255,200,120,0.18), rgba(0,0,0,0) 60%)' : 'linear-gradient(180deg, rgba(150,190,230,0.12), rgba(0,0,0,0.1))'}} />
		<Cam s={push} oy={900}>
			<Face style={{position: 'absolute', left: 130, top: 560, width: 820}} lightSide={room === 'kitchen' ? 0.6 : 0.4} {...face} />
		</Cam>
		{children}
	</AbsoluteFill>
);

// Anı / geri dönüş görünümü
export const Flashback: React.FC<{children: React.ReactNode}> = ({children}) => (
	<AbsoluteFill>
		<AbsoluteFill style={{filter: 'sepia(0.4) saturate(0.85) brightness(0.95) blur(1.2px)'}}>{children}</AbsoluteFill>
		<AbsoluteFill style={{background: 'radial-gradient(70% 55% at 50% 50%, rgba(255,240,210,0) 55%, rgba(255,235,200,0.4) 100%)'}} />
	</AbsoluteFill>
);

// Sıcak (mutfak) ↔ serin (salon) renk tonu
export const Tone: React.FC<{warm: number}> = ({warm}) => (
	<AbsoluteFill style={{pointerEvents: 'none', background: warm > 0 ? `rgba(255,170,80,${0.1 * warm})` : `rgba(90,140,200,${-0.12 * warm})`, mixBlendMode: 'soft-light'}} />
);

// Kısa ekran yazısı (temiz, sinematik)
export const OnText: React.FC<{text: string; start: number; end: number; top?: number; size?: number; bg?: boolean}> = ({text, start, end, top = 300, size = 78, bg = true}) => {
	const frame = useCurrentFrame();
	if (frame < start || frame > end) return null;
	const a = interpolate(frame, [start, start + 10, end - 8, end], [0, 1, 1, 0], clamp);
	const p = ease(interpolate(frame, [start, start + 16], [0, 1], clamp));
	return (
		<AbsoluteFill style={{top, alignItems: 'center', justifyContent: 'flex-start', pointerEvents: 'none'}}>
			<div
				style={{
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: size,
					letterSpacing: '0.04em',
					color: bg ? '#1b1612' : '#fff',
					background: bg ? C.accent : 'transparent',
					padding: bg ? '12px 30px 16px' : 0,
					borderRadius: 16,
					opacity: a,
					transform: `translateY(${(1 - p) * 24}px) scale(${0.94 + p * 0.06})`,
					boxShadow: bg ? '0 20px 50px rgba(0,0,0,0.35)' : 'none',
					textShadow: bg ? 'none' : '0 4px 30px rgba(0,0,0,0.7)',
					whiteSpace: 'nowrap',
				}}
			>
				{text}
			</div>
		</AbsoluteFill>
	);
};

export const Chip: React.FC<{text: string; x: number; y: number; o: number; color?: string}> = ({text, x, y, o, color = '#fff'}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: '0.12em', color: '#1b1612', background: color, padding: '8px 20px', borderRadius: 999, whiteSpace: 'nowrap', boxShadow: '0 10px 30px rgba(0,0,0,0.3)'}}>
		{text}
	</div>
);
