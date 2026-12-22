// Ekmek videosu · kapı 2: üç kanca için ilk kare taslakları.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Expression} from '../Cast/characters';
import {CAN, MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {Pose, POSES} from '../Cast/poses';
import {Actor, Layer} from '../EvGenci/props';
import {SANS} from '../Kit/Look';
import {Loaf, rnd, Starch} from './parts';

export const Txt: React.FC<{top: number; a: string; b: string; accent?: string; size?: number}> = ({top, a, b, accent = '#ffd23f', size = 104}) => (
	<AbsoluteFill style={{top, height: 'auto', alignItems: 'center'}}>
		<div style={{fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1, textAlign: 'center', color: '#fff', letterSpacing: '-0.02em', textShadow: '0 5px 0 rgba(0,0,0,0.45), 0 0 44px rgba(0,0,0,0.75)'}}>
			{a}
			<br />
			<span style={{color: accent}}>{b}</span>
		</div>
	</AbsoluteFill>
);

export const Kitchen: React.FC<{blur?: number; night?: boolean}> = ({blur = 8, night}) => (
	<Layer blur={blur}>
		<rect width={1080} height={1920} fill={night ? '#2a211f' : '#d9b48a'} />
		<rect y={0} width={1080} height={430} fill={night ? '#3b2c27' : '#8d5b3c'} />
		{[0, 1, 2, 3].map((i) => (
			<g key={i}>
				<rect x={20 + i * 268} y={20} width={246} height={390} rx={8} fill={night ? '#4a3730' : '#a86f49'} />
				<rect x={226 + i * 268} y={330} width={12} height={52} rx={6} fill="#e8c790" opacity={night ? 0.4 : 1} />
			</g>
		))}
		{Array.from({length: 40}, (_, i) => (
			<rect key={i} x={(i % 8) * 138 - 12} y={450 + Math.floor(i / 8) * 104} width={130} height={96} rx={4} fill={night ? '#54453d' : i % 3 ? '#f2dcbc' : '#ead0aa'} opacity={night ? 0.55 : 1} />
		))}
		<circle cx={840} cy={560} r={260} fill="#ffc878" opacity={night ? 0.22 : 0.4} />
	</Layer>
);

export const HOLD: Pose = {
	...POSES.ayakta, view: 0, lean: 6, head: {pitch: 8, yaw: 0},
	r: {h: [-0.02, 0.42, 0.62], pole: [0.8, 0.5, -0.6], hand: 'open'},
	l: {h: [-0.02, 0.42, 0.62], pole: [0.8, 0.5, -0.6], hand: 'open'},
};
export const PLEASED: Expression = {name: 'Memnun', eyeOpen: 1, look: [0, 1], brows: [-2, -2, 0.6, 0], mouth: 'smile'};

/** A · buzdolabının içinden: Mert ekmeği rafa koyuyor */
export const EkmekKancaA: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: '#0c1420'}}>
			<Kitchen night />
			<Actor c={MERT} pose={HOLD} expr={PLEASED} talk={0} blink={0} x={540} y={520} s={2.7} rim="rgba(180,220,255,0.7)" />
			<AbsoluteFill style={{background: 'radial-gradient(60% 45% at 50% 45%, rgba(170,215,255,0.34), rgba(20,50,90,0.25) 100%)', mixBlendMode: 'screen'}} />
			<Layer>
				<defs>
					<linearGradient id="fr-l" x1="0" x2="1"><stop offset="0" stopColor="#8fb0c9" /><stop offset="1" stopColor="#e9f5fd" /></linearGradient>
					<linearGradient id="fr-r" x1="1" x2="0"><stop offset="0" stopColor="#8fb0c9" /><stop offset="1" stopColor="#e9f5fd" /></linearGradient>
				</defs>
				{/* dolabın iç yüzeyleri: çerçeve */}
				<path d="M0 0 L130 150 L130 1720 L0 1920 Z" fill="url(#fr-l)" />
				<path d="M1080 0 L950 150 L950 1720 L1080 1920 Z" fill="url(#fr-r)" />
				<path d="M0 0 L1080 0 L950 150 L130 150 Z" fill="#cfe4f2" />
				<rect x={390} y={40} width={300} height={56} rx={28} fill="#fff" />
				{[520, 900].map((y) => (
					<g key={y} fill="#b6d0e2"><path d={`M20 ${y} L130 ${y - 10} L130 ${y + 12} L20 ${y + 30} Z`} /><path d={`M1060 ${y} L950 ${y - 10} L950 ${y + 12} L1060 ${y + 30} Z`} /></g>
				))}
				{/* cam raf ve üstündekiler */}
				<path d="M130 1420 L950 1420 L1080 1640 L0 1640 Z" fill="#cfeaff" opacity={0.62} /><rect x={130} y={1416} width={820} height={7} fill="#f2fbff" />
				<rect y={1640} width={1080} height={26} fill="#e8f7ff" />
				<path d="M0 1666 L1080 1666 L1080 1920 L0 1920 Z" fill="#7f9fb8" />
				<ellipse cx={540} cy={1510} rx={300} ry={30} fill="#27435c" opacity={0.35} />
				<Loaf x={540} y={1408} s={1.45} cold={0.35} />
			</Layer>
			<Layer blur={5}>
				{/* ön plan: yoğurt kabı ve domates */}
				<path d="M30 1390 L250 1390 L228 1640 L52 1640 Z" fill="#f7fafc" /><rect x={20} y={1360} width={240} height={42} rx={14} fill="#3f86c9" /><rect x={44} y={1470} width={194} height={90} fill="#79b3e6" />
				<circle cx={925} cy={1570} r={82} fill="#c8382c" /><circle cx={1045} cy={1590} r={78} fill="#d9473a" /><path d="M900 1494 L925 1508 L954 1490 L934 1520 Z" fill="#4e7a3a" />
			</Layer>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,14,26,0.35) 0%, rgba(6,14,26,0.3) 20%, rgba(0,0,0,0) 30%)'}} />
			<Txt top={210} a="ONU SEN" b="BAYATLATIYORSUN" size={88} />
		</AbsoluteFill>
	);
};

export const HAMMER: Pose = {
	...POSES.ayakta, view: 18, lean: 6, head: {pitch: 12, yaw: 14},
	r: {h: [0.35, -0.62, 0.3], pole: [0.8, 0.3, -0.6], hand: 'fist'},
	l: {h: [0.1, 0.62, 0.55], pole: [0.6, 0.6, -0.8], hand: 'fist'},
};
export const ARMS: Pose = {...POSES.ayakta, view: -24, head: {pitch: 4, yaw: -10}};
export const FOCUS: Expression = {name: 'Odaklı', eyeOpen: 0.85, look: [1, 1], brows: [2, 2, -2, 0], mouth: 'side'};
export const FLAT: Expression = {name: 'Düz', eyeOpen: 0.7, look: [-1.4, 0.4], brows: [-3, 0, 0, 0], mouth: 'neutral'};

/** B · Mert bayat ekmekle çivi çakıyor, Can izliyor */
export const EkmekKancaB: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: '#caa179'}}>
			<Kitchen />
			<Actor c={CAN} pose={ARMS} expr={FLAT} talk={0} blink={0} x={830} y={640} s={1.9} rim="rgba(255,225,180,0.6)" />
			<Actor c={MERT} pose={HAMMER} expr={FOCUS} talk={0} blink={0} x={430} y={600} s={2.2} rim="rgba(255,225,180,0.6)" />
			<Layer>
				<Loaf x={232} y={585} s={0.95} rot={-58} />
				<path d="M0 1400 L1080 1400 L1080 1920 L0 1920 Z" fill="#7a4b2c" /><rect y={1400} width={1080} height={22} fill="#a86f45" />
				{Array.from({length: 7}, (_, i) => <path key={i} d={`M0 ${1470 + i * 66} C300 ${1450 + i * 66} 700 ${1500 + i * 66} 1080 ${1468 + i * 66}`} stroke="#5e3820" strokeWidth={4} fill="none" opacity={0.5} />)}
				<rect x={330} y={1330} width={430} height={76} rx={6} fill="#d8a76c" /><rect x={330} y={1384} width={430} height={22} fill="#b07f49" />
				<rect x={553} y={1235} width={14} height={98} fill="#c4ccd2" /><rect x={535} y={1224} width={50} height={16} rx={5} fill="#e6edf1" />
				{Array.from({length: 9}, (_, i) => { const a = -Math.PI * (0.08 + i * 0.105); return <path key={i} d={`M${560 + Math.cos(a) * 60} ${1225 + Math.sin(a) * 60} L${560 + Math.cos(a) * 120} ${1225 + Math.sin(a) * 120}`} stroke="#fff3c4" strokeWidth={9} strokeLinecap="round" />; })}
			</Layer>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(40,18,8,0.8) 0%, rgba(40,18,8,0.4) 22%, rgba(0,0,0,0) 34%)'}} />
			<Txt top={210} a="DÜN YUMUŞACIK" b="EKMEKTİ" size={100} />
		</AbsoluteFill>
	);
};

/** C · ekmeğin içi: üstte sıcak parti, altta soğukta dizilen kalabalık */
export const EkmekKancaC: React.FC = () => {
	const hot = Array.from({length: 15}, (_, i) => ({x: 130 + (i % 5) * 205 + (rnd(i + 3) - 0.5) * 80, y: 520 + Math.floor(i / 5) * 165 + (rnd(i + 3, 2) - 0.5) * 50, i}));
	return (
		<AbsoluteFill style={{background: '#0b1a2a'}}>
			<Layer>
				<defs>
					<radialGradient id="pt" cx="0.5" cy="0.35" r="0.8"><stop offset="0" stopColor="#ffb04a" /><stop offset="1" stopColor="#a33f1b" /></radialGradient>
					<linearGradient id="cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4d7ea6" /><stop offset="1" stopColor="#13283f" /></linearGradient>
				</defs>
				<rect width={1080} height={985} fill="url(#pt)" />
				{[150, 420, 690, 960].map((x, i) => <path key={x} d={`M${x} 0 L${x - 190 + i * 40} 985 L${x + 60 + i * 40} 985 Z`} fill={['#ffe08a', '#ff8f6b', '#ffd06a', '#ffa1c0'][i]} opacity={0.2} />)}
				{/* gözenekler */}
				{Array.from({length: 18}, (_, i) => <ellipse key={i} cx={rnd(i + 1) * 1080} cy={360 + rnd(i + 1, 3) * 600} rx={30 + rnd(i, 2) * 60} ry={22 + rnd(i, 4) * 40} fill="#7c2d12" opacity={0.2} />)}
				{hot.map((h) => <Starch key={h.i} x={h.x} y={h.y} s={1.15} mood="parti" k={h.i} f={7} drop={h.i % 3 === 0} />)}
				<rect y={985} width={1080} height={935} fill="url(#cl)" />
				{Array.from({length: 40}, (_, i) => <Starch key={i} x={92 + (i % 8) * 128} y={1130 + Math.floor(i / 8) * 178} s={1.12} mood="sira" k={i} />)}
				<rect y={972} width={1080} height={26} fill="#fff" />
			</Layer>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(60,18,4,0.7) 0%, rgba(60,18,4,0.3) 18%, rgba(0,0,0,0) 25%)'}} />
			<Txt top={190} a="EKMEĞİN İÇİNDE" b="NE OLUYOR?" />
			{[['FIRINDAN YENİ ÇIKTI', 905, '#ffcf6b'], ['BUZDOLABINDA', 1010, '#bfe3ff']].map(([t, y, c]) => (
				<div key={t as string} style={{position: 'absolute', left: 40, top: y as number, fontFamily: SANS, fontWeight: 800, fontSize: 36, color: '#14202c', background: c as string, padding: '8px 20px', borderRadius: 10}}>{t}</div>
			))}
		</AbsoluteFill>
	);
};
