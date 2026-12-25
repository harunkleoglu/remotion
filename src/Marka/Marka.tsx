// Nasıl Yani? kanal kimliği: profil (1080×1080), YouTube kapağı (2560×1440), Instagram tanıtım gönderisi (1080×1350).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Expression} from '../Cast/characters';
import {CAN, MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {mirrorPose, Pose, POSES} from '../Cast/poses';
import {Actor} from '../EvGenci/props';
import {SANS} from '../Kit/Look';

const KOYU = '#0e3a4c', ORTA = '#1d6f88', ACIK = '#5cc3d1', SARI = '#ffd23f';
const SASKIN: Expression = {name: 'Nasıl yani', eyeOpen: 1.34, look: [0, 0], brows: [-9, -3, 3, -1], mouth: 'o'};
const KASKALDIR: Expression = {name: 'Tek kaş', eyeOpen: 0.86, look: [-1.6, 0], brows: [1, -8, 0, 2], mouth: 'side'};

const Tam: React.FC<{w: number; h: number; children: React.ReactNode}> = ({w, h, children}) => <AbsoluteFill><svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>{children}</svg></AbsoluteFill>;
/** Çıkartma gibi yumuşak köşeli beyaz kenar: gölge bulanıklaştırılıp eşiklenir */
const Cikartma: React.FC<{k: number; children: React.ReactNode}> = ({k, children}) => (
	<>
		<svg width={0} height={0} style={{position: 'absolute'}}><filter id="mk-kenar" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius={k * 0.72} /><feGaussianBlur stdDeviation={k * 0.42} /><feComponentTransfer result="k"><feFuncR type="linear" slope={0} intercept={1} /><feFuncG type="linear" slope={0} intercept={1} /><feFuncB type="linear" slope={0} intercept={1} /><feFuncA type="linear" slope={k * 0.9} intercept={-k * 0.28} /></feComponentTransfer><feMerge><feMergeNode in="k" /><feMergeNode in="SourceGraphic" /></feMerge></filter></svg>
		<AbsoluteFill style={{filter: `url(#mk-kenar) drop-shadow(0 ${k * 1.6}px ${k * 1.6}px rgba(0,20,30,0.45))`}}>{children}</AbsoluteFill>
	</>
);
const Isin: React.FC<{x: number; y: number; r: number; n?: number}> = ({x, y, r, n = 14}) => <>{Array.from({length: n}, (_, i) => { const a = (i / n) * Math.PI * 2, d = Math.PI / n / 2; return <path key={i} d={`M${x} ${y} L${x + Math.cos(a - d) * r} ${y + Math.sin(a - d) * r} L${x + Math.cos(a + d) * r} ${y + Math.sin(a + d) * r} Z`} fill="#fff" opacity={0.07} />; })}</>;

// ---------------------------------------------------------------- videolardan küçük simgeler (0,0 merkezli, ~200 px)
const IKON: Record<string, React.ReactNode> = {
	ekmek: <><path d="M-92 34 C-112 -40 -60 -62 0 -62 C60 -62 112 -40 92 34 Q88 56 60 56 L-60 56 Q-88 56 -92 34 Z" fill="#e0a052" stroke="#fff" strokeWidth={9} /><path d="M-52 -34 l22 40 M-8 -42 l22 42 M36 -36 l20 36" stroke="#fbe0ae" strokeWidth={13} /></>,
	saat: <><path d="M-62 -58 l-26 22 M62 -58 l26 22 M-44 70 l-18 24 M44 70 l18 24" strokeWidth={15} stroke="#fff" /><circle r={76} fill="#fff" /><circle r={58} fill="#e8505b" /><path d="M0 -36 V4 L26 20" stroke="#fff" strokeWidth={11} /></>,
	goz: <><path d="M-104 0 Q0 -96 104 0 Q0 96 -104 0 Z" fill="#fff" /><circle r={38} fill="#2f8f86" /><circle r={18} fill="#14222b" /><circle cx={13} cy={-13} r={9} fill="#fff" /></>,
	telefon: <><g transform="rotate(10)"><rect x={-46} y={-86} width={92} height={172} rx={18} fill="#14222b" stroke="#fff" strokeWidth={9} /><path d="M-10 62 h20" stroke="#fff" strokeWidth={8} /></g><path d="M-92 -34 q-20 34 0 68 M92 -34 q20 34 0 68" stroke={SARI} strokeWidth={11} /></>,
	kapi: <><rect x={-60} y={-92} width={120} height={184} rx={8} fill="#a5683c" stroke="#fff" strokeWidth={9} /><circle cx={34} cy={6} r={10} fill={SARI} /><path d="M-32 -60 h64 v44 h-64 Z M-32 24 h64 v42 h-64 Z" stroke="#6d3f22" strokeWidth={7} /></>,
	ampul: <><path d="M-34 44 C-34 14 -66 2 -66 -34 A66 66 0 0 1 66 -34 C66 2 34 14 34 44 Z" fill={SARI} /><path d="M-26 62 h52 M-18 82 h36" stroke="#fff" strokeWidth={13} /><path d="M-24 -30 q12 16 24 0 q12 16 24 0" stroke="#b88000" strokeWidth={7} /></>,
};
const Ikon: React.FC<{ad: string; x: number; y: number; s?: number; r?: number; o?: number}> = ({ad, x, y, s = 1, r = 0, o = 1}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o}>{IKON[ad]}</g>;
const Soru: React.FC<{x: number; y: number; s: number; r?: number; o?: number; fill?: string}> = ({x, y, s, r = 0, o = 1, fill = SARI}) => <text transform={`translate(${x} ${y}) rotate(${r})`} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800} fontSize={s} fill={fill} opacity={o}>?</text>;

/** Profil: küçücük dairede yalnız yüz ve soru işareti okunur; ikisi de dairenin içinde kalır */
export const MarkaProfil: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: `radial-gradient(75% 75% at 50% 42%, ${ACIK}, ${ORTA} 60%, ${KOYU})`, overflow: 'hidden'}}>
			<Tam w={1080} h={1080}><Isin x={540} y={500} r={900} /></Tam>
			<Cikartma k={13}><Tam w={1080} h={1080}><Soru x={782} y={424} s={640} r={12} /></Tam></Cikartma>
			<Cikartma k={13}><Actor c={MERT} pose={{...POSES.ayakta, view: 4, head: {yaw: 8, pitch: 3, roll: -7}, shrug: 6}} expr={SASKIN} x={400} y={236} s={5.3} shadow={false} /></Cikartma>
		</AbsoluteFill>
	);
};

const Yazi: React.FC<{x: number; y: number; s: number; alt: number}> = ({x, y, s, alt}) => (
	<div style={{position: 'absolute', left: x - 700, width: 1400, top: y, textAlign: 'center', fontFamily: SANS, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 0.98, fontSize: s, color: '#fff', textShadow: '0 7px 0 rgba(6,28,38,0.55), 0 0 50px rgba(6,28,38,0.55)'}}>
		NASIL<br /><span style={{color: SARI}}>YANİ?</span>
		<div style={{marginTop: alt * 0.5, display: 'flex', justifyContent: 'center', fontSize: alt, lineHeight: 1}}><span style={{display: 'inline-block', background: SARI, color: '#10242e', fontSize: alt, letterSpacing: 0, lineHeight: 1.15, padding: `${alt * 0.2}px ${alt * 0.6}px`, borderRadius: alt, textShadow: 'none', fontWeight: 700}}>Günlük Farkındalıklar</span></div>
	</div>
);
const ikili = (m: {x: number; y: number; s: number}, c: {x: number; y: number; s: number}) => {
	const M: Pose = {...POSES.omuz, view: 14, l: POSES.ayakta.l, r: {h: [0.17, 0.06, 0.36], pole: [0.8, 1, -0.3], hand: 'open', dir: [0.22, -1, 0.1], palm: [0, 0, 1]}, head: {yaw: 6, pitch: -2, roll: -6}};
	const C: Pose = {...mirrorPose(POSES.dusunme), view: -20, head: {yaw: -8, pitch: 0, roll: 5}};
	return <><Actor c={MERT} pose={M} expr={SASKIN} {...m} shadow={false} /><Actor c={CAN} pose={C} expr={KASKALDIR} {...c} shadow={false} /></>;
};
const MasaCiz: React.FC<{w: number; h: number; y: number}> = ({w, h, y}) => <><defs><linearGradient id="mk-masa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a5683c" /><stop offset="1" stopColor="#6d3f22" /></linearGradient></defs><rect y={y} width={w} height={h - y} fill="url(#mk-masa)" /><rect y={y} width={w} height={12} fill="#d39a66" />{Array.from({length: 9}, (_, i) => i - 4).map((i) => <path key={i} d={`M${w / 2 + i * w * 0.12} ${y + 12} L${w / 2 + i * w * 0.2} ${h}`} stroke="#4f2b15" strokeWidth={4} opacity={0.4} />)}</>;

/** YouTube kapağı. Telefonda yalnız ortadaki 1546×423 görünür (x 507–2053, y 508–932); bilgisayarda o şeridin tamamı, TV'de hepsi */
export const MarkaKapak: React.FC<{kilavuz?: boolean}> = ({kilavuz}) => {
	resetIds();
	return (
		<AbsoluteFill style={{background: `radial-gradient(48% 62% at 50% 50%, ${ACIK}, ${ORTA} 62%, ${KOYU})`, overflow: 'hidden'}}>
			<Tam w={2560} h={1440}>
				<Isin x={1280} y={720} r={1700} n={18} />
				<Soru x={1280} y={250} s={340} r={8} o={0.9} /><Soru x={860} y={270} s={190} r={-16} o={0.35} fill="#fff" /><Soru x={1700} y={270} s={190} r={16} o={0.35} fill="#fff" />
				<Ikon ad="saat" x={170} y={650} s={0.95} r={-10} /><Ikon ad="ekmek" x={395} y={800} s={0.95} r={8} /><Ikon ad="goz" x={2160} y={650} s={0.95} r={-6} /><Ikon ad="telefon" x={2400} y={780} s={0.95} r={4} />
				<Ikon ad="kapi" x={330} y={300} s={1.15} r={-6} /><Ikon ad="ampul" x={2230} y={300} s={1.2} r={8} />
			</Tam>
			<Cikartma k={6}>{ikili({x: 806, y: 540, s: 1.8}, {x: 1760, y: 540, s: 1.8})}</Cikartma>
			<Tam w={2560} h={1440}><MasaCiz w={2560} h={1440} y={1020} /></Tam>
			<Yazi x={1280} y={538} s={146} alt={44} />
			{kilavuz ? <Tam w={2560} h={1440}><rect x={507} y={508.5} width={1546} height={423} fill="none" stroke="#f0f" strokeWidth={6} /></Tam> : null}
		</AbsoluteFill>
	);
};

/** Instagram'da profilin en üstüne sabitlenecek tanıtım gönderisi (4:5; ızgaradaki 3:4 kırpmada da güvenli) */
export const MarkaTanitim: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: `radial-gradient(80% 60% at 50% 46%, ${ACIK}, ${ORTA} 62%, ${KOYU})`, overflow: 'hidden'}}>
			<Tam w={1080} h={1350}><Isin x={540} y={640} r={1200} /><Ikon ad="saat" x={165} y={200} s={0.8} r={-10} /><Ikon ad="goz" x={915} y={200} s={0.8} r={8} /><Ikon ad="ampul" x={160} y={440} s={0.7} r={-8} /><Ikon ad="telefon" x={920} y={440} s={0.7} r={4} /></Tam>
			<Cikartma k={7}>{ikili({x: 335, y: 650, s: 1.72}, {x: 800, y: 650, s: 1.72})}</Cikartma>
			<Tam w={1080} h={1350}><MasaCiz w={1080} h={1350} y={1150} /></Tam>
			<Yazi x={540} y={110} s={186} alt={50} />
		</AbsoluteFill>
	);
};
