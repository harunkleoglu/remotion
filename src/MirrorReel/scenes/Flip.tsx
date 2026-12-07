import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Bokeh, Room} from '../components/Atmosphere';
import {FEATURES, Face} from '../components/Face';
import {CineTitle, Tag} from '../components/Text';
import {COLORS, SANS} from '../constants';

// 17.5–28.3 sn: ayna ile fotoğraf arasındaki yön farkı.
export const FLIP_START = 40; // kart dönmeye başlar
export const FLIP_END = 100; // kart döndü
export const DIAGRAM_AT = 168; // kuş bakışı diyagram
export const DIAGRAM_SWAP = 236; // yansıma → fotoğraf

const CARD_W = 760;
const CARD_H = 950;

// A bölümü: yüz kartı 3B olarak döner, ben sağdan sola geçer.
const CardFlip: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const angle = interpolate(frame, [FLIP_START, FLIP_END], [0, 180], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.inOut(Easing.cubic),
	});
	const axis = interpolate(frame, [6, 34], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const zoom = interpolate(frame, [0, DIAGRAM_AT], [1, 1.08]);
	const scale = CARD_W / 400;
	// Benin ekrandaki x konumu (kart dönerken izdüşüm)
	const rad = (angle * Math.PI) / 180;
	const moleX = CARD_W / 2 + (FEATURES.mole.x - 200) * scale * Math.cos(rad);
	const moleY = FEATURES.mole.y * scale;
	const showTrail = frame > FLIP_START;
	const settled = spring({frame: frame - FLIP_END, fps, config: {damping: 10}});

	const side = (flip: 1 | -1) => (
		<div
			style={{
				position: 'absolute',
				inset: 0,
				backfaceVisibility: 'hidden',
				transform: flip === -1 ? 'rotateY(180deg)' : undefined,
				borderRadius: 40,
				overflow: 'hidden',
				background: 'radial-gradient(90% 70% at 50% 35%, #2a3f55 0%, #142131 60%, #0a121c 100%)',
				border: `8px solid ${flip === 1 ? '#c9a15a' : '#7fd4ff'}`,
				boxShadow: `0 0 80px ${flip === 1 ? 'rgba(255,190,110,0.35)' : 'rgba(127,212,255,0.35)'}`,
			}}
		>
			<Face flip={flip} smile={0.6} showAxis={axis} style={{position: 'absolute', width: CARD_W, left: -8, top: 0}} />
		</div>
	);

	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
			<div style={{perspective: 2200, transform: `scale(${zoom}) translateY(60px)`}}>
				<div style={{position: 'relative', width: CARD_W, height: CARD_H, transformStyle: 'preserve-3d', transform: `rotateY(${angle}deg)`}}>
					{side(1)}
					{side(-1)}
				</div>
				{showTrail ? (
					<div
						style={{
							position: 'absolute',
							left: moleX - 26,
							top: moleY - 26,
							width: 52,
							height: 52,
							borderRadius: '50%',
							border: `5px solid ${COLORS.danger}`,
							boxShadow: `0 0 30px ${COLORS.danger}`,
							transform: `scale(${1 + 0.15 * settled})`,
						}}
					/>
				) : null}
			</div>
			<div style={{position: 'absolute', top: 360, display: 'flex', justifyContent: 'center', width: '100%'}}>
				<Tag text={angle < 90 ? 'AYNADAKİ SEN' : 'FOTOĞRAFTAKİ SEN'} color={angle < 90 ? '#e9c27a' : COLORS.cool} style={{fontSize: 40}} />
			</div>
		</AbsoluteFill>
	);
};

// B bölümü: kuş bakışı diyagram. Ayna önü-arkayı çevirir; yansıma, gerçek yüzün
// sağ-sol ters hâlidir. Kırmızı nokta = sağ kulak.
const Diagram: React.FC = () => {
	const frame = useCurrentFrame(); // 0 = DIAGRAM_AT
	const draw = (a: number, b: number) => interpolate(frame, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const swap = interpolate(frame, [DIAGRAM_SWAP - DIAGRAM_AT, DIAGRAM_SWAP - DIAGRAM_AT + 24], [1, -1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.inOut(Easing.cubic),
	});
	const pulse = 1 + 0.2 * Math.sin(frame / 4);
	const appear = draw(0, 14);

	const Head: React.FC<{cy: number; facing: 'up' | 'down'; earScale: number; color: string; opacity?: number}> = ({cy, facing, earScale, color, opacity = 1}) => (
		<g opacity={opacity}>
			<g transform={`translate(500 ${cy}) scale(${earScale} 1)`}>
				<circle r={88} fill="#1a2533" stroke={color} strokeWidth={6} />
				<path d={facing === 'up' ? 'M -26 -82 L 0 -124 L 26 -82 Z' : 'M -26 82 L 0 124 L 26 82 Z'} fill={color} />
				{/* sağ kulak (kırmızı) */}
				<circle cx={facing === 'up' ? 92 : 92} cy={0} r={20 * pulse} fill={COLORS.danger} />
				<circle cx={-92} cy={0} r={16} fill="#8aa0b8" />
			</g>
		</g>
	);

	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: appear}}>
			<svg viewBox="0 0 1000 1000" style={{width: 1000, transform: 'translateY(80px)'}}>
				{/* ayna çizgisi */}
				<line x1={120} x2={120 + 760 * draw(4, 24)} y1={420} y2={420} stroke="#c9a15a" strokeWidth={10} strokeLinecap="round" />
				<text x={140} y={400} fill="#e9c27a" fontFamily={SANS} fontWeight={800} fontSize={34} opacity={draw(10, 24)}>
					AYNA
				</text>
				{/* ışık yolları */}
				{[-60, 0, 60].map((dx, i) => (
					<line
						key={dx}
						x1={500 + dx}
						y1={620}
						x2={500 + dx}
						y2={620 - 200 * draw(16 + i * 3, 36 + i * 3)}
						stroke={COLORS.accent}
						strokeWidth={4}
						strokeDasharray="12 10"
						strokeDashoffset={-frame * 2}
						opacity={0.8}
					/>
				))}
				<Head cy={720} facing="up" earScale={1} color="#e9c27a" />
				<text x={500} y={870} textAnchor="middle" fill="#fff" fontFamily={SANS} fontWeight={700} fontSize={34}>
					SEN
				</text>
				<g opacity={draw(40, 54)}>
					<circle cx={330} cy={960} r={14} fill={COLORS.danger} />
					<text x={354} y={972} fill="#fff" fontFamily={SANS} fontWeight={600} fontSize={32}>
						= sağ kulağın
					</text>
				</g>
				{/* yansıma */}
				<Head cy={210} facing="down" earScale={swap} color={swap > 0 ? '#e9c27a' : COLORS.cool} opacity={draw(28, 44)} />
				<text x={500} y={70} textAnchor="middle" fill={swap > 0 ? '#e9c27a' : COLORS.cool} fontFamily={SANS} fontWeight={800} fontSize={36} opacity={draw(28, 44)}>
					{swap > 0 ? 'AYNADAKİ YANSIMA' : 'BAŞKALARININ GÖRDÜĞÜ'}
				</text>
			</svg>
		</AbsoluteFill>
	);
};

export const Flip: React.FC = () => {
	const frame = useCurrentFrame();
	const cardOut = interpolate(frame, [DIAGRAM_AT - 12, DIAGRAM_AT], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill>
			<Room />
			<Bokeh seed="flip" opacity={0.18} color="#7fd4ff" />
			<AbsoluteFill style={{opacity: cardOut, filter: `blur(${(1 - cardOut) * 20}px)`}}>
				<Sequence durationInFrames={DIAGRAM_AT}>
					<CardFlip />
				</Sequence>
			</AbsoluteFill>
			<Sequence from={DIAGRAM_AT - 6}>
				<Diagram />
			</Sequence>
			<CineTitle text="Ayna yüzünü ters çevirir" start={4} top={200} size={76} exitAt={DIAGRAM_AT - 14} />
			<CineTitle text="Fotoğraf ise başkalarının gördüğü sen" start={DIAGRAM_SWAP - 6} top={190} size={70} />
		</AbsoluteFill>
	);
};
