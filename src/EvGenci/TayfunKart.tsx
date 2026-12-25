// Tayfun Abi'nin boynundaki el yazması kart. Göğüsle birlikte döner: yandan daralır, arkadayken görünmez.
import React from 'react';
import {SANS} from '../Kit/Look';

export const TayfunKart: React.FC<{view?: number}> = ({view = 0}) => {
	const a = (view * Math.PI) / 180;
	if (Math.cos(a) <= 0.12) return null;
	return (
		<g transform={`translate(${Math.sin(a) * 30} 0) scale(${Math.cos(a)} 1)`}>
			<path d="M-17 122 C-15 150 -7 180 -3 196 M17 122 C15 150 7 180 3 196" stroke="#5fc9b0" strokeWidth={3.4} fill="none" />
			<g transform="translate(0 195) rotate(3)">
				<rect x={-27} y={0} width={54} height={42} rx={4} fill="#fff" stroke="#c9c9c9" strokeWidth={0.8} />
				<text textAnchor="middle" fontFamily={SANS} fontSize={8} fontWeight={800} fill="#2a2a2a"><tspan x={0} y={13}>CEO</tspan><tspan x={0} y={24}>CTO</tspan><tspan x={0} y={35}>ÇAYCI</tspan></text>
			</g>
		</g>
	);
};
