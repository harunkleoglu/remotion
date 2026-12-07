import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {Bokeh, Flash, Room} from '../components/Atmosphere';
import {Face} from '../components/Face';
import {Mirror, Phone, PhotoScreen} from '../components/Frames';
import {CineTitle} from '../components/Text';

// 0–3.2 sn: aynada kendini beğenir → fotoğraf çeker → ekrana şaşkın bakar.
export const SHUTTER_AT = 22;

export const Hook: React.FC = () => {
	const frame = useCurrentFrame();
	const ease = Easing.bezier(0.33, 0, 0.2, 1);

	// Kamera: aynaya yavaş yaklaşma, flaştan sonra telefona geçiş.
	const camScale = interpolate(frame, [0, SHUTTER_AT], [1.04, 1.12], {extrapolateRight: 'clamp'});
	const afterShot = interpolate(frame, [SHUTTER_AT + 2, SHUTTER_AT + 22], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: ease,
	});

	// Telefon önden yükselir, sonra kadraja gelir.
	const phoneRise = interpolate(frame, [0, 18], [380, 120], {extrapolateRight: 'clamp', easing: ease});
	const phoneY = interpolate(afterShot, [0, 1], [phoneRise, -40]);
	const phoneScale = interpolate(afterShot, [0, 1], [0.8, 1.15]);
	const phoneBlur = interpolate(afterShot, [0, 1], [8, 0]);

	// Yüz ifadesi: beğeni → şaşkınlık
	const surprise = interpolate(frame, [SHUTTER_AT + 16, SHUTTER_AT + 30], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const smile = interpolate(frame, [0, 10, SHUTTER_AT + 14, SHUTTER_AT + 26], [0.5, 0.85, 0.85, 0], {
		extrapolateRight: 'clamp',
	});

	return (
		<AbsoluteFill>
			<Room />
			<Bokeh seed="hook" />
			<AbsoluteFill
				style={{
					alignItems: 'center',
					justifyContent: 'center',
					transform: `scale(${camScale + afterShot * 0.1})`,
					filter: `blur(${afterShot * 10}px) brightness(${1 - afterShot * 0.35})`,
				}}
			>
				<Mirror width={760} height={1100} glare={0.2 + frame / 400}>
					<Face
						smile={smile}
						surprise={surprise}
						gazeY={interpolate(afterShot, [0, 1], [0, 0.8])}
						tilt={interpolate(frame, [0, 20], [-3, 2], {extrapolateRight: 'clamp'})}
						style={{position: 'absolute', width: 760, left: -18, top: 150}}
					/>
				</Mirror>
			</AbsoluteFill>

			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end'}}>
				<div
					style={{
						transform: `translateY(${phoneY}px) scale(${phoneScale}) rotate(${interpolate(afterShot, [0, 1], [-8, 0])}deg)`,
						filter: `blur(${phoneBlur}px)`,
						marginBottom: 220,
					}}
				>
					<Phone width={470} glare={0.2 + frame / 200}>
						<PhotoScreen>
							{/* Fotoğraf = ayna görüntüsünün tersi */}
							<Face
								flip={-1}
								smile={0.85}
								style={{position: 'absolute', width: 560, left: -60, top: 170}}
							/>
						</PhotoScreen>
					</Phone>
				</div>
			</AbsoluteFill>

			<CineTitle text="Hangisi gerçek ben?" start={SHUTTER_AT + 20} top={210} size={104} glitch />
			<Flash at={SHUTTER_AT} duration={12} />
		</AbsoluteFill>
	);
};
