// Ev Genci Kerem · Bölüm 3 · Sahne 2 "Akış": Kerem iş·ağ'da kaydırır.
// 2.1 Levent arabada ağlar, "Benim için." der demez gülümser · 2.2 Guru buz küvetinde; fısıltıyla yardım ister
// 2.3 Tolga'nın oğlu arabayı yer · 2.4 Emre'nin "yeni yolculuğu" ve Kerem'in sönen gülümsemesi
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bed} from '../BlindSpot/Reel';
import {Expression} from '../Cast/characters';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {FROZEN, KeremBalkon, Post, POSTS, PROUD, PUZZLED, SCROLL, SOB, VideoAraba, VideoBuz, VideoEmre, Yazili} from './b3common';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeInOut, easeOut, H, range, smooth01} from './props';
import {DROPPED} from './Sahne6';

const lv = 0.3 - 0.14; // Levent: dosya → sahne
const gr = 6.35 - 0.14; // Guru
export const B3S2_LINES: Line[] = [
	{who: 'yonetici', ep: 3, from: 0.14, to: 2.8, at: 0.14 + lv, text: 'Bugün ekibimin yarısını işten çıkardım.'},
	{who: 'yonetici', ep: 3, from: 3.0, to: 3.88, at: 3.0 + lv, text: 'Çok zordu…'},
	{who: 'yonetici', ep: 3, from: 4.46, to: 5.24, at: 4.46 + lv, text: 'Benim için.'},
	{who: 'guru', ep: 3, from: 0.14, to: 2.2, at: 0.14 + gr, text: 'Siz uyurken ben çalışıyordum.'},
	{who: 'guru', ep: 3, from: 2.22, to: 4.05, at: 2.22 + gr, text: 'Siz uyanınca da çalışıyordum.'},
	{who: 'guru', ep: 3, from: 4.06, to: 5.32, at: 4.06 + gr, text: 'Üç gündür uyumadım.'},
	{who: 'guru', ep: 3, from: 6.85, to: 8.15, at: 12.35, text: 'Lütfen yardım edin.', gain: 1.7},
	{who: 'kerem', ep: 3, from: 2.64, to: 4.14, at: 17.05, text: 'Çocuk arabayı yiyor ya.'},
	{who: 'emre', ep: 3, from: 0.12, to: 3.42, at: 19.35, text: 'Yeni yolculuğuma başladığımı duyurmaktan gurur duyarım!'},
	{who: 'kerem', ep: 3, from: 5.28, to: 6.1, at: 24.2, text: 'Emre…'},
	{who: 'kerem', ep: 3, from: 6.24, to: 8.1, at: 25.16, text: 'Sen sınavda benden kopya çekiyordun.'},
];
const L = B3S2_LINES;
const fr = (s: number) => Math.round(s * 30);
/** kesme / kaydırma anları (sn) */
const T = {buz: 6.05, yazi: 14.1, kerem1: 16.75, emre: 19.05, kerem2: 23.15, son: lineEnd(L[10]) + 0.95};
export const B3SAHNE2_FRAMES = fr(T.son);
const DIR = 'ev-genci-3/sfx';

/** Akışta kaydırma: yeni gönderi alttan gelir, eskisi yukarı çıkar */
const SW = 0.3;
const swipe = (t: number, at: number) => easeInOut(range(t, at, at + SW));

const NICE: Expression = {name: 'Aa Emre', eyeOpen: 1.12, look: [-0.5, 1.3], brows: [-4, -4, 1.4, -0.6], mouth: 'smile'};
const SOFT: Expression = {...DROPPED, name: 'Kırgın', look: [-0.6, 1.4]};
const PLEAD: Expression = {...FROZEN, name: 'Yardım', eyeOpen: 1.5, brows: [-7, -7, 0.5, -5.5], mouth: 'neutral'};

const Kerem: React.FC<{f: number; expr: Expression; talk: number; blink: boolean; z: number; pose: Pose}> = ({f, expr, talk, blink, z, pose}) => (
	<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 700px'}}>
		<KeremBalkon f={f} pose={pose} expr={expr} talk={talk} blink={blink ? 1 : 0} />
	</AbsoluteFill>
);

export const B3Sahne2: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const count = (n: number, a: number, b: number) => Math.round(n * easeInOut(range(t, a, b)));
	const kb = (a: number) => t >= a && t < a + 0.13;
	const slide = (y: number, node: React.ReactNode) => <AbsoluteFill style={{transform: `translateY(${y}px)`}}>{node}</AbsoluteFill>;

	const s1 = swipe(t, T.buz);
	const s2 = swipe(t, T.yazi);
	// 2.1 "Benim için."den sonra ağlama bir anda biter
	const done = t > lineEnd(L[2]) + 0.12;
	// 2.2 fısıltı: kamera bir anda yaklaşır
	const near = easeOut(range(t, L[6].at - 0.45, L[6].at - 0.15));
	// 2.4 gülümseme söner
	const fall = smooth01(range(t, T.kerem2 + 0.45, T.kerem2 + 0.95));
	const sigh = smooth01(range(t, lineEnd(L[10]) + 0.1, lineEnd(L[10]) + 0.6));
	const headBob = (a: number) => ({...SCROLL, head: {pitch: 15 + Math.sin(t * 2.2) * 1.2 + a, yaw: 7, roll: 2 + Math.sin(t * 1.5) * 1.2}});
	const chew = smooth01(range(t, L[7].at + 0.1, L[7].at + 0.5));

	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			{t < T.buz + SW ? slide(-H * s1, (
				<Post {...POSTS.araba} count={count(31077, L[1].at, L[2].at + 0.9)} countA={smooth01(range(t, L[1].at - 0.2, L[1].at))}>
					<VideoAraba f={f} talk={talkAt(L, 'yonetici', f)} expr={done ? PROUD : SOB} blink={kb(1.7) || kb(lineEnd(L[2]) + 0.05) ? 1 : 0} tear={done ? 1.25 : 0.15 + 0.95 * range(t, 0.2, 4.6)} push={1 + 0.13 * easeInOut(range(t, 0.2, L[2].at + 0.4))} />
				</Post>
			)) : null}
			{t >= T.buz && t < T.yazi + SW ? slide(H * (1 - s1) - H * s2, (
				<Post {...POSTS.buz} count={count(27650, L[4].at, lineEnd(L[5]))} countA={smooth01(range(t, L[4].at - 0.2, L[4].at)) * (1 - near)}>
					<VideoBuz f={f} talk={talkAt(L, 'guru', f)} expr={near > 0.3 ? PLEAD : FROZEN} blink={kb(8.4) || kb(11.2) || kb(13.7) ? 1 : 0} push={1 + 0.07 * easeInOut(range(t, T.buz + SW, L[5].at)) + 0.5 * near} />
				</Post>
			)) : null}
			{t >= T.yazi && t < T.kerem1 ? slide(H * (1 - s2), <Yazili f={f} push={1 + 0.1 * easeInOut(range(t, T.yazi + 1.1, T.kerem1))} />) : null}
			{t >= T.kerem1 && t < T.emre ? (
				<Kerem f={f} z={1.3 + 0.05 * range(t, T.kerem1, T.emre)} pose={headBob(-3 * chew)} expr={chew > 0.5 ? {...PUZZLED, eyeOpen: 1.12, brows: [-7, -4, 1.6, -1], mouth: 'neutral'} : PUZZLED} talk={talkAt(L, 'kerem', f)} blink={kb(T.kerem1 + 0.12) || kb(lineEnd(L[7]) + 0.12)} />
			) : null}
			{t >= T.emre && t < T.kerem2 ? (
				<Post {...POSTS.emre} sticker="YENİ YOLCULUK!" count={count(214, L[8].at + 1.2, lineEnd(L[8]))} countA={smooth01(range(t, L[8].at + 1, L[8].at + 1.2))}>
					<VideoEmre f={f} talk={talkAt(L, 'emre', f)} blink={kb(20.3) || kb(22.2) ? 1 : 0} push={1 + 0.05 * easeInOut(range(t, T.emre, T.kerem2))} />
				</Post>
			) : null}
			{t >= T.kerem2 ? (
				<Kerem f={f} z={1.34 + 0.12 * easeInOut(range(t, T.kerem2, T.son))} pose={lerpPose(headBob(0), {...headBob(5), lean: 5, shrug: -3}, Math.max(0.5 * fall, sigh))} expr={fall < 0.5 ? NICE : SOFT} talk={talkAt(L, 'kerem', f)} blink={kb(T.kerem2 + 0.62) || kb(25.0) || kb(lineEnd(L[10]) + 0.35)} />
			) : null}
			<Grade vignette={0.25} />
			<Subtitle lines={L} f={f} bottom={t >= T.emre && t < T.kerem2 ? 250 : 330} />
			<DialogAudio lines={L} />
			<Bed dir={DIR} src="ilham.mp3" from={0} to={T.buz + 0.1} skip={6.2} v={0.17} fin={0.06} fout={0.12} />
			<Bed dir={DIR} src="epik.mp3" from={T.buz + 0.1} to={lineEnd(L[5]) + 0.35} v={0.13} fin={0.05} fout={0.12} />
			<Bed dir={DIR} src="buz.mp3" from={lineEnd(L[5]) + 0.3} to={T.yazi} skip={0.1} v={0.12} fin={0.1} fout={0.2} />
			{[T.buz, T.yazi].map((a) => <Bed key={a} dir={DIR} src="kaydirma.mp3" from={a - 0.03} to={a + 0.45} v={0.7} fout={0.15} />)}
			<Bed dir={DIR} src="ilham.mp3" from={T.yazi + 0.25} to={T.kerem1} skip={13} v={0.24} fin={0.2} fout={0.05} />
			<Bed dir={DIR} src="balkon.mp3" from={T.kerem1} to={T.emre} v={0.45} fin={0.05} fout={0.05} />
			<Bed dir={DIR} src="ilham.mp3" from={T.emre} to={T.kerem2 + 0.9} skip={0} v={0.17} fin={0.05} fout={0.8} />
			<Bed dir={DIR} src="balkon.mp3" from={T.kerem2} to={T.son} skip={2.5} v={0.45} fin={0.3} fout={0.12} />
		</AbsoluteFill>
	);
};
