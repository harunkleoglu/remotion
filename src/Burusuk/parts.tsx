// "Parmakların suda neden buruşur?" · avuç içi el, parmak ucunun içi, lavabo, bulaşık, kâse, bilye, balon, lastik. Hepsi kodla çizilir.
import React from 'react';
import {rnd} from '../Bread/parts';
import {CharacterSpec} from '../Cast/characters';
import {circlePts, hullPath, smoothClosed, V2} from '../Cast/geom';
import {CAN, MERT} from '../Cast/memory';
import {nextId, S} from '../Cast/paint';

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const bell = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));
const P = (pts: V2[]) => 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');

/** Doktor: yaşlıca, gözlüklü, beyaz önlük */
export const DOKTOR: CharacterSpec = {...MERT, id: 'doktor', age: '58', colors: {...MERT.colors, hair: '#b8b3ab', hairSh: '#8b867e', hairHi: '#dedad2', brow: '#8f8a82', top: '#f4f6f8', topSh: '#bcc8d2', bottom: '#eef2f5', bottomSh: '#bcc8d2', innerSh: '#8fb3c8', skin: '#e0ae8a', skinSh: '#b47d5c'}, inner: '#a9cfe2', glasses: '#39424c', stubble: 0.05, seams: '#cdd6de'};

// ---------------------------------------------------------------- avuç içi el (bilek 0,0 · orta parmak ucu yaklaşık 0,-1000)
export type Parmak = {b: V2; a: number; L: number; r: number; bend: number};
/** sıra: başparmak, işaret, orta, yüzük, serçe */
export const EL: Parmak[] = [
	{b: [112, -170], a: 62, L: 430, r: 66, bend: -44},
	{b: [118, -492], a: 8, L: 398, r: 55, bend: -3},
	{b: [14, -520], a: 1, L: 445, r: 57, bend: 0},
	{b: [-88, -500], a: -6, L: 412, r: 53, bend: 2},
	{b: [-176, -430], a: -17, L: 330, r: 46, bend: 6},
];
/** Bilyeyi tutan el: başparmak ile işaret uçları buluşur */
export const TUTAN: Parmak[] = [
	{b: [112, -190], a: 30, L: 424, r: 64, bend: -4},
	{b: [118, -492], a: 20, L: 398, r: 55, bend: 95},
	{b: [14, -520], a: 10, L: 360, r: 57, bend: 40},
	{b: [-88, -500], a: -4, L: 350, r: 53, bend: 30},
	{b: [-176, -430], a: -18, L: 290, r: 46, bend: 24},
];
export const elArasi = (a: Parmak[], b: Parmak[], t: number): Parmak[] => a.map((p, i) => ({b: p.b, a: mix(p.a, b[i].a, t), L: mix(p.L, b[i].L, t), r: p.r, bend: mix(p.bend, b[i].bend, t)}));
export const oynat = (e: Parmak[], da: number[]): Parmak[] => e.map((p, i) => ({...p, a: p.a + (da[i] ?? 0)}));

const N = 30;
const hat = (p: Parmak) => {
	const c: V2[] = [[...p.b]];
	const h: number[] = [];
	for (let i = 0; i <= N; i++) {
		const g = ((p.a + p.bend * (i / N)) * Math.PI) / 180;
		h.push(g);
		if (i < N) c.push([c[i][0] + (Math.sin(g) * p.L) / N, c[i][1] - (Math.cos(g) * p.L) / N]);
	}
	return {c, h};
};
/** t boyunca yarıçap; k buruşma, s şişme */
const yari = (p: Parmak, t: number, k: number, s: number, yan: number) => {
	const uc = (1 - t) * p.L / (p.r * (1 + 0.62 * s));
	const yuvar = uc < 1 ? Math.sqrt(Math.max(0, 1 - (1 - uc) ** 2)) : 1;
	let r = 1.06 - 0.13 * t - 0.07 * bell(t, 0.36, 0.05) - 0.07 * bell(t, 0.66, 0.045) + 0.06 * bell(t, 0.84, 0.1);
	r += s * (0.5 * bell(t, 0.16, 0.13) + 0.5 * bell(t, 0.51, 0.11) + 0.5 * bell(t, 0.83, 0.15) + 0.06);
	if (t > 0.6) r -= k * (0.07 + 0.055 * (0.5 + 0.5 * Math.sin(t * 74 + yan * 2 + p.a)));
	return p.r * r * yuvar;
};
/** Parmak üstünde nokta: t boy (0 kök, 1 uç), u en (-1…1) */
export const nokta = (p: Parmak, t: number, u = 0, k = 0, s = 0): V2 => {
	const {c, h} = hat(p);
	const q = clamp(t) * N, i = Math.min(N - 1, Math.floor(q)), m = q - i;
	const g = mix(h[i], h[i + 1], m), r = yari(p, t, k, s, Math.sign(u)) * u;
	return [mix(c[i][0], c[i + 1][0], m) + Math.cos(g) * r, mix(c[i][1], c[i + 1][1], m) + Math.sin(g) * r];
};
const disHat = (p: Parmak, k: number, s: number) => {
	const T = Array.from({length: 45}, (_, i) => 1 - (1 - i / 44) ** 1.35);
	return smoothClosed([...T.map((t) => nokta(p, t, -1, k, s)), ...T.slice(0, -1).reverse().map((t) => nokta(p, t, 1, k, s))]);
};
/** İki ucu incelen çizgi: kıvrımın gölgesi */
export const mercek = (pts: V2[], w: number) => {
	const n = pts.length, A: V2[] = [], B: V2[] = [];
	pts.forEach((p, i) => {
		const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
		const e = Math.sin((i / (n - 1)) * Math.PI) ** 0.7 * w, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
		A.push([p[0] + nx * e, p[1] + ny * e]); B.push([p[0] - nx * e, p[1] - ny * e]);
	});
	return `${P(A)} ${P(B.reverse()).replace('M', 'L')} Z`;
};
/** Kıvrım çizgileri: [u0, t başı, t sonu, dalga] */
const KIVRIM: [number, number, number, number][] = [[-0.72, 0.7, 0.9, 0.05], [-0.42, 0.655, 0.965, 0.085], [-0.06, 0.7, 0.975, 0.1], [0.3, 0.65, 0.955, 0.09], [0.66, 0.7, 0.91, 0.06], [-0.24, 0.63, 0.77, 0.07], [0.12, 0.62, 0.74, 0.07]];
export const kivrimYolu = (p: Parmak, j: number, k: number, n = 15): V2[] => {
	const [u0, a, b, d] = KIVRIM[j];
	return Array.from({length: n}, (_, i) => { const t = mix(a, b, i / (n - 1)); return nokta(p, t, u0 * (1 - 0.25 * bell(t, 0.99, 0.08)) + d * Math.sin(t * 27 + j * 2.1 + p.a * 0.3), k); });
};

export type AvucProps = {
	x: number; y: number; s: number; rot?: number; flip?: boolean; el?: Parmak[];
	/** buruşma ve şişme: tek sayı ya da [baş, işaret, orta, yüzük, serçe] */
	k?: number | number[]; sis?: number | number[];
	skin?: string; sh?: string; kol?: string; kolSh?: string; kolAt?: number; cam?: number; ic?: React.ReactNode; islak?: number;
};
const al = (v: number | number[] | undefined, i: number) => (Array.isArray(v) ? v[i] : v ?? 0);
export const Avuc: React.FC<AvucProps> = ({x, y, s, rot = 0, flip, el = EL, k, sis, skin = CAN.colors.skin, sh = CAN.colors.skinSh, kol = CAN.colors.top, kolSh = CAN.colors.topSh, kolAt = 250, cam = 0, ic, islak = 0}) => {
	const q = s / 1000;
	const d = el.map((p, i) => disHat(p, al(k, i), al(sis, i)));
	const avuc = hullPath([...circlePts([-88, -52], 52, 14), ...circlePts([88, -52], 52, 14), ...circlePts([118, -448], 62, 14), ...circlePts([14, -478], 62, 14), ...circlePts([-88, -458], 60, 14), ...circlePts([-168, -392], 54, 14), ...circlePts([-150, -200], 48, 14), ...circlePts([128, -200], 62, 14)]);
	const bilek = `M-122 -70 L122 -70 C118 40 128 160 150 ${kolAt + 60} L-150 ${kolAt + 60} C-128 160 -118 40 -122 -70 Z`;
	const hepsi = [bilek, avuc, ...d].join(' ');
	const cl = nextId('avc'), bl = nextId('avb');
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -q : q} ${q})`}>
			<defs><clipPath id={cl}><path d={hepsi} /></clipPath><filter id={bl} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={20} /></filter></defs>
			<g opacity={1 - cam}>
				<S d={hepsi} fill={skin} sh={sh} off={[-20, -22]} blur={20} />
				<g clipPath={`url(#${cl})`}>
					{/* avuç yastıkları ve parmak uçlarının pembeliği */}
					<g filter={`url(#${bl})`}>
						<ellipse cx={92} cy={-190} rx={78} ry={130} transform="rotate(24 92 -190)" fill="#fff" opacity={0.16} /><ellipse cx={-118} cy={-210} rx={52} ry={140} fill="#fff" opacity={0.12} />
						<ellipse cx={0} cy={-270} rx={70} ry={100} fill={sh} opacity={0.3} />
						{el.map((p, i) => { const a = nokta(p, 0.85), b = al(sis, i); return <circle key={i} cx={a[0]} cy={a[1]} r={p.r * (0.85 + b * 0.3)} fill={b > 0.2 ? '#ff8f86' : '#ee9585'} opacity={0.3 + 0.12 * b} />; })}
						{el.map((p, i) => { const a = nokta(p, 0.5, -0.35), b = nokta(p, 0.18, -0.35); return <g key={i}><circle cx={a[0]} cy={a[1]} r={p.r * 0.42} fill="#fff" opacity={0.18} /><circle cx={b[0]} cy={b[1]} r={p.r * 0.42} fill="#fff" opacity={0.14} /></g>; })}
					</g>
					{/* avuç çizgileri */}
					<g fill="none" stroke={sh} strokeWidth={9} strokeLinecap="round" opacity={0.62}>
						<path d="M150 -372 C70 -372 -10 -330 -60 -270 S-130 -190 -150 -180" /><path d="M128 -352 C60 -330 20 -250 18 -160 S30 -60 34 -40" /><path d="M-206 -352 C-130 -350 -60 -372 -10 -420 S50 -462 72 -470" />
					</g>
					{/* boğum çizgileri */}
					{el.map((p, i) => <g key={i} fill="none" stroke={sh} strokeWidth={7} strokeLinecap="round" opacity={0.6}>{(i ? [0.03, 0.36, 0.39, 0.66] : [0.3, 0.62]).map((t) => { const a = nokta(p, t, -0.8), m = nokta(p, t + 0.016, 0), b = nokta(p, t, 0.8); return <path key={t} d={`M${a[0]} ${a[1]} Q${m[0]} ${m[1]} ${b[0]} ${b[1]}`} />; })}</g>)}
				</g>
				{/* parmak araları */}
				{el.slice(1).map((p, i) => { const a = nokta(p, 0.02, 1), b = nokta(p, 0.16, 1); return i === 0 ? null : <path key={i} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke={sh} strokeWidth={8} strokeLinecap="round" opacity={0.55} />; })}
				{/* buruşuklar: koyu kıvrım + yanında aydınlık sırt */}
				{el.map((p, i) => {
					const kk = al(k, i);
					if (kk < 0.03) return null;
					const o = clamp(kk * 1.3);
					const a = nokta(p, 0.85);
					return (
						<g key={i} opacity={o}>
							<g clipPath={`url(#${cl})`}><g filter={`url(#${bl})`}><circle cx={a[0]} cy={a[1]} r={p.r * 0.9} fill="#f8e2d6" opacity={0.7} /></g></g>
							{KIVRIM.map((_, j) => { const y0 = kivrimYolu(p, j, kk), m = j > 4 ? 0.7 : 1; return <g key={j}><path d={mercek(y0, 13 * kk * m)} fill="#cf8f72" opacity={0.42} /><path d={mercek(y0.map(([u, v]) => [u + 11, v + 2]), 6 * kk * m)} fill="#fff1e6" opacity={0.5} /><path d={mercek(y0, 3.2 * kk * m)} fill="#a3634a" opacity={0.9} /></g>; })}
						</g>
					);
				})}
				{islak ? el.map((p, i) => { const a = nokta(p, 0.9, -0.45), b = nokta(p, 0.45, -0.5); return <g key={i} opacity={islak} stroke="#fff" strokeLinecap="round" strokeWidth={10}><path d={`M${a[0]} ${a[1]} l6 34`} opacity={0.75} /><path d={`M${b[0]} ${b[1]} l4 60`} opacity={0.5} /></g>; }) : null}
			</g>
			{cam ? <path d={hepsi} fill="#8fd0ff" opacity={0.2 * cam} stroke="#bfe6ff" strokeWidth={7} /> : null}
			{ic}
			{/* sıvanmış kazak */}
			{kolAt < 900 ? <><S d={`M-176 ${kolAt} Q0 ${kolAt + 46} 176 ${kolAt} L236 ${kolAt + 2600} H-236 Z`} fill={kol} sh={kolSh} off={[-24, -10]} blur={22} /><path d={`M-180 ${kolAt - 8} Q0 ${kolAt + 42} 180 ${kolAt - 8} L186 ${kolAt + 62} Q0 ${kolAt + 116} -186 ${kolAt + 62} Z`} fill={kol} /><path d={`M-184 ${kolAt + 62} Q0 ${kolAt + 114} 184 ${kolAt + 62}`} fill="none" stroke={kolSh} strokeWidth={12} /></> : null}
		</g>
	);
};
/** El üstündeki yerel noktayı ekrana taşır */
export const ekran = (h: {x: number; y: number; s: number; rot?: number; flip?: boolean}, p: V2): V2 => {
	const q = h.s / 1000, a = ((h.rot ?? 0) * Math.PI) / 180, X = p[0] * (h.flip ? -q : q), Y = p[1] * q;
	return [h.x + X * Math.cos(a) - Y * Math.sin(a), h.y + X * Math.sin(a) + Y * Math.cos(a)];
};

/** Sinir ağacı (el yerel koordinatı). yan: her parmağın ışığı 0…1, darbe: ilerleyen ışık 0…1 */
export const Sinirler: React.FC<{el?: Parmak[]; yan: number[]; darbe?: number; w?: number}> = ({el = EL, yan, darbe = -1, w = 1}) => (
	<g fill="none" strokeLinecap="round" strokeLinejoin="round">
		{el.map((p, i) => {
			const pts: V2[] = [[i * 9 - 18, 330], [i * 9 - 18, 120], [(i - 2) * -22, -60], [mix(0, p.b[0], 0.62), mix(-60, p.b[1], 0.6)], ...[0.02, 0.25, 0.5, 0.75, 0.9].map((t) => nokta(p, t))];
			const d = smoothAcik(pts), o = yan[i];
			const u = nokta(p, 0.9);
			return (
				<g key={i}>
					<path d={d} stroke={o > 0.05 ? '#ffb52e' : '#7d8794'} strokeWidth={20 * w} opacity={0.2 + 0.25 * o} />
					<path d={d} stroke={o > 0.05 ? '#ffe28a' : '#9aa4b0'} strokeWidth={8 * w} opacity={0.35 + 0.65 * o} strokeDasharray={o > 0.05 ? undefined : '26 20'} />
					{[-1, 1].map((v) => { const a = nokta(p, 0.78), b = nokta(p, 0.93, 0.5 * v); return <path key={v} d={`M${a[0]} ${a[1]} Q${nokta(p, 0.86, 0.1 * v).join(' ')} ${b[0]} ${b[1]}`} stroke={o > 0.05 ? '#ffe28a' : '#9aa4b0'} strokeWidth={6 * w} opacity={0.35 + 0.65 * o} />; })}
					{darbe >= 0 && darbe <= 1 && o > 0.05 ? [0, 0.07, 0.14].map((g, m) => <path key={m} d={d} pathLength={1} stroke={m ? '#ffd24a' : '#fff'} strokeWidth={(30 - m * 7) * w} strokeDasharray="0.001 2" strokeDashoffset={-clamp(darbe - g)} opacity={1 - m * 0.3} />) : null}
					{darbe > 0.92 && o > 0.05 ? <circle cx={u[0]} cy={u[1]} r={p.r * (0.6 + 1.4 * clamp((darbe - 0.92) / 0.4))} stroke="#fff2b8" strokeWidth={12} opacity={1 - clamp((darbe - 0.92) / 0.4)} /> : null}
				</g>
			);
		})}
	</g>
);
/** Catmull-Rom açık eğri */
export const smoothAcik = (p: V2[]) => {
	let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
	for (let i = 0; i < p.length - 1; i++) {
		const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
		d += ` C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
	}
	return d;
};

// ---------------------------------------------------------------- mutfak: bulaşık dağı, lavabo, köpük
const TABAK = ['#f5f1e8', '#dfe9ee', '#f2d9c0', '#e9e4f2'];
export const Tabak: React.FC<{x: number; y: number; w: number; i: number; rot?: number}> = ({x, y, w, i, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot})`}><path d={`M${-w / 2} -12 Q0 ${-26} ${w / 2} -12 Q${w * 0.36} 22 ${w * 0.18} 24 H${-w * 0.18} Q${-w * 0.36} 22 ${-w / 2} -12 Z`} fill={TABAK[i % 4]} /><path d={`M${w / 2} -12 Q${w * 0.36} 22 ${w * 0.18} 24 H0 Q${w * 0.24} 10 ${w / 2} -12 Z`} fill="#8d7b6a" opacity={0.28} /><path d={`M${-w / 2} -12 Q0 2 ${w / 2} -12`} fill="none" stroke={['#4f8fc9', '#d8665a', '#5aa77c', '#e0a63a'][i % 4]} strokeWidth={6} />{i % 3 === 0 ? <ellipse cx={-w * 0.2} cy={-10} rx={w * 0.1} ry={7} fill="#c0592f" opacity={0.8} /> : null}</g>
);
export const Bardak: React.FC<{x: number; y: number; s?: number; rot?: number; c?: string}> = ({x, y, s = 1, rot = 0, c = '#d8665a'}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M44 -74 C92 -78 92 -14 40 -18" fill="none" stroke={c} strokeWidth={15} /><path d="M-48 -100 H48 L40 0 Q0 12 -40 0 Z" fill={c} /><path d="M14 -100 H48 L40 0 Q24 8 6 6 Z" fill="#000" opacity={0.16} /><ellipse cx={0} cy={-100} rx={48} ry={11} fill="#5a2d22" /></g>
);
export const Tencere: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M-150 -96 H-196 M150 -96 H196" stroke="#3a4048" strokeWidth={22} strokeLinecap="round" /><path d="M-140 -130 H140 L128 -14 Q124 0 104 0 H-104 Q-124 0 -128 -14 Z" fill="#a9b6c2" /><path d="M40 -130 H140 L128 -14 Q124 0 104 0 H40 Z" fill="#5f6c7a" opacity={0.5} /><rect x={-104} y={-118} width={22} height={96} rx={11} fill="#fff" opacity={0.55} /><ellipse cx={0} cy={-130} rx={140} ry={22} fill="#dbe4ec" /><ellipse cx={0} cy={-127} rx={122} ry={15} fill="#6b2f1c" /></g>
);
/** Bulaşık dağı; y tezgâh, sal: sallanma derecesi */
export const Dag: React.FC<{x: number; y: number; s?: number; sal?: number}> = ({x, y, s = 1, sal = 0}) => {
	const kat: React.ReactNode[] = [];
	let h = 0;
	const koy = (n: number, w: number, o: number) => { for (let i = 0; i < n; i++) { kat.push(<Tabak key={`t${h}`} x={o + Math.sin(h / 31) * 9 + sal * h * 0.014} y={-24 - h} w={w - (i % 2) * 24} i={Math.round(h / 26)} rot={Math.sin(h / 17) * 2.2 + sal * 0.6} />); h += 27; } };
	kat.push(<Tencere key="a" x={0} y={0} />); h = 128;
	koy(6, 300, 6);
	kat.push(<Bardak key="b" x={-70 + sal * h * 0.014} y={-h} s={0.9} rot={sal * 0.7} c="#4f8fc9" />, <Bardak key="c" x={52 + sal * h * 0.014} y={-h} s={0.9} rot={sal * 0.7} c="#e0a63a" />); h += 92;
	koy(5, 262, -6);
	kat.push(<Tencere key="d" x={sal * h * 0.014} y={-h} s={0.66} rot={sal * 0.9 - 2} />); h += 84;
	koy(3, 190, 4);
	kat.push(<Bardak key="e" x={sal * h * 0.015} y={-h + 4} s={0.8} rot={sal * 1.4 + 6} c="#d8665a" />);
	return <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx={0} cy={4} rx={190} ry={18} fill="#3a1d0c" opacity={0.3} />{kat}</g>;
};
export const Kopuk: React.FC<{x0: number; x1: number; y: number; f: number; n?: number; h?: number; t?: number}> = ({x0, x1, y, f, n = 34, h = 60, t = 1}) => (
	<g>{Array.from({length: n}, (_, i) => { const u = i / (n - 1), m = Math.sin(u * Math.PI) ** 0.5; const r = 20 + rnd(i, t + 1) * 30; return <g key={i} transform={`translate(${mix(x0, x1, u)} ${y - rnd(i, t) * h * m + Math.sin(f / 11 + i * 1.7) * 3})`}><circle r={r} fill="#eef7fb" /><circle r={r} fill="#9cc4d8" opacity={0.25} /><circle cx={-r * 0.12} cy={-r * 0.14} r={r * 0.8} fill="#fff" /><circle cx={r * 0.3} cy={-r * 0.3} r={r * 0.16} fill="#bfe3f2" /></g>; })}</g>
);
export const Kabarcik: React.FC<{f: number; n?: number; y0?: number; y1?: number; x0?: number; x1?: number; r?: number; t?: number; hiz?: number}> = ({f, n = 22, y0 = 0, y1 = 1920, x0 = 0, x1 = 1080, r = 16, t = 1, hiz = 3}) => (
	<g>{Array.from({length: n}, (_, i) => { const H = y1 - y0, v = hiz * (0.6 + rnd(i, t + 3)), y = y1 - ((rnd(i, t) * H + f * v) % H), q = r * (0.35 + rnd(i, t + 1)); return <g key={i} transform={`translate(${mix(x0, x1, rnd(i, t + 2)) + Math.sin(f / 9 + i) * 8} ${y})`} opacity={Math.min(1, (y - y0) / 60)}><circle r={q} fill="#dff5ff" opacity={0.28} stroke="#fff" strokeWidth={2.5} /><circle cx={-q * 0.35} cy={-q * 0.35} r={q * 0.25} fill="#fff" opacity={0.9} /></g>; })}</g>
);
/** Tezgâha gömülü lavabo: arka kenar + su, ön kenar ayrı çizilir */
export const Lavabo: React.FC<{x: number; y: number; w: number; f: number; on?: boolean}> = ({x, y, w, f, on}) => on ? (
	<g><path d={`M${x - w / 2} ${y} Q${x} ${y + 74} ${x + w / 2} ${y} L${x + w / 2 + 26} ${y} Q${x} ${y + 128} ${x - w / 2 - 26} ${y} Z`} fill="#f4f7f8" /><path d={`M${x - w / 2 - 22} ${y + 6} Q${x} ${y + 128} ${x + w / 2 + 22} ${y + 6}`} fill="none" stroke="#9fb0b8" strokeWidth={8} /></g>
) : (
	<g><ellipse cx={x} cy={y} rx={w / 2 + 26} ry={62} fill="#dfe7ea" /><ellipse cx={x} cy={y + 4} rx={w / 2} ry={48} fill="#4fa6c8" /><ellipse cx={x + Math.sin(f / 9) * 10} cy={y} rx={w * 0.36} ry={20} fill="#a8e0f2" opacity={0.6} /></g>
);
export const Damla: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => <g transform={`translate(${x} ${y})`} opacity={o}><path d={`M0 ${-r * 1.7} C${r * 0.5} ${-r * 0.8} ${r} ${-r * 0.3} ${r} ${r * 0.15} A${r} ${r} 0 1 1 ${-r} ${r * 0.15} C${-r} ${-r * 0.3} ${-r * 0.5} ${-r * 0.8} 0 ${-r * 1.7} Z`} fill="#7fd0f5" /><path d={`M${-r * 0.5} ${r * 0.1} A${r * 0.55} ${r * 0.55} 0 0 0 ${-r * 0.1} ${r * 0.6}`} fill="none" stroke="#fff" strokeWidth={r * 0.2} strokeLinecap="round" /></g>;

/** Sarı bulaşık eldiveni (parmaklar aşağı sarkar) */
export const Eldiven: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<path d="M-50 0 H50 L46 120 C60 130 84 150 92 190 C96 210 76 218 66 202 L50 176 L48 246 C48 268 24 268 23 246 L20 200 L16 264 C14 286 -10 286 -11 264 L-12 200 L-20 254 C-24 274 -46 270 -44 250 L-42 190 L-54 228 C-62 246 -82 238 -77 218 L-52 120 Z" fill="#ffcf2e" stroke="#c98f0a" strokeWidth={5} strokeLinejoin="round" />
		<path d="M-52 0 H52 V26 H-52 Z" fill="#ffe27a" stroke="#c98f0a" strokeWidth={5} /><path d="M-30 50 L-32 116" stroke="#fff3b8" strokeWidth={11} strokeLinecap="round" />
	</g>
);

// ---------------------------------------------------------------- deney: cam kâse, bilye, kavanoz
export const BILYE = ['#e0483e', '#2f7fd6', '#35a866', '#f0a528', '#8e5bd0', '#1fa8a8'];
export const Bilye: React.FC<{x: number; y: number; r: number; i: number; rot?: number}> = ({x, y, r, i, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot})`}><circle r={r} fill={BILYE[i % 6]} /><path d={`M${-r * 0.85} ${r * 0.1} C${-r * 0.3} ${-r * 0.7} ${r * 0.3} ${r * 0.7} ${r * 0.85} ${-r * 0.1} C${r * 0.4} ${r * 0.95} ${-r * 0.4} ${-r * 0.1} ${-r * 0.85} ${r * 0.1} Z`} fill="#fff" opacity={0.75} /><circle r={r * 0.94} fill="none" stroke="#000" strokeWidth={r * 0.12} opacity={0.14} /><circle cx={-r * 0.36} cy={-r * 0.4} r={r * 0.22} fill="#fff" opacity={0.95} transform={`rotate(${-rot})`} /></g>
);
/** Cam kap: part back (arka cam + su), front (ön cam parıltısı). su: su yüzeyinin üstten uzaklığı */
export const Kap: React.FC<{x: number; y: number; w: number; h: number; su?: number; part: 'back' | 'front'; f?: number; r?: number}> = ({x, y, w, h, su, part, f = 0, r = 26}) => {
	const d = `M${x - w / 2} ${y - h} V${y - r} Q${x - w / 2} ${y} ${x - w / 2 + r} ${y} H${x + w / 2 - r} Q${x + w / 2} ${y} ${x + w / 2} ${y - r} V${y - h}`;
	if (part === 'back') return <g><path d={`${d} Z`} fill="#eafaff" opacity={0.28} />{su === undefined ? null : <path d={`M${x - w / 2 + 6} ${y - h + su + Math.sin(f / 6) * 3} Q${x - w / 4} ${y - h + su - 9} ${x} ${y - h + su} T${x + w / 2 - 6} ${y - h + su - Math.sin(f / 6) * 3} V${y - r} Q${x + w / 2 - 6} ${y - 6} ${x + w / 2 - r} ${y - 6} H${x - w / 2 + r} Q${x - w / 2 + 6} ${y - 6} ${x - w / 2 + 6} ${y - r} Z`} fill="#58b8e6" opacity={0.5} />}</g>;
	return <g>{su === undefined ? null : <path d={`M${x - w / 2 + 6} ${y - h + su + Math.sin(f / 6) * 3} Q${x - w / 4} ${y - h + su - 9} ${x} ${y - h + su} T${x + w / 2 - 6} ${y - h + su - Math.sin(f / 6) * 3} V${y - r} Q${x + w / 2 - 6} ${y - 6} ${x + w / 2 - r} ${y - 6} H${x - w / 2 + r} Q${x - w / 2 + 6} ${y - 6} ${x - w / 2 + 6} ${y - r} Z`} fill="#7fd0f5" opacity={0.24} />}<path d={d} fill="none" stroke="#e9fbff" strokeWidth={10} opacity={0.85} strokeLinecap="round" /><path d={`M${x - w / 2 + 26} ${y - h + 34} V${y - h * 0.35}`} stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={0.6} /><path d={`M${x - w / 2 - 4} ${y - h} H${x + w / 2 + 4}`} stroke="#fff" strokeWidth={7} opacity={0.45} strokeLinecap="round" /></g>;
};
/** Yuvarlak cam kâse */
export const Kase: React.FC<{x: number; y: number; w: number; h: number; part: 'back' | 'front'; f?: number}> = ({x, y, w, h, part, f = 0}) => {
	const a = w / 2, d = `M${x - a} ${y - h} C${x - a} ${y - h * 0.3} ${x - a * 0.72} ${y} ${x - a * 0.4} ${y} H${x + a * 0.4} C${x + a * 0.72} ${y} ${x + a} ${y - h * 0.3} ${x + a} ${y - h}`;
	const sy = y - h * 0.84, su = `M${x - a * 0.985} ${sy} C${x - a * 0.95} ${y - h * 0.28} ${x - a * 0.7} ${y - 12} ${x - a * 0.4} ${y - 12} H${x + a * 0.4} C${x + a * 0.7} ${y - 12} ${x + a * 0.95} ${y - h * 0.28} ${x + a * 0.985} ${sy} Z`;
	if (part === 'back') return <g><ellipse cx={x} cy={y + 8} rx={a * 0.75} ry={22} fill="#2a1608" opacity={0.35} /><path d={`${d} Z`} fill="#eafaff" opacity={0.3} /><path d={su} fill="#4fb2e2" opacity={0.5} /><ellipse cx={x} cy={sy} rx={a * 0.985} ry={34} fill="#a9e3f8" opacity={0.65} /></g>;
	return <g><path d={su} fill="#7fd0f5" opacity={0.2} /><path d={`M${x - a * 0.985} ${sy} A${a * 0.985} 34 0 0 0 ${x + a * 0.985} ${sy}`} fill="none" stroke="#dff7ff" strokeWidth={6} opacity={0.8} /><path d={d} fill="none" stroke="#eefcff" strokeWidth={12} opacity={0.85} strokeLinecap="round" /><ellipse cx={x} cy={y - h} rx={a} ry={38} fill="none" stroke="#fff" strokeWidth={9} opacity={0.75} /><path d={`M${x - a * 0.84} ${y - h * 0.72} C${x - a * 0.82} ${y - h * 0.4} ${x - a * 0.66} ${y - h * 0.2} ${x - a * 0.56} ${y - h * 0.14}`} fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" opacity={0.55 + 0.1 * Math.sin(f / 9)} /></g>;
};

// ---------------------------------------------------------------- parmak ucunun içi
/** Kesit dış hattı: k arttıkça içerisi küçülür, deri aynı uzunlukta kaldığı için kıvrılır */
export const kesit = (k: number, pay: number, kiv = 1): V2[] => Array.from({length: 181}, (_, i) => {
	const u = i / 180, W = 395 - pay - 44 * k, top = 470 + pay + 48 * k;
	// sol kenar → uç yayı → sağ kenar
	let x: number, y: number, nx: number, ny: number;
	if (u < 0.3) { const t = u / 0.3; x = 540 - W; y = mix(2040, top + W * 1.12, t); nx = -1; ny = 0; } else if (u > 0.7) { const t = (u - 0.7) / 0.3; x = 540 + W; y = mix(top + W * 1.12, 2040, t); nx = 1; ny = 0; } else { const a = Math.PI + ((u - 0.3) / 0.4) * Math.PI; nx = Math.cos(a); ny = Math.sin(a); x = 540 + nx * W; y = top + W * 1.12 + ny * W * 1.12; }
	const g = clamp((u - 0.08) / 0.12) * clamp((0.92 - u) / 0.12), e = k * kiv * 27 * g * (Math.cos(u * 128) + 0.35 * Math.cos(u * 71 + 1));
	return [x + nx * e, y + ny * e];
});
/** Damarlar: kökten uca ilmek yapan yollar */
const DAMAR: [V2[], number][] = [
	[[[330, 2040], [318, 1700], [330, 1380], [352, 1080], [430, 850], [540, 782], [650, 850], [728, 1080], [750, 1380], [762, 1700], [750, 2040]], 1],
	[[[352, 1180], [420, 1120], [500, 1060], [540, 960], [560, 880]], 0.5],
	[[[728, 1180], [660, 1120], [580, 1060], [540, 960], [520, 880]], 0.5],
	[[[336, 1420], [420, 1400], [500, 1330], [580, 1330], [660, 1400], [744, 1420]], 0.5],
	[[[430, 850], [400, 760], [430, 690]], 0.42], [[[540, 782], [540, 700], [560, 650]], 0.42], [[[650, 850], [690, 770], [660, 690]], 0.42],
	[[[352, 1080], [286, 1030], [262, 960]], 0.4], [[[728, 1080], [794, 1030], [818, 960]], 0.4],
];
export const ParmakIci: React.FC<{f: number; k: number; akis: number; darbe?: number}> = ({f, k, akis, darbe = -1}) => {
	const id = nextId('pi');
	const w = mix(64, 21, k);
	const bz = (p: V2): V2 => [540 + (p[0] - 540) * (1 - 0.12 * k), p[1] + 42 * k * clamp((1500 - p[1]) / 700)];
	const sinir = smoothAcik(([[250, 2040], [246, 1700], [268, 1380], [300, 1120], [380, 900], [470, 800]] as V2[]).map(bz));
	const sinir2 = smoothAcik(([[830, 2040], [834, 1700], [812, 1380], [780, 1120], [700, 900], [610, 800]] as V2[]).map(bz));
	return (
		<g>
			<defs>
				<radialGradient id={`${id}p`} cx="0.5" cy="0.42" r="0.75"><stop offset="0" stopColor="#ffb9a4" /><stop offset="0.6" stopColor="#f2917f" /><stop offset="1" stopColor="#c9605a" /></radialGradient>
				<clipPath id={id}><path d={`${P(kesit(k, 44, 0.9))} Z`} /></clipPath>
			</defs>
			<S d={`${P(kesit(k, 0))} Z`} fill="#eebd9a" sh="#b0704f" off={[-16, -14]} blur={14} />
			<path d={`${P(kesit(k, 40, 0.92))} Z`} fill="#fbe0cf" /><path d={`${P(kesit(k, 52, 0.85))} Z`} fill={`url(#${id}p)`} />
			<g clipPath={`url(#${id})`}>
				{Array.from({length: 46}, (_, i) => { const p = bz([190 + rnd(i, 5) * 700, 600 + rnd(i, 6) * 1300]); return <ellipse key={i} cx={p[0]} cy={p[1]} rx={(34 + rnd(i, 7) * 30) * (1 - 0.22 * k)} ry={(28 + rnd(i, 8) * 24) * (1 - 0.22 * k)} fill="#ffd9a8" opacity={0.2} stroke="#fff" strokeWidth={3} strokeOpacity={0.5} />; })}
				{[...DAMAR].reverse().map(([pts, b], i) => { const d = smoothAcik(pts.map(bz)); return <g key={i} fill="none" strokeLinecap="round"><path d={d} stroke="#8c1a24" strokeWidth={w * b + 12} /><path d={d} stroke="#e23b3f" strokeWidth={w * b} /><path d={d} stroke="#ff8f86" strokeWidth={w * b * 0.28} opacity={0.8} transform={`translate(${-w * b * 0.18} ${-w * b * 0.1})`} /><path d={d} stroke="#ffd3cc" strokeWidth={w * b * 0.46} strokeDasharray={`1 ${78 * b + 26}`} strokeDashoffset={-akis * (b > 0.9 ? 1 : 0.6)} /></g>; })}
				{[sinir, sinir2].map((d, i) => <g key={i} fill="none" strokeLinecap="round"><path d={d} stroke="#b87400" strokeWidth={20} opacity={0.6} /><path d={d} stroke="#ffe07a" strokeWidth={12} />{darbe >= 0 ? [0, 0.5].map((g) => { const t = (darbe + g) % 1; return <path key={g} d={d} pathLength={1} stroke="#fff" strokeWidth={34} strokeDasharray="0.001 2" strokeDashoffset={-t} opacity={0.95} style={{filter: 'drop-shadow(0 0 14px #ffe07a)'}} />; }) : null}</g>)}
			</g>
			<path d={`${P(kesit(k, 0))}`} fill="none" stroke="#fff" strokeWidth={7} opacity={0.35} transform="translate(5 6)" />
			<g opacity={0}>{f}</g>
		</g>
	);
};

// ---------------------------------------------------------------- balon ve lastik
/** k: 0 dolu … 1 pörsük */
export const Balon: React.FC<{x: number; y: number; s?: number; k: number; rot?: number}> = ({x, y, s = 1, k, rot = 0}) => {
	const pts: V2[] = Array.from({length: 120}, (_, i) => {
		const a = (i / 120) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a);
		const r = 1 - 0.27 * k + k * 0.017 * (Math.cos(a * 13) + 0.7 * Math.cos(a * 9 + 1));
		return [c * 190 * r * (1 + 0.1 * k * q), q * 225 * r + (q > 0.6 ? (q - 0.6) * 70 : 0)];
	});
	const d = smoothClosed(pts), id = nextId('bl');
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			<clipPath id={id}><path d={d} /></clipPath>
			<path d={`M-16 ${256 - 58 * k} L16 ${256 - 58 * k} L26 ${290 - 58 * k} H-26 Z`} fill="#b3242c" />
			<S d={d} fill="#ef4a4c" sh="#a81f2b" off={[-30, -30]} blur={26} />
			<g clipPath={`url(#${id})`}>
				<ellipse cx={-76} cy={-104} rx={34} ry={56} transform="rotate(28 -76 -104)" fill="#fff" opacity={0.75 - 0.5 * k} />
				<text x={0} y={30} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={900} fontSize={104} fill="#ffe08a" transform={`scale(${1 - 0.2 * k} ${1 - 0.28 * k})`}>2027</text>
				{k > 0.05 ? Array.from({length: 17}, (_, i) => {
					const alt = i < 11, u = alt ? -1 + i / 5 : -1 + (i - 11) / 2.5, L = alt ? 0.45 + 0.5 * rnd(i, 4) : 0.34 + 0.3 * rnd(i, 4);
					const q: V2[] = Array.from({length: 12}, (_, j) => { const v = (j / 11) * L; return alt ? [u * (10 + 190 * Math.sin(v * 1.5)) * 0.8 + Math.sin(v * 9 + i * 1.7) * 6, 196 - v * 250] : [u * (30 + 150 * v) + Math.sin(v * 9 + i) * 6, -168 + v * 210]; });
					return <g key={i} opacity={clamp(k * 1.3)}><path d={mercek(q.map(([a, b]) => [a + 8, b + 1]), 3.6 * k)} fill="#ff8a82" opacity={0.6} /><path d={mercek(q, 3.4 * k)} fill="#96202a" opacity={0.8} /></g>;
				}) : null}
			</g>
		</g>
	);
};
/** Önden görülen lastik: dişler aşağı akar, su kanallardan yana fışkırır */
export const Lastik: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => {
	const id = nextId('ls'), kay = (f * 46) % 150;
	return (
		<g transform={`translate(${x} ${y})`}>
			<clipPath id={id}><path d="M-230 -820 Q-250 -900 -190 -900 H190 Q250 -900 230 -820 V-60 Q236 0 180 0 H-180 Q-236 0 -230 -60 Z" /></clipPath>
			<S d="M-230 -820 Q-250 -900 -190 -900 H190 Q250 -900 230 -820 V-60 Q236 0 180 0 H-180 Q-236 0 -230 -60 Z" fill="#3c424c" sh="#14171c" off={[-34, -10]} blur={26} />
			<g clipPath={`url(#${id})`}>
				{Array.from({length: 9}, (_, i) => { const yy = -1020 + i * 150 + kay; return <g key={i} fill="none" stroke="#090b0e" strokeWidth={24} strokeLinejoin="round"><path d={`M-250 ${yy - 50} L-120 ${yy + 10} L-58 ${yy - 26}`} /><path d={`M250 ${yy - 50} L120 ${yy + 10} L58 ${yy - 26}`} /><g stroke="#5cc0ee" strokeWidth={11} opacity={clamp((yy + 620) / 420)}><path d={`M-250 ${yy - 50} L-120 ${yy + 10} L-58 ${yy - 26}`} /><path d={`M250 ${yy - 50} L120 ${yy + 10} L58 ${yy - 26}`} /></g></g>; })}
				<rect x={-66} y={-920} width={22} height={940} fill="#090b0e" /><rect x={44} y={-920} width={22} height={940} fill="#090b0e" />
				<rect x={-60} y={-420} width={10} height={440} fill="#5cc0ee" opacity={0.8} /><rect x={50} y={-420} width={10} height={440} fill="#5cc0ee" opacity={0.8} />
			</g>
		</g>
	);
};
