// Çiğ tavuk ve çapraz bulaşma · sahneler. Kareler sahne içi yereldir; konuşma anları timing.ts'e göre.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {blinkAt, Cam, mix, Pill, pop} from '../BlindSpot/Shots';
import {Kitchen, Txt} from '../Bread/Hooks';
import {CharacterSpec, Expression} from '../Cast/characters';
import {V2} from '../Cast/geom';
import {CAN, MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {Pose, POSES} from '../Cast/poses';
import {reach, Reach} from '../Cast/reach';
import {Actor, easeIn, easeInOut, easeOut, Layer, range} from '../EvGenci/props';
import {SANS} from '../Kit/Look';
import {impulse} from '../Kit/Scenes';
import {BigHand as El, DUZ, HandAt, lift} from '../RingFinger/hand';
import {Kadraj, Kesme} from '../YeniYil/Shots';
import {Tabela, Ust, Yuz} from './Hooks';
import {Blob, Counter, IZ, Print, RawBird, Salad} from './parts';

const E = (name: string, eyeOpen: number, look: [number, number], brows: [number, number, number, number], mouth: Expression['mouth']): Expression => ({name, eyeOpen, look, brows, mouth});
const SOK = E('Şok', 1.25, [1.4, 0.6], [-6, -6, 2, 0], 'o');
const RAHAT = E('Rahat', 0.95, [0.6, 1.2], [-2, -2, 0.6, 0], 'smile');
const GURUR = E('Gurur', 0.72, [0, 0.2], [-5, -2, 0, 0], 'smile');
const DONUK = E('Donuk', 1.3, [-1.6, 1.8], [-7, -7, 3, -1], 'side');
const RIM = 'rgba(255,225,180,0.55)';
const MOR = 'rgba(170,130,255,0.9)';
const PARLA = 'drop-shadow(0 0 16px rgba(157,255,60,0.95))';
const TEZ = 1330;

// ---------------------------------------------------------------- ortak: mutfak
const Dolap: React.FC<{dark?: boolean}> = ({dark}) => (
	<g>
		<rect x={690} y={520} width={420} height={820} rx={26} fill={dark ? '#4a3a92' : '#e9eef0'} /><rect x={690} y={820} width={420} height={10} fill={dark ? '#1c1244' : '#aeb9be'} />
		<rect x={690} y={520} width={24} height={820} rx={12} fill={dark ? '#5a49a8' : '#fff'} opacity={0.6} />
		<rect x={722} y={610} width={26} height={170} rx={13} fill={dark ? '#8f7fe0' : '#93a2a9'} /><rect x={722} y={870} width={26} height={230} rx={13} fill={dark ? '#8f7fe0' : '#93a2a9'} />
	</g>
);
const Oda: React.FC<{dark?: boolean; dolap?: boolean}> = ({dark, dolap = true}) => (
	<>
		<Kitchen night={dark} blur={5} />
		{dark ? <AbsoluteFill style={{background: 'rgba(34,14,92,0.78)'}} /> : null}
		{dolap ? <Layer><Dolap dark={dark} /></Layer> : null}
	</>
);
const GECE: React.CSSProperties = {filter: 'saturate(0.6) brightness(0.68) hue-rotate(-16deg)'};
/** Mert'in eli: kol rengi kıyafetiyle aynı */
const BigHand: React.FC<React.ComponentProps<typeof El>> = (p) => <El sleeve="#2f7f6c" sleeveSh="#1d5a4b" {...p} />;
type Iz = {x: number; y: number; s: number; rot: number; flip?: boolean};
/** k(i): i'nci izin yanma karesi */
const Izler: React.FC<{f: number; p: Iz[]; k: (i: number) => number}> = ({f, p, k}) => (
	<Layer filter={PARLA}>{p.map((q, i) => { const a = pop(f, k(i)); return a ? <Print key={i} {...q} s={q.s * a} o={0.88 + 0.12 * Math.sin(f / 5 + i * 1.7)} /> : null; })}</Layer>
);
/** Gövde tezgâhın arkasında, eller yiyeceklerin önünde: aynı karakter el çevresinden kırpılıp üste çizilir */
const Eller: React.FC<{at: V2[]; children: React.ReactNode; glow?: boolean; r?: number}> = ({at, children, glow, r = 92}) => (
	<>{at.map((h, i) => (
		<AbsoluteFill key={i} style={{filter: glow ? `drop-shadow(0 0 5px ${IZ}) drop-shadow(0 0 20px ${IZ})` : undefined}}>
			<AbsoluteFill style={{clipPath: `ellipse(${r}px ${r * 1.2}px at ${h[0]}px ${h[1] + 24}px)`}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	))}</>
);
/** Kolun tamamı yiyeceğin önünde: gövdeye taşmayan çokgenle kırpılır */
const Kirp: React.FC<{d: string; children: React.ReactNode}> = ({d, children}) => <AbsoluteFill style={{clipPath: `polygon(${d})`}}>{children}</AbsoluteFill>;
const Simsek: React.FC<{f: number; at: number}> = ({f, at}) => { const a = 1 - (f - at) / 5; return f >= at && a > 0 ? <AbsoluteFill style={{background: '#05020f', opacity: a}} /> : null; };
const kur = (c: CharacterSpec, at: {x: number; y: number; s: number}, pose: Pose, to: {r?: Reach; l?: Reach}) => reach(c, at, pose, to);

// ---------------------------------------------------------------- 1 · çiğ tavuğa dokundun
export const TEMIZ = 44, KARAR = 90;
const IZ1: Iz[] = [
	{x: 740, y: 985, s: 0.95, rot: 5}, {x: 738, y: 700, s: 0.95, rot: -6}, {x: 905, y: 620, s: 0.8, rot: -24}, {x: 960, y: 1180, s: 1.05, rot: 18, flip: true},
	{x: 800, y: 1312, s: 0.72, rot: -14}, {x: 614, y: 1366, s: 0.6, rot: 76}, {x: 300, y: 1262, s: 0.85, rot: -16}, {x: 230, y: 1560, s: 0.95, rot: -20}, {x: 640, y: 1530, s: 0.95, rot: 26, flip: true},
];
const LEKE: [number, number, number][] = [[500, 1290, 8], [655, 1420, 10], [1010, 900, 12], [880, 800, 9], [330, 1470, 13], [120, 1420, 10], [560, 1440, 8], [920, 1440, 14]];
const M1 = {x: 360, y: 610, s: 1.55};
const Acilis: React.FC<{f: number; yan: (i: number) => number}> = ({f, yan}) => {
	const tara = Math.sin(f / 13);
	const M = kur(MERT, M1, {...POSES.ayakta, view: 30 + tara * 4, lean: -5 - impulse(f, 0) * 3, head: {pitch: 2 + tara * 4, yaw: 12 + tara * 6, roll: tara * 2}, shrug: 2 + 2 * Math.sin(f / 6)}, {l: {p: [560, 1010 + tara * 26], z: 90, hand: 'fist', pole: [0.6, 0.9, -0.4]}});
	const [lx, ly] = M.l;
	const aci = tara * 13;
	return (
		<>
			<Oda dark />
			<Actor c={MERT} pose={M.pose} expr={SOK} blink={blinkAt(f, 33, 130)} talk={0.2 + 0.2 * Math.sin(f / 4)} x={M1.x} y={M1.y} s={M1.s} rim={MOR} />
			<Layer>
				<defs><linearGradient id="uv1" x1="0" x2="1"><stop offset="0" stopColor="#c9a6ff" stopOpacity="0.75" /><stop offset="1" stopColor="#8a5cff" stopOpacity="0.05" /></linearGradient></defs>
				<g transform={`translate(${lx} ${ly}) rotate(${-6 + aci})`}>
					<path d="M66 -30 L760 -350 L760 350 L66 30 Z" fill="url(#uv1)" />
					<rect x={-78} y={-19} width={112} height={38} rx={12} fill="#22203a" /><path d="M34 -19 L68 -34 L68 34 L34 19 Z" fill="#3b3860" /><ellipse cx={68} cy={0} rx={9} ry={34} fill="#efe3ff" />
				</g>
			</Layer>
			<Eller at={[M.l]} r={34}><Actor c={MERT} pose={M.pose} expr={SOK} x={M1.x} y={M1.y} s={M1.s} /></Eller>
			<Layer>
				<Counter y={TEZ} dark />
				<g style={GECE}><Salad x={800} y={1372} s={0.86} part="back" /><Salad x={800} y={1372} s={0.86} part="front" /></g>
				<g style={{filter: 'saturate(0.8) brightness(0.86) hue-rotate(-14deg)'}}><RawBird x={318} y={1348} /></g>
			</Layer>
			<Izler f={f} p={IZ1} k={yan} />
			<Layer filter={PARLA}>{LEKE.map(([x, y, r], i) => { const a = f >= yan(i + 1) ? 1 : 0; return a ? <Blob key={i} x={x} y={y} r={r} o={0.7 + 0.3 * Math.sin(f / 6 + i)} /> : null; })}</Layer>
		</>
	);
};
const Aydinlik: React.FC<{f: number}> = ({f}) => {
	const pat = Math.abs(Math.sin(f / 5));
	const M = kur(MERT, M1, {...POSES.ayakta, view: 12, lean: 4, head: {pitch: 6, yaw: -6 + f * 0.2, roll: Math.sin(f / 9) * 3}}, {r: {p: [236, 1176 - pat * 34], z: 100, hand: 'open', pole: [0.9, 0.3, -0.5]}});
	const m = <Actor c={MERT} pose={M.pose} expr={RAHAT} blink={blinkAt(f, 18)} x={M1.x} y={M1.y} s={M1.s} rim={RIM} />;
	return (
		<>
			<Oda />{m}
			<Layer><Counter y={TEZ} /><Salad x={800} y={1372} s={0.86} part="back" /><Salad x={800} y={1372} s={0.86} part="front" /><RawBird x={318} y={1348} /></Layer>
			<Kirp d="0px 900px, 300px 900px, 300px 1110px, 252px 1168px, 252px 1300px, 0px 1300px">{m}</Kirp>
			<Layer>{[[760, 640], [1010, 990], [890, 1210], [560, 1350]].map(([x, y], i) => { const a = Math.max(0, Math.sin((f - i * 6) / 7)); return <path key={i} d="M0 -30 Q4 -4 30 0 Q4 4 0 30 Q-4 4 -30 0 Q-4 -4 0 -30 Z" transform={`translate(${x} ${y}) scale(${a})`} fill="#fff" />; })}</Layer>
		</>
	);
};
const ISIK_PLAN: Kesme[] = [[KARAR, 114, 1.9, 790, 850, 900, 2.02], [114, 136, 1.95, 780, 1270, 1000, 2.05]];
export const Isik: React.FC<{cover?: boolean}> = ({cover}) => {
	const f = useCurrentFrame();
	resetIds('ilk');
	const temiz = f >= TEMIZ && f < KARAR;
	return (
		<AbsoluteFill style={{background: '#150d33'}}>
			<Kadraj f={f} plan={ISIK_PLAN}><Cam z={1.0 + (f < TEMIZ ? f * 0.0012 : temiz ? 0.05 + (f - TEMIZ) * 0.001 : 0)} cx={560} cy={1100}>
				{temiz ? <Aydinlik f={f - TEMIZ} /> : <Acilis f={f} yan={f < TEMIZ ? () => -99 : (i) => KARAR + 4 + [0, 5, 10, 16, 27, 32, 40, 44, 48][i]} />}
			</Cam></Kadraj>
			<Simsek f={f} at={KARAR} />
			<Ust c={temiz ? '40,18,8' : '12,6,34'} />
			{cover || f >= KARAR ? null : temiz ? <Txt top={196} a="TERTEMİZ" b="GÖRÜNÜYOR" size={120} /> : <Txt top={196} a="ÇİĞ TAVUĞA DOKUNDUN" b="MUTFAĞIN BU HALDE" size={78} accent={IZ} />}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 2 · Can yıkamadı
export const Musluk: React.FC<{x: number; y: number; s?: number; su?: number; f?: number; kol?: number}> = ({x, y, s = 1, su = 0, f = 0, kol = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{su > 0 ? <><path d={`M150 ${mix(10, -520, su)} C${150 + Math.sin(f / 2) * 3} ${mix(10, -300, su)} 152 ${mix(10, -200, su)} ${150 + Math.sin(f / 3) * 4} 10 L196 10 C198 ${mix(10, -200, su)} 196 ${mix(10, -300, su)} 196 ${mix(10, -520, su)} Z`} fill="#8fd6f5" opacity={0.9} /><path d={`M162 ${mix(10, -510, su)} V0`} stroke="#fff" strokeWidth={7} opacity={0.7} /></> : null}
		<path d="M0 0 L0 -560 C0 -720 177 -720 177 -580 L177 -520" fill="none" stroke="#6f7c8e" strokeWidth={76} /><path d="M-7 0 L-7 -560 C-7 -712 170 -712 170 -580 L170 -520" fill="none" stroke="#dfe8f0" strokeWidth={50} />
		<rect x={-78} y={-34} width={156} height={44} rx={14} fill="#aab6c4" />
		<g transform={`translate(-30 -330) rotate(${kol})`}><rect x={-112} y={-17} width={112} height={34} rx={17} fill="#aab6c4" /><circle cx={-112} cy={0} r={28} fill="#d8433f" /><circle cx={-120} cy={-9} r={8} fill="#ff9c86" /></g>
	</g>
);
export const DIYOR = 78, KARA2 = 115, NASIL = 163;
const CAN_PLAN: Kesme[] = [[40, DIYOR, 1.5, 575, 760, 820, 1.58], [KARA2 + 2, 143, 1.75, 330, 1230, 960, 1.9], [NASIL, 202, 1.85, 575, 760, 900, 2.05]];
export const CanSahne: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const dark = f >= KARA2;
	const at = {x: 575, y: 520, s: 2.15};
	const soz = f < DIYOR;
	const g = easeInOut(range(f, DIYOR + 2, DIYOR + 18));
	const sal = soz ? Math.sin(f / 4.2) : 0;
	const kar = dark ? 0 : Math.sin(f / 3.4);
	const pose: Pose = {...POSES.ayakta, view: -8 + sal * 5, lean: 3 + g * 3, shrug: soz ? 4 + 4 * Math.max(0, sal) : 0, head: {pitch: soz ? -4 : 3 + g * 3, yaw: soz ? sal * 13 : -8 * g, roll: soz ? sal * 3 : 0}};
	const C = kur(CAN, at, pose, soz
		? {r: {p: [308 - sal * 34, 1010 - Math.abs(sal) * 14], z: 130, hand: 'open', pole: [0.9, 0.5, -0.4], dir: [0.35, -0.8, 0.5]}, l: {p: [842 - sal * 34, 1010 - Math.abs(sal) * 14], z: 130, hand: 'open', pole: [0.9, 0.5, -0.4], dir: [0.35, -0.8, 0.5]}}
		: {r: {p: [mix(610, 276, g) + kar * 12 * g, mix(1050, 1165, g) - Math.sin(g * Math.PI) * 70 + kar * 9 * g], z: 125, hand: 'open', pole: [0.9, 0.3, -0.5]}, l: {p: [848, 1172], z: 110, hand: 'open', pole: [0.9, 0.3, -0.5]}});
	const can = <Actor c={CAN} pose={C.pose} expr={dark ? DONUK : GURUR} talk={soz ? 0.35 + 0.35 * Math.sin(f / 2) : 0} blink={dark ? blinkAt(f, 158, 170, 176) : blinkAt(f, 28, 92)} x={at.x} y={at.y} s={at.s} rim={dark ? 'rgba(157,255,60,0.55)' : RIM} />;
	const st = dark ? GECE : undefined;
	return (
		<AbsoluteFill style={{background: '#150d33'}}>
			<Kadraj f={f} plan={CAN_PLAN}><Cam z={1 + f * 0.0004}>
				<Oda dark={dark} dolap={false} />
				{can}
				<Layer><Counter y={TEZ} dark={dark} /><g style={st}><Salad x={262} y={1384} s={1.12} part="back" /><RawBird x={812} y={1352} s={0.95} /></g></Layer>
				{soz ? null : <><Kirp d="0px 780px, 392px 780px, 392px 1300px, 0px 1300px">{can}</Kirp><Eller at={g > 0.8 ? [[C.r[0], C.r[1] + 30], C.l] : [C.l]} r={62} glow={dark}>{can}</Eller></>}
				<Layer><g style={st}><Salad x={262} y={1384} s={1.12} part="front" /></g></Layer>
				{dark ? <>
					<Izler f={f} p={[{x: 250, y: 1306, s: 0.78, rot: -12}, {x: 548, y: 1366, s: 0.66, rot: -72}, {x: 700, y: 1560, s: 1, rot: 14, flip: true}, {x: 390, y: 1290, s: 0.55, rot: 20}]} k={(i) => KARA2 + 3 + i * 5} />
					<Layer filter={PARLA}>{[[418, 1196, 11], [120, 1206, 12], [370, 1160, 10], [172, 1150, 13], [230, 1120, 9], [330, 1130, 12], [470, 1356, 10], [640, 1372, 9], [930, 1226, 11], [740, 1240, 9]].map(([x, y, r], i) => f > KARA2 + 4 + i * 2 ? <Blob key={i} x={x} y={y + Math.sin(f / 7 + i) * 3} r={r} /> : null)}</Layer>
				</> : null}
			</Cam></Kadraj>
			<Simsek f={f} at={KARA2} />
			<Ust c={dark ? '12,6,34' : '40,18,8'} />
			{f >= DIYOR + 2 && f < KARA2 ? <Pill y={250} t="YIKAMADI ✓" bg="#7fe0a0" size={70} a={pop(f, DIYOR + 2)} /> : null}
			{f >= 143 && f < NASIL ? <Pill y={250} t="YİNE BULAŞTI" bg={IZ} size={70} a={pop(f, 143)} /> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 3 · deney
const Istasyon: React.FC<{x: number; y: number; f: number; i: number}> = ({x, y, f, i}) => {
	const t = 0.5 + 0.5 * Math.sin(f / (7 + (i % 3)) + i * 1.9);
	const h: V2 = [mix(-92, 88, t), -92 - Math.sin(t * Math.PI) * 14];
	const renk = ['#d8665a', '#4f8fc9', '#e0a63a', '#5aa77c', '#8a6bc2', '#d77fa6'][i % 6];
	const sac = ['#2a1a14', '#6b3f1f', '#1d1a22', '#a06a34'][i % 4];
	return (
		<g transform={`translate(${x} ${y})`}>
			<rect x={-190} y={-186} width={380} height={140} rx={12} fill="#f3ece0" /><rect x={-190} y={-60} width={380} height={16} rx={6} fill="#b9ad98" />
			<rect x={-160} y={-164} width={128} height={86} rx={8} fill="#cf9a60" /><path d="M-136 -120 C-140 -152 -78 -158 -62 -128 C-46 -100 -82 -88 -104 -92 C-124 -92 -134 -100 -136 -120 Z" fill="#f7c4ae" stroke="#cf8a74" strokeWidth={4} />
			<circle cx={88} cy={-120} r={48} fill="#dfe8ec" /><circle cx={88} cy={-120} r={37} fill="#5fae3b" />{[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={88 + Math.cos(k * 1.3) * 19} cy={-120 + Math.sin(k * 1.3) * 19} r={11} fill={k % 2 ? '#e0402f' : '#8ed05a'} />)}
			<g><path d={`M-58 8 L${h[0]} ${h[1]}`} stroke={renk} strokeWidth={30} strokeLinecap="round" /><path d={`M58 8 L${mix(h[0], 90, 0.7)} -84`} stroke={renk} strokeWidth={30} strokeLinecap="round" /><circle cx={h[0]} cy={h[1]} r={17} fill="#eab58f" /><circle cx={mix(h[0], 90, 0.7)} cy={-86} r={17} fill="#eab58f" /></g>
			<ellipse cx={0} cy={16} rx={88} ry={44} fill={renk} /><circle cx={0} cy={2} r={43} fill={sac} /><path d="M-22 -20 Q0 -40 24 -18" stroke="#fff" strokeWidth={5} opacity={0.18} fill="none" strokeLinecap="round" />
		</g>
	);
};
const UYARI = 101, YIKA = 155, YIKAMA = 257;
const Marul: React.FC<{x: number; y: number; s: number; f: number; gel: number; yan?: number}> = ({x, y, s, f, gel, yan = 1e9}) => {
	const a = pop(f, gel);
	const g = f >= yan;
	return a ? <g transform={`translate(${x} ${y - Math.max(0, impulse(f, yan)) * 40}) scale(${a})`}>
		<g style={g ? {filter: PARLA} : undefined}>{g ? <ellipse cx={0} cy={-110 * s} rx={190 * s} ry={130 * s} fill={IZ} opacity={0.28 + 0.08 * Math.sin(f / 5)} /> : null}<Salad x={0} y={0} s={s} part="back" /><Salad x={0} y={0} s={s} part="front" /></g>
		{g ? <g style={{filter: PARLA}}><Print x={0} y={-68 * s} s={s * 0.95} rot={-8} /><Blob x={-80 * s} y={-190 * s} r={14 * s} /><Blob x={70 * s} y={-200 * s} r={12 * s} /><Blob x={10 * s} y={-235 * s} r={11 * s} /></g> : null}
	</g> : null;
};
const Baslik: React.FC<{y: number; t: string; yuzde: string; f: number; at: number; yan: number; renk: string}> = ({y, t, yuzde, f, at, yan, renk}) => (
	<>
		<div style={{position: 'absolute', left: 60, top: y, fontFamily: SANS, fontWeight: 900, fontSize: 62, color: '#14202c', background: renk, padding: '8px 28px', borderRadius: 14, transform: `scale(${pop(f, at)})`, transformOrigin: '0 50%'}}>{t}</div>
		<div style={{position: 'absolute', right: 70, top: y - 22, fontFamily: SANS, fontWeight: 900, fontSize: 116, lineHeight: 1, color: IZ, transform: `scale(${pop(f, yan)})`, transformOrigin: '100% 50%', textShadow: '0 5px 0 rgba(0,0,0,.4)'}}>{yuzde}</div>
	</>
);
export const YAN1 = 198, YAN2 = 324;
const TABLO_PLAN: Kesme[] = [[YAN1 - 1, 228, 1.6, 460, 700, 960, 1.7], [YAN2 - 4, 341, 1.5, 540, 1240, 960, 1.6]];
export const Deney: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	if (f < UYARI) {
		const z = f < 42 ? mix(2.5, 2.2, f / 42) : mix(1.5, 0.86, easeOut(range(f, 42, UYARI)));
		return (
			<AbsoluteFill style={{background: '#c9b79d'}}>
				<Cam z={z} cx={540} cy={900}><Layer>
					{Array.from({length: 20}, (_, i) => <path key={i} d={`M-400 ${i * 130 - 300} H1500 M${i * 130 - 600} -400 V2400`} stroke="#b7a488" strokeWidth={5} />)}
					{Array.from({length: 35}, (_, i) => <Istasyon key={i} x={540 + ((i % 5) - 2) * 440} y={960 + (Math.floor(i / 5) - 3) * 330} f={f} i={i} />)}
				</Layer></Cam>
				{f >= 46 ? <Pill y={236} t="300 KİŞİ" bg="#ffd23f" size={92} a={pop(f, 46)} /> : null}
				{f >= 58 ? <div style={{position: 'absolute', top: 384, width: 1080, textAlign: 'center'}}><span style={{fontFamily: SANS, fontWeight: 700, fontSize: 32, color: '#fff', background: 'rgba(20,32,44,.82)', padding: '8px 22px', borderRadius: 10}}>Shumaker ve ark., 2022 · J. Food Protection</span></div> : null}
			</AbsoluteFill>
		);
	}
	if (f < YIKA) {
		const c = easeIn(range(f, UYARI + 20, UYARI + 36));
		return (
			<AbsoluteFill style={{background: '#86b5b8'}}>
				<Cam z={1 + (f - UYARI) * 0.0014}>
					<Layer>
						{Array.from({length: 40}, (_, i) => <rect key={i} x={(i % 5) * 222 - 10} y={Math.floor(i / 5) * 246} width={210} height={234} rx={8} fill={i % 2 ? '#9cc7ca' : '#93c0c3'} />)}
						<rect x={236} y={520} width={608} height={760} rx={14} fill="none" stroke="#fff" strokeWidth={8} strokeDasharray="26 20" opacity={range(c, 0.3, 0.9)} />
						<g transform={`translate(${c * 900} ${-c * 420}) rotate(${c * 38 + Math.sin(f / 5) * (1 - c) * 1.2} 540 520)`}>
							<rect x={230} y={516} width={620} height={770} rx={18} fill="#fff8ea" stroke="#d8433f" strokeWidth={22} />
							<g transform="translate(-10 0)"><RawBird x={540} y={960} s={0.95} board={false} /></g>
							<circle cx={540} cy={860} r={226} fill="none" stroke="#d8433f" strokeWidth={34} /><path d="M382 700 L698 1020" stroke="#d8433f" strokeWidth={34} />
							<text x={540} y={1216} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={96} fill="#d8433f">YIKAMAYIN</text>
							<circle cx={540} cy={545} r={16} fill="#8a939c" />
						</g>
					</Layer>
				</Cam>
				{f >= UYARI + 32 ? <Pill y={820} t="UYARI YOK" bg="#fff" size={96} a={pop(f, UYARI + 32)} /> : null}
			</AbsoluteFill>
		);
	}
	const yakin = TABLO_PLAN.some(([a, b]) => f >= a && f < b);
	const in_ = easeInOut(range(f, YIKAMA - 6, YIKAMA + 4));
	return (
		<AbsoluteFill style={{background: '#2b5570'}}>
			<Kadraj f={f} plan={TABLO_PLAN}><Cam dy={yakin ? 0 : mix(300, 0, in_)}>
				<Layer>
					<rect y={-400} width={1080} height={1280} fill="#2b5570" /><rect y={760} width={1080} height={120} fill="#1f3f55" /><rect y={880} width={1080} height={1240} fill="#6d4a35" /><rect y={1330} width={1080} height={790} fill="#54371f" />
					<rect y={874} width={1080} height={12} fill="#fff" opacity={0.7} />
					{[0, 1, 2, 3].map((i) => <Marul key={i} x={150 + i * 260} y={784} s={0.6} f={f} gel={YIKA + i * 3} yan={i === 1 ? YAN1 : undefined} />)}
					{[0, 1, 2].map((i) => <Marul key={i} x={205 + i * 335} y={1350} s={0.78} f={f} gel={YIKAMA + i * 4} yan={i === 1 ? YAN2 : undefined} />)}
					{f < YAN1 && !yakin ? <g transform={`translate(840 540) scale(${pop(f, YIKA)})`}><RawBird x={18} y={0} s={0.42} board={false} /><Musluk x={-52} y={14} s={0.33} su={1} f={f} /></g> : null}
					{f >= YIKAMA && f < YAN2 && !yakin ? <g transform={`translate(860 1040) scale(${pop(f, YIKAMA)})`}><RawBird x={0} y={0} s={0.48} board={false} /></g> : null}
				</Layer>
				{yakin ? null : <><Baslik y={420} t="YIKAYANLAR" yuzde="%26" f={f} at={YIKA} yan={YAN1 + 4} renk="#8fd6f5" /><Baslik y={930} t="YIKAMAYANLAR" yuzde="%31" f={f} at={YIKAMA} yan={YAN2 + 4} renk="#ffd23f" /></>}
			</Cam></Kadraj>
			{yakin ? <><Ust c="12,24,44" /><Txt top={196} a={f < YIKAMA ? 'YIKAYANLAR' : 'YIKAMAYANLAR'} b={f < YIKAMA ? '%26' : '%31'} size={108} accent={IZ} /></> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 4 · teşhis sırası
export const DONUS = 46;
const SUCLU_PLAN: Kesme[] = [[18, DONUS, 1.45, 240, 1100, 960, 1.52], [70, 104, 1.6, 850, 1130, 960, 1.72]];
export const Suclu: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const d = easeInOut(range(f, DONUS, DONUS + 9));
	const kac = easeIn(range(f, 108, 134));
	const titre = f < DONUS ? Math.sin(f * 2.1) * 5 : 0;
	const yakala = f >= DONUS + 6;
	const el: HandAt = {x: 850 + kac * 520, y: 1420 - Math.abs(Math.sin(f / 2.6)) * 46 * range(f, 106, 110) - Math.max(0, impulse(f, DONUS + 6)) * 60, L: 640, elev: 90, pitch: 0, def: lift(DUZ, [0, 0, 0, 0, 0])};
	const sal = f < DONUS ? Math.sin(f / 6) * 3.5 : 0;
	const ix = mix(21, 79, d);
	return (
		<AbsoluteFill style={{background: '#8e97a8'}}>
			<Kadraj f={f} plan={SUCLU_PLAN}>
				<Layer>
					{Array.from({length: 8}, (_, i) => <g key={i}><rect y={560 + i * 118} width={1080} height={i % 2 ? 4 : 9} fill="#4a5266" opacity={0.55} /></g>)}
					<rect y={1500} width={1080} height={420} fill="#3b4152" /><rect y={1500} width={1080} height={12} fill="#c3cad8" />
					{[195, 520, 850 + kac * 520].map((x, i) => <ellipse key={i} cx={x} cy={1530} rx={150} ry={24} fill="#151823" opacity={0.5} />)}
					<g transform={`translate(${titre} 0)`}><Musluk x={195} y={1518} s={1} kol={f < DONUS ? Math.sin(f / 2) * 6 : 0} /><Yuz x={190} y={1130} s={0.86} mood={f < DONUS + 8 ? 'korku' : 'rahat'} />
						{f < DONUS ? [0, 1].map((i) => { const t = ((f + i * 9) % 18) / 18; return <path key={i} d="M0 -30 C20 0 22 20 0 24 C-22 20 -20 0 0 -30 Z" transform={`translate(366 ${1030 + t * 260}) scale(${1 - t * 0.4})`} opacity={1 - t} fill="#5cc3f2" />; }) : null}</g>
					<g transform={`translate(20 ${Math.sin(f / 7) * 3})`}><RawBird x={530} y={1500} s={0.74} board={false} /></g><Yuz x={520} y={1418 + Math.sin(f / 7) * 3} s={0.66} mood={f < DONUS + 8 ? 'uzgun' : 'rahat'} />
				</Layer>
				<Layer filter="drop-shadow(0 0 26px rgba(157,255,60,0.95))"><g transform={`rotate(${sal + kac * 14} ${el.x} 1500)`}><BigHand {...el} /></g></Layer>
				<Layer>
					<g transform={`rotate(${sal + kac * 14} ${el.x} 1500)`}><Yuz x={el.x + 8} y={el.y - 230} s={1.05} mood={yakala ? 'yakalandi' : 'islik'} /></g>
					{f < DONUS ? [0, 1].map((i) => { const t = ((f + i * 14) % 28) / 28; return <g key={i} transform={`translate(${920 + i * 30 + t * 60} ${1290 - t * 190}) rotate(${Math.sin(t * 6) * 14})`} fill="#fff" opacity={1 - t}><ellipse rx={17} ry={13} transform="rotate(-20)" /><rect x={11} y={-72} width={7} height={70} /><path d="M11 -72 q34 8 32 42 q-8 -22 -32 -22 Z" /></g>; }) : null}
				</Layer>
				<AbsoluteFill style={{background: `radial-gradient(34% 32% at ${ix}% 61%, rgba(8,10,26,0) 0%, rgba(8,10,26,0) 62%, rgba(8,10,26,0.62) 100%)`}} />
				<Izler f={f} p={[{x: 640, y: 1740, s: 0.85, rot: 78}, {x: 440, y: 1700, s: 0.85, rot: 98, flip: true}, {x: 240, y: 1760, s: 0.85, rot: 80}, {x: 860, y: 1700, s: 0.9, rot: 80}]} k={(i) => (i === 3 ? 114 : -9)} />
				{['MUSLUK', 'TAVUK'].map((t, i) => <Tabela key={t} x={[195, 520][i]} y={1560} t={t} />)}<Tabela x={850 + kac * 520} y={1560} t="EL" />
			</Kadraj>
			<Ust c="10,12,30" />
			{f < DONUS ? <Txt top={196} a="HERKES SUYU" b="SUÇLUYOR" size={116} /> : f >= DONUS + 8 ? <Txt top={196} a="PEKİ YA" b="ELİN?" size={140} accent={IZ} /> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 5 · tuzluk, dolap, telefon, salata
const Tuzluk: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-150 0 L-116 -330 L116 -330 L150 0 Z" fill="#eaf4fa" opacity={0.9} /><path d="M-138 -8 L-122 -170 L122 -170 L138 -8 Z" fill="#fff" /><path d="M-124 -326 Q-120 -470 0 -474 Q120 -470 124 -326 Z" fill="#b8c4cf" /><path d="M-90 -350 Q-86 -436 -20 -446" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" />{[-44, 0, 44].map((k) => <circle key={k} cx={k} cy={-438 + Math.abs(k) * 0.3} r={9} fill="#4b5560" />)}<text y={-62} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={72} fill="#7c8b99">TUZ</text></g>;
const Telefon: React.FC<{x: number; y: number; s?: number; rot?: number; on?: boolean}> = ({x, y, s = 1, rot = 0, on = true}) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><rect x={-190} y={-370} width={380} height={740} rx={52} fill="#14141c" /><rect x={-168} y={-346} width={336} height={692} rx={34} fill={on ? '#3f6fd8' : '#0a0a14'} />{on ? <><path d="M-168 60 Q-40 -60 60 60 T168 40 V312 Q168 346 134 346 H-134 Q-168 346 -168 312 Z" fill="#6fa0ff" /><text y={-180} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={104} fill="#fff">18:42</text></> : null}<rect x={-50} y={-330} width={100} height={24} rx={12} fill="#14141c" /></g>;
export const DOKUN = [0, 25, 49, 72];
export const Gez: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const i = f < DOKUN[1] ? 0 : f < DOKUN[2] ? 1 : f < DOKUN[3] ? 2 : 3;
	const t = f - DOKUN[i];
	const bg = ['#e8a24a', '#7fb3c4', '#d8665a', '#4f8f5a'][i];
	const hedef: V2 = [[540, 1070], [500, 1060], [540, 1020], [540, 1080]][i] as V2;
	const git = easeIn(range(t, 9, 20));
	const gel = easeOut(range(t, -3, 5));
	const at: HandAt = {x: hedef[0] + 30 + git * 60, y: hedef[1] + 190 + (1 - gel) * 620 + git * 1100, L: 620, elev: 82, pitch: 4, yaw: -4, def: lift(DUZ, [0, 0.1, 0.1, 0.1, 0.1])};
	return (
		<AbsoluteFill style={{background: bg}}>
			<Cam z={1.04 + t * 0.003 + Math.max(0, impulse(t, 5)) * 0.04} cx={hedef[0]} cy={hedef[1]} dx={impulse(t, 5) * 10}>
				<AbsoluteFill style={{background: 'radial-gradient(60% 40% at 50% 48%, rgba(255,255,255,.4), rgba(255,255,255,0) 100%)'}} />
				<Layer>
					{i === 0 ? <><rect y={1230} width={1080} height={700} fill="#8a5630" /><rect y={1230} width={1080} height={12} fill="#d39a66" /><ellipse cx={540} cy={1240} rx={210} ry={26} fill="#3a1d08" opacity={0.4} /><Tuzluk x={540 + impulse(t, 5) * 16} y={1240} s={1.5} /></> : null}
					{i === 1 ? <><rect x={250} y={-20} width={900} height={1960} fill="#eef3f5" /><rect x={250} y={-20} width={30} height={1960} fill="#fff" /><rect x={250} y={420} width={900} height={14} fill="#aeb9be" /><rect x={452} y={560} width={96} height={860} rx={48} fill="#8797a0" /><rect x={468} y={584} width={24} height={812} rx={12} fill="#c9d5da" /></> : null}
					{i === 2 ? <><rect width={1080} height={1920} fill="#8b4a3c" />{[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M0 ${k * 340 + 100} Q540 ${k * 340 + 60} 1080 ${k * 340 + 110}`} stroke="#743a2e" strokeWidth={6} fill="none" />)}<Telefon x={540} y={960} s={1.3} rot={-5} /></> : null}
					{i === 3 ? <><rect y={1330} width={1080} height={700} fill="#8a5630" /><Salad x={540} y={1400} s={2.1} part="back" /><Salad x={540} y={1400} s={2.1} part="front" /></> : null}
				</Layer>
				{t >= 5 ? <Layer filter="drop-shadow(0 0 22px rgba(120,230,30,1))"><Print x={hedef[0] + 8} y={hedef[1] + 10} s={2.7 * pop(t, 5)} rot={-4} />{Array.from({length: 7}, (_, k) => { const a = (k / 7) * 6.28; const r = 190 + easeOut(range(t, 5, 13)) * 170; return <Blob key={k} x={hedef[0] + Math.cos(a) * r} y={hedef[1] + Math.sin(a) * r} r={13 - (k % 3) * 3} />; })}</Layer> : null}
				<Layer filter={`drop-shadow(0 0 20px ${IZ})`}>{git < 1 ? <BigHand {...at} /> : null}</Layer>
			</Cam>
			<Pill y={236} t={['TUZLUK', 'DOLAP', 'TELEFON', 'SALATA!'][i]} bg={i === 3 ? IZ : '#fff'} size={i === 3 ? 110 : 84} a={pop(t, 3)} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 6 · çapraz bulaşma; musluk kapanır
export const KAPAT = 88, KOL = 113;
const DUGUM: V2[] = [[235, 740], [845, 740], [235, 1230], [845, 1230]];
const MUSLUK_PLAN: Kesme[] = [[KOL, 138, 2.1, 300, 860, 900, 2.25]];
export const Ad: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	if (f < 62) {
		const yol = (i: number) => range(f, 4 + i * 5, 14 + i * 5);
		return (
			<AbsoluteFill style={{background: 'radial-gradient(70% 50% at 50% 54%, #3a2a7a, #140c33)'}}>
				<Cam z={mix(1.12, 1, easeOut(range(f, 0, 40)))} cx={540} cy={1020}>
					<Layer filter={PARLA}>
						{[[0, 3], [1, 2], [0, 1], [2, 3], [0, 2], [1, 3]].map(([a, b], i) => { const k = easeInOut(yol(i)); const p = DUGUM[a], q = DUGUM[b]; const n = ((f + i * 7) % 26) / 26; return k > 0 ? <g key={i}><path d={`M${p[0]} ${p[1]} L${mix(p[0], q[0], k)} ${mix(p[1], q[1], k)}`} stroke={IZ} strokeWidth={i < 2 ? 15 : 7} opacity={i < 2 ? 1 : 0.5} strokeLinecap="round" />{k >= 1 ? <circle cx={mix(p[0], q[0], n)} cy={mix(p[1], q[1], n)} r={14} fill="#fff" /> : null}</g> : null; })}
					</Layer>
					<Layer>
						{DUGUM.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) scale(${pop(f, i * 3 - 2)})`}><circle r={150} fill={['#e8a24a', '#7fb3c4', '#d8665a', '#4f8f5a'][i]} stroke="#fff" strokeWidth={10} />{i === 0 ? <Tuzluk x={0} y={104} s={0.45} /> : i === 1 ? <g><rect x={-76} y={-104} width={152} height={208} rx={14} fill="#eef3f5" /><rect x={-76} y={-26} width={152} height={6} fill="#93a2a9" /><rect x={-58} y={-82} width={14} height={42} rx={7} fill="#93a2a9" /><rect x={-58} y={-4} width={14} height={62} rx={7} fill="#93a2a9" /></g> : i === 2 ? <Telefon x={0} y={0} s={0.3} /> : <g><Salad x={0} y={84} s={0.56} part="back" /><Salad x={0} y={84} s={0.56} part="front" /></g>}</g>)}
						<circle cx={540} cy={985} r={128 + Math.sin(f / 4) * 6} fill="#140c33" stroke={IZ} strokeWidth={12} />
					</Layer>
					<Layer filter={PARLA}><Print x={544} y={990} s={1.5 * pop(f, 1)} rot={0} /></Layer>
				</Cam>
				<Ust c="12,6,34" />
				{f >= 20 ? <Txt top={206} a="ÇAPRAZ" b="BULAŞMA" size={150 * pop(f, 20)} accent={IZ} /> : null}
			</AbsoluteFill>
		);
	}
	const t = f - 62;
	const kapan = easeInOut(range(f, KAPAT - 8, KAPAT));
	const cek = easeInOut(range(f, KAPAT + 4, KOL - 4));
	const at = {x: 800, y: 560, s: 1.9};
	const kolUc: V2 = [342 - 88 * Math.cos((kapan * 42 * Math.PI) / 180), 922 - 88 * Math.sin((kapan * 42 * Math.PI) / 180) + (1 - kapan) * 0];
	const M = kur(MERT, at, {...POSES.ayakta, view: -34, lean: 9 - cek * 7, head: {pitch: 6 - cek * 6, yaw: mix(-10, 8, cek), roll: Math.sin(f / 8) * 2}}, {r: {p: [mix(kolUc[0] + 16, 610, cek), mix(kolUc[1] - 18, 1080, cek)], z: 130, hand: cek > 0.3 ? 'open' : 'fist', pole: [0.6, 0.9, -0.3]}});
	const bitmedi = f >= KOL;
	return (
		<AbsoluteFill style={{background: '#d9b48a'}}>
			<Kadraj f={f} plan={MUSLUK_PLAN}><Cam z={1 + t * 0.0009} cx={420} cy={1000}>
				<Oda dolap={false} />
				<Actor c={MERT} pose={M.pose} expr={bitmedi ? E('Hmm', 1.2, [-2, 1.4], [-6, -3, 1, 0], 'o') : RAHAT} blink={blinkAt(f, 100, 145)} x={at.x} y={at.y} s={at.s} rim={RIM} />
				<Layer><Counter y={TEZ} />
					<path d="M250 1330 L880 1330 L850 1470 L290 1470 Z" fill="#8fa1ac" /><path d="M276 1346 L854 1346 L832 1452 L304 1452 Z" fill="#6f828e" />
					<g transform="translate(6 0)"><RawBird x={620} y={1420} s={0.72} board={false} /></g><path d="M290 1420 L850 1420 L846 1470 L296 1470 Z" fill="#c3d0d8" />
					<Musluk x={382} y={1330} s={1.16} su={1 - easeIn(range(f, KAPAT - 3, KAPAT + 4))} f={f} kol={kapan * 42} />
				</Layer>
				{cek < 0.5 ? <Eller at={[M.r]} r={78}><Actor c={MERT} pose={M.pose} expr={RAHAT} x={at.x} y={at.y} s={at.s} /></Eller> : null}
				{bitmedi ? <Izler f={f} p={[{x: 266, y: 870, s: 0.62, rot: -60}, {x: 384, y: 1090, s: 0.62, rot: 8}, {x: M.r[0], y: M.r[1], s: 0.7, rot: 200}, {x: 930, y: 1380, s: 0.8, rot: 20}]} k={(i) => KOL + 2 + i * 6} /> : null}
			</Cam></Kadraj>
			<Ust c="40,18,8" />
			{bitmedi ? <Txt top={200} a="AMA İŞ" b="BİTMEDİ" size={130 * pop(f, KOL + 2)} accent={IZ} /> : f >= KAPAT ? <Pill y={250} t="YIKAMA ✓" bg="#7fe0a0" size={76} a={pop(f, KAPAT)} /> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 7 · doğru sıra
const Adim: React.FC<{f: number; at: number; n: string; t: string}> = ({f, at, n, t}) => (
	<div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, at)})`}}>
		<div style={{display: 'flex', alignItems: 'center', gap: 24, background: '#fff', borderRadius: 60, padding: '14px 44px 14px 14px', boxShadow: '0 12px 40px rgba(0,0,0,.4)', fontFamily: SANS, fontWeight: 900, fontSize: 60, color: '#14202c'}}>
			<div style={{width: 90, height: 90, borderRadius: 45, background: '#ffd23f', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>{t}
		</div>
	</div>
);
export const ADIM = [0, 40, 89, 135];
const Kopuk: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => <g><circle cx={x} cy={y} r={r} fill="#fff" opacity={0.94} /><circle cx={x} cy={y} r={r} fill="none" stroke="#b9dcef" strokeWidth={4} /><circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.2} fill="#d8effb" /></g>;
export const Sira: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	let sahne: React.ReactNode;
	if (f < ADIM[1]) {
		const k = easeIn(range(f, 14, 24));
		const at = {x: 540, y: 500, s: 2.1};
		const ky = mix(960, 1176, k) + Math.max(0, impulse(f, 24)) * -14;
		const M = kur(MERT, at, {...POSES.ayakta, view: 0, lean: 3 + k * 5, head: {pitch: 8 + k * 5, yaw: Math.sin(f / 9) * 4}}, {r: {p: [mix(290, 326, k), ky - 4], z: 130, hand: 'open', pole: [0.9, 0.4, -0.4]}, l: {p: [mix(790, 754, k), ky - 4], z: 130, hand: 'open', pole: [0.9, 0.4, -0.4]}});
		const m = <Actor c={MERT} pose={M.pose} expr={RAHAT} blink={blinkAt(f, 8)} x={at.x} y={at.y} s={at.s} rim={RIM} />;
		sahne = <><Oda dolap={false} />{m}<Layer><Counter y={TEZ} /><Salad x={540} y={1392} s={1.22} part="back" /><Salad x={540} y={1392} s={1.22} part="front" />
			<path d={`M284 ${ky + 26} C300 ${ky - 130} 780 ${ky - 130} 796 ${ky + 26} Z`} fill="#d9f1ff" opacity={0.6} stroke="#fff" strokeWidth={8} /><rect x={276} y={ky + 16} width={528} height={24} rx={12} fill="#4f8fc9" /><circle cx={540} cy={ky - 104} r={24} fill="#4f8fc9" /></Layer><Kirp d={`0px 850px, ${mix(344, 372, k)}px 850px, ${mix(344, 372, k)}px 1150px, 346px 1192px, 300px 1192px, 300px 1230px, 0px 1230px`}>{m}</Kirp><Kirp d={`${mix(736, 708, k)}px 850px, 1080px 850px, 1080px 1230px, 780px 1230px, 780px 1192px, 734px 1192px, ${mix(736, 708, k)}px 1150px`}>{m}</Kirp></>;
	} else if (f < ADIM[2]) {
		const t = f - ADIM[1];
		const it = easeInOut(range(t, 2, 18));
		const kapak = easeInOut(range(t, 24, 35));
		const cekil = easeIn(range(t, 17, 25));
		const ty = mix(1560, 1172, it), ts = mix(1.55, 1.12, it);
		const tut: HandAt = {x: 540 - 262 * ts + 6, y: ty + 300 + cekil * 900, L: 470, elev: 78, pitch: 6, yaw: 6, def: lift(DUZ, [0, 0, 0, 0, 0])};
		sahne = (
			<Cam z={1.02 + t * 0.0016 + Math.max(0, impulse(t, 35)) * 0.03}>
				<AbsoluteFill style={{background: '#3c4550'}} />
				<Layer>
					<rect x={90} y={500} width={900} height={1100} rx={30} fill="#c9d2d9" /><rect x={90} y={500} width={900} height={170} rx={30} fill="#aab6c0" />{[0, 1, 2].map((i) => <g key={i} transform={`translate(${270 + i * 270} 585) rotate(${i === 1 ? kapak * 130 : 30 * i})`}><circle r={48} fill="#3c4550" /><rect x={-5} y={-42} width={10} height={36} fill="#fff" /></g>)}
					<rect x={160} y={730} width={760} height={620} rx={18} fill="#2a1410" /><rect x={186} y={756} width={708} height={568} rx={12} fill="#7a2c12" /><ellipse cx={540} cy={790} rx={330} ry={40} fill="#ff9a3c" opacity={0.55 + 0.2 * Math.sin(f / 3)} /><ellipse cx={540} cy={1310} rx={330} ry={34} fill="#ff7a2c" opacity={0.6 + 0.2 * Math.sin(f / 4)} />
					{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${206 + i * 112} 1186 V1200`} stroke="#c9b09a" strokeWidth={70} opacity={0.18} />)}<rect x={186} y={1186} width={708} height={12} fill="#c9b09a" />
					<g transform={`translate(540 ${ty}) scale(${ts})`}><path d="M-270 -14 L270 -14 L236 36 L-236 36 Z" fill="#59636d" /><RawBird x={0} y={-12} s={1} board={false} /></g>
					{cekil < 1 ? <><BigHand {...tut} /><g transform="translate(1080 0) scale(-1 1)"><BigHand {...tut} /></g></> : null}
					<g transform={`translate(0 ${mix(620, 0, kapak)})`} opacity={range(kapak, 0, 0.2)}><rect x={150} y={720} width={780} height={640} rx={20} fill="none" stroke="#8e9ba6" strokeWidth={44} /><rect x={172} y={742} width={736} height={596} fill="#ffb25c" opacity={0.16} /><rect x={250} y={770} width={580} height={30} rx={15} fill="#e9eef2" /><path d="M700 830 L560 1310 M770 830 L630 1310" stroke="#fff" strokeWidth={18} opacity={0.18} /></g>
				</Layer>
			</Cam>
		);
	} else if (f < ADIM[3]) {
		const t = f - ADIM[2];
		const ov = Math.sin(t / 2.1) * 34;
		const h = (s: number): HandAt => ({x: 540 + s * 250, y: 1420 + s * ov, L: 640, elev: 84, pitch: 6, yaw: -s * 30, def: lift(DUZ, [0, 0.1, 0.1, 0.1, 0.1])});
		const iz = 1 - range(t, 10, 32);
		sahne = (
			<Cam z={1.08 + t * 0.0016}>
				<AbsoluteFill style={{background: 'radial-gradient(60% 45% at 50% 55%, #bfe3ee, #5f9db3)'}} />
				<Layer><rect x={504} y={-40} width={72} height={560} fill="#dfe8f0" /><rect x={560} y={-40} width={16} height={560} fill="#9aa9b8" /><rect x={492} y={490} width={96} height={46} rx={10} fill="#aab6c4" />
					<path d={`M514 536 C${510 + Math.sin(f) * 4} 700 ${506} 800 ${470 + Math.sin(f / 2) * 8} 900 L${610 + Math.sin(f / 2) * 8} 900 C574 800 ${568 + Math.sin(f) * 4} 700 566 536 Z`} fill="#d8f3ff" opacity={0.85} /></Layer>
				<Layer filter={iz > 0.02 ? `drop-shadow(0 0 ${26 * iz}px ${IZ})` : undefined}><BigHand {...h(-1)} skin="#eab58f" /></Layer>
				<Layer filter={iz > 0.02 ? `drop-shadow(0 0 ${26 * iz}px ${IZ})` : undefined}><g transform="translate(1080 0) scale(-1 1)"><BigHand {...h(-1)} y={1420 + ov} /></g></Layer>
				<Layer>{Array.from({length: 30}, (_, i) => { const a = i * 2.4; const r = 40 + (i % 7) * 34; const g = easeOut(range(t, i * 0.5, i * 0.5 + 8)); return <Kopuk key={i} x={540 + Math.cos(a + t / 22) * r * 1.15} y={1010 + Math.sin(a + t / 22) * r + Math.sin(t / 3 + i) * 7} r={(20 + (i * 7) % 26) * g} />; })}
					{[0, 1, 2, 3, 4].map((i) => { const n = ((t + i * 11) % 40) / 40; return <circle key={i} cx={260 + i * 145 + Math.sin(n * 9) * 24} cy={960 - n * 420} r={18 + (i % 3) * 9} fill="none" stroke="#fff" strokeWidth={5} opacity={1 - n} />; })}</Layer>
			</Cam>
		);
	} else {
		const t = f - ADIM[3];
		const sx = mix(190, 900, easeInOut(range(t, 2, 26)));
		const sy = 1060 + Math.sin(t / 2.2) * 120;
		const el: HandAt = {x: sx + 40, y: sy + 390, L: 690, elev: 80, pitch: 4, yaw: -6, def: lift(DUZ, [0, 0.05, 0.05, 0.05, 0.05])};
		const P: Iz[] = [{x: 250, y: 950, s: 1.3, rot: -20}, {x: 430, y: 1190, s: 1.3, rot: 24}, {x: 640, y: 940, s: 1.35, rot: 8, flip: true}, {x: 830, y: 1170, s: 1.3, rot: -30}];
		sahne = (
			<Cam z={1.03 + t * 0.0015}>
				<AbsoluteFill style={{background: '#efe6d8'}} />
				<Layer><rect x={60} y={640} width={960} height={840} rx={90} fill="#8fa1ac" /><rect x={96} y={676} width={888} height={768} rx={70} fill="#c9d5dc" /><rect x={96} y={676} width={888} height={768} rx={70} fill="none" stroke="#a4b4be" strokeWidth={16} /><circle cx={540} cy={1060} r={62} fill="#7d8f9b" /><circle cx={540} cy={1060} r={42} fill="#5d6d78" /><path d="M540 440 V700" stroke="#9aa9b8" strokeWidth={84} strokeLinecap="round" /><path d="M530 440 V696" stroke="#e6eef4" strokeWidth={52} strokeLinecap="round" /></Layer>
				<Layer filter={PARLA}>{P.map((p, i) => { const o = 1 - range(sx, p.x - 90, p.x + 30); return o > 0 ? <Print key={i} {...p} o={o} /> : null; })}</Layer>
				<Layer>{Array.from({length: 16}, (_, i) => { const x = 150 + i * 50; return x < sx - 60 ? <Kopuk key={i} x={x} y={1060 + Math.sin(i * 2.3) * 220} r={(14 + (i * 5) % 16) * (1 - range(t, 26 + i * 0.4, 36))} /> : null; })}
					<g transform={`translate(${sx} ${sy}) rotate(-8)`}><rect x={-120} y={-70} width={240} height={140} rx={24} fill="#ffd23f" /><rect x={-120} y={20} width={240} height={50} rx={20} fill="#4f9a5a" /><circle cx={-60} cy={-24} r={10} fill="#dba91e" /><circle cx={30} cy={-34} r={8} fill="#dba91e" /><circle cx={74} cy={-6} r={10} fill="#dba91e" /></g>
					<BigHand {...el} /></Layer>
				{t > 28 ? <Layer>{[[260, 900], [820, 1290], [700, 860]].map(([x, y], i) => <path key={i} d="M0 -46 Q6 -6 46 0 Q6 6 0 46 Q-6 6 -46 0 Q-6 -6 0 -46 Z" transform={`translate(${x} ${y}) scale(${pop(t, 28 + i * 3)})`} fill="#fff" />)}</Layer> : null}
			</Cam>
		);
	}
	const i = f < ADIM[1] ? 0 : f < ADIM[2] ? 1 : f < ADIM[3] ? 2 : 3;
	return <AbsoluteFill style={{background: '#d9b48a'}}>{sahne}<Ust c="20,24,40" /><Adim key={i} f={f} at={ADIM[i] + 1} n={String(i + 1)} t={['Önce salata', 'En son tavuk', 'Elini sabunla', 'Lavaboyu temizle'][i]} /></AbsoluteFill>;
};

// ---------------------------------------------------------------- 8 · ışık kapanır; karanlıkta telefon parlar
export const SALTER = 42, TEL = 90, YIKADI = 134;
const Gozler: React.FC<{x: number; y: number; s: number; look: V2; blink: number}> = ({x, y, s, look, blink}) => <g transform={`translate(${x} ${y + 59 * s})`}>{[-17, 17].map((e) => <g key={e} transform={`translate(${e * s} 0)`}><ellipse rx={11 * s} ry={12.5 * s * (1 - blink * 0.92)} fill="#fff" />{blink < 0.6 ? <circle cx={look[0] * s} cy={look[1] * s} r={5.2 * s} fill="#15101f" /> : null}</g>)}</g>;
const SON_PLAN: Kesme[] = [[TEL, 112, 1.75, 640, 1080, 980, 1.9], [YIKADI, 166, 1.35, 560, 860, 860, 1.42]];
export const Son: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const dark = f >= SALTER;
	const tel = f >= TEL;
	const mAt = {x: 320, y: 590, s: 1.7};
	const cAt = {x: 790, y: 580, s: 1.7};
	const uz = easeInOut(range(f, 26, SALTER - 1));
	const it = easeInOut(range(f, YIKADI, YIKADI + 9));
	const sal = Math.sin(f / 5);
	const M = kur(MERT, mAt, {...POSES.ayakta, view: mix(24, -22, uz) + it * 40, lean: 2 + it * 4, head: {pitch: 2 + sal, yaw: mix(16, -14, uz) + it * 24, roll: sal * 2}}, {
		r: uz > 0 && f < 60 ? {p: [mix(210, 96, uz), mix(1040, 930, uz)], z: 60, hand: uz > 0.4 ? 'point' : 'relaxed', pole: [0.6, 0.9, -0.3]} : undefined,
		l: it > 0 ? {p: [mix(430, 566, it), mix(1040, 1010 + Math.sin(f / 2.5) * 12, it)], z: 120, hand: 'point', pole: [0.5, 0.9, -0.3]} : f < 30 ? {p: [470 + sal * 16, 1010 - sal * 14], z: 120, hand: 'open', pole: [0.6, 0.8, -0.4], dir: [0.3, -0.6, 0.6]} : undefined,
	});
	const tk = easeOut(range(f, TEL - 8, TEL));
	const telAt: V2 = [mix(690, 676, tk), 1050 + sal * 5 + it * 40];
	const C = kur(CAN, cAt, {...POSES.ayakta, view: -24, lean: 2, shrug: it * 5, head: {pitch: tel ? 14 - it * 12 : 2, yaw: -10 - it * 12, roll: -sal * 2}}, {
		r: tel || tk > 0 ? {p: telAt, z: 130, hand: 'fist', pole: [0.7, 0.9, -0.3]} : f < 30 ? {p: [640 - sal * 26, 1030], z: 120, hand: 'open', pole: [0.6, 0.8, -0.4], dir: [0.3, -0.6, 0.6]} : undefined,
	});
	const rim = tel ? 'rgba(157,255,60,0.5)' : dark ? 'rgba(60,40,120,0.0)' : RIM;
	const gor = !dark ? 1 : tel ? 0.66 : 0;
	const mert = <Actor c={MERT} pose={M.pose} expr={it > 0.5 ? E('Yakaladı', 1.15, [2, 1], [4, 4, -3, 0], 'o') : RAHAT} talk={it > 0.5 ? 0.4 + 0.4 * Math.sin(f / 2) : f < 26 ? 0.4 + 0.4 * Math.sin(f / 2) : 0} blink={blinkAt(f, 20)} x={mAt.x} y={mAt.y} s={mAt.s} rim={rim} />;
	const can = <Actor c={CAN} pose={C.pose} expr={it > 0.3 ? DONUK : f < 40 ? GURUR : E('Bakıyor', 0.8, [-1.5, 2], [-1, -1, 0, 0], 'smile')} blink={blinkAt(f, 32, 150)} x={cAt.x} y={cAt.y} s={cAt.s} rim={rim} />;
	return (
		<AbsoluteFill style={{background: '#07040f'}}>
			<Kadraj f={f} plan={SON_PLAN}><Cam z={1 + f * 0.0002}>
				<AbsoluteFill style={{filter: gor < 1 ? `brightness(${gor})` : undefined}}>
					<Oda dark={dark} dolap={false} />
					{!dark || tel ? <>{mert}{can}</> : null}
					<Layer><Counter y={TEZ} dark={dark} /><g style={dark ? GECE : undefined}><Salad x={540} y={1384} s={0.84} part="back" /><Salad x={540} y={1384} s={0.84} part="front" /><path d="M362 1270 C372 1160 708 1160 718 1270 Z" fill="#d9f1ff" opacity={0.5} stroke="#fff" strokeWidth={6} /><rect x={356} y={1262} width={368} height={18} rx={9} fill="#4f8fc9" /></g></Layer>
				</AbsoluteFill>
				{!dark || f < SALTER + 20 ? <Layer opacity={dark ? 0.25 : 1}><rect x={24} y={820} width={110} height={170} rx={16} fill="#fff" /><rect x={50} y={856} width={58} height={98} rx={10} fill="#dfe5e8" /><rect x={50} y={dark ? 905 : 856} width={58} height={49} rx={10} fill="#b9c4ca" /></Layer> : null}
				{!dark && uz > 0.3 ? <Eller at={[M.r]} r={60}>{mert}</Eller> : null}
				{dark && !tel ? <Layer><Gozler {...mAt} x={mAt.x + 4} look={[f > 66 ? 4 : -3, 0]} blink={blinkAt(f, 50, 74)} /><Gozler {...cAt} x={cAt.x - 8} look={[f > 66 ? -4 : 2, 0]} blink={blinkAt(f, 56, 80)} /></Layer> : null}
				{tel ? <>
					<Layer filter={PARLA}><Telefon x={C.r[0] - 8} y={C.r[1] - 66} s={0.33} rot={-8} on={false} /><g transform={`translate(${C.r[0] - 8} ${C.r[1] - 66}) rotate(-8)`}><rect x={-55} y={-113} width={110} height={226} rx={12} fill="#cfff9c" opacity={0.35} /><Print x={2} y={0} s={0.72 * pop(f, TEL + 1)} rot={0} /></g></Layer>
					<Eller at={[[C.r[0] + 6, C.r[1] + 10]]} r={40}><AbsoluteFill style={{filter: 'brightness(0.66)'}}>{can}</AbsoluteFill></Eller>
					<AbsoluteFill style={{background: `radial-gradient(34% 22% at ${(telAt[0] / 1080) * 100}% ${((telAt[1] - 60) / 1920) * 100}%, rgba(157,255,60,${0.34 + 0.06 * Math.sin(f / 4)}), rgba(157,255,60,0) 100%)`}} />
					{it > 0 ? <Izler f={f} p={[{x: C.r[0] + 66, y: C.r[1] + 150, s: 0.5, rot: 10}]} k={() => YIKADI + 4} /> : null}
				</> : null}
			</Cam></Kadraj>
			<Ust c={dark ? '7,4,15' : '40,18,8'} />
		</AbsoluteFill>
	);
};

/** Kapak: yazı, yüz ve parlayan izler 3:4 ve 4:5 kırpmanın içinde */
export const TavukKapak: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: '#150d33'}}>
			<Cam z={1.06} dy={70} cx={560} cy={1100}><Acilis f={6} yan={() => -99} /></Cam>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(12,6,34,0.95) 0%, rgba(12,6,34,0.7) 26%, rgba(12,6,34,0) 38%)'}} />
			<Txt top={318} a="ÇİĞ TAVUĞA" b="DOKUNDUN" size={140} accent={IZ} />
		</AbsoluteFill>
	);
};
