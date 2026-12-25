// Ev Gencinin Günlüğü · Bölüm 1 · Sahne 4 "Kariyer mesaisi" (yaklaşık 16,5 sn).
// Kerem'in odası, gündüz: monitör mavisi + yan pencere. Dış ses: aslında boş durmuyor. Anne markete gönderir.
// 4.1 geniş, sırtı dönük · 4.2 ekran: özgeçmiş · 4.3 omuz üstü: online ders · 4.4 kararlı yüz · 4.5 kafa kapıya döner
// 4.6/4.8 sandalyede yarı dönük · 4.7/4.9 kapıda Anne · 4.10 sert kesme: kapı önünde poşetlerle, otomatik söner
import React from 'react';
import {GLASS, glassPath} from '../Cast/hands';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {KEREM_DIS, KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {Pose} from '../Cast/poses';
import {Grade, SANS, SERIF} from '../Kit/Look';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {Actor, easeInOut, easeOut, H, Layer, range, smooth01, W} from './props';
import {AnneDoor, SKEPTIC, STERN} from './Sahne2';

// ---------- diyalog: dış ses dört parça, dosyadaki aralıklarıyla aynı ritimde ----------
const DS0 = 0.3;
const ds = (from: number, to: number, text: string): Line => ({who: 'kerem', from, to, at: DS0 + (from - 25.65), text, ds: true});
export const S4_LINES: Line[] = [
	ds(25.65, 28.45, 'Dışarıdan bakınca hiçbir şey yapmıyormuşum gibi görünüyor.'),
	ds(28.85, 30.4, 'Aslında her gün iş arıyorum,'),
	ds(30.62, 31.43, 'eğitim alıyorum,'),
	ds(31.66, 32.63, 'yeni şeyler öğreniyorum.'),
	{who: 'anne', from: 7.98, to: 8.77, at: 8.0, text: 'Markete gider misin?', gain: 0.75},
	{who: 'kerem', from: 32.97, to: 34.45, at: 9.1, text: 'Anne, çalışıyorum şu an!'},
	{who: 'anne', from: 9.2, to: 9.85, at: 10.95, text: 'İş mi buldun?'},
	{who: 'kerem', from: 34.71, to: 35.53, at: 11.85, text: 'Hayır ama...'},
	{who: 'anne', from: 10.24, to: 11.67, at: 12.9, text: 'Tamam işte. Ekmek de al.'},
];
const L = S4_LINES;
const fr = (s: number) => Math.round(s * 30);

export const S4 = {
	genis: 0,
	ekran: fr(L[1].at - 0.25),
	ders: fr(L[2].at - 0.15),
	yuz: fr(L[3].at - 0.15),
	donus: fr(L[4].at - 0.35),
	cal: fr(L[5].at - 0.2),
	anne1: fr(L[6].at - 0.2),
	hayir: fr(L[7].at - 0.2),
	anne2: fr(L[8].at - 0.2),
	kapi: fr(lineEnd(L[8]) + 0.3),
	son: fr(lineEnd(L[8]) + 2.7),
};
export const SAHNE4_FRAMES = S4.son;

// ---------- ifadeler ----------
export const FOCUS: Expression = {name: 'Odaklı', eyeOpen: 0.82, look: [0, 0.7], brows: [0.6, 0.6, -0.3, 1.4], mouth: 'neutral'};
export const INTERRUPTED: Expression = {name: 'Bölündü', eyeOpen: 0.95, look: [2.2, 0], brows: [-2, -2, 0.6, 0.5], mouth: 'neutral'};
export const FRUSTRATED: Expression = {name: 'Sitem', eyeOpen: 0.95, look: [2, -0.4], brows: [-1, -1, 0.3, 2.5], mouth: 'neutral'};
export const DEFLATED: Expression = {name: 'Söndü', eyeOpen: 0.7, look: [2, 0.4], brows: [0.5, 0.5, 0.3, -2.5], mouth: 'neutral'};
export const BLANK: Expression = {name: 'İfadesiz', eyeOpen: 0.6, look: [0, 0], brows: [1.2, 1.2, -0.5, 0.3], mouth: 'neutral'};

// ---------- pozlar ----------
export const TYPE_BACK = (k: number): Pose => ({
	id: 'yaziyor-arka',
	name: 'Yazıyor (arkadan)',
	view: 180,
	root: [0, 0.58, -0.05],
	legR: {fwd: 0.5, out: 0.04},
	legL: {fwd: 0.48, out: 0.06},
	head: {pitch: 8},
	r: {h: [-0.12, 0.5 + 0.02 * Math.sin(k), 0.72], pole: [1, 0.5, 0], hand: 'relaxed'},
	l: {h: [-0.12, 0.5 + 0.02 * Math.cos(k * 1.3), 0.72], pole: [1, 0.5, 0], hand: 'relaxed'},
});
export const TYPE_FRONT = (k: number, view = 0): Pose => ({
	id: 'yaziyor-on',
	name: 'Yazıyor (önden)',
	view,
	head: {pitch: 6},
	r: {h: [-0.1, 0.52 + 0.02 * Math.sin(k), 0.72], pole: [1, 0.5, -0.2], hand: 'relaxed', dir: [0.4, 0.2, 0.9]},
	l: {h: [-0.1, 0.52 + 0.02 * Math.cos(k * 1.3), 0.72], pole: [1, 0.5, -0.2], hand: 'relaxed', dir: [0.4, 0.2, 0.9]},
});
export const CHAIR_TURN = (gesture: number): Pose => ({
	id: 'yari-donuk',
	name: 'Sandalyede yarı dönük',
	view: 48,
	root: [0, 0.58, -0.05],
	legR: {fwd: 0.5, out: 0.04},
	legL: {fwd: 0.48, out: 0.06},
	head: {yaw: 14, pitch: -2},
	r: {h: [0.15, 0.62, 0.35], pole: [1, 0.3, -0.3], hand: 'relaxed'},
	l: {h: [0.4 - 0.1 * gesture, 0.45 - 0.35 * gesture, 0.55], pole: [1, 0.6, -0.2], hand: 'open', dir: [0.2, -0.6, 1]},
});
export const BAGS: Pose = {
	id: 'poset',
	name: 'İki elde poşet',
	view: 0,
	head: {pitch: 2},
	shrug: -2,
	r: {h: [0.12, 0.97, 0.06], pole: [0.3, 0, -1], hand: 'fist', prop: 'bag'},
	l: {h: [0.12, 0.97, 0.06], pole: [0.3, 0, -1], hand: 'fist', prop: 'bag'},
};

// ---------- set: Kerem'in odası, gündüz ----------
/** win: pencereye çizilecek gökyüzü (güneş/ay); pencere alanına kırpılır · clock: duvar saati (saat, ondalıklı) */
export const Room: React.FC<{f: number; glow?: number; eve?: number; win?: React.ReactNode; clock?: number}> = ({f, glow = 1, eve = 0, win, clock}) => (
	<>
		<defs>
			<linearGradient id="s4-wall" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stopColor="#b9c4ce" />
				<stop offset="1" stopColor="#7f8b98" />
			</linearGradient>
		</defs>
		<rect width={W} height={H} fill="url(#s4-wall)" />
		{/* yan pencere (solda) */}
		<rect x={-40} y={240} width={260} height={760} fill="#eef4f8" />
		{eve > 0 ? (
			<g opacity={eve}>
				{/* akşam: lacivert pencere, karşı apartmanın ışıkları */}
				<rect x={-40} y={240} width={260} height={760} fill="#22304d" />
				<rect x={-40} y={640} width={200} height={360} fill="#161f33" />
				{[[0, 690], [70, 690], [0, 790], [120, 790], [70, 890]].map(([x, y], i) => (
					<rect key={i} x={x} y={y} width={40} height={54} fill="#f3c46e" opacity={0.75} />
				))}
			</g>
		) : null}
		{win ? (
			<g>
				<clipPath id="s4-win">
					<rect x={-40} y={240} width={260} height={760} />
				</clipPath>
				<g clipPath="url(#s4-win)">{win}</g>
			</g>
		) : null}
		<rect x={-60} y={220} width={120} height={820} fill="#c9b8a0" />
		{clock !== undefined ? <WallClock h={clock} /> : null}
		{/* poster, raf, kitaplar */}
		<rect x={620} y={250} width={250} height={340} fill="#2f3a4c" />
		<rect x={648} y={285} width={194} height={140} fill="#d36b4c" opacity={0.8} />
		<rect x={300} y={560} width={260} height={18} fill="#5a4636" />
		{[0, 1, 2, 3, 4].map((i) => (
			<rect key={i} x={312 + i * 30} y={470 + (i % 2) * 10} width={24} height={90 - (i % 2) * 10} fill={['#a34a3a', '#3e5a74', '#c9a24c', '#5d7a52', '#7a5a8a'][i]} />
		))}
		{/* yerde, duvara yaslı diploma çerçevesi (henüz asılmamış) */}
		<g transform="translate(860 1290) rotate(-6)">
			<rect x={0} y={0} width={170} height={130} fill="#6b4a32" />
			<rect x={12} y={12} width={146} height={106} fill="#f4efe2" />
			<rect x={40} y={36} width={90} height={6} fill="#b9a98a" />
			<rect x={30} y={54} width={110} height={4} fill="#d0c4aa" />
			<circle cx={85} cy={92} r={10} fill="#c0503c" opacity={0.7} />
		</g>
		{/* akşam karanlığı */}
		<rect width={W} height={H} fill="#141a2b" opacity={0.42 * eve} />
		{/* monitör ışığı odaya */}
		<circle cx={600} cy={1050} r={520} fill="#9cc7ff" opacity={0.1 * glow + 0.02 * Math.sin(f / 7)} />
	</>
);

/** Duvar saati (rafın üstünde). h: saat (ondalıklı) */
export const WallClock: React.FC<{h: number}> = ({h}) => (
	<g transform="translate(430 370)">
		<circle r={66} fill="#f4efe2" stroke="#2f3338" strokeWidth={9} />
		{Array.from({length: 12}, (_, i) => (
			<rect key={i} x={-2.5} y={-56} width={5} height={i % 3 ? 7 : 13} fill="#2f3338" transform={`rotate(${i * 30})`} />
		))}
		<rect x={-4} y={-34} width={8} height={38} rx={4} fill="#2f3338" transform={`rotate(${(h % 12) * 30})`} />
		<rect x={-3} y={-50} width={6} height={54} rx={3} fill="#2f3338" transform={`rotate(${(h % 1) * 360})`} />
		<circle r={6} fill="#c0503c" />
	</g>
);

/** İnce belli çay bardağı, tabağıyla. Taban (x, y) masada. tea: doluluk 0…1 */
export const TeaGlass: React.FC<{x: number; y: number; tea: number; s?: number; steam?: number}> = ({x, y, tea, s = 1, steam = 0}) => {
	// bardak hattı ellerdeki bardakla aynı (hands.tsx: glassPath); boy 92 birim, dibi tabakta (y = -6)
	const L = 92 / 0.53;
	const by = -6 - GLASS.bottom * L; // belin yeri
	const top = by + GLASS.top * L;
	const bot = -6 - GLASS.foot * L;
	const full = top + GLASS.tea * L;
	const lvl = full + (1 - tea) * (bot - full); // çay yüzeyi
	const w = GLASS.rim * L;
	const id = `cay-${x}-${y}`;
	const d = glassPath(L);
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<ellipse cx={0} cy={-2} rx={50} ry={9} fill="#d8d2c6" />
			<ellipse cx={0} cy={-5} rx={43} ry={6} fill="#ece7dc" />
			<g transform={`translate(0 ${by})`}>
				<clipPath id={id}>
					<path d={d} />
				</clipPath>
			</g>
			<g clipPath={`url(#${id})`} transform={`translate(0 ${by})`}>
				<g transform={`translate(0 ${-by})`}>
					<rect x={-w} y={top - 10} width={2 * w} height={110} fill="#ffffff" opacity={0.25} />
					{tea > 0.02 ? <rect x={-w} y={lvl} width={2 * w} height={bot - lvl} fill="#a8401a" opacity={0.9} /> : null}
					{tea > 0.02 ? <rect x={-w} y={lvl} width={2 * w} height={4} fill="#d9773f" /> : null}
					<rect x={-w} y={bot} width={2 * w} height={20} fill="#f3eee6" opacity={0.5} />
					<rect x={-w * 0.62} y={top} width={6} height={70} fill="#ffffff" opacity={0.45} />
				</g>
			</g>
			<path d={d} transform={`translate(0 ${by})`} fill="none" stroke="#ffffff" strokeOpacity={0.75} strokeWidth={3} />
			<ellipse cx={0} cy={top} rx={w} ry={4} fill="none" stroke="#ffffff" strokeOpacity={0.75} strokeWidth={2} />
			{steam > 0
				? [0, 1].map((i) => <path key={i} d={`M${-6 + i * 12} ${top - 14} q-10 -18 0 -34 q10 -16 0 -32`} fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={0.35 * steam} />)
				: null}
		</g>
	);
};

/** Masa: üst yüzey çizgisi y'de, üstünde dizüstü (arkası ya da ekranı), lamba, kupa (ya da çay bardağı: tea 0…1), defter */
export const Desk: React.FC<{y: number; screen: boolean; f: number; eve?: number; tea?: number}> = ({y, screen, f, eve = 0, tea}) => (
	<>
		<rect x={-40} y={y} width={W + 80} height={40} fill="#8a6a4e" />
		<rect x={-40} y={y + 40} width={W + 80} height={H} fill="#6b5240" />
		{/* lamba */}
		<rect x={120} y={y - 30} width={90} height={30} rx={8} fill="#2f3338" />
		<path d={`M160 ${y - 30} L200 ${y - 230} L290 ${y - 260}`} fill="none" stroke="#2f3338" strokeWidth={12} strokeLinecap="round" />
		<path d={`M260 ${y - 290} L330 ${y - 250} L300 ${y - 210} Z`} fill="#2f3338" />
		{eve > 0 ? (
			<g opacity={eve} style={{mixBlendMode: 'screen'}}>
				{/* masa lambası: sıcak ışık konisi ve masada ışık havuzu */}
				<path d={`M300 ${y - 225} L120 ${y} L560 ${y} Z`} fill="#ffcf7a" opacity={0.16} />
				<ellipse cx={330} cy={y + 6} rx={260} ry={40} fill="#ffcf7a" opacity={0.35} />
				<circle cx={305} cy={y - 222} r={26} fill="#fff3d6" />
				<circle cx={300} cy={y - 200} r={260} fill="#ffcf7a" opacity={0.12} />
			</g>
		) : null}
		{tea === undefined ? (
			<g>
				{/* kupa */}
				<rect x={880} y={y - 70} width={60} height={70} rx={8} fill="#e8d9c2" />
				<path d={`M940 ${y - 55} q30 0 30 25 q0 25 -30 25`} fill="none" stroke="#e8d9c2" strokeWidth={9} />
			</g>
		) : (
			<TeaGlass x={940} y={y + 4} tea={tea} />
		)}
		{screen ? (
			<g>
				<rect x={560} y={y - 250} width={330} height={230} rx={12} fill="#1c2128" />
				<rect x={574} y={y - 236} width={302} height={200} rx={4} fill="#cfe2ff" />
				<rect x={574} y={y - 236} width={302} height={26} fill="#3d6fb6" />
				{[0, 1, 2, 3, 4].map((i) => (
					<rect key={i} x={590} y={y - 196 + i * 30} width={150 + ((i * 53) % 90)} height={10} rx={5} fill="#7f9cc4" opacity={0.8} />
				))}
				<rect x={760} y={y - 196} width={100} height={130} rx={6} fill="#ffffff" opacity={0.7} />
				<rect x={600 + ((f * 3) % 200)} y={y - 120} width={2} height={14} fill="#1c2128" opacity={(f % 20) < 10 ? 1 : 0} />
				<path d={`M540 ${y - 18} L910 ${y - 18} L930 ${y} L520 ${y} Z`} fill="#2a2f36" />
			</g>
		) : null}
	</>
);

// ---------- çekimler ----------
/** 4.1 Geniş: oda, Kerem masada, sırtı dönük. Yavaş dolly-in */
const ShotWide: React.FC = () => {
	const f = useCurrentFrame();
	const z = 1 + easeInOut(f / (S4.ekran - S4.genis)) * 0.1;
	return (
		<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '600px 1000px'}}>
			<Layer blur={2}>
				<Room f={f} />
				<Desk y={1430} screen f={f} />
			</Layer>
			<Actor c={KEREM_EV} pose={TYPE_BACK(f / 2.2)} expr={FOCUS} x={430} y={640} s={1.75} rim="rgba(156,199,255,0.55)" />
			<Layer>
				{/* sandalye sırtı */}
				<path d="M290 1150 Q430 1118 570 1150 L590 1600 Q430 1630 270 1600 Z" fill="#2c3036" />
				<path d="M290 1150 Q430 1118 570 1150" fill="none" stroke="#4a5058" strokeWidth={10} />
				<rect x={230} y={1600} width={400} height={70} rx={24} fill="#24282d" />
				<rect x={418} y={1668} width={26} height={200} fill="#1a1d21" />
				<path d="M250 1880 L431 1850 L612 1880" fill="none" stroke="#1a1d21" strokeWidth={22} strokeLinecap="round" />
			</Layer>
		</AbsoluteFill>
	);
};

/** 4.2 Ekran yakın: özgeçmiş düzenleniyor, imleç Başvur'a gider ve tıklar */
const ShotScreen: React.FC = () => {
	const f = useCurrentFrame();
	const dur = S4.ders - S4.ekran;
	const skills = 'Excel, SQL, veri görselleştirme';
	const typed = skills.slice(0, Math.floor(range(f, 4, dur * 0.55) * skills.length));
	const mx = 420 + easeInOut(range(f, dur * 0.55, dur * 0.85)) * 380;
	const my = 980 + easeInOut(range(f, dur * 0.55, dur * 0.85)) * 300;
	const click = f > dur * 0.86 && f < dur * 0.86 + 5;
	const count = 11 + (f > dur * 0.88 ? 1 : 0);
	const z = 1 + f * 0.0012;
	const job = (y: number, t: string, c: string, done: boolean) => (
		<g key={t}>
			<rect x={600} y={y} width={400} height={118} rx={14} fill="#ffffff" />
			<text x={624} y={y + 46} fontFamily={SANS} fontSize={28} fontWeight={700} fill="#1f2a44">
				{t}
			</text>
			<text x={624} y={y + 86} fontFamily={SANS} fontSize={22} fill="#6b7890">
				{c}
			</text>
			{done ? (
				<g>
					<rect x={860} y={y + 66} width={124} height={34} rx={17} fill="#d8f0de" />
					<text x={922} y={y + 90} textAnchor="middle" fontFamily={SANS} fontSize={18} fontWeight={700} fill="#2f7a46">
						Başvuruldu
					</text>
				</g>
			) : null}
		</g>
	);
	return (
		<AbsoluteFill style={{background: '#0d1117', transform: `scale(${z * 0.82})`}}>
			<Layer>
				<rect x={40} y={300} width={1000} height={1300} rx={24} fill="#e9eff8" />
				<rect x={40} y={300} width={1000} height={80} rx={24} fill="#3d6fb6" />
				<rect x={40} y={350} width={1000} height={30} fill="#3d6fb6" />
				<text x={80} y={352} fontFamily={SANS} fontSize={30} fontWeight={700} fill="#ffffff">
					iş·ara
				</text>
				<text x={1000} y={352} textAnchor="end" fontFamily={SANS} fontSize={24} fill="#dbe7fa">
					{`Bugün: ${count} başvuru`}
				</text>
				{/* özgeçmiş */}
				<rect x={80} y={420} width={490} height={1130} rx={16} fill="#ffffff" />
				<text x={110} y={490} fontFamily={SERIF} fontSize={40} fontWeight={700} fill="#1f2a44">
					ÖZGEÇMİŞ
				</text>
				<text x={110} y={540} fontFamily={SANS} fontSize={26} fill="#41506a">
					Kerem · Yeni mezun
				</text>
				{[600, 640, 680, 760, 800, 840].map((y, i) => (
					<rect key={y} x={110} y={y} width={i % 3 === 2 ? 260 : 400} height={14} rx={7} fill="#d5dcea" />
				))}
				<text x={110} y={930} fontFamily={SANS} fontSize={26} fontWeight={700} fill="#1f2a44">
					Beceriler
				</text>
				<text x={110} y={978} fontFamily={SANS} fontSize={24} fill="#1f2a44">
					{typed}
					<tspan fill="#3d6fb6" opacity={(f % 16) < 8 ? 1 : 0}>
						|
					</tspan>
				</text>
				{[1040, 1080, 1120].map((y) => (
					<rect key={y} x={110} y={y} width={380} height={14} rx={7} fill="#e3e8f2" />
				))}
				{/* ilanlar */}
				<text x={610} y={470} fontFamily={SANS} fontSize={26} fontWeight={700} fill="#1f2a44">
					İlanlar
				</text>
				{job(500, 'Veri Analisti', 'İstanbul · Tam zamanlı', true)}
				{job(640, 'Pazarlama Asistanı', 'Ankara · Tam zamanlı', true)}
				{job(780, 'İK Uzman Yardımcısı', 'İzmir · Hibrit', true)}
				{job(920, 'Satış Destek', 'Bursa · Tam zamanlı', true)}
				<g>
					<rect x={600} y={1240} width={400} height={118} rx={14} fill="#ffffff" />
					<text x={624} y={1286} fontFamily={SANS} fontSize={28} fontWeight={700} fill="#1f2a44">
						Proje Asistanı
					</text>
					<text x={624} y={1326} fontFamily={SANS} fontSize={22} fill="#6b7890">
						İstanbul · Tam zamanlı
					</text>
					<rect x={872} y={1300} width={112} height={44} rx={22} fill={click ? '#2b5594' : count > 11 ? '#2f7a46' : '#3d6fb6'} />
					<text x={928} y={1330} textAnchor="middle" fontFamily={SANS} fontSize={20} fontWeight={700} fill="#ffffff">
						{count > 11 ? '✓' : 'Başvur'}
					</text>
				</g>
				{/* fare imleci */}
				<path d={`M${mx} ${my} l0 46 l12 -12 l10 22 l9 -4 l-10 -22 l17 0 Z`} fill="#ffffff" stroke="#111" strokeWidth={2.5} />
			</Layer>
			<AbsoluteFill style={{background: 'radial-gradient(70% 50% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55))'}} />
		</AbsoluteFill>
	);
};

/** 4.3 Omuz üstü: online ders videosu ve not defteri */
const ShotCourse: React.FC = () => {
	const f = useCurrentFrame();
	const dur = S4.yuz - S4.ders;
	const notes = range(f, 2, dur);
	return (
		<AbsoluteFill style={{background: '#1b1f26'}}>
			<Layer blur={1}>
				<Room f={f} />
				{/* ekran */}
				<rect x={330} y={430} width={720} height={500} rx={18} fill="#14181e" />
				<rect x={352} y={452} width={676} height={400} fill="#0e2a3f" />
				<rect x={380} y={480} width={380} height={250} fill="#f2f5f9" />
				<text x={400} y={540} fontFamily={SANS} fontSize={30} fontWeight={700} fill="#1f2a44">
					Veri Analizine Giriş
				</text>
				<text x={400} y={584} fontFamily={SANS} fontSize={22} fill="#5a6a84">
					Ders 7 · Pivot tablolar
				</text>
				{[0, 1, 2, 3].map((i) => (
					<rect key={i} x={410 + i * 70} y={700 - (40 + i * 28)} width={46} height={40 + i * 28} fill="#3d6fb6" />
				))}
				{/* anlatıcı silueti */}
				<circle cx={900} cy={640} r={58} fill="#c9a07c" />
				<path d="M800 852 Q900 690 1000 852 Z" fill="#3a4f6a" />
				<rect x={352} y={852} width={676} height={58} fill="#0b0f14" />
				<rect x={372} y={876} width={636} height={8} rx={4} fill="#3a3f48" />
				<rect x={372} y={876} width={636 * (0.42 + 0.0012 * f)} height={8} rx={4} fill="#e0503c" />
				{/* masa + defter */}
				<rect x={-40} y={1180} width={W + 80} height={H} fill="#6b5240" />
				<g transform="translate(500 1330) rotate(-8)">
					<rect x={0} y={0} width={420} height={300} rx={8} fill="#faf6ea" />
					{[0, 1, 2, 3, 4, 5].map((i) => (
						<rect key={i} x={30} y={50 + i * 40} width={360} height={2} fill="#bcd0e4" />
					))}
					{[0, 1, 2, 3, 4].map((i) => {
						const w = Math.max(0, Math.min(1, notes * 5 - i)) * (300 - (i * 47) % 120);
						return <path key={i} d={`M34 ${44 + i * 40} q${w / 4} -8 ${w / 2} 0 t${w / 2} 0`} fill="none" stroke="#2c3e70" strokeWidth={4} strokeLinecap="round" />;
					})}
				</g>
				<rect x={940} y={1290} width={14} height={220} rx={7} fill="#2f3338" transform="rotate(28 947 1400)" />
			</Layer>
			{/* önde Kerem'in başı ve omzu (arkadan, bulanık) */}
			<Actor c={KEREM_EV} pose={TYPE_BACK(f / 2.4)} expr={FOCUS} x={140} y={560} s={3.4} blur={10} />
		</AbsoluteFill>
	);
};

/** 4.4–4.5 Kerem yakın, önden; monitör mavisi yüzünde. turn: kapıya dönüş */
const ShotFace: React.FC<{start: number; turn: boolean}> = ({start, turn}) => {
	const lf = useCurrentFrame();
	const f = lf + start;
	const z = turn ? 1.08 : 1 + easeOut(lf / 40) * 0.08;
	const tk = turn ? smooth01(range(f, fr(L[4].at) + 4, fr(L[4].at) + 14)) : 0;
	const expr: Expression = tk > 0.5 ? INTERRUPTED : {...FOCUS, look: [0.2 * Math.sin(lf / 9), 0.6]};
	return (
		<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 760px'}}>
			<Layer blur={10}>
				<Room f={f} glow={0.6} />
			</Layer>
			<Actor c={KEREM_EV} pose={TYPE_FRONT(f / 2.2, 30 * tk)} expr={expr} talk={talkAt(L, 'kerem', f)} blink={(f % 97) < 4 ? 1 : 0} x={540} y={520} s={3.6} rim="rgba(156,199,255,0.6)" />
			<AbsoluteFill style={{background: 'radial-gradient(60% 40% at 50% 38%, rgba(140,190,255,0.22), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
			<Layer>
				{/* ekranın alt kenarı, önde, odak dışı */}
				<rect x={-40} y={1640} width={W + 80} height={H} fill="#14181e" opacity={0.9} />
				<rect x={-40} y={1620} width={W + 80} height={20} fill="#2a3038" opacity={0.8} />
			</Layer>
		</AbsoluteFill>
	);
};

/** 4.6 / 4.8 Sandalyede yarı dönük, kapıya (sağa) konuşur */
export const ShotChair: React.FC<{start: number; expr: Expression; gesture?: boolean; lines?: Line[]; eve?: number}> = ({start, expr, gesture, lines = L, eve = 0}) => {
	const lf = useCurrentFrame();
	const f = lf + start;
	const g = gesture ? smooth01(range(lf, 2, 9)) * (0.8 + 0.2 * Math.sin(lf / 4)) : 0;
	return (
		<AbsoluteFill>
			<Layer blur={6}>
				<Room f={f} glow={0.8} eve={eve} />
				<Desk y={1480} screen={false} f={f} eve={eve} />
				<rect x={120} y={1230} width={330} height={230} rx={12} fill="#1c2128" />
				<rect x={134} y={1244} width={302} height={200} rx={4} fill="#cfe2ff" />
			</Layer>
			<Layer>
				{/* sandalye sırtı: Kerem'in arkasında */}
				<path d="M205 1400 Q240 1360 330 1370 Q380 1380 390 1440 L420 1980 L250 1980 Q215 1700 205 1400 Z" fill="#2c3036" />
				<path d="M222 1420 Q250 1388 326 1394 Q366 1402 372 1450 L398 1960" fill="none" stroke="#454b53" strokeWidth={6} strokeLinecap="round" />
			</Layer>
			<Actor c={KEREM_EV} pose={CHAIR_TURN(g)} expr={expr} talk={talkAt(lines, 'kerem', f)} blink={(f % 89) < 4 ? 1 : 0} x={560} y={560} s={2.6} rim="rgba(156,199,255,0.45)" />
			<Layer>
				{/* oturak kenarı */}
				<rect x={200} y={1880} width={700} height={80} rx={26} fill="#24282d" />
			</Layer>
		</AbsoluteFill>
	);
};

/** Daire kapısının önü (apartman koridoru), boş. off: otomatik sönmüş */
export const KapiOnu: React.FC<{off?: number}> = ({off = 0}) => (
	<Layer>
		<defs>
			<radialGradient id="s410-lamp" cx="0.5" cy="0" r="0.9">
				<stop offset="0" stopColor="#ffd98a" stopOpacity={0.7} />
				<stop offset="1" stopColor="#ffd98a" stopOpacity={0} />
			</radialGradient>
		</defs>
		<rect width={W} height={H} fill="#b9a98e" />
		<rect x={0} y={1500} width={W} height={420} fill="#8d8170" />
		{/* daire kapısı (simetrik) */}
		<rect x={290} y={330} width={500} height={1180} fill="#6a4a34" />
		<rect x={330} y={380} width={420} height={500} fill="#5c3f2c" />
		<rect x={330} y={930} width={420} height={520} fill="#5c3f2c" />
		<circle cx={540} cy={520} r={12} fill="#1b1b1b" />
		<rect x={700} y={880} width={22} height={70} rx={8} fill="#c9b07a" />
		<rect x={500} y={240} width={80} height={40} rx={6} fill="#d9d2c2" />
		<text x={540} y={270} textAnchor="middle" fontFamily={SANS} fontSize={22} fontWeight={700} fill="#4a4036">
			7
		</text>
		{/* paspas */}
		<rect x={360} y={1500} width={360} height={70} rx={8} fill="#6d5a44" />
		{/* tavan lambası (otomatik) */}
		<ellipse cx={540} cy={60} rx={90} ry={26} fill={off ? '#776f5e' : '#fff3cf'} />
		<rect width={W} height={H} fill="url(#s410-lamp)" />
	</Layer>
);

/** 4.10 Sert kesme: apartman kapısı önünde, iki elde poşet. Merdiven otomatiği söner. */
const ShotBags: React.FC = () => {
	const f = useCurrentFrame();
	const dur = S4.son - S4.kapi;
	const off = f >= dur - 16 ? 1 : 0; // "tık": otomatik söner
	const light = 1 - off * 0.82;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{opacity: light}}>
				<KapiOnu off={off} />
				<Actor c={KEREM_DIS} pose={BAGS} expr={BLANK} blink={0} x={540} y={600} s={1.9} rim="rgba(255,217,138,0.35)" />
			</AbsoluteFill>
			{/* söndükten sonra: kapının altından sızan ışık */}
			{off ? (
				<Layer>
					<rect x={330} y={1495} width={420} height={6} fill="#ffd98a" opacity={0.5} />
				</Layer>
			) : null}
		</AbsoluteFill>
	);
};

const ANNE_EXPR = (f: number): Expression => (f >= fr(L[8].at) ? {...STERN, brows: [0.5, 0.5, -0.4, 1.5]} : SKEPTIC);

export const Sahne4: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const seq = (a: number, b: number, node: React.ReactNode) => (
		<Sequence from={a} durationInFrames={b - a}>
			{node}
		</Sequence>
	);
	const exit = smooth01(range(f, fr(L[8].at + 0.9), fr(lineEnd(L[8]) + 0.2)));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{seq(S4.genis, S4.ekran, <ShotWide />)}
			{seq(S4.ekran, S4.ders, <ShotScreen />)}
			{seq(S4.ders, S4.yuz, <ShotCourse />)}
			{seq(S4.yuz, S4.donus, <ShotFace start={S4.yuz} turn={false} />)}
			{seq(S4.donus, S4.cal, <ShotFace start={S4.donus} turn />)}
			{seq(S4.cal, S4.anne1, <ShotChair start={S4.cal} expr={FRUSTRATED} gesture />)}
			{seq(S4.anne1, S4.hayir, <AnneDoor start={S4.anne1} lines={L} expr={ANNE_EXPR} push={0.03} />)}
			{seq(S4.hayir, S4.anne2, <ShotChair start={S4.hayir} expr={DEFLATED} />)}
			{seq(S4.anne2, S4.kapi, <AnneDoor start={S4.anne2} lines={L} expr={ANNE_EXPR} exit={exit} />)}
			{seq(S4.kapi, S4.son, <ShotBags />)}
			<Grade vignette={0.6} />
			{f < S4.kapi ? <Subtitle lines={L} f={f} /> : null}
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};
