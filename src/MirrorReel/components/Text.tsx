import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CUES, buildChunks} from '../captions';
import {COLORS, SANS, SERIF} from '../constants';

// Kısa, kelime kelime beliren altyazılar (platform arayüzünden uzak güvenli alanda).
export const Captions: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const chunks = useMemo(() => buildChunks(CUES), []);
	const t = frame / fps;
	const current = chunks.find((c) => t >= c.start && t < c.end + 0.12);
	if (!current) return null;
	const local = frame - current.start * fps;
	const pop = spring({frame: local, fps, config: {damping: 14, stiffness: 220, mass: 0.6}});
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', top: 1440, pointerEvents: 'none'}}>
			<div
				style={{
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 66,
					lineHeight: 1.12,
					color: COLORS.text,
					textAlign: 'center',
					maxWidth: 860,
					padding: '14px 30px',
					borderRadius: 22,
					background: 'rgba(5,7,12,0.42)',
					backdropFilter: 'blur(6px)',
					textShadow: '0 4px 18px rgba(0,0,0,0.85)',
					transform: `translateY(${(1 - pop) * 26}px) scale(${0.86 + pop * 0.14})`,
					opacity: Math.min(1, pop * 1.4),
					letterSpacing: -0.5,
				}}
			>
				{current.text}
			</div>
		</AbsoluteFill>
	);
};

// Sinematik başlık: harf harf açılan bulanıklık + parlama.
export const CineTitle: React.FC<{
	text: string;
	start: number;
	top?: number;
	size?: number;
	italic?: boolean;
	color?: string;
	glitch?: boolean;
	exitAt?: number;
}> = ({text, start, top = 300, size = 92, italic = true, color = COLORS.text, glitch = false, exitAt}) => {
	const frame = useCurrentFrame();
	const local = frame - start;
	if (local < 0) return null;
	const exit = exitAt !== undefined ? interpolate(frame, [exitAt, exitAt + 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
	if (exit <= 0) return null;
	const jitter = glitch && local < 14 ? (random(`g${frame}`) - 0.5) * 24 : 0;
	return (
		<AbsoluteFill style={{top, alignItems: 'center', justifyContent: 'flex-start', opacity: exit, pointerEvents: 'none'}}>
			<div
				style={{
					position: 'relative',
					fontFamily: SERIF,
					fontStyle: italic ? 'italic' : 'normal',
					fontWeight: 700,
					fontSize: size,
					color,
					textAlign: 'center',
					maxWidth: 940,
					lineHeight: 1.1,
					transform: `translateX(${jitter}px)`,
					textShadow: '0 0 40px rgba(255,210,150,0.45), 0 6px 24px rgba(0,0,0,0.9)',
					whiteSpace: 'pre-wrap',
				}}
			>
				{(() => {
					let idx = 0;
					return text.split('\n').map((line, li) => (
						<div key={li}>
							{line.split(' ').map((word, wi) => (
								<span key={wi} style={{display: 'inline-block', whiteSpace: 'nowrap', marginRight: '0.28em'}}>
									{Array.from(word).map((c) => {
										const i = idx++;
										const p = interpolate(local, [i * 1.2, i * 1.2 + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
										return (
											<span key={i} style={{opacity: p, filter: `blur(${(1 - p) * 12}px)`, display: 'inline-block', transform: `translateY(${(1 - p) * 18}px)`}}>
												{c}
											</span>
										);
									})}
								</span>
							))}
						</div>
					));
				})()}
				{glitch && local < 14 ? (
					<>
						<div style={{position: 'absolute', inset: 0, color: '#ff2a5c', mixBlendMode: 'screen', transform: `translate(${-jitter * 0.6 - 6}px, 2px)`, opacity: 0.7}}>{text}</div>
						<div style={{position: 'absolute', inset: 0, color: '#27e1ff', mixBlendMode: 'screen', transform: `translate(${jitter * 0.6 + 6}px, -2px)`, opacity: 0.7}}>{text}</div>
					</>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

// Küçük etiket rozeti.
export const Tag: React.FC<{text: string; color?: string; style?: React.CSSProperties}> = ({text, color = COLORS.accent, style}) => (
	<div
		style={{
			fontFamily: SANS,
			fontWeight: 800,
			fontSize: 34,
			letterSpacing: 4,
			color: '#0b0b0b',
			background: color,
			padding: '8px 22px',
			borderRadius: 999,
			boxShadow: `0 0 30px ${color}66`,
			...style,
		}}
	>
		{text}
	</div>
);
