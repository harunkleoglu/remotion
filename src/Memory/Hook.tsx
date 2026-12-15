// Rekonstrüktif Bellek · Giriş kancası (ses gelmeden önce yer tutucu zamanlarla).
// A (0–1,7 sn): Mert'in "aksiyon filmi" ön gösterimi — gün batımı, alçak açı, yandan takip: lise Mert ve Can ağır çekimde sola koşar,
//    arkalarında iri köpek yerde dörtnala gelip mesafeyi kapatır; Can omzunun üstünden bakar. Paralaks: zemin hızlı, duvar orta, çatılar yavaş.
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
import {dogGallop, dogLowest, gallopBody, MastiffDog} from './Dog';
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
const HERO: Expression = {name: 'Bağırıyor', eyeOpen: 1.05, look: [0, 0], brows: [-3, -3, 2, -1], mouth: 'o'};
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
/** kaçarken bağırma: ağız geniş açık, nefes ritminde titrer */
const yell = (f: number, k: number) => 0.62 + 0.18 * Math.sin(f * 1.3 + k) + 0.08 * Math.sin(f * 3.1 + k * 2);
const BAR = 250; // sinema şeridi yüksekliği
const SUN = {x: 640, y: 980};
// koşu kadrajı: sola koşan profil; boylar (birim → px) aşağıda ayarlı
const RUN_VIEW = -80;
const CAN_YAW = 100; // omuz üstünden köpeğe bakar
const MERT_FEET = 1560;
const CAN_FEET = 1500;
const UNIT_H = 500; // karakter boyu (birim)
const MERT_S = 1.3;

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

const HOR = 1050; // ufuk (alçak kamera)
/** zemindeki y'ye göre derinlik ölçeği (kameraya yakın → büyük) */
const depth = (gy: number) => (gy - HOR) / (MERT_FEET - HOR);
/** kamera çocuklarla birlikte sola kayar: dünya sağa akar; yakın katman hızlı, uzak yavaş (ağır çekim) */
const V = 720; // çocukların derinliğinde px/sn
const scroll = (t: number, k: number, period: number) => (((t * V * k) % period) + period) % period;

const ShotAction: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	const z = 1.03 + 0.05 * easeInOut(t / CUT);
	const shake = Math.sin(f * 1.7) * 2.5 + Math.sin(f * 0.9) * 1.5;
	const flare = smooth01(range(t, CUT - 0.38, CUT));
	// köpek: dörtnal (ağır çekim), çocuklara yaklaşıyor
	const ph = 0.55 + t * 0.78;
	const dp = dogGallop(ph);
	const db = gallopBody(ph);
	const dogFeet = 1470;
	const dk = depth(dogFeet);
	const dS = 1.15 * dk;
	const dogX = 900 - 150 * easeInOut(t / CUT);
	const low = dogLowest(dp);
	// çocuklar
	const mertFeet = MERT_FEET;
	const canFeet = CAN_FEET;
	const canS = MERT_S * depth(CAN_FEET);
	const wallK = depth(1130);
	const wallX = scroll(t, wallK, 300);
	const roofX = scroll(t, 0.08, 1400);
	return (
		<AbsoluteFill style={{background: '#1a0f14'}}>
			<AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px) scale(${z})`, transformOrigin: '540px 1200px'}}>
				<Layer>
					<defs>
						<linearGradient id="ba-sky" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#2b1b3d" />
							<stop offset="0.5" stopColor="#8e3b4f" />
							<stop offset="0.8" stopColor="#e8794a" />
							<stop offset="1" stopColor="#ffc27a" />
						</linearGradient>
						<radialGradient id="ba-sun">
							<stop offset="0" stopColor="#fff6dc" stopOpacity={1} />
							<stop offset="0.25" stopColor="#ffd08a" stopOpacity={0.85} />
							<stop offset="1" stopColor="#ff8a4a" stopOpacity={0} />
						</radialGradient>
						<linearGradient id="ba-ground" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#7a4a3c" />
							<stop offset="0.35" stopColor="#4a2e2e" />
							<stop offset="1" stopColor="#1c1216" />
						</linearGradient>
						<linearGradient id="ba-wall" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#5a3436" />
							<stop offset="1" stopColor="#3a2228" />
						</linearGradient>
					</defs>
					<rect x={-100} y={-100} width={W + 200} height={HOR + 110} fill="url(#ba-sky)" />
					<circle cx={SUN.x} cy={SUN.y} r={560} fill="url(#ba-sun)" />
					{/* uzak çatılar ve ağaçlar (çok yavaş akar) */}
					<g transform={`translate(${roofX - 1400} 0)`} fill="#3a2230" opacity={0.9}>
						{[0, 1400].map((o) => (
							<path key={o} d={`M${o - 60} 1060 L${o - 60} 970 L${o + 120} 970 L${o + 120} 930 L${o + 260} 930 L${o + 260} 980 Q${o + 330} 920 ${o + 400} 980 L${o + 520} 980 L${o + 520} 945 L${o + 560} 925 L${o + 600} 945 L${o + 600} 990 Q${o + 700} 930 ${o + 800} 985 L${o + 980} 985 L${o + 980} 950 L${o + 1130} 950 L${o + 1130} 995 Q${o + 1240} 940 ${o + 1340} 990 L${o + 1400} 990 L${o + 1400} 1060 Z`} />
						))}
					</g>
					{/* okul duvarı: koşu yönüne paralel, gölgede; üst kenarda güneş ışığı */}
					<rect x={-100} y={960} width={W + 200} height={180} fill="url(#ba-wall)" />
					<rect x={-100} y={950} width={W + 200} height={14} fill="#6b4442" />
					<rect x={-100} y={950} width={W + 200} height={3} fill="#ffb27a" opacity={0.8} />
					{Array.from({length: 6}, (_, i) => (
						<g key={i} transform={`translate(${-300 + i * 300 + wallX} 0)`}>
							<rect x={0} y={946} width={26} height={194} fill="#4a2a2e" />
							<rect x={0} y={942} width={26} height={8} fill="#7a4c48" />
							<rect x={0} y={942} width={3} height={198} fill="#ffb27a" opacity={0.5} />
						</g>
					))}
					{/* zemin: perspektif çizgileri, uzaktan yakına hızlanan akış */}
					<rect x={-100} y={1140} width={W + 200} height={800} fill="url(#ba-ground)" />
					<rect x={-100} y={1138} width={W + 200} height={4} fill="#ffb27a" opacity={0.35} />
					{[1170, 1210, 1260, 1330, 1410, 1510, 1630].map((gy, j) => {
						const k = depth(gy);
						const per = 520 * k;
						const off = scroll(t, k, per);
						return Array.from({length: Math.ceil((W + 2 * per) / per)}, (_, i) => (
							<rect key={`${j}-${i}`} x={-per + i * per + off} y={gy} width={60 * k + 10} height={2 + 3 * k} rx={2} fill="#1a0f12" opacity={0.35} />
						));
					})}
				</Layer>
				{/* gölgeler: güneş karşıdan → gölgeler kameraya doğru uzar */}
				<Layer>
					<ellipse cx={dogX + 10 * dS} cy={dogFeet + 4} rx={260 * dS} ry={16 * dS} fill="#000" opacity={0.35} />
					<path d={`M${dogX - 200 * dS} ${dogFeet} L${dogX + 220 * dS} ${dogFeet} L${dogX + 330 * dS} ${dogFeet + 220} L${dogX - 300 * dS} ${dogFeet + 220} Z`} fill="#000" opacity={0.16} />
				</Layer>
				{/* köpek: yerde, dörtnal; gövde salınımı ve eğimi */}
				<Layer>
					<g transform={`translate(${dogX} ${dogFeet + db.lift * dS}) scale(${dS}) rotate(${db.pitch} 0 ${-low}) translate(0 ${-low + 0})`}>
						<MastiffDog p={dp} f={f * 0.4} light="back" rimDir={[-5, -5]} />
					</g>
				</Layer>
				<Layer>
					<ellipse cx={420} cy={canFeet + 4} rx={110} ry={12} fill="#000" opacity={0.35} />
					<ellipse cx={190} cy={mertFeet + 4} rx={130} ry={14} fill="#000" opacity={0.35} />
				</Layer>
				{/* lise Can (ortada, dönüp köpeğe bakıyor) ve lise Mert (önde, kararlı) — ağır çekim koşu */}
				<Actor c={CAN_LISE} pose={{...run(0.62 + t * 0.45, 14), head: {pitch: -4, yaw: CAN_YAW}}} expr={PANIC} talk={yell(f, 0)} view={RUN_VIEW} blink={0} x={420} y={canFeet - UNIT_H * canS + Math.sin(t * 5.6) * 6} s={canS} rim="rgba(255,170,110,0.75)" />
				<Actor c={MERT_LISE} pose={{...run(0.12 + t * 0.45, 16), head: {pitch: -8, yaw: 45}}} expr={HERO} talk={yell(f, 2)} view={RUN_VIEW} blink={0} x={190} y={mertFeet - UNIT_H * MERT_S + Math.sin(t * 5.6 + 1) * 7} s={MERT_S} rim="rgba(255,170,110,0.85)" />
				{/* ön plan: kameraya çok yakın, bulanık ot öbekleri hızla geçer */}
				<Layer blur={9}>
					{Array.from({length: 4}, (_, i) => {
						const k = 1.6;
						const per = 900;
						const x = ((scroll(t, k, per) + i * 260) % (per + 300)) - 200;
						return <path key={i} d={`M${x} 1680 q20 -120 40 -10 q14 -90 30 0 q22 -110 40 10 Z`} fill="#140a0c" opacity={0.85} />;
					})}
				</Layer>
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
