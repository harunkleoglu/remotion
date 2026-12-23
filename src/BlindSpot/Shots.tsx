// Kör nokta videosu · sahneler. Kareler sahne içi yereldir; konuşma anları timing.ts'ten hesaplanır.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Kitchen, Txt} from '../Bread/Hooks';
import {rnd} from '../Bread/parts';
import {ARDA, CharacterSpec, Expression, EXPRESSIONS, KEREM} from '../Cast/characters';
import {ANNE, BABA} from '../Cast/evgenci';
import {CAN, MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {Pose, POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, clamp01, easeIn, easeInOut, easeOut, Layer, range} from '../EvGenci/props';
import {SANS} from '../Kit/Look';
import {impulse} from '../Kit/Scenes';
import {SMIRK} from './Hooks';
import {T} from './timing';

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const blinkAt = (f: number, ...at: number[]) => Math.max(0, ...at.map((a) => 1 - Math.abs(f - a - 2) / 2.5));
export const Cam: React.FC<{z?: number; cx?: number; cy?: number; dx?: number; dy?: number; children: React.ReactNode}> = ({z = 1, cx = 540, cy = 960, dx = 0, dy = 0, children}) => (
	<AbsoluteFill style={{transformOrigin: `${cx}px ${cy}px`, transform: `translate(${dx}px, ${dy}px) scale(${z})`}}>{children}</AbsoluteFill>
);
export const Pill: React.FC<{y: number; t: string; bg: string; ink?: string; a?: number; size?: number; x?: number}> = ({y, t, bg, ink = '#14202c', a = 1, size = 54, x = 540}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${a}) rotate(-1.5deg)`, opacity: a > 0 ? 1 : 0, whiteSpace: 'nowrap', fontFamily: SANS, fontWeight: 900, fontSize: size, color: ink, background: bg, padding: '10px 30px', borderRadius: 16, boxShadow: '0 10px 34px rgba(0,0,0,0.4)'}}>{t}</div>
);
export const pop = (f: number, at: number) => (f < at ? 0 : 1 + impulse(f, at) * 0.22 - (f < at + 1 ? 0.3 : 0));
const RIM = 'rgba(255,225,180,0.6)';

/** Kaybolma / belirme dumanı */
export const Puff: React.FC<{f: number; at: number; x: number; y: number; s?: number}> = ({f, at, x, y, s = 1}) => {
	const t = (f - at + 1) / 13;
	if (t <= 0 || t >= 1) return null;
	const e = easeOut(t);
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - easeIn(t)}>
			{Array.from({length: 11}, (_, i) => {
				const a = (i / 11) * Math.PI * 2 + rnd(i, 7);
				const r = 26 + e * (80 + rnd(i, 8) * 60);
				return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 1.1} r={(56 + rnd(i, 9) * 26) * (1 - 0.6 * t)} fill={i % 3 ? '#fffaf0' : '#ffe6b0'} />;
			})}
		</g>
	);
};

/** Baş görünürlüğü: g karelerinde kaybolur, b karelerinde geri gelir */
const alpha = (f: number, start: number, ...ev: [number, number][]) => ev.reduce((v, [at, to]) => (f < at ? v : mix(v, to, range(f, at - 1, at + 2))), start);

const SURPRISE = EXPRESSIONS[2];
const CALM: Expression = {...EXPRESSIONS[0], eyeOpen: 0.8};
const SUS: Expression = {name: 'Şüpheli', eyeOpen: 0.7, look: [-2.4, 0.2], brows: [-6, 2, 1, 0], mouth: 'side'};

// ---------------------------------------------------------------- masa: iki arkadaş
type RoomState = {
	mHead: number; cHead: number; mWink?: {r?: number; l?: number}; cWink?: {r?: number; l?: number};
	mE: Expression; cE: Expression; mBlink?: number; cBlink?: number;
	/** bardak: 0 göğüs hizası, 1 ağızda */
	sip: number;
	/** Mert'in işaret eden eli 0…1; aramak: olmayan başını yoklar 0…1 */
	point: number; mSeek: number; cSeek: number;
	mYaw?: number; cYaw?: number; mTalk?: number; laugh?: number; puffs?: {at: number; who: 'm' | 'c'}[]; z?: number;
};
const Room: React.FC<{f: number; st: RoomState; children?: React.ReactNode}> = ({f, st, children}) => {
	const cAt = {x: 770, y: 600 + Math.sin(f / 16) * 2, s: 2.05};
	const mAt = {x: 270, y: 560 + Math.sin(f / 14 + 1) * 2 + (st.laugh ?? 0) * Math.sin(f * 0.9) * 5, s: 2.15};
	const seekC = Math.sin(f / 3.2);
	const C = reach(CAN, cAt, {...POSES.ayakta, view: -14, lean: st.sip * -3, head: {yaw: (st.cYaw ?? 0), pitch: st.sip * -10}}, {
		r: {p: [mix(660, 728, st.sip), mix(890, 806, st.sip)], z: mix(110, 104, st.sip), hand: 'relaxed', pole: [1, 0.7, -0.3]},
		l: {p: [mix(900, 800 + seekC * 46, st.cSeek), mix(1290, 690 + Math.cos(f / 4) * 26, st.cSeek)], z: mix(90, 60, st.cSeek), hand: st.cSeek > 0.4 ? 'open' : 'relaxed', pole: [1, 0.3, -0.4], dir: st.cSeek > 0.4 ? [-0.5, -0.7, 0.1] : undefined},
	});
	const cp: Pose = {...C.pose, r: {...C.pose.r, prop: 'glass', propTilt: st.sip * 24}};
	const M = reach(MERT, mAt, {...POSES.ayakta, view: 30, lean: 6, head: {yaw: st.mYaw ?? 14, pitch: 2, roll: -4}, shrug: (st.laugh ?? 0) * (3 + Math.sin(f * 0.9) * 3)}, {
		l: {p: [mix(430, 452, st.point), mix(1240, 1000 + Math.sin(f / 9) * 6, st.point)], z: 110, hand: st.point > 0.5 ? 'point' : 'relaxed', pole: [0.6, 1, -0.3], dir: st.point > 0.5 ? [0.25, -0.25, 1] : undefined},
		r: {p: [mix(180, 265 + seekC * 46, st.mSeek), mix(1300, 660 + Math.cos(f / 4) * 26, st.mSeek)], z: mix(80, 60, st.mSeek), hand: st.mSeek > 0.4 ? 'open' : 'relaxed', pole: [1, 0.3, -0.4], dir: st.mSeek > 0.4 ? [-0.5, -0.7, 0.1] : undefined},
	});
	return (
		<AbsoluteFill style={{background: '#caa179'}}>
			<Cam z={st.z ?? 1.01} cx={560} cy={900}>
				<Kitchen />
				<Actor c={CAN} pose={cp} expr={st.cE} wink={st.cWink} blink={st.cBlink} headA={st.cHead} x={cAt.x} y={cAt.y} s={cAt.s} />
				<Actor c={MERT} pose={M.pose} expr={st.mE} wink={st.mWink} blink={st.mBlink} headA={st.mHead} talk={st.mTalk} x={mAt.x} y={mAt.y} s={mAt.s} rim={RIM} />
				<Layer>
					{st.puffs?.map((p, i) => <Puff key={i} f={f} at={p.at} x={p.who === 'c' ? 765 : 290} y={p.who === 'c' ? 705 : 668} />)}
					<rect x={-40} y={1330} width={1160} height={640} fill="#7a4b2c" /><rect x={-40} y={1330} width={1160} height={22} fill="#a86f45" />
					{Array.from({length: 7}, (_, i) => <path key={i} d={`M-40 ${1410 + i * 72} C300 ${1390 + i * 72} 700 ${1440 + i * 72} 1120 ${1408 + i * 72}`} stroke="#5e3820" strokeWidth={4} fill="none" opacity={0.5} />)}
				</Layer>
			</Cam>
			{children}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 1 · kafa
export const KAFA_BACK = 21;
export const KAFA_GONE = 58;
export const Kafa: React.FC<{cover?: boolean}> = ({cover}) => {
	const f = useCurrentFrame();
	resetIds();
	const sip = f < 40 ? easeInOut(range(f, 2, 15)) * (1 - easeInOut(range(f, 24, 36))) : 0;
	const open = range(f, 17, 20) * (1 - range(f, 54, 57));
	const cHead = alpha(f, 0, [KAFA_BACK, 1], [KAFA_GONE, 0]);
	return (
		<Room f={f} st={{
			mHead: 1, cHead, sip, point: 1 - 0.0 * f, mSeek: 0, cSeek: easeInOut(range(f, 64, 76)),
			mWink: {r: 1 - open}, mE: open > 0.5 ? {...EXPRESSIONS[1], eyeOpen: 1.1, look: [1.8, 0], brows: [-4, -4, 1, 0]} : SMIRK,
			cE: f < 34 ? CALM : SUS, cYaw: f < 34 ? 0 : -14 * easeOut(range(f, 34, 42)), cBlink: blinkAt(f, 28, 46), laugh: range(f, 60, 66),
			puffs: [{at: KAFA_BACK, who: 'c'}, {at: KAFA_GONE, who: 'c'}], z: 1.01 + f * 0.0006,
		}}>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(40,18,8,0.85) 0%, rgba(40,18,8,0.45) 22%, rgba(0,0,0,0) 32%)'}} />
			{cover ? null : <Txt top={200} a="KAFASINI" b="YOK ETTİM" size={118} />}
		</Room>
	);
};

// ---------------------------------------------------------------- 2 · kral
const Wig: React.FC<{hair: string; sh: string; long?: boolean}> = ({hair, sh, long}) => {
	const pts: [number, number, number][] = [[-20, -4, 15], [0, -9, 16], [20, -4, 15], [-34, 10, 14], [34, 10, 14], [-41, 30, 13], [41, 30, 13], [-44, 52, 13], [44, 52, 13], [-45, 74, 13], [45, 74, 13]];
	if (long) pts.push([-48, 96, 14], [48, 96, 14], [-50, 118, 14], [50, 118, 14], [-46, 140, 14], [46, 140, 14], [-38, 158, 12], [38, 158, 12]);
	return <g>{pts.map(([x, y, r], i) => <g key={i}><circle cx={x} cy={y} r={r} fill={hair} /><path d={`M${x - r * 0.6} ${y + r * 0.2} A${r * 0.62} ${r * 0.62} 0 1 1 ${x + r * 0.4} ${y + r * 0.45}`} stroke={sh} strokeWidth={2.4} fill="none" strokeLinecap="round" /></g>)}</g>;
};
const Crown: React.FC = () => (
	<g transform="translate(0 -14)">
		<path d="M-34 0 L-42 -40 L-20 -20 L0 -50 L20 -20 L42 -40 L34 0 Z" fill="#f2c14b" stroke="#b9822a" strokeWidth={2.5} strokeLinejoin="round" />
		<rect x={-36} y={-6} width={72} height={13} rx={5} fill="#d99d2e" />{[-22, 0, 22].map((x) => <circle key={x} cx={x} cy={0.5} r={4} fill={x ? '#3f7fc4' : '#c8323c'} />)}
		{[[-42, -40], [0, -50], [42, -40]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={5} fill="#fff0c0" />)}
	</g>
);
const KRAL: CharacterSpec = {...BABA, id: 'kral', skirt: 700, glasses: undefined, glassesLow: undefined, mustache: '#1d1512', stole: '#f4ecdc', inner: '#fbf7ee', colors: {...BABA.colors, hair: '#1d1512', hairSh: '#0d0806', hairHi: '#4a382c', brow: '#1d1512', top: '#9c2231', topSh: '#6d1420', bottom: '#8a1c2a', bottomSh: '#5e111b', legs: '#f3ede0', legsSh: '#c9c0ad', sleeve: '#9c2231', sleeveSh: '#6d1420'}};
const COURT: {c: CharacterSpec; x: number; wig: [string, string]; view: number}[] = [
	{c: {...KEREM, id: 's1', rib: false, sneakers: false, seams: undefined, skirt: 545, inner: '#fff', colors: {...KEREM.colors, top: '#3d6fa8', topSh: '#274d7c', innerSh: '#d9d9d9', bottom: '#3d6fa8', bottomSh: '#274d7c', legs: '#f6f1e6', legsSh: '#cfc7b6', shoe: '#2a201c', shoeSh: '#15100e', sole: '#8a5a3a'}}, x: 520, wig: ['#e9e4da', '#b9b1a2'], view: 20},
	{c: {...ANNE, id: 's2', skirt: 690, colors: {...ANNE.colors, top: '#d27a94', topSh: '#a6546d', bottom: '#e39ab0', bottomSh: '#b96a83'}}, x: 725, wig: ['#f3ede2', '#c3b9a8'], view: -16},
	{c: {...ARDA, id: 's3', hood: false, sneakers: false, seams: undefined, skirt: 530, glasses: undefined, inner: '#fff', colors: {...ARDA.colors, top: '#5f9a6b', topSh: '#3f7049', innerSh: '#d9d9d9', bottom: '#5f9a6b', bottomSh: '#3f7049', legs: '#f6f1e6', legsSh: '#cfc7b6', shoe: '#2a201c', shoeSh: '#15100e', sole: '#8a5a3a'}}, x: 930, wig: ['#d8cbb4', '#a3947a'], view: -26},
];
export const KRAL_GONE = [T.kral + 2.42, T.kral + 2.98, T.kral + 3.5];
export const Kral: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const gone = KRAL_GONE.map((t) => Math.round((t - T.kral) * 30));
	const shut = range(f, 58, 62);
	const lift = easeInOut(range(f, 40, 56));
	const lau = range(f, 104, 110);
	const kAt = {x: 270, y: 880 + lau * Math.sin(f * 0.9) * 6, s: 2.3};
	const tx = f < gone[1] - 6 ? 0 : f < gone[2] - 6 ? 1 : 2;
	const K = reach(KRAL, kAt, {...POSES.ayakta, view: 32, lean: 4, head: {yaw: 12 + tx * 2, pitch: -4, roll: -3}, shrug: lau * 5}, {
		l: {p: [mix(520, 560 + tx * 26, lift), mix(1500, 1230 - tx * 6, lift) + impulse(f, gone[0]) * -14 + impulse(f, gone[1]) * -14 + impulse(f, gone[2]) * -14], z: 110, hand: lift > 0.5 ? 'point' : 'relaxed', pole: [0.6, 1, -0.3], dir: lift > 0.5 ? [0.35, -0.5, 0.8] : undefined},
	});
	return (
		<AbsoluteFill style={{background: '#a9d4ee'}}>
			<Cam z={1.03 + f * 0.0005} cx={620} cy={1000}>
				<Layer blur={5}>
					<rect x={-40} width={1160} height={1000} fill="#a9d4ee" />
					{[[200, 330, 150], [820, 250, 190]].map(([x, y, r]) => <g key={x} fill="#fff" opacity={0.85}><ellipse cx={x + f * 0.2} cy={y} rx={r} ry={r * 0.32} /><ellipse cx={x + 40 + f * 0.2} cy={y - 34} rx={r * 0.5} ry={r * 0.32} /></g>)}
					{/* saray */}
					<rect x={90} y={470} width={900} height={440} fill="#efdcb4" /><rect x={70} y={440} width={940} height={40} fill="#d9bf8d" /><path d="M380 440 L540 330 L700 440 Z" fill="#e6cf9f" />
					{Array.from({length: 9}, (_, i) => <path key={i} d={`M${125 + i * 98} 800 v-190 a28 34 0 0 1 56 0 v190 Z`} fill="#6f8fa8" />)}
					<rect x={-40} y={880} width={1160} height={200} fill="#5c9450" />
					{Array.from({length: 8}, (_, i) => <path key={i} d={`M${20 + i * 150} 960 l46 -190 l46 190 Z`} fill="#3f7540" />)}
				</Layer>
				<Layer><rect x={-40} y={1010} width={1160} height={960} fill="#e2cda2" /><path d="M-40 1010 H1120 V1034 H-40 Z" fill="#c9b07e" /></Layer>
				{COURT.map((o, i) => {
					const g = Math.sin(f / 7 + i * 2);
					const at = {x: o.x, y: 760 + Math.sin(f / 13 + i) * 3, s: 1.3};
					const pose = reach(o.c, at, {...POSES.ayakta, view: o.view, head: {yaw: g * 7, pitch: g * 4, roll: g * 3}}, i === 1
						? {r: {p: [at.x - 66, 1000 + g * 14], z: 80, hand: 'open', pole: [1, 0.5, -0.3]}}
						: {l: {p: [at.x + (i ? 40 : 92), 1040 + g * 18], z: 90, hand: 'open', pole: [1, 0.5, -0.3]}}).pose;
					return <Actor key={i} c={o.c} pose={pose} expr={EXPRESSIONS[1]} blink={blinkAt(f, 20 + i * 13, 70 + i * 9)} talk={f < gone[i] && i !== 2 ? Math.max(0, Math.sin(f / 2.3 + i * 2)) * 0.5 : 0} headA={alpha(f, 1, [gone[i], 0])} headFront={<Wig hair={o.wig[0]} sh={o.wig[1]} />} x={at.x} y={at.y} s={at.s} />;
				})}
				<Layer>{gone.map((g, i) => <Puff key={i} f={f} at={g} x={COURT[i].x} y={815} s={0.85} />)}</Layer>
				<Actor c={KRAL} pose={K.pose} expr={shut > 0.5 ? {...SMIRK, look: [1.8, -0.6]} : {...EXPRESSIONS[1], look: [1.8, -0.4]}} wink={{r: shut}} blink={blinkAt(f, 24)} headBack={<path d="M-46 10 Q-70 90 -58 168 Q0 190 58 168 Q70 90 46 10 Z" fill="#0f0907" />} headFront={<><Wig hair="#241914" sh="#5a4436" long /><Crown /></>} x={kAt.x} y={kAt.y} s={kAt.s} rim="rgba(255,245,215,0.7)" />
			</Cam>
			<Pill y={214} t="ANLATILAN BİR SARAY HİKÂYESİ" bg="#fff3d2" ink="#5a2a1a" size={44} a={pop(f, 5)} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 3 · deneme
const Y = 560;
export const Dene: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const cover = easeInOut(range(f, 26, 42));
	const look = range(f, 78, 88);
	const near0 = Math.round((T.yaklas - T.dene) * 30);
	const turn = easeInOut(range(f, near0 - 2, near0 + 18));
	const near = easeInOut(range(f, near0 + 24, near0 + 150));
	const cue = f >= 79 && f < near0 ? 1 + Math.sin(((f - 79) / 14) * Math.PI) * 0.1 : 1;
	const at = {x: mix(540, 400, turn), y: 950, s: 2.0};
	const base: Pose = {...POSES.ayakta, view: mix(0, 58, turn), head: {yaw: mix(look * -12, 14, turn), pitch: mix(look * -5, 0, turn)}};
	const P = reach(MERT, at, base, {
		l: {p: [mix(mix(690, 578, cover), 482, turn), mix(mix(1440, 1050, cover), 1046, turn)], z: mix(80, 74, cover), hand: 'open', pole: [1, 0.6, -0.3], dir: cover > 0.4 ? [-0.35, -0.9, 0.1] : undefined, palm: [0, 0, -1]},
		r: {p: [mix(400, mix(860, 700, near), turn), mix(1440, 1096, turn)], z: mix(70, 60, turn), hand: 'fist', pole: [0.6, 1, -0.3]},
	});
	const ar = f > near0 + 24;
	return (
		<AbsoluteFill style={{background: '#efe3cf'}}>
			<Actor c={MERT} pose={P.pose} expr={{...CALM, eyeOpen: 1, look: turn > 0.5 ? [1.6, 0] : [-2.4 * look, -1.8 * look]}} wink={{l: range(f, 30, 36)}} blink={blinkAt(f, 14)} x={at.x} y={at.y} s={at.s} />
			<Layer>
				<rect y={1330} width={1080} height={600} fill="#4d6f6b" /><rect y={1330} width={1080} height={18} fill="#6f948f" />
				{turn > 0.05 ? <g opacity={range(turn, 0.4, 1)}>
					<g transform={`translate(${P.r[0] + 6} ${P.r[1] - 62}) rotate(4)`}><rect x={-13} y={-118} width={26} height={218} rx={10} fill="#20242c" /><rect x={-16} y={-108} width={6} height={198} rx={3} fill="#9fd4ff" /></g>
					{ar ? <g opacity={range(f, near0 + 130, near0 + 150)}>
						<path d={`M480 906 H${P.r[0] - 12} M480 886 v40 M${P.r[0] - 12} 886 v40`} stroke="#c23a2c" strokeWidth={8} strokeLinecap="round" />
						<text x={(480 + P.r[0]) / 2} y={870} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={46} fill="#c23a2c">~1 karış</text>
					</g> : null}
				</g> : null}
				<g transform={`translate(130 ${Y}) scale(${pop(f, 1) * cue})`}><path d="M-60 0 H60 M0 -60 V60" stroke="#c23a2c" strokeWidth={30} strokeLinecap="round" /></g>
				<text x={52} y={Y + 136} textAnchor="start" fontFamily={SANS} fontWeight={800} fontSize={38} fill="#8a3a2e" opacity={range(f, 80, 88)}>hep buraya bak</text>
				<circle cx={900} cy={Y} r={112 * Math.min(1.1, pop(f, 8))} fill="#8fb7a8" />
			</Layer>
			<AbsoluteFill style={{clipPath: `circle(${112 * clamp01(pop(f, 8))}px at 900px ${Y}px)`}}><Actor c={CAN} pose={{...POSES.ayakta, view: -8}} expr={CALM} blink={blinkAt(f, 50, 120)} x={900} y={Y - 88} s={1.5} /></AbsoluteFill>
			<AbsoluteFill style={{top: 226, height: 'auto', alignItems: 'center'}}><div style={{fontFamily: SANS, fontWeight: 900, fontSize: 84, color: '#2a211c', letterSpacing: '-0.02em'}}>KENDİN DENE</div></AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 4 · nasıl yani: gözbebeğine dalış
export const NASIL_AT = 21.16;
export const Nasil: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const z = 1 + easeIn(range(f, 10, 38)) * 44;
	// Mert'in sağ gözü: baş yerel (-17, 50)
	return (
		<AbsoluteFill style={{background: '#caa179'}}>
			<Cam z={z} cx={540 - 17.2 * 5} cy={620 + 51 * 5 + 3}>
				<Kitchen />
				<Actor c={MERT} pose={{...POSES.ayakta, head: {roll: 0}, view: 0}} expr={SURPRISE} x={540} y={620} s={5} />
			</Cam>
			<AbsoluteFill style={{background: '#120c0a', opacity: range(f, 31, 37)}} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 5 · gözün arkası
const HX = 560;
const HY = 880;
const SPOTS = Array.from({length: 104}, (_, i) => ({x: 10 + (i % 8) * 152 + (Math.floor(i / 8) % 2) * 76 + (rnd(i, 3) - 0.5) * 34, y: 40 + Math.floor(i / 8) * 150 + (rnd(i, 4) - 0.5) * 34, i})).filter((p) => ((p.x - HX) / 330) ** 2 + ((p.y - HY) / 350) ** 2 > 1 && p.y < 1960);
/** Alıcı: tek gözlü küçük hücre */
const Cell: React.FC<{x: number; y: number; lit: number; lx: number; ly: number; f: number; k: number}> = ({x, y, lit, lx, ly, f, k}) => {
	const blink = (f + k * 17) % 74 < 4 ? 0.12 : 1;
	return (
		<g transform={`translate(${x} ${y + Math.sin(f / 9 + k) * 4}) scale(${1 + lit * 0.14})`}>
			<path d="M-34 48 Q-44 -46 0 -52 Q44 -46 34 48 Q0 62 -34 48 Z" fill={lit > 0.5 ? '#ffe28a' : '#f0a873'} stroke={lit > 0.5 ? '#e0a53a' : '#b9623c'} strokeWidth={5} />
			<g transform={`translate(0 -10) scale(1 ${blink})`}><circle r={24} fill="#fff" /><circle cx={lx * 9} cy={ly * 9} r={11} fill="#2a1512" /></g>
			<path d={lit > 0.5 ? 'M-13 26 Q0 40 13 26' : 'M-9 30 H9'} stroke="#7a3522" strokeWidth={5} fill="none" strokeLinecap="round" />
		</g>
	);
};
export const Delik: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const t = (s: number) => Math.round((s - T.delik) * 30);
	const go = easeInOut(range(f, 34, t(25.0)));
	const sx = mix(170, HX, go) + Math.sin(f / 11) * 10;
	const sy = mix(420, HY, go) + Math.cos(f / 13) * 10;
	const sr = 215;
	const show = easeOut(range(f, 0, 9));
	const inHole = range(go, 0.86, 1);
	return (
		<AbsoluteFill style={{background: '#120c0a'}}>
			<AbsoluteFill style={{clipPath: `circle(${show * 1250}px at 540px 960px)`}}>
				<Cam z={1.16 - 0.12 * easeOut(range(f, 0, 24)) + 0.2 * easeInOut(range(f, 50, 170))} cx={HX} cy={HY}>
					<Layer>
						<defs><radialGradient id="rt2" cx="0.52" cy="0.46" r="0.62"><stop offset="0" stopColor="#ff9c5e" /><stop offset="0.55" stopColor="#d8512c" /><stop offset="1" stopColor="#5a160e" /></radialGradient><radialGradient id="spot"><stop offset="0" stopColor="#fff6c8" stopOpacity="0.85" /><stop offset="0.75" stopColor="#ffe99a" stopOpacity="0.5" /><stop offset="1" stopColor="#ffe99a" stopOpacity="0" /></radialGradient></defs>
						<rect x={-100} y={-100} width={1280} height={2120} fill="url(#rt2)" />
						{Array.from({length: 14}, (_, i) => {
							const b = (i / 14) * Math.PI * 2 + rnd(i + 1) * 0.25;
							const k = (rnd(i + 2, 2) - 0.5) * 0.5;
							const at = (r: number, q: number) => [HX + Math.cos(b + q) * r, HY + Math.sin(b + q) * r * 1.1];
							const s = (r: number, q: number) => at(r, q).map((v) => v.toFixed(1)).join(' ');
							const u = ((f * 1.5 + i * 37) % 100) / 100; // sinyal: deliğe doğru akar
							const d = at(mix(980, 230, u), k * u * (1 - u) * 1.2);
							return <g key={i}><path d={`M${s(200, 0)} C${s(400, k)} ${s(650, -k)} ${s(1100, k)}`} stroke={i % 2 ? '#8e1d16' : '#b5281d'} strokeWidth={i % 2 ? 20 : 13} fill="none" strokeLinecap="round" />{f > 28 ? <circle cx={d[0]} cy={d[1]} r={11} fill="#ffe9a8" opacity={0.9 * Math.min(1, u * 5)} /> : null}</g>;
						})}
						{SPOTS.map((p) => {
							const dx = sx - p.x; const dy = sy - p.y; const d = Math.hypot(dx, dy);
							return <Cell key={p.i} x={p.x} y={p.y} k={p.i} f={f} lit={1 - range(d, sr * 0.75, sr * 1.05)} lx={dx / Math.max(60, d)} ly={dy / Math.max(60, d)} />;
						})}
						<ellipse cx={HX} cy={HY} rx={262} ry={286} fill="#ffd7a0" /><ellipse cx={HX} cy={HY} rx={222} ry={244} fill="#170806" />
						{/* sinir demeti: kuyunun içine inen lifler */}
						{Array.from({length: 26}, (_, i) => { const a = (i / 26) * Math.PI * 2; return <path key={i} d={`M${HX + Math.cos(a) * 220} ${HY + Math.sin(a) * 242} Q${HX + Math.cos(a + 0.25) * 130} ${HY + Math.sin(a + 0.25) * 146} ${HX + Math.cos(a + 0.6) * 66} ${HY + 20 + Math.sin(a + 0.6) * 70}`} stroke="#c98a5a" strokeWidth={8} fill="none" opacity={0.55} />; })}
						<ellipse cx={HX} cy={HY + 20} rx={92} ry={98} fill="#0a0302" />
						<circle cx={sx} cy={sy} r={sr} fill="url(#spot)" opacity={(1 - inHole * 0.92) * range(f, 14, 24)} />
						{inHole > 0.9 ? [0, 1, 2].map((i) => { const a = pop(f, t(25.1) + i * 6); return <text key={i} x={HX - 90 + i * 90} y={HY + 40 + (i % 2) * -30} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={110 * a} fill="#fff" opacity={clamp01(a) * (1 - range(f, t(26.7), t(26.9)))}>?</text>; }) : null}
					</Layer>
				</Cam>
				<Pill y={HY - 62} x={HX} t="KÖR NOKTA" bg="#ffd23f" size={84} a={pop(f, t(27.08))} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 6 · hiç fark etmedin: saklanan delik
const TuhafAt = 28.28;
export const TUHAF_AT = TuhafAt;
export const Tuhaf: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	// bakış: sol → sağ → kamera
	const g = -easeInOut(range(f, 4, 14)) + 2 * easeInOut(range(f, 34, 44)) - 1 * easeInOut(range(f, 66, 76));
	const hop = easeInOut(range(f, 36, 48));
	const hide = easeInOut(range(f, 68, 80));
	const hx = mix(mix(850, 230, hop), 540, hide);
	const hy = mix(700 - Math.sin(hop * Math.PI) * 190, 560, hide) + Math.sin(f / 6) * 8;
	const shy = range(f, 28, 34) * (1 - range(f, 48, 54));
	const sh = easeOut(range(f, 78, 88));
	const at = {x: 540, y: 620, s: 2.5};
	const P = reach(MERT, at, {...POSES.ayakta, view: g * 16, head: {yaw: g * 26, roll: sh * 5}, shrug: sh * 12}, {
		r: {p: [mix(330, 230, sh), mix(1500, 1180, sh)], z: 80, hand: 'open', pole: [1, 0.6, -0.3], dir: sh > 0.3 ? [0.8, -0.5, 0.4] : undefined},
		l: {p: [mix(750, 850, sh), mix(1500, 1180, sh)], z: 80, hand: 'open', pole: [1, 0.6, -0.3], dir: sh > 0.3 ? [0.8, -0.5, 0.4] : undefined},
	});
	const Blob = (
		<Layer>
			<g transform={`translate(${hx} ${hy}) scale(${pop(f, 1) * (1 - 0.1 * shy)})`}>
				<path d={'M' + Array.from({length: 24}, (_, i) => { const a = (i / 24) * Math.PI * 2; const r = 150 + Math.sin(i * 2.4 + f / 5) * 9; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join(' L') + ' Z'} fill="#140d12" stroke="#4a3340" strokeWidth={10} strokeLinejoin="round" />
				{[-44, 44].map((x) => <g key={x} transform={`translate(${x} -14)`}><ellipse rx={27} ry={mix(30, 40, shy) * ((f + 20) % 44 < 3 ? 0.15 : 1)} fill="#fff" /><circle cx={(540 - hx) / 40} cy={2} r={12} fill="#140d12" /></g>)}
				<path d="M-22 52 Q0 66 22 52" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
			</g>
		</Layer>
	);
	return (
		<AbsoluteFill style={{background: '#caa179'}}>
			<Cam z={1.02 + f * 0.0006}>
				<Kitchen />
				{Blob}
				<Actor c={MERT} pose={P.pose} expr={f > 66 ? {name: 'Omuz', eyeOpen: 1.05, look: [0, 0], brows: [-5, -5, 2, -1], mouth: 'side'} : {name: 'Aranan', eyeOpen: 1.1, look: [g * 2.4, 0], brows: [-3, 1, 1, 0], mouth: 'neutral'}} blink={blinkAt(f, 26, 58, 94)} x={at.x} y={at.y} s={at.s} rim={RIM} />
			</Cam>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 7 · beyin boyuyor
export const Brain: React.FC<{x: number; y: number; look: [number, number]; brush: [number, number]; col: string; f: number; happy?: boolean}> = ({x, y, look, brush, col, f, happy}) => {
	const bx = brush[0] - x;
	const by = brush[1] - y;
	const hx = bx + 92;
	const hy = by - 64;
	const b = (f + 11) % 66 < 4 ? 0.12 : 1;
	return (
		<g transform={`translate(${x} ${y})`}>
			<g stroke="#d9748a" strokeWidth={20} strokeLinecap="round" fill="none">
				<path d={`M-44 96 q-6 34 ${-14 + Math.sin(f / 5) * 6} 62`} /><path d={`M44 96 q6 34 ${14 - Math.sin(f / 5) * 6} 62`} />
				<path d={!col ? `M-122 34 Q-172 ${happy ? -10 : 80} -150 ${happy ? -64 : 112}` : `M118 34 Q168 ${happy ? 0 : 70} ${happy ? 150 : 128} ${happy ? -48 : 104}`} />
			</g>
			<path d="M-140 26 C-158 -46 -106 -112 -44 -108 C-14 -138 52 -136 78 -100 C136 -96 160 -34 140 22 C146 78 92 114 44 100 C10 124 -44 120 -66 98 C-112 104 -146 72 -140 26 Z" fill="#f2a0b0" stroke="#c9647c" strokeWidth={8} />
			<path d="M0 -118 Q-14 -84 2 -58 M-98 -72 Q-62 -86 -48 -54 Q-70 -34 -96 -40 M96 -70 Q60 -84 50 -52 Q72 -34 100 -42 M-124 42 Q-98 32 -92 58 M122 42 Q98 34 92 58" stroke="#c9647c" strokeWidth={9} fill="none" strokeLinecap="round" />
			{[-40, 40].map((e) => <g key={e} transform={`translate(${e} 8) scale(1 ${b})`}><ellipse rx={29} ry={34} fill="#fff" /><circle cx={look[0] * 13} cy={look[1] * 13} r={14} fill="#2a1420" /></g>)}
			<path d={happy ? 'M-24 58 Q0 84 24 58 Z' : 'M-15 62 Q0 72 15 62'} stroke="#7a2d42" strokeWidth={7} fill={happy ? '#7a2d42' : 'none'} strokeLinecap="round" strokeLinejoin="round" />
			{col ? <>
			<g transform="translate(-30 -112) rotate(-12)"><path d="M-92 6 C-96 -52 86 -62 98 -4 C70 24 -60 28 -92 6 Z" fill="#33528a" /><path d="M4 -42 l5 -20" stroke="#33528a" strokeWidth={11} strokeLinecap="round" /></g>
			{/* fırça: ucu (bx, by) */}
			<path d={`M${bx + 34} ${by - 24} L${hx + 70} ${hy - 48}`} stroke="#b27a3f" strokeWidth={17} strokeLinecap="round" />
			<g transform={`translate(${bx} ${by}) rotate(-35)`}><rect x={18} y={-24} width={34} height={48} rx={5} fill="#cfd3d8" /><path d="M20 -26 Q-34 -22 -36 0 Q-34 22 20 26 Z" fill={col} /></g>
			</> : null}
			<path d={col ? `M-116 34 Q${mix(-116, hx, 0.5) - 20} ${Math.max(60, hy + 60)} ${hx} ${hy}` : `M118 34 Q${mix(118, hx, 0.5) + 50} 30 ${hx} ${hy}`} stroke="#d9748a" strokeWidth={20} strokeLinecap="round" fill="none" /><circle cx={hx} cy={hy} r={19} fill="#f2a0b0" stroke="#c9647c" strokeWidth={5} />
		</g>
	);
};
const Sky: React.FC<{f: number}> = ({f}) => (
	<Layer>
		<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4fa9e6" /><stop offset="1" stopColor="#c6e9fb" /></linearGradient></defs>
		<rect x={-40} y={-40} width={1160} height={1500} fill="url(#sk)" />
		{[[180, 420, 130], [860, 330, 150], [520, 830, 170], [960, 860, 120]].map(([x, y, r], i) => <g key={i} fill="#fff" opacity={0.92} transform={`translate(${f * 0.3} 0)`}><ellipse cx={x} cy={y} rx={r} ry={r * 0.34} /><circle cx={x - r * 0.3} cy={y - r * 0.24} r={r * 0.36} /><circle cx={x + r * 0.2} cy={y - r * 0.34} r={r * 0.44} /></g>)}
		<path d="M-40 1330 Q300 1230 620 1310 T1120 1270 V1960 H-40 Z" fill="#7bb661" /><path d="M-40 1460 Q400 1380 1120 1450 V1960 H-40 Z" fill="#5f9a4b" />
	</Layer>
);
const CX = 470;
const CY = 850;
const R = 196;
const ZIG: [number, number][] = Array.from({length: 9}, (_, i) => [CX + (i % 2 ? 1 : -1) * (i === 0 || i === 8 ? 90 : 190), CY - 180 + i * 45]);
const along = (t: number): [number, number] => { const u = clamp01(t) * 8; const i = Math.min(7, Math.floor(u)); return [mix(ZIG[i][0], ZIG[i + 1][0], u - i), mix(ZIG[i][1], ZIG[i + 1][1], u - i)]; };
export const BOYA1 = [33.95, 35.25];
export const SKY_AT = 36.62;
export const BOYA2 = [37.0, 38.0];
export const Beyin: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const t = (s: number) => (s - T.beyin) * 30;
	const sky = f >= Math.round(t(SKY_AT));
	const swipe = range(f, t(SKY_AT) - 4, t(SKY_AT) + 5);
	const p = sky ? range(f, t(BOYA2[0]), t(BOYA2[1])) : range(f, t(BOYA1[0]), t(BOYA1[1]));
	const painting = p > 0 && p < 1;
	const arrive = easeOut(range(f, 0, 14));
	const pt = along(p);
	const w = Math.round(t(33.56));
	const lookA: [number, number] = p >= 1 ? [0, 0.2] : painting ? [-0.9, 0.5] : f > w - 26 && !sky ? [Math.sin((f - w) / 4.5), -0.3] : [-0.9, 0.3];
	const brush: [number, number] = p <= 0 ? [mix(pt[0] + 150, pt[0], range(f, sky ? t(BOYA2[0]) - 7 : t(BOYA1[0]) - 7, sky ? t(BOYA2[0]) : t(BOYA1[0]))), pt[1] - 20 * (p <= 0 ? 1 : 0)] : p >= 1 ? [mix(pt[0], 640, easeOut(range(f, t((sky ? BOYA2 : BOYA1)[1]), t((sky ? BOYA2 : BOYA1)[1]) + 10))), pt[1]] : pt;
	const bx = mix(1300, 815, arrive);
	const by = 560 + Math.sin(f / 8) * 9 + (painting ? (pt[1] - CY) * 0.16 : 0);
	const at = {x: CX, y: 745, s: 2.1};
	const wave = Math.sin(f / 6);
	const C = reach(CAN, at, {...POSES.ayakta, view: 6}, {r: {p: [at.x - 150, 1210 + wave * 10], z: 110, hand: 'relaxed', pole: [1, 0.7, -0.3]}, l: {p: [at.x + 190, 1290 - wave * 14], z: 90, hand: 'open', pole: [1, 0.5, -0.4], dir: [0.5, 0.2, 0.8]}}).pose;
	const holeIn = sky ? 1 : easeOut(range(f, 0, 8));
	const len = ZIG.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - ZIG[i][0], q[1] - ZIG[i][1]), 0);
	return (
		<AbsoluteFill style={{background: '#caa179'}}>
			<Cam z={1.02 + f * 0.0003} cx={540} cy={900}>
				{sky ? <Sky f={f} /> : <Kitchen blur={3} />}
				<Actor c={CAN} pose={{...C, r: {...C.r, prop: 'glass'}}} expr={CALM} headA={0} x={at.x} y={at.y} s={at.s} rim={sky ? 'rgba(255,255,255,0.5)' : RIM} />
				<Layer>
					<mask id="boya"><rect width={1080} height={1920} fill="#fff" />{p > 0 ? <path d={'M' + ZIG.map((q) => q.join(' ')).join(' L')} stroke="#000" strokeWidth={112} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={`${len * p} ${len * 2}`} /> : null}{p >= 1 ? <rect width={1080} height={1920} /> : null}</mask>
					<g mask="url(#boya)"><circle cx={CX} cy={CY} r={R * holeIn} fill="#120b10" /><circle cx={CX} cy={CY} r={(R - 5) * holeIn} fill="none" stroke="#4a3340" strokeWidth={9} strokeDasharray="26 16" strokeDashoffset={f * 1.5} /></g>
					{p >= 1 ? Array.from({length: 7}, (_, i) => { const q = range(f, t((sky ? BOYA2 : BOYA1)[1]), t((sky ? BOYA2 : BOYA1)[1]) + 16); const a = (i / 7) * Math.PI * 2 - 0.4; const r = 150 + q * 90; return q < 1 ? <path key={i} transform={`translate(${CX + Math.cos(a) * r} ${CY + Math.sin(a) * r}) scale(${Math.sin(q * Math.PI) * 1.5})`} d="M0 -20 L5 -5 L20 0 L5 5 L0 20 L-5 5 L-20 0 L-5 -5 Z" fill="#fff6c8" /> : null; }) : null}
					<Brain x={bx} y={by} f={f} look={lookA} brush={[brush[0] + (1 - arrive) * 400, brush[1]]} col={sky ? '#7cc4f0' : '#f2dcbc'} happy={p >= 1} />
				</Layer>
			</Cam>
			{swipe > 0 && swipe < 1 ? <AbsoluteFill style={{background: '#8fd0f5', clipPath: `polygon(${mix(-30, 100, easeInOut(range(swipe, 0.35, 1)))}% 0, ${mix(0, 130, easeInOut(range(swipe, 0, 0.5)))}% 0, ${mix(-20, 110, easeInOut(range(swipe, 0, 0.5)))}% 100%, ${mix(-50, 80, easeInOut(range(swipe, 0.35, 1)))}% 100%)`}} /> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 8 · son: sıra Can'da, sonra başa dönüş
export const SON_GONE = Math.round((39.62 - T.yorum) * 30);
export const SON_BACK = Math.round((43.32 - T.yorum) * 30);
export const SON_LAST = SON_BACK + 34;
export const Son: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const cw = range(f, SON_GONE - 6, SON_GONE - 3) * (1 - range(f, SON_BACK - 5, SON_BACK - 2));
	const mw = range(f, SON_LAST - 5, SON_LAST - 2);
	const seek = easeInOut(range(f, SON_GONE + 10, SON_GONE + 22)) * (1 - easeInOut(range(f, SON_BACK - 4, SON_BACK + 8)));
	const cHead = alpha(f, 1, [SON_LAST, 0]);
	return (
		<Room f={f} st={{
			mHead: alpha(f, 1, [SON_GONE, 0], [SON_BACK, 1]), cHead,
			cWink: {r: cw}, mWink: {r: mw},
			cE: f < SON_BACK ? {...SMIRK, look: [-1.8, 0]} : SUS, mE: mw > 0.5 ? SMIRK : f > SON_BACK && f < SON_BACK + 18 ? {...SURPRISE, look: [1.6, 0]} : {...EXPRESSIONS[1], look: [1.8, 0]},
			cYaw: -12 * (1 - range(f, SON_LAST + 4, SON_LAST + 10)), cBlink: blinkAt(f, 70, 128), mBlink: blinkAt(f, 10, SON_BACK + 14),
			sip: 0.75 * easeInOut(range(f, 60, 76)) * (1 - easeInOut(range(f, 96, 112))), point: 1 - easeInOut(range(f, SON_GONE, SON_GONE + 10)) * (1 - easeInOut(range(f, SON_LAST - 18, SON_LAST - 6))),
			mSeek: seek, cSeek: 0, puffs: [{at: SON_GONE, who: 'm'}, {at: SON_BACK, who: 'm'}, {at: SON_LAST, who: 'c'}],
		}}>
			<div style={{position: 'absolute', left: 250, top: 1140, width: 580, height: 156, borderRadius: 40, background: 'rgba(28,16,10,0.66)', opacity: range(f, 44, 54) * (1 - range(f, 190, 200))}} />
		</Room>
	);
};
