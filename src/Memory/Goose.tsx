// Rekonstrüktif Bellek · Kaz (Can'ın versiyonu). Beyaz evcil kaz, yandan (sağa bakar; flip ile sola).
// Kızgın: kanatlar açılıp çırpar, boyun öne ve aşağı uzanır, gaga açık tıslar (pembe dil), kaşlar çatık.
// Birim: kaz birimi; zemin y=0, yukarı −y; boy ~300, en ~±180.
import React from 'react';
import {nextId, S} from '../Cast/paint';

const C = {
	white: '#f4f1ea',
	whiteSh: '#bdb6aa',
	grey: '#d9d3c8',
	beak: '#f08a2a',
	beakSh: '#b85a14',
	nail: '#3a2a1e',
	mouth: '#7a2a2a',
	tongue: '#e27a8a',
	eye: '#1a1210',
	leg: '#f0902e',
	legSh: '#b8601a',
};

const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;

/** Kanat: omuzdan açılır; a derece (0 kapalı, gövdeye yatık … 1 tam açık, yukarı) */
const Wing: React.FC<{a: number; far?: boolean}> = ({a, far}) => {
	const ang = -8 - 78 * a; // omuz çevresinde dönüş
	const col = far ? C.grey : C.white;
	const sh = far ? '#a59e92' : C.whiteSh;
	// kanat: omuzdan arkaya uzanan, uçta tüy tırtıklı
	const d =
		'M0 0 C-30 -26 -96 -34 -150 -20 ' +
		'L-170 -6 L-152 2 L-172 16 L-150 20 L-164 36 L-140 34 L-148 50 L-120 42 ' +
		'C-80 40 -36 28 0 14 Z';
	return (
		<g transform={`translate(${far ? 34 : 20} ${far ? -150 : -138}) rotate(${ang}) scale(${far ? 0.92 : 1})`}>
			<S d={d} fill={col} sh={sh} off={[3, 5]} blur={4} />
			{[0, 1, 2].map((i) => (
				<path key={i} d={`M${-40 - i * 30} ${-14 + i * 2} C${-60 - i * 30} ${2 + i * 4} ${-70 - i * 30} ${20 + i * 4} ${-80 - i * 30} ${34}`} fill="none" stroke={sh} strokeWidth={2.5} opacity={0.7} />
			))}
		</g>
	);
};

export type GooseProps = {
	f?: number;
	/** kanat açıklığı 0…1 */
	flap?: number;
	/** gaga açıklığı 0…1 */
	hiss?: number;
	/** boyun: 0 dik … 1 öne ve aşağı uzanmış (saldırı) */
	neck?: number;
	/** yürüyüş evresi (bacaklar) */
	step?: number;
};

export const Goose: React.FC<GooseProps> = ({f = 0, flap = 0.7, hiss = 1, neck = 1, step = 0}) => {
	const fid = nextId('kaz');
	// baş konumu: dik ↔ saldırı
	const hx = 92 + 92 * neck;
	const hy = -292 + 118 * neck;
	const shake = hiss > 0.2 ? Math.sin(f * 2.1) * 2.5 : 0;
	const sa = Math.sin(step * Math.PI * 2);
	const leg = (k: number) => {
		const s = k > 0 ? sa : -sa;
		const fx = 10 * k + 22 * s;
		const lift = Math.max(0, s) * 18;
		return (
			<g key={k}>
				<path d={`M${8 * k} -52 L${fx} ${-6 - lift}`} stroke={k > 0 ? C.leg : C.legSh} strokeWidth={9} strokeLinecap="round" />
				{/* perdeli ayak */}
				<path d={`M${fx - 8} ${-6 - lift} L${fx + 26} ${-lift} L${fx + 20} ${4 - lift} L${fx - 10} ${2 - lift} Z`} fill={k > 0 ? C.leg : C.legSh} />
			</g>
		);
	};
	const neckD = `M30 -150 C${50 + 10 * neck} ${-196 + 20 * neck} ${hx - 70 + 10 * neck} ${hy + 60 - 30 * neck} ${hx - 18} ${hy + 10} L${hx + 6} ${hy + 26} C${hx - 40 + 20 * neck} ${hy + 90 - 30 * neck} ${70 + 20 * neck} ${-150 + 20 * neck} 78 -112 Z`;
	const open = 4 + 16 * hiss;
	return (
		<g>
			<ellipse cx={10} cy={2} rx={110} ry={14} fill="#000" opacity={0.18} />
			<g transform={`translate(${shake * 0.4} 0)`}>
				{[-1, 1].map(leg)}
				<Wing a={flap * (0.9 + 0.1 * Math.sin(f * 0.9))} far />
				{/* gövde ve kuyruk */}
				<S d="M-104 -150 L-136 -176 L-120 -140 Z" fill={C.white} sh={C.whiteSh} off={[2, 3]} blur={2} />
				<S d={`M-120 -140 C-120 -176 -60 -188 10 -176 C70 -168 104 -140 98 -100 C92 -60 40 -44 -20 -46 C-80 -48 -122 -80 -126 -112 Z`} fill={C.white} sh={C.whiteSh} off={[4, 8]} blur={8} />
				{/* karın tüyleri */}
				<path d="M-70 -60 q14 6 28 0 M-30 -54 q14 6 28 0 M10 -54 q14 6 28 0" fill="none" stroke={C.whiteSh} strokeWidth={2} opacity={0.6} />
				{/* boyun */}
				<S d={neckD} fill={C.white} sh={C.whiteSh} off={[3, 5]} blur={4} />
				<g transform={`translate(${hx + shake} ${hy}) rotate(${-8 + 28 * neck})`}>
					{/* baş */}
					<S d={ell(0, 0, 30, 24)} fill={C.white} sh={C.whiteSh} off={[2, 4]} blur={3} />
					{/* gaga: alt ve üst çene, arada ağız + dil */}
					<g transform={`translate(22 4)`}>
						<path d={`M0 -6 L52 ${-4 + open * 0.2} L50 ${open * 0.5} L0 ${open * 0.6} Z`} fill={C.mouth} />
						<path d={`M8 ${open * 0.2} C24 ${open * 0.1} 36 ${open * 0.2} 44 ${open * 0.3}`} stroke={C.tongue} strokeWidth={5} strokeLinecap="round" fill="none" />
						{/* üst gaga */}
						<S d={`M-4 -14 C20 -16 44 -12 58 ${-6 - open * 0.25} L56 ${-2 - open * 0.25} C40 ${-2 - open * 0.15} 20 -2 -4 0 Z`} fill={C.beak} sh={C.beakSh} off={[1, 2]} blur={1} />
						<path d={`M52 ${-8 - open * 0.25} L60 ${-5 - open * 0.25} L56 ${-1 - open * 0.25} Z`} fill={C.nail} />
						{/* alt gaga */}
						<S d={`M-2 4 C18 ${6 + open * 0.6} 38 ${6 + open * 0.8} 50 ${4 + open} L48 ${9 + open} C34 ${12 + open * 0.8} 14 ${12 + open * 0.6} -2 12 Z`} fill={C.beak} sh={C.beakSh} off={[1, 2]} blur={1} />
					</g>
					{/* öfkeli göz ve kaş */}
					<circle cx={10} cy={-6} r={5} fill={C.eye} />
					<circle cx={11.5} cy={-7.5} r={1.5} fill="#fff" />
					<path d="M-2 -18 L22 -10" stroke="#5a5046" strokeWidth={4} strokeLinecap="round" />
				</g>
				<Wing a={flap} />
			</g>
			{/* tıslama çizgileri */}
			{hiss > 0.5 ? (
				<g opacity={(hiss - 0.5) * 2 * (0.5 + 0.5 * Math.sin(f * 1.4))} transform={`translate(${hx + 90} ${hy + 8})`}>
					{[-1, 0, 1].map((k) => (
						<path key={k} d={`M0 ${k * 14} q14 ${-6 + k * 4} 28 ${k * 10}`} stroke="#ffffff" strokeWidth={3} fill="none" strokeLinecap="round" id={`${fid}-${k}`} />
					))}
				</g>
			) : null}
		</g>
	);
};
