import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {SAFE} from './safe';
import type {Chunk} from './types';

export const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';
export const C = {
	gold: '#ffc96b',
	accent: '#ffcf5a',
	ember: '#ff8a3c',
	night: '#070a14',
	skin: '#c98a62',
};
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
export const lerp = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], clamp);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- Silüet insan ----------
// (x, y) ayak/bel hizası; h boy. arms: 0 aşağı, 1 havada (armL/armR ayrı verilebilir). noArms: kolları çizme.
export const Person: React.FC<{x: number; y: number; h: number; arms?: number; armL?: number; armR?: number; noArms?: boolean; fill?: string; lean?: number; rim?: string; rimO?: number; width?: number}> = ({x, y, h, arms = 0, armL, armR, noArms, fill = '#05070c', lean = 0, rim, rimO = 0.6, width = 1}) => {
	const hr = h * 0.078;
	const sh = h * 0.19 * width;
	const top = y - h;
	const neck = top + hr * 2.15;
	const body = `M ${x - sh} ${neck + h * 0.07} Q ${x - sh} ${neck} ${x} ${neck} Q ${x + sh} ${neck} ${x + sh} ${neck + h * 0.07} L ${x + sh * 0.8} ${y} L ${x - sh * 0.8} ${y} Z`;
	const armLen = h * 0.4;
	const arm = (dir: number, v: number) => {
		const ang = mix(0.16, 3.0, v);
		const sx = x + dir * sh * mix(0.88, 0.6, v);
		const sy = neck + h * 0.045;
		const ex = sx + dir * Math.sin(ang) * armLen;
		const ey = sy + Math.cos(ang) * armLen;
		const mx = (sx + ex) / 2 + dir * h * 0.035 * Math.cos(ang);
		const my = (sy + ey) / 2;
		return <path d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`} stroke={fill} strokeWidth={h * 0.068} strokeLinecap="round" fill="none" />;
	};
	return (
		<g transform={lean ? `rotate(${lean} ${x} ${y})` : undefined}>
			{noArms ? null : arm(1, armR ?? arms)}
			{noArms ? null : arm(-1, armL ?? arms)}
			<path d={body} fill={fill} />
			<circle cx={x} cy={top + hr} r={hr} fill={fill} />
			{rim ? <path d={`M ${x - hr * 0.9} ${top + hr * 0.6} A ${hr} ${hr} 0 0 1 ${x + hr * 0.9} ${top + hr * 0.6}`} fill="none" stroke={rim} strokeWidth={Math.max(1.5, h * 0.01)} opacity={rimO} /> : null}
			{rim ? <path d={`M ${x - sh} ${neck + h * 0.07} Q ${x - sh} ${neck} ${x} ${neck} Q ${x + sh} ${neck} ${x + sh} ${neck + h * 0.07}`} fill="none" stroke={rim} strokeWidth={Math.max(1.5, h * 0.008)} opacity={rimO * 0.8} /> : null}
		</g>
	);
};

// ---------- Sinematik görünüm ----------
export const Grade: React.FC<{vignette?: number}> = ({vignette = 0.75}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,50,80,0.22), rgba(0,0,0,0) 45%, rgba(255,120,40,0.12) 100%)', mixBlendMode: 'soft-light'}} />
			<AbsoluteFill style={{background: `radial-gradient(80% 62% at 50% 46%, rgba(0,0,0,0) 46%, rgba(0,0,0,${vignette}) 100%)`}} />
			<svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.12, mixBlendMode: 'overlay'}}>
				<filter id="ef-grain">
					<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 16} />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter="url(#ef-grain)" />
			</svg>
		</AbsoluteFill>
	);
};

export const Embers: React.FC<{count?: number; speed?: number; color?: string; seed?: string; opacity?: number; from?: number}> = ({count = 40, speed = 1, color = '#ffd29a', seed = 'em', opacity = 0.7, from = 1920}) => {
	const frame = useCurrentFrame();
	const t = frame * speed;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity}}>
			{new Array(count).fill(0).map((_, i) => {
				const life = 120 + random(`${seed}l${i}`) * 120;
				const p = ((t + random(`${seed}p${i}`) * life) % life) / life;
				const x = random(`${seed}x${i}`) * 1080 + Math.sin(t / 30 + i) * 20 * p;
				const y = from - p * (500 + random(`${seed}h${i}`) * 900);
				const r = 1.5 + random(`${seed}r${i}`) * 3;
				return <circle key={i} cx={x} cy={y} r={r * (1 - p * 0.5)} fill={color} opacity={Math.sin(p * Math.PI) * (0.5 + random(`${seed}o${i}`) * 0.5)} />;
			})}
		</svg>
	);
};

// Büyük başlık: harf aralığı daralarak, bulanıklıktan netleşir
export const Title: React.FC<{text: string; start: number; end: number; top?: number; size?: number; weight?: number; color?: string; sub?: string; subSize?: number; serif?: boolean; spacing?: number}> = ({text, start, end, top = 360, size = 86, weight = 800, color = '#fff', sub, subSize = 34, serif, spacing = 0.04}) => {
	const frame = useCurrentFrame();
	if (frame < start || frame > end) return null;
	const a = interpolate(frame, [start, start + 10, end - 8, end], [0, 1, 1, 0], clamp);
	const p = ease(interpolate(frame, [start, start + 24], [0, 1], clamp));
	return (
		<AbsoluteFill style={{top, alignItems: 'center', justifyContent: 'flex-start', pointerEvents: 'none'}}>
			<div style={{fontFamily: serif ? SERIF : SANS, fontWeight: weight, fontSize: size, letterSpacing: `${spacing + (1 - p) * 0.18}em`, color, opacity: a, filter: `blur(${(1 - p) * 10}px)`, textShadow: '0 0 50px rgba(0,0,0,0.9), 0 6px 24px rgba(0,0,0,0.8)', whiteSpace: 'pre', textAlign: 'center', lineHeight: 1.05}}>{text}</div>
			{sub ? <div style={{marginTop: 22, fontFamily: SERIF, fontStyle: 'italic', fontSize: subSize, color: 'rgba(255,235,200,0.85)', opacity: a * p, letterSpacing: '0.04em', textShadow: '0 0 30px rgba(0,0,0,0.9)'}}>{sub}</div> : null}
		</AbsoluteFill>
	);
};

export const Label: React.FC<{text: string; start: number; end: number; x?: number; y: number; size?: number; color?: string; italic?: boolean}> = ({text, start, end, y, size = 30, color = 'rgba(255,240,215,0.9)', italic}) => {
	const frame = useCurrentFrame();
	if (frame < start || frame > end) return null;
	const a = interpolate(frame, [start, start + 8, end - 6, end], [0, 1, 1, 0], clamp);
	return (
		<AbsoluteFill style={{top: y, alignItems: 'center', justifyContent: 'flex-start', pointerEvents: 'none'}}>
			<div style={{fontFamily: SANS, fontWeight: 600, fontSize: size, letterSpacing: '0.24em', color, opacity: a, fontStyle: italic ? 'italic' : undefined, textTransform: 'uppercase', textShadow: '0 0 24px rgba(0,0,0,0.95)'}}>{text}</div>
		</AbsoluteFill>
	);
};

/**
 * Altyazı. Varsayılan olarak alttan hizalanır: kaç satır olursa olsun alt kenarı SAFE.captionBottom'u (1500 px) geçmez,
 * yani Shorts/Reels/TikTok arayüzünün altında kalmaz. `top` verilirse eski (üstten hizalı) düzen kullanılır.
 */
export const Captions: React.FC<{chunks: Chunk[]; top?: number; bottom?: number; hideFrom?: number; maxWidth?: number}> = ({chunks, top, bottom = SAFE.captionBottom, hideFrom = 1e9, maxWidth = SAFE.textWidth}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	if (frame >= hideFrom) return null;
	const i = chunks.findIndex((c, k) => t >= c.start - 0.03 && t < Math.min(c.end + 0.35, chunks[k + 1] ? chunks[k + 1].start - 0.03 : 1e9));
	const cur = chunks[i];
	if (!cur) return null;
	const local = frame - cur.start * fps;
	const a = interpolate(local, [0, 5], [0, 1], clamp);
	const dur = (cur.end - cur.start) * fps;
	const box: React.CSSProperties = top === undefined ? {top: 'auto', bottom: 1920 - bottom, justifyContent: 'flex-end'} : {top, justifyContent: 'flex-start'};
	return (
		<AbsoluteFill style={{...box, height: 'auto', alignItems: 'center', pointerEvents: 'none'}}>
			<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 18px', maxWidth, fontFamily: SANS, fontWeight: 700, fontSize: 58, lineHeight: 1.16, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 10}px)`}}>
				{cur.words.map((w, i) => (
					<span key={i} style={{color: w.hi ? C.accent : '#fff', opacity: local >= (i / cur.words.length) * dur ? 1 : 0.6, WebkitTextStroke: '6px rgba(0,0,0,0.8)', paintOrder: 'stroke fill', textShadow: '0 4px 22px rgba(0,0,0,0.85)'}}>
						{w.w}
					</span>
				))}
			</div>
		</AbsoluteFill>
	);
};
