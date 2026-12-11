import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {C, Embers, Grade, SANS} from './Look';
import {Stadium} from './Stadium';

// Reels / TikTok / Shorts kapağı (1080x1920). Önemli içerik güvenli alanda (y: 285–1635).
const outline: React.CSSProperties = {fontFamily: SANS, fontWeight: 800, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.9)', WebkitTextStroke: '10px rgba(0,0,0,0.8)', paintOrder: 'stroke fill'};

export const EfferThumbnail: React.FC = () => (
	<AbsoluteFill lang="tr" style={{background: '#000'}}>
		{/* gol anı: herkes aynı ritimde parlıyor (kare 5 = ortak nabzın tepesi) */}
		<Freeze frame={5}>
			<Stadium push={1.16} sync={1} arms={1} flash={0} tint={0.5} rings={0} originY={50} />
		</Freeze>
		<AbsoluteFill style={{background: 'radial-gradient(55% 30% at 50% 52%, rgba(255,190,110,0.38), rgba(255,140,60,0.1) 55%, rgba(0,0,0,0) 100%)', mixBlendMode: 'screen'}} />
		<Freeze frame={40}>
			<Embers count={40} seed="th" from={1700} color="#ffe0b0" opacity={0.7} />
		</Freeze>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.25) 32%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)'}} />

		{/* başlık */}
		<AbsoluteFill style={{top: 300, alignItems: 'center'}}>
			<div style={{...outline, fontSize: 96, lineHeight: 1.04, textAlign: 'center'}}>
				50.000 YABANCI
				<br />
				<span style={{fontSize: 74}}>AYNI ANDA BAĞIRINCA</span>
			</div>
			<div
				style={{
					marginTop: 22,
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 84,
					lineHeight: 1,
					color: '#1b1612',
					background: C.accent,
					padding: '14px 30px 20px',
					borderRadius: 20,
					transform: 'rotate(-2deg)',
					boxShadow: `0 0 60px ${C.accent}77, 0 20px 50px rgba(0,0,0,0.6)`,
				}}
			>
				NEDEN ÜRPERİRİZ?
			</div>
		</AbsoluteFill>

		{/* alt satır */}
		<AbsoluteFill style={{top: 1470, alignItems: 'center'}}>
			<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 44, letterSpacing: '0.22em', color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.9)'}}>KOLEKTİF COŞKU</div>
			<div style={{marginTop: 16, width: 140, height: 3, background: C.accent}} />
		</AbsoluteFill>
		<Grade />
	</AbsoluteFill>
);
