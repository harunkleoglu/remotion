// Kanal kiti: her videoda tekrar kullanılan sahneler. Konuya özel sahneler videonun kendi klasöründe kalır.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, clamp, ease, mix, SANS, SERIF} from './Look';
import {SAFE} from './safe';

// ---------- hareket yardımcıları ----------

/** İrkilme darbesi (kare cinsinden): `at` karesinde 0→1, sonra sönümlü salınım; 24 karede biter. */
export const impulse = (frame: number, at: number) => {
	const d = frame - at;
	if (d < 0 || d > 24) return 0;
	if (d < 1) return d;
	return Math.exp(-(d - 1) / 3.5) * Math.cos((d - 1) * 0.75);
};

/** Sarsıntı ofseti: `amount` piksel genlikle titreşir. */
export const shake = (frame: number, amount: number) => ({x: Math.sin(frame * 2.3) * amount, y: Math.cos(frame * 1.9) * amount * 0.6});

/** Saniyeyi kareye çevirir (30 fps). */
export const sec = (x: number) => Math.round(x * 30);

export const outline: React.CSSProperties = {fontFamily: SANS, fontWeight: 800, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.9)', WebkitTextStroke: '10px rgba(0,0,0,0.75)', paintOrder: 'stroke fill'};

// ---------- Kanca: ilk karedeki soru ----------

/**
 * İlk karede tam görünen soru metni (solma yok). `lines` beyaz satırlar, `box` sarı kutudaki vurgu.
 * Kanal kuralı: izleyicinin kendi sorusu, jargonsuz.
 */
export const HookCard: React.FC<{lines: string[]; box?: string; top?: number; size?: number; opacity?: number}> = ({lines, box, top = 300, size = 80, opacity = 1}) => (
	<AbsoluteFill style={{top, alignItems: 'center', opacity, pointerEvents: 'none'}}>
		<div style={{...outline, fontSize: size, lineHeight: 1.06, textAlign: 'center', maxWidth: SAFE.textWidth + 80}}>
			{lines.map((l, i) => (
				<div key={i}>{l}</div>
			))}
		</div>
		{box ? (
			<div style={{marginTop: 16, fontFamily: SANS, fontWeight: 800, fontSize: size * 1.15, lineHeight: 1, color: '#16120e', background: C.accent, padding: '10px 28px 16px', borderRadius: 18, transform: 'rotate(-2deg)', boxShadow: `0 0 50px ${C.accent}66, 0 16px 40px rgba(0,0,0,0.6)`}}>{box}</div>
		) : null}
	</AbsoluteFill>
);

// ---------- İsim kartı: "bunun bir adı var" ----------

export const NameCard: React.FC<{title: string; accent?: string; sub?: string; kick?: boolean; top?: number; size?: number; background?: string}> = ({
	title,
	accent,
	sub,
	kick = true,
	top = 640,
	size = 130,
	background = 'radial-gradient(60% 40% at 50% 45%, #1a2550 0%, #070a16 75%)',
}) => {
	const frame = useCurrentFrame();
	const j = kick ? impulse(frame, 0) : 0;
	const p = ease(interpolate(frame, [0, 10], [0, 1], clamp));
	return (
		<AbsoluteFill style={{background, alignItems: 'center'}}>
			<div style={{position: 'absolute', top, width: '100%', textAlign: 'center', transform: `scale(${1 + 0.25 * (1 - p)}) translate(${Math.sin(frame * 2.7) * 18 * j}px, 0)`}}>
				<div style={{...outline, fontSize: size, lineHeight: 1}}>{title}</div>
				{accent ? <div style={{...outline, fontSize: size, lineHeight: 1.05, color: C.accent}}>{accent}</div> : null}
				{sub ? <div style={{marginTop: 26, fontFamily: SERIF, fontStyle: 'italic', fontSize: 44, color: 'rgba(220,230,255,0.85)', opacity: interpolate(frame, [8, 20], [0, 1], clamp)}}>{sub}</div> : null}
			</div>
		</AbsoluteFill>
	);
};

// ---------- Liste kartı: etkenler, adımlar, örnekler ----------

/** Başlık + alt başlık + sırayla gelen öğeler. `at`: her öğenin geliş karesi (sahne içi); seslendirmedeki kelimeye bağla. */
export const ListCard: React.FC<{header?: string; sub?: string; items: {icon: React.ReactNode; label: string}[]; at: number[]; top?: number; gap?: number; background?: string}> = ({
	header,
	sub,
	items,
	at,
	top = 520,
	gap = 300,
	background = 'radial-gradient(70% 50% at 50% 45%, #141a33 0%, #070912 80%)',
}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{background}}>
			{header ? <div style={{position: 'absolute', top: top - 190, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 32, letterSpacing: '0.22em', color: 'rgba(220,230,255,0.75)', opacity: interpolate(frame, [0, 10], [0, 1], clamp)}}>{header}</div> : null}
			{sub ? <div style={{position: 'absolute', top: top - 110, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: '0.16em', color: 'rgba(255,207,90,0.85)', opacity: interpolate(frame, [at[0] - 6, at[0] + 4], [0, 1], clamp)}}>{sub}</div> : null}
			{items.map((it, i) => {
				const a = interpolate(frame, [at[i], at[i] + 8], [0, 1], clamp);
				return (
					<div key={i} style={{position: 'absolute', top: top + i * gap, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, opacity: a, transform: `translateX(${(1 - ease(a)) * 80}px) scale(${0.9 + 0.1 * ease(a)})`}}>
						<div style={{width: 220, height: 220}}>{it.icon}</div>
						<div style={{width: 420, fontFamily: SANS, fontWeight: 800, fontSize: 64, color: '#fff', letterSpacing: '0.04em'}}>{it.label}</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// ---------- Beyin ----------

/** Beyin simgesi (SVG içinde kullan). lit: sol yarı ışığı 0–1; alarm: kırmızı alarm ve halkalar 0–1. */
export const Brain: React.FC<{x: number; y: number; s: number; lit: number; alarm?: number}> = ({x, y, s, lit, alarm = 0}) => {
	const frame = useCurrentFrame();
	const col = alarm > 0 ? `rgb(255,${Math.round(mix(190, 90, alarm))},${Math.round(mix(150, 80, alarm))})` : '#ffbfa0';
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{alarm > 0
				? [0, 1, 2].map((k) => {
						const p = (frame / 18 + k / 3) % 1;
						return <circle key={k} cx={0} cy={0} r={120 + p * 160} fill="none" stroke="#ff5a4a" strokeWidth={8 * (1 - p)} opacity={alarm * (1 - p)} />;
					})
				: null}
			<circle cx={0} cy={0} r={150} fill={col} opacity={0.12 + 0.25 * lit} style={{filter: 'blur(20px)'}} />
			<path d="M -110 10 C -140 -60 -90 -120 -30 -110 C -10 -140 50 -140 70 -105 C 130 -100 150 -30 120 10 C 140 60 90 110 40 95 C 10 120 -50 115 -70 90 C -120 90 -140 50 -110 10 Z" fill="#2a1e2e" stroke={col} strokeWidth={6} />
			{['M -80 -40 Q -50 -70 -20 -45', 'M -95 20 Q -60 0 -30 25', 'M -60 70 Q -30 50 -5 75', 'M -20 -90 Q -5 -50 -25 -10', 'M 20 -80 Q 50 -60 80 -75', 'M 30 -20 Q 70 -40 100 -10', 'M 20 50 Q 60 30 90 60', 'M 5 -40 Q 10 0 0 40'].map((d, i) => (
				<path key={i} d={d} stroke={col} strokeWidth={6} fill="none" strokeLinecap="round" opacity={i < 4 ? 0.35 + 0.65 * lit : 0.25 + 0.75 * alarm} />
			))}
		</g>
	);
};

// ---------- Etkileşim kapanışı: yorum · beğen · takip et ----------

/**
 * Sade, ince çizgili üç simge; seslendirmedeki çağrıyla eş zamanlı sırayla yanar, döngüden hemen önce söner.
 * `at`: her simgenin yandığı kare (video karesi). `hideAt`: sönmeye başladığı kare (genelde döngü başlangıcı).
 * Kapı Eşiği (sinematik) videosundaki kapanıştan alındı.
 */
export const Engage: React.FC<{at: [number, number, number]; hideAt: number; top?: number; labels?: [string, string, string]}> = ({at, hideAt, top = 1150, labels = ['yorum', 'beğen', 'takip et']}) => {
	const frame = useCurrentFrame();
	const icons: React.ReactNode[] = [
		<path key="c" d="M4 5h16v11H9l-5 4z" />,
		<path key="h" d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
		<g key="f">
			<circle cx="10" cy="8" r="3.5" />
			<path d="M3.5 19c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5" />
			<path d="M19 8v6M16 11h6" />
		</g>,
	];
	return (
		<AbsoluteFill style={{top, height: 'auto', flexDirection: 'row', justifyContent: 'center', gap: 100, pointerEvents: 'none'}}>
			{icons.map((d, i) => {
				const p = interpolate(frame, [at[i], at[i] + 10], [0, 1], clamp);
				const a = interpolate(frame, [at[i] - 14, at[i] - 2], [0, 1], clamp) * interpolate(frame, [hideAt - 6, hideAt + 8], [1, 0], clamp);
				const on = frame >= at[i];
				return (
					<div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: a}}>
						<svg width={70} height={70} viewBox="0 0 24 24" fill={on && i === 1 ? 'rgba(255,255,255,0.95)' : 'none'} stroke="rgba(255,255,255,0.92)" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" style={{transform: `scale(${1 + 0.12 * Math.sin(p * Math.PI)})`, filter: on ? 'drop-shadow(0 0 10px rgba(255,210,150,0.7))' : undefined}}>
							{d}
						</svg>
						<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 22, letterSpacing: '0.22em', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase'}}>{labels[i]}</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};
