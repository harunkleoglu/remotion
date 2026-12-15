// Rekonstrüktif Bellek · Sahne 2 — Mert'in versiyonu: aksiyon filmi.
// A (0–1,2 sn): beyaz flaştan açılır; aynı açı (kamera önde) ama arkada TEK, dev köpek; gözleri kızıl parlar.
// B (1,2–3,8): köpeğin ağzına aşırı yakın, ağır çekim. "Hayvan neredeyse benim boyum kadardı."
// C (3,8–6,7): yandan, alçak açı; dev güneşin önünde siluetler. Mert, Can'ı elinden tutup duvarın üstünden atlar;
//    köpek arkadan sıçrar, Can'ın ayağını kıl payı kaçırır. "Seni de ben kurtarmıştım zaten."
// D (6,7–8,7): iniş; toz halkası, Mert kahraman duruşunda doğrulur, Can arkada soluklanır; köpek duvarın üstünden havlar.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {CAN_LISE, MERT_LISE} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, POSES} from '../Cast/poses';
import {DialogAudio, Line, Subtitle} from '../EvGenci/dialog';
import {Actor, clamp01, easeIn, easeInOut, easeOut, H, Layer, range, smooth01, W} from '../EvGenci/props';
import {dogLeap, MastiffDog} from './Dog';
import {DogFront} from './DogFront';
import {ChaseBg, Dust, HERO, PANIC, Puff, runFront, SUN, yell} from './Hook';
import {MERT_WORDS} from './words';

const fr = (s: number) => Math.round(s * 30);
export const S2 = {b: 1.2, c: 3.8, d: 7.2, son: 9.2};
export const BELLEK2_FRAMES = fr(S2.son);
const VO1 = 1.45;
const VO2 = 4.0;
const L: Line[] = [
	{who: 'mert', src: 'rekonstruktif-bellek/mert.mp3', words: MERT_WORDS, from: 5.76, to: 7.9, at: VO1, text: 'Hayvan neredeyse benim boyum kadardı.', ds: true},
	{who: 'mert', src: 'rekonstruktif-bellek/mert.mp3', words: MERT_WORDS, from: 8.02, to: 9.85, at: VO2, text: 'Seni de ben kurtarmıştım zaten.', ds: true},
];
/** müzik konuşmanın altında kısılır (ses önde) */
const musicVol = (k: number) => {
	const t = k / 30;
	const duck = L.reduce((m, l) => Math.max(m, clamp01(Math.min(t - (l.at - 0.25), l.at + (l.to - l.from) + 0.25 - t) / 0.25)), 0);
	return 0.5 - 0.3 * duck;
};
const A_ = (p: string) => staticFile(`rekonstruktif-bellek/${p}`);

const Grade: React.FC<{sun?: {x: number; y: number}}> = ({sun}) => (
	<>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(60,40,90,0.12), rgba(60,40,90,0) 45%, rgba(50,30,60,0.3))', mixBlendMode: 'multiply'}} />
		{sun ? <AbsoluteFill style={{background: `radial-gradient(45% 30% at ${(sun.x / W) * 100}% ${(sun.y / H) * 100}%, rgba(255,200,140,0.45), rgba(0,0,0,0) 70%)`, mixBlendMode: 'screen'}} /> : null}
		<AbsoluteFill style={{background: 'radial-gradient(75% 60% at 50% 50%, rgba(0,0,0,0) 58%, rgba(30,10,10,0.5) 100%)'}} />
	</>
);

// ---------- A: dev köpek ----------
const ShotGiant: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	const tt = 2.1 + t; // girişteki kovalamanın devamı
	const flash = 1 - smooth01(range(t, 0, 0.45));
	const z = 1.04 + 0.05 * easeOut(range(t, 0, S2.b));
	const shake = (Math.sin(f * 1.9) * 4 + Math.sin(f * 0.7) * 2) * (0.6 + 0.4 * Math.abs(Math.sin(t * Math.PI * 1.7)));
	const ph = 0.3 + t * 0.7;
	const dog = {x: 545, y: 1010, s: 1.8 + 0.12 * easeIn(t / S2.b)};
	const kidBob = (k: number) => Math.abs(Math.sin(tt * Math.PI * 0.9 + k)) * -14;
	return (
		<AbsoluteFill style={{background: '#1a0f14'}}>
			<AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px) scale(${z})`, transformOrigin: '540px 900px'}}>
				<ChaseBg t={tt} />
				{/* köpeğin duvara düşen gölgesi: dev, kızıl ışıkta */}
				<Layer opacity={0.35} blur={10}>
					<g transform={`translate(${dog.x + 90} ${dog.y - 400}) scale(${dog.s * 0.95} ${dog.s * 0.6})`}>
						<DogFront ph={ph} f={f} rim="#000" />
					</g>
				</Layer>
				<Layer>
					{[0, 1, 2, 3].map((j) => (
						<Puff key={j} x={dog.x + (j % 2 ? 60 : -60) * dog.s} y={dog.y} t={((t * 0.7 + j * 0.25) % 1) * 1.2} s={dog.s} />
					))}
					<g transform={`translate(${dog.x} ${dog.y}) scale(${dog.s})`}>
						<DogFront ph={ph} f={f} glow={0.6 + 0.4 * Math.sin(f * 0.5) ** 2} />
					</g>
				</Layer>
				<Actor c={CAN_LISE} pose={{...runFront(0.62 + tt * 0.45), head: {pitch: -2, yaw: 40}}} expr={PANIC} talk={yell(f, 0)} view={12} blink={0} x={170} y={600 + kidBob(0)} s={2.15} rim="rgba(255,170,110,0.8)" />
				<Actor c={MERT_LISE} pose={{...runFront(0.12 + tt * 0.45), head: {pitch: -2, yaw: -60}}} expr={HERO} talk={yell(f, 2)} view={-12} blink={0} x={915} y={615 + kidBob(1.4)} s={2.15} rim="rgba(255,170,110,0.85)" />
				<Layer>
					{[0, 1, 2].map((j) => (
						<Puff key={j} x={[230, 820, 420][j]} y={1880} t={((tt * 0.9 + j * 0.33) % 1) * 1.1} s={2.2} />
					))}
					<Dust f={f + 63} n={40} seed={3} />
				</Layer>
			</AbsoluteFill>
			<Grade sun={SUN} />
			<AbsoluteFill style={{background: '#fff8ee', opacity: flash}} />
		</AbsoluteFill>
	);
};

// ---------- B: ağız, aşırı yakın ----------
const ShotJaws: React.FC<{f: number; lf: number}> = ({f, lf}) => {
	const t = lf / 30;
	const dur = S2.c - S2.b;
	const z = 1.0 + 0.12 * easeInOut(t / dur);
	const shake = Math.sin(lf * 0.9) * 3 + Math.sin(lf * 2.1) * 1.5;
	// ağır çekim: dörtnal çok yavaş ilerler
	const ph = 0.2 + t * 0.12;
	const s = 5.4;
	const cut = smooth01(range(t, 0, 0.12)); // giriş: hızlı yakınlaşma
	return (
		<AbsoluteFill style={{background: '#2a1410'}}>
			<AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.7}px) scale(${z * (1.25 - 0.25 * cut)})`, transformOrigin: '540px 900px'}}>
				{/* arka plan: odak dışı gün batımı */}
				<Layer blur={30}>
					<defs>
						<linearGradient id="s2-sky" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#b8584a" />
							<stop offset="0.55" stopColor="#e6976c" />
							<stop offset="0.75" stopColor="#7a4646" />
							<stop offset="1" stopColor="#5a3530" />
						</linearGradient>
					</defs>
					<rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#s2-sky)" />
					<circle cx={900} cy={420} r={260} fill="#ffe4b8" opacity={0.85} />
				</Layer>
				<Layer>
					<g transform={`translate(540 ${900 + 300 * s}) scale(${s})`}>
						<DogFront ph={ph} f={lf * 0.35} glow={0.8} />
					</g>
				</Layer>
				{/* salya damlaları: ağır çekimde süzülür */}
				<Layer>
					{[0, 1, 2, 3].map((i) => {
						const k = ((t * 0.18 + i * 0.27) % 1);
						return <ellipse key={i} cx={420 + i * 70 + 30 * Math.sin(i * 3)} cy={1180 + k * 700} rx={7} ry={11} fill="#f4ece0" opacity={0.5 * (1 - k)} />;
					})}
					<Dust f={lf * 0.25} n={36} seed={11} />
				</Layer>
			</AbsoluteFill>
			<Grade />
			<AbsoluteFill style={{background: '#fff8ee', opacity: 0.6 * (1 - cut)}} />
		</AbsoluteFill>
	);
};

// ---------- C: duvardan atlayış (siluet) ----------
/** yandan atlayış: öndeki bacak dizden kırık yukarıda, arkadaki geriye uzanmış */
// Mert'in atlayışı üç anahtar pozla akar: sıçrama (arka bacak iter) → tepe (engel atlama: ön bacak uzanır, arka bacak toplanır)
// → iniş (iki bacak aşağı uzanır, serbest kol dengeye kalkar). Arka kol (l) Can'ın elini tutar: hep geride kalır.
const HOLD_M: Pose['l'] = {h: [0.1, 0.5, -0.75], pole: [0.4, 0.2, 1], hand: 'open'};
const JUMP_UP: Pose = {
	...POSES.ayakta,
	id: 'atla-sicrama',
	name: 'Sıçrama',
	view: 80,
	lean: 22,
	head: {pitch: -6},
	legR: {fwd: 0.55, lift: 0.75},
	legL: {fwd: -0.62, lift: 0.05},
	r: {h: [0.12, -0.45, 0.35], pole: [0.4, 0.5, -1], hand: 'fist'},
	l: HOLD_M,
};
const JUMP_TOP: Pose = {
	...JUMP_UP,
	id: 'atla-tepe',
	name: 'Tepe',
	lean: 12,
	head: {pitch: 8},
	legR: {fwd: 0.72, lift: 0.25},
	legL: {fwd: -0.25, lift: 0.85},
	r: {h: [0.12, -0.2, 0.62], pole: [0.4, 0.5, -1], hand: 'fist'},
};
const JUMP_LAND: Pose = {
	...JUMP_UP,
	id: 'atla-inis',
	name: 'İnişe hazır',
	lean: -2,
	head: {pitch: 4},
	legR: {fwd: 0.38, lift: 0.12},
	legL: {fwd: 0.12, lift: 0.3},
	r: {h: [0.25, -0.3, 0.55], pole: [0.4, 0.5, -1], hand: 'open'},
};
const mertJump = (j: number, f: number): Pose => {
	const p = j < 0.5 ? lerpPose(JUMP_UP, JUMP_TOP, smooth01(j / 0.5)) : lerpPose(JUMP_TOP, JUMP_LAND, smooth01((j - 0.5) / 0.5));
	// tutan kol ağır çekimde hafifçe esner (eller ayrılmaz)
	const w = Math.sin(f * 0.21);
	return {...p, l: {...HOLD_M, h: [0.1, 0.5 + 0.04 * w, -0.75]}};
};
/** Can: elinden çekilen panik; bacaklar havada pedal çevirir, serbest kol çırpınır, köpeğe bakar */
const canJump = (j: number, f: number): Pose => {
	const a = f * 0.26;
	const sa = Math.sin(a);
	const sb = Math.sin(a + Math.PI);
	const look = Math.sin(Math.min(1, j * 1.4) * Math.PI); // ortada aşağı, köpeğe bakar
	return {
		...JUMP_UP,
		id: 'atla-can',
		name: 'Panik atlayış',
		lean: 6 - 8 * look,
		head: {pitch: 18 * look, yaw: -20 * look},
		legR: {fwd: 0.35 + 0.25 * sa, lift: 0.5 + 0.28 * sa},
		legL: {fwd: 0.05 + 0.25 * sb, lift: 0.45 + 0.28 * sb},
		r: {h: [0.1, 0.4 + 0.04 * Math.sin(f * 0.21), 0.8], pole: [0.4, 0.5, -1], hand: 'open'},
		l: {h: [0.1, -0.7 + 0.22 * Math.sin(a * 1.3), -0.2 + 0.32 * Math.sin(a * 1.3 + 1)], pole: [0.4, 0.5, -1], hand: 'open'},
	};
};
const GROUND = 1360;
const SIL = 'brightness(0.2) saturate(0.6)';

const ShotLeap: React.FC<{f: number; lf: number}> = ({f, lf}) => {
	const t = lf / 30;
	const dur = S2.d - S2.c;
	const u = clamp01(t / dur);
	// kamera: yarım dönüş hissi (eğim + ölçek), güneş paralaksı
	const rot = -5 + 9 * easeInOut(u);
	const z = 0.96 + 0.08 * easeInOut(u);
	const sun = {x: 560 + 70 * u, y: 900};
	// atlayış yayı (ağır çekim): j 0 sıçrama … 1 iniş
	const j = clamp01((u - 0.08) / 0.86);
	const arc = Math.sin(j * Math.PI);
	const spin = 7 - 13 * smooth01(j); // gövde eğimi yay boyunca döner
	const mert = {x: 660 + 40 * u, y: GROUND - 760 - 380 * arc};
	// Can, Mert'in elinden tutulmuş: aynı yay, biraz geride ve alçakta (eller buluşur)
	const can = {x: mert.x - 440, y: mert.y + 25};
	const wallX = 1180 - 1150 * u; // duvar sola akar; tepe noktasında altlarında
	// köpek: soldan aşağıdan sıçrar, Can'ın ayağını kıl payı kaçırır, geri düşer
	const dj = clamp01((u - 0.2) / 0.62);
	const dog = {x: -120 + 400 * Math.sin((dj * Math.PI) / 2), y: GROUND + 420 - 470 * Math.sin(dj * Math.PI), rot: -24 + 34 * dj};
	return (
		<AbsoluteFill style={{background: '#2a1014'}}>
			<AbsoluteFill style={{transform: `rotate(${rot}deg) scale(${z})`, transformOrigin: '540px 1000px'}}>
				<Layer>
					<defs>
						<linearGradient id="s2c-sky" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#7a2e3e" />
							<stop offset="0.45" stopColor="#d4644a" />
							<stop offset="0.8" stopColor="#ffb06a" />
							<stop offset="1" stopColor="#ffd59a" />
						</linearGradient>
						<radialGradient id="s2c-sun">
							<stop offset="0" stopColor="#fffaf0" />
							<stop offset="0.55" stopColor="#ffeec8" />
							<stop offset="0.72" stopColor="#ffc884" stopOpacity={0.9} />
							<stop offset="1" stopColor="#ff9a5a" stopOpacity={0} />
						</radialGradient>
					</defs>
					<rect x={-400} y={-400} width={W + 800} height={GROUND + 400} fill="url(#s2c-sky)" />
					<circle cx={sun.x} cy={sun.y} r={720} fill="url(#s2c-sun)" />
					{/* uzak çatılar (yavaş akar) */}
					<path d={`M-400 ${GROUND - 110} L${-100 - 200 * u} ${GROUND - 110} L${-40 - 200 * u} ${GROUND - 170} L${120 - 200 * u} ${GROUND - 170} L${180 - 200 * u} ${GROUND - 110} L${700 - 200 * u} ${GROUND - 110} L${700 - 200 * u} ${GROUND - 200} L${900 - 200 * u} ${GROUND - 200} L${900 - 200 * u} ${GROUND - 110} L${W + 400} ${GROUND - 110} L${W + 400} ${GROUND} L-400 ${GROUND} Z`} fill="#8a3e3e" opacity={0.55} />
					<rect x={-400} y={GROUND} width={W + 800} height={H} fill="#1c0c10" />
					<rect x={-400} y={GROUND - 4} width={W + 800} height={6} fill="#ffb27a" opacity={0.5} />
				</Layer>
				{/* güneş ışınları */}
				<Layer opacity={0.5}>
					{Array.from({length: 12}, (_, i) => {
						const a = (i / 12) * Math.PI * 2 + t * 0.05;
						return <path key={i} d={`M${sun.x} ${sun.y} L${sun.x + Math.cos(a - 0.04) * 1800} ${sun.y + Math.sin(a - 0.04) * 1800} L${sun.x + Math.cos(a + 0.04) * 1800} ${sun.y + Math.sin(a + 0.04) * 1800} Z`} fill="#fff0d0" opacity={0.12} />;
					})}
				</Layer>
				{/* siluetler */}
				<AbsoluteFill style={{filter: `${SIL} drop-shadow(0 0 6px rgba(255,170,100,0.9))`}}>
					<Layer>
						{/* duvar: taş, üstü dişli */}
						{/* duvar: derinliğe uzanan taş duvar (öndeki kesiti + arkaya kaçan yüzü) */}
						<path d={`M${wallX - 95} ${GROUND + 20} L${wallX - 95} ${GROUND - 380} L${wallX - 80} ${GROUND - 392} L${wallX - 52} ${GROUND - 384} L${wallX - 30} ${GROUND - 400} L${wallX + 6} ${GROUND - 390} L${wallX + 40} ${GROUND - 402} L${wallX + 70} ${GROUND - 388} L${wallX + 95} ${GROUND - 396} L${wallX + 95} ${GROUND + 20} Z`} fill="#4a2a2a" />
						<rect x={wallX - 108} y={GROUND - 430} width={216} height={32} rx={4} fill="#4a2a2a" />
						<g transform={`translate(${dog.x} ${dog.y}) rotate(${dog.rot}) scale(-1.15 1.15)`}>
							<MastiffDog p={dogLeap(0.3 * dj)} f={f} />
						</g>
					</Layer>
					{/* ikisi birlikte, birleşen eller çevresinde döner: sıçramada öne eğik, inişte geriye */}
					<AbsoluteFill style={{transform: `rotate(${spin}deg)`, transformOrigin: `${mert.x - 210}px ${mert.y + 330}px`}}>
						<Actor c={CAN_LISE} pose={canJump(j, f)} expr={PANIC} talk={0.6 + 0.2 * Math.sin(f * 0.4)} blink={0} x={can.x} y={can.y} s={1.28} />
						<Actor c={MERT_LISE} pose={mertJump(j, f)} expr={HERO} talk={0.35} blink={0} x={mert.x} y={mert.y} s={1.36} />
					</AbsoluteFill>
				</AbsoluteFill>
				{/* ağır çekim toz */}
				<Layer>
					<Dust f={lf * 0.3} n={44} seed={21} />
				</Layer>
			</AbsoluteFill>
			{/* mercek parlaması halkaları */}
			<Layer>
				{[0.3, 0.55, 0.9].map((k, i) => (
					<circle key={i} cx={sun.x + (540 - sun.x) * k * 2} cy={sun.y + (300 - sun.y) * k} r={[40, 22, 80][i]} fill="#ffd9aa" opacity={[0.16, 0.22, 0.08][i]} />
				))}
			</Layer>
			<AbsoluteFill style={{background: 'radial-gradient(80% 60% at 50% 50%, rgba(0,0,0,0) 55%, rgba(30,8,10,0.55) 100%)'}} />
			{/* sinema bantları */}
			<AbsoluteFill>
				<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, background: '#000'}} />
				<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: '#000'}} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- D: iniş, kahraman duruşu ----------
const LAND: Pose = {
	...POSES.ayakta,
	id: 'inis',
	name: 'İniş',
	view: -8,
	lean: 22,
	root: [0, 0.3, 0],
	legR: {fwd: 0.45, out: 0.2},
	legL: {fwd: -0.2, out: 0.18, lift: 0.1},
	r: {h: [0.75, 0.25, 0.1], pole: [0.6, 0.2, -1], hand: 'open'},
	l: {h: [0.75, 0.25, 0.1], pole: [0.6, 0.2, -1], hand: 'open'},
};
const HERO_STAND: Pose = {
	...POSES.ayakta,
	id: 'kahraman',
	name: 'Kahraman',
	view: -8,
	lean: -3,
	head: {pitch: -6, yaw: -10},
	legR: {fwd: 0.04, out: 0.16},
	legL: {fwd: -0.04, out: 0.16},
	r: {h: [0.36, 0.48, 0.06], pole: [1, 0, -0.3], hand: 'fist'},
	l: {h: [0.36, 0.48, 0.06], pole: [1, 0, -0.3], hand: 'fist'},
};
const PANT: Pose = {
	...POSES.ayakta,
	id: 'soluk',
	name: 'Soluklanıyor',
	view: 14,
	lean: 26,
	root: [0, 0.12, 0],
	head: {pitch: -14},
	legR: {fwd: 0.12, out: 0.12},
	legL: {fwd: -0.1, out: 0.12},
	r: {h: [0.18, 0.74, 0.34], pole: [0.6, 0.2, -1], hand: 'open'},
	l: {h: [0.18, 0.74, 0.34], pole: [0.6, 0.2, -1], hand: 'open'},
};
const SMUG: Expression = {name: 'Kendinden emin', eyeOpen: 0.82, look: [0.6, -0.2], brows: [-1, 2, -0.8, 0.6], mouth: 'side'};
const TIRED: Expression = {name: 'Bitkin', eyeOpen: 0.7, look: [0, 0.4], brows: [-3, -3, 1, -0.5], mouth: 'o'};

const ShotHero: React.FC<{f: number; lf: number}> = ({f, lf}) => {
	const t = lf / 30;
	const dur = S2.son - S2.d;
	const hit = easeOut(range(t, 0, 0.25));
	const rise = smooth01(range(t, 0.35, 1.0));
	const z = 1.12 - 0.12 * hit + 0.06 * easeInOut(range(t, 0.3, dur));
	const shake = (1 - range(t, 0, 0.4)) * (Math.sin(lf * 2.7) * 9);
	const pose = lerpPose(LAND, HERO_STAND, rise);
	const pant = 0.3 + 0.25 * Math.sin(lf * 0.55);
	// köpek: duvarın üstünden kafasını uzatır, havlar
	const peek = smooth01(range(t, 0.5, 0.9));
	const WALL_TOP = 760;
	const wind = Math.floor(lf / 2);
	return (
		<AbsoluteFill style={{background: '#2a1410'}}>
			<AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.4}px) scale(${z})`, transformOrigin: '600px 1300px'}}>
				<Layer>
					<defs>
						<linearGradient id="s2d-sky" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#8a3a44" />
							<stop offset="0.7" stopColor="#e88a5e" />
							<stop offset="1" stopColor="#ffc890" />
						</linearGradient>
						<linearGradient id="s2d-wall" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#6a3c40" />
							<stop offset="1" stopColor="#3e2226" />
						</linearGradient>
						<linearGradient id="s2d-ground" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#7e4e3a" />
							<stop offset="1" stopColor="#4a2c22" />
						</linearGradient>
						<clipPath id="s2d-over">
							<rect x={-200} y={-400} width={W + 400} height={WALL_TOP + 400} />
						</clipPath>
					</defs>
					<rect x={-200} y={-200} width={W + 400} height={1200} fill="url(#s2d-sky)" />
					<circle cx={180} cy={560} r={420} fill="#ffe8c0" opacity={0.55} />
					<circle cx={180} cy={560} r={170} fill="#fff6e2" />
					{/* duvarın arkasından köpek kafası */}
					<g clipPath="url(#s2d-over)">
						<g transform={`translate(395 ${WALL_TOP + 400 - 280 * peek}) scale(1.0)`}>
							<DogFront ph={0.25} f={f} glow={0.7} />
						</g>
					</g>
					<rect x={-200} y={WALL_TOP} width={W + 400} height={300} fill="url(#s2d-wall)" />
					<rect x={-200} y={WALL_TOP - 8} width={W + 400} height={14} fill="#7e4c4c" />
					<rect x={-200} y={WALL_TOP - 8} width={W + 400} height={3} fill="#ffc28a" opacity={0.7} />
					<rect x={-200} y={1060} width={W + 400} height={1000} fill="url(#s2d-ground)" />
				</Layer>
				<Actor c={CAN_LISE} pose={PANT} expr={TIRED} talk={pant} blink={0} x={130} y={930 + 6 * Math.sin(lf * 0.55)} s={1.6} rim="rgba(255,170,110,0.6)" />
				<Layer>
					<Puff x={640} y={1840} t={range(t, 0, 0.9)} s={4.2} />
					<Puff x={440} y={1850} t={range(t, 0.05, 1.0)} s={3.2} />
					<Puff x={860} y={1850} t={range(t, 0.05, 1.0)} s={3.2} />
				</Layer>
				<Actor c={MERT_LISE} pose={pose} expr={SMUG} talk={0} blink={lf % 40 < 3 && lf > 20 ? 1 : 0} x={700} y={560 + 160 * (1 - rise)} s={2.3} rim="rgba(255,170,110,0.85)" />
				{/* rüzgâr çizgileri */}
				<Layer>
					{Array.from({length: 10}, (_, i) => {
						const r = (k: number) => Math.abs((Math.sin((i + 1) * 17.3 * k + wind * 2.7) * 43758.5453) % 1);
						const y = 500 + r(1) * 1300;
						const x = r(2) * W;
						return <line key={i} x1={x} y1={y} x2={x + 160 + 200 * r(3)} y2={y - 20} stroke="#fff2e0" strokeWidth={2 + 2 * r(4)} opacity={0.25} strokeLinecap="round" />;
					})}
					<Dust f={lf + 5} n={30} seed={7} />
				</Layer>
			</AbsoluteFill>
			<Grade sun={{x: 180, y: 560}} />
			<AbsoluteFill style={{background: '#fff4e0', opacity: 0.7 * (1 - hit)}} />
		</AbsoluteFill>
	);
};

/** Sahne 2'nin görüntüsü (ses ve altyazı yok): Sahne 3'teki geri sarmada da kullanılır */
export const Sahne2Visual: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	return t < S2.b ? <ShotGiant f={f} /> : t < S2.c ? <ShotJaws f={f} lf={f - fr(S2.b)} /> : t < S2.d ? <ShotLeap f={f} lf={f - fr(S2.c)} /> : <ShotHero f={f} lf={f - fr(S2.d)} />;
};

export const BellekSahne2: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Sahne2Visual f={f} />
			<Subtitle lines={L} f={f} bottom={300} />
			<DialogAudio lines={L} />
			{/* müzik: epik fragman */}
			<Audio src={A_("muzik-aksiyon.mp3")} trimBefore={fr(0.85)} volume={(k) => musicVol(k) * Math.min(1, (BELLEK2_FRAMES - k) / 10)} />
			<Audio src={A_('darbe.mp3')} volume={0.45} endAt={fr(1.5)} />
			<Audio src={A_('bagirma.mp3')} trimBefore={fr(1.2)} trimAfter={fr(2.6)} playbackRate={0.92} volume={(k) => 0.5 * Math.min(1, (fr(S2.b) + 4 - k) / 8)} />
			<Sequence from={fr(S2.b)} layout="none">
				<Audio src={A_('kopek-yakin.mp3')} volume={(k) => (k < fr(VO1 - S2.b) ? 0.9 : 0.42)} />
			</Sequence>
			<Sequence from={fr(S2.c + 0.55)} layout="none">
				<Audio src={A_('atlama.mp3')} volume={0.8} />
			</Sequence>
			<Sequence from={fr(S2.d)} layout="none">
				<Audio src={A_('darbe.mp3')} volume={0.6} endAt={fr(1.2)} />
			</Sequence>
			<Sequence from={fr(S2.d + 0.75)} layout="none">
				<Audio src={A_('kopek.mp3')} trimBefore={fr(1.38)} trimAfter={fr(1.8)} volume={0.6} />
			</Sequence>
			{/* film greni */}
			<AbsoluteFill style={{opacity: 0.09, mixBlendMode: 'overlay'}}>
				<svg width={W} height={H}>
					<filter id="grain2">
						<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 17} />
						<feColorMatrix type="saturate" values="0" />
					</filter>
					<rect width={W} height={H} filter="url(#grain2)" />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
