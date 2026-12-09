import React, {useMemo} from 'react';
import {random} from 'remotion';
import {C, MONO} from '../constants';

// Anakart + bellek modülü + bellek çipinin içi (silikon kalıp ve hücreler).
// Tek bir vektör dünya; kamera viewBox ile hareket eder → her ölçekte net.
export type Cam = {cx: number; cy: number; w: number};
const H_RATIO = 16 / 9;

export const DIMM = {x: 150, y: 1090, w: 700, h: 84};
export const CHIP = {x: 503, y: 1104, w: 64, h: 48}; // hedef çip
export const DIE = {x: CHIP.x + 8, y: CHIP.y + 8, w: 48, h: 32};
export const GRID = {cols: 40, rows: 26};
export const CELL = DIE.w / GRID.cols; // 1.2
export const TARGET = {col: 21, row: 13};
export const cellCenter = (col: number, row: number) => ({x: DIE.x + (col + 0.5) * CELL, y: DIE.y + 0.6 + (row + 0.5) * CELL});
export const cellBit = (col: number, row: number) => (col === TARGET.col && row === TARGET.row ? 0 : random(`b${col}-${row}`) > 0.5 ? 1 : 0);

const Traces: React.FC = () => {
	const paths = useMemo(() => {
		const out: string[] = [];
		for (let i = 0; i < 260; i++) {
			let x = random(`tx${i}`) * 1000;
			let y = random(`ty${i}`) * 1800;
			let d = `M ${x.toFixed(1)} ${y.toFixed(1)}`;
			for (let k = 0; k < 4; k++) {
				const dir = Math.floor(random(`td${i}-${k}`) * 4);
				const len = 30 + random(`tl${i}-${k}`) * 160;
				const dx = [1, 0, -1, 0][dir] * len;
				const dy = [0, 1, 0, -1][dir] * len;
				// 45° köşe
				const c = Math.min(14, len / 3);
				x += dx;
				y += dy;
				d += ` L ${(x - Math.sign(dx) * c).toFixed(1)} ${(y - Math.sign(dy) * c).toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)}`;
			}
			out.push(d);
		}
		return out;
	}, []);
	return (
		<g>
			{paths.map((d, i) => (
				<path key={i} d={d} stroke={C.copper} strokeOpacity={0.35 + random(`to${i}`) * 0.25} strokeWidth={1.2 + random(`tw${i}`) * 2.2} fill="none" strokeLinejoin="round" />
			))}
			{new Array(320).fill(0).map((_, i) => (
				<circle key={i} cx={random(`vx${i}`) * 1000} cy={random(`vy${i}`) * 1800} r={2.4} fill="#0b1a12" stroke={C.copper} strokeOpacity={0.6} strokeWidth={1.2} />
			))}
			{/* yüzey montaj dirençleri / kondansatörleri */}
			{new Array(220).fill(0).map((_, i) => {
				const x = random(`smx${i}`) * 1000;
				const y = random(`smy${i}`) * 1800;
				const v = random(`smr${i}`) > 0.5;
				const w = v ? 6 : 12;
				const h = v ? 12 : 6;
				return (
					<g key={`sm${i}`}>
						<rect x={x} y={y} width={w} height={h} fill={random(`smc${i}`) > 0.5 ? '#1b1b1b' : '#8a6a3a'} />
						<rect x={x} y={y} width={v ? w : 2.5} height={v ? 2.5 : h} fill="#d8d4c8" />
						<rect x={v ? x : x + w - 2.5} y={v ? y + h - 2.5 : y} width={v ? w : 2.5} height={v ? 2.5 : h} fill="#d8d4c8" />
					</g>
				);
			})}
		</g>
	);
};

const Capacitor: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 20}) => (
	<g>
		<circle cx={x + 3} cy={y + 5} r={r} fill="#000" opacity={0.5} />
		<circle cx={x} cy={y} r={r} fill="url(#bd-cap)" stroke="#1a1a1c" strokeWidth={1.5} />
		<path d={`M ${x - r * 0.6} ${y} L ${x + r * 0.6} ${y} M ${x} ${y - r * 0.6} L ${x} ${y + r * 0.6}`} stroke="#6d6f75" strokeWidth={2} />
	</g>
);

const Chip: React.FC<{x: number; y: number; w: number; h: number; label?: string; open?: number}> = ({x, y, w, h, label, open = 0}) => (
	<g>
		{/* bacaklar */}
		{new Array(Math.floor(w / 6)).fill(0).map((_, i) => (
			<g key={i}>
				<rect x={x + 3 + i * 6} y={y - 3} width={2.4} height={4} fill="#c9c3b5" />
				<rect x={x + 3 + i * 6} y={y + h - 1} width={2.4} height={4} fill="#c9c3b5" />
			</g>
		))}
		<rect x={x + 2} y={y + 3} width={w} height={h} fill="#000" opacity={0.45} />
		<rect x={x} y={y} width={w} height={h} rx={1.5} fill="url(#bd-chip)" opacity={1 - open} />
		{label ? (
			<text x={x + w / 2} y={y + h / 2 + 2} fontFamily={MONO} fontSize={Math.min(7, w / 8)} fill="#8a8a8a" textAnchor="middle" opacity={1 - open}>
				{label}
			</text>
		) : null}
	</g>
);

export const BoardWorld: React.FC<{cam: Cam; frame: number; open?: number; highlight?: number; scan?: number}> = ({cam, frame, open = 0, highlight = 0, scan = 0}) => {
	const h = cam.w * H_RATIO;
	const vb = `${cam.cx - cam.w / 2} ${cam.cy - h / 2} ${cam.w} ${h}`;
	const sheen = (frame * 4) % 1600;
	const cells = useMemo(() => {
		const out: {x: number; y: number; b: number; c: number; r: number}[] = [];
		for (let r = 0; r < GRID.rows; r++) for (let c = 0; c < GRID.cols; c++) out.push({...cellCenter(c, r), b: cellBit(c, r), c, r});
		return out;
	}, []);
	const tgt = cellCenter(TARGET.col, TARGET.row);
	return (
		<svg viewBox={vb} width={1080} height={1920} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
			<defs>
				<radialGradient id="bd-pcb" cx="0.5" cy="0.6" r="0.8">
					<stop offset="0" stopColor="#123526" />
					<stop offset="1" stopColor="#06150e" />
				</radialGradient>
				<linearGradient id="bd-chip" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#2a2b2f" />
					<stop offset="1" stopColor="#0f1012" />
				</linearGradient>
				<radialGradient id="bd-cap" cx="0.35" cy="0.35" r="0.8">
					<stop offset="0" stopColor="#d9dbe0" />
					<stop offset="1" stopColor="#4c4f56" />
				</radialGradient>
				<linearGradient id="bd-gold" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#f2cf7a" />
					<stop offset="1" stopColor="#a87a2c" />
				</linearGradient>
				<linearGradient id="bd-die" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#2c3440" />
					<stop offset="0.5" stopColor="#3b4656" />
					<stop offset="1" stopColor="#222a33" />
				</linearGradient>
				<linearGradient id="bd-sheen" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#fff" stopOpacity={0} />
					<stop offset="0.5" stopColor="#fff" stopOpacity={0.08} />
					<stop offset="1" stopColor="#fff" stopOpacity={0} />
				</linearGradient>
				<filter id="bd-glow" x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation={CELL * 0.25} />
				</filter>
			</defs>
			<rect x={-2000} y={-2000} width={5000} height={6000} fill="#030806" />
			<rect x={0} y={0} width={1000} height={1800} fill="url(#bd-pcb)" />
			<Traces />
			{/* işlemci soketi */}
			<rect x={330} y={330} width={340} height={340} rx={10} fill="#16181b" stroke="#3a3d44" strokeWidth={4} />
			<rect x={380} y={380} width={240} height={240} rx={8} fill="#a7abb3" />
			<rect x={380} y={380} width={240} height={240} rx={8} fill="url(#bd-sheen)" />
			<text x={500} y={510} fontFamily={MONO} fontSize={18} fill="#5d6168" textAnchor="middle">
				CPU
			</text>
			{/* kondansatörler */}
			{[
				[260, 300],
				[260, 360],
				[260, 420],
				[740, 300],
				[740, 360],
				[740, 760],
				[300, 760],
				[360, 780],
			].map(([x, y], i) => (
				<Capacitor key={i} x={x} y={y} />
			))}
			{/* diğer yongalar */}
			<Chip x={120} y={820} w={120} h={90} label="I/O" />
			<Chip x={700} y={860} w={150} h={110} label="CTRL" />
			{/* bellek yuvaları */}
			{[0, 1].map((k) => (
				<g key={k}>
					<rect x={DIMM.x - 20} y={DIMM.y + k * 150 - 6} width={DIMM.w + 40} height={DIMM.h + 12} rx={4} fill="#111" />
					<rect x={DIMM.x} y={DIMM.y + k * 150} width={DIMM.w} height={DIMM.h} rx={3} fill="#0f3a24" stroke="#1d5a3a" strokeWidth={1} />
					{new Array(70).fill(0).map((_, i) => (
						<rect key={i} x={DIMM.x + 8 + i * 9.8} y={DIMM.y + k * 150 + DIMM.h - 10} width={6} height={9} fill="url(#bd-gold)" />
					))}
					{new Array(8).fill(0).map((_, i) => (k === 0 && i === 4 ? null : <Chip key={i} x={DIMM.x + 25 + i * 82} y={DIMM.y + k * 150 + 14} w={64} h={48} label="DRAM" />))}
				</g>
			))}
			<text x={DIMM.x} y={DIMM.y - 14} fontFamily={MONO} fontSize={12} fill="#cfd8cf" opacity={0.6}>
				DIMM1
			</text>
			{/* hedef çip: kapak açılınca silikon kalıp */}
			<rect x={DIE.x - 2} y={DIE.y - 2} width={DIE.w + 4} height={DIE.h + 4} fill="#1a1c20" />
			<rect x={DIE.x} y={DIE.y} width={DIE.w} height={DIE.h} fill="url(#bd-die)" />
			{/* hücre ızgarası */}
			<g opacity={open}>
				{cells.map((c, i) => {
					const isT = c.c === TARGET.col && c.r === TARGET.row;
					const lit = c.b === 1;
					const flick = scan > 0 && (c.r + Math.floor(frame / 2)) % GRID.rows === 0 ? 0.4 : 0;
					return (
						<g key={i}>
							<rect x={c.x - CELL * 0.42} y={c.y - CELL * 0.42} width={CELL * 0.84} height={CELL * 0.84} rx={CELL * 0.08} fill={lit ? '#21404c' : '#1a222b'} stroke={isT && highlight > 0 ? C.accent : '#4b5866'} strokeWidth={isT && highlight > 0 ? CELL * 0.08 : CELL * 0.025} />
							<text x={c.x} y={c.y + CELL * 0.22} fontFamily={MONO} fontWeight={600} fontSize={CELL * 0.62} textAnchor="middle" fill={lit ? '#bfefff' : '#6d7f8c'} opacity={(lit ? 0.95 : 0.6) + flick}>
								{c.b}
							</text>
						</g>
					);
				})}
				{/* satır/sütun hatları */}
				{new Array(GRID.rows + 1).fill(0).map((_, r) => (
					<line key={r} x1={DIE.x} x2={DIE.x + DIE.w} y1={DIE.y + 0.6 + r * CELL} y2={DIE.y + 0.6 + r * CELL} stroke={C.copper} strokeOpacity={0.25} strokeWidth={CELL * 0.03} />
				))}
				{highlight > 0 ? <circle cx={tgt.x} cy={tgt.y} r={CELL * 0.7} fill="none" stroke={C.accent} strokeOpacity={highlight} strokeWidth={CELL * 0.06} filter="url(#bd-glow)" /> : null}
			</g>
			<rect x={CHIP.x} y={CHIP.y} width={CHIP.w} height={CHIP.h} rx={1.5} fill="url(#bd-chip)" opacity={1 - open} />
			<text x={CHIP.x + CHIP.w / 2} y={CHIP.y + CHIP.h / 2 + 2} fontFamily={MONO} fontSize={7} fill="#8a8a8a" textAnchor="middle" opacity={1 - open}>
				DRAM
			</text>
			{/* hareketli ışık yansıması */}
			<rect x={sheen - 600} y={-200} width={400} height={2400} fill="url(#bd-sheen)" transform="rotate(20 500 900)" />
		</svg>
	);
};
