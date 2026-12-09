import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Walker} from '../components/Person';
import {Doorway, DOOR, Kitchen} from '../components/Rooms';
import {Bust, Cam, clamp, ease, Flashback, OnText, Tone} from '../components/Shot';
import {Bubble, IconKind} from '../components/Thought';

const X = 8; // çapraz geçiş

export const Fade: React.FC<{children: React.ReactNode; frames?: number}> = ({children, frames = X}) => {
	const frame = useCurrentFrame();
	return <AbsoluteFill style={{opacity: frames ? interpolate(frame, [0, frames], [0, 1], clamp) : 1}}>{children}</AbsoluteFill>;
};

/** Planları sırayla yerleştirir; her plan bir sonrakinin altında X kare daha sürer. */
export const Shots: React.FC<{list: [number, React.ReactNode, number?][]; total?: number}> = ({list, total}) => (
	<AbsoluteFill>
		{list.map(([from, node, fade], i) => {
			const next = list[i + 1];
			const dur = next ? next[0] - from + (next[2] ?? X) : total ? total - from : undefined;
			return (
				<Sequence key={i} from={from} durationInFrames={dur}>
					<Fade frames={i === 0 ? 0 : fade ?? X}>{node}</Fade>
				</Sequence>
			);
		})}
	</AbsoluteFill>
);

// ---------- Ortak planlar ----------

/** Mutfakta yakın plan: bir şey hatırlar ve kapıya döner. Döngünün başlangıç karesi. */
export const KitchenIdea: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const idea = spring({frame: frame - 8, fps, config: {damping: 14, stiffness: 160}});
	const turn = ease(interpolate(frame, [24, 40], [0, 1], clamp));
	return (
		<Bust
			room="kitchen"
			frame={frame}
			push={interpolate(frame, [0, 44], [1, 1.04], clamp)}
			face={{gazeX: interpolate(turn, [0, 1], [-0.45, 0.9]), gazeY: interpolate(turn, [0, 1], [0.45, 0]), surprise: frame > 8 ? 0.3 * (1 - turn * 0.6) : 0, smile: 0.2, tilt: interpolate(turn, [0, 1], [-3, 4]), blink: frame > 30 && frame < 34 ? 0.9 : 0}}
			bgShift={-turn * 20}
		>
			{frame > 6 ? <Bubble kind="water" x={830} y={560} scale={idea} tail="left" /> : null}
		</Bust>
	);
};

/** Karakter kapıdan salona yürür. Düşünce balonları eşikte kalır (isteğe bağlı). */
const doorRight = DOOR.x + DOOR.w - 220; // sahne sola kaydırılmış
export const PassThrough: React.FC<{len: number; trail?: IconKind[]; slow?: number}> = ({len, trail = [], slow = 1}) => {
	const frame = useCurrentFrame();
	const t = interpolate(frame, [0, len], [0, 1], clamp);
	const wx = interpolate(t, [0, 1], [250, 860]);
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg, #7f8b92 0%, #6f7a80 76%, #5a4433 76%, #3b2c20 100%)'}}>
			<Cam s={interpolate(t, [0, 1], [1.06, 1.12])} x={-220} oy={1100}>
				<Doorway frame={frame} threshold={trail.length ? interpolate(frame, [0, 10], [0, 1], clamp) : 0} />
			</Cam>
			<Walker view="side" dir={1} phase={frame * 0.3 * slow} stride={1} x={wx} y={1700} height={1180} rim="#ffcf8f" />
			{trail.map((k, i) => {
				const bx = wx + 120 - (i + 1) * 170;
				const stuck = bx > doorRight;
				const x = Math.min(bx, doorRight);
				const over = Math.max(0, bx - doorRight);
				return <Bubble key={k} kind={k} x={x} y={430 + i * 40} scale={0.62} tail="none" opacity={stuck ? Math.max(0, 1 - over / 160) : 1} blur={stuck ? Math.min(8, over / 20) : 0} />;
			})}
			<Tone warm={-0.6} />
		</AbsoluteFill>
	);
};

// Salonda şaşkın bakış
const LivingLost: React.FC<{len: number; dissolve?: [number, number]; kinds?: IconKind[]}> = ({len, dissolve, kinds = []}) => {
	const frame = useCurrentFrame();
	const look = Math.sin(frame / 14);
	const d = dissolve ? interpolate(frame, dissolve, [0, 1], clamp) : 0;
	return (
		<Bust
			room="living"
			frame={frame}
			push={interpolate(frame, [0, len], [1.0, 1.1], clamp)}
			face={{gazeX: look * 0.7, gazeY: -0.1, surprise: 0.28, smile: 0.05, tilt: look * 3, blink: frame % 70 > 64 ? 0.9 : 0}}
			bgShift={look * 14}
		>
			{kinds.map((k, i) => (
				<Bubble key={k} kind={k} x={300 + i * 240} y={470 + (i % 2) * 60} scale={0.6} tail="none" dissolve={d} opacity={1 - d * 0.2} />
			))}
			<Tone warm={-0.8} />
		</Bust>
	);
};

// ---------- SAHNE 1: Hook (0–4.59 sn) ----------
export const HOOK_SHOTS = {idea: 0, walk: 44, lost: 88};
export const Hook: React.FC = () => (
	<AbsoluteFill>
		<Shots
			total={146}
			list={[
				[HOOK_SHOTS.idea, <KitchenIdea key="a" />],
				[HOOK_SHOTS.walk, <PassThrough key="b" len={60} />],
				[HOOK_SHOTS.lost, <LivingLost key="c" len={60} />],
			]}
		/>
		<OnText text="AZ ÖNCE BİLİYORDUN…" start={HOOK_SHOTS.lost + 6} end={144} top={330} size={68} />
	</AbsoluteFill>
);

// ---------- SAHNE 2: Tanıdık hikâye (4.59–8.92 sn) ----------
export const STORY_SHOTS = {water: 0, phone: 16, book: 32, pass: 50, gone: 98};
const Memory: React.FC<{kind: IconKind; focus: [number, number]; s?: number}> = ({kind, focus, s = 1.8}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pop = spring({frame: frame - 2, fps, config: {damping: 13, stiffness: 200}});
	return (
		<Flashback>
			<Cam s={s + frame * 0.006} ox={focus[0]} oy={focus[1]} x={540 - focus[0]} y={900 - focus[1]}>
				<Kitchen frame={frame} />
			</Cam>
			<Bubble kind={kind} x={720} y={520} scale={pop * 0.95} tail="left" />
		</Flashback>
	);
};
export const Story: React.FC = () => {
	const s = STORY_SHOTS;
	return (
		<Shots
			total={140}
			list={[
				[s.water, <Memory key="w" kind="water" focus={[455, 1120]} />, 4],
				[s.phone, <Memory key="p" kind="phone" focus={[295, 1170]} s={2.2} />, 4],
				[s.book, <Memory key="b" kind="book" focus={[935, 1100]} s={1.6} />, 4],
				[s.pass, <PassThrough key="t" len={50} trail={['water', 'phone', 'book']} />, 6],
				[s.gone, <LivingLost key="g" len={42} dissolve={[4, 22]} kinds={['water', 'phone', 'book']} />],
			]}
		/>
	);
};

// ---------- SAHNE 3: Gizem (8.92–13.41 sn) ----------
export const NAME_SHOTS = {back: 0, door: 82};
const LookBack: React.FC = () => {
	const frame = useCurrentFrame();
	const turn = ease(interpolate(frame, [6, 40], [0, 1], clamp));
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={interpolate(frame, [0, 90], [1.0, 1.08], clamp)} oy={900}>
				<Doorway frame={frame * 0.4} kitchenGlow={1} />
			</Cam>
			<Walker view="back" phase={0} stride={0} x={760} y={1860} height={1250} headTurn={-turn} rim="#ffcf8f" />
			{/* yavaşlayan an: hafif bulanık kenarlar */}
			<AbsoluteFill style={{boxShadow: 'inset 0 0 220px rgba(20,30,45,0.7)'}} />
			<Tone warm={-0.5} />
		</AbsoluteFill>
	);
};
const ThresholdName: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={interpolate(frame, [0, 60], [1.25, 1.4], clamp)} oy={1350}>
				<Doorway frame={frame * 0.4} threshold={interpolate(frame, [4, 20], [0, 1], clamp)} />
			</Cam>
		</AbsoluteFill>
	);
};
export const NameScene: React.FC = () => (
	<AbsoluteFill>
		<Shots
			total={145}
			list={[
				[NAME_SHOTS.back, <LookBack key="l" />],
				[NAME_SHOTS.door, <ThresholdName key="t" />],
			]}
		/>
		<OnText text="NASIL YANİ?" start={8} end={72} top={330} />
		<OnText text="KAPI EŞİĞİ ETKİSİ" start={NAME_SHOTS.door + 6} end={140} top={300} size={80} />
	</AbsoluteFill>
);
