import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Flash, LightLeak} from '../../MirrorReel/components/Atmosphere';
import {HazeFilter, Thermal, ThermalScale} from '../components/Factory';
import {Dust, Interior} from '../components/Interior';
import {Label, Punch} from '../components/Text';
import {C, SANS} from '../constants';
import {MacroBokeh} from './Opening';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// 23.85–35.37 sn. Planlar (yerel kare):
export const REVEAL_SHOTS = {distort: 0, distortClose: 60, blueprint: 117, reveal: 203, compare: 263};

// Camın içinden görülen manzara (düz çizgiler bozulmayı net gösterir)
const ThroughGlass: React.FC<{distort: number; dots: number; id: string}> = ({distort, dots, id}) => {
	const frame = useCurrentFrame();
	// keskin kenar → dar ve güçlü bozulma; noktalı geçiş → bozulma neredeyse yok
	const mask = `linear-gradient(180deg, transparent 0%, transparent 21%, black 23%, black ${30 + dots * 12}%, transparent ${36 + dots * 14}%)`;
	const scene = (
		<AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, #3f8fe0 0%, #a8d8ff 60%, #e9f5ff 100%)'}} />
			{/* binalar ve direkler: dikey çizgiler */}
			{new Array(9).fill(0).map((_, i) => (
				<div key={i} style={{position: 'absolute', left: 40 + i * 120, top: 300 - (i % 3) * 60, width: 70, height: 1700, background: i % 2 ? '#d9dee6' : '#b9c3cf', borderLeft: '6px solid #6d7886'}}>
					{new Array(18).fill(0).map((__, j) => (
						<div key={j} style={{position: 'absolute', left: 12, top: 30 + j * 90, width: 46, height: 50, background: '#5d84a8'}} />
					))}
				</div>
			))}
			{/* yatay kablolar */}
			{[520, 640, 760].map((y) => (
				<div key={y} style={{position: 'absolute', left: 0, top: y + Math.sin(frame / 30) * 2, width: 1080, height: 5, background: '#2b2f36'}} />
			))}
		</AbsoluteFill>
	);
	return (
		<AbsoluteFill>
			<HazeFilter id={id} scale={distort} seed={5} />
			{scene}
			<AbsoluteFill style={{filter: `url(#${id})`, WebkitMaskImage: mask, maskImage: mask}}>{scene}</AbsoluteFill>
		</AbsoluteFill>
	);
};

// Ön camın üst kenarı (seramik şerit + isteğe bağlı noktalar), ekran koordinatlarında
const GlassEdgeOverlay: React.FC<{dots: number}> = ({dots}) => {
	const rows = 8;
	const sp = 60;
	const items: React.ReactNode[] = [];
	for (let row = 0; row < rows; row++) {
		const vis = Math.max(0, Math.min(1, dots * rows - row));
		if (vis <= 0) continue;
		const r = 27 * Math.pow(1 - row / (rows + 0.6), 1.15) * vis;
		for (let x = (row % 2 ? sp / 2 : 0) - 30; x < 1110; x += sp) items.push(<circle key={`${row}-${x}`} cx={x} cy={430 + 30 + row * sp * 0.87} r={r} fill={C.frit} />);
	}
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<rect x={0} y={0} width={1080} height={430} fill="#0b0b0d" />
			{items}
		</svg>
	);
};

const DistortShot: React.FC<{close?: boolean}> = ({close}) => {
	const frame = useCurrentFrame();
	const amount = interpolate(frame, [0, 30], [0, close ? 60 : 44], clamp);
	return (
		<AbsoluteFill style={{transform: `scale(${(close ? 1.5 : 1.05) + frame / 500})`, transformOrigin: '50% 30%'}}>
			<ThroughGlass distort={amount} dots={0} id={close ? 'dz2' : 'dz1'} />
			<GlassEdgeOverlay dots={0} />
			<AbsoluteFill style={{background: 'linear-gradient(115deg, rgba(255,255,255,0) 40%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0) 56%)'}} />
		</AbsoluteFill>
	);
};

// 4b: Mühendislik çizimi: noktalar teker teker çiziliyor (gerilim)
const BlueprintShot: React.FC = () => {
	const frame = useCurrentFrame();
	const draw = interpolate(frame, [6, 84], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
	const rows = 8;
	const sp = 64;
	const items: React.ReactNode[] = [];
	for (let row = 0; row < rows; row++) {
		const r = 28 * Math.pow(1 - row / (rows + 0.6), 1.15);
		for (let x = (row % 2 ? sp / 2 : 0) + 20, k = 0; x < 1080; x += sp, k++) {
			const order = (row * 17 + k) / (rows * 17);
			if (order > draw) continue;
			items.push(<circle key={`${row}-${x}`} cx={x} cy={760 + row * sp * 0.87} r={r} fill="none" stroke="#e8f4ff" strokeWidth={3} />);
		}
	}
	return (
		<AbsoluteFill style={{background: '#0b3a6b', transform: `scale(${1.05 + frame / 400})`}}>
			<AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(255,255,255,0.08) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.08) 2px, transparent 2px)', backgroundSize: '60px 60px'}} />
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				<rect x={0} y={560} width={1080} height={160} fill="none" stroke="#e8f4ff" strokeWidth={4} />
				<path d="M 0 560 L 1080 720 M 120 560 L 1080 690" stroke="#e8f4ff" strokeOpacity={0.15} strokeWidth={2} />
				<text x={40} y={540} fill="#e8f4ff" fontFamily={SANS} fontWeight={700} fontSize={34}>
					SİYAH ŞERİT
				</text>
				{items}
				<line x1={1000} y1={760} x2={1000} y2={1370} stroke="#ffd23f" strokeWidth={4} opacity={draw} />
				<path d="M 985 1345 L 1000 1375 L 1015 1345" stroke="#ffd23f" strokeWidth={4} fill="none" opacity={draw} />
			</svg>
			<AbsoluteFill style={{background: 'radial-gradient(70% 50% at 50% 50%, rgba(0,0,0,0), rgba(0,0,0,0.55))'}} />
		</AbsoluteFill>
	);
};

// 4c: AÇIKLAMA anı — noktalar dalga gibi belirir
const RevealShot: React.FC = () => {
	const frame = useCurrentFrame();
	const reveal = interpolate(frame, [0, 26], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const cam = {cx: 380 + frame * 0.6, cy: 268, zoom: 4.6 - frame / 60};
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Interior camera={cam} fritReveal={reveal} glint={0.1 + frame / 50} />
			<MacroBokeh opacity={0.7} />
			<Dust camera={cam} seed="rv" />
			<LightLeak from={0} duration={40} />
			<Flash at={0} duration={14} strength={0.9} color="#fff3d0" />
			<Punch text="GİDEREK KÜÇÜLEN NOKTALAR" start={4} end={60} top={1000} size={80} rotate={-2} />
		</AbsoluteFill>
	);
};

// Küçük "camdan bakış" görünümü: dikey çizgiler, kenara yakın bölgede bozulma
const MiniView: React.FC<{wavy: number; dots: boolean; id: string}> = ({wavy, dots, id}) => {
	const frame = useCurrentFrame();
	const dotEls: React.ReactNode[] = [];
	if (dots) {
		for (let row = 0; row < 5; row++) {
			const r = 9 * Math.pow(1 - row / 5.6, 1.15);
			for (let x = (row % 2 ? 11 : 0); x < 480; x += 22) dotEls.push(<circle key={`${row}-${x}`} cx={x} cy={48 + row * 19} r={r} fill={C.frit} />);
		}
	}
	return (
		<svg width={470} height={230} style={{display: 'block'}}>
			<defs>
				<filter id={id} x="-5%" y="-5%" width="110%" height="110%">
					<feTurbulence type="fractalNoise" baseFrequency="0.02 0.05" numOctaves={2} seed={3 + (frame % 4)} />
					<feDisplacementMap in="SourceGraphic" scale={wavy} xChannelSelector="R" yChannelSelector="G" />
				</filter>
				<linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#fff" />
					<stop offset="55%" stopColor="#fff" />
					<stop offset="100%" stopColor="#000" />
				</linearGradient>
				<mask id={`${id}mask`}>
					<rect width={470} height={230} fill={`url(#${id}m)`} />
				</mask>
			</defs>
			<rect width={470} height={230} fill="#a8d8ff" />
			{new Array(10).fill(0).map((_, i) => <rect key={i} x={10 + i * 48} y={0} width={10} height={230} fill="#4a5a6c" />)}
			<g filter={`url(#${id})`} mask={`url(#${id}mask)`}>
				<rect width={470} height={230} fill="#a8d8ff" />
				{new Array(10).fill(0).map((_, i) => <rect key={i} x={10 + i * 48} y={0} width={10} height={230} fill="#4a5a6c" />)}
			</g>
			<rect x={0} y={0} width={470} height={36} fill={C.frit} />
			{dotEls}
		</svg>
	);
};

// 4d: Termal karşılaştırma: ani geçiş vs. noktalarla yumuşak geçiş (aynı ısı yayılımı)
// ve altında camdan bakış: bozulma azalır.
const CompareShot: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const a = spring({frame, fps, config: {damping: 16}});
	const b = spring({frame: frame - 8, fps, config: {damping: 16}});
	const check = spring({frame: frame - 34, fps, config: {damping: 9}});
	const panel = (mode: 'edge' | 'dots', x: number, s: number, label: string, color: string) => (
		<div style={{position: 'absolute', left: x, top: 430, width: 470, opacity: s, transform: `translateY(${(1 - s) * 80}px)`}}>
			<div style={{display: 'flex', justifyContent: 'center', marginBottom: 18}}>
				<Label text={label} color={color} style={{fontSize: 32}} />
			</div>
			<div style={{borderRadius: 24, overflow: 'hidden', border: `5px solid ${color}`}}>
				<Thermal width={470} height={470} mode={mode} diffusion={6} id={`cmp${mode}`} />
			</div>
			<div style={{marginTop: 16, borderRadius: 24, overflow: 'hidden', border: `5px solid ${color}`}}>
				<MiniView wavy={mode === 'edge' ? 34 : 3} dots={mode === 'dots'} id={`mv${mode}`} />
			</div>
		</div>
	);
	return (
		<AbsoluteFill style={{background: '#05060a'}}>
			{panel('edge', 40, a, 'ANİ GEÇİŞ', C.danger)}
			{panel('dots', 570, b, 'YUMUŞAK GEÇİŞ', C.ok)}
			<div style={{position: 'absolute', left: 570 + 235 - 55, top: 290, width: 110, height: 110, borderRadius: '50%', background: C.ok, color: '#062', fontSize: 76, fontWeight: 800, fontFamily: SANS, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${check})`, boxShadow: `0 0 40px ${C.ok}`}}>
				✓
			</div>
			<ThermalScale style={{position: 'absolute', left: 150, top: 1340, transform: 'scale(0.85)'}} />
		</AbsoluteFill>
	);
};

export const Reveal: React.FC = () => {
	const s = REVEAL_SHOTS;
	return (
		<AbsoluteFill>
			<Sequence durationInFrames={s.distortClose}>
				<DistortShot />
			</Sequence>
			<Sequence from={s.distortClose} durationInFrames={s.blueprint - s.distortClose}>
				<DistortShot close />
				<div style={{position: 'absolute', top: 1120, width: '100%', display: 'flex', justifyContent: 'center'}}>
					<Label text="GÖRÜNTÜ BOZULMASI" color={C.danger} />
				</div>
			</Sequence>
			<Sequence from={s.blueprint} durationInFrames={s.reveal - s.blueprint}>
				<BlueprintShot />
			</Sequence>
			<Sequence from={s.reveal} durationInFrames={s.compare - s.reveal}>
				<RevealShot />
			</Sequence>
			<Sequence from={s.compare}>
				<CompareShot />
			</Sequence>
		</AbsoluteFill>
	);
};

