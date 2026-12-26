// Bardak oyunu: bardakların, bilyenin ve Mert'in ellerinin yeri tek bir kareden (g) hesaplanır.
// Böylece oyun geri sarılabilir ve bilye hep gerçekten göründüğü bardaktadır.
import React from 'react';
import {interpolateColors} from 'remotion';
import {blinkAt, Cam, mix} from '../BlindSpot/Shots';
import {Expression} from '../Cast/characters';
import {V2, V3} from '../Cast/geom';
import {resetIds} from '../Cast/paint';
import {POSES} from '../Cast/poses';
import {reach, Reach} from '../Cast/reach';
import {Actor, easeInOut, easeOut, Layer, range} from '../EvGenci/props';
import {Bardak, Bilye, Degisim, mertCeket, Oda, OnMasa} from './parts';

export const X = [230, 540, 850];
export const TABAN = 1570;
/** Oyun kadrajı: altyazı bardakların altına sığsın diye sahne yukarı kaydırılır */
export const KAY = -180;
const AT = {x: 540, y: 610, s: 1.95};

/** [başlangıç, bitiş, sol yuva, sağ yuva, soldaki önden mi geçer] */
const TAKAS: [number, number, number, number, boolean][] = [
	[204, 230, 1, 2, false], [240, 268, 1, 2, true], [284, 312, 0, 1, false], // sağ → orta → sağ; boş bardaklar
	[326, 339, 1, 2, true], [343, 356, 0, 1, false], [360, 373, 1, 2, true], [377, 390, 0, 1, true], [394, 408, 0, 1, false], // hızlı: orta, sol, –, orta, sol
];
export const DUR = 408;
const st = (t: number) => t * t * (3 - 2 * t);

/** Bardakların anlık yeri. Bilye 2 numaralı bardaktadır. */
const bardaklar = (g: number) => {
	const yuva = [0, 1, 2]; // yuva → bardak
	const p: V2[] = X.map((x) => [x, TABAN]);
	let aktif: {t: number; i: number; j: number; a: number; b: number} | null = null;
	for (const [s, e, i, j, on] of TAKAS) {
		if (g >= e) { [yuva[i], yuva[j]] = [yuva[j], yuva[i]]; continue; }
		if (g <= s) break;
		const t = (g - s) / (e - s), k = st(t), y = Math.sin(Math.PI * k);
		aktif = {t, i, j, a: yuva[i], b: yuva[j]};
		p[i] = [mix(X[i], X[j], k), TABAN + y * (on ? 30 : -64)];
		p[j] = [mix(X[j], X[i], k), TABAN + y * (on ? -64 : 30)];
		break;
	}
	const yer: V2[] = [];
	yuva.forEach((c, sl) => { yer[c] = p[sl]; });
	return {yer, yuva, aktif};
};
/** Bilyenin bulunduğu yuvada bardağın kalkma miktarı 0…1 */
const kalk = (g: number) => {
	if (g < 200) return 1 - easeInOut(range(g, 32, 46)) + easeOut(range(g, 88, 97)) - easeInOut(range(g, 110, 120));
	return easeOut(range(g, 475, 484)) - easeInOut(range(g, 510, 520));
};

type El = {p: V2; hand: 'open' | 'point' | 'relaxed'; dir: V3; palm: V3; pole: V3};
const ustunde = (x: number, y: number): El => ({p: [x, y - 226], hand: 'open', dir: [0.25, 0.76, 0.6], palm: [-1, 0, 0.15], pole: [1, 0.2, -0.4]});
const PARMAK: El = {p: [352, 800], hand: 'point', dir: [0.05, -1, 0.15], palm: [0, 0, 1], pole: [0.8, 1, -0.3]};
const sun = (x: number): El => ({p: [x, 1150], hand: 'open', dir: [0.8, -0.3, 0.3], palm: [0, -0.7, 0.7], pole: [0.4, 1, -0.4]});
const v3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const arasi = (a: El, b: El, t: number, kalkis: number): El => ({p: [mix(a.p[0], b.p[0], t), mix(a.p[1], b.p[1], t) - kalkis * Math.sin(Math.PI * t)], hand: t < 0.5 ? a.hand : b.hand, dir: v3(a.dir, b.dir, t), palm: v3(a.palm, b.palm, t), pole: v3(a.pole, b.pole, t)});

type Anahtar = [number, El];
const Y = X.map((x) => ustunde(x, TABAN));
const R: Anahtar[] = [
	[0, Y[0]], [58, Y[0]], [62, {...Y[0], p: [X[0], TABAN - 262]}], [66, Y[0]], [70, Y[1]], [78, Y[1]], [84, Y[0]], [122, Y[0]], [132, PARMAK], [158, PARMAK], [172, Y[0]], [184, Y[0]], [194, Y[1]],
	...TAKAS.flatMap(([s, e, i]): Anahtar[] => [[s, Y[i]], [e, Y[i]]]), [420, Y[0]], [434, sun(200)], [462, sun(200)], [473, Y[0]], [522, Y[0]], [534, sun(200)],
];
const L: Anahtar[] = [
	[0, Y[2]], [78, Y[2]], [81, {...Y[2], p: [X[2], TABAN - 262]}], [85, Y[2]], [200, Y[2]],
	...TAKAS.flatMap(([s, e, , j]): Anahtar[] => [[s, Y[j]], [e, Y[j]]]), [420, Y[1]], [434, sun(880)],
];
const el = (keys: Anahtar[], g: number): El => {
	const n = keys.findIndex(([k]) => k > g);
	if (n < 0) return keys[keys.length - 1][1];
	if (n === 0) return keys[0][1];
	const [a, A] = keys[n - 1], [b, B] = keys[n];
	const d = Math.hypot(A.p[0] - B.p[0], A.p[1] - B.p[1]);
	return arasi(A, B, st((g - a) / (b - a)), A.hand === 'open' && B.hand === 'open' && d > 200 && d < 400 ? 46 : 0);
};

/** Oda değişimleri: birbirine binen beş yavaş geçiş. Oyun başlayınca başlar, "durdu"da biter. */
export const degis = (g: number): Degisim => ({
	perde: st(range(g, 178, 268)), tablo: st(range(g, 218, 304)), bitki: st(range(g, 258, 342)), lamba: st(range(g, 300, 382)), ceket: st(range(g, 268, 424)),
});
export const HEPSI: Degisim = {perde: 1, tablo: 1, bitki: 1, lamba: 1, ceket: 1};

const E = (name: string, eyeOpen: number, look: [number, number], brows: [number, number, number, number], mouth: Expression['mouth']): Expression => ({name, eyeOpen, look, brows, mouth});

/** Oyun masası. d verilmezse değişimler g'ye göre; arka: Mert'in arkasında duranlar (Can) */
export const Oyun: React.FC<{g: number; f?: number; d?: Degisim; arka?: React.ReactNode; expr?: Expression; bas?: {yaw?: number; pitch?: number; roll?: number}; kalkis?: number; eller?: {r?: El; l?: El}; mor?: number; isik?: React.ReactNode}> = ({g, f = g, d, arka, expr, bas, kalkis, eller, mor = 0, isik}) => {
	resetIds();
	const D = d ?? degis(g);
	const {yer, yuva, aktif} = bardaklar(g);
	const by = yer[2];
	const k = kalkis ?? kalk(g);
	const sl = yuva.indexOf(2);
	const yon = sl === 0 ? -1 : 1;
	let r = el(R, g), l = el(L, g);
	if (aktif) {
		// eller bardaklarla ortaya gelir, bardaklar yan yana geçerken öbürüne geçer: kollar hiç çaprazlanmaz
		const q = st(range(aktif.t, 0.36, 0.64));
		const a = yer[aktif.a], b = yer[aktif.b];
		r = {...Y[0], p: [mix(a[0], b[0], q) - 14 * Math.sin(Math.PI * aktif.t), mix(a[1], b[1], q) - 226]};
		l = {...Y[2], p: [mix(b[0], a[0], q) + 14 * Math.sin(Math.PI * aktif.t), mix(b[1], a[1], q) - 226]};
	}
	if (k > 0.001) { if (sl === 0) r = {...r, p: [r.p[0], r.p[1] - 118 * k]}; else l = {...l, p: [l.p[0], l.p[1] - 118 * k]}; }
	if (eller?.r) r = eller.r;
	if (eller?.l) l = eller.l;
	const bak = (by[0] - 540) / 310;
	const nefes = Math.sin(f / 11);
	const to = (e: El): Reach => ({p: e.p, z: 150, hand: e.hand, dir: e.dir, palm: e.palm, pole: e.pole});
	const c = mertCeket(D.ceket);
	const M = reach(c, AT, {...POSES.ayakta, view: 0, lean: 8, twist: aktif ? bak * 4 : 0, shrug: nefes * 0.8, head: {pitch: bas?.pitch ?? 6 + nefes * 0.6, roll: bas?.roll ?? -4 + Math.sin(f / 17) * 1.5, yaw: bas?.yaw ?? bak * 9}}, {r: to(r), l: to(l)});
	const yuz = expr ?? E('Sinsi', 0.8, [bak * 1.2, 1.1], [2, -6, -1, 2], 'smile');
	const renk = interpolateColors(mor, [0, 1], ['#e8483f', '#8a55d6']);
	const golge = interpolateColors(mor, [0, 1], ['#a92a2b', '#5b3399']);
	return (
		<Cam dy={KAY}>
			<Oda d={D} />
			{arka}
			<Actor c={c} pose={M.pose} expr={yuz} x={AT.x} y={AT.y} s={AT.s} blink={blinkAt(f % 140, 24, 118)} />
			<Layer><OnMasa y={1330} /></Layer>
			{k > 0.02 ? <Layer><Bilye x={by[0]} y={TABAN - 38} r={48} /></Layer> : null}
			<Layer filter="drop-shadow(0 16px 10px rgba(4,20,12,.45))">
				{[0, 1, 2].sort((a, b) => yer[a][1] - yer[b][1]).map((i) => { const u = i === 2 ? k : 0; return <Bardak key={i} x={yer[i][0] + 30 * u * yon} y={yer[i][1] - 118 * u} s={1.1} rot={-9 * u * yon} c={renk} sh={golge} />; })}
			</Layer>
			{isik}
			<Actor c={c} pose={M.pose} only="arms" x={AT.x} y={AT.y} s={AT.s} />
		</Cam>
	);
};
export const HANDS = {sun, ustunde, PARMAK, Y};
export type {El};
