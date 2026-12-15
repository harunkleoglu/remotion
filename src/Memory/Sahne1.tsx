// Rekonstrüktif Bellek · Sahne 1 devamı (kafe).
// C: Can, ters açı (Mert'in omzu önde, odak dışı): "Ne köpeği? Kazdı o!" — düz, kuru.
// K: Mert yakın plan: "Kaz mı?!" — kaşlar havada, ani yakınlaşma (crash zoom).
// G: Mert'in gözüne aşırı yakın; gözbebeğinde gün batımı ve dörtnala gelen köpek belirir → beyaz flaş (Sahne 2'ye geçiş).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Expression} from '../Cast/characters';
import {CAN, MERT} from '../Cast/memory';
import {nextId} from '../Cast/paint';
import {POSES, Pose} from '../Cast/poses';
import {Actor, easeIn, easeInOut, easeOut, H, Layer, range, smooth01, W} from '../EvGenci/props';
import {Cafe, CAFE_LIGHT} from './Cafe';
import {dogGallop, dogLowest, gallopBody, MastiffDog} from './Dog';

// ---------- C: Can ----------
const DEADPAN: Expression = {name: 'Düz', eyeOpen: 0.68, look: [1.2, 0], brows: [0.5, 0.5, -0.4, 0], mouth: 'neutral'};
const CAN_TABLE: Pose = {
	...POSES.oturma,
	id: 'c-masa',
	name: 'Masada, kollar masada',
	prop: undefined,
	lean: 8,
	head: {pitch: 3, yaw: -4},
	r: {h: [-0.06, -0.06, 0.46], pole: [0.6, 0.6, -0.5], hand: 'relaxed', dir: [-0.3, -0.3, 0.9], palm: [0, 1, 0.2]},
	l: {h: [0.14, -0.06, 0.44], pole: [0.6, 0.6, -0.5], hand: 'relaxed', dir: [0.3, -0.3, 0.9], palm: [0, 1, 0.2]},
};
const MERT_BACK: Pose = {...POSES.oturma, id: 'm-arka', name: 'Masada (arkadan)', prop: undefined, lean: 8, head: {pitch: 2, yaw: -10}};

export const ShotCan: React.FC<{f: number; lf: number; talk: number; blink: number}> = ({f, lf, talk, blink}) => {
	const t = lf / 30;
	const z = 1.04 + 0.03 * easeInOut(range(t, 0, 2));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '420px 700px'}}>
				{/* ters açı: aynı kafe, ayna görüntüsü; pencere artık solda */}
				<AbsoluteFill style={{transform: 'scaleX(-1)'}}>
					<Cafe f={f} blur={8} />
				</AbsoluteFill>
				<Actor c={CAN} pose={CAN_TABLE} view={26} expr={DEADPAN} talk={talk} blink={blink} x={430} y={70} s={3.0} rim={CAFE_LIGHT.rim} />
				<AbsoluteFill style={{transform: 'scaleX(-1)'}}>
					<Cafe f={f} part="table" />
				</AbsoluteFill>
				{/* Mert: ön planda, sırtı dönük, odak dışı */}
				<Actor c={MERT} pose={MERT_BACK} view={160} blink={0} x={1000} y={120} s={3.6} blur={11} />
				<AbsoluteFill style={{background: 'radial-gradient(70% 55% at 12% 30%, rgba(255,214,160,0.28), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(70% 50% at 42% 40%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)'}} />
		</AbsoluteFill>
	);
};

// ---------- K: Mert "Kaz mı?!" ----------
const SHOCK: Expression = {name: 'Şok', eyeOpen: 1.42, look: [-0.6, 0], brows: [-9, -9, 3.2, -1.2], mouth: 'o'};
const MERT_SHOCK: Pose = {...POSES.oturma, id: 'm-sok', name: 'Şok', prop: undefined, lean: -4, head: {pitch: -4, yaw: -8}};

export const ShotKaz: React.FC<{f: number; lf: number; talk: number; hit: number}> = ({f, lf, talk, hit}) => {
	const t = lf / 30;
	// "Kaz"da ani yakınlaşma, sonra hafif titreme
	const crash = easeOut(range(t, hit, hit + 0.2));
	const z = 1.0 + 0.2 * crash;
	const jit = crash > 0 ? Math.sin(lf * 2.3) * 3 * (1 - range(t, hit + 0.2, hit + 0.6)) : 0;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `translate(${jit}px, ${jit * 0.5}px) scale(${z})`, transformOrigin: '540px 640px'}}>
				<Cafe f={f} blur={12} />
				<Actor c={MERT} pose={MERT_SHOCK} view={-16} expr={SHOCK} talk={talk} blink={0} x={560} y={-620} s={4.6} rim={CAFE_LIGHT.rim} />
				<AbsoluteFill style={{background: 'radial-gradient(70% 55% at 85% 30%, rgba(255,214,160,0.25), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(70% 50% at 52% 36%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.6) 100%)'}} />
		</AbsoluteFill>
	);
};

// ---------- G: göz ----------
const SKIN = {skin: '#d9a27c', sh: '#a86c4e', dark: '#6e4230', iris: '#3a2618', irisHi: '#7a5434', lash: '#1f1410'};

/** Mert'in gözü (aşırı yakın). k: 0 → 1 itme; gözbebeği genişler, yansıma belirir */
export const ShotEye: React.FC<{f: number; lf: number; dur: number}> = ({f, lf, dur}) => {
	const t = lf / 30;
	const p = easeIn(range(t, 0.05, dur));
	const cx = 540;
	const cy = 900;
	const z = 1 + 5.5 * p * p;
	const pupil = 92 + 44 * smooth01(range(t, 0.1, 0.8));
	const refl = smooth01(range(t, 0.15, 0.9));
	const flash = smooth01(range(t, dur - 0.32, dur));
	const blinkLid = 0; // göz açık, sabit
	const id = nextId('iris');
	const ph = 0.3 + t * 0.9;
	const dp = dogGallop(ph);
	const db = gallopBody(ph);
	const low = dogLowest(dp);
	// göz kapağı kontur: badem
	const eyeW = 470;
	const top = (x: number) => cy - 230 * Math.sqrt(Math.max(0, 1 - ((x - cx) / eyeW) ** 2)) * (1 - 0.18 * ((x - cx) / eyeW)) + blinkLid;
	const bot = (x: number) => cy + 175 * Math.sqrt(Math.max(0, 1 - ((x - cx) / eyeW) ** 2));
	const xs = Array.from({length: 41}, (_, i) => cx - eyeW + (i / 40) * 2 * eyeW);
	const almond = `M${xs.map((x) => `${x.toFixed(1)} ${top(x).toFixed(1)}`).join(' L')} L${xs
		.slice()
		.reverse()
		.map((x) => `${x.toFixed(1)} ${bot(x).toFixed(1)}`)
		.join(' L')} Z`;
	return (
		<AbsoluteFill style={{background: SKIN.skin}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${cx}px ${cy}px`}}>
				<Layer>
					<defs>
						<radialGradient id={`${id}-skin`} cx="0.35" cy="0.3" r="0.9">
							<stop offset="0" stopColor="#e9b892" />
							<stop offset="0.6" stopColor={SKIN.skin} />
							<stop offset="1" stopColor={SKIN.sh} />
						</radialGradient>
						<radialGradient id={`${id}-white`} cx="0.45" cy="0.4" r="0.7">
							<stop offset="0" stopColor="#f6ece2" />
							<stop offset="0.75" stopColor="#e6d3c4" />
							<stop offset="1" stopColor="#b88e78" />
						</radialGradient>
						<radialGradient id={`${id}-iris`}>
							<stop offset="0" stopColor={SKIN.irisHi} />
							<stop offset="0.55" stopColor="#5a3c24" />
							<stop offset="0.9" stopColor={SKIN.iris} />
							<stop offset="1" stopColor="#140b06" />
						</radialGradient>
						<linearGradient id={`${id}-sun`} x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#2b1b3d" />
							<stop offset="0.55" stopColor="#c45a44" />
							<stop offset="1" stopColor="#ffc27a" />
						</linearGradient>
						<clipPath id={`${id}-eye`}>
							<path d={almond} />
						</clipPath>
						<clipPath id={`${id}-ir`}>
							<circle cx={cx} cy={cy - 10} r={215} />
						</clipPath>
					</defs>
					<rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#${id}-skin)`} />
					{/* göz çukuru gölgesi ve üst kapak katı */}
					<ellipse cx={cx + 10} cy={cy - 40} rx={600} ry={360} fill={SKIN.sh} opacity={0.35} />
					<path d={`M${cx - 520} ${cy - 250} Q${cx} ${cy - 420} ${cx + 520} ${cy - 230}`} fill="none" stroke={SKIN.dark} strokeWidth={14} strokeLinecap="round" opacity={0.45} />
					{/* kaş (kalkık, şaşkın) */}
					<path d={`M${cx - 520} ${cy - 470} Q${cx - 60} ${cy - 640} ${cx + 540} ${cy - 520}`} fill="none" stroke="#2a1c14" strokeWidth={70} strokeLinecap="round" opacity={0.9} />
					{/* göz */}
					<g clipPath={`url(#${id}-eye)`}>
						<rect x={cx - eyeW} y={cy - 260} width={eyeW * 2} height={460} fill={`url(#${id}-white)`} />
						{/* damarcıklar */}
						{[-1, 1].map((sg) => (
							<path key={sg} d={`M${cx + sg * 450} ${cy + 20} q${-sg * 60} -20 ${-sg * 120} 6 q${-sg * 40} 10 ${-sg * 70} -8`} fill="none" stroke="#c46a64" strokeWidth={3} opacity={0.35} />
						))}
						<circle cx={cx} cy={cy - 10} r={226} fill="#120a06" opacity={0.5} />
						<circle cx={cx} cy={cy - 10} r={215} fill={`url(#${id}-iris)`} />
						{/* iris lifleri */}
						{Array.from({length: 72}, (_, i) => {
							const a = (i / 72) * Math.PI * 2;
							const r0 = pupil + 8;
							const r1 = 205 - (i % 3) * 14;
							return <line key={i} x1={cx + Math.cos(a) * r0} y1={cy - 10 + Math.sin(a) * r0} x2={cx + Math.cos(a + 0.03) * r1} y2={cy - 10 + Math.sin(a + 0.03) * r1} stroke={i % 2 ? '#8a6240' : '#24150c'} strokeWidth={i % 2 ? 3 : 2} opacity={0.45} />;
						})}
						<circle cx={cx} cy={cy - 10} r={pupil} fill="#050302" />
						{/* yansıma: gün batımı ve kovalayan köpek (Mert'in anısı) */}
						<g clipPath={`url(#${id}-ir)`} opacity={refl}>
							<rect x={cx - 215} y={cy - 225} width={430} height={430} fill={`url(#${id}-sun)`} opacity={0.85} />
							<circle cx={cx + 30} cy={cy + 40} r={60} fill="#fff2d0" opacity={0.75} />
							<rect x={cx - 215} y={cy + 80} width={430} height={140} fill="#1c0e10" />
							<g transform={`translate(${cx + 40} ${cy + 86 + db.lift * 0.32}) scale(0.32) rotate(${db.pitch} 0 ${-low}) translate(0 ${-low})`}>
								<MastiffDog p={dp} f={f * 0.4} light="back" rimDir={[4, -4]} />
							</g>
						</g>
						{/* kornea parıltısı (pencere) */}
						<path d={`M${cx - 150} ${cy - 150} l70 -12 l10 60 l-70 12 Z`} fill="#fff" opacity={0.75 - 0.4 * refl} />
						<circle cx={cx + 110} cy={cy + 70} r={14} fill="#fff" opacity={0.5} />
						{/* üst kapak gölgesi göze düşer */}
						<path d={almond} fill="none" stroke="#3a2016" strokeWidth={40} opacity={0.35} />
					</g>
					{/* kirpikler */}
					{xs.filter((_, i) => i % 2 === 0 && i > 2 && i < 38).map((x, i) => {
						const y = top(x);
						const u = (x - cx) / eyeW;
						return <path key={i} d={`M${x} ${y} q${20 + 30 * u} -40 ${40 + 50 * u} -${70 - 20 * Math.abs(u)}`} fill="none" stroke={SKIN.lash} strokeWidth={7} strokeLinecap="round" />;
					})}
					<path d={`M${xs[0]} ${bot(xs[0])} ${xs.map((x) => `L${x} ${bot(x) + 4}`).join(' ')}`} fill="none" stroke={SKIN.dark} strokeWidth={6} opacity={0.5} />
				</Layer>
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(60% 45% at 50% 47%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)'}} />
			<AbsoluteFill style={{background: '#fff6e8', opacity: flash}} />
		</AbsoluteFill>
	);
};
