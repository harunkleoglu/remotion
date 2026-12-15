// Rekonstrüktif Bellek · Tavuk (eski telefon videosundaki "saldırgan" hayvan). Küçük, kızıl-kahve tavuk, yandan (sağa bakar).
// Birim: zemin y=0, yukarı −y; boy ~140 (kazın yarısı). peck: 0…1 başını öne uzatır · step: yürüyüş evresi.
import React from 'react';
import {S} from '../Cast/paint';

const C = {body: '#b5652e', bodySh: '#7a3c16', wing: '#8e4a20', tail: '#3a2a20', comb: '#d8282e', beak: '#f2b33a', leg: '#e8a83a'};

export const Chicken: React.FC<{f?: number; peck?: number; step?: number; flap?: number}> = ({f = 0, peck = 0, step = 0, flap = 0}) => {
	const sa = Math.sin(step * Math.PI * 2);
	const hx = 52 + 26 * peck;
	const hy = -104 + 30 * peck;
	const bob = Math.abs(sa) * -3;
	return (
		<g transform={`translate(0 ${bob})`}>
			<ellipse cx={4} cy={2 - bob} rx={56} ry={8} fill="#000" opacity={0.18} />
			{[-1, 1].map((k) => {
				const s = k > 0 ? sa : -sa;
				const fx = 6 * k + 12 * s;
				const lift = Math.max(0, s) * 10;
				return (
					<g key={k}>
						<path d={`M${4 * k} -34 L${fx} ${-4 - lift}`} stroke={C.leg} strokeWidth={4} strokeLinecap="round" />
						<path d={`M${fx - 6} ${-2 - lift} L${fx + 14} ${-2 - lift} M${fx} ${-2 - lift} L${fx + 10} ${4 - lift}`} stroke={C.leg} strokeWidth={3} strokeLinecap="round" />
					</g>
				);
			})}
			{/* kuyruk */}
			<path d="M-46 -70 C-70 -96 -66 -120 -52 -126 C-50 -104 -40 -90 -30 -80 Z" fill={C.tail} />
			<path d="M-44 -66 C-74 -82 -78 -104 -70 -112 C-60 -94 -48 -84 -36 -76 Z" fill="#5a3a24" />
			{/* gövde */}
			<S d="M-50 -70 C-52 -100 -10 -106 30 -96 C58 -88 62 -60 48 -42 C34 -26 -10 -24 -34 -36 C-48 -44 -50 -58 -50 -70 Z" fill={C.body} sh={C.bodySh} off={[3, 5]} blur={4} />
			{/* kanat */}
			<g transform={`rotate(${-30 * flap * (0.6 + 0.4 * Math.sin(f * 1.2))} 0 -76)`}>
				<path d="M-28 -78 C-6 -86 22 -80 26 -62 C10 -52 -16 -54 -30 -64 Z" fill={C.wing} />
			</g>
			{/* boyun ve baş */}
			<path d={`M22 -88 C34 -98 ${hx - 10} ${hy + 18} ${hx - 6} ${hy + 6} L${hx + 8} ${hy + 14} C${hx - 2} ${hy + 30} 44 -70 34 -66 Z`} fill={C.body} />
			<g transform={`translate(${hx} ${hy})`}>
				<circle cx={0} cy={0} r={14} fill={C.body} />
				{/* ibik ve gerdan */}
				<path d="M-10 -10 C-12 -22 -4 -24 -2 -14 C0 -26 8 -26 8 -14 C12 -22 18 -18 12 -8 Z" fill={C.comb} />
				<ellipse cx={10} cy={14} rx={5} ry={7} fill={C.comb} />
				{/* gaga */}
				<path d="M12 -4 L26 0 L12 4 Z" fill={C.beak} />
				<circle cx={5} cy={-3} r={3} fill="#120c08" />
				<circle cx={6} cy={-4} r={1} fill="#fff" />
			</g>
		</g>
	);
};
