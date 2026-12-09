import '@fontsource/inter/800.css';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CRT, ScreenUI} from './components/CRT';
import {Grade, Stars} from './components/Look';
import {C, MONO, SANS} from './constants';

// Reels / TikTok / Shorts kapağı (1080x1920). Önemli içerik ortadaki
// 1080x1350'lik güvenli alanda (y: 285–1635) tutulur.
const outline: React.CSSProperties = {fontFamily: SANS, fontWeight: 800, color: '#fff', textShadow: '0 6px 24px rgba(0,0,0,0.9)', WebkitTextStroke: '10px rgba(0,0,0,0.85)', paintOrder: 'stroke fill'};

export const BitThumbnail: React.FC = () => (
	<AbsoluteFill lang="tr" style={{background: 'linear-gradient(180deg, #02040a 0%, #071225 45%, #050807 100%)'}}>
		<Stars count={320} seed="th" />
		{/* Dünya'nın ince atmosfer kenarı (üstte) */}
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<defs>
				<radialGradient id="th-earth" cx="0.3" cy="0.9" r="0.9">
					<stop offset="0" stopColor="#2f6fb0" />
					<stop offset="0.6" stopColor="#0f3158" />
					<stop offset="1" stopColor="#030b18" />
				</radialGradient>
				<filter id="th-blur" x="-20%" y="-20%" width="140%" height="140%">
					<feGaussianBlur stdDeviation="20" />
				</filter>
				<filter id="th-soft" x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation="8" />
				</filter>
				<linearGradient id="th-trail" x1="1" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={C.particle} stopOpacity={0} />
					<stop offset="1" stopColor={C.particle} stopOpacity={0.9} />
				</linearGradient>
			</defs>
			<circle cx={-200} cy={-1550} r={1800} fill="none" stroke={C.atmo} strokeWidth={60} opacity={0.5} filter="url(#th-blur)" />
			<circle cx={-200} cy={-1550} r={1800} fill="url(#th-earth)" />
			<circle cx={-200} cy={-1550} r={1803} fill="none" stroke="#9fd0ff" strokeWidth={5} opacity={0.8} />
			{/* kozmik parçacık: ince, soluk iz */}
			<line x1={1060} y1={120} x2={830} y2={800} stroke="url(#th-trail)" strokeWidth={3} />
			<line x1={1060} y1={120} x2={830} y2={800} stroke={C.particle} strokeOpacity={0.25} strokeWidth={16} filter="url(#th-soft)" />
			<circle cx={830} cy={800} r={9} fill="#fff" />
			<circle cx={830} cy={800} r={26} fill={C.particle} opacity={0.45} filter="url(#th-soft)" />
		</svg>

		{/* başlık */}
		<AbsoluteFill style={{top: 300, alignItems: 'flex-start', paddingLeft: 70}}>
			<div
				style={{
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 132,
					lineHeight: 1,
					color: '#111',
					background: C.accent,
					padding: '12px 30px 20px',
					borderRadius: 22,
					transform: 'rotate(-2deg)',
					boxShadow: `0 0 60px ${C.accent}77, 0 20px 50px rgba(0,0,0,0.6)`,
				}}
			>
				+4.096 OY
			</div>
			<div style={{...outline, marginTop: 26, fontSize: 84, lineHeight: 1.05}}>
				UZAYDAN MI
				<br />
				GELDİ?
			</div>
		</AbsoluteFill>

		{/* CRT monitör */}
		<CRT width={940} frame={160} screen={<ScreenUI frame={160} jump={1} mark={1} />} style={{left: 70, top: 860}} />

		{/* alt satır: 0 → 1 */}
		<AbsoluteFill style={{top: 1700, alignItems: 'center'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 26, fontFamily: MONO, fontWeight: 600, fontSize: 64, color: '#fff', textShadow: '0 4px 20px #000'}}>
				<span style={{padding: '4px 22px', border: '3px solid rgba(255,255,255,0.5)', borderRadius: 12}}>0</span>
				<span style={{fontSize: 48, opacity: 0.7}}>→</span>
				<span style={{padding: '4px 22px', border: `3px solid ${C.accent}`, borderRadius: 12, color: C.accent, boxShadow: `0 0 30px ${C.accent}66`}}>1</span>
				<span style={{fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: '0.12em', marginLeft: 16}}>BIT FLIP</span>
			</div>
		</AbsoluteFill>
		<Grade />
	</AbsoluteFill>
);
