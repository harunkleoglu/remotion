// "Parmakların suda neden buruşur?" · sahneler. Kareler sahne içi yereldir; anlar timing.ts'e göre.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {blinkAt, Cam, mix, Pill, pop} from '../BlindSpot/Shots';
import {Kitchen, Txt} from '../Bread/Hooks';
import {rnd} from '../Bread/parts';
import {ECE, Expression} from '../Cast/characters';
import {V2} from '../Cast/geom';
import {CAN} from '../Cast/memory';
import {resetIds, S} from '../Cast/paint';
import {POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, easeInOut, easeOut, Layer, range} from '../EvGenci/props';
import {impulse} from '../Kit/Scenes';
import {Kadraj, Kesme} from '../YeniYil/Shots';
import {Avuc, AvucProps, Balon, Bilye, Dag, Damla, DOKTOR, ekran, EL, elArasi, Eldiven, Kabarcik, Kap, Kase, kesit, Kopuk, kivrimYolu, Lastik, Lavabo, mercek, nokta, oynat, ParmakIci, Sinirler, TUTAN} from './parts';
import {T} from './timing';

const E = (name: string, eyeOpen: number, look: [number, number], brows: [number, number, number, number], mouth: Expression['mouth']): Expression => ({name, eyeOpen, look, brows, mouth});
const SASKIN = E('Şaşkın', 1.25, [-1.6, 0.4], [-7, -7, 2, 0], 'o');
const SUPHE = E('Şüpheli', 0.85, [-1.6, 0.6], [-6, 1, 1, -1], 'side');
const SOK = E('Şok', 1.45, [-1.2, 0.2], [-9, -9, 3, 0], 'o');
const CIDDI = E('Ciddi', 0.8, [0.4, 1.8], [1, 1, -2, 0], 'neutral');
const DIKKAT = E('Dikkat', 1, [0.6, 1.6], [-4, -1, 0, 0], 'side');
const UZGUN = E('Üzgün', 1.1, [0, 1.6], [-6, -6, 4, 0], 'o');
const SEVINC = E('Sevinç', 1.05, [0.6, 0], [-5, -5, 1, 0], 'smile');
const HIRS = E('Hırslı', 0.95, [0, 1.6], [2, 2, -3, 0], 'side');
const DONUK = E('Donuk', 0.62, [1.8, 0.8], [-1, -1, 0, 0], 'neutral');
const MUZIP = E('Muzip', 0.95, [-1.6, 0.4], [-4, -2, 1, 0], 'smile');
const k30 = (t: number, a: number) => Math.round((t - a) * 30);
const Ust: React.FC<{c?: string; o?: number}> = ({c = '46,22,8', o = 1}) => <AbsoluteFill style={{opacity: o, background: `linear-gradient(180deg, rgba(${c},0.82) 0%, rgba(${c},0.5) 19%, rgba(${c},0) 33%)`}} />;
const SICAK = 'rgba(255,225,180,0.5)';

// ---------------------------------------------------------------- ortak: bulaşık başı
const TEZ = 1290;
const C0 = {x: 585, y: 500, s: 1.86};
const Tezgah: React.FC = () => (
	<g><rect y={TEZ} width={1080} height={700} fill="#5f8f93" /><rect y={TEZ} width={1080} height={170} fill="#efe6d8" /><rect y={TEZ + 170} width={1080} height={18} fill="#a99d8a" />
		{[0, 1].map((i) => <rect key={i} x={24 + i * 526} y={TEZ + 222} width={506} height={900} rx={14} fill="#70a5a8" />)}</g>
);
/** Can lavabonun başında; el: öne uzattığı dev el, sis/k ile */
const Basinda: React.FC<{f: number; expr: Expression; el: AvucProps; blink?: number; yaw?: number; talk?: number; sal?: number; egil?: number; sol?: V2; ekstra?: React.ReactNode; arka?: React.ReactNode}> = ({f, expr, el, blink = 0, yaw = -12, talk = 0, sal = Math.sin(f / 8) * 2.2, egil = 0, sol, ekstra, arka}) => {
	const n = Math.sin(f / 13) * 3;
	const C = reach(CAN, C0, {...POSES.ayakta, view: -6, lean: 4 + egil, shrug: 2 + Math.sin(f / 13), head: {pitch: 5, yaw, roll: -3 + Math.sin(f / 17) * 2}}, {
		r: {p: [el.x + 14, 1150], z: 50, hand: 'fist', pole: [0.9, 0.5, -0.3]}, l: sol ? {p: sol, z: 130, hand: 'open', pole: [0.9, 0.6, -0.3], dir: [-0.8, -0.1, 0.6], palm: [0, -1, 0.3]} : {p: [770, 1318 + Math.sin(f / 5) * 8], z: 110, hand: 'relaxed', pole: [0.8, 0.4, -0.4]},
	});
	return (
		<>
			<Kitchen blur={5} />
			{arka}
			<Actor c={CAN} pose={C.pose} expr={expr} blink={blink} talk={talk} x={C0.x} y={C0.y + n} s={C0.s} rim={SICAK} />
			<Layer>
				<Tezgah />
				<Lavabo x={470} y={TEZ + 62} w={720} f={f} />
				<defs><clipPath id="lavabo-ust"><rect x={-400} y={-400} width={2000} height={TEZ + 480} /></clipPath></defs>
				<g clipPath="url(#lavabo-ust)"><Avuc {...el} /></g>
				<Kopuk x0={170} x1={790} y={TEZ + 62} f={f} n={40} h={54} />
				<Lavabo x={470} y={TEZ + 62} w={720} f={f} on />
				<Dag x={908} y={TEZ + 70} s={0.86} sal={sal} />
			</Layer>
			{ekstra}
		</>
	);
};
/** Elden damlayan su */
const Damlalar: React.FC<{h: AvucProps; f: number; n?: number}> = ({h, f, n = 5}) => <g>{Array.from({length: n}, (_, i) => { const q = ((f + i * 9) % 30) / 30, p = nokta((h.el ?? EL)[i % 5], 0.35, i % 2 ? 0.9 : -0.9), e = ekran(h, p); return <Damla key={i} x={e[0]} y={e[1] + q * q * 560} r={11 * (1 - q * 0.3)} o={q < 0.9 ? 1 : 0} />; })}</g>;

// ---------------------------------------------------------------- 1 · buruşuk parmaklar
export const Hook: React.FC = () => {
	const f = useCurrentFrame();
	resetIds('ilk');
	const sal = Math.sin(f / 7);
	const el: AvucProps = {x: 262 + sal * 5, y: 1150 - impulse(f, 4) * 20, s: 690, rot: -5 + sal * 2.4, k: 1, kolAt: 285, islak: 1, el: oynat(EL, [0, 1, 2, 3, 4].map((i) => Math.sin(f / 5 + i * 0.9) * 2.4))};
	const plan: Kesme[] = [[30, 80, 1.58, 372, 700, 870, 1.72]];
	return (
		<AbsoluteFill style={{background: '#8d5b3c'}}>
			<Kadraj f={f} plan={plan}><Cam z={1 + f * 0.0014} cx={380} cy={900}>
				<Basinda f={f} expr={SASKIN} el={el} blink={blinkAt(f, 20)} ekstra={<Layer><Damlalar h={el} f={f + 12} /></Layer>} />
			</Cam></Kadraj>
			<Ust />
			<Txt top={196} a="PARMAKLARIN SUDA" b="NEDEN BURUŞUR?" size={98} />
		</AbsoluteFill>
	);
};

/** Kapak: başlık 3:4 ve 4:5 kırpmanın içinde */
export const BurusukKapak: React.FC = () => {
	resetIds('kpk');
	const el: AvucProps = {x: 270, y: 1150, s: 720, rot: -5, k: 1, kolAt: 285, islak: 1};
	return (
		<AbsoluteFill style={{background: '#8d5b3c'}}>
			<Kadraj f={0} plan={[[0, 9, 1.34, 398, 800, 1075, 1.34]]}><Basinda f={12} expr={SASKIN} el={el} sal={0} ekstra={<Layer><Damlalar h={el} f={9} /></Layer>} /></Kadraj>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(46,22,8,0.9) 0%, rgba(46,22,8,0.72) 27%, rgba(46,22,8,0) 41%)'}} />
			<Txt top={330} a="PARMAKLARIN SUDA" b="NEDEN BURUŞUR?" size={102} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 2 · "su çekip şişiyor sanıyorsun"
const Dip: React.FC<{f: number; koyu?: number}> = ({f, koyu = 0}) => (
	<>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #9fe0f4 0%, #4db3dc 22%, #1f7db4 62%, #0e4f84 100%)'}} />
		<Layer opacity={0.5}>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${60 + i * 240 + Math.sin(f / 20 + i) * 30} -40 L${-80 + i * 240} 1960 H${90 + i * 240} L${150 + i * 240 + Math.sin(f / 20 + i) * 30} -40 Z`} fill="#fff" opacity={0.13} />)}</Layer>
		<AbsoluteFill style={{background: `rgba(4,22,50,${koyu})`}} />
	</>
);
const MI = k30(4.16, T.sis);
export const Sis: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const sisA = [0, 1, 2, 3, 4].map((i) => easeOut(range(f, 5 + i * 6, 17 + i * 6)) * (1 + impulse(f, 12 + i * 6) * 0.14));
	const uc = f >= MI;
	const sal = Math.sin(f / 7) * 2;
	if (!uc) {
		const el: AvucProps = {x: 540, y: 1560, s: 1080, rot: sal, kolAt: 260, k: 0, sis: sisA, el: oynat(EL, [6, 7, 1, -4, -9].map((a, i) => a * sisA[i]))};
		return (
			<AbsoluteFill><Dip f={f} />
				<Cam z={1 + f * 0.0016}>
					<Layer><Kabarcik f={f} n={18} t={3} /><Avuc {...el} />
						{/* parmağa koşan su damlaları */}
						{Array.from({length: 20}, (_, i) => { const q = ((f * 1.6 + rnd(i, 3) * 30) % 30) / 30, p = ekran(el, nokta(el.el![i % 5], 0.3 + rnd(i, 4) * 0.65, i % 2 ? 1 : -1, 0, sisA[i % 5])), yon = (i % 2 ? 1 : -1) * (0.5 + rnd(i, 5)); return <Damla key={i} x={p[0] + yon * 230 * (1 - q)} y={p[1] - 130 * (1 - q) * (rnd(i, 6) - 0.2)} r={19 * (1 - q * 0.55)} o={Math.min(1, q * 4) * (1 - Math.max(0, q - 0.85) * 6)} />; })}
					</Layer>
				</Cam>
			</AbsoluteFill>
		);
	}
	const g = f - MI, son = range(f, 62, 66);
	const s2 = 1.15 * (1 - son) * (1 + 0.05 * Math.sin(g * 1.3));
	const el: AvucProps = {x: 300, y: 1130, s: 640, rot: -4 + Math.sin(g / 3) * 3, k: 0, sis: s2, kolAt: 285, el: oynat(EL, [6, 7, 1, -4, -9].map((a) => a * (1 - son)))};
	return (
		<AbsoluteFill><Kadraj f={f} plan={[[MI, 200, 1.32, 430, 760, 860, 1.42]]}><Basinda f={f + 20} expr={SOK} yaw={-14 - g * 0.1} el={el} blink={blinkAt(g, 12)} ekstra={son > 0 && son <= 1 && f < 70 ? <Layer>{[0, 1, 2, 3, 4].map((i) => { const p = ekran(el, nokta(EL[i], 1.0)); const t = range(f, 62, 70); return <path key={i} d={`M${p[0] - 24 - t * 40} ${p[1] - 20 - t * 30} l${-20} -18 M${p[0]} ${p[1] - 30 - t * 46} v-26 M${p[0] + 24 + t * 40} ${p[1] - 20 - t * 30} l20 -18`} stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={1 - t} />; })}</Layer> : null} /></Kadraj></AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 3 · siniri çalışmayan parmak
/** kâsedeki el: parmaklar aşağıda; işaret parmağı düz kalır */
const KASE_EL: AvucProps = {x: 540, y: 560, s: 690, rot: 180, kolAt: 120};
const Masa: React.FC<{y: number; wall?: string; alt?: string}> = ({y, wall = '#cfe3e6', alt = '#9cc0c6'}) => <><AbsoluteFill style={{background: `linear-gradient(180deg, ${wall}, ${alt} ${(y / 1920) * 100}%)`}} /><Layer><rect y={y} width={1080} height={1920 - y} fill="#b98457" /><rect y={y} width={1080} height={26} fill="#d9a877" />{[0, 1, 2].map((i) => <path key={i} d={`M0 ${y + 110 + i * 130} Q400 ${y + 90 + i * 130} 1080 ${y + 122 + i * 130}`} fill="none" stroke="#8f5f38" strokeWidth={6} opacity={0.4} />)}</Layer></>;
const Saat: React.FC<{x: number; y: number; r: number; d: number}> = ({x, y, r, d}) => <g transform={`translate(${x} ${y})`}><circle r={r + 14} fill="#3f5b66" /><circle r={r} fill="#fff" />{Array.from({length: 12}, (_, i) => <path key={i} d={`M0 ${-r + 10} V${-r + (i % 3 ? 20 : 30)}`} transform={`rotate(${i * 30})`} stroke="#3f5b66" strokeWidth={i % 3 ? 5 : 9} />)}<path d={`M0 8 V${-r * 0.72}`} stroke="#22323a" strokeWidth={9} strokeLinecap="round" transform={`rotate(${d * 6})`} /><path d={`M0 8 V${-r * 0.46}`} stroke="#22323a" strokeWidth={12} strokeLinecap="round" transform={`rotate(${120 + d / 2})`} /><circle r={10} fill="#d8433f" /></g>;
const SONUK = k30(5.5, T.test), DUZ_AT = k30(7.16, T.test);
export const Test: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const gir = easeOut(range(f, -3, 12));
	const kb = easeInOut(range(f, 24, 78));
	const k = [kb, 0, kb, kb, kb];
	const kirp = f > SONUK && f < SONUK + 16 ? (Math.floor(f / 2) % 2) : f >= SONUK + 16 ? 0 : 1;
	const sin = easeOut(range(f, 4, 14)) * (1 - 0.72 * range(f, 62, 76));
	const h: AvucProps = {...KASE_EL, y: KASE_EL.y - (1 - gir) * 260, rot: 180 + Math.sin(f / 12) * 1.2, k, el: oynat(EL, [0, 1, 2, 3, 4].map((i) => Math.sin(f / 9 + i) * 1.1))};
	const isaret = ekran(h, nokta(h.el![1], 0.85));
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[SONUK + 4, DUZ_AT - 4, 1.75, 470, 940, 860, 1.85], [DUZ_AT - 4, 200, 2.25, 480, 1130, 900, 2.45]]}>
				<Masa y={1330} /><Layer blur={2}><Saat x={860} y={420} r={104} d={f * 0.36} /></Layer>
				<Layer>
					<Kase x={540} y={1440} w={820} h={600} part="back" f={f} />
					<Avuc {...h} ic={<g opacity={sin}><Sinirler yan={[1, kirp, 1, 1, 1]} darbe={((f % 34) / 34) * 1.2} w={0.9} /></g>} />
					<Kabarcik f={f} n={12} y0={940} y1={1430} x0={230} x1={850} r={11} t={5} hiz={2} />
					<Kase x={540} y={1440} w={820} h={600} part="front" f={f} />
					{f >= DUZ_AT ? <g transform={`translate(${isaret[0]} ${isaret[1]}) scale(${pop(f, DUZ_AT)})`}><ellipse rx={56} ry={92} transform="rotate(-8)" fill="none" stroke="#ffd23f" strokeWidth={10} strokeDasharray="26 15" strokeDashoffset={-f * 1.5} /></g> : null}
				</Layer>
			</Kadraj>
			{f >= DUZ_AT + 6 ? <Pill y={250} t="DÜMDÜZ KALDI" bg="#ffd23f" size={72} a={pop(f, DUZ_AT + 6)} /> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 4 · doktor büyüteçle bakıyor
const GAG = k30(10.24, T.doktor);
const D0 = {x: 600, y: 330, s: 1.5};
export const Doktor: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const g = easeInOut(range(f, GAG, GAG + 11));
	const gez = easeInOut(range(f, 8, 46));
	const el: AvucProps = {...KASE_EL, x: 400, y: 690, s: 560, k: [1, 0, 1, 1, 1], kolAt: 110, rot: 176 + Math.sin(f / 14), kol: '#4f7fb8', kolSh: '#31588a'};
	const uc = [4, 3, 2, 1].map((i) => ekran(el, nokta(EL[i], 0.84)));
	const u = gez * 3, j = Math.min(2, Math.floor(u));
	const hedef: V2 = [mix(uc[j][0], uc[j + 1][0], u - j), mix(uc[j][1], uc[j + 1][1], u - j)];
	const goz: V2 = [D0.x - 24, D0.y + 72];
	const m: V2 = [mix(hedef[0], goz[0] - 26, g), mix(hedef[1], goz[1], g) - Math.sin(g * Math.PI) * 30];
	const R = 108, sap = mix(-48, 32, g), rad = (sap * Math.PI) / 180;
	const tut: V2 = [m[0] + Math.cos(rad) * (R + 96), m[1] + Math.sin(rad) * (R + 96)];
	const D = reach(DOKTOR, D0, {...POSES.ayakta, view: -16, lean: 12 - 8 * g, head: {pitch: 12 - 9 * g, yaw: -8 + 10 * g, roll: -5 + 4 * g}}, {l: {p: tut, z: 120, hand: 'fist', pole: [0.9, 0.5, -0.3]}, r: {p: [250, 1190], z: 60, hand: 'open', pole: [0.9, 0.4, -0.4]}});
	const doktor = <Actor c={DOKTOR} pose={D.pose} expr={g > 0.6 ? E('Bakış', 1.2, [-0.4, 0.2], [-6, -6, 1, 0], 'smile') : CIDDI} blink={blinkAt(f, 20)} x={D0.x} y={D0.y + Math.sin(f / 13) * 2} s={D0.s} />;
	const Ic: React.FC = () => <><Masa y={1220} wall="#dfeee8" alt="#a9cbbd" /><Layer><Kase x={400} y={1330} w={640} h={470} part="back" f={f} /><Avuc {...el} /><Kase x={400} y={1330} w={640} h={470} part="front" f={f} /></Layer></>;
	const Z = mix(2.1, 2.5, g);
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, 30, 1.55, 430, 1080, 960, 1.62], [30, GAG, 1, 540, 960, 960, 1.05], [GAG + 9, 200, 1.9, 560, 470, 760, 2.02]]}>
				<Masa y={1220} wall="#dfeee8" alt="#a9cbbd" />
				<Layer blur={2}><rect x={70} y={250} width={270} height={360} rx={10} fill="#fff" /><path d="M110 320 H300 M110 372 H270 M110 424 H300 M110 476 H230" stroke="#9cb8c4" strokeWidth={14} strokeLinecap="round" /><g transform="translate(880 410)"><rect x={-74} y={-74} width={148} height={148} rx={22} fill="#fff" /><path d="M0 -46 V46 M-46 0 H46" stroke="#e0483e" strokeWidth={28} /></g></Layer>
				{doktor}
				<Layer><rect y={1220} width={1080} height={700} fill="#b98457" /><rect y={1220} width={1080} height={26} fill="#d9a877" /><Kase x={400} y={1330} w={640} h={470} part="back" f={f} /><Avuc {...el} /><Kase x={400} y={1330} w={640} h={470} part="front" f={f} /></Layer>
				{/* büyüteç: aynı sahnenin büyütülmüş hâli */}
				<AbsoluteFill style={{clipPath: `circle(${R}px at ${m[0]}px ${m[1]}px)`}}><AbsoluteFill style={{transformOrigin: `${m[0]}px ${m[1]}px`, transform: `scale(${Z})`}}>{g < 0.5 ? <Ic /> : <>{<Masa y={1220} wall="#dfeee8" alt="#a9cbbd" />}<div style={{position: 'absolute', inset: 0, transform: `translate(${m[0] - goz[0]}px, ${m[1] - goz[1]}px)`}}>{doktor}</div></>}</AbsoluteFill></AbsoluteFill>
				<Layer><g transform={`translate(${m[0]} ${m[1]}) rotate(${sap})`}><rect x={R + 6} y={-17} width={170} height={34} rx={17} fill="#5a3a22" /><rect x={R + 6} y={-17} width={170} height={12} rx={6} fill="#9a6a42" /><circle r={R + 7} fill="none" stroke="#c9a13c" strokeWidth={20} /><circle r={R + 12} fill="none" stroke="#fff0b8" strokeWidth={4} opacity={0.8} /></g><path d={`M${m[0] - 70} ${m[1] - 30} A78 78 0 0 1 ${m[0] - 20} ${m[1] - 76}`} fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={0.7} /></Layer>
				<AbsoluteFill style={{clipPath: `circle(44px at ${D.l[0]}px ${D.l[1]}px)`}}>{doktor}</AbsoluteFill>
			</Kadraj>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 5 · emri su değil, sinirler veriyor
const SINIR_AT = k30(13.34, T.emir);
const SuPatron: React.FC<{x: number; y: number; s: number; f: number; kus: number}> = ({x, y, s, f, kus}) => {
	const bag = Math.max(0, Math.sin(f / 2.1)) * (1 - kus);
	return (
		<g transform={`translate(${x} ${y + Math.sin(f / 5) * 7}) scale(${s * (1 + bag * 0.04)} ${s * (1 - bag * 0.03)}) rotate(${Math.sin(f / 3) * 3 * (1 - kus)})`}>
			<path d="M0 -250 C60 -130 160 -50 160 50 A160 156 0 1 1 -160 50 C-160 -50 -60 -130 0 -250 Z" fill="#58bdf0" /><path d="M0 -250 C60 -130 160 -50 160 50 A160 156 0 0 1 20 205 C130 150 110 -20 0 -250 Z" fill="#1f7fc0" opacity={0.5} /><path d="M-108 40 A112 112 0 0 0 -62 138" fill="none" stroke="#fff" strokeWidth={20} strokeLinecap="round" opacity={0.85} />
			{/* kaptan şapkası */}
			<g transform="translate(0 -128) rotate(-7)"><path d="M-104 0 Q0 -46 104 0 L90 38 Q0 8 -90 38 Z" fill="#1d2c4f" /><path d="M-118 -6 Q-130 -76 -40 -92 Q0 -112 40 -92 Q130 -76 118 -6 Q0 -54 -118 -6 Z" fill="#fff" /><circle cx={0} cy={-38} r={17} fill="#ffcb3d" /></g>
			{[-52, 52].map((u) => <g key={u}><ellipse cx={u} cy={14} rx={30} ry={34} fill="#fff" /><circle cx={u + 9} cy={18 + kus * 8} r={14} fill="#10233c" /><path d={kus > 0.5 ? `M${u - 32} ${u < 0 ? -22 : -36} L${u + 32} ${u < 0 ? -36 : -22}` : `M${u - 32} ${u < 0 ? -42 : -14} L${u + 32} ${u < 0 ? -14 : -42}`} stroke="#10233c" strokeWidth={13} strokeLinecap="round" /></g>)}
			{kus > 0.5 ? <path d="M-30 104 Q0 84 30 104" fill="none" stroke="#10233c" strokeWidth={12} strokeLinecap="round" /> : <ellipse cx={0} cy={92} rx={34 + bag * 12} ry={14 + bag * 32} fill="#10233c" />}
		</g>
	);
};
export const Emir: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	if (f < SINIR_AT) {
		const kus = range(f, 38, 41);
		const el: AvucProps = {x: 815, y: 1640, s: 960, rot: -3 + Math.sin(f / 11), kolAt: 900, k: 0};
		return (
			<AbsoluteFill><Dip f={f} /><Cam z={1.02 + f * 0.0014} cx={400} cy={900}>
				<Layer><Kabarcik f={f} n={16} t={8} /><Avuc {...el} /><SuPatron x={235} y={800} s={1.12} f={f} kus={kus} />
					{kus < 0.5 ? [0, 1, 2].map((i) => { const q = ((f * 2.4 + i * 12) % 36) / 36; return <path key={i} d={`M${400 + q * 190} ${870 - 70 - q * 60} q${36 + q * 20} ${70 + q * 60} 0 ${140 + q * 120}`} fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={(1 - q) * Math.min(1, q * 5)} />; }) : null}</Layer>
			</Cam>{f > 5 && f < 38 ? <Pill x={430} y={330} t="BURUŞ!" bg="#fff" size={96} a={pop(f, 6) * (1 + 0.03 * Math.sin(f * 1.9))} /> : null}</AbsoluteFill>
		);
	}
	const g = f - SINIR_AT, d = range(g, 3, 24) * 1.35;
	const kb = easeOut(range(g, 20, 34));
	const el: AvucProps = {x: 520, y: 1590, s: 1130, rot: Math.sin(f / 14) * 1.5, kolAt: 900, k: kb, cam: 0.62 * (1 - 0.35 * kb)};
	return (
		<AbsoluteFill><Dip f={f} koyu={0.62} />
			<Kadraj f={g} plan={[[22, 200, 1.5, 560, 760, 850, 1.62]]}><Layer><Kabarcik f={f} n={14} t={9} /><Avuc {...el} ic={<Sinirler yan={[1, 1, 1, 1, 1]} darbe={d} />} /></Layer></Kadraj>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 6 · damarlar daralıyor, deri bol geliyor
const DAR = k30(16.3, T.damar), KUC = k30(17.28, T.damar), DERI = k30(19.12, T.damar);
export const Damar: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const k = 0.5 * easeInOut(range(f, DAR, DAR + 24)) + 0.5 * easeInOut(range(f, KUC + 4, KUC + 46));
	// akış: daraldıkça yavaşlar (hızın birikimi)
	let akis = 0;
	for (let i = 0; i < f; i++) akis += mix(13, 3.5, 0.5 * easeInOut(range(i, DAR, DAR + 24)) + 0.5 * easeInOut(range(i, KUC + 4, KUC + 46)));
	const plan: Kesme[] = [[DAR - 6, KUC, 2.1, 690, 1010, 880, 2.25], [KUC, DERI, 1, 540, 960, 960, 1.04], [DERI, 400, 2.15, 790, 720, 880, 2.35]];
	const dis = kesit(k, -6);
	return (
		<AbsoluteFill><Dip f={f} koyu={0.5} />
			<Kadraj f={f} plan={plan}><Cam z={f < DAR - 6 ? 1 + f * 0.002 : 1} cy={1000}>
				<Layer><Kabarcik f={f} n={18} t={11} r={20} />
					{/* eski boyu: içeri çekildiği belli olsun */}
					{k > 0.05 && f >= KUC ? <path d={'M' + kesit(0, -4).map((p) => p.join(' ')).join(' L')} fill="none" stroke="#fff" strokeWidth={7} strokeDasharray="22 20" opacity={0.6 * range(f, KUC, KUC + 12)} /> : null}
					<ParmakIci f={f} k={k} akis={akis} darbe={(f % 46) / 46} />
					{f >= KUC && f < DERI ? [[0.16, 1], [0.34, 1], [0.66, -1], [0.84, -1]].map(([u, y], i) => { const p = dis[Math.round(u * 180)], q = 0.5 + 0.5 * Math.sin(f / 3.2), dx = i === 1 ? 0.7 : i === 2 ? -0.7 : y, dy = i === 1 || i === 2 ? 0.7 : 0; return <g key={i} transform={`translate(${p[0] - dx * (112 - q * 30)} ${p[1] - dy * (112 - q * 30)}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`} opacity={range(f, KUC + 4, KUC + 10)}><path d="M-46 -15 H10 V-38 L56 0 L10 38 V15 H-46 Z" fill="#ffd23f" stroke="#6b4300" strokeWidth={5} strokeLinejoin="round" /></g>; }) : null}
				</Layer>
			</Cam></Kadraj>
			{f >= DERI + 12 ? <Pill y={250} t="DERİ BOL GELDİ" bg="#ffd23f" size={70} a={pop(f, DERI + 12)} /> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 7 · balon + "peki neden?"
const Oda: React.FC<{f: number}> = ({f}) => (
	<><AbsoluteFill style={{background: 'linear-gradient(180deg, #5a3b52 0%, #a8646a 60%, #d99a78 100%)'}} />
		<Layer blur={5}><rect x={-20} y={1240} width={1120} height={700} fill="#7a4a3a" /><rect x={700} y={300} width={300} height={480} rx={12} fill="#233a63" stroke="#f2dcc0" strokeWidth={22} /><path d="M850 300 V780 M700 540 H1000" stroke="#f2dcc0" strokeWidth={14} />{Array.from({length: 16}, (_, i) => <circle key={i} cx={720 + rnd(i, 2) * 260} cy={320 + ((rnd(i, 3) * 440 + f * 1.2) % 440)} r={5} fill="#fff" opacity={0.8} />)}
			<path d="M-20 210 Q250 330 540 220 T1100 230" fill="none" stroke="#3c2434" strokeWidth={7} /></Layer>
		<Layer blur={2}>{Array.from({length: 11}, (_, i) => { const x = i * 108 + 10, y = 226 + Math.sin(i * 1.05) * 42 + 24; return <path key={i} d={`M${x - 30} ${y - 20} H${x + 30} L${x} ${y + 42} Z`} fill={['#ffd34f', '#ff6b5e', '#7fd6a0', '#7cc4ff'][i % 4]} />; })}</Layer></>
);
const B0 = {x: 540, y: 420, s: 1.9};
export const BalonS: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const k = easeInOut(range(f, 4, 48)), tit = Math.sin(f * 2.1) * 5 * (1 - range(f, 44, 54));
	const by = 1030 + 26 * k, ya = 182 * (1 - 0.3 * k);
	const C = reach(CAN, B0, {...POSES.ayakta, view: 0, lean: 3 + 3 * k, head: {pitch: 6 + 8 * k, yaw: 0, roll: -4 * k + Math.sin(f / 11) * 2}, shrug: 5 * (1 - k)}, {
		r: {p: [540 - ya + tit, by + 20], z: 135, hand: 'open', pole: [0.9, 0.6, -0.3], dir: [0.1, -0.75, 0.6], palm: [-1, 0, 0.2]}, l: {p: [540 + ya + tit, by + 20], z: 135, hand: 'open', pole: [0.9, 0.6, -0.3], dir: [0.1, -0.75, 0.6], palm: [-1, 0, 0.2]},
	});
	const can = <Actor c={CAN} pose={C.pose} expr={k < 0.5 ? SEVINC : UZGUN} blink={blinkAt(f, 30)} x={B0.x} y={B0.y} s={B0.s} rim={SICAK} />;
	return (
		<AbsoluteFill><Kadraj f={f} plan={[[0, k30(21.4, T.balon), 1.42, 540, 900, 870, 1.5], [k30(21.4, T.balon), 200, 2.1, 540, 1010, 900, 2.3]]}><Oda f={f} />{can}
			<Layer><Balon x={540 + tit} y={by} s={1.02} k={k} rot={tit * 0.6} />
				{f < 50 ? [0, 1, 2].map((i) => { const q = ((f + i * 4) % 12) / 12; return <path key={i} d={`M${540 + tit + (i - 1) * 26 * (1 + q)} ${by + 262 + q * 96} q${(i - 1) * 14} 22 0 44`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={(1 - q) * 0.9} />; }) : null}</Layer>
		</Kadraj></AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 8 · lastik izi
const LAS = k30(23.92, T.neden), CAM = k30(25.6, T.neden);
const Yagmur: React.FC<{f: number; n?: number; o?: number}> = ({f, n = 60, o = 0.5}) => <g stroke="#d8efff" strokeLinecap="round" strokeWidth={4} opacity={o}>{Array.from({length: n}, (_, i) => { const y = ((rnd(i, 2) * 2100 + f * (58 + rnd(i, 3) * 26)) % 2100) - 120; const x = rnd(i, 1) * 1200 - 40 - y * 0.06; return <path key={i} d={`M${x} ${y} l-5 ${64 + rnd(i, 4) * 40}`} opacity={0.4 + rnd(i, 5) * 0.6} />; })}</g>;
export const Neden: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	if (f < LAS) {
		const el: AvucProps = {x: 268, y: 1120, s: 560, rot: 4 + Math.sin(f / 6) * 6, k: 1, kolAt: 285};
		return <AbsoluteFill><Kadraj f={f} plan={[[0, 200, 1.45, 430, 730, 850, 1.55]]}><Basinda f={f + 60} expr={SUPHE} yaw={-18} el={el} blink={blinkAt(f, 16)} /></Kadraj></AbsoluteFill>;
	}
	if (f < CAM) {
		const g = f - LAS, z = 0.94 + g * 0.0035;
		return (
			<AbsoluteFill style={{background: 'linear-gradient(180deg, #27364a 0%, #50657c 48%, #6f8597 60%)'}}>
				<Layer blur={7}>{[[170, 700, 46, '#ffcf70'], [930, 640, 38, '#ff8a6a'], [820, 860, 26, '#ffcf70'], [90, 930, 24, '#9fe0ff']].map(([x, y, r, c], i) => <circle key={i} cx={x as number} cy={y as number} r={r as number} fill={c as string} opacity={0.6} />)}</Layer>
				<Cam z={z} cx={540} cy={1250}>
					<Layer>
						<path d="M-300 1130 H1380 V2200 H-300 Z" fill="#2f3b47" /><path d="M-300 1130 H1380 V1150 H-300 Z" fill="#7f95a6" />
						{Array.from({length: 7}, (_, i) => <ellipse key={i} cx={100 + rnd(i, 3) * 900} cy={1230 + i * 90} rx={170 + rnd(i, 4) * 160} ry={15} fill="#8fb4cc" opacity={0.28} />)}
						{/* çamurluk */}
						<S d="M-260 250 H1340 V700 Q1180 700 1130 800 H930 C900 470 720 360 540 360 C360 360 180 470 150 800 H-260 Z" fill="#d8433f" sh="#8f2026" off={[-10, -34]} blur={30} /><path d="M150 800 C180 470 360 360 540 360 C720 360 900 470 930 800 H870 C840 520 690 430 540 430 C390 430 240 520 210 800 Z" fill="#1a1d22" />
						<path d="M-260 300 H1340" stroke="#fff" strokeWidth={12} opacity={0.25} />
						<rect x={210} y={560} width={660} height={240} fill="#15181c" /><rect x={-260} y={796} width={470} height={34} fill="#1a1d22" /><rect x={870} y={796} width={470} height={34} fill="#1a1d22" />
						<Lastik x={540} y={1330} f={f} /><defs><linearGradient id="kemer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c0e11" /><stop offset="0.35" stopColor="#0c0e11" stopOpacity={0.85} /><stop offset="1" stopColor="#0c0e11" stopOpacity={0} /></linearGradient></defs><path d="M210 800 C240 520 390 430 540 430 C690 430 840 520 870 800 Z" fill="url(#kemer)" />
						{/* yana fışkıran su */}
						{[-1, 1].map((v) => <g key={v}>
							{[0, 1, 2, 3, 4].map((i) => { const q = ((g * 1.5 + i * 5) % 25) / 25; return <path key={i} d={`M${540 + v * 200} ${1326 - i * 6} Q${540 + v * (330 + q * 130)} ${1240 - q * 210 - i * 16} ${540 + v * (440 + q * 270)} ${1310 - i * 20} Q${540 + v * (360 + q * 90)} ${1300 - q * 90} ${540 + v * 210} ${1344} Z`} fill={i % 2 ? '#bfe9ff' : '#7fcdf2'} opacity={0.75 * (1 - q)} />; })}
							{Array.from({length: 20}, (_, i) => { const q = ((g * 1.3 + rnd(i, 7) * 22) % 22) / 22, v0 = 250 + rnd(i, 8) * 320; return <Damla key={i} x={540 + v * (230 + q * v0)} y={1310 - Math.sin(q * Math.PI * 0.86) * (130 + rnd(i, 9) * 260) + q * 50} r={8 + rnd(i, 6) * 13} o={1 - q * 0.6} />; })}
						</g>)}
						<path d="M250 1340 Q540 1376 830 1340 L900 1372 Q540 1420 180 1372 Z" fill="#9fdcf7" opacity={0.75} />
					</Layer>
				</Cam>
				<Layer><Yagmur f={f} /></Layer>
			</AbsoluteFill>
		);
	}
	// ıslak camın arkasından: parmaklar cama basıyor, su kıvrımlardan kaçıyor
	const g = f - CAM, bas = easeOut(range(g, 2, 9));
	const el: AvucProps = {x: 520, y: 2620, s: 2150 * (0.93 + 0.07 * bas), rot: -4, kolAt: 900, k: 1};
	return (
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #d9b48a, #a8734e)'}}>
			<Kitchen blur={16} />
			<Cam z={1 + g * 0.0016} cx={520} cy={760}>
				<Layer><Avuc {...el} />
					{EL.slice(1).map((p, i) => { const a = ekran(el, nokta(p, 0.82)); return <ellipse key={i} cx={a[0]} cy={a[1]} rx={116 * bas} ry={156 * bas} transform={`rotate(${p.a - 4} ${a[0]} ${a[1]})`} fill="#fff1e6" opacity={0.34} />; })}
					<g transform={`translate(${el.x} ${el.y}) rotate(-4) scale(${el.s / 1000})`} fill="none" strokeLinecap="round">
						{EL.slice(1).map((p, i) => [0, 1, 2, 3, 4].map((j) => { const y0 = kivrimYolu(p, j, 1, 21), d = 'M' + y0.map((q) => q.join(' ')).join(' L'); return <g key={`${i}-${j}`} opacity={range(g, 7, 13)}><path d={mercek(y0, 4.6)} fill="#5fbdea" opacity={0.9} /><path d={d} pathLength={1} stroke="#fff" strokeWidth={3} strokeDasharray="0.07 0.18" strokeDashoffset={(j % 2 ? 1 : -1) * g * 0.02} opacity={0.9} /></g>; }))}
					</g>
					{/* kenara atılan damlalar */}
					{EL.slice(1).flatMap((p, i) => Array.from({length: 11}, (_, j) => { const q = ((g * 1.1 + rnd(j + i * 20, 4) * 20) % 20) / 20, a = (j / 11) * Math.PI * 2, m = ekran(el, nokta(p, 0.82)); return g < 8 ? null : <circle key={`${i}${j}`} cx={m[0] + Math.cos(a) * (128 + q * 90)} cy={m[1] + Math.sin(a) * (166 + q * 96)} r={(5 + rnd(j, i + 2) * 11) * (1 - q * 0.5)} fill="#bfeaff" stroke="#fff" strokeWidth={3} opacity={1 - q} />; }))}
				</Layer>
			</Cam>
			{/* camın ön yüzündeki su */}
			<AbsoluteFill style={{background: 'linear-gradient(115deg, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0) 26%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.14) 78%, rgba(255,255,255,0) 90%)'}} />
			<Layer>{Array.from({length: 26}, (_, i) => { const x = rnd(i, 21) * 1080, hiz = i % 4 === 0 ? 5 + rnd(i, 24) * 5 : 0, y = (rnd(i, 22) * 1900 + g * hiz) % 1920, r = 8 + rnd(i, 23) * 15; return <g key={i}>{hiz ? <path d={`M${x} ${y - 160} V${y}`} stroke="#fff" strokeWidth={r * 0.8} opacity={0.16} strokeLinecap="round" /> : null}<circle cx={x} cy={y} r={r} fill="#d6f2ff" opacity={0.5} /><path d={`M${x - r * 0.5} ${y - r * 0.2} A${r * 0.6} ${r * 0.6} 0 0 1 ${x} ${y - r * 0.6}`} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" /></g>; })}</Layer>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 9–10 · ıslak bilye yarışı
const MASA = 1190;
const KX = {can: 250, ece: 830}, KVX = {can: 440, ece: 640};
type Yaris = {f: number; can: number; ece: number; sure: [number, number]; cExpr: Expression; eExpr: Expression; kol?: number; cYaw?: number; eYaw?: number; omuz?: number};
/** can/ece: taşınan bilye sayısı (kesirli: kesir, elin yolu) */
const Masabasi: React.FC<Yaris> = ({f, can, ece, cExpr, eExpr, kol = 0, cYaw = 0, eYaw = 0, omuz = 0}) => {
	const A = {x: 285, y: 500, s: 1.42}, B = {x: 800, y: 562, s: 1.42};
	const yol = (n: number, kap: number, kav: number): {p: V2; tut: boolean} => { const q = n % 1, git = q < 0.42 ? easeInOut(q / 0.42) : q < 0.58 ? 1 : 1 - easeInOut((q - 0.58) / 0.42); return {p: [mix(kav, kap, git), mix(910, 1128, git ** 2) - Math.sin(git * Math.PI) * 60], tut: q > 0.5 && q < 0.97}; };
	const c = yol(can, KX.can, KVX.can - 30), e = yol(ece, KX.ece, KVX.ece + 30);
	const kal = (p: V2, hedef: V2): V2 => [mix(p[0], hedef[0], kol), mix(p[1], hedef[1], kol)];
	const zip = kol * Math.abs(Math.sin(f / 3.4)) * 22;
	const Cp = reach(CAN, A, {...POSES.ayakta, view: 10, lean: 9 * (1 - kol), shrug: omuz * 15, head: {pitch: 9 * (1 - kol), yaw: cYaw, roll: Math.sin(f / 5) * 2}}, omuz ? {r: {p: [130, 990 - omuz * 40], z: 90, hand: 'open', pole: [0.9, 0.8, -0.2], dir: [0.8, -0.3, 0.5]}, l: {p: [486, 990 - omuz * 40], z: 90, hand: 'open', pole: [0.9, 0.8, -0.2], dir: [0.8, -0.3, 0.5]}} : {l: {p: kal(c.p, [470, 470 - zip]), z: 110, hand: kol > 0.3 ? 'fist' : 'relaxed', pole: [0.8, 0.5, -0.3]}, r: {p: kal([120, 1120], [130, 480 - zip]), z: 90, hand: kol > 0.3 ? 'fist' : 'relaxed', pole: [0.9, 0.5, -0.3]}});
	const Ep = reach(ECE, B, {...POSES.ayakta, view: -10, lean: 9, shrug: omuz * 15, head: {pitch: 9 - omuz * 7, yaw: eYaw, roll: -Math.sin(f / 5.5) * 2}}, omuz ? {r: {p: [598, 1020 - omuz * 40], z: 90, hand: 'open', pole: [0.9, 0.8, -0.2], dir: [0.8, -0.3, 0.5]}, l: {p: [950, 1020 - omuz * 40], z: 90, hand: 'open', pole: [0.9, 0.8, -0.2], dir: [0.8, -0.3, 0.5]}} : {r: {p: e.p, z: 110, hand: 'relaxed', pole: [0.8, 0.5, -0.3]}, l: {p: [966, 1120], z: 90, hand: 'relaxed', pole: [0.9, 0.5, -0.3]}});
	const kalan = (n: number) => Math.max(0, 11 - Math.floor(n + 0.5)), dolu = (n: number) => Math.min(11, Math.floor(n + 0.03));
	const kucuk = (x: number, n: number, t: number) => Array.from({length: n}, (_, i) => <Bilye key={i} x={x - 92 + (i % 5) * 46 + (Math.floor(i / 5) % 2) * 22} y={MASA + 46 - Math.floor(i / 5) * 40} r={23} i={i + t} rot={i * 50} />);
	const kav = (x: number, n: number, t: number) => Array.from({length: n}, (_, i) => <Bilye key={i} x={x - 42 + (i % 3) * 42 + (Math.floor(i / 3) % 2 ? 0 : 0)} y={MASA + 44 - Math.floor(i / 3) * 40} r={22} i={i + t} rot={i * 70} />);
	const aC = <Actor c={CAN} pose={Cp.pose} expr={cExpr} blink={blinkAt(f, 22, 71)} x={A.x} y={A.y - zip * 0.4} s={A.s} />, aE = <Actor c={ECE} pose={Ep.pose} expr={eExpr} blink={blinkAt(f, 34, 80)} x={B.x} y={B.y} s={B.s} />;
	return (
		<>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, #f6d48a 0%, #f0b45e 60%)'}} />
			<Layer>{Array.from({length: 12}, (_, i) => <path key={i} d="M540 820 L-200 -900 L120 -900 Z" transform={`rotate(${i * 30 + f * 0.15} 540 820)`} fill="#fff" opacity={0.13} />)}</Layer>
			{aC}{aE}
			<Layer>
				<rect y={MASA} width={1080} height={760} fill="#8d5a3a" /><rect y={MASA} width={1080} height={92} fill="#c98f5c" /><rect y={MASA + 92} width={1080} height={16} fill="#6a3f26" />
				{[['can', can], ['ece', ece]].map(([w, n], i) => <g key={i}>
					<Kap x={KX[w as 'can']} y={MASA + 74} w={270} h={250} su={60} part="back" f={f} />{kucuk(KX[w as 'can'], kalan(n as number), i)}
					<Kap x={KVX[w as 'can']} y={MASA + 74} w={144} h={230} part="back" r={18} />{kav(KVX[w as 'can'], dolu(n as number), i + 3)}
				</g>)}
			</Layer>
			<Layer>
				{!omuz && kol < 0.2 && c.tut ? <Bilye x={Cp.l[0] + 4} y={Cp.l[1] + 46} r={22} i={Math.floor(can) + 1} /> : null}{!omuz && e.tut ? <Bilye x={Ep.r[0] - 4} y={Ep.r[1] + 46} r={22} i={Math.floor(ece) + 2} /> : null}
				{(['can', 'ece'] as const).map((w) => <g key={w}><Kap x={KX[w]} y={MASA + 74} w={270} h={250} su={60} part="front" f={f} /><Kap x={KVX[w]} y={MASA + 74} w={144} h={230} part="front" r={18} /></g>)}
			</Layer>
		</>
	);
};
const Etiket: React.FC = () => <><Pill x={262} y={1306} t="BURUŞUK" bg="#ffd23f" size={46} /><Pill x={818} y={1306} t="DÜZ" bg="#fff" size={46} /></>;
const YAKIN: [number, number] = [k30(28.3, T.bilye), k30(30.4, T.bilye)];
export const BilyeS: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const yakin = f >= YAKIN[0] && f < YAKIN[1];
	if (yakin) {
		const g = f - YAKIN[0], in_ = easeInOut(range(g, 0, 20)), tut = easeInOut(range(g, 17, 27)), kalk = easeInOut(range(g, 31, 58));
		const h: AvucProps = {x: 790, y: 540 + in_ * 150 - kalk * 380, s: 900, rot: 180, k: 1, kolAt: 900, el: elArasi(oynat(EL, [-4, 9, 0, 0, 0]), TUTAN, tut)};
		const orta = (q: AvucProps): V2 => { const a = ekran(q, nokta(TUTAN[0], 1)), b = ekran(q, nokta(TUTAN[1], 1)); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
		const bas = ekran(h, nokta(h.el![0], 0.9));
		const bi = tut >= 1 ? orta(h) : orta({...h, y: 690});
		return (
			<AbsoluteFill><Dip f={f} /><Cam z={1 + g * 0.0012}>
				<Layer><path d="M-60 1268 Q300 1240 560 1266 T1140 1256 V2000 H-60 Z" fill="#0f4672" opacity={0.6} />
					{[[70, 1196, 0], [226, 1222, 1], [660, 1226, 3], [1010, 1210, 4], [150, 1352, 2], [330, 1364, 5], [520, 1370, 3], [720, 1360, 0], [905, 1352, 1]].map(([x, y, i]) => <Bilye key={`${x}`} x={x} y={y} r={74} i={i} rot={x} />)}
					<Avuc {...h} />
					<Bilye x={bi[0]} y={bi[1]} r={74} i={2} rot={kalk * 30} />
					<defs><clipPath id="by-bas"><circle cx={bas[0]} cy={bas[1]} r={58} /></clipPath></defs><g clipPath="url(#by-bas)"><Avuc {...h} /></g>
					<Kabarcik f={f} n={26} t={14} r={18} hiz={6} />
				</Layer>
			</Cam></AbsoluteFill>
		);
	}
	const t = f < YAKIN[0] ? f / 11 + 0.5 : 7.4 + (f - YAKIN[1]) / 9, son = f - k30(31.0, T.bilye), kol = easeOut(range(son, 0, 7));
	return (
		<AbsoluteFill><Kadraj f={f} plan={[[0, 400, 1.15, 540, 1040, 960, 1.19]]}><Masabasi f={f} can={Math.min(11, son >= 0 ? 11 : t)} ece={f < YAKIN[0] ? f / 15 + 0.3 : 4.6 + (f - YAKIN[1]) / 15} sure={[0, 0]} cExpr={son >= 0 ? SEVINC : HIRS} eExpr={son >= 2 ? E('Kıskanç', 1, [-2, 0], [-3, 1, 2, 0], 'side') : HIRS} kol={kol} eYaw={son >= 2 ? -16 : 0} /><Etiket /></Kadraj></AbsoluteFill>
	);
};
const BERABER = k30(33.12, T.fark);
export const Fark: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const b = f >= BERABER;
	const n = Math.min(11, 5 + f / 6.2);
	return (
		<AbsoluteFill><Kadraj f={f} plan={[[0, BERABER - 8, 1.27, 540, 1060, 940, 1.27], [BERABER - 8, 400, 1.15, 540, 1040, 960, 1.18]]}><Masabasi f={f + 40} can={b ? 11 : n} ece={b ? 11 : n} sure={[0, 0]} cExpr={b ? E('Hmm', 1.05, [2.2, 0.2], [-6, -3, 1, 0], 'side') : HIRS} eExpr={b ? E('Hmm', 1.05, [-2.2, 0.2], [-5, -5, 1, 0], 'side') : HIRS} omuz={b ? 0.35 + 0.65 * pop(f, BERABER - 1) * (0.86 + 0.14 * Math.cos((f - BERABER) / 3.4)) : 0} cYaw={b ? 20 : 0} eYaw={b ? -20 : 0} /><Etiket /></Kadraj>
			{b ? <Pill y={196} t="BERABERE" bg="#fff" size={88} a={pop(f, BERABER)} /> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 11 · kaç dakikada? + eldiven
const Sayac: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => (
	<g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(f * 1.7) * 1.2})`}><ellipse cx={0} cy={104} rx={92} ry={14} fill="#3a1d0c" opacity={0.3} /><path d="M-96 20 C-96 -90 96 -90 96 20 C96 84 60 104 0 104 S-96 84 -96 20 Z" fill="#e0483e" /><path d="M20 -62 C76 -52 96 -20 96 20 C96 84 60 104 0 104 C60 80 76 10 20 -62 Z" fill="#8f2026" opacity={0.5} /><path d="M-10 -62 Q-26 -104 10 -112 M0 -66 Q26 -96 46 -84" stroke="#4f9a44" strokeWidth={14} fill="none" strokeLinecap="round" /><circle cy={18} r={54} fill="#fff" />{Array.from({length: 12}, (_, i) => <path key={i} d="M0 -48 V-38" stroke="#333" strokeWidth={5} transform={`translate(0 18) rotate(${i * 30})`} />)}<path d="M0 18 V-20" stroke="#e0483e" strokeWidth={8} strokeLinecap="round" transform={`rotate(${f * 5} 0 18)`} /></g>
);
const DENE = k30(36.68, T.yorum);
const SOL: V2 = [655, 1020];
export const Yorum: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const kb = easeInOut(range(f, 4, 44));
	const g = easeOut(range(f, DENE - 2, DENE + 12)), don = range(f, DENE + 12, DENE + 17);
	const el: AvucProps = {x: 262, y: 1150, s: 680, rot: -4 + Math.sin(f / 7) * 2.4, k: kb, kolAt: 285, islak: 1, el: oynat(EL, [0, 1, 2, 3, 4].map((i) => Math.sin(f / 5 + i * 0.9) * 2))};
	const Ex = {x: mix(1450, 925, g), y: 590 + Math.sin(f / 12) * 3 - Math.abs(Math.sin(f * 0.5)) * 22 * (1 - g), s: 2.25};
	const ep: V2 = [Ex.x - 205, 1085 + Math.sin(f / 5) * 6];
	const Ep = reach(ECE, Ex, {...POSES.ayakta, view: -22, lean: 3, head: {pitch: 3, yaw: -10, roll: 5}}, {r: {p: ep, z: 120, hand: 'fist', pole: [0.9, 0.8, -0.2]}});
	const ece = <Actor c={ECE} pose={Ep.pose} expr={MUZIP} blink={blinkAt(f, DENE + 26)} x={Ex.x} y={Ex.y} s={Ex.s} />;
	return (
		<AbsoluteFill><Kadraj f={f} plan={[[0, DENE - 4, 1.38, 392, 800, 850, 1.46]]}>
			<Basinda f={f + 30} expr={don > 0.5 ? DONUK : DIKKAT} yaw={mix(-14, 20, don)} sol={SOL} el={el} blink={blinkAt(f, 24, DENE + 10)}
				ekstra={<><Layer><Sayac x={SOL[0] - 34} y={SOL[1] - 104} s={0.86} f={f} /></Layer>
					{g > 0 ? <>{ece}<Layer><Eldiven x={Ep.r[0] - 30} y={Ep.r[1] + 6} s={1.2} rot={6 + Math.sin(f / 4) * 7} /><Eldiven x={Ep.r[0] + 26} y={Ep.r[1] + 6} s={1.2} rot={-5 + Math.sin(f / 4 + 0.6) * 7} /></Layer><AbsoluteFill style={{clipPath: `circle(70px at ${Ep.r[0]}px ${Ep.r[1]}px)`}}>{ece}</AbsoluteFill></> : null}</>} />
		</Kadraj>
			<Ust o={range(f, DENE - 4, DENE + 4)} />
			{f < DENE - 4 && f > 12 ? <Pill y={250} t="KAÇ DAKİKA?" bg="#ffd23f" size={88} a={pop(f, 13)} /> : null}
			{f >= DENE + 8 ? <Pill y={250} t="YORUMA YAZ 👇" bg="#fff" size={76} a={pop(f, DENE + 8) * (1 - range(f, 105, 113))} /> : null}
		</AbsoluteFill>
	);
};
