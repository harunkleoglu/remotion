// "Bu parmağını kaldıramazsın" · sahneler. Kareler sahne içi yereldir; konuşma anları timing.ts'e göre.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {blinkAt, Cam, mix, Pill, pop, Puff} from '../BlindSpot/Shots';
import {Txt} from '../Bread/Hooks';
import {Character} from '../Cast/Character';
import {CharacterSpec, Expression} from '../Cast/characters';
import {V2, V3} from '../Cast/geom';
import {CAN, MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {POSES, walkCycle} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, Confetti, easeIn, easeInOut, easeOut, Layer, range} from '../EvGenci/props';
import {SANS} from '../Kit/Look';
import {impulse} from '../Kit/Scenes';
import {Kadraj, Kesme} from '../YeniYil/Shots';
import {BigHand, DUZ, HandAt, HandDef, handGeo, HandShadow, KILITLI, lerpDef, lift, Rope} from './hand';
import {BAGIR, KEYIF, lerp2, Masa, Ust} from './Hooks';

const E = (name: string, eyeOpen: number, look: [number, number], brows: [number, number, number, number], mouth: Expression['mouth']): Expression => ({name, eyeOpen, look, brows, mouth});
const ZORLA = E('Zorlanma', 0.62, [-1.5, 1.2], [5, 5, -3, 2], 'side');
const HIKK = E('Hıkk', 0.4, [-1.5, 1.2], [6, 6, -4, 3], 'o');
const SOK = E('Şok', 1.4, [0, 0], [-8, -8, 3, -2], 'o');
const EMIN = E('Emin', 0.85, [-1.5, 1.4], [-1, -4, 0, 0], 'smile');
const KONFETI = ['#ffd34f', '#ff6b5e', '#7fd6a0', '#7cc4ff', '#fff'];
const WALL = ['#1d5f78', '#58b4c4'] as const;

// ---------------------------------------------------------------- ortak: masa, el, halat
const EL: HandAt = {x: 455, y: 1800, L: 1040, elev: 62, pitch: 8, def: KILITLI, yaw: -3};
const M1 = {x: 890, y: 478, s: 1.12};
/** Halata asılma darbesi: hızlı çek, yavaş bırak (0…1) */
const HAMLE = 17;
const cek = (f: number) => { const t = ((f + 6) % HAMLE) / HAMLE; return t < 0.28 ? easeOut(t / 0.28) : 1 - easeInOut((t - 0.28) / 0.72); };
const Isinlar: React.FC<{p: V2; k: number}> = ({p, k}) => <>{[[-128, -70, -168, -100], [-96, -120, -120, -164], [-140, -10, -186, -14]].map((q, i) => <path key={i} d={`M${p[0] + q[0]} ${p[1] + q[1]} L${p[0] + mix(q[0], q[2], k)} ${p[1] + mix(q[1], q[3], k)}`} stroke="#ffe27a" strokeWidth={11} strokeLinecap="round" opacity={0.4 + 0.6 * k} />)}</>;
const Sargi: React.FC<{p: V2; w: number}> = ({p, w}) => <>{[-20, 0, 20].map((o) => <Rope key={o} d={`M${p[0] - w} ${p[1] + o} Q${p[0] + 4} ${p[1] + o + 26} ${p[0] + w} ${p[1] + o + 6}`} w={20} />)}</>;
const Ter: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => <>{[0, 1, 2].map((i) => { const t = ((f + i * 6) % 18) / 18; return <path key={i} transform={`translate(${x + (i - 1) * 34 + (i - 1) * t * 50} ${y - 46 * Math.sin(t * Math.PI) + t * 26}) rotate(${(i - 1) * 40})`} d="M0 -15 Q11 2 0 9 Q-11 2 0 -15 Z" fill="#9be0ff" opacity={1 - t} />; })}</>;

/** Mert halatla yüzük parmağına asılıyor. guc: hamle şiddeti */
const Asil: React.FC<{f: number; guc?: number; can?: React.ReactNode}> = ({f, guc = 1, can}) => {
	const c = cek(f) * guc;
	const tit = Math.sin(f * 2.4) * c;
	const at: HandAt = {...EL, def: lift(KILITLI, [0, 0, 0, 0.05 * c + 0.02 * tit, 0.03 * c])};
	const g = handGeo(at);
	const tie = g.on(2, 2, 0.35);
	const kay = c * 12;
	const h2: V2 = [690 + c * 26, 792 - c * 12];
	const h1: V2 = [766 + c * 28, 742 - c * 12];
	const M = reach(MERT, {...M1, x: M1.x + kay * 0.4}, {...POSES.ayakta, view: -46, lean: -19 - c * 9, head: {pitch: -6 - c * 6, yaw: 12, roll: c * 5 + tit}, shrug: 3 + c * 7, legR: {fwd: 0.4 - c * 0.03, out: 0.05}, legL: {fwd: 0.02 + 0.05 * c, out: 0.05, lift: 0.015 * Math.max(0, tit)}}, {
		r: {p: h2, z: 40, hand: 'fist', pole: [0.5, 0.8, -0.4]}, l: {p: h1, z: 60, hand: 'fist', pole: [0.5, 0.8, -0.4]},
	});
	const sark = Math.sin(f / 5) * 16;
	const orta = lerp2(tie, M.r, 0.5);
	const bel = (1 - c) * 22;
	return (
		<>
			<Masa y={900} wall={WALL[0]} wall2={WALL[1]} />
			<HandShadow at={at} />
			<Layer><BigHand {...at} /></Layer>
			{can}
			<Layer><ellipse cx={850} cy={1302} rx={210} ry={24} fill="#2a1206" opacity={0.4} /><Rope d={`M${M.r.join(' ')} L${M.l.join(' ')} Q${M.l[0] + 100} ${M.l[1] + 70} ${M.l[0] + 80 + sark} ${M.l[1] + 380} q0 110 ${120 - sark} 100`} w={24} /></Layer>
			<Actor c={MERT} pose={M.pose} expr={c > 0.55 ? HIKK : ZORLA} talk={c * 0.5} x={M1.x + kay * 0.4} y={M1.y} s={M1.s} />
			<Layer>
				<Rope d={`M${tie.join(' ')} Q${orta[0] + tit * 5} ${orta[1] + bel + tit * 7} ${lerp2(tie, M.r, 0.985).join(' ')}`} w={24} />
				<Sargi p={tie} w={g.L * 0.05} />
				<Isinlar p={tie} k={c} />
				<Ter f={f} x={M1.x + 20} y={M1.y + 20} />
			</Layer>
		</>
	);
};

// ---------------------------------------------------------------- 1 · kilitli parmak
const KILIT_PLAN: Kesme[] = [[21, 38, 1.75, 470, 1090, 1010, 1.95], [38, 60, 1.35, 900, 700, 860, 1.42]];
export const Kilit: React.FC<{cover?: boolean}> = ({cover}) => {
	const f = useCurrentFrame();
	resetIds('ilk');
	return (
		<AbsoluteFill style={{background: '#123'}}>
			<Kadraj f={f} plan={KILIT_PLAN}><Asil f={f} /></Kadraj>
			{Ust}
			{cover ? null : <Txt top={190} a="BU PARMAĞIN" b="KİLİTLİ" size={132} />}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 2 · elini koy, orta parmağını kıvır
export const VUR = 33, KIVIR = 58, UCLAR = 108;
const DENE_PLAN: Kesme[] = [[51, UCLAR, 1.5, 420, 1190, 960, 1.62], [UCLAR, 150, 1.28, 420, 1130, 930, 1.36]];
const Ok: React.FC<{a: V2; b: V2; k: number}> = ({a, b, k}) => {
	const c: V2 = [(a[0] + b[0]) / 2 - 210, (a[1] + b[1]) / 2];
	const q = (t: number): V2 => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
	const pts = Array.from({length: 21}, (_, i) => q((i / 20) * k));
	const [u, v] = [q(Math.max(0, k - 0.06)), q(k)];
	const r = (Math.atan2(v[1] - u[1], v[0] - u[0]) * 180) / Math.PI;
	return k < 0.05 ? null : <g><path d={'M' + pts.map((p) => p.join(' ')).join(' L')} fill="none" stroke="#7a4a00" strokeWidth={26} strokeLinecap="round" /><path d={'M' + pts.map((p) => p.join(' ')).join(' L')} fill="none" stroke="#ffd23f" strokeWidth={16} strokeLinecap="round" /><path transform={`translate(${v[0]} ${v[1]}) rotate(${r})`} d="M-10 -34 L36 0 L-10 34 Z" fill="#ffd23f" stroke="#7a4a00" strokeWidth={6} strokeLinejoin="round" /></g>;
};
const Adim: React.FC<{f: number; from: number; to: number; n: string; t: string}> = ({f, from, to, n, t}) => {
	if (f < from || f >= to) return null;
	const a = pop(f, from);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 236, display: 'flex', justifyContent: 'center', transform: `scale(${a})`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 24, background: '#fff', borderRadius: 60, padding: '14px 44px 14px 14px', boxShadow: '0 12px 40px rgba(0,0,0,.4)', fontFamily: SANS, fontWeight: 900, fontSize: 56, color: '#14202c'}}>
				<div style={{width: 84, height: 84, borderRadius: 42, background: '#ffd23f', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>{t}
			</div>
		</div>
	);
};
export const Dene: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const gel = easeOut(range(f, -4, 14));
	const in_ = easeIn(range(f, 26, VUR));
	const h = (1 - in_) * 190 + (f < 26 ? Math.sin(f / 4) * 10 : 0);
	const kiv = easeInOut(range(f, KIVIR, 92));
	const oyna = (i: number) => (f < 27 ? 0.25 + 0.25 * Math.sin(f / 3.2 + i * 1.1) : 0) * (1 - in_);
	const hazir = f >= 150 ? Math.sin((f - 150) / 5) * 0.02 : 0;
	const yerde: HandDef = {...KILITLI, fingers: [KILITLI.fingers[0], {curl: [13, 15, 8], spread: 1}, KILITLI.fingers[2], KILITLI.fingers[3]]};
	const def = lift(lerpDef(yerde, KILITLI, kiv), [oyna(0), oyna(1), oyna(2) * (1 - kiv), oyna(3), oyna(4)]);
	const at: HandAt = {...EL, x: 470, y: 1800 + (1 - gel) * 900 - h * 0.45, L: 1040 * (1 + h / 2600) * (1 + hazir), elev: mix(74, 64, range(f, 30, 190)), def};
	const g = handGeo(at);
	const uc: V2[] = [g.bas, g.on(0, 3), g.on(2, 3), g.on(3, 3)];
	const toz = (f - VUR) / 14;
	return (
		<AbsoluteFill style={{background: '#8a5630'}}>
			<Kadraj f={f} plan={DENE_PLAN}><Cam z={1 + impulse(f, VUR) * 0.03}>
				<Masa y={-20} wall="#8a5630" wall2="#a5683c" />
				<HandShadow at={at} h={h} />
				<Layer>
					{toz > 0 && toz < 1 ? <ellipse cx={450} cy={1330} rx={330 + easeOut(toz) * 260} ry={390 + easeOut(toz) * 240} fill="none" stroke="#fff3d6" strokeWidth={26 * (1 - toz)} opacity={0.7 * (1 - toz)} /> : null}
					<BigHand {...at} />
					{f >= 62 && f < 104 ? <g opacity={1 - range(f, 98, 104)}><Ok a={[g.on(1, 0)[0] - 30, g.on(1, 0)[1] - 330]} b={[g.on(1, 0)[0] - 40, g.on(1, 0)[1] - 30]} k={easeOut(range(f, 62, 86))} /></g> : null}
					{f >= UCLAR ? uc.map((p, i) => { const s = pop(f, UCLAR + 4 + i * 8); const n = ((f + i * 5) % 24) / 24; return s ? <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${s})`} fill="none" stroke="#7dffa8"><circle r={64} strokeWidth={10} /><circle r={64 + n * 46} strokeWidth={7} opacity={1 - n} /></g> : null; }) : null}
				</Layer>
			</Cam></Kadraj>
			{Ust}
			<Adim f={f} from={3} to={51} n="1" t="Elini masaya koy" /><Adim f={f} from={54} to={UCLAR} n="2" t="Orta parmak içe" /><Adim f={f} from={UCLAR + 2} to={192} n="3" t="Uçlar masada" />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 3 · üç parmak kolay
const Tik: React.FC<{f: number; at: number; p: V2; s?: number}> = ({f, at, p, s = 1}) => { const a = pop(f, at) * s; return a ? <g transform={`translate(${p[0]} ${p[1]}) scale(${a})`}><circle r={62} fill="#2fbf6b" stroke="#fff" strokeWidth={9} /><path d="M-28 2 L-8 24 L30 -20" fill="none" stroke="#fff" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" /></g> : null; };
export const KALK = [12, 74, 143], KOLAY = [44, 112, 170];
const SAY_PLAN: Kesme[] = [[0, 62, 1.5, 200, 1400, 1010, 1.62], [62, 134, 1.45, 250, 1090, 980, 1.55]];
const ELB: HandAt = {...EL, x: 490, y: 1850, L: 1040, elev: 56};
const kalkis = (f: number, a: number, b: number) => easeOut(range(f, a, a + 9)) * (1 - easeInOut(range(f, b, b + 9))) + impulse(f, a + 8) * 0.12;
/** Masanın arkasındaki Mert (belden yukarısı görünür) */
const ArkaMert: React.FC<{f: number; expr: Expression; yum?: number; x?: number; talk?: number; yaw?: number}> = ({f, expr, yum = 0, x = 800, talk = 0, yaw = 0}) => {
	const at = {x, y: 520, s: 1.5};
	const M = reach(MERT, at, {...POSES.ayakta, view: -26, lean: 5 + Math.sin(f / 10) * 1.2, head: {pitch: 8 - yum * 10, yaw: yaw - 8, roll: Math.sin(f / 9) * 3}, shrug: yum * 5}, {
		r: {p: [655 - yum * 10, 1080 - yum * 210], z: 90, hand: yum > 0.4 ? 'fist' : 'relaxed', pole: [0.9, 0.7, -0.3]}, l: {p: [950, 1080 - yum * 190], z: 80, hand: yum > 0.4 ? 'fist' : 'relaxed', pole: [0.9, 0.7, -0.3]},
	});
	return <Actor c={MERT} pose={M.pose} expr={expr} talk={talk} blink={blinkAt(f, 24, 88, 160)} x={at.x} y={at.y} s={at.s} />;
};
const MasaOn: React.FC<{y: number}> = ({y}) => <Layer><rect y={y} width={1080} height={1920 - y} fill="url(#rf-masa)" /><rect y={y} width={1080} height={9} fill="#d39a66" />{[-3, -2, -1, 0, 1, 2, 3].map((i) => <path key={i} d={`M${540 + i * 210} ${y + 9} L${540 + i * 470} 1920`} stroke="#4f2b15" strokeWidth={4} opacity={0.4} />)}</Layer>;
export const Say: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const k: [number, number, number, number, number] = [kalkis(f, KALK[0], 56), kalkis(f, KALK[1], 126), 0, 0, kalkis(f, KALK[2], 400)];
	const at: HandAt = {...ELB, def: lift(KILITLI, k)};
	const g = handGeo(at);
	const s = Math.max(...KOLAY.map((a) => (f >= a ? Math.max(0, 1 - (f - a) / 22) : 0)));
	const b = g.bas;
	return (
		<AbsoluteFill style={{background: '#123'}}>
			<Kadraj f={f} plan={SAY_PLAN}><Cam z={1 + 0.0002 * f}>
				<Masa y={1080} wall={WALL[0]} wall2={WALL[1]} />
				{f < 134 ? null : <ArkaMert f={f} expr={EMIN} yum={easeOut(s * 1.6)} />}
				<MasaOn y={1080} />
				<HandShadow at={at} />
				<Layer><BigHand {...at} />
					{f < 62 ? <Tik f={f} at={KOLAY[0]} p={[b[0] + 10, b[1] - 150]} s={0.8} /> : null}
					{f < 134 ? <Tik f={f} at={KOLAY[1]} p={[g.on(0, 3)[0] + 10, g.on(0, 3)[1] - 130]} s={0.85} /> : <><Tik f={f} at={100} p={[b[0] - 10, b[1] - 125]} s={0.8} /><Tik f={f} at={100} p={[g.on(0, 3)[0], g.on(0, 3)[1] - 115]} s={0.8} /><Tik f={f} at={KOLAY[2] - 3} p={[g.on(3, 3)[0] + 90, g.on(3, 3)[1] - 60]} s={0.95} /></>}
				</Layer>
			</Cam></Kadraj>
			{Ust}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 4 · yüzük parmağı: sıra sende
export const DUR = 62;
const YUZUK_PLAN: Kesme[] = [[0, 36, 1.12, 620, 900, 900, 1.3], [36, 88, 1.7, 480, 1080, 900, 1.98]];
const ASIL_PLAN: Kesme[] = [[88, 108, 1.12, 640, 980, 960, 1.18], [108, 140, 1.7, 480, 1080, 960, 1.85]];
export const Yuzuk: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const dene = f >= 44 ? Math.abs(Math.sin((f - 44) / 6)) : 0;
	const at: HandAt = {...ELB, def: lift(KILITLI, [0, 0, 0, 0.09 * dene + 0.025 * Math.sin(f * 2.2) * dene, 0.02 * dene])};
	const g = handGeo(at);
	const uc = g.on(2, 2, 0.5);
	const sayac = range(f, DUR, 126);
	const isik = range(f, 30, 44);
	return (
		<AbsoluteFill style={{background: '#123'}}>
			{f < 88 ? (
				<Kadraj f={f} plan={YUZUK_PLAN}>
					<Masa y={1080} wall={WALL[0]} wall2={WALL[1]} />
					<ArkaMert f={f} expr={E('Merak', 1.15, [-2, 2], [-5, -5, 1, 0], 'neutral')} />
					<MasaOn y={1080} />
					<HandShadow at={at} />
					<Layer><BigHand {...at} /></Layer>
					<AbsoluteFill style={{opacity: isik * 0.72, background: `radial-gradient(circle at ${uc[0]}px ${uc[1] + 70}px, rgba(0,0,0,0) 150px, rgba(4,8,18,0.95) 330px)`}} />
					<Layer>{f >= 44 ? [-1, 1].map((s) => [0, 1].map((i) => <path key={`${s}${i}`} d={`M${uc[0] + s * (82 + i * 24)} ${uc[1] - 26 + i * 4} q${s * 15} 26 0 54`} fill="none" stroke="#ffe27a" strokeWidth={8} strokeLinecap="round" opacity={dene * (1 - i * 0.3)} />)) : null}</Layer>
				</Kadraj>
			) : <Kadraj f={f} plan={ASIL_PLAN}><Asil f={f} guc={1.25} /></Kadraj>}
			{Ust}
			{f >= DUR ? (
				<>
					<Txt top={196} a="ŞİMDİ" b="SEN DENE!" size={mix(110, 118, Math.max(0, impulse(f, DUR)))} />
					<Layer><g transform={`translate(150 330) rotate(-90) scale(${pop(f, DUR)})`}><circle r={62} fill="rgba(0,0,0,.45)" stroke="rgba(255,255,255,.3)" strokeWidth={14} /><circle r={62} fill="none" stroke="#ffd23f" strokeWidth={14} strokeDasharray={`${(1 - sayac) * 389.6} 400`} strokeLinecap="round" /></g></Layer>
				</>
			) : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 5 · parmağın seni dinlemiyor
export const YANI = 38;
const TAK_PLAN: Kesme[] = [[17, YANI, 1.75, 480, 1080, 980, 1.85], [YANI, 90, 1.42, 800, 740, 860, 1.6]];
export const Takildi: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const at: HandAt = {...EL, x: 440, y: 1830, L: 1100, elev: 66, yaw: -2, def: KILITLI};
	const g = handGeo(at);
	const rit = Math.sin(f / 2.9);
	const uc = g.on(2, 2, 0.8);
	const ind = easeInOut(range(f, YANI - 1, YANI + 7));
	const bag = f < YANI ? Math.abs(Math.sin(f / 3)) : 0;
	const m1 = {x: 800, y: 520, s: 1.5};
	const el: V2 = [mix(706, 610, ind), mix(748, 1090, ind)];
	const M = reach(MERT, m1, {...POSES.ayakta, view: mix(-40, -12, ind), lean: mix(12 + bag * 4, 0, ind), head: {pitch: mix(12, -2, ind), yaw: mix(-8, 6, ind), roll: ind * (8 + Math.sin(f / 7) * 3)}, shrug: ind * 6}, {
		r: {p: el, z: 100, hand: 'fist', pole: [0.8, 0.7, -0.4]}, l: {p: [960, 1040 - ind * 60], z: mix(40, 90, ind), hand: ind > 0.5 ? 'open' : 'fist', pole: [0.9, 0.5, -0.5], dir: ind > 0.5 ? [0.6, -0.7, 0.4] : undefined},
	});
	return (
		<AbsoluteFill style={{background: '#7a3327'}}>
			<Kadraj f={f} plan={TAK_PLAN}><Cam dx={f < YANI ? Math.sin(f * 2.7) * 4 * bag : 0} z={1.02}>
				<Masa y={1130} wall="#7a3327" wall2="#e58a5a" />
				<Actor c={MERT} pose={M.pose} expr={ind > 0.4 ? E('Nasıl yani', 1.3, [0, 0], [-8, -2, 2, -1], f < YANI + 26 ? 'o' : 'side') : BAGIR} talk={bag} blink={blinkAt(f, 60)} x={m1.x} y={m1.y} s={m1.s} />
				<MasaOn y={1130} />
				<HandShadow at={at} />
				<Layer>
					<BigHand {...at} />
					<g transform={`translate(${M.r[0] - mix(38, 20, ind)} ${M.r[1] - mix(6, 30, ind)}) rotate(${mix(118, 150, ind)}) scale(${1 + bag * 0.06})`}>
						<path d="M-52 -20 L52 -74 L52 74 L-52 20 Z" fill="#f4f1ea" /><path d="M-52 4 L52 26 L52 74 L-52 20 Z" fill="#c9c2b4" />
						<rect x={-78} y={-26} width={34} height={52} rx={9} fill="#d8433f" /><ellipse cx={52} cy={0} rx={18} ry={76} fill="#d8433f" /><ellipse cx={55} cy={0} rx={11} ry={60} fill="#6f1d1b" />
					</g>
					{ind < 0.2 ? [0, 1, 2, 3].map((i) => { const t = ((f / 9 + i / 4) % 1); return <path key={i} d={`M${600 - t * 60} ${836 + t * 150} q${30 + t * 26} ${34 + t * 12} ${86 + t * 70} ${18}`} fill="none" stroke="#ffe27a" strokeWidth={12} strokeLinecap="round" opacity={1 - t} />; }) : null}
					<g transform={`translate(${uc[0]} ${uc[1] + 30}) rotate(${6 + rit * 4})`}>
						<path d="M-74 12 C-84 -108 84 -108 74 12" fill="none" stroke="#23233a" strokeWidth={17} />
						<rect x={-98} y={-16} width={42} height={78} rx={19} fill="#3f6fd8" /><rect x={56} y={-16} width={42} height={78} rx={19} fill="#3f6fd8" />
						<g transform="translate(0 92)" fill="none" stroke="#4a2414" strokeWidth={7} strokeLinecap="round"><path d="M-34 0 q11 12 22 0" /><path d="M12 0 q11 12 22 0" /><path d={`M-13 26 q13 ${14 + rit * 5} 26 0`} /></g>
					</g>
					{[0, 1, 2].map((i) => { const t = (f / 34 + i / 3) % 1; return <g key={i} transform={`translate(${uc[0] - 150 - t * 70 + Math.sin(t * 9) * 14} ${uc[1] + 20 - t * 190}) scale(${0.6 + t * 0.5})`} fill="#fff" opacity={Math.sin(t * Math.PI)}><ellipse rx={17} ry={13} transform="rotate(-20)" /><rect x={11} y={-72} width={7} height={70} /><path d="M11 -72 q34 8 32 42 q-8 -22 -32 -22 Z" /></g>; })}
				</Layer>
			</Cam></Kadraj>
			{Ust}
			{f < YANI ? <Txt top={200} a="PARMAĞIN SENİ" b="DİNLEMİYOR" size={120} /> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- saydam el: ip ekibi
const ELX: HandAt = {x: 560, y: 1700, L: 1250, elev: 84, pitch: 0, def: DUZ};
type IpHali = {f: number; def?: HandDef; ten?: number; ip?: number; kay?: number; dugum?: number; gevsek?: number; kopuk?: number; nabiz?: number[]; renk?: [string, string]; zemin?: string; children?: (n: {m: V2; sari: (t: number) => V2; orta: (t: number) => V2}) => React.ReactNode};
/** kay: orta parmağın ipi ve düğüm parmağa doğru kayar (px). gevsek: düğüm yeşile döner. kopuk: bağ kesilir */
const Saydam: React.FC<IpHali> = ({f, def = DUZ, ten = 0, ip = 1, kay = 0, dugum = 1, gevsek = 0, kopuk = 0, nabiz = [], renk = ['#9fd2f2', '#3f86bd'], zemin = 'radial-gradient(60% 45% at 50% 58%, #2b5d8c, #0b1730 90%)', children}) => {
	const at: HandAt = {...ELX, def};
	const g = handGeo(at);
	const B: V3[] = [[0.055, 0.02, -0.03], [0.02, 0, -0.03], [-0.02, 0, -0.03], [-0.055, 0.02, -0.03]];
	const yol = [0, 1, 2, 3].map((i) => { const u = g.on(i, 2, 0.6), k = g.on(i, 0), b = g.P(B[i]); const kat = def.fingers[i].curl[0] > 40; return {u, k, b, d: `M${(kat ? [k[0], k[1] - 34] : u).join(' ')} L${(kat ? k : g.on(i, 1)).join(' ')} L${k.join(' ')} Q${k[0] + (b[0] - k[0]) * 0.3} ${k[1] + 180} ${b.join(' ')} L${b[0]} 1960`}; });
	const nokta = (i: number) => (t: number): V2 => { const {k, b} = yol[i]; const c: V2 = [k[0] + (b[0] - k[0]) * 0.3, k[1] + 180]; return [(1 - t) ** 2 * k[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * k[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]; };
	const a: V2 = [yol[1].k[0] + 4, yol[1].k[1] + 110 - kay];
	const b: V2 = [yol[2].k[0] - 4, yol[2].k[1] + 110 - kay * 0.35];
	const m = lerp2(a, b, 0.5);
	const [c1, c2] = gevsek > 0.5 ? ['#7dffa8', '#1f7a45'] : ['#ff7a5c', '#a02a1a'];
	const nb = 1 + Math.sin(f / 4) * 0.05;
	return (
		<AbsoluteFill style={{background: zemin}}>
			<Layer><BigHand {...at} skin={renk[0]} sh={renk[1]} glassy={0.45} glow="rgba(140,210,255,0.8)" sleeve="#28507a" sleeveSh="#173353" /></Layer>
			{ten > 0 ? <Layer opacity={ten}><BigHand {...at} /></Layer> : null}
			<Layer opacity={ip}>
				{[0, 3].map((i) => <Rope key={i} d={yol[i].d} w={24} color="#dfe6ee" dark="#7d8ea3" />)}
				<Rope d={yol[1].d} w={32} /><Rope d={yol[2].d} w={32} color="#ffd23f" dark="#a86a08" />
				{nabiz.map((t, i) => { if (t <= 0 || t >= 1) return null; const p = t < 0.55 ? nokta(i)(1 - t / 0.55) : lerp2(yol[i].k, yol[i].u, (t - 0.55) / 0.45); return <g key={i}><circle cx={p[0]} cy={p[1]} r={46} fill="#fff" opacity={0.25} /><circle cx={p[0]} cy={p[1]} r={24} fill="#fff" opacity={0.95} /></g>; })}
			</Layer>
			{dugum > 0 ? (
				<Layer opacity={Math.min(1, dugum)} filter={`drop-shadow(0 0 ${22 * nb}px ${gevsek > 0.5 ? 'rgba(90,255,150,0.8)' : 'rgba(255,90,60,0.95)'})`}>
					{kopuk > 0 ? [-1, 1].map((s) => { const e = s < 0 ? a : b; return <Rope key={s} d={`M${e[0] + s * 18} ${e[1] + s * 10} Q${mix(m[0], e[0], 0.3)} ${m[1] + kopuk * 30} ${mix(m[0], e[0] - s * 14, kopuk)} ${m[1] + kopuk * 74}`} w={40} color={c1} dark={c2} />; }) : (
						<g transform={`translate(${m[0]} ${m[1]}) scale(${dugum * nb}) translate(${-m[0]} ${-m[1]})`}>
							<Rope d={`M${a[0] - 24} ${a[1] - 46} Q${m[0]} ${m[1] - 6} ${b[0] + 24} ${b[1] + 46}`} w={42} color={c1} dark={c2} />
							<Rope d={`M${a[0] - 24} ${a[1] + 46} Q${m[0]} ${m[1] + 6} ${b[0] + 24} ${b[1] - 46}`} w={42} color={c1} dark={c2} />
							<circle cx={m[0]} cy={m[1]} r={40} fill={c1} stroke={c2} strokeWidth={6} />
						</g>
					)}
				</Layer>
			) : null}
			{children ? children({m, sari: nokta(2), orta: nokta(1)}) : null}
		</AbsoluteFill>
	);
};
const RIM = 'rgba(120,200,255,0.5)';
const Cay: React.FC<{x: number; y: number; f: number; s?: number; rot?: number}> = ({x, y, f, s = 1, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<path d="M-21 -34 Q-24 -8 -13 8 Q-24 26 -19 40 L19 40 Q24 26 13 8 Q24 -8 21 -34 Z" fill="#c4481c" stroke="#fff" strokeWidth={4} /><path d="M-21 -34 L21 -34 L22 -22 L-22 -22 Z" fill="#fff" opacity={0.75} />
		<path d={`M-7 -48 q${-9 - Math.sin(f / 5) * 5} -13 0 -26 q${9 + Math.sin(f / 5) * 5} -13 0 -24 M9 -48 q${-9 + Math.sin(f / 6) * 5} -13 0 -26`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
	</g>
);
/** Can oturmuş çayını içiyor. (x, y): oturduğu yer; ic: 0 bardak kucakta … 1 ağızda; kalk: 0 oturuyor … 1 ayakta */
const CanOturan: React.FC<{f: number; x: number; y: number; s?: number; ic: number; kalk?: number; expr?: Expression; rim?: string; view?: number}> = ({f, x, y, s = 0.68, ic, kalk = 0, expr = KEYIF, rim = RIM, view = 24}) => {
	const at = {x: x - 14, y: y - mix(606, 740, kalk) * s, s};
	const k = 1 - kalk;
	const P = {...POSES.oturma, view, prop: undefined, root: [0, 0.58 * k, -0.05 * k] as V3, lean: -4 * k, head: {pitch: -2 - ic * 5, yaw: -6, roll: Math.sin(f / 14) * 3}, legR: {fwd: 0.5 * k, out: 0.03}, legL: {fwd: 0.48 * k + Math.sin(f / 6) * 0.05 * k, out: 0.05}};
	const bas = at.y + 213 * k * s;
	const K = reach(CAN, at, P, {r: {p: [at.x - mix(74, 46, ic) * s * 1.3, bas + mix(270, 118, ic) * s], z: 86, hand: 'fist', pole: [0.9, 0.7, -0.3]}, l: {p: [at.x + 96 * s, bas + mix(330, 330, kalk) * s], z: 60, hand: 'relaxed'}});
	return <><Actor c={CAN} pose={K.pose} expr={expr} blink={blinkAt(f, 30, 95, 150, 210)} x={at.x} y={at.y} s={s} rim={rim} shadow={false} /><Layer><Cay x={K.r[0] - 4} y={K.r[1] - 34 * s * 1.3} f={f} s={s * 1.35} rot={ic * 12} /></Layer></>;
};
/** Mert saydam elde sarı ipi çekiyor */
const MertIp: React.FC<{f: number; p: V2; guc?: number; expr?: Expression}> = ({f, p, guc = 1, expr}) => {
	const c = cek(f) * guc;
	const at = {x: p[0] + 150 + c * 8, y: p[1] - 118, s: 0.6};
	const M = reach(MERT, at, {...POSES.ayakta, view: -50, lean: -17 - 10 * c, head: {pitch: -4 - c * 7, yaw: 10, roll: c * 5}, shrug: c * 8, legR: {fwd: 0.4, out: 0.05}, legL: {fwd: 0.04 + c * 0.05, out: 0.05}}, {
		r: {p: [p[0] + 8, p[1] + 34 + c * 8], z: 40, hand: 'fist', pole: [0.5, 0.8, -0.4]}, l: {p: [p[0] + 8, p[1] - 12 + c * 8], z: 60, hand: 'fist', pole: [0.5, 0.8, -0.4]},
	});
	return <><Actor c={MERT} pose={M.pose} expr={expr ?? (c > 0.5 ? HIKK : ZORLA)} x={at.x} y={at.y} s={at.s} rim={RIM} shadow={false} /><Layer><Ter f={f} x={at.x + 10} y={at.y} /></Layer></>;
};

// ---------------------------------------------------------------- 6 · parmaklarını ipler kaldırıyor
export const IPLER = 30, MERTGEL = 96, DUGUM = 143, BAGLI = 171, KIV = 191, KILITLEN = 223;
const IP_PLAN: Kesme[] = [[IPLER, 66, 1.35, 540, 1300, 1000, 1.2], [MERTGEL, DUGUM, 1.75, 690, 1330, 980, 1.6], [DUGUM, KIV, 1.5, 570, 1000, 930, 2.0], [KILITLEN, 262, 1.7, 640, 1180, 960, 1.85]];
export const Ip: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const nabiz = [0, 1, 2, 3].map((i) => range(f, 62 + i * 6, 82 + i * 6));
	const kalk = (i: number) => (f < 60 ? 1 : f < 96 ? 1 - Math.sin(range(f, 74 + i * 6, 92 + i * 6) * Math.PI) : 1);
	const kiv = easeInOut(range(f, KIV + 2, KIV + 22));
	const acik: HandDef = {...DUZ, fingers: DUZ.fingers.map((fi, i) => ({...fi, curl: [2 + 30 * (1 - kalk(i)), 4 + 20 * (1 - kalk(i)), 2]})) as HandDef['fingers']};
	const def = lerpDef(acik, {...DUZ, fingers: [DUZ.fingers[0], KILITLI.fingers[1], {curl: [12, 18, 8], spread: -6}, DUZ.fingers[3]]}, kiv);
	const ten = 1 - easeInOut(range(f, 8, 34));
	return (
		<AbsoluteFill style={{background: '#0b1730'}}>
			<Kadraj f={f} plan={IP_PLAN}>
				<Saydam f={f} def={def} ten={ten} ip={range(f, 14, 40)} nabiz={nabiz} dugum={f < DUGUM ? 0 : pop(f, DUGUM + 6) * (1 + Math.max(0, impulse(f, BAGLI + 3)) * 0.35)} kay={kiv * 66 + (f > KIV + 22 ? cek(f) * 6 : 0)}>
					{({m, sari}) => (
						<>
							{f >= DUGUM ? <CanOturan f={f} x={m[0]} y={m[1] + 8} ic={f < KILITLEN ? Math.sin(range(f, DUGUM + 16, KIV - 6) * Math.PI) : easeInOut(range(f, KILITLEN + 2, KILITLEN + 12))} /> : null}
							{f >= MERTGEL - 4 ? <MertIp f={f} p={sari(0.62)} guc={f > KIV + 20 ? 1.2 : 1} /> : null}
							{f >= MERTGEL - 4 && f < MERTGEL + 9 ? <Layer><Puff f={f} at={MERTGEL - 4} x={sari(0.62)[0] + 150} y={sari(0.62)[1] + 90} s={1.1} /></Layer> : null}
						</>
					)}
				</Saydam>
			</Kadraj>
			{Ust}
			{f >= 66 && f < MERTGEL ? <Txt top={196} a="ELİNİN İÇİNDE" b="İPLER VAR" size={112} /> : null}
			{f >= BAGLI ? <Txt top={196} a={f < KILITLEN ? 'İKİ İP' : 'ORTA KIVRIK,'} b={f < KILITLEN ? 'BİRBİRİNE BAĞLI' : 'YÜZÜK KİLİTLİ'} size={104} /> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 7 · eski piyanistler
const PIYANIST: CharacterSpec = {...MERT, id: 'piyanist', sneakers: false, inner: '#f6f2ea', colors: {...MERT.colors, hair: '#6b4a2c', hairSh: '#4a3019', hairHi: '#94704a', brow: '#54381f', top: '#25222c', topSh: '#121017', bottom: '#2d2a35', bottomSh: '#17151c', shoe: '#16141a', shoeSh: '#0b0a0d', sole: '#0b0a0d'}};
export const YAKIN = 47, KES = 84;
const Mum: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => { const t = Math.sin(f / 2.3 + x) * 4; return <g transform={`translate(${x} ${y})`}><circle cy={-104} r={130 + t * 3} fill="#ffb347" opacity={0.16} /><rect x={-13} y={-78} width={26} height={78} rx={5} fill="#f6ecd2" /><path d={`M0 ${-140 + t} Q19 -106 0 -86 Q-19 -106 0 ${-140 + t} Z`} fill="#ffd34f" /><path d={`M0 ${-118 + t} Q9 -100 0 -90 Q-9 -100 0 ${-118 + t} Z`} fill="#fff" /><rect x={-28} y={-4} width={56} height={12} rx={6} fill="#c79a3c" /></g>; };
const Makas: React.FC<{x: number; y: number; ac: number; s?: number}> = ({x, y, ac, s = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(-12) scale(${s})`}>{[-1, 1].map((k) => <g key={k} transform={`rotate(${k * ac})`}><path d={`M0 ${-k * 4} L-190 ${k * 4} L-182 ${-k * 12} L0 ${-k * 26} Z`} fill={k < 0 ? '#eef3f7' : '#c5d0d9'} stroke="#66737e" strokeWidth={4} strokeLinejoin="round" /><path d={`M0 0 L120 ${-k * 34}`} stroke="#8a6a2f" strokeWidth={18} strokeLinecap="round" /><circle cx={164} cy={-k * 48} r={40} fill="none" stroke="#c79a3c" strokeWidth={18} /></g>)}<circle r={13} fill="#8a6a2f" /></g>
);
export const Piyano: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const at = {x: 690, y: 300, s: 1.62};
	const c1 = Math.sin(f / 2.4), c2 = Math.sin(f / 2.4 + 2);
	const P = reach(PIYANIST, at, {...POSES.oturma, view: -68, lean: 9 + Math.sin(f / 8) * 5, head: {pitch: 8 + Math.sin(f / 8) * 7, yaw: 14, roll: Math.sin(f / 11) * 4}, legL: {fwd: 0.4, out: 0.05}}, {
		r: {p: [455 + c2 * 14, 1062 + c1 * 16], z: 60, hand: 'relaxed', pole: [0.6, 0.8, -0.4]}, l: {p: [430 - c1 * 20, 1058 + c2 * 16], z: 100, hand: 'relaxed', pole: [0.6, 0.8, -0.4]},
	});
	const ac = f < KES - 5 ? 20 + Math.sin(f / 4) * 3 : f < KES ? mix(22, 1, easeIn(range(f, KES - 5, KES))) : 1 + easeOut(range(f, KES + 4, KES + 12)) * 14;
	const kopuk = easeOut(range(f, KES, KES + 8));
	const oyn = (i: number) => (f > KES + 5 ? Math.max(0, Math.sin((f - KES) / 2.6 + i * 1.5)) : 0);
	const def: HandDef = {...DUZ, fingers: DUZ.fingers.map((d, i) => ({...d, curl: [2 + 26 * oyn(i), 4 + 18 * oyn(i), 2]})) as HandDef['fingers']};
	return (
		<AbsoluteFill style={{background: '#2a1712'}}>
			{f < YAKIN ? (
				<Cam z={1.02 + f * 0.0035} cx={500} cy={1000}>
					<AbsoluteFill style={{background: 'radial-gradient(60% 40% at 30% 38%, #a8602f, #3a1c18 78%)'}} />
					<Layer>
						{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * 190 + 30} y={0} width={70} height={1440} fill="#000" opacity={0.08} />)}
						<g transform="translate(800 560)"><rect x={-110} y={-150} width={220} height={270} rx={10} fill="#c79a3c" /><rect x={-88} y={-128} width={176} height={226} fill="#5b7a78" /><path d="M-88 98 L-88 40 Q-30 -20 20 30 Q60 -10 88 30 L88 98 Z" fill="#39524a" /></g>
						<rect y={1484} width={1080} height={436} fill="#4a261a" /><rect y={1484} width={1080} height={10} fill="#7a4428" />
						<ellipse cx={560} cy={1700} rx={620} ry={120} fill="#7a2f2c" /><ellipse cx={560} cy={1700} rx={560} ry={100} fill="none" stroke="#d9a24a" strokeWidth={8} opacity={0.6} />
						{/* piyano, yandan */}
						<rect x={-20} y={640} width={350} height={880} rx={12} fill="#1e1210" /><rect x={-20} y={640} width={350} height={26} fill="#4a2c22" /><rect x={6} y={720} width={270} height={300} rx={8} fill="none" stroke="#5a372a" strokeWidth={8} />
						<path d="M320 1064 L520 1064 L520 1122 L320 1150 Z" fill="#1e1210" /><rect x={322} y={1050} width={196} height={18} fill="#fbf6ea" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={334 + i * 31} y={1042} width={15} height={14} fill="#161616" />)}
						<path d="M470 1130 L494 1130 L488 1510 L468 1510 Z" fill="#1e1210" /><path d="M230 900 L330 846 L336 1030 L300 1036 Z" fill="#fbf6ea" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M262 ${918 + i * 28} L326 ${884 + i * 30}`} stroke="#444" strokeWidth={3} />)}
						<Mum x={70} y={640} f={f} /><Mum x={230} y={640} f={f + 9} />
					</Layer>
					<Actor c={PIYANIST} pose={P.pose} expr={E('Müzik', 0.35, [0, 1], [-3, -3, 1, 0], 'neutral')} x={at.x} y={at.y} s={at.s} rim="rgba(255,190,110,0.35)" />
					<Layer>{[0, 1, 2, 3].map((i) => { const t = (f / 40 + i / 4) % 1; return <g key={i} transform={`translate(${420 + i * 40 + Math.sin(t * 8 + i) * 30} ${960 - t * 460}) scale(${0.8 + t * 0.5})`} fill="#ffe6b0" opacity={Math.sin(t * Math.PI)}><ellipse rx={17} ry={13} transform="rotate(-20)" /><rect x={11} y={-72} width={7} height={70} />{i % 2 ? <path d="M11 -72 q34 8 32 42 q-8 -22 -32 -22 Z" /> : null}</g>; })}</Layer>
				</Cam>
			) : (
				<Kadraj f={f} plan={[[YAKIN, KES + 7, 1.55, 580, 1040, 930, 1.72], [KES + 7, 130, 1.02, 540, 1000, 960, 1.08]]}>
					<Saydam f={f} def={def} renk={['#e9c79b', '#a86f3c']} zemin="radial-gradient(60% 45% at 50% 58%, #8a5228, #22100b 90%)" kopuk={kopuk} gevsek={f >= KES + 3 ? 1 : 0}>
						{({m}) => <Layer><Makas x={m[0] + mix(330, 118, easeOut(range(f, YAKIN + 2, KES - 10))) + easeIn(range(f, KES + 6, KES + 18)) * 520} y={m[1] - 10} ac={ac} s={0.8} />{f >= KES && f < KES + 9 ? [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * 6.28; const r = 60 + (f - KES) * 14; return <path key={i} d={`M${m[0] + Math.cos(a) * r} ${m[1] + Math.sin(a) * r} l${Math.cos(a) * 34} ${Math.sin(a) * 34}`} stroke="#ffe27a" strokeWidth={10} strokeLinecap="round" />; }) : null}</Layer>}
					</Saydam>
				</Kadraj>
			)}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,8,4,0.85) 0%, rgba(20,8,4,0.4) 20%, rgba(0,0,0,0) 34%)'}} />
			<Pill y={250} t={f < YAKIN ? '1800’LER' : 'BAĞI KESTİRDİLER'} bg="#f0d9a8" ink="#3a1f12" size={64} a={f < YAKIN ? pop(f, 2) : pop(f, YAKIN + 3)} />
			{f >= YAKIN ? <div style={{position: 'absolute', left: 0, right: 0, top: 372, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 34, color: '#f3dcb4', opacity: 0.85}}>temsilî anlatım</div> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 8 · orta parmağını aç ve kaldır
export const AC = 46, FIRLA = 100, MASADA = 88, DUS = FIRLA + 24;
const ACIK: HandDef = {...KILITLI, fingers: [KILITLI.fingers[0], {curl: [13, 15, 8], spread: 1}, KILITLI.fingers[2], KILITLI.fingers[3]]};
const AC_PLAN: Kesme[] = [[0, 24, 1.7, 650, 1200, 960, 1.6], [24, AC, 2.1, 560, 960, 900, 2.25]];
/** Havada takla atan / masada yatan Mert. t: 0 fırladı … 1 düştü */
const UcanMert: React.FC<{f: number; t: number; expr: Expression; talk?: number}> = ({f, t, expr, talk = 0}) => {
	const e = Math.min(1, t);
	const x = mix(890, 812, e), y = mix(880, 996, e) - Math.sin(e * Math.PI) * 190, r = mix(-20, -450, easeInOut(e * 0.9 + 0.1 * e)), s = mix(1.12, 0.72, e);
	const sal = (k: number) => Math.sin(f * 0.9 + k) * (1 - e);
	const P = {...POSES.ayakta, view: mix(-40, 78, easeInOut(e)), head: {pitch: -8 + sal(1) * 14, roll: sal(2) * 10}, r: {h: [0.5, -0.2 + sal(0) * 0.5 + e * 0.55, 0.35] as V3, pole: [1, 0.4, -0.4] as V3, hand: 'open' as const}, l: {h: [0.5, -0.1 + sal(3) * 0.5 + e * 0.6, 0.35] as V3, pole: [1, 0.4, -0.4] as V3, hand: 'open' as const}, legR: {fwd: 0.35 * (1 - e) + sal(1) * 0.25, out: 0.12, lift: 0.2 * (1 - e)}, legL: {fwd: -0.2 * (1 - e) - sal(1) * 0.25, out: 0.12, lift: 0.1 * (1 - e)}};
	return <Layer><g transform={`translate(${x} ${y - (e >= 1 ? Math.max(0, impulse(f, DUS)) * 30 : 0)}) rotate(${r}) scale(${s}) translate(0 -372)`}><Character c={MERT} pose={P} expr={expr} talk={talk} shadow={false} /></g></Layer>;
};
const Yildiz: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => <>{[0, 1, 2, 3].map((i) => { const a = f / 7 + (i * Math.PI) / 2; return <path key={i} transform={`translate(${x + Math.cos(a) * 66} ${y + Math.sin(a) * 18}) scale(${0.8 + 0.25 * Math.sin(a)})`} d="M0 -17 L5 -5 L17 -5 L7 3 L11 15 L0 8 L-11 15 L-7 3 L-17 -5 L-5 -5 Z" fill="#ffd34f" />; })}</>;
/** Bırakılmış halat: parmakta sarılı kalır, ucu masaya düşer */
const GevsekHalat: React.FC<{tie: V2; k: number; w: number}> = ({tie, k, w}) => { const uc: V2 = [mix(720, 930, k), mix(780, 1262, easeIn(k))]; return <Layer><Rope d={`M${tie.join(' ')} C${tie[0] + 90} ${mix(tie[1] - 40, tie[1] + 190, k)} ${uc[0] - 190} ${uc[1] + 60 * k} ${uc.join(' ')} q60 -30 ${80 * k} 40`} w={24} /><Sargi p={tie} w={w} /></Layer>; };
export const Ac: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	if (f < MASADA) {
		const kalk = easeInOut(range(f, AC + 2, AC + 18));
		const acil = easeInOut(range(f, AC + 10, AC + 30));
		const def = lerpDef({...DUZ, fingers: [DUZ.fingers[0], KILITLI.fingers[1], {curl: [12, 18, 8], spread: -6}, DUZ.fingers[3]]}, DUZ, acil);
		return (
			<AbsoluteFill style={{background: '#0b1730'}}>
				<Kadraj f={f} plan={AC_PLAN}>
					<Saydam f={f} def={def} kay={(1 - acil) * 66} gevsek={acil > 0.6 ? 1 : 0} dugum={1 + Math.max(0, impulse(f, AC + 28)) * 0.3}>
						{({m, sari}) => <><CanOturan f={f} x={m[0] - kalk * 150} y={m[1] + 8 + kalk * 90} ic={f < 24 ? 0.1 : Math.sin(range(f, 24, AC) * Math.PI)} kalk={kalk} expr={f > 26 ? E('Hı?', 1.15, [2, 2], [-5, -2, 1, 0], 'neutral') : KEYIF} /><MertIp f={f} p={sari(0.62)} expr={f < 24 ? E('Bitkin', 0.5, [0, 1], [-3, -3, 2, -3], 'o') : undefined} guc={f < 24 ? 0.4 : 1} /></>}
					</Saydam>
				</Kadraj>
				{Ust}
				{f >= AC ? <Txt top={196} a="ORTA PARMAĞINI" b="AÇ…" size={112} /> : null}
			</AbsoluteFill>
		);
	}
	const fir = f >= FIRLA;
	const k3 = fir ? easeOut(range(f, FIRLA, FIRLA + 5)) + impulse(f, FIRLA + 4) * 0.22 : 0;
	const t = range(f, FIRLA, DUS);
	const at: HandAt = {...EL, def: lift(ACIK, [0, 0, 0, k3 * 1.15, 0])};
	const g = handGeo(at);
	const tie = g.on(2, 2, 0.35);
	const M = {...M1};
	const c = cek(f) * 1.2;
	const hz = reach(MERT, M, {...POSES.ayakta, view: -46, lean: -20 - c * 9, head: {pitch: -8, yaw: 12}, shrug: 6, legR: {fwd: 0.4, out: 0.05}, legL: {fwd: 0.04, out: 0.05}}, {r: {p: [694 + c * 24, 790 - c * 12], z: 40, hand: 'fist', pole: [0.5, 0.8, -0.4]}, l: {p: [770 + c * 26, 740 - c * 12], z: 60, hand: 'fist', pole: [0.5, 0.8, -0.4]}});
	return (
		<AbsoluteFill style={{background: '#123'}}>
			<Kadraj f={f} plan={[[MASADA, FIRLA, 1.32, 560, 1060, 960, 1.42]]}><Cam z={1 + (Math.max(0, impulse(f, FIRLA)) + Math.max(0, impulse(f, DUS))) * 0.03} dy={impulse(f, DUS) * 14}>
				<Masa y={900} wall={WALL[0]} wall2={WALL[1]} />
				{fir ? <Layer><g opacity={range(f, FIRLA, FIRLA + 5) * 0.5} transform={`translate(${tie[0]} ${tie[1]}) rotate(${f * 0.7})`}>{Array.from({length: 12}, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 0 L-70 -1500 L70 -1500 Z" fill="#ffe9a0" opacity={0.35} />)}</g></Layer> : null}
				{t >= 1 ? <Layer><ellipse cx={812} cy={1046} rx={280} ry={18} fill="#2a1206" opacity={0.45} /></Layer> : null}
				{fir ? <UcanMert f={f} t={t} expr={SOK} talk={t < 1 ? 0.7 : 0} /> : null}
				<HandShadow at={at} />
				<Layer><BigHand {...at} /></Layer>
				{fir ? <GevsekHalat tie={tie} k={range(f, FIRLA, FIRLA + 14)} w={g.L * 0.05} /> : (
					<><Layer><Rope d={`M${hz.r.join(' ')} L${hz.l.join(' ')} Q${hz.l[0] + 100} ${hz.l[1] + 70} ${hz.l[0] + 80} ${hz.l[1] + 380}`} w={24} /></Layer><Actor c={MERT} pose={hz.pose} expr={HIKK} x={M.x} y={M.y} s={M.s} /><Layer><Rope d={`M${tie.join(' ')} L${lerp2(tie, hz.r, 0.985).join(' ')}`} w={24} /><Sargi p={tie} w={g.L * 0.05} /></Layer></>
				)}
				<Layer>{fir ? <><Isinlar p={[tie[0], tie[1] - 30]} k={1} /><Confetti n={50} seed="yz" f={(f - FIRLA) * 5 + 60} colors={KONFETI} fall={3} size={1.1} /></> : null}<Tik f={f} at={FIRLA + 6} p={[tie[0] - 20, tie[1] - 200]} s={1.15} />{t >= 1 ? <Yildiz f={f} x={600} y={930} /> : null}</Layer>
			</Cam></Kadraj>
			{Ust}
			{fir ? <Txt top={196} a="KİLİT" b="AÇILDI!" size={mix(128, 140, Math.max(0, impulse(f, FIRLA)))} /> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 9 · Can yine oturuyor: kilit kapanır → ilk kare
export const GELDI = 62, ZIPLA = 100, OTUR = 113;
const SON_PLAN: Kesme[] = [[62, ZIPLA - 4, 1.3, 520, 900, 960, 1.36], [OTUR + 4, 140, 1.4, 470, 1090, 980, 1.3]];
export const Son: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const kapali = f >= OTUR;
	const bas = easeIn(range(f, OTUR - 2, OTUR + 5));
	const el = (i: number) => (f < ZIPLA ? 0.5 + 0.5 * Math.sin(f / 4.2 + i * 1.3) : 0) * (1 - range(f, ZIPLA - 8, ZIPLA));
	const at: HandAt = {...EL, def: kapali && bas >= 1 ? KILITLI : lerpDef(lift(ACIK, [el(0) * 0.6, el(1) * 0.6, el(2) * 0.6, 0.35 + el(3) * 0.75 * 1, el(4) * 0.6]), KILITLI, bas)};
	const g = handGeo(at);
	const tie = g.on(2, 2, 0.35);
	const bog = handGeo({...EL}).on(1, 0);
	const yur = range(f, 6, GELDI);
	const z = range(f, ZIPLA, OTUR);
	const cy = {x: mix(-140, 400, easeInOut(yur)), s: 0.68};
	const ayak = 1010;
	const w = walkCycle((f / 26) % 1);
	const yuru = f < GELDI;
	const canAt = {x: cy.x, y: ayak - 740 * cy.s, s: cy.s};
	const cp = reach(CAN, canAt, {...(yuru ? w : POSES.ayakta), view: yuru ? 62 : 30, head: {yaw: yuru ? 10 : 16, pitch: 4, roll: Math.sin(f / 9) * 3}}, {l: {p: [canAt.x + 58, canAt.y + (yuru ? 190 : mix(190, 98, Math.sin(range(f, GELDI + 12, ZIPLA - 6) * Math.PI))) * 0.9], z: 90, hand: 'fist', pole: [0.9, 0.7, -0.3]}});
	const oturan = <CanOturan f={f} x={bog[0] + 6} y={bog[1] - 14 + impulse(f, OTUR) * 16} s={0.66} ic={easeInOut(range(f, 132, 146))} rim="rgba(0,0,0,0)" />;
	return (
		<AbsoluteFill style={{background: '#123'}}>
			<Kadraj f={f} plan={SON_PLAN}><Cam z={1 + Math.max(0, impulse(f, OTUR)) * 0.03} dy={impulse(f, OTUR) * 12}>
				{f < OTUR + 4 ? (
					<>
						<Masa y={900} wall={WALL[0]} wall2={WALL[1]} />
						<Layer><ellipse cx={812} cy={1046} rx={280} ry={18} fill="#2a1206" opacity={0.45} /></Layer>
						<UcanMert f={f + 300} t={1} expr={f < 58 ? E('Sersem', 0.6, [Math.sin(f / 5) * 3, Math.cos(f / 5) * 2], [-4, -4, 2, -2], 'o') : E('Bakış', 1.1, [0, -2], [-4, -1, 0, 0], 'side')} talk={0} />
						{z <= 0 ? <><Actor c={CAN} pose={cp.pose} expr={f > GELDI ? E('Sakin', 0.9, [2, 1.4], [-3, 1, 0, 0], 'neutral') : KEYIF} blink={blinkAt(f, 40, 84)} x={canAt.x} y={canAt.y} s={canAt.s} /><Layer><Cay x={cp.l[0] + 4} y={cp.l[1] - 30} f={f} s={0.92} /></Layer></> : null}
						<HandShadow at={at} />
						<Layer><BigHand {...at} /></Layer>
						<GevsekHalat tie={tie} k={1} w={g.L * 0.05} />
						<Layer>{f < 62 ? <Yildiz f={f} x={600} y={930} /> : null}</Layer>
						{z > 0 ? <CanOturan f={f} x={mix(400, bog[0] + 6, z)} y={mix(ayak, bog[1] - 14, easeIn(z)) - Math.sin(z * Math.PI) * 210} s={mix(0.68, 0.66, z)} ic={0} kalk={1 - easeInOut(z)} rim="rgba(0,0,0,0)" /> : null}
					</>
				) : <Asil f={f - 173 + HAMLE * 20} can={oturan} />}
			</Cam></Kadraj>
			{Ust}
		</AbsoluteFill>
	);
};

/** Kapak: yazı ve Mert 3:4 ve 4:5 kırpmanın içinde */
export const YuzukKapak: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: WALL[0]}}>
			<Cam dy={190}><Asil f={2} guc={1.1} /></Cam>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,16,30,0.9) 0%, rgba(10,16,30,0.55) 26%, rgba(0,0,0,0) 40%)'}} />
			<Txt top={318} a="BU PARMAĞIN" b="KİLİTLİ" size={138} />
		</AbsoluteFill>
	);
};
