// Ev Gencinin Günlüğü · Bölüm 1 · Sahne 3 "Kahvaltı toplantısı" (yaklaşık 21 sn).
// Mutfak, sabah. Pencereden sıcak gün ışığı + tavan lambası. Baba sorguluyor, Anne çay dolduruyor, Kerem ekmeğine peynir sürüyor.
// 3.1 tepeden masa · 3.2/3.4/3.6 Baba · 3.3/3.5 Kerem · 3.7 Anne çay doldurur (odak Anne → Kerem) · 3.8 el ve ekmek · 3.9 Kerem yakın
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {ANNE, BABA, KEREM_EV} from '../Cast/evgenci';
import {Hand} from '../Cast/hands';
import {resetIds} from '../Cast/paint';
import {Pose, REST} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {Actor, easeInOut, easeOut, H, Layer, range, smooth01, W} from './props';

// ---------- diyalog ----------
export const S3_LINES: Line[] = [
	{who: 'baba', from: 0.08, to: 1.75, at: 1.8, text: 'İş başvurularından haber var mı?'},
	{who: 'kerem', from: 19.01, to: 21.14, at: 3.85, text: 'Yok baba, dün de on iki yere başvurdum.'},
	{who: 'baba', from: 2.16, to: 6.52, at: 6.3, text: 'Sen böyle internetten başvurma. Git, yüz yüze konuş. Kendini göster.'},
	{who: 'kerem', from: 21.43, to: 22.92, at: 11.0, text: "Baba, şirket Amerika'da."},
	{who: 'baba', from: 6.88, to: 8.42, at: 12.85, text: "Türkiye'de şirket kalmadı mı?"},
	{who: 'anne', from: 5.52, to: 7.43, at: 14.75, text: 'Komşunun oğlu işe başlamış bu arada.'},
	{who: 'kerem', from: 23.27, to: 25.25, at: 18.3, text: 'Günaydın demekle yetinseydik keşke.'},
];
const L = S3_LINES;
const fr = (s: number) => Math.round(s * 30);

export const S3 = {
	masa: 0,
	baba1: fr(L[0].at - 0.25),
	kerem1: fr(lineEnd(L[0]) + 0.2),
	baba2: fr(L[2].at - 0.2),
	kerem2: fr(lineEnd(L[2]) + 0.2),
	baba3: fr(L[4].at - 0.2),
	anne: fr(lineEnd(L[4]) + 0.15),
	el: fr(lineEnd(L[5]) + 0.15),
	kerem3: fr(L[6].at - 0.35),
	son: fr(lineEnd(L[6]) + 0.8),
};
export const SAHNE3_FRAMES = S3.son;

// ---------- ifadeler ----------
const BABA_ASK: Expression = {name: 'Gözlük üstünden', eyeOpen: 0.95, look: [-1.6, -1.6], brows: [-3, 0.5, 0.6, 0.5], mouth: 'neutral'};
const BABA_LECTURE: Expression = {name: 'Nasihat', eyeOpen: 1.0, look: [-1.4, -0.6], brows: [-2, -2, 0.4, 2], mouth: 'neutral'};
const BABA_SHOCK: Expression = {name: 'Hayret', eyeOpen: 1.15, look: [-1.4, -0.8], brows: [-5, -5, 1.6, -1], mouth: 'o'};
const KEREM_BUSY: Expression = {name: 'Ekmeğe bakıyor', eyeOpen: 0.55, look: [0.6, 2.2], brows: [1, 1, -0.2, -0.5], mouth: 'neutral'};
const KEREM_FLAT: Expression = {name: 'Düz bakış', eyeOpen: 0.62, look: [1.8, -0.2], brows: [1.5, 1.5, -0.6, 0.5], mouth: 'neutral'};
const KEREM_DOWN: Expression = {name: 'Gözler masada', eyeOpen: 0.42, look: [0, 2.4], brows: [0.5, 0.5, 0.2, -2.5], mouth: 'neutral'};
const ANNE_POUR: Expression = {name: 'Çay dolduruyor', eyeOpen: 0.7, look: [1.2, 2.2], brows: [0, 0, 0.3, 0], mouth: 'neutral'};

// ---------- pozlar (Baba ekranın sağında, sola bakar; Kerem solda, sağa bakar) ----------
const BABA_GLASS: Pose = {
	id: 'b-cay',
	name: 'Çay bardağıyla',
	view: -32,
	head: {pitch: 6, yaw: -6},
	r: {h: [-0.28, 0.5, 0.62], pole: [1, 0.6, -0.2], hand: 'fist', prop: 'glass'},
	l: {h: [-0.18, 0.78, 0.55], pole: [1, 0.3, -0.3], hand: 'relaxed', dir: [-0.8, 0.2, 0.5]},
};
const BABA_POINT: Pose = {
	...BABA_GLASS,
	id: 'b-isaret',
	name: 'İşaret parmağı havada',
	head: {pitch: 2, yaw: -8},
	l: {h: [0.38, -0.05, 0.5], pole: [1, 0.8, -0.2], hand: 'point', dir: [-0.1, -1, 0.3]},
};
const BABA_OPEN: Pose = {
	...BABA_GLASS,
	id: 'b-acik',
	name: 'Avuç açık',
	head: {pitch: -2, yaw: -4},
	l: {h: [0.45, 0.35, 0.55], pole: [1, 0.5, -0.3], hand: 'open', dir: [-0.3, -0.4, 1]},
};
const kSpread = (k: number): Pose => ({
	id: 'k-surme',
	name: 'Ekmeğe peynir sürme',
	view: 32,
	head: {pitch: 14, yaw: 4},
	shrug: 2,
	l: {h: [-0.22, 0.5, 0.72], pole: [1, 0.5, -0.2], hand: 'relaxed', dir: [0.7, 0.3, 0.6], prop: 'bread'},
	r: {h: [-0.12 + 0.07 * k, 0.46, 0.75], pole: [1, 0.5, -0.2], hand: 'fist', dir: [0.2, 0.4, 0.9], prop: 'knife'},
});
const KEREM_STILL: Pose = {...kSpread(0), id: 'k-durdu', name: 'Elinde ekmek', head: {pitch: 4, yaw: 8}};
/** Ekmeği bıraktı: eller masada, omuzlar düşük */
const KEREM_EMPTY: Pose = {
	...kSpread(0),
	id: 'k-bos',
	name: 'Eller masada',
	head: {pitch: 16, yaw: 2},
	shrug: -3,
	l: {h: [-0.12, 0.7, 0.62], pole: [1, 0.4, -0.3], hand: 'relaxed', dir: [0.7, 0.2, 0.6]},
	r: {h: [-0.12, 0.7, 0.62], pole: [1, 0.4, -0.3], hand: 'relaxed', dir: [0.7, 0.2, 0.6]},
};
const ANNE_TEAPOT: Pose = {
	id: 'a-demlik',
	name: 'Çay doldurma',
	view: 28,
	head: {pitch: 16, yaw: 6},
	lean: 6,
	l: {h: [0.12, 0.34, 0.62], pole: [1, 0.6, -0.3], hand: 'fist', prop: 'teapot', propTilt: 34},
	r: {...REST, h: [0.1, 0.9, 0.1]},
};

// ---------- set ----------
/** Mutfak duvarı: fayans, dolaplar, pencere, tavan lambası. side: pencerenin yeri */
export const Kitchen: React.FC<{f: number; window?: 'left' | 'right'; tone?: number; glow?: boolean}> = ({f, window = 'left', tone = 0, glow = true}) => {
	const wx = window === 'left' ? 40 : 640;
	return (
		<>
			<defs>
				<linearGradient id="s3-wall" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#efe2c9" />
					<stop offset="1" stopColor="#d9c6a6" />
				</linearGradient>
				<radialGradient id="s3-sun" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor="#fff4d8" stopOpacity={0.9} />
					<stop offset="1" stopColor="#fff4d8" stopOpacity={0} />
				</radialGradient>
				<pattern id="s3-tile" width="90" height="46" patternUnits="userSpaceOnUse">
					<rect width="90" height="46" fill="#f4f1ea" />
					<path d="M0 0.5 H90 M0.5 0 V23 M45.5 23 V46 M0 23.5 H90" stroke="#d6d0c4" strokeWidth={2} />
				</pattern>
			</defs>
			<rect width={W} height={H} fill="url(#s3-wall)" />
			{/* üst dolaplar */}
			<rect x={window === 'left' ? 470 : -40} y={120} width={650} height={360} fill="#8fa38a" />
			{[0, 1, 2].map((i) => (
				<rect key={i} x={(window === 'left' ? 490 : -20) + i * 210} y={140} width={190} height={320} rx={6} fill="#9cb097" stroke="#7d9078" strokeWidth={4} />
			))}
			{/* fayans + tezgâh */}
			<rect x={-20} y={560} width={W + 40} height={380} fill="url(#s3-tile)" />
			<rect x={-20} y={930} width={W + 40} height={34} fill="#c9b79a" />
			<rect x={-20} y={964} width={W + 40} height={600} fill="#8fa38a" />
			{/* tezgâh üstü: semaver/çaydanlık siluetleri, saksı */}
			<rect x={window === 'left' ? 760 : 120} y={850} width={90} height={80} rx={12} fill="#c7c2b8" />
			<rect x={window === 'left' ? 772 : 132} y={790} width={66} height={64} rx={14} fill="#e9e4da" />
			<rect x={window === 'left' ? 560 : 300} y={860} width={70} height={70} rx={8} fill="#b0643c" />
			<circle cx={window === 'left' ? 595 : 335} cy={830} r={46} fill="#5d8a4c" />
			{/* pencere */}
			<rect x={wx} y={150} width={400} height={540} fill="#fbf3dd" />
			<rect x={wx} y={150} width={400} height={540} fill="none" stroke="#f6f2ea" strokeWidth={22} />
			<rect x={wx + 195} y={150} width={14} height={540} fill="#f6f2ea" />
			<rect x={wx - 30} y={110} width={460} height={40} fill="#b78c6a" />
			<path d={`M${wx - 30} 150 q60 280 20 560 L${wx - 30} 710 Z`} fill="#e7b9a1" opacity={0.9} />
			<circle cx={wx + 200} cy={400} r={420} fill="url(#s3-sun)" opacity={0.7 + tone * 0.2} />
			{/* tavan lambası */}
			<rect x={window === 'left' ? 698 : 378} y={-20} width={4} height={60} fill="#3d342c" />
			<path d={`M${window === 'left' ? 640 : 320} 40 L${window === 'left' ? 760 : 440} 40 L${window === 'left' ? 790 : 470} 110 L${window === 'left' ? 610 : 290} 110 Z`} fill="#d97a4a" />
			<ellipse cx={window === 'left' ? 700 : 380} cy={112} rx={90} ry={14} fill="#fff1c9" />
			{glow ? <circle cx={window === 'left' ? 700 : 380} cy={170} r={240} fill="#ffd9a0" opacity={0.18 + 0.02 * Math.sin(f / 9)} /> : null}
		</>
	);
};

/** Masanın ön kenarı (yan açı): örtü + üstünde eşyalar. y = masa üst çizgisi */
export const TableFront: React.FC<{y: number; items?: 'baba' | 'kerem' | 'anne'}> = ({y, items}) => (
	<>
		<defs>
			<pattern id="s3-cloth" width="44" height="44" patternUnits="userSpaceOnUse">
				<rect width="44" height="44" fill="#f7f2e8" />
				<path d="M0 22 H44 M22 0 V44" stroke="#d98a7c" strokeWidth={3} opacity={0.22} />
			</pattern>
		</defs>
		<path d={`M-40 ${y} L${W + 40} ${y} L${W + 40} ${H + 40} L-40 ${H + 40} Z`} fill="url(#s3-cloth)" />
		<path d={`M-40 ${y} L${W + 40} ${y}`} stroke="#fff" strokeWidth={4} opacity={0.6} />
		<rect x={-40} y={y} width={W + 80} height={H} fill="#000" opacity={0.05} />
		{items === 'baba' ? (
			<g>
				<ellipse cx={330} cy={y + 90} rx={200} ry={44} fill="#fff" stroke="#e3dcd0" strokeWidth={4} />
				<ellipse cx={300} cy={y + 80} rx={70} ry={22} fill="#fbf6e6" />
				<circle cx={380} cy={y + 86} r={14} fill="#2f3a22" />
				<circle cx={402} cy={y + 96} r={13} fill="#3c4a2a" />
				<path d={`M180 ${y + 70} q40 -30 80 0 Z`} fill="#d8452e" />
			</g>
		) : null}
		{items === 'kerem' ? (
			<g>
				<ellipse cx={760} cy={y + 110} rx={210} ry={46} fill="#fff" stroke="#e3dcd0" strokeWidth={4} />
				<rect x={640} y={y + 80} width={120} height={40} rx={8} fill="#fbf6e6" />
				<ellipse cx={850} cy={y + 100} rx={36} ry={14} fill="#d8452e" />
			</g>
		) : null}
		{items === 'anne' ? (
			<g transform="translate(72 -6)">
				<ellipse cx={905} cy={y + 248} rx={62} ry={16} fill="#e8e1d4" stroke="#d6cdbd" strokeWidth={3} />
				<path d="M865 1270 C865 1300 888 1312 888 1330 C888 1350 868 1372 870 1402 L940 1402 C942 1372 922 1350 922 1330 C922 1312 945 1300 945 1270 Z" fill="#f6f1ea" opacity={0.6} stroke="#bfb5a6" strokeWidth={3} />
			</g>
		) : null}
	</>
);

/** 3.1 Tepeden kurulu masa */
export const TopTable: React.FC = () => {
	const f = useCurrentFrame();
	const k = easeInOut(f / (S3.baba1 - S3.masa));
	const glass = (x: number, y: number, key: string) => (
		<g key={key}>
			<ellipse cx={x} cy={y} rx={52} ry={52} fill="#efe9de" stroke="#d8d0c2" strokeWidth={4} />
			<circle cx={x} cy={y} r={30} fill="#9a2f19" />
			<circle cx={x} cy={y} r={30} fill="none" stroke="#f5efe6" strokeWidth={5} />
			<circle cx={x - 8} cy={y - 8} r={9} fill="#e0843a" opacity={0.6} />
			<rect x={x + 18} y={y - 4} width={56} height={8} rx={4} fill="#c9ccd0" transform={`rotate(-25 ${x} ${y})`} />
		</g>
	);
	return (
		<AbsoluteFill style={{background: '#7a5a42', transform: `translate(${(k - 0.5) * -60}px, ${(k - 0.5) * 40}px) scale(1.12)`}}>
			<Layer>
				<defs>
					<pattern id="s31-cloth" width="90" height="90" patternUnits="userSpaceOnUse">
						<rect width="90" height="90" fill="#f7f2e8" />
						<path d="M0 45 H90 M45 0 V90" stroke="#d98a7c" strokeWidth={4} opacity={0.22} />
					</pattern>
				</defs>
				<rect x={90} y={180} width={900} height={1560} rx={24} fill="url(#s31-cloth)" />
				{/* tabaklar */}
				{[
					[300, 520],
					[780, 900],
					[300, 1360],
				].map(([x, y], i) => (
					<g key={i}>
						<circle cx={x} cy={y} r={130} fill="#fff" stroke="#e3dcd0" strokeWidth={5} />
						<circle cx={x} cy={y} r={95} fill="none" stroke="#efe9de" strokeWidth={3} />
					</g>
				))}
				{/* ortada kahvaltılık */}
				<rect x={430} y={760} width={210} height={300} rx={20} fill="#fff" stroke="#e3dcd0" strokeWidth={4} />
				<rect x={460} y={790} width={150} height={110} rx={10} fill="#fbf6e6" />
				<circle cx={480} cy={960} r={16} fill="#2f3a22" />
				<circle cx={515} cy={975} r={16} fill="#3c4a2a" />
				<circle cx={550} cy={958} r={16} fill="#2f3a22" />
				<circle cx={590} cy={990} r={16} fill="#3c4a2a" />
				{[0, 1, 2, 3, 4].map((i) => (
					<circle key={i} cx={470 + i * 34} cy={1030} r={22} fill="#d8452e" stroke="#f3b19f" strokeWidth={3} />
				))}
				{/* ekmek sepeti */}
				<ellipse cx={720} cy={480} rx={150} ry={110} fill="#a87a4a" />
				<ellipse cx={720} cy={480} rx={125} ry={88} fill="#8a6038" />
				{[0, 1, 2].map((i) => (
					<rect key={i} x={630 + i * 55} y={420} width={60} height={110} rx={20} fill="#f2dfb8" stroke="#c58a45" strokeWidth={8} transform={`rotate(${-10 + i * 10} 720 480)`} />
				))}
				{/* çaydanlık */}
				<circle cx={210} cy={940} r={110} fill="#d9dde2" />
				<circle cx={210} cy={940} r={70} fill="#f4f1ea" />
				<circle cx={210} cy={940} r={18} fill="#d8d0c0" />
				{glass(470, 420, 'g1')}
				{glass(880, 1180, 'g2')}
				{glass(480, 1500, 'g3')}
				{/* pencere ışığı */}
				<path d="M-200 -100 L700 -100 L1300 1900 L400 1900 Z" fill="#fff4d8" opacity={0.16} style={{mixBlendMode: 'screen'}} />
			</Layer>
		</AbsoluteFill>
	);
};

const BABA_EXPR = (f: number): Expression =>
	f >= fr(lineEnd(L[4])) ? BABA_SHOCK : f >= fr(L[4].at) - 4 ? {...BABA_SHOCK, mouth: 'neutral'} : f >= fr(L[2].at) ? BABA_LECTURE : BABA_ASK;

/** Baba orta yakın (sağda), kameranın solundaki Kerem'e bakar */
const BabaShot: React.FC<{start: number; pose: Pose; push?: number}> = ({start, pose, push = 0}) => {
	const lf = useCurrentFrame();
	const f = lf + start;
	const z = 1 + easeOut(lf / 45) * push;
	return (
		<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '600px 640px'}}>
			<Layer blur={9}>
				<Kitchen f={f} window="right" />
			</Layer>
			<Actor c={BABA} pose={pose} expr={BABA_EXPR(f)} talk={talkAt(L, 'baba', f)} blink={(f % 89) < 4 ? 1 : 0} x={600} y={430} s={3.1} rim="rgba(255,236,200,0.45)" />
			<Layer>
				<TableFront y={1430} items="baba" />
			</Layer>
		</AbsoluteFill>
	);
};

/** Kerem orta yakın (solda), sağdaki Baba'ya bakar */
const KeremShot: React.FC<{start: number; spread: boolean; expr?: Expression; pose?: Pose}> = ({start, spread, expr, pose}) => {
	const lf = useCurrentFrame();
	const f = lf + start;
	const k = spread ? Math.sin(f / 4.5) : 0;
	const e = expr ?? (spread ? KEREM_BUSY : KEREM_FLAT);
	return (
		<AbsoluteFill>
			<Layer blur={9}>
				<Kitchen f={f} window="left" />
			</Layer>
			<Actor c={KEREM_EV} pose={pose ?? (spread ? kSpread(k) : KEREM_STILL)} expr={e} talk={talkAt(L, 'kerem', f)} blink={(f % 101) < 4 ? 1 : 0} x={470} y={470} s={3.1} rim="rgba(255,240,210,0.4)" />
			<Layer>
				<TableFront y={1450} items="kerem" />
			</Layer>
		</AbsoluteFill>
	);
};

/** 3.7 Anne çay doldurur (önde, solda); arkada Kerem. Odak Anne'den Kerem'e kayar. */
const AnneShot: React.FC<{start: number}> = ({start}) => {
	const lf = useCurrentFrame();
	const f = lf + start;
	const dur = S3.el - S3.anne;
	const rack = smooth01(range(lf, dur - 28, dur - 6));
	const pour = smooth01(range(lf, 6, 16)) * (1 - smooth01(range(lf, dur - 14, dur - 4)));
	const fill = range(lf, 14, dur - 12);
	const pose: Pose = {...ANNE_TEAPOT, l: {...ANNE_TEAPOT.l, propTilt: 10 + 24 * pour}};
	return (
		<AbsoluteFill>
			<Layer blur={12}>
				<Kitchen f={f} window="left" />
			</Layer>
			{/* arkada Kerem: oturuyor, ekmek elinde, yüzü düşer */}
			<Actor c={KEREM_EV} pose={KEREM_STILL} expr={{...KEREM_FLAT, look: [-1.5, 0.5], eyeOpen: 0.62 - 0.15 * rack, brows: [1.5, 1.5, -0.4, 0.5 - 2 * rack]}} blink={0} x={760} y={700} s={1.9} blur={7 * (1 - rack)} />
			<Layer blur={7 * (1 - rack)}>
				<TableFront y={1160} items="anne" />
			</Layer>
			{/* çay akışı */}
			<Layer blur={8 * rack}>
				<g transform="translate(72 -6)">
					{pour > 0.5 ? <path d={`M900 1312 Q903 1330 905 ${1340 + 40 * pour}`} stroke="#a8371f" strokeWidth={6} fill="none" opacity={0.85} /> : null}
					{/* bardaktaki çay: dolduktan sonra da kalır */}
					{fill > 0 ? <path d={`M872 ${1398 - 90 * fill} L938 ${1398 - 90 * fill} L940 1402 L870 1402 Z`} fill="#a8371f" opacity={0.9} /> : null}
				</g>
			</Layer>
			<Actor c={ANNE} pose={pose} expr={ANNE_POUR} talk={talkAt(L, 'anne', f)} blink={(f % 97) < 4 ? 1 : 0} x={250} y={360} s={3.0} blur={8 * rack} rim="rgba(255,236,200,0.45)" />
		</AbsoluteFill>
	);
};

/** 3.8 Aşırı yakın: Kerem'in eli, ekmek yavaşça tabağa iner (ağır çekim) */
const HandBread: React.FC = () => {
	const lf = useCurrentFrame();
	const dur = S3.kerem3 - S3.el;
	const k = easeInOut(range(lf, 0, dur - 8));
	const y = 520 + k * 330;
	const c = KEREM_EV;
	return (
		<AbsoluteFill style={{background: '#f7f2e8'}}>
			<Layer>
				<defs>
					<pattern id="s38-cloth" width="240" height="240" patternUnits="userSpaceOnUse">
						<rect width="240" height="240" fill="#f7f2e8" />
						<path d="M0 120 H240 M120 0 V240" stroke="#d98a7c" strokeWidth={10} opacity={0.18} />
					</pattern>
				</defs>
				<rect width={W} height={H} fill="url(#s38-cloth)" />
				<ellipse cx={540} cy={1330} rx={560} ry={230} fill="#000" opacity={0.08} />
				<ellipse cx={540} cy={1300} rx={540} ry={220} fill="#fff" stroke="#e3dcd0" strokeWidth={10} />
				<ellipse cx={540} cy={1300} rx={420} ry={160} fill="none" stroke="#efe9de" strokeWidth={6} />
				{/* ekmeğin tabağa düşen gölgesi */}
				<ellipse cx={560} cy={1320} rx={200 - k * 40} ry={50} fill="#000" opacity={0.05 + 0.12 * k} />
			</Layer>
			<Layer blur={2}>
				{/* ön kol: tişört kolu, sağdan girer */}
				<path d={`M1200 ${y - 260} L760 ${y + 40} L700 ${y + 160} L1200 ${y + 120} Z`} fill={c.colors.skin} />
				<path d={`M1200 ${y - 330} L980 ${y - 160} L1080 ${y + 40} L1200 ${y - 20} Z`} fill={c.colors.top} />
				<g transform={`translate(720 ${y + 90}) scale(4.2)`}>
					<Hand c={c} shape="relaxed" at={[0, 0]} angle={62} mirror={1} prop="bread" />
				</g>
			</Layer>
		</AbsoluteFill>
	);
};

export const Sahne3: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const seq = (a: number, b: number, node: React.ReactNode) => (
		<Sequence from={a} durationInFrames={b - a}>
			{node}
		</Sequence>
	);
	// 3.8'de ortam düşer: biraz kararır
	const hush = smooth01(range(f, S3.el, S3.el + 10));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{seq(S3.masa, S3.baba1, <TopTable />)}
			{seq(S3.baba1, S3.kerem1, <BabaShot start={S3.baba1} pose={BABA_GLASS} />)}
			{seq(S3.kerem1, S3.baba2, <KeremShot start={S3.kerem1} spread />)}
			{seq(S3.baba2, S3.kerem2, <BabaShot start={S3.baba2} pose={BABA_POINT} push={0.06} />)}
			{seq(S3.kerem2, S3.baba3, <KeremShot start={S3.kerem2} spread={false} />)}
			{seq(S3.baba3, S3.anne, <BabaShot start={S3.baba3} pose={BABA_OPEN} />)}
			{seq(S3.anne, S3.el, <AnneShot start={S3.anne} />)}
			{seq(S3.el, S3.kerem3, <HandBread />)}
			{seq(S3.kerem3, S3.son, <KeremShot start={S3.kerem3} spread={false} expr={KEREM_DOWN} pose={KEREM_EMPTY} />)}
			<Grade vignette={0.55 + 0.25 * hush} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,214,150,0.10), rgba(0,0,0,0) 45%)', mixBlendMode: 'soft-light'}} />
			<Subtitle lines={L} f={f} />
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};
