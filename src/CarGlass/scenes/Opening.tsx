import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {Bokeh, LightLeak} from '../../MirrorReel/components/Atmosphere';
import {Face} from '../../MirrorReel/components/Face';
import {Camera, Dust, Finger, Interior, MACRO} from '../components/Interior';
import {Punch} from '../components/Text';
import {C} from '../constants';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Kamera geçişi: zoom üstel olarak enterpolasyon yapılır (doğal hissettiren geri çekilme).
export const lerpCam = (a: Camera, b: Camera, p: number): Camera => ({
	cx: a.cx + (b.cx - a.cx) * p,
	cy: a.cy + (b.cy - a.cy) * p,
	zoom: Math.exp(Math.log(a.zoom) + (Math.log(b.zoom) - Math.log(a.zoom)) * p),
});

// Makro planlarda güneşin bulanık yansımaları (sığ alan derinliği hissi)
export const MacroBokeh: React.FC<{opacity?: number}> = ({opacity = 1}) => (
	<AbsoluteFill style={{opacity, pointerEvents: 'none'}}>
		<Bokeh seed="macro" count={10} color={C.sun} opacity={0.45} />
		<AbsoluteFill style={{background: 'radial-gradient(40% 30% at 85% 20%, rgba(255,246,214,0.55), rgba(255,246,214,0) 70%)', mixBlendMode: 'screen'}} />
	</AbsoluteFill>
);

// ---------------- SAHNE 1: HOOK (0–4.47 sn) ----------------
export const HOOK_PULL = 46; // geri çekilmenin başladığı kare
export const Hook: React.FC = () => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [HOOK_PULL, HOOK_PULL + 40], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const drift = interpolate(frame, [0, HOOK_PULL], [0, 1.2], clamp);
	const start: Camera = {...MACRO, cx: MACRO.cx + drift};
	const end: Camera = {cx: 540, cy: 900, zoom: 1.05};
	const cam = frame < HOOK_PULL ? start : lerpCam(start, end, p);
	const settle = interpolate(frame, [HOOK_PULL + 40, 134], [0, 1], clamp);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Interior camera={{...cam, zoom: cam.zoom * (1 + settle * 0.04)}} glint={0.2 + frame / 140} />
			<MacroBokeh opacity={1 - p} />
			<Dust camera={cam} seed="hook" />
			<LightLeak from={HOOK_PULL - 4} duration={36} />
			<Punch text="SADECE BİR DESEN DEĞİL!" start={10} end={128} top={340} size={92} />
		</AbsoluteFill>
	);
};

// ---------------- SAHNE 2: HİKÂYE (4.47–12.87 sn) ----------------
// Dış çekim: güneşli gün, araba, sürücü koltuğuna yerleşen kişi.
const ExteriorShot: React.FC = () => {
	const frame = useCurrentFrame();
	const bounce = Math.sin(Math.max(0, frame - 8) / 3) * Math.exp(-Math.max(0, frame - 8) / 8) * 6;
	const faceIn = interpolate(frame, [0, 14], [160, 0], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, #3f8fe0 0%, #a8d8ff 55%, #e9f5ff 70%, #8fa196 70.1%, #6c7a70 100%)'}} />
			<div style={{position: 'absolute', left: 760, top: 220, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, #fffbe8 20%, rgba(255,230,160,0.6) 40%, rgba(255,220,140,0) 70%)'}} />
			<Bokeh seed="ext" count={8} color="#fff5d6" opacity={0.35} />
			<div style={{position: 'absolute', left: -40, top: 470 + bounce, transform: `scale(${1.04 + frame / 900})`, transformOrigin: '50% 60%'}}>
				<svg viewBox="0 0 1160 900" width={1160}>
					<defs>
						<linearGradient id="carBody" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0%" stopColor="#d4332f" />
							<stop offset="55%" stopColor="#a31d1b" />
							<stop offset="100%" stopColor="#5e0e0d" />
						</linearGradient>
						<linearGradient id="win" x1="0" y1="0" x2="1" y2="1">
							<stop offset="0%" stopColor="#bfe3ff" stopOpacity={0.85} />
							<stop offset="100%" stopColor="#3d5f80" stopOpacity={0.9} />
						</linearGradient>
						<clipPath id="driverWin">
							<path d="M 470 250 L 760 250 L 880 420 L 470 420 Z" />
						</clipPath>
					</defs>
					{/* gövde */}
					<path d="M 60 560 C 60 470, 140 440, 260 430 L 400 250 C 420 225, 450 215, 500 215 L 760 215 C 800 215, 830 230, 860 260 L 1000 420 C 1080 430, 1130 470, 1130 560 L 1130 640 L 60 640 Z" fill="url(#carBody)" />
					{/* cam: arka + ön (ön camın kenarında siyah baskı) */}
					<path d="M 290 420 L 420 250 L 450 250 L 450 420 Z" fill="url(#win)" />
					<path d="M 470 250 L 760 250 L 880 420 L 470 420 Z" fill="url(#win)" />
					<g clipPath="url(#driverWin)">
						<g transform={`translate(${620 - 120} ${200 + faceIn}) scale(0.62)`}>
							<Face flip={-1} smile={0.45} gazeX={0.5} gazeY={-0.2} lightSide={0.4} style={{width: 400}} />
						</g>
						<path d="M 470 250 L 760 250 L 880 420 L 470 420 Z" fill="#a9d6ff" opacity={0.22} />
					</g>
					<path d="M 790 258 L 1000 420" stroke={C.frit} strokeWidth={12} />
					<path d="M 470 250 L 760 250 L 880 420 L 470 420 Z" fill="none" stroke="#1a1a1a" strokeWidth={10} />
					<rect x={455} y={250} width={14} height={180} fill="#1a1a1a" />
					<path d="M 70 520 L 1120 520" stroke="#ffffff" strokeOpacity={0.25} strokeWidth={6} />
					<rect x={620} y={455} width={80} height={14} rx={7} fill="#2a2a2a" />
					{/* tekerlekler */}
					{[270, 930].map((x) => (
						<g key={x}>
							<circle cx={x} cy={640} r={110} fill="#111" />
							<circle cx={x} cy={640} r={62} fill="#9aa3ad" />
							<circle cx={x} cy={640} r={20} fill="#333" />
						</g>
					))}
				</svg>
			</div>
		</AbsoluteFill>
	);
};

// Parmakla noktaları silmeye çalışma (yakın çekim)
const RubShot: React.FC = () => {
	const frame = useCurrentFrame();
	const cam: Camera = {cx: 330 + frame * 0.15, cy: 268, zoom: 5.2 + frame / 160};
	const fx = 320 + Math.sin(frame / 4) * 22;
	const press = interpolate(frame, [0, 10], [40, 0], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<AbsoluteFill>
			<Interior camera={cam} glint={0.35 + frame / 120}>
				<Finger x={fx} y={262 + press} angle={14 + Math.sin(frame / 4) * 6} scale={0.32} />
			</Interior>
			<MacroBokeh opacity={0.6} />
		</AbsoluteFill>
	);
};

// Sürücü koltuğunda merakla yukarı bakan kişi (ön panelden çekim)
export const DriverShot: React.FC<{
	gazeY?: number;
	gazeX?: number;
	smile?: number;
	surprise?: number;
	push?: number;
	tilt?: number;
	blink?: number;
}> = ({gazeY = -0.9, gazeX = 0, smile = 0.3, surprise = 0, push = 0, tilt = 0, blink = 0}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#1b1d22'}}>
			{/* yan cam (arkada, aydınlık dış dünya, odak dışı) */}
			<div style={{position: 'absolute', left: -60, top: 260, width: 520, height: 700, borderRadius: '60px 20px 20px 20px', background: 'linear-gradient(180deg, #8cc9ff, #e5f3ff 60%, #6f9a77 61%)', filter: 'blur(10px)', overflow: 'hidden'}}>
				{[0, 1, 2, 3, 4].map((i) => (
					<div key={i} style={{position: 'absolute', left: ((i * 160 - frame * 0) % 700) - 60, top: 360, width: 120, height: 160, borderRadius: '50%', background: '#4c7d55'}} />
				))}
			</div>
			{/* koltuk başlığı + koltuk */}
			<div style={{position: 'absolute', left: 230, top: 600, width: 620, height: 560, borderRadius: '220px 220px 120px 120px', background: 'linear-gradient(180deg, #2d3038, #15171b)'}} />
			<div style={{position: 'absolute', left: 120, top: 1080, width: 840, height: 1000, borderRadius: '260px 260px 0 0', background: 'linear-gradient(180deg, #24272e, #0e0f12)'}} />
			{/* kişi */}
			<div style={{position: 'absolute', left: 40, top: 420, transform: `scale(${1 + push * 0.18})`, transformOrigin: '50% 40%'}}>
				<Face flip={-1} smile={smile} surprise={surprise} gazeX={gazeX} gazeY={gazeY} tilt={tilt} blink={blink} lightSide={0.35} style={{width: 1000}} />
			</div>
			{/* emniyet kemeri */}
			<div style={{position: 'absolute', left: 640, top: 1180, width: 70, height: 900, background: 'linear-gradient(90deg, #111, #2c2c2c, #111)', transform: 'rotate(28deg)'}} />
			{/* ön camdan gelen sıcak güneş ışığı */}
			<AbsoluteFill style={{background: 'radial-gradient(70% 45% at 60% 18%, rgba(255,226,160,0.35), rgba(255,226,160,0) 70%)', mixBlendMode: 'screen'}} />
			{/* ön plandaki direksiyon (odak dışı) */}
			<div style={{position: 'absolute', left: -200, top: 1450, width: 900, height: 900, borderRadius: '50%', border: '90px solid #0b0c0e', filter: 'blur(14px)'}} />
		</AbsoluteFill>
	);
};

// Kişinin bakış açısı: kamera noktaların üzerinde kayar ve bir noktanın içine dalar.
export const DIVE_AT = 40; // POV planında dalışın başladığı kare
const PovShot: React.FC = () => {
	const frame = useCurrentFrame();
	const pan = interpolate(frame, [0, DIVE_AT], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
	const a: Camera = {cx: 120 + pan * 300, cy: 270, zoom: 3.4 + pan * 1.2};
	// noktanın merkezi (sıra 1, x = 420 civarı)
	const dot: Camera = {cx: 430, cy: 232 + 10 + 20 * 0.87, zoom: 140};
	const dive = interpolate(frame, [DIVE_AT, 76], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
	const cam = frame < DIVE_AT ? a : lerpCam(a, dot, dive);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Interior camera={cam} glint={0.4 + frame / 100} />
			<MacroBokeh opacity={0.5 * (1 - dive)} />
			<AbsoluteFill style={{background: '#000', opacity: interpolate(dive, [0.75, 1], [0, 1], clamp)}} />
		</AbsoluteFill>
	);
};

export const STORY_SHOTS = {ext: 0, rub: 42, face: 110, pov: 176};
export const Story: React.FC = () => {
	const s = STORY_SHOTS;
	return (
		<AbsoluteFill>
			<Sequence durationInFrames={s.rub}>
				<ExteriorShot />
			</Sequence>
			<Sequence from={s.rub} durationInFrames={s.face - s.rub}>
				<RubShot />
			</Sequence>
			<Sequence from={s.face} durationInFrames={s.pov - s.face}>
				<DriverShotAnimated />
			</Sequence>
			<Sequence from={s.pov}>
				<PovShot />
			</Sequence>
		</AbsoluteFill>
	);
};

const DriverShotAnimated: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<DriverShot
			gazeY={interpolate(frame, [0, 20], [-0.2, -1], clamp)}
			gazeX={interpolate(frame, [0, 30, 60], [0, -0.4, 0.3], clamp)}
			smile={0.15}
			surprise={interpolate(frame, [10, 30], [0, 0.35], clamp)}
			push={interpolate(frame, [0, 66], [0, 1])}
			tilt={interpolate(frame, [0, 66], [0, -4])}
		/>
	);
};
