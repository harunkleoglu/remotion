import React from 'react';
import {C, SANS} from '../constants';

export type IconKind = 'water' | 'phone' | 'book';

export const Icon: React.FC<{kind: IconKind; size?: number; color?: string}> = ({kind, size = 120, color = '#3b2f25'}) => (
	<svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
		{kind === 'water' ? (
			<g>
				<path d="M14 8h20l-3 32H17z" />
				<path d="M15.5 20h17" />
				<path d="M16.4 30c3 1.4 6 1.4 7.6 0s4.6-1.4 7.6 0" opacity={0.7} />
			</g>
		) : null}
		{kind === 'phone' ? (
			<g>
				<rect x="14" y="5" width="20" height="38" rx="4" />
				<path d="M21 38h6" />
			</g>
		) : null}
		{kind === 'book' ? (
			<g>
				<path d="M8 10c6-2 11-1 16 3v26c-5-4-10-5-16-3z" />
				<path d="M40 10c-6-2-11-1-16 3v26c5-4 10-5 16-3z" />
			</g>
		) : null}
	</svg>
);

// Yumuşak, buzlu düşünce balonu. dissolve: 0..1 dağılma (parçacıklara ayrılır)
export const Bubble: React.FC<{kind: IconKind; x: number; y: number; scale?: number; opacity?: number; dissolve?: number; blur?: number; tail?: 'left' | 'right' | 'none'; label?: string}> = ({
	kind,
	x,
	y,
	scale = 1,
	opacity = 1,
	dissolve = 0,
	blur = 0,
	tail = 'left',
	label,
}) => {
	const parts = new Array(26).fill(0).map((_, i) => {
		const a = (i / 26) * Math.PI * 2 + i;
		return {dx: Math.cos(a) * (60 + (i % 5) * 30), dy: Math.sin(a) * (50 + (i % 4) * 26) - 30, r: 4 + (i % 3) * 3};
	});
	const d = dissolve;
	return (
		<div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity, transform: `scale(${scale})`, filter: blur ? `blur(${blur}px)` : undefined}}>
			<div style={{position: 'absolute', left: -130, top: -110, width: 260, height: 220, opacity: 1 - d}}>
				<div
					style={{
						position: 'absolute',
						inset: 0,
						borderRadius: '50%',
						background: `radial-gradient(70% 70% at 40% 35%, #fffdf8, ${C.thought})`,
						boxShadow: '0 20px 60px rgba(0,0,0,0.35), inset 0 -10px 30px rgba(180,150,110,0.25)',
						transform: `scale(${1 + d * 0.3})`,
						filter: d > 0 ? `blur(${d * 14}px)` : undefined,
					}}
				/>
				<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${-d * 20}px)`, filter: d > 0 ? `blur(${d * 10}px)` : undefined}}>
					<Icon kind={kind} />
				</div>
				{tail !== 'none' ? (
					<>
						<div style={{position: 'absolute', left: tail === 'left' ? 20 : 200, top: 200, width: 44, height: 44, borderRadius: 22, background: C.thought, boxShadow: '0 8px 20px rgba(0,0,0,0.3)'}} />
						<div style={{position: 'absolute', left: tail === 'left' ? -4 : 236, top: 252, width: 24, height: 24, borderRadius: 12, background: C.thought, boxShadow: '0 6px 14px rgba(0,0,0,0.3)'}} />
					</>
				) : null}
			</div>
			{d > 0
				? parts.map((p, i) => (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: p.dx * (0.4 + d * 1.4) - p.r,
								top: p.dy * (0.4 + d * 1.4) - p.r - d * 60,
								width: p.r * 2,
								height: p.r * 2,
								borderRadius: '50%',
								background: C.thought,
								opacity: Math.sin(d * Math.PI) * 0.9,
							}}
						/>
					))
				: null}
			{label ? (
				<div style={{position: 'absolute', left: -200, top: 130, width: 400, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: '0.15em', color: '#fff', opacity: 1 - d, textShadow: '0 2px 12px rgba(0,0,0,0.6)'}}>{label}</div>
			) : null}
		</div>
	);
};
