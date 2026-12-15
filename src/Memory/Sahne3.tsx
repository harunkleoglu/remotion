// Rekonstrüktif Bellek · Sahne 3 — Can'ın versiyonu (komedi).
// R (0–1,0 sn): Sahne 2 hızla geri sarılır (tarama çizgileri, ◀◀), renkler soluklaşır, bant "klonk"la durur.
// A (1,0–2,2): AYNI kadraj, düz öğle ışığı. Köpeklerin yerinde küçük, kızgın bir kaz. Mert çığlık çığlığa koşuyor, Can sakin.
// B (2,2–6,9): geniş, sabit komedi kadrajı. Mert çöp kutusunun üstüne tırmanıp titriyor; kaz aşağıdan tıslıyor; Can kollar bağlı.
//    Can (dış ses): "Oğlum, sen korkudan çöp kutusunun üstüne çıkmıştın!" Sonunda kaz bağırır (honk).
// C (6,9–8,2): kafe, Mert yakın, ciddi: "İftira."
// D (8,2–9,2): Can: "Videosu vardı hatta." · E (9,2–10,1): masaya telefon konur ("tık"), fincan önde.
// F (10,1–11,8): Mert'e itme; özgüven söner, gülümseme düşer, şakaktan bir damla ter.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {CAN_LISE, MERT, MERT_LISE} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {POSES, Pose} from '../Cast/poses';
import {DialogAudio, Line, Subtitle, talkAt} from '../EvGenci/dialog';
import {Rewind} from '../EvGenci/b2common';
import {Actor, CoffeeCup, easeIn, easeInOut, easeOut, H, Layer, range, smooth01, W} from '../EvGenci/props';
import {Cafe, CAFE_LIGHT} from './Cafe';
import {Goose} from './Goose';
import {ChaseBg, PANIC, runFront, yell} from './Hook';
import {ShotCan} from './Sahne1';
import {Sahne2Visual, BELLEK2_FRAMES} from './Sahne2';
import {CAN_WORDS, MERT_WORDS} from './words';

const fr = (s: number) => Math.round(s * 30);
export const S3 = {a: 1.0, b: 2.2, c: 6.9, d: 8.2, e: 9.2, g: 10.1, son: 11.8};
export const BELLEK3_FRAMES = fr(S3.son);
const VO_C = 2.85;
const L: Line[] = [
	{who: 'can', src: 'rekonstruktif-bellek/can.mp3', words: CAN_WORDS, from: 2.2, to: 5.45, at: VO_C, text: 'Oğlum, sen korkudan çöp kutusunun üstüne çıkmıştın!', ds: true},
	{who: 'mert', src: 'rekonstruktif-bellek/mert.mp3', words: MERT_WORDS, from: 9.95, to: 10.75, at: 6.88, text: 'İftira.'},
	{who: 'can', src: 'rekonstruktif-bellek/can.mp3', words: CAN_WORDS, from: 5.48, to: 6.9, at: 8.3, text: 'Videosu vardı hatta.'},
];
const A_ = (p: string) => staticFile(`rekonstruktif-bellek/${p}`);

// ---------- R: geri sarma ----------
const ShotRewind: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	const k = t / S3.a;
	const f2 = Math.max(0, Math.round((BELLEK2_FRAMES - 1) * (1 - easeIn(k * 1.05))));
	const fade = smooth01(range(t, 0.2, S3.a));
	const jitter = (Math.sin(f * 7.3) * 14) | 0;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{filter: `saturate(${1 - 0.75 * fade}) contrast(${1 + 0.15 * fade}) brightness(${1 + 0.15 * fade})`, transform: `translateX(${jitter}px)`}}>
				<Sahne2Visual f={f2} />
			</AbsoluteFill>
			<Rewind f={f} k={1 - 0.3 * Math.abs(Math.sin(f))} />
			{/* bant bozulması: yatay kayık şerit */}
			<AbsoluteFill style={{pointerEvents: 'none'}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: (f * 97) % H, height: 60, background: 'rgba(255,255,255,0.18)', filter: 'blur(4px)'}} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- A: aynı kadraj, gerçek ----------
const CALM: Expression = {name: 'Sakin', eyeOpen: 0.78, look: [0.8, 0], brows: [0, 0, 0, 0], mouth: 'neutral'};
const ShotTruth: React.FC<{f: number; lf: number}> = ({f, lf}) => {
	const t = lf / 30;
	const tt = 3 + t;
	const stop = 1 - smooth01(range(t, 0, 0.18)); // bant durması: beyaz titreme
	const kidBob = (k: number) => Math.abs(Math.sin(tt * Math.PI * 1.6 + k)) * -12;
	return (
		<AbsoluteFill style={{background: '#9ab'}}>
			<ChaseBg t={tt} noon />
			{/* kaz: aralarından koşarak gelir, kanatlar çırpar */}
			<Layer>
				<g transform={`translate(${400 + 30 * t} ${1330 + 50 * t}) scale(${1.05 + 0.15 * t})`}>
					<Goose f={f} flap={0.55 + 0.45 * Math.abs(Math.sin(f * 0.55))} hiss={1} neck={0.85} step={t * 2.6} />
				</g>
			</Layer>
			<Actor c={CAN_LISE} pose={{...runFront(0.62 + tt * 0.8), lean: 3, head: {pitch: 0, yaw: 10}}} expr={CALM} talk={0} view={12} blink={lf % 40 < 3 ? 1 : 0} x={140} y={600 + kidBob(0)} s={2.1} />
			<Actor c={MERT_LISE} pose={{...runFront(0.12 + tt * 0.9), head: {pitch: -4, yaw: -60}}} expr={PANIC} talk={yell(f, 2) + 0.15} view={-12} blink={0} x={950} y={600 + kidBob(1.4)} s={2.1} />
			{/* düz ışık: hafif soğuk, kontrastsız */}
			<AbsoluteFill style={{background: 'rgba(230,240,250,0.08)'}} />
			<AbsoluteFill style={{background: '#ffffff', opacity: 0.85 * stop}} />
		</AbsoluteFill>
	);
};

// ---------- B: çöp kutusu ----------
const Bin: React.FC<{x: number; y: number; s: number; rattle: number}> = ({x, y, s, rattle}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<ellipse cx={0} cy={6} rx={150} ry={22} fill="#000" opacity={0.18} />
		<defs>
			<linearGradient id="bin-g" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stopColor="#7d8288" />
				<stop offset="0.35" stopColor="#c9ced3" />
				<stop offset="0.6" stopColor="#a4aab0" />
				<stop offset="1" stopColor="#6a6f75" />
			</linearGradient>
		</defs>
		<path d="M-118 -360 L118 -360 L104 -6 Q0 12 -104 -6 Z" fill="url(#bin-g)" />
		{[-300, -200, -100].map((yy) => (
			<path key={yy} d={`M${-118 + (yy + 360) * 0.04} ${yy} Q0 ${yy + 16} ${118 - (yy + 360) * 0.04} ${yy}`} fill="none" stroke="#5e6369" strokeWidth={5} opacity={0.6} />
		))}
		{[-80, -40, 0, 40, 80].map((xx) => (
			<path key={xx} d={`M${xx} -350 L${xx * 0.9} -14`} stroke="#ffffff" strokeWidth={3} opacity={0.12} />
		))}
		{/* kapak: ezilmiş, titrer */}
		<g transform={`rotate(${rattle * 3} 0 -364)`}>
			<ellipse cx={0} cy={-364} rx={132} ry={24} fill="#8e949a" />
			<ellipse cx={0} cy={-370} rx={124} ry={18} fill="#b8bec4" />
			<path d="M-30 -376 Q0 -396 30 -376" fill="none" stroke="#6a6f75" strokeWidth={8} />
		</g>
	</g>
);
/** çöp kutusunun üstünde çömelmiş, titreyen Mert: dizler bitişik, eller yüzün önünde */
const PERCH: Pose = {
	...POSES.ayakta,
	id: 'tunek',
	name: 'Çöp kutusunda',
	view: -38,
	lean: 14,
	root: [0, 0.26, 0],
	head: {pitch: 6, yaw: 30},
	legR: {fwd: 0.62, out: 0.02, lift: 0.2},
	legL: {fwd: 0.58, out: 0.06, lift: 0.2},
	r: {h: [-0.04, 0.12, 0.36], pole: [0.7, 0.4, -1], hand: 'open', dir: [0, -1, 0.2]},
	l: {h: [0.02, 0.08, 0.38], pole: [0.7, 0.4, -1], hand: 'open', dir: [0, -1, 0.2]},
};
/** Can: kollar bağlı, ağırlık tek bacakta */
const ARMS_CROSSED: Pose = {
	...POSES.ayakta,
	id: 'kollar',
	name: 'Kollar bağlı',
	view: 14,
	head: {yaw: 22, pitch: 2},
	legR: {fwd: 0.02, out: 0.06},
	legL: {fwd: -0.04, out: 0.1},
	r: {h: [-0.22, 0.42, 0.3], pole: [0.7, 0.3, -1], hand: 'relaxed', dir: [-1, 0, 0.1]},
	l: {h: [-0.18, 0.36, 0.34], pole: [0.7, 0.3, -1], hand: 'relaxed', dir: [-1, 0, 0.1]},
};
const UNIMPRESSED: Expression = {name: 'Etkilenmemiş', eyeOpen: 0.62, look: [1.2, -0.4], brows: [0.6, -0.4, -0.5, 0.3], mouth: 'side'};
const SCARED: Expression = {name: 'Dehşet', eyeOpen: 1.4, look: [-0.9, 0.6], brows: [-8, -8, 3, -1.2], mouth: 'o'};

const PERCH_DROP = -20; // çömelince baş bu kadar alçalır
const ShotBin: React.FC<{f: number; lf: number}> = ({f, lf}) => {
	const t = lf / 30;
	// tırmanış: yandan sıçrayıp kapağa çıkar (0,15–0,6 sn)
	const climb = easeOut(range(t, 0.12, 0.55));
	const hop = Math.sin(climb * Math.PI) * 120;
	const binX = 620;
	const binY = 1640;
	const top = binY - 364 * 1.05;
	const shiver = climb >= 1 ? Math.sin(f * 2.4) * 4 : 0;
	const mertS = 1.62;
	const standY = 1650 - 658 * mertS; // yerde dururken baş tepesi
	const perchY = top - 658 * mertS + PERCH_DROP; // kapak üstünde çömelmiş
	const mx = 960 + (binX + 290 - 960) * climb + shiver;
	const my = standY + (perchY - standY) * climb - hop;
	const honk = t > 6.05 - S3.b ? 1 : 0;
	const gooseNeck = honk ? 0.15 : 0.45 + 0.1 * Math.sin(f * 0.3);
	const z = 1 + 0.03 * easeInOut(range(t, 0, S3.c - S3.b));
	return (
		<AbsoluteFill style={{background: '#9ab'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 1200px'}}>
				<ChaseBg t={4} noon />
				<Layer>
					<Bin x={binX} y={binY} s={1.05} rattle={climb >= 1 ? Math.sin(f * 2.4) : Math.sin(f) * climb} />
				</Layer>
				<Actor c={MERT_LISE} pose={climb < 1 ? {...PERCH, root: [0, 0.2 * climb, 0], legR: {fwd: 0.42 * climb, lift: 0.4 * (1 - climb)}} : PERCH} expr={SCARED} talk={0.55 + 0.25 * Math.sin(f * 0.9)} blink={0} x={mx} y={my} s={mertS} />
				{/* kaz: kutunun dibinde, Mert'e bakıp tıslar; sonunda boynunu uzatıp bağırır */}
				<Layer>
					<g transform={`translate(${390} ${1670}) scale(1.25)`}>
						<Goose f={f} flap={0.35 + 0.35 * Math.abs(Math.sin(f * 0.4)) + 0.3 * honk} hiss={honk ? 1 : 0.75 + 0.25 * Math.sin(f * 0.7)} neck={gooseNeck} step={0} />
					</g>
				</Layer>
				<Actor c={CAN_LISE} pose={ARMS_CROSSED} expr={UNIMPRESSED} talk={0} blink={lf % 55 < 3 ? 1 : 0} x={120} y={1650 - 658 * 1.62} s={1.62} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'rgba(230,240,250,0.06)'}} />
		</AbsoluteFill>
	);
};

// ---------- C/F: kafe, Mert yakın ----------
const MERT_CLOSE: Pose = {...POSES.oturma, id: 'm-yakin', name: 'Masada', prop: undefined, lean: 2, head: {pitch: -2, yaw: -8}};
const SERIOUS: Expression = {name: 'Ciddi', eyeOpen: 0.82, look: [-0.8, 0], brows: [-1.5, -1.5, -0.6, 0], mouth: 'neutral'};
const SURE: Expression = {name: 'Emin', eyeOpen: 0.8, look: [-0.8, 0], brows: [-1, 1.5, -0.6, 0.4], mouth: 'smile'};
const DEFLATED: Expression = {name: 'Sönmüş', eyeOpen: 1.1, look: [-0.2, 0.7], brows: [-5, -5, 2.4, -1], mouth: 'neutral'};

const ShotMert: React.FC<{f: number; lf: number; mode: 'iftira' | 'ter'}> = ({f, lf, mode}) => {
	const t = lf / 30;
	const ter = mode === 'ter';
	const z = ter ? 1.0 + 0.16 * easeInOut(range(t, 0, S3.son - S3.g)) : 1.02 + 0.02 * easeInOut(range(t, 0, 1));
	const fall = ter ? smooth01(range(t, 0.35, 0.8)) : 0;
	const expr = ter ? (fall < 0.5 ? SURE : DEFLATED) : SERIOUS;
	const drop = ter ? easeIn(range(t, 0.7, 1.6)) : -1;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '560px 560px'}}>
				<Cafe f={f} blur={12} />
				<Actor c={MERT} pose={{...MERT_CLOSE, head: {pitch: -2 + 8 * fall, yaw: -8}}} view={-16} expr={expr} talk={ter ? 0 : talkAt(L, 'mert', f)} blink={!ter && lf % 50 > 20 && lf % 50 < 24 ? 1 : 0} x={560} y={-560} s={4.4} rim={CAFE_LIGHT.rim} />
				{drop >= 0 ? (
					<Layer>
						{/* ter damlası: şakaktan süzülür */}
						<g transform={`translate(${392 - 4 * drop} ${560 + 150 * drop})`} opacity={Math.min(1, drop * 6) * (1 - range(drop, 0.85, 1))}>
							<path d="M0 -26 C10 -8 16 4 16 12 C16 22 8 28 0 28 C-8 28 -16 22 -16 12 C-16 4 -10 -8 0 -26 Z" fill="#cfe8f5" opacity={0.9} />
							<path d="M-6 6 C-6 0 -3 -6 0 -10" stroke="#ffffff" strokeWidth={3} fill="none" strokeLinecap="round" />
						</g>
					</Layer>
				) : null}
				<AbsoluteFill style={{background: 'radial-gradient(70% 55% at 85% 30%, rgba(255,214,160,0.22), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: `radial-gradient(70% 50% at 52% 36%, rgba(0,0,0,0) ${48 - 10 * fall}%, rgba(0,0,0,${0.6 + 0.15 * fall}) 100%)`}} />
		</AbsoluteFill>
	);
};

// ---------- E: telefon masaya ----------
const ShotPhone: React.FC<{f: number; lf: number}> = ({f, lf}) => {
	const t = lf / 30;
	const down = easeOut(range(t, 0, 0.42)); // telefon iner
	const away = easeIn(range(t, 0.55, 0.9)); // el çekilir
	const px = 560;
	const py = 1020;
	const handY = -700 + (py - 140 + 700) * down - 900 * away;
	return (
		<AbsoluteFill style={{background: '#3a2418'}}>
			<Layer>
				<defs>
					<linearGradient id="tb-wood" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#7a5236" />
						<stop offset="1" stopColor="#4e3020" />
					</linearGradient>
				</defs>
				<rect x={0} y={0} width={W} height={H} fill="url(#tb-wood)" />
				{Array.from({length: 18}, (_, i) => (
					<path key={i} d={`M-20 ${80 + i * 110 + 20 * Math.sin(i)} C300 ${60 + i * 110} 700 ${110 + i * 110} 1100 ${80 + i * 110 + 15 * Math.cos(i)}`} fill="none" stroke="#3a2214" strokeWidth={3} opacity={0.35} />
				))}
				{/* pencere ışığı */}
				<rect x={0} y={0} width={W} height={H} fill="#ffd9a8" opacity={0.12} />
				{/* telefon: ekranda donmuş video karesi + oynat düğmesi */}
				<g transform={`translate(${px} ${down < 1 ? py - 40 * (1 - down) : py}) rotate(${-8 + 3 * down})`}>
					<rect x={-150} y={-300} width={300} height={600} rx={40} fill="#16161a" />
					<ellipse cx={0} cy={300 + 18 * down} rx={170 * down} ry={18 * down} fill="#000" opacity={0.25 * down} />
					<rect x={-134} y={-282} width={268} height={564} rx={30} fill="#2b3440" />
					<rect x={-134} y={-120} width={268} height={200} fill="#6e8c6a" />
					<rect x={-134} y={-120} width={268} height={80} fill="#b8cbd8" />
					<circle cx={0} cy={-20} r={44} fill="#ffffff" opacity={0.85} />
					<path d="M-14 -44 L24 -20 L-14 4 Z" fill="#2b3440" />
					<rect x={-110} y={110} width={220} height={8} rx={4} fill="#ffffff" opacity={0.4} />
					<rect x={-110} y={110} width={70} height={8} rx={4} fill="#ff4a4a" />
				</g>
				{/* Can'ın eli ve kazak kolu, yukarıdan */}
				<g transform={`translate(${px + 150} ${handY}) rotate(-6)`}>
					<path d="M-110 -800 L110 -800 L96 -40 L-96 -40 Z" fill="#7a3b48" />
					<path d="M-96 -60 L96 -60 L96 -20 L-96 -20 Z" fill="#592731" />
					<path d="M-80 -30 C-90 30 -70 110 -40 150 L40 150 C70 110 90 30 80 -30 Z" fill="#d9a27c" />
					{[-30, -10, 10, 30].map((x) => (
						<path key={x} d={`M${x} 140 L${x * 1.1} 176`} stroke="#d9a27c" strokeWidth={20} strokeLinecap="round" />
					))}
				</g>
			</Layer>
			{/* fincan önde, odak dışı */}
			<Layer blur={14}>
				<CoffeeCup x={210} y={1860} s={2.6} />
			</Layer>
			<AbsoluteFill style={{background: 'radial-gradient(70% 55% at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)'}} />
		</AbsoluteFill>
	);
};

export const BellekSahne3: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const lf = (s: number) => f - fr(s);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{t < S3.a ? (
				<ShotRewind f={f} />
			) : t < S3.b ? (
				<ShotTruth f={f} lf={lf(S3.a)} />
			) : t < S3.c ? (
				<ShotBin f={f} lf={lf(S3.b)} />
			) : t < S3.d ? (
				<ShotMert f={f} lf={lf(S3.c)} mode="iftira" />
			) : t < S3.e ? (
				<ShotCan f={f} lf={lf(S3.d)} talk={talkAt(L, 'can', f)} blink={f % 71 < 3 ? 1 : 0} />
			) : t < S3.g ? (
				<ShotPhone f={f} lf={lf(S3.e)} />
			) : (
				<ShotMert f={f} lf={lf(S3.g)} mode="ter" />
			)}
			<Subtitle lines={L} f={f} bottom={300} />
			<DialogAudio lines={L} />
			{/* geri sarma + bant durması */}
			<Audio src={A_('gerisarma.mp3')} volume={(k) => 0.75 * Math.min(1, (fr(S3.a) + 4 - k) / 6)} />
			{/* kaz tıslıyor; Mert çığlık atıp kutuya çıkıyor (konuşma girince kısılır) */}
			<Sequence from={fr(S3.a)} layout="none">
				<Audio src={A_('kaz.mp3')} trimBefore={fr(0.1)} trimAfter={fr(1.3)} volume={(k) => 0.7 * Math.min(1, (fr(1.2) - k) / 6)} />
			</Sequence>
			<Sequence from={fr(S3.b)} layout="none">
				<Audio src={A_('copkutusu.mp3')} trimBefore={fr(0.15)} trimAfter={fr(1.6)} volume={(k) => (k < fr(VO_C - S3.b) - 2 ? 0.75 : 0.18)} />
			</Sequence>
			<Sequence from={fr(6.1)} layout="none">
				<Audio src={A_('kaz.mp3')} trimBefore={fr(1.68)} trimAfter={fr(2.6)} volume={0.7} />
			</Sequence>
			{/* kafe ortamı geri döner */}
			<Sequence from={fr(S3.c)} layout="none">
				<Audio src={A_('kafe.mp3')} trimBefore={fr(6)} volume={(k) => 0.55 * Math.min(1, k / 8) * (k > fr(S3.g - S3.c) ? Math.max(0.35, 1 - (k - fr(S3.g - S3.c)) / 40) : 1)} />
			</Sequence>
			<Sequence from={fr(S3.e + 0.32)} layout="none">
				<Audio src={A_('telefon.mp3')} trimBefore={fr(0.05)} volume={0.9} />
			</Sequence>
			{/* film greni */}
			<AbsoluteFill style={{opacity: 0.08, mixBlendMode: 'overlay'}}>
				<svg width={W} height={H}>
					<filter id="grain3">
						<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 17} />
						<feColorMatrix type="saturate" values="0" />
					</filter>
					<rect width={W} height={H} filter="url(#grain3)" />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
