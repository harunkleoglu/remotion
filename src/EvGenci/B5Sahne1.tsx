// Ev Genci Kerem · Bölüm 5 · Sahne 1 "Engelle" (Bölüm 4'ün gecesi).
// 1.1 kapıdan nefes nefese girer · 1.2 laptopu açar · 1.3 "Ajan 3 sizi takip ediyor." · 1.4 "Hiç kusura bakma." · 1.5 engelle → doğrulama
// 1.6 "Kolay." · 1.7 kutuya tıklar · 1.8 bölüm kartı
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Bed} from '../BlindSpot/Reel';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {KEREM_DIS} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, POSES} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {Person} from './b3common';
import {Ekran5, EngelSoru, fr, goz, Imlec, K, MasaOn, RobotKutu, s01, TABAN, TakipKart, yol, Yuz} from './b5common';
import {DialogAudio, Line, Subtitle, talkAt} from './dialog';
import {easeInOut, easeOut, H, Layer, range, W} from './props';
import {TitleCard} from './Sahne2';

export const B5S1_LINES: Line[] = [
	K(0.06, 1.26, 6.5, 'Hiç kusura bakma.'),
	K(2.22, 2.72, 13.3, 'Kolay.'),
];
const L = B5S1_LINES;
export const B5S1 = {kapi: 0, ac: fr(2.5), takip: fr(4.1), yuz1: fr(6.3), engel: fr(8.0), yuz2: fr(12.95), tik: fr(14.25), baslik: fr(15.5), son: fr(18.7)};
export const B5SAHNE1_FRAMES = B5S1.son;
const at = (k: keyof typeof B5S1) => B5S1[k] / 30;

const NEFES: Expression = {...EXPRESSIONS[0], name: 'Nefes nefese', eyeOpen: 1.18, look: [0, 0], brows: [-4, -4, 1, -2]};
const KARARLI: Expression = {name: 'Kararlı', eyeOpen: 0.86, look: [0, 0.6], brows: [2, 2, -0.6, 2.5], mouth: 'neutral'};
const HAVALI: Expression = {name: 'Kendinden emin', eyeOpen: 0.74, look: [0, 0.4], brows: [-3.5, 0.5, 0.8, 0.5], mouth: 'side'};

/** Kerem'in kapısı, içeriden. a: açıklık (1 açık … 0 kapalı) */
const Kapi: React.FC<{a: number}> = ({a}) => (
	<Layer>
		<defs><linearGradient id="b5-hol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6d6a6" /><stop offset="1" stopColor="#b98a5c" /></linearGradient></defs>
		<rect width={W} height={H} fill="#626d7a" />
		<rect x={-20} y={1560} width={W + 40} height={400} fill="#4b3d33" />{[1600, 1680, 1790].map((y) => <path key={y} d={`M0 ${y} H${W}`} stroke="#3b2f27" strokeWidth={4} />)}
		<rect x={226} y={250} width={628} height={1320} fill="#d9d5cc" /><rect x={262} y={286} width={556} height={1284} fill="url(#b5-hol)" />
		{/* kanat: sol menteşe */}
		<path d={`M262 286 L${818 - 500 * a} ${286 - 70 * a} V${1570 + 90 * a} L262 1570 Z`} fill="#e8e4dc" />
		<path d={`M262 286 L${818 - 500 * a} ${286 - 70 * a} V${1570 + 90 * a} L262 1570 Z`} fill="#1a2233" opacity={0.28 + 0.2 * a} />
		{a < 0.05 ? <g fill="none" stroke="#a7a8a6" strokeWidth={7}><rect x={330} y={370} width={420} height={470} /><rect x={330} y={920} width={420} height={560} /></g> : null}
		<circle cx={778 - 470 * a} cy={920} r={17} fill="#c9b07a" />
		{/* askıdaki mont kancası, ışık düğmesi */}
		<rect x={920} y={880} width={62} height={88} rx={8} fill="#c9ccd0" /><rect x={936} y={900} width={30} height={46} rx={5} fill="#eef0f2" />
		<rect width={W} height={H} fill="#131a2c" opacity={0.36} />
		<path d="M262 286 H818 V1570 H262 Z" fill="#ffcf86" opacity={0.25 * a} />
	</Layer>
);

export const B5Sahne1: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const shot = (a: keyof typeof B5S1, b: keyof typeof B5S1) => f >= B5S1[a] && f < B5S1[b];
	const kt = talkAt(L, 'kerem', f);
	// 1.1 kapı: içeri dalar, sırtıyla iter
	const giris = easeOut(range(t, 0, 0.42));
	const kapan = easeInOut(range(t, 0.2, 0.55));
	const nef = Math.sin(t * 8.4);
	const yaslan: Pose = {...POSES.ayakta, view: 0, lean: -3, r: {h: [0.24, 0.86, -0.1], pole: [0.8, 0.2, -0.6], hand: 'open', dir: [0.1, 1, 0]}, l: {h: [0.24, 0.86, -0.1], pole: [0.8, 0.2, -0.6], hand: 'open', dir: [0.1, 1, 0]}};
	const kos: Pose = {...POSES.yurume, view: 14, lean: 9, legR: {fwd: 0.34, lift: 0.08}, legL: {fwd: -0.3}, r: {h: [0.05, 0.6, -0.4], pole: [0.3, 0.6, -1], hand: 'fist'}, l: {h: [0.02, 0.45, 0.5], pole: [0.3, 1, -0.4], hand: 'fist'}};
	const im1 = yol(t, [[at('takip'), 300, 1380], [at('takip') + 0.7, 300, 1380], [at('takip') + 1.35, 735, 1100]]);
	const E = at('engel');
	const im2 = yol(t, [[E, 735, 1100], [E + 0.4, 735, 1100], [E + 1.0, 330, 1064], [E + 2.6, 330, 1064], [E + 3.6, 420, 1220]]);
	const T = at('tik');
	const im3 = yol(t, [[T, 420, 1220], [T + 0.42, 216, 990]]);
	const kapak = easeOut(range(t, at('ac') + 0.25, at('ac') + 0.85));
	const elAc: Pose = {...TABAN, lean: 5, head: {pitch: 9}, r: {h: [-0.2, 0.62, 0.7], pole: [1, 0.6, -0.2], hand: 'relaxed'}, l: {h: [-0.2, 0.62, 0.7], pole: [1, 0.6, -0.2], hand: 'relaxed'}};
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{shot('kapi', 'ac') ? (
				<AbsoluteFill style={{transform: `scale(${1.02 + 0.16 * easeInOut(range(t, 0.7, 2.5))})`, transformOrigin: '540px 720px'}}>
					<Kapi a={1 - kapan} />
					<Person c={KEREM_DIS} pose={{...lerpPose(kos, yaslan, giris), shrug: 4 * (0.5 + 0.5 * nef) * giris, head: {pitch: 4 - 5 * giris, yaw: 14 * s01(t, 1.15) - 26 * s01(t, 1.6), roll: 0}}} expr={{...NEFES, look: [1.4 * s01(t, 1.1) - 2.8 * s01(t, 1.55), 0]}} talk={0.24 + 0.16 * nef} blink={goz(t, 0.7, 1.55)} view={6 * (1 - giris)} x={540 + 60 * (1 - giris)} y={560 - 6 * nef + 20 * (1 - giris)} s={1.62 - 0.1 * (1 - giris)} />
					<AbsoluteFill style={{background: 'linear-gradient(rgba(30,40,80,.12), rgba(10,14,34,.3))'}} />
				</AbsoluteFill>
			) : null}
			{shot('ac', 'takip') ? <MasaOn f={f} c={KEREM_DIS} pose={{...elAc, shrug: 3 * (0.5 + 0.5 * nef)}} expr={{...NEFES, eyeOpen: 1, look: [0, 1.2]}} talk={0.16 + 0.12 * nef} kapak={kapak} isik={s01(t, at('ac') + 0.75, 0.15)} parmak={t < at('ac') + 1.0 ? [-150, 150] : []} saat={18.9} push={1 + 0.05 * range(t, at('ac'), at('takip'))} /> : null}
			{shot('takip', 'yuz1') ? <Ekran5 f={f} z={1 + 0.07 * easeInOut(range(t, at('takip'), at('yuz1')))}><TakipKart f={f} ustu={s01(t, at('takip') + 1.2, 0.1)} /><Imlec {...im1} /></Ekran5> : null}
			{shot('yuz1', 'engel') ? <Yuz f={f} c={KEREM_DIS} pose={{...TABAN, head: {pitch: 5 - 3 * s01(t, 6.5), roll: -2}, shrug: 1.5 * (0.5 + 0.5 * nef)}} expr={KARARLI} talk={kt} blink={goz(t, 7.75)} push={1 + 0.05 * range(t, 6.3, 8)} saat={18.9} /> : null}
			{shot('engel', 'yuz2') ? (
				<Ekran5 f={f} z={1.02 + 0.05 * easeInOut(range(t, E + 1.6, E + 4.9))}>
					<TakipKart f={f} ustu={1} />
					{t < E + 1.45 ? <EngelSoru f={f} k={range(t, E + 0.1, E + 0.3)} ustu={s01(t, E + 0.95, 0.1)} bas={t > E + 1.2 ? 1 : 0} /> : <RobotKutu f={f} k={range(t, E + 1.45, E + 1.65)} />}
					<Imlec {...im2} bas={t < E + 0.3 ? range(t, E - 0.02, E + 0.3) : t < E + 1.6 ? range(t, E + 1.15, E + 1.5) : 0} />
				</Ekran5>
			) : null}
			{shot('yuz2', 'tik') ? <Yuz f={f} c={KEREM_DIS} pose={{...TABAN, head: {pitch: 2, yaw: -4, roll: 4 * s01(t, 13.1)}}} expr={HAVALI} talk={kt} blink={goz(t, 13.05)} push={1.03 + 0.03 * range(t, 12.9, 14.3)} saat={18.9} /> : null}
			{shot('tik', 'baslik') ? <Ekran5 f={f} z={1.07 + 0.16 * easeInOut(range(t, T, T + 1.2))} origin="330px 990px"><TakipKart f={f} /><RobotKutu f={f} don={t > T + 0.62 ? 1 : 0} /><Imlec {...im3} bas={range(t, T + 0.45, T + 0.8)} /></Ekran5> : null}
			{f >= B5S1.tik + 20 ? <Sequence from={B5S1.baslik}><TitleCard ep={5} title="Robot Değilim" /></Sequence> : null}
			{f < B5S1.baslik ? <Grade vignette={0.35} /> : null}
			<Subtitle lines={L} f={f} bottom={330} cuts={Object.values(B5S1)} />
			<DialogAudio lines={L} />
			<Bed dir="ev-genci-1/sfx" src="kapi-acilis.mp3" from={0.05} to={1.2} v={0.4} fout={0.3} />
		</AbsoluteFill>
	);
};
