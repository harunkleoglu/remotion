// Ev Genci Kerem · Bölüm 3 · Sahne 4 "Bulaşır" (mutfak).
// 4.1 Anne ocak başında ilham verir, Kerem kapıda: "Anne, ocak hâlâ açık!" · 4.2 Baba sandalyede: "Ben istikrar diyorum."
// 4.3 Kerem geri geri çıkarken çamaşır sepetine takılır, Sahne 1'deki Berk'in pozunda kalır; Anne ile Baba tepeden eğilir.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bed} from '../BlindSpot/Reel';
import {Expression} from '../Cast/characters';
import {ANNE, BABA, KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, POSES, REST, walkCycle} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {Person, Sock, SOCKS} from './b3common';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeInOut, easeOut, H, Layer, range, smooth01, W} from './props';
import {DEADPAN} from './Sahne2';
import {Kitchen} from './Sahne3';

export const B3S4_LINES: Line[] = [
	{who: 'anne', ep: 3, from: 0.12, to: 1.72, at: 0.45, text: 'Bugün yemeği yaktım.'},
	{who: 'anne', ep: 3, from: 1.88, to: 4.26, at: 2.25, text: 'Ama aslında… ben piştim.'},
	{who: 'kerem', ep: 3, from: 20.44, to: 22.06, at: 5.15, text: 'Anne, ocak hâlâ açık!'},
	{who: 'anne', ep: 3, from: 5.16, to: 6.88, at: 7.3, text: 'Çok değerli bir bakış açısı.'},
	{who: 'anne', ep: 3, from: 6.92, to: 8.06, at: 9.06, text: 'Teşekkürler Kerem.'},
	{who: 'baba', ep: 3, from: 0.04, to: 2.42, at: 10.7, text: 'Otuz yıldır aynı sandalyedeyim.'},
	{who: 'baba', ep: 3, from: 2.6, to: 4.3, at: 13.26, text: 'Buna hareketsizlik diyorlar.'},
	{who: 'baba', ep: 3, from: 5.08, to: 6.78, at: 15.4, text: 'Ben istikrar diyorum.'},
	{who: 'baba', ep: 3, from: 8.43, to: 10.36, at: 21.45, text: 'Peki bu sana ne öğretti?'},
	{who: 'kerem', ep: 3, from: 22.76, to: 23.92, at: 23.85, text: 'Önüme bakmayı.'},
];
const L = B3S4_LINES;
const fr = (s: number) => Math.round(s * 30);
export const B3S4 = {
	anne1: 0,
	kapi: fr(lineEnd(L[1]) + 0.25),
	anne2: fr(lineEnd(L[2]) + 0.2),
	baba: fr(lineEnd(L[4]) + 0.2),
	dusus: fr(lineEnd(L[7]) + 0.35),
	tepe1: fr(L[8].at - 0.9),
	yer: fr(lineEnd(L[8]) + 0.12),
	tepe2: fr(lineEnd(L[9]) + 0.35),
	son: fr(lineEnd(L[9]) + 0.35 + 1.45),
};
export const B3SAHNE4_FRAMES = B3S4.son;
const TRIP = B3S4.dusus / 30 + 1.0; // topuk sepete değer
const LAND = TRIP + 1.02;
const DIR = 'ev-genci-3/sfx';

// ---------- ifadeler ----------
const A_WISE: Expression = {name: 'Bilge', eyeOpen: 0.9, look: [0, 0], brows: [-2.5, -2.5, 0.6, -1.6], mouth: 'neutral'};
const A_PROUD: Expression = {name: 'Gururlu', eyeOpen: 0.82, look: [0, 0], brows: [-3, -3, 1.2, 0.2], mouth: 'smile'};
const A_KIND: Expression = {name: 'Kurumsal nezaket', eyeOpen: 0.85, look: [2.2, -0.2], brows: [-3.5, -3.5, 1.2, 0], mouth: 'smile'};
const K_ALARM: Expression = {name: 'Telaş', eyeOpen: 1.3, look: [-1.2, 0.9], brows: [-6, -6, 1.8, -2.5], mouth: 'o'};
const B_FAR: Expression = {name: 'Uzaklara bakar', eyeOpen: 0.78, look: [-2, -1.2], brows: [-2.5, -2.5, 0.6, -1.2], mouth: 'neutral'};
const FALLING: Expression = {name: 'Düşüyor', eyeOpen: 1.4, look: [0, -0.6], brows: [-7, -7, 2.5, -1.5], mouth: 'o'};
const K_WTF: Expression = {name: 'Ne oluyor burada', eyeOpen: 1.1, look: [1.8, -0.2], brows: [-6, -2, 1.4, -1.5], mouth: 'side'};
const HOPE: Expression = {name: 'Beklenti', eyeOpen: 1.12, look: [0, 1], brows: [-5, -5, 1.6, -0.8], mouth: 'neutral'};
const LET: Expression = {name: 'Hayal kırıklığı', eyeOpen: 0.6, look: [0, 0.8], brows: [1.5, 1.5, -0.2, -3], mouth: 'side'};

// ---------- pozlar ----------
const A_POT: Pose = {id: 'a-tencere', name: 'Tencere başında', view: 4, r: {h: [0.3, 0.72, 0.5], pole: [1, 0.3, -0.3], hand: 'relaxed', dir: [0.1, 1, 0.3]}, l: {h: [0.24, 0.52, 0.56], pole: [1, 0.5, -0.3], hand: 'open', dir: [0.5, -0.6, 0.6]}};
const A_HEART: Pose = {...A_POT, id: 'a-kalp', name: 'Eli kalbinde', head: {pitch: -3, roll: 5}, l: {h: [-0.3, 0.3, 0.38], pole: [0.8, 0.8, -0.1], hand: 'open', dir: [-0.95, -0.3, 0.1]}};
const A_THANK: Pose = {...A_POT, id: 'a-tesekkur', name: 'Nazikçe başını sallar', view: 12, head: {pitch: 4, yaw: 16, roll: 4}, l: {h: [0.12, 0.42, 0.56], pole: [1, 0.5, -0.3], hand: 'open', dir: [0.7, -0.4, 0.6]}};
const kFan = (t: number): Pose => ({id: 'k-duman', name: 'Dumanı savuşturur', view: -10, lean: 5, head: {pitch: 2, yaw: -8, roll: Math.sin(t * 9) * 2}, r: {h: [0.3 + 0.24 * Math.sin(t * 15), -0.02 + 0.06 * Math.cos(t * 15), 0.58], pole: [1, 0.7, -0.2], hand: 'open', dir: [0.4 * Math.sin(t * 15), -1, 0.15]}, l: {h: [0.2, 0.85, 0.15], pole: [0.6, 0.2, -1], hand: 'relaxed'}});
const K_POINT: Pose = {id: 'k-ocak', name: 'Ocağı gösterir', view: -10, lean: 7, shrug: 5, head: {pitch: 5, yaw: -8}, r: {h: [0.46, 0.36, 0.62], pole: [1, 0.4, -0.3], hand: 'point', dir: [0.45, 0.85, 0.3]}, l: {h: [0.36, 0.3, 0.45], pole: [1, 0.6, -0.4], hand: 'open', dir: [0.4, -0.7, 0.5]}};
const B_SIT: Pose = {...POSES.oturma, id: 'b-sandalye', name: 'Sandalyede çay', prop: undefined, view: -24, lean: 2, r: {h: [-0.2, 0.5, 0.6], pole: [1, 0.6, -0.2], hand: 'fist', prop: 'glass'}, l: {at: 'knee', h: [0, -10, 6], pole: [0.5, 0.2, -1], hand: 'relaxed', dir: [0, 0.35, 1]}};
// Sahne 1'deki Berk'in pozları (aynı sayılar)
const LIE: Pose = {id: 'g-yatar', name: 'Yan yatar', head: {roll: 9}, r: {at: 'chin', h: [47, 12, 2], pole: [1, 0.6, 0.1], hand: 'fist', dir: [-0.35, -1, 0]}, l: {h: [0.02, 0.72, 0.42], pole: [0.8, 0.4, -0.5], hand: 'relaxed', dir: [-0.6, 0.7, 0.3]}, legR: {out: 0.02}, legL: {out: 0.1, fwd: 0.1}};
const FLAIL = (t: number): Pose => ({id: 'g-savrul', name: 'Savrulur', head: {roll: Math.sin(t * 26) * 14}, r: {h: [0.62, -0.25 + 0.4 * Math.sin(t * 21), 0.25], pole: [1, 0.4, -0.3], hand: 'open'}, l: {h: [0.7, 0.1 + 0.45 * Math.cos(t * 19), 0.25], pole: [1, 0.4, -0.3], hand: 'open'}, legR: {out: 0.22, lift: 0.1}, legL: {out: 0.16, fwd: 0.2, lift: 0.16}});
const LEAN = (n: number): Pose => ({id: 'e-egilir', name: 'Eğilir', head: {pitch: 6, roll: n}, r: {...REST, h: [0.1, 0.9, 0.2]}, l: {...REST, h: [0.1, 0.9, 0.2]}});

// ---------- set parçaları ----------
/** Yükselen duman kümeleri. a: yoğunluk */
const Smoke: React.FC<{f: number; x: number; y: number; w?: number; a?: number; n?: number; r?: number; h?: number; id: string}> = ({f, x, y, w = 200, a = 0.4, n = 12, r = 130, h = 1100, id}) => (
	<Layer>
		<defs>
			<radialGradient id={id}><stop offset="0" stopColor="#56524f" stopOpacity={1} /><stop offset="0.55" stopColor="#6a6562" stopOpacity={0.6} /><stop offset="1" stopColor="#8a8683" stopOpacity={0} /></radialGradient>
		</defs>
		{Array.from({length: n}, (_, i) => {
			const p = (f / 150 + i / n) % 1;
			return <circle key={i} cx={x + Math.sin(p * 5 + i * 2.4) * w * (0.25 + p)} cy={y - p * h} r={r * (0.45 + p * 1.7)} fill={`url(#${id})`} opacity={a * Math.min(1, p * 6) * (1 - p) ** 0.7} />;
		})}
	</Layer>
);
/** Kapkara tencere; (x, y) tabanın ortası */
const Pot: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M-190 -150 C-250 -160 -262 -96 -196 -96" fill="none" stroke="#1b1715" strokeWidth={24} strokeLinecap="round" />
		<path d="M190 -150 C250 -160 262 -96 196 -96" fill="none" stroke="#1b1715" strokeWidth={24} strokeLinecap="round" />
		<path d="M-200 -196 L-186 -22 Q-182 0 -158 0 H158 Q182 0 186 -22 L200 -196 Z" fill="#2b2522" />
		<path d="M-200 -196 L-186 -22 Q-182 0 -158 0 H-110 C-140 -50 -150 -120 -152 -196 Z" fill="#4b423c" opacity={0.7} />
		<path d="M-60 -196 C-70 -120 -20 -90 -30 0 H60 C80 -70 40 -120 70 -196 Z M120 -196 C110 -130 140 -90 130 -40 L186 -22 L200 -196 Z" fill="#0d0b0a" opacity={0.75} />
		<ellipse cy={-198} rx={204} ry={44} fill="#5a4f48" />
		<ellipse cy={-196} rx={186} ry={35} fill="#0c0a09" />
		{[-120, -62, 4, 70, 128].map((a, i) => <ellipse key={a} cx={a} cy={-194 + (i % 2) * 10} rx={34} ry={13} fill={i % 2 ? '#241a14' : '#2f2119'} />)}
		{[-96, -20, 46, 108].map((a, i) => <circle key={a} cx={a} cy={-192 + (i % 3) * 6} r={5} fill="#ff7a2e" opacity={0.45 + 0.45 * Math.sin(f / 5 + i * 2)} />)}
	</g>
);
const Flames: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{Array.from({length: 11}, (_, i) => {
			const a = (i - 5) * 32;
			const h = 34 + 12 * Math.sin(f / 2.3 + i * 1.9);
			return <g key={i}><path d={`M${a - 14} 0 Q${a - 12} ${-h * 0.6} ${a + 4 * Math.sin(f / 3 + i)} ${-h} Q${a + 12} ${-h * 0.6} ${a + 14} 0 Z`} fill="#3f8fe8" opacity={0.9} /><path d={`M${a - 6} 0 Q${a} ${-h * 0.7} ${a + 6} 0 Z`} fill="#dff1ff" /></g>;
		})}
	</g>
);
/** Ocak: ön kenarı kameraya bakar. y = üst yüzey (tencere tabanı y - 34) */
export const Stove: React.FC<{y: number; f: number; x?: number; on?: boolean}> = ({y, f, x = 540, on = true}) => (
	<g>
		<path d={`M-60 ${y - 70} H${W + 60} V${y + 60} H-60 Z`} fill="#d6d3cd" />
		<path d={`M-60 ${y - 70} H${W + 60} V${y - 62} H-60 Z`} fill="#fff" opacity={0.6} />
		<rect x={-60} y={y + 56} width={W + 120} height={H} fill="#efece6" />
		<rect x={-60} y={y + 56} width={W + 120} height={16} fill="#8d8a84" opacity={0.5} />
		{[62, 168, 912, 1018].map((a, i) => <g key={a}><circle cx={a} cy={y + 170} r={48} fill="#3a3836" /><rect x={a - 7} y={y + 126} width={14} height={50} rx={6} fill="#f2efe9" transform={`rotate(${i === 1 ? 90 : 0} ${a} ${y + 170})`} /></g>)}
		<rect x={60} y={y + 300} width={960} height={H} rx={24} fill="#2d2a28" />
		<rect x={120} y={y + 340} width={840} height={26} rx={13} fill="#b9b5ae" />
		<ellipse cx={x} cy={y + 6} rx={210} ry={26} fill="#1d1b1a" />
		{on ? <Flames x={x} y={y + 4} f={f} /> : null}
		<path d={`M${x - 250} ${y - 30} H${x + 250} M${x - 200} ${y - 30} V${y + 14} M${x + 200} ${y - 30} V${y + 14}`} stroke="#141312" strokeWidth={14} strokeLinecap="round" />
	</g>
);
/** "İlham" ışığı: yukarıdan huzme + tozlar */
const Inspire: React.FC<{f: number; x: number; y: number; a: number}> = ({f, x, y, a}) => (
	<AbsoluteFill style={{mixBlendMode: 'screen', opacity: a}}>
		<Layer blur={14}>
			<defs>
				<linearGradient id="s4-hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffdf9a" stopOpacity={0.75} /><stop offset="1" stopColor="#ffb55a" stopOpacity={0} /></linearGradient>
				<radialGradient id="s4-hl"><stop offset="0" stopColor="#ffd591" stopOpacity={0.55} /><stop offset="1" stopColor="#ffb55a" stopOpacity={0} /></radialGradient>
			</defs>
			<path d={`M${x - 150} -60 L${x + 150} -60 L${x + 560} 1400 L${x - 560} 1400 Z`} fill="url(#s4-hz)" />
			<circle cx={x} cy={y} r={620} fill="url(#s4-hl)" />
		</Layer>
		<Layer>
			{Array.from({length: 18}, (_, i) => <circle key={i} cx={x - 380 + ((i * 173) % 760) + Math.sin(f / 30 + i) * 24} cy={1250 - ((f * (0.8 + (i % 4) * 0.3) + i * 131) % 1150)} r={3 + (i % 3) * 1.6} fill="#ffe9bd" opacity={0.35 + 0.35 * Math.sin(f / 9 + i * 1.7)} />)}
		</Layer>
	</AbsoluteFill>
);

// ---------- 4.1 ----------
const AnneOcak: React.FC<{f: number; t: number; pose: Pose; expr: Expression; push: number; blink: number}> = ({f, t, pose, expr, push, blink}) => (
	<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 640px'}}>
		<AbsoluteFill style={{transform: 'scale(1.08)'}}><Layer blur={9}><Kitchen f={f} window="right" /></Layer></AbsoluteFill>
		<Smoke id="s4-sa" f={f + 60} x={420} y={1250} w={460} a={0.85} n={16} r={200} />
		<Inspire f={f} x={600} y={560} a={0.6} />
		<Person c={ANNE} pose={pose} expr={expr} talk={talkAt(L, 'anne', f)} blink={blink} shadow={false} x={600 + Math.sin(t * 0.9) * 5} y={400 + Math.sin(t * 1.7) * 3} s={2.8} />
		<Layer>
			<Stove y={1390} f={f} x={330} />
			<Pot x={330} y={1360} f={f} />
		</Layer>
		<Smoke id="s4-sb" f={f} x={310} y={1150} w={120} a={0.85} n={14} r={105} h={1050} />
		<Inspire f={f} x={600} y={560} a={0.26 + 0.03 * Math.sin(f / 13)} />
	</AbsoluteFill>
);
const KeremKapi: React.FC<{f: number; t: number}> = ({f, t}) => {
	const lt = t - B3S4.kapi / 30;
	const come = easeOut(range(lt, 0, 0.4));
	const point = smooth01(range(t, L[2].at + 0.35, L[2].at + 0.6));
	const jab = Math.max(0, Math.sin((t - L[2].at) * 13)) * 0.06 * point;
	const p = lerpPose(kFan(t), {...K_POINT, r: {...K_POINT.r, h: [0.4, 0.22 + jab, 0.6 + jab]}}, point);
	return (
		<AbsoluteFill style={{transform: `scale(${1.02 + 0.05 * easeInOut(range(lt, 0, 2.2))})`, transformOrigin: '540px 640px'}}>
			<Layer>
				<defs><linearGradient id="s4-kw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d9cbb0" /><stop offset="1" stopColor="#c2b290" /></linearGradient></defs>
				<rect x={-60} y={-60} width={W + 120} height={H + 120} fill="url(#s4-kw)" />
				{/* koridor + kapı kasası */}
				<rect x={190} y={150} width={700} height={H} fill="#6f6457" />
				<rect x={190} y={150} width={700} height={H} fill="#4b5a68" opacity={0.35} />
				<rect x={330} y={420} width={170} height={230} fill="#8b7d6b" stroke="#4d4136" strokeWidth={14} />
				<path d="M150 1900 V110 H930 V1900 H872 V168 H208 V1900 Z" fill="#f1e7d3" />
				<path d="M208 1900 V168 H872 V1900 H860 V180 H220 V1900 Z" fill="#a3937a" />
				<rect x={968} y={760} width={70} height={110} rx={10} fill="#f6f1e6" stroke="#b9ab90" strokeWidth={4} /><rect x={986} y={786} width={34} height={56} rx={6} fill="#e2d9c6" />
			</Layer>
			<Person c={KEREM_EV} pose={p} expr={t > L[2].at - 0.1 ? K_ALARM : {...K_ALARM, mouth: 'side', eyeOpen: 0.7}} talk={talkAt(L, 'kerem', f)} blink={lt > 0.2 && lt < 0.33 ? 1 : 0} shadow={false} x={790 - 160 * come} y={500 + Math.abs(Math.sin(range(lt, 0, 0.4) * Math.PI * 2)) * 14} s={2.2} />
			<Layer blur={5}>
				<Stove y={1440} f={f} x={300} />
				<Pot x={300} y={1410} f={f} s={0.95} />
			</Layer>
			<Smoke id="s4-sc" f={f} x={260} y={1230} w={330} a={0.72} n={14} r={170} />
		</AbsoluteFill>
	);
};

/** Baba'nın otuz yıllık mutfak sandalyesi: arkalık, oturak, ayaklar */
export const Sandalye: React.FC = () => (
	<>
		{/* sandalye: arkalık ve arka ayaklar */}
		<g stroke="#5d3d25" strokeWidth={30} strokeLinecap="round" fill="none">
			<path d="M430 800 L444 1660 M790 800 L776 1660" />
			<path d="M432 850 H788 M436 960 H784 M440 1070 H780" strokeWidth={42} stroke="#7a5233" />
		</g>
		<path d="M400 1236 H812 L836 1300 H376 Z" fill="#7a5233" />
		<rect x={376} y={1296} width={460} height={30} fill="#5d3d25" />
		<path d="M396 1316 L390 1700 M816 1316 L822 1700" stroke="#5d3d25" strokeWidth={32} strokeLinecap="round" />
	</>
);

// ---------- 4.2 ----------
const BabaSandalye: React.FC<{f: number; t: number}> = ({f, t}) => {
	const lt = t - B3S4.baba / 30;
	const dur = (B3S4.dusus - B3S4.baba) / 30;
	const proud = smooth01(range(t, L[7].at - 0.35, L[7].at + 0.1));
	const lift = 0.09 * Math.sin(range(t, L[6].at - 0.3, lineEnd(L[6])) * Math.PI) + 0.12 * proud;
	const pose: Pose = {...B_SIT, head: {pitch: -4 - 3 * proud + Math.sin(t * 1.3), yaw: -10 + 14 * proud, roll: Math.sin(t * 0.8) * 1.5}, r: {...B_SIT.r, h: [-0.2, 0.5 - lift, 0.6]}};
	const b = (a: number) => lt > a && lt < a + 0.14;
	return (
		<AbsoluteFill style={{transform: `scale(${1 + 0.13 * easeInOut(range(lt, 0, dur))})`, transformOrigin: '500px 620px'}}>
			<AbsoluteFill style={{transform: 'translateX(150px) scale(1.3)'}}><Layer blur={7}><Kitchen f={f} window="left" /></Layer></AbsoluteFill>
			<Layer>
				<defs><linearGradient id="s4-fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a88b68" /><stop offset="1" stopColor="#7a6146" /></linearGradient></defs>
				<rect x={-60} y={1500} width={W + 120} height={600} fill="url(#s4-fl)" />
				{[1560, 1650, 1780].map((y) => <path key={y} d={`M-60 ${y} H${W + 60}`} stroke="#6a5139" strokeWidth={4} opacity={0.5} />)}
				<ellipse cx={560} cy={1690} rx={400} ry={46} fill="#000" opacity={0.28} />
				<Sandalye />
			</Layer>
			<Person c={BABA} pose={pose} expr={proud > 0.5 ? {...B_FAR, look: [0, 0], brows: [-3, -3, 1, 0.5], mouth: t > lineEnd(L[7]) ? 'smile' : 'neutral'} : B_FAR} talk={talkAt(L, 'baba', f)} blink={b(1.4) || b(3.9) || b(5.6) ? 1 : 0} shadow={false} x={600} y={190} s={2.0} />
			<Smoke id="s4-sd" f={f} x={1000} y={1500} w={260} a={0.4} n={10} r={170} h={1300} />
			<Inspire f={f} x={600} y={620} a={0.24 + 0.03 * Math.sin(f / 13)} />
		</AbsoluteFill>
	);
};

// ---------- 4.3 ----------
const FL = 1372; // yatarken gövdenin yere değdiği çizgi (Sahne 1 ile aynı)
/** Çamaşır sepeti; (0,0) tabanın ortası */
const BasketBack: React.FC = () => <ellipse cy={-300} rx={215} ry={44} fill="#8f7550" />;
const BasketFront: React.FC = () => (
	<g>
		<path d="M-215 -300 L-172 -14 Q-168 0 -150 0 H150 Q168 0 172 -14 L215 -300 C140 -248 -140 -248 -215 -300 Z" fill="#d9bd8c" />
		{[-1, 0, 1, 2].map((i) => <path key={i} d={`M${-204 + (i + 1) * 9} ${-232 + (i + 1) * 58} C-100 ${-190 + (i + 1) * 54} 100 ${-190 + (i + 1) * 54} ${204 - (i + 1) * 9} ${-232 + (i + 1) * 58}`} stroke="#a98757" strokeWidth={10} fill="none" />)}
		{[-140, -84, -28, 28, 84, 140].map((a) => <path key={a} d={`M${a * 1.2} -262 L${a} -6`} stroke="#b89664" strokeWidth={9} />)}
		<path d="M-215 -300 C-140 -248 140 -248 215 -300" stroke="#f0d9ae" strokeWidth={18} fill="none" strokeLinecap="round" />
	</g>
);
export const Koridor: React.FC<{f: number}> = ({f}) => (
	<Layer>
		<defs>
			<linearGradient id="s4-hw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#cbbda4" /><stop offset="1" stopColor="#e6d8bd" /></linearGradient>
			<linearGradient id="s4-hf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a48662" /><stop offset="1" stopColor="#6f573d" /></linearGradient>
			<linearGradient id="s4-kd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8d8780" /><stop offset="1" stopColor="#e6b877" /></linearGradient>
		</defs>
		<rect x={-900} y={-1500} width={3000} height={2760} fill="url(#s4-hw)" />
		{/* mutfak kapısı: içeriden duman ve sıcak ışık */}
		<rect x={1130} y={-620} width={720} height={1862} fill="url(#s4-kd)" />
		<path d="M1080 1242 V-670 H1900 V1242 H1850 V-620 H1130 V1242 Z" fill="#f4ead6" />
		{/* resim ve portmanto */}
		<rect x={300} y={-300} width={380} height={300} fill="#6b8a94" stroke="#6b4a30" strokeWidth={26} />
		<path d="M313 -20 L430 -170 L520 -80 L590 -150 L667 -20 Z" fill="#45626b" />
		<rect x={-640} y={-160} width={560} height={40} rx={10} fill="#6b4a30" />
		<path d="M-480 -120 C-560 40 -560 300 -540 420 H-380 C-360 300 -380 40 -440 -120 Z" fill="#54697d" />
		{/* süpürgelik + zemin */}
		<rect x={-900} y={1160} width={1980} height={82} fill="#f4ead6" /><rect x={-900} y={1160} width={1980} height={8} fill="#bfae8f" />
		<rect x={-900} y={1240} width={3000} height={1400} fill="url(#s4-hf)" />
		{[1320, 1440, 1610, 1820].map((y) => <path key={y} d={`M-900 ${y} H2100`} stroke="#5f4931" strokeWidth={5} opacity={0.45} />)}
		<path d="M1130 1242 H1850 L1500 1900 H420 Z" fill="#ffd591" opacity={0.2 + 0.03 * Math.sin(f / 11)} />
	</Layer>
);
const BX = 700; // sepetin dünyadaki yeri
/** Saçılan çoraplar: [sepetten çıkış hızı x, y, son dönüş, renk] */
const FLY = [[-520, -1500, 100, 0], [-330, -1900, -80, 1], [-120, -1650, 95, 2], [150, -2050, -100, 3], [330, -1500, 80, 5], [470, -1800, -95, 7], [-650, -1250, -70, 8], [40, -1350, 88, 11]] as const;
const Dusus: React.FC<{f: number; t: number; close?: boolean}> = ({f, t}) => {
	const S = 2.35;
	const lt = t - B3S4.dusus / 30;
	const u = t - TRIP;
	const after = t - LAND;
	const q = Math.min(1, Math.max(0, u / 1.02));
	const fall = q ** 2.1;
	const pose01 = smooth01((after - 0.12) / 0.3);
	// ayak tabanı: yürürken yerde; düşerken gövde sepetin üstünden geriye devrilir
	const X0 = 1500;
	const XT = BX + 190;
	const walk = Math.min(1, lt / (TRIP - B3S4.dusus / 30));
	const R = 330 * S;
	const rot = u < 0 ? 4 : 4 - 94 * fall + (after > 0 ? Math.exp(-after * 11) * Math.sin(after * 34) * 6 : 0);
	const a = (rot * Math.PI) / 180;
	const FOOT = 1405;
	const k = smooth01(q);
	const standCx = X0 + (XT - X0) * walk;
	const standCy = FOOT - 418 * S;
	const cx = u < 0 ? standCx : XT + (925 - XT) * k;
	const cy = u < 0 ? standCy - Math.abs(Math.sin(walk * Math.PI * 3)) * 14 : standCy + (1130 - standCy) * q ** 2.3 - 190 * Math.sin(Math.min(1, q * 1.25) * Math.PI) * (1 - q) - (after > 0 ? Math.abs(Math.sin(after * 15)) * 34 * Math.exp(-after * 9) : 0);
	const shake = after > 0 && after < 0.4 ? Math.sin(after * 90) * 20 * (1 - after / 0.4) ** 2 : 0;
	// kamera: geniş → düşüşle birlikte yaklaşır
	const z = 0.56 + 0.44 * easeInOut(range(t, TRIP + 0.1, LAND + 0.02));
	const zp = z * (1 + 0.05 * easeInOut(range(t, LAND + 0.3, LAND + 5)));
	const camX = 760 + (540 - 760) * easeInOut(range(t, TRIP + 0.1, LAND + 0.02));
	const camY = 560 + (960 - 560) * easeInOut(range(t, TRIP + 0.1, LAND + 0.02));
	const wp = walkCycle(1 - walk * 1.5);
	const stand: Pose = {...wp, view: 52, lean: 2, head: {pitch: 0, yaw: 6}, r: {h: [0.32, 0.42, 0.5], pole: [0.6, 0.8, -0.5], hand: 'open', dir: [0.1, -0.8, 0.8]}, l: {h: [0.28, 0.46, 0.5], pole: [0.6, 0.8, -0.5], hand: 'open', dir: [0.1, -0.8, 0.8]}};
	const flail: Pose = {...FLAIL(Math.min(t, LAND)), view: 0};
	const pose = u < 0 ? stand : after < 0.12 ? lerpPose(stand, flail, smooth01(u / 0.28)) : lerpPose(flail, {...LIE, view: 0, head: {roll: 9 + Math.sin(f / 24) * 1.5}}, pose01);
	const cevap = t > L[9].at - 0.35;
	const expr = u < 0 ? K_WTF : after < 0.25 ? FALLING : cevap ? DEADPAN : {...DEADPAN, look: [Math.sin(after * 2.2) * 1.2, -0.6] as [number, number]};
	const bt = Math.max(0, u);
	const tip = easeOut(range(bt, 0, 0.42));
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#d8caaf'}}>
			<AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${540 - camX * zp}px, ${960 - camY * zp + shake}px) scale(${zp})`}}>
				<Koridor f={f} />
				<Smoke id="s4-se" f={f} x={1480} y={900} w={300} a={0.5} n={12} r={230} h={1500} />
				<Layer>
					<ellipse cx={u < 0 ? cx : cx + (600 - cx) * k} cy={u < 0 ? FOOT + 4 : FOOT + (FL - FOOT) * k} rx={190 + 430 * k} ry={34 + 12 * k} fill="#000" opacity={0.28} />
					<ellipse cx={BX + 330 * tip} cy={1300} rx={230} ry={30} fill="#000" opacity={0.24} />
					{/* sepet: takılınca arkaya kayar ve yan yatar */}
					<g transform={`translate(${BX + 330 * tip} ${1300 - Math.sin(tip * Math.PI) * 60 - 150 * tip}) rotate(${86 * tip})`}>
						<BasketBack />
						{[-130, -60, 10, 80, 140].map((x, i) => (bt > 0.02 && i > 2 ? null : <path key={i} d={`M${x - 62} -280 C${x - 60} ${-370 - (i % 2) * 34} ${x + 50} ${-380 + (i % 3) * 20} ${x + 62} -280 Z`} fill={SOCKS[(i * 3 + 1) % 14]} />))}
						<BasketFront />
					</g>
				</Layer>
				<Person c={KEREM_EV} pose={pose} expr={expr} talk={talkAt(L, 'kerem', f)} blink={(after > 0.16 && after < 0.28) || (after > 0.95 && after < 1.08) || (t > L[9].at - 0.32 && t < L[9].at - 0.18) ? 1 : 0} shadow={false} x={cx + R * Math.sin(a)} y={cy - R * Math.cos(a) + (after > 0.4 ? Math.sin(f / 20) * 1.5 : 0)} s={S} rot={rot} />
				<Layer blur={9}>
					{after > 0 && after < 0.7 ? [-1, -0.6, 0.5, 0.9].map((d, i) => <circle key={i} cx={560 + d * (300 + after * 420)} cy={FL - after * 90 - (i % 2) * 24} r={34 + after * 90} fill="#e9e0d0" opacity={0.6 * (1 - after / 0.7)} />) : null}
				</Layer>
				<Layer>
					{u > 0 ? FLY.map(([vx, vy, r, c], i) => {
						const y1 = [1425, 1690, 1770][i % 3];
						const y0 = 980;
						const g = 3900;
						const T = (-vy + Math.sqrt(vy * vy + 2 * g * (y1 - y0))) / g;
						const p = Math.min(u, T);
						return <Sock key={i} k={i} c={SOCKS[c]} x={BX + vx * p * 0.95} y={y0 + vy * p + 0.5 * g * p * p} s={1.35} rot={r + (1 - p / T) * 540 * (i % 2 ? 1 : -1)} peg={false} />;
					}) : null}
				</Layer>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Yerden bakış: tavan, tepeden eğilen Anne ve Baba. k: 0 kadraj dışı, 1 eğilmiş */
const Tepeden: React.FC<{f: number; t: number; kA: number; kB: number; let01: number}> = ({f, t, kA, kB, let01}) => {
	const pers = (c: typeof ANNE, sgn: number, k: number, x: number, y: number, s: number, who: 'anne' | 'baba') => {
		const rot = -sgn * 25;
		const a = (rot * Math.PI) / 180;
		const d = (1 - k) * 1250;
		const look: [number, number] = let01 > 0.5 ? [-sgn * 2, 0.2] : [-sgn * 0.5, 0.9];
		const e = let01 > 0.5 ? {...LET, look} : {...HOPE, look, mouth: 'neutral' as const};
		return <Person c={c} pose={{...LEAN(-sgn * 3 + Math.sin(t * 1.4 + sgn) * 1.5), head: {pitch: 6 + (who === 'baba' ? 3 * talkAt(L, 'baba', f) : 2 * Math.sin(t * 2)) + 8 * let01, yaw: -sgn * 14 * let01, roll: -sgn * 3 + Math.sin(t * 1.4 + sgn) * 1.5}}} expr={e} talk={talkAt(L, who, f)} blink={(f + (sgn > 0 ? 20 : 0)) % 62 < 4 ? 1 : 0} shadow={false} x={x - Math.sin(a) * d} y={y + Math.cos(a) * d} s={s * (0.92 + 0.08 * k)} rot={rot} />;
	};
	return (
		<AbsoluteFill style={{background: '#e9dec8', transform: `scale(1.04) rotate(${Math.sin(t * 0.7) * 0.5}deg)`}}>
			<Layer>
				<defs><radialGradient id="s4-tv" cx="0.5" cy="0.34" r="0.75"><stop offset="0" stopColor="#fff6de" /><stop offset="0.45" stopColor="#ead9b8" /><stop offset="1" stopColor="#a8926e" /></radialGradient></defs>
				<rect x={-60} y={-60} width={W + 120} height={H + 120} fill="url(#s4-tv)" />
				<path d="M-60 -60 L170 200 H910 L1140 -60 M170 200 V1980 M910 200 V1980" stroke="#c7b48f" strokeWidth={10} fill="none" opacity={0.7} />
				<circle cx={540} cy={360} r={150} fill="#d97a4a" /><circle cx={540} cy={360} r={118} fill="#fff1c9" /><circle cx={540} cy={360} r={52} fill="#fff" />
				<circle cx={540} cy={360} r={330} fill="#ffe9b8" opacity={0.25} />
			</Layer>
			<Smoke id="s4-sf" f={f} x={620} y={1500} w={420} a={0.42} n={12} r={210} h={1500} />
			{pers(ANNE, -1, kA, 320, 640, 3.0, 'anne')}
			{pers(BABA, 1, kB, 775, 590, 3.0, 'baba')}
		</AbsoluteFill>
	);
};

export const B3Sahne4: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const s = (n: keyof typeof B3S4) => B3S4[n] / 30;
	const heart = smooth01(range(t, L[1].at + 1.15, L[1].at + 1.5));
	const nod = Math.sin(range(t, L[4].at, lineEnd(L[4])) * Math.PI) * 9;
	const kb = (a: number) => t >= a && t < a + 0.14;
	const talkMove = 0.05 * Math.sin(t * 5);
	const p1 = lerpPose({...A_POT, head: {pitch: 1 + Math.sin(t * 2.2) * 2, roll: -2 + Math.sin(t * 1.1) * 2}, l: {...A_POT.l, h: [0.24, 0.5 + talkMove, 0.56]}}, A_HEART, heart);
	const p2: Pose = {...A_THANK, head: {...A_THANK.head, pitch: 4 + nod + Math.sin(t * 2) * 1.5}, l: {...A_THANK.l, h: [0.12, 0.42 + talkMove, 0.56]}};
	const inA = (d: number) => easeOut(range(t, s('tepe1') + 0.1 + d, s('tepe1') + 0.6 + d));
	const outA = (d: number) => easeInOut(range(t, s('tepe2') + 0.75 + d, s('tepe2') + 1.4 + d));
	const shot = Math.max(...Object.values(B3S4).filter((x) => x <= f)); // altyazı kesmeyi aşmasın
	const cold = f >= B3S4.kapi && f < B3S4.anne2;
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			{f < B3S4.kapi ? <AnneOcak f={f} t={t} pose={p1} expr={t > lineEnd(L[1]) - 0.1 ? A_PROUD : A_WISE} blink={kb(1.95) || kb(3.2) ? 1 : 0} push={1 + 0.09 * easeInOut(range(t, 0, s('kapi')))} /> : null}
			{cold ? <KeremKapi f={f} t={t} /> : null}
			{f >= B3S4.anne2 && f < B3S4.baba ? <AnneOcak f={f} t={t} pose={p2} expr={A_KIND} blink={kb(s('anne2') + 0.3) || kb(L[4].at + 0.2) ? 1 : 0} push={1.09} /> : null}
			{f >= B3S4.baba && f < B3S4.dusus ? <BabaSandalye f={f} t={t} /> : null}
			{(f >= B3S4.dusus && f < B3S4.tepe1) || (f >= B3S4.yer && f < B3S4.tepe2) ? <Dusus f={f} t={t} /> : null}
			{f >= B3S4.tepe1 && f < B3S4.yer ? <Tepeden f={f} t={t} kA={inA(0)} kB={inA(0.14)} let01={0} /> : null}
			{f >= B3S4.tepe2 ? <Tepeden f={f} t={t} kA={1 - outA(0.12)} kB={1 - outA(0)} let01={smooth01(range(t, s('tepe2') + 0.2, s('tepe2') + 0.5))} /> : null}
			{cold ? <AbsoluteFill style={{background: 'rgba(70,110,150,0.16)', mixBlendMode: 'multiply'}} /> : null}
			<Grade vignette={0.35} />
			<Subtitle lines={L.filter((x) => lineEnd(x) > shot / 30)} f={f} bottom={330} />
			<DialogAudio lines={L} />
			{/* müzik: ilham → Kerem'de kısılır → Baba'da sürer → takılınca plak */}
			<Bed dir={DIR} src="ilham.mp3" from={0} to={s('kapi')} v={0.2} fin={0.1} fout={0.06} />
			<Bed dir={DIR} src="ilham.mp3" skip={s('kapi')} from={s('kapi')} to={s('anne2')} v={0.04} fin={0.06} fout={0.06} />
			<Bed dir={DIR} src="ilham.mp3" skip={s('anne2') - 4} from={s('anne2')} to={TRIP + 0.05} v={0.17} fin={0.06} fout={0.05} />
			<Bed dir={DIR} src="plak.mp3" skip={0.25} from={TRIP - 0.02} to={TRIP + 0.7} v={0.26} />
			<Bed dir={DIR} src="s4-ocak.mp3" from={0} to={s('baba')} v={0.22} fin={0.05} fout={0.3} />
			<Bed dir={DIR} src="s4-ocak.mp3" from={s('baba') - 0.3} to={TRIP + 0.9} v={0.1} fin={0.3} fout={0.2} />
			<Bed dir={DIR} src="dusus.mp3" skip={0.5} from={TRIP} to={TRIP + 1.9} v={0.8} />
			<Bed dir={DIR} src="s4-ocak.mp3" from={TRIP + 0.8} to={s('son')} v={0.07} fin={0.5} fout={0.3} />
		</AbsoluteFill>
	);
};
