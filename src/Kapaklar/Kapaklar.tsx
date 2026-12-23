// Profil ızgarası kapakları (1080×1920). Yazı ve yüzler orta karede: y 420–1500.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SMIRK} from '../BlindSpot/Hooks';
import {Kitchen, Txt} from '../Bread/Hooks';
import {EXPRESSIONS} from '../Cast/characters';
import {CAN, MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {HOCA} from '../Butcher/cast';
import {Leek, Market} from '../Butcher/Hooks';
import {Actor, Layer} from '../EvGenci/props';
import {SANS} from '../Kit/Look';

const Fade: React.FC<{c: string}> = ({c}) => (
	<AbsoluteFill style={{background: `linear-gradient(180deg, rgba(${c},0.62) 0%, rgba(${c},0.95) 21%, rgba(${c},0.96) 34%, rgba(${c},0.75) 40%, rgba(${c},0) 52%, rgba(${c},0) 78%, rgba(${c},0.6) 100%)`}} />
);
const Q: React.FC<{x: number; y: number; size: number; rot?: number}> = ({x, y, size, rot = 0}) => (
	<text x={x} y={y} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={size} fill="#ffd23f" stroke="#1b120c" strokeWidth={size * 0.1} paintOrder="stroke" strokeLinejoin="round" transform={`rotate(${rot} ${x} ${y})`}>?</text>
);

/** 24 Aralık · kör nokta: Mert tek gözünü kapatmış, Can'ın başının yeri boş */
export const KapakKorNokta: React.FC = () => {
	resetIds();
	const mAt = {x: 300, y: 800, s: 3.3};
	const cAt = {x: 795, y: 800, s: 3.1};
	const M = reach(MERT, mAt, {...POSES.ayakta, view: 16, head: {yaw: 6, roll: -4}}, {
		l: {p: [600, 1370], z: 120, hand: 'point', pole: [0.6, 1, -0.3], dir: [0.35, -0.6, 0.6]},
	});
	return (
		<AbsoluteFill style={{background: '#caa179'}}>
			<Kitchen blur={12} />
			<Actor c={CAN} pose={{...POSES.ayakta, view: -10}} expr={EXPRESSIONS[0]} headA={0} x={cAt.x} y={cAt.y} s={cAt.s} />
			<Fade c="40,18,8" />
			<Layer>
				<ellipse cx={795} cy={955} rx={122} ry={158} fill="rgba(255,250,235,0.35)" stroke="#fff" strokeWidth={13} strokeDasharray="34 22" strokeLinecap="round" />
				<Q x={795} y={1030} size={215} />
			</Layer>
			<Actor c={MERT} pose={M.pose} expr={{...SMIRK, look: [1.8, 0]}} wink={{r: 1}} x={mAt.x} y={mAt.y} s={mAt.s} rim="rgba(255,225,180,0.6)" />
			<Txt top={446} a="KAFASI" b="NEREDE?" size={164} />
		</AbsoluteFill>
	);
};

/** 25 Aralık · otobüsteki kasap: tanıdık adam ve onu çıkaramayan Mert (kasap bilerek yok, sürprizi bozar) */
export const KapakKasap: React.FC = () => {
	resetIds();
	const hAt = {x: 720, y: 790, s: 3.45};
	const mAt = {x: 235, y: 890, s: 2.8};
	const H = reach(HOCA, hAt, {...POSES.ayakta, view: -10, head: {yaw: 2, roll: 4}}, {
		l: {p: [925, 1410], z: 120, hand: 'fist', pole: [1, 0.6, -0.3]},
	});
	return (
		<AbsoluteFill style={{background: '#e9e2cf'}}>
			<Market kasap={false} blur={12} />
			<Layer blur={12}><rect x={200} y={432} width={700} height={424} fill="#f3ecda" /></Layer>
			<Fade c="14,38,30" />
			<Actor c={HOCA} pose={H.pose} expr={{...EXPRESSIONS[1], look: [0, 0]}} x={hAt.x} y={hAt.y} s={hAt.s} />
			<Layer><Leek x={H.l[0]} y={H.l[1]} s={0.92} rot={-3} /></Layer>
			<Actor c={MERT} pose={{...POSES.ayakta, view: 24, head: {yaw: 10, roll: -3}, shrug: 6}} expr={{name: 'Kim bu', eyeOpen: 1.25, look: [2.2, 0], brows: [-7, -2, 2, 0], mouth: 'side'}} x={mAt.x} y={mAt.y} s={mAt.s} />
			<Layer><Q x={432} y={965} size={190} rot={8} /></Layer>
			<Txt top={446} a="BU ADAM" b="KİMDİ?" size={164} />
		</AbsoluteFill>
	);
};
