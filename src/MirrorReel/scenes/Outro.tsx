import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {Bokeh, LightLeak, Room} from '../components/Atmosphere';
import {Face} from '../components/Face';
import {Phone, PhotoScreen} from '../components/Frames';
import {CineTitle} from '../components/Text';

// 41.8–48.2 sn: fotoğrafa tekrar bakar ve gülümser.
export const Outro: React.FC = () => {
	const frame = useCurrentFrame();
	const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
	const push = interpolate(frame, [0, 192], [1, 1.12], {easing: Easing.out(Easing.quad)});
	const smile = interpolate(frame, [24, 70], [0.15, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const warm = interpolate(frame, [20, 90], [0.6, 1.5], clamp);
	const rack = interpolate(frame, [18, 48], [1, 0], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const end = interpolate(frame, [168, 192], [1, 0], clamp);
	return (
		<AbsoluteFill style={{opacity: end}}>
			<Room hue="warm" warmth={warm} />
			<Bokeh seed="outro" count={20} opacity={0.4} />
			<AbsoluteFill style={{transform: `scale(${push})`}}>
				{/* arka plan: kişinin kendisi (rack focus ile netleşir) */}
				<Face
					flip={-1}
					smile={smile}
					lightSide={0.45}
					gazeY={interpolate(frame, [0, 40], [0.9, 0.2], clamp)}
					blink={interpolate(frame, [96, 99, 103], [0, 1, 0], clamp)}
					tilt={interpolate(frame, [0, 120], [4, -2], clamp)}
					style={{position: 'absolute', width: 1250, left: -85, top: 60, filter: `blur(${rack * 14}px) brightness(${0.75 + (1 - rack) * 0.3})`}}
				/>
				{/* ön plan: elindeki telefonda fotoğraf */}
				<div style={{position: 'absolute', left: 650, top: 1230, transform: `rotate(${interpolate(frame, [0, 192], [-8, -4])}deg)`, filter: `blur(${(1 - rack) * 7}px)`}}>
					<Phone width={400} glare={0.1 + frame / 250}>
						<PhotoScreen>
							<Face flip={-1} smile={0.85} lightSide={0.5} style={{position: 'absolute', width: 480, left: -58, top: 140}} />
						</PhotoScreen>
					</Phone>
				</div>
			</AbsoluteFill>
			<LightLeak from={40} duration={70} />
			<CineTitle text="Tuhaf değilsin." start={34} top={170} size={96} />
			<CineTitle text="Sadece alışık değilsin." start={88} top={290} size={70} color="#ffd6a3" />
		</AbsoluteFill>
	);
};
