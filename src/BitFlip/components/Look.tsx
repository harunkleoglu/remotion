import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {buildChunks} from '../../CarGlass/captions';
import {CUES} from '../captions';
import {C, SANS} from '../constants';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
/** Kamera geçişleri için: logaritmik ölçek interpolasyonu (zoom'da sabit hız hissi). */
export const logLerp = (a: number, b: number, t: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * t);

// Sinematik görünüm: gren, vinyet, hafif soğuk/sıcak renk ayarı, ince anamorfik parlama çizgisi.
export const Grade: React.FC<{tint?: string}> = ({tint = 'rgba(20,60,80,0.22)'}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<AbsoluteFill style={{background: tint, mixBlendMode: 'soft-light'}} />
			<AbsoluteFill style={{background: 'radial-gradient(80% 62% at 50% 47%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.78) 100%)'}} />
			<svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.11, mixBlendMode: 'overlay'}}>
				<filter id="bf-grain">
					<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 16} />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter="url(#bf-grain)" />
			</svg>
		</AbsoluteFill>
	);
};

// "Temsili canlandırma" etiketi
export const Tag: React.FC<{text?: string; opacity?: number}> = ({text = 'Temsili canlandırma', opacity = 1}) => (
	<div
		style={{
			position: 'absolute',
			top: 200,
			right: 60,
			fontFamily: SANS,
			fontWeight: 600,
			fontSize: 24,
			letterSpacing: 3,
			textTransform: 'uppercase',
			color: 'rgba(255,255,255,0.6)',
			opacity,
			padding: '6px 14px',
			border: '1px solid rgba(255,255,255,0.3)',
			borderRadius: 6,
		}}
	>
		{text}
	</div>
);

// Minimalist sinematik başlık: harf aralığı açılarak, bulanıklıktan netleşerek gelir.
export const Title: React.FC<{text: string; start: number; end: number; top?: number; size?: number; color?: string; sub?: string}> = ({
	text,
	start,
	end,
	top = 820,
	size = 92,
	color = '#fff',
	sub,
}) => {
	const frame = useCurrentFrame();
	if (frame < start || frame > end) return null;
	const a = interpolate(frame, [start, start + 14, end - 10, end], [0, 1, 1, 0], clamp);
	const p = ease(interpolate(frame, [start, start + 24], [0, 1], clamp));
	return (
		<AbsoluteFill style={{top, alignItems: 'center', justifyContent: 'flex-start', pointerEvents: 'none'}}>
			<div
				style={{
					fontFamily: SANS,
					fontWeight: 700,
					fontSize: size,
					letterSpacing: `${0.06 + (1 - p) * 0.2}em`,
					color,
					opacity: a,
					filter: `blur(${(1 - p) * 10}px)`,
					textShadow: '0 0 40px rgba(0,0,0,0.9), 0 0 18px rgba(255,255,255,0.15)',
					whiteSpace: 'nowrap',
				}}
			>
				{text}
			</div>
			{sub ? (
				<div style={{marginTop: 18, fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.3em', color: 'rgba(255,255,255,0.7)', opacity: a * p, textTransform: 'uppercase'}}>{sub}</div>
			) : null}
		</AbsoluteFill>
	);
};

// Altyazılar: en fazla 4 kelime; vurgular sıcak sarı.
export const Captions: React.FC<{top?: number}> = ({top = 1440}) => {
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
			<div
				style={{
					display: 'flex',
					flexWrap: 'wrap',
					justifyContent: 'center',
					gap: '0 20px',
					maxWidth: 900,
					fontFamily: SANS,
					fontWeight: 700,
					fontSize: 62,
					lineHeight: 1.15,
					textAlign: 'center',
					opacity: a,
					transform: `translateY(${(1 - a) * 12}px)`,
				}}
			>
				{cur.words.map((w, i) => {
					const active = local >= (i / cur.words.length) * dur;
					return (
						<span
							key={i}
							style={{
								color: w.hi ? C.accent : '#fff',
								opacity: active ? 1 : 0.6,
								display: 'inline-block',
								WebkitTextStroke: '7px rgba(0,0,0,0.85)',
								paintOrder: 'stroke fill',
								textShadow: '0 4px 24px rgba(0,0,0,0.8)',
							}}
						>
							{w.w}
						</span>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

// Yağmur: üç derinlik katmanında ince çizgiler
export const Rain: React.FC<{count?: number; opacity?: number; angle?: number; seed?: string; speed?: number}> = ({count = 160, opacity = 0.5, angle = 8, seed = 'r', speed = 1}) => {
	const frame = useCurrentFrame();
	const drops = useMemo(
		() =>
			new Array(count).fill(0).map((_, i) => {
				const depth = random(`${seed}d${i}`);
				return {x: random(`${seed}x${i}`) * 1300 - 110, y0: random(`${seed}y${i}`) * 2200, len: 30 + depth * 80, v: (30 + depth * 50) * speed, w: 0.8 + depth * 1.8, o: 0.15 + depth * 0.5};
			}),
		[count, seed, speed],
	);
	const dx = Math.tan((angle * Math.PI) / 180);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity}}>
			{drops.map((d, i) => {
				const y = ((d.y0 + frame * d.v) % 2200) - 140;
				const x = d.x + y * dx;
				return <line key={i} x1={x} y1={y} x2={x + d.len * dx} y2={y + d.len} stroke="#cfe3ff" strokeOpacity={d.o} strokeWidth={d.w} strokeLinecap="round" />;
			})}
		</svg>
	);
};

// Yıldızlar (titreşimli)
export const Stars: React.FC<{count?: number; seed?: string; opacity?: number; w?: number; h?: number}> = ({count = 260, seed = 's', opacity = 1, w = 1080, h = 1920}) => {
	const frame = useCurrentFrame();
	const stars = useMemo(
		() =>
			new Array(count).fill(0).map((_, i) => ({
				x: random(`${seed}x${i}`) * w,
				y: random(`${seed}y${i}`) * h,
				r: 0.5 + Math.pow(random(`${seed}r${i}`), 6) * 2.6,
				ph: random(`${seed}p${i}`) * 6.28,
				tint: random(`${seed}t${i}`),
			})),
		[count, seed, w, h],
	);
	return (
		<svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, opacity}}>
			{stars.map((s, i) => (
				<circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.tint > 0.85 ? '#ffe2c4' : s.tint < 0.15 ? '#cfe0ff' : '#fff'} opacity={0.45 + 0.55 * Math.abs(Math.sin(frame / 22 + s.ph))} />
			))}
		</svg>
	);
};
