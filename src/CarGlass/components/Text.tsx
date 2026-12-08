import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CUES, Cue, buildChunks} from '../captions';
import {C, SANS} from '../constants';

// 3–4 kelimelik altyazılar; önemli kelimeler sarı ve hafif büyük.
export const Captions: React.FC<{cues?: Cue[]; top?: number}> = ({cues = CUES, top = 1420}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const chunks = useMemo(() => buildChunks(cues), [cues]);
	const t = frame / fps;
	const cur = chunks.find((c) => t >= c.start && t < c.end + 0.1);
	if (!cur) return null;
	const local = frame - cur.start * fps;
	const pop = spring({frame: local, fps, config: {damping: 14, stiffness: 240, mass: 0.6}});
	const dur = (cur.end - cur.start) * fps;
	return (
		<AbsoluteFill style={{top, alignItems: 'center', justifyContent: 'flex-start', pointerEvents: 'none'}}>
			<div
				style={{
					display: 'flex',
					flexWrap: 'wrap',
					justifyContent: 'center',
					gap: '0 26px',
					maxWidth: 900,
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 70,
					lineHeight: 1.12,
					textAlign: 'center',
					transform: `translateY(${(1 - pop) * 24}px) scale(${0.88 + pop * 0.12})`,
					opacity: Math.min(1, pop * 1.5),
				}}
			>
				{cur.words.map((w, i) => {
					// kelimeler konuşma sırasıyla hafifçe parlar
					const active = local >= (i / cur.words.length) * dur;
					return (
						<span
							key={i}
							style={{
								color: w.hi ? C.accent : '#fff',
								opacity: active ? 1 : 0.55,
								display: 'inline-block',
								WebkitTextStroke: '10px rgba(0,0,0,0.9)',
								paintOrder: 'stroke fill',
								textShadow: '0 6px 20px rgba(0,0,0,0.7)',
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

// Büyük, vurucu ekran yazısı (yumruk gibi gelir, hafif sallanır).
export const Punch: React.FC<{
	text: string;
	start: number;
	end: number;
	top?: number;
	size?: number;
	color?: string;
	bg?: string;
	rotate?: number;
}> = ({text, start, end, top = 300, size = 104, color = '#111', bg = C.accent, rotate = -3}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < start || frame > end) return null;
	const s = spring({frame: frame - start, fps, config: {damping: 9, stiffness: 200}});
	const out = interpolate(frame, [end - 6, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{top, alignItems: 'center', justifyContent: 'flex-start', pointerEvents: 'none'}}>
			<div
				style={{
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: size,
					lineHeight: 1.02,
					color,
					background: bg,
					padding: '14px 34px 20px',
					borderRadius: 20,
					textAlign: 'center',
					maxWidth: 960,
					transform: `scale(${(0.4 + s * 0.6) * (0.9 + out * 0.1)}) rotate(${rotate}deg)`,
					opacity: out,
					boxShadow: `0 0 60px ${bg}88, 0 24px 60px rgba(0,0,0,0.6)`,
				}}
			>
				{text}
			</div>
		</AbsoluteFill>
	);
};

// Küçük etiket (bilgi rozeti)
export const Label: React.FC<{text: string; color?: string; style?: React.CSSProperties}> = ({text, color = C.accent, style}) => (
	<div
		style={{
			fontFamily: SANS,
			fontWeight: 800,
			fontSize: 36,
			letterSpacing: 2,
			color: '#0b0b0b',
			background: color,
			padding: '8px 22px',
			borderRadius: 999,
			whiteSpace: 'nowrap',
			boxShadow: `0 0 30px ${color}66`,
			...style,
		}}
	>
		{text}
	</div>
);
