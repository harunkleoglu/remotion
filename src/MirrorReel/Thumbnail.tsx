import '@fontsource/inter/800.css';
import '@fontsource/playfair-display/700-italic.css';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Bokeh, Room} from './components/Atmosphere';
import {FEATURES, Face, featureX} from './components/Face';
import {Tag} from './components/Text';
import {COLORS, SANS, SERIF} from './constants';

// Reels / TikTok / Shorts kapağı (1080x1920).
// Önemli içerik, profil ızgarasında kırpılmaması için ortadaki
// 1080x1350'lik alanda (y: 285–1635) tutulmuştur.
const PANEL_W = 470;
const PANEL_H = 640;
const FACE_W = 540;
const FACE_LEFT = (PANEL_W - FACE_W) / 2 - 10;
const FACE_TOP = 20;
const S = FACE_W / 400;

const Panel: React.FC<{flip: 1 | -1; x: number; label: string; rotate: number}> = ({flip, x, label, rotate}) => {
	const mole = FEATURES.mole;
	const cx = featureX(mole.x, flip) * S + FACE_LEFT;
	const cy = mole.y * S + FACE_TOP;
	const color = flip === 1 ? '#c9a15a' : COLORS.cool;
	return (
		<div style={{position: 'absolute', left: x, top: 790, width: PANEL_W, height: PANEL_H, transform: `rotate(${rotate}deg)`}}>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					borderRadius: flip === 1 ? '235px 235px 24px 24px' : 34,
					overflow: 'hidden',
					border: `12px solid ${color}`,
					background: 'radial-gradient(90% 70% at 50% 35%, #2a3f55 0%, #142131 60%, #0a121c 100%)',
					boxShadow: `0 30px 90px rgba(0,0,0,0.7), 0 0 70px ${color}55`,
				}}
			>
				<Face flip={flip} smile={flip === 1 ? 0.9 : 0.2} style={{position: 'absolute', width: FACE_W, left: FACE_LEFT, top: FACE_TOP}} />
				<div
					style={{
						position: 'absolute',
						left: cx - 28,
						top: cy - 28,
						width: 56,
						height: 56,
						borderRadius: '50%',
						border: `6px solid ${COLORS.danger}`,
						boxShadow: `0 0 26px ${COLORS.danger}`,
					}}
				/>
			</div>
			<div style={{position: 'absolute', top: -78, width: '100%', display: 'flex', justifyContent: 'center'}}>
				<Tag text={label} color={flip === 1 ? '#e9c27a' : COLORS.cool} style={{fontSize: 40}} />
			</div>
		</div>
	);
};

export const Thumbnail: React.FC = () => (
	<AbsoluteFill lang="tr">
		<Room />
		<Bokeh seed="thumb" count={16} opacity={0.3} />

		<AbsoluteFill style={{alignItems: 'center', top: 300}}>
			<div style={{fontFamily: SANS, fontWeight: 800, fontSize: 64, color: '#fff', letterSpacing: 2, textShadow: '0 6px 24px rgba(0,0,0,0.9)'}}>
				NEDEN FOTOĞRAFTA
			</div>
			<div
				style={{
					marginTop: 14,
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 112,
					lineHeight: 1,
					color: '#111',
					background: COLORS.accent,
					padding: '12px 34px 18px',
					borderRadius: 22,
					transform: 'rotate(-2deg)',
					boxShadow: `0 0 60px ${COLORS.accent}88, 0 20px 50px rgba(0,0,0,0.6)`,
				}}
			>
				TUHAF
			</div>
			<div style={{marginTop: 18, fontFamily: SANS, fontWeight: 800, fontSize: 64, color: '#fff', letterSpacing: 2, textShadow: '0 6px 24px rgba(0,0,0,0.9)'}}>
				GÖRÜNÜYORUZ?
			</div>
		</AbsoluteFill>

		<Panel flip={1} x={46} label="AYNA" rotate={-3} />
		<Panel flip={-1} x={564} label="FOTOĞRAF" rotate={3} />

		{/* ortadaki yön değiştirme işareti */}
		<div
			style={{
				position: 'absolute',
				left: 540 - 70,
				top: 1050,
				width: 140,
				height: 140,
				borderRadius: '50%',
				background: COLORS.danger,
				color: '#fff',
				fontFamily: SANS,
				fontWeight: 800,
				fontSize: 84,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				boxShadow: `0 0 50px ${COLORS.danger}, 0 12px 30px rgba(0,0,0,0.6)`,
				border: '6px solid #fff',
			}}
		>
			⇄
		</div>

		<AbsoluteFill style={{alignItems: 'center', top: 1500}}>
			<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 92, color: '#fff', textShadow: '0 0 40px rgba(255,210,150,0.55), 0 6px 24px rgba(0,0,0,0.9)'}}>
				Hangisi gerçek sen?
			</div>
		</AbsoluteFill>

		<AbsoluteFill style={{background: 'radial-gradient(80% 65% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)', pointerEvents: 'none'}} />
	</AbsoluteFill>
);
