// Ev Genci Kerem · Bölüm 2 · Sahne 4 "Babadan kariyer tavsiyesi" (salon, akşam).
// 4.1 geniş: Baba koltukta çayla, TV'nin mavi titreşimi + abajur; Kerem kapıdan girer · 4.2–4.6 karşılıklı, kesmeler hızlanır
// 4.7 Baba düşünür, çaydan yudum · 4.8 "Senin bu bölümde hiç mi tanıdığın yok?" mini yaklaşma · 4.9 Kerem sessizce odasına döner
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {BABA, KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, POSES, walkCycle} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {Actor, easeInOut, easeOut, H, Layer, range, smooth01, W} from './props';
import {TeaGlass} from './Sahne4';

const b = (from: number, to: number, at: number, text: string): Line => ({who: 'baba', ep: 2, from, to, at, text});
const k = (from: number, to: number, at: number, text: string): Line => ({who: 'kerem', ep: 2, from, to, at, text});
export const B2S4_LINES: Line[] = [
	b(0.1, 1.77, 1.2, 'Ne yaptın oğlum, iş buldun mu?'),
	k(36.92, 38.8, 3.2, 'Baba, herkes tecrübe istiyor.'),
	b(2.16, 3.84, 5.35, 'E çalışıp tecrübe kazan o zaman.'),
	k(39.11, 41.22, 7.2, 'Çalışabilmek için tecrübe istiyorlar zaten.'),
	b(4.16, 5.87, 9.45, 'E tecrübe kazanacağın bir iş bul.'),
	k(41.5, 42.92, 11.25, 'Onlar da tecrübe istiyor!'),
	b(6.42, 8.74, 16.1, 'Senin bu bölümde hiç mi tanıdığın yok?'),
];
const L = B2S4_LINES;
const fr = (s: number) => Math.round(s * 30);

export const B2S4 = {
	genis: 0,
	k1: fr(L[1].at - 0.2),
	b1: fr(L[2].at - 0.2),
	k2: fr(L[3].at - 0.15),
	b2: fr(L[4].at - 0.12),
	k3: fr(L[5].at - 0.08),
	yudum: fr(lineEnd(L[5]) + 0.1),
	son2: fr(lineEnd(L[6]) + 0.35),
	son: fr(lineEnd(L[6]) + 0.35 + 3.6),
};
export const B2SAHNE4_FRAMES = B2S4.son;
// ses betiği için: yudum anı, Kerem'in kalkıp gittiği an, kapı
export const B2S4_EVENTS = {sip: B2S4.yudum / 30 + 1.0, leave: B2S4.son2 / 30 + 0.5, door: B2S4.son2 / 30 + 3.2};
const EV = B2S4_EVENTS;

// ---------- ifadeler ----------
const BABA_TV: Expression = {name: 'TV izliyor', eyeOpen: 0.85, look: [-2.2, 0], brows: [0, 0, 0, 0], mouth: 'neutral'};
const BABA_ASK: Expression = {name: 'Gözlük üstünden', eyeOpen: 0.95, look: [-1.6, -1.6], brows: [-3, 0.5, 0.6, 0.5], mouth: 'neutral'};
const BABA_SURE: Expression = {name: 'Çok emin', eyeOpen: 0.9, look: [-1.5, -0.6], brows: [-1.5, -1.5, 0.3, 2], mouth: 'neutral'};
const BABA_THINK: Expression = {name: 'Düşünüyor', eyeOpen: 0.7, look: [-0.6, -1.4], brows: [-2.5, 0.8, 0.8, 0.5], mouth: 'side'};
const BABA_SIP: Expression = {name: 'Yudum', eyeOpen: 0.35, look: [0, 1], brows: [0, 0, 0, 0], mouth: 'neutral'};
const BABA_SERIOUS: Expression = {name: 'Ciddi', eyeOpen: 0.95, look: [-1.6, -1.2], brows: [-3.5, -3.5, 0.8, 2.5], mouth: 'neutral'};
const K_TIRED: Expression = {name: 'Yorgun', eyeOpen: 0.72, look: [1.8, -0.2], brows: [0.6, 0.6, 0.2, -1.5], mouth: 'neutral'};
const K_EXPLAIN: Expression = {name: 'Anlatıyor', eyeOpen: 0.95, look: [1.8, -0.2], brows: [-2, -2, 0.6, -1], mouth: 'neutral'};
const K_LOUD: Expression = {name: 'Sesi yükseliyor', eyeOpen: 1.15, look: [1.8, -0.3], brows: [-4, -4, 1.2, -2], mouth: 'neutral'};
const K_BLANK: Expression = {name: 'Söndü', eyeOpen: 0.55, look: [1.6, 0.3], brows: [1, 1, -0.3, -2], mouth: 'neutral'};

// ---------- pozlar (Baba sağda, sola bakar · Kerem solda kapıda, sağa bakar) ----------
const SIT = POSES.oturma;
const BABA_HOLD: Pose = {
	...SIT,
	id: 'b-koltuk',
	name: 'Koltukta, elde çay',
	prop: undefined,
	view: -30,
	lean: 2,
	head: {pitch: 4, yaw: -8},
	r: {h: [-0.28, 0.5, 0.62], pole: [1, 0.6, -0.2], hand: 'fist', prop: 'glass'},
	l: {at: 'knee', h: [0, -10, 6], pole: [0.5, 0.2, -1], hand: 'relaxed', dir: [0, 0.35, 1]},
};
const BABA_RAISE: Pose = {...BABA_HOLD, id: 'b-yudum', name: 'Bardak ağızda', head: {pitch: -8, yaw: -6}, r: {at: 'chin', h: [-4, 8, 30], pole: [1, 0.8, -0.2], hand: 'fist', prop: 'glass', propTilt: -30}};
const BABA_OPEN: Pose = {...BABA_HOLD, id: 'b-acik', name: 'Avuç açık', l: {h: [0.45, 0.35, 0.55], pole: [1, 0.5, -0.3], hand: 'open', dir: [-0.3, -0.4, 1]}};
const BABA_POINT: Pose = {...BABA_HOLD, id: 'b-isaret', name: 'İşaret parmağı', head: {pitch: 2, yaw: -10}, l: {h: [0.38, -0.05, 0.5], pole: [1, 0.8, -0.2], hand: 'point', dir: [-0.1, -1, 0.3]}};

const K_STAND: Pose = {...POSES.ayakta, id: 'k-kapi', name: 'Kapıda', view: 32, head: {pitch: 2, yaw: 6}, shrug: -1};
const K_ARMS: Pose = {
	...K_STAND,
	id: 'k-anlatir',
	name: 'Eller açık',
	r: {h: [0.35, 0.45, 0.45], pole: [0.3, 1, -0.6], hand: 'open', dir: [0.4, -0.5, 0.7]},
	l: {h: [0.3, 0.5, 0.4], pole: [0.3, 1, -0.6], hand: 'open', dir: [0.4, -0.5, 0.7]},
};
const K_LOUD_P: Pose = {...K_ARMS, id: 'k-yuksek', name: 'Kollar havada', shrug: 4, r: {h: [0.5, 0.1, 0.4], pole: [0.3, 1, -0.6], hand: 'open', dir: [0.3, -0.8, 0.5]}, l: {h: [0.45, 0.15, 0.4], pole: [0.3, 1, -0.6], hand: 'open', dir: [0.3, -0.8, 0.5]}};

// ---------- set: salon, akşam ----------
/** TV titreşimi (0…1): sahne dışındaki TV'nin mavi ışığı */
const tvFlicker = (f: number) => 0.55 + 0.25 * Math.sin(f * 0.37) + 0.2 * Math.sin(f * 1.13 + 1) * Math.sin(f * 0.21);

const Salon: React.FC<{f: number}> = ({f}) => (
	<>
		<defs>
			<linearGradient id="b4-wall" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#a89077" />
				<stop offset="1" stopColor="#8a735d" />
			</linearGradient>
			<radialGradient id="b4-lamp" cx="0.5" cy="0.5" r="0.5">
				<stop offset="0" stopColor="#ffd28a" stopOpacity={0.75} />
				<stop offset="1" stopColor="#ffd28a" stopOpacity={0} />
			</radialGradient>
			<pattern id="b4-paper" width="60" height="60" patternUnits="userSpaceOnUse">
				<path d="M30 8 q8 14 0 22 q-8 -8 0 -22 Z" fill="#000" opacity={0.035} />
			</pattern>
		</defs>
		<rect width={W} height={H} fill="url(#b4-wall)" />
		<rect width={W} height={1300} fill="url(#b4-paper)" />
		{/* lambri */}
		<rect x={-20} y={1120} width={W + 40} height={200} fill="#6e5846" />
		<rect x={-20} y={1120} width={W + 40} height={14} fill="#5a4636" />
		{/* koridor kapısı (solda): içerisi loş, koridor lambası */}
		<rect x={40} y={430} width={360} height={900} fill="#2b2420" />
		<rect x={60} y={450} width={320} height={880} fill="#3b322b" />
		<path d="M60 450 L380 450 L380 1330 L60 1330 Z" fill="#f3c98a" opacity={0.12} />
		<rect x={28} y={418} width={384} height={24} fill="#d8c8b0" />
		<rect x={28} y={418} width={22} height={920} fill="#d8c8b0" />
		<rect x={390} y={418} width={22} height={920} fill="#d8c8b0" />
		{/* duvarda çerçeveli manzara ve aile fotoğrafı */}
		<rect x={520} y={420} width={300} height={210} fill="#6b4a32" />
		<rect x={536} y={436} width={268} height={178} fill="#8fb0c4" />
		<path d="M536 614 L620 520 L690 580 L740 530 L804 614 Z" fill="#5d7a52" />
		<rect x={860} y={470} width={120} height={150} fill="#6b4a32" />
		<rect x={872} y={482} width={96} height={126} fill="#e8dcc6" />
		<circle cx={920} cy={530} r={22} fill="#a88a70" />
		<rect x={895} y={555} width={50} height={45} rx={12} fill="#7a8fa6" />
		{/* abajur (sağda, koltuğun arkasında) */}
		<circle cx={980} cy={760} r={360} fill="url(#b4-lamp)" />
		<rect x={972} y={800} width={14} height={560} fill="#3a2f27" />
		<path d="M900 660 L1060 660 L1030 800 L930 800 Z" fill="#f2dcb0" />
		<path d="M930 800 L1030 800" stroke="#c9a96f" strokeWidth={6} />
		{/* zemin: halı */}
		<rect x={-20} y={1320} width={W + 40} height={700} fill="#5a4234" />
		<path d="M-20 1420 L1100 1420 L1100 2000 L-20 2000 Z" fill="#8a3e34" />
		<path d="M-20 1450 L1100 1450 M-20 1960 L1100 1960" stroke="#d1a46a" strokeWidth={8} opacity={0.6} />
		{/* TV ışığı (soldan) */}
		<rect width={W} height={H} fill="#7fb0ff" opacity={0.08 * tvFlicker(f)} style={{mixBlendMode: 'screen'}} />
	</>
);

/** Koltuk sırtı ve oturağı (Baba'nın arkasında); kolçak ve yan sehpa önde */
const ChairBack: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M-170 -10 Q-180 -330 0 -350 Q180 -330 170 -10 Z" fill="#6f7d5a" />
		<path d="M-150 -30 Q-155 -300 0 -318 Q155 -300 150 -30 Z" fill="#7d8c66" />
		<rect x={-200} y={-20} width={400} height={150} rx={40} fill="#65724f" />
	</g>
);
const ChairFront: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={120} y={-80} width={100} height={230} rx={40} fill="#5b6847" />
		<rect x={-210} y={130} width={420} height={70} rx={20} fill="#4d593c" />
		<rect x={-190} y={200} width={20} height={50} fill="#3a2f27" />
		<rect x={170} y={200} width={20} height={50} fill="#3a2f27" />
	</g>
);
const SideTable: React.FC<{x: number; y: number; s?: number; tea?: number}> = ({x, y, s = 1, tea = 0.9}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<ellipse cx={0} cy={0} rx={110} ry={22} fill="#7a5a40" />
		<rect x={-8} y={0} width={16} height={190} fill="#5a4636" />
		<ellipse cx={0} cy={190} rx={60} ry={12} fill="#5a4636" />
		{/* demlik ve şekerlik */}
		<ellipse cx={-50} cy={-6} rx={30} ry={8} fill="#e8e1d4" />
		<path d="M-74 -6 Q-80 -56 -50 -60 Q-20 -56 -26 -6 Z" fill="#d8452e" />
		<rect x={-56} y={-72} width={12} height={14} rx={4} fill="#d8452e" />
		{/* bardak Baba'nın elinde: masada boş tabak */}
		<ellipse cx={40} cy={-2} rx={38} ry={8} fill="#d8d2c6" />
		{tea > 0 ? <TeaGlass x={40} y={2} tea={tea} s={0.8} /> : null}
	</g>
);

// ---------- çekimler ----------
const BABA_W = {x: 760, y: 700, s: 1.45};
const KEREM_DOOR = {x: 230, y: 560, s: 1.4};

/** 4.1 / 4.9 geniş: salon. enter: Kerem kapıya gelir (0…1) · leave: Kerem döner ve koridora yürür (0…1) */
const ShotWide: React.FC<{start: number; enter?: boolean; leave?: boolean}> = ({start, enter, leave}) => {
	const lf = useCurrentFrame();
	const f = lf + start;
	const t = f / 30;
	const talk = talkAt(L, 'baba', f);
	// Kerem: girişte koridordan kapıya yürür; çıkışta döner, sırtı kameraya, koridorun içine yürür (küçülür)
	let kp: Pose = K_STAND;
	let kx = KEREM_DOOR.x;
	let ky = KEREM_DOOR.y;
	let ks = KEREM_DOOR.s;
	let kExpr = K_TIRED;
	let kOpacity = 1;
	if (enter) {
		const w = range(lf, 0, 24);
		kx = KEREM_DOOR.x - 160 * (1 - easeOut(w));
		if (w < 1) kp = {...walkCycle(lf / 16), view: 60};
	}
	if (leave) {
		const lt = t - EV.leave;
		const turn = smooth01(range(lt, 0, 0.5));
		const walk = range(lt, 0.45, 2.6);
		kExpr = K_BLANK;
		if (lt > 0) kp = lerpPose(K_STAND, {...K_STAND, view: 180}, turn);
		if (walk > 0) {
			kp = {...walkCycle(walk * 2.6), view: 180};
			ks = KEREM_DOOR.s * (1 - 0.32 * walk);
			ky = KEREM_DOOR.y + 120 * walk;
			kx = KEREM_DOOR.x + 10 * walk;
		}
		kOpacity = 1 - smooth01(range(lt, 2.0, 2.6));
	}
	const babaExpr = t < L[0].at - 0.25 ? BABA_TV : t < lineEnd(L[0]) + 0.5 ? BABA_ASK : leave ? {...BABA_TV, look: [-2, -0.6] as [number, number]} : BABA_ASK;
	const z = enter ? 1.0 + 0.04 * easeInOut(range(lf, 0, 100)) : 1.0;
	return (
		<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 1000px'}}>
			<Layer>
				<Salon f={f} />
			</Layer>
			{/* koridor: Kerem kapı boşluğunun içinde kalır */}
			<AbsoluteFill style={{clipPath: 'inset(442px 680px 580px 60px)', opacity: kOpacity}}>
				<Actor c={KEREM_EV} pose={kp} expr={kExpr} x={kx} y={ky} s={ks} blink={(f % 97) < 4 ? 1 : 0} rim="rgba(255,214,150,0.35)" />
			</AbsoluteFill>
			<Layer>
				<ChairBack x={BABA_W.x} y={1330} s={1} />
			</Layer>
			<Actor c={BABA} pose={BABA_HOLD} expr={babaExpr} talk={talk} x={BABA_W.x} y={BABA_W.y} s={BABA_W.s} blink={(f % 89) < 4 ? 1 : 0} rim="rgba(150,190,255,0.5)" />
			<Layer>
				<ChairFront x={BABA_W.x} y={1330} s={1} />
				<SideTable x={520} y={1300} tea={0} />
			</Layer>
		</AbsoluteFill>
	);
};

/** Baba yakın: koltukta, sağda; TV ışığı yüzünde */
const ShotBaba: React.FC<{start: number; pose: Pose | ((f: number) => Pose); expr: (f: number) => Expression; push?: number; pushAt?: number}> = ({start, pose, expr, push = 0, pushAt = 0}) => {
	const lf = useCurrentFrame();
	const f = lf + start;
	const z = 1 + easeInOut(range(lf, pushAt, pushAt + 60)) * push;
	const p = typeof pose === 'function' ? pose(f) : pose;
	return (
		<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '600px 700px'}}>
			<Layer blur={9}>
				<g transform="translate(-520 -260) scale(1.6)">
					<Salon f={f} />
				</g>
			</Layer>
			<Layer blur={4}>
				<ChairBack x={600} y={1500} s={2.3} />
			</Layer>
			<Actor c={BABA} pose={p} expr={expr(f)} talk={talkAt(L, 'baba', f)} blink={(f % 89) < 4 ? 1 : 0} x={600} y={430} s={3.1} rim="rgba(150,190,255,0.6)" />
			<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(120,170,255,0.32), rgba(120,170,255,0) 55%)', mixBlendMode: 'screen', opacity: tvFlicker(f)}} />
		</AbsoluteFill>
	);
};

/** Kerem orta yakın: kapıda, solda; arkası loş koridor */
const ShotKerem: React.FC<{start: number; pose: Pose; expr: Expression}> = ({start, pose, expr}) => {
	const lf = useCurrentFrame();
	const f = lf + start;
	return (
		<AbsoluteFill>
			<Layer blur={9}>
				<g transform="translate(-60 -330) scale(1.9)">
					<Salon f={f} />
				</g>
			</Layer>
			<Actor c={KEREM_EV} pose={pose} expr={expr} talk={talkAt(L, 'kerem', f)} blink={(f % 101) < 4 ? 1 : 0} x={470} y={470} s={3.1} rim="rgba(255,214,150,0.45)" />
			<AbsoluteFill style={{background: 'linear-gradient(270deg, rgba(120,170,255,0.18), rgba(120,170,255,0) 50%)', mixBlendMode: 'screen', opacity: tvFlicker(f)}} />
		</AbsoluteFill>
	);
};

export const B2Sahne4: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const seq = (a: number, z: number, node: React.ReactNode) => (
		<Sequence from={a} durationInFrames={z - a}>
			{node}
		</Sequence>
	);
	// 4.7 yudum: bardağı kaldırır, içer, indirir; sonra 4.8 ciddi soru
	const sipPose = (ff: number) => {
		const t = ff / 30;
		const up = smooth01(range(t, EV.sip - 0.45, EV.sip)) * (1 - smooth01(range(t, EV.sip + 0.9, EV.sip + 1.35)));
		return lerpPose(BABA_HOLD, BABA_RAISE, up);
	};
	const sipExpr = (ff: number) => {
		const t = ff / 30;
		if (t < EV.sip - 0.3) return BABA_THINK;
		if (t < EV.sip + 1.0) return BABA_SIP;
		if (t < L[6].at - 0.3) return BABA_THINK;
		return BABA_SERIOUS;
	};
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{seq(B2S4.genis, B2S4.k1, <ShotWide start={B2S4.genis} enter />)}
			{seq(B2S4.k1, B2S4.b1, <ShotKerem start={B2S4.k1} pose={K_STAND} expr={K_TIRED} />)}
			{seq(B2S4.b1, B2S4.k2, <ShotBaba start={B2S4.b1} pose={BABA_OPEN} expr={() => BABA_SURE} />)}
			{seq(B2S4.k2, B2S4.b2, <ShotKerem start={B2S4.k2} pose={K_ARMS} expr={K_EXPLAIN} />)}
			{seq(B2S4.b2, B2S4.k3, <ShotBaba start={B2S4.b2} pose={BABA_POINT} expr={() => BABA_SURE} push={0.05} />)}
			{seq(B2S4.k3, B2S4.yudum, <ShotKerem start={B2S4.k3} pose={K_LOUD_P} expr={K_LOUD} />)}
			{seq(B2S4.yudum, B2S4.son2, <ShotBaba start={B2S4.yudum} pose={sipPose} expr={sipExpr} push={0.08} pushAt={fr(L[6].at - 0.6) - B2S4.yudum} />)}
			{seq(B2S4.son2, B2S4.son, <ShotWide start={B2S4.son2} leave />)}
			<Grade vignette={0.65} />
			<Subtitle lines={L} f={f} />
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};

