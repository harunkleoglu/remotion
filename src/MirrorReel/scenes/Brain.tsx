import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Bokeh, Room} from '../components/Atmosphere';
import {Face} from '../components/Face';
import {Tag} from '../components/Text';
import {COLORS, SANS, SERIF} from '../constants';

// 28.3–41.8 sn: beyin alışık olduğu (ayna) görüntüyü neden daha doğal bulur?
export const PART_B = 140; // tanıdıklık etkisi
export const PART_C = 262; // 1977 araştırması

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const BrainShape: React.FC<{glow: number; frame: number}> = ({glow, frame}) => {
	const nodes = new Array(16).fill(0).map((_, i) => ({
		x: 170 + random(`nx${i}`) * 460,
		y: 150 + random(`ny${i}`) * 300,
	}));
	return (
		<svg viewBox="0 0 800 600" style={{width: 760, overflow: 'visible'}}>
			<defs>
				<radialGradient id="brainFill" cx="50%" cy="45%" r="60%">
					<stop offset="0%" stopColor="#ff9ec4" stopOpacity={0.35 + glow * 0.3} />
					<stop offset="100%" stopColor="#5a2a6e" stopOpacity={0.25} />
				</radialGradient>
				<filter id="brainGlow" x="-30%" y="-30%" width="160%" height="160%">
					<feGaussianBlur stdDeviation={6 + glow * 10} result="b" />
					<feMerge>
						<feMergeNode in="b" />
						<feMergeNode in="SourceGraphic" />
					</feMerge>
				</filter>
			</defs>
			<g filter="url(#brainGlow)">
				<path
					d="M 400 90 C 330 40, 220 50, 180 110 C 110 110, 70 180, 90 240 C 50 290, 70 380, 140 400 C 150 460, 230 500, 300 470 C 340 510, 400 500, 400 470 C 400 500, 460 510, 500 470 C 570 500, 650 460, 660 400 C 730 380, 750 290, 710 240 C 730 180, 690 110, 620 110 C 580 50, 470 40, 400 90 Z"
					fill="url(#brainFill)"
					stroke="#ffc3de"
					strokeWidth={5}
				/>
				<path d="M 400 95 C 390 200, 410 330, 400 470" stroke="#ffc3de" strokeWidth={4} fill="none" opacity={0.8} />
				{[
					'M 190 150 C 240 170, 250 220, 320 210',
					'M 120 260 C 180 240, 230 290, 300 270',
					'M 160 360 C 210 330, 270 370, 330 340',
					'M 610 150 C 560 170, 550 220, 480 210',
					'M 680 260 C 620 240, 570 290, 500 270',
					'M 640 360 C 590 330, 530 370, 470 340',
					'M 250 420 C 290 400, 320 430, 360 410',
					'M 550 420 C 510 400, 480 430, 440 410',
				].map((d) => (
					<path key={d} d={d} stroke="#ffc3de" strokeWidth={3.5} fill="none" opacity={0.6} strokeLinecap="round" />
				))}
				{nodes.map((n, i) => {
					const m = nodes[(i * 7 + 3) % nodes.length];
					const p = ((frame + i * 9) % 40) / 40;
					return (
						<g key={i}>
							<line x1={n.x} y1={n.y} x2={m.x} y2={m.y} stroke="#9ee7ff" strokeOpacity={0.15 + glow * 0.25} strokeWidth={2} />
							<circle cx={n.x + (m.x - n.x) * p} cy={n.y + (m.y - n.y) * p} r={4 + glow * 3} fill="#bff1ff" opacity={0.4 + glow * 0.6} />
							<circle cx={n.x} cy={n.y} r={5} fill="#fff" opacity={0.6} />
						</g>
					);
				})}
			</g>
		</svg>
	);
};

const Meter: React.FC<{value: number; color: string; label: string; flip: 1 | -1; appear: number}> = ({value, color, label, flip, appear}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 26, opacity: appear, transform: `translateY(${(1 - appear) * 40}px)`}}>
		<div style={{width: 150, height: 170, borderRadius: 20, overflow: 'hidden', position: 'relative', background: '#142131', border: `5px solid ${flip === 1 ? '#c9a15a' : COLORS.cool}`}}>
			<Face flip={flip} smile={0.6} style={{position: 'absolute', width: 210, left: -36, top: -8}} />
		</div>
		<div style={{width: 560}}>
			<div style={{fontFamily: SANS, fontWeight: 800, fontSize: 36, color, marginBottom: 12, letterSpacing: 1}}>{label}</div>
			<div style={{height: 30, borderRadius: 999, background: 'rgba(255,255,255,0.1)', overflow: 'hidden'}}>
				<div style={{width: `${value * 100}%`, height: '100%', borderRadius: 999, background: color, boxShadow: `0 0 24px ${color}`}} />
			</div>
		</div>
	</div>
);

// A: Aynadaki yüz beyne tekrar tekrar girer → "tanıdık". Fotoğraftaki → "alışılmadık".
const PartA: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const flyers = new Array(12).fill(0).map((_, i) => 4 + Math.round(70 * (1 - Math.pow(1 - i / 12, 1.6))));
	const absorbed = flyers.filter((t) => frame > t + 22).length;
	const glow = Math.min(1, absorbed / 10);
	const mirrorVal = interpolate(frame, [10, 90], [0.1, 0.95], clamp);
	const photoVal = interpolate(frame, [96, 126], [0, 0.3], clamp);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{alignItems: 'center', top: 330}}>
				<div style={{transform: `scale(${1 + 0.03 * Math.sin(frame / 6) * glow})`}}>
					<BrainShape glow={glow} frame={frame} />
				</div>
			</AbsoluteFill>
			{flyers.map((t, i) => {
				const p = interpolate(frame, [t, t + 22], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
				if (p <= 0 || p >= 1) return null;
				const sx = random(`fx${i}`) * 900 + 90;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: interpolate(p, [0, 1], [sx, 540]) - 70,
							top: interpolate(p, [0, 1], [1700, 600]) - 85,
							width: 140,
							height: 170,
							borderRadius: '70px 70px 14px 14px',
							overflow: 'hidden',
							border: '5px solid #c9a15a',
							background: '#142131',
							transform: `scale(${1 - p * 0.7}) rotate(${(random(`fr${i}`) - 0.5) * 40 * (1 - p)}deg)`,
							opacity: 1 - p * 0.4,
						}}
					>
						<Face smile={0.6} style={{position: 'absolute', width: 200, left: -30, top: -4}} />
					</div>
				);
			})}
			<div style={{position: 'absolute', top: 260, width: '100%', display: 'flex', justifyContent: 'center'}}>
				<Tag text={`HER GÜN, DEFALARCA · AYNA`} color="#e9c27a" />
			</div>
			<AbsoluteFill style={{top: 960, alignItems: 'center', justifyContent: 'flex-start', gap: 30}}>
				<Meter value={mirrorVal} color={COLORS.ok} label="TANIDIK ✓" flip={1} appear={spring({frame: frame - 6, fps, config: {damping: 16}})} />
				<Meter value={photoVal} color={COLORS.danger} label="ALIŞILMADIK ?" flip={-1} appear={spring({frame: frame - 92, fps, config: {damping: 16}})} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// B: Salt maruz kalma etkisi (mere-exposure): ne kadar çok görürsek o kadar severiz.
const PartB: React.FC = () => {
	const frame = useCurrentFrame();
	const draw = interpolate(frame, [20, 90], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
	const W = 820;
	const H = 460;
	const pts = new Array(41).fill(0).map((_, i) => {
		const x = i / 40;
		const y = 1 - Math.exp(-3.2 * x);
		return `${40 + x * (W - 80)},${H - 50 - y * (H - 110)}`;
	});
	const visible = pts.slice(0, Math.max(2, Math.round(draw * 41)));
	return (
		<AbsoluteFill style={{alignItems: 'center'}}>
			<div style={{marginTop: 330, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 80, color: COLORS.text, textShadow: '0 0 40px rgba(255,210,150,0.5)', opacity: interpolate(frame, [0, 14], [0, 1], clamp)}}>
				Salt maruz kalma etkisi
			</div>
			<div style={{fontFamily: SANS, fontSize: 38, color: 'rgba(255,255,255,0.7)', marginTop: 8, opacity: interpolate(frame, [8, 22], [0, 1], clamp)}}>
				(mere-exposure effect)
			</div>
			<svg width={W} height={H} style={{marginTop: 70, overflow: 'visible'}}>
				<line x1={40} y1={H - 50} x2={W - 30} y2={H - 50} stroke="#fff" strokeWidth={4} opacity={0.6} />
				<line x1={40} y1={H - 50} x2={40} y2={20} stroke="#fff" strokeWidth={4} opacity={0.6} />
				<text x={W - 30} y={H - 4} textAnchor="end" fill="#fff" fontFamily={SANS} fontSize={32} fontWeight={600}>
					Görme sıklığı →
				</text>
				<text x={56} y={30} fill="#fff" fontFamily={SANS} fontSize={32} fontWeight={600}>
					Beğeni ↑
				</text>
				<polyline points={visible.join(' ')} fill="none" stroke={COLORS.accent} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" style={{filter: `drop-shadow(0 0 14px ${COLORS.accent})`}} />
				{(() => {
					const last = visible[visible.length - 1].split(',').map(Number);
					return <circle cx={last[0]} cy={last[1]} r={14} fill="#fff" />;
				})()}
			</svg>
		</AbsoluteFill>
	);
};

// C: Mita, Dermer & Knight (1977): kişi ayna görüntüsünü, arkadaşları gerçek görüntüyü tercih etti.
const PartC: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const row = (delay: number, who: string, prefer: 1 | -1) => {
		const s = spring({frame: frame - delay, fps, config: {damping: 15}});
		const heart = spring({frame: frame - delay - 22, fps, config: {damping: 8, stiffness: 160}});
		return (
			<div style={{display: 'flex', alignItems: 'center', gap: 30, opacity: s, transform: `translateX(${(1 - s) * 120}px)`}}>
				<div style={{width: 250, fontFamily: SANS, fontWeight: 800, fontSize: 42, color: COLORS.text, textAlign: 'right'}}>{who}</div>
				{([1, -1] as const).map((f) => (
					<div key={f} style={{position: 'relative'}}>
						<div
							style={{
								width: 200,
								height: 230,
								borderRadius: f === 1 ? '100px 100px 16px 16px' : 18,
								overflow: 'hidden',
								position: 'relative',
								background: '#142131',
								border: `6px solid ${f === 1 ? '#c9a15a' : COLORS.cool}`,
								opacity: f === prefer ? 1 : 0.4,
								transform: `scale(${f === prefer ? 1 + heart * 0.06 : 0.94})`,
							}}
						>
							<Face flip={f} smile={0.6} style={{position: 'absolute', width: 280, left: -46, top: -8}} />
						</div>
						<div style={{textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 26, color: f === 1 ? '#e9c27a' : COLORS.cool, marginTop: 8}}>
							{f === 1 ? 'Ayna' : 'Gerçek'}
						</div>
						{f === prefer ? (
							<div style={{position: 'absolute', top: -34, right: -26, fontSize: 84, transform: `scale(${heart})`, filter: 'drop-shadow(0 0 16px #ff3d6e)'}}>❤️</div>
						) : null}
					</div>
				))}
			</div>
		);
	};
	return (
		<AbsoluteFill style={{alignItems: 'center'}}>
			<div style={{marginTop: 300, opacity: interpolate(frame, [0, 12], [0, 1], clamp)}}>
				<Tag text="ARAŞTIRMA · 1977" color={COLORS.accent} />
			</div>
			<div style={{fontFamily: SANS, fontSize: 34, color: 'rgba(255,255,255,0.75)', marginTop: 18, opacity: interpolate(frame, [6, 18], [0, 1], clamp)}}>
				Mita, Dermer &amp; Knight
			</div>
			<div style={{display: 'flex', flexDirection: 'column', gap: 50, marginTop: 70}}>
				{row(10, 'Kendisi', 1)}
				{row(46, 'Arkadaşları', -1)}
			</div>
		</AbsoluteFill>
	);
};

export const Brain: React.FC = () => {
	const frame = useCurrentFrame();
	const fadeA = interpolate(frame, [PART_B - 10, PART_B], [1, 0], clamp);
	const fadeB = interpolate(frame, [PART_C - 10, PART_C], [1, 0], clamp);
	return (
		<AbsoluteFill>
			<Room />
			<Bokeh seed="brain" color="#ff9ec4" opacity={0.18} />
			<Sequence durationInFrames={PART_B}>
				<AbsoluteFill style={{opacity: fadeA}}>
					<PartA />
				</AbsoluteFill>
			</Sequence>
			<Sequence from={PART_B} durationInFrames={PART_C - PART_B}>
				<AbsoluteFill style={{opacity: fadeB}}>
					<PartB />
				</AbsoluteFill>
			</Sequence>
			<Sequence from={PART_C}>
				<PartC />
			</Sequence>
		</AbsoluteFill>
	);
};
