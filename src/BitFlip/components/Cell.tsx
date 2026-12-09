import React, {useMemo} from 'react';
import {random} from 'remotion';
import {C, MONO, SANS} from '../constants';

// Tek bir bellek hücresinin temsili makro görünümü: erişim transistörü + yük depolayan kapasitör.
// level: 0..1 depolanan yük; track: parçacık izinin ilerlemesi (0..1); collect: izden toplanan yük (0..1)
export const CELL_BOX = {x: 360, y: 640, w: 360, h: 760};
const TRACK = {x1: 80, y1: 180, x2: 1000, y2: 1700};
const THRESH = 0.5;

export const CellMacro: React.FC<{frame: number; level: number; track?: number; collect?: number; value: 0 | 1; valuePop?: number; labels?: number}> = ({
	frame,
	level,
	track = 0,
	collect = 0,
	value,
	valuePop = 0,
	labels = 1,
}) => {
	const B = CELL_BOX;
	const atoms = useMemo(() => {
		const out: {x: number; y: number}[] = [];
		for (let y = 0; y < 1920; y += 44) for (let x = (y / 44) % 2 ? 22 : 0; x < 1080; x += 44) out.push({x, y});
		return out;
	}, []);
	const electrons = useMemo(() => new Array(90).fill(0).map((_, i) => ({u: random(`eu${i}`), v: random(`ev${i}`), ph: random(`ep${i}`) * 6.28})), []);
	// iz boyunca oluşan elektron–boşluk çiftleri
	const pairs = useMemo(() => new Array(46).fill(0).map((_, i) => ({t: i / 45 + (random(`pt${i}`) - 0.5) * 0.02, off: (random(`po${i}`) - 0.5) * 30, ang: random(`pa${i}`) * 6.28})), []);
	const filled = Math.max(0, Math.min(1, level));
	const innerTop = B.y + 120;
	const innerH = B.h - 150;
	const fillY = innerTop + innerH * (1 - filled);
	const lx = (t: number) => TRACK.x1 + (TRACK.x2 - TRACK.x1) * t;
	const ly = (t: number) => TRACK.y1 + (TRACK.y2 - TRACK.y1) * t;
	return (
		<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<defs>
				<radialGradient id="ce-bg" cx="0.5" cy="0.5" r="0.75">
					<stop offset="0" stopColor="#18202a" />
					<stop offset="1" stopColor="#05070a" />
				</radialGradient>
				<linearGradient id="ce-wall" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#5a4130" />
					<stop offset="0.15" stopColor={C.copper} />
					<stop offset="0.5" stopColor="#6b4a32" />
					<stop offset="0.85" stopColor={C.copper} />
					<stop offset="1" stopColor="#5a4130" />
				</linearGradient>
				<linearGradient id="ce-in" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#0b1016" />
					<stop offset="0.5" stopColor="#141c26" />
					<stop offset="1" stopColor="#0b1016" />
				</linearGradient>
				<linearGradient id="ce-charge" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#9fd8ff" stopOpacity={0.55} />
					<stop offset="1" stopColor="#3f8fd8" stopOpacity={0.25} />
				</linearGradient>
				<linearGradient id="ce-track" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor={C.particle} stopOpacity={0} />
					<stop offset="1" stopColor={C.particle} stopOpacity={0.9} />
				</linearGradient>
				<filter id="ce-glow" x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation="6" />
				</filter>
				<filter id="ce-soft">
					<feGaussianBlur stdDeviation="2" />
				</filter>
				<clipPath id="ce-clip">
					<rect x={B.x + 26} y={innerTop} width={B.w - 52} height={innerH} rx={30} />
				</clipPath>
			</defs>
			<rect width="1080" height="1920" fill="url(#ce-bg)" />
			{/* silikon kristal örgüsü */}
			{atoms.map((a, i) => (
				<circle key={i} cx={a.x} cy={a.y} r={3.2} fill="#3d4b5b" opacity={0.5} />
			))}
			{/* erişim transistörü ve hatlar */}
			<rect x={0} y={420} width={1080} height={30} fill={C.copper} opacity={0.35} />
			<rect x={B.x + 90} y={450} width={180} height={110} rx={10} fill="#2b3644" stroke="#5b6b7d" strokeWidth={3} />
			<rect x={B.x + 150} y={560} width={60} height={80} fill="#3b4a5c" />
			<rect x={890} y={0} width={30} height={1920} fill={C.copper} opacity={0.25} />
			{labels > 0 ? (
				<g opacity={labels} fontFamily={SANS} fontWeight={600} fontSize={26} fill="rgba(255,255,255,0.7)" letterSpacing={2}>
					<text x={B.x + 290} y={515}>TRANSİSTÖR</text>
					<text x={B.x + B.w + 30} y={B.y + 200}>KAPASİTÖR</text>
					<text x={B.x + B.w + 30} y={B.y + 236} fontSize={22} opacity={0.7}>
						yük = veri
					</text>
				</g>
			) : null}
			{/* kapasitör kuyusu */}
			<rect x={B.x} y={B.y} width={B.w} height={B.h} rx={50} fill="url(#ce-wall)" />
			<rect x={B.x + 26} y={innerTop} width={B.w - 52} height={innerH} rx={30} fill="url(#ce-in)" />
			<g clipPath="url(#ce-clip)">
				<rect x={B.x + 26} y={fillY} width={B.w - 52} height={innerH} fill="url(#ce-charge)" />
				{electrons.map((e, i) => {
					const y = innerTop + innerH * (1 - e.v * filled) - 10;
					if (y < fillY) return null;
					const x = B.x + 50 + e.u * (B.w - 100) + Math.sin(frame / 9 + e.ph) * 4;
					return <circle key={i} cx={x} cy={y + Math.cos(frame / 11 + e.ph) * 4} r={6} fill="#d8f0ff" opacity={0.85} />;
				})}
			</g>
			{/* eşik çizgisi */}
			<line x1={B.x + 10} x2={B.x + B.w - 10} y1={innerTop + innerH * (1 - THRESH)} y2={innerTop + innerH * (1 - THRESH)} stroke="#fff" strokeOpacity={0.35} strokeWidth={2} strokeDasharray="10 10" />
			{labels > 0 ? (
				<text x={B.x - 20} y={innerTop + innerH * (1 - THRESH) + 8} fontFamily={SANS} fontWeight={600} fontSize={22} fill="rgba(255,255,255,0.55)" textAnchor="end" opacity={labels}>
					eşik
				</text>
			) : null}
			{/* parçacık izi (temsili) */}
			{track > 0 ? (
				<g>
					<line x1={TRACK.x1} y1={TRACK.y1} x2={lx(track)} y2={ly(track)} stroke="url(#ce-track)" strokeWidth={3} />
					<line x1={TRACK.x1} y1={TRACK.y1} x2={lx(track)} y2={ly(track)} stroke={C.particle} strokeOpacity={0.25} strokeWidth={16} filter="url(#ce-glow)" />
					<circle cx={lx(track)} cy={ly(track)} r={9} fill="#fff" filter="url(#ce-soft)" opacity={track < 1 ? 1 : 0} />
					{pairs.map((p, i) => {
						if (p.t > track) return null;
						const age = Math.min(1, (track - p.t) * 6);
						const px = lx(p.t) + Math.cos(p.ang) * p.off;
						const py = ly(p.t) + Math.sin(p.ang) * p.off;
						// elektronlar kapasitöre doğru sürüklenir (toplanma)
						const cx = B.x + B.w / 2 + (random(`cx${i}`) - 0.5) * 200;
						const cy = innerTop + innerH * (0.95 - random(`cy${i}`) * 0.6);
						const near = Math.hypot(px - cx, py - cy) < 700;
						const k = near ? collect : 0;
						const ex = px + (cx - px) * k + 10 * age;
						const ey = py + (cy - py) * k;
						return (
							<g key={i} opacity={Math.min(1, age * 2) * (k > 0.97 ? 0 : 1)}>
								<circle cx={ex} cy={ey} r={6} fill="#bfe6ff" />
								<circle cx={px - 12 * age} cy={py + 4 * age} r={6} fill="none" stroke="#ffb27a" strokeWidth={2.5} />
							</g>
						);
					})}
				</g>
			) : null}
			{/* mantıksal değer */}
			<g transform={`translate(${B.x + B.w / 2} 330) scale(${1 + valuePop * 0.15})`}>
				<circle r={110} fill="none" stroke={value ? C.accent : '#7a8794'} strokeOpacity={0.5 + valuePop * 0.5} strokeWidth={4} />
				{valuePop > 0 ? <circle r={110 + valuePop * 80} fill="none" stroke={C.accent} strokeOpacity={(1 - valuePop) * 0.6} strokeWidth={3} /> : null}
				<text y={44} fontFamily={MONO} fontWeight={600} fontSize={130} textAnchor="middle" fill={value ? C.accent : '#c7d2dc'} style={{filter: value ? `drop-shadow(0 0 18px ${C.accent})` : 'none'}}>
					{value}
				</text>
			</g>
		</svg>
	);
};
