import React from 'react';
import {AbsoluteFill, Freeze, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Walker} from '../components/Person';
import {DOOR, Doorway, Kitchen, LivingRoom} from '../components/Rooms';
import {Bust, Cam, Chip, clamp, ease, OnText, Tone} from '../components/Shot';
import {Bubble} from '../components/Thought';
import {C, SANS} from '../constants';
import {KitchenIdea, Shots} from './Story';

// Mutfaktaki bağlam noktaları (pencere, dolap, su ısıtıcı, bardak)
const CONTEXT = [
	{x: 300, y: 610, label: 'ışık'},
	{x: 700, y: 1100, label: 'eşyalar'},
	{x: 455, y: 1125, label: 'mutfak'},
];
const BUB = {x: 560, y: 470};

/** Mutfak geniş plan: karakter tezgâhta, başının üstünde niyet balonu. */
const KitchenWide: React.FC<{links?: number; push?: [number, number]; len?: number; label?: string; labelAt?: number}> = ({links = 0, push = [1, 1.06], len = 140, label, labelAt = 60}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={interpolate(frame, [0, len], push, clamp)} oy={1000}>
				<Kitchen frame={frame} />
				<Walker view="side" dir={-1} stride={0} x={840} y={1760} height={1150} rim="#ffd9a0" />
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					{CONTEXT.map((c, i) => {
						const p = ease(interpolate(links, [i * 0.25, i * 0.25 + 0.5], [0, 1], clamp));
						if (p <= 0) return null;
						const ex = BUB.x + (c.x - BUB.x) * p;
						const ey = BUB.y + 60 + (c.y - BUB.y - 60) * p;
						return (
							<g key={i}>
								<path d={`M ${BUB.x} ${BUB.y + 60} Q ${(BUB.x + ex) / 2 + 60} ${(BUB.y + ey) / 2} ${ex} ${ey}`} stroke="#fff6dc" strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" fill="none" opacity={0.9} />
								<circle cx={ex} cy={ey} r={10 * p} fill="#fff6dc" />
								<circle cx={ex} cy={ey} r={26 * p} fill="none" stroke="#fff6dc" strokeOpacity={0.5} strokeWidth={3} />
							</g>
						);
					})}
				</svg>
				{CONTEXT.map((c, i) => (
					<Chip key={i} text={c.label} x={c.x} y={c.y - 60} o={interpolate(links, [i * 0.25 + 0.4, i * 0.25 + 0.55], [0, 1], clamp)} />
				))}
				<Bubble kind="water" x={BUB.x} y={BUB.y} scale={0.85} tail="right" />
			</Cam>
			{label ? <Chip text={label} x={540} y={1250} o={interpolate(frame, [labelAt, labelAt + 12], [0, 1], clamp)} color={C.accent} /> : null}
		</AbsoluteFill>
	);
};

/** Anı "kaydı": sahne bir kartın içine küçülür — niyet ve ortam birlikte. */
const Snapshot: React.FC = () => {
	const frame = useCurrentFrame();
	const k = ease(interpolate(frame, [36, 66], [0, 1], clamp));
	const s = 1 - k * 0.36;
	const flash = interpolate(frame, [34, 36, 46], [0, 0.6, 0], clamp);
	return (
		<AbsoluteFill style={{background: `linear-gradient(180deg, #2a2219, #15110d)`}}>
			<AbsoluteFill style={{transform: `scale(${s}) rotate(${-k * 3}deg)`, transformOrigin: '540px 900px'}}>
				<AbsoluteFill style={{border: `${k * 34}px solid #fbf7f0`, borderBottomWidth: k * 120, boxShadow: `0 40px 120px rgba(0,0,0,${0.6 * k})`, overflow: 'hidden', background: '#000'}}>
					<KitchenWide links={0} push={[1.02, 1.02]} />
				</AbsoluteFill>
			</AbsoluteFill>
			<AbsoluteFill style={{background: '#fff', opacity: flash}} />
			<Chip text="NİYET" x={430} y={330} o={interpolate(frame, [70, 82], [0, 1], clamp)} color={C.thought} />
			<div style={{position: 'absolute', left: 520, top: 312, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: '#fff', opacity: interpolate(frame, [76, 86], [0, 1], clamp)}}>+</div>
			<Chip text="ORTAM" x={650} y={330} o={interpolate(frame, [82, 94], [0, 1], clamp)} color={C.warm} />
			<div style={{position: 'absolute', top: 1500, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 34, letterSpacing: '0.18em', color: 'rgba(255,255,255,0.8)', opacity: interpolate(frame, [96, 108], [0, 1], clamp)}}>BİRLİKTE KAYDEDİLİR</div>
		</AbsoluteFill>
	);
};

const Tethered: React.FC<{len: number; label: string}> = ({len, label}) => {
	const frame = useCurrentFrame();
	return <KitchenWide links={interpolate(frame, [6, 70], [0, 1], clamp)} push={[1.0, 1.08]} len={len} label={label} labelAt={74} />;
};

/** Salona giriş: yeni ortamın ayrıntıları dikkati çeker. */
const NewRoom: React.FC = () => {
	const frame = useCurrentFrame();
	const walk = interpolate(frame, [0, 46], [0, 1], clamp);
	const wx = interpolate(ease(walk), [0, 1], [-80, 430]);
	const foc = [0, 1, 2, 3].map((i) => interpolate(frame, [40 + i * 22, 52 + i * 22, 80 + i * 22], [0, 1, 0.35], clamp));
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={interpolate(frame, [0, 160], [1.0, 1.06], clamp)}>
				<LivingRoom frame={frame} focus={foc} />
			</Cam>
			<Walker view="side" dir={1} phase={frame * 0.3} stride={1 - ease(interpolate(frame, [36, 50], [0, 1], clamp))} x={wx} y={1760} height={1150} />
			{/* niyet geride, soluk */}
			<Bubble kind="water" x={interpolate(walk, [0, 1], [150, -60])} y={520} scale={0.6} tail="none" opacity={interpolate(frame, [0, 40], [0.8, 0], clamp)} blur={interpolate(frame, [0, 40], [0, 10], clamp)} />
			<Chip text="YENİ ORTAM" x={540} y={330} o={interpolate(frame, [50, 62], [0, 1], clamp)} color={C.cool} />
			<Tone warm={-0.8} />
		</AbsoluteFill>
	);
};

/** Niyet kapının öbür yanında, buzlu camın ardında kalır. */
export const Unreachable: React.FC<{clear?: number; walkIn?: number; len?: number}> = ({clear = 0, walkIn = 0, len = 150}) => {
	const frame = useCurrentFrame();
	const fog = 1 - clear;
	const wy = interpolate(walkIn, [0, 1], [1880, 1520]);
	const wh = interpolate(walkIn, [0, 1], [1250, 860]);
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={interpolate(frame, [0, len], [1.0, 1.06], clamp)} oy={900}>
				<Doorway
					frame={frame}
					inner={
						<>
							<Bubble kind="water" x={DOOR.w / 2} y={420} scale={0.95} tail="none" blur={fog * 5} opacity={0.75 + 0.25 * clear} />
							<AbsoluteFill style={{background: `rgba(255,245,230,${0.3 * fog})`}} />
						</>
					}
				/>
			</Cam>
			<Walker view="back" phase={frame * 0.28} stride={walkIn > 0 && walkIn < 1 ? 1 : 0} x={interpolate(walkIn, [0, 1], [830, 560])} y={wy} height={wh} headTurn={walkIn > 0 ? 0 : -0.6} rim="#ffcf8f" />
			<Tone warm={-0.4 * fog} />
		</AbsoluteFill>
	);
};
const UnreachableShot: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<>
			<Unreachable len={150} />
			<Chip text="KISA SÜRELİĞİNE" x={540} y={250} o={interpolate(frame, [60, 72], [0, 1], clamp)} color={C.thought} />
		</>
	);
};

// ---------- SAHNE 4: Açıklama (13.41–32.79 sn) ----------
export const EXPLAIN_SHOTS = {snap: 0, tether: 143, room: 275, fog: 435};
export const Explain: React.FC = () => {
	const s = EXPLAIN_SHOTS;
	return (
		<Shots
			total={590}
			list={[
				[s.snap, <Snapshot key="s" />],
				[s.tether, <Tethered key="t" len={140} label="MUTFAĞIN BAĞLAMI" />],
				[s.room, <NewRoom key="r" />],
				[s.fog, <UnreachableShot key="f" />],
			]}
		/>
	);
};

// ---------- SAHNE 5: Çözüm (32.79–40.64 sn) ----------
export const SOLVE_SHOTS = {back: 0, aha: 88, link: 150};
const GoBack: React.FC = () => {
	const frame = useCurrentFrame();
	const w = ease(interpolate(frame, [4, 84], [0, 1], clamp));
	return <Unreachable clear={interpolate(frame, [30, 92], [0, 1], clamp)} walkIn={w} len={96} />;
};
const Aha: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pop = spring({frame: frame - 12, fps, config: {damping: 11, stiffness: 170}});
	const aha = ease(interpolate(frame, [10, 22], [0, 1], clamp));
	return (
		<Bust room="kitchen" frame={frame} push={interpolate(frame, [0, 70], [1.04, 1.1], clamp)} face={{gazeX: 0.2, gazeY: -0.2, surprise: 0.45 * aha * (1 - interpolate(frame, [30, 50], [0, 0.6], clamp)), smile: 0.15 + aha * 0.6, tilt: aha * 4}}>
			{frame > 10 ? <Bubble kind="water" x={830} y={560} scale={pop} tail="left" /> : null}
			<AbsoluteFill style={{background: 'radial-gradient(40% 30% at 76% 30%, rgba(255,240,200,0.35), rgba(0,0,0,0))', opacity: interpolate(frame, [10, 16, 40], [0, 1, 0], clamp)}} />
		</Bust>
	);
};
export const Solve: React.FC = () => {
	const s = SOLVE_SHOTS;
	return (
		<Shots
			total={245}
			list={[
				[s.back, <GoBack key="b" />],
				[s.aha, <Aha key="a" />],
				[s.link, <Tethered key="l" len={95} label="ESKİ BAĞLAM" />],
			]}
		/>
	);
};

// ---------- SAHNE 6: Final + etkileşim (40.64–54.99 sn) ----------
export const FINAL_SHOTS = {smile: 0, door: 88, comment: 268, like: 300, follow: 346, loop: 395};
const F = FINAL_SHOTS;
export const FINAL_LEN = 431;

const Smile: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<Bust room="kitchen" frame={frame} push={interpolate(frame, [0, 96], [1.0, 1.08], clamp)} face={{gazeX: 0, gazeY: 0, smile: interpolate(frame, [0, 30], [0.4, 0.85], clamp), tilt: 2, blink: frame > 50 && frame < 54 ? 0.9 : 0}}>
			<Tone warm={0.6} />
		</Bust>
	);
};

const CtaIcon: React.FC<{kind: 'comment' | 'like' | 'follow'; at: number; label: string}> = ({kind, at, label}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: frame - at, fps, config: {damping: 16, stiffness: 140}});
	const a = interpolate(frame, [at - 16, at - 4], [0, 1], clamp) * interpolate(frame, [F.loop - 6, F.loop + 10], [1, 0], clamp);
	const on = frame >= at;
	return (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: a}}>
			<div style={{width: 120, height: 120, borderRadius: 60, background: on ? C.accent : 'rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.15 * Math.sin(Math.min(1, p) * Math.PI)})`, boxShadow: '0 12px 40px rgba(0,0,0,0.35)', border: '2px solid rgba(255,255,255,0.7)'}}>
				<svg width={64} height={64} viewBox="0 0 24 24" fill="none" stroke={on ? '#1b1612' : '#fff'} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
					{kind === 'comment' ? <path d="M4 5h16v11H9l-5 4z" /> : null}
					{kind === 'like' ? <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={on ? '#1b1612' : 'none'} /> : null}
					{kind === 'follow' ? (
						<g>
							<circle cx="10" cy="8" r="3.5" />
							<path d="M3.5 19c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5" />
							<path d="M19 8v6M16 11h6" />
						</g>
					) : null}
				</svg>
			</div>
			<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: '0.16em', color: '#fff', textShadow: '0 2px 12px rgba(0,0,0,0.6)', textTransform: 'uppercase'}}>{label}</div>
		</div>
	);
};

const DoorEnd: React.FC = () => {
	const frame = useCurrentFrame();
	const push = ease(interpolate(frame, [0, 120], [0, 1], clamp));
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={interpolate(push, [0, 1], [1.4, 1.12])} oy={1300}>
				<Doorway frame={frame} threshold={interpolate(frame, [0, 30, 150, 190], [0, 1, 1, 0.4], clamp)} />
			</Cam>
		</AbsoluteFill>
	);
};

export const Final: React.FC = () => {
	const frame = useCurrentFrame();
	const loopA = interpolate(frame, [F.loop, FINAL_LEN - 2], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<Shots
				total={FINAL_LEN}
				list={[
					[F.smile, <Smile key="s" />],
					[F.door, <DoorEnd key="d" />, 10],
				]}
			/>
			<OnText text="BU SANA DA OLUYOR MU?" start={158} end={262} top={330} size={66} />
			<div style={{position: 'absolute', top: 1110, width: '100%', display: 'flex', justifyContent: 'center', gap: 70}}>
				<CtaIcon kind="comment" at={F.comment} label="yorum" />
				<CtaIcon kind="like" at={F.like} label="beğen" />
				<CtaIcon kind="follow" at={F.follow} label="takip et" />
			</div>
			{/* döngü: ilk karedeki mutfak yakın planına geri dön */}
			{frame >= F.loop ? (
				<AbsoluteFill style={{opacity: loopA}}>
					<Freeze frame={0}>
						<KitchenIdea />
					</Freeze>
				</AbsoluteFill>
			) : null}
		</AbsoluteFill>
	);
};
