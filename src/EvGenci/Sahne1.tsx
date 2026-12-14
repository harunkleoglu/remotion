// Ev Gencinin Günlüğü · Bölüm 1 · Sahne 1 "Gelecek hayalleri" (0–15 sn).
// Hayal dünyası: altın saat ışığı, ağır çekim, ışık parçacıkları. Sonda ışık ve müzik bir anda kesilir.
// Çekimler seslendirmeye göre (kare, 30 fps): 1.1 kep havada 0–72 · 1.2 Kerem gülüyor 72–189 · 1.3 araba anahtarı 189–258
// · 1.4 modern ev 258–326 · 1.5 ofis + kahve 326–405 · 1.6 donma ve kesilme 405–450.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {Hand} from '../Cast/hands';
import {KEREM_CUBBE_KEPSIZ, KEREM_SIK} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, REST} from '../Cast/poses';
import {Grade, SANS, SERIF} from '../Kit/Look';
import {Actor, Bokeh, CarKey, CoffeeCup, Confetti, easeInOut, easeOut, H, LaptopBack, Layer, Mortarboard, range, Rays, smooth01, Sparkle, Steam, W} from './props';

export const S1 = {kep: 0, gulus: 72, anahtar: 189, ev: 258, ofis: 326, kesim: 405, son: 450} as const;
/** Kerem'in seslendirmesi (public/ev-genci-1/kerem.mp3) bu sahnede 0,5 sn'de başlar; dosyanın ilk 12,2 sn'si bu sahnenin */
export const S1_VO_AT = 15;
const VO_END = 11.85;
const vo = (t: number) => Math.round(S1_VO_AT + t * 30);
export const SAHNE1_FRAMES = S1.son;

export const LAUGH: Expression = {name: 'Kahkaha', eyeOpen: 0.68, look: [0, -1.6], brows: [-3.5, -3.5, 1.4, 0], mouth: 'smile'};
const DREAM_SMILE: Expression = {name: 'Mutlu', eyeOpen: 0.8, look: [-1.5, 0.8], brows: [-1.5, -1.5, 0.6, 0], mouth: 'smile'};
export const GOLD = ['#ffd27a', '#fff1d2', '#f0a95a', '#ffffff'];

// ---------- pozlar ----------
export const ARMS_UP: Pose = {
	id: 'kep-atma',
	name: 'Kep atma',
	view: 8,
	head: {pitch: -22},
	shrug: 4,
	r: {h: [0.3, -0.92, 0.12], pole: [1, 0.4, -0.3], hand: 'open', dir: [0.1, -1, 0.1]},
	l: {h: [0.3, -0.92, 0.12], pole: [1, 0.4, -0.3], hand: 'open', dir: [0.1, -1, 0.1]},
	expr: LAUGH,
};
export const ARMS_OPEN: Pose = {
	...ARMS_UP,
	id: 'sevinc',
	head: {pitch: -12, roll: -5},
	shrug: 3,
	r: {h: [0.22, 0.02, 0.5], pole: [0.4, 1, -0.4], hand: 'fist', dir: [0.1, -1, 0.2]},
	l: {h: [0.14, 0.85, 0.18], pole: [0.3, 0, -1], hand: 'relaxed'},
};
const TYPING: Pose = {
	id: 'yazma',
	name: 'Klavyede yazma',
	view: -28,
	root: [0, 0.58, -0.05],
	lean: 10,
	head: {pitch: 10, yaw: -4},
	legR: {fwd: 0.5, out: 0.03},
	legL: {fwd: 0.48, out: 0.05},
	r: {h: [-0.12, 0.42, 0.78], pole: [0.6, 0.8, -0.5], hand: 'relaxed', dir: [-0.2, 0.3, 1]},
	l: {h: [-0.18, 0.44, 0.76], pole: [0.6, 0.8, -0.5], hand: 'relaxed', dir: [-0.2, 0.3, 1]},
	expr: DREAM_SMILE,
};
const WINDOW: Pose = {
	id: 'pencere',
	name: 'Pencereden bakma',
	view: 158,
	head: {yaw: 10, pitch: -3},
	r: {...REST, h: [0.12, 0.82, 0.1]},
	l: {...REST, h: [0.04, 0.95, 0.02]},
	legL: {fwd: 0.06, out: 0.03},
};

// ---------- planlayıcı listesi (üstte birikir) ----------
const PLAN: {at: number; age: string; label: string}[] = [
	{at: vo(3.76), age: '22', label: 'Mezuniyet'},
	{at: vo(5.76), age: '24', label: 'Araba'},
	{at: vo(8.0), age: '26', label: 'Kendi evim'},
	{at: vo(10.16), age: '26', label: 'Kariyer'},
];
const PlanList: React.FC<{f: number; dim: number}> = ({f, dim}) => (
	<AbsoluteFill style={{top: 190, left: 80, width: 600, height: 'auto', pointerEvents: 'none', opacity: 1 - dim}}>
		<div style={{fontFamily: SANS, fontSize: 22, fontWeight: 600, letterSpacing: '0.42em', color: 'rgba(255,240,215,0.7)', marginBottom: 14, opacity: smooth01(range(f, PLAN[0].at - 8, PLAN[0].at + 6))}}>
			PLAN
		</div>
		{PLAN.map((p, i) => {
			const a = smooth01(range(f, p.at, p.at + 12));
			const chk = smooth01(range(f, p.at + 14, p.at + 26));
			return (
				<div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, height: 56, opacity: a, transform: `translateX(${(1 - a) * -16}px)`}}>
					<svg width={30} height={30} viewBox="0 0 30 30">
						<rect x={2} y={2} width={26} height={26} rx={6} fill="none" stroke="rgba(255,240,215,0.85)" strokeWidth={2} />
						<path d="M8 15 L13 20 L22 9" fill="none" stroke="#ffd27a" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - chk)} />
					</svg>
					<span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 40, color: '#ffe7bf', textShadow: '0 2px 18px rgba(0,0,0,0.6)', width: 56}}>{p.age}</span>
					<span style={{fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.12em', color: 'rgba(255,245,230,0.95)', textShadow: '0 2px 18px rgba(0,0,0,0.6)'}}>{p.label}</span>
				</div>
			);
		})}
	</AbsoluteFill>
);

// ---------- altyazı (dış ses, italik) ----------
// seslendirmenin kelime hizalamasından (public/ev-genci-1/kerem-words.json)
const LINES: {from: number; to: number; text: string}[] = [
	{from: vo(0.05), to: vo(3.7), text: 'Üniversiteye başladığımda hayatımı çok güzel planlamıştım.'},
	{from: vo(3.72), to: vo(5.7), text: '22 yaşında mezun olacaktım.'},
	{from: vo(5.72), to: vo(7.95), text: '24 yaşında arabamı alacaktım.'},
	{from: vo(7.98), to: vo(10.1), text: '26 yaşında kendi evime çıkmış,'},
	{from: vo(10.12), to: vo(12.2), text: 'kariyerimde ilerlemiş olacaktım.'},
];
const VoiceCaption: React.FC<{f: number}> = ({f}) => {
	const l = LINES.find((x) => f >= x.from && f < x.to);
	if (!l) return null;
	const a = Math.min(smooth01(range(f, l.from, l.from + 6)), 1 - smooth01(range(f, l.to - 5, l.to)));
	return (
		<AbsoluteFill style={{top: 'auto', bottom: 420, height: 'auto', alignItems: 'center', pointerEvents: 'none'}}>
			<div style={{maxWidth: 860, textAlign: 'center', fontFamily: SANS, fontStyle: 'italic', fontWeight: 600, fontSize: 52, lineHeight: 1.2, color: '#fff', opacity: a, WebkitTextStroke: '5px rgba(0,0,0,0.75)', paintOrder: 'stroke fill', textShadow: '0 4px 22px rgba(0,0,0,0.8)'}}>
				{l.text}
			</div>
		</AbsoluteFill>
	);
};

// ---------- ortak arka planlar ----------
const SunsetSky: React.FC<{y?: number}> = ({y = 0}) => (
	<>
		<defs>
			<linearGradient id="s1-sky" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#2a2350" />
				<stop offset="0.35" stopColor="#7a4a6e" />
				<stop offset="0.62" stopColor="#e0866a" />
				<stop offset="0.82" stopColor="#ffbf7a" />
				<stop offset="1" stopColor="#ffe2a8" />
			</linearGradient>
			<radialGradient id="s1-sun" cx="0.5" cy="0.5" r="0.5">
				<stop offset="0" stopColor="#fffaf0" />
				<stop offset="0.12" stopColor="#ffe8b8" />
				<stop offset="0.4" stopColor="#ffb870" stopOpacity={0.55} />
				<stop offset="1" stopColor="#ff9a50" stopOpacity={0} />
			</radialGradient>
		</defs>
		<rect x={-200} y={-1400 + y} width={W + 400} height={H + 2600} fill="url(#s1-sky)" />
	</>
);

/** Kampüs silüeti: sütunlu bina, bayraklar, ağaçlar */
export const Campus: React.FC<{y: number; f: number}> = ({y, f}) => (
	<g transform={`translate(0 ${y})`} fill="#3a2436">
		<rect x={170} y={-260} width={740} height={260} />
		<path d={`M140 -260 L540 -400 L940 -260 Z`} />
		{Array.from({length: 8}, (_, i) => (
			<rect key={i} x={215 + i * 88} y={-240} width={30} height={240} fill="#4a2e40" />
		))}
		<rect x={140} y={-280} width={800} height={24} />
		{[-40, 1000].map((x, i) => (
			<g key={i}>
				<ellipse cx={x + 40} cy={-170} rx={130} ry={170} />
				<rect x={x + 30} y={-40} width={20} height={40} />
			</g>
		))}
		{[300, 780].map((x, i) => (
			<g key={i}>
				<rect x={x} y={-560} width={6} height={300} fill="#2a1a28" />
				<path d={`M${x + 6} -556 q 40 ${6 + Math.sin(f / 8 + i) * 8} 80 0 q -40 ${30 + Math.sin(f / 7 + i) * 6} -80 44 Z`} fill="#8e2b3a" />
			</g>
		))}
		<rect x={-100} y={0} width={W + 200} height={900} fill="#2c1b2a" />
	</g>
);

/** Odak dışı cübbeli mezun kalabalığı (silüet, kenar ışıklı) */
const Crowd: React.FC<{y: number; f: number; n?: number; seed?: string; scale?: number}> = ({y, f, n = 9, seed = 'cr', scale = 1}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const x = (i + 0.5) * (W / n) + Math.sin(i * 7.3) * 40;
			const h = (420 + (i % 3) * 40) * scale;
			const jump = Math.max(0, Math.sin(f / 9 + i * 1.9)) * 18 * scale;
			const hr = h * 0.078;
			const arms = 0.5 + 0.5 * Math.sin(f / 11 + i);
			return (
				<g key={`${seed}${i}`} transform={`translate(${x} ${y - jump})`}>
					<path d={`M${-h * 0.2} ${-h * 0.78} Q0 ${-h * 0.84} ${h * 0.2} ${-h * 0.78} L${h * 0.26} 0 L${-h * 0.26} 0 Z`} fill="#1c1420" />
					<path d={`M${-h * 0.19} ${-h * 0.76} L${-h * 0.32 - arms * h * 0.08} ${-h * 0.76 - h * 0.32 * arms} `} stroke="#1c1420" strokeWidth={h * 0.07} strokeLinecap="round" />
					<path d={`M${h * 0.19} ${-h * 0.76} L${h * 0.32 + arms * h * 0.08} ${-h * 0.76 - h * 0.32 * arms} `} stroke="#1c1420" strokeWidth={h * 0.07} strokeLinecap="round" />
					<circle cx={0} cy={-h * 0.86} r={hr} fill="#1c1420" />
					<path d={`M${-hr * 1.6} ${-h * 0.86 - hr * 0.9} L0 ${-h * 0.86 - hr * 1.5} L${hr * 1.6} ${-h * 0.86 - hr * 0.9} L0 ${-h * 0.86 - hr * 0.4} Z`} fill="#111" />
					<path d={`M${-hr * 0.95} ${-h * 0.86 - hr * 0.2} A${hr} ${hr} 0 0 1 ${hr * 0.4} ${-h * 0.86 - hr}`} fill="none" stroke="#ffcf8a" strokeWidth={3 * scale} opacity={0.7} />
				</g>
			);
		})}
	</g>
);

// ---------- 1.1 Kep havada ----------
const ShotCap: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 75;
	const tilt = easeInOut(t) * 520; // kamera yukarı bakar: dünya aşağı kayar
	const capY = 1080 - easeOut(t * 1.1) * 640;
	const caps = Array.from({length: 7}, (_, i) => {
		const x = [120, 300, 860, 980, 220, 760, 560][i];
		const sp = [0.9, 1.15, 1.0, 0.8, 1.25, 1.05, 0.7][i];
		const y0 = 1700 + (i % 3) * 120;
		return {x: x + Math.sin(f / 20 + i) * 30, y: y0 - easeOut((f + i * 6) / 80) * 1300 * sp + tilt * 0.4, s: 0.55 + (i % 3) * 0.18, rot: -20 + i * 13 + f * (i % 2 ? 0.6 : -0.5), spin: f * (2 + i) + i * 40, blur: i % 3 === 0 ? 5 : i % 3 === 1 ? 2.5 : 0};
	});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Layer>
				<SunsetSky y={tilt * 0.35} />
				<circle cx={780} cy={1380 + tilt * 0.5} r={520} fill="url(#s1-sun)" />
				<Rays x={780} y={1380 + tilt * 0.5} f={f} opacity={0.16} />
			</Layer>
			<Layer blur={4}>
				<Campus y={1750 + tilt * 0.7} f={f} />
			</Layer>
			{caps.map((c, i) => (
				<Layer key={i} blur={c.blur}>
					<Mortarboard x={c.x} y={c.y} s={c.s} rot={c.rot} spin={c.spin} tilt={0.5} />
				</Layer>
			))}
			<Actor c={KEREM_CUBBE_KEPSIZ} pose={ARMS_UP} expr={LAUGH} talk={0.45 + 0.15 * Math.sin(f / 3)} cam={-6} x={540} y={1530 + tilt} s={2.5} rim="rgba(255,196,120,0.55)" />
			<Layer>
				<Mortarboard x={560 + Math.sin(f / 16) * 20} y={capY} s={1.35 + t * 0.25} rot={-8 + f * 0.35} spin={f * 3.2} tilt={0.42 + t * 0.15} />
				<Sparkle x={600} y={capY - 30} r={60} a={Math.sin(range(f, 20, 44) * Math.PI) * 0.9} />
			</Layer>
			<Layer blur={1.5}>
				<Confetti n={46} seed="c11" f={f} colors={GOLD} fall={1.6} size={1.3} />
			</Layer>
		</AbsoluteFill>
	);
};

// ---------- 1.2 Kerem gülüyor ----------
const ShotLaugh: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / (S1.anahtar - S1.gulus);
	const dolly = 1 + easeInOut(t) * 0.1;
	const pose = lerpPose(ARMS_UP, ARMS_OPEN, smooth01(range(f, 0, 40)));
	const fallCaps = [
		{x: 160, d: 0, s: 0.5},
		{x: 900, d: 20, s: 0.65},
		{x: 760, d: 45, s: 0.45},
	];
	return (
		<AbsoluteFill style={{background: '#000', transform: `scale(${dolly})`, transformOrigin: '540px 760px'}}>
			<Layer>
				<SunsetSky y={-300} />
				<circle cx={300} cy={980} r={620} fill="url(#s1-sun)" />
				<Rays x={300} y={980} f={f + 75} opacity={0.12} />
			</Layer>
			<Layer blur={9}>
				<Campus y={1350} f={f} />
				<Bokeh n={16} seed="b12" f={f} colors={['#ffd9a0', '#fff3dd', '#ffb46a']} y0={700} y1={1300} r0={18} r1={46} opacity={0.55} />
			</Layer>
			<Layer blur={6}>
				<Crowd y={1900} f={f} n={7} scale={1.4} />
				{fallCaps.map((c, i) => (
					<Mortarboard key={i} x={c.x} y={-100 + (f + c.d) * 9} s={c.s} rot={f * 2 + i * 50} spin={f * 4 + i * 30} />
				))}
			</Layer>
			<Actor c={KEREM_CUBBE_KEPSIZ} pose={pose} view={12} expr={LAUGH} talk={0.35 + 0.25 * Math.abs(Math.sin(f / 4))} x={540} y={520} s={2.9} rim="rgba(255,190,110,0.6)" />
			<Layer blur={2}>
				<Confetti n={30} seed="c12" f={f + 40} colors={GOLD} fall={1.2} size={1.6} />
			</Layer>
		</AbsoluteFill>
	);
};

// ---------- 1.3 Araba anahtarı ----------
const ShotKey: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / (S1.ev - S1.anahtar);
	const rot = -7 + easeInOut(t) * 11;
	const sc = 1 + easeInOut(t) * 0.08;
	const glint = range(f, 24, 52);
	return (
		<AbsoluteFill style={{background: '#120c0a'}}>
			<Layer blur={14}>
				<defs>
					<radialGradient id="s13-bg" cx="0.5" cy="0.35" r="0.8">
						<stop offset="0" stopColor="#5a3a26" />
						<stop offset="1" stopColor="#120c0a" />
					</radialGradient>
				</defs>
				<rect width={W} height={H} fill="url(#s13-bg)" />
				<Bokeh n={22} seed="b13" f={f} colors={['#ffcf8a', '#fff1d8', '#ff9a52', '#9fc2ff']} y0={150} y1={1100} r0={30} r1={90} drift={0.6} opacity={0.6} />
			</Layer>
			<Layer transform={`rotate(${rot}deg) scale(${sc})`}>
				{/* kol: lacivert ceket kolu + beyaz gömlek manşeti */}
				<path d="M470 1960 L500 1500 L700 1500 L740 1960 Z" fill="#1f2a44" />
				<path d="M500 1500 L700 1500 L702 1540 L498 1540 Z" fill="#f2f0ea" />
				<path d="M560 1960 L590 1540" stroke="#141c30" strokeWidth={4} opacity={0.6} />
				<g transform="translate(600 1520) scale(6.2)">
					<Hand c={KEREM_SIK} shape="open" at={[0, 0]} angle={180} mirror={-1} />
				</g>
				<CarKey x={590} y={1370} s={1.6} rot={-18} glint={glint} />
			</Layer>
			<Layer>
				<Sparkle x={760} y={1290} r={80} a={Math.sin(range(f, 30, 50) * Math.PI)} />
			</Layer>
		</AbsoluteFill>
	);
};

// ---------- 1.4 Modern ev ----------
const ShotHome: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / (S1.ofis - S1.ev);
	const push = 1 + easeInOut(t) * 0.1;
	return (
		<AbsoluteFill style={{background: '#1a120e', transform: `scale(${push})`, transformOrigin: '600px 1000px'}}>
			<Layer>
				<defs>
					<linearGradient id="s14-city" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#f3b98a" />
						<stop offset="0.6" stopColor="#ffd9a8" />
						<stop offset="1" stopColor="#ffe9c6" />
					</linearGradient>
					<linearGradient id="s14-floor" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#8a6a50" />
						<stop offset="1" stopColor="#3a281e" />
					</linearGradient>
					<linearGradient id="s14-beam" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#ffe2b0" stopOpacity={0.55} />
						<stop offset="1" stopColor="#ffe2b0" stopOpacity={0} />
					</linearGradient>
				</defs>
				{/* duvar */}
				<rect width={W} height={H} fill="#d9c4ac" />
				{/* tavandan yere pencere */}
				<rect x={200} y={180} width={880} height={1280} fill="url(#s14-city)" />
			</Layer>
			<Layer blur={5}>
				<defs>
					<radialGradient id="s14-sun" cx="0.5" cy="0.5" r="0.5">
						<stop offset="0" stopColor="#fffaf0" />
						<stop offset="0.25" stopColor="#ffe3b0" stopOpacity={0.8} />
						<stop offset="1" stopColor="#ffb070" stopOpacity={0} />
					</radialGradient>
				</defs>
				<circle cx={820} cy={980} r={380} fill="url(#s14-sun)" />
				<g fill="#c28a6e" opacity={0.75}>
					{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
						<rect key={i} x={210 + i * 110} y={760 + ((i * 53) % 5) * 60} width={90} height={800} />
					))}
				</g>
				<g fill="#ffeccc" opacity={0.5}>
					{Array.from({length: 40}, (_, i) => (
						<rect key={i} x={225 + (i % 8) * 110 + (i % 3) * 18} y={800 + Math.floor(i / 8) * 80 + ((i * 53) % 5) * 60} width={14} height={20} />
					))}
				</g>
			</Layer>
			<Layer>
				{/* pencere çerçevesi */}
				<g fill="#2a211c">
					<rect x={190} y={170} width={900} height={18} />
					<rect x={190} y={1450} width={900} height={18} />
					<rect x={190} y={170} width={18} height={1298} />
					<rect x={630} y={170} width={14} height={1298} />
				</g>
				{/* zemin */}
				<path d={`M0 1460 L${W} 1460 L${W} ${H} L0 ${H} Z`} fill="url(#s14-floor)" />
				{/* yere düşen ışık */}
				<path d="M208 1468 L1080 1468 L1080 1900 L-200 1920 Z" fill="url(#s14-beam)" />
				{/* kanepe */}
				<g transform="translate(-60 1330)">
					<rect x={0} y={60} width={420} height={150} rx={30} fill="#7d6a5c" />
					<rect x={10} y={0} width={380} height={110} rx={34} fill="#8f7b6c" />
					<rect x={40} y={190} width={16} height={60} fill="#2a211c" />
					<rect x={360} y={190} width={16} height={60} fill="#2a211c" />
					<rect x={60} y={20} width={110} height={80} rx={22} fill="#c9a274" />
				</g>
				{/* bitki */}
				<g transform="translate(960 1260)">
					<path d="M-40 220 L40 220 L30 120 L-30 120 Z" fill="#e8e1d6" />
					{Array.from({length: 9}, (_, i) => (
						<ellipse key={i} cx={Math.cos(i * 0.7) * 50} cy={40 - (i % 4) * 40} rx={18} ry={60} transform={`rotate(${-50 + i * 13} ${Math.cos(i * 0.7) * 50} ${40 - (i % 4) * 40})`} fill={i % 2 ? '#3f5a38' : '#557a4a'} />
					))}
				</g>
			</Layer>
			<Actor c={KEREM_SIK} pose={WINDOW} x={560} y={1690 - KEREM_SIK.body.H * 1.45} s={1.45} rim="rgba(255,210,150,0.55)" />
			<Layer blur={2}>
				<Bokeh n={18} seed="d14" f={f} colors={['#fff4dc']} y0={300} y1={1500} r0={2} r1={5} drift={0.15} opacity={0.6} />
			</Layer>
		</AbsoluteFill>
	);
};

// ---------- 1.5 Ofis + kahve (odak kaydırma) ve 1.6 donma ----------
const ShotOffice: React.FC<{freezeAt?: number}> = ({freezeAt}) => {
	const raw = useCurrentFrame();
	const f = freezeAt !== undefined ? Math.min(raw, freezeAt) : raw;
	const rack = smooth01(range(f, 18, 46)); // 0 kahve net → 1 Kerem net
	const push = 1 + easeInOut(f / 120) * 0.12;
	const s = 2.35;
	const tY = 360;
	return (
		<AbsoluteFill style={{background: '#0e1218', transform: `scale(${push})`, transformOrigin: '620px 700px'}}>
			<Layer blur={12}>
				<defs>
					<linearGradient id="s15-win" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#9fc7e8" />
						<stop offset="0.7" stopColor="#f3d3a8" />
						<stop offset="1" stopColor="#f7c08a" />
					</linearGradient>
				</defs>
				<rect width={W} height={H} fill="url(#s15-win)" />
				<g fill="#6f8aa6" opacity={0.7}>
					{[0, 1, 2, 3, 4, 5, 6].map((i) => (
						<rect key={i} x={-20 + i * 165} y={620 + (i % 3) * 110} width={130} height={1200} />
					))}
				</g>
				<Bokeh n={20} seed="b15" f={f} colors={['#fff7e6', '#ffe0b0']} y0={500} y1={1200} r0={14} r1={36} opacity={0.5} />
				{[260, 640, 1000].map((x) => (
					<rect key={x} x={x} y={0} width={16} height={H} fill="#3a4250" />
				))}
			</Layer>
			<Actor c={KEREM_SIK} pose={TYPING} expr={DREAM_SMILE} blink={f > 60 && f < 64 ? 1 : 0} x={640} y={tY} s={s} blur={(1 - rack) * 7} rim="rgba(255,214,160,0.4)" />
			{/* masa + dizüstü */}
			<Layer blur={(1 - rack) * 5}>
				<rect x={-50} y={1290} width={W + 100} height={40} fill="#e9e3d9" />
				<rect x={-50} y={1330} width={W + 100} height={700} fill="#2b2b30" />
				<rect x={-50} y={1290} width={W + 100} height={6} fill="#fff" opacity={0.6} />
				<LaptopBack x={360} y={1292} s={1.25} />
			</Layer>
			{/* ön planda kahve: önce net, sonra bulanık */}
			<Layer blur={rack * 16}>
				<CoffeeCup x={830} y={1690} s={2.1} />
				<Steam x={830} y={1360} f={f} s={1.3} />
			</Layer>
		</AbsoluteFill>
	);
};

const Flash: React.FC<{at: number; len?: number}> = ({at, len = 10}) => {
	const f = useCurrentFrame();
	const a = Math.sin(range(f, at - len / 2, at + len / 2) * Math.PI);
	if (a <= 0) return null;
	return <AbsoluteFill style={{background: 'radial-gradient(60% 50% at 50% 45%, rgba(255,236,200,1), rgba(255,180,110,0.6))', opacity: a * 0.75, mixBlendMode: 'screen'}} />;
};

export const Sahne1: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	// 1.6: kare donar; ışık 6 karede söner (müzik kesilmesiyle aynı an)
	const cut = S1.kesim + 12;
	const dark = smooth01(range(f, cut, cut + 5));
	const desat = smooth01(range(f, cut - 2, cut + 2));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{filter: `saturate(${1 - desat * 0.85}) brightness(${1 - dark})`}}>
				<Sequence from={S1.kep} durationInFrames={S1.gulus - S1.kep}>
					<ShotCap />
				</Sequence>
				<Sequence from={S1.gulus} durationInFrames={S1.anahtar - S1.gulus}>
					<ShotLaugh />
				</Sequence>
				<Sequence from={S1.anahtar} durationInFrames={S1.ev - S1.anahtar}>
					<ShotKey />
				</Sequence>
				<Sequence from={S1.ev} durationInFrames={S1.ofis - S1.ev}>
					<ShotHome />
				</Sequence>
				<Sequence from={S1.ofis} durationInFrames={S1.son - S1.ofis}>
					<ShotOffice freezeAt={cut - S1.ofis} />
				</Sequence>
				<Flash at={S1.anahtar} />
				<Flash at={S1.ev} />
				<Flash at={S1.ofis} />
				<Grade vignette={0.55} />
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,170,90,0.10), rgba(255,200,140,0.0) 40%, rgba(255,150,80,0.12))', mixBlendMode: 'soft-light'}} />
				<PlanList f={f} dim={0} />
			</AbsoluteFill>
			<VoiceCaption f={f} />
			<Sequence from={S1_VO_AT} layout="none">
				<Audio src={staticFile('ev-genci-1/kerem.mp3')} trimAfter={Math.round(VO_END * 30)} />
			</Sequence>
		</AbsoluteFill>
	);
};
