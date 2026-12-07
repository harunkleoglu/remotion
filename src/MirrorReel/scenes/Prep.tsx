import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {Bokeh, LightLeak, Room} from '../components/Atmosphere';
import {Face} from '../components/Face';
import {Mirror} from '../components/Frames';

// 3.2–10.4 sn: hazırlanma anları (saç düzeltme, gözlere yakın çekim, aynada kontrol).
const SHOT = 72; // 2.4 sn

const blinkAt = (frame: number, at: number) =>
	interpolate(frame, [at, at + 3, at + 7], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// Çekim A: saçı düzeltme. Önde bulanık el silueti saçın üzerinden geçer.
const HairShot: React.FC = () => {
	const frame = useCurrentFrame();
	const handX = interpolate(frame, [4, 46], [760, -40], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
	const sway = interpolate(frame, [10, 34, 60], [-1, 1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill>
			<Room />
			<Bokeh seed="prepA" />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `scale(${1.25 + frame / 600}) translateY(120px)`}}>
				<Mirror width={760} height={1100} glare={0.5 + frame / 300}>
					<Face smile={0.45} hairSway={sway} gazeX={-0.2} gazeY={-0.5} tilt={-4 + frame / 30} style={{position: 'absolute', width: 760, left: -18, top: 150}} />
				</Mirror>
			</AbsoluteFill>
			{/* önde odak dışı el */}
			<div
				style={{
					position: 'absolute',
					left: handX,
					top: 380,
					width: 380,
					height: 520,
					borderRadius: '48% 52% 40% 60%',
					background: 'radial-gradient(60% 60% at 40% 40%, #d79a76 0%, #8c5238 70%, rgba(60,30,20,0) 100%)',
					filter: 'blur(26px)',
					opacity: 0.85,
					transform: 'rotate(-28deg)',
				}}
			/>
		</AbsoluteFill>
	);
};

// Çekim B: gözlere aşırı yakın çekim, ışık titrer.
const EyesShot: React.FC = () => {
	const frame = useCurrentFrame();
	const gazeX = interpolate(frame, [0, 24, 48, 72], [-0.6, 0.5, 0.1, 0], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill>
			<Room warmth={1.3} />
			<AbsoluteFill style={{overflow: 'hidden'}}>
				<Face
					smile={0.3}
					gazeX={gazeX}
					blink={blinkAt(frame, 30)}
					style={{position: 'absolute', width: 2600, left: -760 + frame * 1.5, top: -620}}
				/>
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.85) 100%)'}} />
			<LightLeak from={8} duration={50} />
		</AbsoluteFill>
	);
};

// Çekim C: aynada kendini kontrol eder, başını çevirir, gülümser.
const CheckShot: React.FC = () => {
	const frame = useCurrentFrame();
	const tilt = interpolate(frame, [0, 22, 46, 72], [6, -6, 3, 0], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
	const smile = interpolate(frame, [30, 60], [0.2, 0.9], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill>
			<Room />
			<Bokeh seed="prepC" count={18} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `scale(${1.02 + frame / 500}) rotate(${-1 + frame / 70}deg)`}}>
				<Mirror width={800} height={1180} glare={0.1 + frame / 140}>
					<Face smile={smile} tilt={tilt} gazeX={tilt / 12} blink={blinkAt(frame, 14)} style={{position: 'absolute', width: 800, left: -18, top: 170}} />
				</Mirror>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const Prep: React.FC = () => (
	<AbsoluteFill>
		<Sequence durationInFrames={SHOT}>
			<HairShot />
		</Sequence>
		<Sequence from={SHOT} durationInFrames={SHOT}>
			<EyesShot />
		</Sequence>
		<Sequence from={SHOT * 2}>
			<CheckShot />
		</Sequence>
	</AbsoluteFill>
);

export const PREP_CUTS = [SHOT, SHOT * 2];
