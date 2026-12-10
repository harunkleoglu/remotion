import '@fontsource/inter/800.css';
import '@fontsource/inter/600.css';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Walker} from '../Door/components/Person';
import {DOOR} from '../Door/components/Rooms';
import {C, SANS} from '../Door/constants';
import {DoorwayDusk, Dust, Grade, Orb} from './Look';

// Reels / TikTok / Shorts kapağı (1080x1920). Önemli içerik ortadaki
// 1080x1350'lik güvenli alanda (y: 285–1635) tutulur.
const outline: React.CSSProperties = {fontFamily: SANS, fontWeight: 800, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.9)', WebkitTextStroke: '10px rgba(0,0,0,0.8)', paintOrder: 'stroke fill'};

export const DoorThumbnail: React.FC = () => (
	<AbsoluteFill lang="tr" style={{background: '#000'}}>
		<AbsoluteFill style={{transform: 'scale(1.12)', transformOrigin: '540px 1150px'}}>
			<DoorwayDusk frame={0} threshold={0.9} inner={<Orb x={DOOR.w / 2} y={760} r={46} on={1} icon="water" iconO={0.75} />} />
		</AbsoluteFill>
		<Dust count={50} seed="th" opacity={0.6} />
		{/* kapı ışığının önünde siluet, başı geriye dönük */}
		<AbsoluteFill style={{filter: 'brightness(0.2)'}}>
			<Walker view="back" stride={0} x={770} y={2120} height={1500} headTurn={-0.7} rim="#ffcf8f" />
		</AbsoluteFill>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.1) 30%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.7) 100%)'}} />

		{/* başlık */}
		<AbsoluteFill style={{top: 290, alignItems: 'center'}}>
			<div style={{...outline, fontSize: 74, lineHeight: 1.05, textAlign: 'center'}}>
				“BEN BURAYA
				<br />
				NE YAPMAYA
			</div>
			<div
				style={{
					marginTop: 14,
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 112,
					lineHeight: 1,
					color: '#1b1612',
					background: C.accent,
					padding: '10px 30px 18px',
					borderRadius: 20,
					transform: 'rotate(-2deg)',
					boxShadow: `0 0 60px ${C.accent}77, 0 20px 50px rgba(0,0,0,0.6)`,
				}}
			>
				GELDİM?”
			</div>
		</AbsoluteFill>

		{/* alt satır */}
		<AbsoluteFill style={{top: 1440, alignItems: 'center'}}>
			<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 44, letterSpacing: '0.22em', color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.9)'}}>KAPI EŞİĞİ ETKİSİ</div>
			<div style={{marginTop: 16, width: 140, height: 3, background: C.accent}} />
		</AbsoluteFill>
		<Grade />
	</AbsoluteFill>
);
