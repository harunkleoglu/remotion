import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Label} from '../../CarGlass/components/Text';
import {Bacterium, Pan, PattySlice, PattyTop, SteakSlice, SteakTop, Steam, Studio, Thermometer} from '../components/Food';
import {C, SANS} from '../constants';
import {pattyBacteria, Representative} from './Micro';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// 27.77–49.39 sn. Planlar (yerel kare):
export const COOK_SHOTS = {pan: 0, heat: 67, probe: 197, steak: 250, patty: 405, color: 520};

// 5a: aynı tavada biftek ve köfte
const PanShot: React.FC = () => {
	const frame = useCurrentFrame();
	const sear = interpolate(frame, [0, 67], [0.35, 0.9], clamp);
	return (
		<AbsoluteFill>
			<Studio />
			<div style={{position: 'absolute', left: 40, top: 560, transform: `rotate(${frame * 0.08}deg) scale(${1.05 + frame / 800})`, transformOrigin: '420px 420px'}}>
				<Pan size={840}>
					<div style={{position: 'absolute', left: 50, top: 200}}>
						<SteakTop width={380} sear={sear} />
					</div>
					<div style={{position: 'absolute', left: 440, top: 230}}>
						<PattyTop width={270} sear={sear} />
					</div>
				</Pan>
			</div>
			<Steam x={300} y={900} w={400} seed="p1" opacity={0.4} />
			<Steam x={640} y={900} w={300} seed="p2" opacity={0.4} />
		</AbsoluteFill>
	);
};

// Isı kesiti: üst ve alt yüzeyden içeri ilerleyen sıcaklık; yeterli ısı ulaşan bakteriler ölür.
// Not: ilerleme bilinçli olarak merkeze ulaşmaz (yetersiz pişirme senaryosu).
const HeatOverlay: React.FC<{depth: number; y0: number; y1: number; x0: number; x1: number; clip: string}> = ({depth, y0, y1, x0, x1, clip}) => {
	const h = y1 - y0;
	const d = depth * h * 0.5;
	return (
		<g clipPath={`url(#${clip})`} style={{mixBlendMode: 'screen'}}>
			<defs>
				<linearGradient id={`${clip}t`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#ff7a1a" stopOpacity={0.9} />
					<stop offset="100%" stopColor="#ff7a1a" stopOpacity={0} />
				</linearGradient>
				<linearGradient id={`${clip}b`} x1="0" y1="1" x2="0" y2="0">
					<stop offset="0%" stopColor="#ff7a1a" stopOpacity={0.9} />
					<stop offset="100%" stopColor="#ff7a1a" stopOpacity={0} />
				</linearGradient>
			</defs>
			<rect x={x0} y={y0} width={x1 - x0} height={d + 10} fill={`url(#${clip}t)`} />
			<rect x={x0} y={y1 - d - 10} width={x1 - x0} height={d + 10} fill={`url(#${clip}b)`} />
		</g>
	);
};

const STEAK_CLIP = 'M 30 130 C 30 80, 120 62, 300 64 C 480 66, 575 90, 572 150 L 568 230 C 565 275, 480 292, 300 290 C 120 288, 34 270, 32 222 Z';
const PATTY_CLIP = 'M 40 118 C 40 70, 140 60, 300 60 C 460 60, 560 70, 560 118 L 560 176 C 560 222, 460 232, 300 232 C 140 232, 40 222, 40 176 Z';

const steakSurface = new Array(16).fill(0).map((_, i) => ({x: 60 + i * 32, y: i % 2 ? 70 : 284, angle: i * 20}));

const HeatShot: React.FC = () => {
	const frame = useCurrentFrame();
	const depth = interpolate(frame, [0, 90], [0, 0.6], {...clamp, easing: Easing.out(Easing.quad)});
	const alive = (yFromEdge: number) => (depth * 0.5 > yFromEdge ? Math.max(0, 1 - (depth * 0.5 - yFromEdge) * 8) : 1);
	return (
		<AbsoluteFill style={{background: '#0b0a0e'}}>
			<div style={{position: 'absolute', left: 60, top: 400}}>
				<Label text="BİFTEK" color="#f3c9a8" />
			</div>
			<div style={{position: 'absolute', left: 40, top: 460}}>
				<SteakSlice width={1000} pink={0.9}>
					<clipPath id="hsC">
						<path d={STEAK_CLIP} />
					</clipPath>
					<HeatOverlay depth={depth} y0={64} y1={290} x0={0} x1={600} clip="hsC" />
					{steakSurface.map((b, i) => (
						<Bacterium key={i} x={b.x} y={b.y} size={0.5} angle={b.angle} seed={i} alive={alive(0.02)} />
					))}
				</SteakSlice>
			</div>
			<div style={{position: 'absolute', left: 60, top: 930}}>
				<Label text="KÖFTE" color="#f3c9a8" />
			</div>
			<div style={{position: 'absolute', left: 40, top: 990}}>
				<PattySlice width={1000} pink={0.9}>
					<clipPath id="hpC">
						<path d={PATTY_CLIP} />
					</clipPath>
					<HeatOverlay depth={depth} y0={60} y1={232} x0={0} x1={600} clip="hpC" />
					{pattyBacteria.map((b, i) => {
						const fromEdge = Math.min(b.y - 60, 232 - b.y) / 172;
						return <Bacterium key={i} x={b.x} y={b.y} size={0.5} angle={b.angle} seed={i} alive={alive(fromEdge)} />;
					})}
					<ellipse cx={300} cy={146} rx={110} ry={42} fill="none" stroke={C.danger} strokeWidth={4} strokeDasharray="10 6" opacity={interpolate(frame, [70, 90], [0, 1], clamp)} />
				</PattySlice>
			</div>
			<div style={{position: 'absolute', top: 1330, width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(frame, [80, 96], [0, 1], clamp)}}>
				<Label text="MERKEZ YETERİNCE ISINMADI" color={C.danger} />
			</div>
			<Representative />
		</AbsoluteFill>
	);
};

// Termometre + öneri kartı
const Card: React.FC<{title: string; temp: string; extra?: string; start: number}> = ({title, temp, extra, start}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - start, fps, config: {damping: 14}});
	if (frame < start) return null;
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: 300, opacity: s, transform: `translateY(${(1 - s) * -60}px)`}}>
			<div style={{background: 'rgba(10,12,16,0.82)', border: `3px solid ${C.ok}`, borderRadius: 30, padding: '26px 34px', boxShadow: `0 0 50px ${C.ok}44`}}>
				<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: 'rgba(255,255,255,0.7)', letterSpacing: 2}}>USDA · GÜVENLİ MİNİMUM İÇ SICAKLIK</div>
				<div style={{fontFamily: SANS, fontWeight: 800, fontSize: 48, color: '#fff', marginTop: 8}}>{title}</div>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 22, marginTop: 4}}>
					<span style={{fontFamily: SANS, fontWeight: 800, fontSize: 120, color: C.ok, lineHeight: 1}}>{temp}</span>
					{extra ? <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 44, color: C.accent}}>{extra}</span> : null}
				</div>
			</div>
		</div>
	);
};

// 3 dakikalık dinlendirme sayacı (halka dolar)
const RestTimer: React.FC<{start: number}> = ({start}) => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [start, start + 80], [0, 1], clamp);
	if (frame < start) return null;
	const r = 70;
	const c = 2 * Math.PI * r;
	return (
		<div style={{position: 'absolute', right: 80, top: 1060, width: 200, textAlign: 'center'}}>
			<svg width={200} height={200}>
				<circle cx={100} cy={100} r={r} stroke="rgba(255,255,255,0.15)" strokeWidth={14} fill="none" />
				<circle cx={100} cy={100} r={r} stroke={C.accent} strokeWidth={14} fill="none" strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform="rotate(-90 100 100)" strokeLinecap="round" />
				<text x={100} y={112} textAnchor="middle" fill="#fff" fontFamily={SANS} fontWeight={800} fontSize={38}>
					{Math.floor(p * 3)}:{String(Math.floor((p * 180) % 60)).padStart(2, '0')}
				</text>
			</svg>
			<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, color: '#fff'}}>dinlendirme</div>
		</div>
	);
};

const ProbeShot: React.FC<{food: 'steak' | 'patty'; from: number; to: number; card?: React.ReactNode; timerAt?: number; insertOnly?: boolean}> = ({food, from, to, card, timerAt, insertOnly}) => {
	const frame = useCurrentFrame();
	const insert = interpolate(frame, [0, 16], [-500, 0], {...clamp, easing: Easing.out(Easing.cubic)});
	const value = insertOnly ? from : interpolate(frame, [16, 76], [from, to], {...clamp, easing: Easing.out(Easing.quad)});
	const done = !insertOnly && value >= to - 0.5;
	return (
		<AbsoluteFill>
			<Studio />
			<div style={{position: 'absolute', left: food === 'steak' ? 100 : 160, top: 1150, transform: `scale(${1 + frame / 900})`}}>
				{food === 'steak' ? <SteakTop width={880} sear={0.9} /> : <PattyTop width={760} sear={0.9} />}
			</div>
			<Steam x={540} y={1300} w={600} seed={`pr${food}`} opacity={0.3} />
			<div style={{position: 'absolute', left: 430, top: 640 + insert}}>
				<Thermometer value={value} color={done ? C.ok : '#ffd27a'} probeLen={520} />
			</div>
			{card}
			{timerAt !== undefined ? <RestTimer start={timerAt} /> : null}
		</AbsoluteFill>
	);
};

// 5f: Renk aldatıcıdır — içi kahverengi ama termometre yeterli sıcaklığı göstermiyor
const ColorShot: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const x = spring({frame: frame - 40, fps, config: {damping: 9}});
	const value = interpolate(frame, [10, 40], [40, 60], clamp);
	return (
		<AbsoluteFill>
			<Studio />
			<div style={{position: 'absolute', left: -60, top: 830}}>
				<PattySlice width={1200} pink={0} />
			</div>
			<div style={{position: 'absolute', left: 760, top: 340, transform: 'rotate(12deg) scale(0.8)'}}>
				<Thermometer value={value} color={C.danger} probeLen={560} />
			</div>
			<div style={{position: 'absolute', left: 60, top: 420}}>
				<Label text="İÇİ KAHVERENGİ…" color="#c9a27c" />
				<div style={{marginTop: 18}}>
					<Label text="…AMA 71°C DEĞİL" color={C.danger} />
				</div>
			</div>
			<div style={{position: 'absolute', left: 250, top: 640, fontSize: 150, color: C.danger, fontFamily: SANS, fontWeight: 800, transform: `scale(${x})`, textShadow: `0 0 30px ${C.danger}`}}>✕</div>
			<div style={{position: 'absolute', top: 1260, width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(frame, [60, 74], [0, 1], clamp)}}>
				<Label text="RENGE DEĞİL, TERMOMETREYE GÜVEN" color={C.accent} style={{fontSize: 34}} />
			</div>
		</AbsoluteFill>
	);
};

export const Cook: React.FC = () => {
	const s = COOK_SHOTS;
	return (
		<AbsoluteFill>
			<Sequence durationInFrames={s.heat}>
				<PanShot />
			</Sequence>
			<Sequence from={s.heat} durationInFrames={s.probe - s.heat}>
				<HeatShot />
			</Sequence>
			<Sequence from={s.probe} durationInFrames={s.steak - s.probe}>
				<ProbeShot food="steak" from={28} to={28} insertOnly card={<div style={{position: 'absolute', top: 330, width: '100%', display: 'flex', justifyContent: 'center'}}><Label text="USDA ÖNERİLERİ" color={C.ok} style={{fontSize: 48}} /></div>} />
			</Sequence>
			<Sequence from={s.steak} durationInFrames={s.patty - s.steak}>
				<ProbeShot food="steak" from={28} to={63} card={<Card title="Bütün parça dana eti" temp="63°C" extra="+ 3 dk dinlendirme" start={30} />} timerAt={70} />
			</Sequence>
			<Sequence from={s.patty} durationInFrames={s.color - s.patty}>
				<ProbeShot food="patty" from={30} to={71} card={<Card title="Dana kıyması ve köfte" temp="en az 71°C" start={20} />} />
			</Sequence>
			<Sequence from={s.color}>
				<ColorShot />
			</Sequence>
		</AbsoluteFill>
	);
};
