// Kör nokta videosu · kapı 2: üç kanca için ilk kare taslakları.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Kitchen, Txt} from '../Bread/Hooks';
import {rnd} from '../Bread/parts';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {CAN, MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {Pose, POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, Layer} from '../EvGenci/props';

export const SMIRK: Expression = {name: 'Muzip', eyeOpen: 0.95, look: [1.8, 0], brows: [1, -6, 1, 0], mouth: 'smile'};
const CALM: Expression = {...EXPRESSIONS[0], eyeOpen: 0.8};

/** Görme alanındaki delik: çocukların (cx, cy) çevresi yumuşakça silinir */
export const Hole: React.FC<{cx: number; cy: number; rx: number; ry: number; a?: number; children: React.ReactNode}> = ({cx, cy, rx, ry, a = 1, children}) => {
	const m = `radial-gradient(${rx}px ${ry}px at ${cx}px ${cy}px, rgba(0,0,0,${1 - a}) 82%, #000 100%)`;
	return <AbsoluteFill style={{maskImage: m, WebkitMaskImage: m}}>{children}</AbsoluteFill>;
};

const Table: React.FC = () => (
	<Layer>
		<rect y={1330} width={1080} height={600} fill="#7a4b2c" /><rect y={1330} width={1080} height={22} fill="#a86f45" />
		{Array.from({length: 7}, (_, i) => <path key={i} d={`M0 ${1410 + i * 72} C300 ${1390 + i * 72} 700 ${1440 + i * 72} 1080 ${1408 + i * 72}`} stroke="#5e3820" strokeWidth={4} fill="none" opacity={0.5} />)}
	</Layer>
);

/** A · Mert tek gözünü kapatmış; çayını içen Can'ın kafası yok */
export const KorKancaA: React.FC = () => {
	resetIds();
	const cAt = {x: 770, y: 600, s: 2.05};
	const mAt = {x: 270, y: 560, s: 2.15};
	const C = reach(CAN, cAt, {...POSES.ayakta, view: -14}, {
		r: {p: [660, 890], z: 110, hand: 'relaxed', pole: [1, 0.7, -0.3]},
		l: {p: [900, 1310], z: 90, hand: 'relaxed', pole: [1, 0.4, -0.4]},
	});
	const cp: Pose = {...C.pose, r: {...C.pose.r, prop: 'glass', propTilt: 0}};
	const M = reach(MERT, mAt, {...POSES.ayakta, view: 30, lean: 6, head: {yaw: 14, pitch: 2, roll: -4}}, {
		l: {p: [440, 1000], z: 110, hand: 'point', pole: [0.6, 1, -0.3], dir: [0.25, -0.25, 1]},
		r: {p: [180, 1300], z: 80, hand: 'relaxed', pole: [1, 0.4, -0.4]},
	});
	return (
		<AbsoluteFill style={{background: '#caa179'}}>
			<Kitchen />
			<Hole cx={770} cy={712} rx={190} ry={182}><Actor c={CAN} pose={cp} expr={CALM} x={cAt.x} y={cAt.y} s={cAt.s} /></Hole>
			<Actor c={MERT} pose={M.pose} expr={SMIRK} wink={{r: 1}} x={mAt.x} y={mAt.y} s={mAt.s} rim="rgba(255,225,180,0.6)" />
			<Table />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(40,18,8,0.85) 0%, rgba(40,18,8,0.45) 22%, rgba(0,0,0,0) 32%)'}} />
			<Txt top={200} a="KAFASINI" b="YOK ETTİM" size={118} />
		</AbsoluteFill>
	);
};

/** B · izleyicinin denemesi: sol gözünü kapat, artıya bak, sağdaki kafa kaybolur */
export const KorKancaB: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: '#efe3cf'}}>
			<Layer>
				<path d="M70 700 H190 M130 640 V760" stroke="#c23a2c" strokeWidth={30} strokeLinecap="round" />
				<clipPath id="kb"><circle cx={900} cy={700} r={112} /></clipPath>
				<circle cx={900} cy={700} r={112} fill="#8fb7a8" />
			</Layer>
			<AbsoluteFill style={{clipPath: 'circle(112px at 900px 700px)'}}><Actor c={CAN} pose={{...POSES.ayakta, view: -8}} expr={CALM} x={900} y={612} s={1.5} /></AbsoluteFill>
			<Txt top={250} a="SOL GÖZÜNÜ KAPAT," b="ARTIYA BAK" size={92} accent="#ffd23f" />
			<AbsoluteFill style={{top: 1000, height: 'auto', alignItems: 'center'}}>
				<div style={{fontFamily: 'Inter, Arial', fontWeight: 800, fontSize: 60, color: '#2a211c', textAlign: 'center', lineHeight: 1.15}}>Telefonu yaklaştır.<br />Kafa kaybolacak.</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** C · gözün içi: damarların buluştuğu delikten Mert bakıyor */
export const KorKancaC: React.FC = () => {
	resetIds();
	const cx = 590;
	const cy = 960;
	return (
		<AbsoluteFill style={{background: '#5a160e'}}>
			<Layer>
				<defs><radialGradient id="rt" cx="0.52" cy="0.5" r="0.62"><stop offset="0" stopColor="#ff9c5e" /><stop offset="0.55" stopColor="#d8512c" /><stop offset="1" stopColor="#5a160e" /></radialGradient></defs>
				<rect width={1080} height={1920} fill="url(#rt)" />
				{Array.from({length: 16}, (_, i) => {
					const b = (i / 16) * Math.PI * 2 + rnd(i + 1) * 0.25;
					const p = (r: number, k: number) => `${cx + Math.cos(b + k) * r} ${cy + Math.sin(b + k) * r * 1.25}`;
					const k = (rnd(i + 2, 2) - 0.5) * 0.7;
					return <g key={i} stroke={i % 2 ? '#8e1d16' : '#b5281d'} fill="none" strokeLinecap="round"><path d={`M${p(170, 0)} C${p(330, k)} ${p(520, -k)} ${p(900, k)}`} strokeWidth={i % 2 ? 20 : 13} /><path d={`M${p(430, k * 0.2)} Q${p(560, 0.25)} ${p(760, 0.3 + k * 0.3)}`} strokeWidth={8} /><path d={`M${p(560, -k * 0.4)} Q${p(660, -0.25)} ${p(860, -0.22)}`} strokeWidth={6} /></g>;
				})}
				<ellipse cx={cx} cy={cy} rx={262} ry={296} fill="#ffd7a0" /><ellipse cx={cx} cy={cy} rx={222} ry={254} fill="#170806" />
			</Layer>
			<AbsoluteFill style={{clipPath: `ellipse(222px 254px at ${cx}px ${cy}px)`}}><Actor c={MERT} pose={{...POSES.ayakta, view: -10, head: {roll: 8, pitch: 4}}} expr={EXPRESSIONS[2]} x={cx} y={cy - 160} s={2.7} rim="rgba(255,190,120,0.7)" /></AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(30,6,2,0.85) 0%, rgba(30,6,2,0.5) 22%, rgba(0,0,0,0) 34%)'}} />
			<Txt top={220} a="GÖZÜNDE" b="BİR DELİK VAR" size={118} />
		</AbsoluteFill>
	);
};
