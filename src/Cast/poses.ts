// Poz kütüphanesi. Pozlar karakterden bağımsızdır: ölçüler kol/bacak boyuna göre normalize.
// Animasyonda iki poz arasında lerpPose ile geçiş yapılır.
import {Expression, EXPRESSIONS} from './characters';
import {V3} from './geom';
import {HandShape, HeldProp} from './hands';

/**
 * Kol: h = el bileği hedefi.
 *  at 'shoulder' (varsayılan): omza göre, kol boyu biriminde (x dışa doğru +).
 *  at 'chin' / 'knee': çeneye / aynı taraftaki dize göre, mutlak birim (baş = 100).
 * pole: dirseğin bakacağı yön. dir: parmakların yönü (göğüs çerçevesinde, x dışa +).
 * palm: avuç içinin baktığı yön (aynı çerçeve; verilmezse içe, gövdeye doğru). flip: avucu ters çevir.
 */
/** Elde telefon ayarı. goster: ekran tutanın yüzüne değil izleyiciye bakar; boy: ölçek (1 = gerçek); egim: derece; renk: ekranın düz rengi */
export type TelAyar = {goster?: boolean; boy?: number; egim?: number; renk?: string};
export type ArmPose = {h: V3; at?: 'shoulder' | 'chin' | 'knee'; pole?: V3; hand?: HandShape; dir?: V3; palm?: V3; flip?: boolean; prop?: HeldProp; propTilt?: number; tel?: TelAyar};
/** Bacak: ayak bileği yerde; fwd ileri, out yana, lift yerden yükseklik (bacak boyu biriminde). */
export type LegPose = {fwd?: number; out?: number; lift?: number; pole?: V3; toe?: number};
export type HeadPose = {yaw?: number; pitch?: number; roll?: number};

export type Pose = {
	id: string;
	name: string;
	/** önerilen bakış açısı (derece; 0 ön, 90 sağa profil, 180 arka) */
	view?: number;
	/** leğen kayması (bacak boyu biriminde) — oturmada aşağı iner */
	root?: V3;
	lean?: number;
	twist?: number;
	bend?: number;
	shrug?: number;
	head?: HeadPose;
	/** r: karakterin sağ kolu (önden bakınca ekranın solu), l: sol kolu */
	r: ArmPose;
	l: ArmPose;
	legR?: LegPose;
	legL?: LegPose;
	expr?: Expression;
	prop?: 'tabure';
};

export const REST: ArmPose = {h: [0.06, 0.97, 0.04], pole: [0.3, 0, -1], hand: 'relaxed'};

export const LOOK_DOWN: Expression = {name: 'Ekrana bakış', eyeOpen: 0.72, look: [0, 1.6], brows: [1, 1, 0, 0], mouth: 'neutral'};
export const SHRUG_FACE: Expression = {name: 'Bilmiyorum', eyeOpen: 1.05, look: [0, 0], brows: [-5, -5, 2, -1], mouth: 'side'};

const POSE_DEFS = {
	ayakta: {id: 'ayakta', name: 'Ayakta', view: 0, r: REST, l: REST},
	yurume: {
		id: 'yurume',
		name: 'Yürüme',
		view: 60,
		root: [0, 0.03, 0],
		lean: 3,
		r: {h: [0.05, 0.92, -0.32], pole: [0.2, 0.3, -1], hand: 'relaxed'},
		l: {h: [0.06, 0.88, 0.38], pole: [0.2, 0.4, -1], hand: 'relaxed'},
		legR: {fwd: 0.32},
		legL: {fwd: -0.26, lift: 0.05},
		expr: EXPRESSIONS[0],
	},
	selam: {
		id: 'selam',
		name: 'Selam verme',
		view: 15,
		head: {roll: -5, yaw: -6},
		r: {h: [0.4, -0.5, 0.12], pole: [1, 0.8, -0.3], hand: 'open', dir: [0.12, -1, 0.05]},
		l: REST,
		expr: EXPRESSIONS[1],
	},
	isaret: {
		id: 'isaret',
		name: 'İşaret etme',
		view: 25,
		head: {yaw: -28, pitch: -2},
		twist: -6,
		r: {h: [0.88, 0.2, 0.36], pole: [0, 1, -0.3], hand: 'point'},
		l: REST,
		expr: EXPRESSIONS[1],
	},
	dusunme: {
		id: 'dusunme',
		name: 'Düşünme',
		view: 20,
		head: {roll: 6, pitch: -4, yaw: 8},
		l: {at: 'chin', h: [4, 46, 8], pole: [0.3, 1, 0.1], hand: 'fist', dir: [-0.05, -1, 0.15]},
		r: {h: [-0.26, 0.6, 0.34], pole: [0.3, 0.5, -1], hand: 'relaxed', dir: [-1, 0.1, 0.25]},
		expr: EXPRESSIONS[3],
	},
	telefon: {
		id: 'telefon',
		name: 'Telefona bakma',
		view: 35,
		lean: 5,
		head: {pitch: 26, yaw: 6},
		l: {h: [-0.16, 0.5, 0.5], pole: [0.4, 1, -0.3], hand: 'phone', dir: [-0.15, -1, 0.35]},
		r: REST,
		expr: LOOK_DOWN,
	},
	oturma: {
		id: 'oturma',
		name: 'Oturma',
		view: 35,
		root: [0, 0.58, -0.05],
		lean: 8,
		head: {pitch: -5},
		legR: {fwd: 0.5, out: 0.03},
		legL: {fwd: 0.48, out: 0.05},
		r: {at: 'knee', h: [0, -10, 6], pole: [0.5, 0.2, -1], hand: 'relaxed', dir: [0, 0.35, 1]},
		l: {at: 'knee', h: [0, -10, 6], pole: [0.5, 0.2, -1], hand: 'relaxed', dir: [0, 0.35, 1]},
		expr: EXPRESSIONS[1],
		prop: 'tabure',
	},
	omuz: {
		id: 'omuz',
		name: 'Omuz silkme',
		view: 0,
		shrug: 9,
		head: {roll: 7},
		r: {h: [0.42, 0.42, 0.38], pole: [0.2, 1, -0.6], hand: 'open', dir: [0.5, -0.45, 0.7], flip: true},
		l: {h: [0.42, 0.42, 0.38], pole: [0.2, 1, -0.6], hand: 'open', dir: [0.5, -0.45, 0.7], flip: true},
		expr: SHRUG_FACE,
	},
} satisfies Record<string, Pose>;

export type PoseId = keyof typeof POSE_DEFS;
export const POSES: Record<PoseId, Pose> = POSE_DEFS;
export const POSE_LIST: Pose[] = Object.values(POSES);

const lv = (a: V3 | undefined, b: V3 | undefined, t: number, d: V3): V3 => {
	const x = a ?? d;
	const y = b ?? d;
	return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t];
};
const ln = (a: number | undefined, b: number | undefined, t: number) => (a ?? 0) + ((b ?? 0) - (a ?? 0)) * t;

const lerpArm = (a: ArmPose, b: ArmPose, t: number): ArmPose => {
	if ((a.at ?? 'shoulder') !== (b.at ?? 'shoulder')) return t < 0.5 ? a : b;
	return {
		...(t < 0.5 ? a : b),
		h: lv(a.h, b.h, t, [0, 0, 0]),
		pole: lv(a.pole, b.pole, t, [0.3, 0, -1]),
		dir: a.dir || b.dir ? lv(a.dir, b.dir, t, [0, 1, 0]) : undefined,
	};
};
const lerpLeg = (a: LegPose | undefined, b: LegPose | undefined, t: number): LegPose => ({
	fwd: ln(a?.fwd, b?.fwd, t),
	out: ln(a?.out, b?.out, t),
	lift: ln(a?.lift, b?.lift, t),
	toe: ln(a?.toe ?? 8, b?.toe ?? 8, t),
	pole: lv(a?.pole, b?.pole, t, [0, 0, 1]),
});

/** İki poz arası geçiş (t: 0…1). El şekli ve ifade yarıda değişir. */
export const lerpPose = (a: Pose, b: Pose, t: number): Pose => ({
	...(t < 0.5 ? a : b),
	view: ln(a.view, b.view, t),
	root: lv(a.root, b.root, t, [0, 0, 0]),
	lean: ln(a.lean, b.lean, t),
	twist: ln(a.twist, b.twist, t),
	bend: ln(a.bend, b.bend, t),
	shrug: ln(a.shrug, b.shrug, t),
	head: {yaw: ln(a.head?.yaw, b.head?.yaw, t), pitch: ln(a.head?.pitch, b.head?.pitch, t), roll: ln(a.head?.roll, b.head?.roll, t)},
	r: lerpArm(a.r, b.r, t),
	l: lerpArm(a.l, b.l, t),
	legR: lerpLeg(a.legR, b.legR, t),
	legL: lerpLeg(a.legL, b.legL, t),
});

/** Pozu aynalar: sağ/sol kol ve bacak yer değiştirir, baş ve gövde dönüşleri ters çevrilir. */
export const mirrorPose = (p: Pose): Pose => ({
	...p,
	view: p.view === undefined ? undefined : -p.view,
	twist: -(p.twist ?? 0),
	bend: -(p.bend ?? 0),
	head: {yaw: -(p.head?.yaw ?? 0), pitch: p.head?.pitch ?? 0, roll: -(p.head?.roll ?? 0)},
	r: p.l,
	l: p.r,
	legR: p.legL,
	legL: p.legR,
});

/** Yürüme döngüsü: phase 0…1 bir tam adım çifti. Yerinde yürür; ileri kaydırmayı sahne yapar. */
export const walkCycle = (phase: number): Pose => {
	const a = POSES.yurume;
	const b = {...mirrorPose(a), view: a.view};
	const t = ((phase % 1) + 1) % 1;
	const u = t < 0.5 ? t * 2 : (t - 0.5) * 2;
	const s = (1 - Math.cos(u * Math.PI)) / 2;
	const base = t < 0.5 ? lerpPose(a, b, s) : lerpPose(b, a, s);
	// orta noktada gövde hafif yükselir, geçen ayak yerden kalkar
	const lift = Math.sin(u * Math.PI);
	const rootY = (base.root?.[1] ?? 0) - lift * 0.025;
	const swing = t < 0.5 ? 'legR' : 'legL';
	return {...base, root: [0, rootY, 0], [swing]: {...base[swing], lift: (base[swing]?.lift ?? 0) + lift * 0.06}};
};
