// "Çöller neden kumla kaplı?" · deve ve yolcuları, kumullar, su aygırı, piramit, kaya, bitkiler. Hepsi kodla çizilir.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {rnd} from '../Bread/parts';
import {CharacterSpec, ECE as ECE0, Expression} from '../Cast/characters';
import {Character} from '../Cast/Character';
import {CAN as CAN0} from '../Cast/memory';
import {nextId} from '../Cast/paint';
import {Pose, POSES} from '../Cast/poses';
import {reach, Reach} from '../Cast/reach';

export type P2 = [number, number];
export const ECE: CharacterSpec = {...ECE0, id: 'ece-col', colors: {...ECE0.colors, top: '#1f8f8a', topSh: '#146561'}, seams: '#14706c'};
export const CAN: CharacterSpec = {...CAN0, id: 'can-col'};

/** Boyunca kalınlığı değişen yumuşak boru (kübik eğri üstünde) */
export const boru = (a: P2, b: P2, c: P2, d: P2, r: number[], n = 18) => {
	const L: P2[] = [], R: P2[] = [];
	for (let i = 0; i <= n; i++) {
		const t = i / n, u = 1 - t;
		const x = u ** 3 * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t ** 3 * d[0], y = u ** 3 * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t ** 3 * d[1];
		const dx = 3 * u * u * (b[0] - a[0]) + 6 * u * t * (c[0] - b[0]) + 3 * t * t * (d[0] - c[0]), dy = 3 * u * u * (b[1] - a[1]) + 6 * u * t * (c[1] - b[1]) + 3 * t * t * (d[1] - c[1]);
		const l = Math.hypot(dx, dy) || 1, k = t * (r.length - 1), j = Math.min(r.length - 2, Math.floor(k)), q = k - j, w = r[j] + (r[j + 1] - r[j]) * q * q * (3 - 2 * q);
		L.push([x - (dy / l) * w, y + (dx / l) * w]); R.push([x + (dy / l) * w, y - (dx / l) * w]);
	}
	const e = r[r.length - 1];
	return `M${L.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L')} A${e} ${e} 0 0 0 ${R[n][0].toFixed(1)} ${R[n][1].toFixed(1)} L${R.reverse().map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L')} A${r[0]} ${r[0]} 0 0 0 ${L[0][0].toFixed(1)} ${L[0][1].toFixed(1)} Z`;
};
const ik2 = (a: P2, t: P2, l1: number, l2: number, yon: number): [P2, P2] => {
	const dx = t[0] - a[0], dy = t[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5), g = Math.atan2(dy, dx);
	const k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))) * yon;
	return [[a[0] + Math.cos(g + k) * l1, a[1] + Math.sin(g + k) * l1], [a[0] + Math.cos(g) * d, a[1] + Math.sin(g) * d]];
};

// ---------------------------------------------------------------- deve
export type Tuy = {c: string; l: string; d: string; dd: string};
export const TUY: Record<'gun' | 'gece', Tuy> = {
	gun: {c: '#cf9a5c', l: '#f0c888', d: '#9a6636', dd: '#6f4524'},
	gece: {c: '#8a7c86', l: '#b9b4cc', d: '#5b4f63', dd: '#3c3448'},
};
export type BasP = {goz?: number; bak?: P2; burun?: number; agiz?: number; cigne?: number; kulak?: number; tuy?: Tuy; ot?: boolean};
/** Deve başı: (0,0) ense, sağa bakar. goz 0 kapalı … 1 açık … 1.4 faltaşı; burun 1 = kapalı burun delikleri */
export const DeveBasi: React.FC<BasP> = ({goz = 0.72, bak = [0, 0], burun = 0, agiz = 0, cigne = 0, kulak = 0, tuy: t = TUY.gun, ot}) => {
	const g = nextId('db'), k = nextId('dk'), cene = agiz * 22 + Math.abs(cigne) * 7, cx = cigne * 9;
	const kafa = 'M-34 26 C-44 -20 -22 -62 24 -66 C58 -68 78 -52 104 -38 C136 -24 168 -26 190 -12 C212 2 214 28 198 40 C176 50 140 44 108 48 C70 56 20 62 -34 26 Z';
	const kapak = Math.max(0, Math.min(1, 1 - goz));
	return (
		<g>
			<defs><linearGradient id={g} x1="0" y1="0" x2="0.15" y2="1"><stop offset="0" stopColor={t.l} /><stop offset="0.5" stopColor={t.c} /><stop offset="1" stopColor={t.d} /></linearGradient><clipPath id={k}><ellipse cx={56} cy={-22} rx={21} ry={18} /></clipPath></defs>
			<path d="M-20 -40 C-40 -62 -34 -86 -16 -92 C-4 -80 0 -62 2 -46 Z" fill={t.d} transform={`rotate(${-14 - kulak * 24} -10 -48)`} />
			{/* alt çene */}
			<g transform={`translate(${cx} ${cene}) rotate(${agiz * 7} 40 30)`}><path d="M40 34 C80 40 130 36 172 34 C192 34 190 58 168 62 C120 72 60 72 30 56 Z" fill={t.d} /><path d="M150 40 C172 38 180 46 172 56" fill="none" stroke={t.dd} strokeWidth={4} strokeLinecap="round" opacity={0.6} /></g>
			{agiz > 0.15 ? <path d={`M92 40 L186 36 L180 ${40 + cene} L100 ${46 + cene} Z`} fill="#5a2a2a" /> : null}
			{agiz > 0.3 ? <g fill="#f2e6c8">{[112, 128, 144, 160].map((x) => <rect key={x} x={x} y={34 + cene} width={13} height={11} rx={3} />)}</g> : null}
			{ot ? <g fill="none" strokeLinecap="round" stroke="#6f9a3e" strokeWidth={6}><path d={`M176 44 q22 ${6 + cigne * 8} 40 ${-8 + cigne * 14}`} /><path d={`M172 48 q26 ${16 - cigne * 6} 46 ${20 + cigne * 10}`} stroke="#93b954" /><path d={`M168 50 q12 ${20} 30 ${36 - cigne * 8}`} /></g> : null}
			<path d={kafa} fill={`url(#${g})`} />
			<path d="M-34 26 C-44 -20 -22 -62 24 -66 C30 -40 10 10 -8 38 Z" fill={t.d} opacity={0.22} />
			{/* burun ucu: yumuşak dudak */}
			<path d="M160 -22 C200 -18 218 6 206 32 C196 46 168 46 156 36 C146 18 148 -6 160 -22 Z" fill={t.l} opacity={0.55} />
			<path d={`M212 22 C190 40 150 ${34 + agiz * 4} 100 ${40 - agiz * 6} C90 41 84 ${36 - 6 * (1 - agiz)} 80 ${30 - 5 * (1 - agiz)}`} fill="none" stroke={t.dd} strokeWidth={5} strokeLinecap="round" />
			<path d="M200 6 C202 16 200 24 196 32" fill="none" stroke={t.dd} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
			<path d="M170 0 Q180 -10 192 -4" fill="none" stroke={t.dd} strokeWidth={5} strokeLinecap="round" />
			<ellipse cx={182} cy={-1} rx={10} ry={6.5 * (1 - burun)} fill={t.dd} transform="rotate(14 182 -1)" />
			{/* göz: ağır kapak, uzun kirpik */}
			<ellipse cx={56} cy={-22} rx={26} ry={23} fill={t.d} opacity={0.4} />
			<g clipPath={`url(#${k})`}>
				<rect x={30} y={-44} width={54} height={44} fill="#fbf4e6" />
				<circle cx={60 + bak[0] * 6} cy={-21 + bak[1] * 6} r={14.5} fill="#3b2110" /><circle cx={60 + bak[0] * 6} cy={-21 + bak[1] * 6} r={7.5} fill="#120906" /><circle cx={65 + bak[0] * 6} cy={-27 + bak[1] * 6} r={4.6} fill="#fff" />
				<rect x={28} y={-62} width={58} height={20 + 40 * kapak} fill={t.c} />
			</g>
			{(() => { const y = -42 + 40 * kapak + (goz > 1 ? (1 - goz) * 14 : 0), e = kapak * 26; return <g fill="none" stroke="#2c1a10" strokeLinecap="round"><path d={`M33 ${y + 13 - kapak * 8} Q56 ${y - 7 + kapak * 16} 80 ${y + 12 - kapak * 8}`} strokeWidth={6} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${46 + i * 8.5} ${y + 1 + Math.abs(i - 1) * 1.6} q${7 + i * 2} ${-9 + e * 0.6} ${11 + i * 3.4} ${-15 + i * 2 + e}`} strokeWidth={3.6} />)}</g>; })()}
			<path d="M36 -56 Q58 -68 82 -52" fill="none" stroke={t.d} strokeWidth={5} strokeLinecap="round" transform={`translate(0 ${goz > 1 ? -8 * (goz - 0.6) : 0})`} />
			{/* perçem ve yular */}
			<path d="M-20 -56 C-26 -84 -2 -94 6 -80 C16 -96 40 -88 36 -64 C20 -72 0 -70 -20 -56 Z" fill={t.dd} />
			<g fill="none" stroke="#b8322f" strokeWidth={9} strokeLinecap="round"><path d="M112 -34 C124 -8 122 22 114 48" /><path d="M118 6 C80 14 20 16 -26 -4" /></g>
			{[[84, 13], [50, 14], [16, 10]].map(([x, y], i) => <g key={i}><path d={`M${x} ${y} l-6 26 h12 Z`} fill={['#f0b83a', '#2f9c95', '#f0b83a'][i]} /><circle cx={x} cy={y} r={6} fill="#fff1c9" /></g>)}
			<circle cx={118} cy={6} r={8} fill="#f0b83a" />
		</g>
	);
};

export type BiniciP = {expr?: Expression; blink?: number; talk?: number; bas?: Pose['head']; view?: number; r?: Reach; l?: Reach; lean?: number; shrug?: number};
const OTUR: Pose = {...POSES.ayakta, view: 52, root: [0, 0, 0]};
/** Devenin üstündeki yolcu; (x, y) oturduğu nokta. Alt gövdeyi eyer örter, yakın bacak ayrıca çizilir. */
const Binici: React.FC<{c: CharacterSpec; x: number; y: number; p: BiniciP; sal: number; f: number}> = ({c, x, y, p, sal, f}) => {
	const ust = y - c.body.hip - 4, cl = nextId('bn');
	const at = {x, y: ust, s: 1};
	const q = reach(c, at, {...OTUR, view: p.view ?? 52, lean: (p.lean ?? 3) + sal * 3, bend: sal, shrug: p.shrug, head: {pitch: 2 - sal * 3, ...p.bas}}, {
		r: p.r ?? {p: [x + 96, y - 62 + sal * 3], z: 60, hand: 'fist', pole: [0.4, 0.8, -0.6]}, l: p.l ?? {p: [x + 112, y - 70 + sal * 3], z: -20, hand: 'fist', pole: [0.4, 0.8, -0.6]},
	});
	return <g><clipPath id={cl}><rect x={x - 500} y={ust - 300} width={1000} height={y - ust + 330} /></clipPath><g clipPath={`url(#${cl})`}><g transform={`translate(${x} ${ust})`}><Character c={c} pose={q.pose} expr={p.expr} blink={p.blink} talk={p.talk} shadow={false} /></g></g>
		{(() => { const [a, b] = c.id === 'ece-col' ? ['#f0b83a', '#b97f1c'] : ['#efe3c8', '#b9a47e'], ox = x + sal * 4 + (p.lean ?? 3) * 1.5, oy = ust + 104, w = Math.sin(f / 5) * 12, v = Math.sin(f / 5 + 1.3) * 18; return <g><path d={`M${ox - 14} ${oy - 4} C${ox - 60} ${oy - 20 + w} ${ox - 90} ${oy + 24 - w} ${ox - 142} ${oy + 2 + v} L${ox - 134} ${oy + 34 + v} C${ox - 92} ${oy + 52 - w} ${ox - 60} ${oy + 14 + w} ${ox - 8} ${oy + 18} Z`} fill={b} /><path d={`M${ox - 34} ${oy - 12} C${ox - 10} ${oy + 6} ${ox + 22} ${oy + 4} ${ox + 38} ${oy - 10} C${ox + 48} ${oy + 8} ${ox + 34} ${oy + 26} ${ox + 6} ${oy + 28} C${ox - 24} ${oy + 28} ${ox - 44} ${oy + 10} ${ox - 34} ${oy - 12} Z`} fill={a} /><path d={`M${ox - 26} ${oy + 4} Q${ox + 4} ${oy + 20} ${ox + 36} ${oy + 4}`} fill="none" stroke={b} strokeWidth={4} strokeLinecap="round" /></g>; })()}</g>;
};
const Bacak: React.FC<{c: CharacterSpec; x: number; y: number; sal: number}> = ({c, x, y, sal}) => {
	const k = c.colors, ay: P2 = [x + 52 + sal * 5, y + 236];
	return <g><g transform={`translate(${ay[0]} ${ay[1]}) rotate(${6 + sal * 4})`}><path d="M-20 -14 L20 -14 C34 -4 62 4 66 20 Q66 28 58 28 L-20 28 Q-26 8 -20 -14 Z" fill={k.shoe} /><path d="M-22 22 H66 Q66 32 58 32 H-18 Q-24 30 -22 22 Z" fill={k.sole} /><path d="M20 -8 l16 9 M14 0 l16 9" stroke={k.shoeSh} strokeWidth={4} /></g>
		<path d={boru([x - 8, y + 4], [x + 46, y + 22], [x + 102, y + 60], [x + 92, y + 88], [46, 40, 31])} fill={k.bottom} /><path d={boru([x + 92, y + 84], [x + 90, y + 130], [x + 68, y + 180], [ay[0] - 2, ay[1] - 10], [31, 27, 23])} fill={k.bottom} />
		<path d={`M${x - 40} ${y + 32} C${x + 10} ${y + 66} ${x + 50} ${y + 82} ${x + 64} ${y + 112} C${x + 62} ${y + 150} ${x + 44} ${y + 190} ${ay[0] - 22} ${ay[1] - 14}`} fill="none" stroke={k.bottomSh} strokeWidth={13} strokeLinecap="round" opacity={0.55} /><path d={`M${x + 74} ${y + 70} q16 12 34 8`} fill="none" stroke={k.bottomSh} strokeWidth={4} strokeLinecap="round" /></g>;
};

export const HALI: Record<string, string> = {z: '#b8322f', k: '#7e1f22', s: '#f0b83a', t: '#2f9c95', b: '#fbeed0'};
export type DeveP = {
	x: number; y: number; s?: number; /** yürünen yol (yerel birim); adımlar yola kilitli, ayak kaymaz */ yol?: number; f?: number;
	bas?: BasP; /** baş konumu kayması ve açısı */ boyun?: [number, number, number]; can?: BiniciP | null; ece?: BiniciP | null; tuy?: Tuy; ust?: React.ReactNode; flip?: boolean; golge?: string; cokme?: number; ip?: boolean;
};
const ADIM = 300;
/** Tek hörgüçlü deve; (x, y) ayakların bastığı yer. Aynı yandaki iki bacak birlikte atılır (rahvan). */
export const Deve: React.FC<DeveP> = ({x, y, s = 0.86, yol = 0, f = 0, bas, boyun = [0, 0, 0], can = {}, ece = {}, tuy: t = TUY.gun, ust, flip, golge = 'rgba(90,40,20,.35)', cokme = 0, ip = true}) => {
	const faz = yol / ADIM, yur = Math.PI * 2 * faz, bob = Math.sin(yur * 2) * 6 + cokme, sal = Math.sin(yur + 0.6) + Math.sin(f / 22) * 0.25;
	const g = nextId('dv'), hc = nextId('hl'), gc = nextId('gv');
	const ayak = (faz0: number): P2 => { const p = (((faz + faz0) % 1) + 1) % 1; if (p < 0.5) return [ADIM * 0.25 - p * ADIM, 0]; const u = (p - 0.5) * 2, e = u * u * (3 - 2 * u); return [-ADIM * 0.25 + e * ADIM * 0.5, -Math.sin(u * Math.PI) * 62]; };
	const leg = (hx: number, hy: number, off: number, on: boolean, uzak: boolean) => {
		const a = ayak(off), T: P2 = [hx + (on ? 4 : -6) + a[0], a[1] - 34], [dz, ab] = ik2([hx, hy + bob], T, on ? 268 : 262, on ? 262 : 268, on ? -1 : 1), c = uzak ? t.d : `url(#${g}b)`;
		const eg = a[1] < -2 ? 16 * Math.sin(-a[1] / 62 * Math.PI / 2) : 0;
		return <g key={`${hx}${off}${uzak}`}>
			<g transform={`translate(${ab[0]} ${ab[1]}) rotate(${eg})`}><path d="M-22 -8 C-34 12 -40 34 -34 34 L46 34 C56 34 48 12 22 0 L16 -14 Z" fill={uzak ? t.dd : t.d} /><path d="M20 32 V18" stroke={t.dd} strokeWidth={4} strokeLinecap="round" /></g>
			<path d={boru(dz, [dz[0], dz[1] + 60], [ab[0] - 2, ab[1] - 80], ab, [30, 20, 19, 22])} fill={c} />
			<path d={boru([hx, hy + bob], [hx + (on ? 6 : -24), hy + bob + 90], [dz[0], dz[1] - 90], dz, on ? [62, 50, 34, 30] : [92, 74, 44, 29])} fill={c} />
			<ellipse cx={dz[0]} cy={dz[1]} rx={26} ry={30} fill={t.d} opacity={0.35} />
		</g>;
	};
	const B: P2 = [246, -600 + bob], H: P2 = [470 + boyun[0], -878 + boyun[1] + bob * 1.4 + Math.sin(yur * 2 + 1) * 5];
	const by = (v: number) => v + bob;
	const canX = -178, eceX = 98, otC = by(-690), otE = by(-692);
	const govde = `M-318 ${by(-560)} C-330 ${by(-660)} -270 ${by(-704)} -190 ${by(-706)} C-120 ${by(-712)} -96 ${by(-816)} -30 ${by(-822)} C40 ${by(-824)} 56 ${by(-712)} 128 ${by(-706)} C220 ${by(-706)} 306 ${by(-660)} 312 ${by(-570)} C316 ${by(-470)} 250 ${by(-428)} 150 ${by(-424)} C40 ${by(-420)} -120 ${by(-440)} -210 ${by(-462)} C-290 ${by(-478)} -314 ${by(-510)} -318 ${by(-560)} Z`;
	return (
		<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
			<defs>
				<linearGradient id={g} x1="0" y1={-820} x2="0" y2={-410} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={t.l} /><stop offset="0.45" stopColor={t.c} /><stop offset="1" stopColor={t.d} /></linearGradient>
				<linearGradient id={`${g}b`} x1="0" y1={-600} x2="0" y2={0} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={t.c} /><stop offset="0.7" stopColor={t.c} /><stop offset="1" stopColor={t.d} /></linearGradient>
				<clipPath id={gc}><path d={govde} /></clipPath>
			</defs>
			<ellipse cx={20} cy={4} rx={370} ry={34} fill={golge} />
			{leg(-196, -560, 0.5, false, true)}{leg(206, -560, 0.5, true, true)}
			{(() => { const k = Math.sin(f / 9) * 26 + sal * 10; return <g><path d={boru([-306, by(-600)], [-350, by(-560)], [-346 + k * 0.4, by(-480)], [-340 + k, by(-420)], [15, 10, 7])} fill={t.d} /><path d={`M${-352 + k} ${by(-426)} C${-372 + k} ${by(-380)} ${-350 + k * 1.3} ${by(-340)} ${-336 + k * 1.4} ${by(-330)} C${-318 + k} ${by(-370)} ${-322 + k} ${by(-400)} ${-330 + k} ${by(-426)} Z`} fill={t.dd} /></g>; })()}
			{can ? <Binici c={CAN} x={canX} y={otC} p={can} sal={sal} f={f} /> : null}
			{ece ? <Binici c={ECE} x={eceX} y={otE} p={ece} sal={sal} f={f} /> : null}
			<path d={govde} fill={`url(#${g})`} />
			<g clipPath={`url(#${gc})`}>
				<path d={`M-330 ${by(-500)} C-160 ${by(-440)} 140 ${by(-450)} 320 ${by(-540)} V${by(-380)} H-330 Z`} fill={t.dd} opacity={0.32} />
				<g stroke={t.d} strokeWidth={4} strokeLinecap="round" opacity={0.45} fill="none">{Array.from({length: 26}, (_, i) => { const a = -290 + rnd(i, 3) * 580, b = by(-560 + rnd(i, 5) * 110); return <path key={i} d={`M${a} ${b} q-6 11 -16 ${14 + rnd(i, 8) * 8}`} />; })}</g>
			</g>
			{leg(-190, -556, 0, false, false)}{leg(200, -548, 0, true, false)}
			{/* boyun ve baş */}
			<path d={boru(B, [B[0] + 130, B[1] + 70], [H[0] - 66, H[1] + 250], [H[0] - 8, H[1] + 10], [100, 68, 52, 44])} fill={`url(#${g})`} />
			<g fill="none" stroke={t.dd} strokeWidth={6} strokeLinecap="round" opacity={0.55}>{Array.from({length: 12}, (_, i) => { const u = 0.16 + i * 0.066, v = 1 - u, b1: P2 = [B[0] + 130, B[1] + 70], c1: P2 = [H[0] - 66, H[1] + 250], d1: P2 = [H[0] - 8, H[1] + 10], q = (n: 0 | 1) => v ** 3 * B[n] + 3 * v * v * u * b1[n] + 3 * v * u * u * c1[n] + u ** 3 * d1[n], w = 84 - u * 44; return <path key={i} d={`M${q(0) + w * (0.35 + 0.5 * u)} ${q(1) + w * (0.95 - 0.75 * u) - 8} q${6 + sal * 3} 14 ${-2 + sal * 5} ${26 + rnd(i, 4) * 14}`} />; })}</g>
			<g transform={`translate(${H[0]} ${H[1]}) rotate(${boyun[2]})`}><DeveBasi tuy={t} {...bas} /></g>
			{/* halı, eyer */}
			<clipPath id={hc}><path d={`M-268 ${by(-716)} C-160 ${by(-724)} -104 ${by(-836)} -30 ${by(-838)} C48 ${by(-838)} 66 ${by(-724)} 176 ${by(-718)} L186 ${by(-540)} C60 ${by(-520)} -150 ${by(-524)} -274 ${by(-548)} Z`} /></clipPath>
			<g clipPath={`url(#${hc})`}><rect x={-300} y={by(-860)} width={520} height={360} fill={HALI.z} />
				{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <g key={i} transform={`translate(${-246 + i * 60} ${by(-624)})`}><path d="M0 -26 L24 0 L0 26 L-24 0 Z" fill={i % 2 ? HALI.s : HALI.t} /><path d="M0 -12 L11 0 L0 12 L-11 0 Z" fill={HALI.b} /></g>)}
				<path d={`M-300 ${by(-664)} H220 M-300 ${by(-584)} H220`} stroke={HALI.b} strokeWidth={6} /><path d={`M-300 ${by(-676)} H220 M-300 ${by(-572)} H220`} stroke={HALI.k} strokeWidth={9} />
				<path d={`M-110 ${by(-740)} L-30 ${by(-812)} L50 ${by(-740)} L-30 ${by(-692)} Z`} fill={HALI.s} /><path d={`M-78 ${by(-742)} L-30 ${by(-786)} L18 ${by(-742)} L-30 ${by(-712)} Z`} fill={HALI.k} />
				<path d={`M-300 ${by(-560)} C-100 ${by(-528)} 60 ${by(-528)} 220 ${by(-556)} V${by(-500)} H-300 Z`} fill="#000" opacity={0.18} />
			</g>
			{Array.from({length: 13}, (_, i) => { const u = i / 12, a = -270 + u * 452, b = by(-546 + Math.sin(u * Math.PI) * 18), k = sal * 4 + Math.sin(f / 8 + i) * 2; return <g key={i}><path d={`M${a - 7} ${b} L${a - 10 + k} ${b + 34} H${a + 10 + k} L${a + 7} ${b} Z`} fill={i % 2 ? HALI.s : HALI.t} /><circle cx={a} cy={b} r={7} fill={HALI.b} /></g>; })}
			{can ? <Bacak c={CAN} x={canX} y={otC} sal={sal} /> : null}{ece ? <Bacak c={ECE} x={eceX} y={otE} sal={sal} /> : null}
			{ece && ip ? <path d={`M${eceX + 100} ${otE - 62} Q${(eceX + H[0]) / 2 + 80} ${otE + 40 + sal * 8} ${H[0] + 100} ${H[1] + 16}`} fill="none" stroke="#7e1f22" strokeWidth={7} strokeLinecap="round" /> : null}
			{ust}
		</g>
	);
};

// ---------------------------------------------------------------- gökyüzü ve kumullar
export type Isik = {gok: string; uzak: [string, string]; orta: [string, string]; yakin: [string, string]; sirt: string};
export const ISIK: Record<'dogus' | 'ogle' | 'gece' | 'altin', Isik> = {
	dogus: {gok: 'linear-gradient(180deg,#3a4c8c 0%,#8a6aa0 24%,#e8896c 44%,#ffc27a 58%,#ffe6ae 68%)', uzak: ['#e9a878', '#b8738a'], orta: ['#f0a45c', '#a4526a'], yakin: ['#f2a650', '#8c3f4e'], sirt: '#ffe2a4'},
	ogle: {gok: 'linear-gradient(180deg,#2f8fd0 0%,#6bbce4 34%,#cfe9ec 60%,#fdf2d4 72%)', uzak: ['#f3d6a0', '#dcae78'], orta: ['#f4c878', '#d2924e'], yakin: ['#f0b75e', '#c07a3a'], sirt: '#fff0c4'},
	gece: {gok: 'linear-gradient(180deg,#0a1034 0%,#1b2560 40%,#3b3f86 62%,#6a5a94 74%)', uzak: ['#5d5f98', '#3f4078'], orta: ['#565a90', '#33346a'], yakin: ['#4a4f86', '#272858'], sirt: '#aab4ec'},
	altin: {gok: 'linear-gradient(180deg,#4a7fb8 0%,#a8b8c4 30%,#f6cd8e 54%,#ffe5b0 68%)', uzak: ['#efc48c', '#cf966c'], orta: ['#f0b464', '#b8704a'], yakin: ['#eda74e', '#9c5638'], sirt: '#ffefc0'},
};
export const Gok: React.FC<{i: Isik; o?: number}> = ({i, o = 1}) => <AbsoluteFill style={{background: i.gok, opacity: o}} />;
export const Gunes: React.FC<{x: number; y: number; r: number; c?: string; hale?: string}> = ({x, y, r, c = '#fff6d8', hale = '#ffd98a'}) => {
	const g = nextId('gn');
	return <g><radialGradient id={g}><stop offset="0" stopColor={hale} stopOpacity={0.95} /><stop offset="0.3" stopColor={hale} stopOpacity={0.45} /><stop offset="1" stopColor={hale} stopOpacity={0} /></radialGradient><circle cx={x} cy={y} r={r * 5} fill={`url(#${g})`} /><circle cx={x} cy={y} r={r} fill={c} /></g>;
};
/** Yıldızlar kutup çevresinde döner */
export const Yildizlar: React.FC<{f: number; aci?: number; o?: number}> = ({f, aci = 0, o = 1}) => <g opacity={o} transform={`rotate(${aci} 640 380)`}>{Array.from({length: 190}, (_, i) => { const a = rnd(i, 1) * Math.PI * 2, r = 60 + Math.sqrt(rnd(i, 2)) * 1500, k = 1.4 + rnd(i, 3) ** 3 * 4.6; return <circle key={i} cx={640 + Math.cos(a) * r} cy={380 + Math.sin(a) * r} r={k} fill={['#fff', '#ffe9c4', '#cfe0ff'][i % 3]} opacity={0.55 + 0.45 * Math.sin(f / 6 + i * 2)} />; })}</g>;

/** Tek kumul: aydınlık yüz, keskin kıvrımlı sırt ve gölge yüz. tepe (tx, ty), taban y0; sag: sırtın indiği x */
export const Kumul: React.FC<{x0: number; tx: number; ty: number; x1: number; y0: number; r: [string, string]; sirt?: string; kiv?: number; iz?: boolean; dip?: number}> = ({x0, tx, ty, x1, y0, r, sirt = '#ffe8b8', kiv = 0.3, iz, dip = 600}) => {
	const g = nextId('km'), gg = nextId('kg'), c = nextId('kc'), h = y0 - ty, w = x1 - tx, sx = tx + w * kiv;
	const sol = `M${x0} ${y0} C${x0 + (tx - x0) * 0.42} ${y0 - h * 0.12} ${x0 + (tx - x0) * 0.72} ${ty + h * 0.22} ${tx} ${ty}`, sag = `C${tx + w * 0.2} ${ty + h * 0.16} ${tx + w * 0.5} ${y0 - h * 0.18} ${x1} ${y0}`;
	const sirtD = `M${tx} ${ty} C${tx - w * 0.06} ${ty + h * 0.2} ${sx + w * 0.16} ${ty + h * 0.34} ${sx} ${ty + h * 0.56} C${sx - w * 0.14} ${ty + h * 0.74} ${sx + w * 0.02} ${ty + h * 0.88} ${sx - w * 0.06} ${y0 + 4}`;
	return <g>
		<defs><linearGradient id={g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sirt} /><stop offset="0.28" stopColor={r[0]} /><stop offset="1" stopColor={r[0]} /></linearGradient><linearGradient id={gg} x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor={r[1]} /><stop offset="1" stopColor={r[0]} /></linearGradient><clipPath id={c}><path d={`${sol} ${sag} V${y0 + dip} H${x0} Z`} /></clipPath></defs>
		<path d={`${sol} ${sag} V${y0 + dip} H${x0} Z`} fill={`url(#${g})`} />
		<path d={`${sirtD} L${x1} ${y0 + 4} L${x1} ${y0} C${tx + w * 0.5} ${y0 - h * 0.18} ${tx + w * 0.2} ${ty + h * 0.16} ${tx} ${ty} Z`} fill={`url(#${gg})`} />
		<path d={sirtD} fill="none" stroke={sirt} strokeWidth={Math.max(2, h * 0.012)} opacity={0.85} strokeLinecap="round" />
		{iz ? <g clipPath={`url(#${c})`} fill="none" stroke={r[1]} strokeWidth={5} opacity={0.2}>{Array.from({length: 13}, (_, i) => { const y = ty + h * (0.34 + i * 0.056), a = x0 - 40, b = sx + w * 0.05; return <path key={i} d={`M${a} ${y + 60} C${a + (b - a) * 0.3} ${y + 20} ${a + (b - a) * 0.6} ${y + 52} ${b - 60} ${y + Math.sin(i) * 12}`} />; })}</g> : null}
	</g>;
};
/** Ön düzlük: rüzgâr kırışıklı kum */
export const Zemin: React.FC<{y: number; r: [string, string]; sirt?: string; kay?: number; iz?: number}> = ({y, r, sirt = '#ffe8b8', kay = 0, iz = 0.3}) => {
	const g = nextId('zm');
	return <g><linearGradient id={g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sirt} /><stop offset="0.12" stopColor={r[0]} /><stop offset="1" stopColor={r[1]} /></linearGradient>
		<path d={`M-200 ${y + 14} C100 ${y - 22} 420 ${y + 22} 700 ${y} S1160 ${y - 12} 1300 ${y + 10} V2300 H-200 Z`} fill={`url(#${g})`} />
		<g fill="none" stroke={r[1]} strokeLinecap="round">{Array.from({length: 44}, (_, i) => { const u = rnd(i, 7), yy = y + 26 + u * u * 520, w = 60 + u * 190, k = 0.4 + u * 1.4, x = ((((rnd(i, 2) * 1500 - kay * k) % 1500) + 1500) % 1500) - 200; return <path key={i} d={`M${x} ${yy} q${w * 0.25} ${-7 - u * 8} ${w * 0.5} 0 t${w * 0.5} 0`} strokeWidth={2.5 + u * 5} opacity={iz} />; })}</g>
	</g>;
};
/** Rüzgârla akan kum: ince çizgiler ve taneler. guc 0…1 */
export const Savrulan: React.FC<{f: number; guc?: number; y0?: number; y1?: number; c?: string; n?: number; tohum?: number}> = ({f, guc = 0.4, y0 = 1250, y1 = 1900, c = '#ffe2a8', n = 60, tohum = 0}) => (
	<g>{Array.from({length: n}, (_, i) => { const u = rnd(i, 11 + tohum), v = (14 + rnd(i, 12) * 22) * (0.5 + guc), x = ((rnd(i, 13 + tohum) * 1500 + f * v) % 1500) - 220, y = y0 + u * (y1 - y0) + Math.sin(f / 7 + i) * 9, l = 26 + rnd(i, 14) * 110 * (0.4 + guc); return i % 3 ? <path key={i} d={`M${x} ${y} q${l * 0.5} ${-6 - rnd(i, 5) * 10} ${l} 0`} fill="none" stroke={c} strokeWidth={1.8 + rnd(i, 6) * 3} strokeLinecap="round" opacity={(0.16 + rnd(i, 9) * 0.4) * Math.min(1, guc * 1.8)} /> : <circle key={i} cx={x} cy={y} r={2 + rnd(i, 8) * 4.5} fill={c} opacity={Math.min(1, 0.35 + guc)} />; })}</g>
);

// ---------------------------------------------------------------- kaya, piramit, bitkiler, su aygırı
/** Katmanlı kaya kulesi; (x, y) taban ortası. catlak 0…1; renk örtüsü isi: -1 soğuk … 1 sıcak */
export const Kaya: React.FC<{x: number; y: number; s?: number; catlak?: number; isi?: number; kum?: string; c?: [string, string, string]}> = ({x, y, s = 1, catlak = 0, isi = 0, kum, c = ['#c98454', '#a4603c', '#6f3b2a']}) => {
	const k = nextId('ky'), g = nextId('kr'), sl = nextId('ks');
	const d = 'M-250 0 C-270 -90 -230 -130 -246 -210 C-256 -290 -196 -330 -206 -410 C-212 -470 -150 -520 -80 -530 C-20 -560 70 -552 120 -516 C190 -490 214 -430 204 -372 C240 -330 262 -270 244 -200 C270 -130 262 -60 254 0 Z';
	return <g transform={`translate(${x} ${y}) scale(${s})`}>
		<defs><clipPath id={k}><path d={d} /></clipPath><linearGradient id={g} x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" stopColor={c[0]} /><stop offset="0.55" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient><filter id={sl}><feGaussianBlur stdDeviation="16" /></filter></defs>
		{kum ? null : <ellipse cx={30} cy={4} rx={330} ry={30} fill="rgba(80,30,20,.35)" />}<path d={d} fill={`url(#${g})`} />
		<g clipPath={`url(#${k})`}>
			{[-90, -170, -262, -330, -420, -482].map((yy, i) => <g key={i}><path d={`M-290 ${yy} C-150 ${yy - 22 + i * 5} -20 ${yy + 20} 110 ${yy - 6} S260 ${yy + 10} 300 ${yy - 8}`} fill="none" stroke={c[2]} strokeWidth={7 + (i % 3) * 5} opacity={0.4} /><path d={`M-290 ${yy + 13} C-150 ${yy - 9 + i * 5} -20 ${yy + 33} 110 ${yy + 7} S260 ${yy + 23} 300 ${yy + 5}`} fill="none" stroke="#ffd9a4" strokeWidth={5} opacity={0.35} /></g>)}
			<path d="M120 -560 C70 -400 170 -260 110 0 H320 V-560 Z" fill={c[2]} opacity={0.38} filter={`url(#${sl})`} />
			{isi ? <rect x={-320} y={-600} width={640} height={640} fill={isi > 0 ? '#ff4a1c' : '#4a9cff'} opacity={Math.abs(isi) * 0.42} /> : null}
		</g>
		{catlak > 0 ? <g fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1}>{['M20 -546 L-6 -470 L34 -400 L-20 -310 L22 -230 L-30 -130 L6 -60 L-14 0', 'M34 -400 L104 -350 L120 -280 L180 -240', 'M-20 -310 L-96 -270 L-120 -190', 'M-30 -130 L60 -90 L110 -20'].map((q, i) => <g key={i}><path d={q} pathLength={1} strokeDasharray="1.02" strokeDashoffset={1.02 * (1 - Math.min(1, Math.max(0, catlak * 1.7 - i * 0.22)))} stroke="#2e120e" strokeWidth={i ? 11 : 20} /><path d={q} transform="translate(7 4)" pathLength={1} strokeDasharray="1.02" strokeDashoffset={1.02 * (1 - Math.min(1, Math.max(0, catlak * 1.7 - i * 0.22)))} stroke="#f2b07c" strokeWidth={4} opacity={0.7} /></g>)}</g> : null}
		{kum ? <path d="M-310 22 C-250 -30 -190 4 -90 -12 S120 -34 200 -10 S290 0 330 22 Z" fill={kum} /> : null}
	</g>;
};
export const Piramit: React.FC<{x: number; y: number; w: number; r?: [string, string]; kirik?: boolean}> = ({x, y, w, r = ['#f3c983', '#b57850'], kirik}) => {
	const h = w * 0.64, a = nextId('pr'), b = nextId('pg'), tx = x + w * 0.05, mx = x + w * 0.2, n = Math.round(Math.min(26, w / 20));
	return <g><defs><clipPath id={a}><path d={`M${x - w / 2} ${y} L${tx} ${y - h} L${mx} ${y + w * 0.035} Z`} /></clipPath><clipPath id={b}><path d={`M${tx} ${y - h} L${x + w / 2} ${y - w * 0.01} L${mx} ${y + w * 0.035} Z`} /></clipPath></defs>
		<path d={`M${x - w / 2} ${y} L${tx} ${y - h} L${mx} ${y + w * 0.035} Z`} fill={r[0]} /><path d={`M${tx} ${y - h} L${x + w / 2} ${y - w * 0.01} L${mx} ${y + w * 0.035} Z`} fill={r[1]} />
		<g clipPath={`url(#${a})`} stroke={r[1]} strokeWidth={Math.max(1.5, w * 0.005)} opacity={0.5}>{Array.from({length: n}, (_, i) => { const yy = y - h + (h * (i + 1)) / n; return <g key={i}><path d={`M${x - w / 2} ${yy} L${mx} ${yy + w * 0.03}`} />{Array.from({length: i + 1}, (_q, j) => <path key={j} d={`M${x - w / 2 + ((j + rnd(i, j)) * w * 0.7) / (i + 1) + (n - i) * 2} ${yy - h / n + 4} v${h / n}`} />)}</g>; })}</g>
		<g clipPath={`url(#${b})`} stroke="#6f3e34" strokeWidth={Math.max(1.5, w * 0.005)} opacity={0.32}>{Array.from({length: n}, (_, i) => { const yy = y - h + (h * (i + 1)) / n; return <path key={i} d={`M${tx} ${yy + w * 0.03} L${x + w / 2} ${yy}`} />; })}</g>
		{kirik ? <path d={`M${tx - w * 0.09} ${y - h * 0.82} l${w * 0.03} ${h * 0.03} l${w * 0.02} ${-h * 0.012} l${w * 0.045} ${h * 0.05} l${w * 0.03} ${-h * 0.03} l${w * 0.03} ${h * 0.02} L${tx} ${y - h} Z`} fill="#fbe9c4" /> : null}
	</g>;
};
export const Palmiye: React.FC<{x: number; y: number; s?: number; f?: number; c?: string; c2?: string; sol?: number}> = ({x, y, s = 1, f = 0, c = '#4f8f3f', c2 = '#3b7434', sol = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}><path d={boru([0, 0], [10, -90], [-12, -190], [18, -290], [20, 13, 12])} fill="#8a6038" />{[1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M-14 ${-i * 42} q14 8 28 0`} stroke="#5f3f24" strokeWidth={4} fill="none" />)}
		{[-168, -140, -112, -72, -44, -18, 12, 192].map((a, i) => { const r = ((a + Math.sin(f / 16 + i) * 3 + sol * (a > -90 ? 40 : -40)) * Math.PI) / 180, l = 150 - sol * 30, ex = 18 + Math.cos(r) * l, ey = -290 + Math.sin(r) * l + 70; return <path key={i} d={`M18 -290 Q${18 + Math.cos(r) * l * 0.6} ${-290 + Math.sin(r) * l * 0.9 - 26} ${ex} ${ey} Q${18 + Math.cos(r) * l * 0.45} ${-290 + Math.sin(r) * l * 0.5 + 16} 18 -282 Z`} fill={i % 2 ? c : c2} />; })}</g>
);
export const Saz: React.FC<{x: number; y: number; s?: number; f?: number; n?: number; c?: [string, string]; bas?: boolean; sol?: number}> = ({x, y, s = 1, f = 0, n = 9, c = ['#4f9a48', '#2f7440'], bas = true, sol = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">{Array.from({length: n}, (_, i) => { const a = (i - n / 2) * 17, h = (110 + rnd(i, 3) * 100) * (1 - sol * 0.6), e = a * 0.6 + Math.sin(f / 14 + i) * 9 + sol * (i % 2 ? 90 : -90); return <g key={i}><path d={`M${a} 0 Q${a + e * 0.2} ${-h * 0.6} ${a + e} ${-h}`} stroke={c[i % 2]} strokeWidth={9 - (i % 3)} />{bas && i % 3 === 0 ? <path d={`M${a + e * 0.86} ${-h + 14} L${a + e * 1.05} ${-h - 34}`} stroke="#7a4a2a" strokeWidth={14} /> : null}</g>; })}</g>
);
/** Su aygırı; (x, y) su çizgisinde boyun altı, sola bakar. cik: sudan çıkma 0…1 */
export const SuAygiri: React.FC<{x: number; y: number; s?: number; f?: number; goz?: number; agiz?: number; bak?: P2; flip?: boolean; basAci?: number}> = ({x, y, s = 1, f = 0, goz = 1, agiz = 0, bak = [-0.6, 0], flip, basAci = 0}) => {
	const g = nextId('sa'), c = nextId('sg'), k = Math.max(0, Math.min(1, 1 - goz)), kul = Math.max(0, Math.sin(f / 5)) * 16;
	return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
		<defs><linearGradient id={g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b79aa6" /><stop offset="0.5" stopColor="#8f7184" /><stop offset="1" stopColor="#6b5068" /></linearGradient><clipPath id={c}><ellipse cx={-52} cy={-206} rx={25} ry={26} /></clipPath></defs>
		<path d="M40 60 C20 -120 120 -210 300 -200 C460 -190 540 -90 540 60 Z" fill={`url(#${g})`} /><path d="M170 -192 C300 -204 440 -170 500 -60" fill="none" stroke="#d6bdc6" strokeWidth={12} strokeLinecap="round" opacity={0.6} />
		<path d="M76 -110 q26 60 10 130 M112 -130 q30 70 14 150" fill="none" stroke="#5b4258" strokeWidth={8} strokeLinecap="round" opacity={0.5} />
		<g transform={`rotate(${basAci} 60 -60)`}>
			<ellipse cx={56} cy={-236} rx={24} ry={32} fill="#8f7184" transform={`rotate(${28 + kul} 56 -216)`} /><ellipse cx={58} cy={-236} rx={12} ry={18} fill="#e0a4a8" transform={`rotate(${28 + kul} 56 -216)`} />
			<g transform={`rotate(${-agiz * 13} 40 -20)`}><path d="M100 -20 C60 30 -120 40 -250 26 C-300 18 -290 -30 -260 -36 L60 -50 Z" fill="#6b5068" />{agiz > 0.2 ? <><path d="M70 -30 C-20 0 -180 10 -254 -4 L-250 -40 L60 -56 Z" fill="#e58f92" /><path d="M-236 -14 q4 -44 16 -44 q12 0 12 46 Z" fill="#fff6dc" /></> : null}</g>
			<g transform={`rotate(${agiz * 9} 60 -60)`}>
				<path d="M110 -70 C120 -170 60 -238 -20 -232 C-90 -226 -96 -170 -150 -156 C-240 -150 -306 -120 -304 -62 C-302 -6 -240 6 -170 -2 C-80 6 60 20 110 -70 Z" fill={`url(#${g})`} />
				<path d="M-292 -96 C-262 -146 -190 -152 -150 -148" fill="none" stroke="#d6bdc6" strokeWidth={12} strokeLinecap="round" opacity={0.7} />
				<ellipse cx={-250} cy={-124} rx={17} ry={12} fill="#4a3348" transform="rotate(-24 -250 -124)" /><ellipse cx={-196} cy={-138} rx={16} ry={11} fill="#4a3348" transform="rotate(-14 -196 -138)" />
				<path d="M-290 -26 C-230 6 -120 -6 -40 -34 Q-14 -44 -2 -66" fill="none" stroke="#4a3348" strokeWidth={8} strokeLinecap="round" />
				{Array.from({length: 7}, (_, i) => <circle key={i} cx={-272 + (i % 4) * 30} cy={-70 + Math.floor(i / 4) * 22} r={4} fill="#4a3348" opacity={0.5} />)}
				<ellipse cx={-52} cy={-206} rx={34} ry={34} fill="#a98a99" /><g clipPath={`url(#${c})`}><rect x={-80} y={-236} width={56} height={60} fill="#fff8ec" /><circle cx={-54 + bak[0] * 8} cy={-204 + bak[1] * 8} r={14} fill="#2a1712" /><circle cx={-59 + bak[0] * 8} cy={-210 + bak[1] * 8} r={5} fill="#fff" /><rect x={-80} y={-242} width={56} height={10 + 54 * k} fill="#a98a99" /></g><path d="M-80 -224 Q-54 -246 -26 -222" fill="none" stroke="#5b4258" strokeWidth={6} strokeLinecap="round" />
				<ellipse cx={-120} cy={-70} rx={36} ry={20} fill="#e58f92" opacity={0.35} />
			</g>
		</g>
	</g>;
};
/** Yalnız boyun ve baş (yakın plan); (x, y) başın ensesi, kok: boynun çıktığı yer */
export const BoyunBas: React.FC<{x: number; y: number; s?: number; kok: P2; aci?: number; bas?: BasP; flip?: boolean}> = ({x, y, s = 1, kok, aci = 0, bas, flip}) => {
	const g = nextId('bb'), t = bas?.tuy ?? TUY.gun, m = flip ? -1 : 1;
	return <g><linearGradient id={g} x1="0" y1={y - 60} x2="0" y2={kok[1]} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={t.l} /><stop offset="0.5" stopColor={t.c} /><stop offset="1" stopColor={t.d} /></linearGradient><path d={boru(kok, [kok[0] + m * 60 * s, kok[1] - 60 * s], [x - m * 60 * s, y + 260 * s], [x - m * 4 * s, y + 10 * s], [100 * s, 70 * s, 54 * s, 46 * s], 26)} fill={`url(#${g})`} /><g transform={`translate(${x} ${y}) scale(${m * s} ${s}) rotate(${aci})`}><DeveBasi {...bas} /></g></g>;
};
