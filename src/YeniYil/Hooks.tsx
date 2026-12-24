// Kapı 2: üç kanca için ilk kare taslakları.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Txt} from '../Bread/Hooks';
import {Expression} from '../Cast/characters';
import {resetIds} from '../Cast/paint';
import {POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, Layer} from '../EvGenci/props';
import {Agac, Isiklar, KutuArka, KutuOn, MERT_KIS, Salon, Yaprak} from './parts';

export const YINE: Expression = {name: 'Yine mi', eyeOpen: 1.3, look: [2, 1], brows: [-7, -4, 2, -2], mouth: 'o'};
const BOS: Expression = {name: 'Nereye gitti', eyeOpen: 1.25, look: [0.4, 1.4], brows: [-6, -6, 2, -3], mouth: 'side'};
const HUZUN: Expression = {name: 'Buruk', eyeOpen: 0.9, look: [2, -0.6], brows: [-3, -3, 1, -4], mouth: 'side'};
const Shade = <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(16,14,30,0.88) 0%, rgba(16,14,30,0.55) 22%, rgba(0,0,0,0) 36%)'}} />;
const Ust: React.FC<{f: number}> = ({f}) => <Layer><Isiklar x0={-20} y0={60} x1={560} y1={50} n={8} f={f} r={13} /><Isiklar x0={540} y0={50} x1={1100} y1={70} n={8} f={f + 20} r={13} /></Layer>;

/** A · ağaç kutuya daha yeni girmişti, yine çıkıyor */
export const YilKancaA: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const at = {x: 290, y: 600, s: 2.2};
	const M = reach(MERT_KIS, at, {...POSES.ayakta, view: 24, head: {yaw: 12, pitch: 2, roll: -4}, shrug: 7}, {
		l: {p: [545, 1105], z: 110, hand: 'open', pole: [0.8, 1, -0.3], dir: [0.3, -0.9, 0.2]}, r: {p: [100, 1120], z: 110, hand: 'open', pole: [1, 0.6, -0.3], dir: [0.2, -0.9, 0.2]},
	});
	return (
		<AbsoluteFill>
			<Salon f={f} />
			<Actor c={MERT_KIS} pose={M.pose} expr={YINE} x={at.x} y={at.y} s={at.s} />
			<Layer><KutuArka x={750} y={1450} s={1.08} /><Agac x={752} y={690} s={1.16} rot={5} saksi={false} f={f} sus={[{t: 0.3, u: -0.3, c: '#d8433f'}, {t: 0.5, u: 0.5, c: '#e8b23c'}, {t: 0.62, u: -0.5, c: '#4a8fd0'}, {t: 0.78, u: 0.1, c: '#d8433f'}]} /><KutuOn x={750} y={1450} s={1.08} /></Layer>
			{Shade}<Ust f={f} />
			<Txt top={210} a="YİNE Mİ" b="YILBAŞI?" size={140} />
		</AbsoluteFill>
	);
};
/** B · bir elinde 1 Ocak, öbüründe 31 Aralık; aradaki yıl yok */
export const YilKancaB: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const at = {x: 540, y: 590, s: 2.45};
	const M = reach(MERT_KIS, at, {...POSES.ayakta, view: 0, head: {pitch: 6, roll: 3}, shrug: 6}, {
		r: {p: [215, 1230], z: 120, hand: 'fist', pole: [1, 0.6, -0.3]}, l: {p: [865, 1230], z: 120, hand: 'fist', pole: [1, 0.6, -0.3]},
	});
	return (
		<AbsoluteFill>
			<Salon f={f} blur={9} />
			<Actor c={MERT_KIS} pose={M.pose} expr={BOS} x={at.x} y={at.y} s={at.s} />
			<Layer><Yaprak x={M.r[0] + 8} y={M.r[1] + 175} s={1.35} rot={-5} gun="1" ay="OCAK" alt="Perşembe" /><Yaprak x={M.l[0] - 8} y={M.l[1] + 175} s={1.35} rot={5} gun="31" ay="ARALIK" alt="Perşembe" /></Layer>
			{Shade}<Ust f={f} />
			<Txt top={210} a="ARADAKİ 363 GÜN" b="NEREDE?" size={112} />
		</AbsoluteFill>
	);
};
/** C · neredeyse çıplak ağaç: süs = hatırladığın gün */
export const YilKancaC: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const at = {x: 250, y: 660, s: 2.05};
	const M = reach(MERT_KIS, at, {...POSES.ayakta, view: 34, head: {yaw: 14, pitch: -2}}, {
		l: {p: [500, 1130], z: 120, hand: 'open', pole: [0.8, 1, -0.3], dir: [0.6, -0.6, 0.3]},
	});
	return (
		<AbsoluteFill>
			<Salon f={f} />
			<Layer><Agac x={730} y={590} s={1.42} isik={false} yildiz={false} f={f} sus={[{t: 0.42, u: -0.2, c: '#d8433f'}, {t: 0.74, u: 0.45, c: '#e8b23c'}]} /></Layer>
			<Actor c={MERT_KIS} pose={M.pose} expr={HUZUN} x={at.x} y={at.y} s={at.s} />
			{Shade}<Ust f={f} />
			<Txt top={210} a="BU AĞAÇ" b="SENİN YILIN" size={132} />
		</AbsoluteFill>
	);
};
