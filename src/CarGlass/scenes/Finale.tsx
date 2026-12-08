import React from 'react';
import {AbsoluteFill, Easing, Freeze, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Camera, Dust, Interior, MACRO} from '../components/Interior';
import {Label, Punch} from '../components/Text';
import {C, SANS} from '../constants';
import {DriverShot, lerpCam, MacroBokeh} from './Opening';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// 40.28–56.11 sn. Planlar (yerel kare):
export const FINALE_SHOTS = {look: 0, two: 88, ask: 181, loop: 293, end: 475};
// döngü planındaki olaylar (loop planına göre yerel kare)
const L = {push: 37, heartIn: 68, heartOut: 112, bellIn: 128, bellOut: 155, toMacro: 147, macro: 177};

// Kalp ve zil şekilleri (iç mekân koordinatlarında; 1 = tam boy nokta)
const HX = 250;
const HY = 306;
const heart = (x: number, y: number) => {
	const u = (x - HX) / 52;
	const v = -(y - HY) / 48 + 0.2;
	const f = Math.pow(u * u + v * v - 1, 3) - u * u * v * v * v;
	return f <= 0 ? 1 : 0.1;
};
const bell = (x: number, y: number) => {
	const t = (y - 248) / 100; // 0 üst .. 1 alt
	if (Math.hypot(x - HX, y - 362) < 11) return 1; // tokmak
	if (t < 0 || t > 1) return 0.1;
	const half = t > 0.84 ? 70 : 16 + 46 * Math.pow(t / 0.84, 0.7);
	return Math.abs(x - HX) <= half ? 1 : 0.1;
};

// 6c: Yorum balonu
const Bubble: React.FC<{start: number}> = ({start}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - start, fps, config: {damping: 9, stiffness: 180}});
	if (frame < start) return null;
	return (
		<div style={{position: 'absolute', left: 700, top: 980, transform: `scale(${s}) rotate(6deg)`, transformOrigin: '20% 100%'}}>
			<div style={{background: '#fff', borderRadius: 36, padding: '22px 34px', fontFamily: SANS, fontWeight: 800, fontSize: 54, color: '#111', boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}}>💬 …</div>
			<div style={{position: 'absolute', left: 40, bottom: -26, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: '34px solid #fff'}} />
		</div>
	);
};

// 6b: İki mühendislik çözümü (geniş plan + etiketler)
const TwoSolutions: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const cam: Camera = {cx: 420, cy: 420, zoom: 1.9 + frame / 400};
	const toScreen = (x: number, y: number) => ({x: (x - cam.cx) * cam.zoom + 540, y: (y - cam.cy) * cam.zoom + 960});
	const a = spring({frame: frame - 6, fps, config: {damping: 12}});
	const b = spring({frame: frame - 30, fps, config: {damping: 12}});
	const p1 = toScreen(250, 300);
	const p2 = toScreen(640, 196);
	const callout = (p: {x: number; y: number}, s: number, text: string, color: string, dx: number, dy: number) => (
		<>
			<div style={{position: 'absolute', left: p.x - 34, top: p.y - 34, width: 68, height: 68, borderRadius: '50%', border: `6px solid ${color}`, boxShadow: `0 0 24px ${color}`, transform: `scale(${s})`}} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: s}}>
				<line x1={p.x} y1={p.y + 34} x2={p.x + dx} y2={p.y + dy} stroke={color} strokeWidth={5} />
			</svg>
			<div style={{position: 'absolute', left: p.x + dx - 160, top: p.y + dy, transform: `scale(${s})`}}>
				<Label text={text} color={color} style={{fontSize: 38}} />
			</div>
		</>
	);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Interior camera={cam} />
			{callout(p1, a, '① ISI GEÇİŞİ', C.accent, 120, 330)}
			{callout(p2, b, '② UV KORUMASI', C.ok, -180, 540)}
		</AbsoluteFill>
	);
};

// 6d: Döngü: noktalar beğeni (kalp) ve abonelik (zil) şekline girer, sonra ilk kareye döner
const LoopShot: React.FC = () => {
	const frame = useCurrentFrame();
	const start: Camera = {cx: HX, cy: HY, zoom: 2.2};
	const morphCam: Camera = {cx: HX, cy: HY, zoom: 4.2};
	let cam = lerpCam(start, morphCam, interpolate(frame, [0, L.push], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)}));
	if (frame >= L.toMacro) cam = lerpCam(morphCam, MACRO, interpolate(frame, [L.toMacro, L.macro], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)}));
	const useHeart = frame < (L.heartOut + L.bellIn) / 2;
	const morph = useHeart
		? interpolate(frame, [L.heartIn, L.heartIn + 12, L.heartOut - 8, L.heartOut], [0, 1, 1, 0], clamp)
		: interpolate(frame, [L.bellIn, L.bellIn + 12, L.bellOut - 10, L.bellOut], [0, 1, 1, 0], clamp);
	// Son karelerde canlı katmanlardan, ilk karedekiyle aynı (0. kareye dondurulmuş) katmanlara geçiş
	const toFirst = interpolate(frame, [L.macro - 18, L.macro], [0, 1], clamp);
	const glint = interpolate(frame, [L.toMacro, L.macro], [0.9, 0.2], clamp);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Interior camera={cam} shape={useHeart ? heart : bell} morph={morph} glint={frame >= L.toMacro ? glint : 0.3 + frame / 300} />
			<AbsoluteFill style={{opacity: 1 - toFirst}}>
				<MacroBokeh />
				<Dust camera={cam} seed="loop" />
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: toFirst}}>
				<Freeze frame={0}>
					<MacroBokeh />
					<Dust camera={MACRO} seed="hook" />
				</Freeze>
			</AbsoluteFill>
			<Punch text="Nasıl Yani?" start={L.bellOut - 14} end={L.macro - 6} top={330} size={96} bg="#fff" rotate={2} />
		</AbsoluteFill>
	);
};

export const Finale: React.FC = () => {
	const s = FINALE_SHOTS;
	return (
		<AbsoluteFill>
			<Sequence durationInFrames={s.two}>
				<LookAgain />
			</Sequence>
			<Sequence from={s.two} durationInFrames={s.ask - s.two}>
				<TwoSolutions />
			</Sequence>
			<Sequence from={s.ask} durationInFrames={s.loop - s.ask}>
				<AskShot />
			</Sequence>
			<Sequence from={s.loop}>
				<LoopShot />
			</Sequence>
		</AbsoluteFill>
	);
};

// 6a: Karakter noktalara yeniden bakar
const LookAgain: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<DriverShot
			gazeY={-1}
			gazeX={interpolate(frame, [0, 88], [-0.3, 0.3])}
			smile={interpolate(frame, [20, 70], [0.2, 0.65], clamp)}
			push={interpolate(frame, [0, 88], [0.2, 0.9])}
			tilt={interpolate(frame, [0, 88], [-3, 2])}
		/>
	);
};

// 6c: Karakter kameraya döner: "Sen biliyor muydun?"
const AskShot: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill>
			<DriverShot
				gazeY={interpolate(frame, [0, 12], [-0.8, 0.1], clamp)}
				gazeX={0}
				smile={interpolate(frame, [6, 30], [0.4, 0.95], clamp)}
				push={interpolate(frame, [0, 112], [0.5, 1.1])}
				blink={interpolate(frame, [60, 63, 67], [0, 1, 0], clamp)}
			/>
			<Punch text="Sen biliyor muydun?" start={6} end={84} top={300} size={88} />
			<Bubble start={89} />
		</AbsoluteFill>
	);
};
