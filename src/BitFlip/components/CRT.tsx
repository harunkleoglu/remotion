import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';
import React from 'react';
import {random} from 'remotion';
import {C, MONO} from '../constants';

export const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// Ekran durumu: kare (sayım için), sıçrama (0/1), düzeltme (0..1), işaretleme halkası
export type ScreenProps = {frame: number; jump?: number; corrected?: number; mark?: number; recount?: boolean};

const ROWS = [
	{name: 'ADAY A', base: 12380, rate: 0.9},
	{name: 'ADAY B', base: 8890, rate: 0.6},
	{name: 'ADAY C', base: 506, rate: 0.12, target: true},
	{name: 'ADAY D', base: 3188, rate: 0.35},
];

export const ScreenUI: React.FC<ScreenProps> = ({frame, jump = 0, corrected = 0, mark = 0, recount = false}) => {
	const glow = `0 0 6px ${C.phosphor}cc, 0 0 18px ${C.phosphor}55`;
	const blink = Math.floor(frame / 15) % 2 === 0;
	return (
		<div style={{position: 'absolute', inset: 0, padding: '46px 54px', fontFamily: MONO, fontWeight: 600, color: C.phosphor, textShadow: glow, fontSize: 38, lineHeight: 1.5, letterSpacing: 1}}>
			<div style={{display: 'flex', justifyContent: 'space-between', fontSize: 30, opacity: 0.85}}>
				<span>{recount ? 'YENİDEN SAYIM' : 'OY SAYIMI'}</span>
				<span>{blink ? '■' : '□'} {recount ? 'KONTROL' : 'CANLI'}</span>
			</div>
			<div style={{height: 3, background: C.phosphor, opacity: 0.5, margin: '14px 0 20px', boxShadow: glow}} />
			{ROWS.map((r) => {
				const v = r.base + Math.floor(frame * r.rate);
				const hit = r.target && jump > 0;
				const shown = r.target ? v + (jump > 0 ? 4096 : 0) : v;
				return (
					<div key={r.name} style={{position: 'relative', display: 'flex', justifyContent: 'space-between', padding: '2px 10px', background: hit && corrected < 1 ? `${C.phosphor}${jump > 0.5 ? '33' : '18'}` : 'transparent'}}>
						<span>{r.name} ........</span>
						<span style={{position: 'relative'}}>
							{r.target && corrected > 0 ? (
								<>
									<span style={{opacity: 0.45, textDecoration: 'line-through', marginRight: 22}}>{fmt(shown)}</span>
									<span style={{opacity: Math.min(1, corrected * 2)}}>{fmt(v)}</span>
								</>
							) : (
								fmt(shown)
							)}
							{r.target && mark > 0 ? (
								<svg width={300} height={140} style={{position: 'absolute', left: -60, top: -38, overflow: 'visible'}}>
									<ellipse cx={135} cy={56} rx={150} ry={56} fill="none" stroke={C.accent} strokeWidth={5} strokeDasharray={1000} strokeDashoffset={1000 * (1 - mark)} style={{filter: `drop-shadow(0 0 8px ${C.accent})`}} />
								</svg>
							) : null}
						</span>
					</div>
				);
			})}
			<div style={{height: 3, background: C.phosphor, opacity: 0.5, margin: '20px 0 16px', boxShadow: glow}} />
			<div style={{fontSize: 30, opacity: 0.85}}>
				{corrected > 0.5 ? 'FARK: −4.096  · DÜZELTİLDİ' : jump > 0 ? 'UYARI: BEKLENMEYEN FARK +4.096' : 'DURUM: SAYIM SÜRÜYOR'}
				{blink ? '_' : ' '}
			</div>
		</div>
	);
};

// Eski CRT monitör. İç tasarım 1000x860; `width` ile ölçeklenir.
export const CRT: React.FC<{width?: number; frame: number; screen?: React.ReactNode; mask?: number; style?: React.CSSProperties; power?: number}> = ({
	width = 1000,
	frame,
	screen,
	mask = 0,
	style,
	power = 1,
}) => {
	const k = width / 1000;
	const flicker = 0.94 + 0.06 * random(`fl${frame}`) * power;
	return (
		<div style={{position: 'absolute', width: 1000, height: 860, transform: `scale(${k})`, transformOrigin: '0 0', ...style}}>
			{/* ekranın odaya yaydığı ışık */}
			<div style={{position: 'absolute', left: -500, top: -500, width: 2000, height: 1860, background: `radial-gradient(closest-side, ${C.phosphor}${power > 0.5 ? '30' : '10'}, rgba(0,0,0,0))`, opacity: flicker}} />
			{/* kasa */}
			<div
				style={{
					position: 'absolute',
					inset: 0,
					borderRadius: 54,
					background: 'linear-gradient(160deg, #8e897c 0%, #5f5b52 45%, #2c2a26 100%)',
					boxShadow: 'inset 0 4px 0 rgba(255,255,255,0.18), inset 0 -10px 30px rgba(0,0,0,0.6), 0 40px 80px rgba(0,0,0,0.8)',
				}}
			/>
			{/* çerçeve içi */}
			<div style={{position: 'absolute', left: 60, top: 50, width: 880, height: 680, borderRadius: 40, background: 'linear-gradient(180deg, #2a2823, #3d3a33)', boxShadow: 'inset 0 8px 24px rgba(0,0,0,0.9)'}} />
			{/* ekran */}
			<div
				style={{
					position: 'absolute',
					left: 96,
					top: 84,
					width: 808,
					height: 612,
					borderRadius: '46px / 40px',
					overflow: 'hidden',
					background: `radial-gradient(120% 110% at 50% 45%, #0d2a1a 0%, #06140c 60%, #020604 100%)`,
					boxShadow: `inset 0 0 70px rgba(0,0,0,0.95), 0 0 40px ${C.phosphor}22`,
					opacity: power,
				}}
			>
				<div style={{position: 'absolute', inset: 0, opacity: flicker}}>{screen}</div>
				{/* tarama çizgileri */}
				<div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.42) 0px, rgba(0,0,0,0.42) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 4px)'}} />
				{/* fosfor maskesi (yakın çekimde görünür) */}
				<div
					style={{
						position: 'absolute',
						inset: 0,
						opacity: mask,
						mixBlendMode: 'multiply',
						background: 'repeating-linear-gradient(90deg, #ff5050 0px, #ff5050 2px, #50ff70 2px, #50ff70 4px, #5070ff 4px, #5070ff 6px)',
					}}
				/>
				{/* tarama çizgisinin gezinmesi ve cam yansıması */}
				<div style={{position: 'absolute', left: 0, right: 0, height: 120, top: ((frame * 9) % 800) - 120, background: `linear-gradient(180deg, rgba(0,0,0,0), ${C.phosphor}14, rgba(0,0,0,0))`}} />
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(70% 50% at 30% 18%, rgba(255,255,255,0.09), rgba(255,255,255,0) 60%)'}} />
			</div>
			{/* alt panel: düğme ve LED */}
			<div style={{position: 'absolute', left: 720, top: 768, width: 120, height: 26, borderRadius: 13, background: '#2a2824', boxShadow: 'inset 0 3px 6px rgba(0,0,0,0.8)'}} />
			<div style={{position: 'absolute', left: 870, top: 772, width: 18, height: 18, borderRadius: 9, background: power > 0.5 ? '#7dff9a' : '#244', boxShadow: power > 0.5 ? '0 0 14px #7dff9a' : 'none'}} />
			<div style={{position: 'absolute', left: 120, top: 770, width: 200, height: 18, borderRadius: 4, background: 'repeating-linear-gradient(90deg, #26241f 0 10px, #3a3730 10px 14px)'}} />
		</div>
	);
};
