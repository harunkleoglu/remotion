// Rekonstrüktif Bellek · Giriş kancası (ses gelmeden önce yer tutucu zamanlarla).
// A (0–2,1 sn): Mert'in "aksiyon filmi" ön gösterimi — gün batımı; kamera önde, geri çekilir. Lise Can (sol) ve Mert (sağ)
//    kameraya koşar, bağırır, omzunun üstünden bakar; aralarından iki köpek önden dörtnala gelir (kullanıcının referans görselindeki açı).
// Geçiş: güneş parlaması büyür, ekranı kaplar ve kafenin pencere ışığına dönüşür (ışıkla akan geçiş).
// B (1,7 sn–): kafe, Can'ın omzunun üstünden Mert; heyecanla anlatıyor.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {DialogAudio, Line, Subtitle, talkAt} from '../EvGenci/dialog';
import {CAN_WORDS, MERT_WORDS} from './words';
import {ShotCan, ShotEye, ShotKaz} from './Sahne1';
import {Expression} from '../Cast/characters';
import {CAN, CAN_LISE, MERT, MERT_LISE} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, POSES, walkCycle} from '../Cast/poses';
import {SANS} from '../Kit/Look';
import {Actor, easeInOut, easeOut, H, Layer, range, smooth01, W} from '../EvGenci/props';
import {DogFront} from './DogFront';
import {Cafe, CAFE_LIGHT} from './Cafe';

const fr = (s: number) => Math.round(s * 30);
// Ses: Mert'in repliği 0,5 sn'de başlar; "Lisede"den hemen önce (2,1 sn) kafeye kesilir.
const VO = 0.5;
const CUT = VO + 1.6;
// Sahne 1 devamı: Can'ın cevabı, plak cızırtısı + "Kaz mı?!", göze yakınlaşma → beyaz flaş
const T_CAN = 4.98; // Can'a kesme (replik 5,05'te)
const T_KAZ = 6.85; // plak cızırtısı + Mert'e kesme
const KAZ_AT = 7.45; // "Kaz mı?!" (dosyada 4,66)
const T_EYE = 8.35;
const EYE_DUR = 1.5;
export const HOOK = {cut: fr(CUT), can: fr(T_CAN), kaz: fr(T_KAZ), eye: fr(T_EYE), son: fr(T_EYE + EYE_DUR + 0.15)};
/** tek ses parçası (altyazısız) + iki sessiz altyazı satırı: ses kesintisiz, altyazı çekime göre bölünür */
const L: Line[] = [
	{who: 'mert', src: 'rekonstruktif-bellek/mert.mp3', words: MERT_WORDS, from: 0, to: 4.44, at: VO, text: '', noSub: true},
	{who: 'mert', src: 'rekonstruktif-bellek/mert.mp3', words: MERT_WORDS, from: 0, to: 1.52, at: VO, text: 'Oğlum, hatırlıyor musun?', mute: true, ds: true},
	{who: 'mert', src: 'rekonstruktif-bellek/mert.mp3', words: MERT_WORDS, from: 1.6, to: 4.44, at: CUT, text: 'Lisede okuldan kaçarken bizi köpek kovalamıştı!', mute: true},
	{who: 'can', src: 'rekonstruktif-bellek/can.mp3', words: CAN_WORDS, from: 0.18, to: 1.95, at: 5.05, text: 'Ne köpeği? Kazdı o!'},
	{who: 'mert', src: 'rekonstruktif-bellek/mert.mp3', words: MERT_WORDS, from: 4.66, to: 5.42, at: KAZ_AT, text: 'Kaz mı?!'},
];
const S_ = (p: string) => staticFile(`rekonstruktif-bellek/${p}`);
export const HOOK_FRAMES = HOOK.son;

// ---------- ifadeler ----------
export const HERO: Expression = {name: 'Bağırıyor', eyeOpen: 1.05, look: [0, 0], brows: [-3, -3, 2, -1], mouth: 'o'};
export const PANIC: Expression = {name: 'Panik', eyeOpen: 1.35, look: [0, 0], brows: [-7, -7, 2.5, -1], mouth: 'o'};
const TELL: Expression = {name: 'Anlatıyor', eyeOpen: 1.1, look: [-1.3, -0.2], brows: [-4, -4, 1.4, -0.5], mouth: 'smile'};

// ---------- koşu ----------
/** Önden görülen koşu: diz kameraya daha az uzanır, bacaklar biraz açık; kollar yana ve öne geniş salınır */
export const runFront = (phase: number): Pose => {
	const w0 = walkCycle(phase);
	const leg = (l: Pose['legR']) => l && {...l, fwd: (l.fwd ?? 0) * 0.75, lift: (l.lift ?? 0) * 1.5, out: 0.12};
	const sw = Math.sin(phase * Math.PI * 2);
	return {
		...w0,
		legR: leg(w0.legR),
		legL: leg(w0.legL),
		lean: 8,
		root: [0, (w0.root?.[1] ?? 0) + 0.02, 0],
		r: {h: [0.1, 0.42 - 0.08 * sw, 0.06 + 0.2 * sw], pole: [0.6, 0.1, -1], hand: 'fist'},
		l: {h: [0.1, 0.42 + 0.08 * sw, 0.06 - 0.2 * sw], pole: [0.6, 0.1, -1], hand: 'fist'},
	};
};

// ---------- A: aksiyon ön gösterimi ----------
/** kaçarken bağırma: ağız geniş açık, nefes ritminde titrer */
export const yell = (f: number, k: number) => 0.62 + 0.18 * Math.sin(f * 1.3 + k) + 0.08 * Math.sin(f * 3.1 + k * 2);
// Kadraj (referans görsel): kamera önde, geriye doğru çocuklarla birlikte çekiliyor. Lise Can (solda) ve Mert (sağda)
// kameraya koşar, omuzlarının üstünden geriye bakar; aralarından iki köpek önden dörtnala gelir. Arkada okul duvarı,
// sağ üstte güneş. Kenarlarda hız çizgileri, ayaklarda toz.
export const SUN = {x: 1010, y: 290};
const VP = {x: 560, y: 560}; // kaçış noktası (duvarın dibi)
const KID_S = 2.35;
const CAN_YAW = 40; // omzunun üstünden geriye bakar
const MERT_YAW = -60;

export const Dust: React.FC<{f: number; n: number; seed: number}> = ({f, n, seed}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const r = (k: number) => (Math.sin((i + 1) * 12.9898 * k + seed) * 43758.5453) % 1;
			const a = Math.abs(r(1));
			const b = Math.abs(r(2));
			const x = (a * W + f * (0.6 + b) * 1.2) % W;
			const y = 300 + b * 1500 - f * 0.4 * a;
			const rr = 1.5 + 5 * Math.abs(r(3));
			return <circle key={i} cx={x} cy={y} r={rr} fill="#ffd9a6" opacity={0.15 + 0.45 * Math.abs(r(4))} />;
		})}
	</g>
);

/** Toz bulutu: yerden kalkar, büyür, söner */
export const Puff: React.FC<{x: number; y: number; t: number; s: number}> = ({x, y, t, s}) => {
	if (t < 0 || t > 1) return null;
	const k = easeOut(t);
	return (
		<g opacity={0.55 * (1 - t)}>
			{[-1, 0, 1].map((j) => (
				<circle key={j} cx={x + j * 22 * s * (0.6 + k)} cy={y - 14 * s * k - Math.abs(j) * 4 * s} r={(16 + 18 * k) * s} fill="#c99a78" />
			))}
		</g>
	);
};

/** Okul bahçesi arka planı: gökyüzü, güneş, çatılar, duvar, kaçış noktasına akan zemin izleri */
/** noon: Can'ın versiyonu — düz öğle ışığı, soğuk ve sıradan renkler, güneş yok */
export const ChaseBg: React.FC<{t: number; noon?: boolean}> = ({t, noon = false}) => {
	const c = (sunset: string, day: string) => (noon ? day : sunset);
	// zemin izleri: kamera geri çekildikçe kaçış noktasına doğru akar
	const marks = Array.from({length: 22}, (_, i) => {
		const r = (k: number) => Math.abs((Math.sin((i + 1) * 78.233 * k) * 43758.5453) % 1);
		const u = ((r(1) - t * 0.32) % 1 + 1) % 1; // 0 uzak … 1 yakın
		const yy = VP.y + 1500 * u * u;
		const xx = VP.x + (r(2) - 0.5) * 2600 * u * u + (r(2) - 0.5) * 60;
		return {x: xx, y: yy, w: 10 + 70 * u * u, h: 2 + 9 * u * u, o: 0.15 + 0.3 * u};
	});
	return (
		<Layer>
			<defs>
				<linearGradient id="ba-sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={c('#c2624a', '#8fbbd9')} />
					<stop offset="0.6" stopColor={c('#e3906a', '#b4d3e6')} />
					<stop offset="1" stopColor={c('#f6c28e', '#d9e6ec')} />
				</linearGradient>
				<radialGradient id="ba-sun">
					<stop offset="0" stopColor="#fff8e4" stopOpacity={1} />
					<stop offset="0.2" stopColor="#ffe2ae" stopOpacity={0.9} />
					<stop offset="1" stopColor="#ffb07a" stopOpacity={0} />
				</radialGradient>
				<linearGradient id="ba-wall" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={c('#6e4244', '#a89a8c')} />
					<stop offset="1" stopColor={c('#4e2c30', '#8a7c70')} />
				</linearGradient>
				<linearGradient id="ba-ground" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={c('#9a644a', '#b7a68e')} />
					<stop offset="0.4" stopColor={c('#87563f', '#a8977f')} />
					<stop offset="1" stopColor={c('#5e3a2c', '#8e7d68')} />
				</linearGradient>
			</defs>
			<rect x={-100} y={-100} width={W + 200} height={680} fill="url(#ba-sky)" />
			<circle cx={SUN.x} cy={SUN.y} r={520} fill="url(#ba-sun)" opacity={noon ? 0 : 1} />
			{/* duvarın arkasındaki çatılar */}
			<rect x={240} y={284} width={230} height={50} fill={c('#5a3438', '#7e7266')} />
			<path d="M900 334 L900 306 L955 282 L1010 306 L1010 334 Z" fill={c('#8a5a50', '#9a8e80')} opacity={0.8} />
			{/* okul duvarı (kameraya dönük) ve direkleri */}
			<rect x={-100} y={330} width={W + 200} height={232} fill="url(#ba-wall)" />
			<rect x={-100} y={324} width={W + 200} height={10} fill={c('#7e5050', '#b5a698')} />
			<rect x={-100} y={324} width={W + 200} height={3} fill={c('#ffc28a', '#ffffff')} opacity={0.7} />
			{[100, 340, 590, 840, 1070].map((x) => (
				<g key={x}>
					<rect x={x - 14} y={312} width={28} height={250} fill={c('#5e3638', '#8e8072')} />
					<rect x={x - 16} y={308} width={32} height={8} fill={c('#8a5858', '#a89a8c')} />
					<rect x={x + 10} y={312} width={4} height={250} fill={c('#ffb27a', '#ffffff')} opacity={0.45} />
				</g>
			))}
			{/* zemin: kaçış noktasına akan izler */}
			<rect x={-100} y={560} width={W + 200} height={1500} fill="url(#ba-ground)" />
			<rect x={-100} y={558} width={W + 200} height={5} fill={c('#3a2024', '#5a5048')} opacity={0.5} />
			{marks.map((m, i) => (
				<ellipse key={i} cx={m.x} cy={m.y} rx={m.w} ry={m.h} fill={c('#4a2a20', '#7a6a58')} opacity={m.o} />
			))}
		</Layer>
	);
};

const ShotAction: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	const z = 1.0 + 0.05 * easeInOut(t / CUT);
	const shake = Math.sin(f * 1.7) * 2.5 + Math.sin(f * 0.9) * 1.5;
	const flare = smooth01(range(t, CUT - 0.38, CUT));
	const gain = easeInOut(t / CUT); // köpekler yaklaşır
	// ağır çekim dörtnal
	const ph1 = 0.1 + t * 0.85;
	const ph2 = 0.55 + t * 0.85;
	const d1 = {x: 405 + 6 * gain, y: 860 + 25 * gain, s: 0.9 + 0.1 * gain};
	const d2 = {x: 665 - 6 * gain, y: 960 + 40 * gain, s: 1.08 + 0.14 * gain};
	// hız çizgileri: kenarlardan kaçış noktasına doğru, her 2 karede yenilenir
	const g = Math.floor(f / 2);
	const lines = Array.from({length: 14}, (_, i) => {
		const r = (k: number) => Math.abs((Math.sin((i + 1) * 31.7 * k + g * 4.1) * 43758.5453) % 1);
		const left = i % 2 === 0;
		const y0 = 700 + r(1) * 1150;
		const x0 = left ? -20 : W + 20;
		const dx = VP.x - x0;
		const dy = VP.y - y0;
		const L = 0.12 + 0.18 * r(2);
		return {x0, y0, x1: x0 + dx * L, y1: y0 + dy * L, o: 0.18 + 0.3 * r(3), w: 2 + 4 * r(4)};
	});
	const kidBob = (k: number) => Math.abs(Math.sin(t * Math.PI * 0.9 + k)) * -14;
	return (
		<AbsoluteFill style={{background: '#1a0f14'}}>
			<AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px) scale(${z})`, transformOrigin: `${VP.x}px 900px`}}>
				<ChaseBg t={t} />
				{/* köpekler: arkadaki önce */}
				<Layer>
					{[0, 1, 2, 3].map((j) => (
						<Puff key={`a${j}`} x={d1.x + (j % 2 ? 40 : -40) * d1.s} y={d1.y} t={((t * 0.85 + 0.1 + j * 0.25) % 1) * 1.2} s={d1.s} />
					))}
					<g transform={`translate(${d1.x} ${d1.y}) scale(${d1.s})`}>
						<DogFront ph={ph1} f={f} />
					</g>
					{[0, 1, 2, 3].map((j) => (
						<Puff key={`b${j}`} x={d2.x + (j % 2 ? 40 : -40) * d2.s} y={d2.y} t={((t * 0.85 + 0.55 + j * 0.25) % 1) * 1.2} s={d2.s} />
					))}
					<g transform={`translate(${d2.x} ${d2.y}) scale(${d2.s})`}>
						<DogFront ph={ph2} f={f + 9} />
					</g>
				</Layer>
				{/* lise Can (solda) ve Mert (sağda): kameraya koşar, geriye bakar, bağırır */}
				<Actor c={CAN_LISE} pose={{...runFront(0.62 + t * 0.45), head: {pitch: -2, yaw: CAN_YAW}}} expr={PANIC} talk={yell(f, 0)} view={12} blink={0} x={200} y={500 + kidBob(0)} s={KID_S} rim="rgba(255,170,110,0.8)" />
				<Actor c={MERT_LISE} pose={{...runFront(0.12 + t * 0.45), head: {pitch: -2, yaw: MERT_YAW}}} expr={HERO} talk={yell(f, 2)} view={-12} blink={0} x={895} y={520 + kidBob(1.4)} s={KID_S} rim="rgba(255,170,110,0.85)" />
				<Layer>
					{[0, 1, 2].map((j) => (
						<Puff key={`k${j}`} x={[230, 820, 420][j]} y={1880} t={((t * 0.9 + j * 0.33) % 1) * 1.1} s={2.2} />
					))}
				</Layer>
				{/* hız çizgileri */}
				<Layer>
					{lines.map((l, i) => (
						<line key={i} x1={l.x0} y1={l.y0} x2={l.x1} y2={l.y1} stroke="#fff3e2" strokeWidth={l.w} strokeLinecap="round" opacity={l.o} />
					))}
				</Layer>
				<Layer>
					<Dust f={f} n={40} seed={3} />
				</Layer>
			</AbsoluteFill>
			{/* sıcak renk: gölgeler hafif mora, ışıklar turuncuya */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(60,40,90,0.12), rgba(60,40,90,0) 45%, rgba(50,30,60,0.28))', mixBlendMode: 'multiply'}} />
			<AbsoluteFill style={{background: `radial-gradient(45% 30% at ${(SUN.x / W) * 100}% ${(SUN.y / H) * 100}%, rgba(255,200,140,0.5), rgba(0,0,0,0) 70%)`, mixBlendMode: 'screen'}} />
			<Layer>
				<rect x={-200} y={SUN.y - 2} width={W + 400} height={4} fill="#ffe8c0" opacity={0.45} />
				{[0.35, 0.6, 1.1].map((k, i) => (
					<circle key={i} cx={SUN.x + (540 - SUN.x) * k} cy={SUN.y + (960 - SUN.y) * k} r={[50, 24, 90][i]} fill="#ffd7aa" opacity={[0.12, 0.18, 0.07][i]} />
				))}
			</Layer>
			<AbsoluteFill style={{background: 'radial-gradient(75% 60% at 50% 50%, rgba(0,0,0,0) 60%, rgba(30,10,10,0.45) 100%)'}} />
			{/* geçiş: güneşten gelen parlama ekranı kaplar */}
			<AbsoluteFill style={{background: `radial-gradient(${20 + 160 * flare}% ${14 + 120 * flare}% at ${(SUN.x / W) * 100}% ${(SUN.y / H) * 100}%, rgba(255,246,225,${0.15 + 0.85 * flare}), rgba(255,210,150,${0.9 * flare}) 60%, rgba(255,180,120,${0.75 * flare}))`}} />
			<AbsoluteFill style={{pointerEvents: 'none'}}>
				<div
					style={{
						position: 'absolute',
						left: 0,
						right: 0,
						top: 120,
						textAlign: 'center',
						fontFamily: SANS,
						fontWeight: 400,
						fontSize: 40,
						letterSpacing: '0.28em',
						color: '#fff4e6',
						textShadow: '0 2px 14px rgba(80,30,20,0.6)',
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
	const talk = talkAt(L, 'mert', f);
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
			{f < HOOK.cut ? (
				<ShotAction f={f} />
			) : f < HOOK.can ? (
				<ShotCafe f={f} />
			) : f < HOOK.kaz ? (
				<ShotCan f={f} lf={f - HOOK.can} talk={talkAt(L, 'can', f)} blink={f % 71 < 3 ? 1 : 0} />
			) : f < HOOK.eye ? (
				<ShotKaz f={f} lf={f - HOOK.kaz} talk={talkAt(L, 'mert', f)} hit={KAZ_AT + 0.05 - T_KAZ} />
			) : (
				<ShotEye f={f} lf={f - HOOK.eye} dur={EYE_DUR} />
			)}
			{f < HOOK.eye ? <Subtitle lines={L} f={f} bottom={300} /> : null}
			{/* ses: diyalog önde; köpek havlaması + hırıltı, sinematik darbe, kafe ortamı */}
			<DialogAudio lines={L} />
			<Audio src={S_('darbe.mp3')} volume={0.55} endAt={fr(3.6)} />
			<Audio src={S_('kopek.mp3')} trimBefore={fr(1.38)} trimAfter={fr(1.8)} volume={0.85} />
			{/* Mert ve Can kaçarken bağırır: açılışta yüksek, Mert'in sesi girince geride kalır */}
			<Audio
				src={S_('bagirma.mp3')}
				trimBefore={fr(0.36)}
				trimAfter={fr(0.36) + HOOK.cut + 2}
				playbackRate={0.92}
				volume={(k) => (k < fr(VO) - 3 ? 0.9 : Math.max(0.26, 0.9 - (k - fr(VO) + 3) * 0.08)) * Math.min(1, (HOOK.cut + 2 - k) / 8)}
			/>
			<Sequence from={fr(0.35)} durationInFrames={fr(CUT - 0.35)} layout="none">
				<Audio src={S_('kopek.mp3')} trimBefore={fr(0.1)} playbackRate={0.85} volume={(k) => 0.32 * Math.min(1, k / 6) * Math.min(1, (fr(CUT - 0.35) - k) / 8)} />
			</Sequence>
			<Sequence from={HOOK.cut - 2} durationInFrames={HOOK.son - HOOK.cut + 2} layout="none">
				<Audio src={S_('kafe.mp3')} trimBefore={fr(2)} volume={(k) => 0.55 * Math.min(1, k / 10) * (k > HOOK.eye - HOOK.cut + 2 ? Math.max(0.15, 1 - (k - (HOOK.eye - HOOK.cut + 2)) / 30) : 1)} />
			</Sequence>
			<Sequence from={HOOK.kaz} layout="none">
				<Audio src={S_('plak.mp3')} trimBefore={fr(0.24)} trimAfter={fr(0.92)} volume={0.5} />
			</Sequence>
			<Sequence from={fr(T_EYE + EYE_DUR - 1.08)} layout="none">
				<Audio src={S_('gecis.mp3')} playbackRate={0.6} volume={0.9} />
			</Sequence>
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
