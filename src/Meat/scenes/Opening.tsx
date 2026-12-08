import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, Sequence, useCurrentFrame} from 'remotion';
import {Label, Punch} from '../../CarGlass/components/Text';
import {Bokeh, Flash} from '../../MirrorReel/components/Atmosphere';
import {BeefChunk, Grinder, PattySlice, PattyTop, SteakSlice, SteakTop, Steam, Studio} from '../components/Food';
import {C, SANS} from '../constants';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Bölünmüş ekran: solda biftek, sağda köfte (videonun ilk ve son karesi).
// `overlay` ile her yarının üstüne ek katman (ör. bakteriler) eklenebilir.
export const SplitHero: React.FC<{push?: number; left?: React.ReactNode; right?: React.ReactNode; labels?: boolean}> = ({push = 0, left, right, labels = true}) => (
	<AbsoluteFill>
		<Studio />
		<div style={{position: 'absolute', left: 0, top: 0, width: 540, height: 1920, overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: -370, top: 640, transform: `scale(${1 + push * 0.08})`, transformOrigin: '640px 220px'}}>
				<SteakSlice width={1280} />
				{left}
			</div>
			<Steam x={270} y={760} seed="sl" opacity={0.25} />
		</div>
		<div style={{position: 'absolute', left: 540, top: 0, width: 540, height: 1920, overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: -370, top: 700, transform: `scale(${1 + push * 0.08})`, transformOrigin: '640px 200px'}}>
				<PattySlice width={1280} />
				{right}
			</div>
			<Steam x={270} y={800} seed="sr" opacity={0.25} />
		</div>
		<div style={{position: 'absolute', left: 537, top: 0, width: 6, height: 1920, background: 'linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,0.7), rgba(255,255,255,0))'}} />
		{labels ? (
			<>
				<div style={{position: 'absolute', left: 0, width: 540, top: 1180, display: 'flex', justifyContent: 'center'}}>
					<Label text="BÜTÜN BİFTEK" color="#f3c9a8" style={{fontSize: 34}} />
				</div>
				<div style={{position: 'absolute', left: 540, width: 540, top: 1180, display: 'flex', justifyContent: 'center'}}>
					<Label text="KIYMA KÖFTE" color="#f3c9a8" style={{fontSize: 34}} />
				</div>
			</>
		) : null}
	</AbsoluteFill>
);

// ---------------- SAHNE 1: HOOK (0–9.22 sn) ----------------
export const HOOK_SHOTS = {split: 0, steak: 70, patty: 146, rewind: 243};

const HeroShot: React.FC = () => {
	const frame = useCurrentFrame();
	return <SplitHero push={interpolate(frame, [0, 70], [0, 1])} />;
};

const MacroSteak: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Studio />
			<div style={{position: 'absolute', left: -820 - frame * 3, top: 180, transform: 'scale(1)'}}>
				<SteakSlice width={2700} />
			</div>
			<Steam x={540} y={900} w={700} seed="ms" opacity={0.3} />
			<Bokeh seed="ms" count={8} color="#ffd6a3" opacity={0.25} />
		</AbsoluteFill>
	);
};

const MacroPatty: React.FC = () => {
	const frame = useCurrentFrame();
	const s = 1 + frame / 300;
	const tint = interpolate(frame, [20, 90], [0, 0.35], clamp);
	return (
		<AbsoluteFill>
			<Studio />
			<div style={{position: 'absolute', left: -1000, top: 260, transform: `scale(${s})`, transformOrigin: '1540px 700px'}}>
				<PattySlice width={3000} />
			</div>
			<Steam x={540} y={900} w={700} seed="mp" opacity={0.25} />
			<AbsoluteFill style={{background: `radial-gradient(70% 55% at 50% 50%, rgba(0,0,0,0), rgba(120,0,10,${tint}))`}} />
		</AbsoluteFill>
	);
};

// Zamanı geri sarma: VHS bozulması + pişmiş → çiğ
const Rewind: React.FC = () => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [0, 30], [1, 0], {...clamp, easing: Easing.in(Easing.quad)});
	const jitter = (random(`rw${frame}`) - 0.5) * 40;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `translateX(${jitter}px) skewX(${jitter * 0.1}deg)`, filter: 'saturate(1.4) contrast(1.15)'}}>
				<Studio />
				<div style={{position: 'absolute', left: 40, top: 520}}>
					<SteakTop width={470} sear={p} />
				</div>
				<div style={{position: 'absolute', left: 600, top: 540}}>
					<PattyTop width={420} sear={p} />
				</div>
			</AbsoluteFill>
			{/* tarama çizgileri ve bant bozulması */}
			<AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 2px, transparent 2px 5px)'}} />
			<div style={{position: 'absolute', left: 0, top: ((frame * 97) % 1920) - 60, width: 1080, height: 80, background: 'rgba(255,255,255,0.18)', filter: 'blur(6px)'}} />
			<div style={{position: 'absolute', left: 60, top: 260, fontFamily: SANS, fontWeight: 800, fontSize: 110, color: '#fff', textShadow: '4px 0 #ff2a5c, -4px 0 #27e1ff'}}>◀◀</div>
		</AbsoluteFill>
	);
};

export const Hook: React.FC = () => {
	const s = HOOK_SHOTS;
	return (
		<AbsoluteFill>
			<Sequence durationInFrames={s.steak}>
				<HeroShot />
			</Sequence>
			<Sequence from={s.steak} durationInFrames={s.patty - s.steak}>
				<MacroSteak />
			</Sequence>
			<Sequence from={s.patty} durationInFrames={s.rewind - s.patty}>
				<MacroPatty />
			</Sequence>
			<Sequence from={s.rewind}>
				<Rewind />
			</Sequence>
			<Punch text="AYNI ET, FARKLI TEHLİKE!" start={12} end={140} top={330} size={88} />
		</AbsoluteFill>
	);
};

// ---------------- SAHNE 2: KASAP (9.22–12.9 sn) ----------------
export const BUTCHER_SHOTS = {cut: 0, paths: 55};

const Board: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div style={{position: 'absolute', left: 40, top: 640, width: 1000, height: 720, borderRadius: 40, background: 'linear-gradient(160deg, #a0703f, #6e4524 60%, #4f3019)', boxShadow: '0 40px 100px rgba(0,0,0,0.7)', overflow: 'hidden'}}>
		<div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(92deg, rgba(0,0,0,0.08) 0 4px, transparent 4px 22px)'}} />
		{children}
	</div>
);

const CutShot: React.FC = () => {
	const frame = useCurrentFrame();
	const knifeY = interpolate(frame, [6, 18], [-700, 0], {...clamp, easing: Easing.in(Easing.cubic)});
	const up = interpolate(frame, [26, 40], [0, -900], {...clamp, easing: Easing.in(Easing.cubic)});
	const split = interpolate(frame, [20, 44], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<AbsoluteFill>
			<Studio />
			<Board>
				<div style={{position: 'absolute', left: 40, top: 120}}>
					<BeefChunk width={920} split={split} />
				</div>
			</Board>
			{/* satır bıçağı */}
			<div style={{position: 'absolute', left: 470, top: 160 + knifeY + up, width: 160, height: 560}}>
				<div style={{position: 'absolute', left: 0, top: 260, width: 160, height: 300, borderRadius: '10px 10px 30px 6px', background: 'linear-gradient(90deg, #6f7781, #eef2f6 45%, #9aa4b0)'}} />
				<div style={{position: 'absolute', left: 50, top: 0, width: 60, height: 270, borderRadius: 18, background: 'linear-gradient(90deg, #1b120c, #3d2a1c, #1b120c)'}} />
			</div>
			<Flash at={18} duration={6} strength={0.35} />
		</AbsoluteFill>
	);
};

// İki paralel yolculuk
const PathsShot: React.FC = () => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [0, 40], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	return (
		<AbsoluteFill>
			<Studio />
			<div style={{position: 'absolute', left: 537, top: 300, width: 6, height: 1250, background: 'rgba(255,255,255,0.25)'}} />
			<div style={{position: 'absolute', left: 0, width: 540, top: 330, display: 'flex', justifyContent: 'center'}}>
				<Label text="BÜTÜN PARÇA" color="#f3c9a8" />
			</div>
			<div style={{position: 'absolute', left: 540, width: 540, top: 330, display: 'flex', justifyContent: 'center'}}>
				<Label text="KIYMA MAKİNESİ" color={C.danger} />
			</div>
			{/* sol: biftek olarak kalır */}
			<div style={{position: 'absolute', left: 40, top: 700 + p * 80, transform: `rotate(${-8 + p * 8}deg)`}}>
				<SteakTop width={460} />
			</div>
			{/* sağ: kıyma makinesine gider */}
			<div style={{position: 'absolute', left: 600, top: 1000, transform: 'scale(0.44)', transformOrigin: '0 0'}}>
				<Grinder extrude={0} shake={p} feed={0} />
			</div>
			<div style={{position: 'absolute', left: 640 + p * 150, top: 520 + p * 360, transform: `scale(${1 - p * 0.45}) rotate(${p * 30}deg)`, opacity: 1 - p * 0.6}}>
				<SteakTop width={300} />
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<path d="M 270 600 L 270 680" stroke="#f3c9a8" strokeWidth={8} strokeLinecap="round" />
				<path d="M 250 660 L 270 690 L 290 660" stroke="#f3c9a8" strokeWidth={8} fill="none" strokeLinecap="round" />
				<path d={`M 810 430 Q 900 ${600} 860 ${700 + p * 200}`} stroke={C.danger} strokeWidth={8} fill="none" strokeDasharray="18 14" strokeDashoffset={-frame * 3} />
			</svg>
		</AbsoluteFill>
	);
};

export const Butcher: React.FC = () => (
	<AbsoluteFill>
		<Sequence durationInFrames={BUTCHER_SHOTS.paths}>
			<CutShot />
		</Sequence>
		<Sequence from={BUTCHER_SHOTS.paths}>
			<PathsShot />
		</Sequence>
	</AbsoluteFill>
);
