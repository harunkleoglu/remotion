// Ev Genci Kerem · Bölüm 4 · Sahne 3 "Eksi iki".
// 3.1 iş hanı, sırttan ikili · 3.2 kapıdaki kâğıt · 3.3 "Hani cam ofis?" · 3.4 Emre bakınır, tavandaki pencereyi gösterir: "Cam var."
// 3.5 pencere yakın: arkası duvar · 3.6 kapı kendiliğinden açılır
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bed} from '../BlindSpot/Reel';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {KEREM_DIS} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, POSES, REST} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {Person} from './b3common';
import {EMRE} from './b3cast';
import {IsHani} from './b4common';
import {Sirt, TYPE} from './B4Sahne4';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeInOut, easeOut, Layer, range, smooth01} from './props';

export const B4S3_LINES: Line[] = [
	{who: 'kerem', ep: 4, from: 11.9, to: 12.84, at: 4.75, text: 'Hani cam ofis?'},
	{who: 'emre', ep: 4, from: 24.72, to: 25.36, at: 7.95, text: 'Cam var.'},
];
const L = B4S3_LINES;
const fr = (s: number) => Math.round(s * 30);
export const B4S3 = {genis: 0, kagit: fr(2.6), kerem: fr(4.4), emre: fr(6.2), pencere: fr(8.95), kapi: fr(10.3), son: fr(14.1)};
export const B4SAHNE3_FRAMES = B4S3.son;
const at = (k: keyof typeof B4S3) => B4S3[k] / 30;

const CAMI: Pose = {id: 'e-cam', name: 'Camı gösterir', head: {yaw: 16, pitch: -12, roll: 3}, r: REST, l: {h: [0.36, -0.66, 0.15], pole: [1, 0.6, -0.2], hand: 'point', dir: [0.12, -1, 0]}};
const HANI: Expression = {...EXPRESSIONS[0], name: 'Hani', eyeOpen: 0.9, look: [2, 0], brows: [-5, 0, 0.6, 0.5]};
const ARA: Expression = {...EXPRESSIONS[0], name: 'Bakınır', eyeOpen: 1.12, look: [0, -1], brows: [-4, -4, 0.6, -2]};

export const B4Sahne3: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const shot = (a: keyof typeof B4S3, b: keyof typeof B4S3) => f >= B4S3[a] && f < B4S3[b];
	const bl = (...a: number[]) => (a.some((x) => t >= x && t < x + 0.13) ? 1 : 0);
	// floresan: yumuşak titreme (sert yanıp sönme yok)
	const n = Math.sin(t * 9) * Math.sin(t * 5.3 + 1) * Math.sin(t * 2.1);
	const lit = 0.86 + 0.14 * n - 0.5 * Math.exp(-((t - 0.9) ** 2) / 0.012) - 0.42 * Math.exp(-((t - 11.2) ** 2) / 0.012);
	const breath = Math.sin(t * 1.8);
	// 3.4
	const lt = t - at('emre');
	const scan = lt < 0.85 ? -20 * Math.sin(range(lt, 0.15, 0.85) * Math.PI) : 22 * smooth01(range(lt, 0.85, 1.2));
	const find = easeOut(range(lt, 1.35, 1.7));
	// 3.6
	const k = t - at('kapi');
	const open = 0.05 + 0.87 * easeInOut(range(k, 0.55, 3.0));
	const toDoor = smooth01(range(k, 0.6, 0.95));
	const step = easeInOut(range(k, 1.5, 2.1));
	return (
		<AbsoluteFill style={{background: '#0a0e0b'}}>
			{shot('genis', 'kagit') ? (
				<AbsoluteFill style={{transform: `scale(${1.02 + 0.06 * easeInOut(range(t, 0, 2.6))})`, transformOrigin: '540px 700px'}}>
					<IsHani f={f} lit={lit} open={0.05} />
					<Person c={KEREM_DIS} pose={{...POSES.ayakta, head: {yaw: 14 - 34 * smooth01(range(t, 1.3, 1.7)), pitch: -6 + breath}}} view={170} x={235} y={860 + breath * 2} s={1.75} />
					<Person c={EMRE} pose={{...POSES.ayakta, head: {yaw: -16 + 28 * smooth01(range(t, 0.7, 1.1)), pitch: -8 - breath}}} view={190} x={845} y={870 - breath * 2} s={1.7} />
				</AbsoluteFill>
			) : null}
			{shot('kagit', 'kerem') ? <AbsoluteFill style={{transform: `scale(${2.15 + 0.16 * easeInOut(range(t, at('kagit'), at('kerem')))}) translateY(210px)`, transformOrigin: '535px 960px'}}><IsHani f={f} lit={lit} open={0.05} /></AbsoluteFill> : null}
			{shot('kerem', 'emre') ? (
				<AbsoluteFill>
					<AbsoluteFill style={{transform: 'scale(1.5) translate(170px, 120px)'}}><IsHani f={f} lit={lit} blur={5} open={0.05} /></AbsoluteFill>
					<Person c={KEREM_DIS} pose={{...POSES.ayakta, head: {yaw: 2 + 14 * smooth01(range(t, at('kerem') + 0.05, at('kerem') + 0.35)), pitch: 2 + breath, roll: 4 * smooth01(range(t, 4.9, 5.2))}}} expr={{...HANI, look: [2 * smooth01(range(t, at('kerem'), at('kerem') + 0.25)), 0]}} talk={talkAt(L, 'kerem', f)} blink={bl(4.5, 5.95)} view={14} shadow={false} x={520} y={600 + breath * 3} s={3.2 + 0.1 * range(t, at('kerem'), at('emre'))} />
				</AbsoluteFill>
			) : null}
			{shot('emre', 'pencere') ? (
				<AbsoluteFill style={{transform: `scale(${1 + 0.05 * easeInOut(range(lt, 0, 2.7))})`, transformOrigin: '760px 500px'}}>
					<AbsoluteFill style={{transform: 'translate(-745px, -50px) scale(1.7)', transformOrigin: '0 0'}}><IsHani f={f} lit={lit} blur={2.5} open={0.05} /></AbsoluteFill>
					<Person c={EMRE} pose={(() => { const p = lerpPose({...POSES.ayakta, id: 'e-ara'}, CAMI, find); return {...p, head: {yaw: scan * (1 - find) + 16 * find * (1 - 1.7 * smooth01(range(t, lineEnd(L[1]) - 0.2, lineEnd(L[1]) + 0.1))), pitch: -9 + 4 * smooth01(range(t, lineEnd(L[1]) - 0.2, lineEnd(L[1]) + 0.1)), roll: 3 * find}}; })()}
						expr={find > 0.5 ? {...EXPRESSIONS[1], eyeOpen: 1.05, look: [lineEnd(L[1]) - 0.1 > t ? 1.6 : -2, 0], brows: [-5, -5, 0.4, -1]} : {...ARA, look: [scan / 12, -1.4]}} talk={talkAt(L, 'emre', f)} blink={bl(at('emre') + 0.82)} view={4} shadow={false} x={390} y={690 + breath * 3} s={2.7} />
				</AbsoluteFill>
			) : null}
			{shot('pencere', 'kapi') ? (
				<AbsoluteFill style={{transform: `scale(${1 + 0.05 * range(t, at('pencere'), at('kapi'))})`}}>
					<AbsoluteFill style={{transform: 'translate(-4145px, -460px) scale(5)', transformOrigin: '0 0'}}><IsHani f={f} lit={lit} open={0.05} /></AbsoluteFill>
					{/* tuğla arasından çıkmış minik ot + örümcek */}
					<Layer><path d={`M640 1100 q${8 + 6 * breath} -60 ${-6 + 10 * breath} -110 M640 1100 q30 -40 ${46 + 8 * breath} -70`} stroke="#6f9a55" strokeWidth={9} fill="none" strokeLinecap="round" /><path d={`M430 762 V${900 + 26 * breath}`} stroke="#e8e8e0" strokeWidth={3} opacity={0.7} /><g transform={`translate(430 ${908 + 26 * breath})`}><path d="M-26 -8 Q-14 -16 0 0 Q14 -16 26 -8 M-28 10 Q-14 0 0 2 Q14 0 28 10" stroke="#1b1b18" strokeWidth={4} fill="none" /><ellipse rx={12} ry={15} fill="#1b1b18" /></g></Layer>
				</AbsoluteFill>
			) : null}
			{f >= B4S3.kapi ? (
				<AbsoluteFill style={{transform: `scale(${1 + 0.22 * easeInOut(range(k, 0.5, 3.8))})`, transformOrigin: '540px 900px'}}>
					<IsHani f={f} lit={lit} open={open} />
					{/* aralanan kapıdan Tayfun'un ofisi görünür */}
					<AbsoluteFill style={{clipPath: `polygon(${330 + 420 * (1 - open)}px 500px, 750px 500px, 750px 1504px, ${330 + 420 * (1 - open)}px 1504px)`}}><AbsoluteFill style={{transform: 'translate(205px, 480px) scale(0.62)', transformOrigin: '0 0'}}><Sirt f={f} pose={TYPE} /></AbsoluteFill></AbsoluteFill>
					<AbsoluteFill style={{background: 'radial-gradient(50% 45% at 55% 52%, rgba(90,225,240,.75), transparent)', opacity: 0.4 * range(open, 0.1, 0.9), mixBlendMode: 'screen'}} />
					<Person c={KEREM_DIS} pose={{...POSES.ayakta, shrug: 0.35 * toDoor, head: {yaw: -34 + 26 * toDoor, pitch: -12 + 11 * toDoor + breath}}} view={170} x={225 - 14 * step} y={860 + 14 * step + breath * 2} s={1.75 + 0.05 * step} />
					<Person c={EMRE} pose={{...POSES.ayakta, shrug: 0.5 * toDoor, head: {yaw: -22 + 32 * toDoor, pitch: -12 + 11 * toDoor - breath}}} view={190} x={855 - 60 * step} y={870 + 18 * step - breath * 2} s={1.7 + 0.06 * step} />
				</AbsoluteFill>
			) : null}
			<Grade vignette={0.4} />
			<Subtitle lines={L} f={f} bottom={330} cuts={Object.values(B4S3)} />
			<DialogAudio lines={L} />
			<Bed dir="ev-genci-4/sfx" src="han.mp3" from={0} to={7.6} v={0.5} fin={0.08} fout={0.4} />
			<Bed dir="ev-genci-4/sfx" src="han.mp3" from={7.2} to={at('son')} skip={0.2} v={0.5} fin={0.4} fout={0.06} />
			<Bed dir="ev-genci-4/sfx" src="gicirti.mp3" from={at('kapi') + 0.5} to={at('kapi') + 3.5} v={0.6} fin={0.03} fout={0.2} />
			<Bed dir="ev-genci-4/sfx" src="pervane.mp3" from={at('kapi') + 1.2} to={at('son')} v={0.35} fin={1.6} fout={0.03} />
		</AbsoluteFill>
	);
};
