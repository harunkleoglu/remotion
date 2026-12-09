import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import React from 'react';
import {AbsoluteFill, Audio, Freeze, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {DURATION_IN_FRAMES} from '../Door/constants';
import {Captions, clamp, Grade, lerp, Title} from './Look';
import {Aha, DoorEnd, Eyes, FaceBlank, Feet, FilmStill, GlassWindow, LookBack, MemoryGlass, NewRoom, OrbBehind, OrbLens, PassOrb, Silhouette, Threads, ThresholdTitle} from './Shots';

// Çekim listesi (mutlak kare, seslendirme bölümlerine göre). fade: önceki plandan çapraz geçiş (0 = kesme)
const FirstShot: React.FC = () => <Eyes warm gaze={(f) => [interpolate(f, [0, 14, 30, 48], [-0.3, -0.3, 0.7, 0.9], clamp), interpolate(f, [0, 30], [0.2, -0.2], clamp)]} orb={(f) => lerp(f, 8, 22, 0, 1)} />;

const SHOTS: {at: number; node: React.ReactNode; fade?: number}[] = [
	{at: 0, node: <FirstShot />},
	{at: 48, node: <Feet len={48} near="kitchen" orbOn={(f) => interpolate(f, [0, 30, 48], [1, 1, 0.4], clamp)} />},
	{at: 96, node: <Silhouette />},
	{at: 138, node: <MemoryGlass />, fade: 10},
	{at: 186, node: <PassOrb len={54} />, fade: 8},
	{at: 240, node: <FaceBlank />},
	{at: 268, node: <LookBack />, fade: 8},
	{at: 348, node: <ThresholdTitle />},
	{at: 402, node: <Threads links={(f) => lerp(f, 4, 60, 0, 1)} s={(f) => lerp(f, 0, 73, 1.0, 1.04)} />, fade: 10},
	{at: 475, node: <FilmStill />},
	{at: 549, node: <OrbLens />, fade: 10},
	{at: 615, node: <Threads links={() => 1} s={(f) => lerp(f, 0, 78, 1.3, 1.0)} />, fade: 10},
	{at: 693, node: <NewRoom />, fade: 8},
	{at: 762, node: <Eyes warm={false} gaze={(f) => [Math.sin(f / 9) * 0.8, interpolate(f, [0, 70], [0.1, -0.3], clamp)]} push={0.03} />},
	{at: 834, node: <OrbBehind dim={(f) => lerp(f, 0, 44, 1, 0.4)} focus={() => 1} />, fade: 8},
	{at: 882, node: <OrbBehind dim={() => 0.4} focus={(f) => interpolate(f, [0, 30, 60, 102], [0, 1, 0.9, 0.2], clamp)} />},
	{at: 984, node: <OrbBehind dim={(f) => lerp(f, 20, 66, 0.4, 0.7)} focus={() => 1} walkIn={(f) => lerp(f, 0, 66, 0, 1)} />, fade: 8},
	{at: 1050, node: <Feet len={60} near="living" orbOn={(f) => interpolate(f, [0, 30, 40], [0.35, 0.35, 1], clamp)} />},
	{at: 1113, node: <Aha />, fade: 8},
	{at: 1219, node: <GlassWindow />, fade: 10},
	{at: 1305, node: <DoorEnd s={[1.35, 1.2]} len={60} />, fade: 10},
	{at: 1365, node: <DoorEnd s={[1.1, 1.0]} len={285} />, fade: 12},
];

const Shot: React.FC<{children: React.ReactNode; fade: number}> = ({children, fade}) => {
	const frame = useCurrentFrame();
	return <AbsoluteFill style={{opacity: fade ? interpolate(frame, [0, fade], [0, 1], clamp) : 1}}>{children}</AbsoluteFill>;
};

const LOOP = 1612;

const Cta: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const items: {at: number; label: string; d: React.ReactNode}[] = [
		{at: 1480, label: 'yorum', d: <path d="M4 5h16v11H9l-5 4z" />},
		{at: 1512, label: 'beğen', d: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />},
		{at: 1558, label: 'takip et', d: (
			<g>
				<circle cx="10" cy="8" r="3.5" />
				<path d="M3.5 19c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5" />
				<path d="M19 8v6M16 11h6" />
			</g>
		)},
	];
	return (
		<div style={{position: 'absolute', top: 1150, width: '100%', display: 'flex', justifyContent: 'center', gap: 100}}>
			{items.map((it) => {
				const p = spring({frame: frame - it.at, fps, config: {damping: 18}});
				const a = interpolate(frame, [it.at - 14, it.at - 2], [0, 1], clamp) * interpolate(frame, [LOOP - 6, LOOP + 8], [1, 0], clamp);
				const on = frame >= it.at;
				return (
					<div key={it.label} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: a}}>
						<svg width={70} height={70} viewBox="0 0 24 24" fill={on && it.label === 'beğen' ? 'rgba(255,255,255,0.95)' : 'none'} stroke="rgba(255,255,255,0.92)" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" style={{transform: `scale(${1 + 0.12 * Math.sin(Math.min(1, p) * Math.PI)})`, filter: on ? 'drop-shadow(0 0 10px rgba(255,210,150,0.7))' : undefined}}>
							{it.d}
						</svg>
						<div style={{fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 22, letterSpacing: '0.22em', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase'}}>{it.label}</div>
					</div>
				);
			})}
		</div>
	);
};

const Sfx: React.FC<{at: number; src: string; volume?: number}> = ({at, src, volume = 0.4}) => (
	<Sequence from={Math.max(0, at)} layout="none">
		<Audio src={staticFile(`door2/${src}`)} volume={volume} />
	</Sequence>
);

export const DoorCinematic: React.FC = () => {
	const frame = useCurrentFrame();
	const loopA = interpolate(frame, [LOOP, DURATION_IN_FRAMES - 2], [0, 1], clamp);
	return (
		<AbsoluteFill style={{background: '#000'}} lang="tr">
			{SHOTS.map((s, i) => {
				const next = SHOTS[i + 1];
				const dur = next ? next.at - s.at + (next.fade ?? 0) : DURATION_IN_FRAMES - s.at;
				return (
					<Sequence key={i} from={s.at} durationInFrames={dur}>
						<Shot fade={s.fade ?? 0}>{s.node}</Shot>
					</Sequence>
				);
			})}
			{/* ekran yazıları */}
			<Sequence from={96} durationInFrames={56}>
				<Title text="AZ ÖNCE BİLİYORDUN…" start={4} end={52} top={340} size={54} />
			</Sequence>
			<Sequence from={1365}>
				<Title text="BU SANA DA OLUYOR MU?" start={10} end={110} top={340} size={52} />
				<Sequence from={-1365} layout="none">
					<Cta />
				</Sequence>
			</Sequence>
			{/* döngü: ilk kareye (gözler) dönüş */}
			{frame >= LOOP ? (
				<AbsoluteFill style={{opacity: loopA}}>
					<Freeze frame={0}>
						<FirstShot />
					</Freeze>
				</AbsoluteFill>
			) : null}
			<Grade />
			<Captions />

			{/* SES */}
			<Audio src={staticFile('door2/voiceover.mp3')} volume={1} />
			<Audio src={staticFile('door2/music.mp3')} volume={0.2} />
			<Audio src={staticFile('door2/room.wav')} volume={0.1} loop />
			<Sfx at={10} src="orb_on.wav" volume={0.3} />
			<Sfx at={50} src="steps.wav" volume={0.45} />
			<Sfx at={66} src="threshold.wav" volume={0.25} />
			<Sfx at={140} src="glass.wav" volume={0.25} />
			<Sfx at={186} src="steps.wav" volume={0.4} />
			<Sfx at={205} src="threshold.wav" volume={0.3} />
			<Sfx at={242} src="orb_off.wav" volume={0.3} />
			<Sfx at={350} src="whoosh.wav" volume={0.12} />
			<Sfx at={479} src="shutter.wav" volume={0.35} />
			<Sfx at={549} src="whoosh.wav" volume={0.1} />
			<Sfx at={693} src="steps.wav" volume={0.35} />
			<Sfx at={703} src="click.wav" volume={0.18} />
			<Sfx at={719} src="click.wav" volume={0.15} />
			<Sfx at={834} src="orb_off.wav" volume={0.22} />
			<Sfx at={986} src="steps.wav" volume={0.4} />
			<Sfx at={1052} src="steps.wav" volume={0.35} />
			<Sfx at={1088} src="orb_on.wav" volume={0.35} />
			<Sfx at={1088} src="ding.wav" volume={0.18} />
			<Sfx at={1305} src="whoosh.wav" volume={0.1} />
			<Sfx at={1480} src="click.wav" volume={0.25} />
			<Sfx at={1512} src="click.wav" volume={0.25} />
			<Sfx at={1558} src="click.wav" volume={0.25} />
		</AbsoluteFill>
	);
};
