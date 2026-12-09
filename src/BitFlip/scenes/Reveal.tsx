import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {ScreenUI} from '../components/CRT';
import {clamp, ease} from '../components/Look';
import {C, SANS} from '../constants';
import {CrtDesk} from './Number';

// Sahne 6 (53.57–61.74 sn): yeniden sayım + not kartı → günümüz bilgisayarları ve sunucular
export const REVEAL_SHOTS = {recount: 0, card: 36, laptop: 125, servers: 182};
const S = REVEAL_SHOTS;
const X = 8;

const Laptop: React.FC<{frame: number}> = ({frame}) => {
	const s = interpolate(frame, [0, 70], [1.06, 1.0], clamp);
	return (
		<AbsoluteFill style={{background: 'radial-gradient(70% 50% at 50% 50%, #0d1622, #030507 75%)', transform: `scale(${s})`}}>
			{/* ekran: merkez (540, 900) — CRT ekranıyla eşleşir */}
			<div style={{position: 'absolute', left: 90, top: 560, width: 900, height: 600, borderRadius: 18, background: '#0b0d10', boxShadow: '0 0 0 3px #2b3038, 0 40px 120px rgba(80,140,220,0.25)'}}>
				<div style={{position: 'absolute', inset: 16, borderRadius: 8, background: 'linear-gradient(160deg, #142235, #0a111c)', overflow: 'hidden'}}>
					{new Array(12).fill(0).map((_, i) => (
						<div key={i} style={{position: 'absolute', left: 40 + (i % 2) * 420, top: 40 + Math.floor(i / 2) * 86, width: 360 * (0.4 + random(`lb${i}`) * 0.6), height: 16, borderRadius: 8, background: i % 3 === 0 ? 'rgba(140,190,255,0.55)' : 'rgba(200,220,255,0.22)'}} />
					))}
					<div style={{position: 'absolute', right: 40, bottom: 40, width: 260, height: 140, borderRadius: 12, border: '2px solid rgba(160,200,255,0.35)'}} />
				</div>
			</div>
			<div style={{position: 'absolute', left: 30, top: 1160, width: 1020, height: 40, borderRadius: '0 0 30px 30px', background: 'linear-gradient(180deg, #3a3f47, #1a1d22)'}} />
			<div style={{position: 'absolute', left: 140, top: 1200, width: 800, height: 220, background: 'radial-gradient(closest-side, rgba(90,150,230,0.12), rgba(0,0,0,0))'}} />
		</AbsoluteFill>
	);
};

const Servers: React.FC<{frame: number}> = ({frame}) => {
	const leds = useMemo(() => new Array(260).fill(0).map((_, i) => ({rack: i % 6, row: Math.floor(i / 6), ph: random(`sl${i}`), c: random(`sc${i}`)})), []);
	const z = interpolate(frame, [0, 80], [1, 1.12], clamp);
	// iki yanda perspektifli raf sıraları
	const racks = [
		{side: -1, d: 0},
		{side: -1, d: 1},
		{side: -1, d: 2},
		{side: 1, d: 0},
		{side: 1, d: 1},
		{side: 1, d: 2},
	];
	return (
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #05080c, #0a1018 50%, #04060a)', transform: `scale(${z})`, transformOrigin: '540px 900px'}}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="sv-floor" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#0e1620" />
						<stop offset="1" stopColor="#020304" />
					</linearGradient>
				</defs>
				<polygon points="0,1920 1080,1920 600,1000 480,1000" fill="url(#sv-floor)" />
				{/* tavan ışığı */}
				<polygon points="470,0 610,0 560,860 520,860" fill="#cfe2ff" opacity={0.06} />
				{racks.map((r, i) => {
					const k = Math.pow(0.55, r.d);
					const w = 300 * k;
					const h = 1250 * k;
					const x = r.side < 0 ? 540 - 80 - 360 * k - w * 0.2 : 540 + 80 + 360 * k - w * 0.8;
					const y = 900 - h * 0.48;
					return (
						<g key={i}>
							<rect x={x} y={y} width={w} height={h} fill="#0c1117" stroke="#1d2630" strokeWidth={2} />
							{new Array(22).fill(0).map((_, j) => (
								<rect key={j} x={x + 8 * k} y={y + 14 * k + j * (h - 28 * k) / 22} width={w - 16 * k} height={(h - 28 * k) / 22 - 4 * k} fill="#121a23" />
							))}
						</g>
					);
				})}
				{leds.map((l, i) => {
					const r = racks[l.rack];
					const k = Math.pow(0.55, r.d);
					const w = 300 * k;
					const h = 1250 * k;
					const x = r.side < 0 ? 540 - 80 - 360 * k - w * 0.2 : 540 + 80 + 360 * k - w * 0.8;
					const y = 900 - h * 0.48;
					const row = l.row % 22;
					const on = Math.sin(frame / (3 + l.ph * 6) + l.ph * 20) > 0.2;
					return (
						<circle
							key={i}
							cx={x + w * (0.2 + 0.6 * ((l.row * 7) % 10) / 10)}
							cy={y + 14 * k + (row + 0.5) * (h - 28 * k) / 22}
							r={3.2 * k + 0.6}
							fill={l.c > 0.75 ? '#7dd3a8' : l.c > 0.3 ? '#9fc6ff' : '#f2f5ff'}
							opacity={on ? 0.9 : 0.2}
						/>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};

const Card: React.FC<{frame: number}> = ({frame}) => {
	const a = interpolate(frame, [S.card, S.card + 14, S.laptop + 6, S.laptop + 16], [0, 1, 1, 0], clamp);
	const p = ease(interpolate(frame, [S.card, S.card + 20], [0, 1], clamp));
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', top: 1120, opacity: a}}>
			<div style={{padding: '26px 40px', borderRadius: 16, background: 'rgba(8,12,16,0.78)', border: '1px solid rgba(255,255,255,0.22)', backdropFilter: 'blur(6px)', transform: `translateY(${(1 - p) * 20}px)`, textAlign: 'center', maxWidth: 900}}>
				<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 46, color: C.accent}}>Kozmik parçacık:</div>
				<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 42, color: '#fff', marginTop: 8}}>Olası neden, kesin kanıt değil.</div>
			</div>
		</AbsoluteFill>
	);
};

export const Reveal: React.FC = () => {
	const frame = useCurrentFrame();
	const corrected = interpolate(frame, [18, 34], [0, 1], clamp);
	const lapO = interpolate(frame, [S.laptop, S.laptop + X], [0, 1], clamp);
	const srvO = interpolate(frame, [S.servers, S.servers + X], [0, 1], clamp);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{frame < S.laptop + X ? (
				<CrtDesk
					cx={interpolate(frame, [0, S.laptop], [720, 600], clamp)}
					cy={interpolate(frame, [0, S.laptop], [880, 900], clamp)}
					s={interpolate(frame, [0, S.laptop], [1.75, 1.25], clamp)}
					frame={frame}
					screen={<ScreenUI frame={160} jump={1} corrected={corrected} recount />}
				/>
			) : null}
			{frame >= S.laptop && frame < S.servers + X ? (
				<AbsoluteFill style={{opacity: lapO}}>
					<Laptop frame={frame - S.laptop} />
				</AbsoluteFill>
			) : null}
			{frame >= S.servers ? (
				<AbsoluteFill style={{opacity: srvO}}>
					<Servers frame={frame - S.servers} />
				</AbsoluteFill>
			) : null}
			<Card frame={frame} />
		</AbsoluteFill>
	);
};
