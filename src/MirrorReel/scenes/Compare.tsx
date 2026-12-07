import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Bokeh, Room} from '../components/Atmosphere';
import {FEATURES, Face, featureX} from '../components/Face';
import {CineTitle, Tag} from '../components/Text';
import {COLORS, SANS} from '../constants';

// 10.4–17.5 sn: ayna ve fotoğraf yan yana; küçük asimetriler vurgulanır.
const PANEL_W = 500;
const PANEL_H = 680;
const FACE_W = 560; // svg genişliği → ölçek 1.4
const FACE_LEFT = (PANEL_W - FACE_W) / 2;
const FACE_TOP = 20;
const SCALE = FACE_W / 400;

export const ANNOTATION_TIMES = [58, 88, 118, 148];
const ORDER = ['brow', 'mole', 'smile', 'part'] as const;

const Panel: React.FC<{flip: 1 | -1; label: string; x: number; enter: number}> = ({flip, label, x, enter}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: 600,
				width: PANEL_W,
				height: PANEL_H,
				transform: `translateX(${(1 - enter) * (flip === 1 ? -600 : 600)}px)`,
				opacity: enter,
			}}
		>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					borderRadius: flip === 1 ? '250px 250px 24px 24px' : 28,
					overflow: 'hidden',
					border: flip === 1 ? '10px solid #c9a15a' : '10px solid #1b1e24',
					background: 'radial-gradient(90% 70% at 50% 35%, #2a3f55 0%, #142131 60%, #0a121c 100%)',
					boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
				}}
			>
				<Face flip={flip} smile={0.7} style={{position: 'absolute', width: FACE_W, left: FACE_LEFT - 10, top: FACE_TOP}} />
				{ORDER.map((key, i) => {
					const f = FEATURES[key];
					const local = frame - ANNOTATION_TIMES[i];
					if (local < 0) return null;
					const s = spring({frame: local, fps, config: {damping: 12, stiffness: 180}});
					const cx = featureX(f.x, flip) * SCALE + FACE_LEFT - 10;
					const cy = f.y * SCALE + FACE_TOP;
					const r = key === 'mole' ? 30 : 46;
					return (
						<div
							key={key}
							style={{
								position: 'absolute',
								left: cx - r,
								top: cy - r,
								width: r * 2,
								height: r * 2,
								borderRadius: '50%',
								border: `5px solid ${COLORS.accent}`,
								boxShadow: `0 0 24px ${COLORS.accent}, inset 0 0 18px ${COLORS.accent}88`,
								transform: `scale(${s * (1 + 0.06 * Math.sin(local / 5))})`,
							}}
						/>
					);
				})}
			</div>
			<div style={{position: 'absolute', top: -84, width: '100%', display: 'flex', justifyContent: 'center'}}>
				<Tag text={label} color={flip === 1 ? '#e9c27a' : COLORS.cool} />
			</div>
		</div>
	);
};

export const Compare: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const enterL = spring({frame, fps, config: {damping: 18}});
	const enterR = spring({frame: frame - 6, fps, config: {damping: 18}});
	const camera = interpolate(frame, [0, 213], [1, 1.06], {easing: Easing.inOut(Easing.quad)});
	const activeIdx = ANNOTATION_TIMES.filter((t) => frame >= t).length - 1;
	return (
		<AbsoluteFill>
			<Room />
			<Bokeh seed="cmp" opacity={0.2} />
			<AbsoluteFill style={{transform: `scale(${camera})`}}>
				<Panel flip={1} label="AYNADA" x={28} enter={enterL} />
				<Panel flip={-1} label="FOTOĞRAFTA" x={552} enter={enterR} />
			</AbsoluteFill>
			<CineTitle text={'Hiçbir yüz\ntam simetrik değil'} start={12} top={250} size={78} />
			{activeIdx >= 0 ? (
				<AbsoluteFill style={{top: 1305, alignItems: 'center', justifyContent: 'flex-start'}}>
					<div style={{display: 'flex', gap: 16}}>
						{ORDER.map((k, i) => (
							<div
								key={k}
								style={{
									fontFamily: SANS,
									fontWeight: 700,
									fontSize: 30,
									padding: '8px 18px',
									borderRadius: 999,
									color: i <= activeIdx ? '#111' : 'rgba(255,255,255,0.4)',
									background: i <= activeIdx ? COLORS.accent : 'rgba(255,255,255,0.08)',
									transform: `scale(${i === activeIdx ? 1.08 : 1})`,
								}}
							>
								{FEATURES[k].label}
							</div>
						))}
					</div>
				</AbsoluteFill>
			) : null}
		</AbsoluteFill>
	);
};
