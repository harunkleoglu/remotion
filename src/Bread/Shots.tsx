// Ekmek videosu · sahneler. Kareler sahne içi yereldir; dışarıdan gelen anlar timing.ts'ten hesaplanır.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {BABA} from '../Cast/evgenci';
import {CAN, MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {Pose, POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, clamp01, Confetti, easeIn, easeInOut, easeOut, Layer, range, Steam} from '../EvGenci/props';
import {SANS} from '../Kit/Look';
import {impulse} from '../Kit/Scenes';
import {ARMS, FLAT, FOCUS, HAMMER, HOLD, Kitchen, PLEASED, Txt} from './Hooks';
import {HalfLoaf, Loaf, rnd, Slice, SlicedLoaf, Starch} from './parts';
import {T} from './timing';

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Göz kırpma: `at` karelerinde */
const blinkAt = (f: number, ...at: number[]) => Math.max(0, ...at.map((a) => 1 - Math.abs(f - a - 2) / 2.5));
/** Kamera: (cx, cy) noktasına yaklaşır */
const Cam: React.FC<{z?: number; cx?: number; cy?: number; dx?: number; dy?: number; rot?: number; children: React.ReactNode}> = ({z = 1, cx = 540, cy = 960, dx = 0, dy = 0, rot = 0, children}) => (
	<AbsoluteFill style={{transformOrigin: `${cx}px ${cy}px`, transform: `translate(${dx}px, ${dy}px) scale(${z}) rotate(${rot}deg)`}}>{children}</AbsoluteFill>
);
const Pill: React.FC<{y: number; t: string; bg: string; ink?: string; a?: number; size?: number; x?: number}> = ({y, t, bg, ink = '#14202c', a = 1, size = 54, x = 540}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${a}) rotate(-1.5deg)`, opacity: a > 0 ? 1 : 0, whiteSpace: 'nowrap', fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: '0.02em', color: ink, background: bg, padding: '10px 30px', borderRadius: 16, boxShadow: '0 10px 34px rgba(0,0,0,0.4)'}}>{t}</div>
);
/** Yaylı belirme */
const pop = (f: number, at: number) => (f < at ? 0 : 1 + impulse(f, at) * 0.22 - (f < at + 1 ? 0.3 : 0));

const SURPRISE = EXPRESSIONS[2];
const SMILE = EXPRESSIONS[1];

// ---------------------------------------------------------------- 1 · çivi
export const CIVI_HITS = [6, 22, 38, 54];
export const Civi: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	// salınım: 1 = kalkık, 0 = çivide
	const swing = CIVI_HITS.reduce((v, h, i) => {
		const prev = i ? CIVI_HITS[i - 1] : -99;
		if (f <= prev || f > h) return v;
		return i === 0 ? 1 - easeIn(range(f, 0, h)) : f < h - 5 ? easeOut(range(f, prev + 1, h - 6)) : 1 - easeIn(range(f, h - 5, h));
	}, f > CIVI_HITS[3] ? 0.45 * easeOut(range(f, CIVI_HITS[3] + 2, 68)) : 1);
	const hits = CIVI_HITS.filter((h) => f >= h).length;
	const jolt = CIVI_HITS.reduce((v, h) => v + impulse(f, h), 0);
	const last = CIVI_HITS.filter((h) => f >= h).pop() ?? -99;
	const spark = f === 0 ? 0.6 : 1 - range(f, last, last + 7);
	const nail = 1225 + hits * 19;
	const at = {x: 430, y: 600 + (1 - swing) * 14, s: 2.2};
	const hx = mix(300, 152, swing) - Math.sin(swing * Math.PI) * 40;
	const hy = mix(1104 + hits * 17, 712, swing);
	const base: Pose = {...HAMMER, lean: 6 + (1 - swing) * 7, twist: (1 - swing) * -8, head: {pitch: 12 + (1 - swing) * 6, yaw: 14}};
	const P = reach(MERT, at, base, {r: {p: [hx, hy], z: 110, hand: 'fist', pole: [0.8, 0.3, -0.6]}, l: {p: [505, 1340 + jolt * -8], z: 90, hand: 'fist', pole: [0.8, 0.4, -0.6]}});
	const rot = mix(12, -58, swing);
	const a = (rot * Math.PI) / 180;
	const brow = easeOut(range(f, 40, 48));
	const can: Expression = {...FLAT, brows: [-3 - 6 * brow, 0, 2 * brow, 0], look: [-1.4, mix(0.4, 0.9, brow)]};
	return (
		<AbsoluteFill style={{background: '#caa179'}}>
			<Cam z={1.02 + f * 0.0011 + Math.abs(jolt) * 0.012} cx={480} cy={1150} dy={jolt * 12} dx={jolt * -5}>
				<Kitchen />
				<Actor c={CAN} pose={{...ARMS, head: {pitch: 4 + jolt * 3, yaw: -10, roll: 5 * brow}}} expr={can} blink={blinkAt(f, 7, 23, 39)} x={830} y={640 + jolt * -5} s={1.9} rim="rgba(255,225,180,0.6)" />
				<Actor c={MERT} pose={P.pose} expr={FOCUS} blink={blinkAt(f, 5, 53)} x={at.x} y={at.y} s={at.s} rim="rgba(255,225,180,0.6)" />
				<Layer>
					<path d="M-60 1400 L1140 1400 L1140 1960 L-60 1960 Z" fill="#7a4b2c" /><rect x={-60} y={1400} width={1200} height={22} fill="#a86f45" />
					{Array.from({length: 7}, (_, i) => <path key={i} d={`M-60 ${1470 + i * 66} C300 ${1450 + i * 66} 700 ${1500 + i * 66} 1140 ${1468 + i * 66}`} stroke="#5e3820" strokeWidth={4} fill="none" opacity={0.5} />)}
					<rect x={553} y={nail + 10} width={14} height={Math.max(0, 1334 - nail)} fill="#c4ccd2" /><rect x={535} y={nail} width={50} height={16} rx={5} fill="#e6edf1" />
					<g transform={`translate(0 ${-Math.abs(jolt) * 8})`}><rect x={330} y={1330} width={430} height={76} rx={6} fill="#d8a76c" /><rect x={330} y={1384} width={430} height={22} fill="#b07f49" /></g>
					<Loaf x={P.r[0] + Math.cos(a) * 145} y={P.r[1] + Math.sin(a) * 145} s={0.95} rot={rot} />
					{spark > 0 ? Array.from({length: 9}, (_, i) => { const b = -Math.PI * (0.02 + i * 0.12); const r0 = 60 + (1 - spark) * 70; return <path key={i} d={`M${560 + Math.cos(b) * r0} ${nail + Math.sin(b) * r0} L${560 + Math.cos(b) * (r0 + 60 * spark)} ${nail + Math.sin(b) * (r0 + 60 * spark)}`} stroke="#fff3c4" strokeWidth={9} strokeLinecap="round" opacity={spark} />; }) : null}
				</Layer>
			</Cam>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(40,18,8,0.8) 0%, rgba(40,18,8,0.4) 22%, rgba(0,0,0,0) 34%)'}} />
			<Txt top={210} a="DÜN YUMUŞACIK" b="EKMEKTİ" size={100} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- dolap içi
const SHELF = 1190;
/** Dolabın içinden bakış. outside: kapı açıkken görünen mutfak. door 0 kapalı, 1 açık */
const FridgeIn: React.FC<{door: number; outside?: React.ReactNode; ice?: boolean; back?: React.ReactNode; children?: React.ReactNode; f: number}> = ({door, outside, ice, children, back, f}) => (
	<AbsoluteFill style={{background: '#0c1420', overflow: 'hidden'}}>
		{door > 0.01 ? outside : null}
		{door < 0.99 ? (
			<AbsoluteFill style={{perspective: 1500, perspectiveOrigin: '50% 45%'}}>
				<div style={{position: 'absolute', left: 90, top: 100, width: 900, height: 1740, transformOrigin: '100% 50%', transform: `rotateY(${door * 104}deg)`, background: 'linear-gradient(90deg,#b7cddd,#dcebf5)', borderRadius: 20, backfaceVisibility: 'visible'}}>
					{[330, 760, 1190].map((y) => <div key={y} style={{position: 'absolute', left: 60, right: 60, top: y, height: 130, borderRadius: 16, background: '#9fbbce', borderTop: '10px solid #eef7fd'}} />)}
				</div>
			</AbsoluteFill>
		) : null}
		<AbsoluteFill style={{background: 'radial-gradient(60% 45% at 50% 45%, rgba(170,215,255,0.26), rgba(20,50,90,0.2) 100%)', mixBlendMode: 'screen'}} />
		{back}
		<Layer>
			<defs>
				<linearGradient id="fi-l" x1="0" x2="1"><stop offset="0" stopColor="#8fb0c9" /><stop offset="1" stopColor="#e9f5fd" /></linearGradient>
				<linearGradient id="fi-r" x1="1" x2="0"><stop offset="0" stopColor="#8fb0c9" /><stop offset="1" stopColor="#e9f5fd" /></linearGradient>
			</defs>
			<path d="M-40 -40 L130 150 L130 1720 L-40 1960 Z" fill="url(#fi-l)" />
			<path d="M1120 -40 L950 150 L950 1720 L1120 1960 Z" fill="url(#fi-r)" />
			<path d="M-40 -40 L1120 -40 L950 150 L130 150 Z" fill="#cfe4f2" />
			<rect x={390} y={40} width={300} height={56} rx={28} fill={door > 0.1 ? '#fff' : '#9db4c4'} />
			<path d="M130 1190 L950 1190 L1100 1370 L-20 1370 Z" fill="#cfeaff" opacity={0.72} /><rect x={130} y={1186} width={820} height={7} fill="#f2fbff" />
			<rect x={-20} y={1370} width={1120} height={26} fill="#e8f7ff" />
			<path d="M-40 1396 L1120 1396 L1120 1960 L-40 1960 Z" fill="#7f9fb8" />
			<path d="M90 1470 L990 1470 L960 1960 L120 1960 Z" fill="#9dbbd0" /><rect x={400} y={1530} width={280} height={34} rx={17} fill="#7595ac" />
			{ice ? (
				<g fill="#f4fbff">
					{Array.from({length: 26}, (_, i) => <path key={i} d={`M${-20 + i * 44} -40 L${26 + i * 44} -40 L${4 + i * 44} ${60 + rnd(i + 1) * 170} Z`} opacity={0.92} />)}
					{Array.from({length: 22}, (_, i) => <circle key={i} cx={i * 52} cy={1376 + rnd(i) * 10} r={18 + rnd(i, 2) * 26} />)}
					{Array.from({length: 12}, (_, i) => <circle key={i} cx={i % 2 ? 1070 : 10} cy={260 + i * 80} r={40 + rnd(i, 3) * 46} opacity={0.8} />)}
				</g>
			) : null}
		</Layer>
		{children}
		{ice ? <Layer blur={26}>{Array.from({length: 7}, (_, i) => <ellipse key={i} cx={((i * 210 + f * 3) % 1400) - 150} cy={1340 - i * 24} rx={210} ry={50} fill="#fff" opacity={0.3} />)}</Layer> : null}
		<AbsoluteFill style={{background: '#050c18', opacity: 0.93 * (1 - clamp01(door * 3))}} />
	</AbsoluteFill>
);
const FrontFood: React.FC = () => (
	<Layer blur={5}>
		<path d="M20 1240 L210 1240 L192 1440 L38 1440 Z" fill="#f7fafc" /><rect x={10} y={1212} width={210} height={40} rx={14} fill="#3f86c9" /><rect x={34} y={1300} width={164} height={74} fill="#79b3e6" />
		<circle cx={950} cy={1390} r={74} fill="#c8382c" /><circle cx={1056} cy={1404} r={70} fill="#d9473a" /><path d="M926 1322 L950 1334 L978 1318 L958 1346 Z" fill="#4e7a3a" />
	</Layer>
);

// ---------------------------------------------------------------- 2 · dolap
export const Dolap: React.FC<{still?: number}> = ({still}) => {
	const now = useCurrentFrame();
	const f = still ?? now;
	resetIds();
	const door = f < 60 ? easeOut(range(f, 2, 15)) : 1 - easeIn(range(f, 79, 91));
	const put = easeInOut(range(f, 14, 36));
	const land = impulse(f, 36);
	const lx = mix(500, 540, put);
	const ly = mix(980, SHELF - 72, put) + land * 8;
	const ls = mix(1.12, 1.3, put);
	const off = easeInOut(range(f, 40, 50));
	const pat = f > 50 ? Math.max(0, Math.sin(((f - 50) / 9) * Math.PI)) * (f < 77 ? 1 : 0) : 0;
	const at = {x: 540, y: 380 + (1 - put) * -14, s: 2.5};
	const wv = easeOut(range(f, 70, 78));
	const base: Pose = {...HOLD, lean: 5 + 5 * put, head: {pitch: 10 + 4 * pat, yaw: 0, roll: 6 * off}};
	const P = reach(MERT, at, base, {
		r: {p: [mix(lx - 240 * ls, 420, off), mix(ly + 14, 1055 - 60 * pat, off) - wv * 60], z: 110, hand: 'open', pole: [0.9, 0.4, -0.5], dir: off > 0.5 ? [-0.3, 0.75, 0.6] : [-0.5, 0.7, 0.5]},
		l: {p: [mix(lx + 240 * ls, 830, off), mix(ly + 14, 1010, off)], z: 110, hand: 'open', pole: [0.9, 0.4, -0.5], dir: [-0.5, 0.7, 0.5]},
	});
	return (
		<FridgeIn f={f} door={door} outside={
			<>
				<Kitchen night />
				<Actor c={MERT} pose={P.pose} expr={off > 0.5 ? SMILE : PLEASED} blink={blinkAt(f, 10, 52, 72)} x={at.x} y={at.y} s={at.s} rim="rgba(180,220,255,0.7)" />
			</>
		}>
			<Layer>
				<ellipse cx={540} cy={SHELF + 32} rx={270 * put} ry={20} fill="#27435c" opacity={0.35 * put} />
				<Loaf x={lx} y={ly + pat * 3} s={ls} rot={(1 - put) * -7} cold={0.15 * put} />
			</Layer>
			<FrontFood />
		</FridgeIn>
	);
};

// ---------------------------------------------------------------- 3 · küf uyuyor, ekmek taşlaşıyor
const Mold: React.FC<{x: number; y: number; s: number; f: number; sleep: number; k: number; walk: number}> = ({x, y, s, f, sleep, k, walk}) => {
	const st = Math.sin(f * 0.7 + k * 2) * walk;
	const shiver = Math.sin(f * 3.1 + k) * 4 * sleep * (1 - range(f, 48, 62));
	const col = sleep > 0.5 ? '#7fa7a8' : '#7fa35a';
	return (
		<g transform={`translate(${x + shiver} ${y - Math.abs(st) * 10}) scale(${s} ${s * (1 - 0.12 * sleep)})`}>
			<path d={`M-22 40 L${-26 + st * 12} 66 M22 40 L${26 - st * 12} 66`} stroke="#4f6b3a" strokeWidth={9} strokeLinecap="round" />
			{Array.from({length: 14}, (_, i) => { const b = (i / 14) * Math.PI * 2; return <circle key={i} cx={Math.cos(b) * 44} cy={Math.sin(b) * 40} r={17 + rnd(i + k) * 7} fill={col} />; })}
			<circle r={46} fill={col} /><circle cx={-14} cy={-14} r={26} fill="#fff" opacity={0.16} />
			{sleep > 0.6 ? <path d="M-26 -6 Q-17 4 -8 -6 M8 -6 Q17 4 26 -6" stroke="#20301a" strokeWidth={5} fill="none" strokeLinecap="round" /> : (
				<><circle cx={-16} cy={-8} r={11} fill="#fff" /><circle cx={16} cy={-8} r={11} fill="#fff" /><circle cx={-12} cy={-7} r={5} fill="#20301a" /><circle cx={20} cy={-7} r={5} fill="#20301a" /><path d="M-32 -26 L-8 -18 M32 -26 L8 -18" stroke="#20301a" strokeWidth={5} strokeLinecap="round" /></>
			)}
			<path d={sleep > 0.6 ? 'M-5 18 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0' : 'M-14 14 Q0 28 14 14'} stroke="#20301a" strokeWidth={5} fill="none" strokeLinecap="round" />
		</g>
	);
};
export const EGG_HIT = Math.round((8.86 - T.kuf) * 30);
export const Kuf: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const LY = SHELF - 72;
	const walk = 1 - range(f, 34, 42);
	const sleep = easeInOut(range(f, 38, 50));
	const hard = easeInOut(range(f, 64, EGG_HIT));
	const roll = easeIn(range(f, EGG_HIT - 34, EGG_HIT - 11));
	const fall = easeIn(range(f, EGG_HIT - 11, EGG_HIT));
	const broke = f >= EGG_HIT;
	const hit = impulse(f, EGG_HIT);
	const ex = mix(800, 566, roll) - fall * 16;
	const ey = mix(642, LY - 160, fall);
	const peek = range(f, 176, 186);
	const push = easeInOut(range(f, 150, 210));
	return (
		<Cam z={1.04 + 0.05 * range(f, 0, 150) + push * 0.75} cx={540} cy={1090} dy={hit * 10}>
			<FridgeIn f={f} door={0.45} back={<AbsoluteFill style={{background: 'linear-gradient(180deg,#345067,#1b3146)'}} />}>
				<Layer>
					{/* üst raf ve yumurtalık */}
					<rect x={130} y={702} width={820} height={18} fill="#d5ecfb" /><rect x={130} y={720} width={820} height={8} fill="#7f9fb8" />
					{[884, 936].map((x) => <ellipse key={x} cx={x} cy={656} rx={36} ry={46} fill="#f1dcc4" />)}
					<rect x={170} y={520} width={170} height={182} rx={14} fill="#e8b84e" /><rect x={170} y={560} width={170} height={70} fill="#fff4d6" />
					<path d="M400 702 L400 560 L430 520 L490 520 L520 560 L520 702 Z" fill="#eef4f8" /><rect x={400} y={600} width={120} height={52} fill="#4a90c8" />
					<ellipse cx={540} cy={SHELF + 32} rx={290} ry={22} fill="#16293a" opacity={0.5} />
					<Loaf x={540} y={LY} s={1.35} cold={0.2 + hard * 0.75} />
					{/* taşlaşma çatlakları */}
					<g stroke="#4b3524" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={240} strokeDashoffset={240 * (1 - hard)}>
						<path d={`M330 ${LY - 20} l46 26 l-16 34 l40 20`} /><path d={`M700 ${LY - 60} l-30 38 l36 30 l-22 44`} /><path d={`M520 ${LY + 6} l30 26 l-12 28`} />
					</g>
					{/* çatlaktan bakanlar */}
					<g opacity={peek}>
						<ellipse cx={540} cy={LY + 14} rx={92} ry={30 * peek} fill="#0a1c2e" stroke="#8fd0ff" strokeWidth={5} />
						{[-52, 0, 52].map((d, i) => <g key={d} opacity={f > 184 + i * 3 ? 1 : 0}>{[-11, 11].map((e) => <ellipse key={e} cx={540 + d + e} cy={LY + 14} rx={6.5} ry={7 * (1 - blinkAt(f, 198 + i))} fill="#e6f5ff" />)}</g>)}
					</g>
					{/* su damlaları uzaklaşıyor */}
					{[0, 1, 2].map((i) => { const p = range(f, 128 + i * 9, 178 + i * 9); return p > 0 && p < 1 ? <path key={i} transform={`translate(${430 + i * 110 + Math.sin(f / 6 + i) * 14} ${LY - 90 - p * 330}) scale(${1.1 - p * 0.3})`} d="M0 -42 C24 -8 28 6 28 16 A28 28 0 0 1 -28 16 C-28 6 -24 -8 0 -42 Z" fill="#6fc3f2" stroke="#d6f0ff" strokeWidth={4} opacity={Math.min(1, p * 6, (1 - p) * 4)} /> : null; })}
					{/* küfler */}
					{[0, 1, 2].map((i) => <Mold key={i} k={i} f={f} s={1 - i * 0.12} sleep={sleep} walk={walk} x={mix(-70, 236, easeOut(range(f, 0, 40))) - i * 92 + 20} y={SHELF + 52 + (i % 2) * 34} />)}
					{sleep > 0.9 ? [0, 1, 2].map((i) => { const p = ((f + i * 14) % 42) / 42; return <text key={i} x={236 + p * 50 + i * 6} y={SHELF - 10 - p * 120} fontFamily={SANS} fontWeight={900} fontSize={30 + p * 30} fill="#d9f0ff" opacity={(1 - p) * range(f, 50, 58) * (1 - push)}>Z</text>; }) : null}
					{/* yumurta */}
					{!broke ? (
						<g transform={`translate(${ex} ${ey}) rotate(${-roll * 330 - fall * 30})`}><ellipse rx={36} ry={46} fill="#f7e6d2" /><circle cx={-11} cy={-6} r={8} fill="#fff" /><circle cx={11} cy={-6} r={8} fill="#fff" /><circle cx={-11} cy={-6} r={4} fill="#2a1c14" /><circle cx={11} cy={-6} r={4} fill="#2a1c14" /><ellipse cy={16} rx={6} ry={roll > 0.3 ? 9 : 3} fill="#5a2f22" /></g>
					) : (
						<g>
							<path d={`M480 ${LY - 128} Q550 ${LY - 172} 630 ${LY - 124} Q${644} ${LY - 60 + range(f, EGG_HIT, EGG_HIT + 40) * 50} 622 ${LY - 64 + range(f, EGG_HIT, EGG_HIT + 40) * 60} Q606 ${LY - 100} 560 ${LY - 108} Q500 ${LY - 104} 480 ${LY - 128} Z`} fill="#fbfdff" opacity={0.86} />
							<ellipse cx={552} cy={LY - 142} rx={36} ry={24 + hit * 7} fill="#ffb51f" /><ellipse cx={542} cy={LY - 150} rx={11} ry={6} fill="#fff" opacity={0.7} />
							{[-1, 1].map((d) => { const p = f - EGG_HIT; return <path key={d} transform={`translate(${552 + d * (20 + Math.min(p, 18) * 8)} ${Math.min(SHELF + 40, LY - 150 - p * 13 + p * p * 1.1)}) rotate(${d * Math.min(p, 20) * 11})`} d="M-34 0 L-20 -14 L-6 2 L8 -14 L22 2 L34 -8 A36 44 0 0 1 -34 0 Z" fill="#f1dcc4" />; })}
							{Array.from({length: 7}, (_, i) => { const p = range(f, EGG_HIT, EGG_HIT + 8); const b = -Math.PI * (0.05 + i * 0.15); return p < 1 ? <path key={i} d={`M${552 + Math.cos(b) * (70 + p * 60)} ${LY - 130 + Math.sin(b) * (70 + p * 60)} l${Math.cos(b) * 46} ${Math.sin(b) * 46}`} stroke="#fff3c4" strokeWidth={9} strokeLinecap="round" opacity={1 - p} /> : null; })}
						</g>
					)}
				</Layer>
			</FridgeIn>
			<AbsoluteFill style={{background: 'radial-gradient(50% 36% at 50% 56%, rgba(0,0,0,0), rgba(4,12,24,0.55))'}} />
		</Cam>
	);
};

// ---------------------------------------------------------------- 4 · kimyager
const KIMYAGER = {
	...BABA, id: 'kimyager', name: 'Kimyager', glasses: undefined, glassesLow: undefined, mustache: '#3d2a1e', wrinkles: false,
	colors: {...BABA.colors, hair: '#3d2a1e', hairSh: '#21150e', hairHi: '#6b4c38', brow: '#33231a', top: '#54283a', topSh: '#371825', sleeve: '#efe6d3', sleeveSh: '#c5b89e', innerSh: '#cfc4ae', bottom: '#2f2a2a', bottomSh: '#1d1a1a'},
	inner: '#f4ecdb',
};
const Lab: React.FC<{f: number; heat: number; tally: number; blur?: number}> = ({f, heat, tally, blur = 0}) => {
	const fl = 0.85 + 0.15 * Math.sin(f * 0.9) * Math.sin(f * 0.37 + 1);
	return (
		<Layer blur={blur}>
			<defs>
				<radialGradient id="ov" cx="0.5" cy="0.8" r="0.8"><stop offset="0" stopColor="#ffd36b" /><stop offset="0.45" stopColor="#f0701f" /><stop offset="1" stopColor="#4a1508" /></radialGradient>
				<radialGradient id="ovg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ff9a3c" stopOpacity={0.75} /><stop offset="1" stopColor="#ff9a3c" stopOpacity={0} /></radialGradient>
			</defs>
			<rect x={-60} y={-60} width={1200} height={2040} fill="#33211a" />
			{Array.from({length: 96}, (_, i) => { const r = Math.floor(i / 8); return <rect key={i} x={(i % 8) * 152 - 90 + (r % 2) * 76} y={r * 104 - 20} width={144} height={96} rx={5} fill={['#4a3025', '#432b21', '#513528'][Math.floor(rnd(i + 1) * 3)]} />; })}
			{/* kara tahta: altı çentik */}
			<rect x={560} y={210} width={420} height={250} rx={10} fill="#7a5534" /><rect x={578} y={228} width={384} height={214} fill="#22332c" />
			{Array.from({length: 6}, (_, i) => { const p = range(f, tally + i * 5, tally + i * 5 + 4); return i < 4 ? <path key={i} d={`M${626 + i * 36} 270 l4 ${70 * p}`} stroke="#f2efe2" strokeWidth={9} strokeLinecap="round" opacity={p > 0 ? 1 : 0} /> : i === 4 ? <path key={i} d={`M608 ${336} l${150 * p} ${-54 * p}`} stroke="#f2efe2" strokeWidth={9} strokeLinecap="round" opacity={p > 0 ? 1 : 0} /> : <path key={i} d={`M826 270 l4 ${70 * p}`} stroke="#f2efe2" strokeWidth={9} strokeLinecap="round" opacity={p > 0 ? 1 : 0} />; })}
			<text x={770} y={412} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={52} fill="#f2efe2" opacity={range(f, tally + 28, tally + 34)}>6 gün</text>
			{/* fırın */}
			<path d="M-60 1300 L-60 640 Q190 520 440 700 L440 1300 Z" fill="#5f3b2c" /><path d="M10 1230 L10 960 A190 190 0 0 1 390 960 L390 1230 Z" fill="#2a120a" />
			<path d="M34 1230 L34 962 A166 166 0 0 1 366 962 L366 1230 Z" fill="url(#ov)" opacity={(0.62 + 0.38 * heat) * fl} />
			{Array.from({length: 7}, (_, i) => { const h = (90 + 60 * Math.sin(f * 0.5 + i * 1.9)) * (0.6 + 0.8 * heat); return <path key={i} d={`M${50 + i * 44} 1230 Q${40 + i * 44} ${1230 - h * 0.6} ${72 + i * 44} ${1230 - h} Q${104 + i * 44} ${1230 - h * 0.5} ${94 + i * 44} 1230 Z`} fill={i % 2 ? '#ffc24a' : '#ff8a2a'} opacity={0.85} />; })}
			<circle cx={200} cy={1080} r={560} fill="url(#ovg)" opacity={(0.45 + 0.5 * heat) * fl} />
		</Layer>
	);
};
export const Deney: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const at = {x: 700, y: 540, s: 2};
	const tIn = easeInOut(range(f, 100, 126));
	const tOut = easeInOut(range(f, 160, 186));
	const go = tIn - tOut;
	const heat = range(f, 118, 135);
	const knock = f > 30 && f < 62 ? Math.max(0, Math.sin(((f - 30) / 8) * Math.PI)) : 0;
	const lx = mix(660, 210, go);
	const ly = mix(1120, 1130, go) - Math.sin(go * Math.PI) * 50;
	const holdL = f < 98 || f > 188;
	const base: Pose = {...POSES.ayakta, view: mix(-6, -28, go), lean: 5 + 7 * go, head: {pitch: mix(16, 8, go), yaw: mix(-4, -18, go), roll: knock * 4}};
	const P = reach(KIMYAGER, at, base, {
		r: {p: [lx + mix(-130, 118, clamp01(go * 3)), ly + 30], z: 100, hand: 'open', pole: [0.8, 0.5, -0.6], dir: [-0.4, 0.55, 0.7]},
		l: holdL && f < 98 ? {p: [lx + 110, ly - 88 - knock * 60], z: 110, hand: 'fist', pole: [0.8, 0.5, -0.6]} : {p: [mix(800, lx + 150, tOut), mix(1170, ly + 26, tOut)], z: 90, hand: 'open', pole: [0.8, 0.5, -0.6], dir: [-0.4, 0.55, 0.7]},
	});
	const expr: Expression = f < 66 ? {...EXPRESSIONS[3], look: [-0.4, 1.4]} : f < 160 ? {...FOCUS, look: [-1.6, 0.8], mouth: 'neutral'} : {...SURPRISE, eyeOpen: 1.15, look: [-0.5, 1.4]};
	const hot = heat;
	return (
		<Cam z={1.03 + f * 0.0004} cx={420} cy={1000}>
			<Lab f={f} heat={heat} tally={Math.round((15.0 - T.deney) * 30)} />
			<Actor c={KIMYAGER} pose={P.pose} expr={expr} blink={blinkAt(f, 24, 70, 142, 178)} x={at.x} y={at.y + Math.sin(f / 16) * 3} s={at.s} rim="rgba(255,160,80,0.65)" />
			<Layer>
				<rect x={-60} y={1270} width={1200} height={700} fill="#4d3020" /><rect x={-60} y={1270} width={1200} height={22} fill="#7d5233" />
				{Array.from({length: 6}, (_, i) => <path key={i} d={`M-60 ${1340 + i * 80} C300 ${1320 + i * 80} 700 ${1370 + i * 80} 1140 ${1338 + i * 80}`} stroke="#38210f" strokeWidth={4} fill="none" opacity={0.5} />)}
				{/* mum */}
				<rect x={972} y={1130} width={44} height={146} rx={8} fill="#efe3c6" /><ellipse cx={994} cy={1276} rx={56} ry={14} fill="#a07a3c" />
				<path d={`M994 ${1064 + Math.sin(f) * 5} Q${1016 + Math.sin(f * 0.8) * 4} 1106 994 1126 Q${974 + Math.sin(f * 0.7) * 4} 1106 994 ${1064 + Math.sin(f) * 5} Z`} fill="#ffd36b" /><circle cx={994} cy={1096} r={120} fill="#ffc45a" opacity={0.14} />
				<g filter={hot > 0.2 ? `drop-shadow(0 0 ${26 * hot}px rgba(255,170,70,0.8))` : undefined}><Loaf x={lx} y={ly} s={0.78} cold={0.45 * (1 - hot)} rot={knock * -2} /></g>
				{/* su buhar olup gidiyor */}
				{f > 134 ? [0, 1, 2, 3, 4].map((i) => { const p = range(f, 136 + i * 9, 182 + i * 9); return p > 0 && p < 1 ? <path key={i} transform={`translate(${130 + i * 60 + p * 60 + Math.sin(f / 6 + i) * 16} ${960 - p * 420}) scale(${0.95 - p * 0.35})`} d="M0 -42 C24 -8 28 6 28 16 A28 28 0 0 1 -28 16 C-28 6 -24 -8 0 -42 Z" fill="#7fcaf4" stroke="#e2f5ff" strokeWidth={4} opacity={Math.min(1, p * 5, (1 - p) * 3)} /> : null; }) : null}
				{knock > 0.02 && knock < 0.5 ? [-1, 0, 1].map((d) => <path key={d} d={`M${lx + 110 + d * 30} ${ly - 96} l${d * 22} -40`} stroke="#fff3c4" strokeWidth={7} strokeLinecap="round" />) : null}
			</Layer>
		</Cam>
	);
};

export const KIR_AT = 19.08;
export const Kir: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const strain = range(f, 0, 14);
	const open = easeOut(range(f, 15, 30));
	const at = {x: 540, y: 330, s: 2.8};
	const jig = Math.sin(f * 2.6) * 5 * strain * (1 - open);
	const wob = Math.sin(f / 9) * 6 * open;
	const lx = 540 - 128 * open + jig;
	const rx = 540 + 128 * open - jig;
	const y = 1130;
	const base: Pose = {...POSES.ayakta, view: 0, lean: 5, head: {pitch: mix(17, 2, range(f, 56, 64)), yaw: 0, roll: 7 * range(f, 56, 64)}, shrug: 5 * range(f, 58, 66)};
	const P = reach(KIMYAGER, at, base, {
		r: {p: [lx - 262, y + 6 + wob], z: 120, hand: 'open', pole: [1, 0.3, -0.4], dir: [-0.5, 0.35, 0.8]},
		l: {p: [rx + 262, y + 6 - wob], z: 120, hand: 'open', pole: [1, 0.3, -0.4], dir: [-0.5, 0.35, 0.8]},
	});
	const e: Expression = f < 16 ? {...FOCUS, look: [0, 1.6]} : f < 57 ? {...SURPRISE, look: [0, 1.7]} : {...SURPRISE, look: [0, 0]};
	const dive = easeIn(range(f, 74, 95));
	return (
		<Cam z={1 + 0.05 * range(f, 0, 74) + dive * 11} cx={lx + 6} cy={y - 14}>
			<Lab f={f + 200} heat={1} tally={0} blur={9} />
			<AbsoluteFill style={{background: `radial-gradient(48% 34% at 50% 58%, rgba(255,205,120,${0.5 * open}), rgba(0,0,0,0))`}} />
			<Actor c={KIMYAGER} pose={P.pose} expr={e} blink={blinkAt(f, 12, 54)} x={at.x} y={at.y} s={at.s} rim="rgba(255,170,90,0.7)" />
			<Layer>
				<HalfLoaf uid="kl" side={-1} x={lx} y={y + wob} s={1.5} rot={-9 * open} open={open} />
				<HalfLoaf uid="kr" side={1} x={rx} y={y - wob} s={1.5} rot={9 * open} open={open} />
				{f > 14 && f < 44 ? Array.from({length: 16}, (_, i) => { const p = f - 15; const v = (rnd(i + 1) - 0.5) * 22; return <rect key={i} x={540 + v * p} y={y - 60 - (6 + rnd(i, 2) * 12) * p + p * p * 0.85} width={8 + rnd(i, 3) * 12} height={8 + rnd(i, 4) * 8} fill={i % 2 ? '#c97b32' : '#fbe6bb'} transform={`rotate(${p * v} ${540 + v * p} ${y})`} />; }) : null}
			</Layer>
			<Layer blur={5} opacity={open * (1 - dive)}><Steam x={lx} y={y - 60} f={f * 1.6} s={1.7} /><Steam x={rx} y={y - 60} f={f * 1.6 + 20} s={1.7} /></Layer>
			<AbsoluteFill style={{background: '#ffcf7a', opacity: range(f, 86, 94)}} />
		</Cam>
	);
};

// ---------------------------------------------------------------- 5–8 · ekmeğin içi
/** 120 vuruş/dk: her vuruş 15 kare; Starch adımı buna oturur */
const BEAT = Math.PI / 15 / 0.32;
const Hall: React.FC<{f: number; hot: number; ball?: boolean}> = ({f, hot, ball = true}) => (
	<Layer>
		<defs>
			<radialGradient id="hh" cx="0.5" cy="0.35" r="0.8"><stop offset="0" stopColor="#ffb04a" /><stop offset="1" stopColor="#a33f1b" /></radialGradient>
			<linearGradient id="hc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4d7ea6" /><stop offset="1" stopColor="#13283f" /></linearGradient>
		</defs>
		<rect x={-60} y={-60} width={1200} height={2040} fill="url(#hc)" />
		<rect x={-60} y={-60} width={1200} height={2040} fill="url(#hh)" opacity={hot} />
		{Array.from({length: 26}, (_, i) => <ellipse key={i} cx={rnd(i + 1) * 1080} cy={150 + rnd(i + 1, 3) * 1700} rx={40 + rnd(i, 2) * 80} ry={30 + rnd(i, 4) * 60} fill={hot > 0.5 ? '#7c2d12' : '#0c2236'} opacity={0.2} />)}
		<g style={{mixBlendMode: 'screen'}} opacity={hot}>
			{[0, 1, 2, 3, 4].map((i) => { const x = 540 + Math.sin(f / 24 + i * 1.3) * 760; return <path key={i} d={`M540 170 L${x - 130} 1960 L${x + 130} 1960 Z`} fill={['#ffe08a', '#ff6f8f', '#7fd8ff', '#ffb04a', '#c79bff'][(i + Math.floor(f / 15)) % 5]} opacity={0.24} />; })}
		</g>
		{ball ? (
			<g opacity={0.35 + 0.65 * hot}>
				<rect x={537} y={-60} width={6} height={150} fill="#ddd" /><circle cx={540} cy={170} r={86} fill={hot > 0.4 ? '#e9e4f2' : '#7f95a8'} />
				<clipPath id="bl"><circle cx={540} cy={170} r={86} /></clipPath>
				<g clipPath="url(#bl)">{Array.from({length: 64}, (_, i) => { const r = Math.floor(i / 8); return <rect key={i} x={450 + (i % 8) * 23 + ((f * hot * 1.2) % 23) - 12} y={84 + r * 22} width={20} height={19} fill={['#fff', '#b9a7dd', '#ffd9a0', '#8fb9dc'][(i * 7 + Math.floor(f / 5) * (hot > 0.5 ? 1 : 0)) % 4]} opacity={0.75} />; })}</g>
			</g>
		) : null}
	</Layer>
);
const COLS = 8;
const HERO = 3 * COLS + 4;
type Cell = {x: number; y: number; k: number};
const partyPos = (i: number, f: number, cols: number, y0: number, dy: number): Cell => {
	const c = i % cols;
	const r = Math.floor(i / cols);
	return {k: i, x: 540 + (c - (cols - 1) / 2) * 152 + (rnd(i + 3) - 0.5) * 74 + Math.sin(f / 26 + i * 2.1) * 26, y: y0 + r * dy + (rnd(i + 3, 2) - 0.5) * 56};
};
const rankPos = (i: number, gap: number, cols: number, y0: number, dy: number): Cell => ({k: i, x: 540 + ((i % cols) - (cols - 1) / 2) * gap, y: y0 + Math.floor(i / cols) * dy});

export const Parti: React.FC = () => {
	const f = useCurrentFrame();
	const beat = 1 - ((f % 15) / 15);
	const name = Math.round((23.9 - T.parti) * 30);
	return (
		<AbsoluteFill>
			<Cam z={mix(1.7, 1.02, easeOut(range(f, 0, 22))) + beat * beat * 0.014 + 0.04 * range(f, 30, 177)} cx={560} cy={940} rot={Math.sin(f / 30) * 1.2}>
				<Hall f={f} hot={1} />
				<Layer>
					{Array.from({length: 7 * COLS}, (_, i) => { const p = partyPos(i, f, COLS, 400, 158); return <Starch key={i} x={p.x} y={p.y} s={i === HERO ? 1.45 : 1.12} mood="parti" k={i} f={f * BEAT} drop={i % 5 === 0} shades={i === HERO} rot={i % 9 === 4 && f % 60 < 20 ? (f % 60) * 18 : 0} />; })}
					<Confetti n={36} seed="pt" f={f} colors={['#ffe08a', '#ff6f8f', '#7fd8ff', '#fff']} fall={5} size={1.6} />
				</Layer>
				<AbsoluteFill style={{background: '#ffcf7a', opacity: 1 - range(f, 0, 9)}} />
			</Cam>
			<Pill y={270} t="NİŞASTA" bg="#ffe08a" a={f < T.sira * 30 ? pop(f, name) : 0} size={66} />
		</AbsoluteFill>
	);
};

/** dizil.mp3 vuruşları (sn): sıralar bu anlarda yere basar */
export const STOMP = [0.18, 0.64, 1.14, 1.6, 2.12, 2.58];
export const SIRA_SFX = 0.12;
export const Sira: React.FC = () => {
	const f = useCurrentFrame();
	const b = STOMP.map((s) => Math.round((s + SIRA_SFX) * 30));
	const lock = easeIn(range(f, 86, 95));
	const hot = 1 - easeInOut(range(f, 0, 30));
	const gap = mix(140, 109, lock);
	const thump = b.reduce((v, x) => v + impulse(f, x), 0) * 0.5 + impulse(f, 95);
	const off = Math.round((T.sira - T.parti) * 30);
	return (
		<Cam z={1.06 + 0.05 * range(f, 0, 116)} cx={560} cy={940} dy={thump * 9}>
			<Hall f={off + f * (1 - 0.6 * range(f, 0, 40))} hot={hot} />
			<Layer>
				{Array.from({length: 7 * COLS}, (_, i) => {
					const hero = i === HERO;
					const land = hero ? b[5] : b[[0, 2, 1, 3, 1, 2, 0][Math.floor(i / COLS)]] + (i % 2);
					const t = easeInOut(range(f, land - (hero ? 18 : 9), land));
					const p = partyPos(i, off + f, COLS, 400, 158);
					const q = rankPos(i, gap, COLS, 400, mix(158, 150, lock));
					const done = t >= 1;
					const slow = 1 - 0.45 * range(f, 0, land);
					const stare = f > b[3] + 3 && f < b[5] + 6;
					const dxh = Math.sign(rankPos(HERO, gap, COLS, 0, 0).x - q.x);
					return <Starch key={i} x={mix(p.x, q.x, t)} y={mix(p.y, q.y, t) + (done ? impulse(f, land) * 9 : 0)} s={hero ? mix(1.45, 1.14, t) : 1.14} mood={done ? 'sira' : 'parti'} k={i} f={(off + f * (hero ? 1 : slow)) * BEAT} drop={!done && i % 5 === 0} shades={hero && !done} look={stare && !hero ? dxh : 0} />;
				})}
			</Layer>
			{lock > 0 && f < 110 ? <AbsoluteFill style={{background: '#d6efff', opacity: 0.35 * (1 - range(f, 95, 106)) * lock}} /> : null}
		</Cam>
	);
};

const FRIDGE_AT = Math.round((35.0 - T.hizli) * 30);
const Panel: React.FC<{f: number; y: number; h: number; speed: number; cold: number; uid: string}> = ({f, y, h, speed, cold, uid}) => (
	<g>
		<clipPath id={uid}><rect x={40} y={y} width={1000} height={h} rx={30} /></clipPath>
		<g clipPath={`url(#${uid})`}>
			<rect x={40} y={y} width={1000} height={h} fill={cold > 0.5 ? '#3f709a' : '#b5673a'} /><rect x={40} y={y} width={1000} height={h} fill="#b5673a" opacity={1 - cold} />
			{Array.from({length: 21}, (_, i) => {
				const order = Math.floor(rnd(i + 9) * 21);
				const land = 14 + (order * 2.6) / speed;
				const t = easeInOut(range(f, land - 8, land));
				const p = partyPos(i, f, 7, y + 118, 166);
				const q = rankPos(i, 128, 7, y + 118, 168);
				return <Starch key={i} x={mix(p.x, q.x, t)} y={mix(p.y, q.y, t) + impulse(f, land) * 7} s={1.1} mood={t >= 1 ? 'sira' : 'parti'} k={i} f={f * BEAT * 0.75} />;
			})}
		</g>
		<rect x={40} y={y} width={1000} height={h} rx={30} fill="none" stroke={cold > 0.5 ? '#e4f4ff' : '#ffd9a0'} strokeWidth={10} />
	</g>
);
const Clock: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => (
	<g transform={`translate(${x} ${y})`}><circle r={62} fill="#fff" stroke="#1a2a3a" strokeWidth={10} /><path d={`M0 0 L${Math.sin(f / 5) * 42} ${-Math.cos(f / 5) * 42}`} stroke="#1a2a3a" strokeWidth={8} strokeLinecap="round" /><path d={`M0 0 L${Math.sin(f / 60) * 26} ${-Math.cos(f / 60) * 26}`} stroke="#d9473a" strokeWidth={9} strokeLinecap="round" /></g>
);
export const Hizli: React.FC = () => {
	const f = useCurrentFrame();
	const hit = impulse(f, FRIDGE_AT);
	const known = f >= FRIDGE_AT;
	return (
		<AbsoluteFill style={{background: 'linear-gradient(180deg,#2a1a14,#0e2134)'}}>
			<Cam z={1 + 0.03 * range(f, 0, FRIDGE_AT) + hit * 0.03} cx={540} cy={known ? 1100 : 780} dy={hit * 12}>
				<Layer>
					<Panel uid="pa" f={f} y={190} h={540} speed={0.2} cold={0} />
					<Panel uid="pb" f={f} y={800} h={540} speed={1.3} cold={easeInOut(range(f, 4, 26))} />
					{known ? (
						<g opacity={range(f, FRIDGE_AT, FRIDGE_AT + 3)}>
							<rect x={24} y={784} width={1032} height={572} rx={44} fill="none" stroke="#f3f9fd" strokeWidth={34} /><rect x={24} y={784} width={1032} height={572} rx={44} fill="none" stroke="#9fb8c9" strokeWidth={6} />
							{Array.from({length: 22}, (_, i) => <circle key={i} cx={60 + i * 46} cy={804 + rnd(i) * 10} r={12 + rnd(i, 2) * 16} fill="#fff" />)}
						</g>
					) : null}
					<Clock x={960} y={764} f={f * 2.4} />
				</Layer>
				<Pill y={150} t="TEZGÂH" bg="#ffcf6b" size={48} x={250} />
				{known ? <Pill y={738} t="BUZDOLABI" bg="#bfe3ff" size={66} x={380} a={1 + hit * 0.2} /> : <Pill y={752} t="?" bg="#fff" size={56} x={170} a={1 + Math.sin(f / 5) * 0.06} />}
			</Cam>
		</AbsoluteFill>
	);
};

export const ICE_AT = Math.round((38.0 - T.buzluk) * 30);
export const Buzluk: React.FC = () => {
	const f = useCurrentFrame();
	const wave = range(f, ICE_AT - 5, ICE_AT + 5);
	const hit = impulse(f, ICE_AT);
	return (
		<AbsoluteFill>
			<Cam z={1.03 + 0.05 * range(f, ICE_AT, 134) + (1 - range(f, 0, ICE_AT)) * 0.03} cx={620} cy={900} dx={hit * 10} dy={hit * 14}>
				<Hall f={Math.min(f, ICE_AT)} hot={1 - wave} />
				<Layer>
					{Array.from({length: 7 * COLS}, (_, i) => {
						const row = Math.floor(i / COLS);
						const at = ICE_AT - 5 + (6 - row) * 1.6;
						const ff = Math.min(f, at);
						const froze = f >= at;
						const p = partyPos(i, ff + 40, COLS, 400, 158);
						const hero = i === HERO;
						const tryy = hero ? Math.sin(f * 2.4) * 5 * range(f, 92, 96) * (1 - range(f, 118, 124)) : 0;
						const s = hero ? 1.45 : 1.12;
						const lk = froze ? (hero ? Math.sin(f / 7) : f > 92 && f < 126 ? Math.sign(540 + 0.5 * 152 - p.x) * range(f, 92, 98) : 0) : 0;
						return (
							<g key={i}>
								{froze ? <rect x={p.x - 60 * s + tryy} y={p.y - 86 * s} width={120 * s} height={172 * s} rx={22} fill="#dff4ff" opacity={0.3} /> : null}
								<Starch x={p.x + tryy} y={p.y} s={s} mood={froze ? 'don' : 'parti'} k={i} f={(ff + 40) * BEAT} look={lk} drop={!froze && i % 5 === 0} shades={hero} />
								{froze ? <g transform={`translate(${p.x + tryy} ${p.y})`} opacity={0.5}><rect x={-60 * s} y={-86 * s} width={120 * s} height={172 * s} rx={22} fill="none" stroke="#f2fbff" strokeWidth={4} /><path d={`M${-46 * s} ${-68 * s} l${26 * s} 0 M${-46 * s} ${-68 * s} l0 ${40 * s}`} stroke="#fff" strokeWidth={8} strokeLinecap="round" /></g> : null}
							</g>
						);
					})}
					<g fill="#f6fcff" opacity={wave}>
						{Array.from({length: 26}, (_, i) => <path key={i} d={`M${-40 + i * 46} -60 L${14 + i * 46} -60 L${-12 + i * 46} ${(70 + rnd(i + 1) * 190) * easeOut(range(f, ICE_AT, ICE_AT + 12))} Z`} />)}
					</g>
				</Layer>
				{f > ICE_AT ? <Layer blur={30}>{Array.from({length: 6}, (_, i) => <ellipse key={i} cx={((i * 260 + f * 4) % 1500) - 200} cy={1500 - i * 40} rx={260} ry={70} fill="#fff" opacity={0.2} />)}</Layer> : null}
				<AbsoluteFill style={{background: '#fff', opacity: 0.85 * (f >= ICE_AT ? 1 - range(f, ICE_AT, ICE_AT + 8) : wave)}} />
			</Cam>
			<Pill y={250} t="BUZLUK −18°" bg="#e9f7ff" a={pop(f, 6)} size={60} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 9 · dilimle, buzluğa at, kızart
export const CHOPS = [17, 26, 35, 44];
export const Dilimle: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const at = {x: 500, y: 470, s: 2.2};
	const n = CHOPS.filter((c) => f >= c).length;
	const next = CHOPS[Math.min(n, 3)];
	const prev = n ? CHOPS[n - 1] : -10;
	const up = n >= 4 ? easeOut(range(f, prev + 1, prev + 6)) : f < next - 4 ? easeOut(range(f, prev + 1, prev + 4)) : 1 - easeIn(range(f, next - 4, next));
	const kx = [413, 498, 582, 667][Math.min(n, 3)] - (n ? 0 : 0);
	const kx0 = n ? [413, 498, 582, 667][n - 1] : 413;
	const x = mix(kx0, kx, easeInOut(range(f, prev + 1, next - 3)));
	const jolt = CHOPS.reduce((v, c) => v + impulse(f, c), 0);
	const open = CHOPS.map((c) => easeOut(range(f, c, c + 6)));
	const ky = mix(1090, 940, up);
	const P = reach(MERT, at, {...HOLD, lean: 9, view: 0, head: {pitch: 17, yaw: 4, roll: -3}}, {
		r: {p: [x - 10, ky - 40], z: 120, hand: 'fist', pole: [1, 0.2, -0.4]},
		l: {p: [810 + jolt * 4, 1060], z: 110, hand: 'open', pole: [1, 0.3, -0.4], dir: [-0.6, 0.6, 0.6]},
	});
	return (
		<Cam z={1.03 + f * 0.0012} cx={540} cy={1100} dy={jolt * 7}>
			<Kitchen />
			<Actor c={MERT} pose={P.pose} expr={{...PLEASED, look: [0, 1.6]}} blink={blinkAt(f, 10, 47)} x={at.x} y={at.y} s={at.s} rim="rgba(255,225,180,0.6)" />
			<Layer>
				<rect x={-60} y={1230} width={1200} height={760} fill="#7a4b2c" /><rect x={-60} y={1230} width={1200} height={20} fill="#a86f45" />
				<rect x={110} y={1196} width={860} height={50} rx={16} fill="#e0b67c" /><rect x={110} y={1230} width={860} height={18} rx={9} fill="#b98a50" />
				<SlicedLoaf uid="dl" x={540} y={1112} s={1.25} open={open} gap={24} />
				<g transform={`translate(${P.r[0]} ${P.r[1]}) rotate(4)`}><path d="M-14 36 L16 36 L16 200 Q-10 190 -14 150 Z" fill="#dfe7ec" /><path d="M-14 36 L-6 36 L-6 186 Q-13 170 -14 150 Z" fill="#fff" /><rect x={-17} y={-46} width={36} height={84} rx={12} fill="#3a2a22" /></g>
			</Layer>
		</Cam>
	);
};
export const DondurAt = 42.16;
/** Buzdolabı sahnesinin eşi: bu kez dilimler buzlukta */
export const Dondur: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const put = easeInOut(range(f, 1, 17));
	const land = impulse(f, 17);
	const at = {x: 540, y: 380, s: 2.5};
	const y = mix(960, SHELF - 66, put) + land * 8;
	const off = easeInOut(range(f, 20, 28));
	const P = reach(MERT, at, {...HOLD, lean: 8, head: {pitch: mix(10, 2, off), yaw: 0, roll: 6 * off}}, {
		r: {p: [mix(300, 250, off), mix(y + 20, 960, off)], z: 110, hand: 'open', pole: [0.9, 0.4, -0.5], dir: [-0.5, 0.7, 0.5]},
		l: {p: [mix(780, 830, off), mix(y + 20, 960, off)], z: 110, hand: 'open', pole: [0.9, 0.4, -0.5], dir: [-0.5, 0.7, 0.5]},
	});
	return (
		<FridgeIn f={f} ice door={1} outside={<><Kitchen night /><Actor c={MERT} pose={P.pose} expr={SMILE} blink={blinkAt(f, 22)} x={at.x} y={at.y} s={at.s} rim="rgba(200,235,255,0.8)" /></>}>
			<Layer>
				<SlicedLoaf uid="dn" x={540} y={y} s={1.12} open={[1, 1, 1, 1]} gap={20} />
				<path d={`M250 ${y - 104} Q540 ${y - 150} 830 ${y - 104} L842 ${y + 84} Q540 ${y + 100} 238 ${y + 84} Z`} fill="#e9f7ff" opacity={0.3} stroke="#fff" strokeWidth={5} />
				<path d={`M300 ${y - 84} Q420 ${y - 112} 520 ${y - 110} M276 ${y - 60} l-6 90`} stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.75} />
			</Layer>
		</FridgeIn>
	);
};

export const TOST_AT = 43.2;
export const POP_AT = Math.round((44.36 - TOST_AT) * 30);
const TOAST: Expression = {name: 'Bekleyiş', eyeOpen: 1.12, look: [0, 1.2], brows: [-3, -3, 1, 0], mouth: 'neutral'};
export const Tost: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const p = f - POP_AT;
	const popped = p >= 0;
	const kick = impulse(f, POP_AT);
	const shiver = !popped ? Math.sin(f * 2.2) * 2 * range(f, 8, POP_AT) : 0;
	const catchA = 20;
	const catchB = 25;
	const party = range(f, POP_AT + 14, POP_AT + 24);
	const bob = Math.sin(((f - POP_AT) / 15) * Math.PI) * party;
	const bite = POP_AT + 44;
	const lift = easeInOut(range(f, bite - 12, bite)) * (1 - easeInOut(range(f, bite + 6, bite + 16)));
	const biteB = bite + 14;
	const liftB = easeInOut(range(f, biteB - 12, biteB)) * (1 - easeInOut(range(f, biteB + 6, biteB + 16)));
	const mA = {x: 290, y: 520 + Math.abs(bob) * -16, s: 2.05};
	const mB = {x: 800, y: 560 + Math.abs(bob) * -16, s: 1.95};
	const ready = easeOut(range(f, POP_AT + 4, POP_AT + catchA));
	const PA = reach(MERT, mA, {...POSES.ayakta, view: 14, lean: 7, bend: bob * 3, head: {pitch: mix(16, 2, ready) + lift * 10, yaw: 12, roll: bob * 7}}, {
		l: {p: [mix(mix(420, 452, ready), 318, lift), mix(mix(1130, 860, ready), 790, lift) + bob * 14], z: 120, hand: ready > 0.4 ? 'fist' : 'relaxed', pole: [1, 0.6, -0.3]},
		r: {p: [120, 1150 - party * (90 + bob * 60)], z: 90, hand: 'fist', pole: [1, 0.4, -0.4]},
	});
	const PB = reach(CAN, mB, {...POSES.ayakta, view: -14, lean: 7, bend: bob * -3, head: {pitch: mix(14, 2, ready) + liftB * 10, yaw: -12, roll: -bob * 6}}, {
		r: {p: [mix(mix(690, 642, ready), 772, liftB), mix(mix(1140, 890, ready), 815, liftB) - bob * 14], z: 120, hand: ready > 0.4 ? 'fist' : 'relaxed', pole: [1, 0.6, -0.3]},
		l: {p: [965, 1150 - party * (70 - bob * 50)], z: 90, hand: 'fist', pole: [1, 0.4, -0.4]},
	});
	const fly = (x0: number, tx: number, ty: number, n: number) => { const t = clamp01(p / n); return {x: mix(x0, tx, t), y: mix(990, ty - 62, t) - Math.sin(t * Math.PI) * 330, r: t * 360}; };
	const a = fly(498, PA.l[0], PA.l[1], catchA);
	const b = fly(582, PB.r[0], PB.r[1], catchB);
	const chew = f > bite ? Math.abs(Math.sin((f - bite) / 3.4)) * 0.4 : 0;
	const chewB = f > biteB ? Math.abs(Math.sin((f - biteB) / 3.4)) * 0.4 : 0;
	return (
		<Cam z={1.05 + kick * 0.02 + 0.02 * range(f, 0, POP_AT)} cx={540} cy={1000} dy={kick * -10} dx={shiver * 0.6}>
			<Kitchen />
			<Layer opacity={party * 0.5}><g style={{mixBlendMode: 'screen'}}>{[0, 1, 2, 3, 4].map((i) => { const x = 540 + Math.sin(f / 16 + i * 1.3) * 760; return <path key={i} d={`M540 1100 L${x - 150} -60 L${x + 150} -60 Z`} fill={['#ffe08a', '#ff6f8f', '#7fd8ff', '#ffb04a', '#c79bff'][(i + Math.floor(f / 15)) % 5]} opacity={0.7} />; })}</g></Layer>
			<Actor c={CAN} pose={PB.pose} expr={popped ? (p < 14 ? SURPRISE : SMILE) : TOAST} talk={chewB} blink={blinkAt(f, 18, 76)} x={mB.x} y={mB.y} s={mB.s} rim="rgba(255,225,180,0.6)" />
			<Actor c={MERT} pose={PA.pose} expr={popped ? (p < 12 ? SURPRISE : SMILE) : TOAST} talk={chew} blink={blinkAt(f, 9, 80)} x={mA.x} y={mA.y} s={mA.s} rim="rgba(255,225,180,0.6)" />
			<Layer>
				<rect x={-60} y={1290} width={1200} height={700} fill="#7a4b2c" /><rect x={-60} y={1290} width={1200} height={20} fill="#a86f45" />
				{!popped ? <><Slice uid="t1" x={498 + shiver} y={1046} s={0.62} toast={range(f, 0, POP_AT)} /><Slice uid="t2" x={582 + shiver} y={1046} s={0.62} toast={range(f, 0, POP_AT)} /></> : null}
				<g transform={`translate(${540 + shiver} ${1170 + kick * -14})`}>
					<ellipse cy={122} rx={210} ry={16} fill="#3a2010" opacity={0.5} />
					<rect x={-190} y={-110} width={380} height={228} rx={50} fill="#d9473a" /><rect x={-190} y={-110} width={380} height={80} rx={40} fill="#ef6a55" /><rect x={-140} y={-116} width={280} height={26} rx={13} fill="#3a1712" />
					<rect x={-140} y={-110} width={280} height={14} rx={7} fill="#ff9a3c" opacity={popped ? 0.25 : 0.4 + 0.6 * range(f, 0, POP_AT)} />
					<rect x={176} y={popped ? -60 : 20} width={44} height={26} rx={8} fill="#f1e6d6" /><circle cx={-110} cy={50} r={24} fill="#f1e6d6" /><path d="M-110 50 l12 -14" stroke="#7a2a20" strokeWidth={7} strokeLinecap="round" />
				</g>
				{popped ? (
					<>
						<Slice uid="ta" x={p < catchA ? a.x : PA.l[0]} y={p < catchA ? a.y : PA.l[1] - 62} rot={p < catchA ? a.r : bob * 8 - lift * 14} s={0.8} toast={1} bite={f >= bite ? 1 : 0} />
						<Slice uid="tb" x={p < catchB ? b.x : PB.r[0]} y={p < catchB ? b.y : PB.r[1] - 62} rot={p < catchB ? -b.r : -bob * 8 + liftB * 14} s={0.8} toast={1} bite={f >= biteB ? 1 : 0} />
						{/* parti yeniden: tosttan fırlayan nişastalar */}
						{Array.from({length: 7}, (_, i) => { const t = range(f, POP_AT + 10 + i * 2, POP_AT + 26 + i * 2); if (t <= 0) return null; const tx = 130 + i * 137; return <Starch key={i} x={mix(540, tx, t)} y={mix(1080, 1330 - (i % 2) * 26, t) - Math.sin(t * Math.PI) * 420} s={0.95} mood="parti" k={i} f={f * BEAT} shades={i === 3} rot={(1 - t) * 360} />; })}
					</>
				) : null}
			</Layer>
			{popped ? <Layer opacity={party}><Confetti n={40} seed="ts" f={f * 1.4} colors={['#ffe08a', '#ff6f8f', '#7fd8ff', '#fff']} fall={6} size={1.6} /></Layer> : null}
			{popped ? <Layer blur={5}><Steam x={540} y={1040} f={f * 1.5} s={1.3} /></Layer> : null}
		</Cam>
	);
};

// ---------------------------------------------------------------- 10 · kapanış: alışkanlık
export const Son: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const HF: [number, number] = [664, 1010];
	const HZ: [number, number] = [664, 640];
	const go = easeInOut(range(f, 4, 28));
	const caught = range(f, 44, 52);
	const rise = easeInOut(range(f, 72, 96));
	const pull = easeInOut(range(f, 100, 118));
	const ins = easeInOut(range(f, 118, 142));
	const shut = easeInOut(range(f, 154, 170));
	const ajar = easeOut(range(f, 32, 42)) * (1 - easeInOut(range(f, 58, 68)));
	const zdoor = pull * (1 - shut);
	const at = {x: 420, y: 560, s: 2.05};
	const hx = f < 72 ? mix(500, HF[0], go) - ajar * 26 : mix(HF[0], HZ[0], rise) - zdoor * 84;
	const hy = f < 72 ? mix(1130, HF[1], go) : mix(HF[1], HZ[1], rise);
	const rel = easeInOut(range(f, 172, 186));
	const lx = mix(300, 742, ins);
	const ly = mix(1080, 640, ins) - Math.sin(ins * Math.PI) * 40;
	const glance = caught * (1 - range(f, 76, 86));
	const base: Pose = {...POSES.ayakta, view: mix(24, 10, glance), lean: 3 + ins * (1 - shut) * 5, head: {yaw: mix(14, -34, glance), pitch: mix(2, -8, rise * (1 - rel)), roll: glance * -5 + rel * 6}, shrug: glance * 7};
	const P = reach(MERT, at, base, {
		l: {p: [mix(hx, 560, rel), mix(hy, 880 + Math.sin(f / 7) * 8, rel)], z: 100, hand: rel > 0.5 ? 'open' : 'fist', pole: [0.9, 0.6, -0.4], dir: rel > 0.5 ? [0.1, -1, 0.1] : undefined},
		r: {p: [mix(lx - 40, 230, easeInOut(range(f, 146, 160))), mix(ly + 46, 1210, easeInOut(range(f, 146, 160)))], z: 110, hand: 'open', pole: [0.8, 0.6, -0.5], dir: ins > 0.1 && f < 150 ? [-0.8, -0.3, 0.6] : [-0.6, 0.5, 0.6]},
	});
	const mE: Expression = f < 46 ? {...PLEASED, look: [1.6, 0.4]} : f < 78 ? {name: 'Yakalandı', eyeOpen: 1.25, look: [-2.4, 0.2], brows: [-5, -5, 0, -2], mouth: 'side'} : f < 150 ? {...PLEASED, look: [1.6, -0.6]} : {...SMILE, look: [0, 0]};
	const ok = easeOut(range(f, 108, 120));
	const nod = Math.sin(range(f, 112, 140) * Math.PI * 4) * 7;
	const cE: Expression = f < 100 ? {...FLAT, look: [2, 0], brows: [mix(-3, -8, caught), 0, 2, 0]} : {...SMILE, look: [f < 168 ? 2 : 0, 0]};
	const cough = f > 40 && f < 56 ? Math.sin((f - 40) * 0.8) * 5 : 0;
	return (
		<AbsoluteFill>
		<Cam z={1.02 + 0.02 * range(f, 0, 200)} cx={540} cy={900}>
			<Kitchen />
			<Layer>
				<rect x={632} y={380} width={520} height={1240} rx={26} fill="#c4d2db" />
				{/* buzluk içi */}
				<rect x={654} y={402} width={500} height={372} rx={14} fill="#eaf7ff" /><rect x={654} y={726} width={500} height={14} fill="#b9d8ea" />
				{Array.from({length: 9}, (_, i) => <path key={i} d={`M${660 + i * 52} 402 l46 0 l-22 ${40 + rnd(i) * 50} Z`} fill="#fff" />)}
				<rect x={960} y={600} width={150} height={126} rx={12} fill="#5fa35a" />
				{f >= 142 ? <SlicedLoaf uid="sn2" x={lx + 70} y={672} s={0.58} open={[1, 1, 1, 1]} gap={18} /> : null}
				<rect x={654} y={810} width={500} height={780} rx={14} fill="#dbeaf4" />
				<rect x={654} y={1000} width={500} height={12} fill="#a9c6d8" /><circle cx={720} cy={960} r={38} fill="#d9473a" />
			</Layer>
			{/* kapılar: menteşe sağda */}
			<AbsoluteFill style={{perspective: 1700, perspectiveOrigin: '40% 45%'}}>
				{[{y: 384, h: 400, o: zdoor * 78, k: 640}, {y: 796, h: 820, o: ajar * 12, k: 1010}].map((d) => (
					<div key={d.y} style={{position: 'absolute', left: 634, top: d.y, width: 516, height: d.h, transformOrigin: '100% 50%', transform: `rotateY(${d.o}deg)`, borderRadius: 24, background: 'linear-gradient(100deg,#fbfdfe,#d3dfe7)', boxShadow: 'inset 0 0 0 4px #b3c4cf'}}>
						<div style={{position: 'absolute', left: 20, top: d.k - d.y - 90, width: 22, height: 180, borderRadius: 11, background: '#8296a3'}} />
						{d.y === 384 ? <div style={{position: 'absolute', left: 150, top: 120, fontFamily: SANS, fontWeight: 900, fontSize: 110, color: '#9fc4dc'}}>❄</div> : null}
					</div>
				))}
			</AbsoluteFill>
			{zdoor > 0.2 ? <Layer blur={22} opacity={zdoor}>{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={700 + i * 60 - ((f * 2 + i * 30) % 120)} cy={790 + ((f * 2 + i * 40) % 130)} rx={130} ry={44} fill="#fff" opacity={0.45} />)}</Layer> : null}
			<Actor c={CAN} pose={{...ARMS, view: 26, bend: cough * 0.4, head: {pitch: 2 + nod * ok, yaw: 16, roll: 5 * caught * (1 - ok)}}} expr={cE} blink={blinkAt(f, 20, 66, 128, 190)} x={128} y={690 + cough + Math.sin(f / 15) * 2} s={1.8} rim="rgba(255,225,180,0.6)" />
			<Actor c={MERT} pose={P.pose} expr={mE} blink={blinkAt(f, 12, 58, 100, 176, 210)} x={at.x} y={at.y + Math.sin(f / 17) * 2} s={at.s} rim="rgba(255,225,180,0.6)" />
			{f < 142 ? <Layer><SlicedLoaf uid="sn" x={lx + 40 * (1 - ins) + 70 * ins} y={ly} s={mix(0.72, 0.58, ins)} rot={mix(-10, 0, ins)} open={[1, 1, 1, 1]} gap={18} /></Layer> : null}
		</Cam>
			<div style={{position: 'absolute', left: 250, top: 1176, width: 580, height: 156, borderRadius: 40, background: 'rgba(28,16,10,0.66)', opacity: range(f, 44, 54)}} />
		</AbsoluteFill>
	);
};
