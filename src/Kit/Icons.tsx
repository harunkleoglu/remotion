// Kanal kiti: ListCard ve başka sahnelerde kullanılan 220×220 simgeler.
import React from 'react';
import {useCurrentFrame} from 'remotion';

export const CoffeeIcon: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<svg width={220} height={220} viewBox="0 0 220 220">
			{[0, 1, 2].map((k) => (
				<path key={k} d={`M ${80 + k * 26} 70 q -14 -20 0 -40 q 14 -20 0 -40`} stroke="#d8d8e8" strokeWidth={5} fill="none" opacity={0.3 + 0.3 * Math.sin(frame / 6 + k)} transform={`translate(0 ${-(frame % 30) * 0.4})`} />
			))}
			<path d="M 50 90 L 170 90 L 156 190 Q 154 200 144 200 L 76 200 Q 66 200 64 190 Z" fill="#f0e6d8" />
			<path d="M 168 110 Q 205 110 200 140 Q 196 168 160 165" stroke="#f0e6d8" strokeWidth={12} fill="none" />
			<rect x={56} y={90} width={108} height={14} fill="#6b3f22" />
		</svg>
	);
};

export const StressIcon: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<svg width={220} height={220} viewBox="0 0 220 220">
			<circle cx={110} cy={120} r={62} fill="#c99a78" />
			<path d="M 60 70 l 20 -30 l 10 25 l 18 -32 l 10 30 l 20 -28 l 10 30 l 18 -22" stroke="#ff6a55" strokeWidth={7} fill="none" strokeLinejoin="round" transform={`translate(${Math.sin(frame * 1.7) * 3} 0)`} />
			<path d="M 85 112 l 16 6 M 135 112 l -16 6" stroke="#3a2418" strokeWidth={6} strokeLinecap="round" />
			<path d="M 90 150 q 20 -12 40 0" stroke="#3a2418" strokeWidth={6} fill="none" strokeLinecap="round" />
		</svg>
	);
};

export const TiredEyeIcon: React.FC = () => (
	<svg width={220} height={220} viewBox="0 0 220 220">
		<path d="M 20 110 Q 110 30 200 110 Q 110 190 20 110 Z" fill="#e8ecf8" />
		<circle cx={110} cy={110} r={36} fill="#3a5a9a" />
		<circle cx={110} cy={110} r={16} fill="#0b0f1e" />
		{[0, 1, 2, 3].map((k) => (
			<path key={k} d={`M ${60 + k * 30} 120 Q ${62 + k * 30} 136 ${58 + k * 30} 150`} stroke="#ff7a6a" strokeWidth={3} fill="none" opacity={0.7} />
		))}
	</svg>
);
