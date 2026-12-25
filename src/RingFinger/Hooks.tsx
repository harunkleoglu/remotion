// Kalkmayan yüzük parmağı · kapı 2: üç kanca için ilk kare taslakları.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Txt} from '../Bread/Hooks';
import {Expression} from '../Cast/characters';
import {V2} from '../Cast/geom';
import {CAN, MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, Layer} from '../EvGenci/props';
import {BigHand, DUZ, HandAt, handGeo, KILITLI, Rope} from './hand';

export const ZOR: Expression = {name: 'Zorlanma', eyeOpen: 0.55, look: [-2, 1], brows: [4, 4, -3, 2], mouth: 'side'};
export const BAGIR: Expression = {name: 'Bağırma', eyeOpen: 1.1, look: [-1, 2], brows: [5, 5, -3, 2], mouth: 'o'};
export const KEYIF: Expression = {name: 'Keyif', eyeOpen: 0.6, look: [0, 0.6], brows: [-2, -2, 0.5, 0], mouth: 'smile'};

export const Masa: React.FC<{y: number; wall: string; wall2: string}> = ({y, wall, wall2}) => (
	<>
		<AbsoluteFill style={{background: `radial-gradient(70% 36% at 62% 30%, ${wall2}, ${wall})`}} />
		<Layer>
			<defs><linearGradient id="rf-masa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a5683c" /><stop offset="1" stopColor="#6d3f22" /></linearGradient></defs>
			<rect y={y} width={1080} height={1920 - y} fill="url(#rf-masa)" />
			<rect y={y} width={1080} height={9} fill="#d39a66" />
			{[-3, -2, -1, 0, 1, 2, 3].map((i) => <path key={i} d={`M${540 + i * 210} ${y + 9} L${540 + i * 470} 1920`} stroke="#4f2b15" strokeWidth={4} opacity={0.45} />)}
			{Array.from({length: 16}, (_, i) => { const x = (i * 197) % 1080; const yy = y + 60 + ((i * 131) % (1860 - y)); return <path key={i} d={`M${x} ${yy} q50 -9 120 3`} stroke="#4f2b15" strokeWidth={3} fill="none" opacity={0.25} />; })}
		</Layer>
	</>
);
const Golge: React.FC<{at: HandAt}> = ({at}) => <Layer blur={22} opacity={0.5}><g transform={`translate(${at.L * 0.05} ${at.L * 0.045})`} style={{filter: 'brightness(0)'}}><BigHand {...at} /></g></Layer>;
export const Ust = <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,16,30,0.8) 0%, rgba(10,16,30,0.45) 20%, rgba(0,0,0,0) 34%)'}} />;
export const lerp2 = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** A · Mert dev yüzük parmağına halatla asılıyor, parmak kıpırdamıyor */
export const YuzukKancaA: React.FC = () => {
	resetIds();
	const hand: HandAt = {x: 455, y: 1800, L: 1040, elev: 62, pitch: 8, def: KILITLI, yaw: -3};
	const g = handGeo(hand);
	const tie = g.on(2, 2, 0.35);
	const at = {x: 905, y: 500, s: 0.94};
	const h1: V2 = [775, 760];
	const h2: V2 = [706, 806];
	const M = reach(MERT, at, {...POSES.ayakta, view: -52, lean: -24, head: {pitch: -4, yaw: 8}, legR: {fwd: 0.42, out: 0.05}, legL: {fwd: 0.02, out: 0.05}}, {
		r: {p: h2, z: 40, hand: 'fist', pole: [0.5, 0.8, -0.4]}, l: {p: h1, z: 60, hand: 'fist', pole: [0.5, 0.8, -0.4]},
	});
	const w = g.L * 0.05;
	return (
		<AbsoluteFill>
			<Masa y={900} wall="#1d5f78" wall2="#58b4c4" />
			<Golge at={hand} />
			<Layer><ellipse cx={860} cy={1186} rx={190} ry={22} fill="#2a1206" opacity={0.4} /></Layer>
			<Layer><BigHand {...hand} /></Layer>
			<Layer><Rope d={`M${tie[0]} ${tie[1]} L${M.r[0]} ${M.r[1]} L${M.l[0]} ${M.l[1]} Q${M.l[0] + 90} ${M.l[1] + 60} ${M.l[0] + 70} ${M.l[1] + 330} q0 90 110 80`} w={22} /></Layer>
			<Actor c={MERT} pose={M.pose} expr={ZOR} x={at.x} y={at.y} s={at.s} />
			<Layer>
				<Rope d={`M${lerp2(tie, M.r, 0.02).join(" ")} L${lerp2(tie, M.r, 0.86).join(" ")}`} w={22} />
				{[-20, 0, 20].map((o) => <Rope key={o} d={`M${tie[0] - w} ${tie[1] + o} Q${tie[0] + 4} ${tie[1] + o + 26} ${tie[0] + w} ${tie[1] + o + 6}`} w={20} />)}
				{[[-128, -70, -168, -100], [-96, -120, -120, -164], [-140, -10, -186, -14]].map((q, i) => <path key={i} d={`M${tie[0] + q[0]} ${tie[1] + q[1]} L${tie[0] + q[2]} ${tie[1] + q[3]}`} stroke="#ffe27a" strokeWidth={11} strokeLinecap="round" />)}
			</Layer>
			{Ust}
			<Txt top={190} a="BU PARMAĞIN" b="KİLİTLİ" size={132} />
		</AbsoluteFill>
	);
};

/** B · Mert megafonla bağırıyor; yüzük parmağı kulaklık takmış */
export const YuzukKancaB: React.FC = () => {
	resetIds();
	const hand: HandAt = {x: 440, y: 1830, L: 1100, elev: 66, pitch: 8, def: KILITLI, yaw: -2};
	const g = handGeo(hand);
	const uc = g.on(2, 2, 0.8);
	const at = {x: 800, y: 520, s: 1.5};
	const mega: V2 = [668, 742];
	const M = reach(MERT, at, {...POSES.ayakta, view: -40, lean: 12, head: {pitch: 12, yaw: -8}}, {
		r: {p: [706, 748], z: 100, hand: 'fist', pole: [0.8, 0.7, -0.4]}, l: {p: [960, 1040], z: 40, hand: 'fist', pole: [0.9, 0.5, -0.5]},
	});
	return (
		<AbsoluteFill>
			<Masa y={1130} wall="#7a3327" wall2="#e58a5a" />
			<Actor c={MERT} pose={M.pose} expr={BAGIR} x={at.x} y={at.y} s={at.s} />
			<Layer><rect y={1130} width={1080} height={790} fill="url(#rf-masa)" /><rect y={1130} width={1080} height={9} fill="#d39a66" /></Layer>
			<Golge at={hand} />
			<Layer>
				<BigHand {...hand} />
				{/* megafon */}
				<g transform={`translate(${mega[0]} ${mega[1]}) rotate(118)`}>
					<path d="M-52 -20 L52 -74 L52 74 L-52 20 Z" fill="#f4f1ea" /><path d="M-52 4 L52 26 L52 74 L-52 20 Z" fill="#c9c2b4" />
					<rect x={-78} y={-26} width={34} height={52} rx={9} fill="#d8433f" /><ellipse cx={52} cy={0} rx={18} ry={76} fill="#d8433f" /><ellipse cx={55} cy={0} rx={11} ry={60} fill="#6f1d1b" />
				</g>
				{[0, 1, 2].map((i) => <path key={i} d={`M${596 - i * 16} ${842 + i * 40} q${30 + i * 8} ${34 + i * 4} ${86 + i * 24} ${18}`} fill="none" stroke="#ffe27a" strokeWidth={11} strokeLinecap="round" />)}
				{/* kulaklık ve uyuyan yüz */}
				<g transform={`translate(${uc[0]} ${uc[1] + 30}) rotate(6)`}>
					<path d="M-74 12 C-84 -108 84 -108 74 12" fill="none" stroke="#23233a" strokeWidth={17} />
					<rect x={-98} y={-16} width={42} height={78} rx={19} fill="#3f6fd8" /><rect x={56} y={-16} width={42} height={78} rx={19} fill="#3f6fd8" />
					<g transform="translate(0 92)" fill="none" stroke="#4a2414" strokeWidth={7} strokeLinecap="round"><path d="M-34 0 q11 12 22 0" /><path d="M12 0 q11 12 22 0" /><path d="M-13 26 q13 14 26 0" /></g>
				</g>
				{[[0, 0, 1], [54, -58, 0.75]].map((n, i) => <g key={i} transform={`translate(${uc[0] - 175 - n[0]} ${uc[1] - 20 + n[1]}) scale(${n[2]})`} fill="#fff"><ellipse cx={0} cy={0} rx={17} ry={13} transform="rotate(-20)" /><rect x={11} y={-72} width={7} height={70} /><path d="M11 -72 q34 8 32 42 q-8 -22 -32 -22 Z" /></g>)}
			</Layer>
			{Ust}
			<Txt top={200} a="PARMAĞIN SENİ" b="DİNLEMİYOR" size={120} />
		</AbsoluteFill>
	);
};

/** C · saydam el: iki ip düğümlü; Mert birini çekiyor, Can öbürünün üstünde çay içiyor */
export const YuzukKancaC: React.FC = () => {
	resetIds();
	const hand: HandAt = {x: 560, y: 1700, L: 1250, elev: 90, pitch: 0, def: DUZ};
	const g = handGeo(hand);
	const bilek = (i: number): V2 => g.P([[0.055, 0.02, -0.03], [0.02, 0.0, -0.03], [-0.02, 0.0, -0.03], [-0.055, 0.02, -0.03]][i] as [number, number, number]);
	const ip = (i: number) => {
		const u = g.on(i, 2, 0.6);
		const k = g.on(i, 0);
		const b = bilek(i);
		return `M${u[0]} ${u[1]} L${k[0]} ${k[1]} Q${k[0] + (b[0] - k[0]) * 0.3} ${k[1] + 180} ${b[0]} ${b[1]} L${b[0]} 1900`;
	};
	const o = g.on(1, 0);
	const y = g.on(2, 0);
	const a: V2 = [o[0] + 4, o[1] + 110];
	const b: V2 = [y[0] - 4, y[1] + 110];
	const m = lerp2(a, b, 0.5);
	const ca = {x: m[0] - 14, y: m[1] - 412, s: 0.68};
	const K = reach(CAN, ca, {...POSES.oturma, view: 24, prop: undefined, lean: -4, head: {pitch: -2, yaw: -6}}, {r: {p: [m[0] - 78, m[1] - 200], z: 80, hand: 'fist', pole: [0.9, 0.7, -0.3]}});
	const at = {x: 728, y: 1290, s: 0.56};
	const M = reach(MERT, at, {...POSES.ayakta, view: -58, lean: -22, head: {pitch: -4, yaw: 6}, legR: {fwd: 0.4, out: 0.05}, legL: {fwd: 0.05, out: 0.05}}, {
		r: {p: [590, 1420], z: 40, hand: 'fist', pole: [0.5, 0.8, -0.4]}, l: {p: [566, 1372], z: 60, hand: 'fist', pole: [0.5, 0.8, -0.4]},
	});
	return (
		<AbsoluteFill style={{background: 'radial-gradient(60% 45% at 50% 58%, #2b5d8c, #0b1730 90%)'}}>
			<Layer><BigHand {...hand} skin="#9fd2f2" sh="#3f86bd" glassy={0.45} glow="rgba(140,210,255,0.8)" sleeve="#28507a" sleeveSh="#173353" /></Layer>
			<Layer>
				{[0, 3].map((i) => <Rope key={i} d={ip(i)} w={24} color="#dfe6ee" dark="#7d8ea3" />)}
				<Rope d={ip(1)} w={32} /><Rope d={ip(2)} w={32} color="#ffd23f" dark="#a86a08" />
			</Layer>
			<Layer filter="drop-shadow(0 0 22px rgba(255,90,60,0.9))">
				<Rope d={`M${a[0] - 24} ${a[1] - 46} Q${m[0]} ${m[1] - 6} ${b[0] + 24} ${b[1] + 46}`} w={42} color="#ff7a5c" dark="#a02a1a" />
				<Rope d={`M${a[0] - 24} ${a[1] + 46} Q${m[0]} ${m[1] + 6} ${b[0] + 24} ${b[1] - 46}`} w={42} color="#ff7a5c" dark="#a02a1a" />
				<circle cx={m[0]} cy={m[1]} r={40} fill="#ff7a5c" stroke="#a02a1a" strokeWidth={6} />
			</Layer>
<Actor c={CAN} pose={K.pose} expr={KEYIF} x={ca.x} y={ca.y} s={ca.s} rim="rgba(120,200,255,0.5)" />
			<Layer><g transform={`translate(${K.r[0] - 6} ${K.r[1] - 40})`}>
				<path d="M-21 -34 Q-24 -8 -13 8 Q-24 26 -19 40 L19 40 Q24 26 13 8 Q24 -8 21 -34 Z" fill="#c4481c" stroke="#fff" strokeWidth={4} /><path d="M-21 -34 L21 -34 L22 -22 L-22 -22 Z" fill="#fff" opacity={0.75} />
				<path d="M-7 -48 q-9 -13 0 -26 q9 -13 0 -24 M9 -48 q-9 -13 0 -26" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
			</g></Layer>
			<Actor c={MERT} pose={M.pose} expr={ZOR} x={at.x} y={at.y} s={at.s} rim="rgba(120,200,255,0.5)" />
			{Ust}
			<Txt top={196} a="ELİNDE BİR" b="DÜĞÜM VAR" size={136} />
		</AbsoluteFill>
	);
};
