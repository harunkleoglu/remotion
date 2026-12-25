// Ev Gencinin Günlüğü · Bölüm 1 · Sahne 2 "Gerçek hayat" (yaklaşık 17 sn).
// Saat 11, Kerem'in odası. Perdeden sızan soğuk sabah ışığı, havada toz. Müzik yok: komedi sessizlikten doğar.
// 2.1 tepeden uyuyan Kerem · 2.2/2.4/2.6 kapıda Anne · 2.3/2.5/2.7 yastıkta Kerem · 2.8 kameraya bakış · 2.9 dizi adı
import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CharacterSpec, Expression} from '../Cast/characters';
import {ANNE, KEREM_PIJAMA} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {Pose, REST} from '../Cast/poses';
import {Grade, SANS, SERIF} from '../Kit/Look';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt, Who} from './dialog';
import {Actor, Bokeh, easeInOut, easeOut, H, Layer, range, smooth01, W} from './props';

// ---------- diyalog (from/to: ses dosyasındaki sn, at: sahnedeki sn) ----------
export const S2_LINES: Line[] = [
	{who: 'anne', from: 0.08, to: 2.06, at: 1.5, text: 'Kalk artık, saat on bir oldu!'},
	{who: 'kerem', from: 12.02, to: 14.87, at: 3.95, text: 'Anne, dün gece üçe kadar iş ilanlarına baktım.'},
	{who: 'anne', from: 2.49, to: 3.22, at: 7.15, text: 'İş buldun mu?'},
	{who: 'kerem', from: 15.25, to: 15.92, at: 8.2, text: 'Hayır.', gain: 2.5},
	{who: 'anne', from: 3.6, to: 5.07, at: 8.85, text: 'O zaman niye üçe kadar oturdun?'},
	{who: 'kerem', from: 16.19, to: 18.71, at: 12.1, text: 'Evet… Planımda ufak bir sapma oldu.', ds: true},
];
const L = S2_LINES;
const fr = (s: number) => Math.round(s * 30);

/** Çekim sınırları (kare) */
export const S2 = {
	tepe: 0,
	anne1: fr(1.25),
	kerem1: fr(lineEnd(L[0]) + 0.25),
	anne2: fr(L[2].at - 0.2),
	kerem2: fr(L[3].at - 0.15),
	anne3: fr(L[4].at - 0.2),
	sessiz: fr(lineEnd(L[4]) + 0.15),
	kamera: fr(L[5].at - 0.35),
	baslik: fr(lineEnd(L[5]) + 0.4),
	son: fr(lineEnd(L[5]) + 2.6),
};
export const SAHNE2_FRAMES = S2.son;

// ---------- ifadeler ----------
const SLEEPY: Expression = {name: 'Uykulu', eyeOpen: 0.34, look: [2, -1.2], brows: [2, 2, -0.3, -1], mouth: 'neutral'};
const ASLEEP: Expression = {...SLEEPY, eyeOpen: 0};
export const DEADPAN: Expression = {name: 'Kameraya düz bakış', eyeOpen: 0.62, look: [0, 0], brows: [1.5, 1.5, -0.6, 0.5], mouth: 'neutral'};
export const STERN: Expression = {name: 'Sert', eyeOpen: 1.0, look: [1.6, 0.8], brows: [1.5, 1.5, -0.8, 3], mouth: 'neutral'};
export const SKEPTIC: Expression = {name: 'Şüpheli', eyeOpen: 0.82, look: [1.6, 0.8], brows: [-3, 2, 0.6, 1], mouth: 'side'};

// ---------- pozlar ----------
export const ANNE_DOOR: Pose = {
	id: 'kapida',
	name: 'Kapıda',
	view: 22,
	head: {pitch: 4, yaw: 6},
	r: {h: [0.82, -0.42, -0.05], pole: [0.6, 0.6, -0.4], hand: 'open'},
	l: {h: [0.3, 0.62, -0.06], pole: [1, -0.1, -0.2], hand: 'fist'},
	expr: STERN,
};
const ASLEEP_FACEDOWN: Pose = {
	id: 'yuzustu',
	name: 'Yüzüstü uyku',
	view: 180,
	head: {yaw: -12},
	r: {h: [0.95, 0.12, 0.05], pole: [0, -1, 0], hand: 'relaxed'},
	l: {...REST, h: [0.25, 0.7, 0]},
};

// ---------- oda ----------
/** Sabah: yatağın tepeden görünüşü */
export const TopDown: React.FC<{empty?: boolean}> = ({empty = false}) => {
	const f = useCurrentFrame();
	const z = 1 + easeInOut(f / (S2.anne1 - S2.tepe)) * 0.06;
	const breathe = Math.sin(f / 22) * 0.006;
	return (
		<AbsoluteFill style={{background: '#20242b', transform: `scale(${z}) rotate(${-1.5 + f * 0.02}deg)`, transformOrigin: '540px 900px'}}>
			<Layer>
				<defs>
					<linearGradient id="s21-beam" x1="0" y1="0" x2="1" y2="1">
						<stop offset="0" stopColor="#dfe9f4" stopOpacity={0.55} />
						<stop offset="1" stopColor="#dfe9f4" stopOpacity={0} />
					</linearGradient>
				</defs>
				{/* parke */}
				<rect width={W} height={H} fill="#6b5646" />
				{Array.from({length: 12}, (_, i) => (
					<rect key={i} x={i * 96 - 20} y={0} width={4} height={H} fill="#4f3e32" opacity={0.6} />
				))}
				{/* yerde: telefon, çorap, kitap */}
				<rect x={40} y={1180} width={86} height={170} rx={14} fill="#15171c" transform="rotate(-18 83 1265)" />
				<rect x={48} y={1190} width={70} height={150} rx={8} fill="#2a3a4e" opacity={0.6} transform="rotate(-18 83 1265)" />
				<path d="M860 1720 q40 -30 90 -10 q20 30 -10 50 q-40 10 -80 -40 Z" fill="#9aa2ad" />
				<rect x={70} y={1560} width={200} height={140} rx={6} fill="#a34a3a" transform="rotate(12 170 1630)" />
				{/* yatak */}
				<rect x={150} y={150} width={800} height={1580} rx={20} fill="#3b2d25" />
				<rect x={170} y={170} width={760} height={1540} rx={16} fill="#e8e6e2" />
				{/* yastık */}
				<rect x={300} y={210} width={480} height={240} rx={70} fill="#f6f5f2" />
				<path d="M330 330 q90 30 200 0 q120 -30 220 10" fill="none" stroke="#d6d3cc" strokeWidth={5} />
			</Layer>
			{empty ? null : <Actor c={KEREM_PIJAMA} pose={ASLEEP_FACEDOWN} expr={ASLEEP} x={520} y={240} s={1.6 * (1 + breathe)} shadow={false} />}
			<Layer>
				{/* yorgan: kalçadan aşağısı, kıvrımlı */}
				<path d="M170 760 C320 700 520 800 700 730 C820 690 900 740 930 720 L930 1710 L170 1710 Z" fill="#5f7d9c" />
				<path d="M170 760 C320 700 520 800 700 730 C820 690 900 740 930 720" fill="none" stroke="#7d9cbb" strokeWidth={14} />
				{[
					'M240 900 C380 960 440 1100 400 1300',
					'M600 820 C640 1000 760 1080 880 1100',
					'M300 1400 C460 1360 600 1440 760 1380',
					'M500 1550 C560 1600 700 1620 860 1580',
				].map((d, i) => (
					<path key={i} d={d} fill="none" stroke="#45607d" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
				))}
				{/* pencereden düşen ışık */}
				<path d="M-100 -50 L520 -50 L1180 1500 L560 1500 Z" fill="url(#s21-beam)" style={{mixBlendMode: 'screen'}} />
			</Layer>
			<Layer blur={1.5}>
				<Bokeh n={40} seed="dust21" f={f} colors={['#f2f6fb']} y0={0} y1={1400} r0={1.5} r1={3.5} drift={0.25} opacity={0.75} />
			</Layer>
		</AbsoluteFill>
	);
};

/** Kapı: Kerem'in yatağından bakış. Kapı aralığında Anne, arkada sıcak koridor ışığı */
/** Kapı aralığında Anne (Kerem'in odasından bakış). Sahne 4'te de kullanılır: lines/expr/exit ile. exit: 0→1 Anne kapıdan çekilir */
export const AnneDoor: React.FC<{start: number; push?: number; tilt?: number; lines?: Line[]; expr?: (f: number) => Expression; exit?: number; pose?: Pose; front?: React.ReactNode; empty?: boolean; c?: CharacterSpec; who?: Who}> = ({
	start,
	c = ANNE,
	who = 'anne',
	empty = false,
	push = 0,
	tilt = 0,
	lines = L,
	expr: exprFn,
	exit = 0,
	pose: basePose = ANNE_DOOR,
	front,
}) => {
	const lf = useCurrentFrame();
	const f = lf + start;
	const z = 1 + easeOut(lf / 30) * push;
	const talk = talkAt(lines, who, f);
	const expr = exprFn ? exprFn(f) : f >= fr(L[2].at) && f < fr(L[3].at) ? SKEPTIC : STERN;
	const pose: Pose = {...basePose, view: (basePose.view ?? 0) + exit * 70, head: {...basePose.head, roll: tilt}};
	return (
		<AbsoluteFill style={{background: '#1b1e24', transform: `scale(${z})`, transformOrigin: '520px 640px'}}>
			<Layer blur={empty ? 0 : 6}>
				<defs>
					<linearGradient id="s22-hall" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#f6d6a6" />
						<stop offset="1" stopColor="#b98a5c" />
					</linearGradient>
				</defs>
				{/* koridor */}
				<rect x={260} y={0} width={600} height={H} fill="url(#s22-hall)" />
				<rect x={600} y={330} width={180} height={230} fill="#8c6a4c" />
				<rect x={615} y={345} width={150} height={200} fill="#c9a77e" />
				{empty ? null : <circle cx={420} cy={120} r={160} fill="#fff1d6" opacity={0.6} />}
			</Layer>
			<Layer>
				{/* oda duvarı (soğuk) + kapı kasası */}
				<rect x={0} y={0} width={270} height={H} fill="#7d8996" />
				<rect x={850} y={0} width={W - 850} height={H} fill="#738090" />
				<rect x={240} y={0} width={34} height={H} fill="#e9e6df" />
				<rect x={846} y={0} width={34} height={H} fill="#d7d3cb" />
				{/* açık kapı kanadı (solda, perspektifli) */}
				<path d="M40 -20 L240 60 L240 1980 L40 2100 Z" fill="#efece6" />
				<path d="M40 -20 L240 60 L240 1980 L40 2100 Z" fill="#000" opacity={0.12} />
				<rect x={196} y={1020} width={34} height={14} rx={6} fill="#b8b2a6" />
			</Layer>
			{empty ? null : <Actor c={c} pose={pose} expr={expr} talk={talk} blink={(f % 97) < 4 ? 1 : 0} x={560 + exit * 520} y={300} s={2.75} rim="rgba(255,214,160,0.5)" />}
			{front ? <Layer>{front}</Layer> : null}
			{exit > 0 ? (
				<Layer>
					{/* çekilirken sağdaki duvarın arkasına geçer */}
					<rect x={850} y={0} width={W - 850} height={H} fill="#738090" />
					<rect x={846} y={0} width={34} height={H} fill="#d7d3cb" />
				</Layer>
			) : null}
			<Layer>
				<rect width={W} height={H} fill="#7fa0c8" opacity={0.08} style={{mixBlendMode: 'multiply'}} />
			</Layer>
		</AbsoluteFill>
	);
};

/** Yastıkta Kerem (yan yatmış, yüzü kameraya). mode: 'uyku' | 'konus' | 'kamera' */
export const KeremPillow: React.FC<{start: number; mode: 'konus' | 'sessiz' | 'kamera'; ov?: Expression}> = ({start, mode, ov}) => {
	const lf = useCurrentFrame();
	const f = lf + start;
	let talk = talkAt(L, 'kerem', f);
	let expr = SLEEPY;
	let push = 1 + easeInOut(lf / 60) * 0.03;
	let bgBlur = 10;
	let dim = 0;
	if (mode === 'sessiz') {
		// ağzını açar… vazgeçer
		const open = smooth01(range(lf, 8, 14)) * (1 - smooth01(range(lf, 28, 34)));
		talk = open * 0.42;
		expr = {...SLEEPY, eyeOpen: 0.5 + open * 0.15, brows: [-1.5 * open, -1.5 * open, 0.6 * open, 0]};
	}
	if (mode === 'kamera') {
		const turn = smooth01(range(lf, 0, 10));
		expr = {...DEADPAN, look: [2 * (1 - turn), -1.2 * (1 - turn)], eyeOpen: 0.4 + 0.22 * turn};
		push = 1 + easeInOut(lf / 80) * 0.16;
		bgBlur = 10 + turn * 10;
		dim = turn * 0.35;
		talk = 0;
	}
	const blink = mode !== 'kamera' && (f % 83) < 5 ? 1 : mode === 'kamera' && lf > 70 && lf < 74 ? 1 : 0;
	return (
		<AbsoluteFill style={{background: '#22262d', transform: `scale(${push})`, transformOrigin: '540px 900px'}}>
			<Layer blur={bgBlur}>
				<defs>
					<linearGradient id="s23-wall" x1="0" y1="0" x2="1" y2="0">
						<stop offset="0" stopColor="#9fb0c2" />
						<stop offset="1" stopColor="#5f6b79" />
					</linearGradient>
				</defs>
				<rect width={W} height={H} fill="url(#s23-wall)" />
				{/* pencere ışığı + perde */}
				<rect x={-60} y={120} width={360} height={620} fill={ov ? '#33456a' : '#eef4fa'} opacity={0.85} />
				<rect x={-80} y={100} width={150} height={760} fill="#c9b8a0" />
				{/* poster, raf */}
				<rect x={600} y={220} width={260} height={360} fill="#2f3a4c" />
				<rect x={630} y={260} width={200} height={140} fill="#d36b4c" opacity={0.8} />
				<rect x={520} y={700} width={480} height={22} fill="#4a3a30" />
				<rect x={560} y={620} width={60} height={80} fill="#c9a24c" />
				<rect x={640} y={640} width={110} height={60} fill="#7a8fa6" />
			</Layer>
			<Layer>
				{/* yatak + yastık */}
				<rect x={-50} y={1080} width={W + 100} height={900} fill="#e6e3de" />
				<path d="M120 960 Q100 860 220 840 L900 820 Q1010 830 1000 960 L1010 1180 Q1000 1260 880 1260 L210 1270 Q100 1260 110 1160 Z" fill="#f5f4f1" />
				<path d="M200 900 Q500 860 900 880" fill="none" stroke="#dcd8d0" strokeWidth={6} />
			</Layer>
			<AbsoluteFill style={{transform: 'translate(250px, 1000px) rotate(-90deg) scale(4.6)', transformOrigin: '0 0', filter: 'drop-shadow(-6px 4px 6px rgba(0,0,0,0.25))'}}>
				<Actor c={KEREM_PIJAMA} pose={{id: 'yan', name: 'Yan yatış', view: 0, r: REST, l: REST}} expr={ov ?? expr} talk={ov ? 0 : talk} blink={blink} cam={9} x={0} y={0} s={1} shadow={false} />
			</AbsoluteFill>
			<Layer>
				{/* yastığın öndeki kabarıklığı: yanak yastığa gömülür */}
				<path d="M150 1150 Q300 1080 470 1120 Q560 1150 600 1230 L600 1320 L120 1320 Z" fill="#f2f1ed" />
				<path d="M150 1150 Q300 1080 470 1120 Q560 1150 600 1230" fill="none" stroke="#dedad2" strokeWidth={5} />
				{/* yorgan: omuzdan aşağısı */}
				<g transform="translate(120 0)">
				<path d="M700 760 C660 900 640 1080 690 1300 L1100 1340 L1100 700 C960 690 800 700 700 760 Z" fill="#5f7d9c" />
				<path d="M700 760 C660 900 640 1080 690 1300" fill="none" stroke="#7d9cbb" strokeWidth={16} strokeLinecap="round" />
				<path d="M800 820 C860 950 900 1100 880 1250 M950 760 C990 900 1020 1050 1000 1220" fill="none" stroke="#45607d" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
				</g>
				<rect x={-50} y={1320} width={W + 100} height={700} fill="#cfd3d8" />
				<rect x={-50} y={1320} width={W + 100} height={700} fill="#5f7d9c" opacity={0.85} />
				{/* pencereden yüze düşen huzme */}
				<path d="M-80 380 L420 380 L760 1400 L200 1400 Z" fill="#eaf2fb" opacity={ov ? 0 : 0.14 * (1 - dim)} style={{mixBlendMode: 'screen'}} />
			</Layer>
			<AbsoluteFill style={{background: 'radial-gradient(55% 40% at 50% 46%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.9) 100%)', opacity: dim}} />
		</AbsoluteFill>
	);
};

/** Dizi adı: günlük sayfası aşağıdan kayar, yazı mürekkeple belirir */
export const TitleCard: React.FC<{ep?: number; title?: string}> = ({ep = 1, title = 'Ben Böyle Hayal Etmemiştim'}) => {
	const f = useCurrentFrame();
	const slide = easeOut(range(f, 0, 14));
	const ink = range(f, 8, 30);
	const pop = range(f, 8, 20); // çıkartma: büyük gelir, hafif sıçrar, oturur
	const stamp = pop < 1 ? 1.35 - 0.4 * easeOut(pop) + 0.05 * Math.sin(pop * Math.PI) : 1;
	const sub = smooth01(range(f, 26, 38));
	return (
		<AbsoluteFill style={{transform: `translateY(${(1 - slide) * 1920}px) rotate(${(1 - slide) * 4 - 1.2}deg) scale(1.05)`, transformOrigin: '540px 960px'}}>
			<AbsoluteFill style={{background: '#f1ead9'}}>
				<svg width={W} height={H}>
					{Array.from({length: 34}, (_, i) => (
						<line key={i} x1={0} y1={150 + i * 56} x2={W} y2={150 + i * 56} stroke="#9fb7cf" strokeWidth={2} opacity={0.5} />
					))}
					<line x1={150} y1={0} x2={150} y2={H} stroke="#d98b86" strokeWidth={3} opacity={0.7} />
					<circle cx={820} cy={1460} r={120} fill="none" stroke="#8a5a36" strokeWidth={14} opacity={0.12} />
					<circle cx={830} cy={1470} r={112} fill="none" stroke="#8a5a36" strokeWidth={4} opacity={0.1} />
				</svg>
			</AbsoluteFill>
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -60}}>
				{/* dizi logosu: çıkartma gibi sayfaya yapışır */}
				<Img
					src={staticFile('ev-genci-1/logo.png')}
					style={{
						width: 820,
						transform: `scale(${stamp}) rotate(${(1 - stamp) * -8 - 2}deg)`,
						opacity: Math.min(1, ink * 3),
						filter: 'drop-shadow(0 14px 18px rgba(60,40,20,0.28))',
					}}
				/>
				<div style={{marginTop: 10, fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.32em', color: '#1f2a44', opacity: sub * 0.75}}>BÖLÜM {ep}</div>
				<div style={{marginTop: 14, fontFamily: SERIF, fontStyle: 'italic', fontSize: 42, color: '#8a3b34', opacity: sub}}>{title}</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const Sahne2: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const seq = (a: number, b: number, node: React.ReactNode) => (
		<Sequence from={a} durationInFrames={b - a}>
			{node}
		</Sequence>
	);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{seq(S2.tepe, S2.anne1, <TopDown />)}
			{seq(S2.anne1, S2.kerem1, <AnneDoor start={S2.anne1} push={0.02} />)}
			{seq(S2.kerem1, S2.anne2, <KeremPillow start={S2.kerem1} mode="konus" />)}
			{seq(S2.anne2, S2.kerem2, <AnneDoor start={S2.anne2} push={0.07} />)}
			{seq(S2.kerem2, S2.anne3, <KeremPillow start={S2.kerem2} mode="konus" />)}
			{seq(S2.anne3, S2.sessiz, <AnneDoor start={S2.anne3} push={0.03} tilt={-6} />)}
			{seq(S2.sessiz, S2.kamera, <KeremPillow start={S2.sessiz} mode="sessiz" />)}
			{seq(S2.kamera, S2.son, <KeremPillow start={S2.kamera} mode="kamera" />)}
			<Grade vignette={0.6} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(120,150,190,0.12), rgba(0,0,0,0) 50%, rgba(90,110,140,0.12))', mixBlendMode: 'soft-light'}} />
			{seq(S2.baslik, S2.son, <TitleCard />)}
			{f < S2.baslik ? <Subtitle lines={L} f={f} /> : null}
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};
