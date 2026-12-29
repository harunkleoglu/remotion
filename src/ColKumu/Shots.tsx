// "Çöller neden kumla kaplı?" · sahneler. Kareler sahne içi yereldir; anlar timing.ts'e göre.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {blinkAt, Cam, mix, Pill, pop} from '../BlindSpot/Shots';
import {rnd} from '../Bread/parts';
import {Txt} from '../Bread/Hooks';
import {Expression} from '../Cast/characters';
import {nextId, resetIds} from '../Cast/paint';
import {POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, easeIn, easeInOut, easeOut, Layer, range} from '../EvGenci/props';
import {impulse} from '../Kit/Scenes';
import {Kadraj} from '../YeniYil/Shots';
import {BiniciP, BoyunBas, CAN, Deve, ECE, Gok, Gunes, ISIK, Isik, Kaya, Kumul, Palmiye, Piramit, Savrulan, Saz, SuAygiri, TUY, Yildizlar, Zemin} from './parts';
import {T} from './timing';

const E = (name: string, eyeOpen: number, look: [number, number], brows: [number, number, number, number], mouth: Expression['mouth']): Expression => ({name, eyeOpen, look, brows, mouth});
const KEYIF = E('Keyifli', 0.95, [1.2, 0], [-3, -3, 1, 0], 'smile');
const MERAK = E('Meraklı', 1.12, [0.8, 0.8], [-5, -3, 1, -1], 'smile');
const VAY = E('Vay', 1.3, [0.6, 0.2], [-7, -7, 2, 0], 'o');
const BUNALDI = E('Bunaldı', 0.5, [0, -0.6], [2, 2, 3, 2], 'side');
const USUDU = E('Üşüdü', 0.8, [0.6, 0], [2, 2, 4, 3], 'side');
const KIS = E('Gözünü kısmış', 0.28, [0, 0], [4, 4, -3, -3], 'side');
const k30 = (t: number, a: number) => Math.round((t - a) * 30);
const Ust: React.FC<{o?: number; c?: string}> = ({o = 1, c = '30,18,50'}) => <AbsoluteFill style={{opacity: o, background: `linear-gradient(180deg, rgba(${c},0.8) 0%, rgba(${c},0.5) 18%, rgba(${c},0) 32%)`}} />;

/** Uzak ve orta kumullar; kay: kervanın aldığı yol (paralaks) */
const Kumullar: React.FC<{i: Isik; kay?: number; uy?: number}> = ({i, kay = 0, uy = 1120}) => (
	<g>
		<g transform={`translate(${-kay * 0.03} 0)`}><Kumul x0={-420} tx={120} ty={uy - 250} x1={640} y0={uy} r={i.uzak} sirt={i.uzak[0]} /><Kumul x0={360} tx={900} ty={uy - 330} x1={1650} y0={uy} r={i.uzak} sirt={i.uzak[0]} /></g>
		<g transform={`translate(${-kay * 0.09} 0)`}><Kumul x0={-700} tx={330} ty={uy - 200} x1={1010} y0={uy + 70} r={i.orta} sirt={i.sirt} iz /><Kumul x0={560} tx={1220} ty={uy - 170} x1={2000} y0={uy + 70} r={i.orta} sirt={i.sirt} iz /></g>
	</g>
);

// ---------------------------------------------------------------- 1 · gün doğumu, dev kumul
export const Hook: React.FC<{cover?: boolean}> = ({cover}) => {
	const f = useCurrentFrame();
	resetIds('ilk');
	const i = ISIK.dogus, yol = f * 8.5, z = 1 + 0.14 * easeInOut(range(f, 0, 67));
	return (
		<AbsoluteFill>
			<Cam z={z} cx={560} cy={1000}>
				<Gok i={i} />
				<Layer>
					<Gunes x={250} y={930 - f * 0.9} r={92} />
					<g transform={`translate(${-yol * 0.02} 0)`}><Kumul x0={-420} tx={-40} ty={900} x1={420} y0={1140} r={i.uzak} sirt={i.uzak[0]} /><Kumul x0={-60} tx={790} ty={600} x1={1700} y0={1180} r={i.orta} sirt={i.sirt} iz kiv={0.22} /></g>
					<Zemin y={1165} r={i.yakin} sirt={i.sirt} kay={yol * 0.62} />
					<Savrulan f={f + 40} guc={0.35} y0={1130} y1={1330} n={40} />
					<Deve x={410} y={1318} s={0.64} yol={yol} f={f} bas={{goz: 0.74 - blinkAt(f, 22, 25) * 0.7, cigne: Math.sin(f / 5)}} boyun={[0, Math.sin(f / 14) * 6, -4]} can={{expr: KEYIF, blink: blinkAt(f, 34)}} ece={{expr: {...KEYIF, look: [1.4, -0.4]}, blink: blinkAt(f, 12, 55)}} />
				</Layer>
				<Layer blur={5}><path d={`M-100 1960 V1720 C160 1600 420 1690 640 1740 S1000 1800 1200 1700 V1960 Z`} fill="#7c3646" /></Layer>
				<Layer><Savrulan f={f + 10} guc={0.8} y0={1560} y1={1880} n={70} tohum={3} /></Layer>
			</Cam>
			<Ust />
			{cover ? null : <Txt top={215} a="ÇÖLLER NEDEN" b="KUMLA KAPLI?" size={118} />}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 2 · "Kayalar ufalanıp kuma dönüşüyor…"
export const Iddia: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const i = ISIK.ogle, o = Math.sin(f / 4), el: [number, number] = [494 + o * 4, 846 + o * 26], duz = range(f, 6, 14);
	const c = {x: 318, y: 470 + Math.sin(f / 13) * 2, s: 1.16};
	const C = reach(CAN, c, {...POSES.ayakta, view: 42, lean: 7, head: {pitch: 8, yaw: -4, roll: 3 * o}, legL: {fwd: 0.16}, legR: {fwd: -0.1}, r: {h: [-0.06, 0.93, 0.14], pole: [0.3, 0, -1], hand: 'relaxed'}}, {l: {p: el, z: 70, hand: 'open', pole: [0.6, 0.8, -0.4], dir: [0.1, -0.4, 0.9], palm: [0.3, 0, 1]}});
	const kum = easeOut(range(f, 16, 95));
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, 46, 1, 540, 960, 960, 1.07], [46, 78, 1.5, 440, 880, 900, 1.62], [78, 200, 1.12, 560, 880, 900, 1.2]]}>
				<Gok i={i} />
				<Layer><Gunes x={210} y={330} r={76} /><Kumullar i={i} /><Zemin y={1180} r={i.yakin} sirt={i.sirt} />
					<BoyunBas x={838} y={mix(760, 520, easeOut(range(f, 66, 80)))} s={0.95} kok={[990, 1240]} flip aci={8 + impulse(f, 82) * 8} bas={{goz: 0.95 - blinkAt(f, 90, 94) * 0.9, bak: [0.6, 0.6], kulak: Math.max(0, impulse(f, 82))}} />
					<Kaya x={790} y={1370} s={1.32} kum={i.yakin[0]} /></Layer>
				<Actor c={ECE} pose={{...POSES.ayakta, view: 38, lean: 4 + 7 * easeInOut(range(f, 20, 40)), head: {pitch: 12, yaw: 4, roll: -5}, r: {h: [0.02, 0.95, 0.12], pole: [0.3, 0, -1], hand: 'relaxed'}, l: {h: [-0.1, 0.9, 0.2], pole: [0.3, 0, -1], hand: 'relaxed'}}} expr={MERAK} blink={blinkAt(f, 30, 84)} x={116} y={612 + Math.sin(f / 11) * 2} s={1.04} />
				<Actor c={CAN} pose={C.pose} expr={MERAK} blink={blinkAt(f, 18, 60)} x={c.x} y={c.y} s={c.s} />
				<Layer>
					{/* elin altından dökülen kum ve kırıntı */}
					{duz > 0 ? <path d={`M${el[0] - 6} ${el[1] + 34} C${el[0] + 2} ${el[1] + 160} 470 1200 ${486 - 22 * kum} ${1372 - 74 * kum} L${496 + 22 * kum} ${1372 - 74 * kum} C500 1200 ${el[0] + 22} ${el[1] + 160} ${el[0] + 24} ${el[1] + 34} Z`} fill="#f2c477" opacity={0.85 * duz} /> : null}
					{Array.from({length: 46}, (_, k) => { const q = (f * (1 + rnd(k, 2) * 0.5) + rnd(k, 1) * 40) % 40, a = q * q * 0.36; return f < 8 || el[1] + 40 + a > 1350 ? null : <circle key={k} cx={el[0] + 8 + (rnd(k, 3) - 0.5) * (40 + q * 1.8)} cy={el[1] + 40 + a} r={2.5 + rnd(k, 4) * 6} fill={['#d99a5c', '#a4603c', '#ffe0a4'][k % 3]} />; })}
					<path d={`M${492 - 150 * kum} 1376 C${492 - 70 * kum} ${1366 - 20 * kum} ${492 - 34 * kum} ${1376 - 92 * kum} 492 ${1376 - 96 * kum} C${492 + 34 * kum} ${1376 - 92 * kum} ${492 + 70 * kum} ${1366 - 20 * kum} ${492 + 150 * kum} 1376 Z`} fill="#f2c477" /><path d={`M494 ${1376 - 96 * kum} C${492 + 34 * kum} ${1376 - 92 * kum} ${492 + 70 * kum} ${1366 - 20 * kum} ${492 + 150 * kum} 1376 H505 Z`} fill="#c98a4c" opacity={0.7} />
				</Layer>
			</Kadraj>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 3 · gündüz kavuruyor, gece üşütüyor
const Battaniye: React.FC<{f: number}> = ({f}) => {
	const c = Math.sin(f / 3.2) * 20, a = nextId('bt'), e = 150 + c, k = -250 + c * 0.7;
	const d = `M${e + 26} -700 C${e + 40} -790 ${e + 18} -880 ${e - 22} -912 C${e - 50} -934 ${e - 88} -930 ${e - 112} -900 C${20 + c} -860 ${-60 + c} -858 ${-108 + c} -892 C${-134 + c} -930 ${-190 + c} -938 ${k + 24} -900 C${k - 24} -850 ${k - 34} -760 ${k - 24} -676 C${-120} -650 ${40} -652 ${e + 26} -700 Z`;
	return <g><clipPath id={a}><path d={d} /></clipPath><path d={d} fill="#b9503f" /><g clipPath={`url(#${a})`}>{[-360, -270, -180, -90, 0, 90, 180].map((x, i) => <path key={i} d={`M${x + c} -980 C${x + 26 + c} -860 ${x - 14 + c} -760 ${x + 10} -620`} stroke={i % 2 ? '#f0c67c' : '#7a2c32'} strokeWidth={16} fill="none" opacity={0.75} />)}{[-860, -780, -704].map((y) => <path key={y} d={`M-320 ${y} C-160 ${y + 34} 40 ${y + 40} 220 ${y - 6}`} stroke="#f0c67c" strokeWidth={9} fill="none" opacity={0.6} />)}<path d={`M${-60 + c} -880 q-14 110 6 220 M${-20 + c} -872 q10 100 -4 210`} stroke="#5c1f28" strokeWidth={10} fill="none" opacity={0.45} /></g></g>;
};
export const Gunduz: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const g = k30(6.96, T.gunduz), n = easeInOut(range(f, g - 4, g + 2)), yol = f * 9.5, tit = Math.sin(f * 2.4) * range(f, g + 4, g + 10);
	const D = {x: 440, y: 1330, s: 0.92, yol, f};
	const sicak: BiniciP = {expr: BUNALDI, bas: {pitch: -9, roll: Math.sin(f / 9) * 5}, lean: -6};
	const elY = Math.sin(f / 3.5) * 9;
	const soguk = (e: Expression, s: number): BiniciP => ({expr: {...e, look: [s * 2, 0.4]}, shrug: 10 + tit, bas: {pitch: 7, roll: tit * 3, yaw: s * 24}, lean: 5});
	const sahne = (gece: boolean) => {
		const i = gece ? ISIK.gece : ISIK.ogle;
		return <>
			<Gok i={i} />
			<Layer>{gece ? <><Yildizlar f={f} aci={(1 - easeOut(range(f, g - 7, g + 22))) * 46 - f * 0.12} /><g transform={`translate(${mix(1240, 820, easeOut(range(f, g - 6, g + 12)))} ${mix(700, 360, easeOut(range(f, g - 6, g + 12)))})`}><circle r={150} fill="#b9c4ff" opacity={0.12} /><circle r={78} cx={-4} fill="#1d2560" /><path d="M20 -74 A76 76 0 1 0 62 48 A60 60 0 1 1 20 -74 Z" fill="#fff3d0" /></g></> : <Gunes x={mix(700, 60, easeIn(range(f, g - 14, g + 2)))} y={mix(330, 1100, easeIn(range(f, g - 14, g + 2)))} r={110 + Math.sin(f / 4) * 5} hale="#ffcf66" />}
				<Kumullar i={i} kay={yol} />{gece ? null : [0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${-40 + k * 260} ${1190 - k * 6} ${Array.from({length: 7}, (_, j) => `q${26 + Math.sin(f / 5 + j) * 10} ${-30} 0 ${-60} t0 0`).join(' ')}`} fill="none" stroke="#fff4d4" strokeWidth={13} strokeLinecap="round" opacity={0.2 + 0.1 * Math.sin(f / 6 + k)} />)}</Layer>
			<Layer filter={gece ? 'saturate(.78) brightness(.86)' : undefined}><Zemin y={1175} r={i.yakin} sirt={i.sirt} kay={yol * 0.92} />
				{gece
					? <Deve {...D} tuy={TUY.gece} golge="rgba(10,10,40,.45)" ip={false} bas={{goz: 0.42, burun: 0.4, kulak: 0.4}} boyun={[-10 + tit * 3, 40, 6]} can={soguk(USUDU, 1)} ece={soguk({...USUDU, brows: [4, 4, -4, -3]}, -1)} ust={<Battaniye f={f} />} />
					: <Deve {...D} bas={{goz: 0.4 - blinkAt(f, 14) * 0.4, agiz: 0.5, cigne: Math.sin(f / 4)}} boyun={[-6, 60, 12]} can={{...sicak, r: {p: [-140, -986 + elY], z: 70, hand: 'relaxed', pole: [0.8, 0.6, 0]}}} ece={{...sicak, bas: {pitch: -4, roll: -Math.sin(f / 9) * 5}}} />}
				{gece ? Array.from({length: 3}, (_, k) => { const q = (f + k * 9) % 27; return <circle key={k} cx={mix(1010, 1130, q / 27)} cy={576 - q * 2 + 40} r={10 + q * 1.6} fill="#e6ecff" opacity={0.3 * (1 - q / 27)} />; }) : null}
			</Layer>
			{gece ? null : <Layer>{[0, 1, 2, 3].map((k) => { const q = (f * 1.3 + k * 11) % 40; return <path key={k} d="M0 -15 C10 0 11 14 0 15 C-11 14 -10 0 0 -15 Z" fill="#8fd4f2" transform={`translate(${[242, 334, 500, 586][k] - q * 0.9} ${430 + q * q * 0.12}) scale(${0.9})`} opacity={1 - q / 40} />; })}</Layer>}
		</>;
	};
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, g - 7, 1, 540, 960, 960, 1.06], [g + 8, 300, 1.2, 590, 880, 960, 1.27]]}>
				{n < 1 ? <AbsoluteFill>{sahne(false)}</AbsoluteFill> : null}
				{n > 0 ? <AbsoluteFill style={{opacity: n}}>{sahne(true)}</AbsoluteFill> : null}
			</Kadraj>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 4 · genleşir, büzülür, ÇAT
export const CAT = k30(10.5, T.catlak);
export const Catlak: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const a = k30(8.56, T.catlak), b = k30(9.12, T.catlak), s = k30(10, T.catlak);
	// gündüz genleşir, gece büzülür, yeniden ısınırken çatlar
	const isi = f < b ? easeInOut(range(f, a, a + 10)) : f < s ? 1 - 2 * easeInOut(range(f, b, b + 10)) : f < CAT ? -Math.cos(((f - s) / (CAT - s)) * Math.PI) : 1 - range(f, CAT + 8, CAT + 24);
	const gece = Math.max(0, -isi), k = range(f, CAT - 1, CAT + 7), sar = impulse(f, CAT), urk = easeOut(range(f, CAT + 1, CAT + 6));
	const sx = 1.34 * (1 + isi * 0.075), sy = 1.34 * (1 + isi * 0.045), i = ISIK.ogle;
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, s, 1, 560, 960, 960, 1.1], [s, CAT, 1.5, 700, 900, 900, 1.75], [CAT, 300, 1, 540, 960, 960, 1.05]]}><Cam dx={sar * 14} dy={sar * -10}>
				<Gok i={i} /><Gok i={ISIK.gece} o={gece} />
				<Layer><Yildizlar f={f} o={gece} aci={f * 0.8} /><g opacity={1 - gece}><Gunes x={270} y={360} r={84 + isi * 14} hale="#ffc45a" /></g><Kumullar i={i} /><g opacity={gece}><Kumullar i={ISIK.gece} /></g><Zemin y={1180} r={i.yakin} sirt={i.sirt} /><g opacity={gece * 0.9}><Zemin y={1180} r={ISIK.gece.yakin} sirt={ISIK.gece.sirt} /></g>
					<g transform={`translate(700 1370) scale(${sx} ${sy})`}><Kaya x={0} y={0} catlak={k} isi={isi} kum="none" /></g><path d="M330 1400 C420 1340 520 1392 640 1366 S900 1340 1090 1392 V1420 H330 Z" fill="url(#ck-et)" /><linearGradient id="ck-et" x1="0" y1="1370" x2="0" y2="1420" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={i.yakin[0]} /><stop offset="1" stopColor={i.yakin[0]} stopOpacity={0} /></linearGradient><linearGradient id="ck-eg" x1="0" y1="1370" x2="0" y2="1420" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={ISIK.gece.yakin[0]} /><stop offset="1" stopColor={ISIK.gece.yakin[0]} stopOpacity={0} /></linearGradient><path d="M330 1400 C420 1340 520 1392 640 1366 S900 1340 1090 1392 V1420 H330 Z" fill="url(#ck-eg)" opacity={gece * 0.9} />
					{f >= CAT ? Array.from({length: 26}, (_, j) => { const q = f - CAT, vx = (rnd(j, 1) - 0.5) * 34, vy = -10 - rnd(j, 2) * 20, r = 8 + rnd(j, 3) * 22, y = Math.min(1372, 760 + rnd(j, 5) * 380 + vy * q + q * q * 1.05); return <path key={j} d={`M${-r} ${r * 0.5} L${-r * 0.4} ${-r} L${r * 0.8} ${-r * 0.6} L${r} ${r * 0.6} Z`} fill={['#c98454', '#a4603c', '#6f3b2a'][j % 3]} transform={`translate(${700 + (rnd(j, 6) - 0.5) * 260 + vx * Math.min(q, 26)} ${y}) rotate(${y < 1372 ? q * (10 + rnd(j, 7) * 20) : j * 40})`} />; }) : null}
					<g style={{filter: gece > 0.02 ? `brightness(${1 - gece * 0.4}) saturate(${1 - gece * 0.35})` : undefined}}><BoyunBas x={mix(134, 70, urk) + sar * 6} y={690 - 70 * urk + Math.sin(f / 9) * 5} s={1.02} kok={[-60, 1420]} aci={f < CAT ? 4 : -14 + sar * 8} bas={{goz: f < CAT + 1 ? 0.8 - blinkAt(f, 20, 44) * 0.8 : 1.45, bak: [0.7, f < CAT ? 0.2 : 0], agiz: urk * 0.9, kulak: urk, tuy: undefined}} /></g>
				</Layer>
			</Cam></Kadraj>
			{f >= CAT ? <div style={{position: 'absolute', inset: 0}}><Pill y={330} t="ÇAT!" bg="#ffd23f" a={pop(f, CAT)} size={150} x={560} /></div> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 5 · bir avuç kum … uçsuz bucaksız çöl
export const Ama: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const at = k30(13.0, T.ama), u = easeInOut(range(f, at, at + 26)), z = f < at ? 3.05 + f * 0.005 : mix(3.3, 1, u) + range(f, at + 26, at + 60) * 0.03;
	const i = ISIK.altin, bak: BiniciP = {expr: u < 0.4 ? {...MERAK, look: [1, 1.8], mouth: 'side'} : VAY, bas: {pitch: u < 0.4 ? 20 : -6, yaw: 6}, lean: u < 0.4 ? 9 : 0};
	const px = mix(560, 540, u), py = mix(1130, 960, u);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${540 - px * z}px, ${mix(930, 960, u) - py * z}px) scale(${z})`}}>
				<Gok i={i} />
				<Layer><Gunes x={830} y={400} r={70} />
					<Kumul x0={-500} tx={60} ty={640} x1={620} y0={1000} r={i.uzak} sirt={i.uzak[0]} /><Kumul x0={300} tx={860} ty={560} x1={1700} y0={1010} r={i.uzak} sirt={i.uzak[0]} /><Kumul x0={-200} tx={420} ty={500} x1={1130} y0={1060} r={i.orta} sirt={i.sirt} iz /><Kumul x0={-800} tx={-20} ty={760} x1={460} y0={1130} r={i.orta} sirt={i.sirt} iz /><Kumul x0={640} tx={1080} ty={720} x1={1800} y0={1140} r={i.orta} sirt={i.sirt} iz />
					<Zemin y={1140} r={i.yakin} sirt={i.sirt} iz={0.22} />
					<Kaya x={690} y={1226} s={0.3} catlak={1} kum={i.yakin[0]} />
					<Deve x={455} y={1230} s={0.27} yol={0} f={f} can={bak} ece={bak} bas={{goz: 0.8 - blinkAt(f, 26) * 0.8, bak: [0.6, 0.9], agiz: 0}} boyun={u < 0.4 ? [66, 330, 34] : [10, mix(330, 0, range(u, 0.4, 0.9)), 0]} />
					{/* topu topu bir avuç kum */}
					<path d="M578 1232 C598 1228 606 1206 618 1205 C630 1206 638 1228 658 1232 Z" fill="#ffe0a0" /><path d="M619 1205 C630 1206 638 1228 658 1232 H624 Z" fill="#c98a4c" />
				</Layer>
			</AbsoluteFill>
			<Layer><Savrulan f={f} guc={0.3 + u * 0.4} y0={1480} y1={1880} n={50} /></Layer>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 6 · yeşil Sahra
const SU: [string, string] = ['#58b8cf', '#1f6f97'];
const Parilti: React.FC<{f: number; x0: number; x1: number; y0: number; y1: number; n?: number}> = ({f, x0, x1, y0, y1, n = 26}) => <g stroke="#eafcff" strokeLinecap="round">{Array.from({length: n}, (_, i) => { const x = x0 + rnd(i, 1) * (x1 - x0), u = rnd(i, 2), l = 20 + u * 70; return <path key={i} d={`M${x + Math.sin(f / 12 + i) * 12} ${y0 + u * (y1 - y0)} h${l}`} strokeWidth={2 + u * 5} opacity={0.18 + 0.4 * Math.max(0, Math.sin(f / 7 + i * 1.9))} />; })}</g>;
const Kus: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => { const k = Math.sin(f / 2.6 + x) * 16; return <path d={`M-34 ${-k} Q-16 ${-14 - k * 0.3} 0 0 Q16 ${-14 - k * 0.3} 34 ${-k} Q14 -2 0 8 Q-14 -2 -34 ${-k} Z`} fill="#fff" transform={`translate(${x} ${y}) scale(${s})`} />; };
const Akasya: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-8 0 C-4 -60 -10 -90 -50 -130 M4 0 C2 -70 20 -100 60 -134 M0 -60 L4 -140" fill="none" stroke="#6b4a30" strokeWidth={14} strokeLinecap="round" /><path d="M-150 -128 C-150 -176 -70 -190 0 -192 C80 -192 158 -174 154 -128 C90 -112 -90 -112 -150 -128 Z" fill="#4c8a3c" /><path d="M-130 -150 C-90 -186 60 -192 120 -160 C60 -166 -60 -166 -130 -150 Z" fill="#7fb552" /></g>;
const YesilDunya: React.FC<{f: number; kay: number}> = ({f, kay}) => (
	<g>
		<rect width={1400} height={2200} x={-160} y={-100} fill="url(#ck-yg)" /><defs><linearGradient id="ck-yg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f9fdc" /><stop offset="0.4" stopColor="#bfe6f0" /><stop offset="0.52" stopColor="#f2f7dc" /></linearGradient><linearGradient id="ck-su" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfeaf0" /><stop offset="0.3" stopColor={SU[0]} /><stop offset="1" stopColor={SU[1]} /></linearGradient></defs>
		<Gunes x={260} y={350} r={64} />{[[640, 380, 1], [240, 520, 0.7], [960, 560, 0.8]].map(([x, y, s], j) => <g key={j} transform={`translate(${x + f * 0.5} ${y}) scale(${s})`} fill="#fff" opacity={0.85}><ellipse rx={130} ry={34} /><ellipse cx={-40} cy={-26} rx={60} ry={40} /><ellipse cx={42} cy={-34} rx={70} ry={48} /></g>)}
		<path d="M-200 960 C-60 840 120 800 260 880 C420 780 640 800 760 880 C900 810 1080 850 1300 930 V1200 H-200 Z" fill="#8fbf8c" /><path d="M-200 1010 C40 910 300 930 520 985 C760 920 980 940 1300 990 V1300 H-200 Z" fill="#78b35c" />
		{/* uzaktan kıvrılan nehir */}
		<path d="M770 962 C700 985 860 1000 800 1020 C700 1046 940 1062 860 1092 L1120 1110 C1090 1064 860 1050 900 1022 C940 996 780 986 800 962 Z" fill="url(#ck-su)" />
		<g transform={`translate(${-kay * 0.1} 0)`}><Akasya x={120} y={1010} s={0.5} /><Akasya x={470} y={1000} s={0.42} /><Akasya x={1010} y={992} s={0.4} /><Akasya x={1240} y={1010} s={0.6} />{[[300, 1012], [345, 1018], [610, 1004]].map(([x, y], j) => <g key={j} transform={`translate(${x} ${y}) scale(${0.62})`} fill="#a9713f"><ellipse cx={0} cy={-52} rx={36} ry={17} /><path d="M26 -58 L46 -92 L58 -88 L40 -48 Z" /><path d="M46 -92 l22 6 l-4 10 l-16 0 Z M48 -92 q-4 -20 4 -34" stroke="#5a3820" strokeWidth={4} /><path d="M-26 -40 V0 M-14 -40 V0 M18 -40 V0 M28 -40 V0" stroke="#a9713f" strokeWidth={7} /></g>)}</g>
		<path d="M-200 1090 C100 1050 500 1080 760 1064 S1180 1070 1300 1080 V1500 H-200 Z" fill="#5fa046" />
	</g>
);
export const Yesil: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const su = k30(18.5, T.yesil), yol = Math.min(f, su) * 7, w = easeInOut(range(f, 12, 42)), i = ISIK.altin;
	const D = {x: 380, y: 1236, s: 0.62, yol, f};
	const q = f - su, cik = easeOut(range(q, 2, 13)), geri = easeOut(range(q, 27, 33));
	if (f < su) {
		return (
			<AbsoluteFill>
				<Kadraj f={f} plan={[[0, 52, 1, 540, 960, 960, 1.05], [52, k30(17.7, T.yesil), 1.3, 500, 860, 900, 1.38], [k30(17.7, T.yesil), su, 1.2, 700, 1040, 900, 1.12]]}>
					<Gok i={i} /><Layer><Gunes x={260} y={350} r={64} /><Kumullar i={i} kay={yol} /><Zemin y={1150} r={i.yakin} sirt={i.sirt} kay={yol * 0.6} /></Layer>
					<AbsoluteFill style={{clipPath: `ellipse(${w * 1300}px ${w * 1500}px at 860px 1010px)`}}>
						<Layer><YesilDunya f={f} kay={yol} />
							{Array.from({length: 26}, (_, j) => { const x = ((rnd(j, 3) * 1500 - yol * 0.62) % 1500 + 1500) % 1500 - 200; return <path key={j} d={`M${x} ${1130 + rnd(j, 4) * 120} q4 -24 -8 -40 m8 40 q0 -26 6 -46 m-6 46 q6 -20 18 -30`} stroke={j % 2 ? '#3f7f34' : '#8cc45c'} strokeWidth={6} fill="none" strokeLinecap="round" />; })}</Layer>
					</AbsoluteFill>
					<Layer><Deve {...D} golge="rgba(20,60,20,.35)" bas={{goz: f > 40 ? 1.15 - blinkAt(f, 70) : 0.75 - blinkAt(f, 18) * 0.7, kulak: Math.max(0, impulse(f, 40)), cigne: 0}} boyun={[0, 0, -3]} can={{expr: f > 34 ? {...VAY, mouth: 'smile'} : KEYIF, bas: {pitch: -6, yaw: -12 + Math.sin(f / 12) * 14}, blink: blinkAt(f, 60)}} ece={{expr: f > 34 ? VAY : KEYIF, bas: {pitch: -4, yaw: 8}, ...(f > 50 ? {r: {p: [270, -930 + Math.sin(f / 5) * 8], z: 60, hand: 'point' as const, pole: [0.4, 1, 0] as [number, number, number]}} : {})}} /></Layer>
					<AbsoluteFill style={{clipPath: `ellipse(${w * 1300}px ${w * 1500}px at 860px 1010px)`}}>
						<Layer><path d="M-200 1290 C100 1262 360 1300 640 1276 S1100 1270 1300 1284 V2200 H-200 Z" fill="url(#ck-su)" /><Parilti f={f} x0={-60} x1={1080} y0={1320} y1={1880} n={40} /><g transform={`translate(${-yol * 0.8} 0)`}>{[20, 420, 900, 1420, 1800].map((x, j) => <Saz key={x} x={x} y={1330 + (j % 2) * 30} s={0.9} f={f} />)}</g><Palmiye x={1010} y={1290} s={1.25} f={f} /></Layer>
						<Layer>{[0, 1, 2, 3].map((j) => <Kus key={j} x={1200 - f * 6 - j * 74 + 200} y={660 + (j % 2) * 46 - f * 0.8} s={0.8} f={f + j * 3} />)}</Layer>
					</AbsoluteFill>
				</Kadraj>
			</AbsoluteFill>
		);
	}
	const hy = 1150 + 420 * (1 - cik);
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[su, 300, 1.02, 540, 960, 960, 1.1]]}>
				<Layer blur={7}><g transform="translate(-240 -420) scale(1.45)"><YesilDunya f={f} kay={yol} /></g></Layer>
				<Layer>
					<path d="M-100 1110 H1200 V2000 H-100 Z" fill="url(#ck-su2)" /><defs><linearGradient id="ck-su2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fdbe4" /><stop offset="0.3" stopColor={SU[0]} /><stop offset="1" stopColor={SU[1]} /></linearGradient><clipPath id="ck-ust"><rect x={-100} y={-100} width={1400} height={1240} /></clipPath></defs>
					<Parilti f={f} x0={-60} x1={1080} y0={1130} y1={1300} n={16} />
					<g clipPath="url(#ck-ust)"><SuAygiri x={860} y={hy} s={1.16} f={f} goz={1.1 - blinkAt(q, 18, 22)} agiz={easeInOut(range(q, 24, 32)) * (1 - easeIn(range(q, 42, 48)))} bak={[-0.9, -0.2]} basAci={-3} /></g>
					<BoyunBas x={250 - 120 * geri} y={1000 - 60 * geri + Math.sin(f / 9) * 4} s={1.22} kok={[-60, 1330]} aci={6 - 20 * geri} bas={{goz: q < 6 ? 0.7 : geri > 0 ? 1.45 : 1.1 - blinkAt(q, 14, 17), bak: [0.8, 0.3], kulak: geri, agiz: geri * 0.25}} />
					<path d="M-100 1108 C40 1086 190 1096 270 1150 C330 1200 330 1330 250 1500 C190 1640 120 1800 90 2000 H-100 Z" fill="#5fa046" /><path d="M-100 1108 C40 1086 190 1096 270 1150 C330 1200 330 1330 250 1500" fill="none" stroke="#9ccb62" strokeWidth={14} strokeLinecap="round" /><Saz x={60} y={1190} s={0.9} f={f} n={6} bas={false} />
					{[0, 1, 2].map((j) => { const r = ((q * 7 + j * 90) % 270); return <ellipse key={j} cx={780} cy={1146} rx={160 + r} ry={(160 + r) * 0.09} fill="none" stroke="#eafcff" strokeWidth={6} opacity={(1 - r / 270) * 0.7} />; })}
					{q >= 1 && q < 26 ? Array.from({length: 24}, (_, j) => { const a = q - 2, x = 560 + rnd(j, 1) * 520, y = 1130 - (14 + rnd(j, 2) * 18) * a + a * a * 1.5; return a < 0 || y > 1140 ? null : <circle key={j} cx={x + (rnd(j, 4) - 0.5) * a * 12} cy={y} r={5 + rnd(j, 3) * 11} fill="#dff6fb" opacity={0.9} />; }) : null}
					<path d="M300 1140 H1200 V2000 H90 C120 1800 190 1640 250 1500 C330 1330 330 1230 300 1140 Z" fill={SU[1]} opacity={0.35} /><Parilti f={f + 50} x0={360} x1={1080} y0={1200} y1={1880} n={34} />
					<Saz x={1010} y={1420} s={1.5} f={f} n={7} />
				</Layer>
			</Kadraj>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 7 · nehir uzaktaki kayalardan kum taşıyor (su altı kesiti)
export const Nehir: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const uz = k30(21.7, T.nehir), ta = k30(22.9, T.nehir), yol = f * 7, SY = 900;
	const dalga = (y: number, a: number, h = 9) => `M-200 ${y} ` + Array.from({length: 15}, (_, i) => `Q${-150 + i * 100} ${y + (i % 2 ? h : -h) * Math.sin(f / 9 + a + i * 0.4)} ${-100 + i * 100} ${y}`).join(' ');
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, uz, 1, 540, 960, 960, 1.07], [uz, ta, 2.05, 280, 800, 860, 2.2], [ta, 300, 1.25, 600, 1130, 960, 1.36]]}>
				<Layer>
					<defs><linearGradient id="ck-na" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f94d2" /><stop offset="1" stopColor="#dff2ea" /></linearGradient><linearGradient id="ck-nb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fd0dc" /><stop offset="0.4" stopColor="#3a96b4" /><stop offset="1" stopColor="#1c5a7c" /></linearGradient><linearGradient id="ck-nk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c98a5c" /><stop offset="1" stopColor="#8a5138" /></linearGradient></defs>
					<rect x={-100} y={-100} width={1300} height={1100} fill="url(#ck-na)" /><Gunes x={850} y={300} r={66} />
					{[[620, 420], [960, 560]].map(([x, y], j) => <g key={j} transform={`translate(${x + f * 0.6} ${y}) scale(.7)`} fill="#fff" opacity={0.85}><ellipse rx={130} ry={32} /><ellipse cx={-30} cy={-26} rx={62} ry={40} /><ellipse cx={46} cy={-30} rx={66} ry={44} /></g>)}
					{/* uzaktaki kayalık dağlar ve doğan nehir */}
					<path d="M-200 880 L-60 600 L20 660 L110 470 L190 560 L250 500 L360 690 L430 640 L560 830 L700 880 Z" fill="#a9674a" /><path d="M110 470 L190 560 L250 500 L360 690 L430 640 L560 830 L700 880 H300 C340 780 220 740 240 660 C250 610 160 560 110 470 Z" fill="#7a4334" /><path d="M-60 600 L20 660 L-20 880 H-200 Z" fill="#c98a62" /><path d="M110 470 L64 566 L108 548 L140 584 L170 540 Z M250 500 L222 536 L256 548 L292 570 Z" fill="#f3dcc0" opacity={0.75} />
					<path d="M176 640 C196 700 150 740 200 790 C250 836 330 850 420 890 L250 900 C170 860 110 810 140 760 C160 720 150 690 160 640 Z" fill="#8edbe6" /><g stroke="#eafcff" strokeWidth={4} strokeLinecap="round" fill="none">{[0, 1, 2, 3, 4].map((j) => { const u = ((f * 0.03 + j * 0.2) % 1); return <path key={j} d={`M${168 + (j % 2) * 10 - 12 * Math.sin(u * 6)} ${645 + u * 130} v18`} opacity={0.8} />; })}</g>
					{/* dağdan kopup nehre düşen taşlar */}
					{Array.from({length: 10}, (_, j) => { const u = ((f + j * 7) % 50) / 50, x = mix(240 - (j % 3) * 26, 178, Math.min(1, u * 2.4)) + Math.max(0, u - 0.42) * (60 + 360 * u), y = u < 0.42 ? mix(560, 700, (u / 0.42) ** 2) : mix(700, 886, (u - 0.42) / 0.58), r = mix(17, 6, u); return <path key={j} d={`M${-r} ${r * 0.5} L${-r * 0.3} ${-r} L${r} ${-r * 0.4} L${r * 0.7} ${r} Z`} fill={['#c98454', '#8a4f36', '#e0a26c'][j % 3]} transform={`translate(${x} ${y}) rotate(${f * 14 + j * 50})`} />; })}
					<path d="M430 890 C600 850 860 846 1300 850 V960 H300 Z" fill="#6aa84c" />{[640, 800, 1050].map((x, j) => <Akasya key={x} x={x} y={862} s={0.34 + j * 0.03} />)}
					<Deve x={650 + f * 1.4} y={886} s={0.3} yol={yol * 0.67} f={f} can={{expr: KEYIF, bas: {pitch: 14}}} ece={{expr: MERAK, bas: {pitch: 14, yaw: -10}}} bas={{goz: 0.8, bak: [0, 0.8]}} boyun={[0, 30, 8]} />
					{/* su altı */}
					<path d={`${dalga(SY, 0)} V2000 H-200 Z`} fill="url(#ck-nb)" />
					<g opacity={0.2} fill="#eafcff">{[80, 380, 640, 930].map((x, j) => <path key={x} d={`M${x + Math.sin(f / 20 + j) * 30} ${SY} l90 0 l${-110 - j * 14} 640 l-130 0 Z`} />)}</g>
					{[0, 1, 2].map((j) => { const x = ((j * 430 + f * (4 + j)) % 1400) - 160, y = 1010 + j * 62 + Math.sin(f / 9 + j * 2) * 14; return <g key={j} transform={`translate(${x} ${y}) scale(${0.8 + j * 0.1})`}><path d={`M-52 0 L-88 ${-22 + Math.sin(f / 2.5 + j) * 8} L-84 ${22 + Math.sin(f / 2.5 + j) * 8} Z`} fill="#d97b3f" /><path d="M-60 0 C-30 -34 30 -32 62 0 C30 30 -30 32 -60 0 Z" fill="#f0a04a" /><path d="M-10 -24 q-10 24 0 46 M-28 -18 q-8 18 0 36" stroke="#fff0c8" strokeWidth={6} fill="none" /><circle cx={38} cy={-6} r={6} fill="#2a1712" /></g>; })}
					<path d={`M-200 ${1372} C0 1340 240 1392 480 1366 S900 1350 1300 1378 V2000 H-200 Z`} fill="#e2b06a" /><path d="M-200 1440 C100 1410 420 1470 700 1436 S1100 1430 1300 1446 V2000 H-200 Z" fill="#c08a4e" />
					{/* yuvarlanan taneler: solda iri taş, sağda ince kum */}
					{Array.from({length: 120}, (_, j) => { const x = ((rnd(j, 1) * 1400 + f * (7 + rnd(j, 2) * 9)) % 1400) - 160, u = Math.max(0, Math.min(1, x / 1000)), r = mix(9 + rnd(j, 3) * 24, 4 + rnd(j, 3) * 6, u), h = Math.abs(Math.sin(f / (5 + rnd(j, 4) * 5) + j)) * (30 + rnd(j, 6) * 150 * (0.35 + u * 0.65)); return <path key={j} d={`M${-r} 0 C${-r} ${-r * 0.8} ${-r * 0.3} ${-r} ${r * 0.3} ${-r * 0.9} C${r} ${-r * 0.6} ${r * 1.05} ${r * 0.3} ${r * 0.5} ${r * 0.8} C0 ${r} ${-r * 0.9} ${r * 0.8} ${-r} 0 Z`} fill={['#ffdf9a', '#f0b765', '#c98454', '#fff0c8', '#a4603c'][j % 5]} transform={`translate(${x} ${1366 - r * 0.6 - h}) rotate(${f * (8 + rnd(j, 5) * 10)})`} />; })}
					<path d={`${dalga(SY, 0)} L1300 ${SY + 12} L-200 ${SY + 12} Z`} fill="#eafcff" opacity={0.75} />
					{[60, 330, 980].map((x, j) => <g key={x} transform={`translate(${x} 1376) scale(.8)`}><Saz x={0} y={0} f={f * 2} n={5} bas={false} c={['#3f8f5c', '#2a6b48']} s={0.9 + j * 0.1} /></g>)}
				</Layer>
			</Kadraj>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 8 · nehir kurur, rüzgâr tozu uçurur, kumu yığar
export const TEPELER = [27.5, 27.9, 28.22].map((t) => k30(t, T.ruzgar));
export const RUZ = k30(25.6, T.ruzgar);
export const Ruzgar: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const kur = easeInOut(range(f, 10, 46)), rz = easeInOut(range(f, RUZ, RUZ + 14)), toz = range(f, k30(26.08, T.ruzgar), k30(27.1, T.ruzgar)), i = ISIK.altin, SU_Y = 1338 + kur * 640;
	const dolu = easeIn(range(f, 138, 155)), yuz = rz > 0.3;
	const tepe = (k: number) => { const u = range(f, TEPELER[k] - 4, TEPELER[k] + 9); return easeOut(u) * (1 + impulse(f, TEPELER[k] + 7) * 0.05); };
	const T3: [number, number, number, number][] = [[-360, 180, 640, 640], [240, 760, 1500, 560], [-120, 470, 1180, 470]];
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, 40, 1, 540, 960, 960, 1.05], [40, RUZ + 16, 1.55, 560, 860, 900, 1.66], [RUZ + 16, 300, 1, 540, 960, 960, 1.06]]}>
				<Gok i={i} /><AbsoluteFill style={{opacity: 1 - kur, background: 'linear-gradient(180deg,#3f9fdc 0%,#bfe6f0 45%,#f2f7dc 60%)'}} />
				<Layer>
					<Gunes x={820} y={380} r={74} />
					<path d="M-200 1010 C40 930 300 950 520 1000 C760 940 980 950 1300 1000 V1300 H-200 Z" fill="#e2b06a" /><path d="M-200 1010 C40 930 300 950 520 1000 C760 940 980 950 1300 1000 V1300 H-200 Z" fill="#78b35c" opacity={1 - kur} />
					{T3.map(([a, b, c, ty], k) => tepe(k) > 0 ? <g key={k} transform={`translate(0 ${1130 + k * 16}) scale(1 ${tepe(k)}) translate(0 ${-1130 - k * 16})`}><Kumul x0={a} tx={b} ty={ty} x1={c} y0={1130 + k * 16} r={k ? i.orta : i.uzak} sirt={i.sirt} iz={k > 0} dip={0} /></g> : null)}
					<path d="M-200 1130 C100 1096 500 1120 760 1106 S1180 1110 1300 1120 V2000 H-200 Z" fill="#dda35c" /><path d="M-200 1130 C100 1096 500 1120 760 1106 S1180 1110 1300 1120 V1500 H-200 Z" fill="#5fa046" opacity={1 - kur} />
					<Palmiye x={130} y={1150} s={1.2} f={f * (1 + rz * 2)} sol={kur} c={kur > 0.5 ? '#a88a3e' : '#4f8f3f'} c2={kur > 0.5 ? '#7d6a34' : undefined} />
					{/* yatak: su çekilir, çamur çatlar */}
					<path d="M-200 1330 C100 1300 500 1330 1300 1306 V2000 H-200 Z" fill="#b57d4c" /><path d="M-200 1330 C100 1300 500 1330 1300 1306" fill="none" stroke="#8f5c36" strokeWidth={10} opacity={0.6} />
					<g opacity={range(kur, 0.5, 1) * (1 - range(f, 100, 128))} stroke="#7a4a2c" strokeWidth={7} fill="none" strokeLinejoin="round">{Array.from({length: 30}, (_, j) => { const x = -60 + (j % 6) * 220 + (Math.floor(j / 6) % 2) * 100, y = 1380 + Math.floor(j / 6) * 105, d = (n: number) => (rnd(j, n) - 0.5) * 34; return <path key={j} d={`M${x - 104 + d(1)} ${y + d(2)} L${x - 40 + d(3)} ${y - 48} L${x + 54 + d(4)} ${y - 40 + d(5)} L${x + 106} ${y + d(6)} L${x + 44 + d(7)} ${y + 50} L${x - 52} ${y + 46 + d(8)} Z`} />; })}</g>
					{kur < 0.99 ? <g><linearGradient id="ck-rs" x1="0" y1={SU_Y} x2="0" y2={SU_Y + 600} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#a6dfe6" /><stop offset="0.12" stopColor={SU[0]} /><stop offset="1" stopColor={SU[1]} /></linearGradient><path d={`M-200 ${SU_Y} C100 ${SU_Y - 24 - kur * 50} 500 ${SU_Y + 14 + kur * 60} 1300 ${SU_Y - 16} V2100 H-200 Z`} fill="#6d452c" opacity={0.6} transform="translate(0 -14)" /><path d={`M-200 ${SU_Y} C100 ${SU_Y - 24 - kur * 50} 500 ${SU_Y + 14 + kur * 60} 1300 ${SU_Y - 16} V2100 H-200 Z`} fill="url(#ck-rs)" /></g> : null}
					{[330, 1000].map((x, j) => <Saz key={x} x={x} y={1330 + j * 14} s={0.9} f={f} sol={kur} c={kur > 0.5 ? ['#c79a4c', '#9a7236'] : undefined} />)}
					<g opacity={range(f, 96, 130)}><Zemin y={1290} r={i.yakin} sirt={i.sirt} kay={f * 5} /></g>
				</Layer>
				<Layer><Deve x={470} y={1318} s={0.68} yol={0} f={f * (1 + rz)} can={{expr: yuz ? KIS : f > 26 ? {...VAY, look: [0.6, 1.6]} : KEYIF, bas: {pitch: yuz ? 16 : 14, yaw: yuz ? -14 : 0}, lean: 3 + rz * 9, blink: blinkAt(f, 20), ...(yuz ? {r: {p: [-120, -960], z: 74, hand: 'open' as const, pole: [0.9, 0.7, 0] as [number, number, number], dir: [-0.4, -0.7, 0.2] as [number, number, number], palm: [0, 0, -1] as [number, number, number]}} : {})}}
					ece={{expr: yuz ? KIS : f > 26 ? {...VAY, look: [0.6, 1.6]} : KEYIF, bas: {pitch: yuz ? 20 : 14}, lean: 3 + rz * 10, blink: blinkAt(f, 32), ...(yuz ? {r: {p: [156, -962], z: 74, hand: 'open' as const, pole: [0.9, 0.7, 0] as [number, number, number], dir: [-0.4, -0.7, 0.2] as [number, number, number], palm: [0, 0, -1] as [number, number, number]}} : {})}}
					bas={{goz: yuz ? 0.16 : 0.8 - blinkAt(f, 12) * 0.8, burun: range(f, RUZ + 4, RUZ + 10), cigne: Math.sin(f / 3.4) * (1 - rz), ot: f < RUZ + 6, kulak: rz}} boyun={[-10 - rz * 14, 20 + rz * 30, 4 + rz * 8]} /></Layer>
				{/* toz yükselip gider, kum yerde kalır */}
				{toz > 0 && toz < 1 ? <Layer blur={16}>{Array.from({length: 16}, (_, j) => { const u = Math.max(0, Math.min(1, toz * 1.5 - rnd(j, 1) * 0.5)); return <ellipse key={j} cx={-60 + rnd(j, 2) * 760 + u * 900} cy={1260 - u * (560 + rnd(j, 3) * 560)} rx={90 + u * 170} ry={44 + u * 70} fill="#fff3d6" opacity={0.5 * Math.sin(u * Math.PI)} />; })}</Layer> : null}
				<Layer><Savrulan f={f * 1.5} guc={rz * 1.1} y0={640} y1={1880} n={Math.round(130 * rz)} /></Layer>
			</Kadraj>
			{dolu > 0 ? <Firtina f={f} o={dolu} /> : null}
		</AbsoluteFill>
	);
};
const Firtina: React.FC<{f: number; o: number}> = ({f, o}) => <AbsoluteFill style={{opacity: o}}><AbsoluteFill style={{background: 'linear-gradient(180deg,#e9b56a,#d8954c 60%,#b87038)'}} /><Layer blur={22}>{Array.from({length: 12}, (_, j) => <ellipse key={j} cx={((rnd(j, 1) * 1700 + f * 26) % 1700) - 300} cy={rnd(j, 2) * 1900} rx={360} ry={110} fill={j % 2 ? '#f6d08c' : '#cf8c4a'} opacity={0.5} />)}</Layer><Layer><Savrulan f={f * 2} guc={1.1} y0={0} y1={1900} n={120} /></Layer></AbsoluteFill>;

// ---------------------------------------------------------------- 9 · piramitler ve kumun altındaki nehir
const Kayik: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => {
	const k = Math.sin(f / 7) * 26;
	return <g transform={`translate(${x} ${y + Math.sin(f / 9 + x) * 4}) scale(${s}) rotate(${Math.sin(f / 11 + x) * 1.6})`}>
		<g>{[-6, 54].map((a) => <path key={a} d={`M${a} -76 h52 v-46 h-52 Z`} fill="#f0dcb0" stroke="#b8935a" strokeWidth={4} />)}<path d="M24 -122 h52 v-46 h-52 Z" fill="#fbecc8" stroke="#b8935a" strokeWidth={4} /></g>
		{[-120, 172].map((a, j) => <g key={a}><path d={`M${a - 18} -60 C${a - 24} -116 ${a - 10} -128 ${a} -128 C${a + 14} -128 ${a + 24} -112 ${a + 18} -60 Z`} fill="#fff4dc" /><circle cx={a + 2} cy={-148} r={19} fill="#a86a42" /><path d={`M${a - 18} -152 C${a - 18} -176 ${a + 20} -178 ${a + 22} -152 Z`} fill="#231713" /><path d={`M${a + 4} -112 L${a + 34 + k * 0.4} -84`} stroke="#a86a42" strokeWidth={11} strokeLinecap="round" /><path d={`M${a + 26 + k * 0.4} -100 L${a + 58 - k + j * 4} 26`} stroke="#7a4a2a" strokeWidth={9} strokeLinecap="round" /></g>)}
		<path d="M-250 -96 C-224 -60 -170 -40 -40 -40 H120 C210 -40 262 -64 284 -110 C290 -30 220 26 90 28 H-60 C-180 26 -262 -20 -250 -96 Z" fill="#b8793e" /><path d="M-240 -62 C-190 -14 -60 -10 30 -10 C160 -10 240 -20 276 -74" fill="none" stroke="#7a4a2a" strokeWidth={8} />{[-140, -60, 20, 100, 180].map((a) => <path key={a} d={`M${a} -38 V20`} stroke="#e8b060" strokeWidth={7} />)}
	</g>;
};
export const NEHIR_AC = k30(30.35, T.piramit), GOMUL = k30(32.0, T.piramit);
export const Piramitler: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const i = ISIK.altin, ac = easeInOut(range(f, NEHIR_AC - 6, NEHIR_AC + 12)), gm = easeInOut(range(f, GOMUL, GOMUL + 26)), yol = Math.min(f, 400) * 2.4;
	const Y = 1010, ry = Y + 18 + gm * 206, rh = 190 * ac;
	const kiyi = (y: number) => `M-200 ${y} C100 ${y - 14} 340 ${y + 14} 620 ${y} S1080 ${y - 10} 1300 ${y + 4}`;
	const kay = nextId('pk');
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, NEHIR_AC - 8, 1.14, 560, 800, 900, 1.22], [NEHIR_AC - 8, k30(31.6, T.piramit), 1, 540, 960, 960, 1.05], [k30(31.6, T.piramit), 400, 1, 540, 960, 960, 1.07]]}>
				<Gok i={i} />
				<Layer>
					<Gunes x={230} y={430} r={78} /><Kumul x0={-300} tx={90} ty={840} x1={560} y0={Y} r={i.uzak} sirt={i.uzak[0]} /><Kumul x0={500} tx={1060} ty={830} x1={1700} y0={Y} r={i.uzak} sirt={i.uzak[0]} />
					<Piramit x={170} y={Y - 30} w={560} r={['#e9c085', '#b27a58']} /><Piramit x={650} y={Y - 10} w={900} kirik /><Piramit x={1010} y={Y + 2} w={300} r={['#ecc07c', '#ab704e']} />
					<path d={`${kiyi(Y - 6)} V2100 H-200 Z`} fill={i.yakin[0]} />
					<g opacity={ac * (1 - gm)}>{[60, 960].map((x) => <Palmiye key={x} x={x} y={Y + 10} s={0.62} f={f} />)}</g>
					<Deve x={235 + f * 0.9} y={Y + 8} s={0.44} yol={yol * 0.85} f={f} can={{expr: VAY, bas: {pitch: -8, yaw: 4}, blink: blinkAt(f, 60)}} ece={{expr: {...VAY, mouth: 'smile'}, bas: {pitch: ac > 0.5 ? 12 : -8}, blink: blinkAt(f, 30, 110), ...(gm > 0.4 ? {r: {p: [250, -720 + Math.sin(f / 4) * 8] as [number, number], z: 60, hand: 'point' as const}} : {})}} bas={{goz: 0.95 - blinkAt(f, 24, 100) * 0.9}} />
				</Layer>
				<Layer>
					<defs><clipPath id={kay}><path d={`${kiyi(Y + 14)} V2100 H-200 Z`} /></clipPath><linearGradient id="ck-kes" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6ab5c" /><stop offset="0.1" stopColor="#cf9048" /><stop offset="0.22" stopColor="#a0643a" /><stop offset="0.5" stopColor="#6f4030" /><stop offset="1" stopColor="#43262a" /></linearGradient><linearGradient id="ck-eski" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a8e6ee" /><stop offset="1" stopColor="#1f7fa8" /></linearGradient></defs>
					<g clipPath={`url(#${kay})`}>
						<Zemin y={Y} r={i.yakin} sirt={i.sirt} iz={0.22} />
						{/* kesit: kum, toprak */}
						<g opacity={gm}><rect x={-200} y={Y} width={1500} height={1100} fill="url(#ck-kes)" />{Array.from({length: 90}, (_, j) => <ellipse key={j} cx={rnd(j, 1) * 1200 - 60} cy={Y + 110 + rnd(j, 2) * 800} rx={5 + rnd(j, 3) * 16} ry={4 + rnd(j, 4) * 9} fill={['#c98a56', '#5a3228', '#8a5238'][j % 3]} opacity={0.7} />)}<path d={`${kiyi(Y + 96)}`} fill="none" stroke="#fbe0a4" strokeWidth={5} opacity={0.6} /></g>
						{/* nehir kolu: üstte akar, sonra kumun altına iner */}
						{ac > 0 ? <g><path d={`${kiyi(ry)} V${ry + rh} C1080 ${ry + rh + 24} 860 ${ry + rh - 16} 560 ${ry + rh + 10} S0 ${ry + rh - 14} -200 ${ry + rh} Z`} fill="url(#ck-eski)" opacity={mix(1, 0.8 + 0.12 * Math.sin(f / 6), gm)} style={gm > 0.02 ? {filter: `drop-shadow(0 0 ${26 * gm}px #7fe4f4)`} : undefined} /><Parilti f={f} x0={-40} x1={1060} y0={ry + 26} y1={ry + rh - 10} n={24} /></g> : null}
						{gm > 0 && gm < 1 ? Array.from({length: 70}, (_, j) => <circle key={j} cx={rnd(j, 1) * 1100} cy={Y + 20 + rnd(j, 2) * (ry - Y) + ((f * 6 + j * 13) % 40)} r={4 + rnd(j, 3) * 6} fill="#ffe0a0" />) : null}
					</g>
					{ac > 0.2 ? <g opacity={ac * (1 - range(gm, 0, 0.4))}><Kayik x={mix(1330, 400, range(f, NEHIR_AC - 6, NEHIR_AC + 56))} y={Y + 128} s={0.95} f={f} /><Kayik x={mix(1500, 860, range(f, NEHIR_AC - 6, NEHIR_AC + 56))} y={Y + 82} s={0.62} f={f + 9} /></g> : null}
				</Layer>
				{f > GOMUL + 18 ? <Pill y={1262} t="ESKİ NİL KOLU" bg="#eafcff" ink="#125a78" a={pop(f, GOMUL + 19)} size={46} /> : null}
			</Kadraj>
			{f < 16 ? <Firtina f={f + 155} o={1 - easeOut(range(f, 0, 15))} /> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 10 · kuş bakışı: beşte biri kum
export const BESTE = k30(35.96, T.beste);
export const Beste: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const u = easeOut(range(f, BESTE, BESTE + 12)), yol = f * 6, by = 1130 - f * 5.4;
	const ay = 24;
	return (
		<AbsoluteFill style={{background: '#8c7460'}}>
			<Cam z={mix(1.42 - f * 0.002, 1, u)} cx={250} cy={900}>
				<Layer>
					<defs><linearGradient id="ck-kum" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stopColor="#f7cd84" /><stop offset="1" stopColor="#e8a653" /></linearGradient><filter id="ck-bl"><feGaussianBlur stdDeviation="9" /></filter></defs>
					{/* çakıl ve kaya düzlüğü */}
					<rect x={-300} y={-300} width={1800} height={2600} fill="#a58a72" />
					{[[380, 300, 260], [900, 620, 330], [560, 1150, 300], [980, 1500, 280], [420, 1750, 240]].map(([x, y, r], j) => <ellipse key={j} cx={x} cy={y} rx={r} ry={r * 0.6} fill={j % 2 ? '#8f7560' : '#b79c82'} opacity={0.7} filter="url(#ck-bl)" />)}
					{Array.from({length: 420}, (_, j) => { const x = 216 + rnd(j, 1) * 1100, y = -60 + rnd(j, 2) * 2060, r = 5 + rnd(j, 3) ** 3 * 34; return <g key={j} transform={`translate(${x} ${y}) rotate(${rnd(j, 4) * 180})`}><ellipse cx={r * 0.4} cy={r * 0.35} rx={r} ry={r * 0.72} fill="#4a372e" opacity={0.45} /><path d={`M${-r} 0 L${-r * 0.4} ${-r * 0.75} L${r * 0.6} ${-r * 0.6} L${r} ${r * 0.1} L${r * 0.3} ${r * 0.72} L${-r * 0.7} ${r * 0.5} Z`} fill={['#c4ab92', '#7d6553', '#d8c2a8', '#94694f'][j % 4]} /></g>; })}
					{/* kum: beşte bir */}
					<path d="M-400 -300 H216 C250 -60 180 160 226 400 C262 620 186 820 222 1060 C250 1300 184 1500 220 1760 C240 1960 210 2100 216 2300 H-400 Z" fill="#5a4030" opacity={0.4} transform="translate(12 8)" /><path d="M-400 -300 H216 C250 -60 180 160 226 400 C262 620 186 820 222 1060 C250 1300 184 1500 220 1760 C240 1960 210 2100 216 2300 H-400 Z" fill="url(#ck-kum)" />
					{Array.from({length: 13}, (_, j) => { const y = -120 + j * 168; return <g key={j}><path d={`M-340 ${y} C-200 ${y - 60} -90 ${y + 60} 20 ${y} C80 ${y - 34} 130 ${y - 10} 176 ${y + 20} C120 ${y + 34} 70 ${y + 12} 20 ${y + 52} C-90 ${y + 110} -200 ${y + 10} -340 ${y + 60} Z`} fill="#c67f3e" opacity={0.62} /><path d={`M-340 ${y} C-200 ${y - 60} -90 ${y + 60} 20 ${y} C80 ${y - 34} 130 ${y - 10} 176 ${y + 20}`} fill="none" stroke="#fff0c4" strokeWidth={6} /></g>; })}
					{/* beş eşit parça */}
					<g opacity={u}>{[0, 1, 2, 3, 4].map((j) => <rect key={j} x={j * 216 + 8} y={-40} width={200} height={2000} fill={j ? '#1b1216' : '#ffd23f'} opacity={j ? 0.34 : 0} />)}{[1, 2, 3, 4].map((j) => <path key={j} d={`M${j * 216} -40 V1960`} stroke="#fff" strokeWidth={j === 1 ? 14 : 6} strokeDasharray={j === 1 ? undefined : '26 20'} opacity={j === 1 ? 1 : 0.6} />)}</g>
					{/* yukarıdan deve ve uzun gölgesi */}
					<g transform={`translate(${mix(110, 330, easeInOut(range(f, 2, 46)))} ${by}) rotate(${ay})`}>
						<g transform={`rotate(${-ay})`} opacity={0.42}><g transform="translate(10 20) rotate(62) scale(.3 .3)"><g style={{filter: 'brightness(0)'}}><Deve x={0} y={0} s={1} yol={yol * 3} f={f} golge="none" /></g></g></g>
						<path d="M-4 90 q8 30 -6 48" stroke="#6f4524" strokeWidth={7} fill="none" strokeLinecap="round" /><ellipse rx={40} ry={96} fill="#cf9a5c" /><rect x={-46} y={-70} width={92} height={136} rx={18} fill="#b8322f" /><path d="M-46 -46 H46 M-46 44 H46" stroke="#f0b83a" strokeWidth={9} /><path d={`M0 -84 Q${Math.sin(f / 6) * 8} -130 ${Math.sin(f / 6) * 12} -160`} stroke="#cf9a5c" strokeWidth={32} strokeLinecap="round" fill="none" /><g transform={`translate(${Math.sin(f / 6) * 12} -172)`}><path d="M-17 14 C-20 -14 -13 -50 0 -52 C13 -50 20 -14 17 14 Z" fill="#e2b06c" /><path d="M-15 8 l-12 8 M15 8 l12 8" stroke="#9a6636" strokeWidth={9} strokeLinecap="round" /></g>
						{[[-34, '#1f8f8a', '#4a2c1c'], [34, '#7a3448', '#2c211a']].map(([y, a, b]) => <g key={String(y)}><ellipse cy={Number(y)} rx={34} ry={17} fill={String(a)} /><circle cy={Number(y)} r={17} fill={String(b)} /></g>)}
					</g>
				</Layer>
			</Cam>
			{u > 0 ? <><Ust o={u} /><Txt top={215} a="ÇÖLLERİN YALNIZCA" b="BEŞTE BİRİ KUM" size={96} /></> : null}
			{f > BESTE + 14 ? <><Pill y={1180} t="KUM" bg="#ffd23f" a={pop(f, k30(36.56, T.beste))} size={54} x={112} /><Pill y={1180} t="ÇAKIL, KAYA…" bg="#efe2d0" a={pop(f, k30(36.8, T.beste))} size={54} x={650} /></> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 11 · kaya mı, nehir mi?
export const KAYA_AT = k30(38.92, T.yorum), NEHIR_AT = k30(39.68, T.yorum);
export const Yorum: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const i = ISIK.dogus, k = easeInOut(range(f, KAYA_AT - 8, KAYA_AT)), n = easeInOut(range(f, NEHIR_AT - 8, NEHIR_AT)), kb = Math.max(0, impulse(f, KAYA_AT)), nb = Math.max(0, impulse(f, NEHIR_AT));
	const nod = Math.sin(f / 7);
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, KAYA_AT - 12, 1.3, 540, 900, 900, 1.36], [KAYA_AT - 12, NEHIR_AT + 34, 1, 540, 960, 960, 1.04], [NEHIR_AT + 34, 400, 1.12, 540, 900, 930, 1.18]]}>
				<Gok i={i} />
				<Layer><Gunes x={540} y={880} r={100} /><Kumullar i={i} uy={1110} />
					<Zemin y={1150} r={i.yakin} sirt={i.sirt} />
					<g transform={`translate(120 1250) scale(${1 + kb * 0.08})`}><Kaya x={0} y={0} s={0.72} catlak={1} kum={i.yakin[0]} /></g>
					{/* sağda nehir */}
					<path d={`M870 1160 C${820 + nb * 20} 1200 960 1230 880 1280 C800 1330 760 1420 700 1960 H1240 V1160 Z`} fill="url(#ck-ys)" /><linearGradient id="ck-ys" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd9a0" /><stop offset="0.16" stopColor="#6fc4d2" /><stop offset="1" stopColor="#1f5f88" /></linearGradient><Parilti f={f} x0={860} x1={1060} y0={1200} y1={1880} n={26} /><Saz x={850} y={1300} s={0.8} f={f} n={6} /><Palmiye x={985} y={1190} s={1.05 + nb * 0.06} f={f} />
				</Layer>
				<Layer><Deve x={470} y={1330} s={0.62} yol={0} f={f}
					can={{expr: k > 0.5 ? {...KEYIF, look: [-1.4, 0]} : MERAK, view: mix(40, -34, k), bas: {pitch: 2 + nod * 4 * k, yaw: -10 * k}, blink: blinkAt(f, 24, 90), ...(k > 0.4 ? {r: {p: [-178 - 214 * k, -840 + nod * 10] as [number, number], z: 40, hand: 'point' as const, pole: [0.2, 1, -0.3] as [number, number, number]}, l: {p: [-150, -746] as [number, number], z: 70, hand: 'relaxed' as const}} : {})}}
					ece={{expr: n > 0.5 ? KEYIF : MERAK, bas: {pitch: 2 - nod * 4 * n, yaw: 6}, blink: blinkAt(f, 40, 110), ...(n > 0.4 ? {r: {p: [98 + 226 * n, -850 - nod * 10] as [number, number], z: 40, hand: 'point' as const, pole: [0.2, 1, -0.3] as [number, number, number]}} : {})}} ip={n < 0.4}
					bas={{goz: 0.9 - blinkAt(f, 12, 64, 100) * 0.9, bak: [k > 0.5 && n < 0.5 ? -1 : 0.4, 0], kulak: kb + nb, cigne: Math.sin(f / 5)}} boyun={[-30 * k * (1 - n), 0, -8 * k * (1 - n)]} /></Layer>
			</Kadraj>
			<Ust o={range(f, KAYA_AT - 10, KAYA_AT)} />
			<Pill y={330} t="KAYA MI?" bg="#e8a06c" a={pop(f, KAYA_AT) * (1 - range(f, 114, 118))} size={78} x={270} /><Pill y={330} t="NEHİR Mİ?" bg="#8fe0ea" a={pop(f, NEHIR_AT) * (1 - range(f, 114, 118))} size={78} x={790} />
		</AbsoluteFill>
	);
};
