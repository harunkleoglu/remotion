// Rekonstrüktif Bellek · "Mert'in anısındaki köpek": iri yapılı mastif (Cane Corso tipi), detaylı 2B rig.
// Profilde, sola bakar. Birim: köpek birimi (zemin y=0, yukarı −y). Işık sol üstten (karakterlerle aynı S boyaması).
// Parçalar: gövde kütlesi, kürek/kalça kasları, eklemli 4 bacak (pati, parmak, tırnak), kalın boyun (kabarmış ense tüyleri,
// gerdan katları), baş (kafatası, kutu burun, sarkık dudaklar, açılan alt çene, dişeti, dişler, dil, salya), göz (kanlı kehribar),
// gül kulak (yırtık uç), yara izi, çivili tasma + kopuk zincir.
// light 'day' → normal; 'back' → ters ışık: gövde kararır, ışığa bakan kenarlarda turuncu kenar ışığı (tek SVG filtresi).
import React from 'react';
import {nextId, S} from '../Cast/paint';

type P = [number, number];
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
const len = (a: P) => Math.hypot(a[0], a[1]) || 1;
const unit = (a: P): P => mul(a, 1 / len(a));
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const D = Math.PI / 180;
/** açı: 0 = dik aşağı, + = ileri (sola) döner */
const dir = (a: number): P => [-Math.sin(a * D), Math.cos(a * D)];
const rot = (p: P, o: P, a: number): P => {
	const c = Math.cos(a * D);
	const s = Math.sin(a * D);
	const d = sub(p, o);
	return [o[0] + d[0] * c - d[1] * s, o[1] + d[0] * s + d[1] * c];
};
const f1 = (n: number) => n.toFixed(1);

/** Kapalı Catmull-Rom → kübik Bezier yolu (yumuşak organik kontur) */
const cr = (pts: P[], closed = true, k = 1): string => {
	const n = pts.length;
	const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
	let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
	const segs = closed ? n : n - 1;
	for (let i = 0; i < segs; i++) {
		const p0 = at(i - 1);
		const p1 = at(i);
		const p2 = at(i + 1);
		const p3 = at(i + 2);
		const c1 = add(p1, mul(sub(p2, p0), k / 6));
		const c2 = sub(p2, mul(sub(p3, p1), k / 6));
		d += ` C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}`;
	}
	return closed ? d + ' Z' : d;
};

/** Kalınlığı değişen uzuv: zincir noktaları + genişlikler → yuvarlak uçlu, yumuşak kontur */
const limb = (pts: P[], w: number[]): string => {
	const L: P[] = [];
	const R: P[] = [];
	pts.forEach((p, i) => {
		const t = unit(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]));
		const nrm: P = [-t[1], t[0]];
		L.push(add(p, mul(nrm, w[i] / 2)));
		R.push(sub(p, mul(nrm, w[i] / 2)));
	});
	const tEnd = unit(sub(pts[pts.length - 1], pts[pts.length - 2]));
	const tStart = unit(sub(pts[0], pts[1]));
	const tip = add(pts[pts.length - 1], mul(tEnd, w[w.length - 1] * 0.45));
	const root = add(pts[0], mul(tStart, w[0] * 0.45));
	return cr([...L, tip, ...R.reverse(), root]);
};

const chain = (o: P, segs: {l: number; a: number}[]): P[] => {
	const out: P[] = [o];
	let p = o;
	for (const s of segs) {
		p = add(p, mul(dir(s.a), s.l));
		out.push(p);
	}
	return out;
};
/** her eklem arasına orta nokta ekler (kas şişkinliği için ayrı genişlik verilebilsin) */
const densify = (pts: P[]): P[] => pts.flatMap((p, i) => (i === 0 ? [p] : [lerp(pts[i - 1], p, 0.5), p]));

// ---------- poz ----------
export type DogPose = {
	/** kürek eklemi ve kalça eklemi (gövde bunlara göre) */
	S: P;
	H: P;
	fore: [number, number, number];
	foreFar: [number, number, number];
	hind: [number, number, number];
	hindFar: [number, number, number];
	/** patinin yere göre açısı (+ ileri bükülü) */
	pawF: number;
	pawH: number;
	/** boynun uzanması: 0 dik (ayakta) … 1 öne (atılış) */
	reach: number;
	head: number;
	jaw: number;
	/** üst dudağın kalkması (hırlama) 0…1 */
	snarl: number;
	tail: number;
	/** ense tüyleri kabarık 0…1 */
	hackles: number;
};

export const DOG_STAND: DogPose = {
	S: [-120, -268],
	H: [130, -266],
	fore: [-24, 6, 24],
	foreFar: [-14, 2, 20],
	hind: [36, -40, -4],
	hindFar: [28, -34, -2],
	pawF: 0,
	pawH: 0,
	reach: 0.15,
	head: 6,
	jaw: 10,
	snarl: 0.8,
	tail: 0,
	hackles: 1,
};

/** Atılış: ön bacaklar öne uzanmış, arka bacaklar geriye itmiş; g 0 tam açılmış … 1 toplanmaya başlamış */
export const dogLeap = (g: number): DogPose => ({
	S: [-120, -268],
	H: [130, -266],
	fore: [62 + 14 * g, 78 - 10 * g, 70 - 30 * g],
	foreFar: [50 + 16 * g, 62 - 4 * g, 52 - 20 * g],
	hind: [-48 + 30 * g, -82 + 26 * g, -92 + 30 * g],
	hindFar: [-36 + 26 * g, -70 + 22 * g, -84 + 26 * g],
	pawF: 50 - 30 * g,
	pawH: -60 + 30 * g,
	reach: 1,
	head: -4 + 4 * g,
	jaw: 30 - 6 * g,
	snarl: 1,
	tail: 1,
	hackles: 1,
});

// ---------- dörtnala koşu (döner dörtnal) ----------
type GK = {fore: [number, number, number]; hind: [number, number, number]; pawF: number; pawH: number};
/** anahtar pozlar: 0 uzanma (havada) · 0.25 ön ayak iner · 0.45 ön ayak iter · 0.62 toplanma (havada) · 0.8 arka ayak iter */
const GALLOP: {t: number; k: GK}[] = [
	{t: 0, k: {fore: [58, 74, 66], hind: [-46, -80, -88], pawF: 44, pawH: -58}},
	{t: 0.25, k: {fore: [22, 8, 4], hind: [8, -52, -26], pawF: 0, pawH: -24}},
	{t: 0.45, k: {fore: [-26, -44, -36], hind: [46, -12, 22], pawF: -34, pawH: 8}},
	{t: 0.62, k: {fore: [-8, -74, -12], hind: [58, 4, 40], pawF: -40, pawH: 18}},
	{t: 0.8, k: {fore: [44, 34, 44], hind: [4, -46, -30], pawF: 20, pawH: -20}},
	{t: 1, k: {fore: [58, 74, 66], hind: [-46, -80, -88], pawF: 44, pawH: -58}},
];
const gk = (ph: number): GK => {
	const t = ((ph % 1) + 1) % 1;
	let i = 0;
	while (GALLOP[i + 1].t < t) i++;
	const a = GALLOP[i];
	const b = GALLOP[i + 1];
	const u = (t - a.t) / (b.t - a.t);
	const s = (1 - Math.cos(u * Math.PI)) / 2;
	const m = (x: number, y: number) => x + (y - x) * s;
	const v = (x: [number, number, number], y: [number, number, number]): [number, number, number] => [m(x[0], y[0]), m(x[1], y[1]), m(x[2], y[2])];
	return {fore: v(a.k.fore, b.k.fore), hind: v(a.k.hind, b.k.hind), pawF: m(a.k.pawF, b.k.pawF), pawH: m(a.k.pawH, b.k.pawH)};
};
/** Dörtnal pozu; yakın ve uzak bacaklar arasında küçük faz farkı (döner dörtnal) */
export const dogGallop = (ph: number): DogPose => {
	const n = gk(ph);
	const fa = gk(ph - 0.07);
	return {
		S: [-120, -268],
		H: [130, -266],
		fore: n.fore,
		foreFar: fa.fore,
		hind: n.hind,
		hindFar: fa.hind,
		pawF: n.pawF,
		pawH: n.pawH,
		reach: 0.75,
		head: 2 + 4 * Math.sin(ph * Math.PI * 2),
		jaw: 22 + 6 * Math.sin(ph * Math.PI * 2 + 1),
		snarl: 1,
		tail: 0.75,
		hackles: 1,
	};
};
/** Gövde salınımı: havadaki iki anda (uzanma, toplanma) yükselir; + aşağı. Gövde eğimi (derece, + burun aşağı) */
export const gallopBody = (ph: number) => {
	const t = ((ph % 1) + 1) % 1;
	const d0 = ((t + 0.5) % 1) - 0.5;
	const air = Math.exp(-(d0 * d0) / 0.008) + 0.8 * Math.exp(-((t - 0.62) * (t - 0.62)) / 0.006);
	return {lift: -40 * air, pitch: 5 * Math.sin((t - 0.1) * Math.PI * 2)};
};
/** Patilerin en alt noktası (yerel y): gövdeyi yere oturtmak için */
export const dogLowest = (p: DogPose): number => {
	const end = (o: P, a: [number, number, number], ls: [number, number, number]) => chain(o, [{l: ls[0], a: a[0]}, {l: ls[1], a: a[1]}, {l: ls[2], a: a[2]}])[3][1];
	return Math.max(end(p.S, p.fore, [104, 116, 40]), end(add(p.S, [26, 4]), p.foreFar, [104, 116, 40]), end(p.H, p.hind, [108, 112, 78]), end(add(p.H, [22, 4]), p.hindFar, [108, 112, 78])) + 12;
};

// ---------- renkler ----------
const C = {
	coat: '#4a413c',
	coatSh: '#1f1a17',
	far: '#2a2421',
	farSh: '#141110',
	mask: '#2b2421',
	maskSh: '#120e0d',
	nose: '#121010',
	gum: '#7e3a40',
	gumSh: '#4e1e24',
	mouth: '#2a0e10',
	tongue: '#b5566a',
	tongueSh: '#7a3044',
	tooth: '#efe6d6',
	toothSh: '#b8ab95',
	claw: '#1a1614',
	sheen: '#9a8a7e',
	leather: '#5a3826',
	leatherSh: '#33200f',
	metal: '#b9bcc2',
	metalSh: '#6a6e76',
	iris: '#e0a030',
	scar: '#9a6e66',
};

// ---------- parçalar ----------
const Paw: React.FC<{at: P; ang: number; s?: number; far?: boolean}> = ({at, ang, s = 1, far}) => {
	const T = (p: P): P => add(rot(mul(p, s), [0, 0], -ang), at);
	const pts: P[] = [[16, -10], [0, -20], [-22, -20], [-40, -14], [-50, -2], [-46, 10], [-24, 13], [6, 12], [18, 4]].map((p) => T(p as P));
	return (
		<g>
			<S d={cr(pts)} fill={far ? C.far : C.coat} sh={far ? C.farSh : C.coatSh} off={[-5, -4]} blur={4} />
			{/* parmak araları ve tırnaklar */}
			{[-24, -36].map((x) => {
				const a = T([x, -12]);
				const b = T([x - 2, 8]);
				return <path key={x} d={`M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}`} stroke={C.coatSh} strokeWidth={2.2 * s} strokeLinecap="round" opacity={0.8} />;
			})}
			{[-30, -42, -50].map((x, i) => {
				const a = T([x, 4 + i * 2]);
				const b = T([x - 9, 13 + i * 2]);
				const c = T([x - 1, 12 + i * 2]);
				return <path key={i} d={`M${f1(a[0])} ${f1(a[1])} Q${f1(b[0])} ${f1(b[1] - 2)} ${f1(b[0])} ${f1(b[1])} L${f1(c[0])} ${f1(c[1])} Z`} fill={C.claw} />;
			})}
		</g>
	);
};

const Fore: React.FC<{p: DogPose; far?: boolean}> = ({p, far}) => {
	const a = far ? p.foreFar : p.fore;
	const o: P = far ? add(p.S, [26, 4]) : p.S;
	const j = chain(o, [
		{l: 104, a: a[0]},
		{l: 116, a: a[1]},
		{l: 40, a: a[2]},
	]);
	const pts = densify(j);
	const w = [96, 84, 62, 48, 38, 32, 30];
	return (
		<g>
			<S d={limb(pts, w)} fill={far ? C.far : C.coat} sh={far ? C.farSh : C.coatSh} />
			{!far ? (
				<g fill="none" strokeLinecap="round">
					{/* triseps ve ön kol kası */}
					<path d={cr([add(j[0], [26, 18]), lerp(j[0], j[1], 0.6), add(j[1], [14, -6])], false)} stroke={C.coatSh} strokeWidth={3} opacity={0.6} />
					<path d={cr([add(j[1], [-14, 6]), lerp(j[1], j[2], 0.4), add(lerp(j[1], j[2], 0.75), [-4, 0])], false)} stroke={C.sheen} strokeWidth={3} opacity={0.35} />
					{/* bilekteki çıkıntı (çiğ tırnak) */}
					<circle cx={j[2][0] + 14} cy={j[2][1] + 6} r={5} fill={C.coatSh} />
				</g>
			) : null}
			<Paw at={j[3]} ang={p.pawF} far={far} />
		</g>
	);
};

const Hind: React.FC<{p: DogPose; far?: boolean}> = ({p, far}) => {
	const a = far ? p.hindFar : p.hind;
	const o: P = far ? add(p.H, [22, 4]) : p.H;
	const j = chain(o, [
		{l: 108, a: a[0]},
		{l: 112, a: a[1]},
		{l: 78, a: a[2]},
	]);
	const pts = densify(j);
	const w = [128, 112, 70, 54, 36, 30, 28];
	return (
		<g>
			<S d={limb(pts, w)} fill={far ? C.far : C.coat} sh={far ? C.farSh : C.coatSh} />
			{!far ? (
				<g fill="none" strokeLinecap="round">
					{/* uyluk kasları ve diz */}
					<path d={cr([add(j[0], [-30, -30]), add(lerp(j[0], j[1], 0.5), [-26, 4]), add(j[1], [-8, 10])], false)} stroke={C.sheen} strokeWidth={4} opacity={0.3} />
					<path d={cr([add(j[0], [30, -10]), add(lerp(j[0], j[1], 0.55), [20, 6]), add(j[1], [18, 12])], false)} stroke={C.coatSh} strokeWidth={3} opacity={0.6} />
					{/* aşil tendonu */}
					<path d={cr([add(lerp(j[1], j[2], 0.35), [14, 0]), add(j[2], [10, -4])], false)} stroke={C.coatSh} strokeWidth={3} opacity={0.6} />
				</g>
			) : null}
			<Paw at={j[3]} ang={p.pawH} far={far} />
		</g>
	);
};

const bodyPts = (p: DogPose): P[] => {
	const {S: s, H: h} = p;
	return [
		add(s, [10, -84]), // cidago
		lerp(add(s, [10, -78]), add(h, [-20, -66]), 0.5), // sırt
		add(h, [-20, -60]), // bel
		add(h, [24, -64]), // sağrı
		add(h, [74, -34]), // kuyruk kökü altı
		add(h, [84, 22]), // but arkası
		add(h, [40, 64]), // uyluk altı
		add(h, [-58, 74]), // böğür (içe çekik)
		lerp(add(s, [10, 122]), add(h, [-58, 74]), 0.45), // karın
		add(s, [10, 122]), // göğüs altı (derin)
		add(s, [-52, 86]),
		add(s, [-74, 18]), // ön göğüs
		add(s, [-54, -40]),
	];
};

const neckPts = (p: DogPose, N: P): P[] => {
	const s = p.S;
	return [add(s, [14, -74]), lerp(add(s, [10, -74]), add(N, [24, -14]), 0.5), add(N, [24, -20]), add(N, [-6, -16]), add(N, [-34, 30]), add(N, [-30, 62]), lerp(add(N, [-30, 70]), add(s, [-74, 10]), 0.5), add(s, [-74, 10]), add(s, [-20, 30])];
};

const headAnchor = (p: DogPose): P => add(p.S, lerp([-64, -124], [-112, -84], p.reach));

/** Baş (yerel: art kafa kemiği orijinde, burun −x yönünde) */
const Head: React.FC<{p: DogPose; f: number}> = ({p, f}) => {
	const lift = p.snarl * 8;
	const jp: P = [-52, 22];
	const J = (q: P): P => rot(q, jp, -p.jaw);
	const lipEdge: P[] = [
		[-180, -4 - lift * 0.6],
		[-156, 0 - lift],
		[-128, 4 - lift * 0.7],
		[-104, 14],
	];
	// geniş kafatası, belirgin stop (alın basamağı), kısa ve derin kutu burun, sarkık dudak
	const upper: P[] = [
		[8, -4], [6, -46], [-20, -76], [-62, -90], [-98, -82], [-112, -68], [-122, -58], [-152, -58], [-174, -54], [-190, -42], [-192, -20],
		...lipEdge.slice(0, 3), [-104, 14], [-92, 32], [-62, 38], [-26, 30], [2, 18],
	];
	const lowerTop: P[] = [[-172, 16], [-150, 20], [-124, 22], [-100, 22], [-60, 16]];
	const lower: P[] = ([[-58, 14], [-100, 20], [-140, 20], [-164, 14], [-172, 22], [-166, 34], [-140, 40], [-96, 44], [-58, 40]] as P[]).map(J);
	const mouth: P[] = [...lipEdge, [-92, 20], ...lowerTop.slice(0, 4).reverse().map(J)];
	const gum: P[] = [...lipEdge, [-104, 18], [-128, 12], [-156, 10], [-178, 8]];
	const tooth = (at: P, l: number, w: number, up = false, key = '') => {
		const [x, y] = at;
		const s = up ? -1 : 1;
		return <S key={key} d={`M${f1(x - w / 2)} ${f1(y)} C${f1(x - w / 2)} ${f1(y + s * l * 0.6)} ${f1(x - w * 0.15)} ${f1(y + s * l)} ${f1(x + w * 0.05)} ${f1(y + s * l)} C${f1(x + w * 0.3)} ${f1(y + s * l * 0.7)} ${f1(x + w / 2)} ${f1(y + s * l * 0.4)} ${f1(x + w / 2)} ${f1(y)} Z`} fill={C.tooth} sh={C.toothSh} off={[-2, -2]} blur={1.5} />;
	};
	const drool = (((f * 0.03) % 1) + 1) % 1;
	const uy = (x: number) => 7 + (x + 180) * 0.09 - lift * 0.4;
	return (
		<g>
			{/* ağız içi, dil */}
			<path d={cr(mouth)} fill={C.mouth} />
			<S d={cr(([[-92, 18], [-124, 16], [-150, 14], [-158, 22], [-128, 30], [-96, 30]] as P[]).map(J))} fill={C.tongue} sh={C.tongueSh} off={[-3, -3]} blur={3} />
			{/* alt çene + alt dişler */}
			<S d={cr(lower)} fill={C.mask} sh={C.maskSh} />
			{tooth(J([-160, 16]), 20, 10, true, 'lc')}
			{[-152, -145].map((x, i) => tooth(J([x, 18]), 7, 6, true, `li${i}`))}
			{[-130, -116, -104].map((x, i) => tooth(J([x, 20]), 8, 9, true, `lp${i}`))}
			{/* üst baş */}
			<S d={cr(upper)} fill={C.coat} sh={C.coatSh} />
			{/* kafatası tepesi parıltısı */}
			<path d={cr([[-20, -66], [-60, -80], [-94, -74]], false)} fill="none" stroke={C.sheen} strokeWidth={8} opacity={0.22} strokeLinecap="round" />
			{/* koyu maske: stop'tan buruna ve dudağa */}
			<S d={cr([[-118, -60], [-152, -58], [-174, -54], [-190, -42], [-192, -20], ...lipEdge.slice(0, 3), [-104, 14], [-92, 26], [-90, -6], [-100, -40]])} fill={C.mask} sh={C.maskSh} off={[-6, -5]} blur={5} />
			{/* dişeti ve üst dişler */}
			<path d={cr(gum)} fill={C.gum} />
			<path d={cr(gum.slice(0, 4).concat(gum.slice(4).map((q) => add(q, [0, -3]))))} fill={C.gumSh} opacity={0.5} />
			{[-176, -170].map((x, i) => tooth([x, uy(x)], 8, 6, false, `ui${i}`))}
			{tooth([-160, uy(-160)], 28, 12, false, 'uc')}
			{[-142, -128, -116].map((x, i) => tooth([x, uy(x) + 1], 10 - i, 10, false, `up${i}`))}
			{/* salya ipleri (çeneler arası) ve damla */}
			{p.jaw > 8 ? (
				<g fill="none" stroke="#f2e8dc" strokeLinecap="round" opacity={0.4}>
					<path d={`M-146 ${f1(uy(-146) + 4)} Q-140 ${f1(16 + p.jaw * 0.3)} ${f1(J([-142, 20])[0])} ${f1(J([-142, 20])[1])}`} strokeWidth={1.3} />
					<path d={`M-110 14 Q-104 ${f1(20 + p.jaw * 0.25)} ${f1(J([-108, 22])[0])} ${f1(J([-108, 22])[1])}`} strokeWidth={1.1} />
				</g>
			) : null}
			<ellipse cx={-96} cy={36 + drool * 40} rx={3.4 - drool * 1.5} ry={5 - drool * 2} fill="#f2e8dc" opacity={0.65 * (1 - drool)} />
			{/* sarkık dudak (flew) katı + yanak çizgisi */}
			<path d={cr([[-130, -2 - lift * 0.5], [-106, 10], [-92, 30], [-74, 38]], false)} fill="none" stroke={C.maskSh} strokeWidth={3} strokeLinecap="round" opacity={0.8} />
			<path d={cr([[-80, -10], [-68, 6], [-62, 26]], false)} fill="none" stroke={C.coatSh} strokeWidth={2.5} strokeLinecap="round" opacity={0.55} />
			{/* hırlama kırışıkları (burun sırtı) */}
			{[0, 1, 2].map((i) => (
				<path key={i} d={`M${-132 - i * 13} ${-56 + i} q4 ${8 + p.snarl * 4} -2 ${14 + p.snarl * 6}`} fill="none" stroke={C.maskSh} strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
			))}
			{/* alın kırışıkları (öfke) */}
			{[0, 1, 2].map((i) => (
				<path key={`a${i}`} d={`M${-96 + i * 10} ${-74 - i * 5} q16 -8 34 -2`} fill="none" stroke={C.coatSh} strokeWidth={2.6} strokeLinecap="round" opacity={0.6} />
			))}
			{/* yara izi: burun sırtından yanağa */}
			<path d="M-128 -56 L-120 -40 L-112 -26" fill="none" stroke={C.scar} strokeWidth={2.6} strokeLinecap="round" opacity={0.8} />
			{/* burun */}
			<S d={cr([[-172, -58], [-190, -50], [-198, -34], [-194, -16], [-180, -18], [-172, -36]])} fill="#2c2726" sh={C.nose} off={[-3, -3]} blur={2} />
			<ellipse cx={-192} cy={-26} rx={3.4} ry={4.6} fill="#000" />
			<ellipse cx={-184} cy={-50} rx={4} ry={2} fill="#8a8480" opacity={0.6} />
			{/* göz: ağır kaş, kanlı alt kapak, kehribar iris */}
			<g transform="translate(14 -6)">
				<path d="M-124 -44 C-116 -52 -100 -54 -90 -46 C-98 -38 -114 -36 -124 -44 Z" fill="#6a1e1a" />
				<path d="M-121 -45 C-113 -51 -101 -52 -93 -46 C-100 -41 -113 -40 -121 -45 Z" fill={C.iris} />
				<circle cx={-106} cy={-46} r={3.2} fill="#0a0606" />
				<circle cx={-109} cy={-48} r={1.3} fill="#fff6dc" />
				<path d="M-128 -48 C-118 -60 -96 -62 -84 -50" fill="none" stroke={C.coatSh} strokeWidth={6} strokeLinecap="round" />
			</g>
			{/* gül kulak: geriye katlanmış, ucu yırtık */}
			<S d={cr([[-46, -66], [-30, -84], [-4, -90], [22, -84], [12, -78], [18, -70], [4, -60], [-18, -52], [-36, -56]])} fill={C.coat} sh={C.coatSh} off={[-4, -4]} blur={3} />
			<path d={cr([[-34, -64], [-20, -76], [0, -80], [-4, -66], [-22, -58]])} fill={C.maskSh} opacity={0.7} />
		</g>
	);
};

const Collar: React.FC<{p: DogPose; N: P; f: number; trail: number}> = ({p, N, f, trail}) => {
	// boynun ortası: üst ve alt kontur noktalarının arası
	const top = lerp(add(p.S, [14, -74]), add(N, [24, -20]), 0.55);
	const bot = lerp(add(N, [-30, 62]), add(p.S, [-74, 10]), 0.45);
	const ax = unit(sub(bot, top));
	const nx: P = [-ax[1], ax[0]];
	const w = 16;
	const band = [add(top, mul(nx, -w)), add(top, mul(nx, w)), add(bot, mul(nx, w)), add(bot, mul(nx, -w))];
	const ring = lerp(top, bot, 0.92);
	const links: P[] = [];
	let q = add(ring, [0, 10]);
	for (let i = 0; i < 4; i++) {
		const sw = Math.sin(f * 0.08 + i * 0.7) * 6;
		q = add(q, lerp([2 + sw, 17], [22, 6 + sw * 0.4], trail));
		links.push(q);
	}
	return (
		<g>
			<S d={cr(band, true, 0.4)} fill={C.leather} sh={C.leatherSh} off={[-3, -3]} blur={3} />
			{[0.2, 0.4, 0.6, 0.78].map((t, i) => {
				const c = lerp(top, bot, t);
				return (
					<g key={i}>
						<circle cx={c[0]} cy={c[1]} r={5.5} fill={C.metalSh} />
						<circle cx={c[0] - 1.2} cy={c[1] - 1.2} r={3.2} fill={C.metal} />
					</g>
				);
			})}
			<circle cx={ring[0]} cy={ring[1]} r={9} fill="none" stroke={C.metal} strokeWidth={4} />
			{links.map((l, i) => {
				const prev = i === 0 ? ring : links[i - 1];
				const a = (Math.atan2(l[1] - prev[1], l[0] - prev[0]) * 180) / Math.PI;
				const m = lerp(prev, l, 0.5);
				return (
					<ellipse
						key={i}
						cx={m[0]}
						cy={m[1]}
						rx={10}
						ry={5}
						transform={`rotate(${a} ${m[0]} ${m[1]})`}
						fill="none"
						stroke={i % 2 ? C.metalSh : C.metal}
						strokeWidth={3.4}
						strokeDasharray={i === links.length - 1 ? '18 10' : undefined}
					/>
				);
			})}
		</g>
	);
};

const Hackles: React.FC<{p: DogPose; N: P}> = ({p, N}) => {
	if (p.hackles <= 0) return null;
	const a = add(p.S, [20, -76]);
	const b = add(N, [20, -22]);
	const n = 16;
	return (
		<g fill={C.coat}>
			{Array.from({length: n}, (_, i) => {
				const t = i / (n - 1);
				const c = lerp(a, b, t);
				const r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
				const h = (4 + 7 * Math.sin(t * Math.PI)) * (0.6 + 0.7 * r) * p.hackles;
				return <path key={i} d={`M${f1(c[0] - 5)} ${f1(c[1] + 4)} Q${f1(c[0] + 1)} ${f1(c[1] - h * 0.5)} ${f1(c[0] + 6 + r * 4)} ${f1(c[1] - h)} Q${f1(c[0] + 4)} ${f1(c[1] - h * 0.3)} ${f1(c[0] + 6)} ${f1(c[1] + 4)} Z`} />;
			})}
		</g>
	);
};

const Tail: React.FC<{p: DogPose}> = ({p}) => {
	const o = add(p.H, [70, -46]);
	const down = [o, add(o, [22, 26]), add(o, [30, 74]), add(o, [26, 122])];
	const up = [o, add(o, [40, -12]), add(o, [82, -16]), add(o, [120, -8])];
	const pts = down.map((d, i) => lerp(d as P, up[i] as P, p.tail));
	return <S d={limb(pts, [30, 22, 15, 8])} fill={C.coat} sh={C.coatSh} off={[-4, -4]} blur={4} />;
};

/** Köpek: poz + ışık. f yalnızca salya/zincir salınımı için. */
export const MastiffDog: React.FC<{p: DogPose; f?: number; light?: 'day' | 'back'; rim?: string; rimDir?: P}> = ({p, f = 0, light = 'day', rim = '#ffa760', rimDir = [5, -6]}) => {
	const N = headAnchor(p);
	const fid = nextId('dogrim');
	const body = (
		<g>
			<Fore p={p} far />
			<Hind p={p} far />
			<Tail p={p} />
			<S d={cr(bodyPts(p))} fill={C.coat} sh={C.coatSh} off={[-12, -10]} blur={10} />
			<path d={cr([add(p.S, [-40, 70]), add(p.S, [40, 118]), add(p.H, [-60, 70]), add(p.H, [-40, 40]), add(p.S, [60, 60])])} fill={C.coatSh} opacity={0.55} />
			<path d={cr([add(p.S, [10, -70]), lerp(add(p.S, [10, -64]), add(p.H, [-20, -54]), 0.5), add(p.H, [20, -52])], false)} fill="none" stroke={C.sheen} strokeWidth={10} opacity={0.18} strokeLinecap="round" />
			{/* kaburga ve kürek parıltısı, karın gölgesi */}
			{[0, 1, 2].map((i) => (
				<path key={i} d={cr([add(p.S, [70 + i * 26, -10]), add(p.S, [80 + i * 26, 30]), add(p.S, [76 + i * 26, 70])], false)} fill="none" stroke={C.sheen} strokeWidth={6} opacity={0.08} strokeLinecap="round" />
			))}
			<Hind p={p} />
			<Hackles p={p} N={N} />
			<S d={cr(neckPts(p, N))} fill={C.coat} sh={C.coatSh} off={[-10, -8]} blur={8} />
			{/* gerdan katları */}
			{[0, 1].map((i) => (
				<path key={i} d={cr([add(N, [-26 + i * 10, 40 + i * 18]), add(N, [-8 + i * 10, 50 + i * 18]), add(N, [10 + i * 12, 48 + i * 16])], false)} fill="none" stroke={C.coatSh} strokeWidth={3} opacity={0.6} strokeLinecap="round" />
			))}
			<Collar p={p} N={N} f={f} trail={p.reach} />
			<g transform={`translate(${f1(N[0])} ${f1(N[1])}) rotate(${p.head}) scale(0.95)`}>
				<Head p={p} f={f} />
			</g>
			<Fore p={p} />
			{/* kürek kası parıltısı */}
			<path d={cr([add(p.S, [-20, -50]), add(p.S, [-36, -10]), add(p.S, [-30, 30])], false)} fill="none" stroke={C.sheen} strokeWidth={5} opacity={0.3} strokeLinecap="round" />
		</g>
	);
	if (light === 'day') return body;
	return (
		<g>
			<defs>
				<filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
					<feColorMatrix in="SourceGraphic" type="matrix" values="0.42 0 0 0 0  0 0.36 0 0 0  0 0 0.34 0 0  0 0 0 1 0" result="dark" />
					<feOffset in="SourceAlpha" dx={-rimDir[0]} dy={-rimDir[1]} result="sh" />
					<feComposite in="SourceAlpha" in2="sh" operator="out" result="edge" />
					<feGaussianBlur in="edge" stdDeviation={1.6} result="edgeb" />
					<feFlood floodColor={rim} result="c" />
					<feComposite in="c" in2="edgeb" operator="in" result="rimc" />
					<feMerge>
						<feMergeNode in="dark" />
						<feMergeNode in="rimc" />
					</feMerge>
				</filter>
			</defs>
			<g filter={`url(#${fid})`}>{body}</g>
		</g>
	);
};
