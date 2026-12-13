// Yüz parçaları, baş yerel koordinatlarında (önden bakış). Rig bunları yüz yüzeyine yerleştirir.
import React from 'react';
import {CharacterSpec, Expression} from './characters';
import {nextId} from './paint';

export const Eye: React.FC<{x: number; c: CharacterSpec; e: Expression; side: 1 | -1; blink?: number}> = ({x, c, e, side, blink = 0}) => {
	const y = 50;
	const w = c.body.eyeW;
	const open = e.eyeOpen * (1 - blink);
	const tr = side === -1 ? `translate(${2 * x} 0) scale(-1 1)` : undefined;
	if (open < 0.14) {
		// kapalı göz
		return (
			<g transform={tr}>
				<path d={`M${x - w - 0.6} ${y + 0.4} Q${x} ${y + 3.6} ${x + w + 0.4} ${y - 0.4}`} fill="none" stroke={c.colors.lash} strokeWidth={c.lashes ? 2.3 : 1.8} strokeLinecap="round" />
				{c.lashes ? <path d={`M${x + w} ${y - 0.2} l3 1 M${x + w - 3} ${y + 1.2} l2.4 2`} stroke={c.colors.lash} strokeWidth={1.3} strokeLinecap="round" /> : null}
				<path d={`M${x - w * 0.8} ${y - 4.2} Q${x} ${y - 6} ${x + w * 0.9} ${y - 3.6}`} fill="none" stroke={c.colors.skinSh} strokeWidth={1.1} opacity={0.7} />
			</g>
		);
	}
	const h = 5.4 * open;
	const id = nextId('ce');
	const almond = `M${x - w} ${y} Q${x - w * 0.2} ${y - h * 1.45} ${x + w} ${y - 0.6} Q${x + w * 0.1} ${y + h * 1.05} ${x - w} ${y} Z`;
	const ix0 = x + e.look[0];
	const ix = side === -1 ? 2 * x - ix0 : ix0;
	const iy = y + e.look[1] + 0.4;
	return (
		<g transform={tr}>
			<clipPath id={id}>
				<path d={almond} />
			</clipPath>
			<path d={almond} fill="#f8f4ef" />
			<g clipPath={`url(#${id})`}>
				<circle cx={ix} cy={iy} r={4.7} fill={c.colors.iris} />
				<circle cx={ix} cy={iy} r={4.7} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={0.8} />
				<circle cx={ix} cy={iy} r={2.2} fill="#120c0a" />
				<circle cx={ix - 1.4} cy={iy - 1.6} r={1.25} fill="#fff" />
				<path d={`M${x - w - 2} ${y - h * 2} H${x + w + 2} V${y - h * 0.35} Q${x} ${y - h * 1.05} ${x - w - 2} ${y - h * 0.3} Z`} fill={c.colors.skinSh} opacity={0.45} />
			</g>
			<path d={`M${x - w - 0.6} ${y + 0.3} Q${x - w * 0.2} ${y - h * 1.5} ${x + w + 0.4} ${y - 0.8}`} fill="none" stroke={c.colors.lash} strokeWidth={c.lashes ? 2.3 : 1.7} strokeLinecap="round" />
			{c.lashes ? <path d={`M${x + w} ${y - 1} l3.2 -2.4 M${x + w - 2.4} ${y - 2.8} l2.6 -2.8`} stroke={c.colors.lash} strokeWidth={1.4} strokeLinecap="round" /> : null}
			<path d={`M${x - w * 0.7} ${y + 3.6 * open} Q${x} ${y + 5.6 * open} ${x + w * 0.8} ${y + 2.4}`} fill="none" stroke={c.colors.skinSh} strokeWidth={1} opacity={0.6} />
			<path d={`M${x - w * 0.8} ${y - h * 1.25 - 2.2} Q${x} ${y - h * 1.7 - 2.6} ${x + w * 0.9} ${y - h * 1.05 - 2}`} fill="none" stroke={c.colors.skinSh} strokeWidth={1.1} opacity={0.7} />
		</g>
	);
};

/** talk: 0 kapalı … 1 tam açık (konuşma/dudak senkronu için) */
export const Mouth: React.FC<{c: CharacterSpec; e: Expression; talk?: number}> = ({c, e, talk = 0}) => {
	const lip = c.colors.lip;
	const dark = '#4a1c22';
	if (talk > 0.04 && e.mouth !== 'o') {
		const laugh = e.mouth === 'smile';
		// gülerken: geniş, alt dudağı aşağı sarkan "D" biçimli ağız
		const ry = laugh ? 2.4 + talk * 6 : 1.6 + talk * 6.5;
		const rx = laugh ? 13.5 - talk * 1.5 : 10 - talk * 2.5;
		const cy = laugh ? 81 : 82.5 + ry * 0.35;
		const up = laugh ? -1.8 : 0;
		const d = laugh
			? `M${-rx} ${cy + up} Q0 ${cy - ry * 0.35} ${rx} ${cy + up} Q${rx * 0.7} ${cy + ry * 1.9} 0 ${cy + ry * 1.95} Q${-rx * 0.7} ${cy + ry * 1.9} ${-rx} ${cy + up} Z`
			: `M${-rx} ${cy + up} Q0 ${cy - ry * 0.9} ${rx} ${cy + up} Q0 ${cy + ry * 1.25} ${-rx} ${cy + up} Z`;
		return (
			<g>
				<path d={d} fill={dark} />
				{laugh ? (
					<>
						<path d={`M${-rx * 0.86} ${cy + up + 0.8} Q0 ${cy - ry * 0.3 + 0.8} ${rx * 0.86} ${cy + up + 0.8} L${rx * 0.72} ${cy + up + 1 + ry * 0.42} Q0 ${cy + ry * 0.5} ${-rx * 0.72} ${cy + up + 1 + ry * 0.42} Z`} fill="#fbf7f0" />
						<path d={`M${-rx * 0.45} ${cy + ry * 1.75} Q0 ${cy + ry * 1.1} ${rx * 0.45} ${cy + ry * 1.75} Z`} fill="#b8545c" opacity={0.8} />
					</>
				) : (
					<path d={`M${-rx * 0.7} ${cy - ry * 0.45} Q0 ${cy - ry * 0.75} ${rx * 0.7} ${cy - ry * 0.45} L${rx * 0.62} ${cy - ry * 0.2} Q0 ${cy - ry * 0.4} ${-rx * 0.62} ${cy - ry * 0.2} Z`} fill="#fbf7f0" opacity={talk > 0.25 ? 1 : 0} />
				)}
				<path d={d} fill="none" stroke={lip} strokeWidth={2.4} strokeLinejoin="round" />
			</g>
		);
	}
	switch (e.mouth) {
		case 'smile':
			return (
				<g>
					<path d="M-14 80 Q0 95 14 80 Q0 84.5 -14 80 Z" fill={dark} />
					<path d="M-11.5 81.6 Q0 85.4 11.5 81.6 L10.5 84 Q0 87 -10.5 84 Z" fill="#fbf7f0" />
					<path d="M-14.5 80 Q0 96.5 14.5 80" fill="none" stroke={lip} strokeWidth={2.4} strokeLinecap="round" />
					<path d="M-15.5 79 Q-17.5 77.5 -18.5 75.5 M15.5 79 Q17.5 77.5 18.5 75.5" stroke={c.colors.skinSh} strokeWidth={1.3} strokeLinecap="round" fill="none" />
				</g>
			);
		case 'o':
			return (
				<g>
					<ellipse cx={0} cy={84.5} rx={6} ry={7.5} fill={dark} />
					<ellipse cx={0} cy={84.5} rx={6.6} ry={8.1} fill="none" stroke={lip} strokeWidth={2.6} />
				</g>
			);
		case 'side':
			return (
				<g>
					<path d="M-9 83.5 Q1 83.8 11 79.5 Q2 86.5 -9 83.5 Z" fill={lip} />
					<path d="M-9.5 83.5 Q1 83.2 11.5 79.2" fill="none" stroke="#6a2c32" strokeWidth={1.3} strokeLinecap="round" />
				</g>
			);
		default:
			return (
				<g>
					<path d="M-11 82 Q-5 78.6 0 80.4 Q5 78.6 11 82 Q0 83.6 -11 82 Z" fill={lip} />
					<path d="M-9 82.4 Q0 89.4 9 82.4 Q0 84.2 -9 82.4 Z" fill={lip} opacity={0.82} />
					<path d="M-11.5 82 Q0 84 11.5 82" fill="none" stroke="#6a2c32" strokeWidth={1.2} strokeLinecap="round" />
				</g>
			);
	}
};
