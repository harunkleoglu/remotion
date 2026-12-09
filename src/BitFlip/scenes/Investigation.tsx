import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, useCurrentFrame} from 'remotion';
import {clamp, ease, Rain, Stars, Tag} from '../components/Look';
import {C} from '../constants';

// Sahne 2 (7.29–13.66 sn): yağmurlu gece, seçim merkezi; içeride sonuçları inceleyen görevliler.
export const INV_SHOTS = {outside: 0, inside: 68, window: 118};
const X = 10; // çapraz geçiş süresi

const Fade: React.FC<{len: number; children: React.ReactNode; inFade?: boolean}> = ({len, children, inFade = true}) => {
	const frame = useCurrentFrame();
	const o = inFade ? interpolate(frame, [0, X], [0, 1], clamp) : 1;
	void len;
	return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

// ---------- Dış cephe ----------
const windows = (() => {
	const out: {x: number; y: number; lit: number}[] = [];
	for (let r = 0; r < 5; r++)
		for (let c = 0; c < 7; c++) {
			const lit = random(`w${r}-${c}`);
			out.push({x: 130 + c * 118, y: 650 + r * 128, lit: r === 3 && c === 3 ? 1 : lit > 0.62 ? 0.7 + lit * 0.3 : 0});
		}
	return out;
})();

const Facade: React.FC = () => (
	<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
		<defs>
			<linearGradient id="inv-sky" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#05080d" />
				<stop offset="1" stopColor="#162330" />
			</linearGradient>
			<linearGradient id="inv-wall" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#1a2229" />
				<stop offset="1" stopColor="#0d1216" />
			</linearGradient>
			<linearGradient id="inv-win" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#cfe9e4" />
				<stop offset="1" stopColor="#7fb2a8" />
			</linearGradient>
			<filter id="inv-blur">
				<feGaussianBlur stdDeviation="10" />
			</filter>
			<filter id="inv-ripple">
				<feTurbulence type="fractalNoise" baseFrequency="0.004 0.06" numOctaves={2} seed={3} />
				<feDisplacementMap in="SourceGraphic" scale="28" />
				<feGaussianBlur stdDeviation="4" />
			</filter>
		</defs>
		<rect width="1080" height="1920" fill="url(#inv-sky)" />
		{/* bina */}
		<rect x="70" y="560" width="940" height="760" fill="url(#inv-wall)" />
		<rect x="50" y="540" width="980" height="30" fill="#222c33" />
		{windows.map((w, i) => (
			<g key={i}>
				<rect x={w.x} y={w.y} width="86" height="96" fill={w.lit ? 'url(#inv-win)' : '#0a1014'} opacity={w.lit ? w.lit : 1} />
				{w.lit ? <rect x={w.x - 20} y={w.y - 20} width="126" height="136" fill="#9fe0d0" opacity={0.12} filter="url(#inv-blur)" /> : null}
				<rect x={w.x + 41} y={w.y} width="4" height="96" fill="#0c1216" />
			</g>
		))}
		{/* giriş */}
		<rect x="430" y="1180" width="220" height="140" fill="#0a0f12" />
		<rect x="440" y="1190" width="200" height="130" fill="#8fc5bb" opacity={0.25} />
		<rect x="380" y="1160" width="320" height="20" fill="#273239" />
		{/* sokak lambası */}
		<rect x="920" y="900" width="10" height="420" fill="#0c0f12" />
		<circle cx="905" cy="900" r="70" fill="#ffd9a0" opacity={0.18} filter="url(#inv-blur)" />
		<rect x="880" y="894" width="50" height="10" rx="5" fill="#ffe2b5" />
		{/* ıslak zemin ve yansımalar */}
		<rect x="0" y="1320" width="1080" height="600" fill="#06090b" />
		<g transform="translate(0 2640) scale(1 -1)" opacity={0.45} filter="url(#inv-ripple)">
			{windows.map((w, i) => (w.lit ? <rect key={i} x={w.x} y={w.y} width="86" height="96" fill="#9fd6ca" opacity={w.lit * 0.8} /> : null))}
			<rect x="440" y="1190" width="200" height="130" fill="#8fc5bb" opacity={0.4} />
			<circle cx="905" cy="900" r="50" fill="#ffd9a0" opacity={0.6} />
		</g>
	</svg>
);

const Outside: React.FC = () => {
	const frame = useCurrentFrame();
	const s = interpolate(frame, [0, 80], [1, 1.35], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#05080d'}}>
			<AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: '540px 1080px'}}>
				<Facade />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(30,50,60,0.35) 70%, rgba(0,0,0,0) 85%)'}} />
			<Rain count={220} opacity={0.6} seed="out" />
		</AbsoluteFill>
	);
};

// ---------- İç mekân ----------
const Person: React.FC<{x: number; y: number; s: number; bend?: number; frame: number; seed: number; standing?: boolean}> = ({x, y, s, bend = 0, frame, seed, standing}) => {
	const bob = Math.sin(frame / 28 + seed) * 2;
	return (
		<g transform={`translate(${x} ${y + bob}) scale(${s})`}>
			{standing ? <rect x={-34} y={60} width={68} height={210} rx={20} fill="#050708" /> : null}
			<path d="M -70 140 C -70 70, -40 50, 0 50 C 40 50, 70 70, 70 140 L 70 170 L -70 170 Z" fill="#050708" />
			<g transform={`rotate(${bend})`}>
				<ellipse cx={0} cy={10} rx={30} ry={36} fill="#050708" />
				{/* ekran ışığından kenar parlaması */}
				<path d="M 24 -12 C 34 0, 34 24, 22 40" stroke={C.phosphor} strokeOpacity={0.35} strokeWidth={3} fill="none" />
			</g>
			<path d="M 60 70 C 70 90, 72 120, 70 140" stroke={C.phosphor} strokeOpacity={0.25} strokeWidth={3} fill="none" />
		</g>
	);
};

const MiniCRT: React.FC<{x: number; y: number; s: number; frame: number; seed: number}> = ({x, y, s, frame, seed}) => {
	const fl = 0.85 + 0.15 * random(`m${seed}-${Math.floor(frame / 2)}`);
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<ellipse cx={0} cy={0} rx={150} ry={110} fill={C.phosphor} opacity={0.09 * fl} />
			<rect x={-60} y={-52} width={120} height={100} rx={10} fill="#4f4b42" />
			<rect x={-50} y={-44} width={100} height={76} rx={8} fill="#0b2416" />
			<rect x={-50} y={-44} width={100} height={76} rx={8} fill={C.phosphor} opacity={0.18 * fl} />
			{[0, 1, 2, 3].map((i) => (
				<rect key={i} x={-40} y={-34 + i * 16} width={40 + ((seed * 13 + i * 29) % 40)} height={6} fill={C.phosphor} opacity={0.6 * fl} />
			))}
			<rect x={-20} y={48} width={40} height={14} fill="#2f2c27" />
		</g>
	);
};

const Room: React.FC<{frame: number}> = ({frame}) => {
	const desks = [
		{y: 1120, s: 0.75, xs: [180, 540, 900]},
		{y: 1360, s: 1.0, xs: [120, 560, 1000]},
		{y: 1700, s: 1.4, xs: [260, 860]},
	];
	return (
		<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<defs>
				<linearGradient id="room-wall" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#0f1a1c" />
					<stop offset="1" stopColor="#1b2a2a" />
				</linearGradient>
				<linearGradient id="room-floor" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#141c1b" />
					<stop offset="1" stopColor="#050807" />
				</linearGradient>
				<filter id="room-glow">
					<feGaussianBlur stdDeviation="14" />
				</filter>
			</defs>
			<rect width="1080" height="1920" fill="url(#room-wall)" />
			{/* tavan ve floresanlar */}
			<polygon points="0,0 1080,0 1080,380 0,380" fill="#0b1213" />
			{[
				[160, 120, 380, 150],
				[700, 120, 920, 150],
				[250, 270, 470, 300],
				[610, 270, 830, 300],
			].map(([x1, y1, x2, y2], i) => {
				const fl = i === 2 ? 0.6 + 0.4 * (Math.floor(frame / 3) % 7 === 0 ? 0.3 : 1) : 1;
				return (
					<g key={i} opacity={fl}>
						<rect x={x1 - 30} y={y1 - 20} width={x2 - x1 + 60} height={y2 - y1 + 40} fill="#d8f3ec" opacity={0.25} filter="url(#room-glow)" />
						<rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} rx={6} fill="#e6fbf5" opacity={0.9} />
					</g>
				);
			})}
			<rect y="380" width="1080" height="560" fill="#16221f" opacity={0.6} />
			{/* arka duvarda pano ve dosya rafları */}
			<rect x="90" y="520" width="300" height="300" fill="#0b1112" stroke="#2a3836" strokeWidth={4} />
			{new Array(6).fill(0).map((_, i) => (
				<rect key={i} x={110 + (i % 3) * 92} y={540 + Math.floor(i / 3) * 140} width={70} height={110} fill="#cfd8d0" opacity={0.18} />
			))}
			<rect x="700" y="500" width="300" height="440" fill="#0c1314" />
			{new Array(4).fill(0).map((_, i) => (
				<rect key={i} x={712} y={520 + i * 104} width={276} height={84} fill="#1d2a28" />
			))}
			<polygon points="0,940 1080,940 1080,1920 0,1920" fill="url(#room-floor)" />
			{/* masalar, monitörler, kâğıtlar, görevliler */}
			{desks.map((d, r) =>
				d.xs.map((x, i) => (
					<g key={`${r}-${i}`}>
						<rect x={x - 200 * d.s} y={d.y} width={400 * d.s} height={26 * d.s} fill="#2a2620" />
						<rect x={x - 190 * d.s} y={d.y + 26 * d.s} width={380 * d.s} height={120 * d.s} fill="#0e0d0b" />
						<MiniCRT x={x - 60 * d.s} y={d.y - 60 * d.s} s={d.s} frame={frame} seed={r * 3 + i} />
						{[0, 1, 2, 3, 4].map((k) => (
							<rect key={k} x={x + 60 * d.s} y={d.y - k * 7 * d.s - 8 * d.s} width={110 * d.s} height={6 * d.s} fill="#d9dcd2" opacity={0.55} transform={`rotate(${(k % 2 ? 2 : -2) * 1} ${x + 110 * d.s} ${d.y})`} />
						))}
						{(r + i) % 2 === 0 ? <Person x={x + 40 * d.s} y={d.y + 10 * d.s} s={d.s * 1.1} bend={-8} frame={frame} seed={r * 5 + i} /> : null}
					</g>
				)),
			)}
			<Person x={760} y={1470} s={1.5} standing frame={frame} seed={9} bend={6} />
			{/* elde tutulan çıktı */}
			<rect x={640} y={1600} width={130} height={170} fill="#e5e7dd" opacity={0.75} transform="rotate(-12 700 1680)" />
		</svg>
	);
};

const Inside: React.FC = () => {
	const frame = useCurrentFrame();
	const s = interpolate(frame, [0, 70], [1.04, 1.12], clamp);
	const x = interpolate(frame, [0, 70], [0, -30], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<AbsoluteFill style={{transform: `translateX(${x}px) scale(${s})`, transformOrigin: '540px 1200px'}}>
				<Room frame={frame} />
			</AbsoluteFill>
			{/* havada asılı toz / derinlik pusu */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(200,240,230,0.06), rgba(0,0,0,0) 40%, rgba(0,0,0,0.5) 100%)'}} />
		</AbsoluteFill>
	);
};

// ---------- Pencere: bulutlar aralanır, yıldızlar ----------
const Window: React.FC = () => {
	const frame = useCurrentFrame();
	const tilt = ease(interpolate(frame, [0, 60], [0, 1], clamp));
	const part = interpolate(frame, [10, 70], [0, 1], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#020406'}}>
			<AbsoluteFill style={{transform: `translateY(${(1 - tilt) * -260}px) scale(${1.05 + tilt * 0.05})`}}>
				{/* dışarısı */}
				<div style={{position: 'absolute', left: 140, top: 360, width: 800, height: 1100, overflow: 'hidden', background: 'linear-gradient(180deg, #03060c, #0b1726)'}}>
					<Stars count={160} seed="win" w={800} h={1100} opacity={0.3 + part * 0.7} />
					{/* aralanan bulutlar */}
					<div style={{position: 'absolute', left: -300 - part * 260, top: 80, width: 800, height: 900, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(40,55,70,0.95), rgba(20,30,40,0))'}} />
					<div style={{position: 'absolute', left: 300 + part * 300, top: 220, width: 900, height: 900, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(40,55,70,0.95), rgba(20,30,40,0))'}} />
					<Rain count={90} opacity={0.35} seed="win" angle={4} />
				</div>
				{/* pencere çerçevesi */}
				<div style={{position: 'absolute', left: 120, top: 340, width: 840, height: 1140, border: '22px solid #1a201f', boxShadow: 'inset 0 0 60px rgba(0,0,0,0.9)'}} />
				<div style={{position: 'absolute', left: 530, top: 340, width: 20, height: 1140, background: '#1a201f'}} />
				<div style={{position: 'absolute', left: 120, top: 900, width: 840, height: 20, background: '#1a201f'}} />
				{/* camdaki damlalar */}
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					{new Array(70).fill(0).map((_, i) => {
						const x = 150 + random(`dx${i}`) * 780;
						const y = 380 + ((random(`dy${i}`) * 1060 + frame * random(`dv${i}`) * 1.2) % 1060);
						const r = 2 + random(`dr${i}`) * 5;
						return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 1.3} fill="#9cc4d6" opacity={0.35} />;
					})}
				</svg>
			</AbsoluteFill>
			<AbsoluteFill style={{background: `radial-gradient(60% 40% at 50% 100%, ${C.phosphor}18, rgba(0,0,0,0))`}} />
		</AbsoluteFill>
	);
};

export const Investigation: React.FC = () => {
	const s = INV_SHOTS;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Sequence durationInFrames={s.inside + X}>
				<Fade len={s.inside} inFade={false}>
					<Outside />
				</Fade>
			</Sequence>
			<Sequence from={s.inside} durationInFrames={s.window - s.inside + X}>
				<Fade len={s.window - s.inside}>
					<Inside />
				</Fade>
			</Sequence>
			<Sequence from={s.window}>
				<Fade len={999}>
					<Window />
				</Fade>
			</Sequence>
			<Tag />
		</AbsoluteFill>
	);
};
