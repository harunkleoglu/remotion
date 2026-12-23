// Ev Genci Kerem · Bölüm 3 · Sahne 1 "İlham verici düşüş".
// 1.1 iş·ağ videosu: Berk merdivenden yuvarlanır, yerde poz verir: "Bugün merdivenden düştüm. Ve bu bana… liderliği öğretti."
// 1.2 balkon: Kerem, omzunda damlayan çorap: "…Geçmiş olsun?" · 1.3 logo kartı (Bölüm 3)
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Bed} from '../BlindSpot/Reel';
import {Expression} from '../Cast/characters';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {KeremBalkon, Post, POSTS, PUZZLED, SCROLL, VideoDusus} from './b3common';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeInOut, easeOut, range, smooth01, Sparkle, W, H} from './props';
import {DEADPAN, TitleCard} from './Sahne2';

const LAND = 1.02;
const G = 1.6 - 0.96; // ses dosyası → sahne kayması
export const B3S1_LINES: Line[] = [
	{who: 'girisimci', ep: 3, from: 0.94, to: 2.74, at: 0.94 + G, text: 'Bugün merdivenden düştüm.'},
	{who: 'girisimci', ep: 3, from: 3.33, to: 5.86, at: 3.33 + G, text: 'Ve bu bana… liderliği öğretti.'},
	{who: 'kerem', ep: 3, from: 0.04, to: 1.14, at: 8.75, text: '…Geçmiş olsun?'},
];
const L = B3S1_LINES;
const fr = (s: number) => Math.round(s * 30);
export const B3S1 = {video: 0, balkon: fr(lineEnd(L[1]) + 1.05), kart: fr(lineEnd(L[2]) + 1.15), son: fr(lineEnd(L[2]) + 1.15 + 2.3)};
export const B3SAHNE1_FRAMES = B3S1.son;
const DIR = 'ev-genci-3/sfx';

const UP: Pose = {...SCROLL, id: 'k-bakar', name: 'Başını kaldırır', head: {pitch: 3, yaw: -6, roll: 5}};
const POLITE: Expression = {...PUZZLED, name: 'Geçmiş olsun', eyeOpen: 1.05, look: [-0.4, 1.2], brows: [-7, -3, 1.6, -1.5], mouth: 'neutral'};

export const B3Sahne1: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const at2 = B3S1.balkon / 30;
	const liderlik = L[1].at + (4.5 - 3.33);
	const show = smooth01(range(t, liderlik - 0.25, liderlik + 0.15)) * (1 - smooth01(range(t, lineEnd(L[1]) + 0.05, lineEnd(L[1]) + 0.4)));
	const wt = lineEnd(L[1]) + 0.25;
	const wink = smooth01(range(t, wt, wt + 0.08)) * (1 - smooth01(range(t, wt + 0.24, wt + 0.34)));
	const cnt = Math.round(12408 * easeInOut(range(t, L[1].at + 0.2, lineEnd(L[1]) + 0.35)));
	// Kerem: ekrana bakar → söyler → başını yavaşça kaldırıp kameraya bakar
	const lift = smooth01(range(t, lineEnd(L[2]) + 0.25, lineEnd(L[2]) + 0.6));
	const kExpr = t < L[2].at - 0.1 ? PUZZLED : lift < 0.5 ? POLITE : {...DEADPAN, look: [0, 0] as [number, number]};
	const kb = (a: number) => t >= a && t < a + 0.13;
	const nod = Math.sin(range(t, L[2].at, lineEnd(L[2])) * Math.PI) * 4;
	const kPose = lerpPose({...SCROLL, head: {...SCROLL.head, pitch: 15 + nod, roll: 2 + 2.5 * smooth01(range(t, at2 + 0.5, at2 + 1))}}, UP, lift);
	return (
		<AbsoluteFill style={{background: f < B3S1.kart ? '#000' : '#f1ead9'}}>
			{f < B3S1.balkon ? (
				<Post {...POSTS.dusus} count={cnt} countA={smooth01(range(t, L[1].at, L[1].at + 0.25))}>
					<VideoDusus f={f} t={t} land={LAND} show={show} wink={wink} talk={talkAt(L, 'girisimci', f)} blink={(t > 3.45 && t < 3.58) ? 1 : 0} push={1 + 0.1 * easeInOut(range(t, 0.8, at2))} />
					<svg width={W} height={H} style={{position: 'absolute'}}>
						<Sparkle x={352} y={1106} r={40 * Math.sin(range(t, wt + 0.2, wt + 0.6) * Math.PI)} a={t > wt + 0.2 && t < wt + 0.6 ? 1 : 0} />
					</svg>
				</Post>
			) : null}
			{f >= B3S1.balkon && f < B3S1.kart + 16 ? (
				<AbsoluteFill style={{transform: `scale(${1.02 + 0.09 * easeOut(range(t, at2, B3S1.kart / 30))})`, transformOrigin: '540px 860px'}}>
					<KeremBalkon f={f} pose={kPose} expr={kExpr} talk={talkAt(L, 'kerem', f)} blink={kb(at2 + 0.55) || kb(at2 + 0.8) || kb(lineEnd(L[2]) + 0.35) ? 1 : 0} />
				</AbsoluteFill>
			) : null}
			{f < B3S1.kart + 16 ? <Grade vignette={f < B3S1.balkon ? 0.15 : 0.45} /> : null}
			<Sequence from={B3S1.kart}>
				<TitleCard ep={3} title="İlham Verici Düşüş" />
			</Sequence>
			{f < B3S1.kart ? <Subtitle lines={L} f={f} bottom={330} /> : null}
			<DialogAudio lines={L} />
			<Bed dir={DIR} src="dusus.mp3" from={0} to={1.9} skip={0.5} v={0.8} />
			<Bed dir={DIR} src="ilham.mp3" from={LAND + 0.3} to={at2} v={0.2} fin={0.25} fout={0.05} />
			<Bed dir={DIR} src="plak.mp3" skip={0.25} from={at2 - 0.05} to={at2 + 0.7} v={0.32} />
			<Bed dir={DIR} src="balkon.mp3" from={at2 + 0.15} to={B3S1.kart / 30 + 0.3} v={0.55} fin={0.4} fout={0.3} />
			<Bed dir={DIR} src="kart-imza.mp3" from={B3S1.kart / 30} to={B3S1.kart / 30 + 2.3} v={0.8} />
		</AbsoluteFill>
	);
};
