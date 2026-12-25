// Çiğ tavuk videosu · kapı 2: üç kanca için ilk kare taslakları.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Kitchen, PLEASED, Txt} from '../Bread/Hooks';
import {Expression} from '../Cast/characters';
import {V2} from '../Cast/geom';
import {CAN, MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, Layer} from '../EvGenci/props';
import {SANS} from '../Kit/Look';
import {BigHand, DUZ, HandAt} from '../RingFinger/hand';
import {Blob, Counter, IZ, Print, RawBird, Salad} from './parts';

export const SOK: Expression = {name: 'Şok', eyeOpen: 1.25, look: [-1, 1], brows: [-6, -6, 2, 0], mouth: 'o'};
export const Ust: React.FC<{c: string}> = ({c}) => <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(${c},0.88) 0%, rgba(${c},0.5) 21%, rgba(${c},0) 35%)`}} />;

/** A · Can tavuğu yıkamadı, gururlu; ama parlayan eli salatanın içinde */
export const TavukKancaA: React.FC = () => {
	resetIds();
	const at = {x: 575, y: 520, s: 2.15};
	const C = reach(CAN, at, {...POSES.ayakta, view: -10, lean: 4, head: {pitch: 2, yaw: 8}}, {
		r: {p: [270, 1165], z: 120, hand: 'open', pole: [0.9, 0.3, -0.5]}, l: {p: [838, 1172], z: 110, hand: 'open', pole: [0.9, 0.3, -0.5]},
	});
	const can = <Actor c={CAN} pose={C.pose} expr={PLEASED} x={at.x} y={at.y} s={at.s} rim="rgba(255,225,180,0.6)" />;
	return (
		<AbsoluteFill>
			<Kitchen />
			{can}
			<Layer><Counter y={1330} /><Salad x={262} y={1384} s={1.12} part="back" /><RawBird x={812} y={1352} s={0.95} /></Layer>
			{/* kollar yiyeceklerin önünde, gövde tezgâhın arkasında */}
			{[C.r, C.l].map((h, i) => (
				<AbsoluteFill key={i} style={{filter: `drop-shadow(0 0 5px ${IZ}) drop-shadow(0 0 20px ${IZ})`}}>
					<AbsoluteFill style={{clipPath: `ellipse(92px 110px at ${h[0]}px ${h[1] + 24}px)`}}>{can}</AbsoluteFill>
				</AbsoluteFill>
			))}
			<Layer><Salad x={262} y={1384} s={1.12} part="front" /></Layer>
			<Layer filter="drop-shadow(0 0 16px rgba(157,255,60,0.95))">
				<Print x={250} y={1306} s={0.78} rot={-12} /><Print x={548} y={1366} s={0.66} rot={-72} /><Print x={700} y={1560} s={1} rot={14} flip />
				{[[418, 1196, 11], [120, 1206, 12], [370, 1160, 10], [172, 1150, 9], [470, 1356, 10], [640, 1372, 9], [930, 1226, 11], [740, 1240, 9], [600, 1470, 12]].map(([x, y, r], i) => <Blob key={i} x={x} y={y} r={r} />)}
			</Layer>
			<Ust c="40,18,8" />
			<Txt top={196} a="YIKAMADIN," b="YİNE BULAŞTI" size={122} />
		</AbsoluteFill>
	);
};

export const Yuz: React.FC<{x: number; y: number; s?: number; mood: 'korku' | 'islik' | 'uzgun' | 'yakalandi' | 'rahat'}> = ({x, y, s = 1, mood}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{[-34, 34].map((e) => <g key={e}><ellipse cx={e} cy={0} rx={24} ry={mood === 'islik' ? 20 : 30} fill="#fff" /><circle cx={e + (mood === 'islik' ? 11 : -5)} cy={mood === 'islik' ? -7 : 5} r={11} fill="#1d1a2b" /></g>)}
		{mood === 'islik'
			? <><path d="M-58 -34 Q-34 -46 -12 -34 M12 -38 Q36 -52 58 -40" fill="none" stroke="#3a1d10" strokeWidth={9} strokeLinecap="round" /><circle cx={6} cy={52} r={11} fill="#3a1d10" /></>
			: mood === 'rahat' ? <><path d="M-58 -44 Q-34 -56 -12 -44 M12 -44 Q34 -56 58 -44" fill="none" stroke="#2a2030" strokeWidth={9} strokeLinecap="round" /><path d="M-28 44 q28 30 56 0" fill="none" stroke="#2a2030" strokeWidth={9} strokeLinecap="round" /></>
			: mood === 'yakalandi' ? <><path d="M-60 -52 Q-34 -66 -12 -50 M12 -50 Q36 -66 60 -52" fill="none" stroke="#3a1d10" strokeWidth={9} strokeLinecap="round" /><path d="M-32 56 l16 -10 l16 10 l16 -10 l16 10" fill="none" stroke="#3a1d10" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></>
			: <><path d="M-60 -34 L-20 -48 M60 -34 L20 -48" stroke="#2a2030" strokeWidth={9} strokeLinecap="round" /><path d="M-24 60 q24 -26 48 0" fill="none" stroke="#2a2030" strokeWidth={9} strokeLinecap="round" /></>}
	</g>
);
export const Tabela: React.FC<{x: number; y: number; t: string}> = ({x, y, t}) => (
	<div style={{position: 'absolute', left: x - 130, top: y, width: 260, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 46, color: '#1c1a26', background: '#f6f1e4', border: '7px solid #1c1a26', borderRadius: 8, padding: '8px 0', boxSizing: 'border-box'}}>{t}</div>
);

/** B · teşhis sırası: ışık musluğun üstünde, asıl suçlu ıslık çalıyor */
export const TavukKancaB: React.FC = () => {
	const el: HandAt = {x: 850, y: 1420, L: 640, elev: 90, pitch: 0, def: DUZ};
	return (
		<AbsoluteFill style={{background: '#8e97a8'}}>
			<Layer>
				{Array.from({length: 8}, (_, i) => <g key={i}><rect y={560 + i * 118} width={1080} height={i % 2 ? 4 : 9} fill="#4a5266" opacity={0.55} /></g>)}
				<rect y={1500} width={1080} height={420} fill="#3b4152" /><rect y={1500} width={1080} height={12} fill="#c3cad8" />
				{[195, 520, 850].map((x) => <ellipse key={x} cx={x} cy={1530} rx={150} ry={24} fill="#151823" opacity={0.5} />)}
				{/* musluk */}
				<path d="M195 1520 L195 960 C195 800 372 800 372 940 L372 985" fill="none" stroke="#6f7c8e" strokeWidth={92} />
				<path d="M187 1520 L187 960 C187 812 362 800 364 940 L364 985" fill="none" stroke="#dfe8f0" strokeWidth={62} />
				<rect x={108} y={1480} width={174} height={48} rx={14} fill="#aab6c4" /><rect x={60} y={1010} width={92} height={36} rx={18} fill="#aab6c4" /><circle cx={58} cy={1028} r={27} fill="#d8433f" />
				<Yuz x={190} y={1130} s={0.86} mood="korku" />
				{[0, 1].map((i) => <path key={i} d="M0 -30 C20 0 22 20 0 24 C-22 20 -20 0 0 -30 Z" transform={`translate(${366} ${1070 + i * 92}) scale(${1 - i * 0.2})`} fill="#5cc3f2" />)}
				{/* tavuk */}
				<g transform="translate(20 0)"><RawBird x={530} y={1500} s={0.74} board={false} /></g>
				<Yuz x={520} y={1418} s={0.66} mood="uzgun" />
			</Layer>
			<Layer filter="drop-shadow(0 0 26px rgba(157,255,60,0.95))"><BigHand {...el} /></Layer>
			<Layer>
				<Yuz x={858} y={1190} s={1} mood="islik" />
				{[[930, 1300, 1], [986, 1240, 0.8]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff"><ellipse rx={17} ry={13} transform="rotate(-20)" /><rect x={11} y={-72} width={7} height={70} /><path d="M11 -72 q34 8 32 42 q-8 -22 -32 -22 Z" /></g>)}
			</Layer>
			<AbsoluteFill style={{background: 'radial-gradient(30% 34% at 21% 62%, rgba(255,250,220,0) 0%, rgba(255,250,220,0) 60%, rgba(8,10,26,0.2) 100%)'}} />
			<Layer filter="drop-shadow(0 0 16px rgba(157,255,60,0.95))">
				{[[742, 1060, 12], [800, 880, 15], [858, 830, 12], [914, 880, 14], [975, 990, 11], [800, 1330, 12]].map(([x, y, r], i) => <Blob key={i} x={x} y={y} r={r} />)}
				<Print x={640} y={1740} s={0.85} rot={78} /><Print x={440} y={1700} s={0.85} rot={98} flip /><Print x={240} y={1760} s={0.85} rot={80} />
			</Layer>
			<Tabela x={195} y={1560} t="MUSLUK" /><Tabela x={520} y={1560} t="TAVUK" /><Tabela x={850} y={1560} t="EL" />
			<Ust c="10,12,30" />
			<Txt top={196} a="HERKES YANLIŞ" b="SUÇLUYU ARIYOR" size={112} />
		</AbsoluteFill>
	);
};

/** C · ışıklar kapalı: Mert mor ışıkla mutfağa bakıyor, dokunulan her yer parlıyor */
export const TavukKancaC: React.FC = () => {
	resetIds();
	const at = {x: 360, y: 610, s: 1.55};
	const lamba: V2 = [560, 1010];
	const M = reach(MERT, at, {...POSES.ayakta, view: 30, lean: -5, head: {pitch: 2, yaw: 12}}, {l: {p: lamba, z: 90, hand: 'fist', pole: [0.6, 0.9, -0.4]}});
	const [lx, ly] = M.l;
	return (
		<AbsoluteFill style={{background: '#150d33'}}>
			<Kitchen night blur={5} />
			<AbsoluteFill style={{background: 'rgba(34,14,92,0.78)'}} />
			<Layer>
				{/* buzdolabı */}
				<rect x={690} y={520} width={420} height={820} rx={26} fill="#4a3a92" /><rect x={690} y={820} width={420} height={10} fill="#1c1244" />
				<rect x={722} y={610} width={26} height={170} rx={13} fill="#8f7fe0" /><rect x={722} y={870} width={26} height={230} rx={13} fill="#8f7fe0" />
			</Layer>
			<Actor c={MERT} pose={M.pose} expr={SOK} x={at.x} y={at.y} s={at.s} rim="rgba(170,130,255,0.9)" />
			<Layer>
				<defs><linearGradient id="uv" x1="0" x2="1"><stop offset="0" stopColor="#c9a6ff" stopOpacity="0.75" /><stop offset="1" stopColor="#8a5cff" stopOpacity="0.05" /></linearGradient></defs>
				<path d={`M${lx + 60} ${ly - 24} L1080 ${ly - 420} L1080 ${ly + 300} L${lx + 60} ${ly + 24} Z`} fill="url(#uv)" />
				<g transform={`translate(${lx} ${ly}) rotate(-6)`}><rect x={-78} y={-19} width={112} height={38} rx={12} fill="#22203a" /><path d="M34 -19 L68 -34 L68 34 L34 19 Z" fill="#3b3860" /><ellipse cx={68} cy={0} rx={9} ry={34} fill="#efe3ff" /></g>
				<Counter y={1330} dark />
				<g style={{filter: 'saturate(0.55) brightness(0.62) hue-rotate(-20deg)'}}><Salad x={800} y={1372} s={0.86} part="back" /><Salad x={800} y={1372} s={0.86} part="front" /></g>
				<g style={{filter: 'saturate(0.8) brightness(0.86) hue-rotate(-14deg)'}}><RawBird x={318} y={1348} s={1} /></g>
			</Layer>
			<Layer filter="drop-shadow(0 0 20px rgba(157,255,60,1))">
				<Print x={738} y={700} s={0.95} rot={-6} /><Print x={740} y={985} s={0.95} rot={5} />
				<Print x={960} y={1180} s={1.05} rot={18} flip /><Print x={905} y={620} s={0.8} rot={-24} />
				<Print x={800} y={1312} s={0.72} rot={-14} /><Print x={300} y={1262} s={0.85} rot={-16} />
				<Print x={614} y={1366} s={0.6} rot={76} /><Print x={230} y={1560} s={0.95} rot={-20} /><Print x={640} y={1530} s={0.95} rot={26} flip />
				{[[500, 1290, 8], [655, 1420, 10], [1010, 900, 12], [880, 800, 9], [330, 1470, 13], [120, 1420, 10], [560, 1440, 8], [920, 1440, 14]].map(([x, y, r], i) => <Blob key={i} x={x} y={y} r={r} />)}
			</Layer>
			<Ust c="12,6,34" />
			<Txt top={196} a="ÇİĞ TAVUĞA DOKUNDUN" b="MUTFAĞIN BU HALDE" size={78} accent={IZ} />
		</AbsoluteFill>
	);
};
