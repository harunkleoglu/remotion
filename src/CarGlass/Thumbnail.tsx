import '@fontsource/inter/800.css';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Camera, Interior, MACRO} from './components/Interior';
import {C, SANS} from './constants';

// Reels / TikTok / Shorts kapağı (1080x1920). Önemli içerik ortadaki
// 1080x1350'lik güvenli alanda (y: 285–1635) tutulur.
const BG: Camera = {cx: 560, cy: 380, zoom: 1.6};
const LENS = {x: 600, y: 1060, r: 330};
const LENS_CAM: Camera = {cx: MACRO.cx + 10, cy: 292, zoom: 4.6};

const toScreen = (x: number, y: number) => ({x: (x - BG.cx) * BG.zoom + 540, y: (y - BG.cy) * BG.zoom + 960});

export const CarThumbnail: React.FC = () => {
	const target = toScreen(330, 262);
	return (
		<AbsoluteFill lang="tr" style={{background: '#000'}}>
			{/* arka plan: ön camın üst kenarı */}
			<AbsoluteFill style={{filter: 'blur(3px) brightness(0.7)'}}>
				<Interior camera={BG} frame={0} glint={0.35} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.2) 35%, rgba(0,0,0,0.2) 70%, rgba(0,0,0,0.8) 100%)'}} />

			{/* hedef halkası + büyütece giden çizgi */}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<line x1={target.x} y1={target.y} x2={LENS.x - LENS.r * 0.55} y2={LENS.y - LENS.r * 0.83} stroke="#fff" strokeWidth={6} strokeDasharray="14 12" />
				<circle cx={target.x} cy={target.y} r={44} fill="none" stroke={C.accent} strokeWidth={8} />
			</svg>

			{/* büyüteç sapı */}
			<div style={{position: 'absolute', left: LENS.x + LENS.r * 0.62, top: LENS.y + LENS.r * 0.62, width: 90, height: 360, borderRadius: 45, background: 'linear-gradient(90deg, #1b1b1f, #4a4a52, #1b1b1f)', transform: 'rotate(-45deg)', transformOrigin: '50% 0', boxShadow: '0 20px 50px rgba(0,0,0,0.7)'}} />
			{/* büyüteç camı: noktaların makro görünümü */}
			<div
				style={{
					position: 'absolute',
					left: LENS.x - LENS.r,
					top: LENS.y - LENS.r,
					width: LENS.r * 2,
					height: LENS.r * 2,
					borderRadius: '50%',
					overflow: 'hidden',
					border: '22px solid #e9edf2',
					boxShadow: `0 0 0 6px #1b1b1f, 0 0 90px ${C.accent}66, 0 30px 80px rgba(0,0,0,0.8)`,
				}}
			>
				<div style={{position: 'absolute', left: -(540 - LENS.r) + 22, top: -(960 - LENS.r) + 22, width: 1080, height: 1920}}>
					<Interior camera={LENS_CAM} frame={0} glint={0.3} />
				</div>
				<div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(60% 50% at 30% 25%, rgba(255,255,255,0.35), rgba(255,255,255,0) 60%)'}} />
			</div>

			{/* başlık */}
			<AbsoluteFill style={{top: 300, alignItems: 'center'}}>
				<div style={{fontFamily: SANS, fontWeight: 800, fontSize: 66, color: '#fff', letterSpacing: 1, textShadow: '0 6px 24px rgba(0,0,0,0.9)', WebkitTextStroke: '10px rgba(0,0,0,0.85)', paintOrder: 'stroke fill'}}>
					ARABA CAMINDAKİ
				</div>
				<div
					style={{
						marginTop: 14,
						fontFamily: SANS,
						fontWeight: 800,
						fontSize: 104,
						lineHeight: 1,
						color: '#111',
						background: C.accent,
						padding: '12px 30px 18px',
						borderRadius: 22,
						transform: 'rotate(-2deg)',
						boxShadow: `0 0 60px ${C.accent}88, 0 20px 50px rgba(0,0,0,0.6)`,
					}}
				>
					SİYAH NOKTALAR
				</div>
				<div style={{marginTop: 18, fontFamily: SANS, fontWeight: 800, fontSize: 66, color: '#fff', letterSpacing: 1, textShadow: '0 6px 24px rgba(0,0,0,0.9)', WebkitTextStroke: '10px rgba(0,0,0,0.85)', paintOrder: 'stroke fill'}}>
					NE İŞE YARIYOR?
				</div>
			</AbsoluteFill>

			{/* alt satır */}
			<AbsoluteFill style={{top: 1470, alignItems: 'center'}}>
				<div style={{fontFamily: SANS, fontWeight: 800, fontSize: 62, color: '#fff', background: C.danger, padding: '10px 28px 14px', borderRadius: 18, transform: 'rotate(1.5deg)', boxShadow: `0 0 40px ${C.danger}88`}}>
					Sadece bir desen değil!
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
