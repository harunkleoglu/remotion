import React, {useMemo} from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {mix, Person} from './Look';

// Gece stadyumu: tribünlerdeki her nokta bir insan.
// sync: 0 → herkes kendi ritminde, 1 → herkes aynı anda parlar.
// wave: 0..1 arası tribünde gezen "meksika dalgası" konumu (-1 kapalı).
type Dot = {x: number; y: number; r: number; c: string; ph: number; rate: number; base: number};
const PAL = ['#ffd9a0', '#ffb070', '#fff0d8', '#ff8a5a', '#ffc98a', '#a9c8ff'];

export const useStands = () =>
	useMemo(() => {
		const dots: Dot[] = [];
		const R = 34;
		for (let k = 0; k < R; k++) {
			const u = k / (R - 1);
			const r = 2.6 + 7.4 * u ** 1.3;
			const dx = r * 3.1;
			const yRow = 520 + 960 * u ** 1.12;
			const n = Math.ceil(1200 / dx);
			for (let i = 0; i < n; i++) {
				const jx = (random(`sx${k}-${i}`) - 0.5) * dx * 0.5;
				const x = -60 + i * dx + jx + (k % 2) * dx * 0.5;
				const bowl = 70 * ((x - 540) / 540) ** 2 * (1 - u);
				const y = yRow - bowl + (random(`sy${k}-${i}`) - 0.5) * r * 0.8;
				dots.push({x, y, r: r * (0.75 + random(`sr${k}-${i}`) * 0.5), c: PAL[Math.floor(random(`sc${k}-${i}`) * PAL.length)], ph: random(`sp${k}-${i}`) * Math.PI * 2, rate: 0.6 + random(`sv${k}-${i}`) * 1.6, base: 0.22 + random(`sb${k}-${i}`) * 0.3});
			}
		}
		return dots;
	}, []);

export const Stadium: React.FC<{sync?: number; wave?: number; push?: number; beams?: number; dim?: number; arms?: number; flash?: number; rings?: number; originY?: number; tint?: number}> = ({sync = 0, wave = -1, push = 1, beams = 1, dim = 0, arms = 0, flash = 0, rings = 0, originY = 48, tint = 0}) => {
	const frame = useCurrentFrame();
	const dots = useStands();
	const t = frame / 30;
	// ortak tezahürat ritmi (~1,6 Hz), keskin tepeli
	const common = Math.max(0, Math.sin(t * Math.PI * 2 * 1.6)) ** 3;
	return (
		<AbsoluteFill style={{background: '#04060d', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: `50% ${originY}%`}}>
				{/* gökyüzü ve sis */}
				<AbsoluteFill style={{background: 'linear-gradient(180deg, #060a18 0%, #0c1428 30%, #1a1a2a 46%, #120c10 60%, #05060a 100%)'}} />
				<AbsoluteFill style={{background: 'radial-gradient(60% 18% at 50% 40%, rgba(255,190,120,0.22), rgba(0,0,0,0))'}} />
				{/* çatı kenarı */}
				<svg width={1080} height={1920} style={{position: 'absolute'}}>
					<path d="M -40 470 Q 540 400 1120 470 L 1120 505 Q 540 440 -40 505 Z" fill="#0b0d14" />
					{/* projektör kuleleri */}
					{[150, 930].map((x, i) => (
						<g key={i}>
							<rect x={x - 70} y={300} width={140} height={46} rx={6} fill="#151821" />
							{new Array(8).fill(0).map((_, j) => (
								<circle key={j} cx={x - 60 + (j % 4) * 40} cy={312 + Math.floor(j / 4) * 22} r={8} fill="#fff6e0" opacity={0.85 * beams + 0.1} />
							))}
						</g>
					))}
				</svg>
				{/* tribün noktaları */}
				<svg width={1080} height={1920} style={{position: 'absolute'}}>
					{dots.map((d, i) => {
						const own = Math.max(0, Math.sin(t * Math.PI * 2 * d.rate + d.ph)) ** 3;
						let b = d.base + 0.55 * mix(own * 0.6, common, sync);
						if (wave >= 0) {
							const w = Math.exp(-(((d.x / 1080 - wave) * 5) ** 2));
							b += 0.7 * w;
						}
						b *= 1 - dim;
						return <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.c} opacity={Math.min(1, b)} />;
					})}
				</svg>
				{/* ses halkaları: senkron anlarda tribünden yayılan dalga */}
				{rings > 0 ? (
					<svg width={1080} height={1920} style={{position: 'absolute', mixBlendMode: 'screen'}}>
						{[0, 1, 2].map((k) => {
							const p = ((t * 1.6 + k / 3) % 1);
							return <ellipse key={k} cx={540} cy={980} rx={80 + p * 700} ry={30 + p * 260} fill="none" stroke="#ffd59a" strokeWidth={3 + 6 * (1 - p)} opacity={rings * (1 - p) * 0.55} />;
						})}
					</svg>
				) : null}
				{/* projektör huzmeleri */}
				<AbsoluteFill style={{opacity: 0.55 * beams, mixBlendMode: 'screen'}}>
					<svg width={1080} height={1920}>
						<defs>
							<linearGradient id="st-beam" x1="0" y1="0" x2="0" y2="1">
								<stop offset="0" stopColor="#fff2d6" stopOpacity={0.55} />
								<stop offset="1" stopColor="#fff2d6" stopOpacity={0} />
							</linearGradient>
						</defs>
						<polygon points="110,330 190,330 760,1500 300,1500" fill="url(#st-beam)" opacity={0.5} />
						<polygon points="890,330 970,330 780,1500 320,1500" fill="url(#st-beam)" opacity={0.5} />
					</svg>
				</AbsoluteFill>
				{/* saha */}
				<svg width={1080} height={1920} style={{position: 'absolute'}}>
					<defs>
						<linearGradient id="st-grass" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#1f4a2a" />
							<stop offset="1" stopColor="#0a1a0e" />
						</linearGradient>
					</defs>
					<path d="M -40 1500 Q 540 1460 1120 1500 L 1120 1920 L -40 1920 Z" fill="url(#st-grass)" />
					{[0, 1, 2, 3, 4, 5].map((k) => (
						<path key={k} d={`M -40 ${1520 + k * 70 + k * k * 8} Q 540 ${1484 + k * 70 + k * k * 8} 1120 ${1520 + k * 70 + k * k * 8}`} stroke="rgba(255,255,255,0.05)" strokeWidth={30 + k * 8} fill="none" />
					))}
					<path d="M 540 1478 L 540 1920" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
					<ellipse cx={540} cy={1620} rx={230} ry={70} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={3} />
				</svg>
				{/* flaşlar */}
				{flash > 0 ? (
					<svg width={1080} height={1920} style={{position: 'absolute'}}>
						{new Array(26).fill(0).map((_, i) => {
							const cyc = 9 + Math.floor(random(`fl${i}`) * 14);
							const on = (frame + Math.floor(random(`fo${i}`) * cyc)) % cyc === 0;
							if (!on) return null;
							return <circle key={i} cx={random(`fx${i}`) * 1080} cy={560 + random(`fy${i}`) * 900} r={10 + random(`fr${i}`) * 10} fill="#fff" opacity={0.9 * flash} style={{filter: 'blur(3px)'}} />;
						})}
					</svg>
				) : null}
				{/* sıcak tint (gol anı vb.) */}
				{tint > 0 ? <AbsoluteFill style={{background: `rgba(255,150,60,${0.18 * tint})`, mixBlendMode: 'screen'}} /> : null}
			</AbsoluteFill>
			{/* ön plan: kollar havada silüetler */}
			{arms > 0 ? (
				<svg width={1080} height={1920} style={{position: 'absolute'}}>
					{[
						[110, 1960, 620, 1, 1],
						[400, 1990, 680, 1, 1],
						[690, 1960, 640, 1, 1],
						[980, 1990, 680, 1, 1],
					].map(([x, y, h, al, ar], i) => {
						const bob = Math.sin(t * Math.PI * 2 * 1.6 + i * 0.3) * 14 * sync;
						return <Person key={i} x={x} y={y + bob} h={h} armL={mix(0.1, al, arms)} armR={mix(0.1, ar, arms)} fill="#030407" rim="#ffcf8f" rimO={0.35} />;
					})}
				</svg>
			) : null}
		</AbsoluteFill>
	);
};
