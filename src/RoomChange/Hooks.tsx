// "Odada ne değişti?" · kapı 2: üç kanca için ilk kare taslakları.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Txt} from '../Bread/Hooks';
import {Expression} from '../Cast/characters';
import {CAN} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, Layer} from '../EvGenci/props';
import {SANS} from '../Kit/Look';
import {Bardak, Bilye, mertCeket, Oda, OnMasa} from './parts';

const SINSI: Expression = {name: 'Sinsi', eyeOpen: 0.78, look: [0, 0], brows: [2, -6, -1, 2], mouth: 'smile'};
const MASUM: Expression = {name: 'Masum', eyeOpen: 1.05, look: [0, 0], brows: [-5, -5, 1, -1], mouth: 'smile'};
const YAKALANDI: Expression = {name: 'Yakalandı', eyeOpen: 1.3, look: [0, 0], brows: [-6, -6, 2, -2], mouth: 'side'};
const Ust = <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,20,30,0.9) 0%, rgba(8,20,30,0.6) 20%, rgba(0,0,0,0) 34%)'}} />;
const AT = {x: 540, y: 610, s: 1.95};
/** Kollar masanın önünde: gövde sütunu (x0…x1) dışında kalan parça ikinci kez, masanın üstüne çizilir */
const KolOnde: React.FC<{y: number; x0: number; x1: number; children: React.ReactNode}> = ({y, x0, x1, children}) => (
	<>{[`0px ${y}px, ${x0}px ${y}px, ${x0}px 1920px, 0px 1920px`, `${x1}px ${y}px, 1080px ${y}px, 1080px 1920px, ${x1}px 1920px`].map((p) => <AbsoluteFill key={p} style={{clipPath: `polygon(${p})`}}>{children}</AbsoluteFill>)}</>
);
const GOLGE = 'drop-shadow(0 16px 10px rgba(4,20,12,.45))';

/** A · yalnız oyun: Mert bardağı kaldırmış, bilye ortada (oda hiç anılmaz) */
export const OdaKancaA: React.FC = () => {
	resetIds();
	const M = reach(mertCeket(), AT, {...POSES.ayakta, view: 0, lean: 8, head: {pitch: 5, roll: -4}}, {
		r: {p: [222, 1384], z: 150, hand: 'open', pole: [1, 0.2, -0.4], dir: [0.35, 0.75, 0.6]}, l: {p: [872, 1256], z: 150, hand: 'open', pole: [1, 0.2, -0.4], dir: [0.1, 0.8, 0.6]},
	});
	const mert = <Actor c={mertCeket()} pose={M.pose} expr={SINSI} x={AT.x} y={AT.y} s={AT.s} />;
	return (
		<AbsoluteFill>
			<Oda />
			{mert}
			<Layer><OnMasa y={1330} /></Layer>
			<Layer filter={GOLGE}><Bardak x={222} y={1610} s={1.1} /><Bardak x={540} y={1610} s={1.1} /></Layer>
			<Layer><Bilye x={850} y={1572} r={48} /></Layer>
			<Layer filter={GOLGE}><Bardak x={M.l[0] + 26} y={M.l[1] + 226} s={1.1} rot={-9} /></Layer>
			<KolOnde y={1200} x0={385} x1={695}>{mert}</KolOnde>
			{Ust}<Txt top={210} a="BİLYEDEN" b="GÖZÜNÜ AYIRMA" size={116} />
		</AbsoluteFill>
	);
};
/** B · Mert masum masum bakarken Can arkadan tabloyu kaçırıyor */
export const OdaKancaB: React.FC = () => {
	resetIds();
	const a = {x: 345, y: 720, s: 1.9};
	const M = reach(mertCeket(), a, {...POSES.ayakta, view: 6, head: {pitch: 2, roll: 5}}, {
		r: {p: [150, 1404], z: 150, hand: 'open', pole: [1, 0.2, -0.4], dir: [0.3, 0.75, 0.6]}, l: {p: [545, 1404], z: 150, hand: 'open', pole: [1, 0.2, -0.4], dir: [0.3, 0.75, 0.6]},
	});
	const mert = <Actor c={mertCeket()} pose={M.pose} expr={MASUM} x={a.x} y={a.y} s={a.s} />;
	const c = {x: 830, y: 690, s: 1.35};
	const C = reach(CAN, c, {...POSES.ayakta, view: 20, lean: 8, head: {yaw: -26, pitch: 4}, shrug: 5}, {
		r: {p: [742, 1040], z: 90, hand: 'fist', pole: [1, 0.6, -0.3]}, l: {p: [985, 1040], z: 90, hand: 'fist', pole: [1, 0.6, -0.3]},
	});
	return (
		<AbsoluteFill>
			<Oda d={{perde: 1, tablo: 1}} />
			<Actor c={CAN} pose={C.pose} expr={YAKALANDI} x={c.x} y={c.y} s={c.s} />
			<Layer><g transform={`translate(${(C.r[0] + C.l[0]) / 2} ${(C.r[1] + C.l[1]) / 2 + 22}) rotate(-4)`}><rect x={-112} y={-70} width={224} height={190} fill="#5a3b27" /><rect x={-96} y={-54} width={192} height={158} fill="#ffd9a0" /><circle cx={50} cy={-18} r={18} fill="#ef7d4a" /><rect x={-96} y={58} width={192} height={46} fill="#3b86a8" /><path d="M-46 62 H30 L14 84 H-32 Z" fill="#7a3b26" /><path d="M-8 54 V-34 L-54 54 Z" fill="#fff" /><path d="M0 54 V-18 L34 54 Z" fill="#e8534a" /></g></Layer>
			{/* parmaklar çerçevenin önünde */}
			{[C.r, C.l].map((h, i) => <AbsoluteFill key={i} style={{clipPath: `ellipse(30px 40px at ${h[0] + (i ? 8 : -8)}px ${h[1] + 4}px)`}}><Actor c={CAN} pose={C.pose} expr={YAKALANDI} x={c.x} y={c.y} s={c.s} /></AbsoluteFill>)}
			{mert}
			<Layer><OnMasa y={1350} /></Layer>
			<Layer filter={GOLGE}><Bardak x={150} y={1630} s={1.1} /><Bardak x={545} y={1630} s={1.1} /><Bardak x={890} y={1630} s={1.1} /></Layer>
			<KolOnde y={1300} x0={188} x1={502}>{mert}</KolOnde>
			{Ust}<Txt top={210} a="ŞU AN BİR ŞEY" b="DEĞİŞİYOR" size={122} />
		</AbsoluteFill>
	);
};
/** C · odayı ezberle: geri sayım */
export const OdaKancaC: React.FC = () => {
	resetIds();
	const a = {x: 545, y: 660, s: 1.75};
	const M = reach(mertCeket(), a, {...POSES.ayakta, view: 0, head: {pitch: 0, roll: -3}}, {
		r: {p: [215, 1130], z: 90, hand: 'open', pole: [0.4, 1, -0.4], dir: [0.8, -0.3, 0.3], palm: [0, -0.7, 0.7]}, l: {p: [875, 1130], z: 90, hand: 'open', pole: [0.4, 1, -0.4], dir: [0.8, -0.3, 0.3], palm: [0, -0.7, 0.7]},
	});
	return (
		<AbsoluteFill>
			<Oda />
			<Actor c={mertCeket()} pose={M.pose} expr={MASUM} x={a.x} y={a.y} s={a.s} />
			<Layer>
				<circle cx={540} cy={1430} r={150} fill="#0d1f2b" opacity={0.92} /><circle cx={540} cy={1430} r={128} fill="none" stroke="#ffffff" strokeOpacity={0.2} strokeWidth={20} /><path d="M540 1302 A128 128 0 1 1 412 1430" fill="none" stroke="#ffd23f" strokeWidth={20} strokeLinecap="round" />
				<text x={540} y={1488} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={160} fill="#fff">3</text>
			</Layer>
			{Ust}<Txt top={210} a="BU ODAYI" b="EZBERLE" size={140} />
		</AbsoluteFill>
	);
};
