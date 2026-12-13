// Ev Gencinin Günlüğü: sahnelerde ortak kullanılan nesneler ve katman yardımcıları (hepsi kodla çizilir).
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Character, CharacterProps} from '../Cast/Character';

export const W = 1080;
export const H = 1920;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth01 = (x: number) => {
	const t = clamp01(x);
	return t * t * (3 - 2 * t);
};
export const easeIn = (x: number) => clamp01(x) ** 2.2;
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
export const easeInOut = (x: number) => {
	const t = clamp01(x);
	return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
};
export const range = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));

/** Tam kare SVG katmanı; CSS filtresi (bulanıklık, parlama) bütün katmana uygulanır */
export const Layer: React.FC<{children: React.ReactNode; blur?: number; filter?: string; opacity?: number; transform?: string}> = ({children, blur = 0, filter, opacity, transform}) => (
	<AbsoluteFill style={{filter: [blur > 0.05 ? `blur(${blur}px)` : '', filter ?? ''].join(' ').trim() || undefined, opacity, transform}}>
		<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{overflow: 'visible'}}>
			{children}
		</svg>
	</AbsoluteFill>
);

/** Karakter: (x, y) başın tepesi, s ölçek. Kendi katmanında çizilir (alan derinliği ve kenar ışığı için).
 * Not: kimlikler belge genelinde benzersiz olmalı; resetIds() yalnızca sahnenin kökünde, karede bir kez çağrılır. */
export const Actor: React.FC<CharacterProps & {x: number; y: number; s: number; blur?: number; rim?: string; flip?: boolean}> = ({x, y, s, blur = 0, rim, flip, ...p}) => {
	return (
		<Layer blur={blur} filter={rim ? `drop-shadow(0 0 ${3 * s}px ${rim}) drop-shadow(0 0 ${10 * s}px ${rim})` : undefined}>
			<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
				<Character {...p} />
			</g>
		</Layer>
	);
};

/** Mezuniyet kepi (2B): tepeden hafif açıyla görülen kare tabla + takke + püskül. tilt 0 → yandan, 1 → tepeden */
export const Mortarboard: React.FC<{x: number; y: number; s: number; rot: number; tilt?: number; spin?: number; tassel?: string; color?: string}> = ({x, y, s, rot, tilt = 0.45, spin = 0, tassel = '#d9a93e', color = '#1c1c22'}) => {
	const a = (spin * Math.PI) / 180;
	const corners = [0, 1, 2, 3].map((i) => {
		const t = a + (i * Math.PI) / 2 + Math.PI / 4;
		return [Math.cos(t) * 70, Math.sin(t) * 70 * tilt] as const;
	});
	const top = 'M' + corners.map((c) => `${c[0].toFixed(1)} ${c[1].toFixed(1)}`).join(' L') + ' Z';
	const sway = Math.sin(a * 2) * 8;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			<path d={`M-40 ${6} Q-42 ${44} 0 ${48} Q42 ${44} 40 ${6} Z`} fill="#101014" />
			<path d={top} fill="#000" transform="translate(0 6)" opacity={0.9} />
			<path d={top} fill={color} />
			<path d={top} fill="#fff" opacity={0.07} />
			<path d={`M0 0 Q${30 + sway} 4 ${44 + sway} 10 L${46 + sway} 52`} fill="none" stroke={tassel} strokeWidth={3.5} strokeLinecap="round" />
			<path d={`M${41 + sway} 50 L${51 + sway} 50 L${53 + sway} 72 L${39 + sway} 72 Z`} fill={tassel} />
			<circle r={4.5} fill={tassel} />
		</g>
	);
};

/** Dağınık ışık lekeleri (odak dışı ışıklar) */
export const Bokeh: React.FC<{n: number; seed: string; f: number; colors: string[]; y0?: number; y1?: number; r0?: number; r1?: number; drift?: number; opacity?: number}> = ({n, seed, f, colors, y0 = 0, y1 = H, r0 = 20, r1 = 70, drift = 0.3, opacity = 0.5}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const r = r0 + random(`${seed}r${i}`) * (r1 - r0);
			const x = ((random(`${seed}x${i}`) * (W + 200) + f * drift * (0.5 + random(`${seed}v${i}`))) % (W + 200)) - 100;
			const y = y0 + random(`${seed}y${i}`) * (y1 - y0);
			const c = colors[Math.floor(random(`${seed}c${i}`) * colors.length)];
			const tw = 0.75 + 0.25 * Math.sin(f / 14 + i);
			return <circle key={i} cx={x} cy={y} r={r} fill={c} opacity={opacity * tw * (0.4 + random(`${seed}o${i}`) * 0.6)} />;
		})}
	</g>
);

/** Havada süzülen konfeti */
export const Confetti: React.FC<{n: number; seed: string; f: number; colors: string[]; fall?: number; size?: number}> = ({n, seed, f, colors, fall = 2.2, size = 1}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const sp = fall * (0.6 + random(`${seed}s${i}`) * 0.8);
			const y = ((random(`${seed}y${i}`) * (H + 300) + f * sp) % (H + 300)) - 150;
			const x = random(`${seed}x${i}`) * W + Math.sin(f / 18 + i * 1.7) * 30;
			const rot = f * (3 + random(`${seed}r${i}`) * 6) + i * 40;
			const flipY = Math.abs(Math.cos(f / (6 + random(`${seed}f${i}`) * 6) + i));
			const c = colors[i % colors.length];
			return <rect key={i} x={-7 * size} y={-4 * size} width={14 * size} height={8 * size * flipY + 1} fill={c} transform={`translate(${x} ${y}) rotate(${rot})`} opacity={0.9} />;
		})}
	</g>
);

/** Güneş huzmeleri: bir noktadan yayılan yumuşak üçgenler */
export const Rays: React.FC<{x: number; y: number; f: number; n?: number; len?: number; color?: string; opacity?: number}> = ({x, y, f, n = 9, len = 2400, color = '#ffd9a0', opacity = 0.14}) => (
	<g style={{mixBlendMode: 'screen'}}>
		{Array.from({length: n}, (_, i) => {
			const a = ((i / n) * 360 + f * 0.08 + Math.sin(i * 3.1) * 12) * (Math.PI / 180);
			const w = 0.035 + 0.03 * Math.sin(i * 2.3);
			const p1 = [x + Math.cos(a - w) * len, y + Math.sin(a - w) * len];
			const p2 = [x + Math.cos(a + w) * len, y + Math.sin(a + w) * len];
			return <path key={i} d={`M${x} ${y} L${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]} Z`} fill={color} opacity={opacity * (0.6 + 0.4 * Math.sin(f / 30 + i))} />;
		})}
	</g>
);

/** Araba anahtarı (kumanda + metal ağız + halka). (x, y) kumandanın ortası. glint: 0…1 parlama süpürmesi */
export const CarKey: React.FC<{x: number; y: number; s: number; rot: number; glint: number}> = ({x, y, s, rot, glint}) => {
	const gx = -60 + glint * 260;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			<defs>
				<linearGradient id="kg-blade" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#f4f1ea" />
					<stop offset="0.5" stopColor="#a9a59c" />
					<stop offset="1" stopColor="#6f6b64" />
				</linearGradient>
				<linearGradient id="kg-fob" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#3a3a40" />
					<stop offset="1" stopColor="#0f0f12" />
				</linearGradient>
				<linearGradient id="kg-glint" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#fff" stopOpacity={0} />
					<stop offset="0.5" stopColor="#fff" stopOpacity={0.95} />
					<stop offset="1" stopColor="#fff" stopOpacity={0} />
				</linearGradient>
				<clipPath id="kg-clip">
					<path d="M34 -9 L150 -9 L158 -3 L150 3 L140 9 L34 9 Z" />
					<rect x={-42} y={-30} width={84} height={60} rx={22} />
				</clipPath>
			</defs>
			{/* halka */}
			<circle cx={-62} cy={0} r={22} fill="none" stroke="#c9c4ba" strokeWidth={4.5} />
			<circle cx={-62} cy={0} r={22} fill="none" stroke="#fff" strokeWidth={1.2} opacity={0.6} strokeDasharray="20 120" />
			{/* ağız */}
			<path d="M34 -9 L150 -9 L158 -3 L150 3 L140 9 L34 9 Z" fill="url(#kg-blade)" />
			<path d="M60 3 L70 -1 L80 4 L92 -1 L104 4 L116 0 L130 3" fill="none" stroke="#5e5a53" strokeWidth={2} />
			{/* kumanda */}
			<rect x={-42} y={-30} width={84} height={60} rx={22} fill="url(#kg-fob)" />
			<rect x={-42} y={-30} width={84} height={60} rx={22} fill="none" stroke="#56565e" strokeWidth={1.5} />
			<rect x={-26} y={-15} width={22} height={13} rx={5} fill="#26262c" stroke="#4a4a52" />
			<rect x={4} y={-15} width={22} height={13} rx={5} fill="#26262c" stroke="#4a4a52" />
			<rect x={-11} y={5} width={22} height={13} rx={5} fill="#26262c" stroke="#4a4a52" />
			<path d="M-20 -12 L-10 -8 L-20 -4" fill="none" stroke="#9a9aa2" strokeWidth={1.5} />
			<path d="M10 -12 h10 M15 -12 v6" fill="none" stroke="#9a9aa2" strokeWidth={1.5} />
			<g clipPath="url(#kg-clip)">
				<rect x={gx} y={-40} width={50} height={80} fill="url(#kg-glint)" transform="skewX(-20)" opacity={glint > 0 && glint < 1 ? 1 : 0} />
			</g>
		</g>
	);
};

/** Dört kollu parıltı yıldızı */
export const Sparkle: React.FC<{x: number; y: number; r: number; a: number}> = ({x, y, r, a}) =>
	a <= 0 ? null : (
		<g transform={`translate(${x} ${y})`} opacity={a} style={{mixBlendMode: 'screen'}}>
			<path d={`M0 ${-r} Q${r * 0.08} ${-r * 0.08} ${r} 0 Q${r * 0.08} ${r * 0.08} 0 ${r} Q${-r * 0.08} ${r * 0.08} ${-r} 0 Q${-r * 0.08} ${-r * 0.08} 0 ${-r} Z`} fill="#fff" />
			<circle r={r * 0.25} fill="#fff" />
		</g>
	);

/** Kahve fincanı + tabak (yandan); (x, y) fincan tabanının ortası */
export const CoffeeCup: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<ellipse cx={0} cy={4} rx={120} ry={22} fill="#e9e4da" />
		<ellipse cx={0} cy={0} rx={112} ry={18} fill="#f7f4ee" />
		<path d="M76 -120 C140 -120 140 -50 66 -46" fill="none" stroke="#ebe6dc" strokeWidth={16} />
		<path d="M-80 -150 L80 -150 L66 -12 Q0 8 -66 -12 Z" fill="#f4f1ea" />
		<path d="M-80 -150 L80 -150 L66 -12 Q0 8 -66 -12 Z" fill="url(#cup-shade)" />
		<ellipse cx={0} cy={-150} rx={80} ry={16} fill="#e7e1d6" />
		<ellipse cx={0} cy={-148} rx={70} ry={12} fill="#5a3522" />
		<ellipse cx={-12} cy={-150} rx={30} ry={5} fill="#c48a5a" opacity={0.6} />
		<defs>
			<linearGradient id="cup-shade" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stopColor="#000" stopOpacity={0.0} />
				<stop offset="0.65" stopColor="#000" stopOpacity={0.05} />
				<stop offset="1" stopColor="#000" stopOpacity={0.28} />
			</linearGradient>
		</defs>
	</g>
);

/** Kahve buharı: yükselen kıvrımlı yarı saydam çizgiler */
export const Steam: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke="#fff" strokeLinecap="round">
		{[0, 1, 2].map((i) => {
			const ph = f / 22 + i * 2.1;
			const dx = (i - 1) * 26;
			const d = `M${dx} 0 C${dx + 26 * Math.sin(ph)} -60 ${dx - 30 * Math.sin(ph + 1)} -120 ${dx + 18 * Math.sin(ph + 2)} -190 S${dx - 20 * Math.sin(ph)} -260 ${dx + 10 * Math.sin(ph + 1)} -320`;
			return <path key={i} d={d} strokeWidth={14 - i * 2} opacity={0.12 + 0.06 * Math.sin(ph * 1.3)} />;
		})}
	</g>
);

/** Dizüstü bilgisayar (arkadan, kapak izleyiciye dönük) */
export const LaptopBack: React.FC<{x: number; y: number; s: number; glow?: string}> = ({x, y, s, glow = '#bfe0ff'}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M-160 0 L-150 -210 Q-150 -218 -142 -218 L142 -218 Q150 -218 150 -210 L160 0 Z" fill="#c9ccd2" />
		<path d="M-160 0 L-150 -210 Q-150 -218 -142 -218 L142 -218 Q150 -218 150 -210 L160 0 Z" fill="url(#lap-shade)" />
		<path d="M-150 -212 L150 -212" stroke={glow} strokeWidth={3} opacity={0.6} />
		<circle cx={0} cy={-110} r={14} fill="#e6e8ec" opacity={0.7} />
		<path d="M-190 0 L190 0 L176 12 L-176 12 Z" fill="#a9adb4" />
		<defs>
			<linearGradient id="lap-shade" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stopColor="#fff" stopOpacity={0.25} />
				<stop offset="0.5" stopColor="#fff" stopOpacity={0} />
				<stop offset="1" stopColor="#000" stopOpacity={0.2} />
			</linearGradient>
		</defs>
	</g>
);
