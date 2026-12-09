import '@fontsource/inter/800.css';
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Bacterium} from './components/Food';
import {C, SANS} from './constants';
import {pattyBacteria} from './scenes/Micro';
import {SplitHero} from './scenes/Opening';

// Reels / TikTok / Shorts kapağı (1080x1920). Önemli içerik ortadaki
// 1080x1350'lik güvenli alanda (y: 285–1635) tutulur.
const steakEdge = new Array(22).fill(0).map((_, i) => ({
	x: 50 + (i / 21) * 500,
	y: i % 2 === 0 ? 34 + random(`te${i}`) * 6 : 236 + random(`te${i}`) * 6,
	angle: random(`ta${i}`) * 60 - 30,
}));

const outline: React.CSSProperties = {fontFamily: SANS, fontWeight: 800, color: '#fff', textShadow: '0 6px 24px rgba(0,0,0,0.9)', WebkitTextStroke: '10px rgba(0,0,0,0.85)', paintOrder: 'stroke fill'};

const Temp: React.FC<{value: string; note: string; color: string; left: number}> = ({value, note, color, left}) => (
	<div style={{position: 'absolute', left, width: 540, top: 1200, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
		<div style={{fontFamily: SANS, fontWeight: 800, fontSize: 96, lineHeight: 1, color: '#111', background: color, padding: '10px 28px 14px', borderRadius: 22, boxShadow: `0 0 50px ${color}88, 0 16px 40px rgba(0,0,0,0.6)`}}>{value}</div>
		<div style={{...outline, marginTop: 14, fontSize: 36, WebkitTextStroke: '8px rgba(0,0,0,0.85)'}}>{note}</div>
	</div>
);

export const MeatThumbnail: React.FC = () => (
	<AbsoluteFill lang="tr" style={{background: '#000'}}>
		<SplitHero
			push={0.6}
			labels={false}
			left={
				<svg viewBox="0 0 600 330" width={1280} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					{steakEdge.map((b, i) => (
						<Bacterium key={i} x={b.x} y={b.y} size={0.6} angle={b.angle} seed={i} glow />
					))}
				</svg>
			}
			right={
				<svg viewBox="0 0 600 300" width={1280} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					{pattyBacteria.map((b, i) => (
						<Bacterium key={i} x={b.x} y={b.y} size={0.55} angle={b.angle} seed={i} glow />
					))}
				</svg>
			}
		/>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.15) 32%, rgba(0,0,0,0.1) 60%, rgba(0,0,0,0.85) 100%)'}} />

		{/* üst etiketler */}
		<div style={{position: 'absolute', left: 0, width: 540, top: 560, textAlign: 'center', ...outline, fontSize: 44, WebkitTextStroke: '8px rgba(0,0,0,0.85)'}}>BİFTEK</div>
		<div style={{position: 'absolute', left: 540, width: 540, top: 560, textAlign: 'center', ...outline, fontSize: 44, WebkitTextStroke: '8px rgba(0,0,0,0.85)'}}>KÖFTE</div>

		{/* başlık */}
		<AbsoluteFill style={{top: 300, alignItems: 'center'}}>
			<div style={{...outline, fontSize: 72, letterSpacing: 1}}>AYNI ET,</div>
			<div
				style={{
					marginTop: 10,
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 100,
					lineHeight: 1,
					color: '#fff',
					background: C.danger,
					padding: '12px 30px 18px',
					borderRadius: 22,
					transform: 'rotate(-2deg)',
					boxShadow: `0 0 60px ${C.danger}88, 0 20px 50px rgba(0,0,0,0.6)`,
				}}
			>
				FARKLI TEHLİKE!
			</div>
		</AbsoluteFill>

		<Temp value="63°C" note="+ 3 dk dinlendirme" color={C.accent} left={0} />
		<Temp value="71°C" note="en az iç sıcaklık" color={C.heat} left={540} />

		{/* alt satır */}
		<div style={{position: 'absolute', top: 1470, width: '100%', textAlign: 'center', ...outline, fontSize: 58}}>
			Neden <span style={{color: C.accent}}>kıyma</span> daha riskli?
		</div>
	</AbsoluteFill>
);
