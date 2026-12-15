// Rekonstrüktif Bellek · Giriş kancası (ses gelmeden önce yer tutucu zamanlarla).
// A (0–1,7 sn): Mert'in "aksiyon filmi" ön gösterimi — gün batımı, alçak açı; lise Mert ve Can ağır çekimde kameraya koşar,
//    arkada devasa köpek okul duvarının üstünden atlar. Sinema şeridi, turuncu-mavi renk, toz, güneş parlaması.
// Geçiş: güneş parlaması büyür, ekranı kaplar ve kafenin pencere ışığına dönüşür (ışıkla akan geçiş).
// B (1,7 sn–): kafe, Can'ın omzunun üstünden Mert; heyecanla anlatıyor.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {CAN, CAN_LISE, MERT, MERT_LISE} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, POSES, walkCycle} from '../Cast/poses';
import {SANS} from '../Kit/Look';
import {Actor, easeInOut, easeOut, H, Layer, range, smooth01, W} from '../EvGenci/props';
import {dogLeap, MastiffDog} from './Dog';
import {Cafe, CAFE_LIGHT} from './Cafe';

const fr = (s: number) => Math.round(s * 30);
export const HOOK = {cut: fr(1.7), son: fr(4.6)};
export const HOOK_FRAMES = HOOK.son;

// ---------- ifadeler ----------
const HERO: Expression = {name: 'Kararlı', eyeOpen: 0.85, look: [0, 0], brows: [3, 3, -1, -1.5], mouth: 'neutral'};
const PANIC: Expression = {name: 'Panik', eyeOpen: 1.35, look: [0, 0], brows: [-7, -7, 2.5, -1], mouth: 'o'};
const TELL: Expression = {name: 'Anlatıyor', eyeOpen: 1.1, look: [-1.3, -0.2], brows: [-4, -4, 1.4, -0.5], mouth: 'smile'};

// ---------- koşu ----------
/** Yürüme döngüsünden koşu: gövde öne eğik, kollar dirsekten bükük ve geniş salınımlı */
const run = (phase: number, lean = 12): Pose => {
	const w0 = walkCycle(phase);
	const w = {...w0, legR: w0.legR && {...w0.legR, fwd: (w0.legR.fwd ?? 0) * 1.35, lift: (w0.legR.lift ?? 0) * 2.6, out: 0.06}, legL: w0.legL && {...w0.legL, fwd: (w0.legL.fwd ?? 0) * 1.35, lift: (w0.legL.lift ?? 0) * 2.6, out: 0.06}};
	const sw = Math.sin(phase * Math.PI * 2);
	return {
		...w,
		lean,
		head: {pitch: -lean * 0.6},
		root: [0, (w.root?.[1] ?? 0) + 0.03, 0],
		r: {h: [0.2, 0.42 - 0.12 * sw, 0.15 + 0.55 * sw], pole: [0.3, 0.2, -1], hand: 'fist'},
		l: {h: [0.2, 0.42 + 0.12 * sw, 0.15 - 0.55 * sw], pole: [0.3, 0.2, -1], hand: 'fist'},
	};
};

// ---------- A: aksiyon ön gösterimi ----------
const BAR = 250; // sinema şeridi yüksekliği
const SUN = {x: 800, y: 930};

const Dust: React.FC<{f: number; n: number; seed: number}> = ({f, n, seed}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const r = (k: number) => (Math.sin((i + 1) * 12.9898 * k + seed) * 43758.5453) % 1;
			const a = Math.abs(r(1));
			const b = Math.abs(r(2));
			const x = (a * W + f * (0.6 + b) * 1.2) % W;
			const y = 400 + b * 1300 - f * 0.4 * a;
			const rr = 1.5 + 5 * Math.abs(r(3));
			return <circle key={i} cx={x} cy={y} r={rr} fill="#ffd9a6" opacity={0.15 + 0.45 * Math.abs(r(4))} />;
		})}
	</g>
);

const ShotAction: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	const z = 1.02 + 0.06 * easeInOut(t / 1.7);
	const shake = Math.sin(f * 1.7) * 3 + Math.sin(f * 0.9) * 2;
	// ağır çekim: köpek havada çok yavaş ilerler
	const dk = easeOut(t / 1.7);
	const flare = smooth01(range(t, 1.35, 1.7));
	return (
		<AbsoluteFill style={{background: '#1a0f14'}}>
			<AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px) scale(${z})`, transformOrigin: '540px 1000px'}}>
				<Layer>
					<defs>
						<linearGradient id="ba-sky" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#2b1b3d" />
							<stop offset="0.45" stopColor="#8e3b4f" />
							<stop offset="0.75" stopColor="#e8794a" />
							<stop offset="1" stopColor="#ffc27a" />
						</linearGradient>
						<radialGradient id="ba-sun">
							<stop offset="0" stopColor="#fff6dc" stopOpacity={1} />
							<stop offset="0.25" stopColor="#ffd08a" stopOpacity={0.85} />
							<stop offset="1" stopColor="#ff8a4a" stopOpacity={0} />
						</radialGradient>
						<linearGradient id="ba-ground" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#5a3a38" />
							<stop offset="1" stopColor="#1c1216" />
						</linearGradient>
					</defs>
					<rect x={-100} y={-100} width={W + 200} height={1150} fill="url(#ba-sky)" />
					<circle cx={SUN.x} cy={SUN.y} r={520} fill="url(#ba-sun)" />
					{/* uzak çatılar */}
					<path d="M-100 1010 L120 1010 L120 960 L260 960 L260 990 L420 990 L420 940 L470 925 L520 940 L520 1000 L1180 1000 L1180 1060 L-100 1060 Z" fill="#3a2230" opacity={0.85} />
				</Layer>
				{/* köpek: duvarın üstünden atlar (arka planda, duvardan önce çizilir ki gövdesi duvarın arkasından çıksın) */}
				<Layer>
					<g transform={`translate(${670 - 50 * dk} ${1130 + 50 * dk}) scale(${1.25 + 0.1 * dk}) rotate(${-8 + 9 * dk})`}>
						<MastiffDog p={dogLeap(0.1 + 0.4 * dk)} f={f * 0.4} light="back" rimDir={[6, 4]} />
					</g>
				</Layer>
				<Layer>
					{/* okul duvarı: sıva, üstte kapak taşı, ışık arkadan → ön yüz gölgede */}
					<rect x={-100} y={1040} width={W + 200} height={520} fill="#4a2f33" />
					<rect x={-100} y={1018} width={W + 200} height={30} fill="#6b4442" />
					<rect x={-100} y={1018} width={W + 200} height={5} fill="#ffb27a" opacity={0.7} />
					{Array.from({length: 9}, (_, i) => (
						<rect key={i} x={-60 + i * 150} y={1048} width={4} height={500} fill="#3a2428" opacity={0.6} />
					))}
					{/* zemin */}
					<rect x={-100} y={1500} width={W + 200} height={600} fill="url(#ba-ground)" />
					{/* uzun gölgeler kameraya doğru */}
					<path d="M360 1560 L180 2000 L420 2000 L470 1560 Z" fill="#000" opacity={0.3} />
					<path d="M690 1520 L640 2000 L860 2000 L760 1520 Z" fill="#000" opacity={0.25} />
				</Layer>
				{/* lise Can (arkada, panik) ve lise Mert (önde, kahraman) — ağır çekim koşu */}
				<Actor c={CAN_LISE} pose={run(0.62 + t * 0.16, 12)} expr={PANIC} view={-34} blink={0} x={760} y={1000 + Math.sin(t * 2.2) * 4} s={1.15} rim="rgba(255,170,110,0.75)" />
				<Actor c={MERT_LISE} pose={run(0.12 + t * 0.16, 16)} expr={HERO} view={30} blink={0} x={360} y={840 + Math.sin(t * 2.2 + 1) * 5} s={1.45} rim="rgba(255,170,110,0.85)" />
				<Layer>
					<Dust f={f} n={46} seed={3} />
				</Layer>
			</AbsoluteFill>
			{/* turuncu-mavi: gölgeler maviye, ışıklar turuncuya */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(30,70,110,0.28), rgba(30,70,110,0) 55%, rgba(20,50,90,0.35))', mixBlendMode: 'multiply'}} />
			<AbsoluteFill style={{background: `radial-gradient(40% 30% at ${(SUN.x / W) * 100}% ${(SUN.y / H) * 100}%, rgba(255,190,120,0.45), rgba(0,0,0,0) 70%)`, mixBlendMode: 'screen'}} />
			{/* ışık parlaması: güneşten geçen anamorfik çizgi + halkalar */}
			<Layer>
				<rect x={-200} y={SUN.y - 3} width={W + 400} height={6} fill="#ffe2b0" opacity={0.55} />
				{[0.35, 0.6, 1.25].map((k, i) => (
					<circle key={i} cx={SUN.x + (540 - SUN.x) * k * 1.6} cy={SUN.y + (960 - SUN.y) * k * 1.6} r={[60, 26, 110][i]} fill="#ffcf9a" opacity={[0.12, 0.2, 0.07][i]} />
				))}
			</Layer>
			{/* geçiş: parlama büyür, ekranı kaplar */}
			<AbsoluteFill style={{background: `radial-gradient(${20 + 140 * flare}% ${14 + 110 * flare}% at ${(SUN.x / W) * 100}% ${(SUN.y / H) * 100}%, rgba(255,246,225,${0.2 + 0.8 * flare}), rgba(255,210,150,${0.9 * flare}) 60%, rgba(255,180,120,${0.75 * flare}))`}} />
			{/* sinema şeridi ve kanca yazısı */}
			<AbsoluteFill style={{pointerEvents: 'none'}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: BAR * (1 - flare), background: '#000'}} />
				<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: BAR * (1 - flare), background: '#000'}} />
				<div
					style={{
						position: 'absolute',
						left: 0,
						right: 0,
						top: 120,
						textAlign: 'center',
						fontFamily: SANS,
						fontWeight: 300,
						fontSize: 40,
						letterSpacing: '0.28em',
						color: '#f3e6d6',
						opacity: 1 - flare,
					}}
				>
					AYNI ANI. İKİ HATIRA.
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- B: kafe, omuz üstü ----------
const MERT_SIT: Pose = {...POSES.oturma, id: 'm-otur', name: 'Masada', view: -28, prop: undefined, lean: 4, head: {pitch: 2, yaw: -6}};
const MERT_TELL = (k: number): Pose => ({
	...MERT_SIT,
	id: 'm-anlat',
	name: 'Anlatıyor',
	lean: 7,
	r: {h: [0.12, 0.1 - 0.06 * Math.sin(k), 0.62], pole: [0.6, 0.6, -0.5], hand: 'open', dir: [0.1, -0.6, 0.8], palm: [-0.4, 0, 1]},
	l: {h: [0.3, 0.06 + 0.05 * Math.sin(k * 1.3 + 1), 0.6], pole: [0.6, 0.6, -0.5], hand: 'open', dir: [0.2, -0.5, 0.8], palm: [-0.4, 0, 1]},
});
const CAN_SIT: Pose = {...POSES.oturma, id: 'c-otur', name: 'Masada (arkadan)', prop: undefined, lean: 6, head: {pitch: 4, yaw: 8}};

const ShotCafe: React.FC<{f: number}> = ({f}) => {
	const lf = f - HOOK.cut;
	const t = lf / 30;
	const settle = easeOut(range(t, 0, 0.6));
	const z = 1.06 - 0.05 * settle + 0.02 * easeInOut(range(t, 0.6, 3));
	const gesture = smooth01(range(t, 0.25, 0.6));
	const pose = lerpPose(MERT_SIT, MERT_TELL(f / 6), gesture);
	const talk = t > 0.1 ? 0.25 + 0.3 * Math.abs(Math.sin(f * 0.9)) * (Math.sin(f * 0.23) > -0.6 ? 1 : 0.1) : 0;
	const bloom = 1 - smooth01(range(t, 0, 0.45));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '600px 820px'}}>
				<Cafe f={f} blur={7} />
				{/* Mert: masanın arkasında, pencere ışığı sağdan */}
				<Actor c={MERT} pose={pose} expr={TELL} talk={talk} blink={(f % 83) < 3 ? 1 : 0} x={650} y={330} s={2.35} rim={CAFE_LIGHT.rim} />
				<Cafe f={f} part="table" />
				{/* Can: ön planda, sırtı dönük, odak dışı */}
				<Actor c={CAN} pose={CAN_SIT} view={200} expr={undefined} blink={0} x={120} y={420} s={3.0} blur={10} />
				<AbsoluteFill style={{background: 'radial-gradient(70% 55% at 85% 30%, rgba(255,214,160,0.3), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(70% 50% at 55% 42%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)'}} />
			{/* pencere ışığından açılış (önceki çekimin parlamasının devamı) */}
			<AbsoluteFill style={{background: `radial-gradient(${60 + 80 * bloom}% ${50 + 60 * bloom}% at 88% 32%, rgba(255,246,225,${bloom}), rgba(255,210,150,${0.85 * bloom}) 60%, rgba(255,180,120,${0.7 * bloom}))`}} />
		</AbsoluteFill>
	);
};

export const BellekGiris: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{f < HOOK.cut ? <ShotAction f={f} /> : <ShotCafe f={f} />}
			{/* film greni */}
			<AbsoluteFill style={{opacity: 0.09, mixBlendMode: 'overlay'}}>
				<svg width={W} height={H}>
					<filter id="grain">
						<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 17} />
						<feColorMatrix type="saturate" values="0" />
					</filter>
					<rect width={W} height={H} filter="url(#grain)" />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
