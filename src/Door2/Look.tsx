import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {buildChunks} from '../CarGlass/captions';
import {Doorway, Kitchen, LivingRoom} from '../Door/components/Rooms';
import {Icon, IconKind} from '../Door/components/Thought';
import {CUES} from '../Door/captions';
import {C, SANS} from '../Door/constants';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
export const lerp = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], clamp);

// ---------- Işıklandırılmış mekânlar ----------

/** Altın saat mutfağı: pencereden sıcak ışık, köşelerde derin gölge. */
export const KitchenLit: React.FC<{frame: number; glass?: number}> = ({frame, glass = 1}) => (
	<AbsoluteFill>
		<Kitchen frame={frame} glass={glass} />
		<AbsoluteFill style={{background: 'radial-gradient(85% 60% at 28% 32%, rgba(255,210,150,0) 0%, rgba(70,35,15,0.35) 55%, rgba(20,10,5,0.85) 100%)', mixBlendMode: 'multiply'}} />
		<AbsoluteFill style={{background: 'linear-gradient(160deg, rgba(255,170,80,0.35), rgba(255,120,40,0.05) 60%)', mixBlendMode: 'soft-light'}} />
		<AbsoluteFill style={{background: 'radial-gradient(35% 22% at 22% 30%, rgba(255,225,170,0.35), rgba(0,0,0,0))', mixBlendMode: 'screen'}} />
	</AbsoluteFill>
);

/** Alacakaranlıkta salon: serin, karanlık; lamba / TV / pencere ışıkları ayrı ayrı açılır. */
export const LivingDusk: React.FC<{frame: number; lamp?: number; tv?: number; win?: number}> = ({frame, lamp = 0.6, tv = 0.3, win = 0.6}) => (
	<AbsoluteFill>
		<LivingRoom frame={frame} />
		<AbsoluteFill style={{background: 'rgba(28,42,70,0.78)', mixBlendMode: 'multiply'}} />
		<AbsoluteFill style={{background: `radial-gradient(28% 18% at 52% 40%, rgba(255,200,130,${0.55 * lamp}), rgba(0,0,0,0))`, mixBlendMode: 'screen'}} />
		<AbsoluteFill style={{background: `radial-gradient(26% 12% at 25% 45%, rgba(140,190,255,${0.5 * tv}), rgba(0,0,0,0))`, mixBlendMode: 'screen'}} />
		<AbsoluteFill style={{background: `radial-gradient(30% 25% at 75% 33%, rgba(170,200,240,${0.45 * win}), rgba(0,0,0,0))`, mixBlendMode: 'screen'}} />
	</AbsoluteFill>
);

/** Salondan mutfağa bakan kapı: kapı aralığı parlak, çevresi karanlık. */
export const DoorwayDusk: React.FC<{frame: number; threshold?: number; inner?: React.ReactNode; dark?: number}> = ({frame, threshold = 0, inner, dark = 1}) => (
	<AbsoluteFill>
		<Doorway frame={frame} threshold={threshold} inner={inner} />
		<AbsoluteFill style={{background: `radial-gradient(48% 40% at 50% 50%, rgba(255,255,255,0) 30%, rgba(20,30,55,${0.85 * dark}) 100%)`, mixBlendMode: 'multiply'}} />
		<AbsoluteFill style={{background: `rgba(30,45,75,${0.35 * dark})`, mixBlendMode: 'multiply'}} />
		<AbsoluteFill style={{background: 'radial-gradient(30% 35% at 50% 50%, rgba(255,190,110,0.25), rgba(0,0,0,0))', mixBlendMode: 'screen'}} />
	</AbsoluteFill>
);

// ---------- Niyet ışığı ----------
export const Orb: React.FC<{x: number; y: number; r?: number; on?: number; icon?: IconKind; iconO?: number; flare?: boolean; blur?: number}> = ({x, y, r = 34, on = 1, icon, iconO = 0, flare = true, blur = 0}) => {
	const frame = useCurrentFrame();
	const pulse = 1 + 0.06 * Math.sin(frame / 7);
	if (on <= 0.001) return null;
	const R = r * pulse * (0.6 + 0.4 * on);
	return (
		<div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: Math.min(1, on * 1.2), filter: blur ? `blur(${blur}px)` : undefined}}>
			<div style={{position: 'absolute', left: -R * 5, top: -R * 5, width: R * 10, height: R * 10, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,200,120,0.35), rgba(255,170,80,0.12) 45%, rgba(0,0,0,0))'}} />
			{flare ? <div style={{position: 'absolute', left: -R * 9, top: -2, width: R * 18, height: 4, background: 'linear-gradient(90deg, rgba(255,210,150,0), rgba(255,230,190,0.55), rgba(255,210,150,0))'}} /> : null}
			<div style={{position: 'absolute', left: -R, top: -R, width: R * 2, height: R * 2, borderRadius: '50%', background: 'radial-gradient(circle at 45% 40%, #fffdf6, #ffe7b8 45%, #ffbf6a 80%, rgba(255,170,80,0.6))', boxShadow: `0 0 ${R}px ${R * 0.4}px rgba(255,200,120,0.7)`}} />
			{icon && iconO > 0 ? (
				<div style={{position: 'absolute', left: -R * 0.7, top: -R * 0.7, opacity: iconO}}>
					<Icon kind={icon} size={R * 1.4} color="#7a4a1a" />
				</div>
			) : null}
		</div>
	);
};

// Havada asılı toz (hız 0 → zaman donar)
export const Dust: React.FC<{count?: number; speed?: number; color?: string; seed?: string; opacity?: number}> = ({count = 50, speed = 1, color = '#fff2d8', seed = 'dz', opacity = 0.6}) => {
	const frame = useCurrentFrame();
	const t = frame * speed;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity}}>
			{new Array(count).fill(0).map((_, i) => {
				const x = random(`${seed}x${i}`) * 1080 + Math.sin(t / 40 + i) * 18;
				const y = (random(`${seed}y${i}`) * 1920 - t * (0.3 + random(`${seed}v${i}`) * 0.6) + 1920 * 4) % 1920;
				const r = 1.2 + random(`${seed}r${i}`) * 3;
				return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={0.3 + random(`${seed}o${i}`) * 0.6} />;
			})}
		</svg>
	);
};

// ---------- Sinematik görünüm ----------
export const Grade: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{/* turuncu–camgöbeği ayrımı */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,60,80,0.25), rgba(0,0,0,0) 45%, rgba(255,130,50,0.12) 100%)', mixBlendMode: 'soft-light'}} />
			<AbsoluteFill style={{background: 'radial-gradient(78% 60% at 50% 46%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.72) 100%)'}} />
			<svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.12, mixBlendMode: 'overlay'}}>
				<filter id="d2-grain">
					<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 16} />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter="url(#d2-grain)" />
			</svg>
		</AbsoluteFill>
	);
};

// İnce, harf aralığı açık başlık
export const Title: React.FC<{text: string; start: number; end: number; top?: number; size?: number; sub?: string}> = ({text, start, end, top = 360, size = 64, sub}) => {
	const frame = useCurrentFrame();
	if (frame < start || frame > end) return null;
	const a = interpolate(frame, [start, start + 14, end - 10, end], [0, 1, 1, 0], clamp);
	const p = ease(interpolate(frame, [start, start + 28], [0, 1], clamp));
	return (
		<AbsoluteFill style={{top, alignItems: 'center', justifyContent: 'flex-start', pointerEvents: 'none'}}>
			<div style={{fontFamily: SANS, fontWeight: 600, fontSize: size, letterSpacing: `${0.14 + (1 - p) * 0.2}em`, color: '#fff', opacity: a, filter: `blur(${(1 - p) * 8}px)`, textShadow: '0 0 40px rgba(0,0,0,0.85)', whiteSpace: 'nowrap'}}>{text}</div>
			{sub ? <div style={{marginTop: 16, width: 120 * p, height: 2, background: C.accent, opacity: a}} /> : null}
		</AbsoluteFill>
	);
};

export const Captions: React.FC<{top?: number}> = ({top = 1450}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const chunks = useMemo(() => buildChunks(CUES), []);
	const t = frame / fps;
	const cur = chunks.find((c) => t >= c.start && t < c.end + 0.1);
	if (!cur) return null;
	const local = frame - cur.start * fps;
	const a = interpolate(local, [0, 5], [0, 1], clamp);
	const dur = (cur.end - cur.start) * fps;
	return (
		<AbsoluteFill style={{top, alignItems: 'center', justifyContent: 'flex-start', pointerEvents: 'none'}}>
			<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 18px', maxWidth: 900, fontFamily: SANS, fontWeight: 700, fontSize: 58, lineHeight: 1.16, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 10}px)`}}>
				{cur.words.map((w, i) => (
					<span key={i} style={{color: w.hi ? C.accent : '#fff', opacity: local >= (i / cur.words.length) * dur ? 1 : 0.6, WebkitTextStroke: '6px rgba(0,0,0,0.8)', paintOrder: 'stroke fill', textShadow: '0 4px 22px rgba(0,0,0,0.85)'}}>
						{w.w}
					</span>
				))}
			</div>
		</AbsoluteFill>
	);
};
